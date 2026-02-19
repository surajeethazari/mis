sap.ui.define([
	"mis/common/models/OrgHierarchyModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(OrgHierarchyModel) {
	"use strict";

	QUnit.module("OrgHierarchyModel", {

		beforeEach: function() {
			this.oModel = new OrgHierarchyModel();
		},

		afterEach: function() {
			this.oModel.destroy();
		}
	});

	function createOrgStructure() {
		return [{
			"OrgName": "Statoil",
			"OrgID": "50000006",
			"OrgParentOrgID": "50000001"
		}, {
			"OrgName": "West",
			"OrgID": "50000007",
			"OrgParentOrgID": "50000006"
		}, {
			"OrgName": "Blah",
			"OrgID": "50000008",
			"OrgParentOrgID": "50000007"
		}, {
			"OrgName": "Blah1",
			"OrgID": "50000009",
			"OrgParentOrgID": "50000008"
		}, {
			"OrgName": "Blah11",
			"OrgID": "50000111",
			"OrgParentOrgID": "50000009"
		}, {
			"OrgName": "Blah2",
			"OrgID": "50000010",
			"OrgParentOrgID": "50000008"
		}, {
			"OrgName": "Blub",
			"OrgID": "50000011",
			"OrgParentOrgID": "50000007"
		}, {
			"OrgName": "Blob",
			"OrgID": "50000012",
			"OrgParentOrgID": "50000007"
		}, {
			"OrgName": "Blob1",
			"OrgID": "50000013",
			"OrgParentOrgID": "50000012"
		}, {
			"OrgName": "Blob2",
			"OrgID": "50000014",
			"OrgParentOrgID": "50000012"
		}];
	}

	QUnit.test("Calculate org hierarchy with empty list", function(assert) {
		// Arrange

		// System under Test

		// Act

		// Assert
		assert.strictEqual(this.oModel._orgHierarchyLookups.length, 0, "Empty org hierarchy lookups has correct length.");
		assert.strictEqual(this.oModel._orgHierarchyTrees.length, 0, "Empty org hierarchy lookups has correct length.");
		assert.deepEqual(this.oModel._orgHierarchyTrees, [], "Org hierarchy trees with empty list was built up correctly");
		assert.deepEqual(this.oModel._orgHierarchyLookups, [],
			"Org hierarchy trees with empty list was built up correctly");

		// Cleanup
	});

	QUnit.test("Calculate org hierarchy with one node", function(assert) {
		// Arrange
		let sSolution = "TEST";

		let oExpected = {
			OrgName: "Statoil",
			OrgID: "50000006",
			OrgParentOrgID: "50000001",
			parent: null,
			children: []
		};

		// System under Test
		this.oModel._setOrgHierarchyData(sSolution, [{
			"OrgName": "Statoil",
			"OrgID": "50000006",
			"OrgParentOrgID": "50000001"
		}]);

		// Act

		// Assert
		assert.deepEqual(this.oModel.getRootOrgUnit(sSolution), oExpected,
			"Org hierarchy tree with one node was built up correctly");

		// Cleanup
	});

	/* eslint-disable camelcase */
	QUnit.test("Calculate org hierachy with full blown list", function(assert) {
		// Arrange
		let sSolution = "TEST";

		let oRoot = {
			OrgName: "Statoil",
			OrgID: "50000006",
			OrgParentOrgID: "50000001",
			parent: null
		};
		let oL1 = {
			OrgName: "West",
			OrgID: "50000007",
			OrgParentOrgID: "50000006",
			parent: oRoot
		};
		let oL2_1 = {
			OrgName: "Blah",
			OrgID: "50000008",
			OrgParentOrgID: "50000007",
			parent: oL1
		};
		let oL3_1 = {
			OrgName: "Blah1",
			OrgID: "50000009",
			OrgParentOrgID: "50000008",
			parent: oL2_1
		};
		let oL4 = {
			OrgName: "Blah11",
			OrgID: "50000111",
			OrgParentOrgID: "50000009",
			parent: oL3_1
		};
		let oL3_2 = {
			OrgName: "Blah2",
			OrgID: "50000010",
			OrgParentOrgID: "50000008",
			parent: oL2_1
		};
		let oL2_2 = {
			OrgName: "Blub",
			OrgID: "50000011",
			OrgParentOrgID: "50000007",
			parent: oL1
		};
		let oL2_3 = {
			OrgName: "Blob",
			OrgID: "50000012",
			OrgParentOrgID: "50000007",
			parent: oL1
		};
		let oL3_3 = {
			OrgName: "Blob1",
			OrgID: "50000013",
			OrgParentOrgID: "50000012",
			parent: oL2_3
		};
		let oL3_4 = {
			OrgName: "Blob2",
			OrgID: "50000014",
			OrgParentOrgID: "50000012",
			parent: oL2_3
		};

		oRoot.children = [oL1];
		oL1.children = [oL2_1, oL2_2, oL2_3];
		oL2_1.children = [oL3_1, oL3_2];
		oL2_2.children = [];
		oL2_3.children = [oL3_3, oL3_4];
		oL3_1.children = [oL4];
		oL3_2.children = [];
		oL3_3.children = [];
		oL3_4.children = [];
		oL4.children = [];

		// System under Test
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// Act

		// Assert
		assert.deepEqual(this.oModel.getRootOrgUnit(sSolution), oRoot, "Org hierarchy tree was built up correctly");

		// Cleanup
	});
	/* eslint-enable camelcase */

	QUnit.test("Calculation of node levels", function(assert) {
		// Arrange
		let sSolution = "TEST";

		// System under Test
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// Act

		// Assert
		assert.equal(this.oModel.getLevel(sSolution, "50000008"), 2, "Node level of search result 1 is correct");
		assert.equal(this.oModel.getLevel(sSolution, "50000009"), 3, "Node level of search result 1 is correct");
		assert.equal(this.oModel.getLevel(sSolution, "50000111"), 4, "Node level of search result 1 is correct");
		assert.equal(this.oModel.getLevel(sSolution, "50000010"), 3, "Node level of search result 1 is correct");

		// Cleanup
	});

	QUnit.test("Calculation of node paths for tooltips", function(assert) {
		// Arrange
		let sSolution = "TEST";

		// System under Test
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// Act

		// Assert
		assert.equal(this.oModel.getFullPath(sSolution, "50000008"), "Statoil / West / Blah",
			"Full path of search result 1 is correct");
		assert.equal(this.oModel.getFullPath(sSolution, "50000009"), "Statoil / West / Blah / Blah1",
			"Full path of search result 1 is correct");
		assert.equal(this.oModel.getFullPath(sSolution, "50000111"), "Statoil / West / Blah / Blah1 / Blah11",
			"Full path of search result 1 is correct");
		assert.equal(this.oModel.getFullPath(sSolution, "50000010"), "Statoil / West / Blah / Blah2",
			"Full path of search result 1 is correct");

		// Cleanup
	});

	QUnit.test("Calculation of node paths for tooltips with custom separators", function(assert) {
		// Arrange
		let sSolution = "TEST";

		// System under Test
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// Act

		// Assert
		assert.equal(this.oModel.getFullPath(sSolution, "50000008", "~"), "Statoil~West~Blah",
			"Full path of search result 1 is correct");
		assert.equal(this.oModel.getFullPath(sSolution, "50000009", "~"), "Statoil~West~Blah~Blah1",
			"Full path of search result 1 is correct");
		assert.equal(this.oModel.getFullPath(sSolution, "50000111", "~"), "Statoil~West~Blah~Blah1~Blah11",
			"Full path of search result 1 is correct");
		assert.equal(this.oModel.getFullPath(sSolution, "50000010", "~"), "Statoil~West~Blah~Blah2",
			"Full path of search result 1 is correct");

		// Cleanup
	});

});