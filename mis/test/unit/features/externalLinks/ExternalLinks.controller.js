sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"mis/test/unit/helper/FakeODataModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel, FakeODataModel) {
	"use strict";

	QUnit.module("Links View/Controller", {

		beforeEach: function() {
			let oModel = new JSONModel({});
			this._oView = sap.ui.xmlview("mis.features.externalLinks.ExternalLinks");
			this._oController = this._oView.getController();

			//set an empty model to allow bindings to happen
			this._oView.setModel(oModel);

			this._oDummyODataModel = new FakeODataModel();
		},

		afterEach: function() {
			this._oView.destroy();
			this._oController.destroy();
			this._oDummyODataModel.destroy();
		}
	});

	QUnit.test("Should have initialized controller", function(assert) {
		// Arrange

		// Act

		// Assert
		assert.ok(this._oController, "Controller initialized");
	});

	QUnit.test("Should be able to create dialog as controller", function(assert) {
		// Arrange

		// Act
		let oDialog = this._oController.getDialog();

		// Assert
		assert.ok(oDialog.getVisible(), "Controller popover for Links initialized");

	});
});