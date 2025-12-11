sap.ui.define(["../../library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let MyArea = Control.extend("mis.common.controls.mobile.v1.MyArea", {

		metadata: {
			properties: {},
			aggregations: {
				content: {
					type: "sap.ui.core.Control",
					multiple: false
				},
				laneIcons: {
					type: "mis.common.controls.mobile.v1.LaneIcon",
					multiple: true
				}
			},
			events: {
				laneChange: {}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				// TODO: Add support for more/less than 4 LaneIcons via Overflow-menu or swipe

				let aLaneIcons = oControl.getLaneIcons();
				let oContent = oControl.getContent();
				// let sId = oControl.getId();
				// let iIconSize = 100 / aLaneIcons.length;

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misMobileMyArea");
				oRm.writeClasses();
				oRm.write(">");

				oRm.write("<section");
				oRm.addClass("misMobileMyAreaContent");
				oRm.writeClasses();
				//oRm.addStyle("height", "calc(100vh - " + iIconSize + "vw)");
				oRm.writeStyles();
				oRm.write(">");
				oRm.renderControl(oContent);
				oRm.write("</section>");

				oRm.write("<section");
				oRm.addClass("misMobileMyAreaIcons");
				oRm.writeClasses();
				//oRm.addStyle("height", iIconSize + "vw");
				oRm.writeStyles();
				oRm.write(">");


				aLaneIcons.forEach(function(oLaneIcon, i) {
					oRm.write("<div");
					oRm.writeElementData(oLaneIcon);
					//oRm.addStyle("width", iIconSize + "vw");
					//oRm.addStyle("height", iIconSize + "vw");
					//oRm.addStyle("line-height", iIconSize + "vw");
					//oRm.addStyle("font-size", (0.8 * iIconSize) + "vw");
					oRm.writeStyles();
					oRm.addClass(oLaneIcon.getActive() ? "active" : "");
					oRm.writeClasses();
					oRm.write(">");
					oRm.writeIcon(oLaneIcon.getIcon());
					oRm.write("</div>");
				});
				oRm.write("</section>");

				oRm.write("</div>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	MyArea.prototype.init = function() {

	};

	MyArea.prototype.activateLane = function(sViewName) {
		let oOldContent = this.getContent();
		let sCurrentView = oOldContent ? oOldContent.getViewName() : "";

		if (sViewName && sViewName !== sCurrentView) {
			let oNewContent = sap.ui.xmlview({
				viewName: sViewName,
				async: true
			});
			oNewContent.setBusy(true);
			this.setContent(oNewContent);
			if (oOldContent) {
				oOldContent.destroy();
			}

			oNewContent.loaded().then(function() {
				this.fireEvent("laneChange", {
					oldView: sCurrentView || "",
					newView: sViewName || ""
				});
				oNewContent.setBusy(false);
			}.bind(this)).catch(function(oError) {
				let oErrorText = new sap.m.Text({
					text: oError.message
				});
				oErrorText.addStyleClass("misError");
				this.setContent(oErrorText);
			}.bind(this));

			this.getLaneIcons().forEach(function(oLaneIcon) {
				oLaneIcon.setActive(oLaneIcon.getViewName() === sViewName);
			});
		}
	};



	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return MyArea;

});