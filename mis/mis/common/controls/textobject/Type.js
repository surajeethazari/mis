sap.ui.define([
	"./library", "./TypeValueHelpHierarchy", "./valuehelps/TypeValueHelpDialog"
], function(
	library, TypeValueHelpHierarchy, ValueHelpDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const Type = TypeValueHelpHierarchy.extend("mis.common.controls.textobject.Type", {
		renderer: "mis.common.controls.textobject.TypeValueHelpHierarchyRenderer"
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	Type.prototype.init = function() {
		TypeValueHelpHierarchy.prototype.init.apply(this, arguments);

		this.setTextName("Text");
		this.setKeyName("Text");
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////
	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	///////////////////////////////////////////// Overwritten Functions ////////////////////////////////////////////


	Type.prototype.onValueHelp = async function() {
		let oDialog = this.setAggregation("dialog");
		let oFilter = new sap.ui.model.Filter("CrtMode", sap.ui.model.FilterOperator.EQ, "C");
		if (oDialog) {
			oDialog = new ValueHelpDialog();
			this.setAggregation("dialog", oDialog);
		}

		try {
			const aEntities = await oDialog.show({
				title: "{i18n>assuranceselectType}",

				label1: "{i18n>assuranceRelationType}",
				text1: "{Text}",

				tokens: this.getEdit().getTokens(),
				keyName: "Text",
				textName: "Text",

				useGroupMode: true,
				groupProperty: "Text",
				enableSelectAll: false,
				selectionMode: "Single",
				rowBinding: {
					path: "/ActivityTypeVHSet",
					filters: oFilter,
					parameters: {
						numberOfExpandedLevels: 0,
						treeAnnotationProperties: {
							hierarchyLevelFor: "LevelID",
							hierarchyParentNodeFor: "ParentID",
							hierarchyNodeFor: "ID",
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

	return Type;

});