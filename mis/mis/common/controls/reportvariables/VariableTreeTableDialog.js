sap.ui.define([
	"../library",
	"sap/ui/core/Element",
	"mis/common/controls/reportvariables/VariableTableDialog",
	"sap/m/FlexBox",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants"
], function(
	library, Element, VariableTableDialog, FlexBox, JSONModel, Filter, FilterOperator, constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	let VariableTreeTableDialog = VariableTableDialog.extend("mis.common.controls.reportvariables.VariableTreeTableDialog", {
		renderer: "sap.m.DialogRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	VariableTreeTableDialog.prototype.init = function() {
		VariableTableDialog.prototype.init.apply(this);
		this._bFillHigh = true;
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	VariableTableDialog.prototype.getActiveTable = function() {
		let oSearchTable = sap.ui.getCore().byId(this.getId() + "-content--valueHelpTable");
		let oTable = sap.ui.getCore().byId(this.getId() + "-content--valueHelpTreeTable");

		let oCurrentTable = oTable;
		if (oSearchTable.getVisible()) {
			// Currently in search mode
			oCurrentTable = oSearchTable;
		}

		return oCurrentTable;
	};


	VariableTreeTableDialog.prototype._refreshVariables = function() {
		this._switchContent("VariableDialogTreeTableContent").then(function() {
			let oSearchTable = sap.ui.getCore().byId(this.getId() + "-content--valueHelpTable");
			oSearchTable.setVisible(false);
			oSearchTable.setSelectionMode(this.getMultiSelect() ? sap.ui.table.SelectionMode.MultiToggle : sap.ui.table
				.SelectionMode.Single);
			oSearchTable.setSelectionBehavior("Row");
			oSearchTable.attachRowSelectionChange(this.onSelectionChange.bind(this));

			let oTable = sap.ui.getCore().byId(this.getId() + "-content--valueHelpTreeTable");
			oTable.setVisible(true);
			oTable.setSelectionMode(this.getMultiSelect() ? sap.ui.table.SelectionMode.MultiToggle : sap.ui.table
				.SelectionMode.Single);
			oTable.setSelectionBehavior("Row");
			oTable.attachRowSelectionChange(this.onSelectionChange.bind(this));

			oTable.attachToggleOpenState(function() {
				let oBinding = oTable.getBinding("rows");
				if (!oBinding) {
					return;
				}

				oBinding.attachEventOnce("dataRequested", function(oEvent) {
					oTable.setBusy(true);
					oBinding.attachEventOnce("dataReceived", function() {
						oTable.setBusy(false);
					});
				});
			});

			this._bindTable();

			let oSelection = sap.ui.getCore().byId(this.getId() + "-content--valueHelpSelection");
			oSelection.setVisible(this.getMultiSelect());

			this._initializeSelection();

		}.bind(this));
	};

	VariableTreeTableDialog.prototype._bindTable = function() {
		let aFilters = this._getDefaultFilters();

		// let oBinding = oTable.getBinding("rows");
		if (this._searchFilter) {
			aFilters = aFilters.concat(this._searchFilter);
		}

		let oTable = sap.ui.getCore().byId(this.getId() + "-content--valueHelpTreeTable");

		oTable.bindRows({
			path: "odata>/QueryValuesVHSet",
			filters: aFilters,
			parameters: {
				numberOfExpandedLevels: 0,
				treeAnnotationProperties: {
					hierarchyLevelFor: "HierarchyLevel",
					hierarchyParentNodeFor: "ParentSID",
					hierarchyNodeFor: "SID",
					hierarchyDrillStateFor: "DrillDownState",
					hierarchyNodeDescendantCountFor: ""
				}
			}
		});

		oTable.setBusy(true);


		// Update must betriggered when the data is available in the table
		let oRowBinding = oTable.getBinding("rows");
		if (oRowBinding) {
			oRowBinding.attachChange(this._updateSelection.bind(this));
		}
	};

	VariableTreeTableDialog.prototype._bindSearchTable = function() {
		VariableTableDialog.prototype._bindTable.apply(this);
	};

	VariableTreeTableDialog.prototype.onSearchInTable = function(oEvent) {
		let sQuery = sap.ui.getCore().byId(this.getId() + "-content--valueHelpSearchfield").getValue();
		let oSearchTable = sap.ui.getCore().byId(this.getId() + "-content--valueHelpTable");
		let oTable = sap.ui.getCore().byId(this.getId() + "-content--valueHelpTreeTable");
		let bSearch = sQuery.length > 0;

		oSearchTable.setVisible(bSearch);
		oTable.setVisible(!bSearch);

		if (bSearch) {
			this._searchFilter = new Filter({
				path: "Value",
				operator: FilterOperator.Contains,
				value1: sQuery
			});
			this._bindSearchTable();
		} else {
			this._searchFilter = null;
			this._bindTable();
		}
	};

	return VariableTreeTableDialog;

});