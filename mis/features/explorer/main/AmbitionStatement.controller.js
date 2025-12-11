sap.ui.define([
	"mis/common/controller/BaseAdminController",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/textObject/formatter",
	"sap/m/MessageToast",
	"mis/common/table/TableUtil",
	"mis/common/constants/constants",
	"sap/m/MessageBox",
	"mis/common/controls/QuickEditToolbar",
	"mis/common/models/ErrorHandler",
	"mis/common/routing/MISRouter",
	"mis/common/util/MessageUtil",
	"sap/ui/export/library",
	"mis/common/util/MISDevice"
], function(
	BaseAdminController, ValueHelps, formatter, MessageToast, TableUtil, constants,
	MessageBox, QuickEditTollbar, ErrorHandler, MISRouter, MessageUtil, exportLibrary, MISDevice
) {
	"use strict";

	return BaseAdminController.extend("mis.features.explorer.main.AmbitionStatement", {

		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._oTable = this.byId("a2aExplorerTable");
			this.sDataPath = "/AmbitionStatementsSet";
			this._oViewModel.setProperty("/exploreEditable", false);
			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_AMBITION_STATEMENTS, this
				.onNavigatedTo, this);

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		getDefaultBindingInfo: function() {
			return {
				path: this.sDataPath,
				parameters: {
					expand: "AccessCount",
					columnConfig: this.createColumnConfig(),
					viewName: this.getView().sViewName,
					source: "Explore"
				}
			};
		},

		_needsOriginAreaFilter: function() {
			return false;
		},

		_removeAmbitionConfirmed: function(oTable) {
			// TODO: This must be rewritten: Access to private method on table.
			let oBundle = this.getModel("i18n").getResourceBundle();
			let aIndices = oTable.getSelectedIndices();

			let bAuthorized = true;
			let sOrgUnits = "";
			let sProperty = "";
			let sAuthEdit = "";
			let sCanEdit = "";
			let sOrgProperty = "";
			for (let i = 0; i < aIndices.length; i++) {
				// check if user is authorized to remove ambition statements
				sAuthEdit = oTable.getContextByIndex(aIndices[i]).getPath() +
					"/ChangeProperties/AuthEditAmbitionStatement";
				sCanEdit = oTable.getContextByIndex(aIndices[i]).getPath() + "/ChangeProperties/CanEdit";
				sProperty = oTable.getContextByIndex(aIndices[i]).getPath() + "/AmbitionStatement";
				sOrgProperty = oTable.getContextByIndex(aIndices[i]).getPath() + "/OrgName";
				// if user is not authorized store the affected OrgUnit and set the authorize flag to false
				if (!oTable.getModel().getProperty(sAuthEdit) || !oTable.getModel().getProperty(sCanEdit)) {
					bAuthorized = false;
					if (sOrgUnits.length > 0) {
						sOrgUnits = sOrgUnits + ", " + oTable.getModel().getProperty(sOrgProperty);
					} else {
						sOrgUnits = oTable.getModel().getProperty(sOrgProperty);
					}
				} else {
					oTable.getModel().setProperty(sProperty, "");
				}

			}
			oTable.setBusy(true);
			oTable._submitTableChanges().then(function(bResetChanges) {
				if (bResetChanges) {
					oTable.getModel().resetChanges();
				}

				oTable.setEditMode(false);
				oTable.setBusy(false);
				// different messages in case of authorization issues
				if (!bAuthorized) {
					MessageBox.information(oBundle.getText("ambitionStatementRemoveErrorMessageBox", [
						sOrgUnits
					]), {
						styleClass: MISDevice.getContentDensityClass(),
						title: oBundle.getText("ambitionStatementMessageBoxTitle"),
						onClose: function() {
							MessageToast.show(oBundle.getText(
								"ambitionStatementRemoveErrorMessageToast"));
						}
					});

				} else {
					MessageToast.show(oBundle.getText("ambitionStatementResultMessageToast"));
				}
			}, function() { // Catch - errors will be shown in the table
				oTable.setBusy(false);
			});
		},

		_removeAmbitionCanceled: function(oTable) {
			// TODO: This must be rewritten: Submitting changes when the user cancels by access to private method on table.
			oTable._submitTableChanges().then(function() {
				oTable.getModel().resetChanges();
				oTable.setEditMode(false);
				oTable.setBusy(false);

			}, function() { // Catch - errors will be shown in the table
				oTable.setBusy(false);
			});
		},

		onRemoveAmbition: function(oEvent) {
			/* ******************************************************************************************************
			 * used in Explorer -> Ambition Statement
			 *	user can select and remove multiple statements with the REMOVE button in the toolbar
			 * user will also be asked if they actually want to remove the items
			 *
			 ****************************************************************************************************** */
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oTable = oEvent.getSource();

			if (oTable.getSelectedIndices().length > 0) { // check if user selected anything
				MessageUtil.confirm(
					oBundle.getText("ambitionStatementMessageBoxTitle"),
					oBundle.getText("ambitionStatementQuestionMessageBox"), {
						icon: sap.m.MessageBox.Icon.NONE
					}
				).then(
					this._removeAmbitionConfirmed.bind(this, oTable),
					this._removeAmbitionCanceled.bind(this, oTable)
				);
			} else {
				MessageBox.information(oBundle.getText("ambitionStatementNoSelectionMessageBox"), {
					styleClass: MISDevice.getContentDensityClass(),
					actions: MessageBox.Action.OK
				});
			}

		},

		onSearch: function(oEvent) {
			if (!this.oFilterBar.isFilteredBy("OrgID")) {
				let oBundle = this.getModel("i18n").getResourceBundle();
				MessageToast.show(oBundle.getText("appSelectOrgUnitMessageToast"));
				return;
			}

			// Switch back to display mode when starting search
			this._oTable.setEditMode(false, true);
			this._oTable.setSelectionMode("MultiToggle");

			// Only allow editing in current and future
			this._oTable.setEnableEdit(false);
			this._oTable.setEnableRemove(false);
			let sSelectedPeriod = this.oFilterBar.getFilterValue("PeriodID");
			if (sSelectedPeriod === constants.PERIODS.CURRENT_ID || sSelectedPeriod === constants.PERIODS.FUTURE_ID) {
				this._oTable.setEnableEdit(true);
				this._oTable.setEnableRemove(true);
			}

			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: this.createFilters()
			});
			this._oTable.bindRows(mBindingInfo, true);
			this._oTable.setNoData("No Data");
		},

		/*
			kill error messages when the edit mode of the gridTable changes
		 */
		onTableEditModeChanged: function(oEvent) {
			if (oEvent.getParameter("bEditMode")) {
				this._oTable.setSelectionMode("None");
				this._oTable.setEnableRemove(false);
				this._oViewModel.setProperty("/exploreEditable", true);
			} else {
				this._oTable.setSelectionMode("MultiToggle");
				this._oTable.setEnableRemove(true);
				this._oViewModel.setProperty("/exploreEditable", false);
			}
			this.setModel(this._oViewModel, "viewModel");
			ErrorHandler.removeMessagesForPath("/AmbitionStatement");
		},

		createColumnConfig: function() {
			let aCols = [];
			const EdmType = exportLibrary.EdmType;
			let i18Model = this.getView().getModel("i18n").getResourceBundle();

			aCols.push({
				label: i18Model.getText("generalOrgNameShort"),
				type: EdmType.String,
				property: "OrgNameShort",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("generalOrganizationalUnit"),
				type: EdmType.String,
				property: "exportOrganizationalUnit",
				width: 30
			});

			aCols.push({
				label: i18Model.getText("generalAmbitionStatement"),
				type: EdmType.String,
				property: "AmbitionStatement",
				width: 30
			});

			aCols.push({
				label: i18Model.getText("generalObjectCounter"),
				type: EdmType.String,
				property: "exportAccessCounter",
				width: 20
			});
			return aCols;
		}

	});
});