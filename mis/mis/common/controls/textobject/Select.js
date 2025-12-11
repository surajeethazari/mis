sap.ui.define([
	"./library", "./Field", "./utils/Utils", "sap/m/Select", "sap/m/Text", "sap/ui/core/Item"
], function(
	library, Field, Utils, Select, Text, Item
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const SelectField = Field.extend("mis.common.controls.textobject.Select", {

		metadata: {
			properties: {
				valueHelpPath: {
					type: "string",
					defaultValue: null
				},
				itemKeyPath: {
					type: "string",
					defaultValue: null
				},
				itemTextPath: {
					type: "string",
					defaultValue: null
				},
				displayTextPath: {
					type: "string",
					defaultValue: null
				}
			},
			events: {
				select: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misSelect");
				oRm.writeClasses();
				oRm.write(">");

				oRm.renderControl(oControl.getContentControl());

				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	SelectField.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);

		this._oItemTemplate = new Item();
		this._sItemBindingPath = null;

		const oDisplay = new Text({});
		this.setDisplay(oDisplay);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	SelectField.prototype.setEditMode = function(bEditMode) {
		if (bEditMode && !this.getEdit()) {
			// Only bind and thus request data when in edit mode
			const oEdit = new Select({
				selectedKey: this.getValue(),
				change: function(oEvent) {
					const oItem = oEvent.getParameter("selectedItem");
					this.setValue(oItem.getKey());
					this.fireEvent("select", {
						item: oItem,
						itemData: oItem.getBindingContext("vh").getProperty("")
					});
				}.bind(this)
			});
			Utils.delegateProperty(this, "value", oEdit, "selectedKey");
			this.setEdit(oEdit);
		}
		this._rebindSelect();

		return Field.prototype.setEditMode.apply(this, arguments);
	};

	SelectField.prototype.setValueHelpPath = function(sPath) {
		if (!sPath) {
			this._sItemBindingPath = null;
		} else {
			this._sItemBindingPath = sPath;
			this._rebindSelect();
		}
		return this.setProperty("valueHelpPath", sPath, true);
	};

	SelectField.prototype.setItemTextPath = function(sPath) {
		this._oItemTemplate.bindProperty("text", {
			path: sPath
		});
		this._rebindSelect();
		return this.setProperty("itemTextPath", sPath, true);
	};

	SelectField.prototype.setItemKeyPath = function(sPath) {
		this._oItemTemplate.bindProperty("key", {
			path: sPath
		});
		this._rebindSelect();
		return this.setProperty("itemKeyPath", sPath, true);
	};

	SelectField.prototype.setDisplayTextPath = function(sPath) {
		this.getDisplay().bindProperty("text", sPath);
		return this.setProperty("displayTextPath", sPath, true);
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	SelectField.prototype._rebindSelect = function() {
		if (!this._sItemBindingPath || !this.getEdit()) {
			return;
		}
		let oFilter = [];
		if (this.getEnabled()) {
			oFilter = [new sap.ui.model.Filter("CrtMode", sap.ui.model.FilterOperator.EQ, "C")];
		} else {
			oFilter = [new sap.ui.model.Filter("CrtMode", sap.ui.model.FilterOperator.EQ, "")];
		}
		this.getEdit().bindAggregation("items", {
			path: this._sItemBindingPath,
			template: this._oItemTemplate,
			filters: [oFilter]
		});
	};

	return SelectField;

});