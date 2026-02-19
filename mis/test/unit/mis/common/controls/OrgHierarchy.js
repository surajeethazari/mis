sap.ui.define([
	"mis/common/controls/OrgHierarchy",
	"mis/common/models/OrgHierarchyModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(OrgHierarchy, OrgHierarchyModel) {
	"use strict";

	QUnit.module("OrgHierarchy", {

		beforeEach: function() {
			this.oModel = new OrgHierarchyModel();
			this.oOrgHierarchy = new OrgHierarchy();
		},

		afterEach: function() {
			this.oModel.destroy();
			this.oOrgHierarchy.destroy();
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

	QUnit.test("Root should be default org unit", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "");

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 0, "Number of breadcrumbs correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 2, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Statoil", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "West", "Subtree node 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 0, "Number of siblings is correct");

		// Cleanup
	});

	QUnit.test("Navigate several levels in org hierarchy to a node", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Blah

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 2, "Number of breadcrumbs correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 3, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blah", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "Blah1", "Subtree node 2 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[2].OrgName, "Blah2", "Subtree node 3 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 2, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blub", "Sibling 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[1].OrgName, "Blob", "Sibling 2 is correct");

		// Cleanup
	});

	QUnit.test("Navigate several levels in org hierarchy to a leave", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000010"); //Blah2

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 2, "Number of breadcrumbs correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 3, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blah", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "Blah1", "Subtree node 2 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[2].OrgName, "Blah2", "Subtree node 3 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 2, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blub", "Sibling 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[1].OrgName, "Blob", "Sibling 2 is correct");

		// Cleanup
	});

	//TODO: Repeat last test with Blah11

	//TODO: Test resulting list

	//TODO: Test selection of non-existing org id

	QUnit.test("Search with several search results", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "");
		this.oOrgHierarchy.setSearchQuery("Blah");

		// Assert
		assert.equal(this.oOrgHierarchy._aSearchResults.length, 4, "Number of search results is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[0].OrgName, "Blah", "Search result 1 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[1].OrgName, "Blah1", "Search result 2 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[2].OrgName, "Blah11", "Search result 3 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[3].OrgName, "Blah2", "Search result 4 is correct");
		assert.equal(this.oOrgHierarchy._aBreadcrumbs.length, 0, "Number of breadcrumbs correct");
		assert.equal(this.oOrgHierarchy._aSubtree.length, 0, "Number of subtrees is correct");
		assert.equal(this.oOrgHierarchy._aSiblings.length, 0, "Number of siblings is correct");

		// Cleanup
	});

	QUnit.test("Search with one search result", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "");
		this.oOrgHierarchy.setSearchQuery("Blub");

		// Assert
		assert.equal(this.oOrgHierarchy._aSearchResults.length, 1, "Number of search results is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[0].OrgName, "Blub", "Search result 1 is correct");
		assert.equal(this.oOrgHierarchy._aBreadcrumbs.length, 0, "Number of breadcrumbs correct");
		assert.equal(this.oOrgHierarchy._aSubtree.length, 0, "Number of subtrees is correct");
		assert.equal(this.oOrgHierarchy._aSiblings.length, 0, "Number of siblings is correct");

		// Cleanup
	});

	QUnit.test("Search with no search results", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "");
		this.oOrgHierarchy.setSearchQuery(
			"fgsuigfsdauifsgdahfugsdahfuisgdahfuigsdyfuigafdauzfgazusdfgsdauifgsdauilgfsdauifgsdauifgsdaui");

		// Assert
		assert.equal(this.oOrgHierarchy._aSearchResults.length, 0, "Number of search results is correct");
		assert.equal(this.oOrgHierarchy._aBreadcrumbs.length, 0, "Number of breadcrumbs correct");
		assert.equal(this.oOrgHierarchy._aSubtree.length, 0, "Number of subtrees is correct");
		assert.equal(this.oOrgHierarchy._aSiblings.length, 0, "Number of siblings is correct");

		// Cleanup
	});

	QUnit.test("Search case insensitive", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "");
		this.oOrgHierarchy.setSearchQuery("blah");

		// Assert
		assert.equal(this.oOrgHierarchy._aSearchResults.length, 4, "Number of search results is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[0].OrgName, "Blah", "Search result 1 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[1].OrgName, "Blah1", "Search result 2 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[2].OrgName, "Blah11", "Search result 3 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[3].OrgName, "Blah2", "Search result 4 is correct");
		assert.equal(this.oOrgHierarchy._aBreadcrumbs.length, 0, "Number of breadcrumbs correct");
		assert.equal(this.oOrgHierarchy._aSubtree.length, 0, "Number of subtrees is correct");
		assert.equal(this.oOrgHierarchy._aSiblings.length, 0, "Number of siblings is correct");

		// Cleanup
	});

	QUnit.test("Search with partial query and find several search results", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "");
		this.oOrgHierarchy.setSearchQuery("lo");

		// Assert
		assert.equal(this.oOrgHierarchy._aSearchResults.length, 3, "Number of search results is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[0].OrgName, "Blob", "Search result 1 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[1].OrgName, "Blob1", "Search result 2 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[2].OrgName, "Blob2", "Search result 3 is correct");
		assert.equal(this.oOrgHierarchy._aBreadcrumbs.length, 0, "Number of breadcrumbs correct");
		assert.equal(this.oOrgHierarchy._aSubtree.length, 0, "Number of subtrees is correct");
		assert.equal(this.oOrgHierarchy._aSiblings.length, 0, "Number of siblings is correct");

		// Cleanup
	});

	QUnit.test("Search in combination with selection of an org unit", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Blah
		this.oOrgHierarchy.setSearchQuery("Blah");

		// Assert
		assert.equal(this.oOrgHierarchy._aSearchResults.length, 4, "Number of search results is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[0].OrgName, "Blah", "Search result 1 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[1].OrgName, "Blah1", "Search result 2 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[2].OrgName, "Blah11", "Search result 3 is correct");
		assert.equal(this.oOrgHierarchy._aSearchResults[3].OrgName, "Blah2", "Search result 4 is correct");
		assert.equal(this.oOrgHierarchy._aBreadcrumbs.length, 0, "Number of breadcrumbs correct");
		assert.equal(this.oOrgHierarchy._aSubtree.length, 0, "Number of subtrees is correct");
		assert.equal(this.oOrgHierarchy._aSiblings.length, 0, "Number of siblings is correct");

		// Cleanup
	});

	QUnit.test("Reset search after search", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Blah
		this.oOrgHierarchy.setSearchQuery("Blah");
		this.oOrgHierarchy.setSearchQuery("");

		// Assert
		assert.equal(this.oOrgHierarchy._aSearchResults.length, 0, "Number of search results is correct");
		assert.notEqual(this.oOrgHierarchy._aBreadcrumbs.length, 0, "Number of breadcrumbs correct");
		assert.notEqual(this.oOrgHierarchy._aSubtree.length, 0, "Number of subtrees is correct");
		assert.notEqual(this.oOrgHierarchy._aSiblings.length, 0, "Number of siblings is correct");

		// Cleanup
	});

	QUnit.test("Check for root node", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Blah

		// Assert
		assert.equal(this.oOrgHierarchy._isRoot(this.oOrgHierarchy._aBreadcrumbs[0]), true, "Breadcrumb 1 is root");
		assert.equal(this.oOrgHierarchy._isRoot(this.oOrgHierarchy._aBreadcrumbs[1]), false, "Breadcrumb 2 is not root");

		assert.equal(this.oOrgHierarchy._isRoot(this.oOrgHierarchy._aSubtree[0]), false, "Subtree node 1 is not root");
		assert.equal(this.oOrgHierarchy._isRoot(this.oOrgHierarchy._aSubtree[1]), false, "Subtree node 2 is not root");
		assert.equal(this.oOrgHierarchy._isRoot(this.oOrgHierarchy._aSubtree[2]), false, "Subtree node 3 is not root");

		assert.equal(this.oOrgHierarchy._isRoot(this.oOrgHierarchy._aSiblings[0]), false, "Sibling 1 is not root");
		assert.equal(this.oOrgHierarchy._isRoot(this.oOrgHierarchy._aSiblings[1]), false, "Sibling 2 is not root");

		// Cleanup
	});

	QUnit.test("Check of collapse", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Blah
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Blah

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 2, "Number of breadcrumbs correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 1, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blah", "Subtree node 1 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 2, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blub", "Sibling 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[1].OrgName, "Blob", "Sibling 2 is correct");

		// Cleanup
	});

	QUnit.test("Check of expand after collapse", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Blah
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Blah
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Blah

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 2, "Number of breadcrumbs correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 3, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blah", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "Blah1", "Subtree node 2 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[2].OrgName, "Blah2", "Subtree node 3 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 2, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blub", "Sibling 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[1].OrgName, "Blob", "Sibling 2 is correct");

		// Cleanup
	});

	QUnit.test("Check of expand reset on navigate to another parent", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Open Blah
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Collapse Blah
		this.oOrgHierarchy.setSelection(sSolution, "50000012"); //Open Blob

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 2, "Number of breadcrumbs is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 3, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blob", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "Blob1", "Subtree node 2 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[2].OrgName, "Blob2", "Subtree node 3 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 2, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blah", "Sibling 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[1].OrgName, "Blub", "Sibling 2 is correct");

		// Cleanup
	});

	QUnit.test("Check of collapse on navigate from child to parent without collapseParent flag", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000009"); //Open Blah1
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Collapse Blah

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 2, "Number of breadcrumbs correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 3, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blah", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "Blah1", "Subtree node 2 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[2].OrgName, "Blah2", "Subtree node 3 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 2, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blub", "Sibling 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[1].OrgName, "Blob", "Sibling 2 is correct");

		// Cleanup
	});

	QUnit.test("Check of collapse on navigate from child to parent with collapseParent flag", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");
		this.oOrgHierarchy.setCollapseParent(true);

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000010"); //Open Blah2
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Collapse Blah

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 2, "Number of breadcrumbs correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 1, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blah", "Subtree node 1 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 2, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blub", "Sibling 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[1].OrgName, "Blob", "Sibling 2 is correct");

		// Cleanup
	});

	QUnit.test("Check of collapse on navigate from child to parent breadcrumb with collapseParent flag", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");
		this.oOrgHierarchy.setCollapseParent(true);

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000009"); //Open Blah1
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Collapse Blah

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 2, "Number of breadcrumbs correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 3, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blah", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "Blah1", "Subtree node 2 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[2].OrgName, "Blah2", "Subtree node 3 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 2, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blub", "Sibling 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[1].OrgName, "Blob", "Sibling 2 is correct");

		// Cleanup
	});

	QUnit.test("Check of non-collapse on reselect same child again without collapseParent flag", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");
		this.oOrgHierarchy.setCollapseParent(false);

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000111"); //Open Blah11
		this.oOrgHierarchy.setSelection(sSolution, "50000111"); //Reselect Blah11

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 3, "Number of breadcrumbs correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[2].OrgName, "Blah", "Breadcrumb 3 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 2, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blah1", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "Blah11", "Subtree node 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 1, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blah2", "Sibling 1 is correct");

		// Cleanup
	});

	QUnit.test("Check of non-collapse on reselect same child again with collapseParent flag", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");
		this.oOrgHierarchy.setCollapseParent(true);

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000111"); //Open Blah11
		this.oOrgHierarchy.setSelection(sSolution, "50000111"); //Reselect Blah11

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 3, "Number of breadcrumbs correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[2].OrgName, "Blah", "Breadcrumb 3 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 2, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blah1", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "Blah11", "Subtree node 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 1, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blah2", "Sibling 1 is correct");

		// Cleanup
	});

	QUnit.test("Check selection without toggle", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Open Blah
		this.oOrgHierarchy.setSelection(sSolution, "50000008", false); //Reselect Blah without expand/collapse toggle

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 2, "Number of breadcrumbs correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 3, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blah", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "Blah1", "Subtree node 2 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[2].OrgName, "Blah2", "Subtree node 3 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 2, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blub", "Sibling 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[1].OrgName, "Blob", "Sibling 2 is correct");

		// Cleanup
	});

	QUnit.test("Check selection without toggle and navigation afterwards", function(assert) {
		// Arrange
		let sSolution = "TEST";
		this.oModel._setOrgHierarchyData(sSolution, createOrgStructure());

		// System under Test
		this.oOrgHierarchy.setModel(this.oModel, "orgHierarchy");

		// Act
		this.oOrgHierarchy.setSelection(sSolution, "50000008"); //Open Blah
		this.oOrgHierarchy.setSelection(sSolution, "50000008", false); //Reselect Blah without expand/collapse toggle
		this.oOrgHierarchy.setSelection(sSolution, "50000012"); //Open Blob

		// Assert
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs.length, 2, "Number of breadcrumbs is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[0].OrgName, "Statoil", "Breadcrumb 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aBreadcrumbs[1].OrgName, "West", "Breadcrumb 2 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSubtree.length, 3, "Number of subtrees is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[0].OrgName, "Blob", "Subtree node 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[1].OrgName, "Blob1", "Subtree node 2 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSubtree[2].OrgName, "Blob2", "Subtree node 3 is correct");

		assert.deepEqual(this.oOrgHierarchy._aSiblings.length, 2, "Number of siblings is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[0].OrgName, "Blah", "Sibling 1 is correct");
		assert.deepEqual(this.oOrgHierarchy._aSiblings[1].OrgName, "Blub", "Sibling 2 is correct");

		// Cleanup
	});


});