sap.ui.define(["./library", "sap/ui/richtexteditor/RichTextEditor", "sap/ui/richtexteditor/RichTextEditorRenderer", "sap/base/Log"], function(library,
	RichTextEditor, RichTextEditorRenderer, Log) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * CKEditor compatibility wrapper for RichTextEditor.
	 *
	 */
	let RTE = RichTextEditor.extend("mis.common.controls.RTE", {

		metadata: {
			properties: {
				"expanded": {
					type: "boolean",
					defaultValue: false
				},
				"defaultHeight": {
					type: "sap.ui.core.CSSSize",
					group: "Dimension",
					defaultValue: "400px"
				},
				"expandedHeight": {
					type: "sap.ui.core.CSSSize",
					group: "Dimension",
					defaultValue: "1200px"
				},
				"valueState": {
					type: "sap.ui.core.ValueState",
					group: "Appearance",
					defaultValue: sap.ui.core.ValueState.None
				},
				"valueStateText": {
					type: "string",
					group: "Misc",
					defaultValue: null
				},
				"disabled": {
					type: "boolean",
					defaultValue: false
				}

			}
		},

		renderer: "sap.ui.richtexteditor.RichTextEditorRenderer"

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RTE.prototype.init = function() {
		RichTextEditor.prototype.init.apply(this, arguments);

		this._iRTEReadyTimeout = null;
		this._aRTEReadyCallbacks = [];

		this.setEditorType(RichTextEditor.EDITORTYPE_TINYMCE);
		if (sap.ui.getCore().getConfiguration().getDebug()) {
			this.setEditorLocation("js/tiny_mce4/tinymce-dbg.js");
		}

		this.attachBeforeEditorInit(this
			._onBeforeEditorInit); // No .bind(this) on function it references the wrong instance after cloning...
		this.setHeight(this.getDefaultHeight());
		this.setWidth("100%");
		this.addPlugin("paste");
		this.addPlugin("searchreplace");
		this.addPlugin("hr");
		this.addPlugin("image");
		this.addPlugin("media");
		this.addPlugin("imagetools");
		this.addPlugin("visualblocks");
		this.addPlugin("visualchars");
		this.addPlugin("advlist");
		this.addPlugin("lists");
		this.addPlugin("table");
		this.addPlugin("link");


		this.setSanitizeValue(false); // TODO: Include in Threat modeling

		this.addStyleClass("misRichTextEditor");

		this._initExpandButton();
	};


	RTE.prototype.onAfterRendering = function() {
		RichTextEditor.prototype.onAfterRendering.apply(this, arguments);
		this._onRTEReady(this._addExpandButton.bind(this));

		this._onRTEReady(this._listenToResize.bind(this));
		this._onRTEReady(this._activateLinks.bind(this));
		this._onRTEReady(this._checkValue.bind(this));

	};

	// Evil hack to make sure the editor actually shows its content...
	RTE.prototype._checkValue = function() {
		const oEditor = this.getNativeApi();
		const sValue = this.getValue();
		if (oEditor && oEditor.getContent().length === 0 && sValue.length > 0) {
			this.setValue("");
			this.setValue(sValue);

			window.setTimeout(this._checkValue.bind(this), 100);
		}
	};

	RTE.prototype._registerWithPopupTinyMCE = function() {
		var oEventBus = sap.ui.getCore().getEventBus(),
			oPopupContext = this.$().closest("[data-sap-ui-popup]");
		setTimeout(function() {
				if (oPopupContext.length === 1) {
					var oPopup = oPopupContext.attr("data-sap-ui-popup"),
						obj = {
							id: this._iframeId
						};
					oEventBus.publish("sap.ui", "sap.ui.core.Popup.addFocusableContent-" + oPopup, obj);
					if (this._oEditor) {
						this._oEditor.on('OpenWindow', function(d) {
							let obj = {
								id: d.win._id
							};
							oEventBus.publish("sap.ui", "sap.ui.core.Popup.addFocusableContent-" + oPopup, obj);
						});
						this._oEditor.on('CloseWindow', function(d) {
							let obj = {
								id: d.win._id
							};
							oEventBus.publish("sap.ui", "sap.ui.core.Popup.removeFocusableContent-" + oPopup, obj);
						});
					}
				}
			}
			.bind(this), 0);
	};

	RTE.prototype.bindValue = function(mOptions) {
		return this.bindProperty("value", mOptions);
	};

	RTE.prototype.clone = function() {
		return RichTextEditor.prototype.clone.apply(this, arguments);
	};

	RTE.prototype.setValue = function() {
		return RichTextEditor.prototype.setValue.apply(this, arguments);
	};

	RTE.prototype.setDisabled = function(bDisabled) {
		if (bDisabled) {
			this.addStyleClass("misRTEDisabled");
		} else {
			this.removeStyleClass("misRTEDisabled");
		}
	};


	const fnOpenLink = function(oEvent) {
		if (oEvent.target.href) {
			window.open(oEvent.target.href, "_blank");
		}
	};

	RTE.prototype._activateLinks = function() {
		/* eslint-disable sap-timeout-usage */
		setTimeout(function() {
			const oEditor = this.getNativeApi();
			if (!oEditor) {
				Log.error("[RTE] Could not activate Links: No Editor instance available.");
				return;
			}
			const oDoc = oEditor.getDoc();
			if (!oDoc) {
				Log.error("[RTE] Could not activate Links: No document available.");
				return;
			}
			const oNodes = oDoc.querySelectorAll("a");
			for (let i = 0; i < oNodes.length; ++i) {
				if (!oNodes[i]._misClickRegistered) {
					oNodes[i].addEventListener("click", fnOpenLink);
					oNodes[i]._misClickRegistered = true;
				}
			}
		}.bind(this), 100);
		/* eslint-enable sap-timeout-usage */
	};

	RTE.prototype._listenToResize = function() {
		const oEditor = this.getNativeApi();
		if (!oEditor) {
			Log.error("[RTE] Could not activate Resize Listener: No Editor instance available.");
			return;
		}
		oEditor.on("ResizeEditor", function(e) {
			const oDom = this.getDomRef();
			if (oDom) {
				const oTinyDom = oDom.querySelector(".mce-container");
				if (oTinyDom) {
					this.setProperty("height", oTinyDom.offsetHeight + "px", true);
					oDom.style.height = oTinyDom.offsetHeight + "px";
				}
			}
		}.bind(this));

	};

	RTE.prototype._addExpandButton = function() {
		let oDom = this.getDomRef();
		oDom.insertBefore(this._oButtonExpand, oDom.children[0]);
	};

	RTE.prototype._onRTEReady = function(fnCallback) {

		if (fnCallback) {
			this._aRTEReadyCallbacks.push(fnCallback);
		}

		let oDom = this.getDomRef();
		const oEditor = this.getNativeApi();
		if (oDom && oEditor && oEditor.initialized && oEditor.hasVisual) {
			this._aRTEReadyCallbacks.forEach(function(fnReadyCallback) {
				fnReadyCallback();
			});
			var iFrame = oDom.querySelector("iframe");
			if (iFrame && !this.getProperty("editable")) {
				iFrame.contentDocument.body.style.background = "aliceblue";
			}
			// } else {
			// 	window.clearTimeout(this._iRTEReadyTimeout);
			// 	/* eslint-disable sap-timeout-usage */
			// 	this._iRTEReadyTimeout = window.setTimeout(this._onRTEReady.bind(this), 500);
			// 	/* eslint-enable sap-timeout-usage */
		}

	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	RTE.prototype.setExpanded = function(bExpanded) {
		let sHeight;
		if (bExpanded) {
			this._oButtonExpand.textContent = "\ue1b9"; // Collapse ("sap-icon://drill-up")
			sHeight = this.getExpandedHeight();
		} else {
			this._oButtonExpand.textContent = "\ue1b8"; // Expand ("sap-icon://drill-down")
			sHeight = this.getDefaultHeight();
		}

		this.setProperty("height", sHeight, true);
		this.setProperty("expanded", bExpanded, true);

		const oDom = this.getDomRef();
		if (oDom) {
			oDom.style.height = sHeight;

			const oIframe = oDom.querySelector("iframe");
			if (oIframe) {
				oIframe.style.height = sHeight;
			}
		}

		return this;
	};


	RTE.prototype.setValueTinyMCE = function(sValue) {
		if (this._tinyMCEStatus === "Destroyed") {
			return this;
		}

		return RichTextEditor.prototype.setValueTinyMCE.apply(this, arguments);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	RTE.prototype.sleep = function() {
		if (window.tinymce) {
			try {
				window.tinymce.execCommand("mceRemoveControl", false, this._textAreaId); // also includes "remove" and "destroy"
			} catch (ex) {
				// Ignored.
			}
		}
	};

	RTE.prototype.wakeup = function() {
		if (window.tinymce) {
			try {
				this.reinitializeTinyMCE();
			} catch (ex) {
				//ignored
			}
		}
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	RTE.prototype._onBeforeEditorInit = function(oEvent) {
		/* eslint-disable sap-timeout-usage, camelcase */

		// TODO: Find out what happens here and why I cannot use this
		// OK, this is very strange: oThis !== this
		// If I attach the event with the bound this-value in the init-method, this is set to a different control here.
		// When I do not use this, but the source of the event instead everything works.
		let oThis = oEvent.getSource();
		let mConfig = oEvent.getParameter("configuration");

		if (!oThis.getEditable()) {
			mConfig.toolbar = false;
		} else {
			mConfig.toolbar = [
				"undo redo | cut copy paste pastetext | searchreplace | link unlink | image table hr | alignleft aligncenter alignright alignjustify",
				"formatselect fontselect fontsizeselect | bold italic underline strikethrough forecolor backcolor removeformat | bullist numlist | outdent indent "
			];
		}
		mConfig.default_link_target = "_blank";

		// Make editor resizable
		mConfig.resize = true;
		mConfig.statusbar = true;

		const fnOriginalCallback = mConfig.init_instance_callback;
		mConfig.init_instance_callback = function(oEditor) {
			if (fnOriginalCallback) {
				fnOriginalCallback.apply(this, arguments);
			}
			this._onRTEReady();
		}.bind(oThis);

		/* eslint-enable sap-timeout-usage, camelcase */
	};

	RTE.prototype._onExpandToggle = function(oEvent) {
		oEvent.preventDefault();
		this.setExpanded(!this.getExpanded());
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	RTE.prototype._initExpandButton = function() {
		this._oButtonExpand = document.createElement("button");
		this._oButtonExpand.classList.add("misActionButton"); // TODO: Move to it's own class
		this._oButtonExpand.style["font-family"] = "SAP-icons";
		this._oButtonExpand.style["position"] = "absolute";
		this._oButtonExpand.style["top"] = "-1.85rem";
		this._oButtonExpand.style["right"] = "0";
		this._oButtonExpand.style["z-index"] = "1";

		this._oButtonExpand.style["width"] = "1.85rem";
		this._oButtonExpand.style["height"] = "1.85rem";
		this._oButtonExpand.style["line-height"] = "1.75rem";
		this._oButtonExpand.style["font-size"] = "1rem";

		this._oButtonExpand.textContent = "\ue1b8"; // Expand ("sap-icon://drill-down")
		// this._oButtonExpand.textContent = "\ue1b9"; // Collapse ("sap-icon://drill-up")
		this._oButtonExpand.addEventListener("click", this._onExpandToggle.bind(this));
		this._oButtonExpand.addEventListener("touchend", this._onExpandToggle.bind(this));
	};


	return RTE;

});