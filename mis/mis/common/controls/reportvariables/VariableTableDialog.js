sap.ui.define([
	"../library",
	"sap/ui/core/Element",
	"mis/common/controls/reportvariables/VariableDialog",
	"sap/m/FlexBox",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants"
], function(
	library, Element, VariableDialog, FlexBox, JSONModel, Filter, FilterOperator, constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	let VariableTableDialog = VariableDialog.extend("mis.common.controls.reportvariables.VariableTableDialog", {
		metadata: {
			properties: {
				multiSelect: {
					type: "boolean",
					defaultValue: false
				},
				valuePath: {
					type: "string",
					defaultValue: null
				}
			}
		},

		renderer: "sap.m.DialogRenderer"

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	VariableTableDialog.prototype.init = function() {
		VariableDialog.prototype.init.apply(this);

		this._bFillHigh = false;

		this._selectionModel = new JSONModel({
			selectedValues: [],
			valueObjects: {}
		});
		this.setModel(this._selectionModel, "selection");
	};

	VariableTableDialog.prototype.exit = function() {
		this._selectionModel.destroy();
	};

	VariableTableDialog.prototype.onSavePressed = function(oEvent) {
		this._transferTableSelection();
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	VariableTableDialog.prototype.getActiveTable = function() {
		return sap.ui.getCore().byId(this.getId() + "-content--valueHelpTable");
	};


	VariableTableDialog.prototype._refreshVariables = function() {
		this._switchContent("VariableDialogTableContent").then(function() {
			let oTable = sap.ui.getCore().byId(this.getId() + "-content--valueHelpTable");
			oTable.setSelectionMode(this.getMultiSelect() ? sap.ui.table.SelectionMode.MultiToggle : sap.ui.table
				.SelectionMode.Single);
			oTable.setSelectionBehavior("Row");
			oTable.attachRowSelectionChange(this.onSelectionChange.bind(this));
			this._bindTable();

			let oSelection = sap.ui.getCore().byId(this.getId() + "-content--valueHelpSelection");
			oSelection.setVisible(this.getMultiSelect());

			this._initializeSelection();
		}.bind(this));
	};


	VariableTableDialog.prototype.onSelectionChange = function(oEvent) {
		if (!oEvent.getParameter("userInteraction")) {
			return;
		}

		let oContext = oEvent.getParameter("rowContext");
		let sValue = oContext.getProperty("Value");
		let sPopertyValue = sValue.split("/").join("||"); // Slash in Value cannot be stored in model

		let oVariableContext = this.getBindingContext("variable");
		let mVariable = oVariableContext.getObject();


		let aSelected = this._selectionModel.getProperty("/selectedValues");

		let iPos = aSelected.indexOf(sValue);
		if (iPos === -1) {
			// New selection entry
			aSelected.push(sValue);
			this._selectionModel.setProperty("/valueObjects/" + sPopertyValue, {
				VariableUID: mVariable.VariableUID,
				Low: oContext.getProperty("Value"),
				Opt: FilterOperator.EQ,
				Sign: "I",
				High: this._bFillHigh ? oContext.getProperty("HierarchyHighName") : "",
				Object_Guid: mVariable.Object_Guid,
				TemplateType: mVariable.TemplateType
			});
		} else {
			// Removed selection entry
			aSelected.splice(iPos, 1);
		}

		this._selectionModel.setProperty("/selectedValues", aSelected);
	};


	VariableTableDialog.prototype.onTokenDeletion = function(oEvent) {
		let oToken = oEvent.getSource();
		let sValue = oToken.getBindingContext("selection").getProperty("");

		// The token gets destroyed by the Tokenizer, which of course messes with the binding.
		let aSelected = this._selectionModel.getProperty("/selectedValues");
		aSelected.splice(aSelected.indexOf(sValue), 1);
		// Evil hack: Manipulating the data inside the model without triggering an update.
		// There should be: this._selectionModel.setProperty("/selectedValues", aSelected);
		this._updateSelectionNow(true);
	};


	VariableTableDialog.prototype._bindTable = function() {
		let oTable = this.getActiveTable();

		oTable.setBusyIndicatorDelay(300);

		let aFilters = this._getDefaultFilters();
		if (this._searchFilter) {
			aFilters = aFilters.concat(this._searchFilter);
		}


		oTable.bindRows({
			path: "odata>/QueryValuesVHSet",
			filters: aFilters
		});
		oTable.setBusy(true);

		// Update must betriggered when the data is available in the table
		let oRowBinding = oTable.getBinding("rows");
		if (oRowBinding) {
			oRowBinding.attachChange(this._updateSelection.bind(this));

			if (oRowBinding.getLength() > 0) {
				this._updateSelection();
			}
		}
		oTable.attachFirstVisibleRowChanged(this._updateSelection.bind(this));
	};

	VariableTableDialog.prototype._initializeSelection = function() {
		// Initialize from model values
		let bMulti = this.getMultiSelect();
		let aSelected = this._selectionModel.getProperty("/selectedValues");
		if (bMulti) {
			let aValues = this.getBindingContext("variable").getProperty("QueryValues");
			if (Array.isArray(aValues)) {
				aSelected = aValues.map(function(mValue) {
					let sPopertyValue = mValue.Low.split("/").join("||"); // Slash in Value cannot be stored in model
					this._selectionModel.setProperty("/valueObjects/" + sPopertyValue, mValue);
					return mValue.Low;
				}.bind(this));
			}
		} else {
			let vValue = this.getBindingContext().getProperty("Low");
			aSelected = vValue ? [vValue] : [];
		}
		this._selectionModel.setProperty("/selectedValues", aSelected);
	};

	VariableTableDialog.prototype._updateSelection = function(oEvent) {
		clearTimeout(this._updateSelectionTimeout);

		if (oEvent && oEvent.getParameter("reason") === sap.ui.model.ChangeReason.Expand) {
			return;
		}

		this._updateSelectionTimeout = setTimeout(this._updateSelectionNow.bind(this),
			250); // Timeout so this does not happen on every scroll
	};


	VariableTableDialog.prototype._updateSelectionNow = function(bClear) {
		let oTable = this.getActiveTable();
		if (!oTable) {
			return;
		}

		if (!oTable.getVisible()) {
			oTable = sap.ui.getCore().byId(this.getId() + "-content--valueHelpTreeTable");
			if (!oTable) {
				return;
			}
		}

		oTable.setBusy(false);

		let aRows = oTable.getRows();
		if (!aRows) {
			return;
		}

		if (bClear) {
			oTable.clearSelection();
		}

		let bMulti = this.getMultiSelect();
		let aSelected = this._selectionModel.getProperty("/selectedValues");


		// let bCleared = false;
		for (let i = 0; i < aRows.length; i++) {
			let oContext = oTable.getContextByIndex(i);
			//let oContext = aRows[i].getBindingContext("vh") || aRows[i].getBindingContext("odata");
			if (!oContext) {
				// Not all rows are used...
				break;
			}

			if (aSelected.indexOf(oContext.getProperty("Value")) > -1) {
				let iIndex = aRows[i].getIndex();
				oTable.addSelectionInterval(iIndex, iIndex);
				if (!bMulti) {
					break;
				}
			}
		}
	};

	VariableTableDialog.prototype._transferTableSelection = function(bFillHigh) {
		let oVariableContext = this.getBindingContext("variable");
		let oValueContext = this.getBindingContext();
		let mVariable = oVariableContext.getObject();

		let sPath = oVariableContext.getPath();
		let oModel = oVariableContext.getModel();

		let sVariableMode = this.getParent().getMode();


		function fnSetValueProperty(sProperty, sValue, sValuePath) {
			let sModelPath = "";

			let aParts = sValuePath.split(">");
			if (aParts.length > 1) {
				// Model Name in path can be ignored since all three models should point to the same model instance
				// The only difference between the models are the paths set in the contexts
				sModelPath = aParts[1];
			} else {
				sModelPath = aParts[0];
			}

			if (sVariableMode === "values") {
				sModelPath = oValueContext.getPath() + "/" + sValuePath;
			} else if (sValuePath && sVariableMode === "value") {
				sModelPath = sPath + "/" + sModelPath;
			} else if (sValuePath) {
				sModelPath = oValueContext.getPath() + "/" + sProperty;
			} else {
				sModelPath = sPath + "/QueryValues/0/" + sProperty;

				if (!oModel.getProperty(sPath + "/QueryValues/0")) {
					oModel.setProperty(sPath + "/QueryValues/", [{
						VariableUID: mVariable.VariableUID,
						Opt: FilterOperator.EQ,
						Sign: "I",
						Object_Guid: mVariable.Object_Guid,
						TemplateType: mVariable.TemplateType
					}]);
				}
			}

			// hack to reset if user select same value as of parent
			oModel.setProperty(sModelPath, "", true);
			oModel.setProperty(sModelPath, sValue);
		}


		let aValues = this._selectionModel.getProperty("/selectedValues").map(function(sValue) {
			let sPopertyValue = sValue.split("/").join("||"); // Slash in Value cannot be stored in model
			return this._selectionModel.getProperty("/valueObjects/" + sPopertyValue);
		}.bind(this)).filter(function(vValue) {
			return vValue !== undefined;
		});

		if (this.getMultiSelect()) {
			oModel.setProperty(sPath + "/QueryValues", aValues);
		} else {
			let sValuePath = this.getValuePath();
			if (aValues.length > 0) {
				fnSetValueProperty("Low", aValues[0].Low, sValuePath);

				if (this._bFillHigh) {
					fnSetValueProperty("High", aValues[0].High, sValuePath);
				}
			} else {
				fnSetValueProperty("Low", "", sValuePath);
				if (this._bFillHigh) {
					fnSetValueProperty("High", "", sValuePath);
				}
			}
		}


	};

	VariableTableDialog.prototype.onSearchInTable = function(oEvent) {
		let sQuery = sap.ui.getCore().byId(this.getId() + "-content--valueHelpSearchfield").getValue();

		this._searchFilter = new Filter({
			path: "Value",
			operator: FilterOperator.Contains,
			value1: sQuery
		});

		this._bindTable();
	};


	return VariableTableDialog;

});