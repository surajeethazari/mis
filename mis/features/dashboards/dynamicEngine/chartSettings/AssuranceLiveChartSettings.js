sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/viz/ui5/api/env/Format",
	"sap/viz/ui5/format/ChartFormatter",
	"mis/common/constants/constants"
], function(JSONModel, Format, ChartFormatter, constants) {

	"use strict";

	let AssuranceLiveChartSettings = {

		/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

		setVizChartPropertiesForClassificationTypeGraph: function(mParameters) {
			Format.numericFormatter(ChartFormatter.getInstance());
			let oVizFrame = mParameters.oControl,
				oData = mParameters.aData,
				uniqueKeys = [],
				uniqueKeys1 = ["Red", "Yellow", "Green"],
				uniqueKeys2 = ["Red Findings", "Yellow Findings", "Green Findings"],
				uniqueKeys3 = ["Actions from Red Findings", "Actions from Yellow Findings", "Actions from Green Findings"],
				aMeasures = [];
			oVizFrame.removeAllFeeds();
			if (mParameters.sType === "AssuranceFindingTotalCount") {
				uniqueKeys2.forEach(function(key) {
					aMeasures.push({
						name: key,
						value: "{aTileData>" + key + "}"
					});
				});
				uniqueKeys = uniqueKeys2;
			} else if (mParameters.sType === "AssuranceActionTotalCount") {
				uniqueKeys3.forEach(function(key) {
					aMeasures.push({
						name: key,
						value: "{aTileData>" + key + "}"
					});
				});
				uniqueKeys = uniqueKeys3;
			} else {
				uniqueKeys1.forEach(function(key) {
					aMeasures.push({
						name: key,
						value: "{aTileData>" + key + "}"
					});
				});
				uniqueKeys = uniqueKeys1;
			}
			oVizFrame.setModel(new JSONModel(oData), "aTileData");

			oVizFrame.setVizProperties({
				interaction: {
					selectability: {
						axisLabelSelection: false,
					}
				},
				tooltip: {
					visible: !mParameters.bDialogMode
				},
				legend: {
					visible: mParameters.sType === "AssuranceFindingTotalCount" || mParameters
						.sType === "AssuranceActionTotalCount" ? mParameters.bDialogMode : false,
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
					colorPalette: ['#ff023e', '#F6DD63', '#4BB87C'],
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
						categoryAxisRanges.sort((a, b) => a - b);
						categoryAxisHeightRanges.sort((a, b) => a - b);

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
				}
			});
			let oDataset, feedValueAxis, feedCategoryAxis;
			if (mParameters.sType !== "AssuranceFindingTotalCount" && mParameters.sType !== "AssuranceActionTotalCount") {
				oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "Org Unit",
						value: "{aTileData>OrgShort}"
					}],
					measures: aMeasures,
					data: {
						path: "aTileData>/results"
					}
				});
				feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": uniqueKeys
				});
				feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["Org Unit"]
				});
			} else {
				oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "Tile",
						value: "{aTileData>TileTitle}"
					}],
					measures: aMeasures,
					data: {
						path: "aTileData>/results"
					}
				});
				feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": uniqueKeys
				});
				feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["Tile"]
				});
			}
			oVizFrame.setDataset(oDataset);
			oVizFrame.setVizType('stacked_column');
			oVizFrame.addFeed(feedValueAxis);
			oVizFrame.addFeed(feedCategoryAxis);
		},

		setVizChartPropertiesForAssuranceActivityGraph: function(mParameters) {
			Format.numericFormatter(ChartFormatter.getInstance());
			let oVizFrame = mParameters.oControl,
				oData = mParameters.aData,
				uniqueKeys = oData.results[0].Status.results.map(item => item.A2AStatusName).filter((value, index, self) => self.indexOf(
					value) === index),
				aMeasures = [];

			oVizFrame.removeAllFeeds();
			Format.numericFormatter(ChartFormatter.getInstance());
			oVizFrame.setModel(new JSONModel(oData.results), "aTileData");
			if (mParameters.sType !== "AssuranceActivityTotalCount") {
				uniqueKeys.reverse();
			}
			uniqueKeys.forEach(function(key) {
				aMeasures.push({
					name: key,
					value: "{aTileData>" + key + "}"
				});

			});


			oVizFrame.setVizProperties({
				interaction: {
					selectability: {
						legendSelection: false,
						axisLabelSelection: false
					}
				},
				tooltip: {
					visible: !mParameters.bDialogMode
				},
				legend: {
					order: function() {
						return -1;
					},
					visible: mParameters.bDialogMode,
				},
				legendGroup: {
					layout: {
						position: "bottom",
						alignment: 'center'
					}
				},
				plotArea: {
					dataPointSize: {
						min: mParameters.bDialogMode ? 40 : mParameters.sType === "AssuranceActivityTotalCount" ? 20 : 10,
						max: mParameters.bDialogMode ? 40 : mParameters.sType === "AssuranceActivityTotalCount" ? 20 : 10,
					},
					colorPalette: ['#e3a0cc', '#4bb87c', '#198ca9', '#ff7f11', '#ff023e', '#a0704d', '#edb562', '#b2b2b2'],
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
						categoryAxisRanges.sort((a, b) => a - b);
						categoryAxisHeightRanges.sort((a, b) => a - b);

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
				}
			});
			let oDataset, feedValueAxis, feedCategoryAxis;
			if (mParameters.sType !== "AssuranceActivityTotalCount") {
				oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "Org Unit",
						value: "{aTileData>OrgShort}"
					}],
					measures: aMeasures,
					data: {
						path: "aTileData>/"
					}
				});
				feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": uniqueKeys
				});
				feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["Org Unit"]
				});
			} else {
				oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "Tile",
						value: "{aTileData>TileTitle}"
					}],
					measures: aMeasures,
					data: {
						path: "aTileData>/"
					}
				});
				feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": uniqueKeys
				});
				feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["Tile"]
				});
			}

			oVizFrame.setDataset(oDataset);
			oVizFrame.setVizType('stacked_column');
			oVizFrame.addFeed(feedValueAxis);
			oVizFrame.addFeed(feedCategoryAxis);
		},


		setVizChartPropertiesForAssuranceClosureGraph: function(mParameters) {
			Format.numericFormatter(ChartFormatter.getInstance());
			let oVizFrame = mParameters.oControl,
				oData = mParameters.aData,
				uniqueKeys = ["Assurance Activities ready for closure", "Assurance Findings ready for closure"],
				aMeasures = [];

			oVizFrame.removeAllFeeds();
			Format.numericFormatter(ChartFormatter.getInstance());
			oVizFrame.setModel(new JSONModel(oData.results), "aTileData");
			uniqueKeys.forEach(function(key) {
				aMeasures.push({
					name: key,
					value: "{aTileData>" + key + "}"
				});

			});

			uniqueKeys.reverse();
			aMeasures.reverse();
			oVizFrame.setVizProperties({
				interaction: {
					selectability: {
						legendSelection: false,
						axisLabelSelection: false
					}
				},
				tooltip: {
					visible: !mParameters.bDialogMode
				},
				legend: {
					order: function() {
						return -1;
					},
					visible: mParameters.bDialogMode,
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
					colorPalette: ['#00b050', "#84e5a0"].reverse(),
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
						categoryAxisRanges.sort((a, b) => a - b);
						categoryAxisHeightRanges.sort((a, b) => a - b);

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
				}
			});
			let oDataset = new sap.viz.ui5.data.FlattenedDataset({
				dimensions: [{
					name: "Org Unit",
					value: "{aTileData>OrgShort}"
				}],
				measures: aMeasures,
				data: {
					path: "aTileData>/"
				}
			});
			oVizFrame.setDataset(oDataset);
			oVizFrame.setVizType('stacked_column');
			let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
				"uid": "valueAxis",
				"type": "Measure",
				"values": uniqueKeys
			});
			let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
				"uid": "categoryAxis",
				"type": "Dimension",
				"values": ["Org Unit"]
			});
			oVizFrame.addFeed(feedValueAxis);
			oVizFrame.addFeed(feedCategoryAxis);
		},
	};

	return AssuranceLiveChartSettings;

}, true);