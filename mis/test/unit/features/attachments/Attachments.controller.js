sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"mis/test/unit/helper/FakeODataModel",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(JSONModel, FakeODataModel) {
	"use strict";

	QUnit.module("Attachments View/Controller", {

		beforeEach: function() {
			let oModel = new JSONModel({});
			this._oView = sap.ui.xmlview("mis.features.attachments.Attachments");
			this._oController = this._oView.getController();

			//set an empty model to allow bindings to happen
			this._oView.setModel(oModel);

			this._oDummyODataModel = new FakeODataModel();
		},

		afterEach: function() {
			this._oView.destroy();
			this._oController.destroy();
			this._oDummyODataModel.destroy();
		}
	});

	QUnit.test("Should have initialized controller", function(assert) {
		// Arrange

		// Act

		// Assert
		assert.ok(this._oController, "Controller initialized");
	});

	QUnit.test("Should bind upload collection and set uploadUrl + maxfilesize", function(assert) {
		// Arrange
		let sBindingPath = "myPath",
			sUploadUrl = "myUrl",
			iMaxFileSize = 10;

		// Act
		this._oController._bindUploadCollection(sBindingPath, sUploadUrl, iMaxFileSize);

		// Assert
		let oUploadCollection = this._oView.byId("uploadCollection");
		assert.strictEqual(oUploadCollection.getUploadUrl(), sUploadUrl, "upload url set");
		assert.strictEqual(oUploadCollection.getMaximumFileSize(), iMaxFileSize, "filesize set");
		assert.strictEqual(oUploadCollection.getBinding("items").getPath(), sBindingPath, "filesize set");
	});


	QUnit.test("_removeAttachment", function(assert) {
		// Arrange
		let sAttachmentID = "myAttachmentID";

		// Act
		this._oController._removeAttachment(this._oDummyODataModel, sAttachmentID);

		// Assert
		assert.strictEqual(this._oDummyODataModel.createKey.calledOnce, true, "createKey called");
		assert.strictEqual(this._oDummyODataModel.remove.calledOnce, true, "remove called");
	});


	QUnit.test("Should add filename as UploadCollectionParameter", function(assert) {
		// Arrange
		let oMyHeaderParam = null,
			sMyFileName = "bla.json";
		let oEvent = {
			getParameter: function(sParam) {
				return sMyFileName;
			},
			getParameters: function() {
				return {
					addHeaderParameter: function(oHeaderParam) {
						oMyHeaderParam = oHeaderParam;
					}
				};
			}
		};

		// Act
		this._oController.onBeforeUploadStarts(oEvent);

		// Assert
		assert.strictEqual(oMyHeaderParam.getValue(), sMyFileName, "filename set to slug param");
	});


	QUnit.test("onChange", function(assert) {
		// Arrange
		let oHeaderToken = null;
		let oEvent = {
			getSource: function() {
				return {
					addHeaderParameter: function(oParam) {
						oHeaderToken = oParam;
					}
				};
			}
		};

		// Act
		this._oController.setModel(this._oDummyODataModel);
		this._oController.onChange(oEvent);


		// Assert
		assert.strictEqual(oHeaderToken.getValue(), "CSRFTOKEN", "csrf token added");
	});

});