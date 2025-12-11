/* eslint-disable sap-no-element-creation, sap-no-dom-insertion */
sap.ui.define([
	"sap/ui/thirdparty/jquery",
	"sap/ui/thirdparty/d3",
	"sap/ui/core/Control",
	"sap/ui/core/Item",
	"sap/ui/core/Popup",
	"sap/base/Log",
	"sap/ui/model/json/JSONModel",
	"mis/common/controls/RiskMapChartItem",
	"mis/common/controls/RiskMapChartOption",
	"mis/common/controls/ChartBase",
	"mis/common/controls/ChartHelper",
	"mis/common/controls/Container",
	"mis/common/util/MISDevice",
	"mis/common/constants/constants"

	/* eslint-disable max-params, max-statements */
], function(
	jQuery, d3, Control, Item, Popup, Log, JSONModel, RiskMapChartItem, RiskMapChartOption, ChartBase, ChartHelper, Container, MISDevice, constants
) {
	/* eslint-enable max-params, max-statements */
	"use strict";

	function fnEncodeAttribute(sInput) {
		return sInput.replace(/[&<>"']*/g, "");
	}

	let mChartData = {
		transitionDuration: 1500,
		sizes: {
			width: 100,
			height: 65
		},
		probabilityAxisScale: {
			1: {
				xDomain: [0, 0.01, 0.05, 0.1, 0.15, 0.25, 0.4, 0.6, 1],
				xRange: [0, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100],
				xTickLabels: [0, 0.01, 0.05, 0.1, 0.15, 0.25, 0.4, 0.6, 0],
			},
			2: {
				xDomain: [0, 0.0001, 0.001, 0.01, 0.05, 0.1, 0.25, 0.5, 1],
				xRange: [0, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100],
				// xRange: [0, 11.1, 22.2, 33.3, 44.4, 55.5, 66.6, 77.7, 88.9, 100],
				xTickLabels: [0, 0.0001, 0.001, 0.01, 0.05, 0.1, 0.25, 0.5, 0],
			}
		},
		monetaryDimensions: {
			1: {
				maxY: 5000,
				minY: -5000,
				minX: 0,
				maxX: 1,
				yDomain: [5000, 2500, 1500, 1000, 750, 500, 100, 0, -100, -500, -750, -1000, -1500, -2500, -5000],
				yDomain2: [
					0, 3.9, 4, 4.5, 5, 5.9, 6, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8,
					6.9, 7, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 8, 9.9
				],
				yTickLabels2: {
					1: "(1-3)",
					2: "\u2014",
					4: "(4-5)",
					6: "\u2014",
					10: "6",
					16: "\u2014",
					20: "7",
					25: "\u2014",
					26: "(8-9)"
				},
				isoLines: {
					1: [{
						value: 50,
						color: "#cccccc"
					}, {
						value: 250,
						color: "#b3b3b3"
					}, {
						value: -50,
						color: "#cccccc"
					}, {
						value: -250,
						color: "#b3b3b3"
					}],
					2: [{
						value: 5,
						color: "#cccccc"
					}, {
						value: 50,
						color: "#b3b3b3"
					}, {
						value: -5,
						color: "#cccccc"
					}, {
						value: -50,
						color: "#b3b3b3"
					}]
				}
			},
			2: {
				maxY: 1500,
				minY: -1500,
				minX: 0,
				maxX: 1,
				yDomain: [1500, 750, 250, 150, 75, 25, 10, 0, -10, -25, -75, -150, -250, -750, -1500],
				yDomain2: [
					0, 1, 3, 3.9, 4, 4.2, 4.4, 4.5, 4.7, 4.9, 5, 5.2, 5.4, 5.5, 5.7,
					5.9, 6, 6.15, 6.3, 6.45, 6.5, 6.65, 6.8, 6.9, 7, 7.5, 8, 9.9
				],
				yTickLabels2: {
					2: "(1-3)",
					4: "\u2014",
					7: "4",
					10: "\u2014",
					13: "5",
					16: "\u2014",
					20: "6",
					24: "\u2014",
					27: "(7-9)"
				},
				isoLines: {
					1: [{
						value: 5,
						color: "#cccccc"
					}, {
						value: 50,
						color: "#b3b3b3"
					}, {
						value: -5,
						color: "#cccccc"
					}, {
						value: -50,
						color: "#b3b3b3"
					}],
					2: [{
						value: 1,
						color: "#cccccc"
					}, {
						value: 10,
						color: "#b3b3b3"
					}, {
						value: -1,
						color: "#cccccc"
					}, {
						value: -10,
						color: "#b3b3b3"
					}]
				}
			},
			3: {
				maxY: 1000,
				minY: -1000,
				minX: 0,
				maxX: 1,
				yDomain: [1000, 250, 100, 50, 25, 10, 5, 0, -5, -10, -25, -50, -100, -250, -1000],
				yDomain2: [
					0, 0.7, 1.4, 2.1, 2.6, 3.5, 3.9, 4, 4.2, 4.4, 4.6, 4.8, 4.9, 5,
					5.2, 5.4, 5.6, 5.8, 5.9, 6, 6.2, 6.4, 6.6, 6.7, 6.8, 7, 8, 9.9
				],
				yTickLabels2: {
					2: "(1-3)",
					7: "\u2014",
					10: "4",
					13: "\u2014",
					16: "5",
					19: "\u2014",
					22: "6",
					25: "\u2014",
					26: "(7-9)"
				},
				isoLines: {
					1: [{
						value: 1,
						color: "#cccccc"
					}, {
						value: 10,
						color: "#b3b3b3"
					}, {
						value: -1,
						color: "#cccccc"
					}, {
						value: -10,
						color: "#b3b3b3"
					}],
					2: [{
						value: 0.1,
						color: "#cccccc"
					}, {
						value: 1,
						color: "#b3b3b3"
					}, {
						value: -0.1,
						color: "#cccccc"
					}, {
						value: -1,
						color: "#b3b3b3"
					}]
				}
			},
			4: {
				maxY: 100,
				minY: -100,
				minX: 0,
				maxX: 1,
				yDomain: [100, 25, 10, 5, 2.5, 1, 0.01, 0, -0.01, -1, -2.5, -5, -10, -25, -100],
				yDomain2: [
					0, 0.7, 1.4, 2.1, 2.6, 3.5, 3.9, 4, 4.2, 4.4, 4.6, 4.8, 4.9, 5,
					5.2, 5.4, 5.6, 5.8, 5.9, 6, 6.2, 6.4, 6.6, 6.7, 6.8, 7, 8, 9.9
				],
				yTickLabels2: {
					2: "(1-3)",
					7: "\u2014",
					10: "4",
					13: "\u2014",
					16: "5",
					19: "\u2014",
					22: "6",
					25: "\u2014",
					26: "(7-9)"
				},
				isoLines: {
					1: [{
						value: 1,
						color: "#cccccc"
					}, {
						value: 10,
						color: "#b3b3b3"
					}, {
						value: -1,
						color: "#cccccc"
					}, {
						value: -10,
						color: "#b3b3b3"
					}],
					2: [{
						value: 0.01,
						color: "#cccccc"
					}, {
						value: 0.1,
						color: "#b3b3b3"
					}, {
						value: -0.01,
						color: "#cccccc"
					}, {
						value: -0.1,
						color: "#b3b3b3"
					}]
				}

			}
		}
	};


	let RiskMapChart = ChartBase.extend("mis.common.controls.RiskMapChart", {
		metadata: {
			properties: {
				// Labels
				xAxisLabel: {
					type: "string",
					defaultValue: ""
				},
				yAxisUnitLabel: {
					type: "string",
					defaultValue: ""
				},
				yAxisLabel: {
					type: "string",
					defaultValue: ""
				},
				yAxis2Label: {
					type: "string",
					defaultValue: ""
				},
				showReferenceText: {
					type: "boolean",
					defaultValue: false
				},
				// Chart options
				monetaryDimension: {
					type: "string",
					defaultValue: "1"
				},
				nonMonetaryDimension: {
					type: "string",
					defaultValue: "1"
				},
				probabilityAxisScale: {
					type: "string",
					defaultValue: "1"
				},
				bubbleSize: {
					type: "string",
					defaultValue: "2"
				},
				showYAxis: {
					type: "boolean",
					defaultValue: false
				},
				showYAxis2: {
					type: "boolean",
					defaultValue: false
				},
				showUpsideDownsideLink: {
					type: "boolean",
					defaultValue: false
				},
				isoLineSteps: {
					type: "string",
					defaultValue: "5"
				},
				disableAnimations: {
					type: "boolean",
					defaultValue: false
				},
				riskShareTotal: {
					type: "boolean",
					defaultVallue: false
				},
				showAllItems: {
					type: "boolean",
					defaultVallue: false
				},
				editMode: { // allows to move risks within small radius
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				items: {
					type: "mis.common.controls.RiskMapChartItem",
					multiple: true,
					singularName: "item"
				},
				legendItems: {
					type: "mis.common.controls.ChartLegendItem",
					multiple: true,
					singularName: "legendItem"
				}
			},
			events: {
				press: {},
				riskMoved: {} // Fires when a risk is moved in editMode
			},
			defaultAggregation: "items"
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misRiskMap");
				oRm.writeClasses();
				oRm.addStyle("width", fnEncodeAttribute(oControl.getWidth()));
				oRm.addStyle("height", fnEncodeAttribute(oControl.getHeight()));
				oRm.addStyle("overflow", "hidden");
				oRm.writeStyles();
				oRm.write(">");

				oRm.write("</div>");
			}
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RiskMapChart.prototype.init = function() {
		this._oChart = null;
		this._drawTimeout = null;

		this._onMouseDownBound = this._onMouseDown.bind(this);
		this._onMouseUpBound = this._onMouseUp.bind(this);
		this._onMouseMoveBound = this._onMouseMove.bind(this);

		this.bindProperty("xAxisLabel", "i18n>riskChartXAxisLabel");
		this.bindProperty("yAxisUnitLabel", "i18n>generalMill");
		this.bindProperty("yAxisLabel", "i18n>riskChartYAxisLabel");
		this.bindProperty("yAxis2Label", "i18n>riskChartYAxis2Label");
	};

	RiskMapChart.prototype.exit = function() {
		clearTimeout(this._timeoutAxesChanged);
		clearTimeout(this._timeoutAxisLabelChanged);
		clearTimeout(this._timeoutDimensionChanged);
		clearTimeout(this._timeoutIsoLinesChanged);
		clearTimeout(this._timeoutItemsAggregationChanged);
		clearTimeout(this._timeoutLegendItemsAggregationChanged);
		delete this._oChart;
	};

	RiskMapChart.prototype.onAfterRendering = function() {
		if (sap.ui.Device.browser.msie) {
			// IE needs complete re-rendering as it sometimes removes elements from the SVG. Still investigating, but it does not happen in any other browser
			this._oChart = null;
		}
		let oDom = this.getDomRef();
		oDom.appendChild(this._getChartSvg());
	};

	RiskMapChart.prototype.invalidate = function(oSource) {
		if (oSource instanceof Item) {
			this._legendItemsAggregationChanged();
		} else {
			Control.prototype.invalidate.apply(this, arguments);
		}
	};

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////



	//////////////////////////////////////////////// Event Handlers ////////////////////////////////////////////////

	RiskMapChart.prototype.onclick = function( /* oEvent */ ) {
		this.firePress({});
	};

	RiskMapChart.prototype.onPopupChanged = function() {
		// Overwritten from Chart -> Do not invalidate
		this._itemsAggregationChanged();
	};

	/////////////////////////////////////////////// Property Mutators //////////////////////////////////////////////


	RiskMapChart.prototype.setRiskShareTotal = function(bValue) {
		this.setProperty("riskShareTotal", bValue);

		if (bValue) {
			this.bindProperty("yAxisLabel", "i18n>riskChartYAxisLabelPR");
		} else {
			this.bindProperty("yAxisLabel", "i18n>riskChartYAxisLabel");
		}

		this._refreshChart();
		return this;
	};

	RiskMapChart.prototype.setMonetaryDimension = function(sValue) {
		this.setProperty("monetaryDimension", sValue, true);
		this._dimensionChanged();
		return this;
	};
	RiskMapChart.prototype.setProbabilityAxisScale = function(sValue) {
		this.setProperty("probabilityAxisScale", sValue, true);
		this._dimensionChanged();
		return this;
	};
	RiskMapChart.prototype.setNonMonetaryDimension = function(sValue) {
		this.setProperty("nonMonetaryDimension", sValue, true);
		this._dimensionChanged();
		return this;
	};

	RiskMapChart.prototype._dimensionChanged = function() {
		// Other Timeouts are not needed any more
		clearTimeout(this._timeoutAxesChanged);
		clearTimeout(this._timeoutItemsAggregationChanged);
		clearTimeout(this._timeoutIsoLinesChanged);

		clearTimeout(this._timeoutDimensionChanged);

		if (!this._bInitilized || !this.getDomRef()) {
			return;
		}
		this._timeoutDimensionChanged = setTimeout(this._refreshChart.bind(this), 0);
	};

	RiskMapChart.prototype.setIsoLineSteps = function(sValue) {
		this.setProperty("isoLineSteps", sValue, true);
		this._isoLinesChanged();
		return this;
	};

	RiskMapChart.prototype._isoLinesChanged = function() {
		clearTimeout(this._timeoutIsoLinesChanged);

		if (!this._bInitilized || !this.getDomRef()) {
			return;
		}
		this._timeoutIsoLinesChanged = setTimeout(this._createIsolines.bind(this), 0);
	};


	RiskMapChart.prototype.setShowYAxis = function(sValue) {
		this.setProperty("showYAxis", sValue, true);
		this._axesChanged();
		return this;
	};

	RiskMapChart.prototype.setShowYAxis2 = function(sValue) {
		this.setProperty("showYAxis2", sValue, true);
		this._axesChanged();
		return this;
	};

	RiskMapChart.prototype.setShowReferenceText = function(sValue) {
		this.setProperty("showReferenceText", sValue, true);
		this._axesChanged();
		return this;
	};

	RiskMapChart.prototype._axesChanged = function() {
		clearTimeout(this._timeoutAxesChanged);

		if (!this._bInitilized || !this.getDomRef()) {
			return;
		}
		this._timeoutAxesChanged = setTimeout(this._updateAxes.bind(this), 0);
	};


	RiskMapChart.prototype.setYAxisUnitLabel = function(sText) {
		this.setProperty("yAxisUnitLabel", sText, true);
		this._axisLabelChanged();
		return this;
	};

	RiskMapChart.prototype.setXAxisLabel = function(sText) {
		this.setProperty("xAxisLabel", sText, true);
		this._axisLabelChanged();
		return this;
	};

	RiskMapChart.prototype.setYAxisLabel = function(sText) {
		this.setProperty("yAxisLabel", sText, true);
		this._axisLabelChanged();
		return this;
	};

	RiskMapChart.prototype.setYAxis2Label = function(sText) {
		this.setProperty("yAxis2Label", sText, true);
		this._axisLabelChanged();
		return this;
	};

	RiskMapChart.prototype._axisLabelChanged = function() {
		clearTimeout(this._timeoutAxisLabelChanged);

		if (!this._bInitilized || !this.getDomRef()) {
			return;
		}
		this._timeoutAxisLabelChanged = setTimeout(this._updateAxisLabels.bind(this), 0);
	};


	RiskMapChart.prototype.setBubbleSize = function(iValue) {
		this.setProperty("bubbleSize", iValue, true);

		if (!this._bInitilized || !this.getDomRef()) {
			return this;
		}
		this._calculateSizesBubbles();
		this._itemsAggregationChanged();
		return this;
	};

	RiskMapChart.prototype.setShowUpsideDownsideLink = function(bValue) {
		this.setProperty("showUpsideDownsideLink", bValue, true);
		this._itemsAggregationChanged();
		return this;
	};


	RiskMapChart.prototype.setVisible = function(bValue) {
		this.setProperty("visible", bValue, true);
		this._bInitilized = false;
		if (!bValue)
			delete this._oChart;
		return this;
	};

	RiskMapChart.prototype.setEditMode = function(bValue) {
		this.setProperty("editMode", bValue, true);
		this._changeEditState();
		return this;
	};


	///////////////////////////////////////////// Aggregation Mutators /////////////////////////////////////////////

	RiskMapChart.prototype.addItem = function(oItem) {
		const result = this.addAggregation("items", oItem, true);
		this._itemsAggregationChanged();
		return result;
	};

	RiskMapChart.prototype.removeItem = function(oItem) {
		const result = this.removeAggregation("items", oItem, true);
		this._itemsAggregationChanged();
		return result;
	};

	RiskMapChart.prototype.insertItem = function(oItem, iIndex) {
		const result = this.insertAggregation("items", oItem, iIndex, true);
		this._itemsAggregationChanged();
		return result;
	};

	RiskMapChart.prototype.removeAllItems = function() {
		const result = this.removeAllAggregation("items", true);
		this._itemsAggregationChanged();
		return result;
	};

	RiskMapChart.prototype.destroyItems = function() {
		const result = this.destroyAggregation("items", true);
		this._itemsAggregationChanged();
		return result;
	};

	RiskMapChart.prototype._itemsAggregationChanged = function() {
		clearTimeout(this._timeoutItemsAggregationChanged);

		if (!this._bInitilized || !this.getDomRef()) {
			return;
		}
		this._timeoutItemsAggregationChanged = setTimeout(this._updateBubbles.bind(this), 0);
	};



	RiskMapChart.prototype.addLegendItem = function(oItem) {
		if (!oItem.getProperty("visible")) {
			return;
		}
		const result = this.addAggregation("legendItems", oItem, true);
		this._legendItemsAggregationChanged();
		return result;
	};

	RiskMapChart.prototype.removeLegendItem = function(oItem) {
		const result = this.removeAggregation("legendItems", oItem, true);
		this._legendItemsAggregationChanged();
		return result;
	};

	RiskMapChart.prototype.insertLegendItem = function(oItem, iIndex) {
		const result = this.insertAggregation("legendItems", oItem, iIndex, true);
		this._legendItemsAggregationChanged();
		return result;
	};

	RiskMapChart.prototype.removeAllLegendItems = function() {
		const result = this.removeAllAggregation("legendItems", true);
		this._legendItemsAggregationChanged();
		return result;
	};

	RiskMapChart.prototype.destroyLegendItems = function() {
		const result = this.destroyAggregation("legendItems", true);
		this._legendItemsAggregationChanged();
		return result;
	};

	RiskMapChart.prototype._legendItemsAggregationChanged = function() {
		clearTimeout(this._timeoutLegendItemsAggregationChanged);

		if (!this._bInitilized || !this.getDomRef()) {
			return;
		}
		this._timeoutLegendItemsAggregationChanged = setTimeout(this._updateLegend.bind(this), 0);
	};


	//////////////////////////////////////////////// Private Methods ///////////////////////////////////////////////

	RiskMapChart.prototype._getChartSvg = function() {
		if (!this._oChart) {
			this._initializeChart();
		}
		return this._oChart.node();
	};

	RiskMapChart.prototype._initializeChart = function() {
		this._bInitilized = true;
		this._mSizes = {};
		this._calculateSizesMain();
		this._createChartElement();
		this._createBackground();
		this._createAxes();

		this._toggleBubblePopupBound = this.toggleBubblePopup.bind(this);
		if (!this._bShowPopupListenerAttached) {
			this._oChart.on(MISDevice.isMobile() ? "touchstart" : "click", this._toggleBubblePopupBound);
			this._bShowPopupListenerAttached = true;
		}

		this._refreshChart();
	};

	RiskMapChart.prototype._refreshChart = function() {
		if (!this.getDomRef()) {
			return;
		}
		let monDimension = 1;
		if (this.getMonetaryDimension() !== "") {
			monDimension = parseInt(this.getMonetaryDimension(), 10);
		}
		let probDimension = 1;
		if (this.getProbabilityAxisScale() !== "") {
			probDimension = parseInt(this.getProbabilityAxisScale(), 10);
		}
		this._mDimensions = mChartData.monetaryDimensions[monDimension];
		this._probDimension = mChartData.probabilityAxisScale[probDimension];
		this._isoLines = mChartData.monetaryDimensions[monDimension].isoLines[probDimension];
		this._calculateSizesBubbles();
		this._createScales();
		this._createIsolines();
		this._updateAxes();
		this._updateAxisLabels();
		this._updateLegend();
		this._updateBubbles();
	};

	RiskMapChart.prototype._calculateSizesMain = function() {
		this._mSizes.main = {
			w: mChartData.sizes.width,
			h: mChartData.sizes.height,
			halfW: mChartData.sizes.width * 0.5,
			halfH: mChartData.sizes.height * 0.5,
			marginW: mChartData.sizes.width * 0.02,
			marginH: mChartData.sizes.height * 0.02,
			marginBigLeft: mChartData.sizes.width * 0.075,
			marginBigRight: mChartData.sizes.width * 0.05,
			marginBigTop: mChartData.sizes.height * 0.04,
			marginBigBottom: mChartData.sizes.height * 0.085,
			marginLeftAddition: mChartData.sizes.height * 0.01,
			marginRightAddition: mChartData.sizes.height * 0.005,
			marginTopAddition: mChartData.sizes.height * 0.01,
			marginBottomAddition: 0
		};

		this._mSizes.tickPaddingX = mChartData.sizes.height * 0.008;
		this._mSizes.tickSizeX = mChartData.sizes.height * 0.02;
		this._mSizes.tickPaddingY = mChartData.sizes.width * 0.01;
		this._mSizes.tickSizeY = mChartData.sizes.width * 0.0125;
		this._mSizes.legendHeight = mChartData.sizes.height * 0.075;
		this._mSizes.average = (mChartData.sizes.width + mChartData.sizes.height) / 2;
		this._mSizes.text = this._mSizes.average * 0.0175;
		this._mSizes.label = this._mSizes.average * 0.0185;
		this._mSizes.legendText = this._mSizes.average * 0.0175;


		this._mSizes.bubbleText = this._mSizes.average * 0.0175;
		this._mSizes.stroke = this._mSizes.average * 0.0025;


		let sTextShadow = "white 0px 0px 6px"; // Increase legibility

		// Make text legible by removing the stroke and onl showing the fill.
		this._mTexts = {
			label: {
				attributes: {
					"text-anchor": "begin",
					"fill": "black",
					"stroke-width": "0"
				},
				styles: {
					"font-weight": "bold",
					"font-size": this._mSizes.label + "px",
					"text-shadow": sTextShadow
				}
			},
			legend: {
				attributes: {
					"text-anchor": "begin",
					"fill": "black",
					"stroke-width": "0"
				},
				styles: {
					"font-weight": "bold",
					"font-size": (this._mSizes.legendText * 0.8) + "px",
					"text-shadow": sTextShadow
				}
			},
			bubble: {
				attributes: {
					"text-anchor": "middle",
					"fill": "black",
					"stroke-width": "0",
					"y": (this._mSizes.bubbleText * 0.25) + "px"
				},
				styles: {
					"font-weight": "bold",
					"font-size": this._mSizes.bubbleText + "px",
					"text-shadow": sTextShadow
				}
			},
			axis: {
				attributes: {
					"fill": "#696969",
					"stroke-width": "0"
				},
				styles: {
					"font-weight": "bold",
					"font-size": this._mSizes.text + "px",
					"text-shadow": sTextShadow
				}
			}
		};
	};

	RiskMapChart.prototype._calculateSizesBubbles = function() {
		let iBubbleSize = parseInt(this.getBubbleSize(), 0);
		this._mSizes.bubble = this._mSizes.average * (iBubbleSize + 1) * 0.0125;
		this._mSizes.bubbleMaxOffset = this._mSizes.average * 3 * 0.0125;
		this._mSizes.rect = this._mSizes.bubble * 1.75;
		this._mSizes.rectOffset = 0 - (this._mSizes.text / 2.25);

		let fAverage = (this.getDomRef().offsetWidth + this.getDomRef().offsetHeight) / 2;
		if (fAverage !== 0) {
			this._mSizes.dasharray = "0.4, " + (0.3 + 1 / (fAverage * 0.006));
			this._mSizes.lineDasharray = "0.3, " + (0.3 + 1 / (fAverage * 0.006));
		}
	};

	RiskMapChart.prototype._createGradient = function(sGradientName, sColor, sMarkerColor, mAttributes) {
		if (!this._oChart) {
			this._initializeChart();
		}
		let oSvg = this._oChart.node();
		let oDefs = oSvg.querySelector("defs");
		if (!oDefs) {
			oDefs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
			oSvg.appendChild(oDefs);
		}

		let oGradient = oDefs.querySelector("#" + sGradientName);
		if (!oGradient) {
			oGradient = document.createElementNS("http://www.w3.org/2000/svg", "linearGradient");
			for (let sName in mAttributes) {
				if (mAttributes.hasOwnProperty(sName)) {
					oGradient.setAttribute(sName, mAttributes[sName]);
				}
			}
			oDefs.appendChild(oGradient);
		}
		oGradient.id = sGradientName;


		let oStops = oGradient.querySelectorAll("stop");
		if (oStops.length === 0) {
			oGradient.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "stop"));
			oGradient.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "stop"));
			oStops = oGradient.querySelectorAll("stop");
		}

		oStops[0].setAttribute("offset", "80%");
		oStops[0].setAttribute("stop-color", sColor);
		oStops[0].setAttribute("stop-opacity", "1");

		oStops[1].setAttribute("offset", "20%");
		oStops[1].setAttribute("stop-color", sMarkerColor);
		oStops[1].setAttribute("stop-opacity", "1");
	};

	/* eslint-disable complexity, max-statements */
	RiskMapChart.prototype._createBubbleData = function(oItem, i) {
		const aMessages = [];
		const bShowTotal = this.getRiskShareTotal();

		const bReputational = oItem.getReputationalEffect();
		const bIntegrity = oItem.getRiskCategoryIntegrity();
		const bSSU = oItem.getRiskCategorySSU();
		let bMonetary = oItem.getRiskCategoryMonetary();
		const bNonMonetary = bIntegrity || bSSU;

		const fDownsideProbability = parseFloat(oItem.getDownsideProbability()) / 100;
		const fUpsideProbability = parseFloat(oItem.getUpsideProbability()) / 100;

		let fImpactDown, fImpactUp, fFigureUp, fFigureDown, sCurrency;
		if (bShowTotal) {
			fImpactDown = parseFloat(oItem.getDownsideImpactTotal());
			fImpactUp = parseFloat(oItem.getUpsideImpactTotal());
			fFigureUp = parseFloat(oItem.getUpsideFigureTotal());
			fFigureDown = parseFloat(oItem.getDownsideFigureTotal());
			sCurrency = oItem.getCurrency();
		} else {
			fImpactDown = parseFloat(oItem.getDownsideImpact());
			fImpactUp = parseFloat(oItem.getUpsideImpact());
			fFigureUp = parseFloat(oItem.getUpsideFigure());
			fFigureDown = parseFloat(oItem.getDownsideFigure());
			sCurrency = "USD";
		}

		const fOffsetDownX = parseFloat(oItem.getOffsetDownX());
		const fOffsetDownY = parseFloat(oItem.getOffsetDownY());
		const fOffsetUpX = parseFloat(oItem.getOffsetUpX());
		const fOffsetUpY = parseFloat(oItem.getOffsetUpY());
		const bOffset = fOffsetDownX !== 0 || fOffsetDownY !== 0 || fOffsetUpX !== 0 || fOffsetUpY !== 0;

		const iRelatedActions = parseInt(oItem.getRelatedActions(), 10);

		const oContext = oItem.getBindingContext();
		const oModel = oContext.getModel();

		const aRelatedActions = oContext.getProperty("RelatedActions");

		const aRelatedActionList = !aRelatedActions ? [] : aRelatedActions.map(function(sLinkPath) {
			const oActionLink = oModel.getProperty("/" + sLinkPath).ObjLinkToAction;
			const oActionData = oActionLink ? oModel.getProperty("/" + oActionLink.__ref) : undefined;
			if (oActionData && oActionData.Published === true && oActionData.MISSolutionID === constants.MIS_SOLUTIONS.PR) {
				oActionData.ID = ""; // Workaround: Do not link to üublished actions in PR
			}
			return oActionData;
		});

		const sRiskOwner = oContext.getProperty("RiskOwner/FullName");
		const aRiskManagersList = oContext.getProperty("RiskManagers");
		let sRiskManagersList = "";
		if (aRiskManagersList) {
			let iLength = aRiskManagersList.length;
			aRiskManagersList.map(function(sLinkPath, index) {
				sRiskManagersList = sRiskManagersList.concat(oModel.getProperty("/" + sLinkPath).FullName);
				if (index < iLength - 1) {
					sRiskManagersList = sRiskManagersList + ",";
				}
			});
		}

		const sSolutionID = oContext.getProperty("MISSolutionID");

		const sRiskID = oItem.getRiskID();
		const sMarkerColor = oItem.getMarkerColor();
		const sBackgroundKnowledgeID = oItem.getBackgroundKnowledgeID();

		const bDownside = fDownsideProbability >= 0 && (fImpactDown >= 0 || fFigureDown >= 0) && fDownsideProbability >= 0;
		const bUpside = fUpsideProbability >= 0 && (fImpactUp >= 0 || fFigureUp >= 0) && fUpsideProbability >= 0;

		const sDescription = oItem.getDescription();

		const sStatus = oContext.getProperty("StatusText");

		const sReferenceValue = oContext.getProperty("ReferenceValue");


		let sColor = "#eee";
		if (bMonetary) {
			sColor = "#fff";
		} else if (bIntegrity) {
			sColor = "#c9f";
		} else if (bSSU) {
			sColor = "#cff";
		}
		if (oItem.getRiskCategoryMarker() && sMarkerColor) {
			const sGradientName = "gradient-" + i;
			const mAttr = {
				x1: 0,
				y1: 0,
				x2: "90%",
				y2: "90%"
			};

			const sGradientId = this.getId() + "-" + sGradientName;
			this._createGradient(sGradientId, sColor, sMarkerColor, mAttr);
			sColor = "url(#" + sGradientId + ")";
		}

		let sStrokeWidth = this._mSizes.stroke;
		let sDashArray = 0;
		if (sBackgroundKnowledgeID === "1") {
			sStrokeWidth = 0;
		} else if (sBackgroundKnowledgeID === "2") {
			sDashArray = this._mSizes.dasharray;
		}


		if (!bMonetary && !bNonMonetary) {
			bMonetary = true;
			aMessages.push("Invalid Category. Shown as monetary.");
			Log.error(
				"[RiskMapChart] Item with ID \"" + oItem.getRiskID() + "\" has no known category. Handling as monetary."
			);
		}

		return {
			MISSolutionID: sSolutionID,
			ID: oItem.getID(),
			orgID: oItem.getOrgID(),
			sharedOrgID: oItem.getSharedOrgID(),
			orgName: oItem.getOrgName(),
			text: sRiskID,
			title: oItem.getSubject(),
			opacity: oItem.getOpacity(),
			monetary: bMonetary,
			reputationalVisible: bReputational && bDownside,
			linkVisible: this.getShowUpsideDownsideLink() && bDownside && bUpside,
			upsideVisible: bUpside,
			downsideVisible: !bReputational && bDownside,
			color: sColor,
			strokeWidth: sStrokeWidth,
			strokeDasharray: sDashArray,
			figureUp: fFigureUp ? fFigureUp : "",
			figureDown: fFigureDown ? fFigureDown : "",
			impactUp: fImpactUp,
			impactDown: fImpactDown,
			currency: sCurrency,
			impactUpScale: (fImpactUp < this._mDimensions.maxY) ? fImpactUp : this._mDimensions.maxY,
			impactDownScale: (fImpactDown < 0 - this._mDimensions.minY) ? fImpactDown : 0 - this._mDimensions.minY,
			probabilityUp: fUpsideProbability ? fUpsideProbability : "",
			probabilityDown: fDownsideProbability ? fDownsideProbability : "",
			probabilityUpPercent: fUpsideProbability ? ChartHelper.roundToTwo(fUpsideProbability * 100) : "",
			probabilityDownPercent: fDownsideProbability ? ChartHelper.roundToTwo(fDownsideProbability * 100) : "",
			relatedActions: isNaN(iRelatedActions) ? 0 : iRelatedActions,
			relatedActionList: aRelatedActionList,
			message: aMessages.join("\n"),
			trendID: oItem.getTrendID(),
			referenceValue: sReferenceValue,
			offset: {
				active: bOffset,
				downX: fOffsetDownX,
				downY: fOffsetDownY,
				upX: fOffsetUpX,
				upY: fOffsetUpY
			},
			riskowner: sRiskOwner,
			riskmanagers: sRiskManagersList,
			description: sDescription,
			status: sStatus,
			// TODO: This is a quickfix: What if the item is not bound to Risk directly? What if the model is named?
			riskObject: oItem.getBindingContext().getProperty("")
		};
	};
	/* eslint-enable complexity, max-statements */

	RiskMapChart.prototype._createTransition = function(oSelection) {
		return (this._bAnimate && !this.getDisableAnimations()) ? oSelection.transition().duration(mChartData
			.transitionDuration) : oSelection;
	};


	RiskMapChart.prototype._sortBubbleData = function(oItems) {
		const bShowTotalShare = this.getRiskShareTotal();
		const mBubbles = {
			hasContent: false,
			link: [],
			upside: [],
			downside: [],
			reputational: [],
			currencies: bShowTotalShare ? [] : ["USD"]
		};
		const aBubbles = oItems.filter(this._hasConsistentData.bind(this)).map(this._createBubbleData.bind(this));

		for (let i = 0; i < aBubbles.length; i++) {
			const mBubble = aBubbles[i];
			let bVisible = false;

			if (mBubble.reputationalVisible) {
				mBubbles.reputational.push(mBubble);
				bVisible = true;
			}

			if (mBubble.upsideVisible) {
				mBubbles.upside.push(mBubble);
				bVisible = true;
			}

			if (mBubble.downsideVisible) {
				mBubbles.downside.push(mBubble);
				bVisible = true;
			}

			if (mBubble.linkVisible) {
				mBubbles.link.push(mBubble);
				bVisible = true;
			}

			if (bVisible) {
				mBubbles.hasContent = true;
			}

			if (bShowTotalShare && bVisible && mBubble.currency && mBubbles.currencies.indexOf(mBubble.currency) === -1) {
				mBubbles.currencies.push(mBubble.currency);
			}
		}

		return mBubbles;
	};


	RiskMapChart.prototype._updateBubbles = function() {
		let mBubbles = this._sortBubbleData(this.getItems());

		this._updateBubblesLink(mBubbles.link);
		this._updateBubblesReputational(mBubbles.reputational);
		this._updateBubblesUpside(mBubbles.upside);
		this._updateBubblesDownside(mBubbles.downside);
		this._updateCurrencyLabel(mBubbles.currencies);
		this._changeEditState();

		// Only animate on update
		if (!this._bAnimate && mBubbles.hasContent) {
			this._bAnimate = true;
		}
	};

	RiskMapChart.prototype._onMouseDown = function(oEvent) {
		const oBubble = oEvent.target.parentElement;
		const mBubble = oBubble.__data__;

		const fnScaleX = this._mScales.x;
		const fnScaleY = this._mScales.y;
		const fnScaleY2 = this._mScales.y2;

		// Find Original center of the bubble
		const bReputational = oBubble.classList.contains("reputational");
		const bUseDownside = bReputational || oBubble.classList.contains("downside");
		const fProbability = bUseDownside ? mBubble.probabilityDown : mBubble.probabilityUp;
		const fImpact = bUseDownside ? 0 - mBubble.impactDownScale : mBubble.impactUpScale;
		const fX = fnScaleX(fProbability);
		const fY = mBubble.monetary ? fnScaleY(fImpact) : fnScaleY2(0 - fImpact);

		const sLinkID = "link-" + mBubble.ID;
		const oLinkElement = this._oChart.node().querySelector("#" + sLinkID);

		this._moveTarget = {
			downside: bUseDownside,
			element: oBubble,
			linkElement: oLinkElement,
			translate: {
				x: fX,
				y: fY
			},
			start: this._getCursorPoint(oEvent.clientX, oEvent.clientY)
		};
		this._onMouseMove(oEvent);
	};

	RiskMapChart.prototype._onMouseUp = function(oEvent) {
		if (this._moveTarget) {
			const mMove = this._getRelativeMove(oEvent);
			const iMaxMove = this._mSizes.bubbleMaxOffset;

			this._moveTarget.element.setAttribute(
				"transform", "translate(" + (this._moveTarget.translate.x + mMove.x) + "," + (this._moveTarget.translate.y + mMove.y) + ")"
			);
			if (this._moveTarget.linkElement) {
				if (this._moveTarget.downside) {
					this._moveTarget.linkElement.setAttribute("x2", this._moveTarget.translate.x + mMove.x);
					this._moveTarget.linkElement.setAttribute("y2", this._moveTarget.translate.y + mMove.y);
				} else {
					this._moveTarget.linkElement.setAttribute("x1", this._moveTarget.translate.x + mMove.x);
					this._moveTarget.linkElement.setAttribute("y1", this._moveTarget.translate.y + mMove.y);
				}
			}

			this.fireEvent("riskMoved", {
				downside: this._moveTarget.downside,
				contextData: this._moveTarget.element._misData,
				offset: {
					x: mMove.x / iMaxMove,
					y: mMove.y / iMaxMove
				}
			});
			this._moveTarget = null;
		}
	};

	RiskMapChart.prototype._onMouseMove = function(oEvent) {
		if (!this._moveTarget) {
			return;
		}

		const mMove = this._getRelativeMove(oEvent);
		this._moveTarget.element.setAttribute(
			"transform", "translate(" + (this._moveTarget.translate.x + mMove.x) + "," + (this._moveTarget.translate.y + mMove.y) + ")"
		);
		if (this._moveTarget.linkElement) {
			if (this._moveTarget.downside) {
				this._moveTarget.linkElement.setAttribute("x2", this._moveTarget.translate.x + mMove.x);
				this._moveTarget.linkElement.setAttribute("y2", this._moveTarget.translate.y + mMove.y);
			} else {
				this._moveTarget.linkElement.setAttribute("x1", this._moveTarget.translate.x + mMove.x);
				this._moveTarget.linkElement.setAttribute("y1", this._moveTarget.translate.y + mMove.y);
			}
		}

	};

	RiskMapChart.prototype._getRelativeMove = function(oEvent) {
		const currentPoint = this._getCursorPoint(oEvent.clientX, oEvent.clientY);
		const iMaxMove = this._mSizes.bubbleMaxOffset;

		let relX = currentPoint.x - this._moveTarget.start.x;
		let relY = currentPoint.y - this._moveTarget.start.y;

		const iDistance = Math.sqrt(Math.pow(relX, 2) + Math.pow(relY, 2));
		if (iMaxMove < iDistance) {
			relX *= iMaxMove / iDistance;
			relY *= iMaxMove / iDistance;
		}

		return {
			x: relX,
			y: relY
		};
	};

	RiskMapChart.prototype._getCursorPoint = function(x, y) {
		this._oPoint.x = x;
		this._oPoint.y = y;
		return this._oPoint.matrixTransform(this._oChart.node().getScreenCTM().inverse());
	};

	RiskMapChart.prototype._changeEditState = function() {
		if (!this._mSizes) {
			return; // Not yet rendered
		}

		const oChartDom = this._oChart.node();
		this._oPoint = oChartDom.createSVGPoint();

		let bMove = this.getEditMode();
		this._showPopups = !bMove && !!this.getAggregation("bubblePopup");
		oChartDom.querySelectorAll(".bubble > rect, .bubble > circle, .bubble > text").forEach((oBubble) => {
			if (bMove) {
				oBubble.style.cursor = "move";
				oBubble.addEventListener("mousedown", this._onMouseDownBound);
				oChartDom.addEventListener("mouseup", this._onMouseUpBound);
				oChartDom.addEventListener("mousemove", this._onMouseMoveBound);
			} else {
				oBubble.style.cursor = "pointer";
				oBubble.removeEventListener("mousedown", this._onMouseDownBound);
				oChartDom.removeEventListener("mouseup", this._onMouseUpBound);
				oChartDom.removeEventListener("mousemove", this._onMouseMoveBound);

			}
		});
	};

	RiskMapChart.prototype._updateBubblesText = function(sGroupSelector, oEnter, aBubbles, yOffset) {
		let oText = oEnter.append("text").on(MISDevice.isMobile() ? "touchstart" : "click", this._toggleBubblePopupBound);

		oText = this._oChart.selectAll(sGroupSelector + " > text").data(aBubbles);
		oText
			.text(function(mBubble) {
				return mBubble.text;
			})
			.style(this._mTexts.bubble.styles)
			.attr(this._mTexts.bubble.attributes)
			.style({
				"cursor": function() {
					return this._showPopups ? "pointer" : "auto";
				}.bind(this),
				"opacity": function(mBubble) {
					return mBubble.opacity;
				}
			});

		if (yOffset !== undefined) {
			oText.attr("transform", "translate(0, " + yOffset + ")");
		}

		return oText;
	};


	RiskMapChart.prototype._updateBubblesReputational = function(aBubbles) {
		let oGroups, oEnter, oBubbles, oNewBubbles;
		let fnScaleX = this._mScales.x;
		let fnScaleY = this._mScales.y;
		let fnScaleY2 = this._mScales.y2;

		oGroups = this._oChart.selectAll("g.bubble.reputational").data(aBubbles);
		oGroups.exit().remove();
		oEnter = oGroups.enter();


		oEnter = oEnter.append("g").classed("bubble reputational", true).property({
			"_misData": function(mBubble) {
				return mBubble.riskObject;
			},
			id: function(mBubble) {
				return "rep-" + mBubble.ID;
			}
		});
		oNewBubbles = oEnter.append("rect").on(MISDevice.isMobile() ? "touchstart" : "click", this._toggleBubblePopupBound);
		this._updateBubblesText("g.bubble.reputational", oEnter, aBubbles);

		let mGroupTransition = {
			"transform": mBubble => {
				let fX = fnScaleX(mBubble.probabilityDown);
				let fY = mBubble.monetary ? fnScaleY(0 - mBubble.impactDownScale) : fnScaleY2(mBubble.impactDownScale);

				// Bubble offset
				fX += this._mSizes.bubbleMaxOffset * mBubble.offset.downX;
				fY += this._mSizes.bubbleMaxOffset * mBubble.offset.downY;

				return "translate(" + fX + "," + fY + ")";
			}
		};
		let mBubbleTransition = {
			"width": function() {
				return this._mSizes.rect;
			}.bind(this),
			"height": function() {
				return this._mSizes.rect;
			}.bind(this)
		};



		// Change existing groups
		this._createTransition(oGroups).attr(mGroupTransition);
		// Set data on new groups
		oEnter.attr(mGroupTransition);

		// Change existing bubbles
		oBubbles = oGroups.selectAll("g.bubble.reputational > rect").data(aBubbles);
		this._createTransition(oBubbles).attr(mBubbleTransition);
		// Set data on new bubbles
		oNewBubbles.attr(mBubbleTransition);

		// Set data on all
		oBubbles = this._oChart.selectAll("g.bubble.reputational > rect").data(aBubbles);
		oBubbles
			.attr({
				"x": 0 - this._mSizes.rect / 2,
				"y": 0 - this._mSizes.rect / 2,
				"fill": function(mBubble) {
					return mBubble.color;
				},
				"stroke": "black",
				"stroke-width": function(mBubble) {
					return mBubble.strokeWidth;
				},
				"stroke-dasharray": function(mBubble) {
					return mBubble.strokeDasharray;
				},
				"cursor": this._showPopups ? "pointer" : "auto",
				"transform": "rotate(45)"
			})
			.style({
				"stroke-width": function(mBubble) {
					return mBubble.strokeWidth;
				},
				"stroke-dasharray": function(mBubble) {
					return mBubble.strokeDasharray;
				},
				"opacity": function(mBubble) {
					return mBubble.opacity;
				}
			});

	};

	RiskMapChart.prototype._updateBubblesLink = function(aBubbles) {
		let oLines, oEnter;
		let fnScaleX = this._mScales.x;
		let fnScaleY = this._mScales.y;

		oLines = this._oChart.selectAll("line.link").data(aBubbles);
		oLines.exit().remove();
		oEnter = oLines.enter().append("line").classed("link", true);

		let mGroupTransition = {
			"x1": (mBubble) => {
				return fnScaleX(mBubble.probabilityUp) + (this._mSizes.bubble * mBubble.offset.upX);
			},
			"y1": (mBubble) => {
				return fnScaleY(mBubble.impactUpScale) + (this._mSizes.bubble * mBubble.offset.upY);
			},
			"x2": (mBubble) => {
				return fnScaleX(mBubble.probabilityDown) + (this._mSizes.bubble * mBubble.offset.downX);
			},
			"y2": (mBubble) => {
				return fnScaleY(0 - mBubble.impactDownScale) + (this._mSizes.bubble * mBubble.offset.downY);
			}
		};

		// Change existing groups
		this._createTransition(oLines).attr(mGroupTransition);
		// Set data on new groups
		oEnter.attr(mGroupTransition).property({
			id: function(mBubble) {
				return "link-" + mBubble.ID;
			}
		});

		// Update Line between up- and down-side for monetary bubbles
		this._oChart.selectAll("line.link")
			.data(aBubbles)
			.attr({
				"fill": function(mBubble) {
					return mBubble.color;
				},
				"stroke": "white",
				"stroke-width": this._mSizes.stroke,
				"stroke-dasharray": this._mSizes.lineDasharray
			});
	};

	RiskMapChart.prototype._updateBubblesUpside = function(aBubbles) {
		let oGroups, oEnter, oBubbles, oNewBubbles;
		let fnScaleX = this._mScales.x;
		let fnScaleY = this._mScales.y;
		let fnScaleY2 = this._mScales.y2;


		oGroups = this._oChart.selectAll("g.bubble.upside").data(aBubbles);
		oGroups.exit().remove();
		oEnter = oGroups.enter();

		oEnter = oEnter.append("g").classed("bubble upside", true).property({
			"_misData": function(mBubble) {
				return mBubble.riskObject;
			},
			id: function(mBubble) {
				return "up-" + mBubble.ID;
			}
		});
		oNewBubbles = oEnter.append("circle").on(MISDevice.isMobile() ? "touchstart" : "click", this._toggleBubblePopupBound);
		this._updateBubblesText("g.bubble.upside", oEnter, aBubbles);


		let mGroupTransition = {
			"transform": mBubble => {
				let fX = fnScaleX(mBubble.probabilityUp);
				let fY = mBubble.monetary ? fnScaleY(mBubble.impactUpScale) : fnScaleY2(mBubble.impactUpScale);

				// Bubble offset
				fX += this._mSizes.bubbleMaxOffset * mBubble.offset.upX;
				fY += this._mSizes.bubbleMaxOffset * mBubble.offset.upY;

				return "translate(" + fX + "," + fY + ")";
			}
		};
		let mBubbleTransition = {
			"r": function() {
				return this._mSizes.bubble;
			}.bind(this)
		};


		// Change existing groups
		this._createTransition(oGroups).attr(mGroupTransition);
		// Set data on new groups
		oEnter.attr(mGroupTransition);

		// Change existing bubbles
		oBubbles = oGroups.selectAll("g.bubble.upside > circle").data(aBubbles);
		this._createTransition(oBubbles).attr(mBubbleTransition);
		// Set data on new bubbles
		oNewBubbles.attr(mBubbleTransition);


		oBubbles = this._oChart.selectAll("g.bubble.upside > circle").data(aBubbles);
		oBubbles
			.attr({
				"fill": function(mBubble) {
					return mBubble.color;
				},
				"stroke": "black",
				"stroke-width": function(mBubble) {
					return mBubble.strokeWidth;
				},
				"stroke-dasharray": function(mBubble) {
					return mBubble.strokeDasharray;
				},
				"cursor": this._showPopups ? "pointer" : "auto",
				"transform": "rotate(45)"
			}).style({
				"opacity": function(mBubble) {
					return mBubble.opacity;
				}
			});
	};

	RiskMapChart.prototype._updateBubblesDownside = function(aBubbles) {
		let oGroups, oEnter, oBubbles, oNewBubbles;
		let fnScaleX = this._mScales.x;
		let fnScaleY = this._mScales.y;
		let fnScaleY2 = this._mScales.y2;


		oGroups = this._oChart.selectAll("g.bubble.downside").data(aBubbles);
		oGroups.exit().remove();
		oEnter = oGroups.enter();

		oEnter = oEnter.append("g").classed("bubble downside", true).property({
			"_misData": function(mBubble) {
				return mBubble.riskObject;
			},
			id: function(mBubble) {
				return "down-" + mBubble.ID;
			}
		});
		oNewBubbles = oEnter.append("circle").on(MISDevice.isMobile() ? "touchstart" : "click", this._toggleBubblePopupBound);
		this._updateBubblesText("g.bubble.downside", oEnter, aBubbles);


		let mGroupTransition = {
			"transform": mBubble => {
				let fX = fnScaleX(mBubble.probabilityDown);
				let fY = mBubble.monetary ? fnScaleY(0 - mBubble.impactDownScale) : fnScaleY2(mBubble.impactDownScale);

				// Bubble offset
				fX += this._mSizes.bubbleMaxOffset * mBubble.offset.downX;
				fY += this._mSizes.bubbleMaxOffset * mBubble.offset.downY;

				return "translate(" + fX + "," + fY + ")";
			}
		};
		let mBubbleTransition = {
			"r": function() {
				return this._mSizes.bubble;
			}.bind(this)
		};


		// Change existing groups
		this._createTransition(oGroups).attr(mGroupTransition);
		// Set data on new groups
		oEnter.attr(mGroupTransition);

		// Change existing bubbles
		oBubbles = oGroups.selectAll("g.bubble.downside > circle").data(aBubbles);
		this._createTransition(oBubbles).attr(mBubbleTransition);
		// Set data on new bubbles
		oNewBubbles.attr(mBubbleTransition);


		oBubbles = this._oChart.selectAll("g.bubble.downside > circle").data(aBubbles);
		oBubbles
			.attr({
				"fill": function(mBubble) {
					return mBubble.color;
				},
				"stroke": "black",
				"stroke-width": function(mBubble) {
					return mBubble.strokeWidth;
				},
				"stroke-dasharray": function(mBubble) {
					return mBubble.strokeDasharray;
				},
				"cursor": this._showPopups ? "pointer" : "auto",
				"transform": "rotate(45)"
			}).style({
				"opacity": function(mBubble) {
					return mBubble.opacity;
				}
			});
	};


	RiskMapChart.prototype._updateLegend = function() {
		let aLegendItems = this.getLegendItems();
		let iGroupHeight = 1.75 * this._mSizes.legendText;
		let iIconRadius = 0.75 * this._mSizes.legendText;
		let iIconSize = 1.15 * this._mSizes.legendText;

		let mGroup = {
			0: {
				x: 0,
				y: this._mSizes.main.h + 2.5 * this._mSizes.legendText,
				indent: 4
			},
			1: {
				x: this._mSizes.main.w / 1.9,
				y: this._mSizes.main.h + 2.5 * this._mSizes.legendText,
				indent: 4
			}
		};

		let sGradientIdRed = this.getId() + "-legendMarkerRed";
		this._createGradient(sGradientIdRed, "#cff", "red", {
			x2: "90%",
			y2: "90%"
		});
		let sGradientIdOrange = this.getId() + "-legendMarkerOrange";
		this._createGradient(sGradientIdOrange, "#cff", "orange", {
			x2: "85%",
			y2: "85%"
		});
		let sGradientIdYellow = this.getId() + "-legendMarkerYellow";
		this._createGradient(sGradientIdYellow, "#cff", "yellow", {
			x2: "80%",
			y2: "80%"
		});
		//add code here

		let mIcons = {
			"white": {
				"show": "circle",
				"fill": "white",
				"stroke-width": "0.05"
			},
			"blue": {
				"show": "circle",
				"fill": "#cff",
				"stroke-width": "0"
			},
			"purple": {
				"show": "circle",
				"fill": "#c9f",
				"stroke-width": "0"
			},
			"square": {
				"show": "rect",
				"fill": "white",
				"stroke-width": "0.05",
				"rotate": "45"
			},
			"marker": {
				"show": "all",
				"circle": {
					"fill": "#eaeaea", //"#E1E1D9",
					"stroke-width": "0",
					"rotate": "45"
				},
				"circle2": {
					"fill": "white",
					"stroke-width": "0.1",
					"rotate": "45",
					"translate": "-2,2",
					"stroke-dasharray": "0.4, 0.45723270440251573"
				},
				"circle4": {
					"fill": "white",
					"stroke-width": "0.1",
					"rotate": "45",
					"translate": "-4,4"
				}
			},
			"marker1": {
				"show": "all",
				"circle": {
					"fill": "#cff",
					"stroke-width": "0",
					"rotate": "45"
				},
				"circle2": {
					"fill": "#cff",
					"stroke-width": "0.1",
					"rotate": "45",
					"translate": "-2,2",
					"stroke-dasharray": "0.4, 0.45723270440251573"
				},
				"circle4": {
					"fill": "#cff",
					"stroke-width": "0.1",
					"rotate": "45",
					"translate": "-4,4"
				}
			},
			"marker2": {
				"show": "all",
				"circle": {
					"fill": "url(#" + sGradientIdYellow + ")",
					"stroke-width": "0",
					"rotate": "45",
					"translate": "0"
				},
				"circle2": {
					"fill": "url(#" + sGradientIdOrange + ")",
					"stroke-width": "0",
					"rotate": "45",
					"translate": "-2,2"
				},
				"circle4": {
					"fill": "url(#" + sGradientIdRed + ")",
					"stroke-width": "0",
					"rotate": "45",
					"translate": "-4,4"
				}
			},

		};

		let fnSvgEl = document.createElementNS.bind(document, "http://www.w3.org/2000/svg");
		let fnClr = function(oEl) {
			while (oEl.childNodes.length > 0) {
				oEl.removeChild(oEl.childNodes[0]);
			}
		};
		let fnIconAttributes = function(oIcon, mIconInfo) {
			if (mIconInfo["fill"]) {
				oIcon.setAttribute("fill", mIconInfo["fill"]);
			}
			if (mIconInfo["stroke-width"]) {
				oIcon.setAttribute("stroke-width", mIconInfo["stroke-width"]);
			}
			if (mIconInfo["stroke-dasharray"]) {
				oIcon.setAttribute("stroke-dasharray", mIconInfo["stroke-dasharray"]);
			}
			if (mIconInfo["width"]) {
				oIcon.setAttribute("width", mIconInfo["width"]);
			}
			if (mIconInfo["height"]) {
				oIcon.setAttribute("height", mIconInfo["height"]);
			}

			let sTransform = "";
			if (mIconInfo["rotate"]) {
				sTransform += " rotate(" + mIconInfo["rotate"] + ")";
			}
			if (mIconInfo["translate"]) {
				sTransform += " translate(" + mIconInfo["translate"] + ")";
			}



			if (sTransform) {
				oIcon.setAttribute("transform", sTransform);
			}
		};


		let oSvg = this._oChart.node();

		let oGroup1, oGroup2;
		let oLegend = oSvg.querySelector(".legend");
		if (!oLegend) {
			oLegend = fnSvgEl("g");
			oLegend.setAttribute("class", "legend"); // Damnit IE. Why no classList and className read-only for SVG elements?

			oGroup1 = fnSvgEl("g");
			oGroup1.setAttribute("class", "group1"); // Damnit IE. Why no classList and className read-only for SVG elements?
			oGroup1.setAttribute("transform", "translate(" + mGroup[0].x + "," + mGroup[0].y + ")");

			oGroup2 = fnSvgEl("g");
			oGroup2.setAttribute("class", "group2"); // Damnit IE. Why no classList and className read-only for SVG elements?
			oGroup2.setAttribute("transform", "translate(" + mGroup[1].x + "," + mGroup[1].y + ")");

			Object.keys(this._mTexts.legend.attributes).forEach(function(sKey) {
				oLegend.setAttribute(sKey, this._mTexts.legend.attributes[sKey]);
			}.bind(this));
			Object.keys(this._mTexts.legend.styles).forEach(function(sKey) {
				oLegend.style[sKey] = this._mTexts.legend.styles[sKey];
			}.bind(this));

			oLegend.appendChild(oGroup1);
			oLegend.appendChild(oGroup2);
			oSvg.appendChild(oLegend);
		} else {
			oGroup1 = oLegend.querySelector(".group1");
			oGroup2 = oLegend.querySelector(".group2");
		}

		fnClr(oGroup1);
		fnClr(oGroup2);

		let mGroupPosition = {
			0: 0,
			1: 0
		};
		aLegendItems.forEach(function(oItem) {
			let oIcon, oIcon2, oIcon4, oSubGroup;
			let iGroup = (oItem.getKey() === "0") ? 0 : 1;
			let oGroup = (oItem.getKey() === "0") ? oGroup1 : oGroup2;
			let mIconInfo = mIcons[oItem.getIcon()];

			if (!mIconInfo) {
				return;
			}


			if (mIconInfo.show === "circle") {
				oIcon = fnSvgEl("circle");
				oIcon.setAttribute("r", iIconRadius);
				mIconInfo.translate = "2," + mGroupPosition[iGroup];
				fnIconAttributes(oIcon, mIconInfo);

				oGroup.appendChild(oIcon);
			} else if (mIconInfo.show === "rect") {
				oSubGroup = fnSvgEl("g");
				oSubGroup.setAttribute("transform", "translate(2," + (mGroupPosition[iGroup] - 1.15) + ")");

				oIcon = fnSvgEl("rect");
				oIcon.setAttribute("width", iIconSize);
				oIcon.setAttribute("height", iIconSize);
				fnIconAttributes(oIcon, mIconInfo);

				oSubGroup.appendChild(oIcon);
				oGroup.appendChild(oSubGroup);
			} else if (mIconInfo.show === "both") {
				oSubGroup = fnSvgEl("g");
				oSubGroup.setAttribute("transform", "translate(2," + mGroupPosition[iGroup] + ")");

				oIcon = fnSvgEl("circle");
				oIcon.setAttribute("r", iIconRadius);
				fnIconAttributes(oIcon, mIconInfo["circle"]);

				oIcon2 = fnSvgEl("circle");
				oIcon2.setAttribute("r", iIconRadius);
				fnIconAttributes(oIcon2, mIconInfo["circle2"]);

				oSubGroup.appendChild(oIcon);
				oSubGroup.appendChild(oIcon2);
				oGroup.appendChild(oSubGroup);
			} else if (mIconInfo.show === "all") {
				oSubGroup = fnSvgEl("g");
				oSubGroup.setAttribute("transform", "translate(2," + mGroupPosition[iGroup] + ")");

				oIcon = fnSvgEl("circle");
				oIcon.setAttribute("r", iIconRadius);
				fnIconAttributes(oIcon, mIconInfo["circle"]);

				oIcon2 = fnSvgEl("circle");
				oIcon2.setAttribute("r", iIconRadius);
				fnIconAttributes(oIcon2, mIconInfo["circle2"]);

				oIcon4 = fnSvgEl("circle");
				oIcon4.setAttribute("r", iIconRadius);
				fnIconAttributes(oIcon4, mIconInfo["circle4"]);

				oSubGroup.appendChild(oIcon);
				oSubGroup.appendChild(oIcon2);
				oSubGroup.appendChild(oIcon4);
				oGroup.appendChild(oSubGroup);
			}

			let oText = fnSvgEl("text");
			oText.setAttribute("transform",
				"translate(" + mGroup[iGroup].indent + "," + (mGroupPosition[iGroup] + 0.5) + ")"
			);
			oText.textContent = oItem.getText();
			oGroup.appendChild(oText);

			mGroupPosition[iGroup] += iGroupHeight;
		});
	};


	RiskMapChart.prototype._updateCurrencyLabel = function(aCurrencies) {
		this._aCurrencies = aCurrencies;
		if (this._oChart) {
			this._updateAxisLabels();
		}
	};

	RiskMapChart.prototype._updateAxisLabels = function() {
		let oText, aAxisLabelData;



		oText = this._oChart.selectAll(".text.xAxisLabel").data([this.getXAxisLabel()]);
		oText.exit().remove();
		oText.enter()
			.append("text")
			.classed("text xAxisLabel", true)
			.attr(this._mTexts.label.attributes)
			.style(this._mTexts.label.styles)
			.attr({
				x: this._mSizes.main.w - this._mSizes.main.marginW,
				y: this._mSizes.main.halfH + (2 * this._mSizes.main.marginH),
				"text-anchor": "end"
			});
		oText
			.text(String);


		aAxisLabelData = this.getShowReferenceText() ? ["Ref."] : [];
		oText = this._oChart.selectAll(".text.xAxisRefLabel1").data(aAxisLabelData);
		oText.exit().remove();
		oText.enter()
			.append("text")
			.classed("text xAxisRefLabel1", true)
			.attr(this._mTexts.label.attributes)
			.style({
				"font-size": this._mSizes.label + "px",
				"text-shadow": "white 0px 0px 6px"
			})
			.attr({
				x: -2.8,
				y: 32.2,
				"text-anchor": "middle"
			});
		oText
			.text(String);


		aAxisLabelData = this.getShowReferenceText() ? ["value"] : [];
		oText = this._oChart.selectAll(".text.xAxisRefLabel2").data(aAxisLabelData);
		oText.exit().remove();
		oText.enter()
			.append("text")
			.classed("text xAxisRefLabel2", true)
			.attr(this._mTexts.label.attributes)
			.style({
				"font-size": this._mSizes.label + "px",
				"text-shadow": "white 0px 0px 6px"
			})
			.attr({
				x: -2.3,
				y: 33.8,
				"text-anchor": "middle"
			});
		oText
			.text(String);


		aAxisLabelData = this.getShowYAxis() ? [this.getYAxisLabel()] : [];
		oText = this._oChart.selectAll(".text.yAxisLabel").data(aAxisLabelData);
		oText.exit().remove();
		oText.enter()
			.append("text")
			.classed("text yAxisLabel", true)
			.attr(this._mTexts.label.attributes)
			.style(this._mTexts.label.styles)
			.attr({
				x: 0 - this._mSizes.main.halfH,
				y: 0 - (3 * this._mSizes.main.marginW) - this._mSizes.main.marginLeftAddition,
				"text-anchor": "middle",
				"transform": "rotate(-90)"
			});
		oText
			.text(String);

		const sCurrencies = (this._aCurrencies && this._aCurrencies.length > 0) ? " (" + this._aCurrencies.join(", ") + ")" :
			"";
		aAxisLabelData = this.getShowYAxis() ? [this.getYAxisUnitLabel() + sCurrencies] : [];
		oText = this._oChart.selectAll(".text.yAxisUnitLabel").data(aAxisLabelData);
		oText.exit().remove();
		oText.enter()
			.append("text")
			.classed("text yAxisUnitLabel", true)
			.attr(this._mTexts.label.attributes)
			.style(this._mTexts.label.styles)
			.attr({
				x: 0 - 5 - this._mSizes.main.marginW,
				y: 0 - this._mSizes.main.marginH - this._mSizes.main.marginTopAddition,
				"text-anchor": "start"
			});
		oText
			.text(String);



		aAxisLabelData = this.getShowYAxis2() ? [this.getYAxis2Label()] : [];
		oText = this._oChart.selectAll(".text.yAxis2Label").data(aAxisLabelData);
		oText.exit().remove();
		oText.enter()
			.append("text")
			.classed("text yAxis2Label", true)
			.attr(this._mTexts.label.attributes)
			.style(this._mTexts.label.styles)
			.attr({
				x: 0 - (1.5 * this._mSizes.main.halfH),
				y: this._mSizes.main.w + (2 * this._mSizes.main.marginW),
				"text-anchor": "middle",
				"transform": "rotate(-90)"
			});
		oText
			.text(String);

	};

	RiskMapChart.prototype._createChartElement = function() {
		let oDom = this.getDomRef();
		this._boxWidth =
			mChartData.sizes.width + this._mSizes.main.marginBigLeft + this._mSizes.main.marginBigRight +
			this._mSizes.main.marginRightAddition;
		this._boxHeight =
			mChartData.sizes.height + this._mSizes.legendHeight + this._mSizes.main.marginBigTop +
			this._mSizes.main.marginBigBottom + this._mSizes.main.marginBottomAddition;

		let sViewBox = "" +
			(0 - this._mSizes.main.marginBigLeft - this._mSizes.main.marginLeftAddition) + " " +
			(0 - this._mSizes.main.marginBigTop - this._mSizes.main.marginTopAddition) + " " +
			this._boxWidth + " " +
			this._boxHeight;

		oDom.addEventListener("dblclick", this.toggleFullscreen.bind(this));

		this._oChart = d3.select(oDom)
			.append("svg")
			.style({
				"height": fnEncodeAttribute(this.getHeight()),
				"width": fnEncodeAttribute(this.getWidth()),
				"background": "transparent",
				"font-size": this._mSizes.text + "px",
				"user-select": "none"
			}).attr({
				"preserveAspectRatio": "xMidYMid meet",
				"viewBox": sViewBox,
				"stroke-width": "0.125px",
				"stroke": "#696969",
				"fill": "transparent"
			});
	};


	RiskMapChart.prototype._createBackground = function() {
		// Fill whole background of the chart with one color
		this._oBackgroundGroup = this._oChart.selectAll(".background").data([this]);
		this._oBackgroundGroup.exit().remove();
		this._oBackgroundGroup.enter()
			.append("g")
			.append("path")
			.attr("fill", "#eaeaea")
			.attr("d",
				"M0,0L" + mChartData.sizes.width + ",0L" + mChartData.sizes.width + "," + mChartData.sizes.height +
				"L0," + mChartData.sizes.height
			);

	};

	RiskMapChart.prototype._createIsolines = function() {
		ChartHelper.addIsoLines({
			transitionDuration: (this._bAnimate && !this.getDisableAnimations()) ? mChartData.transitionDuration : 0,
			domainX: this._probDimension.xDomain,
			minX: this._mDimensions.minX,
			maxX: this._mDimensions.maxX,
			minY: this._mDimensions.minY,
			maxY: this._mDimensions.maxY,
			steps: parseInt(this.getIsoLineSteps(), 10) || 25,
			interpolation: "basis",
			scaleX: this._mScales.x,
			scaleY: this._mScales.y,
			d3Selection: this._oBackgroundGroup,
			lines: this._isoLines
		});
	};

	RiskMapChart.prototype._createScales = function() {
		this._mScales = {
			x: d3.scale.linear()
				.domain(this._probDimension.xDomain)
				.range(this._probDimension.xRange),
			y: d3.scale.linear()
				.domain(this._mDimensions.yDomain)
				.range(ChartHelper.domainRange(this._mDimensions.yDomain, 0, mChartData.sizes.height)),
			y2: d3.scale.linear()
				.domain(this._mDimensions.yDomain2)
				.range(ChartHelper.domainRange(this._mDimensions.yDomain2, mChartData.sizes.height / 2, mChartData.sizes
					.height))
		};
	};

	RiskMapChart.prototype._updateAxes = function() {
		let fnAxisX = d3.svg.axis()
			.scale(this._mScales.x)
			.orient("top")
			.tickFormat(function(d) {
				if (d === 0) {
					this.previousSibling.setAttribute("opacity", "0");
					this.setAttribute("opacity", "0");
				}
				return (100 * parseFloat(d, 10)) + "%";
			})
			.tickPadding(this._mSizes.tickPaddingX)
			.tickSize(this._mSizes.tickSizeX, 0)
			.tickValues(this._probDimension.xTickLabels);

		let fnAxisY = d3.svg.axis()
			.scale(this._mScales.y)
			.orient("left")
			.tickPadding(this._mSizes.tickPaddingY)
			.tickSize(this.getShowYAxis() ? this._mSizes.tickSizeY : 0, 0)
			.tickValues(this._mDimensions.yDomain)
			.tickFormat(this.getShowYAxis() ? function(d) {
				if (d === 0) {
					this.previousSibling.setAttribute("opacity", "0");
					this.setAttribute("opacity", "0");
				}
				return d;
			} : "");

		let fnAxisY2 = d3.svg.axis()
			.scale(this._mScales.y2)
			.orient("right")
			.tickPadding(this._mSizes.tickPaddingY)
			.tickSize(0)
			.tickValues(this._mDimensions.yDomain2)
			//.tickValues([0, 3, 4, 4.5, 5, 5.3, 5.5, 5.9, 6, 6.2, 6.4, 6.5, 6.7, 6.9, 7, 8, 9])
			.tickFormat(!this.getShowYAxis2() ? "" : function(d, i) {
				if (this._mDimensions.yTickLabels2[i]) {
					return this._mDimensions.yTickLabels2[i];
				} else {
					return "";
				}
			}.bind(this));


		this._mAxes.x.fnAxis = fnAxisX;
		this._mAxes.y.fnAxis = fnAxisY;
		this._mAxes.y2.fnAxis = fnAxisY2;

		this._updateAxisLabels();

		[this._mAxes.x, this._mAxes.y, this._mAxes.y2].forEach(function(mAxis) {
			this._createTransition(mAxis.axis)
				.call(mAxis.fnAxis)
				.selectAll("text")
				.attr(this._mTexts.axis.attributes)
				.style(this._mTexts.axis.styles);
		}.bind(this));
	};


	RiskMapChart.prototype._createAxes = function() {
		// Create initial axis/scale structures
		let iMidY = mChartData.sizes.height / 2;
		let iMaxY = mChartData.sizes.width;
		this._mAxes = {
			x: {
				className: "axisX",
				transform: "translate(0, " + iMidY + ")"
			},
			y: {
				className: "axisY",
				transform: ""
			},
			y2: {
				className: "axisY2",
				transform: "translate(" + iMaxY + ", 0)"
			}
		};

		// Create Axis DOM elements
		let oAxisContainer = this._oChart.selectAll(".axisContainer").data([this]);
		oAxisContainer.exit().remove();
		oAxisContainer.enter()
			.append("g")
			.classed("axisContainer", true);

		let oAxis;
		oAxis = oAxisContainer.selectAll(".axis.axisX").data([this._mAxes.x]);
		oAxis.exit().remove();
		oAxis.enter()
			.append("g")
			.classed("axis axisX", true)
			.attr("transform", this._mAxes.x.transform);
		this._mAxes.x.axis = oAxis;

		oAxis = oAxisContainer.selectAll(".axis.axisY").data([this._mAxes.y]);
		oAxis.exit().remove();
		oAxis.enter()
			.append("g")
			.classed("axis axisY", true)
			.attr("transform", this._mAxes.y.transform);
		this._mAxes.y.axis = oAxis;

		oAxis = oAxisContainer.selectAll(".axis.axisY2").data([this._mAxes.y2]);
		oAxis.exit().remove();
		oAxis.enter()
			.append("g")
			.classed("axis axisY2", true)
			.attr("transform", this._mAxes.y2.transform);
		this._mAxes.y2.axis = oAxis;

		this._oChart
			.selectAll(".axis text")
			.attr(this._mTexts.axis.attributes)
			.style(this._mTexts.axis.styles);
	};


	/*
		check if the data of the item is ready to be shown on the chart
		returns true if the data is ready to be shown on the chart
	 */
	RiskMapChart.prototype._hasConsistentData = function(oItem) {
		if (!this.getShowAllItems() && !oItem.getShowOnPlotChart()) {
			return false;
		}

		const fDownsideProbability = parseFloat(oItem.getDownsideProbability(), 10);
		const fUpsideProbability = parseFloat(oItem.getUpsideProbability(), 10);

		let fDownsideImpact, fUpsideImpact;
		if (this.getRiskShareTotal()) {
			fDownsideImpact = parseFloat(oItem.getDownsideImpactTotal(), 10);
			fUpsideImpact = parseFloat(oItem.getUpsideImpactTotal(), 10);
		} else {
			fDownsideImpact = parseFloat(oItem.getDownsideImpact(), 10);
			fUpsideImpact = parseFloat(oItem.getUpsideImpact(), 10);
		}


		// if (fDownsideProbability < 0 && fDownsideImpact < 0 && fUpsideProbability < 0 && fUpsideImpact < 0) {
		// 	return false;
		// }

		if (fDownsideProbability < 0 && fUpsideProbability < 0) {
			return false;
		}
		if (fDownsideImpact < 0 && fUpsideImpact < 0) {
			return false;
		}


		// Original check --> I don't get it. Check with customer

		//downside pair has 1 empty field -> no show
		if ((fDownsideProbability < 0 && fDownsideImpact > 0) ||
			(fDownsideProbability > 0 && fDownsideImpact < 0)) {
			return false;
		}

		//upside pair has 1 empty field -> no show
		if ((fUpsideProbability < 0 && fUpsideImpact > 0) ||
			(fUpsideProbability > 0 && fUpsideImpact < 0)) {
			return false;
		}

		return true;
	};


	return RiskMapChart;

}, true);
/* eslint-enable sap-no-element-creation */