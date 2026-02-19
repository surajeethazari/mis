/* eslint-disable sap-no-inner-html-write, no-console, sap-no-global-define */
(function() {
	"use strict";

	window["sap-ui-config"] = {
		debug: false,
		async: false,
		accessibility: false,
		compatVersion: "edge",
		libs: "sap.m",
		theme: "mis_equinor",
		themeRoots: {
			"mis_equinor": {
				"": "/webapp/themes/mis_equinor/UI5",
				"mis.common.controls": "/webapp",
				"mis.common.controls.cards": "/webapp"
			}
		},
		resourceRoots: {
			"mis": "/webapp",
			"mis.common.controls": "/webapp/mis/common/controls",
			"misTest": "/webapp/test/integration"
		}
	};

	addUI5Core().then(addQUnit);


	function addQUnit() {
		console.log("Ading QUnit HTML.");
		document.body.innerHTML += '<div id="content"></div>';
		document.body.innerHTML += '<div id="qunit"></div>';

		const oScript = document.createElement("script");
		oScript.src = sap.ui.resource("misTest", "opatests.js");
		document.head.appendChild(oScript);
	}

	function addUI5Core() {
		return new Promise(resolve => {
			console.log("Loading UI5 core...");

			const oUI5 = document.createElement("script");
			oUI5.id = "sap-ui-bootstrap";
			oUI5.src = "resources/sap-ui-core.js";

			// oUI5.setAttribute("data-ui-appCacheBuster", "./";

			oUI5.addEventListener("load", () => {
				console.log("UI5 core loaded!");
				resolve();
			});

			document.head.appendChild(oUI5);
		});
	}

}());