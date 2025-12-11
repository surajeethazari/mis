sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/ui/model/json/JSONModel",
	"sap/m/Popover",
	"mis/common/constants/constants"
], function(PopoverController, JSONModel, Popover, constants) {
	"use strict";


	let RelatedOrgUnitsController = PopoverController.extend("mis.features.objectLinking.RelatedOrgUnits", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////



		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			PopoverController.prototype.onInit.apply(this, arguments);
			this._oList = this.getView().byId("relatedOrgUnitsList");
			this._oListTemplate = this._oList.getItems()[0];
			this._oList.removeItem(this._oListTemplate);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		loadItems: function(sPath) {
			this._bindList(sPath);
			this.updatePermission();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindList: function(sPath) {
			this._oList.unbindAggregation("items");
			this._oList.bindAggregation("items", {
				path: sPath,
				template: this._oListTemplate
			});
		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		/////////////////////////////////////////////////////////////////////////////

		onDeletePressed: function(oEvent) {
			let oButton = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oAddButton = this.byId("addRelatedActionButton");

			//focusing the list did not work, so we focus something
			//else on the popover to prevent the popover from closing
			// when the listitem looses focus
			oAddButton.focus();
			oModel.remove(oButton.getBindingContext().getPath(), {
				success: function() {
					this._fireCountChanged();
					this._oList.getParent().getParent().getParent().getElementBinding().refresh(true);
				}.bind(this)
			});
		},
		onAddPressed: function(oEvent) {
			this.fireEvent("onAddPressed");
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterUrlForOrgUnit: function(sOrgID, sObjectMISSolutionID) {
			var sPeriodID = this._oList.getModel().getProperty(this._oList.getBindingContext().sPath + "/PeriodID");
			return this.getRouter().urlForOrgUnitInMISSolution(sObjectMISSolutionID, sOrgID, sPeriodID);
		}
	});

	RelatedOrgUnitsController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedOrgUnits",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedOrgUnitsController;
});