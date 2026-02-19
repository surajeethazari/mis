sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel) {
	"use strict";

	QUnit.module("Attachments View/Controller", {

		beforeEach: function() {

			this._oView = sap.ui.xmlview("mis.features.version.Version");
			this._oController = this._oView.getController();

			//mock the odataModel function
			let oDummyODataModel = {
				createKey: sinon.stub().returns("/dummy"),
				remove: sinon.spy(),
				update: sinon.spy(),
				createEntry: sinon.spy(),
				resetChanges: sinon.spy(),
				deleteCreatedEntry: sinon.spy(),
				setRefreshAfterChange: sinon.spy(),
				read: sinon.spy(),
				hasPendingChanges: undefined //define in test how to stub this
			};
			let oDummySettingsModel = {
				getProperty: sinon.stub().returns(1000000)
			};
			let oDummyUserContextModel = {
				getProperty: sinon.stub().returns("myUserContextStuff")
			};

			let oDummyBindingContext = {
				getObject: sinon.stub().returns({}),
				getPath: sinon.stub().returns("dummyPath"),
				getProperty: sinon.stub().returns("dummyProperty")
			};
			this._oView.getBindingContext = sinon.stub().returns(oDummyBindingContext);
			this._oController.getOwnerComponent = function() {
				return { //owner component
					getModel: function(sModelName) {
						if (sModelName === "settings") {
							return oDummySettingsModel;
						} else if (sModelName === "userContext") {
							return oDummyUserContextModel;
						}
						return oDummyODataModel;
					}
				};
			};

		},

		afterEach: function() {
			this._oView.destroy();
			this._oController.destroy();
			this._oDummyODataModel = null;
		}
	});

	QUnit.test("Should have initialized controller with viewModel", function(assert) {
		// Arrange

		// Act	
		let oVMData = this._oView.getModel("viewModel").getData();

		// Assert
		assert.ok(oVMData, "view model data exists");
	});

});