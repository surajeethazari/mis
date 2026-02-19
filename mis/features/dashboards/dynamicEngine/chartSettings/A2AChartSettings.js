sap.ui.define([
		"sap/ui/model/Filter",
		"sap/ui/model/FilterOperator",
		"sap/ui/model/Sorter",
		"sap/ui/model/json/JSONModel",
		"mis/common/models/TextObjectUtil",
		"mis/common/controls/VizPopover",
		"mis/common/constants/constants",
		"sap/base/Log",
		"sap/viz/ui5/api/env/Format",
		"sap/viz/ui5/format/ChartFormatter",
		"sap/base/util/uid"
	], function(Filter, FilterOperator, Sorter, JSONModel, TextObjectUtil, VizPopover, constants, Log, Format, ChartFormatter, uid) {
		"use strict";

		let A2AChartSettings = {

			/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
			/////////////////////////////////////////////////////////A2A Full Dashboard Chart Settings/////////////////////////////////////////////////////////////////
			////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

			// Chart settings for action

			setVizChartPropertiesForActionTypeGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData;
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");
				oVizFrame.setVizProperties({
					title: {
						visible: false
					},
					plotArea: {
						colorPalette: ['#198ca9', '#edb562', '#F6DD63', '#ff023e', '#D4D6DB'],
						dataLabel: {
							renderer: function(oEvent) {
								if (oEvent.val !== 0) {
									oEvent.text = oEvent.val;

								} else {
									oEvent.text = "";
								}
							},
							visible: true,
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						},
						markerRenderer: function(config, DataGraphics) {
							let arrayValue = config.rawData.dp._model.size.values;
							let sumValues = arrayValue.reduce((a, b) => a + b, 0);
							let startAngelRadians = 0;
							let endAngleRadians = 0;
							let bufferValue = 0;
							let checkValue = false;
							arrayValue.forEach((val, index) => {
								if (index <= config.ctx._context_row_number) {
									let angleRadian = ((val / sumValues) * 360) * (Math.PI / 180);
									if (angleRadian < 0.04 && angleRadian !== 0) {
										angleRadian = angleRadian < 0.04 && angleRadian !== 0 ? 0.04 : angleRadian;
										bufferValue += 0.04;
										checkValue = true;
									}
									angleRadian = angleRadian > 6 && checkValue === true ? angleRadian - bufferValue : angleRadian;

									endAngleRadians += angleRadian;
									endAngleRadians = endAngleRadians > 6.283185307179586 || index === 4 ? 6.283185307179586 : endAngleRadians;
								}
								if (index < config.ctx._context_row_number) {
									startAngelRadians = endAngleRadians;
								}
							});
							config.graphic.startAngle = startAngelRadians;
							config.graphic.endAngle = endAngleRadians;
							DataGraphics.renderer(config);
						}
					},
					legendGroup: {
						layout: {
							position: "bottom"
						}
					},
					legend: {
						isScrollable: false,
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						}
					},
					interaction: {
						selectability: {
							mode: 'SINGLE' //only one data point can be selected at a time
						}
					},
					dataLabel: {
						position: 'outside',
						visible: true,
						style: {
							colorRange: '#000',
							color: '#000',
							fontSize: mParameters.bDialogMode ? '14px' : '12px'
						}
					}
				});
				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "NotificationName",
						value: "{aTileData>NotificationName}"
					}],
					measures: [{
						name: "Count",
						value: "{aTileData>Count}"
					}],
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('pie');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "size",
					"type": "Measure",
					"values": ["Count"]
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "color",
					"type": "Dimension",
					"values": ["NotificationName"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
				oVizFrame.attachBrowserEvent("mouseover", function(config) {
					if (config.originalEvent.srcElement.parentNode.__extra_data__) {
						if (config.target['__data__']) {
							config.originalEvent.srcElement.parentNode.__extra_data__.startAngle = config.target[
								'__data__'].startAngle;
							config.originalEvent.srcElement.parentNode.__extra_data__.endAngle = config.target[
								'__data__'].endAngle;
						}
					}
				});

			},

			// Chart settings for task from action

			setVizChartPropertiesForTaskTypeGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let formatPattern = ChartFormatter.DefaultPattern;
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData;
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");

				oVizFrame.setVizProperties({
					interaction: {
						selectability: {
							mode: "SINGLE"
						},
						behaviourType: null
					},
					legend: {
						visible: false,
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						}
					},

					plotArea: {
						dataPointSize: {
							min: mParameters.bDialogMode ? 45 : 30,
							max: mParameters.bDialogMode ? 45 : 30,
						},
						dataPointStyle: {
							"rules": [{
								"dataContext": {
									"NotificationName": "Today"
								},
								"properties": {
									"color": "#edb562"
								}
							}, {
								"dataContext": {
									"NotificationName": "Soon"
								},
								"properties": {
									"color": "#F6DD63"
								}
							}, {
								"dataContext": {
									"NotificationName": "Overdue"
								},
								"properties": {
									"color": "#ff023e"
								}
							}, {
								"dataContext": {
									"NotificationName": "No notification"
								},
								"properties": {
									"color": "#D4D6DB"
								}
							}]
						},
						gridline: {
							visible: false,
						},
						dataLabel: {
							position: 'outside',
							formatString: formatPattern.STANDARDINTEGER,
							visible: true,
							style: {
								colorRange: '#000',
								color: '#000',
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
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
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						}
					},
					title: {
						visible: false
					}
				});

				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "NotificationName",
						value: "{aTileData>NotificationName}"
					}],
					measures: [{
						name: "Count",
						value: "{aTileData>Count}"
					}],
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('bar');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": ["Count"]
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["NotificationName"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			},

			// Chart settings for Risk, Risk Issue and Task Risk

			setVizChartPropertiesForRiskTypeGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let formatPattern = ChartFormatter.DefaultPattern;
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData;
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");

				oVizFrame.setVizProperties({
					interaction: {
						selectability: {
							mode: "SINGLE"
						}
					},
					legend: {
						visible: false,
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						}
					},
					plotArea: {
						dataPointSize: {
							min: mParameters.bDialogMode ? 45 : 30,
							max: mParameters.bDialogMode ? 45 : 30,
						},
						dataPointStyle: {
							"rules": [{
								"dataContext": {
									"NotificationName": "New"
								},
								"properties": {
									"color": "#198ca9"
								}
							}, {
								"dataContext": {
									"NotificationName": "Changed"
								},
								"properties": {
									"color": "#4BB87C"
								}
							}, {
								"dataContext": {
									"NotificationName": "No related actions"
								},
								"properties": {
									"color": "#ff023e"
								}
							}, {
								"dataContext": {
									"NotificationName": "No notification"
								},
								"properties": {
									"color": "#D4D6DB"
								}
							}]
						},
						gridline: {
							visible: false
						},
						dataLabel: {
							position: 'outside',
							formatString: formatPattern.STANDARDINTEGER,
							visible: true,
							style: {
								colorRange: '#000',
								color: '#000',
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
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
							angle: 0,
							linesOfWrap: 2,
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						},

					},
					title: {
						visible: false
					}
				});
				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "NotificationName",
						value: "{aTileData>NotificationName}"
					}],
					measures: [{
						name: "Count",
						value: "{aTileData>Count}"
					}],
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('column');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": ["Count"]
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["NotificationName"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			},

			// Chart settings for assurnace activity

			setVizChartPropertiesForAssuranceActivityGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let formatPattern = ChartFormatter.DefaultPattern;
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData;
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");

				oVizFrame.setVizProperties({
					noData: "No Data",
					title: {
						visible: false
					},
					plotArea: {
						colorPalette: ['#b2b2b2', '#edb562', '#ff023e', '#ff7f11', '#a0704d', '#198ca9', '#4bb87c', '#e3a0cc'],
						dataLabel: {
							renderer: function(oEvent) {
								if (oEvent.val !== 0) {
									oEvent.text = oEvent.val;

								} else {
									oEvent.text = "";
								}
							},
							visible: true,
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						}
					},

					legendGroup: {
						layout: {
							position: "bottom"
						}
					},
					legend: {
						isScrollable: false,
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '8px'
							}
						}
					},
					interaction: {
						selectability: {
							mode: "SINGLE"
						}
					},
					dataLabel: {
						position: 'outside',
						visible: true,
						style: {
							colorRange: '#000',
							color: '#000',
							fontSize: mParameters.bDialogMode ? '14px' : '12px'
						}
					}
				});

				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "NotificationName",
						value: "{aTileData>NotificationName}"
					}],
					measures: [{
						name: "Count",
						value: "{aTileData>Count}"
					}],
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('donut');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "size",
					"type": "Measure",
					"values": ["Count"]
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "color",
					"type": "Dimension",
					"values": ["NotificationName"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			},

			// Chart settings for assurance finding

			setVizChartPropertiesForAssuranceFindingGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let formatPattern = ChartFormatter.DefaultPattern;
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData,
					uniqueKeys = ["Green", "Yellow", "Red"];
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");

				oVizFrame.setVizProperties({
					interaction: {
						selectability: {
							mode: "SINGLE"
						}
					},
					legend: {
						isScrollable: false,
						order: function() {
							return -1;
						},
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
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
							min: mParameters.bDialogMode ? 45 : 30,
							max: mParameters.bDialogMode ? 45 : 30
						},
						colorPalette: ['#4BB87C', '#F6DD63', '#EE2C24'],
						gridline: {
							visible: false,
						},
						dataLabel: {
							showTotal: true,
							position: 'inside',
							formatString: formatPattern.STANDARDINTEGER,
							visible: true,
							style: {
								colorRange: '#000',
								color: '#000',
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						},
						markerRenderer: function(config, others) {
							let node = document.createElementNS('http://www.w3.org/2000/svg',
								"rect");
							node.setAttribute("fill", config.graphic.fill);
							if (config.effectManager) {
								var fill = config.effectManager.register({
									drawingEffect: config.graphic.drawingEffect,
									fillColor: config.graphic.fill,
									patternEffect: config.graphic.pattern,
									isNegative: config.graphic.isNegative,
									direction: config.horizontal ? 'vertical' : 'horizontal'
								});
							}
							//declaring variables
							let wwidth, trans = 0,
								sumValues,
								red, green, yellow, multiplyVal;
							//assigning individual values for data
							red = config.rawData.addition[2];
							yellow = config.rawData.addition[1];
							green = config.rawData.addition[0];
							//calculating the maximum width of the window
							multiplyVal = config.graphic.height > 25 && config.graphic.height < 35 ? 158 : document.getElementsByClassName(
								"ui5-viz-controls-app")[0].offsetWidth - 288;
							//sum values to calculate the width of each bar
							sumValues = red + green + yellow;
							//calculating width of each bar
							let redWidth = sumValues === 0 ? 0 : ((red / sumValues) * 100) / 100 * multiplyVal;
							let yellowWidth = sumValues === 0 ? 0 : ((yellow / sumValues) * 100) / 100 * multiplyVal;
							let greenWidth = sumValues === 0 ? 0 : ((green / sumValues) * 100) / 100 * multiplyVal;
							if (redWidth < 10 && redWidth !== 0 && red <= 9) {
								redWidth = 10;
							} else if (redWidth < 20 && redWidth !== 0 && red > 9) {
								redWidth = 20;
							}
							if (yellow <= 9 && yellowWidth < 10 && yellowWidth !== 0) {
								yellowWidth = 10;
							} else if (yellow > 9 && yellowWidth < 20 && yellowWidth !== 0) {
								yellowWidth = 20;
							}
							if (green <= 9 && greenWidth < 10 && greenWidth !== 0) {
								greenWidth = 10;
							} else if (green > 9 && greenWidth < 20 && greenWidth !== 0) {
								greenWidth = 20;
							}
							let findMax = [redWidth, yellowWidth, greenWidth];
							let i = findMax.indexOf(Math.max(...findMax));
							if (findMax[i] > 0) {
								findMax[i] = findMax[i] - ((findMax[0] + findMax[1] + findMax[2]) - multiplyVal);
							}
							switch (config.ctx.measureNames) {
								case 'Red':
									wwidth = findMax[0];
									break;
								case 'Yellow':
									wwidth = findMax[1];
									trans = findMax[0];
									break;
								case 'Green':
									wwidth = findMax[2];
									trans = findMax[0] + findMax[1];
									break;
							}
							node.setAttribute("width", wwidth);
							node.setAttribute('height', config.graphic.height);
							node.setAttribute("stroke-width", config.graphic.strokeWidth);
							node.setAttribute("stroke", config.graphic.stroke);
							node.setAttribute("opacity", config.graphic.opacity);
							node.setAttribute('transform', "translate(" + (trans - config.data.translate[0]) + ",0)");
							return node;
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
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						},
						labelRenderer: function(oCtx) {
							if (oCtx.text === "Started (No Related Actions)" && !mParameters.bDialogMode) {
								const createTextElement = (text, x, y) => {
									const element = document.createElementNS("http://www.w3.org/2000/svg", "text");
									element.textContent = text;
									element.setAttribute("x", ((parseFloat(oCtx.cell.cellWidth) - 6) - x));
									element.setAttribute("y", (((parseFloat(oCtx.cell.cellHeight) / 2) - parseFloat(oCtx.cell.contentHeight)) * 2) + y);
									return element;
								};
								const textContainer = document.createElementNS("http://www.w3.org/2000/svg", "g");
								textContainer.setAttribute("class", "v-axis-label-wrapper");
								textContainer.append(createTextElement("Started", 38.689453125, -10), createTextElement("No Actions", 56, 5));
								return textContainer;
							}
						},
						layout: {
							width: mParameters.bDialogMode ? 'auto' : 70
						}
					},
					title: {
						visible: false
					}
				});

				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "NotificationName",
						value: "{aTileData>NotificationName}"
					}],
					measures: [{
						name: "Red",
						value: "{aTileData>SubGrp1Count}"
					}, {
						name: "Yellow",
						value: "{aTileData>SubGrp2Count}"
					}, {
						name: "Green",
						value: "{aTileData>SubGrp3Count}"
					}],
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('stacked_bar');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": uniqueKeys
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["NotificationName"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			},

			// Chart settings for assurance closer

			setVizChartPropertiesForAssuranceClosureGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let formatPattern = ChartFormatter.DefaultPattern;
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData;
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");

				oVizFrame.setVizProperties({
					interaction: {
						selectability: {
							mode: 'SINGLE'
						}
					},
					legend: {
						visible: false,
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						}
					},
					plotArea: {
						dataPointSize: {
							min: mParameters.bDialogMode ? 45 : 30,
							max: mParameters.bDialogMode ? 45 : 30,
						},
						dataPointStyle: {
							"rules": [{
								"dataContext": {
									"NotificationName": "Assurance Activities"
								},
								"properties": {
									"color": "#4BB87C"
								}
							}, {
								"dataContext": {
									"NotificationName": "Assurance Findings"
								},
								"properties": {
									"color": "#4BB87C"
								}
							}]
						},
						gridline: {
							visible: false
						},
						dataLabel: {
							position: 'outside',
							formatString: formatPattern.STANDARDINTEGER,
							visible: true,
							style: {
								colorRange: '#000',
								color: '#000',
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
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
							angle: 0,
							linesOfWrap: 2,
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						},

					},
					title: {
						visible: false
					}
				});

				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "NotificationName",
						value: "{aTileData>NotificationName}"
					}],
					measures: [{
						name: "Count",
						value: "{aTileData>Count}"
					}],
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('column');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": ["Count"]
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["NotificationName"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			},

			// Chart settings for indicator

			setVizChartPropertiesForIndicatorGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let formatPattern = ChartFormatter.DefaultPattern;
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData,
					uniqueKeys = ["Live", "Published", "Not Published"],
					measures = uniqueKeys.map(item => {
						return {
							name: item,
							value: "{aTileData>" + item + "}"
						};
					});
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");

				oVizFrame.setVizProperties({
					noData: "No Data",
					interaction: {
						selectability: {
							mode: "SINGLE"
						}
					},
					legend: {
						isScrollable: false,
						order: function() {
							return -1;
						},
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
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
						window: {
							start: "firstDataPoint",
							end: "lastDataPoint"
						},
						dataPointSize: {
							min: mParameters.bDialogMode ? 45 : 30,
							max: mParameters.bDialogMode ? 45 : 30
						},
						colorPalette: ['#198ca9', '#4bb87c', '#D4D6DB'],
						gridline: {
							visible: false,
						},
						dataLabel: {
							showTotal: true,
							position: 'inside',
							formatString: formatPattern.STANDARDINTEGER,
							visible: true,
							style: {
								colorRange: '#000',
								color: '#000',
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						},
						markerRenderer: function(config, others) {
							let node = document.createElementNS('http://www.w3.org/2000/svg',
								"rect");
							node.setAttribute("fill", config.graphic.fill);
							if (config.effectManager) {
								var fill = config.effectManager.register({
									drawingEffect: config.graphic.drawingEffect,
									fillColor: config.graphic.fill,
									patternEffect: config.graphic.pattern,
									isNegative: config.graphic.isNegative,
									direction: config.horizontal ? 'vertical' : 'horizontal'
								});
							}
							//declaring variables
							let wwidth, trans = 0,
								sumValues,
								live, notPublished, published, multiplyVal;
							//assigning individual values for data
							notPublished = config.rawData.addition[2];
							published = config.rawData.addition[1];
							live = config.rawData.addition[0];
							//calculating the maximum width of the window
							multiplyVal = config.graphic.height > 23 && config.graphic.height < 35 ? 190 : document.getElementsByClassName(
								"ui5-viz-controls-app")[0].offsetWidth - 180;
							//sum values to calculate the width of each bar
							sumValues = live + published + notPublished;
							//calculating width of each bar
							let liveWidth = sumValues === 0 ? 0 : ((live / sumValues) * 100) / 100 * multiplyVal;
							let publishedWidth = sumValues === 0 ? 0 : ((published / sumValues) * 100) / 100 * multiplyVal;
							let notPublishedWidth = sumValues === 0 ? 0 : ((notPublished / sumValues) * 100) / 100 * multiplyVal;
							//assingning a small width when bar width is below 10
							if (notPublishedWidth < 10 && notPublishedWidth !== 0 && notPublished <= 9) {
								notPublishedWidth = 10;
							} else if (notPublishedWidth < 20 && notPublishedWidth !== 0 && notPublished > 9) {
								notPublishedWidth = 20;
							}
							if (published <= 9 && publishedWidth < 10 && publishedWidth !== 0) {
								publishedWidth = 10;
							} else if (published > 9 && publishedWidth < 20 && publishedWidth !== 0) {
								publishedWidth = 20;
							}
							if (live <= 9 && liveWidth < 10 && liveWidth !== 0) {
								liveWidth = 10;
							} else if (live > 9 && liveWidth < 20 && liveWidth !== 0) {
								liveWidth = 20;
							}
							//reducing the bar width which has more width to align the bars 
							let findMax = [notPublishedWidth, publishedWidth, liveWidth];
							let i = findMax.indexOf(Math.max(...findMax));
							if (findMax[i] > 0) {
								findMax[i] = findMax[i] - ((findMax[0] + findMax[1] + findMax[2]) - multiplyVal);
							}
							switch (config.ctx.measureNames) {
								case 'Not Published':
									wwidth = findMax[0];
									break;
								case 'Published':
									wwidth = findMax[1];
									trans = findMax[0];
									break;
								case 'Live':
									wwidth = findMax[2];
									trans = findMax[0] + findMax[1];
									break;
							}
							node.setAttribute("width", wwidth);
							node.setAttribute('height', config.graphic.height);
							node.setAttribute("stroke-width", config.graphic.strokeWidth);
							node.setAttribute("stroke", config.graphic.stroke);
							node.setAttribute("opacity", config.graphic.opacity);
							node.setAttribute('transform', "translate(" + (trans - config.data.translate[0]) + ",0)");
							return node;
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
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						}
					},
					title: {
						visible: false
					}
				});

				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "Perspective",
						value: "{aTileData>NotificationName}"
					}],
					measures: measures,
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('stacked_bar');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": uniqueKeys
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["Perspective"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			},

			setVizChartPropertiesForIndicatorOutcomeGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let formatPattern = ChartFormatter.DefaultPattern;
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData;
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");

				oVizFrame.setVizProperties({
					interaction: {
						selectability: {
							mode: "SINGLE"
						},
						behaviourType: null
					},
					legend: {
						visible: false,
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '8px'
							}
						}
					},

					plotArea: {
						dataPointSize: {
							min: mParameters.bDialogMode ? 45 : 20,
							max: mParameters.bDialogMode ? 45 : 20,
						},
						dataPointStyle: {
							"rules": [{
								"dataContext": {
									"NotificationName": "Red"
								},
								"properties": {
									"color": "#EE2C24"
								}
							}, {
								"dataContext": {
									"NotificationName": "Green"
								},
								"properties": {
									"color": "#4BB87C"
								}
							}, {
								"dataContext": {
									"NotificationName": "Yellow"
								},
								"properties": {
									"color": "#F6DD63"
								}
							}]
						},
						gridline: {
							visible: false,
						},
						dataLabel: {
							position: 'outside',
							formatString: formatPattern.STANDARDINTEGER,
							visible: true,
							style: {
								colorRange: '#000',
								color: '#000',
								fontSize: mParameters.bDialogMode ? '14px' : '8px'
							}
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
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '8px'
							}
						}
					},
					title: {
						visible: false
					}
				});

				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "NotificationName",
						value: "{aTileData>NotificationName}"
					}],
					measures: [{
						name: "Count",
						value: "{aTileData>Count}"
					}],
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('bar');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": ["Count"]
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["NotificationName"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			},

			/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
			/////////////////////////////////////////////////////////A2A Attention Dashboard Chart Settings/////////////////////////////////////////////////////////////////
			////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

			// Chart settings for red & orange SSU/BI risks

			setVizChartPropertiesForMarkerRelatedGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let formatPattern = ChartFormatter.DefaultPattern;
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData;
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");

				oVizFrame.setVizProperties({
					interaction: {
						selectability: {
							mode: "SINGLE"
						}
					},
					legend: {
						visible: false,
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						}
					},
					plotArea: {
						dataPointStyle: {
							"rules": [{
								"dataContext": {
									"ToleranceMarkerName": "Red tolerance marker"
								},
								"properties": {
									"color": "#EE2C24"
								}
							}, {
								"dataContext": {
									"ToleranceMarkerName": "Orange tolerance marker"
								},
								"properties": {
									"color": "#ff7f11"
								}
							}]
						},
						dataPointSize: {
							min: mParameters.bDialogMode ? 45 : 30,
							max: mParameters.bDialogMode ? 45 : 30,
						},
						gridline: {
							visible: false
						},
						dataLabel: {
							position: 'outside',
							formatString: formatPattern.STANDARDINTEGER,
							visible: true,
							style: {
								colorRange: '#000',
								color: '#000',
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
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
							angle: 0,
							linesOfWrap: 2,
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						},

					},
					title: {
						visible: false
					}
				});
				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "ToleranceMarkerName",
						value: "{aTileData>ToleranceMarkerName}"
					}],
					measures: [{
						name: "Count",
						value: "{aTileData>Count}"
					}],
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('column');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": ["Count"]
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["ToleranceMarkerName"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			},

			// Chart settings for overdue action of risks/risk issues & activity overdue

			setVizChartPropertiesForOverdueRelatedGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let formatPattern = ChartFormatter.DefaultPattern;
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData;
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");

				oVizFrame.setVizProperties({
					interaction: {
						selectability: {
							mode: "SINGLE"
						}
					},
					legend: {
						visible: false,
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						}
					},
					plotArea: {
						colorPalette: ['#feb2ca'],
						dataPointSize: {
							min: mParameters.bDialogMode ? 45 : 30,
							max: mParameters.bDialogMode ? 45 : 30,
						},
						gridline: {
							visible: false
						},
						dataLabel: {
							position: 'outside',
							formatString: formatPattern.STANDARDINTEGER,
							visible: true,
							style: {
								colorRange: '#000',
								color: '#000',
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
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
							angle: 0,
							linesOfWrap: 2,
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						},

					},
					title: {
						visible: false
					}
				});
				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "ToleranceMarkerName",
						value: "{aTileData>ToleranceMarkerName}"
					}],
					measures: [{
						name: "Count",
						value: "{aTileData>Count}"
					}],
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('column');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": ["Count"]
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["ToleranceMarkerName"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			},

			// Chart settings for red & yellow finding classification

			setVizChartPropertiesForClassificationRelatedGraph: function(mParameters) {
				Format.numericFormatter(ChartFormatter.getInstance());
				let formatPattern = ChartFormatter.DefaultPattern;
				let oVizFrame = mParameters.oControl,
					oData = mParameters.aData;
				oVizFrame.removeAllFeeds();
				oVizFrame.setModel(new JSONModel(oData), "aTileData");

				oVizFrame.setVizProperties({
					interaction: {
						selectability: {
							mode: "SINGLE"
						}
					},
					legend: {
						visible: false,
						label: {
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						}
					},
					plotArea: {
						dataPointStyle: {
							"rules": [{
								"dataContext": {
									"ToleranceMarkerName": "Red Findings"
								},
								"properties": {
									"color": "#EE2C24"
								}
							}, {
								"dataContext": {
									"ToleranceMarkerName": "Yellow Findings"
								},
								"properties": {
									"color": "#ffff00"
								}
							}]
						},
						dataPointSize: {
							min: mParameters.bDialogMode ? 45 : 30,
							max: mParameters.bDialogMode ? 45 : 30,
						},
						gridline: {
							visible: false
						},
						dataLabel: {
							position: 'outside',
							formatString: formatPattern.STANDARDINTEGER,
							visible: true,
							style: {
								colorRange: '#000',
								color: '#000',
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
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
							angle: 0,
							linesOfWrap: 2,
							style: {
								fontSize: mParameters.bDialogMode ? '14px' : '12px'
							}
						},

					},
					title: {
						visible: false
					}
				});
				let oDataset = new sap.viz.ui5.data.FlattenedDataset({
					dimensions: [{
						name: "ToleranceMarkerName",
						value: "{aTileData>ToleranceMarkerName}"
					}],
					measures: [{
						name: "Count",
						value: "{aTileData>Count}"
					}],
					data: {
						path: "aTileData>/results"
					}
				});
				oVizFrame.setDataset(oDataset);
				oVizFrame.setVizType('column');
				let feedValueAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "valueAxis",
					"type": "Measure",
					"values": ["Count"]
				});
				let feedCategoryAxis = new sap.viz.ui5.controls.common.feeds.FeedItem({
					"uid": "categoryAxis",
					"type": "Dimension",
					"values": ["ToleranceMarkerName"]
				});
				oVizFrame.addFeed(feedValueAxis);
				oVizFrame.addFeed(feedCategoryAxis);
			},

		};

		return A2AChartSettings;

	},
	true);