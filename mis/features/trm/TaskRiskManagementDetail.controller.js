sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/common/valuehelps/ValueHelps",
	"mis/features/trm/HistoricTRMDialogController",
	"mis/common/util/MISDevice",
	"mis/common/textObject/formatter",
	"mis/common/util/Dialogs",
	"sap/m/Text",
	"sap/base/Log",
	"mis/common/models/ErrorHandler",
	"mis/common/valuehelps/OrgUnitAndPerspectiveSelector",
	"sap/m/MessageBox"
], function(
	TextObjectDetailController, JSONModel, MISRouter, constants, ValueHelps, HistoricTRMDialogController,
	MISDevice, formatter, Dialogs, Text, Log, ErrorHandler, OrgUnitAndPerspectiveSelector, MessageBox
) {
	"use strict";

	/*
	 */
	return TextObjectDetailController.extend("mis.features.trm.TaskRiskManagementDetail", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oRelatedActionsTable: null,
		_oRelatedActionsTableTemplate: null,

		_formatters: formatter,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * create viewModel and attach MISRouter events.
		 */
		onInit: function() {
			if (TextObjectDetailController.prototype.onInit) {
				TextObjectDetailController.prototype.onInit.apply(this, arguments);
			}

			if (this.getRouter()) {
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_TRM,
					this._onNavigatedToTextObject, this);
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_TRM,
					this._onNavigatedToNewTextObject, this);
			}

			this._oViewModel.setProperty("/bShowRiskMapEnabled", false);
			this._oViewModel.setProperty("/bShowRiskMapVisible", false);
			this._oViewModel.setProperty("/bShowHeaderTrendIcon", true);
			this._oViewModel.setProperty("/bfavIcon", true);
			this._oViewModel.setProperty("/bEndDateEditable", false);

			this._oRelatedActionsTable = this.byId("relatedActionsTable");
			this._oRelatedActionsTableTemplate = this._oRelatedActionsTable.getItems()[0];
			this._oRelatedActionsTable.removeAllItems();

			let aAdditionalButtons = sap.ui.xmlfragment("mis.features.trm.AdditionalHeaderButtons", this);
			let oHeaderButtonToolbar = this.byId("headerButtonToolbar");
			aAdditionalButtons.forEach(oHeaderButtonToolbar.addContent.bind(oHeaderButtonToolbar));

		},

		/**
		 * unhook the MISRouter events
		 */
		onExit: function() {
			if (TextObjectDetailController.prototype.onExit) {
				TextObjectDetailController.prototype.onExit.apply(this, arguments);
			}

			//detach router events because the controller can be used in a Dialog
			//and after close of dialog the instance should disappear
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_TRM,
				this._onNavigatedToTextObject, this);
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_TRM,
				this._onNavigatedToNewTextObject, this);
		},

		_onNavigatedToTextObject: function(oEvent) {
			if (TextObjectDetailController.prototype._onNavigatedToTextObject) {
				TextObjectDetailController.prototype._onNavigatedToTextObject.apply(this, arguments);
			}

			//trigger the automatic switch to edit mode. used after copy of meeting
			//see afterViewBound function for switch to edit
			let oQuery = oEvent.getParameter("query");
			this._bSwitchToEditMode = oQuery && oQuery.editMode === "true";
		},

		onPressrelatedAction: function(oEvent) {
			// When in a dialog, do not navigate to the action but insted replace the dialog contents
			if (this._isRunningInDialog()) {
				const mAction = oEvent.getSource().getBindingContext().getProperty("ObjLinkToAction");
				this.getOwnerComponent().getTextObjectDialogHelper().showAction(
					mAction.MISSolutionID, mAction.ID, mAction.PeriodID
				);
				oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseControlelr
		// /////////////////////////////////////////////////////////////////////////////


		/**
		 * called when the user presses the "copy" button.
		 * let the user select and org unit and navigate to the new risk page.
		 */

		onCopy: function() {
			let oPromise = this._selectOrgUnitAndPerspective();
			oPromise.then(function onResolve(mSelected) {
				this._createTrmRiskCopy(mSelected);
			}.bind(this));
		},

		_createTrmRiskCopy: function(mSelected) {
			this._setViewBusy(true);

			let oODataModel = this.getView().getModel();
			let oRisk = this.getView().getBindingContext().getObject();

			this._fetchTrmRiskToCopy(oODataModel, oRisk.ID, oRisk.PeriodID, oRisk.MISSolutionID).then(function(
				mPayload) {
				mPayload.CopyProperties = {
					"RefID": oRisk.ID,
					"RefPeriodID": oRisk.PeriodID,
					"RefSolutionID": oRisk.MISSolutionID
				};
				mPayload.MISSolutionID = mSelected.SolutionID;
				mPayload.OrgID = mSelected.OrgID;
				mPayload.PerspectiveID = mSelected.PerspectiveID;
				mPayload.StrategicPillarID = mSelected.StrategicPillarID;

				let oBundle = this.getModel("i18n").getResourceBundle();

				this.getModel().create("/RiskTrmSet", mPayload, {
					success: function(oData) {
						this._setViewBusy(false);
						this.showSuccessMessage(oBundle.getText("trmRiskCopyOfRiskSuccess"));

						if (this._isRunningInDialog()) {
							this.shownInDialog(this._sMISSolutionID, oData.ID, oData.PeriodID, this._fnCloseDialog);
						} else {
							this.getRouter().navToTRM(oData.MISSolutionID, oData.ID, true, oData.PeriodID, true);
						}

					}.bind(this),
					error: function(oError) {
						this._setViewBusy(false);
						let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
						this.showErrorMessage(oErrorDetails.sMessage);
					}.bind(this)
				});
			}.bind(this));
		},


		onDelete: function() {
			const mTextObject = this.getView().getBindingContext().getProperty("");
			if (mTextObject.Published) {
				// Special case for published items: Do not allow delete and show dialog
				Dialogs.info({
					title: "{i18n>riskPublishedCannotDeleteTitle}",
					content: new Text({
						text: "{i18n>riskPublishedCannotDeleteText}"
					}),
					parent: this.getView()
				});
			} else {
				TextObjectDetailController.prototype.onDelete.apply(this, arguments);
			}
		},

		/**
		 * Entry function override
		 * Get called when the router wants to create a new risk object.
		 * @param  {object} oEvent event params
		 */
		_onNavigatedToNewTextObject: function(oEvent) {
			this._oRelatedActionsTable.unbindItems();

			if (TextObjectDetailController.prototype._onNavigatedToNewTextObject) {
				TextObjectDetailController.prototype._onNavigatedToNewTextObject.apply(this, arguments);
			}

			this.onSwitchedToCreateMode(constants.TEXT_OBJECT_TYPES.TRMRISK);

			let oODataModel = this.getOwnerComponent().getModel();
			let oQuery = oEvent.getParameter("query");
			this._bPutOnOverview = false;
			this._bPutOnStrategicPillar = false;
			if (oQuery) {
				if (oQuery.copyTextObjectID && oQuery.copyPeriodID) {
					this._fetchTrmRiskToCopy(
						oODataModel, oQuery.copyTextObjectID, oQuery.copyPeriodID, oQuery.copySolutionID
					);
				}

				if (oQuery.overview) {
					this._bPutOnOverview = true;
				}

				if (oQuery.strategicPillar) {
					this._bPutOnStrategicPillar = true;
				}
			}
		},

		/**
		 * get the data from the url query parameter and fetch the trim risk object to
		 * prefill the UI with its data.
		 * @param  {object} oODataModel   the odata model
		 * @param  {string} sTextObjectID id of the risk that will be fetched
		 * @param  {string} sPeriodID     id of the period of the risk that will be fetched
		 * @param  {string} sSolutionID   id of the current solution
		 *
		 * @return {Promise} Promise when copied Action is fetched
		 */
		_fetchTrmRiskToCopy: function(oODataModel, sTextObjectID, sPeriodID, sSolutionID) {
			return new Promise(function(fnResolve, fnReject) {
				this._clearFocusSubjectInputTimeout();
				let oKey = {
					"SharedOrgID": constants.GENERAL.NO_SHARED_ORGID,
					"MISSolutionID": sSolutionID,
					"ID": sTextObjectID,
					"PeriodID": sPeriodID
				};

				const pContextPromise = this._contextPending ? this._contextPending : Promise.resolve(this
					.getView()
					.getBindingContext());

				pContextPromise.then(function(oContext) {
					let sPath = this.getModel().createKey("/RiskTrmSet", oKey);
					this._setViewBusy(true);
					oODataModel.read(sPath, {
						urlParameters: {
							"$expand": this.getExpandsForViewBinding()
						},
						success: function(oData) {
							let oTrmRiskCopy = this._copyTrimRiskFields(oData);
							this._setViewBusy(false);
							fnResolve(oTrmRiskCopy);
						}.bind(this),
						error: function(oError) {
							this._setViewBusy(false);
							fnReject();
						}.bind(this)
					});
				}.bind(this));
			}.bind(this));
		},


		/**
		 * copy selected fields from the given risk object into the current context
		 * @param  {object} oRisk  			the source risk object to take the values of the fields from
		 *
		 * @return {object} Copied Action Object
		 */
		_copyTrimRiskFields: function(oRisk) {
			if (!oRisk) {
				Log.error("copy of trm risk fields not possible because no source RISK provided");
				return;
			}

			let mRiskCopy = {};
			let oTodayStartDate = new Date(Date.now());

			mRiskCopy.Subject = oRisk.Subject + " (Copy)";
			mRiskCopy.PeriodID = this._sPeriodID;
			mRiskCopy.StartDate = oTodayStartDate;
			mRiskCopy.EndDate = constants.GENERAL.END_OF_TIME;
			mRiskCopy.StatusID = "1";

			[
				"RiskCategoryMarker", "BackgroundKnowledgeID", "MarkerColor", "MarkerName",
				"Comments", "Description", "DownsideFigure", "DownsideImpact", "DownsideFigureTotal",
				"DownsideImpactTotal", "DownsideProbability", "ImpactDescription", "MainContributors",
				"ProbabilityDescription", "ReferenceValue", "ReputationalEffect", "RiskCategoryID",
				"RiskCategoryMonetary", "RiskFactors", "RiskID", "RiskTrmID", "UpsideFigure", "UpsideImpact",
				"UpsideFigureTotal", "UpsideImpactTotal", "UpsideProbability", "Grouping",
				"TrendID", "InternalInformation", "Currency", "RiskType", "RiskTypeName", "Delivery", "RiskFactorTypes"
			].forEach(function(sKey) {
				mRiskCopy[sKey] = oRisk[sKey];
			});

			// Special case: Cannot be copied across solutions
			if (this._sMISSolutionID === oRisk.MISSolutionID) {
				mRiskCopy.PerspectiveID = oRisk.PerspectiveID;
				mRiskCopy.PerspectiveShort = oRisk.PerspectiveShort;
				mRiskCopy.StrategicPillarID = oRisk.StrategicPillarID;
				mRiskCopy.StrategicPillarShort = oRisk.StrategicPillarShort;

			}
			mRiskCopy.MISSolutionID = this._sMISSolutionID;
			return mRiskCopy;
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.TRMRISK;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForRiskTrmInMISSolution(this._sTextObjectID, this._sMISSolutionID, this._sPeriodID);
		},

		supportsPerspectives: function() {
			return true;
		},

		supportsStrategicPillar: function() {
			return true;
		},

		supportsSharingToOtherOrgUnit: function() {
			return true;
		},

		supportsCopy: function() {
			return true;
		},

		supportsVersions: function() {
			return true;
		},

		supportsAttachments: function() {
			return !this._bPRAndPublished;
		},

		supportsExternalLinks: function() {
			return !this._bPRAndPublished;
		},

		supportsRelatedActions: function() {
			return true;
		},

		supportsRelatedRisks: function() {
			return true;
		},

		supportsRelatedIndicators: function() {
			return true;
		},

		supportsRelatedStrategicObjectives: function() {
			//strategic Objectives only exist in A2A
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
		},

		supportsAtAOnly: function() {
			//information that should be displayed in A2A only
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
		},

		supportsBreadcrumbs: function() {
			return true;
		},

		supportsAddingRelatedActions: function() {
			return !this._bPublished;
		},

		supportsRelatedActivities: function() {
			return !this._bPRAndPublished && this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
		},

		supportsRelatedMeetings: function() {
			return false;
		},

		getLinkingOrigin: function() {
			return constants.LINKING_ORIGIN_AREAS.TRM;
		},

		/**
		 * @param {string} sSharedOrgID the shared org unit id
		 * @return {string}  the full path to the action
		 */
		createKeyForTextObject: function(sSharedOrgID) {
			let oKey = {
				"SharedOrgID": sSharedOrgID ? sSharedOrgID : constants.GENERAL
					.NO_SHARED_ORGID, // TODO: This must be changed
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"PeriodID": this._sPeriodID
			};
			return this.getModel().createKey(this.getTextObjectCreatePath(), oKey);
		},

		/**
		 * @return {string}  the full path to the action version
		 */
		createKeyForTextObjectVersion: function() {
			let oKey = {
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"PeriodID": this._sPeriodID,
				"Version": this._sVersion
			};
			return this.getModel().createKey("/RiskTrmVersionSet", oKey);
		},

		/**
		 * @param {object} oODataModel the ODataModel
		 * @param {object} oRouter unused
		 * @param {object} oSettingsModel unused
		 * @param {object} oTextObjectRules the text object rules
		 * @return {object}  the prefilled new entry context to bind the view to in case of create mode
		 */
		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			this._contextPending = new Promise(function(fnResolve) {
				const fnDone = function(mOrgUnitDefaults) {
					let oContext = oODataModel.createEntry(this.getTextObjectCreatePath(), {
						properties: {
							Subject: "",
							MISSolutionID: this._sMISSolutionID,
							PeriodID: this._sPeriodID,
							OrgID: this._sOrgUnitID,
							StartDate: oTextObjectRules.getProperty("/DefaultStartdate"),
							EndDate: constants.GENERAL.END_OF_TIME,
							BackgroundKnowledgeID: "3",
							//ReputationalEffect: false,
							//Set -1 as workaround for null values
							UpsideImpact: "",
							UpsideProbability: "-1",
							DownsideImpact: "",
							DownsideProbability: "-1",
							StatusID: "1"
						}
					});

					delete this._contextPending;
					fnResolve(oContext);
				};

				oODataModel.read("/OrgUnitOptionsSet(MISSolutionID='" + this._sMISSolutionID + "',OrgID='" +
					this._sOrgUnitID + "')", {
						success: fnDone.bind(this),
						error: fnDone.bind(this, {
							Currency: "USD"
						})
					});

				this._oViewModel.setProperty("/bIsMonetary", null);
				this._oViewModel.setProperty("/bHasMarker", false);
				this._oViewModel.setProperty("/bPRRiskAndPublished", false);
				this._oViewModel.setProperty("/bPublished", false);

			}.bind(this));
			return this._contextPending;
		},


		onViewBoundToTextObject: function(oOdataModel, oTextObject) {
			if (TextObjectDetailController.prototype.onViewBoundToTextObject) {
				TextObjectDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}
			const bCanEdit = oTextObject.ChangeProperties.CanEdit;
			this._oViewModel.setProperty("/bCanEdit", bCanEdit);
			this._oViewModel.setProperty("/bActionsFilterActive", false);
			this._oViewModel.setProperty("/bStarredFilterActive", false);
			this._oViewModel.setProperty("/bIsAuthEdit", this._isAuthEdit());
			this.byId("starredFilterButton").setPressed(false);
			this.byId("starredFilterButton").setEnabled(true);

			this._bPublished = oTextObject.Published;
			this._bPRAndPublished = this._bPublished && this._sMISSolutionID === constants.MIS_SOLUTIONS.PR;
			// Added properties for easier and more consistent access across fragments
			this._oViewModel.setProperty("/bPRRiskAndPublished", this._bPRAndPublished);
			this._oViewModel.setProperty("/bPublished", this._bPublished);

			// In A2A show two fields: "Last Change" and "Last Published", in PR only show Last PublishDate as "Last Change"
			this._oViewModel.setProperty("/bShowLastChanged", this._sMISSolutionID !== constants.MIS_SOLUTIONS.PR || !
				this._bPublished);
			this._oViewModel.setProperty("/bShowLastPublishedAsChanged", this._bPRAndPublished);

			this._updateViewModel();

			this.bindRelatedActionTable();
			this._getFavIndicator(oTextObject);
			if (this._bSwitchToEditMode === true) {
				this._bSwitchToEditMode = false;
				this.onEdit();
			}
		},

		/*
		 * event handler for view event. hooked and called from base controller.
		 * remove bindings so the view is clean the next time it is shown.
		 */

		onAfterHide: function(oEvt) {
			this._getTextObjectUtil().unbindRelated(
				this.byId("idRelatedActionsTitle"),
				this._oRelatedActionsTable
			);
			if (TextObjectDetailController.prototype.onAfterHide) {
				TextObjectDetailController.prototype.onAfterHide.apply(this, arguments);
			}
		},

		_switchToNewMode: function() {
			TextObjectDetailController.prototype._switchToNewMode.apply(this, arguments);
			this._oViewModel.setProperty("/bShowRiskMapVisible", false);
			this.byId("idRelatedActionsPanel").setVisible(false);
		},

		_switchToEditMode: function() {
			TextObjectDetailController.prototype._switchToEditMode.apply(this, arguments);
			this._oViewModel.setProperty("/bShowRiskMapVisible", false);
		},

		_switchToDisplayMode: function() {
			TextObjectDetailController.prototype._switchToDisplayMode.apply(this, arguments);
			this._updateViewModel();
		},

		onCancelCreate: function() {
			this._oRelatedActionsTable.unbindItems();
			TextObjectDetailController.prototype.onCancelCreate.apply(this, arguments);
		},

		onCancelEdit: function() {
			TextObjectDetailController.prototype.onCancelEdit.apply(this, arguments);

			var bHasMarker = this.getView().getBindingContext().getProperty("RiskCategoryMarker");
			this._oViewModel.setProperty("/bHasMarker", bHasMarker);
		},

		refreshCounts: function(oModel, aRefreshCommands, sPath) {
			if (TextObjectDetailController.prototype.refreshCounts) {
				TextObjectDetailController.prototype.refreshCounts.apply(this, arguments);
			}

			// this.refreshTextObject();
			var sPath = (this._oViewModel.getProperty("/bStarredFilterActive")) ?
				"RelatedActionsOnlyStarred" :
				"RelatedActions";
			if (sPath === "RelatedActions") {
				sPath = (this._oViewModel.getProperty("/bActionsFilterActive")) ?
					"RelatedActionsIncludingClosed" :
					"RelatedActions";
			}
			this.refreshTextObject().then(
				function onSuccess(oData) {
					this.byId("idRelatedActionsTitle").bindProperty("text", {
						parts: ["i18n>generalRelatedActions", sPath],
						formatter: function(sText, aObjects) {
							aObjects = Array.isArray(aObjects) ? aObjects : [];
							return (sText || "") + " (" + aObjects.length + ")";
						}
					});
				}.bind(this),
				function onError() {

				}.bind(this));

		},

		_updateViewModel: function() {
			const oContext = this.getView().getBindingContext();
			if (oContext) {
				this._oViewModel.setProperty("/bShowRiskMapEnabled", !this._sVersion);
				this._oViewModel.setProperty("/bShowRiskMapVisible", !this._sVersion);
			}
		},

		onCreate: function() {
			if (this.byId("taskRiskManager").getValue().length > 0) {
				this._bRiskManager = true;
				this._oViewModel.setProperty("/RiskManagers", this.byId("taskRiskManager").getValue().map(mUser => {
					return {
						"UserID": mUser.UserID
					};
				}));
			} else {
				this._bRiskManager = false;
			}

			if (this.byId("trmOwner").getValue().length > 0) {
				this._bRiskOwner = true;
				this._oViewModel.setProperty("/RiskOwner", {
					"UserID": this.byId("trmOwner").getValue()
				});
			} else {
				this._bRiskOwner = false;
				this._oViewModel.setProperty("/RiskOwner", []);
			}


			if (this.byId("riskFactors").getValue().length > 0) {
				this._bRiskFactors = true;
				this._oViewModel.setProperty("/RiskFactorTypes", this.byId("riskFactors").getValue().map(mRiskFactor => {
					return {
						"FactorTypeID": mRiskFactor.FactorTypeID,
						"ParentID": mRiskFactor.ParentID,
						"CrtMode": "C",
						"IsObsolete": false
					};
				}));
			} else {
				this._bRiskFactors = false;
			}


			if (TextObjectDetailController.prototype.onCreate) {
				this.getModel().setRefreshAfterChange(true);
				TextObjectDetailController.prototype.onCreate.apply(this, arguments);
				//this._saveTrimRisk();
			}
		},

		onSave: function(oEvent) {
			if (this.byId("taskRiskManager").getValue().length > 0) {
				this._bRiskManager = true;
				this._oViewModel.setProperty("/RiskManagers", this.byId("taskRiskManager").getValue().map(mUser => {
					return {
						"UserID": mUser.UserID
					};
				}));
			} else {
				this._bRiskManager = false;
				this._oViewModel.setProperty("/RiskManagers", []);
			}

			if (this.byId("trmOwner").getValue().length > 0) {
				this._bRiskOwner = true;
				this._oViewModel.setProperty("/RiskOwner", {
					"UserID": this.byId("trmOwner").getValue()
				});
			} else {
				this._bRiskOwner = false;
				this._oViewModel.setProperty("/RiskOwner", []);
			}


			if (this.byId("riskFactors").getValue().length > 0) {
				this._bRiskFactors = true;
				this._oViewModel.setProperty("/RiskFactorTypes", this.byId("riskFactors").getValue().map(mRiskFactor => {
					return {
						"FactorTypeID": mRiskFactor.FactorTypeID,
						"ParentID": mRiskFactor.ParentID,
						"CrtMode": "C",
						"IsObsolete": false
					};
				}));
			} else {
				this._bRiskFactors = false;
			}
			this._oViewModel.setProperty("/sButtonClicked", oEvent.getSource().getProperty("text"));
			if (TextObjectDetailController.prototype.onSave) {
				this.getModel().setRefreshAfterChange(true); // this can be added in success call instead of here
				this._saveTrimRisk();
			}
		},

		_cleanMatrixChartData: function() {
			return new Promise(function(fnResolve, fnReject) {
				let oODataModel = this.getView().getModel();
				let oContext = this.getView().getBindingContext();
				let oShowOnMatrixChart = oContext.getProperty("ShowOnMatrixChart");

				if (oShowOnMatrixChart.length > 0) {
					let sChartPath = "/" + oShowOnMatrixChart[0];

					oODataModel.update(sChartPath, {
						RiskMapOffset: {
							UpsideY: 0,
							DownsideY: 0
						}
					}, {
						success: function() {
							fnResolve();
						},
						error: function() {
							fnReject();
						}
					});
				} else {
					fnResolve();
				}
			}.bind(this));
		},

		_saveTrimRisk: function() {
			let boundRM = this.getView().getBindingContext().getProperty("RiskManagers");
			let boundTO = this.getView().getBindingContext().getProperty("RiskOwner");
			let boundRF = this.getView().getBindingContext().getProperty("RiskFactorTypes");
			let clientRM = this.byId("taskRiskManager").getValue();
			let clientTO = this.byId("trmOwner").getValue();
			let clientRF = this.byId("riskFactors").getValue();
			//let strategicPillar = this.getView().byId("strategicPillarSelect").getSelectedKey();
			let iRMCount = 0,
				iRFCount = 0;
			boundRM.forEach(function(rm) {
				clientRM.forEach(function(item) {
					if (item.UserID == rm.match(/\b\d+\b/)[0]) {
						iRMCount++;
					}
				});
			});

			boundRF.forEach(function(rf) {
				clientRF.forEach(function(item) {
					let regex = /RiskFactorTypeVHSet\(FactorTypeID='(\d+)',ParentID='(\d+)'\)/;
					if (item.FactorTypeID == rf.match(regex)[1]) {
						iRFCount++;
					}
				});
			});

			if (iRMCount === boundRM.length && boundRM.length === clientRM.length && iRFCount === boundRF.length && boundRF.length === clientRF.length && this
				.getModel().hasPendingChanges() === false && this._oViewModel.getProperty(
					"/sButtonClicked") !== this.getOwnerComponent().getModel("i18n").getResourceBundle()
				.getText("riskConfirmAssessment") &&
				this.getView().byId("taskRiskManager").getEdit().pendingChanges === false && boundTO.UserID === clientTO) {
				this._switchToDisplayMode(this._isRunningInDialog());
				return;
			}

			let oModel = this.getModel();
			let oView = this.getView();

			const mData = this.createSaveData();

			let oContext = oView.getBindingContext();
			let sBindingPath = oContext.getPath();

			ErrorHandler.removeMessagesForPath("/risk");
			ErrorHandler.removeMessagesForContext(oContext);

			if (constants.RUNTIME.VALIDATE && this.isValid(mData) === false) {
				Log.error("Save is not possible due to validation errors.");
				return;
			}

			this._setViewBusy(true);


			if (this._bPutOnOverview) {
				mData["OverviewPosition"] = 1;
			}

			if (this._bPutOnStrategicPillar) {
				mData["StrategicPillarsPosition"] = 1;
			}

			oModel.create("/RiskTrmSet", mData, {
				success: function() {
					this._readTrmRiskData(oModel, oView);
					//adding below property in state model is to check for any changes done during editing in chartview
					this.getModel("state").setProperty("/A2AChartSaveCheck", true);
					this._cleanMatrixChartData();
				}.bind(this),
				error: function(oError) {
					try {
						this._redirectMessages(oError, sBindingPath);
					} catch (ex) {
						MessageBox.error("Unknown Error", {
							details: ex,
							styleClass: this.getOwnerComponent()
								.getContentDensityClass(),
							actions: [MessageBox.Action.CLOSE]
						});
					}
					this._setViewBusy(false);
					if (this._oViewModel.getProperty("/sButtonClicked") === this.getOwnerComponent().getModel("i18n").getResourceBundle()
						.getText(
							"riskConfirmAssessment")) {
						this._switchToEditMode(this._isRunningInDialog());
					}
				}.bind(this)
			});
		},

		//work around to show updated risk managers

		_readTrmRiskData: function(oModel, oView) {
			let oThis = this;
			let oKey = {
				"SharedOrgID": this._sOrgUnitID,
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"PeriodID": this._sPeriodID
			};
			let sPath = this.getModel().createKey("/RiskTrmSet", oKey);
			let oBundle = this.getModel("i18n").getResourceBundle();

			oModel.read(sPath, {
				urlParameters: {
					"$expand": this.getExpandsForViewBinding()
				},
				success: function() {
					oThis.getView().setBusy(false);
					oThis.getView().getModel().setRefreshAfterChange(true);
					oThis.getView().setBindingContext(null);
					if (oThis._oViewModel.getProperty("/sButtonClicked") === oBundle.getText("riskConfirmAssessment")) {
						oThis.showSuccessMessage(oBundle.getText("successMessageConfirmAssessText"));
					} else {
						oThis.showSuccessSaveMessage();
					}
					oModel.resetChanges();
					oThis._switchToDisplayMode(oThis._isRunningInDialog());
				},
				error: function() {
					oThis.getView().setBusy(false);
				}

			});
		},

		_formaVisibleReopenBtn: function(sStatusID, bCurrentVersion, bEditVisible, bAuthEdit) {
			return (sStatusID === constants.ACTION_STATUS.CLOSED || sStatusID === constants.ACTION_STATUS.CANCELED) && bCurrentVersion && bEditVisible &&
				bAuthEdit;
		},

		_formatTrimRiskManagers: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		/**
		 * @return {array}  refresh command that are executed after the text object
		 *                          was saved
		 */
		getRefreshCommandsAfterSave: function() {
			return [this._getTextObjectUtil().getCountCommand("Versions")];
		},

		/*
		 * the navigation that happens after the user changed the period selector in display mode
		 */
		triggerPeriodChangeNavigation: function(oRouter, sSelectedPeriod) {
			oRouter.navToTRM(this._sMISSolutionID, this._sTextObjectID, true, sSelectedPeriod);
		},

		getExpandsForViewBinding: function() {
			let sExpands = "RiskManagers,RiskOwner,RiskFactorTypes";
			if (!this._sVersion) {
				sExpands +=
					",RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnMatrixChart," +
					"RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsOnlyStarred,RelatedActionsOnlyStarred/ObjLinkToAction";
			}
			return sExpands;
		},

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			oRouter.navToTRM(oData.MISSolutionID, oData.ID, true, oData.PeriodID);
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "TRM Risk";
		},

		getTextObjectCreatePath: function() {
			return "/RiskTrmSet";
		},

		/*
		 * The path of the relation of this text object, so it can be linked
		 * directly when creating another object.
		 */
		getRelationNavigation: function() {
			return "RelatedRiskTrm";
		},

		/*
			Text that is shown when the text object is shared on other org units
		 */
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"appRiskTRMTextObjectSharedIndicatorText");
		},


		/*
		 * the display of the versions dialog for an action
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID) {
			this.getOwnerComponent().getTextObjectDialogHelper().showTrmRiskVersion(
				sMISSolutionID,
				sTextobjectID,
				sVersion,
				sPeriodID);
		},

		_formatValue: function(sControlName) {
			let oRiskAnalysisTable = this.getView().byId("trimAnalysisTableEdit");
			let oControl = oRiskAnalysisTable.getTableEntryControl(sControlName);

			let sValue = oControl.getValue();
			let oType = oControl.getBinding("value").getType();

			return oType.formatValue(oType.parseValue(sValue, "string"), "string").replace(/,/,
				"."); //Due to Rounding Issue
		},

		showGuildelineRisk: function(oEvent) {
			let oODataModel = this.getOwnerComponent().getModel();
			oODataModel.read("/DocumentLinkSet('NON_MONETARY')", {
				success: function(oData) {
					setTimeout(() => {
						window.open(oData.Link, '_blank');
					});
				},
				error: function(oError) {}
			});

		},
		/*eslint-enable complexity */

		onShowMap: function() {
			let sFragmentId = this.getView().getId() + "--historicDialog";
			let oController = new HistoricTRMDialogController();
			oController.setType("map");
			oController.setRouter(this.getRouter());
			oController.setRiskContext(this.getView().getBindingContext());
			oController.setFragmentId(sFragmentId);
			oController.setPeriods(this.getModel("periodsModel").getProperty("/aPeriodsA2A"));

			let oDialog = sap.ui.fragment({
				id: sFragmentId,
				fragmentName: "mis.features.trm.HistoricTRMDialog",
				type: "XML"
			}, oController);
			oDialog.addStyleClass("misHistoricRiskDialog");
			oDialog.addStyleClass(MISDevice.getContentDensityClass());

			oController.setDialog(oDialog);
			oDialog.attachAfterClose(function() {
				oDialog.destroy();
				oController.destroy();
			});
			this.getView().addDependent(oDialog);

			oDialog.open();
		},


		onUpdateMISSolution: function(sMISSolutionID) {
			const oContext = this.getView().getBindingContext();
			if (!oContext) {
				return;
			}

			const bShowSecurityClassification = sMISSolutionID !== constants.MIS_SOLUTIONS.PR || !oContext.getProperty(
				"Published");
			this._oViewModel.setProperty("/bShowSecurityClassification", bShowSecurityClassification);
		},

		/**
		 * Formatter to return the A2A Risk link from the A2A Risk ID
		 * @param {string} sA2ARiskID the A2A Risk ID
		 * @returns {string} the link to the A2A Risk
		 */
		_linkToA2AFormatter: function(sA2ARiskID) {
			return this.getRouter().urlForRiskInMISSolution(sA2ARiskID, constants.MIS_SOLUTIONS.A2A, this._sPeriodID);
		},

		_linkToFirstRiskFormatter: function(aRisks) {
			if (!aRisks || aRisks.length === 0) {
				return "";
			}

			let mRisk;
			if (typeof aRisks[0] === "string") {
				// Get Risk object from Model Object
				mRisk = this.getModel().getProperty("/" + aRisks[0] + "/ObjLinkToRisk");
			} else {
				mRisk = aRisks[0].ObjLinkToRisk;
			}

			return this.getRouter().urlForRiskInMISSolution(mRisk.ID, mRisk.MISSolutionID, mRisk.PeriodID);
		},

		onDeleteRelatedActionPressed: async function(oEvent) {
			const oButton = oEvent.getSource();
			await this._deleteRelatedItem(oButton.getBindingContext().getPath(), constants.TEXT_OBJECT_TYPES.ACTION);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Input Validation Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * input validation. At the moment only for description length (rich text)
		 * @return {boolean} true if no problem was found and data is ready to be sent to server.
		 */
		isValid: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			if (!this._hasValidDescriptionLength()) {
				this.showErrorMessage(oBundle.getText("errorMessageMaxLengthDescription"));
				Log.error("Description length was exceeded.");
				return false;
			}

			//Other checks can be added here
			return true;
		},

		/**
		 * @return {boolean} returns true if the purpose field has less then the maximum number of
		 *                  allowed chars configured in the settings model (GeneralSettings from oData).
		 */
		_hasValidDescriptionLength: function() {
			let sDescription = this.getView().getBindingContext().getProperty("Description");
			if (!sDescription) {
				return true;
			}
			let oSettingsModel = this.getOwnerComponent().getModel("settings");
			let iMaxLength = oSettingsModel.getProperty("/MaxNumCharTextobj");
			return iMaxLength > sDescription.length;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper methods
		// /////////////////////////////////////////////////////////////////////////////

		_selectOrgUnitAndPerspective: function() {
			return new Promise(function(fnResolve, fnReject) {
				const oTextObject = this.getView().getBindingContext().getObject();
				const sMISSolutionID = oTextObject.MISSolutionID;
				const sPeriodID = oTextObject.PeriodID;

				// No authorization check for WR
				const bAuthenticationCheck = sMISSolutionID !== constants.MIS_SOLUTIONS.WR;

				const bAllowPerspectiveSelection = true;
				const bAllowStrategicPillarSelection = true;

				//Set the title for the wizard step 2 based on perspective and strategic pillar visibility
				let sTargetSelectionTitle = '';
				if (!bAllowPerspectiveSelection && bAllowStrategicPillarSelection) {
					sTargetSelectionTitle = this.getModel("i18n").getResourceBundle().getText("shareWithStrategicPillarStep2Title");
				} else if (bAllowPerspectiveSelection && !bAllowStrategicPillarSelection) {
					sTargetSelectionTitle = this.getModel("i18n").getResourceBundle().getText("shareWithPerspectiveStep2Title");
				} else {
					sTargetSelectionTitle = this.getModel("i18n").getResourceBundle().getText(
						"shareWithPerspectiveStrategicPillarStep2Title");
				}

				const oSelectorDialog = new OrgUnitAndPerspectiveSelector({
					targetSelectionTitle: sTargetSelectionTitle,
					allowPerspectiveSelection: bAllowPerspectiveSelection,
					allowStrategicPillarSelection: bAllowStrategicPillarSelection,
					solutionID: sMISSolutionID,
					// orgID: sOrgUnitID,
					periodID: sPeriodID,
					selectableSolutionIDs: [constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR],
					checkAuthentication: bAuthenticationCheck,
					router: this.getRouter()
				});

				this.getView().addDependent(oSelectorDialog);
				oSelectorDialog.open(function(mSelected) {

					this.getView().setBusy(true);
					if (mSelected.OrgID) {
						fnResolve({
							OrgID: mSelected.OrgID,
							SolutionID: mSelected.SolutionID,
							PerspectiveID: mSelected.PerspectiveID,
							StrategicPillarID: mSelected.StrategicPillarID
						});
					} else {
						fnReject();
					}
				}.bind(this));
			}.bind(this));
		},

		_formatterUrlForAction: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		},
		_formatRiskFactorTypes: function(aRiskFactorType) {
			return this._formatter.riskFactorTypeToText(this.getModel(), aRiskFactorType);
		},

		onChangeStarredStatusIcon: function(oEvent) {
			let oSource = oEvent.getSource();
			let oContext = oSource.getBindingContext();
			let iStarredStatus = oContext.getProperty("RelatedActionStarred");
			let oModel = oSource.getModel();
			let actionPath = this._oRelatedActionsTable.getBindingContext().getPath();
			let relatedActionObjUpdPath = oContext.getPath();
			let relatedActionCreatePath = actionPath + "/RelatedActionsOnlyStarred";
			if (iStarredStatus) {
				oModel.update(relatedActionObjUpdPath, {
					RelatedActionStarred: true
				}, {
					refreshAfterChange: true
				});
			} else {
				oModel.create(relatedActionCreatePath, {
					ObjIDTo: oContext.getProperty("ObjIDTo"),
					MISSolutionIDTo: oContext.getProperty("MISSolutionIDTo"),
					RelatedActionStarred: true
				}, {
					refreshAfterChange: true
				});
			}
		},

		onToggleStarredOnly: function(oEvent) {
			this._oViewModel.setProperty("/bStarredFilterActive", (this._oViewModel.getProperty("/bStarredFilterActive")) ?
				false : true);
			this.bindStarredRelatedActionTable();
		},

		onTRMStatusChanged: function(oEvent) {
			let sCurrentStatusID = oEvent.getSource().getBindingContext().getProperty("StatusID");
			this.getOwnerComponent().getModel().setProperty("EndDate", (sCurrentStatusID === "1" || sCurrentStatusID === "2") ? constants.GENERAL.END_OF_TIME :
				this.getOwnerComponent().getModel("textObjectRules").getProperty(
					"/DefaultStartdate"), this.getView().getBindingContext());

		},

		onReopenPressed: function(oEvent) {
			this.getOwnerComponent().getModel().setProperty("EndDate", constants.GENERAL.END_OF_TIME, this.getView().getBindingContext());
			this.getOwnerComponent().getModel().setProperty("StatusID", constants.ACTION_STATUS.DRAFT, this.getView().getBindingContext());
			this.onSave(oEvent);
		}

	});


});