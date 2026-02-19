sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"mis/features/indicatorVariant/WizardButtonHelper",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel, WizardButtonHelper) {
	"use strict";

	QUnit.module("WizardButtonHelper", {
		beforeEach: function() {
			this._oButtonTexts = {
				sBack: "Back",
				sStep: "Step",
				sReview: "Review",
				sFinish: "Finish",
				sCancel: "Cancel"
			};
			this._oWizardButtonHelper = new WizardButtonHelper(10, false, this._oButtonTexts);
		},

		afterEach: function() {
			this._oWizardButtonHelper = null;
		}
	});

	QUnit.test("Should have initialized button helper", function(assert) {
		assert.ok(this._oWizardButtonHelper, "button helper instance created");
	});

	QUnit.test("Should create correct number of buttons", function(assert) {
		let oWizardButtonHelper = new WizardButtonHelper(5, true, this
			._oButtonTexts); // 4 step, review, back, finish, cancel
		let aButtons = oWizardButtonHelper.getButtons();
		assert.equal(aButtons.length, 8, "8 buttons were created");

		oWizardButtonHelper = new WizardButtonHelper(5, false, this._oButtonTexts); // 4 step, back, finish, cancel
		aButtons = oWizardButtonHelper.getButtons();
		assert.ok(aButtons.length === 7, "7 buttons were created");
	});



	QUnit.test("Should have correct finish button state", function(assert) {
		let oWizardButtonHelper = new WizardButtonHelper(5, true, this
			._oButtonTexts); // 4 step, review, back, finish, cancel
		oWizardButtonHelper.adjustButtons(5, false);
		assert.equal(oWizardButtonHelper._oButtons.finish.getVisible(), false, "finish button invisible");

		oWizardButtonHelper.adjustButtons(5, true);
		assert.equal(oWizardButtonHelper._oButtons.finish.getVisible(), true, "finish button visible");

		// assert.ok(aButtons.length === 8, "8 buttons were created");
	});


	QUnit.test("Should have correct finish button state", function(assert) {
		let oWizardButtonHelper = new WizardButtonHelper(5, true, this
			._oButtonTexts); // 4 step, review, back, finish, cancel
		oWizardButtonHelper.adjustButtons(1, false); //step 1
		assert.equal(oWizardButtonHelper._oButtons.finish.getVisible(), false, "finish button invisible");
		assert.equal(oWizardButtonHelper._oButtons.step2.getVisible(), true, "step2 button visible");
		assert.equal(oWizardButtonHelper._oButtons.step3.getVisible(), false, "step3 button invisible");
		assert.equal(oWizardButtonHelper._oButtons.cancel.getVisible(), true, "cancel button visible");
	});

});