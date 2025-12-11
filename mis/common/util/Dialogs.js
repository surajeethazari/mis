sap.ui.define([
	"sap/m/Dialog", "sap/m/DialogType", "sap/m/Button", "sap/m/Text", "sap/ui/core/ValueState",
	"mis/common/controls/utils/RequestUtil",
	"./MISDevice"
], function(
	Dialog, DialogType, Button, Text, ValueState, RequestUtil, MISDevice
) {
	"use strict";

	/////////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////////

	function enrichDialog(oDialog, mOptions) {

		oDialog.addStyleClass(MISDevice.getContentDensityClass());
		if (mOptions.classes) {
			(Array.isArray(mOptions.classes) ? mOptions.classes : [mOptions.classes]).forEach(function(sClass) {
				oDialog.addStyleClass(sClass);
			});
		}

		if (mOptions.parent) {
			mOptions.parent.addDependent(oDialog);
		}

		if (mOptions.models) {
			Object.keys(mOptions.models).forEach(function(sName) {
				oDialog.setModel(mOptions.models[sName], sName);
			});
		}
		if (mOptions.contexts) {
			Object.keys(mOptions.contexts).forEach(function(sName) {
				oDialog.setBindingContext(mOptions.contexts[sName], sName);
			});
		}

		if (mOptions.bindings) {
			mOptions.bindingsforEach(function(mBinding) {
				oDialog.bindElement(mBinding);
			});
		}
	}

	function confirm(mOptions, aContent) {
		return new Promise(function(fnResolve, fnReject) {
			const oDialog = new Dialog({
				title: mOptions.title || "",
				type: mOptions.type || DialogType.Message,
				state: mOptions.state || ValueState.Information,
				content: aContent || mOptions.content,
				beginButton: new Button({
					text: (mOptions.confirm && mOptions.confirm.text) || "Yes",
					enabled: (mOptions.confirm && mOptions.confirm.enabled) || true,
					press: function(oEvent) {
						if (mOptions.onBeforeConfirm) {
							mOptions.onBeforeConfirm(oEvent);
						}
						if (!oEvent.bPreventDefault) {
							fnResolve();
							oDialog.close();
						}
					}
				}),
				endButton: new Button({
					text: (mOptions.reject && mOptions.reject.text) || "No",
					enabled: (mOptions.reject && mOptions.reject.enabled) || true,
					press: function(oEvent) {
						if (mOptions.onBeforeReject) {
							mOptions.onBeforeReject(oEvent);
						}
						if (!oEvent.bPreventDefault) {
							fnReject();
							oDialog.close();
						}
					}
				}),
				afterClose: function() {
					oDialog.destroy();
				}
			});

			enrichDialog(oDialog, mOptions);

			oDialog.open();
		});
	}

	function info(mOptions, aContent) {
		return new Promise(function(fnResolve, fnReject) {
			const oDialog = new Dialog({
				title: mOptions.title,
				type: mOptions.type || DialogType.Message,
				state: mOptions.state || ValueState.Information,
				content: aContent || mOptions.content,
				beginButton: new Button({
					text: "Close",
					press: function() {
						fnResolve();
						oDialog.close();
					}
				}),
				afterClose: function() {
					oDialog.destroy();
				}
			});

			enrichDialog(oDialog, mOptions);

			oDialog.open();
		});
	}



	/////////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////////

	const Dialogs = {

		/**
		 * Shows a confirmation dialog that resolves if the user chooses Yes and rejects if they choose No
		 *
		 * @param {map} mOptions - The options for the dialog
		 * @param {string} mOptions.title - The title of the dialog
		 * @param {string|sap.ui.core.Control[]} mOptions.content - The content of the dialog. Either an XML fragment name as string or an array of controls
		 * @param {string|string[]} mOptions.classes - Additional style classes
		 * @param {string|sap.ui.core.Control[]} [mOptions.controller] - In case content is a string this controller will be used for the loaded fragment
		 * @param {sap.m.DialogType} [mOptions.type=Message] - The type of dialog
		 * @param {sap.ui.core.ValueState} [mOptions.state=Information] - The state of the dialog
		 * @param {map} [mOptions.models] - A map of models that are set on the dialog
		 * @param {map} [mOptions.contexts] - A map of binding contexts for the models
		 * @param {map} [mOptions.confirm] - The confirmation button configuration
		 * @param {map} [mOptions.reject] - The reject button configuration
		 * @param {map[]} [mOptions.bindings] - Element Bindings for the Dialog instance
		 * @param {function} [mOptions.onBeforeConfirm] - Callback called when confirm button is pressed. Prevent closing by calling preventDefault on the event.
		 * @param {function} [mOptions.onBeforeReject] - Callback called when confirm button is pressed. Prevent closing by calling preventDefault on the event.
		 * @returns {Promise} A promise resolving if the user chooses Yes and rejects if they choose No
		 */
		confirm: function(mOptions) {
			if (typeof mOptions.content === "string") {
				return RequestUtil.loadXMLFragment(mOptions.content, mOptions.controller).then(function(aContent) {
					return confirm(mOptions, aContent);
				});
			} else {
				return confirm(mOptions);
			}
		},

		/**
		 * Shows a minimalistic info dialog
		 *
		 * @param {map} mOptions - The options for the dialog
		 * @param {string} mOptions.title - The title of the dialog
		 * @param {string|string[]} mOptions.classes - Additional style classes
		 * @param {string|sap.ui.core.Control[]} mOptions.content - The content of the dialog. Either an XML fragment name as string or an array of controls
		 * @param {sap.m.DialogType} [mOptions.type=Message] - The type of dialog
		 * @param {sap.ui.core.ValueState} [mOptions.state=Information] - The state of the dialog
		 * @param {map} [mOptions.models] - A map of models that are set on the dialog
		 * @param {map} [mOptions.contexts] - A map of binding contexts for the models
		 * @param {map[]} [mOptions.bindings] - Element Bindings for the Dialog instance
		 * @returns {Promise} A promise resolving if the user closes the dialog
		 */
		info: function(mOptions) {
			if (typeof mOptions.content === "string") {
				return RequestUtil.loadXMLFragment(mOptions.content, mOptions.controller).then(function(aContent) {
					return info(mOptions, aContent);
				});
			} else {
				return info(mOptions);
			}
		},

		/**
		 * Shows an error message dialog with the given message and title
		 *
		 * @param {string} sMessage - The message describing the error
		 * @param {string} sTitle - The title of the dialog
		 * @returns {Promise} A promise resolving if the user closes the dialog
		 */
		errorMessage: function(sMessage, sTitle) {
			return Dialogs.info({
				state: "Error",
				title: sTitle || "Error",
				content: [new Text({
					text: sMessage
				})]
			});
		},



		/**
		 * Shows a simple confirmation dialog
		 *
		 * @param {string} sTitle - The title of the dialog
		 * @param {string} sText - The content text of the dialog
		 * @param {map} mOptions - Options. See Dialogs.confirm() for details
		 * @returns {bool} true if yes is chosen, false if no
		 */
		async question(sTitle, sText, mOptions) {
			try {
				await Dialogs.confirm(Object.assign({
					title: sTitle,
					content: new Text({
						text: sText
					})
				}, mOptions));
				return true;
			} catch (ex) {
				return false;
			}
		}
	};

	///////////////////////////////////////////////// Public Static Methods /////////////////////////////////////////////////

	//////////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////////

	//////////////////////////////////////////////////// Private Methods ///////////////////////////////////////////////////


	return Dialogs;

});