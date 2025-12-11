sap.ui.define([
		"mis/common/controller/BaseAdminController",
		"mis/common/valuehelps/ValueHelps",
		"mis/common/textObject/formatter",
		"mis/common/table/TableUtil",
		"sap/m/MessageToast",
		"mis/common/routing/MISRouter",
		"mis/common/constants/constants",
		"mis/common/models/ErrorHandler",
		"sap/ui/export/library",
		"mis/common/util/MISDevice"
	],
	function(
		BaseAdminController, ValueHelps, formatter, TableUtil, MessageToast, MISRouter, constants, ErrorHandler, exportLibrary, MISDevice
	) {
		"use strict";

		return BaseAdminController.extend("mis.features.explorer.main.StrategicObjectives", {

			_formatters: formatter,

			onInit: function() {
				BaseAdminController.prototype.onInit.apply(this);
				this._oTable = this.byId("objectiveTable");
				this.sDataPath = "/StrategicObjectiveSet";
				this._oViewModel.setProperty("/exploreEditable", false);

				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_STRATEGIC_OBJECTIVES, this
					.onNavigatedTo, this);

				MISDevice.showNotOptimizedErrorOnMobile();
			},

			getDefaultBindingInfo: function(sSelectedPeriod) {
				return {
					path: this.sDataPath,
					parameters: {
						expand: "AccessCount,PerspectivesVH,StrategicPillarVH",
						columnConfig: this.createColumnConfig(),
						viewName: this.getView().sViewName,
						source: "Explore"
					}
				};
			},

			onValRangeChanged: function() {
				BaseAdminController.prototype.onDateRangeChanged.call(this);
			},

			onValueHelpMultipleOrgUnits: function(oEvent) {
				let sValRange = this.byId("filterBar").getItemControl("ValRange").getValue();
				let sPeriod = this.byId("filterBar").getItemControl("PeriodPlusEmpty").getSelectedKey();
				if (sValRange === "" && sPeriod === "") {
					return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValidityRangeMessageToast"));
				}
				this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
			},

			onSearch: function(oEvent) {
				if (this._missingOrgIDFilter()) {
					return;
				}
				if (this._missingMandatoryValidityRangeFilter()) {
					return;
				}

				//switch back to display mode when starting search
				this._oTable.setEditMode(false, true);

				// Only allow editing in current and future or empty period
				let sSelectedPeriod = this.oFilterBar.getFilterValue("PeriodID");
				let bAllowEdit = sSelectedPeriod === constants.PERIODS.CURRENT_ID ||
					sSelectedPeriod === constants.PERIODS.FUTURE_ID ||
					sSelectedPeriod === null;
				this._oTable.setEnableEdit(bAllowEdit);


				let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
					filters: this.createFilters()
				});
				this._oTable.bindRows(mBindingInfo, true);

				this._oTable.setNoData("No Data");
			},

			onOpenStrategicObjective: function(oEvent) {
				let mData = oEvent.getSource().getBindingContext().getProperty("");
				this.getOwnerComponent().getTextObjectDialogHelper().showStrategicObjective(mData.ID, mData.PeriodID);
				oEvent.preventDefault();
			},

			onCreateNewStrategicObjective: function(oEvent) {
				let sPeriodId = constants.PERIODS.CURRENT_ID;
				this._selectOrgUnit(null, constants.ORGUNIT_AUTH_FIELDS.AUTH_EDIT_STRATOBJ).then(function(
					mSelectedOrgUnit) {
					let sOrgUnitId = mSelectedOrgUnit.OrgID;
					let sSolutionId = mSelectedOrgUnit.MISSolutionID;
					let oComponent = this.getOwnerComponent();
					if (oComponent.isMeetingActive()) {
						// In place:
						this.getRouter().navToNewStrategicObjective(sSolutionId, sPeriodId, sOrgUnitId);
					} else {
						// In dialog:
						oComponent.getTextObjectDialogHelper().createStrategicObjective(sOrgUnitId, sPeriodId);
					}
				}.bind(this));
			},

			/*
				kill error messages when the edit mode of the gridTable changes
			 */
			onTableEditModeChanged: function(oEvent) {
				if (oEvent.getParameter("bEditMode")) {
					this._oViewModel.setProperty("/exploreEditable", true);
				} else {
					this._oViewModel.setProperty("/exploreEditable", false);
				}
				this.setModel(this._oViewModel, "viewModel");
				ErrorHandler.removeMessagesForPath("/StrategicObjectiveSet");
			},

			createColumnConfig: function() {
				let aCols = [];
				const EdmType = exportLibrary.EdmType;
				let i18Model = this.getView().getModel("i18n").getResourceBundle();

				aCols.push({
					label: i18Model.getText("generalGuid"),
					type: EdmType.String,
					property: "ID",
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
					property: "exportOrganizationalUnit",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalPerspective"),
					type: EdmType.String,
					property: "Perspective",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalStrategicPillars"),
					type: EdmType.String,
					property: "StrategicPillar",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalNotifications"),
					type: EdmType.String,
					property: "NotificationProperties",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalTitle"),
					type: EdmType.String,
					property: "Subject",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalStartDate"),
					type: EdmType.String,
					property: "StartDate",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalEndDate"),
					type: EdmType.String,
					property: "EndDate",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalDescription"),
					type: EdmType.String,
					property: "exportDescription",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalLastChangedLabelText"),
					type: EdmType.String,
					property: ["ChangedAt", "ChangedByFirstName", "ChangedByLastName"],
					template: "{0} by {1} {2}",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalObjectCounter"),
					type: EdmType.String,
					property: "exportAccessCounter",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalSecurityClassification"),
					type: EdmType.String,
					property: "SecurityClassification",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalDisplayTitleOnly"),
					type: EdmType.Enumeration,
					property: "exportRestrictTitle",
					valueMap: {
						"true": "yes",
						"false": "no"
					},
					width: 15
				});

				return aCols;
			},

			// /////////////////////////////////////////////////////////////////////////////
			// /// formatter
			// /////////////////////////////////////////////////////////////////////////////

			_formatterUrlForStrategicObjective: function(sID, sMISSolutionID, sPeriodID) {
				return this.getRouter().urlForStrategicObjective(sID, sMISSolutionID, sPeriodID);
			}

		});
	});