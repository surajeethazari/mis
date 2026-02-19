sap.ui.define([
	"sap/ui/test/opaQunit"
], function(opaTest) {
	"use strict";

	QUnit.module("Definitions Journey");

	opaTest("I should see the Report Definitions View", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/Definitions"
		});


		When.onTheAppPage.iWaitUntilAppNotBusy();
		Then.onDefinitionsPage.iShouldSeeTheTitle().
		and.iShouldSeeTheTable();

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Check Toolbar Hide and Show Feature", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/Definitions"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();

		Then.onDefinitionsPage.checkToolbarVisibleProperty(true);
		When.onDefinitionsPage.pressShowHideButton();
		Then.onDefinitionsPage.checkToolbarVisibleProperty(false);
		When.onDefinitionsPage.pressShowHideButton();
		Then.onDefinitionsPage.checkToolbarVisibleProperty(true);

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Check Filter Controls", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/Definitions"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();

		Then.onDefinitionsPage.checkFilterControls({
			type: "SolutionMulti"
		}).
		and.checkFilterControls({
			type: "Inactive"
		}).
		and.checkFilterControls({
			type: "Title"
		}).
		and.checkFilterControls({
			type: "ReportDefinitionOwner"
		}).
		and.checkFilterControls({
			type: "ReportDefinitionStatus"
		}).
		and.checkFilterControls({
			type: "AllowedGeneratingMethodMulti"
		});

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	/*opaTest("Check Toolbar Funtionalities", function(Given, When, Then) {
		// Arrangements
		let bTestCalledIndependently = !Given.hasAppStartedInAFrame();
		if(bTestCalledIndependently) {
			Given.iStartMyApp({
				hash: "/Definitions"
			});
		}


		
		if(bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Do something with the new Definition", function(Given, When, Then) {
		// Arrangements
		let bTestCalledIndependently = !Given.hasAppStartedInAFrame();
		if(bTestCalledIndependently) {
			Given.iStartMyApp({
				hash: "/Definitions"
			});
		}


		
		if(bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Execute some search requests", function(Given, When, Then) {
		// Arrangements
		let bTestCalledIndependently = !Given.hasAppStartedInAFrame();
		if(bTestCalledIndependently) {
			Given.iStartMyApp({
				hash: "/Definitions"
			});
		}


		
		if(bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});*/

});