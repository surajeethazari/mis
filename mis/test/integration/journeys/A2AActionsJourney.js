sap.ui.define([
	"sap/ui/test/opaQunit"
], function(opaTest) {
	"use strict";

	QUnit.module("Ambition to Action - Actions Journey");

	opaTest("Check Navigation to \"Actions\" Detail Page", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/50000030/CURRENT/?tab=Overview"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();
		When.onAmbitionToActionPage._selectTabInIconTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingID2ndLevelIconTabBar",
			tabKey: "Actions"
		});
		When.onTheAppPage.iWaitUntilAppNotBusy();

		When.onAmbitionToActionPage_ActionsTab._selectFirstItemInList({
			id: "actionsTable",
			aggregationName: "items"
		});

		//Checks on Detail Page
		Then.onAmbitionToActionActionDetailPage.iShouldSeeTheTitle().
		and._checkForBreadCrumbs({
			id: "breadcrumbs"
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDEdit",
			propertyName: "visible",
			expectedValue: true
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDBack",
			propertyName: "visible",
			expectedValue: true
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDDelete",
			propertyName: "visible",
			expectedValue: true
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDAccess",
			propertyName: "visible",
			expectedValue: true
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDShare",
			propertyName: "visible",
			expectedValue: true
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDCopy",
			propertyName: "visible",
			expectedValue: true
		});

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Check for Dialogs and Popovers on \"Actions\" Detail Page", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/action/E41D2D78-AE40-1ED6-A5A6-8ECE71792B52/CURRENT"
		});
		When.onTheAppPage.iWaitUntilAppNotBusy();

		//Check Shared Link
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDSharedLinks"
		});
		Then.onAmbitionToActionActionDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Access Button
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDAccess"
		});
		Then.onAmbitionToActionActionDetailPage._checkForACertainList({
			listType: "sap.m.Table",
			aggregationName: "items"
		});
		When.onAmbitionToActionActionDetailPage._clickButtonInOpenDialog({
			id: "cancelbutton"
		});

		//Check Share Button
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDShare"
		});
		Then.onAmbitionToActionActionDetailPage._checkForControlType({
			controlType: "sap.m.Dialog"
		}).
		and._checkForACertainList({
			listType: "sap.ui.table.Table",
			aggregationName: "rows"
		});
		When.onAmbitionToActionActionDetailPage._clickButtonInOpenDialog({
			id: ""
		});

		//Check Copy Button
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDCopy"
		});
		Then.onAmbitionToActionActionDetailPage._checkForControlType({
			controlType: "sap.m.Dialog"
		}).
		and._checkForACertainList({
			listType: "sap.ui.table.TreeTable",
			aggregationName: "rows"
		});
		When.onAmbitionToActionActionDetailPage._clickButtonInOpenDialog({
			id: ""
		});

		//Check Attachments Link
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDAttachments"
		});
		Then.onAmbitionToActionActionDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check External Links Link
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDExternalLinks"
		});
		Then.onAmbitionToActionActionDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Related Actions Link
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDRelatedActions"
		});
		Then.onAmbitionToActionActionDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Related Risks Link
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDRelatedRisk"
		});
		Then.onAmbitionToActionActionDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Related Indicators Link
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDRelatedIndicator"
		});
		Then.onAmbitionToActionActionDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Related Strategic Object Link
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDRelatedStrategicObjective"
		});
		Then.onAmbitionToActionActionDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Version Link
		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDVersionLink"
		});
		Then.onAmbitionToActionActionDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	//This test creates a browser timeout when clicking on the EDIT Button
	/*opaTest("Check Edit mode on \"Actions\" Detail Page", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/action/E41D2D78-AE40-1ED6-A5A6-8ECE71792B52/CURRENT"
		});
		When.onTheAppPage.iWaitUntilAppNotBusy();

		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDEdit"
		});

		Then.onAmbitionToActionActionDetailPage._checkForPropertyValueInControlById({
			id: "testingIDSave",
			propertyName: "visible",
			expectedValue: true
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDCancelEdit",
			propertyName: "visible",
			expectedValue: true
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDDelete",
			propertyName: "visible",
			expectedValue: true
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDAccess",
			propertyName: "visible",
			expectedValue: true
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDShare",
			propertyName: "visible",
			expectedValue: true
		}).
		and._checkForPropertyValueInControlById({
			id: "testingIDCopy",
			propertyName: "visible",
			expectedValue: true
		});

		When.onAmbitionToActionActionDetailPage._pressControlById({
			id: "testingIDCancelEdit"
		}).
		and._pressControlById({
			id: "testingIDBack"
		});

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});*/
});