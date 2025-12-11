sap.ui.define([
	"sap/ui/base/Object",
	"sap/m/Dialog",
	"sap/m/Button",
	"sap/m/Label",
	"sap/m/Text",
	"sap/m/DatePicker",
	"sap/m/HBox",
	"sap/m/VBox",
	"mis/common/util/MISDevice"
], function(UI5Object, Dialog, Button, Label, Text, DatePicker, HBox, VBox, MISDevice) {
	"use strict";

	let TextObjectDelimitDialog = UI5Object.extend("mis.common.textObject.TextObjectDelimitDialog", {

	});

	TextObjectDelimitDialog.showDelimitDialog = function(oI18NModel, bDisableEdit) {
		let oResourceBundle = oI18NModel.getResourceBundle();
		return new Promise(function(fullfill, reject) {
			let oDialog = null,
				oDatePicker = null,
				oHBox = null,
				oDelimitButton = null;

			oDelimitButton = new Button({
				text: oResourceBundle.getText("delimitDialogSave"),
				enabled: false,
				press: function() {
					oDialog.close();
					let oDateValue = oDatePicker.getDateValue();
					oDateValue = new Date(Date.UTC(oDateValue.getFullYear(), oDateValue.getMonth(),
						oDateValue.getDate()));
					fullfill(oDateValue);
				}
			});

			oDatePicker = new DatePicker({
				change: function functionName(oEventParam) {
					oDelimitButton.setEnabled(oEventParam.getParameter("valid") && oEventParam.getParameter(
						"newValue") !== "");
				}
			});
			oDatePicker.addStyleClass("sapUiSmallMarginBegin");

			oHBox = new HBox({
				alignItems: "Center",
				items: [
					new Label({
						text: oResourceBundle.getText("generalEndDate")
					}),
					oDatePicker
				]
			});
			oHBox.addStyleClass("sapUiSmallMarginTop");

			let oEditButton;
			let sTitle = "";
			let sInstruction = "";

			if (bDisableEdit) {
				oEditButton = new Button({
					text: oResourceBundle.getText("generalCancelButtonText"),
					press: function() {
						oDialog.close();
						reject(true);
					}
				});
				sTitle = oResourceBundle.getText("delimitDialogSelectTitle");
				sInstruction = oResourceBundle.getText("delimitDialogSelectInstruction");
			} else {
				oEditButton = new Button({
					text: oResourceBundle.getText("generalEditButtonText"),
					press: function() {
						oDialog.close();
						reject();
					}
				});
				sTitle = oResourceBundle.getText("delimitDialogCorrectOrSelectTitle");
				sInstruction = oResourceBundle.getText("delimitDialogCorrectOrSelectInstruction");
			}

			oDialog = new Dialog({
				title: sTitle,
				type: "Message",
				content: [
					new VBox({
						items: [
							new Text({
								text: oResourceBundle.getText("delimitDialogInformation")
							}),
							new Text({
								text: sInstruction
							})
						]
					}),
					oHBox
				],
				beginButton: oDelimitButton,
				endButton: oEditButton,
				afterClose: function() {
					oDialog.destroy();
				}
			});
			oDialog.addStyleClass(MISDevice.getContentDensityClass());

			TextObjectDelimitDialog._openDialog(oDialog);
		});
	};


	TextObjectDelimitDialog._openDialog = function(oDialog) {
		oDialog.open();
	};

	return TextObjectDelimitDialog;

});