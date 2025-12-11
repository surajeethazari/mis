sap.ui.define([
	"mis/common/controller/PopoverController",
	"mis/common/constants/constants",
	"mis/common/textObject/formatter"
], function(PopoverController, constants, formatter) {
	"use strict";

	let RelatedFindingsController = PopoverController.extend("mis.features.objectLinking.RelatedFindings", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_formatter: formatter,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindList: function(sPath) {
			let oList = this.getView().byId("relatedFindingsList");
			oList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedFindingsListItem", this);
			oList.bindAggregation("items", {
				path: sPath,
				template: oTemplate,
				parameters: {
					expand: "ObjLinkToFinding,ObjLinkToFinding/PersonResponsibles"
				}
			});
			oList.getBinding("items").refresh();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overriden Functions
		// /////////////////////////////////////////////////////////////////////////////

		_load: function() {
			const oBindingPath = this.getBindingPath(constants.TEXT_OBJECT_TYPES.FINDING, this._mOptions.path, null);
			this._bindList(oBindingPath.relatedProperty);
			this.updatePermission();
		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		/////////////////////////////////////////////////////////////////////////////

		onDeletePressed: function(oEvent) {
			let oButton = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oAddButton = this.byId("addRelatedFindingButton");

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
			let oFinding = oEvent.getSource().getBindingContext().getProperty("ObjLinkToFinding");
			if (this.getOwnerComponent().isMeetingActive()) {
				this.getRouter().navToFinding(oFinding.MISSolutionID, oFinding.ID, false, oFinding.PeriodID);
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showFinding(oFinding.MISSolutionID, oFinding.ID,
						oFinding.PeriodID)
					.then(function() {
						if (this._mOptions && this._mOptions.path && this._mOptions.path.includes("ActivitySet")) {
							this.getView().getModel().read(this._mOptions.path, {
								urlParameters: {
									"$expand": "PersonResponsible,PersonOwner,RiskCategories,ProcessAreas,RelatedRisks,ExternalAssuranceProviders,RelatedRiskIssues,RelatedFindings,Comments"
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

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},
		_formatterUrlForFinding: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForFindingInMISSolution(sID, sMISSolutionID, sPeriodID);
		}
	});

	RelatedFindingsController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedFindings",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedFindingsController;
});