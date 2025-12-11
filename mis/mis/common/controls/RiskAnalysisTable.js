sap.ui.define([
	"./library", "sap/ui/base/ManagedObject", "sap/ui/core/Control", "sap/ui/core/Item",
	"sap/m/Input", "sap/m/Select", "sap/base/Log", "sap/m/MessageBox", "mis/common/util/MISDevice",
	"mis/common/types/RiskNumber", "mis/common/controls/utils/TableBuilder", "sap/ui/model/json/JSONModel"
], function(
	library, ManagedObject, Control, Item,
	Input, Select, Log, MessageBox, MISDevice,
	RiskNumber, TableBuilder, JSONModel
) {
	"use strict";

	const iMinPXWidthForFullScreenTable = 1400;

	const oType1 = new RiskNumber({
		minIntegerDigits: 1,
		minFractionDigits: 0,
		maxFractionDigits: 1,
		// decimalSeparator: ".",
		// groupingSeparator: ",",
		groupingEnabled: true
	});
	const oType2 = new RiskNumber({
		minIntegerDigits: 1,
		minFractionDigits: 0,
		maxFractionDigits: 2,
		// decimalSeparator: ".",
		// groupingSeparator: ",",
		groupingEnabled: true
	});
	const oType4 = new RiskNumber({
		minIntegerDigits: 1,
		minFractionDigits: 0,
		maxFractionDigits: 4,
		// decimalSeparator: ".",
		// groupingSeparator: ",",
		groupingEnabled: true
	});


	let oI18NBundle;

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	function formatNumber2(sNumber) {
		return oType2.formatValue(sNumber, "string");
	}

	function formatNumber4(sNumber) {
		return oType4.formatValue(sNumber, "string");
	}

	function formatNumber1(sNumber) {
		return oType1.formatValue(sNumber, "string");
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
				riskImpactShareUp: {
					type: "string",
					defaultValue: -1
				},
				riskImpactShareDown: {
					type: "string",
					defaultValue: -1
				},
				riskFigureUp: {
					type: "string",
					defaultValue: -1
				},
				riskFigureDown: {
					type: "string",
					defaultValue: -1
				},
				riskFigureShareUp: {
					type: "string",
					defaultValue: -1
				},
				riskFigureShareDown: {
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
				},
				riskReferenceValue: {
					type: "string",
					defaultValue: 0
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
				changeDownsideImpact: {},
				changeDownsideProbability: {},
				changeUpsideProbability: {}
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
				const bShowOnlyTotalShare = oControl.getShowOnlyTotalShare();
				const bMonetary = oControl.getMonetary();
				const sMode = this._getMode();

				const oTb = new TableBuilder(oRm);

				if (!this.hasVisibleData(oControl, mRisk, bShowOnlyTotalShare)) {
					this.renderPlaceHolder(oRm, oControl);
					return;
				}

				oTb.startTable({
					control: oControl,
					classes: [
						"misRiskAnalysisTable",
						(sMode === "oneLine" ? "misRiskAnalysisTableWideScreen" : ""),
						"sapUiSizeCompact",
						(bEdit ? "misModeEdit" : "misModeDisplay"),
						(bShowOnlyTotalShare ? "misShareOnly" : ""),
						(bMonetary ? "misMonetary" : "")
					]
				});

				oTb.startHead();

				// Output header if set
				if (oControl.getHeader().length > 0) {
					this.renderHeader(oTb, oControl, bMonetary, sMode);
				}

				this.renderBody(oTb, oControl, mRisk, bEdit, bMonetary, bShowOnlyTotalShare, sMode);

				oTb.endTable();

				return;
			},

			hasVisibleData: function(oControl, mRisk, bShowOnlyTotalShare) {
				const bRenderHeader = oControl.getHeader().length > 0;
				const bShowUpsideTotal = mRisk.UpsideImpactTotal >= 0 && mRisk.UpsideProbability >= 0;
				const bShowDownsideTotal = mRisk.DownsideImpactTotal >= 0 && mRisk.DownsideProbability >= 0;
				const bShowUpside = !bShowOnlyTotalShare && mRisk.UpsideImpact >= 0 && mRisk.UpsideProbability >= 0;
				const bShowDownside = !bShowOnlyTotalShare && mRisk.DownsideImpact >= 0 && mRisk.DownsideProbability >=
					0;

				return (bRenderHeader || bShowUpsideTotal || bShowDownsideTotal || bShowUpside || bShowDownside);
			},

			renderHeader: function(oTb, oControl, bMonetary, sMode) {
				oTb.startRow().startCell({
					header: true,
					attributes: {
						colspan: bMonetary ? 4 + (sMode === "oneLine" ? 2 : 0) : 3
					},
					classes: ["misExternalHeader"]
				});
				oControl.getHeader().forEach(oTb.addContent.bind(oTb));
				oTb.endCell().endRow();
			},

			renderBody: function(oTb, oControl, mRisk, bEdit, bMonetary, bShowOnlyTotalShare, sMode) {
				if (bMonetary) {
					this.renderMonetaryHeader(oTb, sMode);
					oTb.endHead().startBody();
					this.renderMonetaryBody(oTb, oControl, mRisk, bEdit, bShowOnlyTotalShare, sMode);
					oTb.endBody();
				} else {
					this.renderNonMonetaryHeader(oTb);
					oTb.endHead().startBody();
					this.renderNonMonetaryBody(oTb, oControl, mRisk, bEdit, bShowOnlyTotalShare);
					oTb.endBody();
				}
			},

			renderPlaceHolder: function(oRm, oControl) {
				oRm.write("<span ");
				oRm.writeControlData(oControl);
				oRm.write("></span>");
			},

			renderMonetaryHeader: function(oTb, sMode) {
				// Output table heading
				oTb.startRow({
						classes: ["misHeader"]
					})

					.cell("", {
						header: true,
						classes: ["misTitles"]
					})

					.cell((sMode === "oneLine" ? oI18NBundle.getText("riskAnalysisTableUpside") + "\u000A" : "") +
						oI18NBundle.getText("riskAnalysisTableImpact"), {
							header: true,
							classes: ["misImpactFullShare"]
						})

					.cell((sMode === "oneLine" ? oI18NBundle.getText("riskAnalysisTableUpside") + "\u000A" : "") +
						oI18NBundle.getText("riskAnalysisTableEquinorShare"), {
							header: true,
							classes: ["misImpact"]
						})

					.cell(oI18NBundle.getText("riskAnalysisTableProbability"), {
						header: true,
						classes: ["misProbability"]
					});

				if (sMode === "oneLine") {
					oTb.cell((sMode === "oneLine" ? oI18NBundle.getText("riskAnalysisTableUpsideFigure") + "\u000A" :
								"") +
							oI18NBundle.getText("riskAnalysisTableImpact"), {
								header: true,
								classes: ["misImpactFullShare"]
							})

						.cell((sMode === "oneLine" ? oI18NBundle.getText("riskAnalysisTableUpsideFigure") + "\u000A" :
								"") +
							oI18NBundle.getText("riskAnalysisTableEquinorShare"), {
								header: true,
								classes: ["misImpact"]
							});
				}

				oTb.endRow();
			},

			renderMonetaryBody: function(oTb, oControl, mRisk, bEdit, bShowOnlyTotalShare, sMode) {

				this.renderMonetaryRow(oTb, oControl, bEdit, sMode, {
					title: oI18NBundle.getText("riskAnalysisTableUpsideImpact"),
					impact: mRisk.UpsideImpact,
					impactShare: mRisk.UpsideImpactTotal,
					probability: mRisk.UpsideProbability,
					figure: mRisk.UpsideFigure,
					figureShare: mRisk.UpsideFigureTotal,
					currency: mRisk.Currency,
					impactControlKey: "upsideImpact",
					impactShareControlKey: "upsideImpactTotal",
					probabilityControlKey: "upsideProbability",
					currencyControKey: "upsideCurrency",
					defaultCurrency: "USD",
					icon: "sap-icon://arrow-top",
					iconTooltip: oI18NBundle.getText("riskUpsideLabelText"),
					totalTooltip: oI18NBundle.getText("riskAnalysisTableImpactUpTotalTooltip"),
					equinorTooltip: oI18NBundle.getText("riskAnalysisTableImpactUpEquinorTooltip")
				});

				if (sMode !== "oneLine") {
					this.renderMonetaryFigureRow(oTb, {
						title: oI18NBundle.getText("riskAnalysisTableUpsideFigure"),
						figure: mRisk.UpsideFigure,
						figureShare: mRisk.UpsideFigureTotal,
						currency: mRisk.Currency,
						defaultCurrency: "USD",
						classFigureFull: "misFigureUpFull",
						classFigureEquinor: "misFigureUpEquinor",
						totalTooltip: oI18NBundle.getText("riskAnalysisTableFigureUpTotalTooltip"),
						equinorTooltip: oI18NBundle.getText("riskAnalysisTableFigureUpEquinorTooltip")
					});
				}

				this.renderMonetaryReferenceValueRow(oTb, oControl, bEdit, bShowOnlyTotalShare, sMode, {
					title: oI18NBundle.getText("riskAnalysisTableReferenceValue"),
					probability: mRisk.RiskReferenceValue,
					probabilityControlKey: "riskReferenceValue"
				});

				this.renderMonetaryRow(oTb, oControl, bEdit, sMode, {
					title: oI18NBundle.getText("riskAnalysisTableDownsideImpact"),
					impact: mRisk.DownsideImpact,
					impactShare: mRisk.DownsideImpactTotal,
					probability: mRisk.DownsideProbability,
					figure: mRisk.DownsideFigure,
					figureShare: mRisk.DownsideFigureTotal,
					currency: mRisk.Currency,
					impactControlKey: "downsideImpact",
					impactShareControlKey: "downsideImpactTotal",
					probabilityControlKey: "downsideProbability",
					currencyControKey: "downsideCurrency",
					defaultCurrency: "USD",
					icon: "sap-icon://arrow-bottom",
					iconTooltip: oI18NBundle.getText("riskDownsideLabelText"),
					totalTooltip: oI18NBundle.getText("riskAnalysisTableImpactDownTotalTooltip"),
					equinorTooltip: oI18NBundle.getText("riskAnalysisTableImpactDownEquinorTooltip")
				});

				if (sMode !== "oneLine") {
					this.renderMonetaryFigureRow(oTb, {
						title: oI18NBundle.getText("riskAnalysisTableDownsideFigure"),
						figure: mRisk.DownsideFigure,
						figureShare: mRisk.DownsideFigureTotal,
						currency: mRisk.Currency,
						defaultCurrency: "USD",
						classFigureFull: "misFigureDownFull",
						classFigureEquinor: "misFigureDownEquinor",
						totalTooltip: oI18NBundle.getText("riskAnalysisTableFigureDownTotalTooltip"),
						equinorTooltip: oI18NBundle.getText("riskAnalysisTableFigureDownEquinorTooltip")
					});
				}
			},

			renderMonetaryRow: function(oTb, oControl, bEdit, sMode, mOptions) {
				const mIcon = {
					type: "icon",
					uri: mOptions.icon,
					classes: ["misIconSpace"],
					attributes: {

					}
				};

				// Show the title irrespective of the sMode
				// oTb.startRow()
				// 	.cell([mIcon, sMode === "oneLine" ? "" : mOptions.title], {
				// 		classes: ["misTitles"],
				// 		attributes: {
				// 			title: sMode !== "oneLine" ? "" : mOptions.iconTooltip
				// 		}
				// 	});

				oTb.startRow()
					.cell([mIcon, mOptions.title], {
						classes: ["misTitles"],
						attributes: {
							title: mOptions.iconTooltip
						}
					});

				if (bEdit) {
					const mControls = oControl._getInnerControls();
					oTb
						.cell([mControls[mOptions.impactShareControlKey], " ", mControls[mOptions.currencyControKey]], {
							classes: "misImpactFullShare",
							attributes: {
								title: mOptions.totalTooltip
							}
						})
						.cell([mControls[mOptions.impactControlKey], " ", mOptions.defaultCurrency], {
							classes: "misImpact",
							attributes: {
								title: mOptions.equinorTooltip
							}
						})
						.cell([mControls[mOptions.probabilityControlKey], " %"], {
							classes: "misProbability"
						});
				} else {
					oTb
						.cell([formatNumber2(mOptions.impactShare), " ", (parseInt(mOptions.impactShare, 10) === -1 ?
							"" : mOptions.currency)], {
							classes: "misImpactFullShare",
							attributes: {
								title: mOptions.totalTooltip
							}
						})
						.cell([formatNumber2(mOptions.impact), " ", (parseInt(mOptions.impact, 10) === -1 ? "" :
							mOptions.defaultCurrency)], {
							classes: "misImpact",
							attributes: {
								title: mOptions.equinorTooltip
							}
						})
						.cell([formatNumber4(mOptions.probability), (parseInt(mOptions.probability, 10) === -1 ? "" :
							" %")], {
							classes: "misProbability"
						});
				}


				if (sMode === "oneLine") {
					this.renderMonetaryFigureFullShareCell(oTb, mOptions);
					this.renderMonetaryFigureEquShareCell(oTb, mOptions);
				}

				oTb.endRow();
			},

			renderMonetaryFigureRow: function(oTb, mOptions) {
				oTb.startRow({
						classes: ["misFigures"]
					})
					.startCell({
						classes: "misTitles"
					})
					.start("span", {
						classes: "misIconSpace"
					}).end()
					.addContent(mOptions.title)
					.endCell();

				this.renderMonetaryFigureFullShareCell(oTb, mOptions);
				this.renderMonetaryFigureEquShareCell(oTb, mOptions);

				oTb.cell()

					.endRow();
			},

			renderMonetaryReferenceValueRow: function(oTb, oControl, bEdit, bShowOnlyTotalShare, sMode, mOptions) {
				oTb.startRow()
					.cell(mOptions.title, {
						classes: ["misTitles"],
						attributes: {
							title: mOptions.title
						}
					});
				if (bEdit) {
					const mControls = oControl._getInnerControls();
					oTb
						.cell([], {
							classes: "misImpactFullShare",
							attributes: {
								title: mOptions.totalTooltip
							}
						})
						.cell([], {
							classes: "misImpact",
							attributes: {
								title: mOptions.equinorTooltip
							}
						})
						.cell([mControls[mOptions.probabilityControlKey], " %"], {
							classes: "misProbability"
						});
				} else {
					oTb
						.cell([], {
							classes: "misImpactFullShare",
							attributes: {
								title: mOptions.totalTooltip
							}
						})
						.cell([], {
							classes: "misImpact",
							attributes: {
								title: mOptions.equinorTooltip
							}
						})
						.cell([formatNumber4(mOptions.probability), (parseInt(mOptions.probability, 10) === -1 ? "" :
							" %")], {
							classes: "misProbability"
						});
				}


				if (sMode === "oneLine") {
					this.renderMonetaryFigureFullShareCell(oTb, mOptions);
					this.renderMonetaryFigureEquShareCell(oTb, mOptions);
				}

				oTb.endRow();
			},


			renderMonetaryFigureFullShareCell: function(oTb, mOptions) {
				oTb.startCell({
						classes: "misImpactFullShare",
						attributes: {
							title: mOptions.totalTooltip
						}
					})
					.start("span", {
						classes: [mOptions.classFigureFull]
					}).addContent(formatNumber2(mOptions.figureShare)).end()
					.addContent(" ")
					.start("span", {
						classes: ["misCurrency"]
					}).addContent(parseInt(mOptions.figureShare, 10) === -1 ? "" : mOptions.currency).end()
					.endCell();
			},

			renderMonetaryFigureEquShareCell: function(oTb, mOptions) {
				oTb.startCell({
						classes: "misImpact",
						attributes: {
							title: mOptions.equinorTooltip
						}
					})
					.start("span", {
						classes: [mOptions.classFigureEquinor]
					}).addContent(formatNumber2(mOptions.figure)).end()
					.addContent(" ")
					.addContent(parseInt(mOptions.figure, 10) === -1 ? "" : mOptions.defaultCurrency)
					.endCell();
			},

			///
			/// Non Monetary
			///

			renderNonMonetaryHeader: function(oTb) {
				// Output table heading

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
			},

			renderNonMonetaryBody: function(oTb, oControl, mRisk, bEdit) {
				this.renderNonMonetaryReferenceValueRow(oTb, oControl, bEdit, {
					title: oI18NBundle.getText("riskAnalysisTableReferenceValue"),
					probability: mRisk.RiskReferenceValue,
					probabilityControlKey: "riskReferenceValue"
				});

				this.renderNonMonetaryRow(oTb, oControl, bEdit, {
					title: oI18NBundle.getText("riskAnalysisTableDownsideNonMonetary"),
					impact: mRisk.DownsideImpact,
					probability: mRisk.DownsideProbability,
					impactControlKey: "downsideNonMonetaryImpact",
					probabilityControlKey: "downsideProbability",
					icon: "sap-icon://arrow-bottom",
					impactTooltip: oI18NBundle.getText("riskAnalysisTableImpactDownNonMonetaryTooltip")
				});
			},

			renderNonMonetaryRow: function(oTb, oControl, bEdit, mOptions) {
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
						.cell([formatNumber1(mOptions.impact)], {
							attributes: {
								title: mOptions.impactTooltip
							}
						})
						.cell([formatNumber4(mOptions.probability), " %"]);
				}

				oTb.endRow();
			},

			renderNonMonetaryReferenceValueRow: function(oTb, oControl, bEdit, mOptions) {
				const mControls = oControl._getInnerControls();

				oTb.startRow()
					.cell(mOptions.title, {
						classes: ["misTitles"],
						attributes: {
							title: mOptions.title
						}
					})
					.cell();
				if (bEdit) {
					oTb
						.cell([mControls[mOptions.probabilityControlKey], " %"]);
				} else {
					oTb
						.cell([formatNumber4(mOptions.probability), " %"]);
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
		this._updateCurrencyAndRiskFigureBound = this._updateCurrencyAndRiskFigure.bind(this);
		this._wWindowWidth = $(window).width();

		this.setAggregation("risk", new RiskAnalysisTableEntry({
			riskImpactUp: {
				path: "UpsideImpactTotal"
			},
			riskImpactDown: {
				path: "DownsideImpactTotal"
			},
			riskImpactShareUp: {
				path: "UpsideImpact"
			},
			riskImpactShareDown: {
				path: "DownsideImpact"
			},
			riskFigureUp: {
				path: "UpsideFigureTotal"
			},
			riskFigureDown: {
				path: "DownsideFigureTotal"
			},
			riskFigureShareUp: {
				path: "UpsideFigure"
			},
			riskFigureShareDown: {
				path: "DownsideFigure"
			},
			probabilityUp: {
				path: "UpsideProbability"
			},
			probabilityDown: {
				path: "DownsideProbability"
			},
			riskReferenceValue: {
				path: "RiskReferenceValue"
			},
			currency: {
				path: "Currency"
			}
		}));

		// this.attachEvent("modelContextChange", this._checkUpdate.bind(this)); // Rerender when Risk is bound
	};

	RiskAnalysisTable.prototype.onAfterRendering = function() {
		//this._updateCurrencyAndRiskFigureBound();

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
			editable: sPath === "RiskReferenceValue" ? false : true,
			width: "4rem",
			liveChange: fnLiveChangeHandler != null ? fnLiveChangeHandler.bind(that) : function() {}
		}).addEventDelegate({
			onkeydown: function(event) {
				if (isNaN(event.key) && event.key !== 'Backspace' && event.key !== '.' && event.key !== 'Delete') {
					event.preventDefault();
				}
			}
		});
	};

	RiskAnalysisTable.prototype._getInnerControls = function() {
		if (!this._innerControls) {
			const oCurrencyUp = new Select({
				items: {
					path: "vh>/CurrencyVHSet",
					template: new Item({
						text: "{vh>Currency}",
						key: "{vh>Currency}"
					})
				},
				selectedKey: {
					path: "Currency"
				},
				enabled: {
					parts: ["ChangeProperties/CanEdit", "ChangeProperties/AuthEdit"],
					formatter: function(a, b) {
						return a && b;
					}
				},
				forceSelection: false,
				width: "5rem",
				maxWidth: "5rem"
				// liveChange: this._updateCurrencyAndRiskFigureBound
			});
			const oCurrencyDown = oCurrencyUp.clone();

			this._innerControls = {
				upsideProbability: this._createInput("UpsideProbability", oType4, this._changeUpsideProbability),
				upsideImpact: this._createInput("UpsideImpact", oType2),
				upsideImpactTotal: this._createInput("UpsideImpactTotal", oType2),
				upsideCurrency: oCurrencyUp,

				riskReferenceValue: this._createInput("RiskReferenceValue", oType4),

				downsideProbability: this._createInput("DownsideProbability", oType4, this._changeDownsideProbability),
				downsideImpact: this._createInput("DownsideImpact", oType2),
				downsideImpactTotal: this._createInput("DownsideImpactTotal", oType2),
				downsideNonMonetaryImpact: this._createInput("DownsideImpact", oType1, this._changeDownsideImpact),
				downsideCurrency: oCurrencyDown
			};

			// Make sure the controls inherit models and will be destroyed with the parent control
			Object.keys(this._innerControls).forEach(function(sKey) {
				this.addAggregation("_internalControls", this._innerControls[sKey]);
			}.bind(this));
		}
		return this._innerControls;
	};

	RiskAnalysisTable.prototype._updateCurrencyAndRiskFigure = function() {
		const oDom = this.getDomRef();
		const mRisk = this.getRisk();
		if (!oDom || !this.getEditMode() || !mRisk || !mRisk.RiskCategoryMonetary) {
			// No update needed
			return;
		}

		const mControls = this._getInnerControls();
		setTimeout(function() {
			const sCurrentValue = mControls.upsideCurrency.getSelectedKey();

			// Update Impact currency
			const oCurrencyNodes = oDom.querySelectorAll(".misCurrency");
			for (let i = 0; i < oCurrencyNodes.length; ++i) {
				oCurrencyNodes[i].textContent = sCurrentValue;
			}

			// Update Risk Figures
			const fUpImpactFull = fnParseNumber(mControls["upsideImpactTotal"].getValue());
			const fUpImpactEquinor = fnParseNumber(mControls["upsideImpact"].getValue());
			const fUpProbability = (fnParseNumber(mControls["upsideProbability"].getValue()) / 100);
			const fDownImpactFull = fnParseNumber(mControls["downsideImpactTotal"].getValue());
			const fDownImpactEquinor = fnParseNumber(mControls["downsideImpact"].getValue());
			const fDownProbability = (fnParseNumber(mControls["downsideProbability"].getValue()) / 100);

			const fUpFigureFull = fUpImpactFull * fUpProbability;
			const fUpFigureEquinor = fUpImpactEquinor * fUpProbability;
			const fDownFigureFull = fDownImpactFull * fDownProbability;
			const fDownFigureEquinor = fDownImpactEquinor * fDownProbability;

			oDom.querySelector(".misFigureUpFull").textContent = isNaN(fUpFigureFull) ? "" : formatNumber2(
				fUpFigureFull);
			oDom.querySelector(".misFigureUpEquinor").textContent = isNaN(fUpFigureEquinor) ? "" : formatNumber2(
				fUpFigureEquinor);
			oDom.querySelector(".misFigureDownFull").textContent = isNaN(fDownFigureFull) ? "" : formatNumber2(
				fDownFigureFull);
			oDom.querySelector(".misFigureDownEquinor").textContent = isNaN(fDownFigureEquinor) ? "" : formatNumber2(
				fDownFigureEquinor);
		}, 0);
	};

	RiskAnalysisTable.prototype._updateReferenceValue = function() {
		const mControls = this._getInnerControls();
		let oUpProbability = mControls["upsideProbability"];
		const fUpProbability = mControls["upsideProbability"].getValue();
		let oDownProbability = mControls["downsideProbability"];
		const fDownProbability = mControls["downsideProbability"].getValue();
		let oReferenceValue = mControls["riskReferenceValue"];

		let fUpDownTotalProbability, fReferenceValueProbability;
		if (this.getMonetary()) {
			fUpDownTotalProbability = fnParseNumber(fUpProbability) + fnParseNumber(fDownProbability);
		} else {
			fUpDownTotalProbability = fnParseNumber(fDownProbability);
		}
		if (fUpDownTotalProbability > 100 && this.getMonetary()) {
			oUpProbability.setValueState(sap.ui.core.ValueState.Error);
			oUpProbability.setValueStateText(oI18NBundle.getText("riskAnalysisTableMonetaryTotalError"));
			oUpProbability.setValue("");
			oDownProbability.setValueState(sap.ui.core.ValueState.Error);
			oDownProbability.setValueStateText(oI18NBundle.getText("riskAnalysisTableMonetaryTotalError"));
			oDownProbability.setValue("");
			fUpDownTotalProbability = 0;
		} else if (fUpDownTotalProbability > 100 && !this.getMonetary()) {
			oDownProbability.setValueState(sap.ui.core.ValueState.Error);
			oDownProbability.setValueStateText(oI18NBundle.getText("riskAnalysisTableNonMonetaryValidationError"));
			oDownProbability.setValue("");
			fUpDownTotalProbability = 0;
		} else {
			oUpProbability.setValueState(sap.ui.core.ValueState.None);
			oDownProbability.setValueState(sap.ui.core.ValueState.None);
		}
		fReferenceValueProbability = 100 - fUpDownTotalProbability;
		oReferenceValue.setValue(fReferenceValueProbability);

	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	RiskAnalysisTable.prototype.getTableEntryControl = function(sControlName) {
		let mControls = this._getInnerControls();
		return mControls[sControlName];
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	RiskAnalysisTable.prototype._changeDownsideImpact = function(oEvent) {
		let oType = oEvent.getSource().getBinding("value").getType();
		let sNewValue = oType.formatValue(oType.parseValue(oEvent.getParameter("newValue"),
			"string"), "string"); //Due to Rounding Issue

		this.fireEvent("changeDownsideImpact", {
			changedProperty: oEvent.getSource().getBinding("value").getPath(),
			newValue: sNewValue
		});
	};

	RiskAnalysisTable.prototype._changeDownsideProbability = function(oEvent) {
		const mControls = this._getInnerControls();
		let bMonetary = this.getMonetary();
		if (isFinite(oEvent.getParameter("newValue"))) {
			let oType = oEvent.getSource().getBinding("value").getType();
			let sNewValue;
			// Due to rounding and tolerance marker issue
			let sRoundValue = oType.parseValue(oEvent.getParameter("newValue"), "string").toString();
			// Value should be positive and less than 100
			if (sRoundValue >= 0 && sRoundValue <= 100 || sRoundValue === "-1") {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
				let aValues = sRoundValue.split(".");
				if (sRoundValue.indexOf("e") > -1 || (aValues[0] === "0" && aValues[1] && aValues[1].length > 4)) {
					sNewValue = oEvent.getSource().setValue(oEvent.getParameter("newValue").indexOf(",") > -1 ? "0,0001" : "0.0001");
				} else {
					sNewValue = oType.formatValue(oType.parseValue(oEvent.getParameter("newValue"),
						"string"), "string"); //Due to Rounding Issue			
				}
				this.fireEvent("changeDownsideProbability", {
					changedProperty: oEvent.getSource().getBinding("value").getPath(),
					newValue: sNewValue
				});
				this._updateReferenceValue();
			} else {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
				oEvent.getSource().setValueStateText(oI18NBundle.getText("riskAnalysisTableDownsideProbabilityValidationError"));
				if (bMonetary && sRoundValue > 100) {
					mControls["riskReferenceValue"].setValue(100 - mControls["upsideProbability"].getValue());
				} else {
					mControls["riskReferenceValue"].setValue(100);
				}
				mControls["downsideProbability"].setValue("");
			}
		} else {
			oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			oEvent.getSource().setValueStateText(oI18NBundle.getText("riskAnalysisTableDownsideProbabilityValidationError"));
			oEvent.getSource().setValue("");
			let iUpsideProbValue = mControls["upsideProbability"].getValue();
			if (bMonetary && isFinite(iUpsideProbValue)) {
				mControls["riskReferenceValue"].setValue(100 - iUpsideProbValue);
			} else {
				mControls["riskReferenceValue"].setValue(100);
			}
		}
	};

	RiskAnalysisTable.prototype._changeUpsideProbability = function(oEvent) {
		const mControls = this._getInnerControls();
		let bMonetary = this.getMonetary();
		if (isFinite(oEvent.getParameter("newValue"))) {
			// Value should be positive and less than 100
			let oType = oEvent.getSource().getBinding("value").getType(),
				sRoundValue = oType.parseValue(oEvent.getParameter("newValue"), "string").toString();
			if (sRoundValue >= 0 && sRoundValue <= 100 || sRoundValue === "-1") {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
				this._updateReferenceValue();
			} else {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
				oEvent.getSource().setValueStateText(oI18NBundle.getText("riskAnalysisTableUpsideProbabilityValidationError"));
				if (bMonetary && sRoundValue > 100) {
					mControls["riskReferenceValue"].setValue(100 - mControls["downsideProbability"].getValue());
				}
				mControls["upsideProbability"].setValue("");
			}
		} else {
			oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			oEvent.getSource().setValueStateText(oI18NBundle.getText("riskAnalysisTableUpsideProbabilityValidationError"));
			oEvent.getSource().setValue("");
			let iDownsideProbValue = mControls["downsideProbability"].getValue();
			if (bMonetary && isFinite(iDownsideProbValue)) {
				mControls["riskReferenceValue"].setValue(100 - iDownsideProbValue);
			}

		}
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return RiskAnalysisTable;

});