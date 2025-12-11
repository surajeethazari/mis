sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Link",
	"mis/common/controller/BaseController",
	"mis/common/textObject/formatter",
	"mis/common/util/Dialogs",
	"mis/common/constants/constants",
	"mis/common/util/MISDevice"
], function(
	JSONModel, Filter, FilterOperator, Button, Dialog, Link, BaseController, textObjectsFormatter, Dialogs, constants,
	MISDevice) {
	"use strict";

	let ExportDialogController = BaseController.extend("mis.features.exportDialogs.ExportDialogController", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_oDialog: null,

		_formatter: textObjectsFormatter,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			if (BaseController.prototype.onInit) {
				BaseController.prototype.onInit.apply(this, arguments);
			}
			this._oViewModel = new JSONModel({

			});

			this._oViewModel.setProperty("/bReadyToExport", false);
			this._oViewModel.setProperty("/bShowSelectFooterButtons", true);
			this.setModel(this._oViewModel, "viewModel");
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

		setServiceUrl: function(sServiceUrl) {
			this._sServiceUrl = sServiceUrl;
		},

		openPrintResultInWindow: function(sPrintID) {
			const sUrl = this._getFullMediaUrl(sPrintID);

			if (MISDevice.isMobile()) {
				const oContent = new Button({
					text: "Open Export in new Tab",
					press: function() {
						window.open(sUrl, "_blank");
					}
				});

				// iPad cannot open a new window unless directly triggered by a user-interaction
				Dialogs.info({
					title: "Open Export",
					content: [oContent]
				});
			} else {
				window.open(sUrl, "_blank");
			}
		},

		openAttachmentsPackageInWindow: function(sMISSolutionID, sPeriodID, sOrgUnitID) {
			let sUrl = this._getFullAttachmentsPackageUrl(sMISSolutionID, sPeriodID, sOrgUnitID);
			window.open(sUrl, "_blank");
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_onDownloadAttachments: function() {
			//gets overwritten, nothing to do here
		},

		_setDownloadAttachmentsButtonVisibility: function(bVisibility) {
			this._oViewModel.setProperty("/bShowDownloadAttachmentsButton", bVisibility);
		},

		_getFullMediaUrl: function(sPrintID) {
			let sPath = "/ExportRequestSet(PrintID=guid'" + sPrintID + "')/PrinthtmlMedia/$value";
			return window.location.origin + this._sServiceUrl + sPath;
		},

		_getFullAttachmentsPackageUrl: function(sMISSolutionID, sPeriodID, sOrgUnitID) {
			let sPath = "/AttachmentPackageSet(MISSolutionID='" + sMISSolutionID + "',PeriodID='" + sPeriodID +
				"',OrgID='" + sOrgUnitID +
				"')/$value";
			return window.location.origin + this._sServiceUrl + sPath;
		},

		_onSelectAllPressed: function() {
			let aTables = this._getTableControls();
			for (let i = 0; i < aTables.length; i++) {
				if (this._oCActivityTable) {
					if (aTables[i].getId() !== this._oCActivityTable.getId()) {
						aTables[i].selectAll();
					}
				} else {
					aTables[i].selectAll();
				}
			}
		},

		_onDeselectAllPressed: function() {
			let aTables = this._getTableControls();
			for (let i = 0; i < aTables.length; i++) {
				aTables[i].clearSelection();
			}
		},

		_attachBusyStateChanged: function(aTables) {
			for (let i = 0; i < aTables.length; i++) {
				aTables[i].attachBusyStateChanged(aTables, this._tableBusyStateChangeHandler, this);
			}
		},

		_tableBusyStateChangeHandler: function(oEvent, aTables) {
			let bBusyState = oEvent.getParameter("busy");
			if (bBusyState === true) {
				return;
			}
			let bAllTablesNotBusy = this._checkAllTablesNotBusy(aTables);
			this._oViewModel.setProperty("/bReadyToExport", bAllTablesNotBusy);
		},

		_getTitle: function(oResourceModel) {
			return oResourceModel.getResourceBundle().getText("appExportDialogTitle");
		},

		_createPrintHTMLRequest: function(oODataModel, oNewPrintHTMLRequest) {
			this.setBusyState(true);
			oODataModel.create("/ExportRequestSet", oNewPrintHTMLRequest, {
				success: function(oData) {
					this.openPrintResultInWindow(oData.PrintID);
					this.setBusyState(false);
					this.closeDialog();
				}.bind(this),
				error: function() {
					this.setBusyState(false);
					//INFO no special error handling needed because of generic handling
				}.bind(this)
			});
		},

		_getIndicatorsPathByPeriod: function(sPeriodID) {
			if (sPeriodID === constants.PERIODS.FUTURE_ID) {
				return "/IndicatorVariantSet";
			}
			return "/IndicatorPeriodVariantSet";
		},

		_getIndicatorsTypeByPeriod: function(sPeriodID) {
			if (sPeriodID === constants.PERIODS.FUTURE_ID) {
				return constants.TEXT_OBJECT_TYPES.INDICATOR;
			}
			return constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR;
		},

		_getTextObjectRequestItems: function(oTable, sTextObjectType) {
			let aSelectedObjects = this._getSelectedObjectsFromTable(oTable);
			let aRequestItems = [];
			for (let i = 0; i < aSelectedObjects.length; i++) {
				aRequestItems.push({
					ID: aSelectedObjects[i].ID,
					ObjectType: sTextObjectType
				});
			}
			return aRequestItems;
		},


		_getSelectedObjectsFromTable: function(oTable) {
			let aSelectedIndices = oTable.getSelectedIndices();
			let aSelectedObjects = [];
			for (let i = 0; i < aSelectedIndices.length; i++) {
				let oContext = oTable.getContextByIndex(aSelectedIndices[i]);
				aSelectedObjects.push(oContext.getObject());
			}
			return aSelectedObjects;
		},

		_bindTable: function(oTable, sMISSolutionID, sOrgUnitID, sPeriodID, sPath, sExpands, sDefaultSorting,
			aAdditionalSorters, aAdditionalFilters, mOptions) {
			mOptions = Object.assign({
				filterPropertyOrgUnitID: "OrgID",
				filterPropertySolutionID: "MISSolutionID",
				filterPropertyPeriodID: "PeriodID"
			}, mOptions);
			let aFilters = [];
			aFilters.push(new Filter(mOptions.filterPropertySolutionID, FilterOperator.EQ, sMISSolutionID));
			aFilters.push(new Filter(mOptions.filterPropertyPeriodID, FilterOperator.EQ, sPeriodID));
			aFilters.push(new Filter(mOptions.filterPropertyOrgUnitID, FilterOperator.EQ, sOrgUnitID));

			if (aAdditionalFilters) {
				for (let i = 0; i < aAdditionalFilters.length; i++) {
					let oAdditionalFilter = aAdditionalFilters[i];
					aFilters.push(oAdditionalFilter);
				}
			}

			let aSorter = [];
			if (sDefaultSorting) {
				aSorter.push(new sap.ui.model.Sorter(sDefaultSorting));
			}
			if (aAdditionalSorters) {
				for (let i = 0; i < aAdditionalSorters.length; i++) {
					let oAdditionalSorter = aAdditionalSorters[i];
					aSorter.push(oAdditionalSorter);
				}
			}

			oTable.bindRows({
				path: sPath,
				filters: aFilters,
				sorter: aSorter,
				parameters: {
					expand: sExpands
				}
			});
		},

		_getDialogContentHeight: function() {
			return "80%";
		},

		_getDialogContentWidth: function() {
			return "90%";
		},

		_initializeDialog: function(oResourceModel, oView, oCallerView, fnAfterDialogClose) {
			let that = this;
			let oBundle = oResourceModel.getResourceBundle();
			this._oDialog = new Dialog("testingIDExportDialog", {
				busyIndicatorDelay: 0,
				content: oView,
				verticalScrolling: false,
				contentHeight: this._getDialogContentHeight(),
				contentWidth: this._getDialogContentWidth(),
				showHeader: true,
				title: this._getTitle(oResourceModel),
				horizontalScrolling: false,
				afterClose: function() {
					that._oDialog.destroy();
					that._oDialog = null;

					if (fnAfterDialogClose && typeof(fnAfterDialogClose) === "function") {
						fnAfterDialogClose();
					}
				},
				buttons: [new Button({
					text: oBundle.getText("appDeselectAllButtonText"),
					enabled: "{viewModel>/bReadyToExport}",
					visible: "{viewModel>/bShowSelectFooterButtons}",
					press: function() {
						that._onDeselectAllPressed();
					}
				}), new Button({
					text: oBundle.getText("appSelectAllButtonText"),
					enabled: "{viewModel>/bReadyToExport}",
					visible: "{viewModel>/bShowSelectFooterButtons}",
					press: function() {
						that._onSelectAllPressed();
					}
				}), new Button({
					text: oBundle.getText("appExportDialogTitle"),
					enabled: "{viewModel>/bReadyToExport}",
					press: function() {
						that._onExportPressed();
					}
				}), new Button({
					text: oBundle.getText("appCancelButtonText"),
					press: function() {
						that._oDialog.close();
					}
				})]
			});
			this._oDialog.setModel(this._oViewModel, "viewModel");
			this._oDialog.addStyleClass("sapUiNoContentPadding");
			this._oDialog.addStyleClass(MISDevice.getContentDensityClass());
			this._oDialog.addStyleClass("misExportDialog");

			oCallerView.addDependent(this._oDialog);
		},

		/**
		 * check if all given tables have the busy state false.
		 * @param  {array} aTables array of table controls
		 * @return {boolean}       true if all given tables are NOT busy
		 */
		_checkAllTablesNotBusy: function(aTables) {
			for (let i = 0; i < aTables.length; i++) {
				if (aTables[i].getBusy()) {
					return false;
				}
			}
			return true;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// / Event Handler
		// ///////////////////////////////////////////////////////////////////////////

		/**
		 * called when the user selected a tab. used to
		 * set the auto height feature of the table because if this is activated from the start
		 * the binding is not triggering a backend call
		 *
		 * @param  {object} oEvent event object used to the the table control reference
		 */
		onTabSelected: function(oEvent) {
			let oSelectedIconTabFilter = oEvent.getParameter("selectedItem");
			let aContent = oSelectedIconTabFilter.getContent();
			if (!aContent || aContent.length !== 1) {
				return;
			}

			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			let aButton = sap.ui.getCore().byId("testingIDExportDialog").getButtons();

			if (oSelectedIconTabFilter.getText() === oBundle.getText("generalExportAssuranceCompleteTabText")) {
				for (let i = 0; i < aButton.length; ++i) {
					if (aButton[i].getText() === oBundle.getText("appDeselectAllButtonText") ||
						aButton[i].getText() === oBundle.getText("appSelectAllButtonText")) {
						aButton[i].setVisible(false);
					} else {
						aButton[i].setVisible(true);
					}
				}
			} else {
				for (let i = 0; i < aButton.length; ++i) {
					aButton[i].setVisible(true);
				}
			}
			let oSelectedTable = aContent[0].getFlexContent();
			oSelectedTable.setVisibleRowCountMode(sap.ui.table.VisibleRowCountMode.Auto);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * Shows the indicator for shared objects.
		 *
		 * @param  {string} sOrgUnitID Org unit id of the text object
		 * @param  {string} sOrgName Org unit name of the text object
		 * @return {string} formatted string for shared objects
		 */
		_formatterSharedTextObjectIndicator: function(sOrgUnitID, sOrgName) {
			return textObjectsFormatter.sharedText(this._sOrgUnitID, sOrgUnitID, sOrgName);
		}

	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	ExportDialogController.createController = function(oResourceModel, sViewPath, oCallerView, sDensityStyleClass, sServiceUrl,
		fnAfterDialogClose) {
		let oView = sap.ui.xmlview(sViewPath);
		oView.addStyleClass(sDensityStyleClass);
		let oController = oView.getController();
		oController._initializeDialog(oResourceModel, oView, oCallerView, fnAfterDialogClose);
		oController.setServiceUrl(sServiceUrl);
		return oController;
	};

	return ExportDialogController;
});