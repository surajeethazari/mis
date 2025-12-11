/* eslint-disable sap-no-dom-insertion */
sap.ui.define([
	"mis/common/controls/RiskSSUChart"
], function(RiskSSUChart) {
	"use strict";

	let RiskSSUChartUtil = {

		/* eslint-disable max-statements, complexity */
		drawChart: function(sViewBox, oContainer, sDomId, oPlotData, bSSUMode, bShowPopups, sSaveButton,
			sEditButton, iBrowserHeight, iWidth, fnTogglePopup, oViewModel) {
			let iContainerWidth = 640;
			let iContainerHeight = 315;
			let yOffset = 70;
			let xOffset = 40;
			let sLabelFontSize = "10px";
			let sItemFontSize = "8px";
			let sItemFontType = "bold";
			let sStandardColor = "#FFFFFF";
			let iBubbleSize = 14;
			let iXPosLegend = xOffset - 9;
			let iYPos = yOffset;
			let iHeight = 45;

			// Legend Text
			let sProbability = "Probability";
			let sImpactCategory = "Impact Category";
			let sTick1to3 = "1-3";
			let sTick4 = "4";
			let sTick5 = "5";
			let sTick6 = "6";
			let sTick7 = "7";
			let sTick8 = "8";
			let sTick9 = "9";

			let bubbleMaxOffset = 2.25; //((80 + 40) / 2) * 3 * 0.0125;

			let _oChart = oContainer;


			let yScale = d3.scale.linear()
				.domain([1, 4, 5, 6, 7, 8, 9, 10])
				.range([0, 45, 90, 135, 180, 225, 270, 315]);

			let xScale = d3.scale.linear()
				.domain([0, 0.001, 0.01, 0.1, 1, 5, 25, 50, 100])
				.range([0, 80, 160, 240, 320, 400, 480, 560, 640]);

			let svgPlot = d3.select(oContainer).append("svg");
			if (!bSSUMode) {
				sProbability = "";
				sImpactCategory = "";
				sTick1to3 = "";
				sTick4 = "";
				sTick5 = "";
				sTick6 = "";
				sTick7 = "";
				sTick8 = "";
				sTick9 = "";
			}




			//Define X axis
			let xAxis = d3.svg.axis()
				.scale(xScale)
				.orient("top")
				.tickFormat(function(d) {
					if (bSSUMode) {
						return parseFloat(d, 10) + "%";
					} else {
						return "";
					}
				})
				.tickSize(0, 0)
				.tickValues(function(d) {
					if (bSSUMode) {
						return [0, 0.001, 0.01, 0.1, 1, 5, 25, 50, 100];
					} else {
						return "";
					}
				});


			let yAxis = d3.svg.axis()
				.scale(yScale)
				.orient("left")
				.tickSize(0)
				.tickValues([]);



			svgPlot.attr("preserveAspectRatio", "xMidYMid meet")
				.attr("viewBox", sViewBox)
				.attr("width", iWidth)
				.attr("height", iBrowserHeight);


			svgPlot
				.style("background", "transparent")
				.style("color", "#696969")
				.style("font-size", "8px")
				.attr("id", sDomId);

			//Add X axis
			svgPlot.append("g")
				.attr("class", "axis")
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.attr("transform", "translate(" + (xOffset) + "," + (yOffset) + ")")
				.call(xAxis);

			//Add Y axis
			svgPlot.append("g")
				.attr("class", "axis")
				.attr("transform", "translate(" + (xOffset) + "," + (yOffset) + ")")
				.call(yAxis);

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
				let widthY = 80;
				let height = iHeight;

				let cellColor = sStandardColor;
				// iterate for rows
				for (let row = 0; row < 7; row++) {
					data.push(new Array());

					// iterate for cells/columns inside rows
					for (let column = 0; column < 8; column++) {
						if (row === 0) {
							if (column < 6) {
								cellColor = "#92D050";
							} else {
								cellColor = "#FFFF00";
							}

						} else if (row === 1) {
							if (column < 4) {
								cellColor = "#92D050";
							} else if (column < 7) {
								cellColor = "#FFFF00";
							} else {
								cellColor = "#F79646";
							}

						} else if (row === 2) {
							if (column < 2) {
								cellColor = "#92D050";
							} else if (column < 5) {
								cellColor = "#FFFF00";
							} else {
								cellColor = "#F79646";
							}
						} else if (row === 3) {
							if (column < 1) {
								cellColor = "#92D050";
							} else if (column < 4) {
								cellColor = "#FFFF00";
							} else if (column < 5) {
								cellColor = "#F79646";
							} else {
								cellColor = "#FF0000";
							}
						} else if (row === 4) {
							if (column < 3) {
								cellColor = "#FFFF00";
							} else if (column < 4) {
								cellColor = "#F79646";
							} else {
								cellColor = "#FF0000";
							}
						} else if (row === 5) {
							if (column < 2) {
								cellColor = "#FFFF00";
							} else if (column < 3) {
								cellColor = "#F79646";
							} else {
								cellColor = "#FF0000";
							}
						} else {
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

					if (d.NonMonImpact < 4) {
						let orgPos = yScale(d.NonMonImpact) + yOffset + (iBubbleSize);
						let maxPos = yOffset + iHeight;
						let minPos = yOffset;
						if (orgPos > maxPos) {
							return (maxPos - (iBubbleSize));
						} else if ((orgPos + iBubbleSize) >= (maxPos)) {
							// the bubble is partially outside of the top boundary
							return (maxPos - (iBubbleSize));
						} else if ((orgPos - (iBubbleSize)) < (minPos + (iBubbleSize))) {
							return (minPos + (iBubbleSize));
						} else {
							return orgPos - (iBubbleSize / 2);
						}

					} else {
						let orgPos = yScale(d.NonMonImpact) + yOffset;
						for (let nonImp = 4; nonImp < 11; nonImp++) {
							if (Number(d.NonMonImpact) === (nonImp)) {
								// if a full number -> placement in the center of the cell
								return yScale(d.NonMonImpact) + yOffset + (iBubbleSize);
							} else if (parseInt(d.NonMonImpact, 10) === (nonImp)) {
								// if number with remainder
								let maxPos = yOffset + (iHeight * (nonImp - 2));
								let minPos = yOffset + (iHeight * (nonImp - 3));
								if (orgPos >= maxPos) {
									// the bubble is more than half outside of the top boundary
									return (maxPos - (iBubbleSize));
								} else if ((orgPos + iBubbleSize) >= (maxPos)) {
									// the bubble is partially outside of the top boundary
									return (maxPos - (iBubbleSize));

								} else if ((orgPos - iBubbleSize) < (minPos)) {
									// the bubble outside of the bottom boundary
									return (orgPos + (minPos - orgPos) + (iBubbleSize));
								} else {
									// the bubble is within the boundary
									return orgPos;
								}


							}
						}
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
					if (d.NonMonImpact < 4) {
						let orgPos = yScale(d.NonMonImpact) + yOffset + (iBubbleSize);
						let maxPos = yOffset + (Number(iHeight));
						let minPos = yOffset;
						if (orgPos > maxPos) {
							return (maxPos - (iBubbleSize));
						} else if ((orgPos + iBubbleSize) >= (maxPos)) {
							// the bubble is partially outside of the top boundary
							return (maxPos - (iBubbleSize));
						} else if ((orgPos - (iBubbleSize)) < (minPos + (iBubbleSize))) {
							return (minPos + (iBubbleSize));
						} else {
							return orgPos - (iBubbleSize / 2);
						}
					} else {
						let orgPos = yScale(d.NonMonImpact) + yOffset;
						for (let nonImp = 4; nonImp < 11; nonImp++) {
							if (Number(d.NonMonImpact) === (nonImp)) {
								// if a full number -> placement in the center of the cell
								return yScale(d.NonMonImpact) + yOffset + (iBubbleSize);
							} else if (parseInt(d.NonMonImpact, 10) === (nonImp)) {
								// if number with remainder
								let maxPos = yOffset + (Number(iHeight) * (nonImp - 2));
								let minPos = yOffset + (Number(iHeight) * (nonImp - 3));
								if (orgPos >= maxPos) {
									// the bubble is more than half outside of the top boundary
									return (maxPos - (iBubbleSize));
								} else if ((orgPos + iBubbleSize) >= (maxPos)) {
									// the bubble is partially outside of the top boundary
									return (maxPos - (iBubbleSize));

								} else if ((orgPos - iBubbleSize) < (minPos)) {
									// the bubble outside of the bottom boundary
									return (orgPos + (minPos - orgPos) + (iBubbleSize));
								} else {
									// the bubble is within the boundary
									return orgPos;
								}


							}
						}
					}


				})
				.text(function(d) {
					return d.RiskID;
				})
				.attr("text-anchor", "middle")
				.style("font-weight", sItemFontType)
				.style("font-size", sItemFontSize);



			//This is the text inside the bubbles

			// **********************************************************************************************
			// **********************************************************************************************
			// Fill Colors and Gradients for circles and diamonds
			// **********************************************************************************************
			// **********************************************************************************************

			svgPlot.append("text")
				.attr("text-anchor",
					"middle") // this makes it easy to centre the text as the transform is applied to the anchor
				.attr("transform", function() {
					let topPosX = ((iContainerWidth) + parseInt(xOffset, 10)) / 2;
					let topPosY = (yOffset / 2);
					return "translate(" + topPosX + "," + topPosY + ")";
				})
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.text(sProbability);

			svgPlot.append("text")
				.attr("text-anchor",
					"middle") // this makes it easy to centre the text as the transform is applied to the anchor
				.attr("transform", function() {
					let topPosX = 0;
					let topPosY = (iContainerHeight / 2) + yOffset;
					return "translate(" + topPosX + "," + topPosY + ") rotate(-90)";
				})
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.text(sImpactCategory);

			svgPlot.append("text")
				.attr("text-anchor",
					"middle") // this makes it easy to centre the text as the transform is applied to the anchor
				.attr("transform", "translate(" + iXPosLegend + "," + (Number(iYPos) + (iHeight / 2)) +
					")") // text is drawn off the screen top left, move down and out and rotate
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.text(sTick1to3);

			svgPlot.append("text")
				.attr("text-anchor",
					"middle") // this makes it easy to centre the text as the transform is applied to the anchor
				.attr("transform", "translate(" + iXPosLegend + "," + (Number(iYPos) + iHeight + (iHeight / 2)) +
					")") // text is drawn off the screen top left, move down and out and rotate
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.text(sTick4);

			svgPlot.append("text")
				.attr("text-anchor",
					"middle") // this makes it easy to centre the text as the transform is applied to the anchor
				.attr("transform", "translate(" + iXPosLegend + "," + (Number(iYPos) + (iHeight * 2) + (iHeight / 2)) +
					")") // text is drawn off the screen top left, move down and out and rotate
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.text(sTick5);

			svgPlot.append("text")
				.attr("text-anchor",
					"middle") // this makes it easy to centre the text as the transform is applied to the anchor
				.attr("transform", "translate(" + iXPosLegend + "," + (Number(iYPos) + (iHeight * 3) + (iHeight / 2)) +
					")") // text is drawn off the screen top left, move down and out and rotate
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.text(sTick6);

			svgPlot.append("text")
				.attr("text-anchor",
					"middle") // this makes it easy to centre the text as the transform is applied to the anchor
				.attr("transform", "translate(" + iXPosLegend + "," + (Number(iYPos) + (iHeight * 4) + (iHeight / 2)) +
					")") // text is drawn off the screen top left, move down and out and rotate
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.text(sTick7);

			svgPlot.append("text")
				.attr("text-anchor",
					"middle") // this makes it easy to centre the text as the transform is applied to the anchor
				.attr("transform", "translate(" + iXPosLegend + "," + (Number(iYPos) + (iHeight * 5) + (iHeight / 2)) +
					")") // text is drawn off the screen top left, move down and out and rotate
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.text(sTick8);

			svgPlot.append("text")
				.attr("text-anchor",
					"middle") // this makes it easy to centre the text as the transform is applied to the anchor
				.attr("transform", "translate(" + iXPosLegend + "," + (Number(iYPos) + (iHeight * 6) + (iHeight / 2)) +
					")") // text is drawn off the screen top left, move down and out and rotate
				.style("font-weight", "bold")
				.style("font-size", sLabelFontSize)
				.text(sTick9);

			if (bSSUMode) {
				svgPlot.append("circle")
					.attr("fill", "#fff")
					.attr("r", 6)
					.attr("cx", "50")
					.attr("cy", "406")
					.attr("stroke", "black")
					.attr("stroke-dasharray", "0")
					.attr("stroke-width", "0.8");
				svgPlot.append("circle")
					.attr("fill", "#fff")
					.attr("r", 6)
					.attr("cx", "65")
					.attr("cy", "406")
					.attr("stroke", "black")
					.attr("stroke-dasharray", "1")
					.attr("stroke-width", "0.8");
				svgPlot.append("circle")
					.attr("fill", "#fff")
					.attr("r", 6)
					.attr("cx", "80")
					.attr("cy", "406")
					.attr("stroke", "black")
					.attr("stroke-dasharray", "0")
					.attr("stroke-width", "0.1");
				svgPlot.append("text")
					.style("font-size", "6px")
					.style("font-weight", "600")
					.attr("transform", "translate(90, 409)")
					.text("Outline Knowledge Strength (Standard/High, Medium, Low)");
			}
		}
		/* eslint-enable max-statements, complexity */


	};



	return RiskSSUChartUtil;

});