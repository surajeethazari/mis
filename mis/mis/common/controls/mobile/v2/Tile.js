sap.ui.define(["../../library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Tile = Control.extend("mis.common.controls.mobile.v2.Tile", {

		metadata: {
			properties: {
				title: {
					type: "string",
					defaultValue: ""
				},
				icon: {
					type: "sap.ui.core.URI",
					defaultValue: "sap-icon://question-mark"
				},
				number: {
					type: "string",
					defaultValue: ""
				},
				text: {
					type: "string",
					defaultValue: ""
				},
				viewName: {
					type: "string",
					defaultValue: null
				},
				active: {
					type: "boolean",
					defaultValue: false
				}
			},
			events: {
				press: {}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.writeStyles();
				oRm.addClass("misTile");
				oRm.writeClasses();
				oRm.write(">");

				oRm.write("<section");
				oRm.addClass("misTileTitle");
				oRm.writeClasses();
				oRm.write(">");
				oRm.writeEscaped(oControl.getTitle());
				oRm.write("</section>");

				oRm.write("<div>");

				oRm.write("<div");
				oRm.addClass("misTileIconAndNumber");
				oRm.writeClasses();
				oRm.write(">");

				oRm.write("<section");
				oRm.addClass("misTileIcon");
				oRm.writeClasses();
				oRm.write(">");
				oRm.writeIcon(oControl.getIcon());
				oRm.write("</section>");

				if (oControl.getNumber()) {
					oRm.write("<section");
					oRm.addClass("misTileNumber");
					oRm.writeClasses();
					oRm.write(">");
					oRm.writeEscaped(oControl.getNumber());
					oRm.write("</section>");
				}

				oRm.write("</div>");

				oRm.write("<section");
				oRm.addClass("misTileText");
				oRm.writeClasses();
				oRm.write(">");
				oRm.writeEscaped(oControl.getText());
				oRm.write("</section>");


				oRm.write("</div>");

				oRm.write("</div>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Tile.prototype.init = function() {};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	Tile.prototype.onclick = function(oEvent) {
		this.fireEvent("press", {});

		let oParent = this.getParent();
		let sViewName = this.getViewName();
		if (oParent && sViewName) {
			oParent.activateTile(sViewName);
		}
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return Tile;

});