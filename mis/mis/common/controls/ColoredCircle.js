sap.ui.define(["./library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let ColoredCircle = Control.extend("mis.common.controls.ColoredCircle", {

		metadata: {
			properties: {
				size: {
					type: "sap.ui.core.CSSSize",
					group: "Dimension",
					defaultValue: null
				},
				color: {
					type: "string",
					group: "Appearance",
					defaultValue: null
				},
				secondColor: {
					type: "string",
					group: "Appearance",
					defaultValue: null
				},
				splitOrientation: {
					type: "sap.ui.core.Orientation",
					group: "Appearance",
					defaultValue: sap.ui.core.Orientation.Vertical
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sSize = oControl.getSize();
				let sColor = oControl.getColor();
				let sSecondColor = oControl.getSecondColor();
				let sSplitOrientation = oControl.getSplitOrientation();
				let sTooltip = oControl.getTooltip_AsString();

				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.writeClasses();

				oRm.addStyle("display", "inline-block");
				oRm.addStyle("border-radius", "50%");

				if (sSize) {
					oRm.addStyle("height", sSize);
					oRm.addStyle("width", sSize);
					oRm.addStyle("line-height", sSize);
				}

				//Has just first color
				if (sColor && !sSecondColor) {
					oRm.addStyle("background-color", sColor);
				}

				//Has just second color
				if (!sColor && sSecondColor) {
					oRm.addStyle("background-color", sSecondColor);
				}

				//Has both colors
				if (sColor && sSecondColor) {
					let sColorStop1 = jQuery.sap.encodeHTML(sColor) + " 0%, " + jQuery.sap.encodeHTML(sColor) + " 49%";
					let sColorStop2 = jQuery.sap.encodeHTML(sSecondColor) + " 51%, " + jQuery.sap.encodeHTML(
						sSecondColor) + " 100%";

					let sOrientationTransformation = "";
					if (sSplitOrientation === sap.ui.core.Orientation.Vertical) {
						sOrientationTransformation = "90deg, ";
					}

					let sBackgroundStyle = "linear-gradient(" + sOrientationTransformation + sColorStop1 + ", " +
						sColorStop2 + ")";
					oRm.addStyle("background", sBackgroundStyle);
				}

				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}

				oRm.writeClasses();
				oRm.writeStyles();

				oRm.write(">");
				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ColoredCircle.prototype.init = function() {};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return ColoredCircle;

});