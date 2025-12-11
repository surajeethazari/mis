sap.ui.define(["./library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let HideableContent = Control.extend("mis.common.controls.HideableContent", {

		metadata: {
			aggregations: {
				content: {
					type: "sap.ui.core.Control",
					multiple: "true",
					singularName: "content"
				}
			},
			properties: {
				hidden: {
					type: "boolean",
					defaultValue: false
				}
			},
			defaultAggregation: "content"
		},

		renderer: {

			render: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misHideableContent");
				oRm.writeClasses();
				if (oControl.getHidden()) {
					oRm.addStyle("height", "0");
				}
				oRm.writeStyles();
				oRm.write(">");

				let aContent = oControl.getContent();
				for (let i = 0; i < aContent.length; i++) {
					oRm.renderControl(aContent[i]);
				}

				oRm.write("</div>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	HideableContent.prototype.init = function() {};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	HideableContent.prototype.setHidden = function(bHidden) {
		let oDom = this.getDomRef();
		if (oDom) {
			oDom.style.height = bHidden ? "0" : "";
		}
		return this.setProperty("hidden", bHidden, true);
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return HideableContent;

});