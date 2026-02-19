sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"mis/features/exportDialogs/ExportDialogController",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel, ExportDialogController) {
	"use strict";

	function getDummyTables() {
		let aTables = [{
			selectAll: sinon.spy(),
			clearSelection: sinon.spy(),
			attachBusyStateChanged: sinon.spy(),
			getBusy: sinon.stub().returns(false)
		}, {
			selectAll: sinon.spy(),
			clearSelection: sinon.spy(),
			attachBusyStateChanged: sinon.spy(),
			getBusy: sinon.stub().returns(true)
		}];
		return aTables;
	}

	QUnit.module("Export Dialogs", {

		beforeEach: function() {
			this._oExportDialogController = new ExportDialogController();

			this._oResourceBundle = {
				getText: sinon.stub()
			};

			this._oModel = {
				getResourceBundle: sinon.stub().returns(this._oResourceBundle)
			};

			this._oDummyComponent = {
				getModel: sinon.stub().returns(this._oModel)
			};
			ExportDialogController.prototype.getOwnerComponent = sinon.stub().returns(this._oDummyComponent);
		},

		afterEach: function() {
			this._oExportDialogController.destroy();
		}
	});

	QUnit.test("Should have initialized controller with viewModel", function(assert) {
		assert.ok(this._oExportDialogController, "controller initialized");
	});

	QUnit.test("Should be able to initialize Exports Dialog for A2A", function(assert) {
		// Arrange

		// Act	
		let oView = sap.ui.xmlview("mis.features.exportDialogs.ExportA2A");
		let oController = oView.getController();

		// Assert
		assert.ok(oController, "controller initialized");
		assert.ok(oView, "view initialized");
	});

	QUnit.test("Should be able to initialize Exports Dialog for PR", function(assert) {
		// Arrange

		// Act	
		let oView = sap.ui.xmlview("mis.features.exportDialogs.ExportPR");
		let oController = oView.getController();

		// Assert
		assert.ok(oController, "controller initialized");
		assert.ok(oView, "view initialized");
	});

	QUnit.test("Should be able to initialize Exports Dialog for WR", function(assert) {
		// Arrange

		// Act	
		let oView = sap.ui.xmlview("mis.features.exportDialogs.ExportWR");
		let oController = oView.getController();

		// Assert
		assert.ok(oController, "controller initialized");
		assert.ok(oView, "view initialized");
	});

	QUnit.test("Should call selectAll on all tables", function(assert) {
		// Arrange
		let aTables = getDummyTables();
		this._oExportDialogController._getTableControls = sinon.stub().returns(aTables);

		// Act
		this._oExportDialogController._onSelectAllPressed();

		// Assert
		assert.ok(aTables[0].selectAll.called, "table1 everything selected");
		assert.ok(aTables[1].selectAll.called, "table2 everything selected");
	});

	QUnit.test("Should call clearSelection on all tables", function(assert) {
		// Arrange
		let aTables = getDummyTables();
		this._oExportDialogController._getTableControls = sinon.stub().returns(aTables);

		// Act
		this._oExportDialogController._onDeselectAllPressed();

		// Assert
		assert.ok(aTables[0].clearSelection.called, "table1 everything cleared");
		assert.ok(aTables[1].clearSelection.called, "table2 everything cleared");
	});

	QUnit.test("Should call attachBusyStateChanged on all tables", function(assert) {
		// Arrange
		let aTables = getDummyTables();

		// Act
		this._oExportDialogController._attachBusyStateChanged(aTables);
		this._oExportDialogController._attachBusyStateChanged([]);

		// Assert
		assert.ok(aTables[0].attachBusyStateChanged.called, "table1 attached");
		assert.ok(aTables[1].attachBusyStateChanged.called, "table2 attached");
	});

	QUnit.test("Should check all tables for busy state", function(assert) {
		// Arrange
		let aTables = getDummyTables();

		// Act
		let bRes = this._oExportDialogController._checkAllTablesNotBusy(aTables);

		// Assert
		assert.ok(bRes === false, "at least one table busy");
	});


	QUnit.test("Should create internal dialog", function(assert) {
		// Arrange
		let oDummyCallerView = {
			addDependent: sinon.spy()
		};
		let fnAfterClose = sinon.spy();

		// Act
		this._oExportDialogController._initializeDialog(this._oModel, null, oDummyCallerView, fnAfterClose);


		// Assert
		assert.ok(this._oExportDialogController._oDialog, "dialog instance exists");
	});

});