/* eslint-disable sap-no-hardcoded-url */

sap.ui.define([
	"mis/common/controls/helper/URLFormSubmit",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(URLFormSubmit) {
	"use strict";

	QUnit.module("URLFormSubmit", {

		beforeEach: function() {

		},

		afterEach: function() {

		}
	});

	// /////////////////////////////////////////////////////////////////////////////
	// /// getActionUrl
	// /////////////////////////////////////////////////////////////////////////////


	QUnit.test("no question mark", function(assert) {
		let sRes = URLFormSubmit._getActionUrl("http://www.sap.de");
		assert.equal(sRes, "http://www.sap.de");
	});

	QUnit.test("only question mark", function(assert) {
		let sRes = URLFormSubmit._getActionUrl("http://www.sap.de?");
		assert.equal(sRes, "http://www.sap.de");
	});

	QUnit.test("single parameter", function(assert) {
		let sRes = URLFormSubmit._getActionUrl("http://localhorst:3000/unitTests.qunit.html?module=URLFormSubmit");
		assert.equal(sRes, "http://localhorst:3000/unitTests.qunit.html");
	});

	QUnit.test("single parameter encoded", function(assert) {
		let sRes = URLFormSubmit._getActionUrl(
			"http%3A%2F%2Flocalhorst%3A3000%2FunitTests.qunit.html%3Fmodule%3DURLFormSubmit");
		assert.equal(sRes, "http%3A%2F%2Flocalhorst%3A3000%2FunitTests.qunit.html%3Fmodule%3DURLFormSubmit");
	});

	// /////////////////////////////////////////////////////////////////////////////
	// /// getParamObjects
	// /////////////////////////////////////////////////////////////////////////////


	QUnit.test("no parameters", function(assert) {
		let aParams = URLFormSubmit._getParamObjects("http://www.sap.de");
		assert.equal(aParams, null);
	});

	QUnit.test("only question mark", function(assert) {
		let aParams = URLFormSubmit._getParamObjects("http://www.sap.de?");
		assert.equal(aParams, null);
	});

	QUnit.test("single parameter", function(assert) {
		let aParams = URLFormSubmit._getParamObjects("http://localhorst:3000/unitTests.qunit.html?module=URLFormSubmit");
		assert.equal(aParams[0].key, "module");
		assert.equal(aParams[0].value, "URLFormSubmit");
	});

	QUnit.test("2 parameters", function(assert) {
		let aParams = URLFormSubmit._getParamObjects(
			"http://localhorst:3000/unitTests.qunit.html?module=URLFormSubmit&bla=blub");
		assert.equal(aParams[0].key, "module");
		assert.equal(aParams[0].value, "URLFormSubmit");
		assert.equal(aParams[1].key, "bla");
		assert.equal(aParams[1].value, "blub");
	});

});

/* eslint-enable sap-no-hardcoded-url */