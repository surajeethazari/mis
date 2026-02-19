sap.ui.define([
	"mis/features/favOrgHierarchy/FavoritesUtil",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(FavUtil) {
	"use strict";

	QUnit.module("FavUtil", {

		beforeEach: function() {
			this._oFavUtil = new FavUtil();
		},

		afterEach: function() {
			this._oFavUtil.destroy();
		}
	});

	QUnit.test("Should have initialized FavUtil", function(assert) {
		assert.ok(this._oFavUtil, "FavUtil instantiated");
	});

	QUnit.test("Should map calls to oDataModel", function(assert) {
		// Arrange
		let oMockODataModel = {
			createKey: sinon.spy(),
			remove: sinon.spy(),
			update: sinon.spy(),
			create: sinon.spy()
		};

		let oMockRouter = {
			setStartOrgUnitIDForSolution: sinon.spy()
		};

		// Act	
		this._oFavUtil.createFavorite(oMockODataModel, oMockRouter, "a", "b", "c", null);
		this._oFavUtil.removeFavorite(oMockODataModel, oMockRouter, "a", "b", "c", null);
		this._oFavUtil.changeIsHome(oMockODataModel, oMockRouter, "a", "b", "c", true);
		// Assert

		assert.ok(oMockODataModel.create.calledOnce, "create called");
		assert.ok(oMockODataModel.remove.calledOnce, "remove called");
		assert.ok(oMockODataModel.update.calledOnce, "update called");
		assert.ok(oMockODataModel.createKey.calledTwice, "createKey called twice");
	});


});