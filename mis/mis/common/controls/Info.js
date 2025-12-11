sap.ui.define(["./library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Info = Control.extend("mis.common.controls.Info", {

		metadata: {
			properties: {
				text: {
					type: "string",
					defaultValue: null
				},
				icon: {
					type: "string",
					defaultValue: null
				},
				color: {
					type: "string",
					defaultValue: null
				},
				iconColor: {
					type: "string",
					defaultValue: null
				},
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sText = oControl.getText();
				let sIcon = oControl.getIcon();
				let sColor = oControl.getColor();
				let sTooltip = oControl.getTooltip_AsString();
				let sIconColor = oControl.getIconColor();

				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misInfo");
				oRm.writeClasses();
				if (sColor) {
					oRm.addStyle("color", sColor);
					oRm.writeStyles();
				}
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");


				if (sIcon) {
					if (sIconColor) {
						oRm.writeIcon(sIcon, ["misInfoIcon", "misRiskTrendIcon" + sText]);
					} else {
						oRm.writeIcon(sIcon, "misInfoIcon");
					}
					/*	oRm.writeIcon(sIcon, sIconColor ? {
							style: "color: " + sIconColor
						} : "misInfoIcon");*/

					oRm.write(" ");
				}

				/*if (sIcon) {
					oRm.writeIcon(sIcon, {
						style: "color: " + sIconColor
					});
					oRm.write(" ");
				}*/




				if (sText) {
					oRm.writeEscaped(sText);
				}

				oRm.write("</span>");

			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Info.prototype.init = function() {};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return Info;

});