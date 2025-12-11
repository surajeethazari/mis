sap.ui.define([
	"sap/m/CheckBox",
	"sap/m/CheckBoxRenderer"
], function(CheckBox, CheckBoxRenderer) {
	"use strict";

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let AdvancedCheckBox = CheckBox.extend("mis.common.controls.AdvancedCheckBox", {
		_oCheckBoxPlotPath: null,

		metadata: {
			properties: {
				item: { // used to catch the plot object path for the checkbox item (due to the oData implementation)
					type: "object"
				}
			},
			events: {
				selectFunction: { // the alternative select function to be used, if the oData object does not exist
					parameters: {
						selected: {
							type: "boolean"
						}
					}
				}
			}
		},

		renderer: CheckBoxRenderer

	});

	/**
	 * get the Checkbox Plot Object if it does exists in the oData object
	 * if it does not exist, attach an additional select event
	 * @param {[object]} aCheckboxPlotObject an object holding the path, if it exists inside the oData
	 */
	AdvancedCheckBox.prototype.setItem = function(aCheckboxPlotObject) {
		if (aCheckboxPlotObject && aCheckboxPlotObject.length > 0 && this.getBinding("item")) {
			this._oCheckBoxPlotPath = "/" + aCheckboxPlotObject[0] + "/Show";
			this.setSelected(this.getBinding("item").getModel().getProperty(this._oCheckBoxPlotPath));
		} else {
			this.attachSelect(this.fireSelectFunction, this);
		}
	};

	/**
	 * overwrite the setSelect method. If the oData object exists update it
	 * @param {boolean} bSelect an object holding the path, if it exists inside the oData
	 */
	AdvancedCheckBox.prototype.setSelected = function(bSelect) {
		if (this._oCheckBoxPlotPath) {
			this.getBinding("item").getModel().setProperty(this._oCheckBoxPlotPath, bSelect);
		}
		CheckBox.prototype.setSelected.apply(this, arguments);
	};

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	return AdvancedCheckBox;

});