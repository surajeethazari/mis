sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/ui/model/json/JSONModel",
	"sap/m/PlacementType",
	"mis/common/constants/constants"
], function(PopoverController, JSONModel, PlacementType, constants) {
	"use strict";


	let RelatedPublishedController = PopoverController.extend("mis.features.objectLinking.RelatedPublished", {

		_sMISSolutionID: null,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			PopoverController.prototype.onInit.apply(this, arguments);
			this._sPlacement = PlacementType.Auto;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		loadPublished: function(sPath, sMISSolutionID) {
			this._sMISSolutionID = sMISSolutionID;
			this._bindList(sPath);
			this.updatePermission();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overriden Function
		// /////////////////////////////////////////////////////////////////////////////

		getExtraJSONModelProperties: function() {
			// TODO: Are this properties really needed in Published Popover?
			return {
				sSelectedType: constants.TEXT_OBJECT_TYPES.RISK,
				bShowChartsSelectorButton: false
			};
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindList: function(sPath) {
			let oRisksList = this.getView().byId("relatedRisksList");
			oRisksList.unbindAggregation("items");
			let oRiskTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedPublishedListItem", this);
			oRisksList.bindAggregation("items", {
				path: sPath,
				template: oRiskTemplate,
				parameters: {
					expand: "ObjLinkToRisk"
				}
			});
			oRisksList.getBinding("items").refresh();
		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		////////////////////////////////////////////////////////////////////////////////

		onLinkPressed: function(oEvent) {
			const oRisk = oEvent.getSource().getBindingContext().getProperty("ObjLinkToRisk");
			const sUrl = this.getRouter().urlForRiskInMISSolution(oRisk.ID, oRisk.MISSolutionID, oRisk.PeriodID);

			window.open(sUrl, "_blank");
		}

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

	});

	RelatedPublishedController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedPublished",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedPublishedController;
});