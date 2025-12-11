sap.ui.define([
	"./library", "./Field", "./utils/Utils", "sap/m/Select", "sap/m/Text", "sap/ui/core/Item", "sap/ui/core/Control"
], function(
	library, Field, Utils, Select, Text, Item, Control
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const StrategicPillar = Field.extend("mis.common.controls.textobject.StrategicPillar", {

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
				selectedKey: {
					type: "string",
					defaultValue: null
				}
			},
			aggregations: {
				items: {
					type: "sap.ui.core.Item",
					multiple: true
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

	StrategicPillar.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);

		this._oItemTemplate = new Item();
		this._sItemBindingPath = null;

		const oDisplay = new Text({});
		Utils.delegateSetProperty(this, "value", oDisplay, "text");
		this.setDisplay(oDisplay);

		StrategicPillar.prototype.bindProperty = function(sName, mOptions) {
			if (sName === "selectedKey") {
				return Control.prototype.bindProperty.apply(this, [
					sName, Object.assign({}, mOptions, {
						mode: "OneWay"
					})
				]);
			} else {
				return Control.prototype.bindProperty.apply(this, arguments);
			}
		};
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	StrategicPillar.prototype.setEditMode = function(bEditMode) {
		if (bEditMode) {
			// Only bind and thus request data when in edit mode
			const oEdit = new Select({
				forceSelection: false,
				width: "100%",
				selectedKey: this.getSelectedKey(),
				change: function(oEvent) {
					const oItem = oEvent.getParameter("selectedItem");
					this.setValue(oItem.getText());
					this.getEdit().setSelectedKey(oItem.getKey());
					this.fireEvent("select", {
						item: oItem,
						itemData: oItem.getBindingContext("vh").getProperty("")
					});
				}.bind(this)
			}).addStyleClass("misSelect");
			Utils.delegateProperty(this, "selectedKey", oEdit, "selectedKey");
			let oFilter = [];
			oFilter = [new sap.ui.model.Filter("MISSolutionID", sap.ui.model.FilterOperator.EQ, "A2A")];
			oEdit.bindAggregation("items", {
				path: this._sItemBindingPath,
				template: this._oItemTemplate,
				filters: [oFilter]
			});
			this.setEdit(oEdit);
		}


		return Field.prototype.setEditMode.apply(this, arguments);
	};

	StrategicPillar.prototype.setValueHelpPath = function(sPath) {
		if (!sPath) {
			this._sItemBindingPath = null;
		} else {
			this._sItemBindingPath = sPath;

		}
		return this.setProperty("valueHelpPath", sPath, true);
	};

	StrategicPillar.prototype.setItemTextPath = function(sPath) {
		this._oItemTemplate.bindProperty("text", {
			path: sPath
		});

		return this.setProperty("itemTextPath", sPath, true);
	};

	StrategicPillar.prototype.setItemKeyPath = function(sPath) {
		this._oItemTemplate.bindProperty("key", {
			path: sPath
		});

		return this.setProperty("itemKeyPath", sPath, true);
	};




	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////	

	return StrategicPillar;

});