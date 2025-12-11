sap.ui.define(["sap/ui/core/message/Message"], function(Message) {
	"use strict";

	/////////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////////

	let bUseCosy = !!sap.ui.Device.os.ios || location.search.indexOf("mis-force-cozy=true") > -1;

	if (bUseCosy) {
		// Ad misMobile class to HTML. classList.add is not supported by IE so we need to use className here
		document.querySelector("html").className += " misMobile";
	}

	/////////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////////

	let MISDevice = {

		_sContentDensityClass: null,

		getContentDensityClass: function() {
			if (MISDevice._sContentDensityClass === null) {
				// check whether FLP has already set the content density class; do nothing in this case
				if (jQuery(document.body).hasClass("sapUiSizeCozy") || jQuery(document.body).hasClass("sapUiSizeCompact")) {
					MISDevice._sContentDensityClass = "";
				} else {
					MISDevice._sContentDensityClass = bUseCosy ? "sapUiSizeCozy" :
						"sapUiSizeCompact"; //Only compact mode supported
				}
			}
			return MISDevice._sContentDensityClass;
		},


		showNotOptimizedErrorOnMobile: function() {
			if (sap.ui.Device.os.ios) {
				let sMessage =
					"This screen is not optimized for usage on iPad. Display of the content might be disrupted and not all functions might work.";

				let oMessage = new Message({
					type: sap.ui.core.MessageType.Error,
					code: "/NEWMIS/CLIENT/011",
					id: "tableLinkUtil-" + Date.now(),
					processor: null,
					target: "/#INVALID",
					message: sMessage,
					description: sMessage
				});

				sap.ui.getCore().getMessageManager().addMessages([oMessage]);
			}
		},

		isMobile: function() {
			return bUseCosy;
		},

		supportsDragAndDrop: function() {
			// Drag and drop is supported by all desktop-browsers except IE and old Edge
			/* eslint-disable sap-no-navigator */
			const sUA = window.navigator.userAgent;
			/* eslint-enable sap-no-navigator */
			return (
				!MISDevice.isMobile() &&
				sUA.indexOf("MSIE") === -1 &&
				sUA.indexOf("Trident") === -1 &&
				sUA.indexOf("Edge") === -1
			);
		},

		workaroundSafariRendering: function() {
			if (this.isMobile()) {
				// Workaroudnd for D-31994 - "ipad: initially activity doesnt show org unit or action buttons"
				setTimeout(() => {
					const oDummyDom = document.createElement("div");
					oDummyDom.style.zIndex = "9999";
					oDummyDom.style.position = "absolute";
					oDummyDom.style.top = "0";
					oDummyDom.style.left = "0";
					oDummyDom.style.bottom = "0";
					oDummyDom.style.right = "0";
					oDummyDom.style.backgroundColor = "transparent";
					document.body.append(oDummyDom);

					setTimeout(() => {
						document.body.removeChild(oDummyDom);
					}, 0);
				}, 0);
			}
		}

	};

	//////////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////////

	//////////////////////////////////////////////////// Private Methods ///////////////////////////////////////////////////

	return MISDevice;

}, true);