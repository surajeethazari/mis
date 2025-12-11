sap.ui.define([
	"mis/features/indicatorVariant/BaseIVPIVSetupController",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast",
	"mis/common/routing/MISRouter",
	"mis/common/models/ErrorHandler",
	"mis/common/constants/constants",
	"mis/features/indicatorVariant/PeriodIndicatorVariantSaveDialog"
], function(BaseIVPIVSetupController, JSONModel, MessageToast, MISRouter, ErrorHandler, constants,
	PeriodIndicatorVariantSaveDialog) {
	"use strict";

	/*

	 */
	return BaseIVPIVSetupController.extend("mis.features.indicatorVariant.PeriodIndicatorVariantSetup", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * create viewModel and attach MISRouter events.
		 */
		onInit: function() {
			if (BaseIVPIVSetupController.prototype.onInit) {
				BaseIVPIVSetupController.prototype.onInit.apply(this, arguments);
			}

			this._oIndicatorVariantLogic.setEditPivMode(true);

			if (this.getRouter()) {
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_PERIOD_INDICATOR_VARIANT_SETUP,
					this._onNavigatedToTextObject, this);
			}

			this._oViewModel.setProperty("/bLinkToIVVisible", true);
			this._oViewModel.setProperty("/bPIVMode", true);
			this._oViewModel.setProperty("/bfavIcon", true);

			//add additional buttons to the header button overflow toolbar
			let oHeaderButtonToolbar = this.byId("headerButtonToolbar");
			let oAdditionalButtonsHBox = sap.ui.xmlfragment("mis.features.indicatorVariant.AdditionalPIVHeaderButtons",
				this);
			let aAdditionalButtons = oAdditionalButtonsHBox.getItems();
			for (let i = 0; i < aAdditionalButtons.length; i++) {
				oHeaderButtonToolbar.addContent(aAdditionalButtons[i]);
			}
		},

		/**
		 * unhook the MISRouter events
		 */
		onExit: function() {
			if (BaseIVPIVSetupController.prototype.onExit) {
				BaseIVPIVSetupController.prototype.onExit.apply(this, arguments);
			}

			//detach router events because the controller can be used in a Dialog
			//and after close of dialog the instance should disappear
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_PERIOD_INDICATOR_VARIANT_SETUP,
				this._onNavigatedToTextObject, this);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onRestorePIVPressed: function() {
			let oPIV = this.getView().getBindingContext().getObject();

			this._setViewBusy(true);
			this._getTextObjectUtil().restorePIV(this.getModel(), oPIV.MISSolutionID, oPIV.ID).then(function() {
				//promise fullfilled --> restore successfull
				let oElementBinding = this.getView().getElementBinding();
				oElementBinding.attachEventOnce("dataReceived", function() {
					this._setViewBusy(false);
				}, this);
				oElementBinding.refresh();
			}.bind(this), function(oError) {
				this._setViewBusy(false);
				let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
				this.showErrorMessage(oErrorDetails.sMessage);
			}.bind(this));
		},

		onOpenLinkedIV: function() {
			let oModel = this.getModel();
			let oPeriodIndicatorVariant = this.getView().getBindingContext().getObject();

			if (oPeriodIndicatorVariant.IndicatorVariantIn && oPeriodIndicatorVariant.IndicatorVariantIn.__ref) {
				let oIV = oModel.getProperty("/" + oPeriodIndicatorVariant.IndicatorVariantIn.__ref);
				if (!oIV) {
					return;
				}

				if (this._isRunningInDialog()) {
					//when we are in dialog mode just display the resulting object
					this.getOwnerComponent().getTextObjectDialogHelper().showIndicatorVariantSetup(oIV.MISSolutionID,
						oIV.ID, oIV.PeriodID);
				} else {
					//when inline then nav to the respective side
					this.getRouter().navToIndicatorVariantSetup(oIV.MISSolutionID, oIV.ID, false, oIV.PeriodID);
				}
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from BaseIVPIVSetupController and BaseController
		// /////////////////////////////////////////////////////////////////////////////

		/*
		 * the deep update was successfull. refresh the view binding, get the counts and switch to display mode.
		 * No period proposal is needed for PIVs because the
		 */
		_deepUpdateSuccessfullHandler: function(oODataModel, oViewModel, aRefreshCommands, sPath, oResponse) {
			this._switchToDisplayWithRefresh(oODataModel, oViewModel, aRefreshCommands, sPath);
		},

		/*
		 * for PIV we have to show a special dialog that lets the user decide to
		 * publish or depublish
		 */
		_saveTextObject: function(oODataModel, oViewModel, aRefreshCommands) {
			this._removeErrorMessages(this.getEditContext());
			let oPiv = this.getView().getBindingContext().getObject();
			let bDisableSaveAndPublish, bDisableSaveAndDepublish;
			/*if (oPiv.GeneratingMethod === "3") {
				// external reference URL -> no dialog needed
				this._deepUpdateIndicator(oODataModel, oViewModel, aRefreshCommands, false);
				return;
			}*/

			if (oPiv.GeneratingMethod === "3") {
				bDisableSaveAndPublish = true;
				bDisableSaveAndDepublish = true;
			} else {
				// manual report -> no save and puplish again option
				bDisableSaveAndPublish = oPiv.GeneratingMethod === "1" || oPiv.ReportTechIDMain === constants.REPORT_TECHNOLOGY_ID.DS || oPiv
					.ReportTechIDMain === constants.REPORT_TECHNOLOGY_ID.SCA;
				// disable the radio button "Save and Depublish" if an indicator has status "Not Published"
				bDisableSaveAndDepublish = oPiv.PublishingStatusID !== "1" || oPiv.ReportTechIDMain === constants.REPORT_TECHNOLOGY_ID.DS || oPiv
					.ReportTechIDMain === constants.REPORT_TECHNOLOGY_ID.SCA;
			}
			this.getView().setBusy(true);
			// fetch the future piv id
			this._fetchPivID(oODataModel, oPiv.MISSolutionID, oPiv.IndVarID, "FUTURE").then(function(oPivFromIvID) {
				this.getView().setBusy(false);

				PeriodIndicatorVariantSaveDialog.confirmSave(
					this.getView(),
					bDisableSaveAndPublish,
					bDisableSaveAndDepublish
				).then(function(mChoice) {

					switch (mChoice.action) {
						case PeriodIndicatorVariantSaveDialog.ACTION_SAVE_ONLY:
							this._afterSuccessfullSave = undefined;
							break;

						case PeriodIndicatorVariantSaveDialog.ACTION_DEPUBLISH:
							this._afterSuccessfullSave = this._depublishPIV;
							break;

						case PeriodIndicatorVariantSaveDialog.ACTION_PUBLISH:
							this._afterSuccessfullSave = this._publishPIV;
							break;
					}


					if (mChoice.target === PeriodIndicatorVariantSaveDialog.TARGET_UPCOMING) {
						const oContext = this.getView().getBindingContext();
						oContext.getModel().setProperty("UpdateFollowingVersions", true, oContext);
						oContext.getModel().setProperty(
							"PublishFollowingVersions",
							mChoice.action === PeriodIndicatorVariantSaveDialog.ACTION_PUBLISH,
							oContext
						); // The BE wants this not to be in the function call and decides on its own whether to publish or depublish
						oContext.getModel().setProperty(
							"DepublishFollowingVersions",
							mChoice.action === PeriodIndicatorVariantSaveDialog.ACTION_DEPUBLISH,
							oContext
						); // The BE wants this not to be in the function call and decides on its own whether to publish or depublish
					}

					this._deepUpdateIndicator(oODataModel, oViewModel, aRefreshCommands, false);
				}.bind(this));
			}.bind(this));
		},

		_afterSuccessfullSave: undefined,

		_publishPIV: function() {
			this._changePublishState(true);
		},

		_depublishPIV: function() {
			this._changePublishState(false);
		},

		_changePublishState: function(bPublish) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oIndicator = this.getView().getBindingContext().getObject();
			let sFunctionName = bPublish ? "/Publish" : "/Depublish";

			this.getModel().callFunction(sFunctionName, {
				method: "POST",
				urlParameters: {
					/* eslint-disable camelcase */
					PIV_IDs: oIndicator.ID,
					/* eslint-enable camelcase */
					MISSolutionID: oIndicator.MISSolutionID
				},
				success: function(oData) {
					let sSuccessMessageKey = bPublish ? "successMessageIndicatorPublishedTriggered" :
						"successMessageIndicatorDepublishedTriggered";
					MessageToast.show(oBundle.getText(sSuccessMessageKey));
				},
				error: function(oError) {
					let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
					this.showErrorMessage(oErrorDetails.sMessage);
				}.bind(this)
			});
		},


		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForPeriodIndicatorVariantSetup(this._sTextObjectID, this._sMISSolutionID, this
				._sPeriodID);
		},

		/**
		 * @return {array}  refresh command that are executed after the text object
		 *                          was saved
		 */
		getRefreshCommandsAfterSave: function() {
			return [];
		},

		/*
		 * for period indicator variant we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			let sExpands =
				"ReportDefinitionIn,ReportTemplateIn,ReportTemplateDrilldown,ReportTemplateTarget,IndicatorVariantIn";
			if (!this._sVersion) {
				sExpands += ",Restriction,Restriction/RestrictionUser,AccessCount";
			}
			return sExpands;
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Indicator"; //For the user it should not be a difference in the name between IV and PIV
		},

		getTextObjectCreatePath: function() {
			return "/IndicatorPeriodVariantSet";
		},

		// /*
		//  * The path of the relation of this text object, so it can be linked
		//  * directly when creating another object.
		//  */
		// getRelationNavigation: function() {
		// 	return "RelatedIndicators";
		// },

		/*
			Text that is shown when the text object is shared on other org units
		 */
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"appPeriodIndicatorTextObjectSharedIndicatorText");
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
			//Other checks can be added here
			return bIsValid;
		}

	});
});