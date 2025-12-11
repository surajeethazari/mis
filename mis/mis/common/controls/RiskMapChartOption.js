sap.ui.define(["sap/ui/core/Element"], function(Element) {
	"use strict";

	return Element.extend("mis.common.controls.RiskMapChartOption", {
		metadata: {
			properties: {
				"ChartType": {
					type: "string"
				},
				"MonetaryDimension": { // Monetary Impact Upside
					type: "string",
					defaultValue: "1"
				},
				"ProbabilityAxisScale": { //Probability Axis scale
					type: "string",
					defaultValue: "1"
				},
				"BubbleSize": { // Monetary Impact Downside
					type: "string"
				},
				"ShowImpYAxis": { // Background Knowledge
					type: "boolean"
				},
				"ShowMonYAxis": { // Background Knowledge
					type: "boolean"
				},
				"ShowSepUpDown": { // Risk Type: monetary
					type: "boolean"
				}


			}
		}
	});

});