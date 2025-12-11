sap.ui.define([
	"sap/m/MessageBox", "sap/m/Dialog", "sap/m/Button", "mis/common/util/MISDevice"
], function(MessageBox, Dialog, Button, MISDevice) {
	"use strict";

	let MessageUtil = {};

	/**
	 * Show a confirmation dialog and return a promise that resolves/rejects depending on the user choice.
	 *
	 * @param {string} sTitle - Title of the shown dialog
	 * @param {string|sap.ui.core.Control|sap.ui.core.Control[]} vContent - Content for the shown dialog
	 * @param {map} [mDialogOptions] - Optional arguments for the dialog
	 * @param {map} [mDialogOptions.icon=sap.m.MessageBox.Icon.QUESTION] - Icon for the shown dialog
	 * @public
	 * @returns {Promise} Resolves if the user chooses "Yes", rejects if user chooses "No"
	 */
	MessageUtil.confirm = function(sTitle, vContent, mDialogOptions) {
		return new Promise(function(fnResolve, fnReject) {
			let sIcon = mDialogOptions && mDialogOptions.icon ? mDialogOptions.icon : sap.m.MessageBox.Icon.QUESTION;

			if (typeof vContent === "string") {
				MessageBox.show(vContent, {
					icon: sIcon,
					title: sTitle,
					styleClass: MISDevice.getContentDensityClass(),
					actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
					onClose: function(oAction) {
						if (oAction === sap.m.MessageBox.Action.YES) {
							fnResolve();
						} else {
							fnReject();
						}
					}
				});
			} else {
				let oConfirmSelectionDialog = new Dialog({
					contentWidth: "550px",
					title: sTitle,
					type: "Message",
					state: "None",
					content: Array.isArray(vContent) ? vContent : [vContent],
					afterClose: function() {
						oConfirmSelectionDialog.destroy();
					},
					beginButton: new Button({
						text: "Yes", // TODO: I18N
						press: function() {
							oConfirmSelectionDialog.close();
							fnResolve();
						}
					}),
					endButton: new Button({
						text: "No", // TODO: I18N
						press: function() {
							oConfirmSelectionDialog.close();
							fnReject();
						}
					})
				});
				oConfirmSelectionDialog.addStyleClass(MISDevice.getContentDensityClass());
				oConfirmSelectionDialog.open();
			}
		});
	};


	return MessageUtil;

}, true);