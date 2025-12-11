sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/Icon",
	"mis/common/controller/BaseController",
	"mis/common/textObject/formatter",
	"sap/m/Dialog",
	"sap/base/Log",
	"mis/features/indicatorVariant/WizardButtonHelper",
	"sap/m/ToolbarSpacer",
	"mis/common/util/MISDevice"
], function(
	JSONModel, Icon, BaseController, textObjectsFormatter, Dialog, Log, WizardButtonHelper, ToolbarSpacer, MISDevice) {
	"use strict";

	let WizardDialogController = BaseController.extend("mis.features.indicatorVariant.WizardDialogController", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_oDialog: null,

		_oWizardButtonHelper: null,


		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			if (BaseController.prototype.onInit) {
				BaseController.prototype.onInit.apply(this, arguments);
			}
			this._oViewModel = new JSONModel({

			});

			// this._oViewModel.setProperty("/bReadyToExport", false);
			this.setModel(this._oViewModel, "viewModel");

			let oButtonTexts = {
				sBack: "Back",
				sStep: "Step",
				sReview: "Review",
				sFinish: "Finish",
				sCancel: "Cancel"
			};
			this._oWizardButtonHelper = new WizardButtonHelper(this._getStepCount(), this._getUsesReviewStep(),
				oButtonTexts);
		},

		onExit: function() {
			if (BaseController.prototype.onExit) {
				BaseController.prototype.onExit.apply(this, arguments);
			}

			this._oDialog = null;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		showDialog: function(fnOnOrgUnitSelected) {
			this._oDialog.open();
		},

		setBusyState: function(bBusyState) {
			this._oDialog.setBusy(bBusyState);
		},

		closeDialog: function() {
			this._oDialog.close();
		},

		setModels: function(mModels) {
			for (let sName in mModels) {
				if (sName === "textObjectRules") {
					this._oTextObjectRules = mModels[sName];
				}

				// Suppress error message for default model when using string key
				if (sName === "undefined") {
					sName = undefined;
				}

				this._oDialog.setModel(mModels[sName], sName);
			}
		},

		setRouter: function(oRouter) {
			this._oRouter = oRouter;
		},

		getRouter: function() {
			return this._oRouter;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_setViewBusy: function(bValue) {
			this._oDialog.setBusy(bValue);
		},

		_getWizButtonHelper: function() {
			return this._oWizardButtonHelper;
		},

		_getStepCount: function() {
			Log.error("overwrite the _getStepCount method");
		},

		_getUsesReviewStep: function() {
			Log.error("overwrite the _getUsesReviewStep method");
		},

		_getTitle: function() {
			return "WizardDialogController";
		},

		_getFooterButtons: function() {
			return this._oWizardButtonHelper.getButtons();
			// Log.error("overwrite the _getFooterButtons method");
		},

		/**
		 * Creates a single instance of the MessagePopover.
		 *
		 * @returns {sap.m.MessagePopover} the instance of the created MessagePopover
		 * @private
		 */
		_getMessagePopover: function() {
			if (!this._oMP) {
				this._oMP = new sap.m.MessagePopover({
					items: {
						path: "message>/",
						template: new sap.m.MessagePopoverItem({
							description: "{message>description}",
							type: "{message>type}",
							title: "{message>message}"
						})
					},
					afterClose: function() {
						this._oMP.destroy();
						this._oMP = undefined;
					}.bind(this)
				});
				this._oDialog.addDependent(this._oMP);
			}

			return this._oMP;
		},

		_onMessagesButtonPressed: function(oEvent) {
			this._getMessagePopover().openBy(oEvent.getSource());
			// Evil Hack because some people at sap.m do not understand software development
			// The Popover behaves differently when the control that it should be positioned at is
			// in an aggregation of a Toolbar... That's hardcoded in the MessagePopover code. :-(
			// In oder to get around this stupidity, we have to access private properties
			if (this._oMP._oPopover && this._oMP._oPopover.getAggregation) {
				let oPopup = this._oMP._oPopover.getAggregation("_popup");
				oPopup.setShowArrow(true);
				oPopup.setResizable(false);
			}
		},

		_initializeDialog: function(oView, oI18NModel, fnAfterDialogClose) {
			let that = this;
			let aButtons = this._getFooterButtons();

			let oMessagesIcon = new Icon({
				src: "sap-icon://error",
				color: "#FF5501",
				visible: "{= ${message>/}.length > 0 }",
				decorative: false,
				press: this._onMessagesButtonPressed.bind(this)
			});
			oMessagesIcon.addStyleClass("misDetailViewDialogMessagesIcon");
			oMessagesIcon.addStyleClass("sapUiTinyMargin");
			aButtons.unshift(new ToolbarSpacer({}));
			aButtons.unshift(oMessagesIcon);

			let oWizFooterToolbar = oView.byId("idWizardFooterToolbar");
			for (let i = 0; i < aButtons.length; i++) {
				oWizFooterToolbar.addContent(aButtons[i]);
			}

			this._oDialog = new Dialog({
				busyIndicatorDelay: 0,
				content: oView,
				verticalScrolling: false,
				contentHeight: "80%",
				contentWidth: "90%",
				showHeader: true,
				title: this._getTitle(oI18NModel),
				horizontalScrolling: false,
				afterClose: function() {
					let oModel = that._oDialog.getModel();
					that._oDialog.destroy();

					// Reset model changes after destroy because the RadioButtonGroups create new invalid entries in
					// their binding context while being destroyed... m-(
					if (oModel) {
						oModel.resetChanges();
					}

					that._oDialog = null;

					if (fnAfterDialogClose && typeof(fnAfterDialogClose) === "function") {
						fnAfterDialogClose(that._getDialogCloseResult());
					}
				}
				// buttons: aButtons
			});
			this._oDialog.setModel(this._oViewModel, "viewModel");
			this._oDialog.addStyleClass("sapUiNoContentPadding");
			this._oDialog.addStyleClass("misIndicatorWizardDialog");
			this._oDialog.addStyleClass(MISDevice.getContentDensityClass());

			// oCallerView.addDependent(this._oDialog);
		},

		_initializeContext: function() {
			//can be overwritten
		},

		_getDialogCloseResult: function() {
			//can be overwritten;
			return false;
		}

		// /**
		//  * check if all given tables have the busy state false.
		//  * @param  {array} aTables array of table controls
		//  * @return {boolean}       true if all given tables are NOT busy
		//  */
		// _checkAllTablesNotBusy: function(aTables) {
		// 	for (let i = 0; i < aTables.length; i++) {
		// 		if (aTables[i].getBusy()) {
		// 			return false;
		// 		}
		// 	}
		// 	return true;
		// },

		// /////////////////////////////////////////////////////////////////////////////
		// / Event Handler
		// ///////////////////////////////////////////////////////////////////////////

		// /**
		//  * called when the user selected a tab. used to
		//  * set the auto height feature of the table because if this is activated from the start
		//  * the binding is not triggering a backend call
		//  *
		//  * @param  {object} oEvent event object used to the the table control reference
		//  */
		// onTabSelected: function(oEvent) {
		// 	let oSelectedIconTabFilter = oEvent.getParameter("selectedItem");
		// 	let aContent = oSelectedIconTabFilter.getContent();
		// 	if (!aContent || aContent.length !== 1) {
		// 		return;
		// 	}
		// 	let oSelectedTable = aContent[0];
		// 	oSelectedTable.setVisibleRowCountMode(sap.ui.table.VisibleRowCountMode.Auto);
		// },

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		// /**
		//  * Shows the indicator for shared objects.
		//  *
		//  * @param  {string} sOrgUnitID Org unit id of the text object
		//  * @param  {string} sOrgName Org unit name of the text object
		//  * @return {string} formatted string for shared objects
		//  */
		// _formatterSharedTextObjectIndicator: function(sOrgUnitID, sOrgName) {
		// 	return textObjectsFormatter.sharedText(this._sOrgUnitID, sOrgUnitID, sOrgName);
		// }

	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	WizardDialogController.createController = function(sViewPath, mModels, fnAfterDialogClose) {
		let oView = sap.ui.xmlview(sViewPath);
		let oController = oView.getController();
		oController._initializeDialog(oView, mModels["i18n"], fnAfterDialogClose);
		oController.setModels(mModels);
		oController._initializeContext();
		return oController;
	};

	return WizardDialogController;
});