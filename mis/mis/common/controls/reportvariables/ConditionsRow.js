sap.ui.define([
	"../library",
	"sap/ui/core/Control",
	"sap/m/CheckBox",
	"sap/m/Text",
	"sap/m/Button",
	"sap/m/Select",
	"sap/ui/core/Item",
	"sap/ui/model/FilterOperator",
	"mis/common/controls/reportvariables/ReportVariable"
], function(
	library, Control, CheckBox, Text, Button, Select, Item, FilterOperator, ReportVariable
) {
	"use strict";


	/////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////

	let mOperators = {};
	mOperators["CP"] = "contains";
	mOperators[FilterOperator.BT] = "between";
	mOperators[FilterOperator.EQ] = "equals";
	mOperators[FilterOperator.GT] = "greater than";
	mOperators[FilterOperator.GE] = "greater or equals";
	mOperators[FilterOperator.LT] = "lower than";
	mOperators[FilterOperator.LE] = "lower or equals";

	/////////////////////////////////////////////// "Private" Classes //////////////////////////////////////////////


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	// Custom control neeeded to work around HBox bug which messed up the redering when used as template in aggregation binding
	let ConditionsRow = Control.extend("mis.common.controls.reportvariables.ConditionsRow", {
		metadata: {
			properties: {},
			aggregations: {
				items: {
					type: "sap.ui.core.Control",
					multiple: true,
					visibility: "hidden"
				}
			},
			events: {
				remove: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				let sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addStyle("display", "flex");
				oRm.addStyle("justify-content", "space-between");
				oRm.addStyle("align-items", "center");
				oRm.writeStyles();
				oRm.addClass("misConditionsRow");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				oControl.getAggregation("items").forEach(oRm.renderControl.bind(oRm));

				oRm.write("</div>");
			}
		}
	});

	/////////////////////////////////////////////// Static Functions ///////////////////////////////////////////////



	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	ConditionsRow.prototype.init = function() {
		this.addStyleClass("misConditionsRow");

		let oName = new Text({
			text: {
				path: "variable>Description"
			}
		});
		let oOperator = new Select({
			selectedKey: {
				path: "Opt"
			},
			items: Object.keys(mOperators).map(function(sKey) {
				return new Item({
					key: sKey,
					text: mOperators[sKey]
				});
			})
		});
		let oValue1 = new ReportVariable({
			mode: "values",
			valuePath: "Low"
		});
		// this._createControlForDataType(oVariableContext, oContext.getPath() + "/Low");
		let oValue2 = new ReportVariable({
			mode: "values",
			valuePath: "High",
			opacity: {
				path: "Opt",
				formatter: function(sOperator) {
					return sOperator === "BT" ? 1 : 0;
				}
			}
		});
		// let oValue2 = this._createControlForDataType(oVariableContext, oContext.getPath() + "/High", {
		// 	visible: {
		// 		path: "Opt",
		// 		formatter: function(sOperator) {
		// 			return sOperator === "BT";
		// 		}
		// 	}
		// });

		let oButton = new Button({
			icon: "sap-icon://sys-cancel",
			type: "Transparent",
			press: this.fireEvent.bind(this, "remove", {})
		});



		this.addAggregation("items", oName);
		this.addAggregation("items", oOperator);
		this.addAggregation("items", oValue1);
		this.addAggregation("items", oValue2);
		this.addAggregation("items", oButton);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return ConditionsRow;

});