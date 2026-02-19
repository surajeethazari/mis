sap.ui.define([
	"sap/ui/test/opaQunit"
], function(opaTest) {
	"use strict";

	QUnit.module("Weekly Reports Journey");

	opaTest("I should see Weekly Reports View and initial Overview Tab", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/WR/50000050/CURRENT"
		});

		//Actions
		When.onTheAppPage.iWaitUntilAppNotBusy();

		// Assertions
		Then.onWeeklyReportsPage.iShouldSeeTheTitle().
		and._checkForBreadCrumbs({
			id: "OverviewBreadcrumbs"
		}).
		and.checkForFavoriteIconTitle().
		and._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		}).
		and.checkForPeriodSelectBox().
		and.checkForExportButton();


		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	/*opaTest("Check for all Tables and Buttons on Overview Tab", function(Given, When, Then) {
		let bTestCalledIndependently = !Given.hasAppStartedInAFrame();
		if (bTestCalledIndependently) {
			Given.iStartMyApp({
				hash: "/WR/50000050/CURRENT"
			});
		}

		When.onTheAppPage.iWaitUntilAppNotBusy();

		Then.onWeeklyReportsPage.iShouldSeeTheTable({
			id: "weeklyReportsSentTable"
		}).
		and.iShouldSeeTheTable({
			id: "weeklyReportsReceivedTable"
		}).
		and.iShouldSeeTheTable({
			id: "indicatorsTable"
		}).
		and.checkForNewButtons();

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});*/

	/*opaTest("Check functionalities of both new Buttons", function(Given, When, Then) {
		let bTestCalledIndependently = !Given.hasAppStartedInAFrame();
		if (bTestCalledIndependently) {
			Given.iStartMyApp({
				hash: "/WR/50000050/CURRENT"
			});
		}

		When.onTheAppPage.iWaitUntilAppNotBusy();

		When.onWeeklyReportsPage.iPressNewButton({
			index: 0
		});

		When.onWeeklyReportsPage.iPressNewButton({
			index: 1
		});

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});*/

	opaTest("Close IFrame", function(Given, When, Then) {
		When.onTheAppPage.iWaitUntilAppNotBusy();
		Then.onWeeklyReportsPage.iShouldSeeTheTitle();
		Then.iTeardownMyAppFrame();
	});
});