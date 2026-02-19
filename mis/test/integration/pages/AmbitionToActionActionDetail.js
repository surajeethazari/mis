sap.ui.define([
	"sap/ui/test/Opa5",
	"mis/test/integration/pages/Common",
	"mis/test/integration/utils/shareOptions"
], function(Opa5, Common, shareOptions) {
	"use strict";

	let oOptions = {
		viewName: "ActionDetail",
		viewNamespace: "mis.features.action."
	};

	Opa5.createPageObjects({

		onAmbitionToActionActionDetailPage: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTitle: function() {
					return this._checkForTheTitle({
						id: "testingIDTitle",
						titleProperty: "text",
						expectedText: "Prepare Third Sprint"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		}
	});

});