sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel) {
	"use strict";

	QUnit.module("ReportDefinition Controller", {

		beforeEach: function() {
			this._oView = sap.ui.xmlview("mis.features.reportDefinition.ReportDefinitionDetail");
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

		// Assert
		assert.ok(this._oController, "controller initialized");
	});

});