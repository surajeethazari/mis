sap.ui.define([
	"mis/common/controls/RiskBIChart"
], function(RiskSSUChart) {
	"use strict";

	let RiskBIChartUtil = {

		/* eslint-disable max-statements, complexity */
		drawChart: function(sViewBox, oContainer, sDomId, oPlotData, bSSUMode, bShowPopups, sSaveButton,
			sEditButton, iBrowserHeight, iWidth, fnTogglePopup, oViewModel) {
			let iContainerWidth = 640;
			let yOffset = 200;
			let xOffset = 200;
			let sLabelFontSize = "10px";
			let sItemFontSize = "8px";
			let sItemFontType = "bold";
			let sStandardColor = "#FFFFFF";
			let iBubbleSize = 14;
			let iHeight = 65;


			let yScale = d3.scale.linear()
				.domain([1, 3, 4, 6, 7, 9])
				.range([14, 51, 79, 116, 144, 180]);

			let xScale = d3.scale.linear()
				.domain([0, 0.999, 1, 4.999, 5, 24.999, 25, 49.999, 50, 100])
				.range([0, 86, 114, 186, 214, 286, 314, 386, 414, 485]);

			let svgPlot = d3.select(oContainer).append("svg");


			svgPlot.attr("preserveAspectRatio", "xMidYMid meet")
				.attr("viewBox", sViewBox)
				.attr("width", iWidth)
				.attr("height", iBrowserHeight);


			svgPlot
				.style("background", "transparent")
				.style("color", "#696969")
				.style("font-size", "8px")
				.attr("id", sDomId);


			svgPlot.on("click", function() {
				if (bSSUMode && bShowPopups) {
					fnTogglePopup();
				}
			});


			// ******************************************************************************
			// ******************************************************************************

			let pack = d3.layout.pack();

			/* matrix background for the SSU Chart ***********************************************************************
			 * *************************************************************************************************************
			 */

			function createGrid() {
				let data = [];
				let xpos = xOffset; //starting xpos and ypos at 1 so the stroke will show when we make the grid below
				let ypos = yOffset;
				let widthY = 100;
				let height = iHeight;

				let cellColor = sStandardColor;
				// iterate for rows
				for (let row = 0; row < 3; row++) {
					data.push(new Array());

					// iterate for cells/columns inside rows
					for (let column = 0; column < 5; column++) {
						if (row === 0) {
							if (column < 2) {
								cellColor = "#92D050";
							} else if (column < 3) {
								cellColor = "#FFFF00";
							} else if (column < 4) {
								cellColor = "#F79646";
							} else {
								cellColor = "#FF0000";
							}

						} else if (row === 1) {
							if (column < 1) {
								cellColor = "#92D050";
							} else if (column < 2) {
								cellColor = "#FFFF00";
							} else if (column < 3) {
								cellColor = "#F79646";
							} else {
								cellColor = "#FF0000";
							}

						} else if (row === 2) {
							if (column < 1) {
								cellColor = "#FFFF00";
							} else if (column < 2) {
								cellColor = "#F79646";
							} else {
								cellColor = "#FF0000";
							}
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
					xpos = xOffset;
					// increment the y position for the next row. Move it down 50 (height variable)
					ypos += height;
				}
				return data;
			}
			let gridData = createGrid();

			let grid = svgPlot.append("g");

			const headerTextData = [{
					x: 250,
					str: "The Impact may happen less often than every 100 years",
					strBreakNotation: ["0-3", "3-6", "6-8", "8-10"]
				},
				{
					x: 350,
					str: "The Impact may happen every 20-100 years",
					strBreakNotation: ["0-3", "3-5", "5-7"]
				},
				{
					x: 450,
					str: "The Impact may happen every 4-20 years",
					strBreakNotation: ["0-3", "3-5", "5-7"]
				},
				{
					x: 550,
					str: "The Impact may happen every 2-4 years",
					strBreakNotation: ["0-3", "3-5", "5-7"]
				},
				{
					x: 650,
					str: "The Impact may happen every 2 years or more often",
					strBreakNotation: ["0-3", "3-5", "5-8", "8-10"]
				}
			];

			headerTextData.forEach(function(d) {
				const biChartHeaderText = svgPlot.append("text")
					.attr("text-anchor", "middle")
					.attr("transform", function() {
						return "translate(" + d.x + ", 105)";
					})
					.style("font-weight", "bold")
					.style("font-size", sLabelFontSize);

				d.strBreakNotation.forEach(function(breakIdentifier, index) {
					const [start, end] = breakIdentifier.split("-").map(Number);
					const sInnerText = d.str.split(" ").slice(start, end).join(" ");
					biChartHeaderText.append("tspan")
						.attr('x', 0)
						.attr('dy', index === 0 ? index : 15)
						.text(sInnerText);
				});
			});

			svgPlot.append("text")
				.attr("text-anchor", "middle")
				.attr("transform", "translate(130, 140)")
				.style("font-weight", "bold")
				.style("font-size", 14)
				.append("tspan").text("ANNUAL")
				.append("tspan").attr('x', 15).attr('dy', 20).text("PROBABILITY");

			const sColumnlabels = [{
					y: 230,
					text: "Moderate\n(1-3 on scale)"
				},
				{
					y: 295,
					text: "Serious\n(4-6 on scale)"
				},
				{
					y: 355,
					text: "Major\n(7-9 on scale)"
				}
			];

			svgPlot.selectAll(".label")
				.data(sColumnlabels)
				.enter().append("text")
				.attr("class", "label")
				.attr("transform", function(d) {
					return "translate(115," + d.y + ")";
				})
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.selectAll("tspan")
				.data(d => d.text.split("\n"))
				.enter().append("tspan")
				.attr('x', 0)
				.attr('dy', function(_, i) {
					return i * 15;
				})
				.text(d => d);
			const sRowlabels = [{
					text: "IMPACT",
					x: 80,
					y: 300,
					rotate: -90,
					fontSize: 14
				},
				{
					text: "< 1%",
					x: 250,
					y: 190,
					rotate: 0,
					fontSize: sLabelFontSize
				},
				{
					text: "1% up to 5%",
					x: 350,
					y: 190,
					rotate: 0,
					fontSize: sLabelFontSize
				},
				{
					text: "5% up to 25%",
					x: 450,
					y: 190,
					rotate: 0,
					fontSize: sLabelFontSize
				},
				{
					text: "25% up to 50%",
					x: 550,
					y: 190,
					rotate: 0,
					fontSize: sLabelFontSize
				},
				{
					text: "≥ 50%",
					x: 650,
					y: 190,
					rotate: 0,
					fontSize: sLabelFontSize
				},
			];

			sRowlabels.forEach((elem) =>
				svgPlot
				.append("text")
				.attr("text-anchor", "middle")
				.attr("transform", function() {
					return "translate(" + elem.x + "," + elem.y + ") rotate(" + elem.rotate + ")";
				})
				.style("font-weight", "bold")
				.style("font-size", elem.fontSize)
				.text(elem.text)
			);

			[{
				// first row line
				x1: 50,
				y1: 90,
				x2: 700,
				y2: 90
			}, {
				//last column line
				x1: 700,
				y1: 90,
				x2: 700,
				y2: 200
			}, {
				//first + 2 column line
				x1: 200,
				y1: 90,
				x2: 200,
				y2: 200
			}, {
				//first + 3 column line
				x1: 300,
				y1: 90,
				x2: 300,
				y2: 200
			}, {
				//first + 4 column line
				x1: 400,
				y1: 90,
				x2: 400,
				y2: 200
			}, {
				//first + 5 column line
				x1: 500,
				y1: 90,
				x2: 500,
				y2: 200
			}, {
				//first + 6 column line
				x1: 600,
				y1: 90,
				x2: 600,
				y2: 200
			}, {
				//first colum line
				x1: 50,
				y1: 90,
				x2: 50,
				y2: 395
			}, {
				//last row line
				x1: 50,
				y1: 395,
				x2: 200,
				y2: 395
			}, {
				//Fourth row line
				x1: 100,
				y1: 330,
				x2: 200,
				y2: 330
			}, {
				//third row line
				x1: 100,
				y1: 265,
				x2: 200,
				y2: 265
			}, {
				x1: 100,
				y1: 200,
				x2: 200,
				y2: 200
			}, {
				//first + 1 column line
				x1: 100,
				y1: 200,
				x2: 100,
				y2: 395
			}, {
				//annual probability diagonal line
				x1: 50,
				y1: 90,
				x2: 100,
				y2: 200
			}, {
				x1: 200,
				y1: 170,
				x2: 700,
				y2: 170
			}].forEach(function(coords) {
				svgPlot.append("line")
					.attr("class", "line")
					.attr("x1", coords.x1)
					.attr("y1", coords.y1)
					.attr("x2", coords.x2)
					.attr("y2", coords.y2)
					.attr("fill", "#222")
					.style("stroke", "#222");
			});

			let row = grid.selectAll(".row")
				.data(gridData)
				.enter().append("g")
				.attr("class", "row");

			/* eslint-disable no-unused-vars */
			let column = row.selectAll(".square")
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
				.style("stroke", "#222");
			/* eslint-enable no-unused-vars */

			/* These are the risks ****************************************** */

			let oNodes = pack(oPlotData)
				.filter(function(d) {
					return !d.children;
				});
			/* ********************************************************************************  */
			/* *** bubbles with SSU impact - negative second y Scale ****************************  */
			/* ********************************************************************************  */

			//This is adding the data into the bubbles and creating their size
			let oIssueData = oPlotData;
			let oChartNode = svgPlot.node();
			let oPoint = svgPlot.node().createSVGPoint();
			let oStartPt = svgPlot.node().createSVGPoint();


			let drag = d3.behavior.drag()

				.on("drag", function(d) {
					oPoint.x = d3.event.sourceEvent.clientX;
					oPoint.y = d3.event.sourceEvent.clientY;
					oStartPt.x = d.StartPX;
					oStartPt.y = d.StartPY;
					let startPoint = oStartPt.matrixTransform(oChartNode.getScreenCTM().inverse());
					let currentPoint = oPoint.matrixTransform(oChartNode.getScreenCTM().inverse());
					let relX = currentPoint.x - startPoint.x;
					let relY = currentPoint.y - startPoint.y;
					const iMaxMove = 14;
					let iDistance = Math.sqrt(Math.pow(relX, 2) + Math.pow(relY, 2));
					if (iMaxMove < iDistance) {
						relX *= iMaxMove / iDistance;
						relY *= iMaxMove / iDistance;
					}

					d.xx = relX;
					d.xy = relY;
					d.offSetX = relX / iMaxMove;
					d.offSetY = relY / iMaxMove;
					d3.select(this).attr("transform", function() {
						return "translate(" + d.xx + "," + d.xy + ")";
					});
				})
				.on("dragend", function(d) { //reset after cancel
					let oModel = d._ui5Object.getModel();
					let sRiskUrl = d.riskObject.__metadata.uri;
					let sRiskPath = sRiskUrl.substring(sRiskUrl.indexOf("/RiskSet"));
					let sShowOnChartPath = "/" + oModel.getProperty(sRiskPath + "/ShowOnMatrixChart");

					oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/UpsideX", d.offSetX);
					oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/UpsideY", d.offSetY);
				})
				.on("dragstart", function(d) {
					d.StartPX = d3.event.sourceEvent.clientX;
					d.StartPY = d3.event.sourceEvent.clientY;
					d3.select(this)
						.style("cursor", "");
					if (d3.selectAll("#POPUP")[0].length > 0) {
						d3.selectAll("#POPUP")
							.transition()
							.delay(100)
							.duration(100)
							.style("pointer-events", "none")
							.remove();
						d3.selectAll("#POPUPTEXT")
							.transition()
							.delay(100)
							.duration(100)
							.style("pointer-events", "none")
							.remove();
					}
				});

			let oNode;


			if (!sEditButton) {
				oNode = svgPlot.selectAll(".oNode")
					.data(oNodes)
					.enter()
					.append("svgPlot:g")
					.attr("class", "oNode")
					.attr("transform", function(d) {
						if (isNaN(d.xx)) {
							d.xx = (d.OffsetUpX ? (iBubbleSize * d.OffsetUpX) : 0);

						}
						if (isNaN(d.xy)) {
							d.xy = (d.OffsetUpY ? (iBubbleSize * d.OffsetUpY) : 0);
						}
						return "translate(" + d.xx + "," + d.xy + ")";
					})
					.style("stroke", "black")
					.style("stroke-width", 0)
					.style("font-weight", "lighter")
					.style("font-size", "6px")
					.style("cursor", bShowPopups ? "pointer" : "auto")
					.style("opacity", function(mData) {
						return mData.Opacity;
					}).call(drag);

			} else {
				oNode = svgPlot.selectAll(".oNode")
					.data(oNodes)
					.enter()
					.append("svgPlot:g")
					.attr("class", "oNode")
					.attr("transform", function(d) {
						if (isNaN(d.xx)) {
							d.xx = (d.OffsetUpX ? (iBubbleSize * d.OffsetUpX) : 0);
						}
						if (isNaN(d.xy)) {
							d.xy = (d.OffsetUpY ? (iBubbleSize * d.OffsetUpY) : 0);
						}
						return "translate(" + d.xx + "," + d.xy + ")";
					})
					.style("stroke", "black")
					.style("stroke-width", 0)
					.style("font-weight", "lighter")
					.style("font-size", "6px")
					.style("cursor", bShowPopups ? "pointer" : "auto")
					.style("opacity", function(mData) {
						return mData.Opacity;
					});

			}
			oNode.append("circle")
				.filter(function(d) {
					return (d.RiskType === "impactSSU");
				})

				.attr("cx", function(d) {
					let xNewPos = xScale(d.DownsideProbability) + xOffset;
					if (xOffset >= xNewPos) {
						xNewPos = xOffset + (iBubbleSize);
					} else if (xNewPos > (iContainerWidth + xOffset - iBubbleSize)) {
						xNewPos = iContainerWidth + xOffset - iBubbleSize;
					}
					d.StartX = d.xx;
					return xNewPos;
				})
				.attr("cy", function(d) {
					if (d.NonMonImpact) {
						return yScale(parseInt(d.NonMonImpact)) + yOffset;
					}
				})
				.attr("r", function(d) {
					return iBubbleSize;
				})

				.on("click", function(d) {
					if (bSSUMode && bShowPopups && sEditButton) {
						fnTogglePopup({
							ID: d.ID,
							impact: Number(d.NonMonImpact),
							probabilityPercent: Number(d.DownsideProbability),
							trendID: d.trendID,
							relatedActions: d.relatedActions ? Number(d.relatedActions) : 0,
							relatedActionList: d.relatedActionList,
							text: d.Subject,
							riskObject: d.riskObject,
							orgID: d.OrgID,
							sharedOrgID: d.SharedOrgID,
							orgName: d.OrgName,
							activeOffset: d.activeOffset,
							description: d.description,
							riskowner: d.riskowner,
							riskmanagers: d.riskmanagers,
							MISSolutionID: d.MISSolutionID,
							status: d.status,
							referenceValue: d.referenceValue
						});
					}
				})

				.style("fill", sStandardColor)
				.style("stroke-width", function(d) {
					let dStrokeWidth = 1;
					if (d.BackgroundKnowledgeID === "1") {
						dStrokeWidth = 0;
					}

					return dStrokeWidth;
				})
				.style("stroke-dasharray", function(d) {
					let sStrokeDash = "0";
					if (d.BackgroundKnowledgeID === "2") {
						sStrokeDash = "2,2";
					}
					return sStrokeDash;
				});



			//This is the text inside the bubbles
			// circle
			oNode.append("text")
				.on("click", function(d) {
					if (bSSUMode && bShowPopups && sEditButton) {
						fnTogglePopup({
							ID: d.ID,
							impact: Number(d.NonMonImpact),
							probabilityPercent: Number(d.DownsideProbability),
							trendID: d.trendID,
							relatedActions: d.relatedActions ? Number(d.relatedActions) : 0,
							relatedActionList: d.relatedActionList,
							text: d.Subject,
							riskObject: d.riskObject,
							orgID: d.OrgID,
							sharedOrgID: d.SharedOrgID,
							orgName: d.OrgName,
							activeOffset: d.activeOffset,
							description: d.description,
							riskowner: d.riskowner,
							riskmanagers: d.riskmanagers,
							MISSolutionID: d.MISSolutionID,
							status: d.status,
							referenceValue: d.referenceValue
						});
					}

				})

				.attr("x", function(d) {
					if (!d.DownsideProbability) {
						d.DownsideProbability = 0;
					}
					let xNewPos = xScale(d.DownsideProbability) + xOffset;
					if (xOffset >= xNewPos) {
						xNewPos = xOffset + (iBubbleSize);
					} else if (xNewPos > (iContainerWidth + xOffset - iBubbleSize)) {
						xNewPos = iContainerWidth + xOffset - iBubbleSize;
					}

					return xNewPos;
				})
				.attr("y", function(d) {
					if (d.NonMonImpact) {
						return yScale(parseInt(d.NonMonImpact)) + yOffset;
					}
				})
				.text(function(d) {
					return d.RiskID;
				})
				.attr("text-anchor", "middle")
				.style("font-weight", sItemFontType)
				.style("font-size", sItemFontSize);

			if (bSSUMode) {
				svgPlot.append("circle")
					.attr("fill", "#fff")
					.attr("r", 6)
					.attr("cx", "60")
					.attr("cy", "420")
					.attr("stroke", "black")
					.attr("stroke-dasharray", "0")
					.attr("stroke-width", "0.8");
				svgPlot.append("circle")
					.attr("fill", "#fff")
					.attr("r", 6)
					.attr("cx", "75")
					.attr("cy", "420")
					.attr("stroke", "black")
					.attr("stroke-dasharray", "2")
					.attr("stroke-width", "0.8");
				svgPlot.append("circle")
					.attr("fill", "#fff")
					.attr("r", 6)
					.attr("cx", "90")
					.attr("cy", "420")
					.attr("stroke", "black")
					.attr("stroke-dasharray", "0")
					.attr("stroke-width", "0.1");
				svgPlot.append("text")
					.style("font-size", "6px")
					.style("font-weight", "600")
					.attr("transform", "translate(100, 423)")
					.text("Outline Knowledge Strength (Standard/High, Medium, Low)");
			}

			//This is the text inside the bubbles

			// **********************************************************************************************
			// **********************************************************************************************
			// Fill Colors and Gradients for circles and diamonds
			// **********************************************************************************************
			// **********************************************************************************************
		}


	};



	return RiskBIChartUtil;

});