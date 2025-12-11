sap.ui.define([
	"../library",
	"sap/ui/core/Control",
	"sap/ui/core/ListItem",
	"sap/ui/model/Context",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/PropertyBinding",
	"sap/ui/model/json/JSONModel",
	"sap/m/Input",
	"sap/m/Select",
	"sap/m/MultiInput",
	"sap/m/Token",
	"sap/m/DatePicker",
	"sap/m/MaskInput",
	"sap/m/Text",
	"sap/base/Log",
	"sap/m/ComboBox",
	"mis/common/models/ODataHelper",
	"mis/common/constants/constants",
	"./VariableValueHelper",
	"./types/Date", // Loaded here so it can be used for "DAT variables"
	"mis/common/util/MISDevice"
], function(
	library, Control, ListItem, Context, FilterOperator, PropertyBinding, JSONModel, Input, Select, MultiInput, Token,
	DatePicker, MaskInput, Text, Log, ComboBox, ODataHelper, constants, VariableValueHelper, DateType, MISDevice
) {
	"use strict";



	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	function fnFormatSelectionToken(sLow, sHigh, sSign, sOpt) {
		if (
			(sLow === null && sHigh === null && sSign === null && sOpt === null) ||
			(sLow === undefined && sHigh === undefined && sSign === undefined && sOpt === undefined)
		) {
			return "?";
		}

		let sText = mSignSymbols[sSign] ? mSignSymbols[sSign] : "INVALID";

		switch (sOpt) {
			case FilterOperator.EQ:
			case FilterOperator.GT:
			case FilterOperator.GE:
			case FilterOperator.LT:
			case FilterOperator.LE:
				sText += mOperatorSymbols[sOpt] + " " + sLow;
				break;

			case FilterOperator.BT:
				sText += sLow + " - " + sHigh;
				break;

			case "CP":
				sText += sLow;
				break;

			default:
				Log.error("Unknown Value Operator for Report Variable: \"" + sOpt + "\"");
				sText = "INVALID";
				break;
		}

		return sText;
	}


	/////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////

	let mOperatorSymbols = {};
	mOperatorSymbols["CP"] = "contains";
	mOperatorSymbols[FilterOperator.BT] = "-";
	mOperatorSymbols[FilterOperator.EQ] = "=";
	mOperatorSymbols[FilterOperator.GT] = ">";
	mOperatorSymbols[FilterOperator.GE] = "\u2265";
	mOperatorSymbols[FilterOperator.LT] = "<";
	mOperatorSymbols[FilterOperator.LE] = "\u2264";

	let mOperators = {};
	mOperators["CP"] = "contains";
	mOperators[FilterOperator.BT] = "between";
	mOperators[FilterOperator.EQ] = "equals";
	mOperators[FilterOperator.GT] = "greater than";
	mOperators[FilterOperator.GE] = "greater or equals";
	mOperators[FilterOperator.LT] = "lower than";
	mOperators[FilterOperator.LE] = "lower or equals";


	let mSignSymbols = {
		"I": "Include: ",
		"E": "Exclude: "
	};

	let mDataTypes = {
		"DEC": {
			name: "Calculation/Amount",
			controlOptions: {
				placeholder: "Please enter a decimal value"
			}
		},
		"INT4": {
			name: "Integer",
			controlOptions: {
				placeholder: "Please enter an integer value"
			}
		},
		"UNIT": {
			name: "Unit",
			controlOptions: {
				placeholder: "Please enter a unit"
			}
		},
		"FLTP": {
			name: "Float",
			controlOptions: {
				placeholder: "Please enter a floating point value"
			}
		},
		"NUMC": {
			name: "Number",
			controlOptions: {
				placeholder: "Please enter a number"
			}
		},
		"QUAN": {
			name: "Quantity",
			controlOptions: {
				placeholder: "Please enter a quantity"
			}
		},


		"CURR": {
			name: "Currency",
			controlOptions: {
				placeholder: "Please enter a currency"
			}
		},
		"CUKY": {
			name: "Currency key",
			controlOptions: {
				placeholder: "Please enter a currency key"
			}
		},


		"CHAR": {
			name: "String",
			controlOptions: {
				placeholder: "Please enter a string"
			}
		},
		"LCHR": {
			name: "String",
			controlOptions: {
				placeholder: "Please enter a string"
			}
		},
		"STRING": {
			name: "String",
			controlOptions: {
				placeholder: "Please enter a string"
			}
		},


		"DATS": {
			name: "Date",
			control: DatePicker,
			controlOptions: {
				valueFormat: "yyyy-MM-dd"
			}
		},
		"ACCP": {
			name: "Account Period (Date)",
			control: DatePicker,
			controlOptions: {
				valueFormat: "yyyy-MM-dd",
				placeholder: "Please enter an account period"
			}
		},
		"TIMS": {
			name: "Time (HHMMSS)",
			control: MaskInput,
			controlOptions: {
				mask: "__:__:__",
				placeholderSymbol: "-",
				placeholder: "Enter Time"
			}
		}
	};



	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let ReportVariable = Control.extend("mis.common.controls.reportvariables.ReportVariable", {
		metadata: {
			properties: {
				editable: {
					type: "boolean",
					defaultValue: true
				},
				mode: {
					// "variable" means that this control is used to show a variable with all its values, while "value"
					// means that the control is only used to display/edit a single value of a variable
					type: "string",
					defaultValue: "variable" // can be "variable", "values" or "value"
				},
				dataSource: {
					// Can be "variable" or "default", in case "variable" is used, no data will be manipulated, in case
					// "default" is chosen the data from the default model will be copied into the variable model
					type: "string",
					defaultValue: "variable"
				},
				valuePath: { // Only relevant if mode is set to "values" or "value"
					type: "string",
					defaultValue: "Low"
				},
				copyData: {
					// If set to true, the data for this variable will be copied to a separate location so the
					// "original" will not be changed when editing
					type: "boolean",
					defaultValue: false
				},
				opacity: {
					type: "float",
					defaultValue: 1
				}
			},
			aggregations: {
				_valueControl: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				},
				_disabledControl: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				},
				_selectionControl: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				},
				dialog: {
					type: "sap.ui.core.Control",
					multiple: false
				}
			},
			events: {
				statusChange: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				let sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misVariable");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.addStyle("opacity", oControl.getOpacity());
				oRm.addStyle("display", "flex");
				oRm.addStyle("flex-direction", "row");
				oRm.addStyle("justify-content", "start");
				oRm.addStyle("align-items", "center");
				oRm.writeStyles();
				oRm.write(">");

				let oValueControl = oControl._getValueControl();
				if (oControl._showDisabledControl) {
					oValueControl = oControl.getAggregation("_disabledControl");
				}

				if (oValueControl) {
					if (oControl.getEditable()) {
						oRm.renderControl(oControl.getAggregation("_selectionControl"));
					}
					oRm.renderControl(oValueControl);
				} else {
					// TODO: Remove when it works
					oRm.write("No Data");
				}

				oRm.write("</div>");
			}

		}
	});

	/////////////////////////////////////////////// Static Functions ///////////////////////////////////////////////

	let rVariableKey = /^.*QueryVariablesSet\(([^\)]+)\).*$/; // Only create/compile regex once
	ReportVariable.calculateVariableKey = function(mVariable) {
		if (!mVariable || !mVariable.__metadata || !mVariable.__metadata.id) {
			return null;
		}

		return mVariable.__metadata.id.replace(rVariableKey, "$1");
	};

	let _oVariablesModel;
	ReportVariable.getVariablesModel = function() {
		if (!_oVariablesModel) {
			_oVariablesModel = new JSONModel({
				variables: {},
				variableCopies: {}
			});
		}
		return _oVariablesModel;
	};

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ReportVariable.prototype.init = function() {
		this._variableKey = null;
		this._watcherBinding = null;
		this._showDisabledControl = false;

		this._stateModel = new JSONModel({
			editable: false
		});
		this.setModel(this._stateModel, "state");

		this.setAggregation("_disabledControl", this._createDisabledControl());
		this.setAggregation("_selectionControl", this._createSelectionControl());

	};

	ReportVariable.prototype._getValueControl = function() {
		let oControl;

		let oContext = this.getBindingContext("variable");
		let bDisableModification = true;
		let bIsNotUsingSystemDefault = false;
		this._showDisabledControl = true;

		if (oContext) {
			let mVariable = oContext.getObject();
			bIsNotUsingSystemDefault = mVariable.DefaultType !== "1";

			//copy the default fields into the normal field to display the system defaults.
			//the normal fields (LOW, HIGH, ...) are not filled by the backend
			if (mVariable.DefaultType === "1") {
				if (Array.isArray(mVariable.QueryDefaultValues)) {
					mVariable.QueryValues = mVariable.QueryDefaultValues.slice(0);
				} else {
					mVariable.QueryValues = [];
				}

				if (mVariable.QueryValues.length > 0) {
					//make sure we get a new control that binds to the now filled fields
					oControl = this.getAggregation("_valueControl");
					if (oControl) {
						oControl.destroy();
						this.setAggregation("_valueControl", null);
					}
				}
			}

			this._showDisabledControl = oContext.getProperty("IsPeriodVariable");
			bDisableModification = oContext.getProperty("DisableModification");

			this.getAggregation("_disabledControl").setValue(
				oContext.getProperty("IsPeriodVariable") ? "PERIOD VARIABLE" : ""
			);

			let oModel = oContext.getModel();
			// Make sure we are attached to this specific model
			if (this._watcherBinding) {
				this._watcherBinding.destroy();
			}
			this._watcherBinding = new PropertyBinding(oModel, "", oContext);
			this._watcherBinding.attachChange(this.invalidate.bind(this));
		}

		oControl = this.getAggregation("_valueControl");

		if (!oControl) {
			oControl = this._createValueControl();
			this.setAggregation("_valueControl", oControl);
		}

		// in case of report template we want the user to be able to provide default values for locked variables
		let bAllowModification = this._getParentAlwaysAllowsModification() || !bDisableModification || this.getMode() !==
			"variable";
		let bEditable = this.getEditable() && this._getParentIsEditable() && bIsNotUsingSystemDefault;
		let bCanEdit = bAllowModification && bEditable;

		this.setModel(this._stateModel, "state"); // Make sure it does not use the templates cloned model
		this._stateModel.setProperty("/editable", bCanEdit);

		return oControl;
	};


	ReportVariable.prototype._createDisabledControl = function() {
		return new Input({
			enabled: false
		});
	};

	ReportVariable.prototype._createSelectionControl = function() {
		let oVariable = this;
		return new Select({
			width: "14rem",
			forceSelection: false,
			selectedKey: {
				parts: ["variable>ManualVariable", "variable>DefaultType", "variable>IsPeriodVariable"],
				formatter: function(bManualVariable, sDefaultType, bIsPeriodVariable) {
					if (bIsPeriodVariable === true) {
						return ""; //always empty for period variable
					}
					if (bManualVariable === true || sDefaultType === "") {
						return "2"; //just to display "manual" in the disabled dropdown
					}
					return sDefaultType;
				}
			},
			enabled: {
				parts: ["variable>ManualVariable", "variable>IsDefaultVariable", "variable>DisableModification"],
				formatter: function(bManualVariable, bIsSystemDefaultAvailable, bDisableModification) {
					//INFO on report template DisableModification has no impact. on IV PIV the field must have an impact
					return oVariable.isEditable() && !bManualVariable && !!bIsSystemDefaultAvailable && (!
						bDisableModification || oVariable._getParentAlwaysAllowsModification());
				}
			},
			items: [
				new sap.ui.core.Item({
					text: "System Default",
					key: "1"
				}),
				new sap.ui.core.Item({
					text: "Manual Default",
					key: "2"
				})
			],
			change: function(oEvent) {
				let oSource = oEvent.getSource();
				let oContext = oSource.getBindingContext("variable");
				let oModel = oContext.getModel();

				let sSelectedKey = oSource.getSelectedKey();
				oModel.setProperty("DefaultType", sSelectedKey, oContext);
				oModel.setProperty("__changed", true, oContext);

				this._getValueControl();
			}.bind(this)
		});
	};


	/*
		get AlwaysAllowsModification flag from the parent parent ReportVariables control.
	 */
	ReportVariable.prototype._getParentAlwaysAllowsModification = function() {
		let oParent = this.getParent();
		if (oParent) {
			if (oParent && oParent.getAlwaysAllowModification) {
				return oParent.getAlwaysAllowModification();
			} else {
				//go two level deeper because we added the "variableContainer" control in reportVariableRow (flexbox with div)
				oParent = oParent.getParent();
				if (oParent) {
					oParent = oParent.getParent();
					if (oParent && oParent.getAlwaysAllowModification) {
						return oParent.getAlwaysAllowModification();
					}
				}

			}
		}

		return false;
	};

	ReportVariable.prototype._getParentIsEditable = function() {
		// TODO: Remove Parent references - replace wih something sensible
		let oParent = this.getParent();
		if (oParent) {
			oParent = oParent.getParent();
			if (oParent && oParent.getMetadata().getName() === "mis.common.controls.reportvariables.ReportVariableRow") {
				oParent = oParent.getParent();
			}
			if (oParent && oParent.getMetadata().getName() === "mis.common.controls.reportvariables.ReportVariables") {
				return oParent.getEditable();
			}
		}
		return true;
	};


	ReportVariable.prototype._createValueControl = function() {
		let oControl;

		let oContext = this.getBindingContext("variable");
		if (!oContext && this.getDataSource() !== "variable") {
			this._loadVariableValue();
			oContext = this.getBindingContext("variable");
		}


		if (oContext) {
			let mVariable = oContext.getObject();

			if (mVariable.SelectionType === "P" && (!mVariable.QueryValues || mVariable.QueryValues.length === 0)) {
				// Make sure there is a value for single value variables so we can enter something manually
				let mDefaultValue = {
					VariableUID: mVariable.VariableUID,
					Low: "",
					Opt: FilterOperator.EQ,
					Sign: "I",
					High: "",
					Object_Guid: mVariable.Object_Guid,
					TemplateType: mVariable.TemplateType
				};

				oContext.getModel().setProperty("QueryValues", [mDefaultValue], oContext);
			}


			// TODO: Remove Parent references - replace wih something sensible
			let bAllowModification = !mVariable.DisableModification || !!(this.getParent().getAlwaysAllowModification && this
				.getParent().getAlwaysAllowModification());
			let bIsNotPeriodVariable = !mVariable.IsPeriodVariable;
			//TODO rename the variable
			let bIsNotUsingSystemDefault = mVariable.DefaultType !== "1";
			let bIsEditable = this.getEditable();

			if (this.getMode() === "variable") {
				bIsEditable = bIsEditable && this._getParentIsEditable();
				this.setModel(this._stateModel, "state"); // Make sure it does not use the templates cloned model
				this._stateModel.setProperty("/editable", bAllowModification && bIsEditable && bIsNotPeriodVariable &&
					bIsNotUsingSystemDefault);

				oControl = this._createValueControlForVariable();
			} else {
				bAllowModification = true; // in value mode, we should be able to edit when modification is disallowed
				this.setModel(this._stateModel, "state"); // Make sure it does not use the templates cloned model
				this._stateModel.setProperty("/editable", bAllowModification && bIsEditable && bIsNotPeriodVariable &&
					bIsNotUsingSystemDefault);

				oControl = this._createValueControlForValue();
			}
		}

		return oControl;
	};

	ReportVariable.prototype._createValueControlForValue = function() {
		return this._createControlForDataType(this.getValuePath());
	};

	ReportVariable.prototype._createControlForDataType = function(vValuePath) {
		let oControl;
		let mVariable = this.getBindingContext("variable").getObject();
		let sDataType = mVariable.DataType;

		let mDefaultOptions = {
			value: typeof(vValuePath) === "string" ? {
				path: vValuePath
			} : vValuePath,
			enabled: "{state>/editable}"
		};

		if (sDataType === "DATS") {
			// Special case. Backend always sends "yyyymmdd"
			mDefaultOptions.value.type = "mis.common.controls.reportvariables.types.Date";
		}

		let mOptions = jQuery.extend({}, mDefaultOptions, mDataTypes[sDataType] ? mDataTypes[sDataType].controlOptions : {});

		if (mVariable.ValueHelpSupported && mDataTypes[sDataType] && !mDataTypes[sDataType].control) {
			// ValueHelp control
			oControl = new Input(jQuery.extend({}, mOptions, {
				width: "100%",
				showValueHelp: true,
				valueHelpOnly: false,
				// enableMultiLineMode: ["M", "S"].indexOf(oContext.getProperty("SelectionType")) > -1,
				valueHelpRequest: this._showValueHelp.bind(this, oControl, vValuePath, false)
			}));

		} else if (mDataTypes[sDataType]) {
			if (mDataTypes[sDataType].controlOptions) {
				mOptions = jQuery.extend({}, mOptions, mDataTypes[sDataType].controlOptions);
			}

			let oControlClass = mDataTypes[sDataType].control ? mDataTypes[sDataType].control : Input;

			/* eslint-disable new-cap */
			oControl = new oControlClass(mOptions);
			/* eslint-enable new-cap */
		} else {
			oControl = new Text({
				text: "Unknown data type: \"" + sDataType + "\""
			});
			oControl.setEnabled = function() {}; // Needed since we try to dis/en-able inputs later
		}

		return oControl;
	};

	ReportVariable.prototype._createValueControlForVariable = function() {
		let oValueControl;

		// let oContext = new sap.ui.model.Context(oVariablesModel, "/variables/" + this._variableKey);

		let oContext = this.getBindingContext("variable");
		if (!oContext || !oContext.getProperty("VarType")) {
			return null;
		}

		// TODO: When back-end provides property if valuehelp is available decide based on that whether to show dialog or input

		let sVarType = oContext.getProperty("VarType");

		let bSimpleInput = sVarType === "3" || sVarType === "4"; // || !oContext.getProperty("ValueHelpSupported");
		let bDropDown = sVarType === "5"; // Hirarchy selection


		if (bDropDown) {
			oValueControl = this._createDropdown();
		} else if (bSimpleInput) {
			oValueControl = this._createControlForDataType("variable>QueryValues/0/Low");
		} else {
			oValueControl = this._createVHControl();
		}

		return oValueControl;
	};


	ReportVariable.prototype._loadVariableValue = function() {
		this._bIgnoreContextChanges = true;

		let oVariablesModel = this.getModel("variable");
		if (!this.getModel("variable")) {
			oVariablesModel = ReportVariable.getVariablesModel();
			this.setModel(oVariablesModel, "allVariables");
			this.setBindingContext(new Context(oVariablesModel, "/variables"), "allVariables");
			this.setModel(oVariablesModel, "variable");
		}


		let oContext = this.getBindingContext();

		let sOldKey = this._variableKey;

		if (oContext) {
			let mVariable = ODataHelper.odata2json(oContext.getModel(), [], oContext.getProperty(""));

			this._variableKey = ReportVariable.calculateVariableKey(mVariable);

			oVariablesModel.setProperty("/variables/" + this._variableKey, mVariable);
			if (this.getCopyData() && !oVariablesModel.getProperty("/variableCopies/" + this._variableKey)) {
				oVariablesModel.setProperty("/variableCopies/" + this._variableKey, jQuery.extend(true, {}, mVariable));
			}

		} else {
			this._variableKey = null;
		}

		if (sOldKey !== this._variableKey) {
			let oControl = this.getAggregation("_valueControl");
			if (oControl) {
				oControl.destroy();
				this.setAggregation("_valueControl", null);
			}

			if (this._variableKey) {
				let sDataPath = (this.getCopyData() ? "/variableCopies/" : "/variables/") + this._variableKey;
				this.setBindingContext(new Context(oVariablesModel, sDataPath), "variable");

				this.setAggregation("_valueControl", this._createValueControl());
			} else {
				this.setBindingContext(null, "variable");
			}
		}

		this._bIgnoreContextChanges = false;
	};

	ReportVariable.prototype._checkBindingContext = function() {
		if (this._bIgnoreContextChanges) {
			// No recursion due to model changes inside _loadVariableValue
			return;
		}
		if (this.getMode() === "variable" && this.getDataSource() !== "variable") {
			this._loadVariableValue();
		}
		// clearTimeout(this._checkBindingContextTimeout);
		// if (this.getDataSource() !== "variable") {
		// 	this._checkBindingContextTimeout = setTimeout(this._loadVariableValue.bind(this), 0);
		// }
	};


	ReportVariable.prototype.propagateProperties = function() {
		let vReturn = Control.prototype.propagateProperties.apply(this, arguments);
		this._checkBindingContext();
		return vReturn;
	};

	ReportVariable.prototype.bindElement = function(sPath, sModelName) {
		let vReturn = Control.prototype.bindElement.apply(this, arguments);
		this._checkBindingContext();
		return vReturn;
	};

	ReportVariable.prototype.setBindingContext = function(oContext, sModelName) {
		let vReturn = Control.prototype.setBindingContext.apply(this, arguments);
		this._checkBindingContext();
		return vReturn;
	};

	ReportVariable.prototype.bindObject = function(oContext, sModelName) {
		let vReturn = Control.prototype.bindObject.apply(this, arguments);
		this._checkBindingContext();
		return vReturn;
	};


	ReportVariable.prototype.onBeforeRendering = function() {
		this.fireEvent("statusChange", {});
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	ReportVariable.prototype.setOpacity = function(fOpacity) {
		this.setProperty("opacity", fOpacity, true);
		let oDom = this.getDomRef();
		if (oDom) {
			oDom.style.opacity = this.getOpacity();
		}
		return this;
	};

	ReportVariable.prototype.isEditable = function() {
		return this._getParentIsEditable() && this.getEditable();
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	// ReportVariable.prototype.getData = function() {
	// 	return ODataHelper.removeProperties(["__metadata"], oVariablesModel.getProperty("/variables/" + this._variableKey));
	// };


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	ReportVariable.prototype._showValueHelp = function(oInputControl, sValuePath, bfirstStep) {
		// if (oDialog) {
		// 	oDialog.close();
		// 	oDialog.destroy();
		// }

		let oVariableContext = this.getBindingContext("variable");

		// let oODataModel = this.getModel();



		//let bUseTable = sSelectionType === "P" || sSelectionType === "M";
		let sSelectionType = oVariableContext.getProperty("SelectionType");
		let bTree = oVariableContext.getProperty("VarType") === "2";
		// TODO: Find better solution to decide about the following flags than bFirstStep
		let bSupportMultiSelect = sSelectionType === "M" || sSelectionType === "S" && bfirstStep;
		let bSupportExclude = sSelectionType === "S" && bfirstStep;
		let bInterval = sSelectionType === "I" && bfirstStep;


		let sDialogClass;
		let mOptions = {
			title: "Please select " + oVariableContext.getProperty("Description"),
			sourceInput: oInputControl
		};
		if (bSupportExclude) {
			sDialogClass = "mis/common/controls/reportvariables/VariableConditionsDialog";
		} else if (bInterval) {
			sDialogClass = "mis/common/controls/reportvariables/VariableIntervalDialog";

			// Ensure existence of one QueryValue
			let mValue = oVariableContext.getProperty("QueryValues/0");
			if (!mValue) {
				let mVariable = oVariableContext.getProperty("");
				oVariableContext.getModel().setProperty("QueryValues", [{
					VariableUID: mVariable.VariableUID,
					Low: "",
					Opt: FilterOperator.EQ,
					Sign: "I",
					High: "",
					Object_Guid: mVariable.Object_Guid,
					TemplateType: mVariable.TemplateType
				}], oVariableContext);
			}


		} else if (bTree) {
			sDialogClass = "mis/common/controls/reportvariables/VariableTreeTableDialog";
			mOptions.multiSelect = bSupportMultiSelect;
			mOptions.valuePath = sValuePath;
		} else {
			sDialogClass = "mis/common/controls/reportvariables/VariableTableDialog";
			mOptions.multiSelect = bSupportMultiSelect;
			mOptions.valuePath = sValuePath;
		}

		sap.ui.require([sDialogClass], function(Dialog) {
			let oDialog = new Dialog(mOptions);

			if (this.getMode() === "variable") {
				// Make sure the context is propagated as default context
				oDialog.setModel(oVariableContext.getModel());
				oDialog.setBindingContext(oVariableContext);
			}

			// oDialog.setBindingContext(oVariableContext);
			oDialog.setBindingContext(oVariableContext, "variable");
			oDialog.setModel(oVariableContext.getModel()); // JSONModel


			if (!this.getModel("odata")) {
				oDialog.setModel(this.getModel(), "odata");
			}

			this.setDialog(oDialog);

			oDialog.attachAfterClose(function() {
				oDialog.destroy();
			});

			// TODO: Clean Up
			oDialog.addStyleClass(MISDevice.getContentDensityClass());


			oDialog.open();
		}.bind(this));
	};


	ReportVariable.prototype._createDropdown = function() {
		return new ComboBox({
			showSecondaryValues: true,
			items: {
				path: "vh>/QueryValuesVHSet",
				template: new ListItem({
					key: "{vh>Value}",
					text: "{vh>Value}",
					additionalText: "{vh>Text}"
				}),
				filters: VariableValueHelper.getDefaultFilters(this),
				parameters: {
					additionalElement: {
						Value: "",
						Text: ""
					}
				}
			},
			selectedKey: "{variable>QueryValues/0/Low}",
			value: "{variable>QueryValues/0/Low}",
			width: "100%",
			enabled: "{state>/editable}",
			visible: { // Workaround for message propagation
				path: "variable>VariableUID",
				formatter: function() {
					return true;
				}
			}
		});
	};


	ReportVariable.prototype._createVHControl = function() {
		let oControl;

		let oContext = this.getBindingContext("variable");

		let sSelectionType = oContext.getProperty("SelectionType");


		let mTokenBinding = {
			path: "variable>Low"
		};
		let bForceValueHelp = false;
		let vValue = "";
		let mTokenKeyBinding = "";
		let iMaxTokens;
		let bSimpleInput = false;
		let bMultiLine = false;
		let mVariable = oContext.getProperty("");
		let fnValidator = function(mArguments) {
			let aValues = mVariable.QueryValues.slice(0);

			if (sSelectionType === "S" || sSelectionType === "M") {
				mArguments.text.split(";").forEach(function(sValueText) {
					let sValue = sValueText;

					let sSign = "I";
					if (sValue.substr(0, 1) === "!") {
						sSign = "E";
						sValue = sValue.substr(1);
					}

					let sOpt = FilterOperator.EQ;
					let sHigh = "";

					let sOperator = sValue.substr(0, 1);
					switch (sOperator) {
						case ">":
							if (sValue.substr(1, 1) === "=") {
								sOpt = FilterOperator.GE;
								sValue = sValue.substr(2);
							} else {
								sOpt = FilterOperator.GT;
								sValue = sValue.substr(1);
							}
							break;

						case "<":
							if (sValue.substr(1, 1) === "=") {
								sOpt = FilterOperator.LE;
								sValue = sValue.substr(2);
							} else {
								sOpt = FilterOperator.LT;
								sValue = sValue.substr(1);
							}
							break;

						case "=":
							// default
							sValue = sValue.substr(1);
							break;
					}


					if (/([0-9 ]+\-[0-9 ])+/.test(sValue)) {
						let aParts = sValue.split("-");
						sOpt = FilterOperator.BT;
						sValue = aParts[0].trim();
						sHigh = aParts[1].trim();
					}

					aValues.push({
						VariableUID: mVariable.VariableUID,
						Low: sValue,
						Opt: sOpt,
						Sign: sSign,
						High: sHigh,
						Object_Guid: mVariable.Object_Guid,
						TemplateType: mVariable.TemplateType
					});
				});
			} else if (sSelectionType === "I") {
				let sValue = mArguments.text;
				let sOpt = FilterOperator.EQ;
				let sHigh = "";
				if (sValue.indexOf("-") > -1) {
					let aParts = sValue.split("-");
					sOpt = FilterOperator.BT;
					sValue = aParts[0].trim();
					sHigh = aParts[1].trim();
				}

				aValues.push({
					VariableUID: mVariable.VariableUID,
					Low: sValue,
					Opt: sOpt,
					Sign: "I",
					High: sHigh,
					Object_Guid: mVariable.Object_Guid,
					TemplateType: mVariable.TemplateType
				});
			} else {
				aValues.push({
					VariableUID: mVariable.VariableUID,
					Low: mArguments.text,
					Opt: FilterOperator.EQ,
					Sign: "I",
					High: "",
					Object_Guid: mVariable.Object_Guid,
					TemplateType: mVariable.TemplateType
				});
			}

			function fnFilterDuplicates(aAllValues) {
				let mValues = {};
				aAllValues.forEach(function(mValue) {
					mValues[mValue.Low + "|" + mValue.High + "|" + mValue.Opt + "|" + mValue.Sign] = mValue;
				});

				let aFilteredValues = [];
				for (let sKey in mValues) {
					if (mValues.hasOwnProperty(sKey)) {
						aFilteredValues.push(mValues[sKey]);
					}
				}
				return aFilteredValues;
			}

			aValues = fnFilterDuplicates(aValues);
			oControl.setValue("");
			oContext.getModel().setProperty("QueryValues", aValues, oContext, true);
		};

		switch (sSelectionType) {
			case "P": // Single value
				iMaxTokens = 1;
				bSimpleInput = true;
				vValue = {
					path: "variable>QueryValues/0/Low"
				};

				break;

			case "M": // Multiple values
				mTokenKeyBinding = {
					path: "variable>High"
				};
				bMultiLine = true;
				break;

			case "I": // Interval value
				mTokenBinding = {
					parts: ["variable>Low", "variable>High"],
					formatter: function(sLow, sHigh) {
						return sLow + " - " + sHigh;
					}
				};
				iMaxTokens = 1;
				bForceValueHelp = this.getMode() === "variable";
				break;

			case "S": // Selection value
				mTokenBinding = {
					parts: ["variable>Low", "variable>High", "variable>Sign", "variable>Opt"],
					formatter: fnFormatSelectionToken
				};
				bMultiLine = true;
				bForceValueHelp = this.getMode() === "variable";
				// oValueControl.setTokens(aValues.map(fnSelectionValue2Token.bind(this, oContext)));
				break;

			default:
				vValue = "UNSUPPORTED! Selection Type: \"" + sSelectionType + "\"";
				break;
		}





		let bValueHelpSupported = oContext.getProperty("ValueHelpSupported") || bForceValueHelp;

		if (bSimpleInput && bValueHelpSupported) {
			oControl = new Input({
				width: "100%",
				enabled: "{state>/editable}",
				showValueHelp: bValueHelpSupported,
				valueHelpOnly: false,
				value: vValue,
				valueHelpRequest: this._showValueHelp.bind(this, oControl, null, true),
				visible: { // Workaround for message propagation
					path: "variable>VariableUID",
					formatter: function() {
						return true;
					}
				}
			});
		} else if (bSimpleInput) {
			oControl = this._createControlForDataType(vValue);
		} else {
			oControl = new MultiInput({
				width: "100%",
				// enabled: "{state>/editable}",
				editable: "{state>/editable}",
				showValueHelp: bValueHelpSupported,
				valueHelpOnly: false,
				value: vValue,
				maxTokens: iMaxTokens,
				enableMultiLineMode: bMultiLine,
				tokens: {
					path: "variable>QueryValues",
					template: new Token({
						key: mTokenKeyBinding,
						text: mTokenBinding,
						editable: "{state>/editable}"
					})
				},
				// enableMultiLineMode: ["M", "S"].indexOf(oContext.getProperty("SelectionType")) > -1,
				valueHelpRequest: this._showValueHelp.bind(this, oControl, null, true),
				tokenChange: function(oEvent) {
					let oSource = oEvent.getSource();
					oSource.setEnableMultiLineMode(oSource.getTokens().length > 1);
				},
				visible: { // Workaround for message propagation
					path: "variable>VariableUID",
					formatter: function() {
						return true;
					}
				}
			});


			oControl.addValidator(fnValidator);




			let oModel = oContext.getModel();


			let fnModifyTokenData = function(oToken) {
				let sPath = oToken.getBindingContext("variable").getPath();
				let iSlashPos = sPath.lastIndexOf("/");
				let iIndex = parseInt(sPath.substr(iSlashPos + 1), 10);
				if (!isNaN(iIndex)) {
					let sVariablesPath = sPath.substr(0, iSlashPos);
					let aValues = oModel.getProperty(sVariablesPath).slice(0);

					aValues.splice(iIndex, 1);

					oModel.setProperty(sVariablesPath, aValues, null, true);
				}
			};


			oControl.attachTokenChange(function(oEvent) {
				let sType = oEvent.getParameter("type");
				// if (sType === "removedAll") {
				// 	let aTokens = oEvent.getParameter("tokens");
				//
				// } else
				if (sType === "tokensChanged") {
					// let aAddedTokens = oEvent.getParameter("addedTokens"); // handled by Validator
					let aRemovedTokens = oEvent.getParameter("removedTokens");
					if (Array.isArray(aRemovedTokens)) {
						aRemovedTokens.forEach(fnModifyTokenData);
					}
				}
			});
		}


		// Hierarchy manual input support
		if (mVariable.VarType == 2 || mVariable.VarType == 5) {

			oControl.attachChange(function(oEvent) {
				if (!bSimpleInput) {
					let sValue = oControl.getValue();
					fnValidator({
						text: sValue
					});
				}

				let aValues = oContext.getProperty("QueryValues");
				aValues.forEach(function(mValue) {
					mValue.High = "";
				});
				oContext.getModel().setProperty("QueryValues", aValues, oContext, true);
			});
		}

		return oControl;
	};


	return ReportVariable;

});