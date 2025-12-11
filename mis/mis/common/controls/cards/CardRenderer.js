sap.ui.define(["./library", "./utils/Utils"], function(library, Utils) {
	"use strict";

	// let bUseFlex = sap.ui.Device.browser.msie || (sap.ui.Device.browser.edge && sap.ui.Device.browser.version < 17);

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let CardRenderer = Utils.extend({}, "mis.common.controls.cards.CardRenderer", {

		render: function(oRm, oControl) {
			let sTooltip = oControl.getTooltip_AsString();

			oRm.write("<div");
			oRm.writeControlData(oControl);

			if (sTooltip) {
				oRm.write(" title=\"");
				oRm.writeEscaped(sTooltip);
				oRm.write("\"");
			}

			oRm.addClass("misCard");

			let mSize = oControl.calculateStyles();
			mSize.classes.forEach(oRm.addClass.bind(oRm));
			for (let sStyle in mSize.styles) {
				if (mSize.styles.hasOwnProperty(sStyle)) {
					oRm.addStyle(sStyle, mSize.styles[sStyle]);
				}
			}

			oRm.writeStyles();
			oRm.writeClasses();
			oRm.write(">");

			this.renderContent(oRm, oControl);


			oRm.write("</div>");
		},

		// Overwrite in extended renderer
		renderContent: function(oRm, oControl) {
			oControl.getContent().forEach(oRm.renderControl.bind(oRm));
		}
	});

	return CardRenderer;

});