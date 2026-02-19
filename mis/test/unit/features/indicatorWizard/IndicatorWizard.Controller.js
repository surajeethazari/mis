sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel) {
	"use strict";

	// function getDummyTables() {
	// 	let aTables = [{
	// 		selectAll: sinon.spy(),
	// 		clearSelection: sinon.spy(),
	// 		attachBusyStateChanged: sinon.spy(),
	// 		getBusy: sinon.stub().returns(false)
	// 	}, {
	// 		selectAll: sinon.spy(),
	// 		clearSelection: sinon.spy(),
	// 		attachBusyStateChanged: sinon.spy(),
	// 		getBusy: sinon.stub().returns(true)
	// 	}];
	// 	return aTables;
	// }

	// QUnit.module("IndicatorWizardController", {
	//
	// 	beforeEach: function() {
	// 		this._oDummyCallerView = {};
	// 		this._oDummyModel = new sap.ui.model.json.JSONModel();
	// 		this._fnDummyAfterClose = sinon.spy();
	// 	},
	//
	// 	afterEach: function() {}
	// });
	//
	//
	// QUnit.test("Should create wizard with factory function", function(assert) {
	// 	let oDialogController = IndicatorWizard.createController(this._oDummyModel, this._fnDummyAfterClose);
	// 	assert.ok(oDialogController, "controller created with factory function");
	// });

});