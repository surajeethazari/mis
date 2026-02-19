sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"mis/features/weeklyReports/WeeklyReportDetail.controller",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel, WeeklyReportDetailController) {
	"use strict";

	QUnit.module("WeeklyReportsDetail Controller", {

		beforeEach: function() {
			this._oResourceBundle = {
				getText: sinon.stub()
			};

			this._oDummyComponent = {
				getModel: sinon.stub().returns({
					getResourceBundle: sinon.stub().returns(this._oResourceBundle)
				})
			};
			WeeklyReportDetailController.prototype.getOwnerComponent = sinon.stub().returns(this._oDummyComponent);

			this._oView = sap.ui.xmlview("mis.features.weeklyReports.WeeklyReportDetail");
			this._oController = this._oView.getController();

			//add dummy router to controller
			this._oDummyRouter = {
				navToOrgUnit: sinon.stub(),
				navToStartOrgUnit: sinon.stub(),
				navToA2AStartOrgUnit: sinon.stub(),
				setNavigationData: sinon.spy(),
				attachEvent: sinon.spy(),
				detachEvent: sinon.spy()
			};
			this._oController.getRouter = sinon.stub().returns(this._oDummyRouter);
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

	QUnit.test("Should clear Texts after hide", function(assert) {
		// Arrange

		// Act	
		this._oController.onAfterHide();

		// Assert
		let aTexts = this._oController._oViewModel.getProperty("/Texts");
		assert.ok(aTexts.length === 0, "Texts are empty");
	});

	QUnit.test("Should copy 7 fields in case of copy", function(assert) {
		// Arrange
		let oDummyODataModel = {
			setProperty: sinon.stub()
		};
		let oWeeklyReport = {
			PersonResponsible: {

			},
			CopyProperties: {

			}
		};

		// Act	
		this._oController._copyWRFields(oDummyODataModel, undefined, oWeeklyReport, "1");

		// Assert
		assert.ok(oDummyODataModel.setProperty.callCount === 7, "Texts are empty");
	});


	QUnit.test("Should merge texts from WeeklyReports into texts array: 2 to 2", function(assert) {
		// Arrange
		let aTargetTexts = [{
			"TextID": "2",
			"TextName": "HSE"
		}, {
			"TextID": "3",
			"TextName": "People and Organization"
		}];
		let aWeeklyReports = [{
			"OrgName": "BBB",
			"Texts": {
				"results": [{
					"ID": "E41D2D78-AE40-1ED6-A89B-B18FDF714BBF",
					"TextID": "2",
					"TextName": "HSE",
					"TextData": "ASDF\n"
				}, {
					"ID": "E41D2D78-AE40-1ED6-A89B-B18FDF716BBF",
					"TextID": "3",
					"TextName": "People and Organization",
					"TextData": "DDD\n"
				}]
			}
		}, {
			"OrgName": "SAP",
			"Texts": {
				"results": [{
					"ID": "E41D2D78-AE40-1ED6-A99B-35CF8A7EECA8",
					"TextID": "2",
					"TextName": "HSE",
					"TextData": "BLI\n"
				}, {
					"ID": "E41D2D78-AE40-1ED6-A99B-35CF8A7F0CA8",
					"TextID": "3",
					"TextName": "People and Organization",
					"TextData": "BLA\n"
				}]
			}
		}];

		let aExpectedResults = [{
			"TextID": "2",
			"TextName": "HSE",
			"TextData": "BBB\n\nASDF\n\nSAP\n\nBLI\n\n"
		}, {
			"TextID": "3",
			"TextName": "People and Organization",
			"TextData": "BBB\n\nDDD\n\nSAP\n\nBLA\n\n"
		}];


		// Act	
		this._oController._mergeTextsFromWeeklyReportsIntoTexts(aTargetTexts, aWeeklyReports, true);

		// Assert
		assert.deepEqual(aTargetTexts, aExpectedResults, "Texts merged correctly");
	});


	QUnit.test("Should merge texts from WeeklyReports into texts array: 1 Text not matchable", function(assert) {
		// Arrange
		let aTargetTexts = [{
			"TextID": "2",
			"TextName": "HSE"
		}, {
			"TextID": "3",
			"TextName": "People and Organization"
		}];
		let aWeeklyReports = [{
			"OrgName": "BBB",
			"Texts": {
				"results": [{
					"ID": "E41D2D78-AE40-1ED6-A89B-B18FDF714BBF",
					"TextID": "1",
					"TextName": "AAA",
					"TextData": "ASDF\n"
				}, {
					"ID": "E41D2D78-AE40-1ED6-A89B-B18FDF716BBF",
					"TextID": "3",
					"TextName": "People and Organization",
					"TextData": "DDD\n"
				}]
			}
		}, {
			"OrgName": "SAP",
			"Texts": {
				"results": [{
					"ID": "E41D2D78-AE40-1ED6-A99B-35CF8A7EECA8",
					"TextID": "2",
					"TextName": "HSE",
					"TextData": "BLI\n"
				}, {
					"ID": "E41D2D78-AE40-1ED6-A99B-35CF8A7F0CA8",
					"TextID": "3",
					"TextName": "People and Organization",
					"TextData": "BLA\n"
				}]
			}
		}];

		let aExpectedResults = [{
			"TextID": "2",
			"TextName": "HSE",
			"TextData": "SAP\n\nBLI\n\n"
		}, {
			"TextID": "3",
			"TextName": "People and Organization",
			"TextData": "BBB\n\nDDD\n\nSAP\n\nBLA\n\n"
		}];


		// Act	
		this._oController._mergeTextsFromWeeklyReportsIntoTexts(aTargetTexts, aWeeklyReports, true);

		// Assert
		assert.deepEqual(aTargetTexts, aExpectedResults, "Texts merged correctly");
	});


	QUnit.test("Should check batchResponse for WR content", function(assert) {
		// Arrange
		let oBatchResponse = {};

		let bRes = this._oController._batchResponseIsWeeklyReport(oBatchResponse);
		assert.ok(bRes === false, "success");
		oBatchResponse = {
			"statusCode": "200",
			"statusText": "OK",
			"data": {
				"__metadata": {
					"type": "/NEWMIS_MAIN_SRV.WeeklyReport"
				}
			}
		};
		bRes = this._oController._batchResponseIsWeeklyReport(oBatchResponse);
		assert.ok(bRes === true, "success");
	});

	QUnit.test("Should check batchResponse for CalendarWeekVH content", function(assert) {
		// Arrange
		let oBatchResponse = {};

		let bRes = this._oController._batchResponseIsCalendarWeekVH(oBatchResponse);
		assert.ok(bRes === false, "success");
		oBatchResponse = {
			"data": {
				"results": [{
					"__metadata": {
						"type": "/NEWMIS_MAIN_SRV.WRCalendarWeekVH"
					}
				}]
			}
		};
		bRes = this._oController._batchResponseIsCalendarWeekVH(oBatchResponse);
		assert.ok(bRes === true, "success");
	});


	QUnit.test("Should create Texts array based on CalendarWeek", function(assert) {
		// Arrange
		let aExpectedTexts = [{
			"PeriodID": undefined,
			"TextID": "2",
			"TextName": "HSE"
		}, {
			"PeriodID": undefined,
			"TextID": "3",
			"TextName": "People and Organization"
		}];
		let sCalendarWeekID = "201644";

		let aWRTextIDs = [{
			"PeriodID": "201644",
			"TextID": "2",
			"TextName": "HSE"
		}, {
			"PeriodID": "201644",
			"TextID": "3",
			"TextName": "People and Organization"
		}, {
			"PeriodID": "201645",
			"TextID": "2",
			"TextName": "HSE2"
		}, {
			"PeriodID": "201645",
			"TextID": "3",
			"TextName": "People and Organization2"
		}];

		let oDummyTextIDsModel = {
			getData: sinon.stub().returns(aWRTextIDs)
		};

		let oDummyOwnerComponent = {
			getModel: sinon.stub().returns(oDummyTextIDsModel)
		};

		this._oController.getOwnerComponent = sinon.stub().returns(oDummyOwnerComponent);

		let aWRTexts = this._oController._createTextsFromCalendarWeek(sCalendarWeekID);
		assert.deepEqual(aWRTexts, aExpectedTexts, "success");

	});


	QUnit.test("Should check batchResponse of deep update", function(assert) {
		// Arrange
		let iRequestsInChangesetCount = 3;
		let oBatchResponse = {};

		let bRes = this._oController._wasDeepUpdateBatchRequestSuccessfull(oBatchResponse, iRequestsInChangesetCount);
		assert.ok(bRes === false, "success");
		oBatchResponse = {
			"__batchResponses": [{
				"__changeResponses": [{
					"statusCode": "204",
					"statusText": "No Content",
					"body": ""
				}, {
					"statusCode": "201",
					"statusText": "Created"
				}, {
					"statusCode": "201",
					"statusText": "Created"
				}]
			}]
		};
		bRes = this._oController._wasDeepUpdateBatchRequestSuccessfull(oBatchResponse, iRequestsInChangesetCount);
		assert.ok(bRes === true, "success");
	});

});