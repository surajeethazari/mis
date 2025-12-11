sap.ui.define(["./library", "sap/m/List"], function(library, List) {
	"use strict";

	/**
	 * This Control is only needed because neither the ViewSettingsListItem nor the StandardListItemn render customdata to the
	 * DOM. So in order to get the level information into the UI, we need to render it ourselves...
	 */

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let LevelList = List.extend("mis.common.controls.LevelList", {
		metadata: {
			properties: {
				autoselectSublevel: {
					type: "boolean",
					defaultValue: false
				},
				autoDeselectSublevel: {
					type: "boolean",
					defaultValue: false
				}
			},
			events: {
				change: {} // Notify the QuickEditTable that the filter value changes
			}
		},

		renderer: "sap.m.ListRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	LevelList.prototype.init = function() {
		List.prototype.init.apply(this, arguments);
		this._selectedKeys = [];

		this.setIncludeItemInSelection(true);
		this.setMode("MultiSelect");

		this.attachEvent("updateFinished", oEvent => {
			this.getItems().forEach(oListItem => {
				if (this._selectedKeys.indexOf("(" + oListItem.getParentKey() + "." + oListItem.getKey() + ")") > -1) {
					oListItem.setSelected(true);
				} else {
					oListItem.setSelected(false);
				}
			});
		});

		this.attachEvent("selectionChange", oEvent => {
			this._selectSublevels(oEvent);
			this.fireEvent("change", oEvent.getParameters());
		});
	};




	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	LevelList.prototype.setFilterOperator = function(sOperator) {
		// Ignored. Always EQ.
		this.fireEvent("change", {});
		return this;
	};

	LevelList.prototype.setFilterValues = function(vValue1, vValue2) {
		// vValue2 is always ignored
		this.fireEvent("change", {});
		return this;
	};


	LevelList.prototype.getFilterAnd = function() {
		return false;
	};

	LevelList.prototype.getFilterOperator = function() {
		return sap.ui.model.FilterOperator.EQ;
	};

	LevelList.prototype.getFilterValues = function(sProperty) {
		if (sProperty === "ActivityFilterFunctionAreaID" || sProperty === "FindingFilterFunctionAreaID" ||
			sProperty === "FindingFilter/FindingFunctionArea" || sProperty === "FilterFunctionAreaID" ||
			sProperty === "FindingFilter/FindingRiskCategory" || sProperty === "ProcessAreaID" ||
			sProperty === "FilterProcessAreaID" || sProperty === "RiskCategoryID" || sProperty === "FilterRiskCategoryID") {
			return this.getSelectedItems().map(function(oItem) {
				// vValue2 is always ignored for EQ filter
				return ["(" + oItem.getParentKey() + "." + oItem.getKey() + ")", undefined];
			});
		} else {
			return this.getSelectedItems().map(function(oItem) {
				// vValue2 is always ignored for EQ filter
				return [oItem.getKey(), undefined];
			});
		}
	};



	LevelList.prototype.addSelection = function(sKey) {
		this._selectedKeys.push(sKey);
	};

	LevelList.prototype.resetSelection = function() {
		this._selectedKeys = [];
		this.removeSelections(true);
	};

	LevelList.prototype.refreshSelection = function() {
		this.getItems().forEach(oListItem => {
			if (this._selectedKeys.indexOf("(" + oListItem.getParentKey() + "." + oListItem.getKey() + ")") > -1) {
				oListItem.setSelected(true);
			} else {
				oListItem.setSelected(false);
			}
		});
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	LevelList.prototype._selectSublevels = function(oEvent) {
		const oItem = oEvent.getParameter("listItem");
		const sKey = oItem.getKey();

		if (!this.getAutoselectSublevel()) {
			// Auto-selection disabled
			return;
		}

		if (!oEvent.getParameter("selected") && this.getAutoDeselectSublevel()) {
			// Deselect all Items that are the child of the one de-selected by the user
			this.getItems().forEach(oListItem => {
				if (oListItem.getParentKey() === sKey) {
					oListItem.setSelected(false);
				}
			});
			return;
		}

		if (oEvent.getParameter("selectAll")) {
			// Auto-selection unnecessary
			return;
		}

		// Select all Items that are the child of the one selected by the user
		this.getItems().forEach(oListItem => {
			if (oListItem.getParentKey() === sKey) {
				oListItem.setSelected(true);
			}
		});

	};


	return LevelList;

});