sap.ui.define([
	"sap/ui/test/Opa5",
	"sap/ui/test/matchers/AggregationLengthEquals",
	"sap/ui/test/matchers/AggregationFilled",
	"sap/ui/test/matchers/PropertyStrictEquals",
	"sap/ui/test/actions/Press",
	"mis/test/integration/pages/Common"
], function(Opa5,
	AggregationLengthEquals,
	AggregationFilled,
	PropertyStrictEquals,
	Press,
	Common) {
	"use strict";

	let viewName = "App",
		viewNamespace = "mis.features.app.";

	Opa5.createPageObjects({
		onTheAppPage: {
			baseClass: Common,

			actions: {

				iWaitUntilAppNotBusy: function() {
					return this.waitFor({

						viewName: viewName,
						viewNamespace: viewNamespace,
						matchers: [new PropertyStrictEquals({
							name: "busy",
							value: false
						})],
						errorMessage: "App view still busy"
					});
				},

				iPressA2ALinkInHeader: function() {
					return this.waitFor({
						id: "a2aNavigationListItem",
						viewName: viewName,
						viewNamespace: viewNamespace,
						success: function(oLink) {
							Opa5.getWindow().document.getElementById(oLink.getId()).click();
						}
					});
				},

				iOpenFavorites: function() {
					return this.waitFor({
						id: "favoritesNavigationListItem",
						viewName: viewName,
						viewNamespace: viewNamespace,
						actions: new Press(),
						errorMessage: "Did not find the Favorites button"
					});
				},

				iOpenOrgHierarchy: function() {
					return this.waitFor({
						id: "orgHierarchyNavigationListItem",
						viewName: viewName,
						viewNamespace: viewNamespace,
						actions: new Press(),
						errorMessage: "Did not find the OrgHierarchy button"
					});
				}
			},

			assertions: {

				iShouldSeeSelectedPeriod: function(sExpectedText) {
					return this.waitFor({
						id: "testingIdPeriodSelector",
						viewName: viewName,
						viewNamespace: viewNamespace,
						success: function(oSelectControl) {
							Opa5.assert.ok(oSelectControl.getSelectedItem().getText() === sExpectedText,
								"expected title is visible");
						},
						errorMessage: "The expected title is not visible."
					});
				},

				iShouldSeeFilledFavoritesTable: function() {
					return this.waitFor({
						controlType: "sap.m.Table",
						viewName: "Favorites",
						viewNamespace: "mis.features.favOrgHierarchy.",
						matchers: [new AggregationFilled({
							name: "items"
						})],
						success: function(oList) {
							Opa5.assert.ok(true, "filled favorites list found");
						},
						errorMessage: "Did not find filled favorites list"
					});
				},

				iShouldSeeFilledOrgHierarchyList: function() {
					return this.waitFor({
						controlType: "sap.m.List",
						viewName: "OrgHierarchyMain",
						viewNamespace: "mis.features.favOrgHierarchy.",
						matchers: [new AggregationFilled({
							name: "items"
						})],
						success: function(oList) {
							Opa5.assert.ok(true, "filled orgHierarchy list found");
						},
						errorMessage: "Did not find filled orgHierarchy list"
					});
				}
			}

		}

	});

});