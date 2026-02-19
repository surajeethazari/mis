sap.ui.define([
	"mis/features/indicatorVariant/IndicatorVariantLogic",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(IndicatorVariantLogic) {
	"use strict";

	QUnit.module("IndicatorVariantLogic", {

		beforeEach: function() {

			this._oDummyViewModel = new sap.ui.model.json.JSONModel();
			this._oDummyODataModel = new sap.ui.model.json.JSONModel();
			this._oDummyContext = new sap.ui.model.Context(this._oDummyODataModel, "/", {});

			this._oIVLogic = new IndicatorVariantLogic();
		},

		afterEach: function() {
			this._oIVLogic.destroy();
			this._oIVLogic = null;
		}
	});

	QUnit.test("Should have initialized IndicatorVariantLogic", function(assert) {
		assert.ok(this._oIVLogic, "IndicatorVariantLogic instantiated");
	});


	QUnit.test("Should activate step 2 button after selection of report definition", function(assert) {
		assert.strictEqual(this._oDummyViewModel.getProperty("/bWizNextStepEnabled"), undefined);

		this._oIVLogic._oSelectedReportDefinition = {};
		this._oIVLogic.setMISSolutionID("WR");
		this._oIVLogic.calculatePreselection(this._oDummyODataModel, this._oDummyContext, this._oDummyViewModel);

		assert.strictEqual(this._oDummyViewModel.getProperty("/bWizNextStepEnabled"), true);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bPerspectiveSelectVisible"), false);
	});


	QUnit.test("Should activate and preselect GENERATING METHOD radio buttons (Step2)", function(assert) {
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep2GeneratingMethodManualEnabled"), undefined);

		this._oIVLogic._oSelectedReportDefinition = {
			ManualReportAllowed: false,
			ExternalReferenceAllowed: false
		};
		this._oIVLogic.calculatePreselection(this._oDummyODataModel, this._oDummyContext, this._oDummyViewModel);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep2GeneratingMethodManualEnabled"), false);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep3GeneratingMethodExternalReferenceEnabled"), false);
		assert.strictEqual(this._oDummyODataModel.getProperty("GeneratingMethod", this._oDummyContext), "2");

		this._oIVLogic._oSelectedReportDefinition = {
			ManualReportAllowed: true
		};
		this._oIVLogic.calculatePreselection(this._oDummyODataModel, this._oDummyContext, this._oDummyViewModel);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep2GeneratingMethodManualEnabled"), true);

		this._oIVLogic._oSelectedReportDefinition = {
			ExternalReferenceAllowed: true
		};
		this._oIVLogic.calculatePreselection(this._oDummyODataModel, this._oDummyContext, this._oDummyViewModel);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep2GeneratingMethodExternalReferenceEnabled"), true);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep4DisplayForecastEnabled"), true);


		// assert.strictEqual(this._oDummyODataModel.getProperty("GeneratingMethod", this._oDummyContext), undefined);
	});

	QUnit.test("From Defect: RBG Live/published not selectable", function(assert) {
		assert.strictEqual(this._oDummyViewModel.getProperty("/bPublishingModeRadioButtonGroupEnabled"), undefined);

		this._oIVLogic._oSelectedReportDefinition = {};

		this._oIVLogic._oSelectedStep2ReportTemplate = {
			"PublishingModeLive": true,
			"PublishingModePublished": true
		};

		this._oIVLogic.calculatePreselection(this._oDummyODataModel, this._oDummyContext, this._oDummyViewModel);

		assert.strictEqual(this._oDummyViewModel.getProperty("/bPublishingModeRadioButtonGroupEnabled"), true);
	});

	QUnit.test("_isRepDefOrRepTemplAllowed", function(assert) {
		let oMockTempl = {
			A2AAllowed: false,
			PRAllowed: false,
			WRAllowed: false
		};
		assert.strictEqual(this._oIVLogic._isRepDefOrRepTemplAllowed("A2A", oMockTempl), false);
		assert.strictEqual(this._oIVLogic._isRepDefOrRepTemplAllowed("PR", oMockTempl), false);
		assert.strictEqual(this._oIVLogic._isRepDefOrRepTemplAllowed("WR", oMockTempl), false);

		oMockTempl = {
			A2AAllowed: true,
			PRAllowed: true,
			WRAllowed: true
		};
		assert.strictEqual(this._oIVLogic._isRepDefOrRepTemplAllowed("A2A", oMockTempl), true);
		assert.strictEqual(this._oIVLogic._isRepDefOrRepTemplAllowed("PR", oMockTempl), true);
		assert.strictEqual(this._oIVLogic._isRepDefOrRepTemplAllowed("WR", oMockTempl), true);
	});

	QUnit.test("Step234 RadioButton External Refrence enabled", function(assert) {
		this._oIVLogic._oSelectedReportDefinition = {
			ExternalReferenceAllowed: true
		};
		this._oIVLogic.calculatePreselection(this._oDummyODataModel, this._oDummyContext, this._oDummyViewModel);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep2GeneratingMethodExternalReferenceEnabled"), true);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep3GeneratingMethodExternalReferenceEnabled"), true);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep4GeneratingMethodExternalReferenceEnabled"), true);
	});

	QUnit.test("Step234 RadioButton External Refrence enabled", function(assert) {
		this._oIVLogic._oSelectedReportDefinition = {
			ExternalReferenceAllowed: true
		};
		this._oIVLogic.calculatePreselection(this._oDummyODataModel, this._oDummyContext, this._oDummyViewModel);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep2GeneratingMethodExternalReferenceEnabled"), true);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep3GeneratingMethodExternalReferenceEnabled"), true);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep4GeneratingMethodExternalReferenceEnabled"), true);
	});

	QUnit.test("Step34 RadioButton External Refrence preselection", function(assert) {
		//fake that no step3 and step4 templates were found
		this._oIVLogic._enableDisableDrillDownAndForecast(
			this._oDummyODataModel,
			this._oDummyContext,
			this._oDummyViewModel,
			0,
			0
		);

		this._oDummyODataModel.setProperty("DisplayDrilldown", true, this._oDummyContext);
		this._oDummyODataModel.setProperty("DisplayTargetForecast", true, this._oDummyContext);

		this._oIVLogic._oSelectedReportDefinition = {
			ExternalReferenceAllowed: true
		};

		this._oIVLogic.calculatePreselection(this._oDummyODataModel, this._oDummyContext, this._oDummyViewModel);

		//step34 should display the "no template available" Text
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep3NoDrillDownTemplateAvailableVisible"), true);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep4NoDrillDownTemplateAvailableVisible"), true);

		//report definition is set so we should see the "open report definition link"
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep1OpenReportDefinitionLinkVisible"), true);

		//also the perspective can be selected
		assert.strictEqual(this._oDummyViewModel.getProperty("/bPerspectiveSelectEnabled"), true);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bPerspectiveSelectVisible"), true);


		//step234 did not select a reportTemplate -> no templates and links visibilites
		assert.strictEqual(this._oDummyViewModel.getProperty("/bReportTemplateVisible"), false);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep3ReportTemplateVisible"), false);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep4ReportTemplateVisible"), false);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep2OpenReportLinkVisible"), false);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep3OpenReportLinkVisible"), false);
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep4OpenReportLinkVisible"), false);

		//check preselection of external ref generating methods
		assert.strictEqual(this._oDummyODataModel.getProperty("/DrilldownGeneratingMethod", this._oDummyContext), "3");
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep3ExternalReferenceURLVisible"), true);
		assert.strictEqual(this._oDummyODataModel.getProperty("/TargetForecastGeneratingMethod", this._oDummyContext), "3");
		assert.strictEqual(this._oDummyViewModel.getProperty("/bStep4ExternalReferenceURLVisible"), true);
	});

});