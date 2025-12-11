sap.ui.define([
	"./library", "sap/ui/base/ManagedObject", "sap/ui/core/Control", "sap/ui/core/Item",
	"sap/m/Input", "sap/m/Select", "sap/base/Log",
	"mis/common/types/RiskNumber", "mis/common/controls/utils/TableBuilder", "sap/ui/model/json/JSONModel"
], function(
	library, ManagedObject, Control, Item,
	Input, Select, Log,
	RiskNumber, TableBuilder, JSONModel
) {
	"use strict";

	const iMinPXWidthForFullScreenTable = 1400;

	const oInputType = new RiskNumber({
		minIntegerDigits: 1,
		minFractionDigits: 0,
		maxFractionDigits: 0,
		// decimalSeparator: ".",
		// groupingSeparator: ",",
		groupingEnabled: true
	});

	const impactUpside = [{
		text: "",
		key: "0"
	}, {
		text: "High",
		key: "3"
	}, {
		text: "Medium",
		key: "2"
	}, {
		text: "Low",
		key: "1"
	}];

	const impactDownside = [{
		text: "",
		key: "0"
	}, {
		text: "Very Low",
		key: "1"
	}, {
		text: "Low",
		key: "2"
	}, {
		text: "Medium",
		key: "3"
	}, {
		text: "High",
		key: "4"
	}, {
		text: "Very High",
		key: "5"
	}];


	let oI18NBundle;

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	function formatNumber4(sNumber) {
		return oInputType.formatValue(sNumber, "string");
	}

	// const sDecimal = sap.ui.getCore().getConfiguration().getFormatSettings().getNumberSymbol("decimal");
	// const sGroup = sap.ui.getCore().getConfiguration().getFormatSettings().getNumberSymbol("group");
	function fnParseNumber(sNum) {
		if (!sNum) {
			return 0;
		}
		// const fNum = parseFloat(sNum.replace(sGroup, "").replace(sDecimal, "."));
		const fNum = parseFloat(sNum);

		return isNaN(fNum) ? 0 : fNum;
	}


	/////////////////////////////////////////////// Hidden Classes ///////////////////////////////////////////////

	var RiskAnalysisTableEntry = ManagedObject.extend("mis.common.controls.RiskAnalysisTableEntry", {
		metadata: {
			properties: {
				riskImpactUp: {
					type: "string",
					defaultValue: -1
				},
				riskImpactDown: {
					type: "string",
					defaultValue: -1
				},
				probabilityUp: {
					type: "string",
					defaultValue: -1
				},
				probabilityDown: {
					type: "string",
					defaultValue: -1
				},
				currency: {
					type: "string",
					defaultValue: "USD"
				}
			}
		}
	});

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	var RiskAnalysisTable = Control.extend("mis.common.controls.RiskAnalysisTable", {

		metadata: {
			properties: {
				editMode: {
					type: "boolean",
					defaultValue: false
				},
				showOnlyTotalShare: {
					type: "boolean",
					defaultValue: false
				},
				monetary: {
					type: "boolean",
					defaultValue: false
				},
				riskContext: {
					type: "object"
				}
			},
			aggregations: {
				"risk": {
					type: "mis.common.controls.RiskAnalysisTableEntry",
					multiple: false
				},
				"header": {
					type: "sap.ui.core.Control",
					multiple: true
				},
				"_internalControls": {
					type: "sap.ui.core.Control",
					multiple: true,
					visibility: "hidden"
				}
			},
			defaultAggregation: "header",
			events: {
				changeUpsideImpact: {},
				changeDownsideImpact: {},
				changeDownsideProbability: {}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				const mRisk = oControl.getRiskContext();
				if (!mRisk) {
					this.renderPlaceHolder(oRm, oControl);
					return;
				}

				if (!oI18NBundle) {
					let oModel = oControl.getModel("i18n");
					oI18NBundle = oModel ? oModel.getResourceBundle() : null;
				}

				if (!oI18NBundle) {
					Log.error("[RiskAnalysisTable] i18n-Model must be set before rendering");
					this.renderPlaceHolder(oRm, oControl);
					return;
				}

				const bEdit = oControl.getEditMode();
				const sMode = this._getMode();

				const oTb = new TableBuilder(oRm);

				oTb.startTable({
					control: oControl,
					classes: [
						"misRiskAnalysisTable",
						(sMode === "oneLine" ? "misRiskAnalysisTableWideScreen" : ""),
						"sapUiSizeCompact",
						(bEdit ? "misModeEdit" : "misModeDisplay")
					]
				});

				oTb.startHead();

				// Output header if set
				if (oControl.getHeader().length > 0) {
					this.renderHeader(oTb, oControl, sMode);
				}

				this.renderBody(oTb, oControl, mRisk, bEdit, sMode);

				oTb.endTable();

				return;
			},

			renderHeader: function(oTb, oControl) {
				oTb.startRow().startCell({
					header: true,
					attributes: {
						colspan: 3
					},
					classes: ["misExternalHeader"]
				});
				oControl.getHeader().forEach(oTb.addContent.bind(oTb));
				oTb.endCell().endRow();
			},

			renderBody: function(oTb, oControl, mRisk, bEdit, sMode) {
				oTb.startRow({
						classes: ["misHeader"]
					})

					.cell("", {
						header: true,
						classes: ["misTitles"]
					})

					.cell(oI18NBundle.getText("riskAnalysisTableNonMonetaryImpact"), {
						header: true,
						classes: ["misImpact"]
					})

					.cell(oI18NBundle.getText("riskAnalysisTableProbability"), {
						header: true,
						classes: ["misProbability"]
					})

					.endRow();
				oTb.endHead().startBody();
				const selectedUpsideImpact = impactUpside.find(item => item.key === mRisk.UpsideImpact);
				this.renderFirstRow(oTb, oControl, bEdit, sMode, {
					title: oI18NBundle.getText("riskUpsideLabelText"),
					impact: selectedUpsideImpact ? selectedUpsideImpact.text : "",
					probability: Math.round(parseFloat(mRisk.UpsideProbability)),
					impactControlKey: "upsideImpact",
					probabilityControlKey: "upsideProbability",
					icon: "sap-icon://arrow-top",
				});
				const selectedDownsideImpact = impactDownside.find(item => item.key === mRisk.DownsideImpact);
				this.renderSecondRow(oTb, oControl, bEdit, {
					title: oI18NBundle.getText("riskDownsideLabelText"),
					impact: selectedDownsideImpact ? selectedDownsideImpact.text : "",
					probability: Math.round(parseFloat(mRisk.DownsideProbability)),
					impactControlKey: "downsideImpact",
					probabilityControlKey: "downsideProbability",
					icon: "sap-icon://arrow-bottom",
				});
				oTb.endBody();
			},

			renderPlaceHolder: function(oRm, oControl) {
				oRm.write("<span ");
				oRm.writeControlData(oControl);
				oRm.write("></span>");
			},

			renderFirstRow: function(oTb, oControl, bEdit, sMode, mOptions) {
				const mIcon = {
					type: "icon",
					uri: mOptions.icon,
					classes: ["misIconSpace"],
					attributes: {

					}
				};

				oTb.startRow()
					.cell([mIcon, mOptions.title], {
						classes: ["misTitles"]
					});

				if (bEdit) {
					const mControls = oControl._getInnerControls();
					oTb
						.cell([mControls[mOptions.impactControlKey]], {
							attributes: {
								title: mOptions.impactTooltip
							}
						})
						.cell([mControls[mOptions.probabilityControlKey], " %"]);
				} else {
					oTb
						.cell([mOptions.impact], {
							attributes: {
								title: mOptions.impactTooltip
							}
						})
						.cell([formatNumber4(mOptions.probability), formatNumber4(mOptions.probability) === "" ? "" : " %"]);
				}

				oTb.endRow();
			},

			renderSecondRow: function(oTb, oControl, bEdit, mOptions) {
				const mIcon = {
					type: "icon",
					uri: mOptions.icon,
					classes: ["misIconSpace"]
					// attributes: {}
				};

				oTb.startRow()
					.cell([mIcon, mOptions.title], {
						classes: ["misTitles"]
					});

				if (bEdit) {
					const mControls = oControl._getInnerControls();
					oTb
						.cell([mControls[mOptions.impactControlKey]], {
							attributes: {
								title: mOptions.impactTooltip
							}
						})
						.cell([mControls[mOptions.probabilityControlKey], " %"]);
				} else {
					oTb
						.cell([mOptions.impact], {
							attributes: {
								title: mOptions.impactTooltip
							}
						})
						.cell([formatNumber4(mOptions.probability), formatNumber4(mOptions.probability) === "" ? "" : " %"]);
				}

				oTb.endRow();
			},

			_getMode: function() {
				var wWindowWidth = $(window).width();
				if (wWindowWidth >= iMinPXWidthForFullScreenTable) {
					return "oneLine";
				} else {
					return "twoLines";
				}
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RiskAnalysisTable.prototype.init = function() {
		this._innerControls = null;
		this._wWindowWidth = $(window).width();

		this.setAggregation("risk", new RiskAnalysisTableEntry({
			riskImpactUp: {
				path: "UpsideImpact"
			},
			riskImpactDown: {
				path: "DownsideImpact"
			},
			probabilityUp: {
				path: "UpsideProbability"
			},
			probabilityDown: {
				path: "DownsideProbability"
			}
		}));

		// this.attachEvent("modelContextChange", this._checkUpdate.bind(this)); // Rerender when Risk is bound
	};

	RiskAnalysisTable.prototype.onAfterRendering = function() {
		// this._updateCurrencyAndRiskFigureBound();

		//Switch between two table modes depending on screenSize
		let sRegisterId = sap.ui.core.ResizeHandler.register(this.getDomRef(), function(oEvent) {
			let wNewWindowWidth = $(window).width();
			if ((this._wWindowWidth < iMinPXWidthForFullScreenTable && wNewWindowWidth >=
					iMinPXWidthForFullScreenTable) ||
				(this._wWindowWidth >= iMinPXWidthForFullScreenTable && wNewWindowWidth < iMinPXWidthForFullScreenTable)
			) {
				sap.ui.core.ResizeHandler.deregister(sRegisterId);
				this._wWindowWidth = wNewWindowWidth;
				this.rerender();
			}
		}.bind(this));
	};

	RiskAnalysisTable.prototype._createInput = function(sPath, oType, fnLiveChangeHandler) {
		let that = this;
		return new Input({
			value: {
				path: sPath,
				type: oType
			},
			enabled: {
				parts: ["ChangeProperties/CanEdit", "ChangeProperties/AuthEdit"],
				formatter: function(a, b) {
					return a && b;
				}
			},
			width: "4rem",
			liveChange: fnLiveChangeHandler != null ? fnLiveChangeHandler.bind(that) : function() {}
			// liveChange: this._updateCurrencyAndRiskFigureBound,
			// validationSuccess: this._updateCurrencyAndRiskFigureBound
		});
	};

	RiskAnalysisTable.prototype._createUpsideDropdown = function(sPath, fnLiveChangeHandler) {
		let that = this;
		let select = new Select({
			tooltip: "Impact",
			items: {
				path: "upside>/results",
				template: new Item({
					text: "{upside>text}",
					key: "{upside>key}"
				})
			},
			selectedKey: {
				path: sPath
			},
			enabled: {
				parts: ["ChangeProperties/CanEdit", "ChangeProperties/AuthEdit"],
				formatter: function(a, b) {
					return a && b;
				}
			},
			forceSelection: false,
			width: "10rem",
			maxWidth: "10rem",
			change: fnLiveChangeHandler != null ? fnLiveChangeHandler.bind(that) : function() {}
		});
		select.setModel(new JSONModel({
			results: impactUpside
		}), "upside");
		return select;
	};

	RiskAnalysisTable.prototype._createDownsideDropdown = function(sPath, fnLiveChangeHandler) {
		let that = this;
		let select = new Select({
			tooltip: "Impact",
			items: {
				path: "downside>/results",
				template: new Item({
					text: "{downside>text}",
					key: "{downside>key}"
				})
			},
			selectedKey: {
				path: sPath
			},
			enabled: {
				parts: ["ChangeProperties/CanEdit", "ChangeProperties/AuthEdit"],
				formatter: function(a, b) {
					return a && b;
				}
			},
			forceSelection: false,
			width: "10rem",
			maxWidth: "10rem",
			change: fnLiveChangeHandler != null ? fnLiveChangeHandler.bind(that) : function() {}
		});
		select.setModel(new JSONModel({
			results: impactDownside
		}), "downside");
		return select;
	};

	RiskAnalysisTable.prototype._getInnerControls = function() {
		if (!this._innerControls) {
			this._innerControls = {
				upsideProbability: this._createInput("UpsideProbability", oInputType, this._changeProbability),
				upsideImpact: this._createUpsideDropdown("UpsideImpact", this._changeUpsideImpact),
				downsideProbability: this._createInput("DownsideProbability", oInputType, this._changeProbability),
				downsideImpact: this._createDownsideDropdown("DownsideImpact", this._changeDownsideImpact),
			};

			// Make sure the controls inherit models and will be destroyed with the parent control
			Object.keys(this._innerControls).forEach(function(sKey) {
				this.addAggregation("_internalControls", this._innerControls[sKey]);
			}.bind(this));
		}
		return this._innerControls;
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	RiskAnalysisTable.prototype.getTableEntryControl = function(sControlName) {
		let mControls = this._getInnerControls();
		return mControls[sControlName];
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	RiskAnalysisTable.prototype._changeUpsideImpact = function(oEvent) {
		let sNewValue = oEvent.getParameter("selectedItem").getKey();
		this.fireEvent("changeUpsideImpact", {
			changedProperty: "UpsideImpact",
			newValue: sNewValue
		});
	};

	RiskAnalysisTable.prototype._changeDownsideImpact = function(oEvent) {
		let sNewValue = oEvent.getParameter("selectedItem").getKey();
		this.fireEvent("changeDownsideImpact", {
			changedProperty: "DownsideImpact",
			newValue: sNewValue
		});
	};

	RiskAnalysisTable.prototype._changeProbability = function(oEvent) {
		let oType = oEvent.getSource().getBinding("value").getType(),
			sNewValue;
		// Due to rounding and tolerance marker issue

		let sRoundValue = oType.parseValue(oEvent.getParameter("newValue"), "string").toString();
		let aValues = sRoundValue.split(".");
		if (sRoundValue.indexOf("e") > -1 || (aValues[0] === "0" && aValues[1] && aValues[1].length > 4)) {
			let oTextobjectContext = oEvent.getSource().getBindingContext();
			let oODataModel = this.getModel();
			sNewValue = oEvent.getSource().setValue(oEvent.getParameter("newValue").indexOf(",") > -1 ? "0,0001" : "0.0001");
		} else {
			sNewValue = oType.formatValue(oType.parseValue(oEvent.getParameter("newValue"),
				"string"), "string"); //Due to Rounding Issue			
		}
		this.fireEvent("changeDownsideProbability", {
			changedProperty: oEvent.getSource().getBinding("value").getPath(),
			newValue: sNewValue
		});
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return RiskAnalysisTable;

});