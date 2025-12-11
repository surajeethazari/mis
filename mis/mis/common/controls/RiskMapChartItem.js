sap.ui.define(["sap/ui/core/Element"], function(Element) {
	"use strict";

	return Element.extend("mis.common.controls.RiskMapChartItem", {
		metadata: {
			properties: {
				"ID": {
					type: "string"
				},
				"RiskID": {
					type: "string"
				},
				"Subject": {
					type: "string"
				},
				"TrendID": {
					type: "string"
				},
				"MarkerColor": {
					type: "string"
				},
				"Opacity": {
					type: "float"
				},

				"OrgID": {
					type: "string"
				},
				"SharedOrgID": {
					type: "string"
				},
				"OrgName": {
					type: "string"
				},

				"BackgroundKnowledge": {
					type: "string"
				},
				"BackgroundKnowledgeID": {
					type: "string"
				},

				"DownsideImpact": {
					type: "string",
					defaultValue: "-1"
				},
				"UpsideImpact": {
					type: "string",
					defaultValue: "-1"
				},
				"DownsideImpactTotal": {
					type: "string",
					defaultValue: "-1"
				},
				"UpsideImpactTotal": {
					type: "string",
					defaultValue: "-1"
				},

				"DownsideProbability": {
					type: "string",
					defaultValue: "-1"
				},
				"UpsideProbability": {
					type: "string",
					defaultValue: "-1"
				},

				"DownsideFigure": {
					type: "string",
					defaultValue: "-1"
				},
				"UpsideFigure": {
					type: "string",
					defaultValue: "-1"
				},
				"DownsideFigureTotal": {
					type: "string",
					defaultValue: "-1"
				},
				"UpsideFigureTotal": {
					type: "string",
					defaultValue: "-1"
				},
				"Currency": {
					type: "string",
					defaultValue: "USD"
				},

				"RelatedActions": {
					type: "string",
					defaultValue: "0"
				},

				"RiskCategoryMonetary": {
					type: "boolean"
				},
				"RiskCategoryIntegrity": {
					type: "boolean"
				},
				"RiskCategoryMarker": {
					type: "boolean"
				},
				"RiskCategorySSU": {
					type: "boolean"
				},
				"ShowOnPlotChart": {
					type: "boolean"
				},
				"ShowOnSSUChart": {
					type: "boolean"
				},
				"ReputationalEffect": {
					type: "boolean"
				},

				"OffsetDownX": {
					type: "string",
					defaultValue: "0"
				},
				"OffsetDownY": {
					type: "string",
					defaultValue: "0"
				},
				"OffsetUpX": {
					type: "string",
					defaultValue: "0"
				},
				"OffsetUpY": {
					type: "string",
					defaultValue: "0"
				},
				"EffectivenessOfAction": {
					type: "string",
					defaultValue: "0"
				},
				"EffectivenessOfActivity": {
					type: "string",
					defaultValue: "0"
				},
				"TextObjectType": {
					type: "string",
					defaultValue: ""
				},
				"PlottingTrendID": {
					type: "string",
					defaultValue: ""
				},
				"Description": {
					type: "string"
				}

			}
		}
	});

});