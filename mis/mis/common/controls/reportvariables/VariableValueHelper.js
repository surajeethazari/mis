sap.ui.define([
		"../library", "sap/ui/model/Filter", "sap/ui/model/FilterOperator", "mis/common/constants/constants"
	],
	function(
		library, Filter, FilterOperator, constants
	) {
		"use strict";

		/////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////
		/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

		/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

		let VariableValueHelper = {
			getDefaultFilters: function(oControlContext) {
				let oContext = oControlContext.getBindingContext("variable");
				let oAllContext = oControlContext.getBindingContext("allVariables");


				let aFilters = [new Filter({
					path: "VarRefUID",
					operator: FilterOperator.EQ,
					value1: oContext.getProperty("VariableUID")
				})];

				let sQueryRefUID = oContext.getProperty("QueryRefUID");
				if (sQueryRefUID) {
					aFilters.push(new Filter({
						path: "QueryRefUID",
						operator: FilterOperator.EQ,
						value1: sQueryRefUID
					}));
				}

				aFilters.push(new Filter({
					path: "ReportTechnologyID",
					operator: FilterOperator.EQ,
					value1: oContext.getProperty("ReportTechnologyID") || oAllContext.getProperty(
						"ReportTechnologyID")
				}));
				aFilters.push(new Filter({
					path: "ReportID",
					operator: FilterOperator.EQ,
					value1: oContext.getProperty("ReportID") || oAllContext.getProperty("ReportID")
				}));

				let sDependsOn = oContext.getProperty("DependsOnVariable");
				if (sDependsOn) {
					let mAllVariables = oAllContext.getProperty("");
					let aAllVariables = [];
					for (let sKey in mAllVariables) {
						aAllVariables.push(mAllVariables[sKey]);
					}

					VariableValueHelper._addDependingValueHelpFilters(aAllVariables, sDependsOn, /* ref: */ aFilters);
				}


				return aFilters;
			},


			_addDependingValueHelpFilters: function(aAllVariables, sDependsOn, aFilters) {
				if (!sDependsOn) {
					return;
				}

				let aFilterValues = [];

				aAllVariables.forEach(function(mVariable) {
					if (mVariable && mVariable.VariableID === sDependsOn) {
						aFilterValues.push(mVariable.VariableID + "=" + this._createFilterValue(mVariable));
					}
				}.bind(this));
				if (aFilterValues.length > 0) {
					aFilters.push(new Filter({
						path: "DependsOn",
						operator: FilterOperator.EQ,
						value1: aFilterValues.join("&")
					}));
				}
			},

			_createFilterValue: function(mVariable) {
				return mVariable.QueryValues.map(function(mValue) {
					let sReturn;
					switch (mVariable.SelectionType) {
						case "P":
						case "M":
							sReturn = mValue.Low;
							break;

						case "I":
							// Format: "VALUELOW-VALUEHIGH"
							sReturn = mValue.Low + "-" + mValue.High;
							break;

						case "S":
							// Format: "SIGN:OPERATOR:VALUELOW[-VALUEHIGH]"
							sReturn = mValue.Sign + ":" + mValue.Opt + ":" + mValue.Low + (mValue.Opt === "BT" ? "-" +
								mValue.High : "");
							break;

					}
					return sReturn;
				}).join(",");

			}

		};


		return VariableValueHelper;

	});