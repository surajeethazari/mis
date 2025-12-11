sap.ui.define([
	"./library", "./ValueHelpHierarchy", "./valuehelps/ValueHelpTreeDialog"
], function(
	library, ValueHelpHierarchy, ValueHelpTreeDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const FunctionAreaMulti = ValueHelpHierarchy.extend("mis.common.controls.textobject.FunctionAreaMulti", {
		renderer: "mis.common.controls.textobject.ValueHelpHierarchyRenderer"
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	FunctionAreaMulti.prototype.init = function() {
		ValueHelpHierarchy.prototype.init.apply(this, arguments);
		this.addStyleClass("misProcessAreaMulti");

		this.setTextName("ShortName");
		this.setKeyName("FunctionAreaID");
	};


	FunctionAreaMulti.prototype.getSaveData = function() {
		return {

			FunctionAreas: this.getValue()

		};
	};
	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////
	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	///////////////////////////////////////////// Overwritten Functions ////////////////////////////////////////////


	FunctionAreaMulti.prototype.onValueHelp = async function() {
		let oDialog = this.setAggregation("dialog");
		let oFilter = new sap.ui.model.Filter("CrtMode", sap.ui.model.FilterOperator.EQ, "C");
		let iHeirarchy = window.location.href.includes("newactivity") ? 0 : 2;
		if (oDialog) {
			oDialog = new ValueHelpTreeDialog();
			this.setAggregation("dialog", oDialog);
		}
		let oEdit = this.getEdit();
		let oCurrentTokens = oEdit.getTokens();
		let aRemoveTokens = [];
		for (var j in oCurrentTokens) {
			if (oCurrentTokens[j].getCustomData()[0].getProperty("value").IsObsolete) {
				aRemoveTokens.push(j);
			}
		}
		for (var i = aRemoveTokens.length - 1; i >= 0; i--) {
			oCurrentTokens.splice(aRemoveTokens[i], 1);
		}
		try {
			const aEntities = await oDialog.show({
				title: "{i18n>assuranceFunctionAreaVHDialogTitle}",

				label1: "{i18n>assuranceFunctionAreaHierarchy}",
				text1: "{ShortName}",

				label2: "{i18n>assuranceFunctionArea}",
				text2: "{FunctionArea}",

				tokens: oCurrentTokens,
				keyName: "FunctionAreaID",
				textName: "ShortName",


				rowBinding: {
					path: "/FunctionAreaVHSet",
					filters: oFilter,
					parameters: {
						numberOfExpandedLevels: 0,
						treeAnnotationProperties: {
							hierarchyLevelFor: "Level",
							hierarchyParentNodeFor: "ParentID",
							hierarchyNodeFor: "FunctionAreaID",
							hierarchyDrillStateFor: "DrillState"
						}
					}
				}
			});

			// OK pressed
			this.setValue(aEntities);
			this.setValueState(sap.ui.core.ValueState.None);
		} catch (ex) {
			// Cancel pressed, ignore
		}

	};

	return FunctionAreaMulti;

});