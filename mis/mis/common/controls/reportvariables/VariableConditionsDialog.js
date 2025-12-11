sap.ui.define([
	"../library",
	"sap/ui/core/Element",
	"mis/common/controls/reportvariables/VariableDialog",
	"mis/common/controls/reportvariables/ConditionsRow",
	"sap/m/FlexBox",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants"
], function(
	library, Element, VariableDialog, ConditionsRow, FlexBox, JSONModel, Filter, FilterOperator, constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	let VariableConditionsDialog = VariableDialog.extend("mis.common.controls.reportvariables.VariableConditionsDialog", {
		metadata: {
			properties: {
				controlFactory: {
					type: "object",
					defaultValue: null
				}
			},
			aggregations: {
				includePanel: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				},
				excludePanel: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			}
		},

		renderer: "sap.m.DialogRenderer"

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////



	VariableConditionsDialog.prototype.onSavePressed = function(oEvent) {
		// Clean up empty conditions
		let oContext = this.getBindingContext("variable");
		let sPath = oContext.getPath() + "/QueryValues";
		let oModel = oContext.getModel();

		let aValues = oModel.getProperty(sPath);

		let aCleanedValues = [];
		for (let i = 0; i < aValues.length; i++) {
			if (aValues[i].Low !== "") {
				aCleanedValues.push(aValues[i]);
			}
		}

		oModel.setProperty(sPath, aCleanedValues);
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	VariableConditionsDialog.prototype.onRemove = function(oEvent) {
		let oContext = this.getBindingContext("variable");
		let oModel = oContext.getModel();

		let sPath = oEvent.getSource().getBindingContext().getPath();
		let iValueIndex = parseInt(sPath.substr(sPath.lastIndexOf("/") + 1), 10);

		if (iValueIndex >= 0) {
			let aValues = oModel.getProperty("QueryValues", oContext).slice(0);

			aValues.splice(iValueIndex, 1);

			oModel.setProperty("QueryValues", aValues, oContext, true);
			this._rerenderVariables();
		}
	};

	VariableConditionsDialog.prototype._onAdd = function(bInclude, oEvent) {
		let oContext = this.getBindingContext("variable");
		let oModel = oContext.getModel();

		let aValues = oModel.getProperty("QueryValues", oContext).slice(0);

		let mVariable = {
			VariableUID: oContext.getProperty("VariableUID"),
			Sign: bInclude ? "I" : "E",
			Opt: FilterOperator.EQ,
			Low: "",
			High: "",
			Object_Guid: oContext.getProperty("Object_Guid"),
			TemplateType: oContext.getProperty("TemplateType")
		};

		aValues.push(mVariable);
		oModel.setProperty("QueryValues", aValues, oContext, true);
		this._rerenderVariables();
	};

	VariableConditionsDialog.prototype.onAddExclude = function(oEvent) {
		this._onAdd(false, oEvent);
	};

	VariableConditionsDialog.prototype.onAddInclude = function(oEvent) {
		this._onAdd(true, oEvent);
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	VariableConditionsDialog.prototype._rerenderVariables = function() {
		setTimeout(function() {
			let oIncludePanel = sap.ui.getCore().byId(this.getId() + "-content--includePanel");
			let oExcludePanel = sap.ui.getCore().byId(this.getId() + "-content--excludePanel");

			oIncludePanel.rerender();
			oExcludePanel.rerender();
		}.bind(this), 0);
	};


	VariableConditionsDialog.prototype._refreshVariables = function() {
		this._switchContent("VariableDialogConditionsContent").then(function() {
			let oIncludePanel = sap.ui.getCore().byId(this.getId() + "-content--includePanel");
			let oExcludePanel = sap.ui.getCore().byId(this.getId() + "-content--excludePanel");


			// Make sure the child-controls in the aggregation get their value context in the default model and can 
			// also use the "variable" context to access the variable data.
			oIncludePanel.setBindingContext(this.getBindingContext("variable"));
			oExcludePanel.setBindingContext(this.getBindingContext("variable"));

			let oTemplate = new ConditionsRow({
				remove: this.onRemove.bind(this)
			});

			oIncludePanel.bindAggregation("content", {
				path: "QueryValues",
				template: oTemplate,
				filters: [new Filter({
					path: "Sign",
					operator: FilterOperator.EQ,
					value1: "I"
				})]
			});

			oExcludePanel.bindAggregation("content", {
				path: "QueryValues",
				template: oTemplate,
				filters: [new Filter({
					path: "Sign",
					operator: FilterOperator.EQ,
					value1: "E"
				})]
			});
		}.bind(this));
	};



	return VariableConditionsDialog;

});