sap.ui.define([
	"sap/ui/base/Object",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/base/Log",
	"sap/base/strings/formatMessage",
	"mis/common/models/ErrorHandler",
	"mis/common/util/MessageUtil",
	"mis/common/constants/constants",
	"sap/m/MessageBox",
	"sap/m/MessageToast"
], function(UI5Object, Filter, FilterOperator, Log, formatMessage, ErrorHandler, MessageUtil, constants, MessageBox, MessageToast) {
	"use strict";

	// TODO: Migrate to new mis.common.controls.textobject.utils.TextObjectHelper class


	const mCountCommands = {
		// Lists
		"Versions": {
			sExpandEntity: "/Versions",
			sViewModelPath: "/sVersionsCount"
		},
		"Attachments": {
			sExpandEntity: "/Attachments",
			sViewModelPath: "/sAttachmentsCount"
		},
		"Links": {
			sExpandEntity: "/Links",
			sViewModelPath: "/sExternalLinksCount"
		},
		"Comments": {
			sExpandEntity: "/Comments",
			sViewModelPath: "/sCommentsCount"
		},
		"CommentsStrategicPillars": {
			sExpandEntity: "/Comments",
			sViewModelPath: "/sSPCommentsCount"
		},
		"Shares": {
			sExpandEntity: "/Shares",
			sViewModelPath: "/sSharedObjectsCount"
		},
		"OrgUnits": {
			sExpandEntity: "/OrgUnits",
			sViewModelPath: "/sRelatedOrgUnitsCount"
		},

		// Related Objects
		[constants.TEXT_OBJECT_TYPES.ACTION]: {
			sExpandEntity: "/RelatedActions",
			sViewModelPath: "/sRelatedActionsCount"
		},
		[constants.TEXT_OBJECT_TYPES.RISK]: {
			sExpandEntity: "/RelatedRisks",
			sViewModelPath: "/sRelatedRisksCount"
		},
		[constants.TEXT_OBJECT_TYPES.TRMRISK]: {
			sExpandEntity: "/RelatedRiskTrm",
			sViewModelPath: "/sRelatedTrmRisksCount"
		},
		[constants.TEXT_OBJECT_TYPES.RISKISSUE]: {
			sExpandEntity: "/RelatedRiskIssues",
			sViewModelPath: "/sRelatedRiskIssuesCount"
		},
		[constants.TEXT_OBJECT_TYPES.INDICATOR]: {
			sExpandEntity: "/RelatedIndicators",
			sViewModelPath: "/sRelatedIndicatorsCount"
		},
		[constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE]: {
			sExpandEntity: "/RelatedStrategicObjectives",
			sViewModelPath: "/sRelatedStrategicObjectivesCount"
		},
		[constants.TEXT_OBJECT_TYPES.ACTIVITY]: {
			sExpandEntity: "/RelatedActivities",
			sViewModelPath: "/sRelatedActivitiesCount"
		},
		[constants.TEXT_OBJECT_TYPES.FINDING]: {
			sExpandEntity: "/RelatedFindings",
			sViewModelPath: "/sRelatedFindingsCount"
		},
		[constants.TEXT_OBJECT_TYPES.MEETING]: {
			sExpandEntity: "/RelatedMeetings",
			sViewModelPath: "/sRelatedMeetingsCount"
		}
	};


	return UI5Object.extend("mis.common.models.TextObjectUtil", {


		/**
		 * share the textobject with the given orgUnit. the text object is identified by the path
		 * because share is implemented as a Navigation in the OData service
		 *
		 * @param  {object} oODataModel 			reference to the odata model
		 * @param  {string} sPath       			path of the share navigation of the text object in odata
		 * @param  {string} sSelectedOrgUnit		OrgUnitID to share the object with
		 * @param  {string} sPerspectiveID			Target perspective in the receiving OrgUnit
		 * @param  {string} sStrategicPillarID		Target strategic pillar in the receiving OrgUnit
		 * @return {Promise}            			fulfilled when there was a successful create.
		 *                                          rejected when the share could not be created.
		 */
		shareTextObjectWithOrgUnit: function(oODataModel, sPath, sSelectedOrgUnit, sPerspectiveID, sStrategicPillarID) {
			return new Promise(function(fullfill, reject) {
				const mData = {
					OrgID: sSelectedOrgUnit
				};

				if (sPerspectiveID) {
					mData.PerspectiveID = sPerspectiveID;
				}

				if (sStrategicPillarID) {
					mData.StrategicPillarID = sStrategicPillarID;
				}

				oODataModel.create(sPath, mData, {
					success: function() {
						fullfill();
					},
					error: function() {
						reject();
					}
				});

			});
		},

		/**
		 * move the textobject to the given orgUnit. the text object is identified by the path
		 * because move is implemented as a Navigation in the OData service
		 *
		 * @param  {object} oODataModel 			reference to the odata model
		 * @param  {string} sPath       			path of the move navigation of the text object in odata
		 * @param  {string} sSelectedOrgUnit		OrgUnitID to move the object to		 
		 * @return {Promise}            			fulfilled when there was a successful create.
		 *                                          rejected when the share could not be created.
		 */
		moveTextObjectToOrgUnit: function(oODataModel, sPath, sSelectedOrgUnit) {
			return new Promise(function(fullfill, reject) {
				const mData = {
					MovedOrgId: sSelectedOrgUnit
				};

				oODataModel.create(sPath, mData, {
					success: function() {
						fullfill();
					},
					error: function() {
						reject();
					}
				});

			});
		},

		deleteTextObject: function(oODataModel, sKey) {
			return new Promise(function(fullfill, reject) {
				oODataModel.remove(sKey, {
					eTag: "*", //Always force delete
					success: function() {
						Log.info("deleting text object succeeded ", "",
							"TextObjectController");
						fullfill();
					},
					error: function() {
						Log.error("deleting text object failed", "",
							"TextObjectController");
						reject();
					}
				});
			});
		},


		/**
		 * save the changes to the given text object.
		 * if an etag problem is encountered then a confirmation message is shown. if the user
		 * chooses to overwrite then a second save call is triggered with etag set to * to
		 * force the overwrite.
		 *
		 * @param  {object} oContext              the object context
		 * @param  {object} oElementBinding       the element binding
		 * @param  {object} oData       data of the changed object
		 * @param  {object} oResourceBundle resource bundle
		 * @param  {string} sTextObjectTypeName the text object type
		 * @return {Promise}            fulfilled when there was a successful save.
		 *                              rejected when the object could not be saved.
		 */
		updateTextobjectWithETagHandling: function(oContext, oElementBinding, oData, oResourceBundle, sTextObjectTypeName) {
			let that = this;

			return new Promise(function(fullfill, reject) {

				that._updateTextObject(oContext, oElementBinding, oData, false).then(function() {
					//promise fulfilled --> save successful
					fullfill();
				}).catch(function(oError) {
					//promise rejected --> save failed
					that.confirmAndForceSave(oResourceBundle, sTextObjectTypeName, oError, oContext
						.getModel(), oContext.getPath(), oData,
						fullfill, reject);
				});
			});
		},

		/**
		 * do an update of the text object back to the backend odata service
		 * @param  {object} oContext              the object context
		 * @param  {object} oElementBinding       the element binding
		 * @param  {object} oData                 data containing the text object with changes
		 * @param  {boolean} bForce               if true etag is set to * to force an update
		 * @return {Promise}            		  fulfilled when there was a successful save.
		 *                                        rejected when the object could not be saved.
		 */
		_updateTextObject: function(oContext, oElementBinding, oData, bForce) {
			return new Promise(function(fullfill, reject) {

				let oODataModel = oContext.getModel();
				let oParams = {
					success: function() {
						oODataModel.setRefreshAfterChange(true);
						//trigger a manual refresh of the text object because in odata batch mode
						//only a post is triggered and no read (in no batch mode it works without this)
						if (oElementBinding) {
							oElementBinding.refresh();
						} else {
							oODataModel.read(oContext.getPath());
						}

						Log.info("saving text object succeeded ", "",
							"TextObjectController");
						fullfill();
					},
					error: function(oError) {
						oODataModel.setRefreshAfterChange(true);
						reject(oError);
					}
				};

				//force an overwrite of the version in the backend
				if (bForce) {
					oParams.eTag = "*";
				}

				//disable the refresh because the update will trigger an automatic
				//GET call even if the update throws an error and this fetches the new data and etag
				//which is a problem because the second time trying to save will always work.
				oODataModel.setRefreshAfterChange(false);
				oODataModel.update(oContext.getPath(), oData, oParams);
			});
		},

		/**
		 * check the oError object for etag problems.
		 * in case etag problems are found get the confirmation for overwrite from the user
		 * and trigger the update
		 * @param  {object} oResourceBundle       resource bundle
		 * @param  {string} sTextObjectTypeName   the text object type
		 * @param  {object} oError           	  error object returned from odata update function
		 * @param  {object} oODataModel           instance of the odata model
		 * @param  {string} sPath                 path of the specific text object entity to update
		 * @param  {object} oData                 data containing the text object with changes
		 * @param  {function} fnFullfill          success callback
		 * @param  {function} fnReject            error callback
		 */
		confirmAndForceSave: function(oResourceBundle, sTextObjectTypeName, oError, oODataModel, sPath, oData, fnFullfill,
			fnReject) {
			let that = this;

			//could not save, check oError for etag problem
			if (oError.statusCode !== 412 && oError.statusCode !== "412") {
				//not an etag locking problem, nothing the user can do
				Log.error("saving text object failed: " + oError.statusCode, "", "TextObjectController");
				fnReject();
				return;
			}

			Log.error("saving text object failed - ETag problem", "", "TextObjectController");

			this.showETagLockingConfirmation(oResourceBundle, sTextObjectTypeName, oError).then(function() {
				//promise fullfilled --> user chooses to save object with force etag overwrite
				that._updateTextObject(oODataModel.createBindingContext(sPath), null, oData, true /*bForce*/ )
					.then(function() {
						//promise fullfilled -> save successfull
						fnFullfill();
					}).catch(function() {
						//promise rejected --> force write failed, just fail
						fnReject();
					});
			}).catch(function() {
				//promise rejected --> user chooses not to overwrite the object
				fnReject();
			});
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// User Interaction Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * show a confirmation messagebox to confirm if the user wants to delete
		 * a text object
		 * @param {object} oResourceBundle The resource bundle for getting the translated texts.
		 * @param {string} sTextObjectTypeName The type name of the object to delete.
		 * @return {Promise} promise that gets fulfilled when the user chooses yes in the
		 *                           confirmation, otherwise it gets rejected
		 */
		showDeleteConfirmation: function(oResourceBundle, sTextObjectTypeName) {
			return MessageUtil.confirm(
				formatMessage(oResourceBundle.getText("generalDeleteConfirmationTitle"), [
					sTextObjectTypeName
				]),
				formatMessage(oResourceBundle.getText("generalDeleteConfirmation"), [sTextObjectTypeName
					.toLowerCase()
				])
			);
		},

		/**
		 * show a confirmation messagebox to confirm if the user wants to overwrite the
		 * text object.
		 * @param {object} oResourceBundle resource bundle
		 * @param {string} sTextObjectTypeName the text object type name
		 * @param {object} oError 	error object form odata save function used to get the error message from the server
		 * @return {Promise} promise that gets fullfilled when the user chooses yes in the
		 *                           confirmation, otherwise it gets rejected
		 */
		showETagLockingConfirmation: function(oResourceBundle, sTextObjectTypeName, oError) {
			let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
			let sMessage = oErrorDetails.sMessage + "\n" + formatMessage(
				oResourceBundle.getText("generalOverwriteConfirmation"), [sTextObjectTypeName.toLowerCase()]
			);

			return MessageUtil.confirm(
				formatMessage(
					oResourceBundle.getText("generalOverwriteConfirmationTitle"), [sTextObjectTypeName]
				),
				sMessage
			);
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Count of attached Objects Helper Methods
		// /////////////////////////////////////////////////////////////////////////////


		/**
		 * Returns the relative list path of the counted objects and the absolute ViewModel path of the corresponding count
		 *
		 * @param {string} sType Type of object - can be either one of the constants.TEXT_OBJECT_TYPES.*-constants or "Versions", "Attachments", "Links", "Comments", "Shares", "OrgUnits"
		 * @returns {map} an object vontaining the properties "sExpandEntity" and "sViewModelPath"
		 */
		getCountCommand: function(sType) {
			return mCountCommands[sType];
		},


		clearCounts: function(oViewModel) {
			const aRefreshCommands = Object.values(mCountCommands);

			for (let i = 0; i < aRefreshCommands.length; i++) {
				oViewModel.setProperty(aRefreshCommands[i].sViewModelPath, "");
			}
		},

		executeRefreshCommands: function(oODataModel, oViewModel, aRefreshCommands, sTextObjectPath) {
			for (let i = 0; i < aRefreshCommands.length; i++) {
				//clear the count before fetching
				oViewModel.setProperty(aRefreshCommands[i].sViewModelPath, "");
				this._refreshNavigationCounts(oODataModel,
					oViewModel,
					sTextObjectPath,
					aRefreshCommands[i].sExpandEntity,
					aRefreshCommands[i].sViewModelPath);
			}
		},



		_refreshNavigationCounts: function(oODataModel, oViewModel, sTextObjectPath, sExpandEntity, sViewModelPath) {
			let sFullPath = sTextObjectPath + sExpandEntity + "/$count";
			if (oViewModel.oData.sSelectedSubTabKey === "StrategicPillars") {
				//sFullPath = sFullPath + "?&$filter=ObjectType eq 'SP'";
				let aFilter = [new Filter({
					path: "ObjectType",
					operator: FilterOperator.EQ,
					value1: "SP"
				})];
				oODataModel.read(sFullPath, {
					filters: aFilter,
					success: function(sCount) {
						oViewModel.setProperty(sViewModelPath, sCount);
						//refresh issue, forced refresh to ensure editor height is reset only for orgunits count update					
						oViewModel.refresh(true);
					},
					error: function(oError) {
						//TODO do we need errror handling for this?
					}
				});
			} else {
				oODataModel.read(sFullPath, {
					success: function(sCount) {
						if (!sTextObjectPath.includes("MeetingTopicSet")) {
							oViewModel.setProperty(sViewModelPath, sCount);
							//refresh issue, forced refresh to ensure editor height is reset only for orgunits count update					
							oViewModel.refresh(true);
						}
					},
					error: function(oError) {
						//TODO do we need errror handling for this?
					}
				});
			}
		},


		/*
		 * fetch the url to a WAD or DS report.
		 * this is done via a deep create that returns a temporary object which contains the url.
		 */
		fetchTestReportURL: function(oODataModel, sReportTechnologyID, sReportID, aQueryVariables, sMISSolutionID,
			sBookmarkID, sPeriodID, sSyntax, aQueries) {
			return new Promise(function(fullfill, reject) {
				let sPath = "/ReportURLSet";
				let oPayload = {
					ReportTechnologyID: sReportTechnologyID,
					ReportID: sReportID,
					MISSolutionID: sMISSolutionID,
					QueryVariables: aQueryVariables,
					Queries: aQueries,
					Syntax: sSyntax
				};

				if (sBookmarkID) {
					oPayload.BookmarkID = sBookmarkID;
				}

				if (sPeriodID) {
					oPayload.PeriodID = sPeriodID;
				}

				oODataModel.create(sPath, oPayload, {
					success: function(oData) {
						fullfill(oData.ReportTestURL);
					},
					error: function(oError) {
						reject(ErrorHandler.parseErrorResponse(oError));
					}
				});
			});
		},


		/*
		 * restore a deleted PIV
		 */
		restorePIV: function(oODataModel, sMISSolutionID, sPeriodIndicatorVariantID) {
			return new Promise(function(fullfill, reject) {

				oODataModel.callFunction("/RestorePIV", {
					method: "POST",
					urlParameters: {
						ID: sPeriodIndicatorVariantID,
						MISSolutionID: sMISSolutionID
						// ObjectType: "IV"
					},
					success: function(oData) {
						fullfill(oData);
					},
					error: function(oError) {
						reject(oError);
					}
				});

			});
		},

		/**
		 * Related object table in details screen
		 *
		 * @param {map} mOptions - Named parameters
		 * @param {string} mOptions.listPath - The path of the related objects list
		 * @param {sap.m.List} mOptions.table - The table control to be bound
		 * @param {sap.m.ListItem} mOptions.template - The table item template
		 * @param {string} [mOptions.panel] - The panel control around the table (containing the header with count)
		 * @param {string} [mOptions.panelTitlePath] - The path of the i18n text binding for the panel header
		 * @param {string} [mOptions.title] - The title control of the panel
		 * @param {int} [mOptions.length=100] - Maximum number of items to show
		 * @param {bool} [mOptions.version=false] - If version is set, the table will not be bound but made invisible
		 */
		bindRelated: function(mOptions) {
			mOptions = Object.assign({
				// Defaults
				listPath: "",

				table: null,
				template: null,

				panel: null,
				panelTitlePath: "",
				title: null,

				length: 100,
				version: false
			}, mOptions);

			if (!mOptions.table) {
				Log.error("[TextObjectUtil] bindRelated: No table control given");
				return;
			}
			if (!mOptions.template) {
				Log.error("[TextObjectUtil] bindRelated: No template control given");
				return;
			}
			if (!mOptions.listPath) {
				Log.error("[TextObjectUtil] bindRelated: No listPath for the objects given");
				return;
			}

			const oMainControl = mOptions.panel || mOptions.table;
			if (mOptions.version) {
				oMainControl.setVisible(false);
				return;
			}
			oMainControl.setVisible(true);


			if (mOptions.title) {
				mOptions.title.bindProperty("text", {
					parts: [mOptions.panelTitlePath, mOptions.listPath],
					formatter: function(sText, aObjects) {
						aObjects = Array.isArray(aObjects) ? aObjects : [];
						return (sText || "") + " (" + aObjects.length + ")";
					}
				});
			}

			mOptions.table.bindItems({
				path: mOptions.listPath,
				parameters: {
					expand: mOptions.parameter ? mOptions.parameter : ""
				},
				template: mOptions.template,
				length: mOptions.length
			});

		},

		unbindRelated: function(oRelatedTitle, oRelatedTable) {
			oRelatedTitle.unbindProperty("headerText");
			oRelatedTable.unbindItems();
		},

		isValid: function(mData) {
			Log.error("Validation not implemented for " + this.getMetadata().getName());
			return true;
		},

		/**
		 * Shows a success message.
		 * @param {string} sSuccessMessage The success message to show.
		 */
		showSuccessMessage: function(sSuccessMessage) {
			MessageToast.show(sSuccessMessage);
		},

		/*
				just a small wrapper to keep the interface of textObjectDetailController stable
		*/
		_redirectMessages: function(mResponse, sBindingPath) {
			let oModel = this.getModel();
			ErrorHandler.redirectMessages(oModel, mResponse, sBindingPath);
		},

		/**
		 * returns a function that is called after a text object was created successfully
		 * @param  {string} sMISSolutionID id of MIS solution like "A2A", "WR" or "PR"
		 * @returns {[type]} [description]
		 */
		_getSuccessfullCreatedHandler: function(oView, sMISSolutionID) {
			let oResourceBundle = oView.getModel("i18n").getResourceBundle();
			return function(oData) {
				this.showSuccessMessage("Comment Copied Successfully");
			}.bind(this);
		},

		onCopyComment: function(oCtx, sPath, oView, sMISSolutionID) {
			var oModel = oView.getModel();
			var sRefPeriodId = oModel.getProperty(sPath).PeriodID;
			const mData = this.createSaveData(oCtx, sMISSolutionID, sRefPeriodId);
			if (!constants.RUNTIME.VALIDATE || this.isValid(mData)) {
				let oBindingObj = oView.getModel().getProperty(oCtx.sDeepPath.split("/Comments")[0]);
				let sPeriodId = oBindingObj.PeriodID;
				let fnSuccess = this._getSuccessfullCreatedHandler(oView, sMISSolutionID);
				let sBindingPath = oCtx.getPath();
				let sCmtPath;
				if (sPeriodId === constants.PERIODS.REPORT_ID) {
					sPeriodId = constants.PERIODS.CURRENT_ID;
				} else if (sPeriodId === constants.PERIODS.CURRENT_ID) {
					sPeriodId = constants.PERIODS.FUTURE_ID;
				} else if (sPeriodId !== constants.PERIODS.FUTURE_ID) {
					const currentDate = new Date();
					const sCurrentMonth = currentDate.getMonth() + 1;
					const sCurrentYear = currentDate.getFullYear();
					const year = parseInt(sPeriodId.substring(0, 4));
					let sPrevReportPeriod = (sCurrentMonth <= 2) ? (sCurrentMonth + 10) : (sCurrentMonth - 2);
					if (parseInt(sPeriodId.substring(4, 6)) === sPrevReportPeriod && sCurrentYear === year) {
						sPeriodId = constants.PERIODS.REPORT_ID;
					} else {
						let month = (parseInt(sPeriodId.substring(4, 6)) % 12) + 1;
						if (month === 1) year = year + 1;
						if (month < 10) month = "0" + month;
						sPeriodId = year + "" + month;
					}
				}
				if (oCtx.sDeepPath.includes("PRSet")) {
					sCmtPath = "/PRSet(PeriodID='" + sPeriodId + "',OrgID='" + oBindingObj.OrgID + "')/Comments";
				} else if (oCtx.sDeepPath.includes("A2ASet")) {
					sCmtPath = "/A2ASet(PeriodID='" + sPeriodId + "',OrgID='" + oBindingObj.OrgID + "')/Comments";
				} else {
					sCmtPath = oCtx.sDeepPath.split("(")[0] + "(ID=guid'" + oBindingObj.ID + "',MISSolutionID='" + oBindingObj.MISSolutionID + "',PeriodID='" +
						sPeriodId + "',SharedOrgID='" + oBindingObj.SharedOrgID + "')/Comments";
				}
				oModel.create(sCmtPath, mData, {
					success: function() {
						oModel.deleteCreatedEntry(oCtx);
						fnSuccess.apply(this, arguments);
					}.bind(this),
					error: function(mResponse) {
						try {
							this._redirectMessages(mResponse, sBindingPath);
						} catch (ex) {
							MessageBox.error("Unknown Error", {
								// id: "serviceErrorMessageBox",
								details: ex,
								actions: [MessageBox.Action.CLOSE]
							});
						}
					}.bind(this)
				});
			} else {
				Log.error("Copy is not possible due to validation errors.");
			}
		},

		createSaveData(oCtx, sMISSolutionID, sRefPeriodId) {
			let oData = jQuery.extend({}, oCtx.getObject());
			oData.CopyProperties.RefID = oData.ID;
			oData.CopyProperties.RefPeriodID = sRefPeriodId;
			oData.CopyProperties.RefSolutionID = sMISSolutionID;
			// Remove the expanded data for the following properties otherwise we get an error on save
			[
				"__metadata",
				"Attachments",
				"Restriction",
				"ID",
				"ChangeProperties"
			].forEach(function(sProperty) {
				delete oData[sProperty];
			});
			delete oData.CopyProperties.__metadata;
			return oData;
		},

	});

});