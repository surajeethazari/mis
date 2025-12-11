sap.ui.define([
	"./library",
	"sap/m/MessageBox",
	"sap/ui/core/Control",
	"sap/ui/export/Spreadsheet",
	"mis/common/models/ErrorHandler",
	"mis/common/util/MISDevice",
	"mis/common/controls/QuickExcelFormatter",
	"mis/common/controls/QuickExcelFormatterSetup",
	"mis/common/controls/QuickExcelFormatterA2A",
	"sap/base/util/each",
	"mis/common/constants/constants",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function(
	library,
	MessageBox,
	Control,
	Spreadsheet,
	ErrorHandler,
	MISDevice,
	QuickExcelFormatter,
	QuickExcelFormatterSetup,
	QuickExcelFormatterA2A,
	each,
	constants,
	ModelFilter,
	ModelFilterOperator
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	function fnMapErrors(mResponse, _mErrors) {
		let mErrors = _mErrors || {
			length: 0
		};
		// statusCode can be string or int
		/* eslint-disable eqeqeq */
		let iStatusCode = -1;
		if (mResponse.statusCode) {
			iStatusCode = parseInt(mResponse.statusCode, 10);
		} else if (mResponse.response && mResponse.response.statusCode) {
			iStatusCode = parseInt(mResponse.response.statusCode, 10);
		}
		/* eslint-enable eqeqeq */


		if (iStatusCode >= 400 || iStatusCode === 0) {
			mErrors[iStatusCode] = true;
			mErrors.length++;
		} else {
			let aFurtherResponses = (mResponse.__batchResponses || []).concat(mResponse.__changeResponses || []);
			for (let i = 0; i < aFurtherResponses.length; i++) {
				fnMapErrors(aFurtherResponses[i], mErrors);
			}
		}

		return mErrors;
	}


	///////////////////////////////////////////////// Mixin Definition /////////////////////////////////////////////////

	function QuickEditMixin(QuickEditTableClass) {
		for (let sMethodName in QuickEditMixin.mixinMethods) {
			if (!QuickEditMixin.mixinMethods.hasOwnProperty(sMethodName)) {
				continue;
			}
			QuickEditTableClass.prototype[sMethodName] = QuickEditMixin.mixinMethods[sMethodName];
		}
	}

	QuickEditMixin.mixinMethods = {

		attachEvent: function() {
			this.getToolbar().updateButtonState();
			return Control.prototype.attachEvent.apply(this, arguments);
		},



		setHeaderToolbar: function() {
			throw new Error("You are not allowed to set a custom headerToolbar on the QuickEditTable");
		},

		setToolbar: function() {
			throw new Error("You are not allowed to set a custom toolbar on the QuickEditTable");
		},

		_triggerMassPostCall: function(oTextObjectPath, oModel, groupId, bForceUpdateWhileDeadLock, fnResolve, fnReject) {
			switch (oTextObjectPath) {
				case "/ActionSet":
					each(this.oPendingChanges, function(sKey, oData) {
						oModel.create(oTextObjectPath, this._filterActionData(oModel.getProperty("/" + sKey),
							oModel, bForceUpdateWhileDeadLock), {
							groupId: groupId
						});
					}.bind(this));
					break;
				default:
					break;
			}
			//Submitting the post batch call
			oModel.submitChanges({
				groupId: groupId, //Same as the batch group id used previously
				success: this._submitHandler.bind(this, fnResolve, fnReject),
				error: this._submitHandler.bind(this, fnResolve, fnReject)
			});
		},


		_submitHandler: function(fnResolve, fnReject, mResponse) {
			let mErrors = fnMapErrors(mResponse);

			// Messages will be available asynchronously
			if (mErrors[412]) {
				// Messages will be available asynchronously
				setTimeout(function() {
					let aMessages = sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/");
					let aLockedMessages = aMessages.filter(function(oMessage) {
						if (oMessage.getCode() === "/NEWMIS/API_MESSAGES/035") {
							oMessage.setPersistent(false); // Make sure they can be removed
							return true;
						} else {
							return false;
						}
					});
					let iLocked = aLockedMessages.length;
					let sMessage = iLocked + " item" + (iLocked === 1 ? " has" : +"s have") +
						" been changed while you were editing them.\n\n" +
						"Do you want to overwrite these changes unconditionally?";
					// let sDetails = "The following items have been changed while you were editing: \n\n - " +
					//	aLockedMessages.map(function(oM) { return oM.getTarget(); }).join("\n - ");
					MessageBox.error(sMessage, {
						id: "quickEditErrorMessageBox",
						// details: sDetails,
						styleClass: MISDevice.getContentDensityClass(),
						actions: [MessageBox.Action.YES, MessageBox.Action.NO],
						onClose: function(oAction) {
							let oModel = this.getModel();

							let oBindingInfo = this.getRowBindingInfo();
							let oTextObjectPath = oBindingInfo.path;

							if (oAction === MessageBox.Action.YES) {
								if (oTextObjectPath.indexOf("ActionSet") >= 0) {
									this._triggerMassPostCall(oTextObjectPath, oModel, "forceMassPostTrigger", true, fnResolve, fnReject);
								} else {
									jQuery.each(oModel.getPendingChanges(), function(sName, oEntity) {
										oModel.setProperty("/" + sName + "/__metadata/etag", "*");
									});

									oModel.submitChanges({
										success: this._submitHandler.bind(this, fnResolve,
											fnReject),
										error: this._submitHandler.bind(this, fnResolve, fnReject)
									});
								}
							} else {
								fnResolve( /* resetChanges: */ true);
							}

						}.bind(this)
					});

					sap.ui.getCore().getMessageManager().removeMessages(aLockedMessages);
				}.bind(this), 0);

			} else if (mErrors.length > 0) {
				fnReject();
				for (let index = 0; index < mResponse.__batchResponses.length; index++) {
					let sErrorStr = JSON.parse(mResponse.__batchResponses[index].response.body).error.message.value;
					let aMessages = sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/");
					MessageBox.error(sErrorStr, {
						styleClass: MISDevice.getContentDensityClass(),
						actions: [MessageBox.Action.CLOSE]
					});
					sap.ui.getCore().getMessageManager().removeMessages(aMessages);
					break;
				}
			} else {
				fnResolve();
			}
		},


		_submitTableChanges: function() {
			return new Promise(function(fnResolve, fnReject) {
				// Problem: When the user changes a field and then clicks save without leaving the field first, the data is not saved in the model.
				// Evil Workaround: Give the page time to fire events
				/* eslint-disable sap-timeout-usage */
				setTimeout(function() {
					let oBindingInfo = this.getRowBindingInfo();
					let oTextObjectPath = oBindingInfo.path;
					if (oBindingInfo) {
						ErrorHandler.removeMessagesForPath(oBindingInfo.path);
					}
					let oModel = this.getModel();
					if (!oModel.hasPendingChanges()) {
						fnResolve();
						return;
					}
					this.oPendingChanges = oModel.getPendingChanges();
					if (oTextObjectPath.indexOf("ActionSet") >= 0) {
						this._triggerMassPostCall(oTextObjectPath, oModel, "forceMassPostTrigger", true, fnResolve, fnReject);
					} else {
						jQuery.each(oModel.getPendingChanges(), function(sName, oEntity) {
							oModel.setProperty("/" + sName + "/__metadata/etag", "*");
						});

						oModel.submitChanges({
							success: this._submitHandler.bind(this, fnResolve,
								fnReject),
							error: this._submitHandler.bind(this, fnResolve, fnReject)
						});
					}

				}.bind(this), 200);
				/* eslint-enable sap-timeout-usage */
			}.bind(this));
		},

		_filterActionData: function(mModelData, oModel, bForceUpdate) {
			let mData = jQuery.extend(true, {}, mModelData);
			// The following properties will be removed from the data before sending it to the back-end
			[
				"__metadata",
				"ChangeProperties",
				"NotificationProperties",
				"ForceUpdate",
				"ChangedBy",
				"ChangedByFirstName",
				"ChangedByLastName",
				"CurrentVersion",
				"ReportDefinitionFilter",
				"InclSublevels",
				"OrgName",
				"OriginArea",
				"Outcome",
				"OutcomeColor",
				"OutcomeIcon",
				"PersonResp",
				"Perspective",
				"ScorecardPositionSort",
				"SharedOrgID",
				"SharedOrgName",
				"Shared",
				"Status",
				"StatusColor",
				"StatusIcon",
				"Inactive",
				"Breadcrumbs",
				"Shares",
				"Move",
				"RelatedActions",
				"RelatedActionsIncludingClosed",
				"RelatedActionsOnlyStarred",
				"Restriction",
				"RelatedStrategicObjectives",
				"Attachments",
				"Versions",
				"Links",
				"ScorecardPositions",
				"RelatedRisks",
				"RelatedRiskIssues",
				"RelatedIndicators",
				"RelatedMeetings",
				"AccessCount",
				"RelatedMeetingTopics",
				"PersonResponsible",
				"RiskIssueFilter",
				"RiskFilter",
				"PerspectivesVH",
				"RelatedPublishedRisks",
				"RelatedFindings",
				"ActiveTaskCounter",
				"ActivityFilter",
				"ExpandedFinding",
				"ExpandedFindingActivity",
				"FindingFilter",
				"RelatedRiskTrm"
			].forEach(function(sProperty) {
				delete mData[sProperty];
			});
			mData.Subject = mModelData.Subject;
			if (bForceUpdate) {
				mData.ForceUpdate = true;
			}
			let actionTasks = [];
			if (mModelData.Tasks.__list && mModelData.Tasks.__list.length > 0) {
				mModelData.Tasks.__list.forEach(function(key, iSequence) {
					let mTask = oModel.getProperty("/" + key);
					mTask.Sequence = iSequence;
					// The following properties will be removed from the data before sending it to the back-end
					[
						"allowUp",
						"allowDown",
						"__metadata",
						"OutcomeColor",
						"OutcomeIcon",
						"StatusColor",
						"StatusIcon",
						"Outcome",
						"PersonResponsibles",
						"Status"
					].forEach(function(sProperty) {
						delete mTask[sProperty];
					});
					mTask.Links = [];
					let taskResponsibles = [];
					if (mTask.Responsibles.__list !== undefined) {
						if (mTask.Responsibles.__list.length > 0) {
							mTask.Responsibles.__list.forEach(element => {
								taskResponsibles.push({
									UserID: oModel.getProperty("/" + element).UserID,
								});
							});
						}
					}
					mTask.Responsibles = taskResponsibles;
					// Fill missing data for the tasks from the action
					mTask.ActionID = mTask.ActionID ? mTask.ActionID : mData.ID;
					mTask.MISSolutionID = mTask.MISSolutionID ? mTask.MISSolutionID : mData.MISSolutionID;
					mTask.OrgID = mTask.OrgID ? mTask.OrgID : mData.OrgID;
					mTask.PeriodID = mTask.PeriodID ? mTask.PeriodID : mData.PeriodID;
					actionTasks.push(mTask);
				});
			}
			mData.Tasks = actionTasks;
			let PersonResponsibles = [];
			if (mModelData.PersonResponsibles.__list && mModelData.PersonResponsibles.__list.length > 0) {
				mModelData.PersonResponsibles.__list.forEach(element => {
					PersonResponsibles.push({
						UserID: oModel.getProperty("/" + element).UserID,
					});
				});
			}
			mData.PersonResponsibles = PersonResponsibles;
			return mData;
		},

		saveValues: function() {
			this.setBusy(true);

			if (!this.fireEvent("pressSave", {}, true)) {
				// PreventDefault in event
				return;
			}

			this._submitTableChanges().then(function(bResetChanges) {
				if (bResetChanges) {
					this.getModel().resetChanges();
				}
				this.setEditMode(false);
				this.setBusy(false);
			}.bind(this), function() { // Catch - errors will be shown in the table
				this.setBusy(false);
			}.bind(this));
		},


		/**
		 * Starts the export of the table data based on the exportColumns aggregation as CSV file.
		 *
		 * @returns {void}
		 * @public
		 */
		exportData: function(oEvent) {
			if (this.hasListeners("pressExport")) {
				return this.fireEvent("pressExport");
			}

			let aKeptKeys = ["sorters", "filters", "parameters", "path"];
			let oRowBindingInfo = jQuery.extend({}, this.getRowBindingInfo());
			Object.keys(oRowBindingInfo).forEach(function(sKey) {
				if (aKeptKeys.indexOf(sKey) < 0) {
					delete oRowBindingInfo[sKey];
				}
			});
			let aExcelCols = "";
			if (oEvent.getSource().getProperty("text").includes("with")) {
				aExcelCols = oRowBindingInfo.parameters.columnConfigOther;
			} else {
				aExcelCols = oRowBindingInfo.parameters.columnConfig;
			}
			if (!aExcelCols || aExcelCols.length === 0) {
				MessageBox.error("Export template did not contain any valid properties. Cannot export.", {
					styleClass: MISDevice.getContentDensityClass()
				});
				return "";
			}

			if (!Array.isArray(oRowBindingInfo.sorter)) {
				oRowBindingInfo.sorter = [];
			}
			oRowBindingInfo.sorter = oRowBindingInfo.sorter.concat(this.getRowBinding().aSorters);

			if (!Array.isArray(oRowBindingInfo.filters)) {
				oRowBindingInfo.filters = [];
			}
			oRowBindingInfo.filters = oRowBindingInfo.filters.concat(this.getRowBinding().aFilters);



			let oModel = this.getModel();
			let oi18nModel = this.getModel("i18n").getResourceBundle();
			let filter = oRowBindingInfo.filters;
			let aSorter = oRowBindingInfo.sorter;
			let dataPath = oRowBindingInfo.path;
			let viewName = oRowBindingInfo.parameters.viewName;
			let sExportFileName = this.getExportFilename();
			// In case diffferent expands are set for the export than for the list
			let sExpands = this.getExportExpands();
			if (sExpands) {
				oRowBindingInfo.parameters = oRowBindingInfo.parameters ? oRowBindingInfo.parameters : {};
				oRowBindingInfo.parameters.expand = sExpands;
			} else {
				sExpands = oRowBindingInfo.parameters.expand;
			}

			//Changes for the A2A Risk/RiskIssue/TRM - Actions/AssuranceActivities export
			if (viewName === "mis.features.a2a.risk.RiskAction") {
				dataPath = "/ExportA2ARiskListsSet";
				sExpands = "RelatedActions,RelatedActions/ObjLinkToAction/PersonResponsibles,PersonResponsibles";
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("RiskObjType", ModelFilterOperator.EQ, constants.RISKEXPORT_RISKOBJECTYPES
					.RISK));
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("ListType", ModelFilterOperator.EQ, constants.RISKEXPORT_LISTTYPE.ACTION));
				filter = oRowBindingInfo.filters;
			} else if (viewName === "mis.features.a2a.risk.RiskAssurance") {
				dataPath = "/ExportA2ARiskListsSet";
				sExpands = "RelatedActivities,RelatedActivities/ObjLinkToActivity";
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("RiskObjType", ModelFilterOperator.EQ, constants.RISKEXPORT_RISKOBJECTYPES
					.RISK));
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("ListType", ModelFilterOperator.EQ, constants.RISKEXPORT_LISTTYPE
					.ASSURANCE_ACTIVITIES));
				filter = oRowBindingInfo.filters;
			} else if (viewName === "mis.features.a2a.riskIssue.RiskActions") {
				dataPath = "/ExportA2ARiskListsSet";
				sExpands = "RelatedActions,RelatedActions/ObjLinkToAction/PersonResponsibles,PersonResponsibles";
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("RiskObjType", ModelFilterOperator.EQ, constants.RISKEXPORT_RISKOBJECTYPES
					.RISKISSUE));
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("ListType", ModelFilterOperator.EQ, constants.RISKEXPORT_LISTTYPE.ACTION));
				filter = oRowBindingInfo.filters;
			} else if (viewName === "mis.features.a2a.riskIssue.RiskAssurance") {
				dataPath = "/ExportA2ARiskListsSet";
				sExpands = "RelatedActivities,RelatedActivities/ObjLinkToActivity";
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("RiskObjType", ModelFilterOperator.EQ, constants.RISKEXPORT_RISKOBJECTYPES
					.RISKISSUE));
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("ListType", ModelFilterOperator.EQ, constants.RISKEXPORT_LISTTYPE
					.ASSURANCE_ACTIVITIES));
				filter = oRowBindingInfo.filters;
			} else if (viewName === "mis.features.a2a.trm.TaskRiskActions") {
				dataPath = "/ExportA2ARiskListsSet";
				sExpands = "RelatedActions,RelatedActions/ObjLinkToAction/PersonResponsibles,PersonResponsibles";
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("RiskObjType", ModelFilterOperator.EQ, constants.RISKEXPORT_RISKOBJECTYPES
					.TRMRISK));
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("ListType", ModelFilterOperator.EQ, constants.RISKEXPORT_LISTTYPE
					.ACTION));
				filter = oRowBindingInfo.filters;
			} else if (viewName === "mis.features.pr.risk.RiskAction") {
				dataPath = "/ExportA2ARiskListsSet";
				sExpands = "RelatedActions,RelatedActions/ObjLinkToAction/PersonResponsibles,PersonResponsibles";
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("RiskObjType", ModelFilterOperator.EQ, constants.RISKEXPORT_RISKOBJECTYPES
					.RISK));
				oRowBindingInfo.filters = oRowBindingInfo.filters.concat(new ModelFilter("ListType", ModelFilterOperator.EQ, constants.RISKEXPORT_LISTTYPE.ACTION));
				filter = oRowBindingInfo.filters;
			}

			//var aCols = oRowBindingInfo.parameters.columnConfig;
			let oSource = oRowBindingInfo.parameters.source;
			this.setBusy(true);
			let that = this;
			var oData = oModel.read(
				dataPath, {
					method: "GET",
					filters: filter,
					sorters: aSorter,
					urlParameters: {
						"$expand": sExpands,
						"$skip": 0,
						"$top": 99999999
					},
					success: function(oData2) {
						//Create JSON Model
						let oExcelJSONModel = new sap.ui.model.json.JSONModel();
						oExcelJSONModel.setData(oData2.results);
						var aExportPath, oSettings, oSheet;
						aExportPath = oExcelJSONModel.getProperty("/");
						if (oSource === oi18nModel.getText("navigationSetupAdvancedNavListItemText")) {
							QuickExcelFormatterSetup.formatProperties(oExcelJSONModel, viewName, oModel);
						} else if (oSource === oi18nModel.getText("navigationA2ASpecificNavListItemText")) {
							QuickExcelFormatterA2A.formatProperties(oExcelJSONModel, viewName, oModel);
						} else {
							QuickExcelFormatter.formatProperties(oExcelJSONModel, viewName, oModel);
						}
						oSettings = {
							workbook: {
								columns: aExcelCols,
								context: {
									sheetName: "MIS Export"
								}
							},
							dataSource: aExportPath,
							fileName: sExportFileName
						};

						oSheet = new Spreadsheet(oSettings);
						oSheet.build()
							.then(function() {
								that.setBusy(false);
							});
					}
				}
			);

			this.getModel().setSizeLimit(99999999);

			return "";

		},


		/**
		 * Make sure the do data text is not shown while the busy indicator is active
		 * @param {boolean} bBusy set the busy state of this control
		 * @returns {boolean} if the busy state was successful applied
		 */
		setBusy: function(bBusy) {
			let bMobile = !this.setNoData;

			/* eslint-disable sap-ui5-no-private-prop */
			let fnSetNoData, fnGetNoData, fnOriginalSetBusy;
			if (bMobile) {
				fnSetNoData = this.setNoDataText.bind(this);
				fnGetNoData = this.getNoDataText.bind(this);
				fnOriginalSetBusy = sap.m.Table.prototype.setBusy;
			} else {
				fnSetNoData = this.setNoData.bind(this);
				fnGetNoData = this.getNoData.bind(this);
				fnOriginalSetBusy = sap.ui.table.Table.prototype.setBusy;
			}
			/* eslint-enable sap-ui5-no-private-prop */


			if (bBusy) {
				// Remove No Data
				this._oldNoDataText = fnGetNoData();
				fnSetNoData(" ");
			} else {
				// Restore No Data
				if (fnGetNoData() === " ") {
					fnSetNoData(this._oldNoDataText);
				}
			}

			return fnOriginalSetBusy.apply(this, arguments);
		}

	};

	return QuickEditMixin;

});