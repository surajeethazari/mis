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

		let MyAreaChartSettings = {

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
					oData = mParameters.aData,
					uniqueKeys = ["No notification", "Overdue", "Soon", "Today", "New"],
					measures = uniqueKeys.map(item => {
						return {
							name: item,
							value: "{aTileData>" + item + "}"
						};
					});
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
						order: function(data1, data2) {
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
							min: mParameters.bDialogMode ? 60 : 40,
							max: mParameters.bDialogMode ? 60 : 40,
						},
						colorPalette: ['#D4D6DB', '#ff023e', '#F6DD63', '#edb562', '#198ca9'],
						gridline: {
							visible: false,
						},
						dataLabel: {
							showTotal: true,
							position: 'inside',
							formatString: formatPattern.SHORTFLOAT_MFD2,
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
						name: "Name",
						value: "{aTileData>Name}"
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
					"values": ["Name"]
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
			}

		};

		return MyAreaChartSettings;

	},
	true);