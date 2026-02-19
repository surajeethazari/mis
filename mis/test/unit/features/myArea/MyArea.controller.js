sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel) {
	"use strict";

	QUnit.module("MyArea Controller", {

		beforeEach: function() {
			this._oView = sap.ui.xmlview("mis.features.myArea.MyArea");
			this._oController = this._oView.getController();
		},

		afterEach: function() {
			this._oView.destroy();
			this._oController.destroy();
		}
	});


})