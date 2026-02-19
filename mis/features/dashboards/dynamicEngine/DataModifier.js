sap.ui.define([
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"mis/features/dashboards/dynamicEngine/constants/DashboardConstants",
	"mis/features/dashboards/dynamicEngine/Util",
], function(Filter, FilterOperator, constants, DashboardConstants, Util) {
	"use strict";

	// This file is used to modify oData read call after success for each individual tiles.

	let DataModifier = {

		modifyData: function(oData, mParameters) {
			return new Promise(function(fnResolve, fnReject) {
				let iCount = 0;
				switch (mParameters.sDashboardType) {
					case DashboardConstants.DASHBOARD_KEYS.RISK_LIVE:
						switch (mParameters.sTileType) {
							case DashboardConstants.TILE_KEYS.RL_RISK_TOTAL_OVERVIEW:
							case DashboardConstants.TILE_KEYS.RL_RISK_CATEGORY:
							case DashboardConstants.TILE_KEYS.RL_RISK_FACTORS:
								iCount = 0;
								oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
									child.Y_Axis.results.forEach(function(innerChild) {
										iCount = iCount + innerChild.Count;
										let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");

										child[sName] = innerChild.Count;
										child[sName + "ID"] = innerChild.ID;
									});
								});
								fnResolve({
									iCount: iCount,
									oData: oData.OrgunitYAxisLiveReport
								});
								break;
							case DashboardConstants.TILE_KEYS.RL_RISK_STATUS:
							case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_STATUS:
								iCount = 0;
								oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
									child.Y_Axis.results.forEach(function(innerChild) {
										iCount = iCount + innerChild.Count;
										let sName = innerChild.ShortName;

										child[sName] = innerChild.Count;
										child[sName + "ID"] = innerChild.ID;
									});
								});
								fnResolve({
									iCount: iCount,
									oData: oData.OrgunitYAxisLiveReport
								});
								break;

							case DashboardConstants.TILE_KEYS.RL_RISK_ACTION_STATUS:
								iCount = 0;
								oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
									child.Y_Axis.results.forEach(function(innerChild) {
										if (innerChild.ID === "ISWITHOUTACTION" || innerChild.ID === "ISWITHOVERDUEACTION" || innerChild
											.ID ===
											"ISWITHOUTOVERDUEACTION") {
											iCount = iCount + innerChild.Count;
											child[innerChild.Name] = innerChild.Count;
										}

									});
								});
								fnResolve({
									iCount: iCount,
									oData: oData.OrgunitYAxisLiveReport
								});

							case DashboardConstants.TILE_KEYS.RL_SSU_TOLERANCE_MARKER:
							case DashboardConstants.TILE_KEYS.RL_BI_TOLERANCE_MARKER:
								iCount = 0;
								oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
									child.Y_Axis.results.forEach(function(innerChild) {
										if (innerChild.ShortName === "Yellow") {
											iCount = iCount + innerChild.Count;
											child[innerChild.ShortName] = innerChild.Count;
											child[innerChild.ShortName + "ID"] = "1";
										} else if (innerChild.ShortName === "Orange") {
											iCount = iCount + innerChild.Count;
											child[innerChild.ShortName] = innerChild.Count;
											child[innerChild.ShortName + "ID"] = "2";
										} else if (innerChild.ShortName === "Red") {
											iCount = iCount + innerChild.Count;
											child[innerChild.ShortName] = innerChild.Count;
											child[innerChild.ShortName + "ID"] = "3";
										}

									});
								});
								fnResolve({
									iCount: iCount,
									oData: oData.OrgunitYAxisLiveReport
								});
								break;

							case DashboardConstants.TILE_KEYS.RL_RISK_TRENDS:
							case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_TREND:
								iCount = 0;
								oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
									child.Y_Axis.results.forEach(function(innerChild) {
										if (innerChild.ShortName === "Missing") {
											iCount = iCount + innerChild.Count;
											child[innerChild.ShortName] = innerChild.Count;
											child[innerChild.ShortName + "ID"] = " ";
										} else if (innerChild.ShortName === "Neutral") {
											iCount = iCount + innerChild.Count;
											child[innerChild.ShortName] = innerChild.Count;
											child[innerChild.ShortName + "ID"] = "1";
										} else if (innerChild.ShortName === "Better") {
											iCount = iCount + innerChild.Count;
											child[innerChild.ShortName] = innerChild.Count;
											child[innerChild.ShortName + "ID"] = "2";
										} else if (innerChild.ShortName === "Worse") {
											iCount = iCount + innerChild.Count;
											child[innerChild.ShortName] = innerChild.Count;
											child[innerChild.ShortName + "ID"] = "3";
										}

									});
								});
								fnResolve({
									iCount: iCount,
									oData: oData.OrgunitYAxisLiveReport
								});
								break;

							case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_ACTION_STATUS:
								iCount = 0;
								oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
									child.Y_Axis.results.forEach(function(innerChild) {
										if (innerChild.ID === "ISWITHOUTACTION" || innerChild.ID === "ISWITHOVERDUEACTION" || innerChild
											.ID ===
											"ISWITHOUTOVERDUEACTION") {
											iCount = iCount + innerChild.Count;
											child[innerChild.Name] = innerChild.Count;
										}

									});
								});
								fnResolve({
									iCount: iCount,
									oData: oData.OrgunitYAxisLiveReport
								});
								break;

							default:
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
								iCount = 0;
								if (oData.SnapshotOverall.results.length > 0) {
									oData.SnapshotOverall.results.forEach(function(child) {
										child.PeriodID = Util.covertDateFormatToString(child.PeriodID);
										child.SnapshotOrgUnit.results.forEach(function(innerChild) {
											iCount = iCount + innerChild.OrgSpeciCount;
										});

									}.bind(this));
								}
								fnResolve({
									iCount: iCount,
									oData: oData.SnapshotOverall
								});
								break;

							case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING_INTERNAL_ACTIVITIES:
							case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING_EXTERNAL_ACTIVITIES:
								iCount = 0;
								if (oData.SnapshotClassification.results.length > 0) {
									oData.SnapshotClassification.results.forEach(function(child) {
										child.PeriodID = Util.covertDateFormatToString(child.PeriodID);
										if (child.OrgShort !== undefined && child.OrgShort === "") {
											if (child.Classification.results.length === 0) {
												child.Classification.results = ["YELLOW", "GREEN", "RED"].map(function(item) {
													return {
														ClassificationCount: 0,
														ClassificationName: item
													};
												});
											}

										}
										child.Classification.results.forEach(function(innerChild) {
											iCount = iCount + innerChild.ClassificationCount;
										});

									}.bind(this));
								}
								fnResolve({
									iCount: iCount,
									oData: oData.SnapshotClassification
								});
								break;

							case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_GREEN_INTERNAL_ACTIVITIES:
							case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_GREEN_EXTERNAL_ACTIVITIES:
								iCount = 0;
								if (oData.SnapshotClassification.results.length > 0) {
									oData.SnapshotClassification.results.forEach(function(child) {
										child.PeriodID = Util.covertDateFormatToString(child.PeriodID);

										child.Classification.results.forEach(function(innerChild) {
											iCount = iCount + innerChild.ClassificationCount;
										});
									}.bind(this));
								}
								fnResolve({
									iCount: iCount,
									oData: oData.SnapshotClassification
								});
								break;

							case DashboardConstants.TILE_KEYS.AH_OVERDUE_INTERNAL_ORG_LEVEL:
							case DashboardConstants.TILE_KEYS.AH_OVERDUE_EXTERNAL_ORG_LEVEL:
								iCount = 0;
								if (oData.SnapshotClassifOrgUnit.results.length > 0) {
									oData.SnapshotClassifOrgUnit.results.forEach(function(child) {

										child.Classification.results.forEach(function(innerChild) {
											iCount = iCount + innerChild.ClassificationCount;
										});
									}.bind(this));
								}
								fnResolve({
									iCount: iCount,
									oData: oData.SnapshotClassifOrgUnit
								});
								break;

							default:
								break;
						}
						break;

					case DashboardConstants.DASHBOARD_KEYS.ASSURANCE_LIVE:
						switch (mParameters.sTileType) {
							case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY_TOTAL_COUNT:
								iCount = 0;
								if (oData.StatusLiveAssuranceReport.results.length > 0) {
									oData.StatusLiveAssuranceReport.results.forEach(function(child) {
										iCount = iCount + child.TotalCount;
										child.Status.results.forEach(function(innerChild) {
											child[innerChild.A2AStatusName] = innerChild.A2AStatusCount;
										});
										if (child.TileType === constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTIVITY_TOTAL_COUNT) {
											child.TileTitle = "Assurance Activities (Status)";
										}
									}.bind(this));
								}
								fnResolve({
									iCount: iCount,
									oData: oData.StatusLiveAssuranceReport
								});
								break;

							case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY:
								iCount = 0;
								if (oData.StatusLiveAssuranceReport.results.length > 0) {
									oData.StatusLiveAssuranceReport.results.forEach(function(child) {
										iCount = iCount + child.TotalCount;
										child.Status.results.forEach(function(innerChild) {
											child[innerChild.A2AStatusName] = innerChild.A2AStatusCount;
										});
									}.bind(this));
								}
								fnResolve({
									iCount: iCount,
									oData: oData.StatusLiveAssuranceReport
								});
								break;

							case DashboardConstants.TILE_KEYS.AL_ASSURANCE_FINDING_TOTAL_COUNT:
								iCount = 0;
								if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
									oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
										iCount = iCount + child.TotalCount;
										child.Classification.results.forEach(function(innerChild) {
											let classificationType = innerChild.ClassificationName;
											child[classificationType] = innerChild.ClassificationCount;
											switch (child.TileType) {
												case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OPEN_FINDING:
													child.TileTitle = mParameters.oi18nModel.getResourceBundle().getText(
														"assuranceOpenFindingAxisTitle");
													break;
												case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_INTERNAL:
													child.TileTitle = mParameters.oi18nModel.getResourceBundle().getText(
														"findingWAInternalActivitiesAxisTitle");
													break;
												case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_EXTERNAL:
													child.TileTitle = mParameters.oi18nModel.getResourceBundle().getText(
														"findingWAExternalActivitiesAxisTitle");
													break;
												case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS:
													child.TileTitle = mParameters.oi18nModel.getResourceBundle().getText(
														"newFindingsAxisTitle");
													break;
												case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.CLOSED_FINDINGS:
													child.TileTitle = mParameters.oi18nModel.getResourceBundle().getText(
														"closedFindingsAxisTitle");
													break;
												default:
													break;
											}
										});
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.ClassificatLiveAssuranceReport
								});
								break;

							case DashboardConstants.TILE_KEYS.AL_OPEN_FINDING:
							case DashboardConstants.TILE_KEYS.AL_FINDINGS_WITHOUT_ACTION_INTERNAL:
							case DashboardConstants.TILE_KEYS.AL_FINDINGS_WITHOUT_ACTION_EXTERNAL:
							case DashboardConstants.TILE_KEYS.AL_NEW_FINDINGS:
							case DashboardConstants.TILE_KEYS.AL_CLOSED_FINDINGS:
							case DashboardConstants.TILE_KEYS.AL_OVERDUE_ACTION_FINDINGS_INTERNAL:
							case DashboardConstants.TILE_KEYS.AL_OVERDUE_ACTION_FINDINGS_EXTERNAL:
							case DashboardConstants.TILE_KEYS.AL_OPEN_ACTIONS_FINDINGS:
							case DashboardConstants.TILE_KEYS.AL_CLOSED_ACTIONS_FROM_FINDINGS:
								iCount = 0;
								if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
									oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
										iCount = iCount + child.TotalCount;
										child.Classification.results.forEach(function(innerChild) {
											let classificationType = innerChild.ClassificationName.charAt(0).toUpperCase() + innerChild
												.ClassificationName.slice(1).toLowerCase();
											child[classificationType] = innerChild.ClassificationCount;
										});
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.ClassificatLiveAssuranceReport
								});
								break;

							case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTION_TOTAL_COUNT:
								iCount = 0;
								if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
									oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
										iCount = iCount + child.TotalCount;
										child.Classification.results.forEach(function(innerChild) {
											let classificationType = innerChild.ClassificationName;
											child[classificationType] = innerChild.ClassificationCount;
											switch (child.TileType) {
												case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_INTERNAL:
													child.TileTitle = mParameters.oi18nModel.getResourceBundle().getText(
														"overdueActionFindingsInternalAxisTitle");
													break;
												case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_EXTERNAL:
													child.TileTitle = mParameters.oi18nModel.getResourceBundle().getText(
														"overdueActionFindingsExternalAxisTitle");
													break;
												case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OPEN_ACTIONS_FINDINGS:
													child.TileTitle = mParameters.oi18nModel.getResourceBundle().getText(
														"openActionsFromFindingsAxisTitle");
													break;
												case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTION_TOTAL_COUNT:
													child.TileTitle = mParameters.oi18nModel.getResourceBundle().getText(
														"closedActionsFromFindingsAxisTitle");
													break;
												default:
													break;
											}
										});
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.ClassificatLiveAssuranceReport
								});
								break;

							case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY_AND_FINDING_CLOSURE:
								iCount = 0;
								if (oData.AssuClosureLiveAssuranceReport.results.length > 0) {
									oData.AssuClosureLiveAssuranceReport.results.forEach(function(child) {
										iCount = iCount + child.TotalCount;
										child.AssuranceClosure.results.forEach(function(innerChild) {
											let sName = innerChild.Name === "Activity" ? "Assurance Activities ready for closure" :
												"Assurance Findings ready for closure";
											child[sName] = innerChild.Count;
										});
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.AssuClosureLiveAssuranceReport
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
							case DashboardConstants.TILE_KEYS.ACTL_ACTION_PRIORITY:
								iCount = 0;
								oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
									child.Y_Axis.results.forEach(function(innerChild) {
										iCount = iCount + innerChild.Count;
										let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");

										child[sName] = innerChild.Count;
										child[sName + "ID"] = innerChild.ID;
									});
								});
								fnResolve({
									iCount: iCount,
									oData: oData.OrgunitYAxisLiveReport
								});
								break;

							case DashboardConstants.TILE_KEYS.ACTL_ACTION_COMPLETION:
								iCount = 0;
								oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
									child.Y_Axis.results.forEach(function(innerChild) {
										iCount = iCount + innerChild.Count;
										let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z0-9%]/g, "");

										child[sName] = innerChild.Count;
										child[sName + "ID"] = innerChild.ID;
									});
								});
								fnResolve({
									iCount: iCount,
									oData: oData.OrgunitYAxisLiveReport
								});
								break;

							default:
								break;
						}

					case DashboardConstants.DASHBOARD_KEYS.A2A_FULL:
						switch (mParameters.sTileType) {
							case DashboardConstants.TILE_KEYS.AF_RISK_NOTIFICATIONS:
								iCount = 0;
								if (oData.RiskNotificationCount && oData.RiskNotificationCount.results && oData.RiskNotificationCount.results
									.length > 0) {
									oData.RiskNotificationCount.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.RiskNotificationCount
								});
								break;

							case DashboardConstants.TILE_KEYS.AF_RISK_ISSUE_NOTIFICATIONS:
								iCount = 0;
								if (oData.RiskIssueNotificationCount && oData.RiskIssueNotificationCount.results && oData.RiskIssueNotificationCount
									.results.length > 0) {
									oData.RiskIssueNotificationCount.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.RiskIssueNotificationCount
								});
								break;

							case DashboardConstants.TILE_KEYS.AF_TASK_RISK_NOTIFICATIONS:
								iCount = 0;
								if (oData.RiskTrmNotificationCount && oData.RiskTrmNotificationCount.results && oData.RiskTrmNotificationCount
									.results.length > 0) {
									oData.RiskTrmNotificationCount.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.RiskTrmNotificationCount
								});
								break;

							case DashboardConstants.TILE_KEYS.AF_ACTIVITY_STATUS:
								iCount = 0;
								if (oData.ActivityNotificationCount && oData.ActivityNotificationCount.results && oData.ActivityNotificationCount
									.results.length > 0) {
									oData.ActivityNotificationCount.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.ActivityNotificationCount
								});
								break;

							case DashboardConstants.TILE_KEYS.AF_FINDING_CLASSIFICATIONS:
								iCount = 0;
								if (oData.FindingNotificationCount && oData.FindingNotificationCount.results && oData.FindingNotificationCount
									.results.length > 0) {
									oData.FindingNotificationCount.results.forEach(function(item) {
										iCount = iCount + item.SubGrp1Count + item.SubGrp2Count + item.SubGrp3Count;
										item["Red"] = item.SubGrp1Count;
										item["Yellow"] = item.SubGrp2Count;
										item["Green"] = item.SubGrp3Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.FindingNotificationCount
								});
								break;

							case DashboardConstants.TILE_KEYS.AF_ASSURANCE_READY_FOR_CLOSURE:
								iCount = 0;
								if (oData.AssuranceClosureCount && oData.AssuranceClosureCount.results && oData.AssuranceClosureCount
									.results.length > 0) {
									oData.AssuranceClosureCount.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.AssuranceClosureCount
								});
								break;

							case DashboardConstants.TILE_KEYS.AF_ASSURANCE_ACTION_NOTIFICATIONS:
								iCount = 0;
								if (oData.AssuranceNotificationCount && oData.AssuranceNotificationCount.results && oData.AssuranceNotificationCount
									.results.length > 0) {
									oData.AssuranceNotificationCount.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.AssuranceNotificationCount
								});
								break;

							case DashboardConstants.TILE_KEYS.AF_ALL_ACTION_NOTIFICATIONS:
								iCount = 0;
								if (oData.ActionNotificationCount && oData.ActionNotificationCount.results && oData.ActionNotificationCount
									.results.length > 0) {
									oData.ActionNotificationCount.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.ActionNotificationCount
								});
								break;

							case DashboardConstants.TILE_KEYS.AF_TASK_FROM_ACTION_NOTIFICATIONS:
								iCount = 0;
								if (oData.TaskNotificationCount && oData.TaskNotificationCount.results && oData.TaskNotificationCount
									.results.length > 0) {
									oData.TaskNotificationCount.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.TaskNotificationCount
								});
								break;

							case DashboardConstants.TILE_KEYS.AF_INDICATORS:
								iCount = 0;
								if (oData.IndicatorNotificationCount && oData.IndicatorNotificationCount.results && oData.IndicatorNotificationCount
									.results
									.length > 0) {
									oData.IndicatorNotificationCount.results.forEach(function(item) {
										iCount = iCount + item.SubGrp1Count + item.SubGrp2Count + item.SubGrp3Count;
										item["Live"] = item.SubGrp1Count;
										item["Published"] = item.SubGrp2Count;
										item["Not Published"] = item.SubGrp3Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.IndicatorNotificationCount
								});
								break;

							default:
								break;
						}
						break;

					case DashboardConstants.DASHBOARD_KEYS.A2A_ATTENTION:
						switch (mParameters.sTileType) {
							case DashboardConstants.TILE_KEYS.AA_RED_ORANGE_SSU_RISKS:
								iCount = 0;
								if (oData.AttDashbRedOrangSSURiskCnt && oData.AttDashbRedOrangSSURiskCnt.results && oData.AttDashbRedOrangSSURiskCnt
									.results
									.length > 0) {
									oData.AttDashbRedOrangSSURiskCnt.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.AttDashbRedOrangSSURiskCnt
								});
								break;

							case DashboardConstants.TILE_KEYS.AA_RED_ORANGE_BI_RISKS:
								iCount = 0;
								if (oData.AttDashbRedOrangBIRiskCnt && oData.AttDashbRedOrangBIRiskCnt.results && oData.AttDashbRedOrangBIRiskCnt
									.results
									.length > 0) {
									oData.AttDashbRedOrangBIRiskCnt.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.AttDashbRedOrangBIRiskCnt
								});
								break;

							case DashboardConstants.TILE_KEYS.AA_RISK_OVERDUE_ACTIONS:
								iCount = 0;
								if (oData.AttDashbOverdueRiskCnt && oData.AttDashbOverdueRiskCnt.results && oData.AttDashbOverdueRiskCnt
									.results
									.length > 0) {
									oData.AttDashbOverdueRiskCnt.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.AttDashbOverdueRiskCnt
								});
								break;

							case DashboardConstants.TILE_KEYS.AA_RISK_ISSUE_OVERDUE_ACTIONS:
								iCount = 0;
								if (oData.AttDashbOverdueRiskIssueCnt && oData.AttDashbOverdueRiskIssueCnt.results && oData.AttDashbOverdueRiskIssueCnt
									.results
									.length > 0) {
									oData.AttDashbOverdueRiskIssueCnt.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.AttDashbOverdueRiskIssueCnt
								});
								break;

							case DashboardConstants.TILE_KEYS.AA_ASSURANCE_ACTIVITY_OVERDUE:
								iCount = 0;
								if (oData.AttDashbOverdueActvtCnt && oData.AttDashbOverdueActvtCnt.results && oData
									.AttDashbOverdueActvtCnt.results
									.length > 0) {
									oData.AttDashbOverdueActvtCnt.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.AttDashbOverdueActvtCnt
								});
								break;

							case DashboardConstants.TILE_KEYS.AA_RED_YELLOW_FINDING:
								iCount = 0;
								if (oData.AttDashbRedYellowFndCnt && oData.AttDashbRedYellowFndCnt.results && oData.AttDashbRedYellowFndCnt
									.results
									.length > 0) {
									oData.AttDashbRedYellowFndCnt.results.forEach(function(item) {
										iCount = iCount + item.Count;
									});
								}
								fnResolve({
									iCount: iCount,
									oData: oData.AttDashbRedYellowFndCnt
								});
								break;

							default:
								break;
						}
						break;
					default:
						break;
				}
			});
		}
	};

	return DataModifier;
});