sap.ui.define([
	"sap/ui/test/Opa5"
], function(Opa5) {
	"use strict";

	const sUrl = sap.ui.resource("misTest", "mock.html");

	function getUrlParameters(oOptions) {
		let sUrlParameters;
		oOptions = oOptions || {};

		let iDelay = oOptions.delay || 0;

		sUrlParameters = "serverDelay=" + iDelay;

		return sUrlParameters;
	}

	function getFrameUrl(sHash, sUrlParameters) {
		sUrlParameters = sUrlParameters ? "?" + sUrlParameters : "";

		if (sHash) {
			sHash = "#/" + (sHash.indexOf("/") === 0 ? sHash.substring(1) : sHash);
		} else {
			sHash = "#";
		}

		return sUrl + sUrlParameters + sHash;
	}

	return Opa5.extend("mis.test.integration.pages.Common", {

		iStartMyAppOrNavToHash: function(oOptions) {
			let bTestCalledIndependently = !this.hasAppStartedInAFrame();
			if (bTestCalledIndependently) {
				this.iStartMyAppInAFrame(getFrameUrl(oOptions.hash, getUrlParameters(oOptions)));
			} else {
				this.navToHash({
					hash: oOptions.hash
				});
			}

			return bTestCalledIndependently;
		},

		navToHash: function(oOptions) {
			const sFrameSource = $("#OpaFrame").attr("src");
			const iPos = sFrameSource.indexOf("#");
			const sHash = sFrameSource.substring(iPos + 1);
			if (sHash === oOptions.hash) {
				const sSep = sHash.indexOf("?") > -1 ? "&" : "?";
				oOptions.hash += sSep + "c=" + Date.now();
			}

			$("#OpaFrame").attr("src", getFrameUrl(oOptions.hash, getUrlParameters(oOptions)));
		},

		iLookAtTheScreen: function() {
			return this;
		},

		iStartMyAppOnADesktopToTestErrorHandler: function(sParam) {
			this.iStartMyAppInAFrame(getFrameUrl("", sParam));
		}
	});

});