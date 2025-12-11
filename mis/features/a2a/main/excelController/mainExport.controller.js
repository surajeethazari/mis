sap.ui.define([
	"mis/features/a2a/main/excelController/assuranceActivitiesConfig.controller",
	"mis/features/a2a/main/excelController/assuranceFindingsConfig.controller",
	"mis/features/a2a/main/excelController/IndicatorConfig.controller",
	"mis/features/a2a/main/excelController/ActionsConfig.controller",
	"mis/features/a2a/main/excelController/MeetingsConfig.controller",
	"mis/features/a2a/main/excelController/RiskConfig.controller",
	"mis/features/a2a/main/excelController/RiskIssueConfig.controller",
	"mis/features/a2a/main/excelController/TrimRiskConfig.controller",
	"mis/features/a2a/main/excelController/RiskActionsAssuranceConfig.controller",
	"mis/features/a2a/main/excelController/RiskIssueActionAssuranceConfig.controller",
	"mis/features/a2a/main/excelController/TrimRiskActionConfig.controller"
], function(assuranceActivitiesConfig, assuranceFindingsConfig, indicatorConfig, actionsConfig, meetingsConfig, riskConfig, riskIssueConfig, trimRiskConfig,
	riskActionsAssuranceConfig, riskIssueActionAssuranceConfig, trimRiskActionConfig) {
	"use strict";

	let mainExport = {

		createColumnConfig: function(oViewName, i18Model, oSource, isA2ARisk) {
			if (oViewName === "assuranceActivites") {
				return assuranceActivitiesConfig.columnConfig(i18Model);
			} else if (oViewName === "assuranceFindings") {
				return assuranceFindingsConfig.columnConfig(i18Model);
			} else if (oViewName === "Indicator") {
				return indicatorConfig.columnConfig(i18Model);
			} else if (oViewName === "Actions") {
				return actionsConfig.columnConfig(i18Model, oSource);
			} else if (oViewName === "Meetings") {
				return meetingsConfig.columnConfig(i18Model, oSource);
			} else if (oViewName === "Risk") {
				return riskConfig.columnConfig(i18Model, oSource);
			} else if (oViewName === "RiskIssue") {
				return riskIssueConfig.columnConfig(i18Model);
			} else if (oViewName === "RiskIssueActions" || oViewName === "RiskIssueAssurance") {
				return riskIssueActionAssuranceConfig.columnConfig(i18Model, oViewName, oSource);
			} else if (oViewName === "RiskAction" || oViewName === "RiskAssurance") {
				return riskActionsAssuranceConfig.columnConfig(i18Model, oViewName, oSource);
			} else if (oViewName === "TrimRisk") {
				return trimRiskConfig.columnConfig(i18Model, oSource);
			} else if (oViewName === "TrimRiskAction") {
				return trimRiskActionConfig.columnConfig(i18Model, oSource);
			}
			return "";
		}

	};
	return mainExport;

});