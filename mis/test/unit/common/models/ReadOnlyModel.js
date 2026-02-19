sap.ui.define([
	"mis/common/models/ReadOnlyModel",
	"sap/ui/model/BindingMode",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(ReadOnlyModel, BindingMode) {
	"use strict";

	QUnit.module("ReadOnlyModel", {

		beforeEach: function() {
			this.oModel = new ReadOnlyModel();
		},

		afterEach: function() {
			this.oModel.destroy();
		}
	});

	QUnit.test("Is in one-way-binding mode", function(assert) {
		// Arrange

		// System under Test

		// Act

		// Assert
		assert.strictEqual(this.oModel.getDefaultBindingMode(), BindingMode.OneWay, "Correct default binding mode.");

		// Cleanup
	});

	QUnit.test("Default binding mode is not changeable", function(assert) {
		// Arrange

		// System under Test

		// Act
		let act = function() {
			this.oModel.setDefaultBindingMode(BindingMode.TwoWay);
		};

		// Assert
		assert.throws(act, "Exception was thrown.");
		assert.strictEqual(this.oModel.getDefaultBindingMode(), BindingMode.OneWay, "Correct default binding mode.");

		// Cleanup
	});

	QUnit.test("Setting of a property throws an exception", function(assert) {
		// Arrange

		// System under Test

		// Act
		let act = function() {
			this.oModel.setProperty("/test", "data");
		};

		// Assert
		assert.throws(act, "Exception was thrown.");

		// Cleanup
	});

	QUnit.test("Setting of data can only done once (contructor)", function(assert) {
		// Arrange

		// System under Test
		this.oModel = new ReadOnlyModel({
			test: "data"
		});

		// Act
		let act = function() {
			this.oModel.setData({
				newtest: "data"
			});
		};

		// Assert
		assert.throws(act, "Exception was thrown.");

		// Cleanup
	});

	QUnit.test("Setting of data can only done once (setter)", function(assert) {
		// Arrange

		// System under Test

		// Act
		this.oModel.setData({
			test: "data"
		});
		let act = function() {
			this.oModel.setData({
				newtest: "data"
			});
		};

		// Assert
		assert.throws(act, "Exception was thrown.");

		// Cleanup
	});


});