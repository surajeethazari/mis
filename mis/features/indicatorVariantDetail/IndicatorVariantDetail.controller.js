sap.ui.define([
	"mis/features/indicatorVariantDetail/BaseIVPIVDetailController",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/features/indicatorVariantDetail/IVTarget.controller"
], function(BaseIVPIVDetailController, JSONModel, MISRouter, constants, IVTarget) {
	"use strict";

	/*

	 */
	return BaseIVPIVDetailController.extend("mis.features.indicatorVariantDetail.IndicatorVariantDetail", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * create viewModel and attach MISRouter events.
		 */
		onInit: function() {
			if (BaseIVPIVDetailController.prototype.onInit) {
				BaseIVPIVDetailController.prototype.onInit.apply(this, arguments);
			}

			if (this.getRouter()) {
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_INDICATOR_VARIANT_DETAIL,
					this._onNavigatedToTextObject, this);
			}
			this._oViewModel.setProperty("/bfavIcon", true);

			//TODO add additional buttons to the header button overflow toolbar
			let oHeaderButtonToolbar = this.byId("headerButtonToolbar");
			let oAdditionalButtonsHBox = sap.ui.xmlfragment(
				"mis.features.indicatorVariantDetail.AdditionalIVHeaderButtons", this);
			let aAdditionalButtons = oAdditionalButtonsHBox.getItems();
			for (let i = 0; i < aAdditionalButtons.length; i++) {
				oHeaderButtonToolbar.addContent(aAdditionalButtons[i]);
			}

			//add the setup button to the front of the overflow toolbar
			this._addSetupButton(oHeaderButtonToolbar);
		},

		/**
		 * unhook the MISRouter events
		 */
		onExit: function() {
			if (BaseIVPIVDetailController.prototype.onExit) {
				BaseIVPIVDetailController.prototype.onExit.apply(this, arguments);
			}

			//detach router events because the controller can be used in a Dialog
			//and after close of dialog the instance should disappear
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_INDICATOR_VARIANT_DETAIL,
				this._onNavigatedToTextObject, this);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onNavToSetupPressed: function() {
			let oIndicatorVariant = this.getView().getBindingContext().getObject();

			if (this._isRunningInDialog()) {
				//when we are in dialog mode just display the resulting object
				this.getOwnerComponent().getTextObjectDialogHelper().showIndicatorVariantSetup(
					oIndicatorVariant.MISSolutionID, oIndicatorVariant.ID, oIndicatorVariant.PeriodID);
			} else {
				//when inline then nav to the respective side
				this.getRouter().navToIndicatorVariantSetup(oIndicatorVariant.MISSolutionID, oIndicatorVariant.ID,
					false, oIndicatorVariant.PeriodID);
			}
		},

		onSetTargetPressed: function() {
			let oController = IVTarget.createDialog(this.getModel(),
				this.getView(),
				this.getView().getBindingContext()
				.getObject(),
				function(bCanceled) {
					if (bCanceled === false) {
						this.refreshTextObject(true);
					}
				}.bind(this));
			oController.showInDialog();
		},

		onViewBoundToTextObject: function(oOdataModel, oTextObject) {
			if (BaseIVPIVDetailController.prototype.onViewBoundToTextObject) {
				BaseIVPIVDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}
			this._getFavIndicator(oTextObject);
		},
		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from BaseIVPIVDetailController, TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////

		/*
			always allow comments (still limited by the CanEdit field of the PIV)
		 */
		allowComments: function(oTextObject) {
			return true;
		},

		// ALlow commenting when editing is disabled
		isCommentingAllowed: function() {
			return !!this.getView().getBindingContext().getProperty("ChangeProperties/AuthCommentEdit");
		},

		supportsComments: function() {
			return true;
		},

		_getIVID: function() {
			let oIndicatorVariant = this.getView().getBindingContext().getObject();
			return oIndicatorVariant.ID;
		},

		_getIV: function() {
			let oIndicatorVariant = this.getView().getBindingContext().getObject();
			return oIndicatorVariant;
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.INDICATOR;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForIndicatorVariantDetail(this._sTextObjectID, this._sMISSolutionID, this
				._sPeriodID);
		},

		// //TODO add relation counts here
		// /**
		//  * @return {array}  refresh command that are executed after the text object
		//  *                          was saved
		//  */
		// getRefreshCommandsAfterSave: function() {
		// 	return [this._getTextObjectUtil().getCountCommand("Versions")];
		// },

		/*
		 * for indicator variant we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			return "ReportDefinitionIn,ReportTemplateIn,ReportTemplateDrilldown,ReportTemplateTarget,Restriction,Restriction/RestrictionUser,AccessCount";
		},

		getTextObjectCreatePath: function() {
			return "/IndicatorVariantSet";
		},

		/*
			Text that is shown when the text object is shared on other org units
		 */
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"appIndicatorTextObjectSharedIndicatorText");
		}

	});
});