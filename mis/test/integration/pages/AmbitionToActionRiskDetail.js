sap.ui.define([
	"sap/ui/test/Opa5",
	"mis/test/integration/pages/Common",
	"mis/test/integration/utils/shareOptions",
	"sap/ui/test/actions/Press",
	"sap/ui/model/odata/type/Double"
], function(Opa5, Common, shareOptions, Press, RiskNumber) {
	"use strict";

	let oOptions = {
		viewName: "RiskDetail",
		viewNamespace: "mis.features.risk."
	};

	Opa5.createPageObjects({

		onAmbitionToActionRiskDetailPage: {
			baseClass: Common,
			actions: jQuery.extend({
				selectEntryInSelectBox: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						matchers: function(oSelect) {
							let aSelectedEntry = oSelect.getItems().filter(function(oItem) {
								return oItem.getKey() === oParams.entryKey;
							});
							return aSelectedEntry.length > 0 ? aSelectedEntry[0] : false;
						},
						success: function(oEntry) {
							let oPress = new Press();
							oPress.executeOn(oEntry);
						},
						errorMessage: "Could not select entry (Key: " + oParams.entryKey +
							") in Control (ID: " + oParams.id + ")"
					});
				},

				selectEntryInRadioButtonGroup: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						matchers: function(oRadioButtonGroup) {
							let aSelectedRadioButton = oRadioButtonGroup.getButtons().filter(
								function(oRadioButton) {
									return oRadioButton.getCustomData()[0].getProperty(
											"value") === oParams
										.entryKey;
								});
							return aSelectedRadioButton.length > 0 ? aSelectedRadioButton[0] :
								false;
						},
						success: function(oRadioButton) {
							let oPress = new Press();
							oPress.executeOn(oRadioButton);
						},
						errorMessage: "Could not select RadioButton (Key: " + oParams.entryKey +
							") in RadioButtonGroup (ID: " + oParams.id + ")"
					});
				},

				setValueInRiskAnalysisTable: function(oParams) {
					return this.waitFor({
						controlType: "mis.common.controls.RiskAnalysisTable",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(aTable) {
							var oInput = aTable[0].getTableEntryControl(oParams.propertyName);
							oInput.setValue(oParams.value);
							oInput.fireLiveChange({
								newValue: oParams.value
							});

							/*aTable[0].fireEvent(
								"changeDownsideImpact", {
									type: new RiskNumber()
								}
							);*/ //For ToleranceMarker calculation this is sufficient
						},
						errorMessage: "Could not set value (" + oParams.value + ") for property " +
							oParams.propertyName + " in RiskAnalysisTable!"
					});
				}
			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTitle: function() {
					return this._checkForTheTitle({
						id: "testingIDTitle",
						titleProperty: "text",
						expectedText: "My own risk"
					});
				},

				isRiskAnalysisTableWideScreen: function(bCheck) {
					return this.waitFor({
						controlType: "mis.common.controls.RiskAnalysisTable",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(aTable) {
							let bIsTableWideScreen = aTable[0].getDomRef().attributes["class"]
								.nodeValue.indexOf("misRiskAnalysisTableWideScreen") > -
								1; //No hasStyleClass possible
							Opa5.assert.ok(bIsTableWideScreen === bCheck,
								"Visualization of RiskAnalysisTable!");
						},
						errorMessage: "Visualization of RiskAnalysisTable is incorrect!"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		}
	});

});