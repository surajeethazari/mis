sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"sap/ui/model/json/JSONModel",
	"sap/base/Log",
	"mis/common/models/ODataHelper",
	"mis/common/routing/MISRouter",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/textObject/TextObjectBindingHelper",
	"mis/common/constants/constants"
], function(
	TextObjectDetailController, JSONModel, Log, ODataHelper, MISRouter, ValueHelps,
	TextObjectBindingHelper, constants
) {
	"use strict";

	/*

	 */
	return TextObjectDetailController.extend("mis.features.comments.CommentDetail", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_sOrgUnitID: undefined,
		_sCreatePath: undefined,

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
			this._oViewModel.setProperty("/bLimitAccessVisible", false);
			this.bSupportsCopy = false;
			this.bAttach = true;
		},

		onAfterHide: function() {
			TextObjectDetailController.prototype.onAfterHide.apply(this, arguments);
			let oRTE = this.byId("description");
			if (oRTE) {
				oRTE.sleep();
			}
		},

		onBeforeShow: function() {
			TextObjectDetailController.prototype.onBeforeShow.apply(this, arguments);
			let oRTE = this.byId("description");
			if (oRTE) {
				oRTE.wakeup();
			}
		},

		/**
		 * unhook the MISRouter events
		 */
		onExit: function() {
			if (TextObjectDetailController.prototype.onExit) {
				TextObjectDetailController.prototype.onExit.apply(this, arguments);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////

		/*
		 * disable the PeriodProposal check where we search for periods in which the object
		 * is available because this is not needed for comments as they are always attached
		 * to another object.
		 *
		 * directly call the callback with the given period so the logic behind that thinks
		 * the object is available in the asked period
		 */
		_checkTextObjectPeriodAvailability: function(sMISSolutionID, sTextObjectID, sPeriodID, fnCallback) {
			fnCallback(sPeriodID);
		},

		/*
		 * Entry function
		 *
		 * the controller/view is displayed in a dialog and in display mode to display a text object.
		 * configure the UI for display mode and
		 * bind the view to the odata service.
		 */
		shownCommentInDialog: function(sMISSolutionID, sOrgUnitID, sTextObjectID, sPeriodID, fnCloseDialog) {
			this._sOrgUnitID = sOrgUnitID;
			if (TextObjectDetailController.prototype.shownInDialog) {
				TextObjectDetailController.prototype.shownInDialog.apply(this, [sMISSolutionID, sTextObjectID,
					sPeriodID, fnCloseDialog
				]);
			}
			this._oViewModel.setProperty("/bShowChangeDateTime", true);
		},

		shownCommentCreateModeInDialog: function(sCreatePath, sMISSolutionID, sOrgUnitID, sPeriodID, fnCloseDialog) {
			this._sCreatePath = sCreatePath;
			if (TextObjectDetailController.prototype.shownCreateModeInDialog) {
				TextObjectDetailController.prototype.shownCreateModeInDialog.apply(this, [sMISSolutionID, sOrgUnitID,
					sPeriodID, fnCloseDialog
				]);
			}
			this._oViewModel.setProperty("/bShowChangeDateTime", false);
			if (this._sCreatePath.split("(")[0] === "/ActivitySet" && this._sCreatePath.split("/")[2] === "Comments") {
				this.bAttach = false;
			}
		},

		/**
		 * @return {string}  the full path to the comment
		 */
		createKeyForTextObject: function() {
			let oKey = {
				"ID": this._sTextObjectID
			};
			return this.getModel().createKey("/CommentSet", oKey);
		},

		/**
		 * @param {object} oODataModel the ODataModel
		 * @param {object} oRouter unused
		 * @param {object} oSettingsModel unused
		 * @param {object} oTextObjectRules unused
		 * @return {object}  the prefilled new entry context to bind the view to
		 *                       in case of create mode
		 */
		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			let mProperties = this._copyProperties || {
				Summary: "New Comment"
			};

			let oContext = oODataModel.createEntry(this._sCreatePath, {
				properties: mProperties
			});
			return oContext;
		},

		/**
		 * @return {array}  refresh command that are executed after the text object
		 *                          was saved
		 */
		getRefreshCommandsAfterSave: function() {
			return [];
		},

		/*
		 * the navigation that happens after the user changed the period selector in display mode
		 */
		triggerPeriodChangeNavigation: function(oRouter, sSelectedPeriod) {
			//oRouter.navToAction(this._sMISSolutionID, this._sTextObjectID, true, sSelectedPeriod);
		},

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			//oRouter.navToAction(oData.MISSolutionID, oData.ID, true);
		},

		onCopy: function(oEvent) {
			let oPromise = this._selectOrgUnit(null, false);
			oPromise.then(function onResolve(sOrgUnitID) {
				// TODO Copying Comments only possible for PR main comments. This should be more universal.
				// the org unit selected is in current so we always create the comment in current
				let oOldContext = this.getView().getBindingContext();
				let sPeriodID = this.getView().getModel("periodsModel").getProperty("/sSelectedPeriod");
				let sPath = new TextObjectBindingHelper().getSolutionPath(
					this._sMISSolutionID, sOrgUnitID, sPeriodID
				);
				let mCommentData = oOldContext.getProperty("");

				this._copyProperties = {
					"Summary": mCommentData.Summary,
					"Description": mCommentData.Description,
					"PeriodID": sPeriodID
				};

				this.shownCommentCreateModeInDialog(
					sPath + "/Comments",
					this._sMISSolutionID,
					sOrgUnitID,
					sPeriodID
				);

				this._copyProperties = null;

				// WTF: CKEditor removes the values
				setTimeout(function() {
					this.byId("description").setValue(mCommentData.Description);
				}.bind(this), 0);
			}.bind(this));
		},


		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Comment";
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.COMMENT;
		},

		getTextObjectCreatePath: function() {
			if (this._sCreatePath) {
				return this._sCreatePath;
			}
			return "/CommentSet";
		},

		getTextObjectReadOnlySubject: function() {
			return "Comment";
		},

		supportsReadOnlySubject: function() {
			return true;
		},

		supportsAttachments: function() {
			return !!this.bAttach;
		},

		supportsBreadcrumbs: function() {
			return true;
		},

		supportsFullUrlCopy: function() {
			return false;
		},

		supportsCopy: function() {
			return !!this.bSupportsCopy;
		},

		_getOrgUnitIDByTextObject: function(oTextObject) {
			return this._sOrgUnitID;
		},

		supportsLimitAccess: function() {
			return false;
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Input Validation Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * input validation. At the moment only for description length (rich text)
		 * @return {boolean} true if no problem was found and data is ready to be sent to server.
		 */
		isValid: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let bIsValid = true;
			if (!this._hasValidDescriptionLength()) {
				this.showErrorMessage(oBundle.getText("errorMessageMaxLengthDescription"));
				Log.error("Description length was exceeded.");
				bIsValid = false;
			}
			//Other checks can be added here
			return bIsValid;
		},

		/**
		 * @return {boolean} returns true if the purpose field has less then the maximum number of
		 *                  allowed chars configured in the settings model (GeneralSettings from oData).
		 */
		_hasValidDescriptionLength: function() {
			let sDescription = this.getView().getBindingContext().getProperty("Description");
			if (!sDescription) {
				return true;
			}
			let oSettingsModel = this.getOwnerComponent().getModel("settings");
			let iMaxLength = oSettingsModel.getProperty("/MaxNumCharTextobj");
			return iMaxLength > sDescription.length;
		},

		_selectOrgUnit: function(sDefaultOrgUnit, bStartWithFav) {
			return new Promise(function(fnResolve, fnReject) {
				new ValueHelps(this._oViewModel).selectOrgUnit(
					this.getView(),
					this.getOwnerComponent().getContentDensityClass(),
					this._sMISSolutionID,
					sDefaultOrgUnit, // No preselected org unit in org hierarchy
					constants.PERIODS.CURRENT_ID,
					/* bStartWithFav: */
					bStartWithFav,
					function onOrgUnitSelected(oController, mSelectedOrgUnit, sSolutionID) {
						if (mSelectedOrgUnit.OrgID) {
							fnResolve(mSelectedOrgUnit.OrgID);
						} else {
							fnReject();
						}
						oController.closeDialog();
					},
					null // constants.ORGUNIT_AUTH_FIELDS.AUTH_EDIT_RISKS // Authentication check
				);

			}.bind(this));
		}
	});
});