sap.ui.define(["./library", "sap/ui/core/Item"], function(library, Item) {
	"use strict";

	let ChartLegendItem = Item.extend("mis.common.controls.ChartLegendItem", {
		metadata: {
			properties: {
				icon: {
					type: "string",
					defaultValue: null
				},
				visible: {
					type: "boolean",
					defaultValue: true
				}
			}
		}
	});

	return ChartLegendItem;

});