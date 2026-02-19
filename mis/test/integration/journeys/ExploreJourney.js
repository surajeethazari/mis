sap.ui.define([
	"sap/ui/test/opaQunit"
], function(opaTest) {
	"use strict";

	QUnit.module("Explore Journey");

	opaTest("Check Toolbar Hide and Show Feature", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/Explorer/AmbitionStatement"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();

		Then.onExplorePage_AmbitionStatements.checkToolbarVisibleProperty(true);
		When.onExplorePage_AmbitionStatements.pressShowHideButton();
		Then.onExplorePage_AmbitionStatements.checkToolbarVisibleProperty(false);
		When.onExplorePage_AmbitionStatements.pressShowHideButton();
		Then.onExplorePage_AmbitionStatements.checkToolbarVisibleProperty(true);


		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Check Task Explore List", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/Explorer/Tasks"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();

		Then.onExploreTasksPage.iShouldSeeTheTitle().
		and.iShouldSeeTheTable().
		and._checkForButtonByText({
			text: "Get Link"
		}).
		and._checkForButtonByText({
			text: "Export"
		});

		Then.onExploreTasksPage.checkToolbarVisibleProperty(true);
		When.onExploreTasksPage.pressShowHideButton();
		Then.onExploreTasksPage.checkToolbarVisibleProperty(false);
		When.onExploreTasksPage.pressShowHideButton();
		Then.onExploreTasksPage.checkToolbarVisibleProperty(true);


		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});
});