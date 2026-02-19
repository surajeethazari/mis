sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"mis/features/indicatorVariant/WizardDialogController",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel, WizardDialogController) {
	"use strict";

	QUnit.module("WizardDialogController", {

		beforeEach: function() {
			this._oDummyCallerView = {};

			this._oResourceModel = new sap.ui.model.resource.ResourceModel({
				bundleUrl: "webapp/i18n/i18n.properties"
			});

			this._oDummyModel = new sap.ui.model.json.JSONModel({
				AccessRestrictionRules: {
					IV: {
						DefaultRestriction: "0",
						DefaultTitleVisible: false
					}
				}
			});
			this._oDummyModel.createEntry = function() {
				return new sap.ui.model.Context(this._oDummyModel, "a", {});
			};
			this._fnDummyAfterClose = sinon.spy();

			this._oWizardDialogController = new WizardDialogController();
		},

		afterEach: function() {
			this._oWizardDialogController.onExit();
		}
	});

	QUnit.test("Should have initialized controller with viewModel", function(assert) {
		assert.ok(this._oWizardDialogController, "controller initialized");
	});

	QUnit.test("Should create wizard with factory function", function(assert) {
		let sViewPath = "mis.features.indicatorVariant.IndicatorWizard";
		let oDialog = WizardDialogController.createController(sViewPath, {
				undefined: this._oDummyModel,
				vh: this._oDummyModel,
				i18n: this._oResourceModel,
				textObjectRules: this._oDummyModel,
				message: this._oDummyModel,
				rules: this._oDummyModel
			},
			this._fnDummyAfterClose
		);
		assert.ok(oDialog, "controller created with factory function");
	});

});