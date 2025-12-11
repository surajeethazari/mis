sap.ui.define([
	"mis/features/indicatorVariantDetail/BaseIVPIVDetailController",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/models/ErrorHandler",
	"mis/common/constants/constants"
], function(BaseIVPIVDetailController, JSONModel, MISRouter, ErrorHandler, constants) {
	"use strict";

	/*

	 */
	return BaseIVPIVDetailController.extend("mis.features.indicatorVariantDetail.PeriodIndicatorVariantDetail", {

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
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_PERIOD_INDICATOR_VARIANT_DETAIL,
					this._onNavigatedToTextObject, this);
			}
			this._oViewModel.setProperty("/bfavIcon", false);

			let oHeaderButtonToolbar = this.byId("headerButtonToolbar");
			let oAdditionalButtonsHBox = sap.ui.xmlfragment(
				"mis.features.indicatorVariantDetail.AdditionalPIVHeaderButtons", this);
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
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_PERIOD_INDICATOR_VARIANT_DETAIL,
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

		onNavToSetupPressed: function() {
			this.byId("idIFrameKPI").setSrc("");
			this.byId("idIFrameDrilldown").setSrc("");
			this.byId("idIFrameTargetForecast").setSrc("");
			let oPeriodIndicatorVariant = this.getView().getBindingContext().getObject();
			if (this._isRunningInDialog()) {
				//when we are in dialog mode just display the resulting object
				this.getOwnerComponent().getTextObjectDialogHelper().showPeriodIndicatorVariantSetup(
					oPeriodIndicatorVariant.MISSolutionID, oPeriodIndicatorVariant.ID, oPeriodIndicatorVariant
					.PeriodID).then(function() {
					if (window.location.href.includes(constants.ROUTING_ROUTE_NAMES.CHART_VIEW)) {
						// get the EventBus
						let oEventBus = this.getOwnerComponent().getEventBus();
						// get the onPress method out of the EventBus
						oEventBus.publish("onIndicatorTileload", "MyEvent", {
							selectionModeOfVizFrame: constants.CHART_SELECTION_MODE.SINGLE
						});
					}
				}.bind(this));
			} else {
				//when inline then nav to the respective side
				this.getRouter().navToPeriodIndicatorVariantSetup(oPeriodIndicatorVariant.MISSolutionID,
					oPeriodIndicatorVariant.ID, false, oPeriodIndicatorVariant.PeriodID);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from BaseIVPIVDetailController and BaseController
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
			let oIV = this._getIV();
			if (!oIV) {
				return null;
			}

			return oIV.ID;
		},

		_getIV: function functionName() {
			let oModel = this.getModel();
			let oBindingContext = this.getView().getBindingContext();
			if (!oBindingContext) {
				return null;
			}
			let oPIV = oBindingContext.getObject();
			if (oPIV.IndicatorVariantIn && oPIV.IndicatorVariantIn.__ref) {
				let oIV = oModel.getProperty("/" + oPIV.IndicatorVariantIn.__ref);
				if (!oIV) {
					return null;
				}

				return oIV;
			}
			return null;
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForPeriodIndicatorVariantDetail(this._sTextObjectID, this._sMISSolutionID, this
				._sPeriodID);
		},

		// //TODO add comments count here, but there is no save on this screen
		// /**
		//  * @return {array}  refresh command that are executed after the text object
		//  *                          was saved
		//  */
		// getRefreshCommandsAfterSave: function() {
		// 	return [this._getTextObjectUtil().getCountCommand("Versions")];
		// },

		/*
		 * for period indicator variant we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			return "ReportDefinitionIn,ReportTemplateIn,ReportTemplateDrilldown,ReportTemplateTarget,IndicatorVariantIn,Restriction,Restriction/RestrictionUser,AccessCount";
		},

		getTextObjectCreatePath: function() {
			return "/IndicatorPeriodVariantSet";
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