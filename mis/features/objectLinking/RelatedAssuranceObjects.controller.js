sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/ui/model/json/JSONModel",
	"sap/base/Log",
	"mis/common/constants/constants"
], function(PopoverController, JSONModel, Log, constants) {
	"use strict";


	let RelatedAssuranceObjectsController = PopoverController.extend("mis.features.objectLinking.RelatedAssuranceObjects", {

		_sMISSolutionID: null,

		hasMultiple: true,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overriden Function
		// /////////////////////////////////////////////////////////////////////////////

		getExtraJSONModelProperties: function() {
			return {
				sSelectedType: constants.TEXT_OBJECT_TYPES.ACTIVITY,
			};
		},

		_load: function() {
			let oActivitiesPath = this.getBindingPath(constants.TEXT_OBJECT_TYPES.ACTIVITY, this._mOptions.path, this._mOptions.periodID);
			let oFindingsPath = this.getBindingPath(constants.TEXT_OBJECT_TYPES.FINDING, this._mOptions.path, this._mOptions.periodID);
			let oListsPath = this.getBindingPath(constants.TEXT_OBJECT_TYPES.LISTS, this._mOptions.path, this._mOptions.periodID);
			this._bindList(constants.TEXT_OBJECT_TYPES.ACTIVITY, oActivitiesPath);
			this._bindList(constants.TEXT_OBJECT_TYPES.FINDING, oFindingsPath);
			this._bindList(constants.TEXT_OBJECT_TYPES.LISTS, oListsPath);
			this.updatePermission();
		},

		getSelectedType: function() {
			return this._oViewModel.getProperty("/sSelectedType");
		},

		setShowCharts: function(bShowCharts) {
			this._oViewModel.setProperty("/bShowChartsSelectorButton", !!bShowCharts);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_fragmentMap: {
			[constants.TEXT_OBJECT_TYPES.ACTIVITY]: {
				id: "realtedActivitiesList",
				fragment: "mis.features.objectLinking.RelatedActivitiesListItem",
				expand: "ObjLinkToActivity,ObjLinkToActivity/PersonOwner"
			},
			[constants.TEXT_OBJECT_TYPES.FINDING]: {
				id: "relatedFindingsList",
				fragment: "mis.features.objectLinking.RelatedFindingsListItem",
				expand: "ObjLinkToFinding,ObjLinkToFinding/PersonResponsibles"
			},
			[constants.TEXT_OBJECT_TYPES.LISTS]: {
				id: "relatedListsList",
				fragment: "mis.features.objectLinking.RelatedAssuranceListsListItem",
				expand: ""
			}
		},

		_bindList: function(sType, oPath, bSort) {
			let oList = this.getView().byId(this._fragmentMap[sType].id);
			oList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment(this._fragmentMap[sType].fragment, this);

			oList.bindAggregation("items", {
				path: oPath.relatedProperty,
				template: oTemplate,
				parameters: {
					expand: this._fragmentMap[sType].expand
				}
			});
			if (bSort) {
				let aSorter = [new sap.ui.model.Sorter("ObjLinkToFinding/AssuranceClassification/Classification", true),
					new sap.ui.model.Sorter("ObjLinkToFinding/Status/ID")
				];
				oList.getBinding("items").sort(aSorter);
			}
			oList.getBinding("items").refresh();
		},

		_handleNavigateToFinding: function(oFinding, oEvent) {
			if (this.getOwnerComponent().isMeetingActive()) {
				this.getRouter().navToFinding(oFinding.MISSolutionID, oFinding.ID, false, oFinding.PeriodID);
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showFinding(oFinding.MISSolutionID, oFinding.ID,
					oFinding.PeriodID);
			}
			oEvent.preventDefault();
		},

		_handleNavigateToActivity: function(oActivity, oEvent) {
			if (this.getOwnerComponent().isMeetingActive()) {
				this.getRouter().navToActivity(oActivity.MISSolutionID, oActivity.ID, false, oActivity.PeriodID);
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showActivity(oActivity.MISSolutionID, oActivity.ID,
					oActivity.PeriodID);
			}
			oEvent.preventDefault();
		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		////////////////////////////////////////////////////////////////////////////////

		onTitlePressed: function(oEvent) {
			let sType = this.getSelectedType();
			if (sType === constants.TEXT_OBJECT_TYPES.ACTIVITY) {
				let oActivity = oEvent.getSource().getBindingContext().getProperty("ObjLinkToActivity");
				this._handleNavigateToActivity(oActivity, oEvent);
			} else if (sType === constants.TEXT_OBJECT_TYPES.FINDING) {
				let oFinding = oEvent.getSource().getBindingContext().getProperty("ObjLinkToFinding");
				this._handleNavigateToFinding(oFinding, oEvent);
			}
		},

		onDeletePressed: function(oEvent) {
			let oButton = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oAddButton = this.byId("addRelatedAssurance");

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

		onAddPressed: function(oEvent) {
			this.fireEvent("onAddPressed");
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		formatterLink: function(sListType, sOrgUnitID, sObjectMISSolutionID) {
			let oRouter = this.getRouter();
			if (oRouter) {
				let sLink = "?tab=Assurance";
				switch (sListType) {
					case constants.TEXT_OBJECT_TYPES.ACTIVITY:
						sLink += "&subTab=Activities";
						break;
					case constants.TEXT_OBJECT_TYPES.FINDING:
						sLink += "&subTab=Findings";
						break;
					case constants.TEXT_OBJECT_TYPES.ACTION:
						sLink += "&subTab=Actions";
						break;
					default:
						Log.error("[Formatter/formatterLink] Unknown List Type: " + sListType);
				}

				return oRouter.urlForOrgUnit(sObjectMISSolutionID, sOrgUnitID, true) + sLink;
			} else {
				return null;
			}
		},

		_formatterUrlForActivity: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActivityInMISSolution(sID, sMISSolutionID, sPeriodID);
		},
		_formatterUrlForFinding: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForFindingInMISSolution(sID, sMISSolutionID, sPeriodID);
		}

	});

	RelatedAssuranceObjectsController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange, fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedAssuranceObjects",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedAssuranceObjectsController;
});