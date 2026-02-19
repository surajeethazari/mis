sap.ui.define([
	"mis/common/textObject/TextObjectDelimitDialog",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(TextObjectDelimitDialog) {
	"use strict";

	QUnit.module("TextObjectDelimitDialog", {

		beforeEach: function() {

		},

		afterEach: function() {

		}
	});

	QUnit.test("create delimit dialog", function(assert) {
		let oDummyResourceBundle = {
			getText: sinon.stub()
		};
		let oDummyI18NModel = {
			getResourceBundle: sinon.stub().returns(oDummyResourceBundle)
		};

		TextObjectDelimitDialog._openDialog = sinon.spy();

		TextObjectDelimitDialog.showDelimitDialog(oDummyI18NModel, false);

		assert.ok(TextObjectDelimitDialog._openDialog.called === true, "openDialog with create delimit dialog was called");
	});

});