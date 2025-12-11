sap.ui.define(["./library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Container = Control.extend("mis.common.controls.Container", {
		metadata: {
			properties: {
				width: {
					type: "string", // "sap.ui.core.CSSSize" does not currently support "vh" and "vw"
					defaultValue: "100%"
				},
				height: {
					type: "string", // "sap.ui.core.CSSSize" does not currently support "vh" and "vw"
					defaultValue: "100%"
				},
				display: {
					type: "string",
					defaultValue: "flex"
				},
				alignItems: {
					type: "string",
					defaultValue: "center"
				},
				backgroundColor: {
					type: "string",
					defaultValue: ""
				},
				padding: {
					type: "string",
					defaultValue: ""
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
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misContainer");
				oRm.writeClasses();

				let sWidth = oControl.getWidth();
				if (sWidth) {
					oRm.addStyle("width", oControl.getWidth());
				}
				let sHeight = oControl.getHeight();
				if (sHeight) {
					oRm.addStyle("height", oControl.getHeight());
				}
				if (oControl.getBackgroundColor()) {
					oRm.addStyle("background-color", oControl.getBackgroundColor());
				}
				if (oControl.getPadding()) {
					oRm.addStyle("padding", oControl.getPadding());
				}
				oRm.writeStyles();

				oRm.write(">");

				oRm.write("<span id=\"" + oControl.getId() + "-focus\" tabindex=\"0\"></span>");

				let aContent = oControl.getContent();
				aContent.forEach(function(oContent) {
					oRm.renderControl(oContent);
				});

				oRm.write("</div>");
			}
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return Container;

});