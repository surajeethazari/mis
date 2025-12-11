sap.ui.define([
	"./library", "sap/m/MultiComboBox", "./Field", "sap/ui/core/ListItem", "sap/m/Text", "./utils/Utils", "sap/m/Token", "./valuehelps/ValueHelpTreeDialog"
], function(
	library, MultiComboBox, Field, ListItem, Text, Utils, Token
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const PerformanceStandardCombo = Field.extend("mis.common.controls.textobject.PerformanceStandardCombo", {
		renderer: "mis.common.controls.textobject.SelectRenderer"
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	PerformanceStandardCombo.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);
		this.setDisplay(new Text({}));
		this._fnTokenUpdateBound = this.onSelectionUpdate.bind(this);
		const oEdit = new MultiComboBox({
			selectionChange: this._fnTokenUpdateBound,
			showSecondaryValues: true,
			items: {
				path: "/PerfStandardVHSet",
				template: new ListItem({
					key: "{PerfStandardID}",
					text: "{PerfStandard}",
					enabled: "{= !${Isobsolete}}",
					additionalText: "{PerfStandardID}"
				})
			}
		});

		this.setEdit(oEdit);
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	PerformanceStandardCombo.prototype.setValue = function(aValues) {
		if (aValues && aValues.length > 0 && typeof aValues[0] === "string") {
			// The given values contain the path oth the data
			const oModel = this.getModel();
			aValues = aValues.map(sPath => Utils.cleanOdataObject(oModel.getProperty("/" + sPath)));
		} else if (aValues && aValues.length > 0 && aValues[0] instanceof ListItem) {
			aValues = aValues.map(oToken => oToken.data("row"));
		}
		if (aValues !== null) {
			const oEdit = this.getEdit();
			oEdit.clearSelection();
			this.getDisplay().setText(aValues.map(mValue => mValue.PerfStandardID).join(", "));
			aValues = aValues || [];
			aValues.forEach(mValue => {
				const oToken = new ListItem({
					key: mValue.PerfStandardID,
					text: mValue.PerfStandard,
					additionalText: mValue.PerfStandardID
				});
				oToken.data("row", mValue);
				if (mValue.Isobsolete === false) {
					oEdit.addSelectedKeys(mValue.PerfStandardID);
				}
			});
		}
		return Field.prototype.setValue.apply(this, [aValues]);
	};

	PerformanceStandardCombo.prototype.getSaveData = function(mSave) {
		// The path can contain a "/" in that case we wnat an object within an object
		let aSave = [];
		if (mSave) {
			let aValues = this.getValue();
			for (let i = 0; i < aValues.length; i++) {
				if (aValues[i].Isobsolete === false) {
					aSave.push(aValues[i]);
				}
			}
		} else {
			aSave = this.getValue();
		}
		return this.createDeepObjectProperty(this.getBinding("value").getPath(), aSave);
	};
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	PerformanceStandardCombo.prototype.onSelectionUpdate = async function(oEvent) {
		await Promise.resolve();
		let oSelected = this.getEdit().getSelectedItems();
		oSelected = oSelected.map(oItem => oItem.getBindingContext().getProperty());
		Field.prototype.setValue.apply(this, [oSelected]);
	};
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////
	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	///////////////////////////////////////////// Overwritten Functions ////////////////////////////////////////////

	return PerformanceStandardCombo;

});