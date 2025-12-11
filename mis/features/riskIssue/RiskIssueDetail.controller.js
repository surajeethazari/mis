sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"sap/ui/model/json/JSONModel",
	"sap/base/Log",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/common/textObject/formatter",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/models/ErrorHandler",
	"mis/common/valuehelps/OrgUnitAndPerspectiveSelector",
	"sap/m/MessageBox",
	"mis/common/models/ODataHelper"
], function(TextObjectDetailController, JSONModel, Log, MISRouter, constants, formatter, ValueHelps, ErrorHandler,
	OrgUnitAndPerspectiveSelector, MessageBox, ODataHelper) {
	"use strict";

	/*

	 */
	return TextObjectDetailController.extend("mis.features.riskIssue.RiskIssueDetail", {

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
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_RISK_ISSUE,
					this._onNavigatedToTextObject, this);
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_RISK_ISSUE,
					this._onNavigatedToNewTextObject, this);
			}

			this._oViewModel.setProperty("/bShowHeaderTrendIcon", true);
			this._oViewModel.setProperty("/bfavIcon", true);
			this._oViewModel.setProperty("/bRiskIssueEvaluationSwitch", false);
			this._oViewModel.setProperty("/bRiskIssueEvaluationFormEditable", false);
			this._oViewModel.setProperty("/bEndDateEditable", false);
			this._oRelatedActionsTable = this.byId("relatedActionsTable");
			this._oRelatedActionsTableTemplate = this._oRelatedActionsTable.getItems()[0];
			this._oRelatedActionsTable.removeAllItems();

			let aAdditionalButtons = sap.ui.xmlfragment("mis.features.riskIssue.AdditionalHeaderButtons", this);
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
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_RISK_ISSUE,
				this._onNavigatedToTextObject, this);
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_RISK_ISSUE,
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

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * called when the user presses the "copy" button.
		 * let the user select and org unit and navigate to the new riskIssue page.
		 */
		onCopy: function() {
			let oPromise = this._selectOrgUnitAndPerspective();
			oPromise.then(function onResolve(mSelected) {
				this._createRiskIssueCopy(mSelected);
			}.bind(this));
		},

		_createRiskIssueCopy: function(mSelected) {
			this._setViewBusy(true);

			let oODataModel = this.getView().getModel();
			let oRiskIssue = this.getView().getBindingContext().getObject();

			this._fetchRiskIssueToCopy(oODataModel, oRiskIssue.ID, oRiskIssue.PeriodID, oRiskIssue.MISSolutionID).then(
				function(
					mPayload) {
					mPayload.CopyProperties = {
						"RefID": oRiskIssue.ID,
						"RefPeriodID": oRiskIssue.PeriodID,
						"RefSolutionID": oRiskIssue.MISSolutionID
					};
					mPayload.MISSolutionID = mSelected.SolutionID;
					mPayload.OrgID = mSelected.OrgID;
					mPayload.PerspectiveID = mSelected.PerspectiveID;
					mPayload.StrategicPillarID = mSelected.StrategicPillarID;

					let oBundle = this.getModel("i18n").getResourceBundle();

					this.getModel().create("/RiskIssueSet", mPayload, {
						success: function(oData) {
							this._setViewBusy(false);
							this.showSuccessMessage(oBundle.getText("riskIssueCopyOfRiskIssueSuccess"));

							if (this._isRunningInDialog()) {
								this.shownInDialog(this._sMISSolutionID, oData.ID, oData.PeriodID, this._fnCloseDialog);
							} else {
								this.getRouter().navToRiskIssue(oData.MISSolutionID, oData.ID, true, oData.PeriodID, true);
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

		/**
		 * Entry function override
		 * Get called when the router wants to create a new riskIssue object.
		 * @param  {object} oEvent event params
		 */
		_onNavigatedToNewTextObject: function(oEvent) {
			this._oRelatedActionsTable.unbindItems();

			if (TextObjectDetailController.prototype._onNavigatedToNewTextObject) {
				TextObjectDetailController.prototype._onNavigatedToNewTextObject.apply(this, arguments);
			}

			this.onSwitchedToCreateMode(constants.TEXT_OBJECT_TYPES.RISKISSUE);

			let oODataModel = this.getOwnerComponent().getModel();
			let oQuery = oEvent.getParameter("query");
			this._bPutOnOverview = false;
			this._bPutOnStrategicPillar = false;
			if (oQuery) {
				if (oQuery.copyTextObjectID && oQuery.copyPeriodID) {
					this._fetchRiskIssueToCopy(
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
		 * get the data from the url query parameter and fetch the riskIssue object to
		 * prefill the UI with its data.
		 * @param  {object} oODataModel   the odata model
		 * @param  {string} sTextObjectID id of the risk that will be fetched
		 * @param  {string} sPeriodID     id of the period of the risk that will be fetched
		 * @param  {string} sSolutionID   if of the mis solution to fetch the riskIssue from
		 *
		 * @return {Promise} Promise when copied Action is fetched
		 */
		_fetchRiskIssueToCopy: function(oODataModel, sTextObjectID, sPeriodID, sSolutionID) {
			return new Promise(function(fnResolve, fnReject) {
				this._clearFocusSubjectInputTimeout();
				let oKey = {
					"SharedOrgID": constants.GENERAL.NO_SHARED_ORGID,
					"MISSolutionID": sSolutionID,
					"ID": sTextObjectID,
					"PeriodID": sPeriodID
				};
				let sPath = this.getModel().createKey("/RiskIssueSet", oKey);
				this._setViewBusy(true);
				oODataModel.read(sPath, {
					urlParameters: {
						"$expand": this.getExpandsForViewBinding()
					},
					success: function(oData) {
						let oRiskIssueCopy = this._copyRiskIssueFields(oData);
						this._setViewBusy(false);
						fnResolve(oRiskIssueCopy);
					}.bind(this),
					error: function(oError) {
						this._setViewBusy(false);
						fnReject();
					}.bind(this)
				});
			}.bind(this));
		},

		/**
		 * copy selected fields from the given risk object into the current context
		 * @param  {object} oRiskIssue  			the source risk object to take the values of the fields from
		 *
		 * @return {object} Copied Action Object
		 */
		_copyRiskIssueFields: function(oRiskIssue) {
			if (!oRiskIssue) {
				Log.error("copy of riskIssue fields not possible because no source RISK provided");
				return;
			}

			let mRiskIssueCopy = {},
				oModel = this.getModel();
			let oTodayStartDate = new Date(Date.now());

			let mUser = this._getCurrentUser();

			mRiskIssueCopy.Subject = oRiskIssue.Subject + " (Copy)";
			mRiskIssueCopy.PeriodID = this._sPeriodID;
			mRiskIssueCopy.StartDate = oTodayStartDate;
			mRiskIssueCopy.EndDate = constants.GENERAL.END_OF_TIME;

			mRiskIssueCopy.RiskIssueCategory1ID = oRiskIssue.RiskIssueCategory1ID;
			mRiskIssueCopy.RiskIssueCategory2ID = oRiskIssue.RiskIssueCategory2ID;
			mRiskIssueCopy.ImportanceID = oRiskIssue.ImportanceID;
			mRiskIssueCopy.PerspectiveID = oRiskIssue.PerspectiveID;
			mRiskIssueCopy.StrategicPillarID = oRiskIssue.StrategicPillarID;
			mRiskIssueCopy.StrategicPillarShort = oRiskIssue.StrategicPillarShort;
			mRiskIssueCopy.Description = oRiskIssue.Description;
			mRiskIssueCopy.RiskID = oRiskIssue.RiskID;
			mRiskIssueCopy.Grouping = oRiskIssue.Grouping;
			mRiskIssueCopy.MISSolutionID = this._sMISSolutionID;
			//mRiskIssueCopy.RiskManagers = [oModel.getProperty("/UserVHSet('" + mUser.UserID + "')")];
			//mRiskIssueCopy.RiskOwner = oModel.getProperty("/UserVHSet('" + mUser.UserID + "')");
			mRiskIssueCopy.RiskManagers = [mUser];
			mRiskIssueCopy.RiskOwner = mUser;
			mRiskIssueCopy.Triggers = oRiskIssue.Triggers;
			mRiskIssueCopy.CommentsEvaluation = oRiskIssue.CommentsEvaluation;
			mRiskIssueCopy.EffectivenessRaaID = oRiskIssue.EffectivenessRaaID;
			mRiskIssueCopy.EffectivenessAaID = oRiskIssue.EffectivenessAaID;
			mRiskIssueCopy.LineView = oRiskIssue.LineView;
			mRiskIssueCopy.StatusID = "1";

			return mRiskIssueCopy;
		},

		/** function to fetch current user */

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


		onViewBoundToTextObject: function(oOdataModel, oTextObject) {
			if (TextObjectDetailController.prototype.onViewBoundToTextObject) {
				TextObjectDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}

			const bCanEdit = oTextObject.ChangeProperties.CanEdit;

			this._oViewModel.setProperty("/bCanEdit", bCanEdit);
			this._oViewModel.setProperty("/bActionsFilterActive", false);
			this._oViewModel.setProperty("/bStarredFilterActive", false);
			this._oViewModel.setProperty("/bIsAuthEdit", this._isAuthEdit());
			//If risk effectiveness data is present, then the Evaluation toggle button should be toggled ON showing all fields	
			if (oTextObject.Triggers !== "" || oTextObject.CommentsEvaluation !== "" || oTextObject
				.EffectivenessAaID !== "" || oTextObject.EffectivenessRaaID !== "" || oTextObject.LineView !== "") {
				this._oViewModel.setProperty("/bRiskIssueEvaluationSwitch", true);
				this._oViewModel.setProperty("/bRiskIssueEvaluationFormEditable", true);
			} else {
				this._oViewModel.setProperty("/bRiskIssueEvaluationSwitch", false);
				this._oViewModel.setProperty("/bRiskIssueEvaluationFormEditable", false);
			}
			//only enabled if in final state
			this.byId("starredFilterButton").setPressed(false);
			this.byId("starredFilterButton").setEnabled(true);

			this.bindRelatedActionTable();
			this._getFavIndicator(oTextObject);

			if (this._bSwitchToEditMode === true) {
				this._bSwitchToEditMode = false;
				this.onEdit();
			}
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

		_switchToNewMode: function() {
			TextObjectDetailController.prototype._switchToNewMode.apply(this, arguments);
			this.byId("idRelatedActionsPanel").setVisible(false);
		},

		onCancelCreate: function() {
			this._oRelatedActionsTable.unbindItems();
			TextObjectDetailController.prototype.onCancelCreate.apply(this, arguments);
		},

		onCancelEdit: function() {
			this.byId("riskCategorySelect1").setValueState(sap.ui.core.ValueState.None);
			this.byId("riskCategorySelect2").setValueState(sap.ui.core.ValueState.None);
			//this.getRouter().navToRiskIssue(this._sMISSolutionID, this._sTextObjectID, true, this._sPeriodID);
			TextObjectDetailController.prototype.onCancelEdit.apply(this, arguments);
		},

		onCreate: function() {
			if (this.byId("riskIssueManager").getValue().length > 0) {
				this._bRiskManager = true;
				this._oViewModel.setProperty("/RiskManagers", this.byId("riskIssueManager").getValue().map(mUser => {
					return {
						"UserID": mUser.UserID
					};
				}));
			} else {
				this._bRiskManager = false;
			}

			if (this.byId("riskIssueOwner").getValue().UserID || this.byId("riskIssueOwner").getValue()) {
				this._bRiskOwner = true;
				this._oViewModel.setProperty("/RiskOwner", {
					"UserID": this.byId("riskIssueOwner").getValue().UserID ? this.byId("riskIssueOwner").getValue().UserID : this.byId(
						"riskIssueOwner").getValue()
				});
			} else {
				this._bRiskOwner = false;
			}

			if (TextObjectDetailController.prototype.onCreate) {
				this.getModel().setRefreshAfterChange(true);
				TextObjectDetailController.prototype.onCreate.apply(this, arguments);
			}
		},

		onSave: function(oEvent) {
			if (this.byId("riskIssueManager").getValue().length > 0) {
				this._bRiskManager = true;
				this._oViewModel.setProperty("/RiskManagers", this.byId("riskIssueManager").getValue().map(mUser => {
					return {
						"UserID": mUser.UserID
					};
				}));
			} else {
				this._bRiskManager = false;
				this._oViewModel.setProperty("/RiskManagers", []);
			}

			if (this.byId("riskIssueOwner").getValue().UserID || this.byId("riskIssueOwner").getValue()) {
				this._bRiskOwner = true;
				this._oViewModel.setProperty("/RiskOwner", {
					"UserID": this.byId("riskIssueOwner").getValue().UserID ? this.byId("riskIssueOwner").getValue().UserID : this.byId(
							"riskIssueOwner")
						.getValue()
				});
			} else {
				this._bRiskOwner = false;
				this._oViewModel.setProperty("/RiskOwner", {});
			}

			this._oViewModel.setProperty("/sButtonClicked", oEvent.getSource().getProperty("text"));

			if (TextObjectDetailController.prototype.onSave) {
				this.getModel().setRefreshAfterChange(true);
				this._saveRisk();
			}
		},

		_saveRisk: function() {
			if (this.byId("riskIssueManager").getValue().length > 0) {
				this.getModel().setProperty(this.getView().getBindingContext().getPath() + "/RiskManagers", this.byId("riskIssueManager").getValue());
			}
			let bFlag = false;
			if (this.byId("riskIssueOwner").getValue() !== "") {
				//Hack to determine change in model
				if (this.byId("riskIssueOwner").getValue() !== this.getView().byId("riskIssueOwner").getProperty("initialValue").UserID) {
					bFlag = true;
				}
			}

			if ((!bFlag || this.byId("riskIssueManager").getValue().length === 0) || this.getModel().hasPendingChanges()) {

				let oModel = this.getModel();
				let oView = this.getView();

				const mData = this.createSaveData();

				let oContext = oView.getBindingContext();
				let sBindingPath = oContext.getPath();

				ErrorHandler.removeMessagesForPath("/riskIssue");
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

				oModel.create("/RiskIssueSet", mData, {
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
			let sPath = this.getModel().createKey("/RiskIssueSet", oKey);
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

		refreshCounts: function(oModel, aRefreshCommands, sPath) {
			if (TextObjectDetailController.prototype.refreshCounts) {
				TextObjectDetailController.prototype.refreshCounts.apply(this, arguments);
			}

			this.refreshTextObject();
		},

		onDeleteRelatedActionPressed: async function(oEvent) {
			const oButton = oEvent.getSource();
			await this._deleteRelatedItem(oButton.getBindingContext().getPath(), constants.TEXT_OBJECT_TYPES.ACTION);
		},

		onRiskIssueEvaluationSwitchChange: function(oEvent) {
			this._oViewModel.setProperty("/bRiskIssueEvaluationFormEditable", oEvent.getParameter("state"));
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.RISKISSUE;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForRiskIssueInMISSolution(this._sTextObjectID, this._sMISSolutionID, this
				._sPeriodID);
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
			return true;
		},

		supportsExternalLinks: function() {
			return true;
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
			return true;
		},

		supportsBreadcrumbs: function() {
			return true;
		},

		supportsRelatedActivities: function() {
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
		},

		supportsRelatedMeetings: function() {
			return false;
		},

		getLinkingOrigin: function() {
			return constants.LINKING_ORIGIN_AREAS.RISKISSUE;
		},

		/**
		 * @param {string} sSharedOrgID the shared org unit id
		 * @return {string}  the full path to the action
		 */
		createKeyForTextObject: function(sSharedOrgID) {
			let oKey = {
				"SharedOrgID": sSharedOrgID ? sSharedOrgID : constants.GENERAL.NO_SHARED_ORGID,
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
			return this.getModel().createKey("/RiskIssueVersionSet", oKey);
		},

		/**
		 * @param {object} oODataModel the OData model
		 * @param {object} oRouter unused
		 * @param {object} oSettingsModel unused
		 * @param {object} oTextObjectRules the text object rules
		 * @return {object}  the prefilled new entry context to bind the view to
		 *                       in case of create mode
		 */
		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			let mUser = this._getCurrentUser();
			let oContext = oODataModel.createEntry(this.getTextObjectCreatePath(), {
				properties: {
					Subject: "",
					MISSolutionID: this._sMISSolutionID,
					PeriodID: this._sPeriodID,
					OrgID: this._sOrgUnitID,
					ImportanceID: "1",
					StartDate: oTextObjectRules.getProperty("/DefaultStartdate"),
					EndDate: constants.GENERAL.END_OF_TIME,
					RiskManagers: [mUser],
					RiskOwner: mUser,
					StatusID: "1"
				}
			});
			this._oViewModel.setProperty("/bRiskIssueEvaluationSwitch", false);
			this._oViewModel.setProperty("/bRiskIssueEvaluationFormEditable", false);
			return oContext;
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
			oRouter.navToRiskIssue(this._sMISSolutionID, this._sTextObjectID, true, sSelectedPeriod);
		},

		getExpandsForViewBinding: function() {
			let sExpands = "RiskOwner,RiskManagers";
			if (!this._sVersion) {
				sExpands +=
					",RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,Restriction,Restriction/RestrictionUser,AccessCount,Shares" +
					",RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsOnlyStarred,RelatedActionsOnlyStarred/ObjLinkToAction";
			}
			return sExpands;
		},

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			oRouter.navToRiskIssue(oData.MISSolutionID, oData.ID, true, oData.PeriodID);
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Risk Issue";
		},

		getTextObjectCreatePath: function() {
			return "/RiskIssueSet";
		},

		/*
		 * The path of the relation of this text object, so it can be linked
		 * directly when creating another object.
		 */
		getRelationNavigation: function() {
			return "RelatedRiskIssues";
		},

		/*
			Text that is shown when the text object is shared on other org units
		 */
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"appRiskIssueTextObjectSharedIndicatorText");
		},


		/*
		 * the display of the versions dialog for an action
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID) {
			this.getOwnerComponent().getTextObjectDialogHelper().showRiskIssueVersion(
				sMISSolutionID,
				sTextobjectID,
				sVersion,
				sPeriodID);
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
			let bIsValid = true;
			if (!this._hasValidDescriptionLength()) {
				this.showErrorMessage(oBundle.getText("errorMessageMaxLengthDescription"));
				Log.error("Description length was exceeded.");
				bIsValid = false;
			}
			if (!this._hasObsoleteRiskIssue()) {
				this.showErrorMessage(oBundle.getText("errorMessageObsoleteValueUsed"));
				Log.error("Obsolete value used in Risk Issue Category.");
				bIsValid = false;
			}
			//Other checks can be added here
			return bIsValid;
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

		_hasObsoleteRiskIssue: function() {
			let sRiskIssueCategory1 = this.byId("riskCategorySelect1");
			let sSelectedKey1 = sRiskIssueCategory1.getSelectedKey();
			if (!this.getModel("viewModel").getProperty("/bNewMode")) {
				if (sRiskIssueCategory1.getItemByKey(sSelectedKey1)) {
					sRiskIssueCategory1.setValueState(sap.ui.core.ValueState.None);
					return true;
				} else {
					sRiskIssueCategory1.setValueState(sap.ui.core.ValueState.Error);
					return false;
				}
			} else {
				return true;
			}

		},

		onDataFetchedBeforeEdit: function(oModel, oTextObject) {
			let oRiskIssueCategory1, oRiskIssueCategory2, oThis = this;
			oRiskIssueCategory1 = oModel.getProperty("/RiskIssueCategoryVHSet('" + oTextObject.RiskIssueCategory1ID + "')");
			oRiskIssueCategory2 = oModel.getProperty("/RiskIssueCategoryVHSet('" + oTextObject.RiskIssueCategory2ID + "')");

			if (oRiskIssueCategory1 === undefined && oRiskIssueCategory2 === undefined) {
				oModel.read("/RiskIssueCategoryVHSet", {
					success: function(oData) {
						let oRiskIssueCat = oData.results;

						for (var i in oRiskIssueCat) {
							if (oTextObject.RiskIssueCategory1ID === oRiskIssueCat[i].RiskIssueCategoryID && oRiskIssueCat[i].IsObsolete) {
								oThis.byId("riskCategorySelect1").setValueState(sap.ui.core.ValueState.Warning);
								oThis.byId("riskCategorySelect1").setValueStateText("Obsolete value has been used");
							}
							if (oTextObject.RiskIssueCategory2ID !== "" && oTextObject.RiskIssueCategory2ID === oRiskIssueCat[i]
								.RiskIssueCategoryID && oRiskIssueCat[i].IsObsolete) {
								oThis.byId("riskCategorySelect2").setValueState(sap.ui.core.ValueState.Warning);
								oThis.byId("riskCategorySelect2").setValueStateText("Obsolete value has been used");
							}
						}
					}
				});
			} else {
				if (oRiskIssueCategory1.IsObsolete) {
					this.byId("riskCategorySelect1").setValueState(sap.ui.core.ValueState.Warning);
					this.byId("riskCategorySelect1").setValueStateText("Obsolete value has been used");
				}
				if (oTextObject.RiskIssueCategory2ID !== "" && oRiskIssueCategory2.IsObsolete) {
					this.byId("riskCategorySelect2").setValueState(sap.ui.core.ValueState.Warning);
					this.byId("riskCategorySelect2").setValueStateText("Obsolete value has been used");
				} else {
					this.byId("riskCategorySelect2").setValueState(sap.ui.core.ValueState.None);
					this.byId("riskCategorySelect2").setValueStateText("");
				}
			}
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
		// /// formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formaVisibleReopenBtn: function(sStatusID, bCurrentVersion, bEditVisible, bAuthEdit) {
			return (sStatusID === constants.ACTION_STATUS.CLOSED || sStatusID === constants.ACTION_STATUS.CANCELED) && bCurrentVersion && bEditVisible &&
				bAuthEdit;
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},
		_formatterUrlForAction: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID);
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
					sTargetSelectionTitle = this.getModel("i18n").getResourceBundle().getText("shareWithPerspectiveStrategicPillarStep2Title");
				}

				const oSelectorDialog = new OrgUnitAndPerspectiveSelector({
					targetSelectionTitle: sTargetSelectionTitle,
					allowPerspectiveSelection: bAllowPerspectiveSelection,
					allowStrategicPillarSelection: bAllowStrategicPillarSelection,
					solutionID: sMISSolutionID,
					// orgID: sOrgUnitID,
					periodID: sPeriodID,
					selectableSolutionIDs: [constants.MIS_SOLUTIONS.A2A],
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

		onRiskIssueStatusChanged: function(oEvent) {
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