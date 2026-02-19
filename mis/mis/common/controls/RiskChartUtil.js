sap.ui.define([], function() {
	"use strict";

	function drawLinesOverPie(oGroup, sectorId, sSectorName1, sSectorName2, sSectorName3, sSectorName4) {

		let objAngles = {
			"0": [],
			"2": [
				[0, 1]
			],
			"3": [
				[.26, .97],
				[-.26, .97]
			],
			"4": [
				[.38, .92],
				[0, 1],
				[-.38, .92]
			]
		};

		if (sectorId !== 0)
			objAngles[sectorId].forEach(function(items) {
				oGroup.append('line')
					.attr('class', 'inner-line')
					.attr('x1', 350)
					.attr('x2', 350 + items[0] * 320)
					.attr('y1', 343)
					.attr('y2', 343 - items[1] * 320)
					.attr('stroke', '#1e90ff')
					.attr("stroke-dasharray", "5, 5")
					.attr('stroke-width', '1');
			});

		if (sectorId === "2") {
			var node = oGroup.append("g");
			node
				.append("path")
				.attr("id", "path1")
				.attr("d", "M -222, -222 A 100, 180 -110 , 0, 1 0 -315")
				.attr("transform", "translate(350, 343)")
				.attr("style", "fill:transparent");
			node
				.append("path")
				.attr("id", "path2")
				.attr("d", "M 0, -315 A 100, 180 -65 , 0, 1  222 -222")
				.attr("transform", "translate(350, 343)")
				.attr("style", "fill:transparent");

			node
				.append("text")
				.attr("style", "font-family:sans-serif;font-size: 8px;")
				.append("textPath")
				.attr("text-anchor", "middle")
				.attr("startOffset", "50%")
				.attr("xlink:href", "#path1")
				.text(sSectorName1);

			node
				.append("text")
				.attr("style", "font-family:sans-serif;font-size: 8px;")
				.append("textPath")
				.attr("text-anchor", "middle")
				.attr("startOffset", "50%")
				.attr("xlink:href", "#path2")
				.text(sSectorName2);

		} else if (sectorId === "3") {
			var node = oGroup.append("g");
			node
				.append("path")
				.attr("id", "path1")
				.attr("d", "M -222, -222 A 100, 180 -120 , 0, 1 -82 -305")
				.attr("transform", "translate(350, 343)")
				.attr("style", "fill:transparent");
			node
				.append("path")
				.attr("id", "path2")
				.attr("d", "M -82 -305 A 100, 210 -80 , 0, 1 82 -305")
				.attr("transform", "translate(350, 343)")
				.attr("style", "fill:transparent");
			node
				.append("path")
				.attr("id", "path3")
				.attr("d", "M 82 -305 A 100, 180 -60 , 0, 1 222 -222")
				.attr("transform", "translate(350, 343)")
				.attr("style", "fill:transparent");
			node
				.append("text")
				.attr("style", "font-family:sans-serif;font-size: 8px;")
				.append("textPath")
				.attr("text-anchor", "middle")
				.attr("startOffset", "50%")
				.attr("xlink:href", "#path1")
				.text(sSectorName1);
			node
				.append("text")
				.attr("style", "font-family:sans-serif;font-size: 8px;")
				.append("textPath")
				.attr("text-anchor", "middle")
				.attr("startOffset", "50%")
				.attr("xlink:href", "#path2")
				.text(sSectorName2);
			node
				.append("text")
				.attr("style", "font-family:sans-serif;font-size: 8px;")
				.append("textPath")
				.attr("text-anchor", "middle")
				.attr("startOffset", "50%")
				.attr("xlink:href", "#path3")
				.text(sSectorName3);

		} else if (sectorId === "4") {
			var node = oGroup.append("g");
			node
				.append("path")
				.attr("id", "path1")
				.attr("d", "M -222, -222 A 100, 180 -130 , 0, 1 -120 -290")
				.attr("transform", "translate(350, 343)")
				.attr("style", "fill:transparent");
			node
				.append("path")
				.attr("id", "path2")
				.attr("d", "M -120, -290 A 100, 180 -110 , 0, 1  0 -315")
				.attr("transform", "translate(350, 343)")
				.attr("style", "fill:transparent");
			node
				.append("path")
				.attr("id", "path3")
				.attr("d", "M 0, -315 A 100, 180 -90 , 0, 1  120 -290")
				.attr("transform", "translate(350, 343)")
				.attr("style", "fill:transparent");
			node
				.append("path")
				.attr("id", "path4")
				.attr("d", "M 120, -290 A 100, 180 -70 , 0, 1  222 -222")
				.attr("transform", "translate(350, 343)")
				.attr("style", "fill:transparent");
			node
				.append("text")
				.attr("style", "font-family:sans-serif;font-size: 8px;")
				.append("textPath")
				.attr("text-anchor", "middle")
				.attr("startOffset", "50%")
				.attr("xlink:href", "#path1")
				.text(sSectorName1);

			node
				.append("text")
				.attr("style", "font-family:sans-serif;font-size: 8px;")
				.append("textPath")
				.attr("text-anchor", "middle")
				.attr("startOffset", "50%")
				.attr("xlink:href", "#path2")
				.text(sSectorName2);

			node
				.append("text")
				.attr("style", "font-family:sans-serif;font-size: 8px;")
				.append("textPath")
				.attr("text-anchor", "middle")
				.attr("startOffset", "50%")
				.attr("xlink:href", "#path3")
				.text(sSectorName3);


			node
				.append("text")
				.attr("style", "font-family:sans-serif;font-size: 8px;")
				.append("textPath")
				.attr("text-anchor", "middle")
				.attr("startOffset", "50%")
				.attr("xlink:href", "#path4")
				.text(sSectorName4);
		}

	}

	let fnHexColor = function(r, g, b) {
		let sColor = (b + g * 256 + r * 256 * 256).toString(16);
		sColor = "#" + new Array(7 - sColor.length).join("0") + sColor;
		return sColor;
	};

	let mChartData = {
		scale: {
			"": {
				xLabel1: "",
				xLabel2: "",
				xLabel3: ""
			},
			1: {
				xLabel1: "0 - 12 months",
				xLabel2: "1 - 3 years",
				xLabel3: "beyond 3 years"
			},
			2: {
				xLabel1: "0 - 6 months",
				xLabel2: "6 - 12 months",
				xLabel3: "beyond 1 year"
			},
			3: {
				xLabel1: "0 - 3 months",
				xLabel2: "3 - 6 months",
				xLabel3: "beyond 6 months"
			}
		}
	};

	let RiskChartUtil = {

		drawRadarBackground: function(oSvg, sSectorID, sSectorName1, sSectorName2, sSectorName3, sSectorName4) {
			let fStartAngle = -45 * (Math.PI / 180);
			let fEndAngle = 45 * (Math.PI / 180);
			let iSteps = 7;
			let fMaxRadius = 310;

			let aArcs = [];
			let fStep = fMaxRadius / iSteps;

			let sSector = sSectorID === "" ? "0" : sSectorID;

			//split arc equally here 
			for (let i = 0; i < iSteps; ++i) {
				aArcs.push(d3.svg.arc().innerRadius(i * fStep).outerRadius((i + 1) * fStep + 1).startAngle(fStartAngle)
					.endAngle(fEndAngle));
			}

			let oGroup = oSvg.append("g");

			let iColor = 0;
			aArcs.forEach(function(oArc) {
				oGroup
					.append("path")
					.attr('class', 'testing-arc')
					.attr("d", oArc)
					.attr("fill", fnHexColor(iColor, iColor, iColor))
					.attr("transform", "translate(350, 343)");
				iColor += 30;
			});

			//divide pie into sectors
			drawLinesOverPie(oGroup, sSector, sSectorName1, sSectorName2, sSectorName3, sSectorName4);

			/* eslint-disable sap-no-hardcoded-color */
			oGroup
				.append("text")
				.attr("x", "314")
				.attr("y", "19")
				.attr("style", "font-weight: bold; font-size: 25px;fill: #b2b2b2;")
				.text("Future");

			oGroup
				.append("text")
				.attr("x", "324")
				.attr("y", "374")
				.attr("style", "font-weight: bold; font-size: 25px;fill: #b2b2b2;")
				.text("Now");
			/* eslint-enable sap-no-hardcoded-color */

		},

		drawChart: function(
			sViewBox, sWidth, sHeight, aIssueData, aCategories, aColors, sSaveButton,
			sEditButton, oContainer, sDomId,
			fnTogglePopup, sScaleID, sSectorID, sSectorName1, sSectorName2, sSectorName3, sSectorName4
		) {
			// let that = this;

			let oLegendColor = d3.scale.ordinal()
				.domain(aCategories)
				.range(aColors);

			let iLegendRectSize = 14.2;
			let iLegendSpacing = 4;

			let oBubbleLegend = d3.scale.ordinal()
				.domain(["Important", "More important", "Most important"])
				.range([8, 18, 26]);

			let oTimeFrame = d3.scale.ordinal()
				.domain(["Timeframe"])
				.range([1]);

			let iLegendRectSize2 = 27;

			let svg = d3.select(oContainer)
				.append("svg")
				.attr("id", "radarChart");

			svg
				.style("background", "transparent")
				.attr("id", sDomId);


			// Draw background
			this.drawRadarBackground(svg, sSectorID, sSectorName1, sSectorName2, sSectorName3, sSectorName4);

			svg.attr("preserveAspectRatio", "xMidYMid meet")
				.attr("viewBox", sViewBox)
				.attr("width", sWidth)
				.attr("height", sHeight);

			svg.on("click", function() {
				fnTogglePopup();
			});




			// ******************************************************************************
			// ******************************************************************************
			let pack = d3.layout.pack();

			//This is adding the data into the bubbles and creating their size
			let oIssueData = aIssueData;

			let oNodes = pack(oIssueData)
				.filter(function(d) {
					return !d.children;
				});

			let drag = d3.behavior.drag()

				.on("drag", function(d) {
					if (d.canMove === false) {
						return;
					}
					d.xx += d3.event.dx;
					if (d.xx < 60) {
						d.xx = 60;
					}
					if (d.xx > 630) {
						d.xx = 630;
					}
					if (d.xy < 30) {
						d.xy = 30;
					}
					if (d.xy > 350) {
						d.xy = 350;
					}
					d.xy += d3.event.dy;
					d3.select(this).attr("transform", function() {
						return "translate(" + [d.xx, d.xy] + ")";
					});
				})
				.on("dragend", function(d) { //reset after cancel					
					let oModel = d._ui5Object.getModel();
					let sRiskUrl = d.riskObject.__metadata.uri;
					let sRiskPath = sRiskUrl.substring(sRiskUrl.indexOf("/RiskIssueSet"));
					let sShowOnChartPath = "/" + oModel.getProperty(sRiskPath + "/ShowOnRadarChart");

					oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/VerticalPlacement", parseInt(d.xy, 10));
					oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/HorizontalPlacement", parseInt(d.xx, 10));

				})
				.on("dragstart", function(d) {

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
				oNode = svg.selectAll(".oNode")
					.data(oNodes)
					.enter()
					.append("svg:g")
					.attr("class", "oNode")
					.style("cursor", "pointer")
					.attr("transform", function(d) {

						if (isNaN(d.xx)) {
							d.xx = 50;
						}
						if (isNaN(d.xy)) {
							d.xy = 50;
						}
						return "translate(" + d.xx + "," + d.xy + ")";
					})
					.call(drag);

			}

			if (sEditButton) {
				oNode = svg.selectAll(".oNode")
					.data(oNodes)
					.enter()
					.append("svg:g")
					.attr("class", "oNode")
					.style("cursor", "pointer")
					.attr("transform", function(d) {

						if (isNaN(d.xx)) {
							d.xx = 50;
						}
						if (isNaN(d.xy)) {
							d.xy = 50;
						}
						return "translate(" + d.xx + "," + d.xy + ")";
					});

			}

			//This is the actual bubble
			oNode.append("circle")
				.attr("r", function(d) {
					return d.value / 2;
				})


				/* ******* the transition command with the pointer events setting avoids flickering when moving the mouse out and over.
				 * ******* it disables the pointer for a short time
				 */
				.on("click", function(d) {
					if (!sSaveButton) {
						d3.selectAll(".oNode").style("cursor", "pointer");
						fnTogglePopup({
							ID: d._ui5Object.getID() ? d._ui5Object.getID() : d.riskObject.ID,
							relatedActions: d.relatedActions ? Number(d.relatedActions) : 0,
							relatedActionList: d.relatedActionList,
							trendID: d.trendID ? d.trendID : d.riskObject.TrendID,
							description: String(d.description),
							text: d.name,
							orgId: d.orgID,
							sharedOrgID: d.sharedOrgID,
							orgName: d.orgName,
							Importance: d.Importance,
							riskowner: d.riskowner,
							riskmanagers: d.riskmanagers,
							MISSolutionID: d.MISSolutionID,
							status: d.status
						});
					}
				})

				//})

				.style("fill", function(d, i) {
					return "url(#gradient" + i + ")";

				});


			//The gradients for the bubbles
			let gradient = svg.append("svg:defs").selectAll("linearGradient")
				.data(oNodes)
				.enter()
				.append("svg:linearGradient")
				.attr("x1", "0%")
				.attr("y1", "0%")
				.attr("x2", "100%")
				.attr("y2", "0%")
				.attr("spreadMethod", "pad")
				.attr("id", function(d, i) {
					return "gradient" + i;
				});

			gradient.append("svg:stop")
				.attr("offset", "50%")

				.attr("stop-color", function(d) {
					return d.color1;
				})
				.attr("stop-opacity", 1);

			gradient.append("svg:stop")
				.attr("offset", "50%")
				.attr("stop-color", function(d) {
					return d.color2;
				})
				.attr("stop-opacity", 1);


			//This is the text inside the bubbles
			oNode.append("text")
				.attr("class", "text")
				.on("click", function(d) {
					if (!sSaveButton) {
						d3.selectAll(".oNode").style("cursor", "pointer");
						fnTogglePopup({
							ID: d._ui5Object.getID(),
							relatedActions: d.relatedActions ? Number(d.relatedActions) : 0,
							relatedActionList: d.relatedActionList,
							trendID: d.trendID,
							description: String(d.description),
							text: d.name,
							orgID: d.orgID,
							sharedOrgID: d.sharedOrgID,
							orgName: d.orgName,
							Importance: d.Importance,
							riskowner: d.riskowner,
							riskmanagers: d.riskmanagers,
							MISSolutionID: d.MISSolutionID,
							status: d.status
						});
					}
				})

				.attr("font-size", "0.5rem")

				.attr("dy", function(d) { // Vertical placement of the rectangle
					let textPosY = "2.2em";
					if (d.value === 10) {
						textPosY = "1.2em";
					}
					if (d.value === 20) {
						textPosY = "1.5em";
					}
					return textPosY;
				})
				// The ID as it shows as text within a bubble
				.text(function(d) {
					return d.children ? "" : d.riskID;
				}).call(getBB)

				.attr("dx", function(d) {
					let PosTextX = d.bbox.width + 5.5; // horizontal placement of the text within the rectangle
					return -(PosTextX);
				});
			oNode.insert("rect", "text")
				.on("click", function(d) {
					if (!sSaveButton) {
						d3.selectAll(".oNode").style("cursor", "pointer");
						fnTogglePopup({
							ID: d._ui5Object.getID(),
							relatedActions: d.relatedActions ? Number(d.relatedActions) : 0,
							relatedActionList: d.relatedActionList,
							trendID: d.trendID,
							description: String(d.description),
							text: d.name,
							orgId: d.orgID,
							sharedOrgID: d.sharedOrgID,
							orgName: d.orgName,
							Importance: d.Importance,
							riskowner: d.riskowner,
							riskmanagers: d.riskmanagers,
							MISSolutionID: d.MISSolutionID,
							status: d.status
						});
					}
				})
				.attr("x", function(d) {
					return d.bbox.x - 7.2 - d.bbox.width; // Horizontal placement of the legend box within the bubble
				})
				.attr("y", function(d) {
					return d.bbox.y -
						0.5; // Vertical placement of the text with dependencies on legend box within the bubble
				})
				.attr("width", function(d) {
					return d.bbox.width + 5.3; // width of the legend box in the bubble
				})

				.attr("height", function(d) {
					return d.bbox.height + 1;
				})
				.style("fill", "white");

			function getBB(selection) {
				selection.each(function(d) {
					d.bbox = this.getBBox();
				});
			}

			/* eslint-disable no-unused-vars */
			let oLegendTitle1 = svg.selectAll("title_text")
				.data(["Issue Themes:"])
				.enter()
				.append("text")
				.attr("x", 132)
				.attr("y", 280)
				.style("font-family", "sans-serif")
				.style("font-size", "8px")
				.style("font-weight", "bold")
				.style("color", "Black")
				.text(function(d) {
					return d;
				});

			let oLegendTitle2 = svg.selectAll("title_text")
				.data(["Importance:"])
				.enter()
				.append("text")
				.attr("x", 520)
				.attr("y", 280)
				.style("font-family", "sans-serif")
				.style("font-size", "8px")
				.style("font-weight", "bold")
				.style("color", "Black")
				.text(function(d) {
					return d;
				});

			// the legend for the categories
			let oLegend = svg
				.append("svg:g")
				.selectAll("g")

				.data(oLegendColor.domain())
				.enter()
				.append("svg:g")
				.attr("class", "legend")
				.attr("transform", function(d, i) {
					let height = iLegendRectSize;
					let x = 134;
					let y = (i * height / 1.2) + 296;
					return "translate(" + x + "," + y + ")";
				});
			oLegend.append("circle")

				.attr("x", iLegendRectSize + iLegendSpacing)
				.attr("r", 4)
				.style("fill", oLegendColor);

			let oLegendText = oLegend.append("text")
				.attr("x", iLegendRectSize + iLegendSpacing - 4)
				.attr("y", iLegendRectSize - 11)
				.attr("font-size", "7.5px")
				.attr("font-weight", "normal")
				.style("fill", "black")
				.text(function(d) {
					return d;
				});
			/* eslint-enable no-unused-vars */


			// the legend for the bubble sizes
			let oLegend2 = svg
				.append("g")
				.selectAll("g")
				.data(oBubbleLegend.domain())
				.enter()
				.append("g")
				.attr("class", "legend")
				.attr("transform", function(d, i) {
					let height = iLegendRectSize2;
					if (i === 2) {
						height = height + 2;
					}
					let x = 555;
					let y = (i * height) + 300;
					return "translate(" + x + "," + y + ")";
				});

			//Text for the bubble size legend
			oLegend2.append("text")

				.attr("x", function(d, i) {
					let j = -80;
					if (i === 0) {
						j = -62;
					}
					return j;
				})
				.attr("y", function(d, i) {
					let j = 5;
					if (i === 2) {
						j = 10;
					}
					if (i === 0) {
						j = 4;
					}
					return (oBubbleLegend.range()[i] / 2) - j;
				})
				.attr("font-size", "7.5px")
				.attr("float", "right")
				.attr("color", "#FF2200")
				.text(function(d) {
					return d;
				});


			oLegend2.append("circle")
				.attr("r", function(d, i) {
					return oBubbleLegend.range()[i] / 2;
				})
				.attr("x", iLegendRectSize2)
				.style("fill", "none")
				.style("stroke", "black");

			let oTimeFrame1 = svg
				.append("g")
				.selectAll("g")
				.data(oTimeFrame.domain())
				.enter()
				.append("g");

			oTimeFrame1.append("text")
				.attr("x", 470)
				.attr("y", 104)
				.attr("font-size", "8px")
				.attr("color", "#FF2200")
				.text(mChartData.scale[sScaleID].xLabel1)
				.attr("transform", "rotate(-45 690 310)");

			oTimeFrame1.append("text")
				.attr("x", 580)
				.attr("y", 104)
				.attr("font-size", "8px")
				.attr("color", "#FF2200")
				.text(mChartData.scale[sScaleID].xLabel2)
				.attr("transform", "rotate(-45 690 310)");

			oTimeFrame1.append("text")
				.attr("x", 663)
				.attr("y", 104)
				.attr("font-size", "8px")
				.attr("color", "#FF2200")
				.text(mChartData.scale[sScaleID].xLabel3)
				.attr("transform", "rotate(-45 690 310)");
		}

	};

	return RiskChartUtil;

});