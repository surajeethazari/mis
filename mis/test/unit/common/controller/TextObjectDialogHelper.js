sap.ui.define([
	"mis/common/controller/TextObjectDialogHelper",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(TextObjectDialogHelper) {
	"use strict";

	QUnit.module("TextObjectDialogHelper", {

		beforeEach: function() {
			let oDummyComponent = {
				getModel: function() {
					return {
						getResourceBundle: function() {}
					};
				}
			};

			this._oDialogHelper = new TextObjectDialogHelper(oDummyComponent);
		},

		afterEach: function() {
			this._oDialogHelper.destroy();
		}
	});

	QUnit.test("Should have instance of Text Object Dialog Helper", function(assert) {
		// Assert
		assert.ok(this._oDialogHelper, "instance exists");
	});

	QUnit.test("Should have instance of Text Object Dialog Helper", function(assert) {
		// Assert
		assert.ok(this._oDialogHelper, "instance exists");
	});



});