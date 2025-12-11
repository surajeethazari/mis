sap.ui.define(["./library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let SimpleFlex = Control.extend("mis.common.controls.SimpleFlex", {

		metadata: {
			properties: {
				vertical: {
					type: "boolean",
					defaultValue: false
				},
				height: {
					type: "string",
					defaultValue: "100%"
				},
				width: {
					type: "string",
					defaultValue: "100%"
				}
			},
			aggregations: {
				content: {
					type: "sap.ui.core.Control",
					multiple: true
				}
			},
			defaultAggregation: "content"
		},

		renderer: {

			render: function(oRm, oControl) {
				let sTooltip = oControl.getTooltip_AsString();
				let sHeight = oControl.getHeight();
				let sWidth = oControl.getWidth();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misSimpleFlex");
				oRm.writeClasses();
				if (sHeight) {
					oRm.addStyle("height", sHeight);
				}
				if (sWidth) {
					oRm.addStyle("width", sWidth);
				}
				oRm.addStyle("flex-direction", oControl.getVertical() ? "column" : "row");
				oRm.addStyle("justify-content", "space-around");
				oRm.writeStyles();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				oControl.getContent().forEach(oRm.renderControl.bind(oRm));

				oRm.write("</div>");

			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	SimpleFlex.prototype.init = function() {};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return SimpleFlex;

});