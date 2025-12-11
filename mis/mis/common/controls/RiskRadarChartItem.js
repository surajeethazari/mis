sap.ui.define(["sap/ui/core/Element"], function(Element) {
	"use strict";

	return Element.extend("mis.common.controls.RiskRadarChartItem", {
		metadata: {
			properties: {
				"ID": {
					type: "string"
				},
				"RiskID": {
					type: "string"
				},
				"Perspective": {
					type: "string"
				},
				"OrgName": {
					type: "string"
				},
				"Subject": {
					type: "string"
				},
				"TrendID": {
					type: "string"
				},
				"RiskColor1": {
					type: "string"
				},
				"RiskColor2": {
					type: "string"
				},
				"xy": {
					type: "int"
				},
				"xx": {
					type: "int"
				},
				"Importance": {
					type: "string"
				},
				"ImportanceID": {
					type: "string"
				},
				"RiskIssueCategory1ID": {
					type: "string"
				},
				"RiskIssueCategory2ID": {
					type: "string"
				},
				"RiskIssueCategory1": {
					type: "string"
				},
				"RiskIssueCategory2": {
					type: "string"
				},
				"ShowOnChart": {
					type: "string"
				},
				"Description": {
					type: "string"
				},
				"RelatedActions": {
					type: "string"
				},
				"CanMove": {
					type: "boolean"
				},
				"ShowTooltip": {
					type: "boolean"
				},
				"OrgID": {
					type: "string"
				},
				"SharedOrgID": {
					type: "string"
				}
			}
		}
	});

});