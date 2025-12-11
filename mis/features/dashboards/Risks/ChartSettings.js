sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/viz/ui5/api/env/Format",
	"sap/viz/ui5/format/ChartFormatter"
], function(JSONModel, Format, ChartFormatter) {

	"use strict";

	let RiskReportChartSettings = {

		/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

		_modifyDataAccordingToChartType: function(mParameters) {
			let aOrgID = [],
				aColorPallete = [],
				aUniqueKeys = [],
				aMeasures = [],
				legendFontSize;
			switch (mParameters.sType) {
				case "RiskTotalOverview":
					legendFontSize = "9px";
					mParameters.aData.results.forEach(function(obj) {
						aOrgID.push(obj.BarName);
					});
					mParameters.aData.results[0].Y_Axis.results.forEach(function(barType) {
						const colorMap = {
							"SSURTM_Yellow": '#ffff00',
							"BIRTM_Yellow": '#ffff00',
							"SSURTM_Orange": '#FF7F11',
							"BIRTM_Orange": '#FF7F11',
							"SSURTM_Red": '#FF023E',
							"BIRTM_Red": '#FF023E',
							"Risk_Neutral": '#9EB1B8',
							"Risk_Better": '#4BB87C',
							"Risk_Worse": '#FF023E',
							"Risk_Missing": '#E7E8EA',
							"Without Action": '#ff013f',
							"Without Overdue Action": '#b2b2b2',
							"With Overdue Action": '#feb2ca',
							"RiskIssue_Neutral": '#9EB1B8',
							"RiskIssue_Better": '#4BB87C',
							"RiskIssue_Worse": '#FF023E',
							"RiskIssue_Missing": '#E7E8EA',
							"Draft": '#ff023e',
							"Started": '#aaf293',
							"Closed": '#289006',
							"Cancelled": '#c5c5c5'
						};
						if (barType.Color !== "") {
							aColorPallete.push(barType.Color);
						} else {
							aColorPallete.push(colorMap[barType.Name] || "#fff");
						}
						let sName = barType.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
						aUniqueKeys.push(barType.Name);
						aMeasures.push({
							name: barType.Name,
							value: "{aTileData>" + sName + "}"
						});
					});

					if (aColorPallete.length === 0) {
						aColorPallete = [
							'#ffa0b4', '#198ca9', '#BBD0FB', '#f6d5a2', '#4BB87C', '#F6DD63', '#F7B9A3', '#d4d6db',
							'#1761F5', '#ff023e', '#D27CFE', '#54E5EA', '#ff7f11',
							'#2ECC71', '#E74C3C', '#3498DB', '#F1C40F', '#9B59B6', '#1ABC9C', '#ECF0F1',
							'#E67E22', '#95A5A6', '#C0392B', '#2980B9', '#16A085', '#F39C12', '#34495E',
							'#8E44AD', '#D35400', '#7F8C8D', '#27AE60', '#E82C0C'
						];
					}
					// aColorPallete.reverse();
					// aUniqueKeys.reverse();
					// aMeasures.reverse();
					break;
				case "RiskCategory":
					legendFontSize = "10px";
					mParameters.aData.results.forEach(function(obj) {
						aOrgID.push(obj.OrgID);
					});
					mParameters.aData.results[0].Y_Axis.results.forEach(function(riskCategory) {
						if (riskCategory.Color !== "") {
							aColorPallete.push(riskCategory.Color);
						}
						let sName = riskCategory.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
						aUniqueKeys.push(riskCategory.Name);
						aMeasures.push({
							name: riskCategory.Name,
							value: "{aTileData>" + sName + "}"
						});
					});

					if (aColorPallete.length === 0) {
						aColorPallete = [
							'#ffa0b4', '#198ca9', '#BBD0FB', '#f6d5a2', '#4BB87C', '#F6DD63', '#F7B9A3', '#d4d6db',
							'#1761F5', '#ff023e', '#D27CFE', '#54E5EA', '#ff7f11',
							'#2ECC71', '#E74C3C', '#3498DB', '#F1C40F', '#9B59B6', '#1ABC9C', '#ECF0F1',
							'#E67E22', '#95A5A6', '#C0392B', '#2980B9', '#16A085', '#F39C12', '#34495E',
							'#8E44AD', '#D35400', '#7F8C8D', '#27AE60', '#E82C0C'
						];
					}
					aColorPallete.reverse();
					aUniqueKeys.reverse();
					aMeasures.reverse();
					break;
				case "RiskFactor":
					legendFontSize = "9px";
					mParameters.aData.results.forEach(function(obj) {
						aOrgID.push(obj.OrgID);
					});
					mParameters.aData.results[0].Y_Axis.results.forEach(function(riskCategory) {
						if (riskCategory.Color !== "") {
							aColorPallete.push(riskCategory.Color);
						}
						let sName = riskCategory.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
						aUniqueKeys.push(riskCategory.Name);
						aMeasures.push({
							name: riskCategory.Name,
							value: "{aTileData>" + sName + "}"
						});
					});

					if (aColorPallete.length === 0) {
						aColorPallete = [
							'#ffa0b4', '#198ca9', '#BBD0FB', '#f6d5a2', '#4BB87C', '#F6DD63', '#F7B9A3', '#d4d6db',
							'#1761F5', '#ff023e', '#D27CFE', '#54E5EA', '#ff7f11',
							'#2ECC71', '#E74C3C', '#3498DB', '#F1C40F', '#9B59B6', '#1ABC9C', '#ECF0F1',
							'#E67E22', '#95A5A6', '#C0392B', '#2980B9', '#16A085', '#F39C12', '#34495E',
							'#8E44AD', '#D35400', '#7F8C8D', '#27AE60', '#E82C0C'
						];
					}
					aColorPallete.reverse();
					aUniqueKeys.reverse();
					aMeasures.reverse();
					break;
				case "RiskSSU":
				case "RiskBI":
					legendFontSize = "12px";
					aColorPallete = ['#FF023E', '#FF7F11', '#ffff00'];
					aUniqueKeys = ["Red", "Orange", "Yellow"];
					mParameters.aData.results.forEach(function(obj) {
						aOrgID.push(obj.OrgID);
					});
					aUniqueKeys.forEach(function(key) {
						aMeasures.push({
							name: key,
							value: "{aTileData>" + key + "}"
						});
					});
					break;
				case "RiskTrend":
				case "RiskIssueTrend":
					legendFontSize = "12px";
					aColorPallete = ['#FF023E', '#9EB1B8', '#4BB87C', '#E7E8EA'];
					aUniqueKeys = ["Worse", "Neutral", "Better", "Missing"];
					mParameters.aData.results.forEach(function(obj) {
						aOrgID.push(obj.OrgID);
					});
					aUniqueKeys.forEach(function(key) {
						aMeasures.push({
							name: key,
							value: "{aTileData>" + key + "}"
						});
					});
					break;
				case "RiskAction":
				case "RiskIssueActionStatus":
					legendFontSize = "12px";
					aColorPallete = ['#b2b2b2', '#ff013f', '#feb2ca'];
					aUniqueKeys = ["Without Overdue Action", "Without Action", "With Overdue Action"];
					mParameters.aData.results.forEach(function(obj) {
						aOrgID.push(obj.OrgID);
					});
					aUniqueKeys.forEach(function(key) {
						aMeasures.push({
							name: key,
							value: "{aTileData>" + key + "}"
						});
					});
					break;
				case "RiskStatus":
				case "RiskIssueStatus":
					legendFontSize = "10px";
					mParameters.aData.results.forEach(function(obj) {
						aOrgID.push(obj.OrgID);
					});
					mParameters.aData.results[0].Y_Axis.results.forEach(function(riskStatus) {
						if (riskStatus.Color !== "") {
							aColorPallete.push(riskStatus.Color);
						}
						let sName = riskStatus.Name;
						aUniqueKeys.push(riskStatus.Name);
						aMeasures.push({
							name: sName,
							value: "{aTileData>" + sName + "}"
						});
					});
					if (aColorPallete.length === 0) {
						aColorPallete = ['#ff023e', '#aaf293', '#289006', '#c5c5c5'];
					}
					break;
				default:
					break;
			}
			return {
				aOrgID: aOrgID,
				aColorPallete: aColorPallete,
				aUniqueKeys: aUniqueKeys,
				aMeasures: aMeasures,
				legendFontSize: legendFontSize
			};
		},

		setStackedColumnChartProperties: function(mParameters) {
			Format.numericFormatter(ChartFormatter.getInstance());
			let oVizFrame = mParameters.oControl,
				modifiedData = this._modifyDataAccordingToChartType(mParameters),
				formatPattern = ChartFormatter.DefaultPattern,
				aColorPallete = modifiedData.aColorPallete,
				aUniqueKeys = modifiedData.aUniqueKeys,
				aOrgID = modifiedData.aOrgID,
				aMeasures = modifiedData.aMeasures,
				legendFontSize = modifiedData.legendFontSize;
			oVizFrame.setModel(new JSONModel(mParameters.aData), "aTileData");
			if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
				oVizFrame.removeAllFeeds();
				oVizFrame.setVizProperties({
					interaction: {
						selectability: {
							axisLabelSelection: false,
							legendSelection: false,
							plotStdSelection: mParameters.sType !== "RiskTotalOverview"
						}
					},
					legend: {
						title: {
							text: ""
						},
						order: function(data1, data2) {
							return -1;
						},
						visible: mParameters.bDialogMode && mParameters.sType !== "RiskTotalOverview",
						isScrollable: false,
						label: {
							style: {
								fontSize: legendFontSize
							}
						}
					},
					legendGroup: {
						layout: {
							position: "bottom",
							alignment: 'center'
						}
					},

					plotArea: {
						dataPointSize: {
							min: mParameters.bDialogMode ? 40 : 10,
							max: mParameters.bDialogMode ? 40 : 10,
						},
						colorPalette: aColorPallete,
						gridline: {
							visible: false,
						},
						dataLabel: {
							showTotal: true,
							visible: mParameters.bDialogMode,
							style: {
								colorRange: '#000',
								color: '#000',
								fontSize: mParameters.bDialogMode ? '12px' : '8px'
							},
							hideWhenOverlap: true
						},
						markerRenderer: function(config, others) {
							let node = document.createElementNS('http://www.w3.org/2000/svg',
								"rect");
							node.setAttribute("fill", config.graphic.fill);
							//declaring variables
							let height = 0,
								trans = 0,
								iMaxHeight = parseFloat(mParameters.oControl.getDomRef().querySelector("rect.v-plot-bound").getAttribute("height")),
								aNewMeasurePoints = [],
								seriesContext = config.rawData.dp._model.seriesContext;

							let categoryAxisRanges = [];
							let aStackedBarPlotAreaArray;
							if (config.rawData.dp._model.series[0][0] && config.rawData.dp._model.series[0][0].addition) {
								aStackedBarPlotAreaArray = config.rawData.dp._model.series[0];
								aStackedBarPlotAreaArray.forEach(function(elem) {
									let iAddition = 0;
									elem.addition.forEach(function(eachAddition) {
										if (!Array.isArray(eachAddition)) {
											iAddition = iAddition + parseInt(eachAddition);
										}

									});
									categoryAxisRanges.push(iAddition);
								});
							} else {
								aStackedBarPlotAreaArray = config.rawData.dp._model.valueAxis.values;
								aStackedBarPlotAreaArray.forEach(function(elem) {
									let iAddition = 0;
									if (Array.isArray(elem)) {
										elem.forEach(function(innerValue) {
											if (innerValue && !Array.isArray(innerValue)) {
												iAddition = iAddition + parseInt(innerValue);
											}
										});
									}
									categoryAxisRanges.push(iAddition);
								});
							}
							categoryAxisRanges = categoryAxisRanges.filter(number => number !== 0);
							categoryAxisRanges.sort((a, b) => b - a);
							let totalValueOfEachCtegoryAxis = 0;

							//doing assignments
							config.additionCtx[config.ctx.measureNames] = config.ctx[[config.ctx.measureNames]];

							// Pushing measurePoint for each stack
							seriesContext.forEach(function(ctx) {
								Object.entries(config.additionCtx).forEach(function(orgUnit) {
									if (ctx.measureNames === orgUnit[0] && orgUnit[1] !== null && orgUnit[1] !== undefined &&
										orgUnit[
											1] !== 0) {
										aNewMeasurePoints.push({
											name: ctx.measureNames,
											value: orgUnit[1]
										});
										totalValueOfEachCtegoryAxis = totalValueOfEachCtegoryAxis + parseInt(orgUnit[1]);
									}
								});
							});

							const categoryAxisHeightRanges = [];
							// Assigning maximum height for stack
							let maxValue = iMaxHeight;
							// Assigning dynamic minimum height for stack
							const minValue = mParameters.bDialogMode ? 150 : 50;
							const stepSize = (maxValue - minValue) / categoryAxisRanges.length;
							//calculating each stack heights
							for (let i = 0; i < categoryAxisRanges.length; i++) {
								categoryAxisHeightRanges.push(maxValue - i * stepSize);
							}
							// categoryAxisRanges.sort((a, b) => a - b);
							// categoryAxisHeightRanges.sort((a, b) => a - b);

							//assigning each stack height, x axis transition
							let iRelativeMaxHeight = 0;
							for (let i = 0; i < categoryAxisRanges.length; i++) {
								if (totalValueOfEachCtegoryAxis === categoryAxisRanges[i]) {
									iRelativeMaxHeight = categoryAxisHeightRanges[i];
									break;
								}
							}

							trans = iMaxHeight - iRelativeMaxHeight + 15;
							iMaxHeight = iRelativeMaxHeight - 15;

							let individualBarHeightArray = [];
							const totalSum = aNewMeasurePoints.reduce((sum, obj) => sum + obj.value, 0);

							// Desired height of each stack
							// Starting height of each individual column of stack
							const desiredTotalHeight = iMaxHeight;
							let startingHeight = 0;
							if (desiredTotalHeight >= 500) {
								if (aNewMeasurePoints.length < 8) {
									startingHeight = 26;
								} else if (aNewMeasurePoints.length < 15) {
									startingHeight = 22;
								} else {
									startingHeight = 20;
								}
							} else if (desiredTotalHeight >= 350) {
								if (aNewMeasurePoints.length < 8) {
									startingHeight = 22;
								} else if (aNewMeasurePoints.length < 15) {
									startingHeight = 18;
								} else if (aNewMeasurePoints.length < 22) {
									startingHeight = 15;
								} else {
									startingHeight = 8;
								}
							} else if (desiredTotalHeight >= 275) {
								if (aNewMeasurePoints.length < 8) {
									startingHeight = 18;
								} else if (aNewMeasurePoints.length < 15) {
									startingHeight = 15;
								} else if (aNewMeasurePoints.length < 22) {
									startingHeight = 11;
								} else {
									startingHeight = 6;
								}
							} else if (desiredTotalHeight >= 150) {
								if (aNewMeasurePoints.length < 8) {
									startingHeight = 15;
								} else if (aNewMeasurePoints.length < 15) {
									startingHeight = 11;
								} else {
									startingHeight = 5;
								}
							} else if (desiredTotalHeight >= 99) {
								if (aNewMeasurePoints.length < 8) {
									startingHeight = 10;
								} else if (aNewMeasurePoints.length < 15) {
									startingHeight = 6;
								} else {
									startingHeight = 2;
								}
							} else {
								if (aNewMeasurePoints.length < 8) {
									startingHeight = 5;
								} else if (aNewMeasurePoints.length < 15) {
									startingHeight = 3;
								} else {
									startingHeight = 0.4;
								}
							}

							// Calculate the scaling factor to transform the total height
							let scalingFactor = Math.max(0, (desiredTotalHeight - startingHeight * aNewMeasurePoints.length) / totalSum);
							// Calculate the heights for each object proportionally and add starting height
							aNewMeasurePoints.forEach(obj => {
								obj.height = startingHeight + scalingFactor * obj.value;
								individualBarHeightArray.push({
									name: obj.name,
									value: startingHeight + scalingFactor * obj.value
								});
							});


							for (let i = 0; i < individualBarHeightArray.length; i++) {
								if (individualBarHeightArray[i].name === config.ctx.measureNames) {
									height = individualBarHeightArray[i].value;
									break;
								}
							}

							let measureNames = config.ctx.measureNames.split("-----");
							for (let i = 0; i < measureNames.length; i++) {
								let index = individualBarHeightArray.findIndex(obj => obj.name === measureNames[i]);
								if (index !== -1) {
									for (let m = 0; m < index; m++) {
										trans = trans + individualBarHeightArray[m].value;
									}
								}
							}
							node.setAttribute('width', config.graphic.width);
							node.setAttribute('height', height);
							node.setAttribute('value', config.ctx[config.ctx.measureNames]);
							node.setAttribute("stroke-width", config.graphic.strokeWidth);
							node.setAttribute("stroke", config.graphic.stroke);
							node.setAttribute("opacity", config.graphic.opacity);
							node.setAttribute('transform', "translate(0," + (trans - config.data.translate[1]) + ")");
							return node;
						}.bind(this)
					},
					valueAxis: {
						label: {
							visible: false
						},
						title: {
							visible: false
						}
					},
					categoryAxis: {
						title: {
							visible: false
						},
						label: {
							angle: 60,
							style: {
								fontSize: '12px'
							}
						}
					},
					title: {
						visible: false
					},
					tooltip: {
						postRender: function() {
							let oNode = document.getElementsByClassName("v-body-measure-label")[0];
							if (mParameters.oModel || mParameters.aData) {
								/* eslint-disable sap-no-inner-html-write */
								let sName = oNode.textContent.slice(0, -1);
								if (sName === "SSURTM_Yellow" || sName === "BIRTM_Yellow") {
									oNode.textContent = "Yellow:";
								} else if (sName === "SSURTM_Orange" || sName === "BIRTM_Orange") {
									oNode.textContent = "Orange:";
								} else if (sName === "SSURTM_Red" || sName === "BIRTM_Red") {
									oNode.textContent = "Red:";
								} else if (sName === "Risk_Neutral") {
									oNode.textContent = "Neutral:";
								} else if (sName === "Risk_Missing") {
									oNode.textContent = "Missing:";
								} else if (sName === "Risk_Better") {
									oNode.textContent = "Better:";
								} else if (sName === "Risk_Worse") {
									oNode.textContent = "Worse:";
								}
								/* eslint-enable sap-no-inner-html-write */
							}
						}
					}
				});
				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: mParameters.sType === "RiskTotalOverview" ? "Bar Type" : "Org Unit",
						value: mParameters.sType === "RiskTotalOverview" ? "{aTileData>BarName}" : "{aTileData>OrgShort}"
					}],
					measures: aMeasures,
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('stacked_column');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": aUniqueKeys
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": mParameters.sType === "RiskTotalOverview" ? ["Bar Type"] : ["Org Unit"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			}
		}
	};

	return RiskReportChartSettings;

}, true);