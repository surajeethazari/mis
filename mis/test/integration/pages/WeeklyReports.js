sap.ui.define([
	"sap/ui/test/Opa5",
	"mis/test/integration/pages/Common",
	"mis/test/integration/utils/shareOptions",
	"sap/ui/test/actions/Press"
], function(Opa5, Common, shareOptions, Press) {
	"use strict";

	const oOptions = {
		viewName: "WeeklyReportsMain",
		viewNamespace: "mis.features.weeklyReports."
	};

	Opa5.createPageObjects({

		onWeeklyReportsPage: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTitle: function() {
					return this._checkForTheTitle({
						id: "testingIDTitle",
						titleProperty: "text",
						expectedText: "Statoil"
					});
				},

				checkForPeriodSelectBox: function() {
					return this._checkForControlById({
						id: "testingIdPeriodSelector"
					});
				},

				checkForExportButton: function() {
					return this._checkForControlById({
						id: "testingIDExport"
					});
				},

				checkForFavoriteIconTitle: function() {
					let oFavoriteIcon = null;
					return this.waitFor({
						controlType: "sap.ui.core.Icon",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						check: function(aIcon) {
							return aIcon.filter(function(oIcon) {
								var sTooltip = oIcon.getTooltip();
								if (sTooltip == null || sTooltip.indexOf(
										"Remove as favorite") < 0) {
									return false;
								}

								oFavoriteIcon = oIcon;
								return true;
							});
						},
						success: function() {
							Opa5.assert.ok(oFavoriteIcon != null,
								"The expected Favorite Icon is available!");
						},
						errorMessage: "The expected Favorite Icon is not available!"
					});
				},

				checkForNewButtons: function() {
					return this.waitFor({
						controlType: "sap.m.Button",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(aButton) {
							return aButton.filter(function(oButton) {
								return oButton.getText() === "New";
							}).length === 2;
						},
						errorMessage: "Couldn't find the two expected New Buttons on Overview Page!"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		}
	});

});