sap.ui.define(["sap/ui/core/Control"], function(Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Placeholder = Control.extend("mis.common.controls.Placeholder", {

		metadata: {
			properties: {}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misDevPlaceholder");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(" style=\"min-height: 750px; width: 100%; height: 100%;\" ");
				oRm.write(">");

				const sPictureUrl = sap.ui.resource("mis.common.controls.dev", "equinor-logo.png");
				oRm.write(
					"<img src=\"" + sPictureUrl + "\" style=\"opacity: 0; z-index: 0; position: relative;\" />"
				);
				oRm.write(
					"<span style=\"font-size: 5vh; position: relative; z-index: 1; display:block; text-align: center; text-shadow: 2px 2px 2px white; line-height: 500px;\">Not yet implemented</span>"
				);

				oRm.write("</div>");

			}
		}

	});

	Placeholder.prototype.init = function() {
		this._boundFrame = this._frame.bind(this);
	};

	Placeholder.prototype.onAfterRendering = function() {
		this.dom = this.getDomRef();

		this.img = this.dom.querySelector("img");
		if (this.img.complete) {
			this.startAnimation();
		} else {
			this.img.addEventListener("load", this.startAnimation.bind(this));
		}
	};

	Placeholder.prototype.onBeforeRendering = function() {
		this.stopAnimation();
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	Placeholder.prototype.startAnimation = function() {
		this._animating = true;

		this.img.style.opacity = "1";

		const w = this.img.width;
		const h = this.img.height;

		const fw = this.dom.offsetWidth;
		const fh = this.dom.offsetHeight;

		this._pos = {
			x: Math.round(Math.random() * (fw - w)),
			y: Math.round(Math.random() * (fh - h)),
			h: 0.5,
			w: 0.5,
			f: 0.5
		};

		this.img.style.left = this._pos.x + "px";
		this.img.style.top = this._pos.y + "px";

		this._frame(Date.now());

	};

	Placeholder.prototype.stopAnimation = function() {
		this._animating = false;
	};

	Placeholder.prototype._frame = function(timestamp) {
		const w = this.img.width;
		const h = this.img.height;

		const fw = this.dom.offsetWidth;
		const fh = this.dom.offsetHeight;

		if (this._pos.x + w >= fw) {
			this._pos.w = -this._pos.f;
		} else if (this._pos.x <= 0) {
			this._pos.w = this._pos.f;
		}
		if (this._pos.y + h >= fh) {
			this._pos.h = -this._pos.f;
		} else if (this._pos.y <= 0) {
			this._pos.h = this._pos.f;
		}

		this._pos.x += this._pos.w;
		this._pos.y += this._pos.h;

		this.img.style.left = this._pos.x + "px";
		this.img.style.top = this._pos.y + "px";

		if (this._animating) {
			// window.setTimeout(window.requestAnimationFrame.bind(window, this._boundFrame), 20);
			window.requestAnimationFrame(this._boundFrame);
		} else {
			this.img.style.opacity = "0";
		}
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return Placeholder;

});