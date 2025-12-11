sap.ui.define(["./library", "sap/ui/core/Control", "mis/common/util/WorkerQueue"], function(library, Control, WorkerQueue) {
	"use strict";

	let oReportQueue = new WorkerQueue();

	let fnNoop = function() {};
	let fnLoadHtml;
	if (typeof window.fetch === "function") {
		fnLoadHtml = function(mOptions) {
			return fetch(mOptions.url, {
				credentials: "include"
			}).then(function(oResponse) {
				return oResponse.text();
			}).then(function(sHTML) {
				if (typeof mOptions.callback === "function") {
					mOptions.callback(sHTML);
				}
				return sHTML;
			}).catch(fnNoop);
		};
	} else {
		fnLoadHtml = function(mOptions) {
			return new Promise(function(fnResolve, fnReject) {
				jQuery.ajax({
					url: mOptions.url,
					dataType: "text",
					xhrFields: {
						withCredentials: true
					},
					success: fnResolve,
					error: fnReject
				});
			}).then(function(sHTML) {
				if (typeof mOptions.callback === "function") {
					mOptions.callback(sHTML);
				}
				return sHTML;
			}).catch(fnNoop);
		};
	}

	oReportQueue.setPromiseFactory(fnLoadHtml);

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let ExportReport = Control.extend("mis.common.controls.ExportReport", {

		metadata: {
			properties: {
				url: {
					type: "string",
					defaultValue: null
				},
				contentClass: {
					type: "string",
					defaultValue: null
				}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misExportReport");
				if (oControl.getContentClass()) {
					oRm.addClass(oControl.getContentClass());
				}
				oRm.writeClasses();
				// oRm.addStyle("width", "auto");
				// oRm.addStyle("height", "auto");
				// oRm.addStyle("display", "none");
				// oRm.addStyle("overflow", "hidden");
				// oRm.addStyle("border", "1px solid grey");
				oRm.writeStyles();
				oRm.write(">");

				oRm.write("</div>");
			}
		}
	});

	//////////////////////////////////////////////// Static Methods ////////////////////////////////////////////////

	ExportReport.whenAllReady = function() {
		return new Promise(function(fnResolve) {
			oReportQueue.onFinished(fnResolve);
		});
	};

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ExportReport.prototype.init = function() {
		this._sHTMLContent = "";
	};

	ExportReport.prototype.onAfterRendering = function() {
		this._showContent();
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	ExportReport.prototype.setUrl = function(sUrl) {
		this.setProperty("url", sUrl, true);

		if (!sUrl || sUrl.length === 0) {
			// Do not try to load empty URLs
			return;
		}

		oReportQueue.addWorkItem({
			url: sUrl,
			callback: this._onLoaded.bind(this)
		});

		clearTimeout(this._timeoutWorkOnQueue);
		/* eslint-disable sap-timeout-usage */
		this._timeoutWorkOnQueue = setTimeout(oReportQueue.start.bind(oReportQueue), 250);
		/* eslint-enable sap-timeout-usage */
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	ExportReport.prototype._onLoaded = function(sHTML) {
		this._sHTMLContent = "";
		if (sHTML && sHTML.length > 0) {
			let oParser = new DOMParser();
			let oDoc = oParser.parseFromString(sHTML, "text/html");

			let oBody = oDoc.querySelector("body");

			this._createStyleElement();

			this._sHTMLContent += oBody.outerHTML;

			// Sanitize Body
			this._sHTMLContent = this._sHTMLContent.replace(/<\/body/i, "</div");
			this._sHTMLContent = this._sHTMLContent.replace(/<body/i, "<div");
			this._sHTMLContent = this._sHTMLContent.replace(/onmousemove=\"[^"]*"/gi, "");
			this._sHTMLContent = this._sHTMLContent.replace(/id=\"[^"]*"/gi, "");
			this._sHTMLContent = this._sHTMLContent.replace(/<iframe[^<]*<\/iframe>/gi, "");

			// CLass Manipulation. BE problem workaround.
			this._sHTMLContent = this._sHTMLContent.replace(/[ ]{0,1}urTrcBodyBox[ ]{0,1}/gi, "");
			this._sHTMLContent = this._sHTMLContent.replace(/[ ]{0,1}urTrcBodyBoxMrg[ ]{0,1}/gi, "");

			this._oContentElement = oParser.parseFromString(this._sHTMLContent, "text/html").body.children[0];

			// Remove unwanted elements
			// Loading animation that is poorly hidden
			this._removeElements(["*[ct='LA']"]);

		}

		this._showContent();
	};

	ExportReport.prototype._removeElements = function(sSelector) {
		let aElements = this._oContentElement.querySelectorAll(sSelector);
		for (let i = 0; i < aElements.length; ++i) {
			if (aElements[i].parentElement) {
				aElements[i].parentElement.removeChild(aElements[i]);
			}
		}
	};

	ExportReport.prototype._showContent = function() {
		let oDom = this.getDomRef();

		if (oDom) {
			// Clear DOM
			while (oDom.children.length > 0) {
				oDom.removeChild(oDom.children[0]);
			}

			let bHasContent = this._oContentElement && this._oContentElement.children.length > 0;

			if (bHasContent) {
				/* eslint-disable sap-no-dom-insertion */
				oDom.appendChild(this._oContentElement);
				/* eslint-enable sap-no-dom-insertion */
				oDom.style.display = "block";
			} else {
				oDom.style.display = "none";
			}

		}
	};


	ExportReport.prototype._createStyleElement = function() {
		/* eslint-disable sap-no-element-creation, sap-no-dom-insertion */
		let oStyle = document.querySelector("#solutionExportReportCSS");
		if (!oStyle) {
			oStyle = document.createElement("style");
			oStyle.id = "solutionExportReportCSS";
			document.head.appendChild(oStyle);
			this._addToStyle(oStyle, {
				url: "/sap/bc/bsp/newmis/export_templ/style.css"
			});
			this._addToStyle(oStyle, {
				url: "/sap/bc/bsp/newmis/export_templ/style_bw_ur.css"
			});
		}
		return oStyle;
		/* eslint-enable sap-no-element-creation, sap-no-dom-insertion */
	};

	ExportReport.prototype._addToStyle = function(oStyleElement, mOptions) {
		fnLoadHtml(mOptions).then(function(sHTML) {
			let oParser = new DOMParser();
			let oDoc = oParser.parseFromString(sHTML, "text/html");

			let oStyle = oDoc.querySelector("style");

			for (let i = 0; i < oStyle.childNodes.length; ++i) {
				oStyleElement.appendChild(oStyle.childNodes[i]);
			}

		});

	};

	return ExportReport;

});