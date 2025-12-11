sap.ui.define([
	"mis/common/controller/PopoverController",
	"mis/common/constants/constants",
	"sap/ui/model/json/JSONModel",
	"sap/m/Popover",
	"sap/m/Button"
], function(PopoverController, constants, JSONModel, Popover, Button) {
	"use strict";


	let RelatedActivitiesController = PopoverController.extend("mis.features.objectLinking.RelatedActivities", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overriden Functions
		// /////////////////////////////////////////////////////////////////////////////

		_load: function() {
			let oBindingPath = this.getBindingPath(constants.TEXT_OBJECT_TYPES.ACTIVITY, this._mOptions.path, null);
			this._bindList(oBindingPath.relatedProperty);
			this.updatePermission();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindList: function(sPath) {
			let oList = this.getView().byId("relatedActivitiesList");
			oList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedActivitiesListItem", this);
			oList.bindAggregation("items", {
				path: sPath,
				template: oTemplate,
				parameters: {
					expand: "ObjLinkToActivity,ObjLinkToActivity/PersonOwner" //,ObjLinkToActivity/PersonResponsible"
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
			let oAddButton = this.byId("addRelatedActivityButton");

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
			let oAction = oEvent.getSource().getBindingContext().getProperty("ObjLinkToActivity");
			if (this.getOwnerComponent().isMeetingActive()) {
				this.getRouter().navToActivity(oAction.MISSolutionID, oAction.ID, false, oAction.PeriodID);
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showActivity(oAction.MISSolutionID, oAction.ID,
					oAction.PeriodID);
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
		_formatterUrlForActivity: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActivityInMISSolution(sID, sMISSolutionID, sPeriodID);
		}
	});

	RelatedActivitiesController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedActivities",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedActivitiesController;
});