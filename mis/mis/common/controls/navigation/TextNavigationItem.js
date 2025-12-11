sap.ui.define([
	"../library", "./NavigationItem", "sap/ui/core/Icon", "sap/m/Text"
], function(
	library, NavigationItem, Icon, Text
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const TextNavigationItem = NavigationItem.extend("mis.common.controls.navigation.TextNavigationItem", {

		metadata: {
			properties: {
				text: {
					type: "string",
					defaultValue: null
				}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				const sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misNavigationItem");
				oRm.addClass("misTextNavigationItem");
				if (!oControl.getEnabled()) {
					oRm.addClass("misDisabled");
				}
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				oRm.writeEscaped(oControl.getText());

				oRm.write("</div>");
			}
		}
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	TextNavigationItem.prototype.init = function() {
		NavigationItem.prototype.init.apply(this, arguments);
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return TextNavigationItem;

});