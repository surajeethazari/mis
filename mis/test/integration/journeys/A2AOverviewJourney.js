sap.ui.define([
	"sap/ui/test/opaQunit"
], function(opaTest) {
	"use strict";

	QUnit.module("Ambition to Action - Overview Journey");

	opaTest("I should see Ambition To Action View and initial Overview Tab", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/50000030/CURRENT/?tab=Overview"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();
		Then.onAmbitionToActionPage.iShouldSeeTheTitle().
		and._checkForBreadCrumbs({
			id: "OverviewBreadcrumbs"
		}).
		and.checkForPeriodSelectBox().
		and.checkForFavoriteIconTitle().
		and.checkForExportButton();

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Select the IconTabs and check for proper loading", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/50000030/CURRENT/?tab=Overview"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();

		//Check Risks Tab and Sublevel TabBar
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Risks"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Risks"
		});
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskActions"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskActions"
		});
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskPublishing"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskPublishing"
		});
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskIssues"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskIssues"
		});
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskIssueActions"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskIssueActions"
		});
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});

		//Check Actions Tab
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		Then.onAmbitionToActionPage_ActionsTab.iShouldSeeTheTable();

		//Check Indicators Tab
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Indicators"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Indicators"
		});
		Then.onAmbitionToActionPage_IndicatorsTab.iShouldSeeTheTable();

		//Check Meetings TabBar
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Meetings"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Meetings"
		});
		Then.onAmbitionToActionPage_MeetingsTab.iShouldSeeTheTable();

		//Check Overview Tab
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Check for \"Add items\" functionality on Overview Page", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/50000030/CURRENT/?tab=Overview"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();

		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		//TODO: Press Add Button (maybe with Menu)
		//TODO: Check for open Dialog
		//TODO: Check Dialog Features (Buttons, Items, Enablements)

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Check for overview column in display and edit mode", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/50000030/CURRENT/?tab=Overview"
		});
		When.onTheAppPage.iWaitUntilAppNotBusy();

		//Ckeck Risks Tab
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Risks"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Risks"
		});
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskActions"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskActions"
		});
		//TODO: Check for Overview Column in Display mode (and Switch Control)
		//TODO: Go-To Edit Mode
		//TODO: Check for Overview Column disabled/invisible
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskIssues"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskIssues"
		});
		//TODO: Check for Overview Column in Display mode (and Switch Control)
		//TODO: Go-To Edit Mode
		//TODO: Check for Overview Column disabled/invisible
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskIssueActions"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskIssueActions"
		});
		//TODO: Check for Overview Column in Display mode (and Switch Control)
		//TODO: Go-To Edit Mode
		//TODO: Check for Overview Column disabled/invisible
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});
		//TODO: Press Add Button (maybe with Menu)
		//TODO: Check for open Dialog
		//TODO: Check Dialog Features (Buttons, Items, Enablements)

		//Check Actions Tab
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		//TODO: Press Add Button (maybe with Menu)
		//TODO: Check for open Dialog
		//TODO: Check Dialog Features (Buttons, Items, Enablements)

		//Check Indicators Tab
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Indicators"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Indicators"
		});
		//TODO: Press Add Button (maybe with Menu)
		//TODO: Check for open Dialog
		//TODO: Check Dialog Features (Buttons, Items, Enablements)

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Check \"Organize Items\" Dialog and Drag and Drop Feature", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/50000030/CURRENT/?tab=Overview"
		});
		When.onTheAppPage.iWaitUntilAppNotBusy();

		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		//TODO: Check for all organize Buttons
		//TODO: Press all Buttons
		//TODO: Check for Organize Dialog (and some controls?!)
		//TODO: Maybe it's possible to check Drag and Drop Functionality??


		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});
});