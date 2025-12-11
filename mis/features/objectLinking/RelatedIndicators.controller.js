sap.ui.define([
	"mis/common/controller/PopoverController",
	"mis/common/constants/constants",
	"sap/ui/model/json/JSONModel",
	"sap/m/Popover",
	"sap/m/Button"
], function(PopoverController, constants, JSONModel, Popover, Button) {
	"use strict";


	let RelatedIndicatorsController = PopoverController.extend("mis.features.objectLinking.RelatedIndicators", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		loadRelatedIndicators: function(sPeriodID, sPath) {
			this._bindList(sPeriodID, sPath);
			this.updatePermission();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindList: function(sPeriodID, sPath) {
			let oList = this.getView().byId("relatedIndicatorsList");
			oList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedIndicatorsListItem", this);
			let sIndicatorRelation = sPeriodID === constants.PERIODS.FUTURE_ID ? "ObjLinkToIndicator" :
				"ObjLinkToIndPerVar"; //Use the correct indicator objects
			oTemplate.getContent()[0].getItems()[0].bindElement(
				sIndicatorRelation); //Bind container of list item to correct element (depending on period).
			oList.bindAggregation("items", {
				path: sPath,
				template: oTemplate,
				parameters: {
					expand: sIndicatorRelation
				}
			});
			oList.getBinding("items").refresh();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onDeletePressed: function(oEvent) {
			let oButton = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oAddButton = this.byId("addRelatedIndicatorButton");

			//focusing the list did not work, so we focus something
			//else on the popover to prevent the popover from closing
			// when the listitem looses focus
			oAddButton.focus();
			oModel.remove(oButton.getBindingContext().getPath(), {
				success: function() {
					this._fireCountChanged();
				}.bind(this)
			});
		},

		onTitlePressed: function(oEvent) {
			let oIndicator = oEvent.getSource().getBindingContext().getObject();
			if (this.getOwnerComponent().isMeetingActive()) {
				if (oIndicator.PeriodID === constants.PERIODS.FUTURE_ID) {
					this.getRouter().navToIndicatorVariantDetail(oIndicator.MISSolutionID, oIndicator.ID, false,
						oIndicator.PeriodID);
				} else {
					this.getRouter().navToPeriodIndicatorVariantDetail(oIndicator.MISSolutionID, oIndicator.ID, false,
						oIndicator.PeriodID);
				}
			} else {
				if (oIndicator.PeriodID === constants.PERIODS.FUTURE_ID) {
					this.getOwnerComponent().getTextObjectDialogHelper().showIndicatorVariantDetail(oIndicator
						.MISSolutionID, oIndicator.ID,
						oIndicator.PeriodID);
				} else {
					this.getOwnerComponent().getTextObjectDialogHelper().showPeriodIndicatorVariantDetail(oIndicator
						.MISSolutionID, oIndicator.ID,
						oIndicator.PeriodID);
				}
			}
			oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute
		},

		onPeriodPressed: function(oEvent) {
			let oIndicator = oEvent.getSource().getBindingContext().getObject();
			if (this.getOwnerComponent().isMeetingActive()) {
				if (oIndicator.PeriodID === constants.PERIODS.FUTURE_ID) {
					this.getRouter().navToIndicatorVariantDetailInMISSolution(oIndicator.LastPublishedIndicator
						.MISSolutionID, oIndicator.LastPublishedIndicator.ID,
						false, oIndicator.LastPublishedIndicator.PeriodID);
				} else {
					this.getRouter().navToPeriodIndicatorVariantDetailInMISSolution(oIndicator.LastPublishedIndicator
						.MISSolutionID, oIndicator
						.LastPublishedIndicator.ID, false, oIndicator.LastPublishedIndicator.PeriodID);
				}
			} else {
				if (oIndicator.PeriodID === constants.PERIODS.FUTURE_ID) {
					this.getOwnerComponent().getTextObjectDialogHelper().showIndicatorVariantDetail(oIndicator
						.LastPublishedIndicator.MISSolution, oIndicator.LastPublishedIndicator.ID,
						oIndicator.LastPublishedIndicator.PeriodID);
				} else {
					this.getOwnerComponent().getTextObjectDialogHelper().showPeriodIndicatorVariantDetail(oIndicator
						.LastPublishedIndicator.MISSolution, oIndicator.LastPublishedIndicator.ID,
						oIndicator.LastPublishedIndicator.PeriodID);
				}
			}
			oEvent.preventDefault();
		},

		onAddPressed: function(oEvent) {
			this.fireEvent("onAddPressed");
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterReportType: function(sReportType) {
			let sDescription = constants.REPORT_TYPES_LONG_DESCRIPTIONS[sReportType];
			if (sDescription) {
				return sDescription;
			}
			return sReportType;
		},

		_formatterUrlForIndicators: function(sID, sMISSolutionID, sPeriodID) {
			if (sPeriodID === constants.PERIODS.FUTURE_ID) {
				return this.getRouter().urlForIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			} else {
				return this.getRouter().urlForPeriodIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			}
		},
		_formatterUrlForRisk: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForRiskInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		}

	});

	RelatedIndicatorsController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedIndicators",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedIndicatorsController;
});