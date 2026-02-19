sap.ui.define([
	"sap/ui/test/Opa5",
	"mis/test/integration/pages/Common",
	"mis/test/integration/utils/shareOptions"
], function(Opa5, Common, shareOptions) {
	"use strict";

	let oOptions = {
		viewName: "RiskIssueDetail",
		viewNamespace: "mis.features.riskIssue."
	};

	Opa5.createPageObjects({

		onAmbitionToActionRiskIssueDetailPage: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTitle: function() {
					return this._checkForTheTitle({
						id: "testingIDTitle",
						titleProperty: "text",
						expectedText: "My risk issue"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		}
	});

});