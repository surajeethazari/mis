sap.ui.define([
	"sap/ui/thirdparty/jquery",
	"sap/ui/thirdparty/d3",
	"mis/common/controls/ChartBase",
	"mis/common/util/MISDevice",
	"mis/common/constants/constants"
], function(jQuery, d3, ChartBase, MISDevice, constants) {
	"use strict";

	let iContainerWidth = 640;
	let iContainerHeight = 315;
	let yOffset = 20;
	let xOffset = 70;
	let sLabelFontSize = "8px";
	let iHeight = 120;
	let iWidth = 120;

	let RiskResponseMatrixChart = ChartBase.extend("mis.common.controls.RiskResponseMatrixChart", {
		metadata: {
			properties: {
				title: {
					type: "string",
					defaultValue: "Chart Title"
				},
				showAxis: {
					type: "boolean",
					defaultValue: false
				},
				editMode: { // allows to move risks within small radius
					type: "boolean",
					defaultValue: false
				},
				exportMode: {
					type: "boolean",
					defaultValue: false
				},
				disableAnimations: {
					type: "boolean",
					defaultValue: false
				},
				bubbleSize: {
					type: "string",
					defaultValue: "1"
				},
				bubbleColor: {
					type: "string",
					defaultValue: "1"
				},
			},
			aggregations: {
				items: {
					type: "mis.common.controls.RiskMapChartItem",
					multiple: true
				},
				buttons: {
					type: "mis.common.controls.RiskSSUChartButtons",
					multiple: true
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
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misRiskSSUMatrix");
				oRm.writeClasses();
				oRm.addStyle("user-select", "none");
				oRm.addStyle("width", oControl.getWidth());
				oRm.addStyle("height", oControl.getHeight());
				oRm.writeStyles();
				oRm.write(">");

				oRm.write("</div>");
			}
		}

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RiskResponseMatrixChart.prototype.init = function() {
		this._sResizeHandle = null;
		this._oChart = null;
		this._onMouseDownBound = this._onMouseDown.bind(this);
		this._onMouseUpBound = this._onMouseUp.bind(this);
		this._onMouseMoveBound = this._onMouseMove.bind(this);
	};

	RiskResponseMatrixChart.prototype.onclick = function() {
		this.firePress({});
	};

	/* eslint-disable max-statements */
	RiskResponseMatrixChart.prototype.onAfterRendering = function(oEvent) {
		this._propertyInitiator();
		this._createChartElement(this.getDomRef());
		this._toggleBubblePopupBound = this.toggleBubblePopup.bind(this);
		this._createBubbleData();
	};

	RiskResponseMatrixChart.prototype._propertyInitiator = function() {
		this.bShowAxis = this.getShowAxis();
		this.bBubbleColor = this.getBubbleColor();

		this._mScales = {
			x: d3.scale.linear()
				.domain([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5])
				.range([90, 150, 210, 270, 330, 390, 450, 510, 570]),
			y: d3.scale.linear()
				.domain([1, 2, 3])
				.range([80, 200, 320])
		};
	};

	RiskResponseMatrixChart.prototype._createChartElement = function(oDom) {
		oDom.addEventListener("dblclick", this.toggleFullscreen.bind(this));
		// Legend Text
		let sChartHeader = !this.bShowAxis ? "" : "Risk Response Vs Trend",
			sTrend = !this.bShowAxis ? "" : "Risk Trend",
			sTick1 = !this.bShowAxis ? "" : "Better",
			sTick2 = !this.bShowAxis ? "" : "Neutral",
			sTick3 = !this.bShowAxis ? "" : "Worse",
			sTick4 = !this.bShowAxis ? "" : "Unsatisfactory",
			sTick5 = !this.bShowAxis ? "" : "Limited",
			sTick6 = !this.bShowAxis ? "" : "Moderate",
			sTick7 = !this.bShowAxis ? "" : "Satisfactory",
			sEffectiveness = !this.bShowAxis ? "" : "Effectiveness of risk response",
			sBox = !this.bShowAxis ? "60 10 540 420" : "0 -30 620 500";

		this._oChart = d3.select(oDom).append("svg");

		//Define X axis to show on chart()
		let xAxisScale = d3.scale.linear()
			.domain([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5])
			.range([0, xOffset + 20, 150, 210, 270, 330, 390, 450, 510]); // 60
		let xAxis = d3.svg.axis()
			.scale(xAxisScale)
			.orient("top")
			.tickFormat(function(d) {
				return parseFloat(d, 10);
			})
			.tickSize(0, 0)
			.tickValues(function(d) {
				return [];
			});

		//Add X axis
		this._oChart.append("g")
			.attr("class", "axis")
			.style("font-size", "7px")
			.style("color", "#bb2423")
			.attr("transform", "translate(" + (xOffset - 10) + "," + ((iHeight * 3) + yOffset + 30) + ")")
			.call(xAxis);

		this._oChart.attr("preserveAspectRatio", "xMidYMid meet")
			.attr("viewBox", sBox)
			.attr("width", "100%")
			.attr("height", "100%");

		this._oChart
			.style("background", "transparent")
			.style("color", "#696969")
			.style("font-size", "8px")
			.attr("id", this.getId() + "-RiskResponseMatrixChart");


		let gridData = this._createGrid();

		let backgroundGradient = this._oChart.append("defs")
			.append("linearGradient")
			.attr("id", "backgroundGradient")
			.attr("x1", "0%")
			.attr("y1", "100%")
			.attr("x2", "100%")
			.attr("y2", "0%");

		backgroundGradient.append("stop")
			.attr("offset", "0%")
			.attr("style", "stop-color:#ffd0d6; stop-opacity:1");
		backgroundGradient.append("stop")
			.attr("offset", "50%")
			.attr("style", "stop-color:#fcfb9e; stop-opacity:1");
		backgroundGradient.append("stop")
			.attr("offset", "100%")
			.attr("style", "stop-color:#c0ebcd; stop-opacity:1");

		this._oChart.append("rect")
			.attr("x", 90)
			.attr("y", 20)
			.attr("width", 480)
			.attr("height", 360)
			.attr("fill", "url(#backgroundGradient)")
			.attr("stroke", "");

		this._createGradientColorForCircle();
		let grid = this._oChart.append("g");

		// Chart borders
		this._oChart.append("line")
			.attr("class", "line")
			.attr("x1", xOffset + 20)
			.attr("y1", yOffset)
			.attr("x2", iContainerWidth - xOffset)
			.attr("y2", yOffset)
			.attr("fill", "#222")
			.style("stroke", "#222")
			.style("stroke-width", "1");
		this._oChart.append("line")
			.attr("class", "line")
			.attr("x1", xOffset + 20)
			.attr("y1", (iHeight * 3) + yOffset)
			.attr("x2", iContainerWidth - xOffset)
			.attr("y2", (iHeight * 3) + yOffset)
			.attr("fill", "#222")
			.style("stroke", "#222")
			.style("stroke-width", "1");
		this._oChart.append("line")
			.attr("class", "line")
			.attr("x1", xOffset + 20)
			.attr("y1", yOffset)
			.attr("x2", xOffset + 20)
			.attr("y2", yOffset + (iHeight * 3))
			.attr("fill", "#222")
			.style("stroke", "#222")
			.style("stroke-width", "1");
		this._oChart.append("line")
			.attr("class", "line")
			.attr("x1", (iWidth * 4) + 20 + xOffset)
			.attr("y1", yOffset)
			.attr("x2", (iWidth * 4) + 20 + xOffset)
			.attr("y2", yOffset + (iHeight * 3))
			.attr("fill", "#222")
			.style("stroke", "#222")
			.style("stroke-width", "1");

		// Horizontal dotted lines
		this._oChart.append("line")
			.attr("class", "line")
			.attr("x1", this.bShowAxis ? 70 : 90)
			.attr("y1", iHeight + yOffset)
			.attr("x2", iContainerWidth - xOffset)
			.attr("y2", iHeight + yOffset)
			.attr("fill", "#222")
			.style("stroke", "#222")
			.style("stroke-width", "1")
			.style("stroke-dasharray", 2);

		this._oChart.append("line")
			.attr("class", "line")
			.attr("x1", this.bShowAxis ? 70 : 90)
			.attr("y1", (iHeight * 2) + yOffset)
			.attr("x2", iContainerWidth - xOffset)
			.attr("y2", (iHeight * 2) + yOffset)
			.attr("fill", "#222")
			.style("stroke", "#222")
			.style("stroke-width", "1")
			.style("stroke-dasharray", 2);

		// Vertical dotted lines
		this._oChart.append("line")
			.attr("class", "line")
			.attr("x1", iWidth + 20 + xOffset)
			.attr("y1", yOffset)
			.attr("x2", iWidth + 20 + xOffset)
			.attr("y2", this.bShowAxis ? yOffset + (iHeight * 3) + 20 : yOffset + (iHeight * 3))
			.attr("fill", "#222")
			.style("stroke", "#222")
			.style("stroke-width", "1")
			.style("stroke-dasharray", 2);

		this._oChart.append("line")
			.attr("class", "line")
			.attr("x1", (iWidth * 2) + 20 + xOffset)
			.attr("y1", yOffset)
			.attr("x2", (iWidth * 2) + 20 + xOffset)
			.attr("y2", this.bShowAxis ? yOffset + (iHeight * 3) + 20 : yOffset + (iHeight * 3))
			.attr("fill", "#222")
			.style("stroke", "#222")
			.style("stroke-width", "1")
			.style("stroke-dasharray", 2);

		this._oChart.append("line")
			.attr("class", "line")
			.attr("x1", (iWidth * 3) + 20 + xOffset)
			.attr("y1", yOffset)
			.attr("x2", (iWidth * 3) + 20 + xOffset)
			.attr("y2", this.bShowAxis ? yOffset + (iHeight * 3) + 20 : yOffset + (iHeight * 3))
			.attr("fill", "#222")
			.style("stroke", "#222")
			.style("stroke-width", "1")
			.style("stroke-dasharray", 2);

		let row = grid.selectAll(".row")
			.data(gridData)
			.enter().append("g")
			.attr("class", "row");

		/* eslint-disable no-unused-vars */
		row.selectAll(".square")
			.data(function(d) {
				return d;
			})
			.enter().append("rect")
			.attr("class", "square")
			.attr("x", function(d) {
				return d.x;
			})
			.attr("y", function(d) {
				return d.y;
			})
			.attr("width", function(d) {
				return d.width;
			})
			.attr("height", function(d) {
				return d.height;
			})
			.style("fill", function(d) {
				return "transparent";
			})
			.style("stroke", "#fffcfc");
		/* eslint-enable no-unused-vars */

		// Chart Header
		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", function() {
				return "translate(330, -5)";
			})
			.style("font-weight", "bold")
			.style("font-size", "16px")
			.text(sChartHeader);

		// Chart supporting texts

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", function() {
				return "translate(40, 200) rotate(-90)";
			})
			.style("font-weight", "bold")
			.style("font-size", "10px")
			.text(sTrend);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick1);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + iHeight + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick2);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + (iHeight * 2) + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick3);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle")
			.attr("transform", "translate(" + (Number(xOffset + 20) + (iWidth / 2)) + "," + ((iHeight * 3) + yOffset + 10) + ")")
			.style("font-size", sLabelFontSize)
			.text(sTick4);



		this._oChart.append("text")
			.attr("text-anchor",
				"middle")
			.attr("transform", "translate(" + (Number(xOffset + 20) + iWidth + (iWidth / 2)) + "," + ((iHeight * 3) + yOffset + 10) + ")")
			.style("font-size", sLabelFontSize)
			.text(sTick5);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle")
			.attr("transform", "translate(" + (Number(xOffset + 20) + (iWidth * 2) + (iWidth / 2)) + "," + ((iHeight * 3) + yOffset + 10) + ")")
			.style("font-size", sLabelFontSize)
			.text(sTick6);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle")
			.attr("transform", "translate(" + (Number(xOffset + 20) + (iWidth * 3) + (iWidth / 2)) + "," + ((iHeight * 3) + yOffset + 10) + ")")
			.style("font-size", sLabelFontSize)
			.text(sTick7);

		// Effectiveness axis text
		this._oChart.append("text")
			.attr("transform", "translate(" + (Number(xOffset + 20) + ((iWidth * 4) / 2) - (iWidth / 2)) + "," + ((iHeight * 3) + yOffset + 45) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", "10px")
			.style("font-weight", "bold")
			.text(sEffectiveness);

		//Legends

		//Left Side
		// Satisfactory
		// this._oChart.append("circle")
		// 	.attr("r", 7)
		// 	.attr("fill", "#04ae55")
		// 	.attr("transform", "translate(" + (Number(xOffset + 20)) + "," + ((iHeight * 3) + yOffset + 60) + ")");

		// //Moderate
		// this._oChart.append("circle")
		// 	.attr("r", 7)
		// 	.attr("fill", "#fffb0f")
		// 	.attr("transform", "translate(" + (Number(xOffset + 35)) + "," + ((iHeight * 3) + yOffset + 60) + ")");

		// //Limited
		// this._oChart.append("circle")
		// 	.attr("r", 7)
		// 	.attr("fill", "#fcc200")
		// 	.attr("transform", "translate(" + (Number(xOffset + 50)) + "," + ((iHeight * 3) + yOffset + 60) + ")");

		// //Unsatisfactory
		// this._oChart.append("circle")
		// 	.attr("r", 7)
		// 	.attr("fill", "#fd1344")
		// 	.attr("transform", "translate(" + (Number(xOffset + 65)) + "," + ((iHeight * 3) + yOffset + 60) + ")")
		// 	.style("font-size", sLabelFontSize);

		// //legend text
		// this._oChart.append("text")
		// 	.attr("text-anchor",
		// 		"middle")
		// 	.attr("transform", "translate(258," + ((iHeight * 3) + yOffset + 63) + ")")
		// 	.style("font-size", "8px")
		// 	.text("Effectiveness (Satisfactory, Moderate, Limited, Unsatisfactory)");

		//Right Side
		// Circle
		if (this.bShowAxis) {
			this._oChart.append("rect")
				.attr("x", xOffset + 75)
				.attr("y", yOffset + (iHeight * 3) + 15)
				.attr("width", 15)
				.attr("height", 4)
				.attr("fill", "#fd1344")
				.attr("stroke", "#fd1344")
				.attr("stroke-width", 1);

			this._oChart.append("rect")
				.attr("x", xOffset + 75 + iWidth)
				.attr("y", yOffset + (iHeight * 3) + 15)
				.attr("width", 15)
				.attr("height", 4)
				.attr("fill", "#fcc200")
				.attr("stroke", "#fcc200")
				.attr("stroke-width", 1);

			this._oChart.append("rect")
				.attr("x", xOffset + 75 + (iWidth * 2))
				.attr("y", yOffset + (iHeight * 3) + 15)
				.attr("width", 15)
				.attr("height", 4)
				.attr("fill", "#fffb0f")
				.attr("stroke", "#fffb0f")
				.attr("stroke-width", 1);

			this._oChart.append("rect")
				.attr("x", xOffset + 75 + (iWidth * 3))
				.attr("y", yOffset + (iHeight * 3) + 15)
				.attr("width", 15)
				.attr("height", 4)
				.attr("fill", "#04ae55")
				.attr("stroke", "#04ae55")
				.attr("stroke-width", 1);



			this._oChart.append("circle")
				.attr("r", 7)
				.attr("fill", "#fff")
				.attr("stroke", "black")
				.attr("stroke-width", 1)
				.attr("transform", "translate(100, 436)");
			this._oChart.append("polygon")
				.attr("points", "8.3,1.6 15,5 15,11.6 8.3,15 1.6,11.6 1.6,5")
				.attr("fill", "#fff")
				.attr("stroke", "black")
				.attr("stroke-width", 1)
				.attr("transform", "translate(92, 446)");
			//legend text
			this._oChart.append("text")
				.attr("text-anchor", "middle")
				.attr("transform", "translate(125,440)")
				.style("font-size", "8px")
				.text("Risk");
			this._oChart.append("text")
				.attr("text-anchor", "middle")
				.attr("transform", "translate(135,458)")
				.style("font-size", "8px")
				.text("Risk Issue");

			if (this.bBubbleColor === "1") {
				this._oChart.append("text")
					.attr("text-anchor", "middle")
					.attr("transform", "translate(435,453)")
					.style("font-size", "8px")
					.text("Effectiveness:");

				this._oChart.append("circle")
					.attr("r", 10)
					.attr("fill", "url(#gradient00)")
					.attr("stroke", "black")
					.attr("stroke-width", 1)
					.attr("transform", "translate(522,450)");

				this._oChart.append("text")
					.attr("text-anchor", "middle")
					.attr("transform", "translate(490,443)")
					.style("font-size", "8px")
					.append('svg:tspan')
					.attr('x', 0)
					.attr('dy', 5)
					.text('Action')
					.append('svg:tspan')
					.attr('x', 0)
					.attr('dy', 10)
					.text('Response');

				this._oChart.append("text")
					.attr("text-anchor", "middle")
					.attr("transform", "translate(555,443)")
					.style("font-size", "8px")
					.append('svg:tspan')
					.attr('x', 0)
					.attr('dy', 5)
					.text('Assurance')
					.append('svg:tspan')
					.attr('x', 0)
					.attr('dy', 10)
					.text('Response');
			}
		}
	};

	RiskResponseMatrixChart.prototype._createGradientColorForCircle = function() {
		// stisfactory - green (#04ae55) - 4
		// moderate - yellow (#fffb0f) - 3
		// limited - orange (#fcc200) - 2
		// unsatisfactory - red (#fd1344) - 1
		let aGradientColors = [{
			pColor: "white",
			sColor: "#ccc",
			code: "00"
		}, {
			pColor: "#04ae55",
			sColor: "#fffb0f",
			code: "43"
		}, {
			pColor: "#04ae55",
			sColor: "#fcc200",
			code: "42"
		}, {
			pColor: "#04ae55",
			sColor: "#fd1344",
			code: "41"
		}, {
			pColor: "#fffb0f",
			sColor: "#fcc200",
			code: "32"
		}, {
			pColor: "#fffb0f",
			sColor: "#fd1344",
			code: "31"
		}, {
			pColor: "#fcc200",
			sColor: "#fd1344",
			code: "21"
		}, {
			pColor: "#fd1344",
			sColor: "#fcc200",
			code: "12"
		}, {
			pColor: "#fd1344",
			sColor: "#fffb0f",
			code: "13"
		}, {
			pColor: "#fd1344",
			sColor: "#04ae55",
			code: "14"
		}, {
			pColor: "#fcc200",
			sColor: "#fffb0f",
			code: "23"
		}, {
			pColor: "#fcc200",
			sColor: "#04ae55",
			code: "24"
		}, {
			pColor: "#fffb0f",
			sColor: "#04ae55",
			code: "34"
		}, {
			pColor: "#04ae55",
			sColor: "#04ae55",
			code: "44"
		}, {
			pColor: "#fffb0f",
			sColor: "#fffb0f",
			code: "33"
		}, {
			pColor: "#fcc200",
			sColor: "#fcc200",
			code: "22"
		}, {
			pColor: "#fd1344",
			sColor: "#fd1344",
			code: "11"
		}];


		for (let index = 0; index < aGradientColors.length; index++) {
			let gradient = this._oChart.append("defs")
				.append("linearGradient")
				.attr("id", "gradient" + aGradientColors[index].code)
				.attr("x1", "0%")
				.attr("y1", "0%")
				.attr("x2", "100%")
				.attr("y2", "0%");

			// Add color stops to the gradient
			gradient.append("stop")
				.attr("offset", "50%")
				.attr("style", "stop-color:" + aGradientColors[index].pColor + "; stop-opacity:1");

			gradient.append("stop")
				.attr("offset", "50%")
				.attr("style", "stop-color:" + aGradientColors[index].sColor + "; stop-opacity:1");
		}
	};

	RiskResponseMatrixChart.prototype._createGrid = function() {
		let data = [];
		let xpos = xOffset + 20; //starting xpos and ypos at 1 so the stroke will show when we make the grid below
		let ypos = yOffset;
		let widthY = iWidth;
		let height = iHeight;
		// iterate for rows
		for (let row = 0; row < 3; row++) {
			data.push(new Array());

			// iterate for cells/columns inside rows
			for (let column = 0; column < 4; column++) {
				data[row].push({
					x: xpos,
					y: ypos,
					width: widthY,
					height: height
				});
				// increment the x position. I.e. move it over by 50 (width variable)
				xpos += widthY;
			}
			// reset the x position after a row is complete
			xpos = xOffset + 20;
			// increment the y position for the next row. Move it down 50 (height variable)
			ypos += height;
		}
		return data;
	};

	RiskResponseMatrixChart.prototype._hasConsistentData = function(oItem) {
		if (!oItem.getShowOnPlotChart()) {
			return false;
		}

		const iEffectivenessOfAction = parseInt(oItem.getEffectivenessOfAction()) ? parseInt(oItem.getEffectivenessOfAction()) : -1;
		const iEffectivenessOfActivity = parseInt(oItem.getEffectivenessOfActivity()) ? parseInt(oItem.getEffectivenessOfActivity()) : -1;
		const iTrendID = parseInt(oItem.getPlottingTrendID()) ? parseInt(oItem.getPlottingTrendID()) : -1;

		if (iEffectivenessOfAction === -1 || iEffectivenessOfActivity === -1 || iTrendID === -1) {
			return false;
		}

		return true;
	};

	RiskResponseMatrixChart.prototype._getEachBubbleData = function(oItem, i) {
		const aMessages = [];
		let modifiedEffectivenessOfAction, modifiedEffectivenessOfAssurance;
		const effectivenessMap = {
			"1": "4",
			"2": "3",
			"3": "2",
			"4": "1"
		};

		modifiedEffectivenessOfAction = effectivenessMap[oItem.getEffectivenessOfAction()];
		modifiedEffectivenessOfAssurance = effectivenessMap[oItem.getEffectivenessOfActivity()];

		const iEffectivenessOfAction = parseInt(modifiedEffectivenessOfAction) ? parseInt(modifiedEffectivenessOfAction) : -1;
		const iEffectivenessOfActivity = parseInt(modifiedEffectivenessOfAssurance) ? parseInt(modifiedEffectivenessOfAssurance) : -1;
		const sTextObjectType = oItem.getTextObjectType();

		const iAverageEffectiveness = ((iEffectivenessOfAction + iEffectivenessOfActivity) / 2);

		const fOffsetUpX = parseFloat(oItem.getOffsetUpX());
		const fOffsetUpY = parseFloat(oItem.getOffsetUpY());
		const bOffset = fOffsetUpX !== 0 || fOffsetUpY !== 0;

		const iRelatedActions = parseInt(oItem.getRelatedActions(), 10);

		const oContext = oItem.getBindingContext();
		const oModel = oContext.getModel();

		const aRelatedActions = oContext.getProperty("RelatedActions");

		const aRelatedActionList = !aRelatedActions ? [] : aRelatedActions.map(function(sLinkPath) {
			const oActionLink = oModel.getProperty("/" + sLinkPath).ObjLinkToAction;
			const mAction = oActionLink ? oModel.getProperty("/" + oActionLink.__ref) : undefined;
			if (mAction && mAction.Published === true && mAction.MISSolutionID === "PR") {
				mAction.ID = ""; // Workaround: Do not link to üublished actions in PR
			}
			return mAction;
		});

		const iRelatedActivities = parseInt(oContext.getProperty("RelatedActivities").length);
		const aRelatedActivities = oContext.getProperty("RelatedActivities");
		const aRelatedActivitiesList = !aRelatedActivities ? [] : aRelatedActivities.map(function(sLinkPath) {
			const oActivitiesLink = oModel.getProperty("/" + sLinkPath).ObjLinkToActivity;
			const mActivity = oActivitiesLink ? oModel.getProperty("/" + oActivitiesLink.__ref) : undefined;
			if (mActivity && mActivity.Published === true && mActivity.MISSolutionID === constants.MIS_SOLUTIONS.PR) {
				mActivity.ID = ""; // Workaround: Do not link to üublished actions in PR
			}
			return mActivity;
		});


		const sEffectivenessActionIcon = oContext.getProperty("Effectiveness/EffectivenessRaaIcon");
		const sEffectivenessActionIconColor = oContext.getProperty("Effectiveness/EffectivenessRaaColor");

		const sEffectivenessActivityIcon = oContext.getProperty("Effectiveness/EffectivenessAaIcon");
		const sEffectivenessActivityIconColor = oContext.getProperty("Effectiveness/EffectivenessAaColor");

		return {
			ID: oContext.getObject().ID,
			orgID: oContext.getObject().OrgID,
			sharedOrgID: oContext.getObject().SharedOrgID,
			orgName: oContext.getObject().OrgName,
			text: oItem.getRiskID(),
			title: oItem.getSubject(),
			opacity: oItem.getOpacity(),
			effectivenessOfAction: iEffectivenessOfAction,
			effectivenessofActionIcon: sEffectivenessActionIcon,
			effectivenessofActionIconColor: sEffectivenessActionIconColor,
			effectivenessOfActivity: iEffectivenessOfActivity,
			effectivenessofActivityIcon: sEffectivenessActivityIcon,
			effectivenessofActivityIconColor: sEffectivenessActivityIconColor,
			averageEffectiveness: iAverageEffectiveness,
			textObjectType: sTextObjectType,
			color: "#fff",
			strokeWidth: 1,
			strokeDasharray: 0,
			relatedActions: isNaN(iRelatedActions) ? 0 : iRelatedActions,
			relatedActionList: aRelatedActionList,
			relatedActivities: isNaN(iRelatedActivities) ? 0 : iRelatedActivities,
			relatedActivitiesList: aRelatedActivitiesList,
			trendID: oItem.getTrendID(),
			plottingTrendID: oItem.getPlottingTrendID(),
			bubbleSize: this.getBubbleSize(),
			bubbleColor: this.getBubbleColor(),
			offset: {
				active: bOffset,
				upX: fOffsetUpX,
				upY: fOffsetUpY
			},
			riskObject: oItem.getBindingContext().getProperty("")
		};
	};

	RiskResponseMatrixChart.prototype._createBubbleData = function() {
		const mBubbles = {
			risk: [],
			riskIssue: []
		};
		let oItems = this.getAggregation("items") || [];
		const aBubbles = oItems.filter(this._hasConsistentData.bind(this)).map(this._getEachBubbleData.bind(this));
		for (let i = 0; i < aBubbles.length; i++) {
			const mBubble = aBubbles[i];
			if (mBubble.textObjectType === "R") {
				mBubbles.risk.push(mBubble);
			}
			if (mBubble.textObjectType === "RI") {
				mBubbles.riskIssue.push(mBubble);
			}
		}
		this._updateRiskBubbles(mBubbles.risk);
		this._updateRiskIssueBubbles(mBubbles.riskIssue);
		this._changeEditState();
		this._bAnimate = !this.getProperty("editMode");
	};

	RiskResponseMatrixChart.prototype._updateRiskBubbles = function(aBubbles) {
		let oGroups, oEnter, oBubbles, oNewBubbles;
		let fnScaleX = this._mScales.x;
		let fnScaleY = this._mScales.y;
		let iBubbleSize;
		if (this.getBubbleSize() === "1") {
			iBubbleSize = 12;
			this.iMaxBubbleOffset = 24;
		} else if (this.getBubbleSize() === "2") {
			iBubbleSize = 15;
			this.iMaxBubbleOffset = 30;
		} else {
			iBubbleSize = 20;
			this.iMaxBubbleOffset = 40;
		}

		oGroups = this._oChart.selectAll("g.bubble.risk").data(aBubbles);
		oGroups.exit().remove();
		oEnter = oGroups.enter();

		oEnter = oEnter.append("g").classed("bubble risk", true).property({
			"_misData": function(mBubble) {
				return mBubble.riskObject;
			},
			id: function(mBubble) {
				return "risk-" + mBubble.ID;
			}
		});
		oNewBubbles = oEnter.append("circle").on(MISDevice.isMobile() ? "touchstart" : "click", function(d) {
			if (this.bShowPopups) {
				this._toggleBubblePopupBound(d);
			}
		}.bind(this));
		this._updateBubblesText("g.bubble.risk", oEnter, aBubbles);


		let mGroupTransition = {
			"transform": mBubble => {
				let fX = fnScaleX(mBubble.averageEffectiveness) + (this.iMaxBubbleOffset * mBubble.offset.upX);
				let fY = fnScaleY(mBubble.plottingTrendID) + (this.iMaxBubbleOffset * mBubble.offset.upY);
				return "translate(" + fX + "," + fY + ")";
			}
		};

		let mBubbleTransition = {
			"r": function() {
				return iBubbleSize;
			}.bind(this)
		};


		// Change existing groups
		this._createTransition(oGroups).attr(mGroupTransition);
		// Set data on new groups
		oEnter.attr(mGroupTransition);

		// Change existing bubbles
		oBubbles = oGroups.selectAll("g.bubble.risk > circle").data(aBubbles);
		this._createTransition(oBubbles).attr(mBubbleTransition);
		// Set data on new bubbles
		oNewBubbles.attr(mBubbleTransition);


		oBubbles = this._oChart.selectAll("g.bubble.risk > circle").data(aBubbles);
		oBubbles
			.attr({
				"r": this._bAnimate ? 0 : iBubbleSize,
				"fill": function(mBubble) {
					if (mBubble.bubbleColor === "1") {
						let sCode = mBubble.effectivenessOfAction + "" + mBubble.effectivenessOfActivity;
						return "url(#gradient" + sCode + ")";
					} else {
						return "#fff";
					}
				},
				"stroke": "black",
				"stroke-width": function(mBubble) {
					return mBubble.strokeWidth;
				},
				"stroke-dasharray": function(mBubble) {
					return mBubble.strokeDasharray;
				},
				"cursor": this.bShowPopups ? "pointer" : "auto"
			}).style({
				"opacity": function(mBubble) {
					return 1;
				}
			});
	};

	RiskResponseMatrixChart.prototype._updateRiskIssueBubbles = function(aBubbles) {
		let oGroups, oEnter, oBubbles, oNewBubbles;
		let fnScaleX = this._mScales.x;
		let fnScaleY = this._mScales.y;
		let points, transform;
		if (this.getBubbleSize() === "1") {
			points = "10,2 18,6 18,14 10,18 2,14 2,6";
			// points = "20,4 36,12 36,28 20,36 4,28 4,12"; //points * 2
			// transform = "translate(-20,-20)";
			points = "15,3 27,9 27,21 15,27 3,21 3,9";
			transform = "translate(-15,-15)";
			this.iMaxBubbleOffset = 24;
		} else if (this.getBubbleSize() === "2") {
			// points = "25,5 45,15 45,35 25,45 5,35 5,15"; //points * 2.5
			// transform = "translate(-25,-25)";
			points = "20,4 36,12 36,28 20,36 4,28 4,12"; //points * 2
			transform = "translate(-20,-20)";
			this.iMaxBubbleOffset = 30;
		} else {
			// points = "30,6 54,18 54,42 30,54 6,42 6,18"; //points * 3
			// transform = "translate(-30,-30)";
			points = "25,5 45,15 45,35 25,45 5,35 5,15"; //points * 2.5
			transform = "translate(-25,-25)";
			this.iMaxBubbleOffset = 40;
		}


		oGroups = this._oChart.selectAll("g.bubble.riskIssue").data(aBubbles);
		oGroups.exit().remove();
		oEnter = oGroups.enter();

		oEnter = oEnter.append("g").classed("bubble riskIssue", true).property({
			"_misData": function(mBubble) {
				return mBubble.riskObject;
			},
			id: function(mBubble) {
				return "riskIssue-" + mBubble.ID;
			}
		});
		oNewBubbles = oEnter.append("polygon").on(MISDevice.isMobile() ? "touchstart" : "click", function(d) {
			if (this.bShowPopups) {
				this._toggleBubblePopupBound(d);
			}
		}.bind(this));
		this._updateBubblesText("g.bubble.riskIssue", oEnter, aBubbles);


		let mGroupTransition = {
			"transform": mBubble => {
				let fX = fnScaleX(mBubble.averageEffectiveness) + (this.iMaxBubbleOffset * mBubble.offset.upX);
				let fY = fnScaleY(mBubble.plottingTrendID) + (this.iMaxBubbleOffset * mBubble.offset.upY);
				return "translate(" + fX + "," + fY + ")";
			}
		};

		let mBubbleTransition = {
			"points": points
		};


		// Change existing groups
		this._createTransition(oGroups).attr(mGroupTransition);
		// Set data on new groups
		oEnter.attr(mGroupTransition);

		// Change existing bubbles
		oBubbles = oGroups.selectAll("g.bubble.riskIssue > polygon").data(aBubbles);
		this._createTransition(oBubbles).attr(mBubbleTransition);
		// Set data on new bubbles
		oNewBubbles.attr(mBubbleTransition);


		oBubbles = this._oChart.selectAll("g.bubble.riskIssue > polygon").data(aBubbles);
		oBubbles
			.attr({
				"points": points,
				"fill": function(mBubble) {
					if (mBubble.bubbleColor === "1") {
						let sCode = mBubble.effectivenessOfAction + "" + mBubble.effectivenessOfActivity;
						return "url(#gradient" + sCode + ")";
					} else {
						return "#fff";
					}
				},
				"stroke": "black",
				"stroke-width": function(mBubble) {
					return mBubble.strokeWidth;
				},
				"stroke-dasharray": function(mBubble) {
					return mBubble.strokeDasharray;
				},
				"cursor": this.bShowPopups ? "pointer" : "auto",
				"transform": transform
			}).style({
				"opacity": function(mBubble) {
					return 1;
				}
			});
	};

	RiskResponseMatrixChart.prototype._updateBubblesText = function(sGroupSelector, oEnter, aBubbles, yOffset) {
		let oText = oEnter.append("text").on(MISDevice.isMobile() ? "touchstart" : "click", function(d) {
			if (this.bShowPopups) {
				this._toggleBubblePopupBound(d);
			}
		}.bind(this));

		let text = this._oChart.selectAll(sGroupSelector + " > text").data(aBubbles);

		this._createTransition(text).style("opacity", 1);

		text.text(function(mBubble) {
				return mBubble.text;
			})
			.attr({
				"text-anchor": "middle",
				"fill": "black",
				"stroke-width": "0",
				"y": "3px"
			})
			.style({
				"cursor": function() {
					return this.bShowPopups ? "pointer" : "auto";
				}.bind(this),
				"font-weight": "bold",
				"font-size": "8.5px",
				"text-shadow": "white 0px 0px 6px",
				"opacity": this._bAnimate ? 0 : 1
			});

		if (yOffset !== undefined) {
			text.attr("transform", "translate(0, " + yOffset + ")");
		}

		return text;
	};

	RiskResponseMatrixChart.prototype._createTransition = function(oSelection) {
		return this._bAnimate ? oSelection.transition().duration(0) : oSelection;;
	};

	RiskResponseMatrixChart.prototype._onMouseDown = function(oEvent) {
		const oBubble = oEvent.target.parentElement;
		const mBubble = oBubble.__data__;

		const fnScaleX = this._mScales.x;
		const fnScaleY = this._mScales.y;

		// Find Original center of the bubble
		const textObjectType = mBubble.textObjectType;
		const iAverageEffectiveness = mBubble.averageEffectiveness;
		const iTrendID = mBubble.plottingTrendID;
		const fX = fnScaleX(iAverageEffectiveness);
		const fY = fnScaleY(iTrendID);

		const sLinkID = "link-" + mBubble.ID;

		this._moveTarget = {
			textObjectType: textObjectType,
			element: oBubble,
			translate: {
				x: fX,
				y: fY
			},
			start: this._getCursorPoint(oEvent.clientX, oEvent.clientY)
		};
		this._onMouseMove(oEvent);
	};

	RiskResponseMatrixChart.prototype._onMouseUp = function(oEvent) {
		if (this._moveTarget) {
			const mMove = this._getRelativeMove(oEvent);
			const iMaxMove = this.iMaxBubbleOffset;

			this._moveTarget.element.setAttribute(
				"transform", "translate(" + (this._moveTarget.translate.x + mMove.x) + "," + (this._moveTarget.translate.y + mMove.y) + ")"
			);

			this.fireEvent("riskMoved", {
				textObjectType: this._moveTarget.textObjectType,
				contextData: this._moveTarget.element._misData,
				offset: {
					x: mMove.x / iMaxMove,
					y: mMove.y / iMaxMove
				}
			});
			this._moveTarget = null;
		}
	};

	RiskResponseMatrixChart.prototype._onMouseMove = function(oEvent) {
		if (!this._moveTarget) {
			return;
		}
		const mMove = this._getRelativeMove(oEvent);
		this._moveTarget.element.setAttribute(
			"transform", "translate(" + (this._moveTarget.translate.x + mMove.x) + "," + (this._moveTarget.translate.y + mMove.y) + ")"
		);

	};

	RiskResponseMatrixChart.prototype._getRelativeMove = function(oEvent) {
		const currentPoint = this._getCursorPoint(oEvent.clientX, oEvent.clientY);
		const iMaxMove = this.iMaxBubbleOffset;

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

	RiskResponseMatrixChart.prototype._getCursorPoint = function(x, y) {
		this._oPoint.x = x;
		this._oPoint.y = y;
		return this._oPoint.matrixTransform(this._oChart.node().getScreenCTM().inverse());
	};

	RiskResponseMatrixChart.prototype._changeEditState = function() {
		const oChartDom = this._oChart.node();
		this._oPoint = oChartDom.createSVGPoint();
		let bMove = this.getEditMode();
		this.bShowPopups = !bMove && !!this.getAggregation("bubblePopup");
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

	/////////////////////////////////////////////// Property Mutators //////////////////////////////////////////////

	RiskResponseMatrixChart.prototype.setShowAxis = function(bValue) {
		this.setProperty("showAxis", bValue, true);
		return this;
	};

	RiskResponseMatrixChart.prototype.setBubbleSize = function(bValue) {
		this.setProperty("bubbleSize", bValue, true);
		return this;
	};

	RiskResponseMatrixChart.prototype.setBubbleColor = function(bValue) {
		this.setProperty("bubbleColor", bValue, true);
		return this;
	};

	RiskResponseMatrixChart.prototype.setEditMode = function(bValue) {
		this.setProperty("editMode", bValue, true);
		this._bAnimate = false;
		if (!this._mScales) {
			return; // Not yet rendered
		}
		this._createBubbleData();
		return this;
	};

	return RiskResponseMatrixChart;
});