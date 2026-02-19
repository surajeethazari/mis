sap.ui.define([
	"mis/common/textObject/TextObjectViewModeFlags",
	"sap/ui/model/json/JSONModel",
	"sap/ui/base/ManagedObject",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(TextObjectViewModeFlags, JSONModel, ManagedObject) {
	"use strict";


	function assertViewInEditMode(assert, oVMData, bRunningInDialog, oTextObjectController) {
		assert.strictEqual(oVMData.bRunningInDialog, bRunningInDialog);
		assert.strictEqual(oVMData.bVersionDisplayed, false);
		assert.strictEqual(oVMData.bEditable, true);

		if (bRunningInDialog) {
			assert.strictEqual(oVMData.bCloseVisible, false);
			assert.strictEqual(oVMData.bBackVisible, false);
			assert.strictEqual(oVMData.bCancelEditVisible, true);
			assert.strictEqual(oVMData.bCancelCreateVisible, false);

			assert.strictEqual(oVMData.bEditVisible, false);

			assert.strictEqual(oVMData.bDeleteVisible, true);
			assert.strictEqual(oVMData.bDeleteEnabled, false);

			assert.strictEqual(oVMData.bSaveVisible, true);
			assert.strictEqual(oVMData.bCreateVisible, false);

			assert.strictEqual(oVMData.bLimitAccessEnabled, true);
			assert.strictEqual(oVMData.bShareEnabled, false);
			assert.strictEqual(oVMData.bShareVisible, oTextObjectController.supportsSharingToOtherOrgUnit());

			assert.strictEqual(oVMData.bVersionVisible, false);
		} else {
			assert.strictEqual(oVMData.bCloseVisible, false);
			assert.strictEqual(oVMData.bBackVisible, false);
			assert.strictEqual(oVMData.bCancelEditVisible, true);
			assert.strictEqual(oVMData.bCancelCreateVisible, false);

			assert.strictEqual(oVMData.bEditVisible, false);

			assert.strictEqual(oVMData.bDeleteVisible, true);
			assert.strictEqual(oVMData.bDeleteEnabled, false);

			assert.strictEqual(oVMData.bSaveVisible, true);
			assert.strictEqual(oVMData.bCreateVisible, false);

			assert.strictEqual(oVMData.bLimitAccessEnabled, true);
			assert.strictEqual(oVMData.bShareEnabled, false);
			assert.strictEqual(oVMData.bShareVisible, oTextObjectController.supportsSharingToOtherOrgUnit());

			assert.strictEqual(oVMData.bVersionVisible, false);
		}
	}

	function assertViewInDisplayMode(assert, oVMData, bRunningInDialog, oTextObjectController) {
		assert.strictEqual(oVMData.bRunningInDialog, bRunningInDialog);
		assert.strictEqual(oVMData.bVersionDisplayed, false);
		assert.strictEqual(oVMData.bEditable, false);

		if (bRunningInDialog) {
			assert.strictEqual(oVMData.bCloseVisible, true);
			assert.strictEqual(oVMData.bBackVisible, false);
			assert.strictEqual(oVMData.bCancelEditVisible, false);
			assert.strictEqual(oVMData.bCancelCreateVisible, false);

			assert.strictEqual(oVMData.bEditVisible, true);

			assert.strictEqual(oVMData.bDeleteVisible, true);
			assert.strictEqual(oVMData.bDeleteEnabled, true);

			assert.strictEqual(oVMData.bSaveVisible, false);
			assert.strictEqual(oVMData.bCreateVisible, false);

			assert.strictEqual(oVMData.bLimitAccessEnabled, true);
			assert.strictEqual(oVMData.bShareEnabled, true);
			assert.strictEqual(oVMData.bShareVisible, oTextObjectController.supportsSharingToOtherOrgUnit());

			assert.strictEqual(oVMData.bVersionVisible, true);
		} else {
			assert.strictEqual(oVMData.bCloseVisible, false);
			assert.strictEqual(oVMData.bBackVisible, true);
			assert.strictEqual(oVMData.bCancelEditVisible, false);
			assert.strictEqual(oVMData.bCancelCreateVisible, false);

			assert.strictEqual(oVMData.bEditVisible, true);

			assert.strictEqual(oVMData.bDeleteVisible, true);
			assert.strictEqual(oVMData.bDeleteEnabled, true);

			assert.strictEqual(oVMData.bSaveVisible, false);
			assert.strictEqual(oVMData.bCreateVisible, false);

			assert.strictEqual(oVMData.bLimitAccessEnabled, true);
			assert.strictEqual(oVMData.bShareEnabled, true);
			assert.strictEqual(oVMData.bShareVisible, oTextObjectController.supportsSharingToOtherOrgUnit());

			assert.strictEqual(oVMData.bVersionVisible, true);
		}
	}

	function assertViewInNewMode(assert, oVMData, bRunningInDialog, oTextObjectController) {
		assert.strictEqual(oVMData.bRunningInDialog, bRunningInDialog);
		assert.strictEqual(oVMData.bVersionDisplayed, false);
		assert.strictEqual(oVMData.bEditable, true);

		if (bRunningInDialog) {
			assert.strictEqual(oVMData.bCloseVisible, false);
			assert.strictEqual(oVMData.bBackVisible, false);
			assert.strictEqual(oVMData.bCancelEditVisible, false);
			assert.strictEqual(oVMData.bCancelCreateVisible, true);

			assert.strictEqual(oVMData.bEditVisible, false);

			assert.strictEqual(oVMData.bDeleteVisible, false);
			assert.strictEqual(oVMData.bDeleteEnabled, false);

			assert.strictEqual(oVMData.bSaveVisible, false);
			assert.strictEqual(oVMData.bCreateVisible, true);

			assert.strictEqual(oVMData.bLimitAccessEnabled, false);
			assert.strictEqual(oVMData.bShareEnabled, false);
			assert.strictEqual(oVMData.bShareVisible, oTextObjectController.supportsSharingToOtherOrgUnit());

			assert.strictEqual(oVMData.bVersionVisible, false);
		} else {
			assert.strictEqual(oVMData.bCloseVisible, false);
			assert.strictEqual(oVMData.bBackVisible, false);
			assert.strictEqual(oVMData.bCancelEditVisible, false);
			assert.strictEqual(oVMData.bCancelCreateVisible, true);

			assert.strictEqual(oVMData.bEditVisible, false);

			assert.strictEqual(oVMData.bDeleteVisible, false);
			assert.strictEqual(oVMData.bDeleteEnabled, false);

			assert.strictEqual(oVMData.bSaveVisible, false);
			assert.strictEqual(oVMData.bCreateVisible, true);

			assert.strictEqual(oVMData.bLimitAccessEnabled, false);
			assert.strictEqual(oVMData.bShareEnabled, false);
			assert.strictEqual(oVMData.bShareVisible, oTextObjectController.supportsSharingToOtherOrgUnit());

			assert.strictEqual(oVMData.bVersionVisible, false);
		}
	}

	function assertViewInVersionDialogMode(assert, oVMData, oTextObjectController) {
		assert.strictEqual(oVMData.bRunningInDialog, true);
		assert.strictEqual(oVMData.bVersionDisplayed, true);
		assert.strictEqual(oVMData.bEditable, false);
		assert.strictEqual(oVMData.bCloseVisible, true);
		assert.strictEqual(oVMData.bBackVisible, false);
		assert.strictEqual(oVMData.bCancelEditVisible, false);
		assert.strictEqual(oVMData.bCancelCreateVisible, false);
		assert.strictEqual(oVMData.bEditVisible, false);
		assert.strictEqual(oVMData.bDeleteVisible, false);
		assert.strictEqual(oVMData.bDeleteEnabled, false);
		assert.strictEqual(oVMData.bSaveVisible, false);
		assert.strictEqual(oVMData.bCreateVisible, false);
		assert.strictEqual(oVMData.bLimitAccessEnabled, false);
		assert.strictEqual(oVMData.bShareEnabled, false);
		assert.strictEqual(oVMData.bShareVisible, oTextObjectController.supportsSharingToOtherOrgUnit());
		assert.strictEqual(oVMData.bVersionVisible, false);
	}


	QUnit.module("TextObjectViewModeFlags", {

		beforeEach: function() {
			this._oTextObjectViewModeFlags = new TextObjectViewModeFlags();
			this._oDummyTextObject = {
				supportsSharingToOtherOrgUnit: function() {
					return true;
				},
				supportsCopy: function() {
					return true;
				},
				supportsFullUrlCopy: function() {
					return true;
				}
			};
		},

		afterEach: function() {
			this._oTextObjectViewModeFlags.destroy();
		}
	});

	QUnit.test("Should get instance", function(assert) {
		// Assert
		assert.ok(this._oTextObjectViewModeFlags,
			"Instance was created");
	});

	QUnit.test("switchToEditMode", function(assert) {
		let oJSONModel = new JSONModel();

		this._oTextObjectViewModeFlags.switchToEditMode(oJSONModel,
			true,
			this._oDummyTextObject);
		assertViewInEditMode(assert, oJSONModel.getData(), true, this._oDummyTextObject);

		this._oTextObjectViewModeFlags.switchToEditMode(oJSONModel,
			false,
			this._oDummyTextObject);
		assertViewInEditMode(assert, oJSONModel.getData(), false, this._oDummyTextObject);
	});


	QUnit.test("switchToVersionDialogMode", function(assert) {
		let oJSONModel = new JSONModel();
		this._oTextObjectViewModeFlags.switchToVersionDialogMode(oJSONModel, this._oDummyTextObject);
		assertViewInVersionDialogMode(assert, oJSONModel.getData(), this._oDummyTextObject);
	});

	QUnit.test("switchToDisplayMode", function(assert) {
		let oJSONModel = new JSONModel();
		this._oTextObjectViewModeFlags.switchToDisplayMode(oJSONModel, true, this._oDummyTextObject);
		assertViewInDisplayMode(assert, oJSONModel.getData(), true, this._oDummyTextObject);
	});

	QUnit.test("switchToNewMode", function(assert) {
		let oJSONModel = new JSONModel();
		this._oTextObjectViewModeFlags.switchToNewMode(oJSONModel, true, this._oDummyTextObject);
		assertViewInNewMode(assert, oJSONModel.getData(), true, this._oDummyTextObject);
		this._oTextObjectViewModeFlags.switchToNewMode(oJSONModel, false, this._oDummyTextObject);
		assertViewInNewMode(assert, oJSONModel.getData(), false, this._oDummyTextObject);
	});

	QUnit.test("isRunningInDialog", function(assert) {
		let oJSONModel = new JSONModel();
		oJSONModel.setProperty("/bRunningInDialog", true);

		let bRes = this._oTextObjectViewModeFlags.isRunningInDialog(oJSONModel);
		assert.ok(bRes === true, "bRunningInDialog is true");
	});

});