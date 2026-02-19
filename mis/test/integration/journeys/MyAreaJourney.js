sap.ui.define([
	"sap/ui/test/opaQunit"
], function(opaTest) {
	"use strict";

	QUnit.module("MyArea Journey");

	opaTest("I should see MyArea View and initial Chart tab", function(Given, When, Then) {
		// Arrangements
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/MyArea/?tab=Dashboard"
		});

		//Actions
		When.onTheAppPage.iWaitUntilAppNotBusy();

		// Assertions
		Then.onMyAreaPage.iShouldSeeTheTitle().
		and._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Dashboard"
		});
		//Then.onMyAreaPage_ActionsTasksTab.iShouldSeeTheTable();

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

});