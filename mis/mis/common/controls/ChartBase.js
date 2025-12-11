sap.ui.define([
	"./library", "sap/ui/core/Control", "sap/ui/core/Popup", "sap/base/Log", "sap/ui/model/json/JSONModel", "mis/common/models/EmptyModel"

], function(
	library, Control, Popup, Log, JSONModel, EmptyModel
) {
	"use strict";

	let oEmptyModel = new EmptyModel();

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let ChartBase = Control.extend("mis.common.controls.ChartBase", {

		metadata: {
			properties: {
				// Styles
				width: {
					type: "string", // "sap.ui.core.CSSSize" does not currently support "vh" and "vw"
					defaultValue: "100%"
				},
				height: {
					type: "string", // "sap.ui.core.CSSSize" does not currently support "vh" and "vw"
					defaultValue: "100%"
				}
			},
			aggregations: {
				bubblePopup: {
					type: "sap.ui.core.Control",
					multiple: false
				}
			}
		},

		renderer: {
			render: function() {
				Log.error("ChartBase cannot be rendered on its own");
			}
		}
	});

	/////////////////////////////////////////////// Overrides //////////////////////////////////////////////

	ChartBase.prototype.bindAggregation = function(sName, mOptions) {
		Control.prototype.bindAggregation.apply(this, arguments);
		if (sName === "items" && this.getBinding("items")) {
			this.setBusy(true);
			this.getBinding("items").attachEventOnce("dataReceived", this.setBusy.bind(this, false, undefined));
		} else if (sName === "TRMitems" && this.getBinding("TRMitems")) {
			this.setBusy(true);
			this.getBinding("TRMitems").attachEventOnce("dataReceived", this.setBusy.bind(this, false, undefined));
		}
		return this;
	};


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////////// Aggregation Mutators /////////////////////////////////////////////

	ChartBase.prototype.setBubblePopup = function(oContent) {
		// Prevent requests from list bindings
		oContent.setModel(oEmptyModel);
		this.setAggregation("bubblePopup", oContent, true);
		this._showPopups = !!this.getAggregation("bubblePopup");
		this.onPopupChanged();
		return this;
	};

	ChartBase.prototype.onPopupChanged = function() {
		this._itemsAggregationChanged();
	};


	ChartBase.prototype.destroyBubblePopup = function() {
		this.destroyAggregation("bubblePopup", true);
		this._showPopups = false;
		this.onPopupChanged();
		return this;
	};

	ChartBase.prototype.removeCanvas = function() {
		if (this._canvas) {
			if (this._canvas.parentElement) {
				this._canvas.parentElement.removeChild(this._canvas);
			}
			delete this._canvas;
		}
	};

	ChartBase.prototype.drawOnCanvas = function(fAspectRatio) {
		if (!this._oChart) {
			return;
		}
		this._oChart.style.display = "block";
		if (!this._canvas) {
			/* eslint-disable sap-no-element-creation */
			this._canvas = document.createElement("canvas");
			this._image = new Image();
			this._image.style.display = "none";
			/* eslint-enable sap-no-element-creation */
		} else if (this._canvas.parentElement) {
			this._canvas.parentElement.removeChild(this._canvas);
		}

		let iDomWidth = this.getDomRef().offsetWidth;
		let iDomHeight = (iDomWidth * fAspectRatio).toFixed(0);
		// High width and height values in order to generate print quality
		let iWidth = iDomWidth * 2;
		let iHeight = iDomHeight * 2;

		this._canvas.width = iWidth;
		this._canvas.height = iHeight;
		// this._canvas.style.width = iDomWidth + "px";
		// this._canvas.style.height = iDomHeight + "px";
		this._canvas.style.maxHeight = "90vh";
		this._canvas.style.maxWidth = "90vw";
		this._image.style.maxHeight = "90vh";
		this._image.style.maxWidth = "90vw";

		let oImg = new Image();
		oImg.onload = function() {
			if (oImg.complete) {
				// setTimeout needed to mitigate IEs "Unexpected call to method or property access" error
				clearTimeout(this._canvasRenderTimeout);
				this._canvasRenderTimeout = setTimeout(function() {
					let oCtx = this._canvas.getContext("2d");
					oCtx.webkitImageSmoothingEnabled = false;
					oCtx.mozImageSmoothingEnabled = false;
					oCtx.msImageSmoothingEnabled = false;
					oCtx.imageSmoothingEnabled = false;
					oCtx.clearRect(0, 0, iWidth, iHeight);

					oCtx.drawImage(oImg, 0, 0, iWidth, iHeight);

					/* eslint-disable sap-no-dom-insertion */
					this.getDomRef().appendChild(this._canvas);
					// this._image.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
					// this._image.src = this._canvas.toDataURL("image/png");
					// this.getDomRef().appendChild(this._image);

					this._oChart.style.display = "none";
					this._oChart.style.userSelect = "none";

					try {
						this._image.src = this._canvas.toDataURL("image/png");
						this._image.style.display = "block";
						this.getDomRef().appendChild(this._image);
						this._canvas.style.display = "none";
						this.getDomRef().removeChild(this._canvas);

						/* eslint-disable sap-no-inner-html-access, sap-no-dom-access */
						let elHtml = document.documentElement.innerHTML;
						let oLink = document.getElementById("wordDownload");
						/* eslint-enable sap-no-inner-html-access, sap-no-dom-access */
						oLink.setAttribute("download", "export.doc");
						oLink.setAttribute("href", "data:text/doc;charset=utf-8," + encodeURIComponent(elHtml));
					} catch (ex) {
						// Ignore for IE
					}

					/* eslint-enable sap-no-dom-insertion */

				}.bind(this), 0);
			}
		}.bind(this);


		let mStyles = window.getComputedStyle(this._oChart);
		let oClonedChart = this._oChart.cloneNode(true);
		oClonedChart.style.fontFamily = mStyles.fontFamily;
		oClonedChart.style.fontSize = mStyles.fontSize;
		oClonedChart.style.display = "block";
		oClonedChart.style.width = iWidth + "px";
		oClonedChart.style.height = iHeight + "px";
		let sSvg = new XMLSerializer().serializeToString(oClonedChart);
		let sUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(sSvg);

		oImg.src = sUrl;
	};



	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	ChartBase.prototype.toggleFullscreen = function() {
		if (this.hasListeners("press")) {
			// Do not enter fullscreen mode when another action is supposed to be taken on click
			return;
		}
		let oChart = this.getDomRef();
		let oFullScreenElement = document.fullscreenElement || document.webkitFullscreenElement || document
			.mozFullScreenElement || document.msFullscreenElement;
		let fnExitFullScreen = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen ||
			document.msExitFullscreen;
		let fnRequestFullScreen = oChart.requestFullscreen || oChart.webkitRequestFullscreen || oChart.mozRequestFullScreen ||
			oChart.msRequestFullscreen;
		if (oFullScreenElement) {
			oChart.style.backgroundColor = "";
			fnExitFullScreen.call(document);
		} else {
			oChart.style.backgroundColor = "rgb(250, 250, 250)";
			fnRequestFullScreen.call(oChart);
		}
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	ChartBase.prototype.onPopupChanged = function() {
		// Overwrite me in child class
		this.invalidate();
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	ChartBase.prototype._getPopupInstance = function() {
		if (!this._oPopup) {
			this._oPopupModel = new JSONModel();

			this._oBubbleContent = this.getBubblePopup().clone();

			// Make sure the Popup is not closed just because the mouse briefly left
			// the bubble before getting to the popup
			this._oBubbleContent.addDelegate({
				onAfterRendering: function() {
					this._oBubbleContent.getDomRef().addEventListener("mouseover", function() {
						clearTimeout(this._closePopupTimeout);
					}.bind(this));
				}.bind(this)
			});

			this._oBubbleContent.setModel(this._oPopupModel);
			this._oBubbleContent.setModel(this.getModel("i18n"), "i18n");

			this._oBubbleContent.bindObject("/");
			this._oPopup = new Popup(this._oBubbleContent, false, true, true);
			this._oPopup.setInitialFocusId(this._oBubbleContent.getId() + "-focus");
		}

		return this._oPopup;
	};


	ChartBase.prototype.toggleBubblePopup = function(mBubble) {
		if (!this._showPopups) {
			return;
		}

		let oPopup = this._getPopupInstance();
		clearTimeout(this._closePopupTimeout);
		if (!mBubble) {
			/* eslint-disable sap-timeout-usage */
			this._closePopupTimeout = setTimeout(function() {
				// Close popup when event is coming from the chart itself, not a bubble
				this._getPopupInstance().close(250);
			}.bind(this), 500);
			/* eslint-enable sap-timeout-usage */
			return;
		} else {
			// When he event is coming from a bubble, do not fire it on the chart
			d3.event.stopPropagation();

			let oTarget = d3.event.currentTarget;
			if (oTarget.nodeName.toLowerCase() === "text") {
				oTarget = oTarget.previousElementSibling;
			}

			oPopup.getContent().getModel().setData(mBubble);

			let fnOpenPopup = oPopup.open.bind(oPopup, 0, Popup.Dock.CenterBottom, Popup.Dock.CenterTop, oTarget, undefined,
				undefined, undefined);
			switch (oPopup.getOpenState()) {
				case sap.ui.core.OpenState.CLOSED:
					fnOpenPopup();
					break;
				case sap.ui.core.OpenState.CLOSING:
					oPopup.attachEventOnce("closed", fnOpenPopup);
					break;
				case sap.ui.core.OpenState.OPEN:
				case sap.ui.core.OpenState.OPENING:
					oPopup.setPosition(Popup.Dock.CenterBottom, Popup.Dock.CenterTop, oTarget);
					break;
			}
		}
	};

	return ChartBase;

});