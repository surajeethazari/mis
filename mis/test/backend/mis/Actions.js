sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/ui/base/ManagedObject",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel, ODataModel, ManagedObject) {
	"use strict";

	let _sActionID;

	let _sTestOrgUnit = "50000757";
	let _sActionPath = "/ActionSet";


	function createKeyForTextObject(oModel, sID) {
		let oKey = {
			"SharedOrgID": "00000000",
			"MISSolutionID": "A2A",
			"ID": sID,
			"PeriodID": "FUTURE"
		};
		return oModel.createKey(_sActionPath, oKey);
	}

	function getBaseAction(o) {
		return {
			"MISSolutionID": "A2A",
			"PeriodID": "CURRENT",
			"OrgID": _sTestOrgUnit,

			"StartDate": new Date("2020-03-11T00:00:00.000Z"),
			"EndDate": new Date("2022-03-11T00:00:00.000Z"),
			"PersonResp": "890896",
			"OutcomeID": "1",
			"CompletionRate": "000",
			"StatusID": "1",
			"Tasks": [],
			"PerspectiveID": "1",
			"Subject": "Unit Test Action 1",
			"ForceUpdate": false
		};
	}

	QUnit.module("Actions", {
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
			url: "/sap/bc/bsp/sap/zmwtest/test.do",
			success: function(result) {
				assert.ok(true, "testdata was deleted");
				done();
			}
		});
	});

	QUnit.test("Create a new Action in Future", function(assert) {
		let done = assert.async();

		let oAction = getBaseAction();

		this._oModel.create(_sActionPath, oAction, {
			success: function(oData) {
				_sActionID = oData.ID;
				assert.ok(true, "action created");
				done();
			},
			error: function(oError) {
				assert.ok(false, "action could not be created");
				done();
			}
		});
	});


	QUnit.test("Update the Action", function(assert) {
		let done = assert.async();

		let oAction = getBaseAction();
		oAction.Subject = "Updated Test Action 1";
		oAction.ID = _sActionID;
		oAction.PeriodID = "FUTURE";

		this._oModel.create(_sActionPath, oAction, {
			success: function(oData) {
				assert.ok(true, "action updated");
				done();
			},
			error: function(oError) {
				assert.ok(false, "action could not be updated");
				done();
			}
		});
	});

	QUnit.test("Check that there is only one action", function(assert) {
		let done = assert.async();
		$.ajax({
			url: "/sap/opu/odata/NEWMIS/MAIN_SRV/ActionSet/$count?$filter=MISSolutionID eq 'A2A' and PeriodID eq 'FUTURE' and OrgID eq '50000757'",
			success: function(result) {
				assert.ok(result === "1", "count of Actions is 1");
				done();
			}
		});
	});



	QUnit.test("Delete the created action", function(assert) {
		let done = assert.async();

		this._oModel.remove(createKeyForTextObject(this._oModel, _sActionID), {
			eTag: "*",
			success: function(oData) {
				assert.ok(true, "action deleted");
				done();
			},
			error: function(oError) {
				assert.ok(false, "action could not be deleted");
				done();
			}
		});
	});


	QUnit.test("Delete all testdata", function(assert) {
		let done = assert.async();
		$.ajax({
			url: "/sap/bc/bsp/sap/zmwtest/test.do",
			success: function(result) {
				assert.ok(true, "testdata was deleted");
				done();
			}
		});
	});

});