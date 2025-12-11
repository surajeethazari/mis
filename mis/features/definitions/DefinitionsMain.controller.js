sap.ui.define([
		"sap/ui/model/Filter",
		"sap/ui/model/json/JSONModel",
		"mis/common/controller/BaseAdminController",
		"mis/common/routing/MISRouter",
		"mis/common/util/MISDevice",
		"mis/common/constants/constants",
		"mis/common/textObject/formatter",
		"sap/ui/export/library"
	],
	function(
		Filter, JSONModel, BaseAdminController, MISRouter, MISDevice, constants, formatter, exportLibrary
	) {
		"use strict";

		return BaseAdminController.extend("mis.features.definitions.DefinitionsMain", {

			_formatter: formatter,

			onInit: function() {
				BaseAdminController.prototype.onInit.apply(this);
				this._oTable = this.byId("reportDefinitionsTable");
				this.sDataPath = "/ReportDefinitionSet";
				this._oViewModel.setProperty("/exploreEditable", false);
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_DEFINITIONS, this.onNavigatedTo, this);

				MISDevice.showNotOptimizedErrorOnMobile();
			},

			getDefaultBindingInfo: function() {
				return {
					path: this.sDataPath,
					parameters: {
						expand: "A2APerspectives,PRPerspectives,A2AStrategicPillars,PRStrategicPillars",
						columnConfig: this.createColumnConfig(),
						viewName: this.getView().sViewName,
						source: "Setup"
					}
				};
			},

			onShowReportDefinition: function(oEvent) {
				let oReportDefinition = oEvent.getSource().getBindingContext().getObject();
				this.getOwnerComponent().getTextObjectDialogHelper().showReportDefinition(oReportDefinition.ID);
				oEvent.preventDefault();
			},

			onCreateNewReportDefinition: function() {
				this.getOwnerComponent().getTextObjectDialogHelper().createReportDefinition();
			},

			onSearch: function(oEvent) {
				let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
					filters: this.oFilterBar.getFilters()
				});
				this._oTable.bindRows(mBindingInfo);
				this._oTable.setNoData("No Data");
			},

			_needsOriginAreaFilter: function() {
				return false;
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
					label: i18Model.getText("generalTitle"),
					type: EdmType.String,
					property: "Subject",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalStatus"),
					type: EdmType.String,
					property: "Status",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalDefOwner"),
					type: EdmType.String,
					property: "Owner",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalAllowedGeneratingMethod"),
					type: EdmType.String,
					property: "GeneratingMethodAllowed",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalAllowedMISSolution"),
					type: EdmType.String,
					property: "MISSolID",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("reportManualSettingOutcomeTrendCheckBoxText"),
					type: EdmType.String,
					property: "ManualCheck",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("reportPerspectiveA2ALabelText"),
					type: EdmType.String,
					property: "MultiplePerspective",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("reportPerspectivePRLabelText"),
					type: EdmType.String,
					property: "MultiplePerspectivePR",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("reportStrategicPillarA2ALabelText"),
					type: EdmType.String,
					property: "MultipleStrategicPillar",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("reportRecommendedMFLabelText"),
					type: EdmType.String,
					property: "RecommendedMeasurementFrequency",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("reportRecommendedClassificationLabelText"),
					type: EdmType.String,
					property: "RecommendedClassification",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalDescription"),
					type: EdmType.String,
					property: "ExportDescription",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("reportOutcomeTrendRulesTitleText"),
					type: EdmType.String,
					property: "ExportOutcomeRules",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalLastChangedLabelText"),
					type: EdmType.String,
					property: ["ChangedAt", "ChangedByFirstName", "ChangedByLastName"],
					template: "{0} by {1} {2}",
					width: 20
				});

				return aCols;

			},

			_formatterUrlForReportDefinition: function(sID) {
				return this.getRouter().urlForReportDefinition(sID);
			}

		});
	});