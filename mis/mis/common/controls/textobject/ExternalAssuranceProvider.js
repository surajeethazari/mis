sap.ui.define([
	"./library", "./ValueHelpHierarchy", "./valuehelps/ValueHelpTreeDialog"
], function(
	library, ValueHelpHierarchy, ValueHelpTreeDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const ExternalAssuranceProvider = ValueHelpHierarchy.extend("mis.common.controls.textobject.ExternalAssuranceProvider", {
		renderer: "mis.common.controls.textobject.ValueHelpHierarchyRenderer"
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	ExternalAssuranceProvider.prototype.init = function() {
		ValueHelpHierarchy.prototype.init.apply(this, arguments);

		this.setTextName("ExtAssuranceProviderID");
		this.setKeyName("ExtAssuranceProviderID");
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////
	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	///////////////////////////////////////////// Overwritten Functions ////////////////////////////////////////////


	ExternalAssuranceProvider.prototype.onValueHelp = async function() {
		let oDialog = this.setAggregation("dialog");
		if (oDialog) {
			oDialog = new ValueHelpTreeDialog();
			this.setAggregation("dialog", oDialog);
		}

		try {
			const aEntities = await oDialog.show({
				title: "{i18n>assuranceExternalAssuranceProviderVHDialogTitle}",

				label1: "{i18n>assuranceExternalAssuranceProviderHierarchy}",
				text1: "{ExtAssuranceHierarchy}",

				label2: "{i18n>assuranceExternalAssuranceProvider}",
				text2: "{ExtAssuranceProvider}",

				tokens: this.getEdit().getTokens(),
				keyName: "ExtAssuranceProviderID",
				textName: "ExtAssuranceProviderID",

				useGroupMode: true,
				groupProperty: "ExtAssuranceHierarchy",
				enableSelectAll: false,
				rowBinding: {
					path: "/ExtAssuranceProviderVHSet",
					parameters: {
						numberOfExpandedLevels: 0,
						treeAnnotationProperties: {
							hierarchyLevelFor: "Level",
							hierarchyParentNodeFor: "ParentID",
							hierarchyNodeFor: "ExtAssuranceHierarchy",
							hierarchyDrillStateFor: "Drillstate"
						}
					}
				}
			});

			// OK pressed
			this.setValue(aEntities);
		} catch (ex) {
			// Cancel pressed, ignore
		}

	};

	return ExternalAssuranceProvider;

});