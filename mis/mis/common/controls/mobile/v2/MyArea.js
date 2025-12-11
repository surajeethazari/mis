sap.ui.define(["../../library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let MyArea = Control.extend("mis.common.controls.mobile.v2.MyArea", {

		metadata: {
			properties: {},
			aggregations: {
				content: {
					type: "sap.ui.core.Control",
					multiple: false
				},
				tiles: {
					type: "mis.common.controls.mobile.v2.Tile",
					multiple: true
				}
			},
			events: {
				change: {}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let oContent = oControl.getContent();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misMobileMyArea");
				oRm.addClass(oContent ? "misContentActive" : "misOverviewActive");
				oRm.writeClasses();
				oRm.write(">");

				oRm.write("<header");
				oRm.addClass("misMobileMyAreaHeader");
				oRm.writeClasses();
				oRm.write(">");

				// TODO: Menu with tile entries
				oRm.write("MyArea");

				oRm.write("</header>");


				if (oContent) {
					oRm.write("<section");
					oRm.addClass("misMobileMyAreaContent");
					oRm.writeClasses();
					oRm.write(">");

					oRm.renderControl(oContent);

					oRm.write("</section>");
				} else {
					oRm.write("<section");
					oRm.addClass("misMobileMyAreaOverview");
					oRm.writeClasses();
					oRm.write(">");

					let aTiles = oControl.getTiles();
					aTiles.forEach(oRm.renderControl.bind(oRm));

					oRm.write("</section>");
				}

				oRm.write("</div>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	MyArea.prototype.init = function() {

	};

	MyArea.prototype.activateTile = function(sViewName) {
		let oOldContent = this.getContent();
		let sCurrentView = oOldContent ? oOldContent.getViewName() : "";

		if (!sViewName) {
			this.setContent(null);
			if (oOldContent) {
				this.fireEvent("change", {
					oldView: sCurrentView || "",
					newView: ""
				});
			}
		} else if (sViewName && sViewName !== sCurrentView) {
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
				this.fireEvent("change", {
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

			this.getTiles().forEach(function(oTile) {
				oTile.setActive(oTile.getViewName() === sViewName);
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