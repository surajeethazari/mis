sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/ui/base/ManagedObject",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel, ODataModel, ManagedObject) {
	"use strict";

	let _sRiskID;

	let _sTestOrgUnit = "50000757";
	let _sRiskPath = "/RiskSet";


	function createKeyForTextObject(oModel, sID) {
		let oKey = {
			"SharedOrgID": "00000000",
			"MISSolutionID": "A2A",
			"ID": sID,
			"PeriodID": "FUTURE"
		};
		return oModel.createKey(_sRiskPath, oKey);
	}

	function getBaseRisk(o) {
		return {
			"MISSolutionID": "A2A",
			"PeriodID": "CURRENT",
			"OrgID": _sTestOrgUnit,

			"StartDate": new Date("2020-03-11T00:00:00.000Z"),
			"EndDate": new Date("2022-03-11T00:00:00.000Z"),
			"Subject": "Unit Test Action 1",

			"BackgroundKnowledgeID": "3",
			"ReputationalEffect": false,
			"DownsideImpact": -1,
			"DownsideProbability": -1,
			"MarkerID": "1",
			"RiskID": "a",
			"RiskCategoryID": "1",
			"PerspectiveID": "1"
		};
	}

	QUnit.module("Risks", {
		beforeEach: function() {
			this._oModel = new ODataModel("/sap/opu/odata/NEWMIS/MAIN_SRV");
		},

		afterEach: function() {
			this._oModel.destroy();
		}
	});

	QUnit.test("Delete all testdata", function(assert) {
		let done = assert.async();
		$.ajax({
			url: "/sap(bD1lbiZjPTIxNQ==)/bc/bsp/sap/zmwtest/test.do",
			success: function(result) {
				assert.ok(true, "testdata was deleted");
				done();
			}
		});
	});

	QUnit.test("Create a new Risk in Future", function(assert) {
		let done = assert.async();

		let oRisk = getBaseRisk();

		this._oModel.create(_sRiskPath, oRisk, {
			success: function(oData) {
				_sRiskID = oData.ID;
				assert.ok(true, "risk created");
				done();
			},
			error: function(oError) {
				assert.ok(false, "risk could not be created");
				done();
			}
		});
	});


	QUnit.test("Update the Risk", function(assert) {
		let done = assert.async();

		let oRisk = getBaseRisk();
		oRisk.Subject = "Updated Test Risk 1";
		oRisk.ID = _sRiskID;
		oRisk.PeriodID = "FUTURE";

		this._oModel.update(createKeyForTextObject(this._oModel, _sRiskID), oRisk, {
			eTag: "*",
			success: function(oData) {
				assert.ok(true, "risk updated");
				done();
			},
			error: function(oError) {
				assert.ok(false, "risk could not be updated");
				done();
			}
		});
	});

	QUnit.test("Check that there is only one risk", function(assert) {
		let done = assert.async();
		$.ajax({
			url: "/sap/opu/odata/NEWMIS/MAIN_SRV/RiskSet/$count?$filter=MISSolutionID eq 'A2A' and PeriodID eq 'FUTURE' and OrgID eq '50000757'",
			success: function(result) {
				assert.ok(result === "1", "count of Risks is 1");
				done();
			}
		});
	});

	QUnit.test("Delete the created risk", function(assert) {
		let done = assert.async();

		this._oModel.remove(createKeyForTextObject(this._oModel, _sRiskID), {
			eTag: "*",
			success: function(oData) {
				assert.ok(true, "risk deleted");
				done();
			},
			error: function(oError) {
				assert.ok(false, "risk could not be deleted");
				done();
			}
		});
	});


	QUnit.test("Delete all testdata", function(assert) {
		let done = assert.async();
		$.ajax({
			url: "/sap(bD1lbiZjPTIxNQ==)/bc/bsp/sap/zmwtest/test.do",
			success: function(result) {
				assert.ok(true, "testdata was deleted");
				done();
			}
		});
	});

});