sap.ui.define([
	"sap/ui/core/mvc/Controller", "mis/common/constants/constants"
], function(Controller, constants) {
	"use strict";

	let rMisMode = /mis-mode=[^&]*/;

	return Controller.extend("mis.features.mobile.mymis.v1.views.Main", {

		onInit: function() {
			this.oMyArea = this.byId("myArea");

			// Add version specific css
			/* eslint-disable sap-no-element-creation */
			let oStyle = document.createElement("link");
			oStyle.setAttribute("rel", "stylesheet");
			oStyle.setAttribute("href", sap.ui.resource("mis.features.mobile.mymis.v1", "css/mymis.css"));
			document.head.appendChild(oStyle);
			/* eslint-enable sap-no-element-creation */


			let mParams = URI.parseQuery(location.search);
			let sMode = mParams["mis-mode"] ? mParams["mis-mode"] : "My";
			let sViewName = "mis.features.mobile.mymis.v1.views." + sMode;

			this.oMyArea.attachLaneChange(this.onLaneChange.bind(this));
			this.oMyArea.activateLane(sViewName);
		},

		onLaneChange: function(oEvent) {
			let sViewName = oEvent.getParameter("newView");
			sViewName = sViewName.replace("mis.features.mobile.mymis.v1.views.", "");

			let sMidMode = "mis-mode=" + sViewName;
			let sQuery = location.search;
			if (sQuery.length === 0) {
				sQuery = "?" + sMidMode;
			} else if (sQuery.indexOf("mis-mode=") > -1) {
				sQuery = sQuery.replace(rMisMode, sMidMode);
			} else {
				sQuery += "&" + sMidMode;
			}

			let sUrl = location.pathname + sQuery + location.hash;

			history.replaceState(null, "", sUrl);
		}

	});
}, true);