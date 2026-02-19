sap.ui.define([
	"sap/ui/test/Opa5",
	"mis/test/integration/pages/Common",
	"mis/test/integration/utils/shareOptions",
	"sap/ui/test/actions/Press"
], function(Opa5, Common, shareOptions, Press) {
	"use strict";

	let oOptions = {
		viewName: "Tasks",
		viewNamespace: "mis.features.explorer.main."
	};

	Opa5.createPageObjects({
		onExploreTasksPage: {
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
								"Tasks",
								"Title \"Tasks\"  is visible!");
						},
						errorMessage: "Couldn't find Toolbar or Title is not \"Tasks\""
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
						sId: "tasksTable"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		}
	});
});