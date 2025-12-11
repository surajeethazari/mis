sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/util/Dialogs",
	"mis/common/constants/constants",
	"sap/m/Text",
	"sap/base/Log"
], function(TextObjectDetailController, JSONModel, MISRouter, Dialogs, constants, Text, Log) {
	"use strict";

	/*

	 */
	return TextObjectDetailController.extend("mis.features.strategicObjective.StrategicObjectiveDetail", {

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

			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_STRATEGIC_OBJECTIVE,
				this._onNavigatedToTextObject, this);
			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_STRATEGIC_OBJECTIVE,
				this._onNavigatedToNewTextObject, this);
		},

		onAfterHide: function() {
			let oRTE = this.byId("description");
			if (oRTE) {
				oRTE.sleep();
			}
		},

		onBeforeShow: function() {
			let iScreenHeight = (window.screen.height / 1.8) + "px";
			let oRTE = this.byId("description");
			if (oRTE) {
				oRTE.wakeup();
				oRTE.setHeight(iScreenHeight);
			}
		},

		onExit: function() {
			if (TextObjectDetailController.prototype.onExit) {
				TextObjectDetailController.prototype.onExit.apply(this, arguments);
			}

			//detach router events because the controller can be used in a Dialog
			//and after close of dialog the instance should disappear
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_STRATEGIC_OBJECTIVE,
				this._onNavigatedToTextObject, this);
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_STRATEGIC_OBJECTIVE,
				this._onNavigatedToNewTextObject, this);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseControlelr
		// /////////////////////////////////////////////////////////////////////////////


		onEdit: function() {
			const oContext = this.getView().getBindingContext();
			const bCurrentVersion = oContext.getProperty("CurrentVersion");
			const sPeriodID = oContext.getProperty("PeriodID");


			let pSwitchToEdit;
			if (!bCurrentVersion && (sPeriodID === constants.PERIODS.CURRENT_ID || sPeriodID === constants.PERIODS
					.REPORT_ID)) {
				pSwitchToEdit = Dialogs.confirm({
					content: "mis.features.strategicObjective.ConfirmEditNotCurrent",
					controller: this,
					title: "{i18n>strategicObjectiveConfirmEditOldVersionTitle}",
					models: {
						i18n: this.getView().getModel("i18n"),
						viewModel: this.getView().getModel("viewModel")
					},
					confirm: {
						text: "{i18n>generalEditButtonText}"
					},
					reject: {
						text: "{i18n>appCancelButtonText}"
					}
				});

			} else {
				pSwitchToEdit = Promise.resolve();
			}

			pSwitchToEdit.then(function() {
				TextObjectDetailController.prototype.onEdit.apply(this, arguments);
			}.bind(this), function() {
				// Do nothing if not confirmed
			});
		},

		/**
		 * handles the selected radio button and enables the confirm button
		 * @param {object} event the selected radio button
		 */
		handleSaveOptionSelect: function(event) {
			if (event.getParameter("selectedIndex") === 0) {
				this.updateFutureVersions = false;
			} else {
				this.updateFutureVersions = true;
			}
		},

		onSave: function() {
			const oModel = this.getView().getModel();
			const oContext = this.getView().getBindingContext();
			const bCurrentVersion = oContext.getProperty("CurrentVersion");
			const sPeriodID = oContext.getProperty("PeriodID");
			this.updateFutureVersions = false;

			this._oViewModel.setProperty("/bEnabledConfirm", false);

			let pSwitchToEdit;
			if (!bCurrentVersion && (sPeriodID === constants.PERIODS.CURRENT_ID || sPeriodID === constants.PERIODS
					.REPORT_ID)) {
				pSwitchToEdit = Dialogs.confirm({
					content: "mis.features.strategicObjective.ConfirmSaveNotCurrent",
					controller: this,
					title: "{i18n>strategicObjectiveConfirmSaveOldVersionTitle}",
					models: {
						i18n: this.getView().getModel("i18n"),
						viewModel: this.getView().getModel("viewModel")
					},
					confirm: {
						text: "{i18n>appSaveButtonText}"
					},
					reject: {
						text: "{i18n>appCancelButtonText}"
					}
				});
			} else {
				this.updateFutureVersions = false;
				pSwitchToEdit = Promise.resolve();
			}

			pSwitchToEdit.then(function() {
				oModel.setProperty("UpdateFollowingVersions", this.updateFutureVersions, oContext);
				TextObjectDetailController.prototype.onSave.apply(this, arguments);
			}.bind(this), function() {
				// on cancel do nothing
			});
		},

		showSuccessSaveMessage: function() {
			const oContext = this.getView().getBindingContext();
			const bCurrentVersion = oContext.getProperty("CurrentVersion");
			const sPeriodID = oContext.getProperty("PeriodID");

			if (bCurrentVersion && sPeriodID === constants.PERIODS.REPORT_ID) {
				Dialogs.info({
					title: "{i18n>generalMessageApplyOnSaveCurrentFutureTitle}",
					content: new Text({
						text: "{i18n>generalMessageApplyOnSaveCurrentFutureText1} {PeriodName} {i18n>generalMessageApplyOnSaveCurrentFutureText2}"
					}),
					parent: this.getView()
				});
			}

			TextObjectDetailController.prototype.showSuccessSaveMessage.apply(this, arguments);
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForStrategicObjective(this._sTextObjectID, this._sMISSolutionID,
				this._sPeriodID);
		},

		createKeyForTextObject: function() {
			let oKey = {
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"PeriodID": this._sPeriodID
			};
			return this.getModel().createKey(this.getTextObjectCreatePath(), oKey);
		},

		createKeyForTextObjectVersion: function() {
			let oKey = {
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"Version": this._sVersion,
				"SubVersion": this._sSubVersion
			};
			return this.getModel().createKey("/StrategicObjectiveVersionSet", oKey);
		},

		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			let oContext = oODataModel.createEntry(this.getTextObjectCreatePath(), {
				properties: {
					Subject: "",
					MISSolutionID: this._sMISSolutionID,
					PeriodID: this._sPeriodID,
					OrgID: this._sOrgUnitID,
					StartDate: oTextObjectRules.getProperty("/DefaultStartdate"),
					EndDate: constants.GENERAL.END_OF_TIME,
					Description: oTextObjectRules.getProperty("/StrategicObjectiveRules/Description")
				}
			});
			return oContext;
		},

		getRefreshCommandsAfterSave: function() {
			return [this._getTextObjectUtil().getCountCommand("Versions")];
		},

		triggerPeriodChangeNavigation: function(oRouter, sSelectedPeriod) {
			if (this._isRunningInDialog()) {
				this.getOwnerComponent().getTextObjectDialogHelper().showStrategicObjective(this._sTextObjectID,
					sSelectedPeriod);
			} else {
				oRouter.navToStrategicObjective(this._sMISSolutionID, this._sTextObjectID, true, sSelectedPeriod);
			}
		},

		getExpandsForViewBinding: function() {
			let sExpands = "";
			if (!this._sVersion) {
				sExpands += "Restriction,Restriction/RestrictionUser,AccessCount";
			}
			return sExpands;
		},

		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			oRouter.navToStrategicObjective(this._sMISSolutionID, oData.ID, true, oData.PeriodID);
		},

		getTextObjectTypeName: function() {
			return "Strategic Objective";
		},

		getTextObjectCreatePath: function() {
			return "/StrategicObjectiveSet";
		},

		/*
		 * The path of the relation of this text object, so it can be linked
		 * directly when creating another object.
		 */
		getRelationNavigation: function() {
			return "RelatedStrategicObjectives";
		},

		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"appStrategicObjectiveTextObjectSharedIndicatorText");
		},

		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID, sSubVersion) {
			this.getOwnerComponent().getTextObjectDialogHelper().showStrategicObjectiveVersion(
				sMISSolutionID,
				sTextobjectID,
				sVersion,
				sPeriodID,
				sSubVersion);
		},

		getLinkingOrigin: function() {
			return constants.LINKING_ORIGIN_AREAS.STRATEGIC_OBJECTIVE;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Feature Supports
		// /////////////////////////////////////////////////////////////////////////////

		supportsPerspectives: function() {
			return true;
		},

		supportsStrategicPillar: function() {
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
			return true;
		},

		supportsRelatedMeetings: function() {
			return false;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Input Validation Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * input validation. At the moment only for description length (rich text)
		 * @return {boolean} true if no problem was found and data is ready to be sent to server.
		 */
		isValid: function() {
			let bIsValid = true;
			let oBundle = this.getModel("i18n").getResourceBundle();
			if (!this._hasValidDescriptionLength()) {
				this.showErrorMessage(oBundle.getText("errorMessageMaxLengthDescription"));
				Log.error("Description length was exceeded.");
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

		_onNavigatedToNewTextObject: function(oEvent) {
			if (TextObjectDetailController.prototype._onNavigatedToNewTextObject) {
				TextObjectDetailController.prototype._onNavigatedToNewTextObject.apply(this, arguments);
			}
			//TextObjectDetailController.prototype._onNavigatedToNewTextObject.apply(this, arguments);

			let oQuery = oEvent.getParameter("query");
			this._bPutOnOverview = false;
			this._bPutOnStrategicPillar = false;
			if (oQuery && oQuery.overview) {
				this._bPutOnOverview = true;
			}
			if (oQuery && oQuery.strategicPillar) {
				this._bPutOnStrategicPillar = true;
			}

			this.onSwitchedToCreateMode(constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE);
		}
	});
});