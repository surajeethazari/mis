sap.ui.define([
	"sap/ui/test/Opa5",
	"mis/test/integration/pages/Common",
	"mis/test/integration/utils/shareOptions",
	"sap/ui/test/actions/Press"
], function(Opa5, Common, shareOptions, Press) {
	"use strict";

	let oOptions = {
		viewName: "DefinitionsMain",
		viewNamespace: "mis.features.definitions."
	};

	Opa5.createPageObjects({

		onDefinitionsPage: {
			baseClass: Common,
			actions: jQuery.extend({
				pressShowHideButton: function() {
					let oShowHideButton = null;
					return this.waitFor({
						controlType: "sap.m.Button",
						check: function(aButtons) {
							return aButtons.filter(function(oButton) {
								if (oButton.getId().indexOf("btnShowHide") < 0) {
									return false;
								}

								oShowHideButton = oButton;
								return true;
							});
						},
						success: function() {
							let oPress = new Press();
							oPress.executeOn(oShowHideButton);
						},
						errorMessage: "Did not find the Show/Hide Button"
					});
				}
			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTitle: function() {
					return this.waitFor({
						id: "filterBar",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(oFilterBar) {
							Opa5.assert.ok(oFilterBar.getFilterBar().getHeader() ===
								"Report Definitions",
								"Title \"Report Definitions\"  is visible!");
						},
						errorMessage: "Couldn't find Toolbar or Title is not \"Report Definitions\""
					});

				},

				checkToolbarVisibleProperty: function(bValue) {
					return this.waitFor({
						id: "filterBar",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(oFilterBar) {
							Opa5.assert.ok(oFilterBar.getFilterBar().getFilterBarExpanded() ===
								bValue, "Toolbar is " + (bValue ? "" : "in") + "visible!");
						},
						errorMessage: "Couldn't find Toolbar or Toolbar is " + (bValue ? "in" : "") +
							"visible!"
					});
				},

				iShouldSeeTheTable: function() {
					return this._checkForControlById({
						sId: "reportDefinitionsTable"
					});
				},

				checkFilterControls: function(oParams) {
					const oFilterItemsMeta = {
						"SolutionMulti": {
							"className": "sap.m.MultiComboBox",
							"itemCount": 3
						},
						"Inactive": {
							"className": "sap.m.Select",
							"itemCount": 2
						},
						"Title": {
							"className": "sap.m.Input"
						},
						"ReportDefinitionOwner": {
							"className": "sap.m.Select",
							"itemCount": 17
						},
						"ReportDefinitionStatus": {
							"className": "sap.m.MultiComboBox",
							"itemCount": 5
						},
						"AllowedGeneratingMethodMulti": {
							"className": "sap.m.MultiComboBox",
							"itemCount": 3
						}
					};

					let oItemToBeChecked = null;
					return this.waitFor({
						id: "filterBar",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						check: function(oFilterBar) {
							return oFilterBar.getItems().filter(function(oFilterItem) {
								if (oFilterItem.getType() !== oParams.type) {
									return false;
								}

								oItemToBeChecked = oFilterItem;
								return true;
							});
						},
						success: function() {
							let bSuccess = oItemToBeChecked.getControl().getMetadata()
								._sClassName === oFilterItemsMeta[oParams.type].className &&
								(oFilterItemsMeta[oParams.type].itemCount == null ||
									oItemToBeChecked.getControl().getItems().length ===
									oFilterItemsMeta[oParams.type].itemCount);

							Opa5.assert.ok(bSuccess, "Filter Item " + oParams.type +
								" in FilterBar is as expected!");
						},
						errorMessage: "Filter Item " + oParams.type +
							" in FilterBar is not as expected!"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		}
	});

});