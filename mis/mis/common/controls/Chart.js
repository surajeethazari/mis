sap.ui.define([
	"./library", "sap/ui/core/Control", "mis/common/constants/constants",
	"sap/ui/model/Filter", "sap/ui/model/FilterOperator",
	"mis/common/controls/RiskMapChart", "mis/common/controls/RiskSSUChart", "mis/common/controls/RiskBIChart", "mis/common/controls/RiskRadarChart",
	"mis/common/controls/RiskMapChartItem", "mis/common/controls/RiskRadarChartItem",
	"mis/common/controls/RiskRadarChartCategories", "mis/common/controls/RiskSSUMode", "mis/common/controls/ChartLegendItem",
	"mis/common/controls/TRMChart"
], function(
	library, Control, constants,
	Filter, FilterOperator,
	RiskMapChart, RiskSSUChart, RiskBIChart, RiskRadarChart,
	RiskMapChartItem, RiskRadarChartItem,
	RiskRadarChartCategories, RiskSSUMode, ChartLegendItem, TRMChart
) {
	"use strict";

	let mChartsByType = {};
	mChartsByType[constants.CHART_OPTIONS.PLOT] = {
		control: RiskMapChart,
		options: {
			monetaryDimension: "{MonetaryDimension}",
			probabilityAxisScale: "{ProbabilityAxisScale}",
			bubbleSize: "{BubbleSize}",
			showYAxis: "{ShowMonYAxis}",
			showYAxis2: "{ShowImpYAxis}",
			showUpsideDownsideLink: "{ShowSepUpDown}",
			relatedActionsLabel: "{i18n>riskChartRelatedActionsLabel}",
			riskShareTotal: "{= ${viewModel>/sEquinorShare} === 'Total' ? true : false}"
		},
		templateControl: RiskMapChartItem,
		templateOptions: {
			RiskID: "{RiskID}",
			UpsideProbability: "{UpsideProbability}",
			RiskCategoryMarker: "{RiskCategoryMarker}",
			DownsideProbability: "{DownsideProbability}",
			BackgroundKnowledge: "{BackgroundKnowledge}",
			BackgroundKnowledgeID: "{BackgroundKnowledgeID}",
			UpsideImpact: "{UpsideImpact}",
			DownsideImpact: "{DownsideImpact}",
			UpsideFigure: "{UpsideFigure}",
			DownsideFigure: "{DownsideFigure}",
			UpsideImpactTotal: "{UpsideImpactTotal}",
			DownsideImpactTotal: "{DownsideImpactTotal}",
			UpsideFigureTotal: "{UpsideFigureTotal}",
			DownsideFigureTotal: "{DownsideFigureTotal}",
			RiskCategoryMonetary: "{RiskCategoryMonetary}",
			RiskCategoryIntegrity: "{RiskCategoryIntegrity}",
			RiskCategorySSU: "{RiskCategorySSU}",
			ReputationalEffect: "{ReputationalEffect}",
			ShowOnPlotChart: "{ShowOnPlotChartFlag}",
			ShowOnSSUChart: "{ShowOnMatrixChartFlag}",
			MarkerColor: "{MarkerColor}",
			Subject: "{Subject}",
			RelatedActions: "{= ${RelatedActions}.length === 0 ? '&#160;' : ${RelatedActions}.length }",
			OffsetDownX: "{RiskMapOffset/DownsideX}",
			OffsetDownY: "{RiskMapOffset/DownsideY}",
			OffsetUpX: "{RiskMapOffset/UpsideX}",
			OffsetUpY: "{RiskMapOffset/UpsideY}"
		}
	};
	mChartsByType[constants.CHART_OPTIONS.MATRIX] = {
		control: RiskSSUChart,
		options: {
			exportMode: true
		},
		templateControl: RiskMapChartItem,
		templateOptions: {
			RiskID: "{RiskID}",
			UpsideProbability: "{UpsideProbability}",
			DownsideProbability: "{DownsideProbability}",
			BackgroundKnowledge: "{BackgroundKnowledge}",
			BackgroundKnowledgeID: "{BackgroundKnowledgeID}",
			UpsideImpact: "{UpsideImpact}",
			DownsideImpact: "{DownsideImpact}",
			UpsideFigure: "{UpsideFigure}",
			DownsideFigure: "{DownsideFigure}",
			RiskCategoryMonetary: "{RiskCategoryMonetary}",
			RiskCategoryIntegrity: "{RiskCategoryIntegrity}",
			RiskCategorySSU: "{RiskCategorySSU}",
			ReputationalEffect: "{ReputationalEffect}",
			ShowOnPlotChart: "{ShowOnPlotChartFlag}",
			ShowOnSSUChart: "{ShowOnMatrixChartFlag}",
			MarkerColor: "{MarkerName}",
			OffsetUpX: {
				path: 'ShowOnMatrixChart',
				formatter: function(oMatrixChart) {
					if (oMatrixChart !== undefined || oMatrixChart !== null) {
						let iUpsideX = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideX");
						return iUpsideX;
					} else {
						return "";
					}
				}
			},
			OffsetUpY: {
				path: 'ShowOnMatrixChart',
				formatter: function(oMatrixChart) {
					if (oMatrixChart !== undefined || oMatrixChart !== null) {
						let iUpsideY = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideY");
						return iUpsideY;
					} else {
						return "";
					}
				}
			}
		}
	};
	mChartsByType[constants.CHART_OPTIONS.BI] = {
		control: RiskBIChart,
		options: {
			exportMode: true
		},
		templateControl: RiskMapChartItem,
		templateOptions: {
			RiskID: "{RiskID}",
			UpsideProbability: "{UpsideProbability}",
			DownsideProbability: "{DownsideProbability}",
			BackgroundKnowledge: "{BackgroundKnowledge}",
			BackgroundKnowledgeID: "{BackgroundKnowledgeID}",
			UpsideImpact: "{UpsideImpact}",
			DownsideImpact: "{DownsideImpact}",
			UpsideFigure: "{UpsideFigure}",
			DownsideFigure: "{DownsideFigure}",
			RiskCategoryMonetary: "{RiskCategoryMonetary}",
			RiskCategoryIntegrity: "{RiskCategoryIntegrity}",
			RiskCategorySSU: "{RiskCategorySSU}",
			ReputationalEffect: "{ReputationalEffect}",
			ShowOnPlotChart: "{ShowOnPlotChartFlag}",
			ShowOnSSUChart: "{ShowOnBIMatrixChartFlag}",
			MarkerColor: "{MarkerName}",
			OffsetUpX: {
				path: 'ShowOnMatrixChart',
				formatter: function(oMatrixChart) {
					if (oMatrixChart !== undefined || oMatrixChart !== null) {
						let iUpsideX = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideX");
						return iUpsideX;
					} else {
						return "";
					}
				}
			},
			OffsetUpY: {
				path: 'ShowOnMatrixChart',
				formatter: function(oMatrixChart) {
					if (oMatrixChart !== undefined || oMatrixChart !== null) {
						let iUpsideY = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideY");
						return iUpsideY;
					} else {
						return "";
					}
				}
			}
		}
	};
	mChartsByType[constants.CHART_OPTIONS.RADAR] = {
		control: RiskRadarChart,
		options: {},
		templateControl: RiskRadarChartItem,
		templateOptions: {
			Perspective: "{Perspective}",
			Subject: "{Subject}",
			RiskID: "{RiskID}",
			RiskColor1: "{RiskIssueCategoryColor1}",
			RiskColor2: "{RiskIssueCategoryColor2}",
			RiskIssueCategory1ID: "{RiskIssueCategory1ID}",
			RiskIssueCategory2ID: "{RiskIssueCategory2ID}",
			RiskIssueCategory1: "{RiskIssueCategory1}",
			RiskIssueCategory2: "{RiskIssueCategory2}",
			xy: "{RiskMapOffset/VerticalPlacement}",
			xx: "{RiskMapOffset/HorizontalPlacement}",
			Importance: "{ImportanceID}",
			ShowOnChart: "{ShowOnRadarChartFlag}",
			Description: "{Description}",
			RelatedActions: "{= ${RelatedActions}.length === 0 ? '&#160;' : ${RelatedActions}.length }",
			CanMove: false
		}
	};
	mChartsByType[constants.CHART_OPTIONS.TRM] = {
		control: TRMChart,
		options: {
			exportMode: true,
			editMode: false,
			showUpsideDownsideLink: true
		},
		templateControl: RiskMapChartItem,
		templateOptions: {
			RiskID: "{RiskID}",
			UpsideProbability: "{UpsideProbability}",
			DownsideProbability: "{DownsideProbability}",
			BackgroundKnowledge: "{BackgroundKnowledge}",
			BackgroundKnowledgeID: "{BackgroundKnowledgeID}",
			UpsideImpact: "{UpsideImpact}",
			DownsideImpact: "{DownsideImpact}",
			ShowOnPlotChart: true,
			Subject: "{Subject}",
			RelatedActions: "{= ${RelatedActions}.length === 0 ? '&#160;' : ${RelatedActions}.length }",
			OffsetDownX: "{RiskMapOffset/DownsideX}",
			OffsetDownY: "{RiskMapOffset/DownsideY}",
			OffsetUpX: "{RiskMapOffset/UpsideX}",
			OffsetUpY: "{RiskMapOffset/UpsideY}"
		}
	};

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Chart = Control.extend("mis.common.controls.Chart", {

		metadata: {
			properties: {
				active: {
					type: "boolean",
					defaulValue: false
				},
				chartType: {
					type: "string",
					defaultValue: null
				},
				subChartType: {
					type: "string",
					defaultValue: null
				},
				orgUnitId: {
					type: "string",
					defaultValue: null
				},
				periodId: {
					type: "string",
					defaultValue: null
				},
				solutionId: {
					type: "string",
					defaultValue: null
				},
				riskType: {
					type: "string",
					defaultValue: "1"
				},
				riskMonetary: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				"_chart": {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misChart");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				let oRealChart = oControl.getAggregation("_chart");
				if (oRealChart) {
					oRm.renderControl(oRealChart);
				}

				oRm.write("</div>");

			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Chart.prototype.init = function() {};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	Chart.prototype.setActive = function(bActive) {
		this.setProperty("active", bActive, true);
		this._initializeChart();
		return this;
	};

	Chart.prototype.setChartType = function(sChartType) {
		this.setProperty("chartType", sChartType, true);
		this._initializeChart();
		return this;
	};

	Chart.prototype.setSubChartType = function(sSubChartType) {
		this.setProperty("subChartType", sSubChartType, true);
		this._initializeChart();
		return this;
	};

	Chart.prototype.setOrgUnitId = function(sOrgUnitId) {
		this.setProperty("orgUnitId", sOrgUnitId, true);
		this._initializeChart();
		return this;
	};

	Chart.prototype.setPeriodId = function(sPeriodId) {
		this.setProperty("periodId", sPeriodId, true);
		this._initializeChart();
		return this;
	};

	Chart.prototype.setSolutionId = function(sSolutionId) {
		this.setProperty("solutionId", sSolutionId, true);
		this._initializeChart();
		return this;
	};

	Chart.prototype.setRiskType = function(sRiskType) {
		this.setProperty("riskType", sRiskType, true);
		this._initializeChart();
		return this;
	};

	Chart.prototype.setRiskMonetary = function(sRiskMonetary) {
		this.setProperty("riskMonetary", sRiskMonetary, true);
		this._initializeChart();
		return this;
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	Chart.prototype._initializeChart = function() {
		if (!this.getActive()) {
			return;
		}

		let sChartType = this.getChartType();
		let sOrgUnitId = this.getOrgUnitId();
		let sPeriodId = this.getPeriodId();
		let sSolutionId = this.getSolutionId();
		let sRiskMapSetting = this.getRiskType();
		let sRiskMonetary = this.getRiskMonetary();

		if (sChartType && sOrgUnitId && sPeriodId && sSolutionId && sRiskMapSetting) {
			let oChart = this.getAggregation("_chart");

			if (oChart && !(oChart instanceof mChartsByType[sChartType])) {
				oChart.destroy();
				oChart = null;
			}

			this._bindChart(oChart);
		}
	};


	Chart.prototype._bindChart = function(oChart) {
		let sChartType = this.getChartType();
		let sSubChartType = this.getSubChartType();
		let sOrgUnitId = this.getOrgUnitId();
		let sPeriodId = this.getPeriodId();
		let sSolutionId = this.getSolutionId();
		let sRiskMapSetting = this.getRiskType();
		let sRiskMonetary = this.getRiskMonetary();

		if (!oChart) {
			if (sSubChartType === "SSU") {
				oChart = new mChartsByType[constants.CHART_OPTIONS.MATRIX].control(mChartsByType[sChartType].options);
			} else if (sSubChartType === "BI") {
				oChart = new mChartsByType[constants.CHART_OPTIONS.BI].control(mChartsByType[sChartType].options);
			} else {
				oChart = new mChartsByType[sChartType].control(mChartsByType[sChartType].options);
			}

			if (sap.ui.Device.browser.msie) {
				oChart.setWidth("98vw");
				oChart.setHeight("98vh");
			}

			this.setAggregation("_chart", oChart);
		}



		let sDiagramAggregation;
		let sChartOptionMap = "1";
		let mBindingInfo = null;
		if (sRiskMapSetting === "2") {
			sChartOptionMap = sRiskMonetary ? "2" : "3";
			mBindingInfo = {
				template: new mChartsByType[sChartType].templateControl(mChartsByType[sChartType].templateOptions),
				length: 99999999, // big number :)
				filters: [
					new Filter("OrgID", FilterOperator.EQ, sOrgUnitId),
					new Filter("MISSolutionID", FilterOperator.EQ, sSolutionId),
					new Filter("PeriodID", FilterOperator.EQ, sPeriodId),
					new Filter("RiskCategoryMonetary", FilterOperator.EQ, sRiskMonetary)
				],
				parameters: {
					// TODO: Expands needed?
					expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount"
				}
			};
		} else {
			mBindingInfo = {
				template: new mChartsByType[sChartType].templateControl(mChartsByType[sChartType].templateOptions),
				length: 99999999, // big number :)
				filters: [
					new Filter("OrgID", FilterOperator.EQ, sOrgUnitId),
					new Filter("MISSolutionID", FilterOperator.EQ, sSolutionId),
					new Filter("PeriodID", FilterOperator.EQ, sPeriodId)
				],
				parameters: {
					// TODO: Expands needed?
					expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnPlotChart,ShowOnMatrixChart"
				}
			};
		}

		switch (sChartType) {
			case constants.CHART_OPTIONS.PLOT:
				sDiagramAggregation = "items";
				mBindingInfo.path = "/RiskSet";

				oChart.bindElement("/ChartOptionSet(" +
					"MISSolutionID='" + sSolutionId + "'," +
					"OrgID='" + sOrgUnitId + "'," +
					"ChartType='" + sChartType + "'," +
					"PeriodID='" + sPeriodId + "',ChartOptionMap='" + sChartOptionMap + "'" +
					")");

				oChart.addLegendItem(new ChartLegendItem({
					key: "0",
					text: "{i18n>riskLegendWhite}",
					icon: "white",
					visible: sChartOptionMap === "2" ? true : sChartOptionMap === "3" ? false : true
				}));
				oChart.addLegendItem(new ChartLegendItem({
					key: sChartOptionMap === "3" ? "1" : "0",
					text: "{i18n>riskLegendSquare}",
					icon: "square",
					visible: true
				}));
				oChart.addLegendItem(new ChartLegendItem({
					key: sChartOptionMap === "3" ? "0" : "1",
					text: "{i18n>riskLegendBlue}",
					icon: "blue",
					visible: sChartOptionMap === "3" ? true : sChartOptionMap === "2" ? false : true
				}));
				oChart.addLegendItem(new ChartLegendItem({
					key: sChartOptionMap === "3" ? "0" : "1",
					text: "{i18n>riskLegendPurple}",
					icon: "purple",
					visible: sChartOptionMap === "3" ? true : sChartOptionMap === "2" ? false : true
				}));
				oChart.addLegendItem(new ChartLegendItem({
					key: "1",
					text: "{i18n>riskLegendRedOrange}",
					icon: "marker2",
					visible: sChartOptionMap === "2" ? false : true
				}));
				oChart.addLegendItem(new ChartLegendItem({
					key: "1",
					text: "{i18n>riskLegentSolidLine}",
					icon: "marker1",
					visible: sChartOptionMap === "2" ? false : true
				}));
				oChart.addLegendItem(new ChartLegendItem({
					key: "1",
					text: "{i18n>riskLegentSolidLine}",
					icon: "marker",
					visible: sChartOptionMap === "2" ? true : false
				}));

				break;

			case constants.CHART_OPTIONS.MATRIX:
				sDiagramAggregation = "SSUitems";
				mBindingInfo.path = "/RiskSet";
				mBindingInfo.filters.push(new Filter(sSubChartType === "SSU" ? "ShowOnMatrixChartFlag" : "ShowOnBIMatrixChartFlag",
					FilterOperator.EQ, true));
				mBindingInfo.template = sSubChartType === "SSU" ? new mChartsByType[sChartType].templateControl(mChartsByType[sChartType].templateOptions) :
					new mChartsByType[constants.CHART_OPTIONS.BI].templateControl(mChartsByType[constants.CHART_OPTIONS.BI].templateOptions);
				oChart.destroyAggregation("SSUMode");
				oChart.addAggregation("SSUMode", new RiskSSUMode({
					FullDisplay: true,
					showPopups: false
				}));
				break;

			case constants.CHART_OPTIONS.RADAR:
				sDiagramAggregation = "bubbles";
				mBindingInfo.path = "/RiskIssueSet";
				mBindingInfo.parameters.expand = "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount";

				oChart.bindAggregation("categories", {
					path: "/RiskIssueCategoryVHSet",
					template: new RiskRadarChartCategories({
						RiskIssueCategory: "{RiskIssueCategory}",
						Color: "{Color}"
					})
				});
				break;

			case constants.CHART_OPTIONS.TRM:
				sDiagramAggregation = "TRMitems";
				mBindingInfo.path = "/RiskTrmSet";
				mBindingInfo.filters.push(new Filter("ShowOnMatrixChartFlag", FilterOperator.EQ, true));
				mBindingInfo.parameters.expand =
					"RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnMatrixChart";
				break;

		}

		oChart.bindAggregation(sDiagramAggregation, mBindingInfo);
	};

	return Chart;

});