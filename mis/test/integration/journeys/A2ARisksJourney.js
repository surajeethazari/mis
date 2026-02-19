sap.ui.define([
	"sap/ui/test/opaQunit"
], function(opaTest) {
	"use strict";

	QUnit.module("Ambition to Action - Risks Journey");

	opaTest("Check Navigation to \"Risks - Risk Register\" Detail Page", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/50000030/CURRENT/?tab=Overview"
		});

		When.onTheAppPage.iWaitUntilAppNotBusy();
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
			tabKey: "Risks"
		});
		Then.onAmbitionToActionPage._checkForSelectedTabInTabBar({
			id: "testingIDRiskIconTabBar",
			tabKey: "Risks"
		});
		When.onTheAppPage.iWaitUntilAppNotBusy();

		When.onAmbitionToActionPage_RisksTab._selectFirstItemInList({
			id: "risksTable",
			aggregationName: "items"
		});

		//Checks on Detail Page
		Then.onAmbitionToActionRiskDetailPage.iShouldSeeTheTitle().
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
		}).
		and._checkForButtonByText({
			id: "Risk Map"
		}).
		and._checkForButtonByText({
			id: "SSU Risk Matrix"
		});

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	opaTest("Check for Dialogs and Popovers on \"Risks - Risk Register\" Detail Page", function(Given, When, Then) {

		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/risk/E41D2D78-AE40-1ED6-A5A8-669E1E14F22D/CURRENT"
		});
		When.onTheAppPage.iWaitUntilAppNotBusy();

		//Check Shared Link
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDSharedLinks"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});


		//Check Access Button
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDAccess"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForACertainList({
			listType: "sap.m.Table",
			aggregationName: "items"
		});
		When.onAmbitionToActionRiskDetailPage._clickButtonInOpenDialog({
			id: "cancelbutton"
		});

		//Check Share Button
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDShare"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "sap.m.Dialog"
		}).
		and._checkForACertainList({
			listType: "sap.ui.table.Table",
			aggregationName: "rows"
		});
		When.onAmbitionToActionRiskDetailPage._clickButtonInOpenDialog({
			id: ""
		});

		//Check Copy Button
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDCopy"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "sap.m.Dialog"
		}).
		and._checkForACertainList({
			listType: "sap.ui.table.TreeTable",
			aggregationName: "rows"
		});
		When.onAmbitionToActionRiskDetailPage._clickButtonInOpenDialog({
			id: ""
		});

		//Check Attachments Link
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDAttachments"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check External Links Link
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDExternalLinks"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Related Actions Link
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDRelatedActions"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Related Risks Link
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDRelatedRisk"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Related Indicators Link
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDRelatedIndicator"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Related Strategic Object Link
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDRelatedStrategicObjective"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Version Link
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDVersionLink"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "sap.m.Popover"
		}).
		and._checkForACertainList({
			listType: "sap.m.List",
			aggregationName: "items"
		});

		//Check Published Link
		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDPublishedLink"
		});
		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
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

	opaTest("Check Edit mode on \"Risks - Risk Register\" Detail Page", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/risk/E41D2D78-AE40-1ED6-A5A8-669E1E14F22D/CURRENT"
		});
		When.onTheAppPage.iWaitUntilAppNotBusy();

		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDEdit"
		});

		Then.onAmbitionToActionRiskDetailPage._checkForPropertyValueInControlById({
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

		When.onAmbitionToActionRiskDetailPage._pressControlById({
			id: "testingIDCancelEdit"
		});

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});

	/*
		opaTest("Check Calculation of Tolerance Marker on \"Risks - Risk Register\" Detail Page", function(Given, When, Then) {
			let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
				hash: "/A2A/risk/E41D2D78-AE40-1ED6-A5A8-669E1E14F22D/CURRENT"
			});
			When.onTheAppPage.iWaitUntilAppNotBusy();

			When.onAmbitionToActionRiskDetailPage._pressControlById({
				id: "testingIDEdit"
			});

			When.onAmbitionToActionRiskDetailPage._pressControlById({
				id: "selectRiskCategory"
			}).
			and.selectEntryInSelectBox({
				id: "selectRiskCategory",
				entryKey: "2"
			});
			Then.onAmbitionToActionRiskDetailPage._checkForControlById({
				id: "rbGroupRiskType"
			}).
			and._checkForPropertyValueInControlById({
				id: "rbGroupRiskType",
				propertyName: "visible",
				expectedValue: true
			});

			When.onAmbitionToActionRiskDetailPage.selectEntryInRadioButtonGroup({
				id: "rbGroupRiskType",
				entryKey: "A" //Asset / Unit risk
			});
			Then.onAmbitionToActionRiskDetailPage._checkForControlById({
				id: "selectMarkerText"
			}).
			and._checkForPropertyValueInControlById({
				id: "selectMarkerText",
				propertyName: "visible",
				expectedValue: true
			});

			When.onAmbitionToActionRiskDetailPage.selectEntryInRadioButtonGroup({
				id: "rbGroupRiskType",
				entryKey: "P" //Portfolio risk
			});
			Then.onAmbitionToActionRiskDetailPage._checkForControlById({
				id: "selectMarker"
			}).
			and._checkForPropertyValueInControlById({
				id: "selectMarker",
				propertyName: "visible",
				expectedValue: true
			});

			When.onAmbitionToActionRiskDetailPage.selectEntryInRadioButtonGroup({
				id: "rbGroupRiskType",
				entryKey: "A"
			}).
			and.setValueInRiskAnalysisTable({
				propertyName: "downsideImpact",
				value: "10"
			}).
			and.setValueInRiskAnalysisTable({
				propertyName: "downsideProbability",
				value: "10"
			});
			Then.onAmbitionToActionRiskDetailPage._checkForPropertyValueInControlById({
				id: "selectMarkerText",
				propertyName: "text",
				expectedValue: "Red",
				successMessage: "Tolerance Marker was set to Red - that's correct!",
				errorMessage: "Tolerance Marker is anything but Red - that's incorrect!"
			});

			When.onAmbitionToActionRiskDetailPage.setValueInRiskAnalysisTable({
				propertyName: "downsideImpact",
				value: "6"
			}).
			and.setValueInRiskAnalysisTable({
				propertyName: "downsideProbability",
				value: "1"
			});
			Then.onAmbitionToActionRiskDetailPage._checkForPropertyValueInControlById({
				id: "selectMarkerText",
				propertyName: "text",
				expectedValue: "Orange",
				successMessage: "Tolerance Marker was set to Orange - that's correct!",
				errorMessage: "Tolerance Marker is anything but Orange - that's incorrect!"
			});

			When.onAmbitionToActionRiskDetailPage.setValueInRiskAnalysisTable({
				propertyName: "downsideImpact",
				value: "3"
			}).
			and.setValueInRiskAnalysisTable({
				propertyName: "downsideProbability",
				value: "10"
			});
			Then.onAmbitionToActionRiskDetailPage._checkForPropertyValueInControlById({
				id: "selectMarkerText",
				propertyName: "text",
				expectedValue: "",
				successMessage: "Tolerance Marker was set to Nothing - that's correct!",
				errorMessage: "Tolerance Marker is anything but Nothing - that's incorrect!"
			});

			When.onAmbitionToActionRiskDetailPage._pressControlById({
				id: "testingIDCancelEdit"
			});

			if (bTestCalledIndependently) {
				Then.iTeardownMyAppFrame();
			}
		});
	*/
	opaTest("Check Responsive RiskAnalysisTable on \"Risks - Risk Register\" Detail Page", function(Given, When, Then) {
		let bTestCalledIndependently = Given.iStartMyAppOrNavToHash({
			hash: "/A2A/risk/E41D2D78-AE40-1ED6-A5A8-669E1E14F22D/CURRENT"
		});
		When.onTheAppPage.iWaitUntilAppNotBusy();

		Then.onAmbitionToActionRiskDetailPage._checkForControlType({
			controlType: "mis.common.controls.RiskAnalysisTable"
		});

		When.onAmbitionToActionRiskDetailPage._changeIFrameWidth({
			width: "1450px"
		});
		Then.onAmbitionToActionRiskDetailPage.isRiskAnalysisTableWideScreen(true);

		When.onAmbitionToActionRiskDetailPage._changeIFrameWidth({
			width: "800px"
		});
		Then.onAmbitionToActionRiskDetailPage.isRiskAnalysisTableWideScreen(false);
		When.onAmbitionToActionRiskDetailPage._changeIFrameWidth({
			width: "100%"
		});

		if (bTestCalledIndependently) {
			Then.iTeardownMyAppFrame();
		}
	});


});