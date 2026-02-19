sap.ui.define([
	"mis/features/a2a/main/A2AMain.controller",
	"sap/ui/core/Control",
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(A2AMainController, Control, Controller, JSONModel) {
	"use strict";

	QUnit.module("A2AMainController", {

		beforeEach: function() {

			this._oView = sap.ui.xmlview("mis.features.a2a.main.A2AMain");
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
		assert.strictEqual(oVMData.sSelectedTabKey, "", "empty tab key exists");
	});

});