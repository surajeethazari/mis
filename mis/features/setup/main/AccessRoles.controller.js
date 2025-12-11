sap.ui.define([
	"mis/common/controller/BaseAdminController",
	"mis/common/valuehelps/ValueHelps",
	"sap/m/Token",
	"sap/m/Tokenizer",
	"mis/common/textObject/formatter",
	"sap/m/MessageToast",
	"mis/common/table/TableUtil",
	"mis/common/constants/constants",
	"sap/ui/model/Filter",
	"sap/m/Button",
	"sap/m/Dialog",
	"mis/features/indicatorVariant/IndicatorWizard.controller",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/util/MISDevice",
	"sap/ui/export/library"
], function(
	BaseAdminController, ValueHelps, Token, Tokenizer, formatter, MessageToast, TableUtil, constants,
	Filter, Button, Dialog, IndicatorWizard, JSONModel, MISRouter, MISDevice, exportLibrary
) {
	"use strict";

	let AccessRolesController = BaseAdminController.extend("mis.features.setup.main.AccessRoles", {
		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._oTable = this.byId("rolesTable");
			this.sDataPath = "/UserRoleSet";
			this._oViewModel.setProperty("/exploreEditable", false);

			//add additional buttons to the header button overflow toolbar
			let aAdditionalButtons = sap.ui.xmlfragment("mis.features.setup.main.AdditionalAccessToolbarButtons", this);
			aAdditionalButtons.reverse().map(function(oButton) {
				this._oTable.getToolbar().insertContent(oButton, 3);
			}.bind(this));

			this._setFilterForRoleSelectCtrl(constants.MIS_SOLUTIONS.A2A);

			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP_ACCESS_ROLES, this.onNavigatedTo,
				this);

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		getDefaultBindingInfo: function() {
			return {
				path: this.sDataPath,
				parameters: {
					expand: "",
					columnConfig: this.createColumnConfig(),
					viewName: this.getView().sViewName,
					source: "Setup"
				}
			};
		},

		onSearch: function(oEvent) {
			if (!this.oFilterBar.isFilteredBy("OrgID")) {
				let oBundle = this.getModel("i18n").getResourceBundle();
				MessageToast.show(oBundle.getText("appSelectOrgUnitMessageToast"));
				return;
			}

			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: this.createFilters()
			});
			this._oTable.bindRows(mBindingInfo, true);
			this._oTable.setNoData("No Data");
		},

		onSolutionChanged: function(oEvent) {
			BaseAdminController.prototype.onSolutionChanged.apply(this, arguments);
			this._setFilterForRoleSelectCtrl(oEvent.getSource().getSelectedItem()
				.getKey()); // Overwritten method because of this
			this._resetSelectedOrgUnit();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overwrites
		// /////////////////////////////////////////////////////////////////////////////

		_needsOriginAreaFilter: function() {
			return false;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

		createColumnConfig: function(oEvent) {
			let aCols = [];
			const EdmType = exportLibrary.EdmType;
			let i18Model = this.getView().getModel("i18n").getResourceBundle();

			aCols.push({
				label: i18Model.getText("generalMISSolution"),
				type: EdmType.String,
				property: "MISSolID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOrgNameShort"),
				type: EdmType.String,
				property: "OrgNameShort",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOrganizationalUnit"),
				type: EdmType.String,
				property: "OrgName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalUser"),
				type: EdmType.String,
				property: "UserName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalEmail"),
				type: EdmType.String,
				property: "Email",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalHROrganizationalUnit"),
				type: EdmType.String,
				property: "HROrgName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("accessRole"),
				type: EdmType.String,
				property: "RoleName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("accessReason"),
				type: EdmType.String,
				property: "ReasonForAssignment",
				width: 20
			});

			return aCols;

		},

		/*
		 * the role select control depends on the solution that was selected by the user
		 */
		_setFilterForRoleSelectCtrl: function(sMISSolutionID) {
			this.getModel("viewModel").setProperty("/sSolution", sMISSolutionID);
		},

		_formatterMISSolutionID: function(sSolutionID) {
			let sDescription = constants.MIS_SOLUTIONS_DESCRIPTIONS[sSolutionID];
			if (sDescription) {
				return sDescription;
			}
			return sSolutionID;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onValueHelpOrgUnitInAccessRights: function(oEvent) {
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},

		_onOpenDocumentLink: function(oEvent) {
			let oDocumentLink = oEvent.getSource().getBindingContext().getObject();
			let oWindow = window.open(oDocumentLink.Link, "_blank");
			oWindow.focus();
		},

		onOpenRoleDescriptions: function(oEvent) {
			this._onOpenDocumentLink(oEvent);
		},

		onOpenAccessIT: function(oEvent) {
			this._onOpenDocumentLink(oEvent);
		}

	});

	return AccessRolesController;
});