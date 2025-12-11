sap.ui.define(["sap/ui/core/Element"], function(Element) {
	"use strict";

	return Element.extend("mis.common.controls.RiskRadarChartCategories", {
		metadata: {
			properties: {
				"RiskIssueCategory": {
					type: "string"
				},
				"Color": {
					type: "string"
				}

			}
		}
	});

});