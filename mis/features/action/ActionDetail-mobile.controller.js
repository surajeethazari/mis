sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/common/textObject/formatter"
], function(TextObjectDetailController, MISRouter, constants, formatter) {
	"use strict";

	/*

	 */
	return TextObjectDetailController.extend("mis.features.action.ActionDetail-mobile", {

		_formatters: formatter,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * create viewModel and attach MISRouter events.
		 */
		onInit: function() {
			if (TextObjectDetailController.prototype.onInit) {
				TextObjectDetailController.prototype.onInit.apply(this, arguments);
			}

			if (this.getRouter()) {
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_ACTION,
					this._onNavigatedToTextObject, this);
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_ACTION,
					this._onNavigatedToNewTextObject, this);
			}

		},

		/**
		 * unhook the MISRouter events
		 */
		onExit: function() {
			if (TextObjectDetailController.prototype.onExit) {
				TextObjectDetailController.prototype.onExit.apply(this, arguments);
			}

			//detach router events because the controller can be used in a Dialog
			//and after close of dialog the instance should disappear
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_ACTION,
				this._onNavigatedToTextObject, this);
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_ACTION,
				this._onNavigatedToNewTextObject, this);
		},


		/**
		 * @param {string} sSharedOrgID the shared Org id
		 * @return {string}  the full path to the action
		 */
		createKeyForTextObject: function(sSharedOrgID) {
			let oKey = {
				"SharedOrgID": sSharedOrgID ? sSharedOrgID : constants.GENERAL.NO_SHARED_ORGID,
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"PeriodID": this._sPeriodID
			};
			return this.getModel().createKey(this.getTextObjectCreatePath(), oKey);
		},

		/**
		 * @return {string}  the full path to the action version
		 */
		createKeyForTextObjectVersion: function() {
			let oKey = {
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"Version": this._sVersion,
				"SubVersion": 0
			};
			return this.getModel().createKey("/ActionVersionSet", oKey);
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Action";
		},

		getTextObjectCreatePath: function() {
			return "/ActionSet";
		}

	});
});