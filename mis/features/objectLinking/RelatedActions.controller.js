sap.ui.define([
	"mis/common/controller/PopoverController",
	"mis/common/constants/constants",
	"sap/ui/model/json/JSONModel",
	"sap/m/Popover",
	"mis/common/textObject/formatter",
	"sap/m/Button"
], function(PopoverController, constants, JSONModel, Popover, formatter, Button) {
	"use strict";


	let RelatedActionsController = PopoverController.extend("mis.features.objectLinking.RelatedActions", {

		_formatters: formatter,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		loadRelatedActions: function(sPath) {
			this._bindList(sPath);
			this.updatePermission();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overriden Functions
		// /////////////////////////////////////////////////////////////////////////////

		_load: function() {
			const oBindingPath = this.getBindingPath(constants.TEXT_OBJECT_TYPES.ACTION, this._mOptions.path, null);
			this._bindList(oBindingPath.relatedProperty);
			this.updatePermission();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindList: function(sPath) {
			let oList = this.getView().byId("relatedActionsList");
			oList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedActionsListItem", this);
			oList.bindAggregation("items", {
				path: sPath,
				template: oTemplate,
				parameters: {
					expand: "ObjLinkToAction,ObjLinkToAction/PersonResponsibles"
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
			let oAddButton = this.byId("addRelatedActionButton");

			//focusing the list did not work, so we focus something
			//else on the popover to prevent the popover from closing
			// when the listitem looses focus
			oAddButton.focus();
			oModel.setRefreshAfterChange(false);
			oModel.remove(oButton.getBindingContext().getPath(), {
				success: function() {
					this._fireCountChanged();
					oModel.setRefreshAfterChange(true);
				}.bind(this)
			});
		},

		onTitlePressed: function(oEvent) {
			let oAction = oEvent.getSource().getBindingContext().getProperty("ObjLinkToAction");
			if (this.getOwnerComponent().isMeetingActive()) {
				this.getRouter().navToAction(oAction.MISSolutionID, oAction.ID, false, oAction.PeriodID);
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showAction(oAction.MISSolutionID, oAction.ID,
						oAction.PeriodID)
					.then(function() {
						if (this._mOptions && this._mOptions.path && this._mOptions.path.includes("FindingSet")) {
							this.getView().getModel().read(this._mOptions.path, {
								urlParameters: {
									"$expand": "PersonResponsibles,RelatedActions,RelatedActions/ObjLinkToAction,Comments"
								},
								success: function() {
									this.getOwnerComponent().getModel("textObjectOptions").setProperty("/mOptions", null);
									setTimeout(() => {
										this._mOptions.source.getBinding("type").refresh(true);
									}, 0);
								}.bind(this)
							});
						}
					}.bind(this));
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
		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		_formatterUrlForAction: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		}

	});

	RelatedActionsController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedActions",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedActionsController;
});