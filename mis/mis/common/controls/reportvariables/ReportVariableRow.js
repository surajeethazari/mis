sap.ui.define([
	"../library",
	"../Container",
	"sap/ui/core/Control",
	"sap/ui/core/Icon",
	"sap/ui/model/SimpleType",
	"sap/ui/model/ValidateException",
	"sap/m/ColumnListItem",
	"sap/m/CheckBox",
	"sap/m/Text",
	"sap/m/Input",
	"mis/common/controls/reportvariables/ReportVariable",
	"mis/common/constants/constants"
], function(
	library, Container, Control, Icon, SimpleType, ValidateException, ColumnListItem, CheckBox, Text, Input, ReportVariable, constants
) {
	"use strict";


	/////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////


	/////////////////////////////////////////////// "Private" Classes //////////////////////////////////////////////

	let ManualVariableType = SimpleType.extend("mis.common.controls.reportvariables.ManualVariableType", {
		validateValue: function(vValue) {
			if (vValue && vValue.length && vValue.length > 0 && vValue.substr(0, 1) !== "X") {
				throw new ValidateException("Manual variables must start with a capital \"X\"");
			}
		},
		parseValue: function(vValue) {
			return vValue;
		},
		formatValue: function(vValue) {
			return vValue;
		}
	});

	let ManualVariableTypeSCA = SimpleType.extend("mis.common.controls.reportvariables.ManualVariableTypeSCA", {
		validateValue: function(vValue) {
			if (vValue && vValue.length && vValue.length > 0 && vValue.substr(0, 2) !== "p_") {
				throw new ValidateException("Manual variables must start with a  \"p_\"");
			}
		},
		parseValue: function(vValue) {
			return vValue;
		},
		formatValue: function(vValue) {
			return vValue;
		}
	});

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	function isTrue(vValue) {
		return vValue === true;
	}

	function isNotTrue(vValue) {
		return vValue !== true;
	}


	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let ReportVariableRow = ColumnListItem.extend("mis.common.controls.reportvariables.ReportVariableRow", {
		metadata: {
			properties: {
				editable: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {},
			events: {
				periodVariableSelected: {},
				remove: {}
			}
		},

		renderer: "sap.m.ColumnListItemRenderer"
	});


	/////////////////////////////////////////////// Static Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ReportVariableRow.prototype.init = function() {
		// let that = this;
		ColumnListItem.prototype.init.apply(this);

		this._oPeriodVariable = new CheckBox({
			selected: {
				path: "variable>IsPeriodVariable"
			},
			select: this._changeStatus.bind(this)
		});
		this._oPeriodVariable.addStyleClass("misPseudoRadioButton");
		this._oPeriodVariable.attachSelect(function(oEvent) {
			if (oEvent.getParameter("selected")) {
				this.fireEvent("periodVariableSelected", {});
			}
		}.bind(this));


		this._oVariableName = new Container({
			width: "auto",
			height: "auto",
			content: [
				new Text({
					text: {
						parts: ["variable>Description", "variable>VariableID", "variable>EntryType"],
						formatter: function(sDesc, sVarId, sEntryType) {
							let sValue;
							if (sDesc) {
								sValue = sDesc + " (" + sVarId + ")";
							} else {
								sValue = sVarId;
							}
							sValue += sEntryType === "0" ? "" : "*";

							return sValue;
						}
					},
					visible: {
						parts: ["variable>_localVariable", "variable>ManualVariable"],
						formatter: function(bLocal, bManual) {
							return !bLocal && !bManual;
						}
					}
				}), new Input({
					value: {
						path: "variable>VariableID"
					},
					placeholder: "Variable ID",
					visible: {
						parts: ["variable>_localVariable", "state>/reportTechnologyId"],
						formatter: function(bLocal, sTechnologyId) {
							return bLocal === true && sTechnologyId !== constants.REPORT_TECHNOLOGY_ID.DS && sTechnologyId !== constants
								.REPORT_TECHNOLOGY_ID.SCA;
						}
					},
					enabled: {
						path: "state>/editable",
						formatter: isTrue
					}
				})
			]
		});

		this._oDSVariableName = new Container({
			width: "auto",
			height: "auto",
			content: [
				new Text({
					text: {
						parts: ["variable>VariableID", "variable>ManualVariable", "state>/reportTechnologyId", "variable>VariableID_SCA"],
						formatter: function(sVarId, bManual, sTechnologyId, sVarIdSCA) {
							var sVariableID;
							if (sTechnologyId === constants.REPORT_TECHNOLOGY_ID.DS) {
								sVariableID = "X" + sVarId;
							} else if (sTechnologyId === constants.REPORT_TECHNOLOGY_ID.SCA) {
								sVariableID = sVarIdSCA;
							}
							return bManual ? sVarId : sVariableID;
						}
					},
					visible: {
						parts: ["state>/editable", "variable>_localVariable"],
						formatter: function(bEditable, bLocal, sTechnologyId) {
							return bEditable !== true || bLocal !== true;
						}
					}
				}), new Input({
					value: {
						path: "variable>VariableID",
						type: new ManualVariableType()
					},
					placeholder: "Variable ID",
					visible: {
						parts: ["state>/editable", "variable>_localVariable", "state>/reportTechnologyId"],
						formatter: function(bEditable, bLocal, sTechnologyId) {
							return bEditable === true && bLocal === true && sTechnologyId === constants.REPORT_TECHNOLOGY_ID.DS;
						}
					},
					enabled: {
						path: "state>/editable",
						formatter: isTrue
					}
				}),
				new Input({
					value: {
						path: "variable>VariableID",
						type: new ManualVariableTypeSCA()
					},
					placeholder: "Variable ID",
					visible: {
						parts: ["state>/editable", "variable>_localVariable", "state>/reportTechnologyId"],
						formatter: function(bEditable, bLocal, sTechnologyId) {
							return bEditable === true && bLocal === true && sTechnologyId === constants.REPORT_TECHNOLOGY_ID.SCA;
						}
					},
					enabled: {
						path: "state>/editable",
						formatter: isTrue
					}
				})
			]
		});

		this._oHidden = new CheckBox({
			visible: {
				parts: ["variable>IsPeriodVariable", "variable>EntryType", "variable>ManualVariable"],
				formatter: function(bIsPeriodVariable, sEntryType, bManualVariable) {
					let bIsMandatoryVariable = sEntryType !== "0";
					//visible if: not period variable AND not mandatory AND not Manual variable
					return !bIsPeriodVariable && !bIsMandatoryVariable && !bManualVariable;
				}
			},
			selected: {
				path: "variable>IsHidden",
				formatter: isTrue
			},
			select: function(oEvent) {
				//TODO is this needed?
				let oSource = oEvent.getSource();
				let oContext = oSource.getBindingContext("variable");
				let oModel = oContext.getModel();

				let bSelected = oEvent.getParameter("selected");
				oModel.setProperty("IsHidden", bSelected, oContext);
			}
		});

		this._oModification = new CheckBox({
			selected: {
				parts: ["variable>DisableModification", "variable>IsPeriodVariable"],
				formatter: function(bDisableModification, bIsPeriodVariable) {
					return bDisableModification || bIsPeriodVariable;
				}
			},
			select: function(oEvent) {
				let oSource = oEvent.getSource();
				let oContext = oSource.getBindingContext("variable");
				let oModel = oContext.getModel();

				let bSelected = oEvent.getParameter("selected");
				oModel.setProperty("DisableModification", bSelected, oContext);
			},
			visible: {
				parts: ["variable>IsHidden", "variable>IsPeriodVariable"],
				formatter: function(bIsHidden, bIsPeriodVariable) {
					//visible if: not hidden AND not period variable
					return !bIsPeriodVariable && !bIsHidden;
				}
			}
		});

		this._oDelete = new Icon({
			src: "sap-icon://sys-cancel",
			visible: {
				path: "variable>ManualVariable",
				formatter: isTrue
			},
			press: this._onRemovePressed.bind(this)
		});

		// TODO: Honor this._table.getEditable()
		this._oVariable = new ReportVariable({
			visible: {
				path: "variable>IsHidden",
				formatter: isNotTrue
			}
		});
		this._oVariable.setLayoutData(new sap.m.FlexItemData({
			growFactor: 1
		}));

		this.addCell(this._oPeriodVariable);
		this.addCell(this._oVariableName);
		this.addCell(this._oDSVariableName);
		this.addCell(this._oHidden);
		this.addCell(this._oModification);
		this.addCell(this._oVariable);
		this.addCell(this._oDelete);

		this._oVariable.attachStatusChange(this._changeStatus.bind(this));
	};


	ReportVariableRow.prototype.getAlwaysAllowModification = function() {
		let oParent = this.getParent();
		if (oParent && oParent.getAlwaysAllowModification) {
			return oParent.getAlwaysAllowModification();
		}
		return false;
	};

	ReportVariableRow.prototype._changeStatus = function() {
		// Allow Time for the Databinding to change values
		setTimeout(function() {
			let bEditable = this.getModel("state").getProperty("/editable");
			let bChangeAllowed = this.getModel("state").getProperty("/allowPeriodVariableChange");
			let bPeriodVariable = this.getBindingContext("variable").getProperty("IsPeriodVariable");
			let bManualVariable = this.getBindingContext("variable").getProperty("ManualVariable");

			//TODO can we do this here?

			//when we read the variables from the backend the DefaultType (the manual/sysdefault select control) is not filled yet.
			//in this case we set systemDefault (1) if the variable does provide a system default. otherwise 2 is used, nothing for manual variables
			let sDefaultType = this.getBindingContext("variable").getProperty("DefaultType");
			let bIsSystemDefaultAvailable = this.getBindingContext("variable").getProperty("IsDefaultVariable");

			if (bEditable && bPeriodVariable && sDefaultType !== undefined) {

				this.getModel("variable").setProperty("DefaultType", undefined, this.getBindingContext("variable"));

			} else if (bEditable && bManualVariable && !bPeriodVariable && sDefaultType !== undefined) {

				this.getModel("variable").setProperty("DefaultType", undefined, this.getBindingContext("variable"));

			} else if (bEditable && sDefaultType !== "1" && sDefaultType !== "2" && !bPeriodVariable && !
				bManualVariable) {

				if (bIsSystemDefaultAvailable === true) {
					this.getModel("variable").setProperty("DefaultType", "1", this.getBindingContext(
						"variable")); //set systemdefault as default
				} else {
					this.getModel("variable").setProperty("DefaultType", "2", this.getBindingContext(
						"variable")); //set manual as default
				}
			}

			this._oPeriodVariable.setEnabled(bEditable && bChangeAllowed);
			this._oHidden.setEnabled(bEditable && bChangeAllowed); //TODO check when this thing is enabled
			this._oModification.setEnabled(bEditable && bChangeAllowed && !bPeriodVariable);
		}.bind(this), 0);
	};

	ReportVariableRow.prototype.onBeforeRendering = function() {
		this._changeStatus();
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////



	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	ReportVariableRow.prototype._onRemovePressed = function(oEvent) {
		this.fireEvent("remove", {
			context: this.getBindingContext("variable")
		});
	};


	return ReportVariableRow;

});