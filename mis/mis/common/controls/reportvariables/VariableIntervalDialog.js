sap.ui.define([
	"../library",
	"mis/common/controls/reportvariables/ReportVariable",
	"mis/common/controls/reportvariables/VariableDialog",
	"sap/m/DatePicker",
	"sap/m/HBox",
	"sap/m/Input",
	"sap/m/MaskInput",
	"sap/m/Text",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants"
], function(
	library, ReportVariable, VariableDialog, DatePicker, HBox, Input, MaskInput, Text, Filter, FilterOperator, constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	let VariableIntervalDialog = VariableDialog.extend("mis.common.controls.reportvariables.VariableIntervalDialog", {
		metadata: {
			properties: {
				multiSelect: {
					type: "boolean",
					defaultValue: false
				}
			}
		},

		renderer: "sap.m.DialogRenderer"

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	VariableIntervalDialog.prototype.init = function() {
		VariableDialog.prototype.init.apply(this, arguments);
		this.setContentHeight("6.5rem");
		this.setContentWidth("40rem");
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////



	VariableIntervalDialog.prototype._refreshVariables = function() {
		this._exchangeContent(this._createIntervalControl());
	};

	VariableIntervalDialog.prototype._createIntervalControl = function() {
		// let oVariableContext = this.getBindingContext();

		let oBetween = new Text({
			textAlign: "Center",
			text: "\u2014" // &mdash;
		});
		oBetween.addStyleClass("misVariablesBetweenSpacer");

		let oControl = new HBox({
			justifyContent: "SpaceBetween",
			items: [
				new ReportVariable({
					mode: "value",
					valuePath: "variable>QueryValues/0/Low"
				}),
				oBetween,
				new ReportVariable({
					mode: "value",
					valuePath: "variable>QueryValues/0/High"
				})
				// this._createControlForDataType(oVariableContext, "QueryValues/0/Low"),
				// oBetween,
				// this._createControlForDataType(oVariableContext, "QueryValues/0/High")
			]
		});
		oControl.addStyleClass("misVariablesInterval");

		return oControl;
	};


	return VariableIntervalDialog;

});