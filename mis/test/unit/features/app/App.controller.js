sap.ui.define([
	"mis/features/app/App.controller",
	"sap/ui/core/Control",
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(AppController, Control, Controller, JSONModel) {
	"use strict";

	QUnit.module("AppController", {

		beforeEach: function() {

			this._oView = sap.ui.xmlview("mis.features.app.App");
			this._oController = this._oView.getController();
		},

		afterEach: function() {
			this._oView.destroy();
			this._oController.destroy();
		}
	});

	QUnit.test("Should have initialized controller with viewModel", function(assert) {
		// Arrange

		// Act	
		let oVMData = this._oView.getModel("viewModel").getData();

		// Assert
		assert.strictEqual(oVMData.busy, true, "Busy indicator is set initially.");
	});


	QUnit.test("Should attach to navigation events", function(assert) {
		// Arrange
		let spy = sinon.spy();
		let oRouterDummy = {
			attachEvent: spy
		};

		// Act	
		this._oController._attachRouteHandler(oRouterDummy);

		// Assert
		assert.ok(spy.calledWith("navigationDataVailable"), "attached to navigationDataVailable event");
	});

});