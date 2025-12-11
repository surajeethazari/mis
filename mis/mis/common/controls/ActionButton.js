sap.ui.define(["./library", "sap/m/Button", "sap/ui/core/Popup"], function(library, Button, Popup) {
	"use strict";


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/** Argh: Need to extend Button so it can be used in m.Dialog's button aggregation :-( **/

	let ActionButton = Button.extend("mis.common.controls.ActionButton", {

		metadata: {
			properties: {
				enabled: {
					type: "boolean",
					defaultValue: true
				},
				text: {
					type: "string",
					defaultValue: null
				},
				timeout: {
					type: "int",
					defaultValue: 3000
				},
				notificationTimeout: {
					type: "int",
					defaultValue: 3000
				},
				showIcons: {
					type: "boolean",
					defaultValue: false
				},
				icon: {
					type: "sap.ui.core.URI",
					defaultValue: null
				},
				popupPosition: {
					type: "sap.ui.core.Popup.Dock",
					defaultValue: Popup.Dock.CenterBottom
				}

			},
			events: {
				press: {}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sText = oControl.getText();
				let sTooltip = oControl.getTooltip_AsString();

				oRm.write("<button");
				oRm.writeControlData(oControl);
				oRm.addClass("misActionButton");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				if (!oControl.getEnabled()) {
					oRm.writeAttribute("disabled", "disabled");
				}
				oRm.write(">");

				if (oControl.getIcon()) {
					oRm.writeIcon(oControl.getIcon(), ["misActionButtonSingleIcon"], {
						id: oControl.getId() + "-singleIconicon"
					});
				}

				if (sText) {
					oRm.writeEscaped(sText);
				}

				if (oControl.getShowIcons()) {
					oRm.writeIcon("sap-icon://overflow", ["misActionIcon", "misActionIconNone"], {
						id: oControl.getId() + "-iconNone"
					});
					oRm.writeIcon("sap-icon://accept", ["misActionIcon", "misActionIconSuccess"], {
						id: oControl.getId() + "-iconSuccess"
					});
					oRm.writeIcon("sap-icon://decline", ["misActionIcon", "misActionIconFailure"], {
						id: oControl.getId() + "-iconFailure"
					});
				}

				oRm.write("</button>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ActionButton.prototype.init = function() {
		this._statusTimeout = null;
		this._animationTimout = null;
		this._status = 0;
		this._statusMessage = null;
		this._oPopup = null;
	};

	ActionButton.prototype.exit = function() {
		if (this._oPopup) {
			this._oPopup.destroy();
		}
	};

	ActionButton.prototype.onAfterRendering = function() {
		if (this.getShowIcons()) {
			this.getDomRef("iconNone").style.display = "inline-block";
			this.getDomRef("iconSuccess").style.display = "none";
			this.getDomRef("iconFailure").style.display = "none";
		}

		clearTimeout(this._animationTimout);
		this._animationTimout = setTimeout(this._showStatus.bind(this), 0);
	};




	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	ActionButton.prototype.onSuccess = function(sMessage) {
		this._status = 1;
		this._statusMessage = sMessage;
		clearTimeout(this._statusTimeout);
		this._showStatus();
	};

	ActionButton.prototype.onFailure = function(sMessage) {
		this._status = -1;
		this._statusMessage = sMessage;
		clearTimeout(this._statusTimeout);
		this._showStatus();
	};

	ActionButton.prototype.onReset = function() {
		this._status = 0;
		this._statusMessage = null;
		clearTimeout(this._statusTimeout);
	};

	ActionButton.prototype.resetTimeout = function(iMilliseconds) {
		let iTimeout = iMilliseconds === undefined ? this.getTimeout() : iMilliseconds;
		clearTimeout(this._statusTimeout);
		/* eslint-disable sap-timeout-usage */
		this._statusTimeout = setTimeout(this._onTimeout.bind(this), iTimeout);
		/* eslint-enable sap-timeout-usage */
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////


	ActionButton.prototype.onclick = function() {
		if (!this.getEnabled()) {
			return;
		}

		this.resetTimeout();
		this.firePress(true);
	};

	ActionButton.prototype.firePress = function(bReally) {
		if (bReally !== true) {
			// Evil hack. Since we had to extend sap.m.Button, we now have it fire a press-event on touches as well.
			// We just ignore everything that does not provide true as first argument to this method
			return;
		}

		this.fireEvent("press", {
			actionStatus: {
				reportSuccess: this.onSuccess.bind(this),
				reportFailure: this.onFailure.bind(this),
				reset: this.onReset.bind(this),
				resetTimeout: this.resetTimeout.bind(this)
			}
		});
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	ActionButton.prototype._onTimeout = function() {
		this.onFailure("The operation timed out");
	};


	ActionButton.prototype._showStatus = function() {
		if (this._status === 0) {
			// Do nothing;
			return;
		}

		if (!this.getDomRef()) {
			// Try again after rendering
			return;
		}

		this._startAnimation();
	};



	ActionButton.prototype._showPopup = function(sMessage, oOpenBy) {
		if (!this._oPopup) {
			/* eslint-disable sap-no-element-creation */
			let oPopupDom = document.createElement("div");
			/* eslint-enable sap-no-element-creation */
			oPopupDom.classList.add("misActionButtonPopup");
			if (this._status > 0) {
				oPopupDom.classList.add("misSuccess");
			} else {
				oPopupDom.classList.add("misFailure");
			}

			this._oPopup = new Popup(oPopupDom, false, true, false);
		}

		this._oPopup.getContent().textContent = sMessage;

		// Dertermine the Popup's at from my
		let sMy = this.getPopupPosition();
		let aMy = sMy.split(" ");
		let aAt = Popup.Dock.CenterTop.split(" ");
		if (aMy[0] === "begin") {
			aAt[0] = "end";
		} else if (aMy[0] === "end") {
			aAt[0] = "begin";
		} else if (aMy[0] === "right") {
			aAt[0] = "left";
		} else if (aMy[0] === "left") {
			aAt[0] = "right";
		} else if (aMy[0] === "center") {
			aAt[0] = "center";
		}

		if (aMy[1] === "top") {
			aAt[1] = "bottom";
		} else if (aMy[1] === "bottom") {
			aAt[1] = "top";
		} else if (aMy[1] === "center") {
			aAt[1] = "center";
		}

		this._oPopup.open(500, sMy, aAt.join(" "), oOpenBy, "0 -8");

	};

	ActionButton.prototype._hidePopup = function() {
		if (this._oPopup) {
			this._oPopup.close();
		}
	};

	ActionButton.prototype._startAnimation = function() {
		let oDom = this.getDomRef();
		let sMessage = this._statusMessage;
		this._statusMessage = null;

		if (this.getShowIcons()) {
			let oIconNone = this.getDomRef("iconNone");
			let oIconSuccess = this.getDomRef("iconSuccess");
			let oIconFailure = this.getDomRef("iconFailure");

			oIconNone.style.display = "none";
			oIconSuccess.style.display = this._status > 0 ? "inline-block" : "none";
			oIconFailure.style.display = this._status > 0 ? "none" : "inline-block";
		}
		oDom.classList.remove("misSuccess");
		oDom.classList.remove("misFailure");
		this._forceRepaint = getComputedStyle(oDom).height;
		delete this._forceRepaint;


		if (this._status > 0) {
			oDom.classList.add("misSuccess");
		} else {
			oDom.classList.add("misFailure");
		}

		if (sMessage) {
			this._showPopup(sMessage, oDom);
		}

		this._status = 0;

		/* eslint-disable sap-timeout-usage */
		setTimeout(function() {
			/* eslint-enable sap-timeout-usage */
			// Go back to normal
			oDom.classList.remove("misSuccess");
			oDom.classList.remove("misFailure");
			if (sMessage) {
				this._hidePopup();
			}
		}.bind(this), this.getNotificationTimeout());
	};

	return ActionButton;

});