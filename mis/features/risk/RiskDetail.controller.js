sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/types/RiskNumber", //Type has to be loaded so XML can use it.
	"mis/common/constants/constants",
	"mis/common/valuehelps/ValueHelps",
	"mis/features/risk/HistoricRiskDialogController",
	"mis/common/util/MISDevice",
	"mis/common/textObject/formatter",
	"mis/common/util/Dialogs",
	"sap/m/Text",
	"sap/base/Log",
	"mis/common/models/ErrorHandler",
	"mis/common/valuehelps/OrgUnitAndPerspectiveSelector",
	"sap/m/MessageBox",
	"mis/common/models/ODataHelper",
	"mis/common/controls/RiskAnalysisTable"
], function(
	TextObjectDetailController, JSONModel, MISRouter, RiskNumber, constants, ValueHelps, HistoricRiskDialogController, MISDevice,
	formatter, Dialogs, Text, Log, ErrorHandler, OrgUnitAndPerspectiveSelector, MessageBox, ODataHelper, RiskAnalysisTable
) {
	"use strict";

	/*

	 */
	return TextObjectDetailController.extend("mis.features.risk.RiskDetail", {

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
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_RISK,
					this._onNavigatedToTextObject, this);
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_RISK,
					this._onNavigatedToNewTextObject, this);
			}

			this._oViewModel.setProperty("/bShowRiskMapEnabled", false);
			this._oViewModel.setProperty("/bShowRiskMapVisible", true);
			this._oViewModel.setProperty("/bShowRiskSSUEnabled", false);
			this._oViewModel.setProperty("/bShowRiskSSUVisible", true);
			this._oViewModel.setProperty("/bShowRiskBIEnabled", false);
			this._oViewModel.setProperty("/bShowRiskBIVisible", true);
			this._oViewModel.setProperty("/bShowHeaderTrendIcon", true);
			this._oViewModel.setProperty("/bToleranceMarkerEditable", true);
			this._oViewModel.setProperty("/bfavIcon", true);
			this._oViewModel.setProperty("/bRiskEvaluationSwitch", false);
			this._oViewModel.setProperty("/bRiskEvaluationFormEditable", false);
			this._oViewModel.setProperty("/bEndDateEditable", false);

			this._oRelatedActionsTable = this.byId("relatedActionsTable");
			this._oRelatedActionsTableTemplate = this._oRelatedActionsTable.getItems()[0];
			this._oRelatedActionsTable.removeAllItems();

			let aAdditionalButtons = sap.ui.xmlfragment("mis.features.risk.AdditionalHeaderButtons", this);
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
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_RISK,
				this._onNavigatedToTextObject, this);
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_RISK,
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
				this._createRiskCopy(mSelected);
			}.bind(this));
		},

		_createRiskCopy: function(mSelected) {
			this._setViewBusy(true);

			let oODataModel = this.getView().getModel();
			let oRisk = this.getView().getBindingContext().getObject();

			this._fetchRiskToCopy(oODataModel, oRisk.ID, oRisk.PeriodID, oRisk.MISSolutionID).then(function(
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
				mPayload.RiskType = mPayload.RiskType !== "" ? mPayload.RiskType : constants.RISK_TYPE
					.DEFAULT_VALUE;

				let oBundle = this.getModel("i18n").getResourceBundle();

				this.getModel().create("/RiskSet", mPayload, {
					success: function(oData) {
						this._setViewBusy(false);
						this.showSuccessMessage(oBundle.getText("riskCopyOfRiskSuccess"));

						if (this._isRunningInDialog()) {
							this.shownInDialog(this._sMISSolutionID, oData.ID, oData.PeriodID, this._fnCloseDialog);
						} else {
							this.getRouter().navToRisk(oData.MISSolutionID, oData.ID, true, oData.PeriodID, true);
							//this._switchToEditMode();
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

			this.onSwitchedToCreateMode(constants.TEXT_OBJECT_TYPES.RISK);
			let oODataModel = this.getOwnerComponent().getModel();
			let oQuery = oEvent.getParameter("query");
			this._bPutOnOverview = false;
			this._bPutOnStrategicPillar = false;
			if (oQuery) {
				if (oQuery.copyTextObjectID && oQuery.copyPeriodID) {
					this._fetchRiskToCopy(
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
		 * get the data from the url query parameter and fetch the risk object to
		 * prefill the UI with its data.
		 * @param  {object} oODataModel   the odata model
		 * @param  {string} sTextObjectID id of the risk that will be fetched
		 * @param  {string} sPeriodID     id of the period of the risk that will be fetched
		 * @param  {string} sSolutionID   id of the current solution
		 *
		 * @return {Promise} Promise when copied Action is fetched
		 */
		_fetchRiskToCopy: function(oODataModel, sTextObjectID, sPeriodID, sSolutionID) {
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
					let sPath = this.getModel().createKey("/RiskSet", oKey);
					this._setViewBusy(true);
					oODataModel.read(sPath, {
						urlParameters: {
							"$expand": this.getExpandsForViewBinding()
						},
						success: function(oData) {
							let oRiskCopy = this._copyRiskFields(oData);
							this._setViewBusy(false);
							fnResolve(oRiskCopy);
						}.bind(this),
						error: function(oError) {
							this._setViewBusy(false);
							fnReject();
						}.bind(this)
					});
				}.bind(this));
			}.bind(this));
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


		/**
		 * copy selected fields from the given risk object into the current context
		 * @param  {object} oRisk  			the source risk object to take the values of the fields from
		 *
		 * @return {object} Copied Action Object
		 */
		_copyRiskFields: function(oRisk) {
			if (!oRisk) {
				Log.error("copy of risk fields not possible because no source RISK provided");
				return;
			}

			let mRiskCopy = {},
				oModel = this.getModel();
			let oTodayStartDate = new Date(Date.now());
			let mUser = this._getCurrentUser();

			mRiskCopy.Subject = oRisk.Subject + " (Copy)";
			mRiskCopy.PeriodID = this._sPeriodID;
			mRiskCopy.StartDate = oTodayStartDate;
			mRiskCopy.EndDate = constants.GENERAL.END_OF_TIME;
			//mRiskCopy.RiskManagers = [oModel.getProperty("/UserVHSet('" + mUser.UserID + "')")];
			//mRiskCopy.RiskOwner = oModel.getProperty("/UserVHSet('" + mUser.UserID + "')");
			mRiskCopy.RiskManagers = [mUser];
			mRiskCopy.RiskOwner = mUser;
			mRiskCopy.StatusID = "1";

			[
				"RiskCategoryMarker", "MarkerID", "BackgroundKnowledgeID", "MarkerColor", "MarkerName",
				"Comments", "Description", "DownsideFigure", "DownsideImpact", "DownsideFigureTotal",
				"DownsideImpactTotal", "DownsideProbability", "ImpactDescription", "MainContributors",
				"ProbabilityDescription", "ReferenceValue", "ReputationalEffect", "RiskCategoryID",
				"RiskCategoryMonetary", "RiskFactors", "RiskID", "RiskReferenceValue", "UpsideFigure", "UpsideImpact",
				"UpsideFigureTotal", "UpsideImpactTotal", "UpsideProbability", "Grouping",
				"TrendID", "InternalInformation", "Currency", "RiskType", "RiskTypeName", "RiskFactorTypes",
				"Triggers", "CommentsEvaluation", "EffectivenessRaaID", "EffectivenessAaID", "LineView"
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

			/* TODO: Check - Don't think this is needed anymore
			let bIsMonetary = oRisk.RiskCategoryMonetary;
			let bHasMarker = oRisk.RiskCategoryMarker;
			let bToleranceMarkerEditable = oRisk.RiskType !== "A";
			this._oViewModel.setProperty("/bIsMonetary", bIsMonetary);
			this._oViewModel.setProperty("/bHasMarker", bHasMarker);
			this._oViewModel.setProperty("/bToleranceMarkerEditable", bToleranceMarkerEditable);*/

			return mRiskCopy;
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.RISK;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForRiskInMISSolution(this._sTextObjectID, this._sMISSolutionID, this._sPeriodID);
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
			return constants.LINKING_ORIGIN_AREAS.RISK;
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
				"Version": this._sVersion
			};
			return this.getModel().createKey("/RiskVersionSet", oKey);
		},

		/**
		 * @param {object} oODataModel the ODataModel
		 * @param {object} oRouter unused
		 * @param {object} oSettingsModel unused
		 * @param {object} oTextObjectRules the text object rules
		 * @return {object}  the prefilled new entry context to bind the view to in case of create mode
		 */

		_getCurrentUser: function(bIdOnly) {
			const mUser = ODataHelper.filterObject(
				bIdOnly ? ["UserID"] : ["EmailAddress", "FirstName", "LastName", "UserID"],
				false,
				this.getOwnerComponent().getModel("userContext").getProperty("/")
			);
			mUser.FullName = mUser.FirstName + " " + mUser.LastName;
			mUser.Email = mUser.EmailAddress;
			delete mUser.EmailAddress;
			return mUser;
		},

		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			this._contextPending = new Promise(function(fnResolve) {
				const fnDone = function(mOrgUnitDefaults) {
					let mUser = this._getCurrentUser();
					let oContext = oODataModel.createEntry(this.getTextObjectCreatePath(), {
						properties: {
							Subject: "",
							MISSolutionID: this._sMISSolutionID,
							PeriodID: this._sPeriodID,
							OrgID: this._sOrgUnitID,
							StartDate: oTextObjectRules.getProperty("/DefaultStartdate"),
							EndDate: constants.GENERAL.END_OF_TIME,
							// BackgroundKnowledgeID: "3",
							ReputationalEffect: false,
							//Set -1 as workaround for null values
							UpsideImpact: -1,
							UpsideImpactTotal: -1,
							UpsideProbability: -1,
							DownsideImpact: -1,
							DownsideImpactTotal: -1,
							DownsideProbability: -1,
							RiskReferenceValue: 100,
							Currency: mOrgUnitDefaults.Currency,
							RiskManagers: [mUser],
							RiskOwner: mUser,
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
				this._oViewModel.setProperty("/bToleranceMarkerEditable", true);
				this._oViewModel.setProperty("/bRiskEvaluationSwitch", false);
				this._oViewModel.setProperty("/bRiskEvaluationFormEditable", false);

			}.bind(this));
			return this._contextPending;
		},

		onViewBoundToTextObject: function(oOdataModel, oTextObject) {
			if (TextObjectDetailController.prototype.onViewBoundToTextObject) {
				TextObjectDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}

			const bIsMonetary = oTextObject.RiskCategoryMonetary;
			const bHasMarker = (oTextObject.RiskCategoryID === "2" && oTextObject.MISSolutionID === constants.MIS_SOLUTIONS.PR) ? false : oTextObject
				.RiskCategoryMarker;
			let bToleranceMarkerEditable = oTextObject.RiskType !== "A";
			if (oTextObject.RiskCategoryID === "2" && oTextObject.MISSolutionID === constants.MIS_SOLUTIONS.PR) {
				bToleranceMarkerEditable = false;
			}
			const bCanEdit = oTextObject.ChangeProperties.CanEdit;

			this._oViewModel.setProperty("/bCanEdit", bCanEdit);
			this._oViewModel.setProperty("/bIsMonetary", bIsMonetary);
			this._oViewModel.setProperty("/bHasMarker", bHasMarker);
			this._oViewModel.setProperty("/bToleranceMarkerEditable", bToleranceMarkerEditable);
			this._oViewModel.setProperty("/bActionsFilterActive", false);
			this._oViewModel.setProperty("/bStarredFilterActive", false);
			this._oViewModel.setProperty("/bIsAuthEdit", this._isAuthEdit());
			//If risk effectiveness data is present, then the Evaluation toggle button should be toggled ON showing all fields	
			if (oTextObject.Triggers !== "" || oTextObject.CommentsEvaluation !== "" || oTextObject
				.EffectivenessAaID !== "" || oTextObject.EffectivenessRaaID !== "" || oTextObject.LineView !== "") {
				this._oViewModel.setProperty("/bRiskEvaluationSwitch", true);
				this._oViewModel.setProperty("/bRiskEvaluationFormEditable", true);
			} else {
				this._oViewModel.setProperty("/bRiskEvaluationSwitch", false);
				this._oViewModel.setProperty("/bRiskEvaluationFormEditable", false);
			}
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
			this._oViewModel.setProperty("/bShowRiskSSUVisible", false);
			this._oViewModel.setProperty("/bShowRiskBIVisible", false);

			this.byId("idRelatedActionsPanel").setVisible(false);
		},

		_updateRiskCategoryFlags: function() {
			let oTextobjectContext = this.getView().getBindingContext();
			if (oTextobjectContext) {
				let bIsMonetary = oTextobjectContext.getProperty("RiskCategoryMonetary");
				let bHasMarker = (oTextobjectContext.getProperty("RiskCategoryID") === "2" && this._sMISSolutionID === constants.MIS_SOLUTIONS.PR) ? false :
					oTextobjectContext.getProperty("RiskCategoryMarker");
				this._oViewModel.setProperty("/bIsMonetary", bIsMonetary);
				this._oViewModel.setProperty("/bHasMarker", bHasMarker);
			}
		},

		_updateRiskFactors: function() {
			let oRiskFactors = this.getView().byId("riskFactors");
			const oBundle = this.getModel("i18n").getResourceBundle();
			if (oRiskFactors.getValue().length > 6) {
				this.getView().byId("riskFactors").setValueState(sap.ui.core.ValueState.Error);
				this.getView().byId("riskFactors").setValueStateText(oBundle.getText("riskRiskFactorsError"));
			} else {
				this.getView().byId("riskFactors").setValueState(sap.ui.core.ValueState.None);
				this.getView().byId("riskFactors").setValueStateText("");
			}
		},

		_switchToEditMode: function() {
			TextObjectDetailController.prototype._switchToEditMode.apply(this, arguments);
			let oTextobjectContext = this.getView().getBindingContext();
			// Below line is for corrupted Risk category "Safety and Security" 
			this.getOwnerComponent().getModel().setProperty("RiskCategoryID", oTextobjectContext.getProperty("RiskCategoryID") === "1" ? "" :
				oTextobjectContext
				.getProperty("RiskCategoryID"), oTextobjectContext);

			this._updateRiskCategoryFlags();
			this._updateRiskFactors();
			this._oViewModel.setProperty("/bShowRiskMapVisible", false);
			this._oViewModel.setProperty("/bShowRiskSSUVisible", false);
			this._oViewModel.setProperty("/bShowRiskBIVisible", false);
			//Set the value state to None in Risk Analysis table
			let oRiskAnalysisTable = this.getView().byId("riskAnalysisTableEdit");
			oRiskAnalysisTable.getTableEntryControl("upsideProbability").setValueState(sap.ui.core.ValueState.None);
			oRiskAnalysisTable.getTableEntryControl("downsideProbability").setValueState(sap.ui.core.ValueState.None);
		},

		_switchToDisplayMode: function() {
			TextObjectDetailController.prototype._switchToDisplayMode.apply(this, arguments);
			this._updateViewModel();
			this._updateRiskCategoryFlags();
		},

		onCancelCreate: function() {
			this._oRelatedActionsTable.unbindItems();
			TextObjectDetailController.prototype.onCancelCreate.apply(this, arguments);
		},

		onCancelEdit: function(oEvent) {
			var bHasMarker = this.getView().getBindingContext().getProperty("RiskCategoryMarker");
			this._oViewModel.setProperty("/bHasMarker", bHasMarker);
			//this.getRouter().navToRisk(this._sMISSolutionID, this._sTextObjectID, true, this._sPeriodID);
			TextObjectDetailController.prototype.onCancelEdit.apply(this, arguments);
			//Set the value state to None in Risk Analysis table
			let oRiskAnalysisTable = this.getView().byId("riskAnalysisTableEdit");
			oRiskAnalysisTable.getTableEntryControl("upsideProbability").setValueState(sap.ui.core.ValueState.None);
			oRiskAnalysisTable.getTableEntryControl("downsideProbability").setValueState(sap.ui.core.ValueState.None);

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
			let bCategorySSU = false;
			let bCategoryBI = false;
			let bCategorySSUEnabled = false;
			let bCategoryBIEnabled = false;
			if (oContext) {
				const oTextObject = oContext.getProperty("");
				bCategorySSU = oTextObject.RiskCategoryID !== "2" ? true : false;

				if (oTextObject.RiskCategoryID === "2" && oTextObject.MISSolutionID === constants.MIS_SOLUTIONS.PR) {
					bCategoryBI = false;
				}

				if (oTextObject.RiskCategoryID === "2" && oTextObject.MISSolutionID === constants.MIS_SOLUTIONS.A2A) {
					bCategoryBI = true;
				}
				bCategorySSUEnabled = (oTextObject.RiskCategoryID !== "2" && oTextObject.RiskType === "A") ? true : false;
				bCategoryBIEnabled = (oTextObject.RiskCategoryID === "2" && oTextObject.RiskType === "A") ? true : false;
			}

			this._oViewModel.setProperty("/bShowRiskMapEnabled", !this._sVersion);
			this._oViewModel.setProperty("/bShowRiskMapVisible", !this._sVersion);
			this._oViewModel.setProperty("/bShowRiskSSUEnabled", bCategorySSUEnabled && !this._sVersion);
			this._oViewModel.setProperty("/bShowRiskBIEnabled", bCategoryBIEnabled && !this._sVersion);
			this._oViewModel.setProperty("/bShowRiskSSUVisible", bCategorySSU);
			this._oViewModel.setProperty("/bShowRiskBIVisible", bCategoryBI);
		},


		_cleanUpsideData: function() {
			let oContext = this.getView().getBindingContext();
			this.getView().getModel().setProperty("UpsideImpact", undefined, oContext);
			this.getView().getModel().setProperty("UpsideProbability", undefined, oContext);
		},

		_cleanMarkerData: function() {
			let oContext = this.getView().getBindingContext();
			this.getView().getModel().setProperty("MarkerID", "", oContext);
			this.getView().getModel().setProperty("RiskType", "", oContext);
			this.getView().getModel().setProperty("RiskTypeName", "", oContext);
		},

		_cleanMatrixChartData: function() {
			return new Promise(function(fnResolve, fnReject) {
				let oODataModel = this.getView().getModel();
				let oContext = this.getView().getBindingContext();
				let oShowOnMatrixChart = oContext.getProperty("ShowOnMatrixChart");

				if (oShowOnMatrixChart.length > 0) {
					let sChartPath = "/" + oShowOnMatrixChart[0];
					let oChartData = oODataModel.getData(sChartPath);
					oChartData.Show = false;

					oODataModel.update(sChartPath, oChartData, {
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

		onCreate: function() {
			let bIsMonetary = this._oViewModel.getProperty("/bIsMonetary");
			if (!bIsMonetary) {
				this._cleanUpsideData(); //Clean upside data if non-monetary
			}
			let bHasMarker = this._oViewModel.getProperty("/bHasMarker");
			if (!bHasMarker) {
				this._cleanMarkerData(); //Clean marker data if category doesn't have marker
			}

			if (this.byId("riskManager").getValue().length > 0) {
				this._bRiskManager = true;
				this._oViewModel.setProperty("/RiskManagers", this.byId("riskManager").getValue().map(mUser => {
					return {
						"UserID": mUser.UserID
					};
				}));
			} else {
				this._bRiskManager = false;
			}

			if (this.byId("riskOwner").getValue().UserID || this.byId("riskOwner").getValue()) {
				this._bRiskOwner = true;
				this._oViewModel.setProperty("/RiskOwner", {
					"UserID": this.byId("riskOwner").getValue().UserID ? this.byId("riskOwner").getValue().UserID : this.byId("riskOwner")
						.getValue()
				});
			} else {
				this._bRiskOwner = false;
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
				//this._saveRisk();
			}
		},

		onSave: function(oEvent) {
			if (!this.getModel("periodsModel").getProperty("/DownsideProbabilityError")) {
				let oContext = this.getView().getBindingContext();
				let bIsMonetary = this._oViewModel.getProperty("/bIsMonetary");
				if (!bIsMonetary) {
					this._cleanUpsideData(); //Clean upside data if non-monetary
				}

				let bHasMarker = this._oViewModel.getProperty("/bHasMarker");
				let pResetMatrixChart = null;
				if (!bHasMarker) {
					this._cleanMarkerData(); //Clean marker data if category doesn't have marker
				}
				if (this.byId("riskManager").getValue().length > 0) {
					this._bRiskManager = true;
					this._oViewModel.setProperty("/RiskManagers", this.byId("riskManager").getValue().map(mUser => {
						return {
							"UserID": mUser.UserID
						};
					}));
				} else {
					this._bRiskManager = false;
					this._oViewModel.setProperty("/RiskManagers", []);
				}

				if (this.byId("riskOwner").getValue().UserID || this.byId("riskOwner").getValue()) {
					this._bRiskOwner = true;
					this._oViewModel.setProperty("/RiskOwner", {
						"UserID": this.byId("riskOwner").getValue().UserID ? this.byId("riskOwner").getValue().UserID : this.byId("riskOwner")
							.getValue()
					});
				} else {
					this._bRiskOwner = false;
					this._oViewModel.setProperty("/RiskOwner", {});
				}

				if (this.byId("riskFactors").getValue().length > 0) {
					this._bRiskFactors = true;
					this._oViewModel.setProperty("/RiskFactorTypes", this.byId("riskFactors").getValue().map(mRiskFactor => {
						return {
							"FactorType": mRiskFactor.FactorType,
							"FactorTypeID": mRiskFactor.FactorTypeID,
							"ParentID": mRiskFactor.ParentID,
							"CrtMode": "",
							"IsObsolete": false
						};
					}));
				} else {
					this._bRiskFactors = false;
					this._oViewModel.setProperty("/RiskFactorTypes", []);
				}

				//Clean chart setting data when Portfolio Risk was selected D-29677
				//Clean chart setting also when RiskCategorySSU is false (Determined by Customzing Table in Backend)
				if (!this._oViewModel.getProperty("/EndDateExtension")) {
					const validRiskCategories = ["2", "8", "9", "11", "12", "13"];
					if (!validRiskCategories.includes(oContext.getProperty("RiskCategoryID"))) {
						if (oContext.getProperty("RiskType") !== constants.RISK_TYPE.ASSET_UNIT) {
							pResetMatrixChart = this._cleanMatrixChartData();
						}
					}
				}

				this._oViewModel.setProperty("/sButtonClicked", oEvent.getSource().getProperty("text"));

				let fnSaveTextObject = function() {
					if (TextObjectDetailController.prototype.onSave) {
						this._saveRisk();

						//TextObjectDetailController.prototype.onCreate.apply(this, arguments);
					}
				}.bind(this);
				if (pResetMatrixChart !== null) {
					pResetMatrixChart.then(fnSaveTextObject);
				} else {
					fnSaveTextObject();
				}
			}
		},

		_saveRisk: function() {
			if (this.byId("riskManager").getValue().length > 0) {
				this.getModel().setProperty(this.getView().getBindingContext().getPath() + "/RiskManagers", this.byId("riskManager").getValue());
			}
			if (this.byId("riskFactors").getValue().length > 0) {
				this.getModel().setProperty(this.getView().getBindingContext().getPath() + "/RiskFactorTypes", this._oViewModel.getProperty(
					"/RiskFactorTypes"));
			}
			let bFlag = false;
			if (this.byId("riskOwner").getValue() !== "") {
				//Hack to determine change in model
				if (this.byId("riskOwner").getValue() !== this.getView().byId("riskOwner").getProperty("initialValue").UserID) {
					bFlag = true;
				}
			}

			if ((!bFlag || this.byId("riskManager").getValue().length === 0 || this.byId("riskFactors").getValue().length === 0) || this.getModel()
				.hasPendingChanges()) {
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

				//calculate reference value in RiskAnalysis table
				this._calculateReferenceValue(mData);

				oModel.create("/RiskSet", mData, {
					success: function() {
						this._readRiskData(oModel, oView);
						//adding below property in state model is to check for any changes done during editing in chartview
						this.getModel("state").setProperty("/A2AChartSaveCheck", true);
					}.bind(this),
					error: function(oError) {
						try {
							this._redirectMessages(oError, sBindingPath);
						} catch (ex) {
							MessageBox.error("Unknown Error", {
								// id: "serviceErrorMessageBox",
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
			} else if (!this.getModel().hasPendingChanges()) {
				this._switchToDisplayMode(this._isRunningInDialog());
				return;
			}
		},

		//work around to show updated risk managers

		_readRiskData: function(oModel, oView) {
			let oThis = this;
			let oKey = {
				"SharedOrgID": this._sOrgUnitID,
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"PeriodID": this._sPeriodID
			};
			let sPath = this.getModel().createKey("/RiskSet", oKey);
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

		_formatRiskFactorTypes: function(aRiskFactorType) {
			return this._formatters.riskFactorTypeToText(this.getModel(), aRiskFactorType);
		},

		_formatRiskManagers: function(aPerson) {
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
			oRouter.navToRisk(this._sMISSolutionID, this._sTextObjectID, true, sSelectedPeriod);
		},

		getExpandsForViewBinding: function() {
			let sExpands = "RiskOwner,RiskManagers,RiskFactorTypes";
			if (!this._sVersion) {
				sExpands +=
					",RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,RelatedPublishedRisks" +
					",RelatedPublishedRisks/ObjLinkToRisk,Restriction,Restriction/RestrictionUser,AccessCount,ShowOnMatrixChart" +
					",RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsOnlyStarred,RelatedActionsOnlyStarred/ObjLinkToAction";
			}
			return sExpands;
		},

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			oRouter.navToRisk(oData.MISSolutionID, oData.ID, true, oData.PeriodID);
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Risk";
		},

		getTextObjectCreatePath: function() {
			return "/RiskSet";
		},

		/*
		 * The path of the relation of this text object, so it can be linked
		 * directly when creating another object.
		 */
		getRelationNavigation: function() {
			return "RelatedRisks";
		},

		/*
			Text that is shown when the text object is shared on other org units
		 */
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"appRiskTextObjectSharedIndicatorText");
		},


		/*
		 * the display of the versions dialog for an action
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID) {
			this.getOwnerComponent().getTextObjectDialogHelper().showRiskVersion(
				sMISSolutionID,
				sTextobjectID,
				sVersion,
				sPeriodID);
		},

		showRiskHelp: function(oEvent) {
			let oDocumentLink = oEvent.getSource().getBindingContext().getObject();
			let oWindow = window.open(oDocumentLink.Link, "_blank");
			oWindow.focus();
		},


		onRiskCategoryChange: function(oEvent) {
			let oODataModel = this.getOwnerComponent().getModel();
			let oTextobjectContext = this.getView().getBindingContext();
			let oSelectedItem = oEvent.getParameter("selectedItem");
			let oContext = oSelectedItem.getBindingContext("vh");

			let bIsMonetary = oContext.getProperty("RiskCategoryMonetary");
			let bHasMarker = oContext.getProperty("RiskCategoryID") === "2" && this._sMISSolutionID === constants.MIS_SOLUTIONS.PR ? false : oContext
				.getProperty("RiskCategoryMarker");
			let bOldRiskMonetary = this._oViewModel.getProperty("/bIsMonetary");

			this._oViewModel.setProperty("/bIsMonetary", bIsMonetary);
			this._oViewModel.setProperty("/bHasMarker", bHasMarker);
			oODataModel.setProperty("RiskCategoryMarker", bHasMarker, oTextobjectContext);
			oODataModel.setProperty("RiskCategorySSU", oContext.getProperty("RiskCategorySSU"), oTextobjectContext);
			if (bHasMarker === true) {
				//after changing the category make sure the first empty field is selected
				//only for riskCategory with safety marker
				["MarkerID", "MarkerName"].forEach(field => oODataModel.setProperty(field, "", oTextobjectContext));
			}
			if (bIsMonetary !== bOldRiskMonetary) {
				oODataModel.setProperty("Currency", "", oTextobjectContext);
				const aProps = ["UpsideProbability", "DownsideProbability", "UpsideImpact", "DownsideImpact", "UpsideImpactTotal",
					"DownsideImpactTotal",
					"UpsideFigure", "UpsideFigureTotal", "DownsideFigure", "DownsideFigureTotal"
				];
				aProps.forEach(prop => oODataModel.setProperty(prop, -1, oTextobjectContext));
			}
			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.PR && oTextobjectContext.getProperty("RiskCategoryID") === "2") {
				oODataModel.setProperty("RiskType", "", oTextobjectContext);
				["MarkerID", "MarkerName"].forEach(field => oODataModel.setProperty(field, "", oTextobjectContext));
			}
			if (["8", "9", "11", "12", "13", "2"].includes(oTextobjectContext.getProperty("RiskCategoryID")) && oTextobjectContext
				.getProperty("RiskType") === "A") {
				this._calculateToleranceMarker(oODataModel, oTextobjectContext, parseFloat(oODataModel.getProperty("DownsideImpact",
						oTextobjectContext)),
					parseFloat(
						oODataModel.getProperty("DownsideProbability", oTextobjectContext)));
			}
		},

		onChangeToleranceMarker: function(oEvent) {
			let oTextobjectContext = this.getView().getBindingContext();
			let oODataModel = this.getOwnerComponent().getModel();
			oODataModel.setProperty("MarkerID", oEvent.getSource().getSelectedItem().getProperty("key"), oTextobjectContext);
			oODataModel.setProperty("MarkerName", oEvent.getSource().getSelectedItem().getProperty("text"), oTextobjectContext);
		},

		onSelectRiskType: function(oEvent) {
			let oODataModel = this.getOwnerComponent().getModel();
			let oTextobjectContext = this.getView().getBindingContext();

			let oSelectedRadioButton = oEvent.getSource().getSelectedButton();
			let sSelectedKey = oSelectedRadioButton.getCustomData()[0].getValue();
			let sSelectedText = oSelectedRadioButton.getText();

			oODataModel.setProperty("RiskType", sSelectedKey, oTextobjectContext);
			oODataModel.setProperty("RiskTypeName", sSelectedText, oTextobjectContext);

			this._oViewModel.setProperty("/bToleranceMarkerEditable", sSelectedKey !== "A");

			if (!this._oViewModel.getProperty("/bToleranceMarkerEditable")) { //Calulcate Marker for Asset / unit risk
				let sDownsideImpact = oODataModel.getProperty("DownsideImpact", oTextobjectContext);
				let sDownsideProbability = oODataModel.getProperty("DownsideProbability", oTextobjectContext);

				this._calculateToleranceMarker(oODataModel, oTextobjectContext, parseFloat(sDownsideImpact), parseFloat(
					sDownsideProbability));
			} else {
				["MarkerID", "MarkerName"].forEach(field => oODataModel.setProperty(field, "", oTextobjectContext));
			}
		},

		onCalculateToleranceMarker: function() {
			let oODataModel = this.getOwnerComponent().getModel();
			let oTextobjectContext = this.getView().getBindingContext();
			let sRiskType = oODataModel.getProperty("RiskType", oTextobjectContext);
			if (sRiskType === "A") { //only, when assit unit risk is selected as risk type
				//Due to LiveChange, propertyValues in bound Object won't change until change event is fired
				this._calculateToleranceMarker(oODataModel, oTextobjectContext,
					parseFloat(this._formatValue("downsideNonMonetaryImpact")),
					parseFloat(this._formatValue("downsideProbability"))
				);
			}
		},

		_formatValue: function(sControlName) {
			let oRiskAnalysisTable = this.getView().byId("riskAnalysisTableEdit");
			let oControl = oRiskAnalysisTable.getTableEntryControl(sControlName);

			let sValue = oControl.getValue();
			let oType = oControl.getBinding("value").getType();

			return oType.formatValue(oType.parseValue(sValue, "string"), "string").replace(/,/,
				"."); //Due to Rounding Issue
		},

		/*eslint-disable complexity */
		_calculateToleranceMarker: function(oODataModel, oTextobjectContext, fImpact, fProbability) {
			if (fImpact === -1 || fProbability === -1) {
				return null;
			}

			let aCalculationRules = [{
					"key": "3", //red
					"bResult": oODataModel.getProperty("RiskCategoryID", oTextobjectContext) === "2" ?
						fImpact >= 9 && fProbability >= 5 || fImpact >= 8 && fProbability >= 5 ||
						fImpact >= 7 && fProbability >= 5 || fImpact >= 6 && fProbability >= 25 ||
						fImpact >= 5 && fProbability >= 25 || fImpact >= 4 && fProbability >= 25 ||
						fImpact >= 3 && fProbability >= 50 || fImpact >= 2 && fProbability >= 50 ||
						fImpact >= 1 && fProbability >= 50 : fImpact >= 9 && fProbability >= 0.01 || fImpact >= 8 && fProbability >= 0.1 ||
						fImpact >= 7 && fProbability >= 1 || fImpact >= 6 && fProbability >= 5
				},
				{
					"key": "2", //orange
					"bResult": oODataModel.getProperty("RiskCategoryID", oTextobjectContext) === "2" ?
						fImpact >= 9 && fProbability >= 1 || fImpact >= 8 &&
						fProbability >= 1 || fImpact >= 7 && fProbability >= 1 || fImpact >= 6 && fProbability >= 5 ||
						fImpact >= 5 && fProbability >= 5 || fImpact >= 4 && fProbability >= 5 ||
						fImpact >= 3 && fProbability >= 25 || fImpact >= 2 && fProbability >= 25 ||
						fImpact >= 1 && fProbability >= 25 : fImpact >= 9 && fProbability >= 0.001 || fImpact >= 8 && fProbability >= 0.01 ||
						fImpact >= 7 && fProbability >= 0.1 || fImpact >= 6 && fProbability >= 1 ||
						fImpact >= 5 && fProbability >= 5 || fImpact >= 4 && fProbability >= 50
				},
				{
					"key": "1", //yellow
					"bResult": oODataModel.getProperty("RiskCategoryID", oTextobjectContext) === "2" ?
						fImpact >= 9 && fProbability >= 0 || fImpact >= 8 &&
						fProbability >= 0 || fImpact >= 7 && fProbability >= 0 || fImpact >= 6 && fProbability >= 1 ||
						fImpact >= 5 && fProbability >= 1 || fImpact >= 4 && fProbability >= 1 ||
						fImpact >= 3 && fProbability >= 5 || fImpact >= 2 && fProbability >= 5 ||
						fImpact >= 1 && fProbability >= 5 : fImpact >= 9 && fProbability >= 0 || fImpact >= 8 && fProbability >= 0 ||
						fImpact >= 7 && fProbability >= 0 || fImpact >= 6 && fProbability >= 0.001 ||
						fImpact >= 5 && fProbability >= 0.01 || fImpact >= 4 && fProbability >= 1 ||
						fImpact >= 3 && fProbability >= 25 || fImpact >= 2 && fProbability >= 25 ||
						fImpact >= 1 && fProbability >= 25
				}
			];
			let sMarkerID = "";
			let sMarkerName = "";
			for (let i = 0; i < aCalculationRules.length; i++) {
				if (sMarkerID === "" && aCalculationRules[i].bResult) {
					let aMarker = this.getView().byId("selectMarker").getItems().filter(function(oItem) {
						return oItem.getKey() === aCalculationRules[i].key;
					});
					sMarkerID = aCalculationRules[i].key;
					sMarkerName = aMarker.length > 0 ? aMarker[0].getText() : "";
				}
			}

			oODataModel.setProperty("MarkerID", sMarkerID, oTextobjectContext);
			oODataModel.setProperty("MarkerName", sMarkerName, oTextobjectContext);

			return true;
		},

		_calculateReferenceValue: function(mData) {
			let oRiskAnalysisTable = this.getView().byId("riskAnalysisTableEdit");
			let fUpsideProbability = this._formatNumber(mData.UpsideProbability),
				oUpsideProbabilityField = oRiskAnalysisTable.getTableEntryControl("upsideProbability"),
				fDownsideProbability = this._formatNumber(mData.DownsideProbability),
				oDownsideProbabilityField = oRiskAnalysisTable.getTableEntryControl("downsideProbability"),
				fReferenceValueProbability = parseInt(mData.RiskReferenceValue),
				oReferenceValuefield = oRiskAnalysisTable.getTableEntryControl("riskReferenceValue");
			if (fDownsideProbability === -1) {
				mData.DownsideProbability = "-1E0";
				fDownsideProbability = 0;
				oDownsideProbabilityField.setValueState(sap.ui.core.ValueState.None);
			}
			if (fUpsideProbability === -1) {
				mData.UpsideProbability = "-1E0";
				fUpsideProbability = 0;
				oUpsideProbabilityField.setValueState(sap.ui.core.ValueState.None);
			}
			switch (this.getView().getBindingContext().getProperty("RiskCategoryMonetary")) {
				case true:
					fReferenceValueProbability = 100 - (fUpsideProbability + fDownsideProbability);
					break;
				case false:
					fReferenceValueProbability = 100 - fDownsideProbability;
					break;
				default:
					oDownsideProbabilityField.setValueState(sap.ui.core.ValueState.None);
					oUpsideProbabilityField.setValueState(sap.ui.core.ValueState.None);
					break;
			}
			mData.RiskReferenceValue = fReferenceValueProbability;
			oReferenceValuefield.setValue(mData.RiskReferenceValue);
		},

		showGuildelineRisk: function(oEvent) {
			let oODataModel = this.getOwnerComponent().getModel();
			let sLink = "NON_MONETARY";
			if (oEvent.getSource().getCustomData()[0].getKey() === true) {
				sLink = "MONETARY";
			}
			oODataModel.read("/DocumentLinkSet('" + sLink + "')", {
				success: function(oData) {
					setTimeout(() => {
						window.open(oData.Link, '_blank');
					});
				},
				error: function(oError) {}
			});

		},
		/*eslint-enable complexity */

		onShowMap: function(oEvent) {
			this._showChart("map");
		},

		onShowSSU: function(oEvent) {
			this._showChart("ssu");
		},

		onShowBI: function(oEvent) {
			this._showChart("bi");
		},

		_showChart: function(sType) {
			let sFragmentName;
			switch (sType) {
				case "ssu":
					sFragmentName = "mis.features.risk.HistoricRiskDialogSSU";
					break;
				case "map":
					sFragmentName = "mis.features.risk.HistoricRiskDialogMap";
					break;
				case "bi":
					sFragmentName = "mis.features.risk.HistoricRiskDialogBI";
					break;
				default:
					break;
			}

			let sFragmentId = this.getView().getId() + "--historicDialog";

			let oController = new HistoricRiskDialogController();
			oController.setType(sType);
			oController.setRouter(this.getRouter());
			oController.setRiskContext(this.getView().getBindingContext());
			oController.setFragmentId(sFragmentId);
			oController.setPeriods(this.getModel("periodsModel").getProperty("/aPeriodsA2A"));

			let oDialog = sap.ui.fragment({
				id: sFragmentId,
				fragmentName: sFragmentName,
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

		onRiskEvaluationSwitchChange: function(oEvent) {
			this._oViewModel.setProperty("/bRiskEvaluationFormEditable", oEvent.getParameter("state"));
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		setToleranceMarkerIconColor: function(sMarker) {
			const markerColors = {
				Yellow: "#F6DD63",
				Orange: "#ff9d0a",
				Red: "#FF1C00"
			};
			return markerColors[sMarker] || "#f0f8ff";
		},

		setToleranceMarkerAdditionalText: function(sRiskCat, sMarker) {
			const aEntries = ["1", "8", "9", "11", "12", "13"]; // entries for ssu typr risks
			const markerTexts = {
				Yellow: Object.assign({}, Object.fromEntries(aEntries.map(id => [id, "ssuYellowToleranceMarkerText"])), {
					2: "biYellowToleranceMarkerText"
				}),
				Orange: Object.assign({}, Object.fromEntries(aEntries.map(id => [id, "ssuOrangeToleranceMarkerText"])), {
					2: "biOrangeToleranceMarkerText"
				}),
				Red: Object.assign({}, Object.fromEntries(aEntries.map(id => [id, "ssuRedToleranceMarkerText"])), {
					2: "biRedToleranceMarkerText"
				})
			};
			const markerText = markerTexts[sMarker] || {};
			return markerText[sRiskCat] ? this.getModel("i18n").getResourceBundle().getText(markerText[sRiskCat]) : "";
		},

		setDividerBetweenMarkerAndAdditionalText: function(sRiskCat, sMarker) {
			const aEntries = ["1", "2", "8", "9", "11", "12", "13"];
			if (sMarker && sMarker !== "" && aEntries.includes(sRiskCat)) {
				return " - ";
			}
		},

		setToleranceMarkerIconVisibility: function(sMarkerName) {
			return sMarkerName !== "";
		},

		setEffectivenessIconColor: function(sEffectivenessID) {
			let color = "";
			switch (sEffectivenessID) {
				case "1":
					color = "#4BB87C";
					break;
				case "2":
					color = "#F6DD63";
					break;
				case "3":
					color = "#F79646";
					break;
				case "4":
					color = "#FF1C00";
					break;
			}

			return color || "#f0f8ff";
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

		onRiskStatusChanged: function(oEvent) {
			let sCurrentStatusID = oEvent.getSource().getBindingContext().getProperty("StatusID");
			this.getOwnerComponent().getModel().setProperty("EndDate", (sCurrentStatusID === "1" || sCurrentStatusID === "2") ? constants.GENERAL
				.END_OF_TIME :
				this.getOwnerComponent().getModel("textObjectRules").getProperty(
					"/DefaultStartdate"), this.getView().getBindingContext());

		},

		onReopenPressed: function(oEvent) {
			this.getOwnerComponent().getModel().setProperty("EndDate", constants.GENERAL.END_OF_TIME, this.getView().getBindingContext());
			this.getOwnerComponent().getModel().setProperty("StatusID", constants.ACTION_STATUS.DRAFT, this.getView().getBindingContext());
			this.onSave(oEvent);
		},

		_formatNumber: function fnParseNumber(sNum) {
			if (!sNum || sNum === "") {
				return 0;
			}
			const fNum = parseFloat(sNum);
			return isNaN(fNum) ? 0 : fNum;
		}

	});


});