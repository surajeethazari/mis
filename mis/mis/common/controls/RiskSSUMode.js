sap.ui.define(["sap/ui/core/Element"], function(Element) {
	"use strict";

	return Element.extend("mis.common.controls.RiskSSUMode", {
		metadata: {
			properties: {
				FullDisplay: {
					type: "boolean"
				},
				showPopups: {
					type: "boolean",
					defaultValue: true
				}
			}
		}
	});

});