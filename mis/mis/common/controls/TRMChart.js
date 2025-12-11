sap.ui.define([
	"sap/ui/thirdparty/jquery",
	"sap/ui/thirdparty/d3",
	"mis/common/controls/ChartBase",
	"mis/common/util/MISDevice"
], function(jQuery, d3, ChartBase, MISDevice) {
	"use strict";

	let iContainerWidth = 640;
	let iContainerHeight = 315;
	let yOffset = 40;
	let xOffset = 70;
	let sLabelFontSize = "7px";
	let iBubbleSize = 10;
	let iHeight = 46;
	let iFirstRowStartingPosition = 51;
	let iFirstRowEndingPosition = iFirstRowStartingPosition + 24;

	let RiskTRMChart = ChartBase.extend("mis.common.controls.TRMChart", {
		metadata: {
			properties: {
				title: {
					type: "string",
					defaultValue: "Chart Title"
				},
				showUpsideDownsideLink: {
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
			},
			aggregations: {
				TRMitems: {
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

	RiskTRMChart.prototype.init = function() {
		this._sResizeHandle = null;
		this._oChart = null;
		this._onMouseDownBound = this._onMouseDown.bind(this);
		this._onMouseUpBound = this._onMouseUp.bind(this);
		this._onMouseMoveBound = this._onMouseMove.bind(this);
	};

	RiskTRMChart.prototype.onclick = function() {
		this.firePress({});
	};

	/* eslint-disable max-statements */
	RiskTRMChart.prototype.onAfterRendering = function(oEvent) {
		this._propertyInitiator();
		this._createChartElement(this.getDomRef());
		this._toggleBubblePopupBound = this.toggleBubblePopup.bind(this);
		this._createBubbleData();
	};

	RiskTRMChart.prototype._propertyInitiator = function() {
		this.bShowUpsideDownsideLink = this.getShowUpsideDownsideLink();
		// Bubble always placed in the middle of the rectangle

		// Consider Top Left first rectangle (Upside  High).
		// Starting y position of bubble is 50, but adding extra 1 for the border lines 51.
		// Height of each Rectangle is 46.
		// So next rectangle below to the first rectangle starts from 51 + 46 which is 97, it goes on.
		// To get the bubble end position within each rectangle by doing substractinon 97 (which is next rectangle start position) - 22 = 75.
		// Substarcting 22 because of bubble circle radius.
		// So got start and end postion of the bubble in the first rectangle 51, 75.
		// In order to find the middle position of the bubble need to substract first position from end position 75 - 51 = 24.
		// Now substract 12 from 75, or add 12 to 51 which is anyway 63, so got the exact middle position of the bubble within the first rectangle.
		// Similarly Calculation can be done on bubble position for other rectangles by applying same logic.

		this._mScales = {
			x: d3.scale.linear()
				.domain([1, 4.49, 5.1, 9.49, 10.1, 19.49, 20.1, 39.49, 40.1, 69.49, 70.1, 100])
				.range([100, 169, 170, 249, 250, 329, 330, 409, 410, 489, 490, 560]),
			y1: d3.scale.linear()
				.domain([1, 2, 3])
				.range([155, 109, 63]),
			// .range([143, 97, 51]), starting position of upside bubble within a rectangle.
			// .range([155, 109, 63]), middle position of upside bubble within a rectangle.
			// .range([167, 121, 75]), ending position of upside bubble within a rectangle.
			y2: d3.scale.linear()
				.domain([1, 2, 3, 4, 5])
				.range([201, 247, 293, 339, 385])
			// .range([189, 235, 281, 327, 373])starting position of upside bubble within a rectangle.
			// .range([201, 247, 293, 339, 385]) middle position of upside bubble within a rectangle.
			// .range([213, 259, 305, 351, 397]) ending position of downside bubble within a rectangle.
		};
	};

	RiskTRMChart.prototype._createChartElement = function(oDom) {
		oDom.addEventListener("dblclick", this.toggleFullscreen.bind(this));
		// Legend Text
		let sImpactCategory = !this.bShowUpsideDownsideLink ? "" : "Upside",
			sImpactCategory2 = !this.bShowUpsideDownsideLink ? "" : "Downside",
			sTick1to3 = !this.bShowUpsideDownsideLink ? "" : "High",
			sTick4 = !this.bShowUpsideDownsideLink ? "" : "Medium",
			sTick5 = !this.bShowUpsideDownsideLink ? "" : "Low",
			sTick6 = !this.bShowUpsideDownsideLink ? "" : "Very Low",
			sTick7 = !this.bShowUpsideDownsideLink ? "" : "Low",
			sTick8 = !this.bShowUpsideDownsideLink ? "" : "Medium",
			sTick9 = !this.bShowUpsideDownsideLink ? "" : "High",
			sTick10 = !this.bShowUpsideDownsideLink ? "" : "Very High",
			sProbability = !this.bShowUpsideDownsideLink ? "" : "Probability",
			sBox = !this.bShowUpsideDownsideLink ? "30 47 590 350" : "0 30 650 420";

		this._oChart = d3.select(oDom).append("svg");
		//Define X axis
		let xAxisScale = d3.scale.linear()
			.domain([0, 5, 10, 20, 40, 70])
			.range([0, 80, 160, 240, 320, 400]); //50,30
		let xAxis = d3.svg.axis()
			.scale(xAxisScale)
			.orient("top")
			.tickFormat(function(d) {
				return parseFloat(d, 10) + "%";
			})
			.tickSize(0, 0)
			.tickValues(function(d) {
				return [0, 5, 10, 20, 40, 70];
			});


		let yAxis1 = d3.svg.axis()
			.scale(this._mScales.y1)
			.orient("left")
			.tickSize(0)
			.tickValues([]);

		let yAxis2 = d3.svg.axis()
			.scale(this._mScales.y2)
			.orient("left")
			.tickSize(0)
			.tickValues([]);

		this._oChart.attr("preserveAspectRatio", "xMidYMid meet")
			.attr("viewBox", sBox)
			.attr("width", "100%")
			.attr("height", "100%");

		this._oChart
			.style("background", "transparent")
			.style("color", "#696969")
			.style("font-size", "8px")
			.attr("id", this.getId() + "-SSUChart");

		//Add Y axis
		this._oChart.append("g")
			.attr("class", "axis")
			.attr("transform", "translate(" + (xOffset) + "," + (yOffset) + ")")
			.call(yAxis1);

		this._oChart.append("g")
			.attr("class", "axis")
			.attr("transform", "translate(" + (xOffset) + "," + (yOffset + 90) + ")")
			.call(yAxis2);

		let gridData = this._createGrid();
		let grid = this._oChart.append("g");
		this._oChart.append("line")
			.attr("class", "line")
			.attr("x1", this.bShowUpsideDownsideLink ? 50 : 90)
			.attr("y1", 178)
			.attr("x2", iContainerWidth - xOffset)
			.attr("y2", 178)
			.attr("fill", "#222")
			.style("stroke", "#222")
			.style("stroke-width", "1");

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
				return d.cellColor;
			})
			.style("stroke", "#fffcfc");
		/* eslint-enable no-unused-vars */

		// **********************************************************************************************
		// **********************************************************************************************
		// Fill Colors and Gradients for circles and diamonds
		// **********************************************************************************************
		// **********************************************************************************************

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", function() {
				let topPosX = 40;
				let topPosY = (iContainerHeight / 3);
				return "translate(" + topPosX + "," + topPosY + ") rotate(-90)";
			})
			.style("font-weight", "bold")
			.style("font-size", "8px")
			.text(sImpactCategory);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", function() {
				let topPosX = 40;
				let topPosY = (iContainerHeight / 3) + 180;
				return "translate(" + topPosX + "," + topPosY + ") rotate(-90)";
			})
			.style("font-weight", "bold")
			.style("font-size", "8px")
			.text(sImpactCategory2);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick1to3);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + iHeight + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick4);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + (iHeight * 2) + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick5);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + (iHeight * 3) + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick6);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + (iHeight * 4) + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick7);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + (iHeight * 5) + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick8);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + (iHeight * 6) + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick9);

		this._oChart.append("text")
			.attr("text-anchor",
				"middle") // this makes it easy to centre the text as the transform is applied to the anchor
			.attr("transform", "translate(" + xOffset + "," + (Number(yOffset) + (iHeight * 7) + (iHeight / 2)) +
				")") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", sLabelFontSize)
			.text(sTick10);

		// Probability axis text
		this._oChart.append("text")
			.attr("transform", "translate(525, 188)") // text is drawn off the screen top left, move down and out and rotate
			.style("font-size", "8px")
			.style("font-weight", "bold")
			.text(sProbability);

		//Add X axis
		this._oChart.append("g")
			.attr("class", "axis")
			.style("font-size", "7px")
			.attr("transform", "translate(" + (xOffset + 20) + "," + (170) + ")")
			.call(xAxis);

		//X axis custom ticks
		// this.bShowUpsideDownsideLink
		[{
			x1: 90,
			y1: 170,
			x2: 90,
			y2: 175
		}, {
			x1: 170,
			y1: 170,
			x2: 170,
			y2: 175
		}, {
			x1: 250,
			y1: 170,
			x2: 250,
			y2: 175
		}, {
			x1: 330,
			y1: 170,
			x2: 330,
			y2: 175
		}, {
			x1: 410,
			y1: 170,
			x2: 410,
			y2: 175
		}, {
			x1: 490,
			y1: 170,
			x2: 490,
			y2: 175
		}].forEach(function(coords) {
			this._oChart.append("line")
				.attr("class", "tickLine")
				.attr("stroke-width", 1)
				.attr("x1", coords.x1)
				.attr("y1", coords.y1)
				.attr("x2", coords.x2)
				.attr("y2", coords.y2)
				.attr("fill", "#222")
				.style("stroke", "#222")
				.style("font-size", "7px");
		}.bind(this));

		if (this.bShowUpsideDownsideLink) {
			this._oChart.append("circle")
				.attr("fill", "#fff")
				.attr("r", 6)
				.attr("cx", "105")
				.attr("cy", "426")
				.attr("stroke", "black")
				.attr("stroke-dasharray", "0")
				.attr("stroke-width", "0.8");
			this._oChart.append("circle")
				.attr("fill", "#fff")
				.attr("r", 6)
				.attr("cx", "120")
				.attr("cy", "426")
				.attr("stroke", "black")
				.attr("stroke-dasharray", "1")
				.attr("stroke-width", "0.8");
			this._oChart.append("circle")
				.attr("fill", "#fff")
				.attr("r", 6)
				.attr("cx", "135")
				.attr("cy", "426")
				.attr("stroke", "black")
				.attr("stroke-dasharray", "0")
				.attr("stroke-width", "0.1");
			this._oChart.append("text")
				.style("font-size", "6px")
				.style("font-weight", "600")
				.attr("transform", "translate(145, 429)")
				.text("Outline Knowledge Strength (Standard/High, Medium, Low)");
		}
	};

	RiskTRMChart.prototype._createGrid = function() {
		let data = [];
		let xpos = xOffset + 20; //starting xpos and ypos at 1 so the stroke will show when we make the grid below
		let ypos = yOffset;
		let widthY = 80;
		let height = iHeight;

		let cellColor = "#fff";
		// iterate for rows
		for (let row = 0; row < 8; row++) {
			data.push(new Array());

			// iterate for cells/columns inside rows
			for (let column = 0; column < 6; column++) {
				if (row === 0) {
					if (column < 4) {
						cellColor = "#bde4dd";
					} else {
						cellColor = "#a8d9d6";
					}

				} else if (row === 1) {
					if (column < 2) {
						cellColor = "#d2efe5";
					} else if (column > 1 && column < 5) {
						cellColor = "#bde4dd";
					} else {
						cellColor = "#a8d9d6";
					}

				} else if (row === 2) {
					if (column < 3) {
						cellColor = "#d2efe5";
					} else {
						cellColor = "#bde4dd";
					}
				} else if (row === 3) {
					cellColor = "#ffece1";
				} else if (row === 4) {
					if (column < 3) {
						cellColor = "#ffece1";
					} else {
						cellColor = "#ffd4b7";
					}
				} else if (row === 5) {
					if (column < 2) {
						cellColor = "#ffece1";
					} else if (column < 5) {
						cellColor = "#ffd4b7";
					} else {
						cellColor = "#ffb887";
					}
				} else if (row === 6) {
					if (column < 4) {
						cellColor = "#ffd4b7";
					} else {
						cellColor = "#ffb887";
					}
				} else {
					cellColor = "#ffb887";
				}

				data[row].push({
					x: xpos,
					y: ypos,
					width: widthY,
					height: height,
					cellColor: cellColor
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

	RiskTRMChart.prototype._hasConsistentData = function(oItem) {
		if (!oItem.getShowOnPlotChart()) {
			return false;
		}
		const fDownsideProbability = parseFloat(oItem.getDownsideProbability(), 10);
		const fUpsideProbability = parseFloat(oItem.getUpsideProbability(), 10);
		const fDownsideImpact = parseInt(oItem.getDownsideImpact()) ? parseInt(oItem.getDownsideImpact()) : -1;
		const fUpsideImpact = parseInt(oItem.getUpsideImpact()) ? parseInt(oItem.getUpsideImpact()) : -1;

		if (fDownsideProbability < 0 && fUpsideProbability < 0) {
			return false;
		}
		if (fDownsideImpact < 0 && fUpsideImpact < 0) {
			return false;
		}

		return true;
	};

	RiskTRMChart.prototype._getEachBubbleData = function(oItem, i) {
		const aMessages = [];

		const fDownsideProbability = parseFloat(oItem.getDownsideProbability()) > 0 ? parseFloat(oItem.getDownsideProbability()) : -1;
		const fUpsideProbability = parseFloat(oItem.getUpsideProbability()) > 0 ? parseFloat(oItem.getUpsideProbability()) : -1;
		const fImpactDown = parseInt(oItem.getDownsideImpact()) ? parseInt(oItem.getDownsideImpact()) : -1;
		const fImpactUp = parseInt(oItem.getUpsideImpact()) ? parseInt(oItem.getUpsideImpact()) : -1;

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
			const mAction = oActionLink ? oModel.getProperty("/" + oActionLink.__ref) : undefined;
			if (mAction && mAction.Published === true && mAction.MISSolutionID === "PR") {
				mAction.ID = ""; // Workaround: Do not link to üublished actions in PR
			}
			return mAction;
		});

		const sSolutionID = oContext.getProperty("MISSolutionID");
		const sDescription = oContext.getProperty("Description");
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
		const sStatus = oContext.getProperty("Status");

		const bDownside = fDownsideProbability >= 0 && fImpactDown >= 0;
		const bUpside = fUpsideProbability >= 0 && fImpactUp >= 0;
		const sBackgroundKnowledgeID = oItem.getBackgroundKnowledgeID();
		let sStrokeWidth = 1;
		let sDashArray = 0;
		if (sBackgroundKnowledgeID === "1") {
			sStrokeWidth = 0;
		} else if (sBackgroundKnowledgeID === "2") {
			sDashArray = "2,2";
		}
		return {
			MISSolutionID: sSolutionID,
			ID: oContext.getObject().ID,
			orgID: oContext.getObject().OrgID,
			sharedOrgID: oContext.getObject().SharedOrgID,
			orgName: oContext.getObject().OrgName,
			text: oItem.getRiskID(),
			title: oItem.getSubject(),
			opacity: oItem.getOpacity(),
			linkVisible: this.getShowUpsideDownsideLink() && bDownside && bUpside,
			upsideVisible: bUpside,
			downsideVisible: bDownside,
			color: "#fff",
			strokeWidth: sStrokeWidth,
			strokeDasharray: sDashArray,
			impactUp: fImpactUp,
			impactDown: fImpactDown,
			probabilityUp: fUpsideProbability,
			probabilityDown: fDownsideProbability,
			relatedActions: isNaN(iRelatedActions) ? 0 : iRelatedActions,
			relatedActionList: aRelatedActionList,
			trendID: oItem.getTrendID(),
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
			riskObject: oItem.getBindingContext().getProperty("")
		};
	};

	RiskTRMChart.prototype._createBubbleData = function() {
		const mBubbles = {
			link: [],
			upside: [],
			downside: []
		};
		let oItems = this.getAggregation("TRMitems") || [];
		const aBubbles = oItems.filter(this._hasConsistentData.bind(this)).map(this._getEachBubbleData.bind(this));
		for (let i = 0; i < aBubbles.length; i++) {
			const mBubble = aBubbles[i];
			if (mBubble.upsideVisible) {
				mBubbles.upside.push(mBubble);
			}
			if (mBubble.downsideVisible) {
				mBubbles.downside.push(mBubble);
			}
			if (mBubble.linkVisible) {
				mBubbles.link.push(mBubble);
			}
		}
		this._updateBubblesLink(mBubbles.link);
		this._updateBubblesUpside(mBubbles.upside);
		this._updateBubblesDownside(mBubbles.downside);
		this._changeEditState();
		this._bAnimate = !this.getProperty("editMode");
	};

	RiskTRMChart.prototype._updateBubblesLink = function(aBubbles) {
		let oLines, oEnter;

		oLines = this._oChart.selectAll("line.link").data(aBubbles);
		oLines.exit().remove();
		oEnter = oLines.enter().append("line").classed("link", true);

		let mGroupTransition = {
			"x1": (mBubble) => {
				return this._mScales.x(mBubble.probabilityUp) + mBubble.offset.upX;
			},
			"y1": (mBubble) => {
				return this._mScales.y1(mBubble.impactUp) + mBubble.offset.upY;
			},
			"x2": (mBubble) => {
				return this._mScales.x(mBubble.probabilityDown) + mBubble.offset.downX;
			},
			"y2": (mBubble) => {
				return this._mScales.y2(mBubble.impactDown) + mBubble.offset.downY;
			},
			"stroke": "white",
			"stroke-width": 2,
			"stroke-dasharray": 2
		};

		// Change existing groups
		this._createTransition(oLines).attr(mGroupTransition);
		this._createTransition(oLines).style("opacity", 1);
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
			})
			.style({
				"opacity": this._bAnimate ? 0 : 1
			});
	};

	RiskTRMChart.prototype._updateBubblesUpside = function(aBubbles) {
		let oGroups, oEnter, oBubbles, oNewBubbles;
		let fnScaleX = this._mScales.x;
		let fnScaleY1 = this._mScales.y1;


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
		oNewBubbles = oEnter.append("circle").on(MISDevice.isMobile() ? "touchstart" : "click", function(d) {
			if (this.bShowPopups) {
				this._toggleBubblePopupBound(d);
			}
		}.bind(this));
		this._updateBubblesText("g.bubble.upside", oEnter, aBubbles);


		let mGroupTransition = {
			"transform": mBubble => {
				let fX = fnScaleX(mBubble.probabilityUp) + mBubble.offset.upX;
				let fY = fnScaleY1(mBubble.impactUp) + mBubble.offset.upY;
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
		oBubbles = oGroups.selectAll("g.bubble.upside > circle").data(aBubbles);
		this._createTransition(oBubbles).attr(mBubbleTransition);
		// Set data on new bubbles
		oNewBubbles.attr(mBubbleTransition);


		oBubbles = this._oChart.selectAll("g.bubble.upside > circle").data(aBubbles);
		oBubbles
			.attr({
				"r": this._bAnimate ? 0 : iBubbleSize,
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
				"cursor": this.bShowPopups ? "pointer" : "auto",
				"transform": "rotate(45)"
			}).style({
				"opacity": function(mBubble) {
					return 1;
				}
			});
	};

	RiskTRMChart.prototype._updateBubblesDownside = function(aBubbles) {
		let oGroups, oEnter, oBubbles, oNewBubbles;
		let fnScaleX = this._mScales.x;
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
		oNewBubbles = oEnter.append("circle").on(MISDevice.isMobile() ? "touchstart" : "click", function(d) {
			if (this.bShowPopups) {
				this._toggleBubblePopupBound(d);
			}
		}.bind(this));
		this._updateBubblesText("g.bubble.downside", oEnter, aBubbles);


		let mGroupTransition = {
			"transform": mBubble => {
				let fX = fnScaleX(mBubble.probabilityDown) + mBubble.offset.downX;
				let fY = fnScaleY2(mBubble.impactDown) + mBubble.offset.downY;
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
		oBubbles = oGroups.selectAll("g.bubble.downside > circle").data(aBubbles);
		this._createTransition(oBubbles).attr(mBubbleTransition);
		// Set data on new bubbles
		oNewBubbles.attr(mBubbleTransition);


		oBubbles = this._oChart.selectAll("g.bubble.downside > circle").data(aBubbles);
		oBubbles
			.attr({
				"r": this._bAnimate ? 0 : iBubbleSize,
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
				"cursor": this.bShowPopups ? "pointer" : "auto",
				"transform": "rotate(45)"
			}).style({
				"opacity": function(mBubble) {
					return 1;
				}
			});
	};

	RiskTRMChart.prototype._updateBubblesText = function(sGroupSelector, oEnter, aBubbles, yOffset) {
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

	RiskTRMChart.prototype._createTransition = function(oSelection) {
		return this._bAnimate ? oSelection.transition().duration(500) : oSelection;
	};

	RiskTRMChart.prototype._onMouseDown = function(oEvent) {
		const oBubble = oEvent.target.parentElement;
		const mBubble = oBubble.__data__;

		const fnScaleX = this._mScales.x;
		const fnScaleY1 = this._mScales.y1;
		const fnScaleY2 = this._mScales.y2;

		// Find Original center of the bubble
		const bUseDownside = oBubble.classList.contains("downside");
		const fProbability = bUseDownside ? mBubble.probabilityDown : mBubble.probabilityUp;
		const fImpact = bUseDownside ? mBubble.impactDown : mBubble.impactUp;
		const fX = fnScaleX(fProbability);
		const fY = bUseDownside ? fnScaleY2(fImpact) : fnScaleY1(fImpact);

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

	RiskTRMChart.prototype._onMouseUp = function(oEvent) {
		if (this._moveTarget) {
			const mMove = this._getRelativeMove(oEvent);
			if (mMove) {
				let probability = this._mScales.x.invert(mMove.x).toString();
				// let impactValue;

				// upside
				// .range([143, 97, 51]), starting position of upside bubble within a rectangle
				// .range([155, 109, 63]), middle position of upside bubble within a rectangle
				// .range([167, 121, 75]), ending position of upside bubble within a rectangle

				// downside
				// .range([189, 235, 281, 327, 373])starting position of upside bubble within a rectangle
				// .range([201, 247, 293, 339, 385]) middle position of upside bubble within a rectangle
				// .range([213, 259, 305, 351, 397]) ending position of downside bubble within a rectangle

				// Calculation for new y position for bubble

				// logic for border line always choose low impact
				// let impactScaleValue = (mMove.y > 75 && mMove.y < 97) ? 97 : (mMove.y > 121 && mMove.y < 143) ? 143 : (
				// 	mMove.y > 167 && mMove.y < 189) ? 189 : (mMove.y > 213 && mMove.y < 235) ? 213 : (mMove.y >
				// 	259 && mMove.y < 281) ? 259 : (mMove.y > 305 && mMove.y < 327) ? 305 : (mMove.y > 351 &&
				// 	mMove.y < 373) ? 351 : mMove.y;

				// logic for Upside dowside miidle line 50% divide, along with border line always choose low impact
				// let impactScaleValue = (mMove.y > 75 && mMove.y < 97) ? 97 : (mMove.y > 121 && mMove.y < 143) ? 143 : (mMove.y >= 167 && mMove.y <= 178) ? 167 : (mMove
				// 	.y > 178 && mMove.y <= 189) ? 189 : (mMove.y > 213 && mMove.y < 235) ? 213 : (mMove.y >
				// 	259 && mMove.y < 281) ? 259 : (mMove.y > 305 && mMove.y < 327) ? 305 : (mMove.y > 351 &&
				// 	mMove.y < 373) ? 351 : mMove.y;

				// logic for  border line divide 50% (i.e if a bubble 49% up between two rectangle section, it will be placed in the upper rectangle, vise versa )
				// let impactScaleValue = (mMove.y >= 75 && mMove.y <= 86) ? 75 : (mMove.y > 86 && mMove.y <= 97) ? 97 : (mMove.y >= 121 && mMove.y <= 133) ? 121 : (mMove
				// 		.y > 133 &&
				// 		mMove.y <= 143) ? 143 : (mMove.y >= 167 && mMove.y <= 178) ? 167 : (mMove.y > 178 && mMove.y <= 189) ? 189 : (mMove.y > 213 && mMove.y <= 224) ?
				// 	213 : (mMove.y > 224 && mMove.y <= 235) ? 235 : (mMove.y > 259 && mMove.y <= 270) ? 259 : (mMove.y > 270 && mMove.y <= 281) ? 281 : (mMove.y >
				// 		305 &&
				// 		mMove.y <= 316) ? 305 : (mMove.y > 316 && mMove.y <= 327) ? 327 : (mMove.y > 351 && mMove.y <= 362) ? 351 : (mMove.y > 362 && mMove.y <= 373) ?
				// 	373 : mMove.y;

				// Figure out downside value based on bubble impact position
				// let downside = (impactScaleValue >= 51 && impactScaleValue <= 167) ? false : true;


				// Calculation for offset Value
				// let yOffsetValue = (impactScaleValue >= 51 && impactScaleValue <= 75) ? impactScaleValue - 63 : (impactScaleValue >= 97 && impactScaleValue <= 121) ?
				// 	impactScaleValue - 109 : (impactScaleValue >= 143 && impactScaleValue <= 167) ? impactScaleValue - 155 : (impactScaleValue >= 189 &&
				// 		impactScaleValue <= 213) ? impactScaleValue - 201 : (impactScaleValue >= 235 && impactScaleValue <= 259) ? impactScaleValue - 247 : (
				// 		impactScaleValue >= 281 && impactScaleValue <= 305) ? impactScaleValue - 293 : (impactScaleValue >= 327 && impactScaleValue <= 351) ?
				// 	impactScaleValue - 339 : (impactScaleValue >= 373 && impactScaleValue <= 397) ? impactScaleValue - 385 : 0;

				// Calculation for impact value
				// if (downside) {
				// 	impactValue = (impactScaleValue >= 189 && impactScaleValue <= 234) ? "1" : (impactScaleValue >= 235 && impactScaleValue <= 280) ? "2" : (
				// 		impactScaleValue >= 281 && impactScaleValue <= 326) ? "3" : (impactScaleValue >= 327 && impactScaleValue <= 372) ? "4" : (
				// 		impactScaleValue >= 373 && impactScaleValue <= 397) ? "5" : "0";
				// } else {
				// 	impactValue = (impactScaleValue >= 51 && impactScaleValue <= 75) ? "3" : (impactScaleValue >= 76 && impactScaleValue <= 121) ? "2" : (
				// 		impactScaleValue >= 121 && impactScaleValue <= 167) ? "1" : "0";
				// }
				let newMoveObj = this._getBubblePositionWithinRectangle(mMove);

				if (this._moveTarget) {
					this._moveTarget.element.setAttribute(
						"transform", "translate(" + mMove.x + "," + newMoveObj.impactScaleValue + ")"
					);


					if (this._moveTarget.linkElement) {
						if (this._moveTarget.downside) {
							this._moveTarget.linkElement.setAttribute("x2", mMove.x);
							this._moveTarget.linkElement.setAttribute("y2", newMoveObj.impactScaleValue);
						} else {
							this._moveTarget.linkElement.setAttribute("x1", mMove.x);
							this._moveTarget.linkElement.setAttribute("y1", newMoveObj.impactScaleValue);
						}
					}

					this.fireEvent("riskMoved", {
						downside: newMoveObj.downside,
						contextData: this._moveTarget.element._misData,
						linkVisible: this._moveTarget.linkElement ? true : false,
						probability: probability,
						impact: newMoveObj.impact,
						offset: {
							y: newMoveObj.yOffset
						}
					});
				}
				this._moveTarget = null;
			}
		}
	};

	RiskTRMChart.prototype._onMouseMove = function(oEvent) {
		if (!this._moveTarget) {
			return;
		}

		const mMove = this._getRelativeMove(oEvent);
		if (mMove) {
			this._moveTarget.element.setAttribute(
				"transform", "translate(" + mMove.x + "," + mMove.y + ")"
			);
			if (this._moveTarget.linkElement) {
				if (this._moveTarget.downside) {
					this._moveTarget.linkElement.setAttribute("x2", mMove.x);
					this._moveTarget.linkElement.setAttribute("y2", mMove.y);
				} else {
					this._moveTarget.linkElement.setAttribute("x1", mMove.x);
					this._moveTarget.linkElement.setAttribute("y1", mMove.y);
				}
			}
		}

	};

	RiskTRMChart.prototype._getRelativeMove = function(oEvent) {
		const currentPoint = this._getCursorPoint(oEvent.clientX, oEvent.clientY);
		if (this._moveTarget) {
			let maxX = 560;
			let minX = 100;
			let minY = this._moveTarget.linkElement ? this._moveTarget.downside ? 189 : 51 : 51;
			let maxY = this._moveTarget.linkElement ? this._moveTarget.downside ? 397 : 167 : 397;

			let relX = currentPoint.x > maxX ? maxX : currentPoint.x < minX ? minX : currentPoint.x;
			let relY = currentPoint.y > maxY ? maxY : currentPoint.y < minY ? minY : currentPoint.y;
			return {
				x: relX,
				y: relY
			};
		}
	};

	RiskTRMChart.prototype._getBubblePositionWithinRectangle = function(position) {
		let iBubbleYPosition = position.y,
			iNewBubbleYPosition = position.y;
		let iBorderLineOccupency = (iBubbleSize * 2) + 2; // 22
		for (let iEnd = iFirstRowEndingPosition, index = 0; index < 8; index = index + 1, iEnd = iEnd + iHeight) {
			if (iBubbleYPosition > iEnd && iBubbleYPosition <= iEnd + (iBorderLineOccupency / 2)) {
				iNewBubbleYPosition = iEnd;
			} else if (iBubbleYPosition > iEnd + (iBorderLineOccupency / 2) && iBubbleYPosition <= iEnd + iBorderLineOccupency) {
				iNewBubbleYPosition = iEnd + iBorderLineOccupency;
			}
		}
		let downside = (iNewBubbleYPosition >= iFirstRowStartingPosition && iNewBubbleYPosition <= iFirstRowEndingPosition + (2 * iHeight)) ? false : true,
			yOffset = 0,
			impact = 0;
		for (let iStart = iFirstRowStartingPosition, index = 0; index < 8; index = index + 1, iStart = iStart + iHeight) {
			if (iNewBubbleYPosition >= iStart && iNewBubbleYPosition <= iStart + 24) {
				yOffset = iNewBubbleYPosition - (iStart + 12);
			}

		}

		let i = downside ? 3 : 0,
			limit = downside ? 8 : 3;

		for (i; i < limit; i++) {
			if (iNewBubbleYPosition >= iFirstRowStartingPosition + (i * iHeight) && iNewBubbleYPosition <= iFirstRowStartingPosition + (i * iHeight) + 24) {
				impact = downside ? (i - 2) : (3 - i);
			}
		}
		// console.log("iNewBubbleYPosition: " + iNewBubbleYPosition);
		// console.log("downside: " + downside);
		// console.log("impactScaleValue: " + impactScaleValue);
		// console.log("impactValue: " + impactValue)
		return {
			impactScaleValue: iNewBubbleYPosition,
			downside: downside,
			impact: impact,
			yOffset: yOffset
		};
	};

	RiskTRMChart.prototype._getCursorPoint = function(x, y) {
		this._oPoint.x = x;
		this._oPoint.y = y;
		return this._oPoint.matrixTransform(this._oChart.node().getScreenCTM().inverse());
	};

	RiskTRMChart.prototype._changeEditState = function() {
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

	RiskTRMChart.prototype.setShowUpsideDownsideLink = function(bValue) {
		this.setProperty("showUpsideDownsideLink", bValue, true);
		return this;
	};

	RiskTRMChart.prototype.setEditMode = function(bValue) {
		this.setProperty("editMode", bValue, true);
		this._bAnimate = false;
		if (!this._mScales) {
			return; // Not yet rendered
		}
		this._createBubbleData();
		return this;
	};

	return RiskTRMChart;
});