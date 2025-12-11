sap.ui.define([
	"../library", "../utils/Utils", "sap/m/Dialog",
	"../../SimpleTable", "../../SimpleRow",
	"sap/m/Button", "sap/m/Input", "sap/m/Label", "sap/m/Select", "sap/m/Switch", "sap/base/Log",
	"sap/ui/core/Item"
], function(
	library, Utils, Dialog,
	SimpleTable, SimpleRow,
	Button, Input, Label, Select, Switch, Log,
	Item
) {
	"use strict";

	let oDialogInstance;

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.dialogs.CardConfigurationDialog
	 * @public
	 */
	let CardConfigurationDialog = Dialog.extend("mis.common.controls.cards.dialogs.CardConfigurationDialog", {
		metadata: {
			aggregations: {
				items: {
					type: "mis.common.controls.cards.BoundItem",
					multiple: true
				}
			}
		},
		renderer: "sap.m.DialogRenderer"
	});

	/**
	 * Shows the configuration dialog for a specific card in a card layout
	 * @param {mis.common.controls.cards.Card} oCard the card the dialog should show
	 * @param {mis.common.controls.cards.CardLayout} oCardLayout the card layout that should be applied
	 * @returns {mis.common.controls.cards.dialogs.CardConfigurationDialog} the dialog instance that is created
	 */
	CardConfigurationDialog.showFor = function(oCard, oCardLayout) {
		let mCardOptions = oCard.getCardOptions();
		if (!oDialogInstance) {
			oDialogInstance = new CardConfigurationDialog();
			oDialogInstance.addStyleClass("misCardConfigurationDialog");
		}

		oDialogInstance.fromOptions({
			layout: oCardLayout,
			card: oCard,
			cardOptions: mCardOptions
		});

		oDialogInstance.open();

		return oDialogInstance;
	};

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////
	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	CardConfigurationDialog.prototype.fromOptions = function(mOptions) {
		this.destroyContent();
		this.destroyButtons();
		// A Map to access the input controls by property
		this.mControlsByProperty = {};

		let oLayout = new SimpleTable();

		for (let sProperty in mOptions.cardOptions) {
			if (!mOptions.cardOptions.hasOwnProperty(sProperty)) {
				continue;
			}


			let oContent, oLabel;
			switch (sProperty) {
				case "priority":
					// Ignored for now...
					break;

				case "width/height":
					oLabel = new Label({
						text: "Size"
					});
					oContent = this._createOptionContentSize(sProperty, mOptions);
					break;

				case "groupId":
					// Ignored - can be changed by Drag/Drop
					// oLabel = new Label({
					// 	text: mOptions.cardOptions[sProperty].title
					// });
					// oContent = this._createOptionContentGroup(sProperty, mOptions);
					break;

				case "height":
				case "width":
					// Only show if not configured together
					if (mOptions.cardOptions["width/height"]) {
						break;
					}
					// fallthrough
				default:
					oLabel = new Label({
						text: mOptions.cardOptions[sProperty].title
					});
					oContent = this._createOptionContent(sProperty, mOptions);
			}

			if (oContent) {
				let oLayoutRow = new SimpleRow();
				oLayoutRow.addCell(oLabel);
				oLayoutRow.addCell(oContent);
				oLayout.addRow(oLayoutRow);
			}
		}

		this.addButton(new Button({
			text: "Ok",
			press: this._onClose.bind(this, true, mOptions)
		}));
		this.addButton(new Button({
			text: "Cancel",
			press: this._onClose.bind(this, false, mOptions)
		}));


		this.setTitle("Options for Card");
		this.addContent(oLayout);
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	CardConfigurationDialog.prototype._onClose = function(bSaveChanges, mOptions, oEvent) {
		if (bSaveChanges) {
			let mCardProperties = mOptions.card.getMetadata().getAllProperties();

			for (let sProperty in mOptions.cardOptions) {
				if (!mOptions.cardOptions.hasOwnProperty(sProperty)) {
					continue;
				}
				if (!this.mControlsByProperty[sProperty]) {
					// Ignored/hidden property or no selection possible
					continue;
				}

				switch (sProperty) {
					case "priority":
						// Ignored for now...
						break;

					case "height":
					case "width":
						// Only show if not configured together
						if (mOptions.cardOptions["width/height"]) {
							break;
						}
						// fallthrough
					default:
						if (sProperty.indexOf("/") > -1) {
							/* eslint-disable no-loop-func */
							sProperty.split("/").forEach(function(sProp, i) {
								let sSetter = mCardProperties[sProp]._sMutator;
								mOptions.card[sSetter](this._getValueFor(mCardProperties, sProperty, i));
							}.bind(this));
						} else {
							let sSetter = mCardProperties[sProperty]._sMutator;
							mOptions.card[sSetter](this._getValueFor(mCardProperties, sProperty));
						}

				}
			}

			// Tell card the configuration changed
			mOptions.card.triggerConfigurationChange();
		}

		this.close();
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	CardConfigurationDialog.prototype._getValueFor = function(mCardProperties, sPropertyName, iSubProperty) {
		let vValue;

		let oControl = this.mControlsByProperty[sPropertyName];
		switch (oControl.getMetadata().getName()) {
			case "sap.m.Switch":
				vValue = oControl.getState();
				break;

			case "sap.m.Select":
				vValue = oControl.getSelectedKey();
				break;

			case "sap.m.Input":
				vValue = oControl.getValue();
		}

		let sType;
		if (iSubProperty === undefined) {
			sType = mCardProperties[sPropertyName].type;
		} else {
			// Use sub-property
			vValue = vValue.split("/")[iSubProperty];
			sType = mCardProperties[sPropertyName.split("/")[iSubProperty]].type;
		}

		switch (sType) {
			case "string":
				vValue = String(vValue);
				break;

			case "float":
				vValue = parseFloat(vValue);
				break;

			case "int":
				vValue = parseInt(vValue, 10);
				break;

			case "boolean":
				vValue = !!vValue;
				break;

			default:
				Log.error(
					"[CardConfigurationDialog] Cannot convert value for property \"" + sPropertyName + "\" with " +
					"type \"" + sType + "\""
				);
		}

		return vValue;
	};

	CardConfigurationDialog.prototype._createOptionContentGroup = function(sProperty, mOptions) {
		let aGroups = [mOptions.layout.getDefaultGroup()].concat(mOptions.layout.getGroups()).map(function(oGroup) {
			let sGroupId = oGroup.getGroupId();
			return {
				key: sGroupId,
				text: sGroupId === "" ? "<Default>" : (oGroup.getTitle() + " (" + sGroupId + ")")
			};
		});

		this.mControlsByProperty[sProperty] = new Select({
			items: aGroups.map(function(mGroup) {
				return new Item(mGroup);
			}),
			selectedKey: mOptions.card.getGroupId(),
			enabled: mOptions.groups.length > 1
		});
		return this.mControlsByProperty[sProperty];
	};

	CardConfigurationDialog.prototype._createOptionContentSize = function(sProperty, mOptions) {
		// TODO: Is this special case even needed?
		let aAvailableSizes = [];

		if (mOptions.cardOptions[sProperty]) {
			aAvailableSizes = mOptions.cardOptions[sProperty].values;
		} else {
			mOptions.cardOptions.width.values.forEach(function(iWidth) {
				mOptions.cardOptions.height.values.forEach(function(iHeight) {
					aAvailableSizes.push(iWidth + "/" + iHeight);
				});
			});
		}

		if (aAvailableSizes.length > 1) {
			this.mControlsByProperty[sProperty] = new Select({
				items: aAvailableSizes.map(function(sSize) {
					return new Item({
						key: sSize,
						text: sSize.replace("/", "x")
					});
				}),
				selectedKey: mOptions.card.getWidth() + "/" + mOptions.card.getHeight()
			});
		} else {
			this.mControlsByProperty[sProperty] = null;
		}

		return this.mControlsByProperty[sProperty];
	};

	CardConfigurationDialog.prototype._createOptionContent = function(sProperty, mOptions) {
		let mCardProperties = mOptions.card.getMetadata().getAllProperties();
		let sType = mCardProperties[sProperty].type;
		let mPropertyOptions = mOptions.cardOptions[sProperty];


		if (sType === "boolean") {
			this.mControlsByProperty[sProperty] = new Switch({
				state: mOptions.card[mCardProperties[sProperty]._sGetter]()
			});
		} else if (Array.isArray(mPropertyOptions.values)) {
			// Only allow the given values
			if (mPropertyOptions.values.length > 1) {
				this.mControlsByProperty[sProperty] = new Select({
					items: mPropertyOptions.values.map(function(vValue) {
						return new Item({
							key: vValue,
							text: vValue
						});
					}),
					selectedKey: mOptions.card[mCardProperties[sProperty]._sGetter]()
				});
			} else {
				this.mControlsByProperty[sProperty] = null;
			}
		} else {
			// Allow free input - convert later
			this.mControlsByProperty[sProperty] = new Input({
				value: mOptions.card[mCardProperties[sProperty]._sGetter]()
			});
		}

		return this.mControlsByProperty[sProperty];
	};

	return CardConfigurationDialog;

});