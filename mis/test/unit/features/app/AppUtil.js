sap.ui.define([
	"mis/features/app/AppUtil",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(AppUtil) {
	"use strict";

	QUnit.module("AppUtil", {

		beforeEach: function() {
			this._oAppUtil = new AppUtil();
		},

		afterEach: function() {
			this._oAppUtil.destroy();
		}
	});

	QUnit.test("Should have initialized AppUtil", function(assert) {
		assert.ok(this._oAppUtil, "AppUtil instantiated");
	});


	QUnit.test("Should have initialized AppUtil", function(assert) {
		// Arrange
		let oDummyODataModel = {
			read: sinon.spy(),
			setDeferredGroups: sinon.spy(),
			submitChanges: sinon.spy(),
			callFunction: sinon.spy(),
			getDeferredGroups: function() {
				return ["abc"];
			}
		};

		// Act
		this._oAppUtil._readInitialData(oDummyODataModel, function startOrgUnitsReceived() {

		}, function periodsReceived() {

		}, function success() {

		}, function error() {

		});

		// Assert
		assert.strictEqual(oDummyODataModel.read.callCount, 8, "8 reads triggered");
		assert.strictEqual(oDummyODataModel.callFunction.callCount, 2, "2 function import reads");
		assert.strictEqual(oDummyODataModel.submitChanges.calledOnce, true, "submitChanged called");
	});

});