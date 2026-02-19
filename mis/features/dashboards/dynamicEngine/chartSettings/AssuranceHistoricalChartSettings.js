sap.ui.define([
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/Sorter",
	"sap/m/Dialog",
	"sap/m/Button",
	"sap/ui/model/json/JSONModel",
	"mis/common/models/TextObjectUtil",
	"mis/common/controls/VizPopover",
	"mis/common/constants/constants",
	"sap/base/Log",
	"sap/viz/ui5/api/env/Format",
	"sap/viz/ui5/format/ChartFormatter",
	"sap/base/util/uid"
], function(Filter, FilterOperator, Sorter, Dialog, Button, JSONModel, TextObjectUtil,
	VizPopover, constants, Log, Format, ChartFormatter, uid) {

	"use strict";

	let AssuranceHistoricalChartSettings = {

		/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

		_dataModifier: function(mParameters) {
			let uniqueKeys;

			switch (mParameters.sType) {
				case constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING:
				case constants.ASSURANCE_REPORTS_CHART_TYPES.RED_FINDING:
				case constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL:
				case constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL:
				case constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH:
				case constants.ASSURANCE_REPORTS_CHART_TYPES.NEW_FINDINGS:
				case constants.ASSURANCE_REPORTS_CHART_TYPES.CLOSED_FINDINGS:
				case constants.ASSURANCE_REPORTS_CHART_TYPES.FINDING_WITHOUT_ACTION_EXTERNAL:
				case constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_RED_YELLOW_GREEN_FINDINGS:
					let uKeyObjArray = [];
					mParameters.aData.results.forEach(function(child) {
						child.SnapshotOrgUnit.results.forEach(function(orgLevel) {
							// orgLevel.OrgSpeciCount = Math.floor(Math.random() * 1000);
							if (orgLevel.OrgID !== "") {
								child[orgLevel.OrgID] = orgLevel;
							}
						});
					});
					mParameters.aData.results[mParameters.aData.results.length - 1].SnapshotOrgUnit.results.forEach(function(uKey) {
						if (uKey.OrgID !== "") {
							uKeyObjArray.push({
								OrgColor: uKey.OrgColor,
								OrgFullPath: uKey.OrgFullPath,
								OrgID: uKey.OrgID,
								OrgIsLeaf: uKey.OrgIsLeaf,
								OrgLevel: uKey.OrgLevel,
								OrgName: uKey.OrgName,
								OrgParentID: uKey.OrgParentID,
								OrgShort: uKey.OrgShort,
								OrgSpeciCount: 0,
								OrgTotalCount: 0
							});
						}
					});
					for (let ind = 0; ind < mParameters.aData.results.length - 1; ind++) {
						mParameters.aData.results[ind].SnapshotOrgUnit.results.forEach(function(orgLevel) {
							if (orgLevel.OrgID !== "") {
								let sameOrgIditem = uKeyObjArray.find((item) => item.OrgID === orgLevel.OrgID);
								if (sameOrgIditem === undefined) {
									uKeyObjArray.push({
										OrgColor: orgLevel.OrgColor,
										OrgFullPath: orgLevel.OrgFullPath,
										OrgID: orgLevel.OrgID,
										OrgIsLeaf: orgLevel.OrgIsLeaf,
										OrgLevel: orgLevel.OrgLevel,
										OrgName: orgLevel.OrgName,
										OrgParentID: orgLevel.OrgParentID,
										OrgShort: orgLevel.OrgShort,
										OrgSpeciCount: 0,
										OrgTotalCount: 0
									});
								}
							}

						});
					}
					mParameters.aData.results.forEach(function(child) {
						uKeyObjArray.forEach(function(uKeyObjItem) {
							let sameKeyItem = child.SnapshotOrgUnit.results.find((item) => item.OrgID === uKeyObjItem.OrgID);
							if (sameKeyItem === undefined) {
								child[uKeyObjItem.OrgShort] = uKeyObjItem;
							}
						});
					}.bind(this));

					mParameters.uniqueKeys = [];
					uKeyObjArray.forEach(function(uKeyObjArrayItem) {
						mParameters.uniqueKeys.push(uKeyObjArrayItem.OrgID);
					});
					mParameters.uKeyObjArray = uKeyObjArray;
					break;

				case constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_INTERNAL:
				case constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_EXTERNAL:
					mParameters.aData.results.forEach(function(child) {
						child.Classification.results.forEach(function(innerChild) {
							child[innerChild.ClassificationName] = innerChild.ClassificationCount;
						});

					}.bind(this));
					mParameters.uniqueKeys = [];
					for (const key in mParameters.aData.results[0]) {
						if (key === "GREEN" || key === "RED" || key === "YELLOW") {
							mParameters.uniqueKeys.push(key);
						};
					}

					// Sort the array using the custom comparison function
					mParameters.uniqueKeys.sort(function customSort(a, b) {
						const order = ["GREEN", "YELLOW", "RED"];
						return order.indexOf(a) - order.indexOf(b);
					});
					break;

				default:
					break;
			}
			return mParameters;
		},

		setAssuranceTrendChartProperties: function(mParameters) {
			Format.numericFormatter(ChartFormatter.getInstance());
			let oVizFrame = mParameters.oControl,
				formatPattern = ChartFormatter.DefaultPattern,
				oParams = this._dataModifier(mParameters),
				oData = mParameters.aData,
				uKeyObjArray = oParams.uKeyObjArray,
				uniqueKeys = oParams.uniqueKeys,
				aMeasures = [];
			oVizFrame.removeAllFeeds();
			uniqueKeys.forEach(function(key) {
				aMeasures.push({
					name: key,
					value: "{aTileData>" + key + "/OrgSpeciCount}"
				});
			});
			oVizFrame.setModel(new JSONModel(oData), "aTileData");

			oVizFrame.setVizProperties({
				interaction: {
					selectability: {
						axisLabelSelection: false,
						legendSelection: mParameters.bDialogMode,
						plotStdSelection: false
					}
				},
				legend: {
					title: {
						text: "Org Units",
						visible: mParameters.bDialogMode
					},
					visible: mParameters.bDialogMode,
					isScrollable: true,
					label: {
						style: {
							fontSize: '10px'
						}
					},
					postRenderer: function() {
						let svg = document.querySelector("svg");
						let legendElement = svg.getElementsByClassName("v-groups v-label viz-legend-valueLabel");
						legendElement[0].childNodes.forEach(function(oNode) {
							oNode.addEventListener("click", function() {
								let oTooltip = document.getElementsByClassName("v-m-tooltip");
								if (oTooltip[0]) {
									oTooltip[0].innerText = "";
								}
							}, false);
							if (mParameters.oModel) {
								/* eslint-disable sap-no-inner-html-write */
								let sOrgShortNameObj = uKeyObjArray.find((item) => item.OrgID === oNode.getElementsByTagName(
									"text")[0].getElementsByTagName("tspan")[0].innerHTML);
								if (sOrgShortNameObj) {
									oNode.getElementsByTagName("text")[0].getElementsByTagName("tspan")[0].innerHTML =
										sOrgShortNameObj
										.OrgShort;
								}
								/* eslint-enable sap-no-inner-html-write */
							}

						});
					}
				},
				legendGroup: {
					layout: {
						position: "right",
						alignment: 'center',
						width: 120
					}
				},

				plotArea: {
					dataPointSize: {
						min: mParameters.bDialogMode ? 40 : 10,
						max: mParameters.bDialogMode ? 40 : 10,
					},
					colorPalette: mParameters.colorPalette,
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
				},
				tooltip: {
					postRender: function() {
						let oNode = document.getElementsByClassName("v-tooltip-dimension-measure")[0].childNodes[1].childNodes[0];
						if (mParameters.oModel || mParameters.data) {
							/* eslint-disable sap-no-inner-html-write */
							let sOrgShortNameObj = uKeyObjArray.find((item) => item.OrgID === oNode.textContent.slice(0, -1));
							if (sOrgShortNameObj) {
								oNode.textContent = sOrgShortNameObj.OrgShort + ":";
							}
							/* eslint-enable sap-no-inner-html-write */
						}
					}
				}
			});
			let oDataset = new sap.viz.ui5.data.FlattenedDataset({
				dimensions: [{
					name: "Month",
					value: "{aTileData>PeriodID}"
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
				"values": uniqueKeys
			});
			let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
				"uid": "categoryAxis",
				"type": "Dimension",
				"values": ["Month"]
			});
			oVizFrame.addFeed(feedValueAxis);
			oVizFrame.addFeed(feedCategoryAxis);
		},

		setOverdueActionChartProperties: function(mParameters) {
			Format.numericFormatter(ChartFormatter.getInstance());
			let oVizFrame = mParameters.oControl,
				formatPattern = ChartFormatter.DefaultPattern,
				oParams = this._dataModifier(mParameters),
				oData = oParams.aData,
				uniqueKeys = oParams.uniqueKeys,
				aMeasures = [];
			oVizFrame.removeAllFeeds();
			uniqueKeys.forEach(function(key) {
				aMeasures.push({
					name: key,
					value: "{aTileData>" + key + "}"
				});
			});

			oVizFrame.setModel(new JSONModel(oData), "aTileData");

			oVizFrame.setVizProperties({
				interaction: {
					highlight: {
						showCategoryAxisLabel: true
					},
					selectability: {
						axisLabelSelection: false,
						legendSelection: mParameters.bDialogMode,
						plotStdSelection: false,
						mode: "exclusive"
					}
				},
				legend: {
					title: {
						text: "Classifications",
						visible: mParameters.bDialogMode
					},
					drawingEffect: "glossy",
					visible: mParameters.bDialogMode,
					isScrollable: false,
					label: {
						style: {
							fontSize: '12px'
						}
					},
					postRenderer: function() {
						let svg = document.querySelector("svg");
						let legendElement = svg.getElementsByClassName("v-groups v-label viz-legend-valueLabel");
						legendElement[0].childNodes.forEach(function(oNode) {
							oNode.addEventListener("click", function() {
								let oTooltip = document.getElementsByClassName("v-m-tooltip");
								if (oTooltip[0]) {
									oTooltip[0].innerText = "";
								}
							}, false);
						});
					}
				},
				legendGroup: {
					layout: {
						position: "right",
						alignment: 'center'
					}
				},
				plotArea: {
					dataPointSize: {
						min: mParameters.bDialogMode ? 40 : 10,
						max: mParameters.bDialogMode ? 40 : 10,
					},
					colorPalette: ['#4BB87C', '#F6DD63', '#ff023e'],
					dataLabel: {
						hideWhenOverlap: true,
						showTotal: true,
						visible: mParameters.bDialogMode,
						style: {
							colorRange: '#000',
							color: '#000',
							fontSize: mParameters.bDialogMode ? '12px' : '8px'
						}
					},
					gridline: {
						visible: false,
					},
					dataPointStyle: {
						rules: [{
							dataContext: {
								RED: "*"
							},
							properties: {
								color: "#ff023e",
								pattern: "fill",
							},
							displayName: "Red",
						}, {
							dataContext: {
								YELLOW: "*"
							},
							properties: {
								color: "#F6DD63",
								pattern: "fill"
							},
							displayName: "Yellow",
						}, {
							dataContext: {
								GREEN: "*"
							},
							properties: {
								color: "#4BB87C",
								pattern: "fill"
							},
							displayName: "Green",
						}]
					}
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
						angle: 45,
						rotation: mParameters.bDialogMode ? "auto" : "fixed",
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
					path: "aTileData>/results"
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

		setAssuranceInternalExternalChartProperties: function(mParameters) {
			let oVizFrame = mParameters.oControl,
				oData = mParameters.aData;

			oVizFrame.removeAllFeeds();
			Format.numericFormatter(ChartFormatter.getInstance());
			let formatPattern = ChartFormatter.DefaultPattern;
			oVizFrame.setModel(new JSONModel(oData.results), "aTileData");

			//Get the unique keys
			let uniqueKeys = oData.results[0].Classification.results.map(item => item.ClassificationName)
				.filter((value, index, self) => self.indexOf(value) === index);

			//Get the measures
			let aMeasures = [];
			uniqueKeys.forEach(function(key, idx) {
				aMeasures.push({
					group: idx,
					name: key,
					value: "{aTileData>" + key + "}"
				});
			});

			var aChartData = [],
				iHighestRedClassVal = 0,
				iHighestYellowGreenClassVal = 0;
			oData.results.forEach(function(key, idx) {
				let oCurrentObject = {};
				oCurrentObject["PeriodID"] = key.PeriodID;
				key.Classification.results.forEach(function(sClassificationKey) {
					oCurrentObject[sClassificationKey.ClassificationName] = sClassificationKey.ClassificationCount;
					if (sClassificationKey.ClassificationName === "RED") {
						if (sClassificationKey.ClassificationCount > iHighestRedClassVal)
							iHighestRedClassVal = sClassificationKey.ClassificationCount;
					} else {
						if (sClassificationKey.ClassificationCount > iHighestYellowGreenClassVal)
							iHighestYellowGreenClassVal = sClassificationKey.ClassificationCount;
					}

				});
				aChartData.push(oCurrentObject);
			});

			oVizFrame.getModel("aTileData").setProperty("/internalExternalOFOAChartData", aChartData);

			oVizFrame.setVizProperties({
				interaction: {
					selectability: {
						axisLabelSelection: false,
						legendSelection: mParameters.bDialogMode,
						plotStdSelection: false,
						mode: "exclusive"
					}
				},
				legend: {
					title: {
						text: "Classifications",
						visible: mParameters.bDialogMode
					},
					drawingEffect: "glossy",
					visible: mParameters.bDialogMode,
					isScrollable: false,
					label: {
						style: {
							fontSize: '12px'
						}
					},
					postRenderer: function() {
						let svg = document.querySelector("svg");
						let legendElement = svg.getElementsByClassName("v-groups v-label viz-legend-valueLabel");
						legendElement[0].childNodes.forEach(function(oNode) {
							oNode.addEventListener("click", function() {
								let oTooltip = document.getElementsByClassName("v-m-tooltip");
								if (oTooltip[0]) {
									oTooltip[0].innerText = "";
								}
							}, false);
						});
					}
				},
				legendGroup: {
					layout: {
						position: "right",
						alignment: 'center'
					}
				},
				plotArea: {
					dataPointSize: {
						min: mParameters.bDialogMode ? 40 : 10,
						max: mParameters.bDialogMode ? 40 : 10,
					},
					gridline: {
						visible: true,
					},
					dataLabel: {
						visible: true,
						style: {
							colorRange: '#000',
							color: '#000',
							fontSize: mParameters.bDialogMode ? '12px' : '8px'
						},
						hideWhenOverlap: mParameters.bDialogMode ? false : true
					},
					dataShape: {
						primaryAxis: ["bar", "bar"],
						secondaryAxis: ["line"]
					},
					gap: {
						barSpacing: 0
					},
					dataPointStyle: {
						rules: [{
							dataContext: {
								RED: "*"
							},
							properties: {
								color: "#ff023e",
								pattern: "fill",
								lineColor: "#ff023e"
							},
							displayName: "Red",
						}, {
							dataContext: {
								YELLOW: "*"
							},
							properties: {
								color: "#F6DD63",
								pattern: "fill"
							},
							displayName: "Yellow",
						}, {
							dataContext: {
								GREEN: "*"
							},
							properties: {
								color: "#4BB87C",
								pattern: "fill"
							},
							displayName: "Green",
						}]
					}
				},
				valueAxis: {
					label: {
						visible: true,
						formatString: sap.viz.ui5.format.ChartFormatter.DefaultPattern.STANDARDINTEGER
					},
					title: {
						visible: false
					}
				},
				valueAxis2: {
					label: {
						visible: true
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
						angle: 45,
						rotation: mParameters.bDialogMode ? "auto" : "fixed",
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
					axis: 1,
					name: "PeriodID",
					value: "{aTileData>PeriodID}"
				}],
				measures: aMeasures,
				data: {
					path: "aTileData>/internalExternalOFOAChartData"
				}
			});
			oVizFrame.setDataset(oDataset);
			oVizFrame.setVizType('dual_combination');

			//Check for the secondary axis scale, if the highest RED value is 1 - 5 then set the axis to 10 else the scale will be set automatically set by framework
			let oVizValueAxisScale, oVizValueAxis2Scale;
			if (iHighestYellowGreenClassVal <= 5) {
				oVizValueAxisScale = [{
					'feed': 'valueAxis',
					'max': 10,
					'min': 0
				}];
			} else {
				oVizValueAxisScale = [{
					'feed': 'valueAxis',
					'max': this._calculateMaxValue(iHighestYellowGreenClassVal),
					'min': 0
				}];
			}
			if (iHighestRedClassVal <= 5) {
				oVizValueAxis2Scale = [{
					'feed': 'valueAxis2',
					'max': 10,
					'min': 0
				}];
			} else {
				oVizValueAxis2Scale = [{
					'feed': 'valueAxis2',
					'max': this._calculateMaxValue(iHighestRedClassVal),
					'min': 0
				}];
			}

			oVizFrame.setVizScales(oVizValueAxisScale);
			oVizFrame.setVizScales(oVizValueAxis2Scale);

			let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
				"uid": "categoryAxis",
				"type": "Dimension",
				"values": ["PeriodID"]
			});
			let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
				"uid": "valueAxis",
				"type": "Measure",
				"values": ["YELLOW", "GREEN"]
			});
			let feedValueAxis2 = new sap.viz.ui5.controls.common.feeds.FeedItem({
				"uid": "valueAxis2",
				"type": "Measure",
				"values": ["RED"]
			});
			oVizFrame.addFeed(feedCategoryAxis);
			oVizFrame.addFeed(feedValueAxis);
			oVizFrame.addFeed(feedValueAxis2);

			var oTooltip = new sap.viz.ui5.controls.VizTooltip({});
			oTooltip.connect(oVizFrame.getVizUid());
			oTooltip.setFormatString(formatPattern.STANDARDFLOAT);

		},

		setVizChartPropertiesForClassificationTypeGraph: function(mParameters) {
			Format.numericFormatter(ChartFormatter.getInstance());
			let oVizFrame = mParameters.oControl,
				oData = mParameters.aData,
				uniqueKeys = ["Red", "Yellow", "Green"],
				aMeasures = [];
			oVizFrame.removeAllFeeds();
			uniqueKeys.forEach(function(key) {
				aMeasures.push({
					name: key,
					value: "{aTileData>" + key + "}"
				});
			});
			oVizFrame.setModel(new JSONModel(oData), "aTileData");

			oVizFrame.setVizProperties({
				interaction: {
					selectability: {
						axisLabelSelection: false,
						// legendSelection: !mParameters.bDialogMode,
						// plotStdSelection: !mParameters.bDialogMode
					}
				},
				tooltip: {
					visible: !mParameters.bDialogMode
				},
				legend: {
					visible: false,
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
			let oDataset = new sap.viz.ui5.data.FlattenedDataset({
				dimensions: [{
					name: "Org Unit",
					value: "{aTileData>OrgShort}"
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

		setVizChartPropertiesForAssuranceActivityStatusTypeGraph: function(mParameters) {
			Format.numericFormatter(ChartFormatter.getInstance());
			let oVizFrame = mParameters.oControl,
				oData = mParameters.aData,
				uniqueKeys = oData.results[0].Status.results.map(item => item.A2AStatusName).filter((value, index, self) => self.indexOf(
					value) === index),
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

		_calculateMaxValue: function(iHighestVal) {
			let iNextHighestVal = 0,
				iValue = 0;
			if (iHighestVal >= 1000) {
				if (iHighestVal / 1000 % 1 !== 0) {
					iValue = (Math.ceil(iHighestVal / 1000) * 1000);
					return iNextHighestVal = iValue - iHighestVal > 1000 ? iNextHighestVal : iValue + 1000;
				}
			} else if (iHighestVal < 1000 && iHighestVal > 100) {
				if (iHighestVal / 100 % 1 !== 0) {
					iValue = (Math.ceil(iHighestVal / 100) * 100);
					return iNextHighestVal = iValue - iHighestVal > 100 ? iNextHighestVal : iValue + 100;
				}
			} else {
				if (iHighestVal / 10 % 1 !== 0) {
					iValue = (Math.ceil(iHighestVal / 10) * 10);
					return iNextHighestVal = iValue - iHighestVal > 10 ? iNextHighestVal : iValue + 10;
				}
			}
		}
	};

	return AssuranceHistoricalChartSettings;

}, true);