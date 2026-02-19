sap.ui.define([
	"sap/ui/test/Opa5",
	"mis/test/integration/pages/Common",
	"mis/test/integration/utils/shareOptions",
	"sap/ui/test/matchers/AggregationFilled",
	"sap/ui/test/actions/Press"
], function(Opa5, Common, shareOptions, AggregationFilled, Press) {
	"use strict";

	let oOptions = {
		viewName: "A2AMain",
		viewNamespace: "mis.features.a2a.main."
	};

	Opa5.createPageObjects({

		onAmbitionToActionPage: {
			baseClass: Common,
			actions: jQuery.extend({
				iPressFavoriteButton: function() {
					return this._clickButtonByText({
						text: "New"
					});
				}
			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTitle: function() {
					return this._checkForTheTitle({
						id: "testingIDTitle",
						titleProperty: "text",
						expectedText: "Gullfaks"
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
				}
			}, shareOptions.createAssertions(oOptions))
		},

		onAmbitionToActionPage_OverviewTab: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({

			}, shareOptions.createAssertions(oOptions))
		},

		onAmbitionToActionPage_RisksTab: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTitle: function() {
					return this._checkForTheTitle({
						id: "testingIDTitle",
						titleProperty: "text",
						expectedText: "My own risk"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		},

		onAmbitionToActionPage_ActionsTab: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTable: function() {
					return this._checkForControlById({
						id: "actionsTable"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		},

		onAmbitionToActionPage_IndicatorsTab: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTable: function() {
					return this._checkForControlById({
						id: "indicatorsTable"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		},

		onAmbitionToActionPage_MeetingsTab: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTable: function() {
					return this._checkForControlById({
						id: "meetingsTable"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		}

	});

});