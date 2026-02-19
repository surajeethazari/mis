sap.ui.define([
	"sap/ui/test/opaQunit"
], function(opaTest) {
	"use strict";

	QUnit.module("Common Journey");

	opaTest("Start IFrame", function(Given, When, Then) {
		// Arrangements
		Given.iStartMyAppOrNavToHash({
			hash: "/MyArea/?tab=Actions"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();
		Then.onMyAreaPage.iShouldSeeTheTitle();
	});

});