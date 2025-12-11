sap.ui.define([
	"../library", "./NavigationItem", "sap/m/Image"
], function(
	library, NavigationItem, Image
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const HomeItem = NavigationItem.extend("mis.common.controls.navigation.HomeItem", {

		metadata: {
			properties: {},
			aggregations: {

			},
			defaultAggregation: "expand"
		},

		renderer: {
			render: function(oRm, oControl) {
				const sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misNavigationItem");
				oRm.addClass("misHomeItem");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.writeStyles();
				oRm.write(">");

				oRm.write("<div class=\"misCollapsedContent\">");
				oRm.writeIcon("sap-icon://slim-arrow-right", [], {
					id: oControl.getId() + "-arrow"
				});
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

	HomeItem.prototype.init = function() {
		NavigationItem.prototype.init.apply(this, arguments);
		this.setNoActivation(true);
		this.addStyleClass("misHomeItem");
		this.setContent(new Image({
			src: {
				path: "img>/img/$$THEME$$/mini-logo.png"
			}
		}));
		this.setContentExpanded(new Image({
			src: {
				path: "img>/img/$$THEME$$/logo.png"
			}
		}));
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	HomeItem.prototype.onclick = function(oEvent) {
		if (oEvent.target === this.getDomRef("arrow")) {
			const oParent = this.getParent();
			if (oParent) {
				oParent.setExpanded(true);
			}
		} else {
			NavigationItem.prototype.onclick.apply(this, arguments);
		}
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return HomeItem;

});