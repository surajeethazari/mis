sap.ui.define([
	"mis/features/action/ActionDetail.controller",
	"sap/ui/core/Control",
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(ActionDetailController, Control, Controller, JSONModel) {
	"use strict";

	const oResourceModel = new sap.ui.model.resource.ResourceModel({
		bundleUrl: "../../i18n/i18n.properties"
	});

	function assertViewInEditMode(assert, oVMData) {
		assert.strictEqual(oVMData.bRunningInDialog, false, "bRunningInDialog true");
		assert.strictEqual(oVMData.bEditable, true, "bEditable true");
		assert.strictEqual(oVMData.bCloseVisible, false, "bCloseVisible false");
		assert.strictEqual(oVMData.bBackVisible, false, "bBackVisible false");
		assert.strictEqual(oVMData.bCancelEditVisible, true, "bCancelEditVisible true");
		assert.strictEqual(oVMData.bCancelCreateVisible, false, "bCancelCreateVisible false");
		assert.strictEqual(oVMData.bEditVisible, false, "bEditVisible false");
		assert.strictEqual(oVMData.bDeleteVisible, true, "bDeleteVisible true");
		assert.strictEqual(oVMData.bDeleteEnabled, false, "bDeleteEnabled false");
		assert.strictEqual(oVMData.bSaveVisible, true, "bSaveVisible true");
		assert.strictEqual(oVMData.bCreateVisible, false, "bCreateVisible false");
		assert.strictEqual(oVMData.bLimitAccessEnabled, true, "bLimitAccessEnabled true");
		assert.strictEqual(oVMData.bShareEnabled, false, "bShareEnabled false");
	}

	function assertViewInDisplayMode(assert, oVMData) {
		assert.strictEqual(oVMData.bSaveVisible, false, "save invisible");
		assert.strictEqual(oVMData.bEditVisible, true, "edit visible");
		assert.strictEqual(oVMData.bCancelEditVisible, false, "cancel edit invisible");
		assert.strictEqual(oVMData.bCancelCreateVisible, false, "cancel create invisible");
		assert.strictEqual(oVMData.bDeleteVisible, true, "delete visible");
		assert.strictEqual(oVMData.bCreateVisible, false, "ceate invisible");
		assert.strictEqual(oVMData.bEditable, false, "view is in editable mode");
	}

	function assertViewInNewMode(assert, oVMData) {
		assert.strictEqual(oVMData.bSaveVisible, false, "save invisible");
		assert.strictEqual(oVMData.bEditVisible, false, "edit invisible");
		assert.strictEqual(oVMData.bCancelEditVisible, false, "cancel edit visible");
		assert.strictEqual(oVMData.bCancelCreateVisible, true, "cancel create visible");
		assert.strictEqual(oVMData.bDeleteVisible, false, "delete invisible");
		assert.strictEqual(oVMData.bCreateVisible, true, "ceate visible");
		assert.strictEqual(oVMData.bEditable, true, "view is in editable mode");
	}


	QUnit.module("ActionDetailController", {

		beforeEach: function() {

			this._oResourceBundle = {
				getText: sinon.stub()
			};
			this._oResourceModel = oResourceModel;

			this._oDummyComponent = {
				getModel: sinon.stub().returns({
					getResourceBundle: sinon.stub().returns(this._oResourceBundle)
				})
			};
			ActionDetailController.prototype.getOwnerComponent = sinon.stub().returns(this._oDummyComponent);

			this._oView = sap.ui.xmlview("mis.features.action.ActionDetail");
			this._oController = this._oView.getController();

			this._oController._editModel = new JSONModel({
				action: {
					EndDate: new Date()
				}
			});

			//mock the odataModel function
			let oDummyODataModel = {
				getResourceBundle: sinon.stub().returns(this._oResourceBundle),
				createKey: sinon.stub().returns("/dummy"),
				create: function(a, b, c) {
					c.success({
						MISSolutionID: "A2A",
						ID: "0",
						PeriodID: "CURRENT"
					});
				},
				callFunction: function(a, b) {
					b.success({
						PeriodProposal: {
							PeriodID: "myPeriodID"
						}
					});
				},
				setProperty: sinon.stub(),
				remove: sinon.spy(),
				update: sinon.spy(),
				createEntry: sinon.spy(),
				resetChanges: sinon.spy(),
				deleteCreatedEntry: sinon.spy(),
				setRefreshAfterChange: sinon.spy(),
				read: sinon.spy(),
				getProperty: sinon.stub().returns({}),
				hasPendingRequests: sinon.stub().returns(false),
				hasPendingChanges: sinon.stub().returns(false), //define in test how to stub this
				attachEvent: sinon.stub()
			};
			let oDummySettingsModel = {
				getProperty: sinon.stub().returns(1000000)
			};
			let oDummyTextObjectRulesModel = {
				getProperty: sinon.stub().returns(new Date())
			};
			let oDummyUserContextModel = {
				getProperty: sinon.stub().returns("myUserContextStuff")
			};
			this._oDummyRouter = {
				navToOrgUnit: sinon.stub(),
				navToStartOrgUnit: sinon.stub(),
				navToA2AStartOrgUnit: sinon.stub(),
				setNavigationData: sinon.spy(),
				attachEvent: sinon.spy(),
				detachEvent: sinon.spy(),
				getPreviousHash: sinon.spy()
			};
			this._oDummyODataModel = oDummyODataModel;
			this._oController.getRouter = sinon.stub().returns(this._oDummyRouter);

			let oDummyBindingContext = {
				getObject: sinon.stub().returns({}),
				getPath: sinon.stub().returns("dummyPath"),
				getProperty: function(sPath) {
					if (sPath === "EndDate") {
						return new Date();
					}
					if (sPath === "Published") {
						return false;
					}
					return "dummyProperty";
				},
				getModel: sinon.stub().returns(this._oDummyODataModel)
			};
			let oDummyElementBinding = {
				refresh: sinon.stub(),
				getModel: sinon.stub().returns(this._oDummyODataModel)
			};
			this._oView.getBindingContext = sinon.stub().returns(oDummyBindingContext);
			this._oView.getElementBinding = sinon.stub().returns(oDummyElementBinding);

			this._oView.setModel(this._oResourceModel, "i18n");

			this._oController.getOwnerComponent = () => {
				return { //owner component
					getModel: (sModelName) => {
						if (sModelName === "settings") {
							return oDummySettingsModel;
						} else if (sModelName === "userContext") {
							return oDummyUserContextModel;
						} else if (sModelName === "textObjectRules") {
							return oDummyTextObjectRulesModel;
						} else if (sModelName === "i18n") {
							return this._oResourceModel;
						}
						return oDummyODataModel;
					}
				};
			};

			this._oController.getModel = function() {
				return oDummyODataModel;
			};
		},

		afterEach: function() {
			this._oView.destroy();
			this._oController.destroy();
			this._oDummyODataModel = null;
			//TODO destroy more stuf
		}
	});

	QUnit.test("Should have initialized controller with viewModel", function(assert) {
		// Arrange

		// Act
		let oVMData = this._oView.getModel("viewModel").getData();

		// Assert
		assert.ok(oVMData, "view model data exists");
	});


	QUnit.test("Switch view into EDIT action mode", function(assert) {
		// Arrange

		// Act
		this._oController._switchToEditMode(false);
		let oVMData = this._oView.getModel("viewModel").getData();

		// Assert
		assertViewInEditMode(assert, oVMData);
	});


	QUnit.test("Switch view into DISPLAY action mode", function(assert) {
		// Arrange

		// Act
		this._oController._switchToDisplayMode(false);
		let oVMData = this._oView.getModel("viewModel").getData();

		// Assert
		assertViewInDisplayMode(assert, oVMData);
	});


	QUnit.test("Switch view into NEW action mode", function(assert) {
		// Arrange

		// Act
		this._oController._switchToNewMode(false);
		let oVMData = this._oView.getModel("viewModel").getData();

		// Assert
		assertViewInNewMode(assert, oVMData);
	});


	QUnit.test("Nav to A2AAction should switch view into DISPLAY mode", function(assert) {
		// Arrange
		let oDummyEvent = {
			getParameters: function() {
				return {
					ID: "myActionID",
					solutionID: "mySolutionID",
					periodID: "myPeriodID"
				};
			},
			getParameter: function() {
				return {

				};
			}
		};

		// Act
		this._oController._onNavigatedToTextObject(oDummyEvent);


		// Assert
		let oVMData = this._oView.getModel("viewModel").getData();
		assertViewInDisplayMode(assert, oVMData);
	});


	QUnit.test("Nav to A2ANewAction should switch view into NEW mode", function(assert) {
		// Arrange
		let oDummyEvent = {
			getParameters: function() {
				return {
					ID: "myActionID",
					solutionID: "mySolutionID",
					periodID: "myPeriodID"
				};
			},
			getParameter: function() {
				return {

				};
			}
		};

		// Act
		this._oController._onNavigatedToNewTextObject(oDummyEvent);

		// Assert
		let oVMData = this._oView.getModel("viewModel").getData();
		assertViewInNewMode(assert, oVMData);
		assert.ok(this._oDummyRouter.setNavigationData.called === true, "navigation data available triggered");
	});


	QUnit.test("Nav to A2ANewAction then cancel should delete created entry", function(assert) {
		// Arrange
		let oDummyEvent = {
			getParameters: function() {
				return {
					ID: "myActionID",
					solutionID: "mySolutionID",
					periodID: "myPeriodID"
				};
			},
			getParameter: function() {
				return {

				};
			}
		};
		this._oController._navBack = sinon.spy();

		// Act
		this._oController._onNavigatedToNewTextObject(oDummyEvent);
		this._oController.onCancelCreate();

		// Assert
		// let oVMData = this._oView.getModel("viewModel").getData();
		assert.ok(this._oDummyODataModel.deleteCreatedEntry.called, "created entry deleted");
		assert.ok(this._oController._navBack.called, "nav back called");
	});


	QUnit.test("Nav to A2AAction and click Edit should switch view to EDIT mode", function(assert) {
		let done = assert.async();

		// Arrange
		let oDummyEvent = {
			getParameters: function() {
				return {
					ID: "myActionID",
					solutionID: "mySolutionID",
					periodID: "myPeriodID"
				};
			},
			getParameter: function() {
				return {

				};
			}
		};
		this._oDummyODataModel.read = function(sPath, oParams) {
			oParams.success();
		};

		// Act
		this._oController._onNavigatedToTextObject(oDummyEvent);
		this._oController.onEdit();

		// Assert
		setTimeout(function() {
			let oVMData = this._oView.getModel("viewModel").getData();
			assertViewInEditMode(assert, oVMData);
			done();
		}.bind(this), 500);
	});


	QUnit.test("Nav to A2AAction and click Edit then cancel should switch view to Display mode", function(assert) {
		const done = assert.async();

		// Arrange
		let oDummyEvent = {
			getParameters: function() {
				return {
					ID: "myActionID",
					solutionID: "mySolutionID",
					periodID: "myPeriodID"
				};
			},
			getParameter: function() {
				return {

				};
			}
		};

		// Act
		this._oController._onNavigatedToTextObject(oDummyEvent);
		this._oController.onEdit().then(() => {
			this._oController.onCancelEdit();

			// Assert
			let oVMData = this._oView.getModel("viewModel").getData();
			assertViewInDisplayMode(assert, oVMData);
			assert.ok(this._oDummyODataModel.resetChanges.called, "changes resetted");

			done();
		});
	});


	/*
	 The following test have been written in disregard of how the databinding in the UI5 framework works and assume that a
	 model can only be retrieved via .getModel() on the controller. They thus fail when the model is taken from a context
	 or from the view, which leads to these tests not being useful in any other situation apart from the straight forward
	 case.
	 TODO: Rewrite these tests to do something meaningful while working without unrealistic assumptions about code behavior
	 */


	// TODO: This test is invalid because it assumes that we know the changes that have been made, which would take extra logic for the deep update/create of actions.
	QUnit.test("Edit Action and save without changing something should switch back to display", function(assert) {
		const done = assert.async();

		// Arrange
		this._oDummyODataModel.hasPendingChanges = sinon.stub().returns(false);
		let oDummyEvent = {
			getParameters: function() {
				return {
					ID: "myActionID",
					solutionID: "mySolutionID",
					periodID: "myPeriodID"
				};
			},
			getParameter: function() {
				return {

				};
			}
		};

		// Act
		this._oController._onNavigatedToTextObject(oDummyEvent);
		this._oController.onEdit().then(() => {
			this._oController._editModel.setProperty("/action/DueDate", new Date());

			this._oController.onSave().then(() => {
				// Assert

				let oVMData = this._oView.getModel("viewModel").getData();
				assertViewInDisplayMode(assert, oVMData);
				assert.ok(this._oDummyODataModel.update.called === false,
					"no changes updated because there were none");


				done();
			});
		});


	});

	/**/

});