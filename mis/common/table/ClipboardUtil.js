sap.ui.define([
	"sap/m/Dialog", "sap/m/Link", "sap/m/Button", "sap/m/TextArea",
	"mis/common/util/MISDevice"
], function(
	Dialog, Link, Button, TextArea, MISDevice
) {
	"use strict";

	let ClipboardUtil = {

		///////////////////////////////////////////// Public Static Methods ////////////////////////////////////////////

		copyLink: function(sLink, fnSuccess, fnFailure) {
			/* eslint-disable sap-no-exec-command, sap-no-dom-insertion, sap-no-element-creation */
			let oTemp = document.createElement("input");
			try {
				if (sap.ui.Device.os.ios) {
					// throw new Error("iOS does not support copy to clipboard");
					let range = document.createRange();
					oTemp.style.display = "block";
					oTemp.style.position = "absolute";
					oTemp.style.right = "-50%";

					oTemp.value = sLink;
					document.querySelector("body").appendChild(oTemp);
					range.selectNodeContents(oTemp);
					oTemp.setSelectionRange(0, 999999);

					document.execCommand("copy");

					fnSuccess("Link copied to clipboard.");
				} else {
					oTemp.style.display = "block";
					oTemp.style.position = "absolute";
					oTemp.style.right = "-50%";

					oTemp.value = sLink;
					document.querySelector("body").appendChild(oTemp);
					oTemp.select();


					document.execCommand("copy", false, null);

					fnSuccess("Link copied to clipboard.");
				}
			} catch (ex) {
				fnFailure("Link could not be copied to clipboard. Error: \"" + ex.message + "\"");
			}
			if (oTemp && oTemp.parentNode) {
				oTemp.parentNode.removeChild(oTemp);
			}

			/* eslint-enable sap-no-exec-command, sap-no-dom-insertion, sap-no-element-creation */
		},


		showLink: function(sLink, sDialogTitle) {

			let oSelfMarkingTextArea = new TextArea({
				rows: 5,
				value: sLink,
				width: "100%"
			});
			let fnMarkText = function() {
				oSelfMarkingTextArea.getDomRef().addEventListener("focusin", function(oEvent) {
					window.setTimeout(oEvent.target.select.bind(oEvent.target), 0);
				});
			};
			oSelfMarkingTextArea.addDelegate({
				onAfterRendering: fnMarkText
			});


			let oDialog = new Dialog({
				title: sDialogTitle,
				icon: "sap-icon://link",
				type: "Message",
				state: "Success",
				content: [ /* oLink, */ oSelfMarkingTextArea],
				endButton: new Button({
					text: "Close",
					press: function() {
						oDialog.close();
					}
				}),
				afterClose: function() {
					oDialog.destroy();
				}
			});

			oDialog.addStyleClass(MISDevice.getContentDensityClass());
			oDialog.addStyleClass("misTableLinkDialog");

			oDialog.open();
		}

	};

	return ClipboardUtil;

}, true);