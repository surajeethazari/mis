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
			"mis": {
				"": "/webapp/themes/mis/UI5",
				"mis.common.controls": "/webapp",
				"mis.common.controls.cards": "/webapp"
			},
			"mis_equinor": {
				"": "/webapp/themes/mis_equinor/UI5",
				"mis.common.controls": "/webapp",
				"mis.common.controls.cards": "/webapp"
			}
		},
		resourceRoots: {
			"mis": "/webapp",
			"mis.common.controls": "/webapp/mis/common/controls"
		}
	};

	addUI5Core().then(addQUnit);


	function addQUnit() {
		console.log("Ading QUnit HTML.");
		document.body.innerHTML += '<div id="content"></div>';
		document.body.innerHTML += '<div id="qunit"></div>';

		console.log("Loading unit tests...");
		sap.ui.require([
			"sap/ui/qunit/qunit-css",
			"sap/ui/thirdparty/sinon",
			// "sap/ui/thirdparty/qunit",
			// "sap/ui/qunit/qunit-junit",
			// "sap/ui/qunit/qunit-coverage",
			"mis/test/unit/allTests"
		], function() {
			console.log("Unit tests loaded. Starting tests...");

			QUnit.start();
		});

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