sap.ui.define(["./library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const Panel = Control.extend("mis.common.controls.Panel", {

		metadata: {
			properties: {
				headerText: {
					type: "string",
					defaultValue: ""
				},
				expanded: {
					type: "boolean",
					defaultValue: true
				}
			},
			aggregations: {
				prefixContent: {
					type: "sap.ui.core.Control",
					multiple: true
				},
				content: {
					type: "sap.ui.core.Control",
					multiple: true
				}
			},
			defaultAggregation: "content"
		},

		renderer: function(oRm, oControl) {
			let sHeaderText = oControl.getHeaderText();
			let bExpanded = oControl.getExpanded();
			let sTooltip = oControl.getTooltip_AsString();

			oRm.write("<div");
			oRm.writeControlData(oControl);
			oRm.addClass("misPanel");
			oRm.addClass(bExpanded ? "misPanelExpanded" : "misPanelCollapsed");
			oRm.writeClasses();
			if (sTooltip) {
				oRm.writeAttributeEscaped("title", sTooltip);
			}
			oRm.writeAttribute("tabindex", "-1");
			oRm.write(">");

			oRm.write("<div class=\"misPanelButton\">");
			oRm.write("</div>");

			oRm.write("<div class=\"misPanelTitle\">");
			oRm.writeEscaped(sHeaderText);
			oRm.write("</div>");

			oRm.write("<div class=\"misPanelContent\">");
			oControl.getPrefixContent().forEach(oRm.renderControl.bind(oRm));
			oControl.getContent().forEach(oRm.renderControl.bind(oRm));
			oRm.write("</div>");

			oRm.write("</div>");
		}
	});


	Panel.prototype.onAfterRendering = function() {
		const oDom = this.getDomRef();
		this._buttonDom = oDom.querySelector(".misPanelButton");

		oDom.style.height = this.getExpanded() ? "auto" : "32px";

		oDom.addEventListener("transitionend", function() {
			if (this.getExpanded()) {
				oDom.style.height = "auto";
			}
		}.bind(this));
	};

	Panel.prototype.onclick = function(oEvent) {
		if (oEvent.target === this._buttonDom) {
			this.setExpanded(!this.getExpanded());
		}

		this._expandHeight();
	};

	Panel.prototype._expandHeight = function() {
		const oDom = this.getDomRef();
		if (!oDom || !this.getExpanded()) {
			return;
		}
		const oContent = oDom.querySelector(".misPanelContent");

		oContent.style.height = "auto";
		oDom.style.height = "auto";

	};


	Panel.prototype.setExpanded = function(bExpanded) {
		const oDom = this.getDomRef();
		if (oDom) {
			if (bExpanded) {
				oDom.classList.add("misPanelExpanded");
				oDom.classList.remove("misPanelCollapsed");
				this._expandHeight();
			} else {
				oDom.classList.add("misPanelCollapsed");
				oDom.classList.remove("misPanelExpanded");
				oDom.style.height = oDom.scrollHeight + "px";
				window.setTimeout(function() {
					window.requestAnimationFrame(function() {
						oDom.style.height = "32px";
					});
				});
			}
		}
		this.setProperty("expanded", bExpanded, true);
	};

	return Panel;

});