sap.ui.define([
	"sap/ui/test/Opa5",
	"mis/test/integration/pages/Common",
	"mis/test/integration/utils/shareOptions",
	"sap/ui/test/matchers/PropertyStrictEquals",
	"sap/ui/test/actions/Press"
], function(Opa5, Common, shareOptions, PropertyStrictEquals, Press) {
	"use strict";

	let oOptions = {
		viewName: "",
		viewNamespace: "mis.features.explorer.main."
	};

	Opa5.createPageObjects({

		//oOptions.sViewName = "AmbitionStatement";
		onExplorePage_AmbitionStatements: {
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
				_sViewName: "AmbitionStatement",
				iShouldSeeTheTitle: function() {
					return this.waitFor({
						id: "__bar0-HeadText",
						matchers: new PropertyStrictEquals({
							name: "text",
							value: "Ambition Statement"
						}),
						success: function() {
							Opa5.assert.ok(true, "The title was: Ambition Statement");
						},
						errorMessage: "The expected title ( ID: __bar0-HeadText ) is not visible."
					});
				},

				checkToolbarVisibleProperty: function(bValue) {
					return this.waitFor({
						id: "filterBar",
						viewName: this._sViewName,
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
						sId: "a2aExplorerTable"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		},

		onExplorePage_StrategicObjectives: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({

			}, shareOptions.createAssertions(oOptions))
		},

		onExplorePage_Risks: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({

			}, shareOptions.createAssertions(oOptions))
		},

		onExplorePage_RiskIssues: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({

			}, shareOptions.createAssertions(oOptions))
		},

		onExplorePage_Actions: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({

			}, shareOptions.createAssertions(oOptions))
		},

		onExplorePage_Meetings: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({

			}, shareOptions.createAssertions(oOptions))
		},

		onExplorePage_IndicatorsAndMonitoringReports: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({

			}, shareOptions.createAssertions(oOptions))
		}

	});

});