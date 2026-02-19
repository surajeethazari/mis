sap.ui.define([
	"sap/ui/test/opaQunit"
], function(opaTest) {
	"use strict";

	QUnit.module("Partner Reports Journey");

	opaTest("I should see Partner Reports View and initial Overview Tab", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/PR/50000052/CURRENT/?tab=Overview"
		});

		//Actions
		When.onTheAppPage.iWaitUntilAppNotBusy();

		// Assertions
		Then.onPartnerReportsPage.iShouldSeeTheTitle().
		and._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		Then.onPartnerReportsPage_OverviewTab.iShouldSeeTheTable();

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Select the IconTabs and check for proper loading", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/PR/50000052/CURRENT/?tab=Overview"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();

		//Check Risks Tab
		When.onPartnerReportsPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Risks"
		});
		Then.onPartnerReportsPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Risks"
		});
		Then.onPartnerReportsPage_RisksTab._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});
		When.onPartnerReportsPage_RisksTab._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskActions"
		});
		Then.onPartnerReportsPage_RisksTab._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskActions"
		}).
		and.iShouldSeeTheRiskActionsTable();
		When.onPartnerReportsPage_RisksTab._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});
		Then.onPartnerReportsPage_RisksTab._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		}).
		and.iShouldSeeTheRiskRegisterTable();

		//Check Actions Tab
		When.onPartnerReportsPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		Then.onPartnerReportsPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		Then.onPartnerReportsPage_ActionsTab.iShouldSeeTheTable();

		//Check Overview Tab
		When.onPartnerReportsPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		Then.onPartnerReportsPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		Then.onPartnerReportsPage_OverviewTab.iShouldSeeTheTable();

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Check for Toolbar Functionalities on all Tabs", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/PR/50000052/CURRENT/?tab=Overview"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();

		//Check Toolbar funtionalities on Risks Tab
		When.onPartnerReportsPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Risks"
		});
		Then.onPartnerReportsPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Risks"
		});
		When.onPartnerReportsPage_RisksTab._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskActions"
		});
		Then.onPartnerReportsPage_RisksTab._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskActions"
		});
		When.onPartnerReportsPage_RisksTab.iPressGetLinkButton().
		and.iPressExportButton();
		When.onPartnerReportsPage_RisksTab._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});
		Then.onPartnerReportsPage_RisksTab._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});
		When.onPartnerReportsPage_RisksTab.iPressGetLinkButton().
		and.iPressExportButton();

		//Check Toolbar funtionalities on Actions Tab
		When.onPartnerReportsPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		Then.onPartnerReportsPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		When.onPartnerReportsPage_ActionsTab.iPressGetLinkButton().
		and.iPressExportButton().
		and.iPressEditButton().
		and.iPressNewButton();

		//Check Toolbar funtionalities on Overview Tab
		When.onPartnerReportsPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		Then.onPartnerReportsPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		When.onPartnerReportsPage_OverviewTab.iPressGetLinkButton().
		and.iPressEditButton().
		and.iPressNewButton();
		Then.onPartnerReportsPage_OverviewTab
			.iShouldSeeLockButton(); // Has to be an assertion because click would cause a failed HTTP-Request

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Checking Sort and Filter Dialog on all Tabs", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/PR/50000052/CURRENT/?tab=Overview"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();

		//Check Sort and Filter Dialog on Risks Tab
		When.onPartnerReportsPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Risks"
		});
		Then.onPartnerReportsPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Risks"
		});
		When.onPartnerReportsPage_RisksTab._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskActions"
		});
		Then.onPartnerReportsPage_RisksTab._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "RiskActions"
		});
		When.onPartnerReportsPage_RisksTab._clickSortFilterButton();
		Then.onPartnerReportsPage_RisksTab.iShouldSeeTheViewSettingsDialog();
		When.onPartnerReportsPage_RisksTab.iCloseADialog();
		When.onPartnerReportsPage_RisksTab._selectTabInIconTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});
		Then.onPartnerReportsPage_RisksTab._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});
		When.onPartnerReportsPage_RisksTab._clickSortFilterButton();
		Then.onPartnerReportsPage_RisksTab.iShouldSeeTheViewSettingsDialog();
		When.onPartnerReportsPage_RisksTab.iCloseADialog();

		//Check Sort and Filter Dialog on Meetings Tab
		When.onPartnerReportsPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		Then.onPartnerReportsPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		When.onPartnerReportsPage_ActionsTab._clickSortFilterButton();
		Then.onPartnerReportsPage_ActionsTab.iShouldSeeTheViewSettingsDialog();
		When.onPartnerReportsPage_ActionsTab.iCloseADialog();

		//Check Sort and Filter Dialog on Links Tab
		When.onPartnerReportsPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		Then.onPartnerReportsPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		When.onPartnerReportsPage_OverviewTab._clickSortFilterButton();
		Then.onPartnerReportsPage_OverviewTab.iShouldSeeTheViewSettingsDialog();
		When.onPartnerReportsPage_OverviewTab.iCloseADialog();

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Checking Comments Popover", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/PR/50000052/CURRENT/?tab=Overview"
		});

		When.onPartnerReportsPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		Then.onPartnerReportsPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Overview"
		});
		When.onPartnerReportsPage_OverviewTab.iPressCommentsButton();
		Then.onPartnerReportsPage_OverviewTab.iShouldTheCommentsPopover().
		and.iShouldSeeTheAddCommentsButton().
		and.iShouldSeeTheCommentsListFilled();

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});
});