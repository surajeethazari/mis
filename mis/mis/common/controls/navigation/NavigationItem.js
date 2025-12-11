sap.ui.define([
	"../library", "sap/ui/core/Control",
], function(
	library, Control
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const NavigationItem = Control.extend("mis.common.controls.navigation.NavigationItem", {

		metadata: {
			properties: {
				target: {
					type: "string",
					defaultValue: null
				},
				noNavigation: {
					type: "boolean",
					defaultValue: false
				},
				noActivation: {
					type: "boolean",
					defaultValue: false
				},
				active: {
					type: "boolean",
					defaultValue: false
				},
				selected: {
					type: "boolean",
					defaultValue: false
				},
				enabled: {
					type: "boolean",
					defaultValue: true
				}
			},
			aggregations: {
				content: {
					type: "sap.ui.core.Control",
					multiple: false
				},
				contentExpanded: {
					type: "sap.ui.core.Control",
					multiple: false
				}
			},
			events: {
				press: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				const sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misNavigationItem");
				if (oControl.getActive()) {
					oRm.addClass("misActive");
				}
				if (oControl.getSelected()) {
					oRm.addClass("misSelected");
				}
				if (!oControl.getEnabled()) {
					oRm.addClass("misDisabled");
				}
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.writeAttribute("tabindex", oControl.getNoActivation() ? "-1" : "0");
				oRm.write(">");


				oRm.write("<div class=\"misCollapsedContent\">");
				oRm.renderControl(oControl.getContent());
				oRm.write("</div>");
				oRm.write("<div class=\"misExpandedContent\">");
				oRm.renderControl(oControl.getContentExpanded());
				oRm.write("</div>");

				oRm.write("</div>");
			}
		}

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	NavigationItem.prototype.init = function() {};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	NavigationItem.prototype.setSelected = function(bSelected) {
		const oDom = this.getDomRef();
		let bSupressInvalidate = false;
		if (oDom) {
			oDom.classList.toggle("misSelected", bSelected);
			bSupressInvalidate = true;
		}
		return this.setProperty("selected", bSelected, bSupressInvalidate);
	};

	NavigationItem.prototype.setEnabled = function(bEnabled) {
		const oDom = this.getDomRef();
		let bSupressInvalidate = false;
		if (oDom) {
			oDom.classList.toggle("misEnabled", bEnabled);
			bSupressInvalidate = true;
		}
		return this.setProperty("enabled", bEnabled, bSupressInvalidate);
	};

	NavigationItem.prototype.setActive = function(bActive) {
		const oDom = this.getDomRef();
		let bSupressInvalidate = false;
		if (oDom) {
			oDom.classList.toggle("misActive", bActive);
			bSupressInvalidate = true;
		}
		return this.setProperty("active", bActive, bSupressInvalidate);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	NavigationItem.prototype.onclick = function() {
		if (this.getEnabled()) {
			const oParent = this.getParent();
			if (oParent instanceof NavigationItem) {
				// This is an item in a submenu
				oParent.fireEvent("press", {
					target: this.getTarget(),
					item: this
				});
			} else {
				this.fireEvent("press", {
					target: this.getTarget(),
					item: this
				});
			}
		}
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return NavigationItem;

});