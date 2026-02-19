sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel) {
	"use strict";

	QUnit.module("WeeklyReportsMain Controller", {

		beforeEach: function() {
			this._oView = sap.ui.xmlview("mis.features.weeklyReports.WeeklyReportsMain");
			this._oController = this._oView.getController();

			this._oController.getRouter = function() {
				return {
					urlForWROrgUnit: function() {},
					urlForWeeklyReport: function() {},
					urlForPeriodIndicatorDetail: function() {},
					urlForIndicatorDetail: function() {},
				};
			};

			const oMockModel = new JSONModel();
			oMockModel.invalidateEntry = function() {};
			this._oController.getView().setModel(oMockModel);

		},

		afterEach: function() {
			this._oView.destroy();
			this._oController.destroy();
		}
	});

	QUnit.test("Should have initialized controller with viewModel", function(assert) {
		// Arrange

		// Act

		// Assert
		assert.ok(this._oController, "controller initialized");
	});


	QUnit.test("Should handle navigated to WR", function(assert) {
		// Arrange
		let oEventParams = {
			"solutionID": "WR",
			"orgUnitID": "50000050",
			"periodID": "CURRENT"
		};
		let oEvent = {
			getParameters: sinon.stub().returns(oEventParams)
		};

		// Act
		this._oController.onInit();
		this._oController._onNavigatedToWR(oEvent);


		// Assert
		assert.ok(this._oController._oViewModel.getProperty("/compileReportEnabled") === false, "no initial selection");
	});

});