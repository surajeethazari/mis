sap.ui.define([
	"mis/features/dashboards/dynamicEngine/chartSublevel/RiskLiveChartSublevel.controller",
	"mis/features/dashboards/dynamicEngine/chartSublevel/AssuranceLiveChartSublevel.controller",
	"mis/features/dashboards/dynamicEngine/chartSublevel/ActionLiveChartSublevel.controller",
	"mis/features/dashboards/dynamicEngine/chartSublevel/A2AChartSublevel.controller",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"mis/features/dashboards/dynamicEngine/FilterGenerator",
	"mis/features/dashboards/dynamicEngine/Util",
	"mis/features/dashboards/dynamicEngine/constants/DashboardConstants"
], function(RiskLiveSublevel, AssuranceLiveSublevel, ActionLiveSublevel, A2ASublevel, Filter, FilterOperator, constants, FilterGenerator, Util, DashboardConstants) {
	"use strict";

	// This file is used to get the sublevel dialog for each tile.

	let ChartSubLevelSelector = {

		selectDataPoint: function() {
			return {
				[DashboardConstants.DASHBOARD_KEYS.RISK_LIVE]: {
					[DashboardConstants.TILE_KEYS.RL_RISK_CATEGORY]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let sRiskCategoryID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sRiskCategoryID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][
									sMeasureNameWithoutSpecialCraracters +
									"ID"
								];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aRiskCategoryIDFilter = FilterGenerator.createFilters({
							"RiskCategoryID": [sRiskCategoryID],
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
							"dialogTitle": "Risks (Risk categories) - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": "RRC",
							"filters": commonFilters.concat(aRiskCategoryIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForRiskLive({
									"RiskFactorTypeID": [],
									"ReputationalEffect": [],
									"TrendID": [],
									"StatusID": [],
									"NotificationProperties/IsNew": "",
									"NotificationProperties/IsChanged": "",
									"NotificationProperties/IsWithoutAction": "",
									"NotificationProperties/IsOnGoing": "",
									"NotificationProperties/IsWithOverdueAction": "",
									"NotificationProperties/IsWithoutOverdueAction": "",
									"ChangedAt": "",
								}, mParameters.aFilters))),
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openRiskLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.RL_RISK_ACTION_STATUS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aNotificationFilter;
						if (sMeasureName === "With Overdue Action") {
							aNotificationFilter = {
								"NotificationProperties/IsWithOverdueAction": true
							};
						} else if (sMeasureName === "Without Action") {
							let oWithoutActionFilterObj = FilterGenerator.calculateFilterForRiskLive({
								"NotificationProperties/IsWithoutAction": ""
							}, mParameters.aFilters.aFilters);
							aNotificationFilter = {
								"NotificationProperties/IsWithOverdueAction": false,
								"NotificationProperties/IsWithoutOverdueAction": false
							};
							if (oWithoutActionFilterObj["NotificationProperties/IsWithoutAction"] === true && oWithoutActionFilterObj[
									"NotificationProperties/IsWithoutAction"] !==
								'') {
								aNotificationFilter = Object.assign(aNotificationFilter, oWithoutActionFilterObj);
							}
						} else if (sMeasureName === "Without Overdue Action") {
							aNotificationFilter = {
								"NotificationProperties/IsWithoutOverdueAction": true
							};
						}
						let oOtherNotificationFilters = FilterGenerator.calculateFilterForRiskLive({
							"NotificationProperties/IsNew": "",
							"NotificationProperties/IsChanged": "",
							"NotificationProperties/IsOnGoing": "",
						}, mParameters.aFilters);
						let oAllNofiFilters = FilterGenerator.createFilters(Object.assign(oOtherNotificationFilters, aNotificationFilter));
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
							"dialogTitle": "Risks (Action status) - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": "RAS",
							"filters": commonFilters.concat(FilterGenerator.createFilters(FilterGenerator.calculateFilterForRiskLive({
								"RiskCategoryID": [],
								"RiskFactorTypeID": [],
								"TrendID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, mParameters.aFilters))).concat(oAllNofiFilters),
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openRiskLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.RL_SSU_TOLERANCE_MARKER]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let sMarkerID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sMarkerID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aMarkerIDFilter = FilterGenerator.createFilters({
							"MarkerID": [sMarkerID],
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
							"dialogTitle": "SSU Risks (Tolerance Marker) - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": "SSURTM",
							"filters": commonFilters.concat(aMarkerIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"RiskFactorTypeID": [],
									"RiskType": [],
									"TrendID": [],
									"StatusID": [],
									"NotificationProperties/IsNew": "",
									"NotificationProperties/IsChanged": "",
									"NotificationProperties/IsWithoutAction": "",
									"NotificationProperties/IsOnGoing": "",
									"NotificationProperties/IsWithOverdueAction": "",
									"NotificationProperties/IsWithoutOverdueAction": "",
									"ChangedAt": "",
								}, mParameters.aFilters))).concat([new Filter("RiskCategoryMarker", FilterOperator.EQ, true)]),
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openRiskLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.RL_BI_TOLERANCE_MARKER]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let sMarkerID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sMarkerID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aMarkerIDFilter = FilterGenerator.createFilters({
							"MarkerID": [sMarkerID],
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
							"dialogTitle": "BI Risks (Tolerance Marker) - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": "BIRTM",
							"filters": commonFilters.concat(aMarkerIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"RiskFactorTypeID": [],
									"RiskType": [],
									"TrendID": [],
									"StatusID": [],
									"NotificationProperties/IsNew": "",
									"NotificationProperties/IsChanged": "",
									"NotificationProperties/IsWithoutAction": "",
									"NotificationProperties/IsOnGoing": "",
									"NotificationProperties/IsWithOverdueAction": "",
									"NotificationProperties/IsWithoutOverdueAction": "",
									"ChangedAt": "",
								}, mParameters.aFilters))).concat([new Filter("RiskCategoryMarker", FilterOperator.EQ, true)]),
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openRiskLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.RL_RISK_TRENDS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let sTrendID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sTrendID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aRiskTrendIDFilter = FilterGenerator.createFilters({
							"TrendID": [sTrendID],
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
							"dialogTitle": "Risks (trends) - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": "RT",
							"filters": commonFilters.concat(aRiskTrendIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"RiskFactorTypeID": [],
									"StatusID": [],
									"NotificationProperties/IsNew": "",
									"NotificationProperties/IsChanged": "",
									"NotificationProperties/IsWithoutAction": "",
									"NotificationProperties/IsOnGoing": "",
									"NotificationProperties/IsWithOverdueAction": "",
									"NotificationProperties/IsWithoutOverdueAction": "",
									"ChangedAt": "",
								}, mParameters.aFilters))),
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openRiskLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.RL_RISK_STATUS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0].data["Org Unit"])
							.OrgID;
						let sRiskStatusID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sRiskStatusID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aRiskStatusIDFilter = FilterGenerator.createFilters({
							"StatusID": [sRiskStatusID],
						});

						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
							"dialogTitle": "Risks Status - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_STATUS,
							"filters": commonFilters.concat(FilterGenerator.createFilters(FilterGenerator.calculateFilterForRiskLive({
								"RiskCategoryID": [],
								"RiskFactorTypeID": [],
								"TrendID": [],
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": "",
								"ChangedAt": "",
							}, mParameters.aFilters))).concat(aRiskStatusIDFilter),
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openRiskLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.RL_RISK_FACTORS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0].data["Org Unit"])
							.OrgID;
						let sRiskFactorID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sRiskFactorID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][
									sMeasureNameWithoutSpecialCraracters + "ID"
								];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aRiskFactorIDFilter = FilterGenerator.createFilters({
							"RiskFactorTypeID": [sRiskFactorID],
						});

						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
							"dialogTitle": "Risks (Risk Factors) - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": "RRF",
							"filters": commonFilters.concat(aRiskFactorIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"NotificationProperties/IsNew": "",
									"NotificationProperties/IsChanged": "",
									"NotificationProperties/IsWithoutAction": "",
									"NotificationProperties/IsOnGoing": "",
									"NotificationProperties/IsWithOverdueAction": "",
									"NotificationProperties/IsWithoutOverdueAction": "",
									"ChangedAt": "",
								}, mParameters.aFilters))),
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openRiskLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_ACTION_STATUS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0].data["Org Unit"])
							.OrgID;
						let aNotificationFilter;
						if (sMeasureName === "With Overdue Action") {
							aNotificationFilter = {
								"NotificationProperties/IsWithOverdueAction": true
							};
						} else if (sMeasureName === "Without Action") {
							let oWithoutActionFilterObj = FilterGenerator.calculateFilterForRiskLive({
								"NotificationProperties/IsWithoutAction": ""
							}, mParameters.aFilters);
							aNotificationFilter = {
								"NotificationProperties/IsWithOverdueAction": false,
								"NotificationProperties/IsWithoutOverdueAction": false
							};
							if (oWithoutActionFilterObj["NotificationProperties/IsWithoutAction"] === true && oWithoutActionFilterObj[
									"NotificationProperties/IsWithoutAction"] !==
								'') {
								aNotificationFilter = Object.assign(aNotificationFilter, oWithoutActionFilterObj);
							}
						} else if (sMeasureName === "Without Overdue Action") {
							aNotificationFilter = {
								"NotificationProperties/IsWithoutOverdueAction": true
							};
						}
						let oOtherNotificationFilters = FilterGenerator.calculateFilterForRiskLive({
							"NotificationProperties/IsNew": "",
							"NotificationProperties/IsChanged": "",
							"NotificationProperties/IsOnGoing": "",
						}, mParameters.aFilters);
						let oAllNofiFilters = FilterGenerator.createFilters(Object.assign(oOtherNotificationFilters, aNotificationFilter));
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.RISKISSUE,
							"dialogTitle": "Risk Issues - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": "RIAS",
							"filters": commonFilters.concat(FilterGenerator.createFilters(FilterGenerator.calculateFilterForRiskLive({
								"TrendID": [],
								"StatusID": [],
								"ChangedAt": "",
							}, mParameters.aFilters))).concat(oAllNofiFilters),
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openRiskLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_TREND]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let sTrendID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sTrendID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aRiskIssueTrendIDFilter = FilterGenerator.createFilters({
							"TrendID": [sTrendID],
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.RISKISSUE,
							"dialogTitle": "Risk Issues (Trends) - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_TREND,
							"filters": commonFilters.concat(aRiskIssueTrendIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForRiskLive({
									"StatusID": [],
									"NotificationProperties/IsNew": "",
									"NotificationProperties/IsChanged": "",
									"NotificationProperties/IsWithoutAction": "",
									"NotificationProperties/IsOnGoing": "",
									"NotificationProperties/IsWithOverdueAction": "",
									"NotificationProperties/IsWithoutOverdueAction": "",
									"ChangedAt": "",
								}, mParameters.aFilters))),
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openRiskLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_STATUS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0].data["Org Unit"])
							.OrgID;
						let sRiskStatusID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sRiskStatusID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aRiskIssueStatusIDFilter = FilterGenerator.createFilters({
							"StatusID": [sRiskStatusID],
						});

						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.RISKISSUE,
							"dialogTitle": "Risk Issues (Status) - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_STATUS,
							"filters": commonFilters.concat(aRiskIssueStatusIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForRiskLive({
									"TrendID": [],
									"NotificationProperties/IsNew": "",
									"NotificationProperties/IsChanged": "",
									"NotificationProperties/IsWithoutAction": "",
									"NotificationProperties/IsOnGoing": "",
									"NotificationProperties/IsWithOverdueAction": "",
									"NotificationProperties/IsWithoutOverdueAction": "",
									"ChangedAt": "",
								}, mParameters.aFilters))),
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openRiskLiveSubLevelController(oArgs);
					}.bind(this)
				},
				[DashboardConstants.DASHBOARD_KEYS.ASSURANCE_LIVE]: {
					[DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY_TOTAL_COUNT]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"FilterRiskCategoryID": [],
							"ActivityType/ID": [],
							"ActivityFilterFunctionAreaID": [],
							"WithoutFinding": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
							"dialogTitle": mParameters.sTileTitle.replace(/[\d.]/g, '') + " - " + sMeasureName.charAt(0).toUpperCase() +
								sMeasureName.slice(1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"Status/ID": sMeasureName
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().find(item => item.OrgShort === mParameters.oEvent
							.getParameters().data[0]
							.data["Org Unit"]).OrgID;
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"FilterRiskCategoryID": [],
							"ActivityType/ID": [],
							"ActivityFilterFunctionAreaID": [],
							"WithoutFinding": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
							"dialogTitle": "Assurance Activities - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"Status/ID": sMeasureName
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_ASSURANCE_FINDING_TOTAL_COUNT]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
						let aActvityTypes;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"FilterRiskCategoryID": [],
							"ActivityInfo/ActivityTypeIDFilter": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						if (mParameters.oEvent.getParameters().data[0].data["Tile"] === mParameters.oBundle.getText("assuranceOpenFindingAxisTitle")) {
							oFilters["Status/ID"] = ["WAIT", "STARTED"];
						} else if (mParameters.oEvent.getParameters().data[0].data["Tile"] === mParameters.oBundle.getText(
								"findingsWithoutActionInternalAxisTitle")) {
							aActvityTypes = mParameters.oViewModel.getProperty("/aInternalActivityType");
							if (oFilters['ActivityInfo/ActivityTypeIDFilter'].length === 0) {
								aActvityTypes.forEach(function(key) {
									oFilters['ActivityInfo/ActivityTypeIDFilter'].push(key.ActivityTypeID.toString());
								});
							} else {
								oFilters['ActivityInfo/ActivityTypeIDFilter'].forEach(function(oActivityFilterItem, index) {
									let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID ===
										oActivityFilterItem);
									if (aActivityTypesList.length === 0) {
										oFilters['ActivityInfo/ActivityTypeIDFilter'].splice(index, 1);
									}
								});
							}
							oFilters["NotificationProperties/IsWithoutAction"] = true;
							oFilters["Status/ID"] = ["WAIT", "STARTED"];
							oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_INTERNAL;
						} else if (mParameters.oEvent.getParameters().data[0].data["Tile"] === mParameters.oBundle.getText(
								"findingsWithoutActionExternalAxisTitle")) {
							aActvityTypes = mParameters.oViewModel.getProperty("/aExternalActivityType");
							if (oFilters['ActivityInfo/ActivityTypeIDFilter'].length === 0) {
								aActvityTypes.forEach(function(key) {
									oFilters['ActivityInfo/ActivityTypeIDFilter'].push(key.ActivityTypeID.toString());
								});
							} else {
								oFilters['ActivityInfo/ActivityTypeIDFilter'].forEach(function(oActivityFilterItem, index) {
									let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID ===
										oActivityFilterItem);
									if (aActivityTypesList.length === 0) {
										oFilters['ActivityInfo/ActivityTypeIDFilter'].splice(index, 1);
									}
								});
							}
							oFilters["NotificationProperties/IsWithoutAction"] = true;
							oFilters["Status/ID"] = ["WAIT", "STARTED"];
							oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_EXTERNAL;
						} else if (mParameters.oEvent.getParameters().data[0].data["Tile"] === mParameters.oBundle.getText("newFindingsAxisTitle")) {
							oFilters["Status/ID"] = ["WAIT", "STARTED"];
							oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS;
						} else if (mParameters.oEvent.getParameters().data[0].data["Tile"] === mParameters.oBundle.getText("closedFindingsAxisTitle")) {
							oFilters["Status/ID"] = ["CLOSED"];
						}
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
							"dialogTitle": mParameters.sTileTitle.replace(/[\d.]/g, '') + " - " + sMeasureName.charAt(0).toUpperCase() +
								sMeasureName.slice(1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"AssuranceClassification/Classification": sMeasureName
							}),
							"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_FINDING_TOTAL_COUNT,
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_OPEN_FINDING]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"FilterRiskCategoryID": [],
							"ActivityInfo/ActivityTypeIDFilter": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
							"dialogTitle": "Open Findings - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"Status/ID": ["WAIT", "STARTED"],
								"AssuranceClassification/Classification": sMeasureName
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_FINDINGS_WITHOUT_ACTION_INTERNAL]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"FilterRiskCategoryID": [],
							"ActivityInfo/ActivityTypeIDFilter": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						let aActvityTypes = mParameters.oViewModel.getProperty("/aInternalActivityType");
						if (oFilters['ActivityInfo/ActivityTypeIDFilter'].length === 0) {
							aActvityTypes.forEach(function(key) {
								oFilters['ActivityInfo/ActivityTypeIDFilter'].push(key.ActivityTypeID.toString());
							});
						} else {
							oFilters['ActivityInfo/ActivityTypeIDFilter'].forEach(function(oActivityFilterItem, index) {
								let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === oActivityFilterItem);
								if (aActivityTypesList.length === 0) {
									oFilters['ActivityInfo/ActivityTypeIDFilter'].splice(index, 1);
								}
							});
						}
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
							"dialogTitle": "Findings without actions Internal activities - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1)
								.toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"Status/ID": ["WAIT", "STARTED"],
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_INTERNAL,
								"NotificationProperties/IsWithoutAction": "true",
								"AssuranceClassification/Classification": sMeasureName
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_FINDINGS_WITHOUT_ACTION_EXTERNAL]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"FilterRiskCategoryID": [],
							"ActivityInfo/ActivityTypeIDFilter": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						let aActvityTypes = mParameters.oViewModel.getProperty("/aExternalActivityType");
						if (oFilters['ActivityInfo/ActivityTypeIDFilter'].length === 0) {
							aActvityTypes.forEach(function(key) {
								oFilters['ActivityInfo/ActivityTypeIDFilter'].push(key.ActivityTypeID.toString());
							});
						} else {
							oFilters['ActivityInfo/ActivityTypeIDFilter'].forEach(function(oActivityFilterItem, index) {
								let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === oActivityFilterItem);
								if (aActivityTypesList.length === 0) {
									oFilters['ActivityInfo/ActivityTypeIDFilter'].splice(index, 1);
								}
							});
						}
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
							"dialogTitle": "Findings without actions Internal activities - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1)
								.toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"Status/ID": ["WAIT", "STARTED"],
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_EXTERNAL,
								"NotificationProperties/IsWithoutAction": "true",
								"AssuranceClassification/Classification": sMeasureName
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_NEW_FINDINGS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let oCurrentDate = new Date();
						let oStartDateValue = new Date(oCurrentDate.getFullYear(), oCurrentDate.getMonth(), 1);
						let oEndDateValue = new Date(oCurrentDate.getFullYear(), oCurrentDate.getMonth() + 1, 0);
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"FilterRiskCategoryID": [],
							"ActivityInfo/ActivityTypeIDFilter": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
							"dialogTitle": "New Findings - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"Status/ID": ["WAIT", "STARTED"],
								"AssuranceClassification/Classification": sMeasureName,
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS
							}),
							"StartDate": [oStartDateValue, oEndDateValue],
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_CLOSED_FINDINGS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"FilterRiskCategoryID": [],
							"ActivityInfo/ActivityTypeIDFilter": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
							"dialogTitle": "Closed Findings - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"Status/ID": ["CLOSED"],
								"AssuranceClassification/Classification": sMeasureName,
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTION_TOTAL_COUNT]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[2];
						let aActvityTypes;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"Status/ID": [],
							"FindingFilter/FindingRiskCategory": [],
							"ActivityFilter/ActivityType/ID": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);

						if (mParameters.oEvent.getParameters().data[0].data["Tile"] === mParameters.oBundle.getText("overdueActionFindingsInternalAxisTitle")) {
							oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_INTERNAL;
							oFilters["NotificationProperties/IsOverdue"] = "true";
							let aActvityTypes = mParameters.oViewModel.getProperty("/aInternalActivityType");
							if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
								aActvityTypes.forEach(function(key) {
									oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
								});
							} else {
								oFilters['ActivityFilter/ActivityType/ID'].forEach(function(oActivityFilterItem, index) {
									let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === Number(
											oActivityFilterItem.replace(/'/g,
												''))
										.toString());
									if (aActivityTypesList.length === 0) {
										oFilters['ActivityFilter/ActivityType/ID'].splice(index, 1);
									}
								});
							}
							if (oFilters['Status/ID'].length === 0) {
								oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
								oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
							}
						} else if (mParameters.oEvent.getParameters().data[0].data["Tile"] === mParameters.oBundle.getText(
								"overdueActionFindingsExternalAxisTitle")) {
							oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_EXTERNAL;
							oFilters["NotificationProperties/IsOverdue"] = "true";
							aActvityTypes = mParameters.oViewModel.getProperty("/aExternalActivityType");
							if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
								aActvityTypes.forEach(function(key) {
									oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
								});
							} else {
								oFilters['ActivityFilter/ActivityType/ID'].forEach(function(oActivityFilterItem, index) {
									let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === Number(
											oActivityFilterItem.replace(/'/g,
												''))
										.toString());
									if (aActivityTypesList.length === 0) {
										oFilters['ActivityFilter/ActivityType/ID'].splice(index, 1);
									}
								});
							}
							if (oFilters['Status/ID'].length === 0) {
								oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
								oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
							}
						} else if (mParameters.oEvent.getParameters().data[0].data["Tile"] === mParameters.oBundle.getText(
								"openActionsFromFindingsAxisTitle")) {
							oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OPEN_ACTIONS_FINDINGS;
							if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
								aActvityTypes = mParameters.oViewModel.getProperty("/aAllActivityType");
								aActvityTypes.forEach(function(key) {
									oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
								});
							}
							if (oFilters['Status/ID'].length === 0) {
								oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
								oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
							}
						} else if (mParameters.oEvent.getParameters().data[0].data["Tile"] === mParameters.oBundle.getText(
								"closedActionsFromFindingsAxisMeasureName")) {
							if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
								aActvityTypes = mParameters.oViewModel.getProperty("/aAllActivityType");
								aActvityTypes.forEach(function(key) {
									oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
								});
							}
							if (oFilters['Status/ID'].length === 0) {
								oFilters['Status/ID'].push(constants.ACTION_STATUS.DONE);
							}
						}

						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": mParameters.sTileTitle.replace(/[\d.]/g, '') + " - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(
								1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"FindingFilter/FindingClassification": sMeasureName
							}),
							"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTION_TOTAL_COUNT,
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_OVERDUE_ACTION_FINDINGS_INTERNAL]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"Status/ID": [],
							"ActivityFilter/ActivityType/ID": [],
							"FindingFilter/FindingRiskCategory": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						let aActvityTypes = mParameters.oViewModel.getProperty("/aInternalActivityType");
						if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
							aActvityTypes.forEach(function(key) {
								oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
							});
						} else {
							oFilters['ActivityFilter/ActivityType/ID'].forEach(function(oActivityFilterItem, index) {
								let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === Number(
										oActivityFilterItem.replace(/'/g, ''))
									.toString());
								if (aActivityTypesList.length === 0) {
									oFilters['ActivityFilter/ActivityType/ID'].splice(index, 1);
								}
							});
						}
						if (oFilters['Status/ID'].length === 0) {
							oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
							oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
						}
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": "Overdue Actions from Findings - Internal Activities - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName
								.slice(1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_INTERNAL,
								"NotificationProperties/IsOverdue": "true",
								"FindingFilter/FindingClassification": sMeasureName
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_OVERDUE_ACTION_FINDINGS_EXTERNAL]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"Status/ID": [],
							"ActivityFilter/ActivityType/ID": [],
							"FindingFilter/FindingRiskCategory": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						let aActvityTypes = mParameters.oViewModel.getProperty("/aExternalActivityType");
						if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
							aActvityTypes.forEach(function(key) {
								oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
							});
						} else {
							oFilters['ActivityFilter/ActivityType/ID'].forEach(function(oActivityFilterItem, index) {
								let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === Number(
										oActivityFilterItem.replace(/'/g, ''))
									.toString());
								if (aActivityTypesList.length === 0) {
									oFilters['ActivityFilter/ActivityType/ID'].splice(index, 1);
								}
							});
						}
						if (oFilters['Status/ID'].length === 0) {
							oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
							oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
						}
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": "Overdue Actions from Findings - External Activities - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName
								.slice(1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_EXTERNAL,
								"NotificationProperties/IsOverdue": "true",
								"FindingFilter/FindingClassification": sMeasureName
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_OPEN_ACTIONS_FINDINGS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"Status/ID": [],
							"ActivityFilter/ActivityType/ID": [],
							"FindingFilter/FindingRiskCategory": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
							let aActvityTypes = mParameters.oViewModel.getProperty("/aAllActivityType");
							aActvityTypes.forEach(function(key) {
								oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
							});
						}
						if (oFilters['Status/ID'].length === 0) {
							oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
							oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
						}
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": "Open Actions from Findings - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OPEN_ACTIONS_FINDINGS,
								"FindingFilter/FindingClassification": sMeasureName
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_CLOSED_ACTIONS_FROM_FINDINGS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"Status/ID": [],
							"ActivityFilter/ActivityType/ID": [],
							"FindingFilter/FindingRiskCategory": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
							let aActvityTypes = mParameters.oViewModel.getProperty("/aAllActivityType");
							aActvityTypes.forEach(function(key) {
								oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
							});
						}
						if (oFilters['Status/ID'].length === 0) {
							oFilters['Status/ID'].push(constants.ACTION_STATUS.CLOSED);
						}
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": "Closed Actions from Findings - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"FindingFilter/FindingClassification": sMeasureName
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY_AND_FINDING_CLOSURE]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().find(item => item.OrgShort === mParameters.oEvent
							.getParameters().data[0].data["Org Unit"]).OrgID;
						let oFilters = FilterGenerator.calculateFilterForAssuranceLive({
							"FilterRiskCategoryID": [],
							"ActivityInfo/ActivityTypeIDFilter": [],
							"ActivityFilterFunctionAreaID": [],
							"FindingFilterFunctionAreaID": [],
							"ChangedAt": ""
						}, mParameters.aFilters);
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": sMeasureName.indexOf("Activities") >= 0 ? constants.TEXT_OBJECT_TYPES.ACTIVITY : constants.TEXT_OBJECT_TYPES
								.FINDING,
							"dialogTitle": sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"filters": Object.assign({}, oFilters, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false
							}, {
								"Status/ID": sMeasureName.indexOf("Activities") >= 0 ? "SUBMITTED" : "STARTED",
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTIVITY_AND_FINDING_CLOSURE,
								"ObjectClosure": sMeasureName.indexOf("Activities") >= 0 ? "ACTIVITY" : "FINDING",
							}, sMeasureName.indexOf("Activities") >= 0 ? {
								"RelatedFindingCompleted": true
							} : {
								"RelatedActionCompleted": true
							}),
							"expands": "ChartOrgHieLiveAssuranceReport"
						};
						this.openAssuranceLiveSubLevelController(oArgs);
					}.bind(this)
				},
				[DashboardConstants.DASHBOARD_KEYS.ACTION_LIVE]: {
					[DashboardConstants.TILE_KEYS.ACTL_ACTION_DUE_DATE]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let sMeasureNameWithoutSplChar = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let sActionNotificationID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sActionNotificationID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][
									sMeasureNameWithoutSplChar + "ID"
								];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aNotificationFilter = [];
						/** 
						 * Setting notification property filter based ID
						 * For Soon/Overdue/Today notifications, respective notification filters are applied
						 * For notification Not Overdue - Due date is set with start and end dates
						 **/
						switch (sActionNotificationID) {
							case "OVERDUE":
								aNotificationFilter = FilterGenerator.createFilters({
									"NotificationProperties/IsOverdue": true
								});
								break;
							case "SOON":
								aNotificationFilter = FilterGenerator.createFilters({
									"NotificationProperties/IsSoon": true
								});
								break;
							case "TODAY":
								aNotificationFilter = FilterGenerator.createFilters({
									"NotificationProperties/IsToday": true
								});
								break;
							default:
								aNotificationFilter = FilterGenerator.createFilters({
									"NotificationProperties/IsNew": true,
									"NotificationProperties/IsOnGoing": true,
								});
								break;
						}

						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": mParameters.sTileTitle.replace(/[\d.]/g, '') + " - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE,
							"filters": commonFilters.concat(aNotificationFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForActionLive({
									"StatusID": [],
									"OutcomeID": [],
									"PriorityID": [],
									"CompletionRate": [],
									"ChangedAt": "",
								}, mParameters.aFilters))),
							"bShowOnlyAssuranceActions": false,
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openActionLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.ACTL_ACTION_STATUS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let sActionStatusID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sActionStatusID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][
									sMeasureNameWithoutSpecialCraracters + "ID"
								];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aActionStatusIDFilter = FilterGenerator.createFilters({
							"StatusID": [sActionStatusID],
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": mParameters.sTileTitle.replace(/[\d.]/g, '') + " - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE,
							"filters": commonFilters.concat(aActionStatusIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForActionLive({
									"OutcomeID": [],
									"PriorityID": [],
									"CompletionRate": [],
									"DueDate": "",
									"ChangedAt": "",
								}, mParameters.aFilters))),
							"bShowOnlyAssuranceActions": false,
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openActionLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.ACTL_ACTION_OUTCOME]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let sActionOutcomeID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sActionOutcomeID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][
									sMeasureNameWithoutSpecialCraracters + "ID"
								];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aActionOutcomeIDFilter = FilterGenerator.createFilters({
							"OutcomeID": [sActionOutcomeID],
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": mParameters.sTileTitle.replace(/[\d.]/g, '') + " - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE,
							"filters": commonFilters.concat(aActionOutcomeIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForActionLive({
									"StatusID": [],
									"PriorityID": [],
									"CompletionRate": [],
									"DueDate": "",
									"ChangedAt": "",
								}, mParameters.aFilters))),
							"bShowOnlyAssuranceActions": false,
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openActionLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.ACTL_ACTION_COMPLETION]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z0-9%]/g, "");
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let sActionCRID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sActionCRID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][
									sMeasureNameWithoutSpecialCraracters + "ID"
								];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aActionCRIDFilter = FilterGenerator.createFilters({
							"CompletionRate": [sActionCRID],
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": mParameters.sTileTitle.replace(/[\d.]/g, '') + " - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": constants.ACTION_REPORT_CHART_TYPES.ACTION_CR,
							"filters": commonFilters.concat(aActionCRIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForActionLive({
									"StatusID": [],
									"OutcomeID": [],
									"PriorityID": [],
									"DueDate": "",
									"ChangedAt": "",
								}, mParameters.aFilters))),
							"bShowOnlyAssuranceActions": false,
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openActionLiveSubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.ACTL_ACTION_PRIORITY]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sMeasureName = mParameters.oEvent.getParameters().data[0].data["measureNames"];
						let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
						let orgUnit = mParameters.oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === mParameters.oEvent
								.getParameters().data[0]
								.data["Org Unit"])
							.OrgID;
						let sActionPriorityID = "";
						for (let index = 0; index < mParameters.oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
							if (mParameters.oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
								sActionPriorityID = mParameters.oEvent.getSource().getModel("aTileData").getData().results[index][
									sMeasureNameWithoutSpecialCraracters + "ID"
								];
								break;
							}
						}
						let commonFilters = FilterGenerator.createFilters({
							"InclSublevels": mParameters.bIncludeSubLevel,
							"Shared": mParameters.bShared ? [true, false] : false
						});
						let aActionPriorityIDFilter = FilterGenerator.createFilters({
							"PriorityID": [sActionPriorityID],
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"ObjectType": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": mParameters.sTileTitle.replace(/[\d.]/g, '') + " - " + sMeasureName,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": orgUnit,
							"ChartType": constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE,
							"filters": commonFilters.concat(aActionPriorityIDFilter).concat(FilterGenerator.createFilters(FilterGenerator
								.calculateFilterForActionLive({
									"StatusID": [],
									"OutcomeID": [],
									"CompletionRate": [],
									"DueDate": "",
									"ChangedAt": "",
								}, mParameters.aFilters))),
							"bShowOnlyAssuranceActions": false,
							"expands": "OrgunitHierarchyLiveReport"
						};
						this.openActionLiveSubLevelController(oArgs);
					}.bind(this),
				},
				[DashboardConstants.DASHBOARD_KEYS.A2A_FULL]: {
					[DashboardConstants.TILE_KEYS.AF_RISK_NOTIFICATIONS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.RISK,
							"dialogTitle": mParameters.sTileTitle + " - " + mParameters.oEvent.getParameters().data[0].data["NotificationName"],
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
								"Shared": mParameters.bShared ? [true, false] : false
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"RiskCategoryID": [],
								"StatusID": [],
								"TrendID": [],
								"ChangedAt": "",
								"RiskFactorTypeID": []
							}, mParameters.aFilters), Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters()
								.data[0]
								.data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController())),
							"notification": Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters().data[0].data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController()),
							"expands": ["RiskNotificationCount", "RiskNotificationOrgCount", "RiskFactorTypes"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AF_RISK_ISSUE_NOTIFICATIONS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.RISKISSUE,
							"dialogTitle": mParameters.sTileTitle + " - " + mParameters.oEvent.getParameters().data[0].data["NotificationName"],
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
								"Shared": mParameters.bShared ? [true, false] : false
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"RiskIssueCategory1ID": [],
								"RiskIssueCategory2ID": [],
								"StatusID": [],
								"TrendID": [],
								"ChangedAt": ""
							}, mParameters.aFilters), Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters()
								.data[0]
								.data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController())),
							"notification": Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters().data[0].data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController()),
							"expands": ["RiskIssueNotificationCount", "RiskIssueNotificationOrgCount"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AF_TASK_RISK_NOTIFICATIONS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.TRMRISK,
							"dialogTitle": mParameters.sTileTitle + " - " + mParameters.oEvent.getParameters().data[0].data["NotificationName"],
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
								"Shared": mParameters.bShared ? [true, false] : false
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"RiskTrmID": [],
								"StatusID": [],
								"TrendID": [],
								"ChangedAt": ""
							}, mParameters.aFilters), Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters()
								.data[0]
								.data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController())),
							"notification": Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters().data[0].data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController()),
							"expands": ["RiskTrmNotificationCount", "RiskTrmNotificationOrgCount", "RiskFactorTypes"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AF_ACTIVITY_STATUS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
							"dialogTitle": mParameters.sTileTitle + " - " + mParameters.oEvent.getParameters().data[0].data["NotificationName"],
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
								"Shared": mParameters.bShared ? [true, false] : false
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"FilterRiskCategoryID": [],
								"WithoutFinding": [],
								"ChangedAt": ""
							}, mParameters.aFilters), {
								"Status/ID": [mParameters.oEvent.getParameters().data[0].data["NotificationName"].toUpperCase()]
							}),
							"expands": ["ActivityNotificationCount", "ActivityNotificationOrgCount"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AF_FINDING_CLASSIFICATIONS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
							"dialogTitle": mParameters.sTileTitle + " - " + mParameters.oEvent.getParameters().data[0].data["NotificationName"],
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
								"Shared": mParameters.bShared ? [true, false] : false,
								"AssuranceClassification/Classification": mParameters.oEvent.getParameters().data[0].data[
									"measureNames"]
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"FilterRiskCategoryID": [],
								"ChangedAt": "",
								"AffectedOrgID": ""
							}, mParameters.aFilters), FilterGenerator.calculateFilterForA2ADashboard({
								"AffectedOrgID": ""
							}, mParameters.aFilters)["AffectedOrgID"] !== "" ? {
								"ActivityInfo/OrgID": FilterGenerator.calculateFilterForA2ADashboard({
									"AffectedOrgID": ""
								}, mParameters.aFilters)["AffectedOrgID"]
							} : {}, Util.getNotificationPropertyFilterObject(mParameters.oEvent
								.getParameters().data[0].data[
									constants.CHART_PROPERTY.PROPERTY_NAME],
								"Status",
								mParameters.oView.getController())),
							"notification": Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters().data[0].data[
									constants.CHART_PROPERTY.PROPERTY_NAME],
								"Status",
								mParameters.oView.getController()),
							"expands": ["FindingNotificationCount", "FindingNotificationOrgCount"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AF_ASSURANCE_READY_FOR_CLOSURE]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let sSelectedBar = mParameters.oEvent.getParameters().data[0].data.NotificationName;
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ASSURANCE_FOR_CLOSURE,
							"dialogTitle": sSelectedBar === mParameters.oBundle.getText("a2aAssuranceFindingCalloutTitle") ? mParameters.oBundle.getText(
								"a2aAssuranceFindingCalloutTitle") : mParameters.oBundle.getText("generalExportActivityTabText"),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
								"Shared": mParameters.bShared ? [true, false] : false,
								"Status/ID": sSelectedBar === mParameters.oBundle.getText("a2aAssuranceFindingCalloutTitle") ? "STARTED" :
									"SUBMITTED",
								"ObjectClosure": sSelectedBar === mParameters.oBundle.getText("a2aAssuranceFindingCalloutTitle") ? "FINDING" :
									"ACTIVITY"
							}, sSelectedBar === mParameters.oBundle.getText("a2aAssuranceFindingCalloutTitle") ? {
								"RelatedActionCompleted": true
							} : {
								"RelatedFindingCompleted": true
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"ChangedAt": ""
							}, mParameters.aFilters)),
							"expands": ["AssuranceClosureCount", "AssuranceClosureOrgCount"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AF_ASSURANCE_ACTION_NOTIFICATIONS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": mParameters.sTileTitle + " - " + mParameters.oEvent.getParameters().data[0].data["NotificationName"],
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
								"StatusID": FilterGenerator.calculateFilterForA2ADashboard({
									"StatusID": []
								}, mParameters.aFilters).StatusID.length > 0 ? FilterGenerator.calculateFilterForA2ADashboard({
									"StatusID": []
								}, mParameters.aFilters).StatusID : ["1", "2"],
								"Shared": mParameters.bShared ? [true, false] : false
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"ChangedAt": ""
							}, mParameters.aFilters), Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters()
								.data[0]
								.data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController())),
							"notification": Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters().data[0].data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController()),
							"expands": ["AssuranceNotificationCount", "AssuranceNotificationOrgCount"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AF_ALL_ACTION_NOTIFICATIONS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
							"dialogTitle": mParameters.sTileTitle + " - " + mParameters.oEvent.getParameters().data[0].data["NotificationName"],
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
								"StatusID": FilterGenerator.calculateFilterForA2ADashboard({
									"StatusID": []
								}, mParameters.aFilters).StatusID.length > 0 ? FilterGenerator.calculateFilterForA2ADashboard({
									"StatusID": []
								}, mParameters.aFilters).StatusID : ["1", "2"],
								"Shared": mParameters.bShared ? [true, false] : false
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"ChangedAt": ""
							}, mParameters.aFilters).ChangedAt !== "" ? FilterGenerator.calculateFilterForA2ADashboard({
								"ChangedAt": "",
							}, mParameters.aFilters) : {}, Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters()
								.data[0]
								.data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController())),
							"notification": Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters().data[0].data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController()),
							"expands": ["ActionNotificationCount", "ActionNotificationOrgCount"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AF_TASK_FROM_ACTION_NOTIFICATIONS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.TASK,
							"dialogTitle": mParameters.sTileTitle + " - " + mParameters.oEvent.getParameters().data[0].data["NotificationName"],
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
								"StatusID": FilterGenerator.calculateFilterForA2ADashboard({
									"StatusID": []
								}, mParameters.aFilters).StatusID.length > 0 ? FilterGenerator.calculateFilterForA2ADashboard({
									"StatusID": []
								}, mParameters.aFilters).StatusID : ["1", "2"],
								"Shared": mParameters.bShared ? [true, false] : false
							}, Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters()
								.data[0]
								.data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController())),
							"notification": Util.getNotificationPropertyFilterObject(mParameters.oEvent.getParameters().data[0].data["NotificationName"],
								"NotificationProperties",
								mParameters.oView.getController()),
							"expands": ["TaskNotificationCount", "TaskNotificationOrgCount"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AF_INDICATORS]: function(mParameters) {

					}.bind(this)
				},
				[DashboardConstants.DASHBOARD_KEYS.A2A_ATTENTION]: {
					[DashboardConstants.TILE_KEYS.AA_RED_ORANGE_SSU_RISKS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.RISK,
							"dialogTitle": mParameters.oBundle.getText(mParameters.oEvent.getParameters().data[0].data[
									"ToleranceMarkerName"].includes("Red") ? "redSSURisks" :
								"orangeSSURisks"),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
							}, mParameters.oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? {
								"MarkerID": "3"
							} : {
								"MarkerID": "2"
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"RiskCategoryID": []
							}, mParameters.aFilters)["RiskCategoryID"].length === 0 ? {
								"RiskCategoryID": mParameters.oViewModel.getProperty("/aRiskLiveReportSSURiskCategory").map((item) => item
									.RiskCategoryID)
							} : FilterGenerator.calculateFilterForA2ADashboard({
								"RiskCategoryID": []
							}, mParameters.aFilters), FilterGenerator.calculateFilterForA2ADashboard({
								"RiskType": [],
								"TrendID": [],
								"StatusID": [],
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": "",
								"ChangedAt": ""
							}, mParameters.aFilters)),
							"expands": ["AttDashbRedOrangSSURiskCnt", "AttDashbRedOrangSSURiskOrgCnt"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AA_RED_ORANGE_BI_RISKS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.RISK,
							"dialogTitle": mParameters.oBundle.getText(mParameters.oEvent.getParameters().data[0].data[
									"ToleranceMarkerName"].includes("Red") ? "redBIRisks" :
								"orangeBIRisks"),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
							}, mParameters.oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? {
								"MarkerID": "3"
							} : {
								"MarkerID": "2"
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"RiskCategoryID": []
							}, mParameters.aFilters)["RiskCategoryID"].length === 0 ? {
								"RiskCategoryID": mParameters.oViewModel.getProperty("/aRiskLiveReportBIRiskCategory").map((item) => item
									.RiskCategoryID)
							} : FilterGenerator.calculateFilterForA2ADashboard({
								"RiskCategoryID": []
							}, mParameters.aFilters), FilterGenerator.calculateFilterForA2ADashboard({
								"RiskType": [],
								"TrendID": [],
								"StatusID": [],
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": "",
								"ChangedAt": ""
							}, mParameters.aFilters)),
							"expands": ["AttDashbRedOrangBIRiskCnt", "AttDashbRedOrangBIRiskOrgCnt"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AA_RISK_OVERDUE_ACTIONS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": "RAS",
							"dialogTitle": mParameters.sTileTitle,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"RiskCategoryID": [],
								"TrendID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, mParameters.aFilters), {
								"NotificationProperties/IsWithOverdueAction": true
							}),
							"expands": ["AttDashbOverdueRiskCnt", "AttDashbOverdueRiskOrgCnt"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AA_RISK_ISSUE_OVERDUE_ACTIONS]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": "RIAS",
							"dialogTitle": mParameters.sTileTitle,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"TrendID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, mParameters.aFilters), {
								"NotificationProperties/IsWithOverdueAction": true
							}),
							"expands": ["AttDashbOverdueRiskIssueCnt", "AttDashbOverdueRiskIssueOrgCnt"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AA_ASSURANCE_ACTIVITY_OVERDUE]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
							"dialogTitle": mParameters.sTileTitle,
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"Shared": mParameters.bShared ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"Status/ID": [],
								"ChangedAt": ""
							}, mParameters.aFilters), {
								"NotificationProperties/IsOverdue": true
							}),
							"expands": ["AttDashbOverdueActvtCnt", "AttDashbOverdueActvtOrgCnt"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this),
					[DashboardConstants.TILE_KEYS.AA_RED_YELLOW_FINDING]: function(mParameters) {
						mParameters.oEvent.getSource().vizSelection([], {
							"clearSelection": true
						});
						let oArgs = {
							"oView": mParameters.oView,
							"oOwnerComponent": mParameters.oOwnerComponent,
							"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
							"dialogTitle": mParameters.oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? mParameters.oBundle
								.getText("redFindingTitle") : mParameters.oBundle
								.getText("yellowFindingTitle"),
							"PeriodID": mParameters.sPeriodId,
							"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
							"OrgID": mParameters.sOrgUnit,
							"filters": Object.assign({}, {
								"InclSublevels": mParameters.bIncludeSubLevel,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
								"Shared": mParameters.bShared ? [true, false] : false,
								"AssuranceClassification/Classification": mParameters.oEvent.getParameters().data[0].data["ToleranceMarkerName"]
									.includes("Red") ?
									"Red" : "Yellow"
							}, FilterGenerator.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"ChangedAt": ""
							}, mParameters.aFilters)),
							"expands": ["AttDashbRedYellowFndCnt", "AttDashbRedYellowFndOrgCnt"]
						};
						this.openA2ASubLevelController(oArgs);
					}.bind(this)
				}
			};
		},

		openRiskLiveSubLevelController: function(mParameters) {
			RiskLiveSublevel.createController(mParameters.oView, mParameters.oOwnerComponent
				.getContentDensityClass(), mParameters).then(function(oController) {
				oController.initialize(mParameters.oView,
					mParameters);
				return oController.showDialog();
			}.bind(this));
		},

		openAssuranceLiveSubLevelController: function(mParameters) {
			AssuranceLiveSublevel.createController(mParameters.oView, mParameters.oOwnerComponent
				.getContentDensityClass(), mParameters).then(function(oController) {
				oController.initialize(mParameters.oView,
					mParameters);
				return oController.showDialog();
			}.bind(this));
		},

		openActionLiveSubLevelController: function(mParameters) {
			ActionLiveSublevel.createController(mParameters.oView, mParameters.oOwnerComponent
				.getContentDensityClass(), mParameters).then(function(oController) {
				oController.initialize(mParameters.oView,
					mParameters);
				return oController.showDialog();
			}.bind(this));
		},

		openA2ASubLevelController: function(mParameters) {
			A2ASublevel.createController(mParameters.oView, mParameters.oOwnerComponent
				.getContentDensityClass(), mParameters).then(function(oController) {
				oController.initialize(mParameters.oView,
					mParameters);
				return oController.showDialog();
			}.bind(this));
		}

	};

	return ChartSubLevelSelector;
});