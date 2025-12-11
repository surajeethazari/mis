sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/ui/model/json/JSONModel",
	"sap/m/Popover",
	"sap/m/Button"
], function(PopoverController, JSONModel, Popover, Button) {
	"use strict";


	let RelatedStrategicObjectivesController = PopoverController.extend("mis.features.objectLinking.RelatedStrategicObjectives", {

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
			let oList = this.getView().byId("relatedStrategicOjectivesList");
			oList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedStrategicObjectivesListItem", this);
			oList.bindAggregation("items", {
				path: sPath,
				template: oTemplate,
				parameters: {
					expand: "ObjLinkToStratObj"
				}
			});
			oList.getBinding("items").refresh();
		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		/////////////////////////////////////////////////////////////////////////////

		onDeletePressed: function(oEvent) {
			let oButton = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oAddButton = this.byId("addRelatedStrategicObjectiveButton");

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
			let oStrategicObjective = oEvent.getSource().getBindingContext().getProperty("ObjLinkToStratObj");
			if (this.getOwnerComponent().isMeetingActive()) {
				this.getRouter().navToStrategicObjective(oStrategicObjective.MISSolutionID, oStrategicObjective.ID,
					false, oStrategicObjective.PeriodID);
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showStrategicObjective(oStrategicObjective.ID,
					oStrategicObjective.PeriodID);
			}
			oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute

		},

		onNewPressed: function(oEvent) {
			this.fireEvent("onNewPressed");
		},

		onAddPressed: function(oEvent) {
			this.fireEvent("onAddPressed");
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////
		_formatterUrlForStrategicObj: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForStrategicObjective(sID, sMISSolutionID, sPeriodID) : "";
		}

	});

	RelatedStrategicObjectivesController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedStrategicObjectives",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedStrategicObjectivesController;
});