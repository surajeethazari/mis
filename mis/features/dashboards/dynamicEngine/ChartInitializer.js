sap.ui.define([
	"mis/features/dashboards/dynamicEngine/ChartSettings/RiskLiveChartSettings",
	"mis/features/dashboards/dynamicEngine/ChartSettings/AssuranceHistoricalChartSettings",
	"mis/features/dashboards/dynamicEngine/ChartSettings/AssuranceLiveChartSettings",
	"mis/features/dashboards/dynamicEngine/ChartSettings/ActionLiveChartSettings",
	"mis/features/dashboards/dynamicEngine/ChartSettings/A2AChartSettings",
	"mis/features/dashboards/dynamicEngine/constants/DashboardConstants"
], function(RiskLiveChartSettings, AssuranceHistoricalChartSettings, AssuranceLiveChartSettings, ActionLiveChartSettings,
	A2AChartSettings, DashboardConstants) {
	"use strict";

	// This file is used to initialize viz frame seetings for each tile.

	let ChartInitializer = {

		setVizProperties: function(mParameters) {
			switch (mParameters.sDashboardType) {
				case DashboardConstants.DASHBOARD_KEYS.RISK_LIVE:
					switch (mParameters.sTileType) {
						case DashboardConstants.TILE_KEYS.RL_RISK_TOTAL_OVERVIEW:
						case DashboardConstants.TILE_KEYS.RL_RISK_CATEGORY:
						case DashboardConstants.TILE_KEYS.RL_RISK_ACTION_STATUS:
						case DashboardConstants.TILE_KEYS.RL_SSU_TOLERANCE_MARKER:
						case DashboardConstants.TILE_KEYS.RL_BI_TOLERANCE_MARKER:
						case DashboardConstants.TILE_KEYS.RL_RISK_TRENDS:
						case DashboardConstants.TILE_KEYS.RL_RISK_STATUS:
						case DashboardConstants.TILE_KEYS.RL_RISK_FACTORS:
						case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_ACTION_STATUS:
						case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_TREND:
						case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_STATUS:
							RiskLiveChartSettings.setStackedColumnChartProperties({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;
						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.ASSURANCE_HISTORICAL:
					switch (mParameters.sTileType) {
						case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING:
						case DashboardConstants.TILE_KEYS.AH_RED_FINDING:
						case DashboardConstants.TILE_KEYS.AH_FINDING_WITHOUT_ACTION_INTERNAL:
						case DashboardConstants.TILE_KEYS.AH_FINDING_WITHOUT_ACTION_EXTERNAL:
						case DashboardConstants.TILE_KEYS.AH_NEW_FINDINGS:
						case DashboardConstants.TILE_KEYS.AH_CLOSED_FINDINGS:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_ACTIONS:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_INTERNAL_ACTIVITIES:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_EXTERNAL_ACTIVITIES:
							AssuranceHistoricalChartSettings.setAssuranceTrendChartProperties({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode,
								colorPalette: mParameters.colorPalette
							});
							break;

						case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING_INTERNAL_ACTIVITIES:
						case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING_EXTERNAL_ACTIVITIES:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_GREEN_INTERNAL_ACTIVITIES:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_GREEN_EXTERNAL_ACTIVITIES:
							AssuranceHistoricalChartSettings.setAssuranceInternalExternalChartProperties({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						case DashboardConstants.TILE_KEYS.AH_OVERDUE_INTERNAL_ORG_LEVEL:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_EXTERNAL_ORG_LEVEL:
							AssuranceHistoricalChartSettings.setOverdueActionChartProperties({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.ASSURANCE_LIVE:
					switch (mParameters.sTileType) {
						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY_TOTAL_COUNT:
						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY:
							AssuranceLiveChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode,
								colorPalette: mParameters.colorPalette
							});
							break;

						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_FINDING_TOTAL_COUNT:
						case DashboardConstants.TILE_KEYS.AL_OPEN_FINDING:
						case DashboardConstants.TILE_KEYS.AL_FINDINGS_WITHOUT_ACTION_INTERNAL:
						case DashboardConstants.TILE_KEYS.AL_FINDINGS_WITHOUT_ACTION_EXTERNAL:
						case DashboardConstants.TILE_KEYS.AL_NEW_FINDINGS:
						case DashboardConstants.TILE_KEYS.AL_CLOSED_FINDINGS:

						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTION_TOTAL_COUNT:
						case DashboardConstants.TILE_KEYS.AL_OVERDUE_ACTION_FINDINGS_INTERNAL:
						case DashboardConstants.TILE_KEYS.AL_OVERDUE_ACTION_FINDINGS_EXTERNAL:
						case DashboardConstants.TILE_KEYS.AL_OPEN_ACTIONS_FINDINGS:
						case DashboardConstants.TILE_KEYS.AL_CLOSED_ACTIONS_FROM_FINDINGS:
							AssuranceLiveChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode,
								colorPalette: mParameters.colorPalette
							});
							break;

						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY_AND_FINDING_CLOSURE:
							AssuranceLiveChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode,
								colorPalette: mParameters.colorPalette
							});
							break;

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.ACTION_LIVE:
					switch (mParameters.sTileType) {
						case DashboardConstants.TILE_KEYS.ACTL_ACTION_DUE_DATE:
						case DashboardConstants.TILE_KEYS.ACTL_ACTION_STATUS:
						case DashboardConstants.TILE_KEYS.ACTL_ACTION_OUTCOME:
						case DashboardConstants.TILE_KEYS.ACTL_ACTION_COMPLETION:
						case DashboardConstants.TILE_KEYS.ACTL_ACTION_PRIORITY:
							ActionLiveChartSettings.setStackedColumnChartProperties({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.A2A_FULL:
					switch (mParameters.sTileType) {
						case DashboardConstants.TILE_KEYS.AF_RISK_NOTIFICATIONS:
						case DashboardConstants.TILE_KEYS.AF_RISK_ISSUE_NOTIFICATIONS:
						case DashboardConstants.TILE_KEYS.AF_TASK_RISK_NOTIFICATIONS:
							A2AChartSettings.setVizChartPropertiesForRiskTypeGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						case DashboardConstants.TILE_KEYS.AF_ACTIVITY_STATUS:
							A2AChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						case DashboardConstants.TILE_KEYS.AF_FINDING_CLASSIFICATIONS:
							A2AChartSettings.setVizChartPropertiesForAssuranceFindingGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						case DashboardConstants.TILE_KEYS.AF_ASSURANCE_READY_FOR_CLOSURE:
							A2AChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						case DashboardConstants.TILE_KEYS.AF_ASSURANCE_ACTION_NOTIFICATIONS:
						case DashboardConstants.TILE_KEYS.AF_ALL_ACTION_NOTIFICATIONS:
							A2AChartSettings.setVizChartPropertiesForActionTypeGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						case DashboardConstants.TILE_KEYS.AF_TASK_FROM_ACTION_NOTIFICATIONS:
							A2AChartSettings.setVizChartPropertiesForTaskTypeGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						case DashboardConstants.TILE_KEYS.AF_INDICATORS:
							A2AChartSettings.setVizChartPropertiesForIndicatorGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.A2A_ATTENTION:
					switch (mParameters.sTileType) {
						case DashboardConstants.TILE_KEYS.AA_RED_ORANGE_SSU_RISKS:
						case DashboardConstants.TILE_KEYS.AA_RED_ORANGE_BI_RISKS:
							A2AChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						case DashboardConstants.TILE_KEYS.AA_RISK_OVERDUE_ACTIONS:
						case DashboardConstants.TILE_KEYS.AA_RISK_ISSUE_OVERDUE_ACTIONS:
						case DashboardConstants.TILE_KEYS.AA_ASSURANCE_ACTIVITY_OVERDUE:
							A2AChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						case DashboardConstants.TILE_KEYS.AA_RED_YELLOW_FINDING:
							A2AChartSettings.setVizChartPropertiesForClassificationRelatedGraph({
								sType: mParameters.sType,
								sTitle: mParameters.sTitle,
								aData: mParameters.aData,
								oControl: mParameters.oGraph,
								oModel: mParameters.oModel,
								bDialogMode: mParameters.bDialogMode
							});
							break;

						default:
							break;
					}
					break;
				default:
					break;
			}
		}
	};

	return ChartInitializer;
});