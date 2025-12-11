sap.ui.define(["sap/ui/core/Element"], function(Element) {
	"use strict";

	return Element.extend("mis.common.controls.RiskMapChartOptions", {
		metadata: {
			properties: {
				"ChartType": {
					type: "string"
				},
				"MonetaryDimension": { // Monetary Impact Upside
					type: "int"
				},
				"ProbabilityAxisScale": { //Probability Axis scale
					type: "int"
				},
				"BubbleSize": { // Monetary Impact Downside
					type: "int"
				},
				"ShowImpYAxis": { // Background Knowledge
					type: "string"
				},
				"ShowMonYAxis": { // Background Knowledge
					type: "string"
				},
				"ShowSepUpDown": { // Risk Type: monetary
					type: "boolean"
				}


			}
		}
	});

});