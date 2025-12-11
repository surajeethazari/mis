sap.ui.define([
		"mis/common/controller/BaseAdminController",
		"sap/m/MessageToast",
		"mis/common/routing/MISRouter",
		"mis/common/util/MISDevice",
		"mis/common/constants/constants",
		"sap/ui/export/library",
		"mis/common/textObject/formatter"
	],
	function(
		BaseAdminController, MessageToast, MISRouter, MISDevice, constants, exportLibrary, formatter
	) {
		"use strict";

		return BaseAdminController.extend("mis.features.explorer.main.RiskIssues", {

			_formatter: formatter,

			onInit: function() {
				BaseAdminController.prototype.onInit.apply(this);
				this._oTable = this.byId("riskIssuesTable");
				this.sDataPath = "/RiskIssueSet";
				this._oViewModel.setProperty("/exploreEditable", false);
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_RISKISSUES, this.onNavigatedTo,
					this);

				MISDevice.showNotOptimizedErrorOnMobile();
			},

			onPeriodFilterChanged: function(oEvent) {
				BaseAdminController.prototype.onPeriodFilterChanged.call(this, oEvent);
				if (oEvent.getParameter("selectedItem").getKey() === "") {
					this.byId("idVStartRange").getControl().setValue("");
				}
			},

			onStartRangeChange: function() {
				this.byId("idValRange").getControl().setValue("");
				BaseAdminController.prototype.onDateRangeChanged.call(this);
			},
			onValRangeChange: function() {
				this.byId("idVStartRange").getControl().setValue("");
				BaseAdminController.prototype.onDateRangeChanged.call(this);
			},

			onValueHelpMultipleOrgUnits: function(oEvent) {
				let sValRange = this.byId("filterBar").getItemControl("ValRange").getValue();
				let sStartRange = this.byId("filterBar").getItemControl("StartRange").getValue();
				let sPeriod = this.byId("filterBar").getItemControl("PeriodPlusEmpty").getSelectedKey();
				if (sValRange === "" && sStartRange === "" && sPeriod === "") {
					return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandStartDateRangeMessageToast"));
				}
				this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
			},

			getDefaultBindingInfo: function(sSelectedPeriod) {
				return {
					path: this.sDataPath,
					parameters: {
						expand: "AccessCount,RiskManagers,RiskOwner,RelatedActivities/ObjLinkToActivity",
						columnConfig: this.createColumnConfig(),
						columnConfigOther: this.createColumnConfigOther(),
						viewName: this.getView().sViewName,
						source: "Explore"
					}
				};
			},

			onSearch: function(oEvent) {
				if (this._missingOrgIDFilter()) {
					return;
				}
				if (this._oViewModel.getProperty("/sSelectedPeriod") === '' &&
					!this.oFilterBar.isFilteredBy("StartDate") && !this.oFilterBar.isFilteredBy("EndDate")) {
					return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandStartDateRangeMessageToast"));
				}

				//switch back to display mode when starting search
				this._oTable.setEditMode(false, true);

				let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
					filters: this.createFilters()
				});

				this.getView().getModel("periodsModel").setProperty("/bInactive", this.oFilterBar.getFilterValue(
					"Inactive"));

				this._oTable.bindRows(mBindingInfo, true);
				this._oTable.setNoData("No Data");

				// Bind Perspective Selection for edit mode
				// let oSelectCtrl = this.byId("perspectiveSelect");
				// this._oTextObjectBindingHelper.bindPerspectiveSelect(
				// 	oSelectCtrl, mFilteredProperties.MISSolutionID, mFilteredProperties.PeriodID
				// );
			},

			onOpenRiskIssue: function(oEvent) {
				let mData = oEvent.getSource().getBindingContext().getProperty("");
				let oOnDialogClosed = this.getOwnerComponent().getTextObjectDialogHelper().showRiskIssue(constants
					.MIS_SOLUTIONS.A2A, mData.ID,
					mData.PeriodID);
				oEvent.preventDefault();

				this._refreshTextObjectsByID(oOnDialogClosed, mData.ID);
			},

			onCreateNewRiskIssue: function(oEvent) {
				let sPeriodId = constants.PERIODS.CURRENT_ID;
				this._selectOrgUnit(null, constants.ORGUNIT_AUTH_FIELDS.AUTH_EDIT_RISKISSUES).then(function(
					mSelectedOrgUnit) {
					let sOrgUnitId = mSelectedOrgUnit.OrgID;
					let sSolutionId = mSelectedOrgUnit.MISSolutionID;
					let oComponent = this.getOwnerComponent();
					if (oComponent.isMeetingActive()) {
						// In place:
						this.getRouter().navToNewRiskIssue(sSolutionId, sPeriodId, sOrgUnitId);
					} else {
						// In dialog:
						oComponent.getTextObjectDialogHelper().createRiskIssue(constants.MIS_SOLUTIONS.A2A,
							sOrgUnitId, sPeriodId);
					}
				}.bind(this));
			},

			createColumnConfig: function(oEvent) {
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
					property: "SharedOrgNameShort",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("generalOrganizationalUnit"),
					type: EdmType.String,
					property: "exportOrganizationalUnit",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("generalRiskId"),
					type: EdmType.String,
					property: "RiskID",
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
					property: ["exportSubject", "Subject"],
					template: "{0} {1}",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalRiskIssueCategoryI"),
					type: EdmType.String,
					property: "RiskIssueCategory1",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalRiskIssueCategoryII"),
					type: EdmType.String,
					property: "RiskIssueCategory2",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalRiskOwner"),
					type: EdmType.String,
					property: "RiskOwner",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalRiskManager"),
					type: EdmType.String,
					property: "RiskManagers",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalTrend"),
					type: EdmType.String,
					property: "Trend",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalStatus"),
					type: EdmType.String,
					property: "Status",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalActionResponse"),
					type: EdmType.String,
					property: "Effectiveness/EffectivenessRaa",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalAssuranceResponse"),
					type: EdmType.String,
					property: "Effectiveness/EffectivenessAa",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalDescription"),
					type: EdmType.String,
					property: "exportDescription",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalImportance"),
					type: EdmType.String,
					property: "Importance",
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
					label: i18Model.getText("generalTag"),
					type: EdmType.String,
					property: "Grouping",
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
					label: i18Model.getText("generalLastChangedLabelText"),
					type: EdmType.String,
					property: ["ChangedAt", "ChangedByFirstName", "ChangedByLastName"],
					template: "{0} by {1} {2}",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalObjectCounterExport"),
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
					width: 20
				});

				return aCols;

			},

			createColumnConfigOther: function(oEvent) {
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
					property: "SharedOrgNameShort",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("generalOrganizationalUnit"),
					type: EdmType.String,
					property: "exportOrganizationalUnit",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("generalRiskId"),
					type: EdmType.String,
					property: "RiskID",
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
					property: ["exportSubject", "Subject"],
					template: "{0} {1}",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalRiskIssueCategoryI"),
					type: EdmType.String,
					property: "RiskIssueCategory1",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalRiskIssueCategoryII"),
					type: EdmType.String,
					property: "RiskIssueCategory2",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalRiskOwner"),
					type: EdmType.String,
					property: "RiskOwner",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalRiskManager"),
					type: EdmType.String,
					property: "RiskManagers",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalTrend"),
					type: EdmType.String,
					property: "Trend",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalStatus"),
					type: EdmType.String,
					property: "Status",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalActionResponse"),
					type: EdmType.String,
					property: "Effectiveness/EffectivenessRaa",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalAssuranceResponse"),
					type: EdmType.String,
					property: "Effectiveness/EffectivenessAa",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalDescription"),
					type: EdmType.String,
					property: "exportDescription",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalImportance"),
					type: EdmType.String,
					property: "Importance",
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
					label: i18Model.getText("generalTag"),
					type: EdmType.String,
					property: "Grouping",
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
					label: i18Model.getText("generalLastChangedLabelText"),
					type: EdmType.String,
					property: ["ChangedAt", "ChangedByFirstName", "ChangedByLastName"],
					template: "{0} by {1} {2}",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalObjectCounterExport"),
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
					width: 20
				});
				aCols.push({
					label: i18Model.getText("assuranceRelatedActivities"),
					type: EdmType.String,
					property: "ExportActivity",
					width: 20
				});

				return aCols;

			},

			_formatterUrlForRiskIssue: function(sID, sMISSolutionID, sPeriodID) {
				return this.getRouter().urlForRiskIssueInMISSolution(sID, sMISSolutionID, sPeriodID);
			},

			_formatRiskManagers: function(aPerson) {
				return this._formatter.multiplePeople(this.getModel(), aPerson);
			},

			_formatRiskManagersTooltip: function(aPerson) {
				if (Array.isArray(aPerson)) {
					return this._formatter.multiplePeople(this.getModel(), aPerson);
				} else {
					return this.getView().getModel("i18n").getResourceBundle().getText("generalRiskManager");
				}
			},

			setEffectivenessIconColor: function(sEffectivenessID) {
				let color = "";
				switch (sEffectivenessID) {
					case "1":
						color = "#4BB87C";
						break;
					case "2":
						color = "#F6DD63";
						break;
					case "3":
						color = "#F79646";
						break;
					case "4":
						color = "#FF1C00";
						break;
				}

				return color || "#f0f8ff";
			}

		});
	});