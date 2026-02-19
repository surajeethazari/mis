sap.ui.define([
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"mis/features/dashboards/dynamicEngine/constants/DashboardConstants",
	"mis/common/models/MISServiceHelper",
], function(Filter, FilterOperator, constants, DashboardConstants, MISServiceHelper) {
	"use strict";

	// This file generates oData read call filters for individual tiles.

	let FilterGenerator = {

		generateFilters: function(oTileModel) {
			let aCommonFilters, aAppliedTileFilters, aAppliedNotificationFilters, aModifiedAppliedNotificationFilter,
				aActivityFiltersFromTileModel, aTileSpecificConstantFilters, aAffectedOrgIDFilter, aAdditionalMarkerFilter;
			switch (oTileModel.getProperty("/sDashboardType")) {
				case DashboardConstants.DASHBOARD_KEYS.RISK_LIVE:
					switch (oTileModel.getProperty("/sTileType")) {
						case DashboardConstants.TILE_KEYS.RL_RISK_TOTAL_OVERVIEW:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.RL_RISK_CATEGORY:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"RiskFactorTypeID": [],
									"ReputationalEffect": [],
									"TrendID": [],
									"StatusID": [],
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForRiskLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": ""
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.RL_RISK_ACTION_STATUS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"RiskFactorTypeID": [],
									"TrendID": [],
									"StatusID": [],
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForRiskLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": ""
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.RL_SSU_TOLERANCE_MARKER:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAdditionalMarkerFilter = this.calculateFilterForRiskLive({
								"MarkerID": [],
							}, oTileModel.getProperty("/aFilters")).MarkerID.length > 0 ? [new Filter("RiskCategoryMarker", FilterOperator
								.EQ, true)] : [];
							if (oTileModel.getProperty("/bDeafultFilterApplied")) {
								let newFilterArray = [];
								newFilterArray.push(new sap.m.ViewSettingsItem({
									key: 'A',
									text: "Asset/Unit Risk",
									customData: new sap.ui.core.CustomData({
										key: "RiskType",
										writeToDom: true
									})
								}));
								oTileModel.setProperty("/aFilters", newFilterArray);

								oTileModel.setProperty("/sFilterApplied", "1");
								oTileModel.setProperty("/sFilterIconChanged", "1");
							}
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"RiskFactorTypeID": [],
									"MarkerID": [],
									"RiskType": [],
									"TrendID": [],
									"StatusID": [],
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForRiskLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": ""
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aCommonFilters.concat(aAppliedTileFilters).concat(aAdditionalMarkerFilter);

						case DashboardConstants.TILE_KEYS.RL_BI_TOLERANCE_MARKER:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAdditionalMarkerFilter = this.calculateFilterForRiskLive({
								"MarkerID": [],
							}, oTileModel.getProperty("/aFilters")).MarkerID.length > 0 ? [new Filter("RiskCategoryMarker", FilterOperator
								.EQ, true)] : [];
							if (oTileModel.getProperty("/bDeafultFilterApplied")) {
								let newFilterArray = [];
								newFilterArray.push(new sap.m.ViewSettingsItem({
									key: 'A',
									text: "Asset/Unit Risk",
									customData: new sap.ui.core.CustomData({
										key: "RiskType",
										writeToDom: true
									})
								}));
								oTileModel.setProperty("/aFilters", newFilterArray);

								oTileModel.setProperty("/sFilterApplied", "1");
								oTileModel.setProperty("/sFilterIconChanged", "1");
							}
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"RiskFactorTypeID": [],
									"MarkerID": [],
									"RiskType": [],
									"TrendID": [],
									"StatusID": [],
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForRiskLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": ""
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aCommonFilters.concat(aAppliedTileFilters).concat(aAdditionalMarkerFilter);

						case DashboardConstants.TILE_KEYS.RL_RISK_TRENDS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"RiskFactorTypeID": [],
									"TrendID": [],
									"StatusID": [],
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForRiskLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": ""
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.RL_RISK_STATUS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"RiskFactorTypeID": [],
									"TrendID": [],
									"StatusID": [],
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForRiskLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": ""
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.RL_RISK_FACTORS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"RiskCategoryID": [],
									"RiskFactorTypeID": [],
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForRiskLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": ""
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_ACTION_STATUS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"TrendID": [],
									"StatusID": [],
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForRiskLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": ""
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_TREND:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"TrendID": [],
									"StatusID": [],
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForRiskLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": ""
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_STATUS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this
								.calculateFilterForRiskLive({
									"TrendID": [],
									"StatusID": [],
									"ChangedAt": ""
								}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForRiskLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": ""
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aCommonFilters.concat(aAppliedTileFilters);

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.ASSURANCE_HISTORICAL:
					switch (oTileModel.getProperty("/sTileType")) {
						case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aAllActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								"StatusID": ["WAIT", "STARTED"]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_RED_FINDING:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aAllActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								ClassificationID: "RED",
								"StatusID": ["WAIT", "STARTED"]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_FINDING_WITHOUT_ACTION_INTERNAL:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aInternalActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								NotificationID: "ISWITHOUTACTION",
								ClassificationID: ["RED", "YELLOW"],
								"StatusID": ["WAIT", "STARTED"]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_FINDING_WITHOUT_ACTION_EXTERNAL:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aExternalActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								NotificationID: "ISWITHOUTACTION",
								ClassificationID: ["RED", "YELLOW"],
								"StatusID": ["WAIT", "STARTED"]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_NEW_FINDINGS:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aAllActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								"InclStartDate": true,
								"StatusID": ["WAIT", "STARTED"]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_CLOSED_FINDINGS:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aAllActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								"StatusID": ["CLOSED"]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING_INTERNAL_ACTIVITIES:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aInternalActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								StatusID: ["WAIT", "STARTED"]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING_EXTERNAL_ACTIVITIES:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aExternalActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								StatusID: ["WAIT", "STARTED"]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_OVERDUE_ACTIONS:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aAllActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								NotificationID: "ISOVERDUE"
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_INTERNAL_ACTIVITIES:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aInternalActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								ClassificationID: ["RED", "YELLOW"],
								NotificationID: "ISOVERDUE"
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_EXTERNAL_ACTIVITIES:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aExternalActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								ClassificationID: ["RED", "YELLOW"],
								NotificationID: "ISOVERDUE"
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_GREEN_INTERNAL_ACTIVITIES:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aInternalActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								NotificationID: "ISOVERDUE"
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_GREEN_EXTERNAL_ACTIVITIES:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aExternalActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								NotificationID: "ISOVERDUE"
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_OVERDUE_INTERNAL_ORG_LEVEL:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aInternalActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								NotificationID: "ISOVERDUE",
								SnapshotPeriod: 2
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AH_OVERDUE_EXTERNAL_ORG_LEVEL:
							aCommonFilters = this.createFilters({
								"InclSublevels": true
							});
							aActivityFiltersFromTileModel = this
								.calculateFilterForAssuranceHistorical({
									"ActivityTypeID": [],
								}, oTileModel.getProperty("/aFilters"))["ActivityTypeID"];
							aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
								"ActivityTypeID": oTileModel.getProperty("/oViewModel").getProperty("/aExternalActivityType").map(
									item => item.ActivityTypeID.toString())
							} : this.calculateFilterForAssuranceHistorical({
								"ActivityTypeID": [],
							}, oTileModel.getProperty("/aFilters")), this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileModel.getProperty("/aFilters"))));

							aTileSpecificConstantFilters = this.createFilters({
								NotificationID: "ISOVERDUE",
								SnapshotPeriod: 2
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.ASSURANCE_LIVE:
					switch (oTileModel.getProperty("/sTileType")) {
						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY_TOTAL_COUNT:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aTileSpecificConstantFilters = this.createFilters({
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTIVITY_TOTAL_COUNT
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"Status/ID": [],
								"FilterRiskCategoryID": [],
								"ActivityType/ID": [],
								"ActivityFilterFunctionAreaID": [],
								"WithoutFinding": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"Status/ID": [],
								"FilterRiskCategoryID": [],
								"ActivityType/ID": [],
								"ActivityFilterFunctionAreaID": [],
								"WithoutFinding": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_FINDING_TOTAL_COUNT:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aTileSpecificConstantFilters = this.createFilters({
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_FINDING_TOTAL_COUNT
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"AssuranceClassification/Classification": [],
								"FilterRiskCategoryID": [],
								"ActivityInfo/ActivityTypeIDFilter": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_OPEN_FINDING:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"AssuranceClassification/Classification": [],
								"FilterRiskCategoryID": [],
								"ActivityInfo/ActivityTypeIDFilter": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aTileSpecificConstantFilters = this.createFilters({
								"Status/ID": ["WAIT", "STARTED"]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_FINDINGS_WITHOUT_ACTION_INTERNAL:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"AssuranceClassification/Classification": [],
								"FilterRiskCategoryID": [],
								"ActivityInfo/ActivityTypeIDFilter": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aTileSpecificConstantFilters = this.createFilters({
								"Status/ID": ["WAIT", "STARTED"],
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_INTERNAL,
								"NotificationProperties/IsWithoutAction": "true"
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_FINDINGS_WITHOUT_ACTION_EXTERNAL:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"AssuranceClassification/Classification": [],
								"FilterRiskCategoryID": [],
								"ActivityInfo/ActivityTypeIDFilter": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aTileSpecificConstantFilters = this.createFilters({
								"Status/ID": ["WAIT", "STARTED"],
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_EXTERNAL,
								"NotificationProperties/IsWithoutAction": "true"
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_NEW_FINDINGS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"AssuranceClassification/Classification": [],
								"FilterRiskCategoryID": [],
								"ActivityInfo/ActivityTypeIDFilter": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aTileSpecificConstantFilters = this.createFilters({
								"Status/ID": ["WAIT", "STARTED"],
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_CLOSED_FINDINGS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"AssuranceClassification/Classification": [],
								"FilterRiskCategoryID": [],
								"ActivityInfo/ActivityTypeIDFilter": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aTileSpecificConstantFilters = this.createFilters({
								"Status/ID": ["CLOSED"]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTION_TOTAL_COUNT:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"Status/ID": [],
								"FindingFilter/FindingClassification": [],
								"FindingFilter/FindingRiskCategory": [],
								"ActivityFilter/ActivityType/ID": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aTileSpecificConstantFilters = this.createFilters({
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTION_TOTAL_COUNT
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_OVERDUE_ACTION_FINDINGS_INTERNAL:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"Status/ID": [],
								"FindingFilter/FindingClassification": [],
								"FindingFilter/FindingRiskCategory": [],
								"ActivityFilter/ActivityType/ID": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aTileSpecificConstantFilters = this.createFilters({
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_INTERNAL,
								"NotificationProperties/IsOverdue": "true"
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_OVERDUE_ACTION_FINDINGS_EXTERNAL:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"Status/ID": [],
								"FindingFilter/FindingClassification": [],
								"FindingFilter/FindingRiskCategory": [],
								"ActivityFilter/ActivityType/ID": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aTileSpecificConstantFilters = this.createFilters({
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_EXTERNAL,
								"NotificationProperties/IsOverdue": "true"
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_OPEN_ACTIONS_FINDINGS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"Status/ID": [],
								"FindingFilter/FindingClassification": [],
								"FindingFilter/FindingRiskCategory": [],
								"ActivityFilter/ActivityType/ID": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aAppliedNotificationFilters = this.calculateFilterForAssuranceLive({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsSoon": "",
								"NotificationProperties/IsToday": "",
								"NotificationProperties/IsOvrdue": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}
							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							aTileSpecificConstantFilters = this.createFilters({
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OPEN_ACTIONS_FINDINGS
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_CLOSED_ACTIONS_FROM_FINDINGS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"FindingFilter/FindingClassification": [],
								"FindingFilter/FindingRiskCategory": [],
								"ActivityFilter/ActivityType/ID": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aTileSpecificConstantFilters = this.createFilters({
								"Status/ID": [constants.ACTION_STATUS.CLOSED]
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY_AND_FINDING_CLOSURE:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForAssuranceLive({
								"FilterRiskCategoryID": [],
								"ActivityInfo/ActivityTypeIDFilter": [],
								"ActivityFilterFunctionAreaID": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							aTileSpecificConstantFilters = this.createFilters({
								"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTIVITY_AND_FINDING_CLOSURE,
							});
							return aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters);

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.ACTION_LIVE:
					switch (oTileModel.getProperty("/sTileType")) {
						case DashboardConstants.TILE_KEYS.ACTL_ACTION_DUE_DATE:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForActionLive({
								"StatusID": [],
								"OutcomeID": [],
								"CompletionRate": [],
								"PriorityID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.ACTL_ACTION_STATUS:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForActionLive({
								"StatusID": [],
								"OutcomeID": [],
								"CompletionRate": [],
								"PriorityID": [],
								"DueDate": "",
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.ACTL_ACTION_OUTCOME:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForActionLive({
								"StatusID": [],
								"OutcomeID": [],
								"CompletionRate": [],
								"PriorityID": [],
								"DueDate": "",
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.ACTL_ACTION_COMPLETION:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForActionLive({
								"StatusID": [],
								"OutcomeID": [],
								"CompletionRate": [],
								"PriorityID": [],
								"DueDate": "",
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aCommonFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.ACTL_ACTION_PRIORITY:
							aCommonFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForActionLive({
								"StatusID": [],
								"OutcomeID": [],
								"CompletionRate": [],
								"PriorityID": [],
								"DueDate": "",
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aCommonFilters.concat(aAppliedTileFilters);

						default:
							break;
					}

				case DashboardConstants.DASHBOARD_KEYS.A2A_FULL:
					switch (oTileModel.getProperty("/sTileType")) {
						case DashboardConstants.TILE_KEYS.AF_RISK_NOTIFICATIONS:
							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskCategoryID": [],
								"StatusID": [],
								"TrendID": [],
								"ChangedAt": "",
								"RiskFactorTypeID": []
							}, oTileModel.getProperty("/aFilters")));
							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AF_RISK_ISSUE_NOTIFICATIONS:
							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskIssueCategory1ID": [],
								"RiskIssueCategory2ID": [],
								"StatusID": [],
								"TrendID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AF_TASK_RISK_NOTIFICATIONS:
							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskTrmID": [],
								"StatusID": [],
								"TrendID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AF_ACTIVITY_STATUS:
							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"FilterRiskCategoryID": [],
								"WithoutFinding": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AF_FINDING_CLASSIFICATIONS:
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"FilterRiskCategoryID": [],
								"ChangedAt": "",
								"AffectedOrgID": ""
							}, oTileModel.getProperty("/aFilters")));

							aAffectedOrgIDFilter = this.calculateFilterForA2ADashboard({
								"AffectedOrgID": ""
							}, oTileModel.getProperty("/aFilters"))["AffectedOrgID"];

							aTileSpecificConstantFilters = this.createFilters(Object.assign({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							}), aAffectedOrgIDFilter !== "" ? {
								"ActivityInfo/OrgID": aAffectedOrgIDFilter
							} : {});

							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AF_ASSURANCE_READY_FOR_CLOSURE:
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));

							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});

							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AF_ASSURANCE_ACTION_NOTIFICATIONS:
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));

							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});

							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AF_ALL_ACTION_NOTIFICATIONS:
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"StatusID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));

							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});

							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AF_TASK_FROM_ACTION_NOTIFICATIONS:
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"StatusID": []
							}, oTileModel.getProperty("/aFilters")));

							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});

							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AF_INDICATORS:

							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});

							return aTileSpecificConstantFilters;

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.A2A_ATTENTION:
					switch (oTileModel.getProperty("/sTileType")) {
						case DashboardConstants.TILE_KEYS.AA_RED_ORANGE_SSU_RISKS:
							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});

							if (oTileModel.getProperty("/bDeafultFilterApplied")) {
								let newFilterArray = [];
								newFilterArray.push(new sap.m.ViewSettingsItem({
									key: 'A',
									text: "Asset/Unit Risk",
									customData: new sap.ui.core.CustomData({
										key: "RiskType",
										writeToDom: true
									})
								}));
								oTileModel.setProperty("/aFilters", newFilterArray);

								oTileModel.setProperty("/sFilterApplied", "1");
								oTileModel.setProperty("/sFilterIconChanged", "1");
							}
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskType": [],
								"RiskCategoryID": [],
								"TrendID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));

							aAppliedNotificationFilters = this.calculateFilterForA2ADashboard({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": "",
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AA_RED_ORANGE_BI_RISKS:
							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});

							if (oTileModel.getProperty("/bDeafultFilterApplied")) {
								let newFilterArray = [];
								newFilterArray.push(new sap.m.ViewSettingsItem({
									key: 'A',
									text: "Asset/Unit Risk",
									customData: new sap.ui.core.CustomData({
										key: "RiskType",
										writeToDom: true
									})
								}));
								oTileModel.setProperty("/aFilters", newFilterArray);

								oTileModel.setProperty("/sFilterApplied", "1");
								oTileModel.setProperty("/sFilterIconChanged", "1");
							}
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskType": [],
								"TrendID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));

							aAppliedNotificationFilters = this.calculateFilterForA2ADashboard({
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": "",
							}, oTileModel.getProperty("/aFilters"));
							aModifiedAppliedNotificationFilter = [];
							Object.keys(aAppliedNotificationFilters).forEach(function(key) {
								if (aAppliedNotificationFilters[key] !== "") {
									aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
								}

							});
							if (aModifiedAppliedNotificationFilter.length > 0) {
								aAppliedTileFilters.push(new Filter({
									filters: aModifiedAppliedNotificationFilter,
									and: false
								}));
							}
							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AA_RISK_OVERDUE_ACTIONS:
							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskCategoryID": [],
								"TrendID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AA_RISK_ISSUE_OVERDUE_ACTIONS:
							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"TrendID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AA_ASSURANCE_ACTIVITY_OVERDUE:
							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"Status/ID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						case DashboardConstants.TILE_KEYS.AA_RED_YELLOW_FINDING:
							aTileSpecificConstantFilters = this.createFilters({
								"InclSublevels": oTileModel.getProperty("/bIncludeSubLevel"),
								"Shared": oTileModel.getProperty("/bShared") ? [true, false] : false,
								"OriginArea": constants.ORIGIN_AREAS.A2ACHART
							});
							aAppliedTileFilters = this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"ChangedAt": ""
							}, oTileModel.getProperty("/aFilters")));
							return aTileSpecificConstantFilters.concat(aAppliedTileFilters);

						default:
							break;
					}
					break;
				default:
					break;
			}
		},

		createFilters: function(oFilterProperty) {
			let oFilters = [];
			if (oFilterProperty) {
				Object.keys(oFilterProperty).forEach(key => {
					const value = oFilterProperty[key];
					if (Array.isArray(value)) {
						value.forEach(function(innerVal) {
							oFilters.push(new Filter(key, FilterOperator.EQ, innerVal));
						});
					} else {
						if (value !== "") {
							if (key === "InclStartDate") {
								oFilters.push(new Filter("InclStartDate", FilterOperator.EQ, true));
							} else if (key === "ChangedAt") {
								oFilters.push(new Filter(key, FilterOperator.LE, value));
							} else if (key === "DueDate") {
								let oDateRange = value.split("/");
								oFilters.push(new Filter(key, FilterOperator.GE, oDateRange[0]));
								oFilters.push(new Filter(key, FilterOperator.LE, oDateRange[1]));
							} else if (key === "DashboardPosition") {
								oFilters.push(new Filter(key, FilterOperator.NE, value));
							} else {
								oFilters.push(new Filter(key, FilterOperator.EQ, value));
							}
						}
					}
				});
			}
			return oFilters;
		},

		calculateFilterForRiskLive: function(oAdditionalFilter, oTileFilter) {
			if (oTileFilter) {
				for (let i in oAdditionalFilter) {
					oTileFilter.forEach(function(filter) {
						if (filter.getCustomData()[0].getKey() === "RiskCategoryID" && filter.getCustomData()[0].getKey() === i) {

							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "ChangedAt" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getKey();
						}

						if (filter.getCustomData()[0].getKey() === "RiskFactorTypeID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}

						if (filter.getCustomData()[0].getKey() === "RiskType" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}

						if (filter.getCustomData()[0].getKey() === "MarkerID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}

						if (filter.getCustomData()[0].getKey() === "TrendID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}

						if (filter.getCustomData()[0].getKey() === "ReputationalEffect" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key") === "true");
						}

						if (filter.getCustomData()[0].getKey() === "StatusID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}

						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsNew" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}

						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsChanged" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}

						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsWithoutAction" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}

						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsOnGoing" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}

						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsWithOverdueAction" && filter.getCustomData()[0].getKey() ===
							i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}

						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsWithoutOverdueAction" && filter.getCustomData()[0].getKey() ===
							i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}

					});
				}
			}

			return oAdditionalFilter;
		},

		calculateFilterForAssuranceHistorical: function(oAdditionalFilter, oTileFilter) {
			if (oTileFilter) {
				for (let i in oAdditionalFilter) {
					oTileFilter.forEach(function(filter) {
						if (filter.getCustomData()[0].getKey() === "FilterRiskCategoryID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push("(" + filter.getProperty("key").toString() + "." + filter
								.getProperty("text").toString() + ")");
						}
						if (filter.getCustomData()[0].getKey() === "ActivityTypeID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "ActivityTypeIDInternal" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "ActivityTypeIDExternal" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "FindingFilterFunctionAreaID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("text").toString());
						}
					});
				}
			};
			return oAdditionalFilter;
		},

		calculateFilterForAssuranceLive: function(oAdditionalFilter, oTileFilter) {
			if (oTileFilter) {
				for (let i in oAdditionalFilter) {
					if (i === "Status/ID") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "Status/ID").map(filterItem => filterItem
							.getProperty("key")
							.toString());
					}
					if (i === "Status") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "Status").map(filterItem => filterItem.getProperty(
								"key")
							.toString());
					}
					if (i === "WithoutFinding") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "WithoutFinding").map(filterItem => filterItem
							.getProperty(
								"key")
							.toString());
					}
					if (i === "ChangedAt") {
						let oChangedAtFilter = oTileFilter.find(item => item.getCustomData()[0].getKey() === "ChangedAt");
						oAdditionalFilter[i] = oChangedAtFilter ? oChangedAtFilter.getProperty("key").toString() : "";
					} else if (i === "AssuranceClassification/Classification") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "AssuranceClassification/Classification").map(
							filterItem =>
							filterItem.getProperty("key")
							.toString());

					} else if (i === "FindingFilter/FindingClassification") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "FindingFilter/FindingClassification").map(
							filterItem =>
							filterItem.getProperty("key")
							.toString());
					} else if (i === "Classification") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "Classification").map(filterItem => filterItem
							.getProperty(
								"key")
							.toString());
					} else if (i === "FilterRiskCategoryID") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "FilterRiskCategoryID").map(filterItem => "(" +
							filterItem
							.getProperty("key").toString() + "." + filterItem.getProperty("text").toString() + ")");
					} else if (i === "FindingFilter/FindingRiskCategory") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "FindingFilter/FindingRiskCategory").map(
							filterItem =>
							"(" + filterItem.getProperty("key").toString() + "." + filterItem.getProperty("text").toString() + ")");
					} else if (i === "RiskCategory") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "RiskCategory").map(filterItem => "(" + filterItem
							.getProperty("key").toString() + "." + filterItem.getProperty("text").toString() + ")");
					} else if (i === "ActivityInfo/ActivityTypeIDFilter") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "ActivityInfo/ActivityTypeIDFilter").map(
							filterItem =>
							filterItem.getProperty("key")
							.toString());
					} else if (i === "ActivityFilter/ActivityType/ID") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "ActivityFilter/ActivityType/ID").map(filterItem =>
							filterItem.getProperty("key"));
					} else if (i === "ActivityType/ID") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "ActivityType/ID").map(filterItem => filterItem
							.getProperty(
								"key")
							.toString());
					} else if (i === "ActivityType") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "ActivityType").map(filterItem => filterItem
							.getProperty(
								"key")
							.toString());
					} else if (i === "ActivityFilterFunctionAreaID") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "ActivityFilterFunctionAreaID").map(filterItem =>
							filterItem
							.getProperty(
								"text")
							.toString());
					} else if (i === "FindingFilterFunctionAreaID") {
						oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "FindingFilterFunctionAreaID").map(filterItem =>
							filterItem
							.getProperty(
								"text")
							.toString());
					} else if (i.includes("Notification")) {
						let oNotificationFilter = oTileFilter.find(item => item.getCustomData()[0].getKey() === i);
						oAdditionalFilter[i] = oNotificationFilter ? oNotificationFilter.getProperty("key").toString() : "";
					}
				}
			};
			return oAdditionalFilter;
		},

		calculateFilterForActionLive: function(oAdditionalFilter, oTileFilter) {
			if (oTileFilter) {
				for (let i in oAdditionalFilter) {
					oTileFilter.forEach(function(filter) {
						if (filter.getCustomData()[0].getKey() === "StatusID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "OutcomeID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "CompletionRate" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "PriorityID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "DueDate" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getCustomControl().getDateValue() + "/" + filter
								.getCustomControl()
								.getSecondDateValue();
						}
						if (filter.getCustomData()[0].getKey() === "ChangedAt" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getKey();
						}
					});
				}
			}

			return oAdditionalFilter;
		},

		calculateFilterForA2ADashboard: function(oAdditionalFilter, oTileFilter) {
			if (oTileFilter) {
				for (let i in oAdditionalFilter) {
					oTileFilter.forEach(function(filter) {
						if (filter.getCustomData()[0].getKey() === "FilterRiskCategoryID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push("(" + filter.getProperty("key").toString() + "." + filter
								.getProperty("text").toString() + ")");
						}
						if (filter.getCustomData()[0].getKey() === "ActivityType/ID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "RiskCategoryID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "RiskIssueCategory1ID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "RiskIssueCategory2ID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "ChangedAt" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getKey();
						}
						if (filter.getCustomData()[0].getKey() === "StatusID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "Status/ID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "TrendID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "WithoutFinding" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "StatusIDTask" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "RiskFactorTypeID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "AffectedOrgID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key").toString();
						}
						if (filter.getCustomData()[0].getKey() === "RiskTrmID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "RiskType" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsNew" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}
						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsChanged" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}
						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsWithoutAction" && filter.getCustomData()[0].getKey() ===
							i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}
						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsOnGoing" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}
						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsWithOverdueAction" && filter.getCustomData()[0]
							.getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}
						if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsWithoutOverdueAction" && filter.getCustomData()[0]
							.getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
						}
					});
				}
			}

			return oAdditionalFilter;
		},

		modifyEachFilters: function(filterItems, oTileModel) {
			let aModifiedFilters = [];
			if (filterItems.length > 0) {
				filterItems.forEach(function(innerItem) {
					switch (innerItem.getCustomData()[0].getKey()) {
						case "FilterRiskCategoryID":
						case "FindingFilter/FindingRiskCategory":
							let aSelectedItems = innerItem.getCustomControl().getSelectedItems();
							if (innerItem.getCustomControl()._eventHandledByControl) {
								aSelectedItems.forEach(function(oLevelListItem) {
									aModifiedFilters.push(new sap.m.ViewSettingsItem({
										key: oLevelListItem.getProperty("parentKey").toString(),
										text: oLevelListItem.getProperty("key").toString(),
										customData: new sap.ui.core.CustomData({
											key: innerItem.getCustomData()[0].getKey(),
											writeToDom: true
										})
									}));
								});
							} else {
								let oRiskCatFilters = oTileModel.getProperty("/aFilters").filter(item => item
									.getCustomData()[0].getKey() === innerItem.getCustomData()[0].getKey());
								oRiskCatFilters.forEach(function(filter) {
									aModifiedFilters.push(filter);
								}.bind(this));
							}
							break;
						case "ActivityFilterFunctionAreaID":
						case "FindingFilterFunctionAreaID":
							let aFASelectedItems = innerItem.getCustomControl().getSelectedItems();
							if (innerItem.getCustomControl()._eventHandledByControl) {
								aFASelectedItems.forEach(function(oLevelListItem) {
									aModifiedFilters.push(new sap.m.ViewSettingsItem({
										key: oLevelListItem.getProperty("parentKey").toString(),
										text: oLevelListItem.getProperty("key").toString(),
										customData: new sap.ui.core.CustomData({
											key: innerItem.getCustomData()[0].getKey(),
											writeToDom: true
										})
									}));
								});
							} else {
								let oFAFilters = oTileModel.getProperty("/aFilters").filter(item => item
									.getCustomData()[0].getKey() === innerItem.getCustomData()[0].getKey());
								oFAFilters.forEach(function(filter) {
									aModifiedFilters.push(filter);
								}.bind(this));
							}
							break;
						case "RiskFactorTypeID":
							innerItem.getCustomControl().getTokens().forEach(function(oToken) {
								aModifiedFilters.push(new sap.m.ViewSettingsItem({
									key: oToken.getKey(),
									text: oToken.getText(),
									customData: new sap.ui.core.CustomData({
										key: "RiskFactorTypeID",
										writeToDom: true
									})
								}));
							});
							break;
						case "ChangedAt":
							aModifiedFilters.push(new sap.m.ViewSettingsItem({
								key: innerItem.getCustomControl().getDateValue(),
								customData: new sap.ui.core.CustomData({
									key: "ChangedAt",
									writeToDom: true
								})
							}));
							break;
						case "OutcomeID":
						case "CompletionRate":
						case "PriorityID":
						case "DueDate":
						case "Status":
						case "WithoutFinding":
						case "ActivityType":
						case "ActivityTypeID":
						case "Status/ID":
						case "ActivityType/ID":
						case "AssuranceClassification/Classification":
						case "TrendID":
						case "RiskType":
						case "MarkerID":
						case "RiskCategoryID":
						case "ReputationalEffect":
						case "Classification":
						case "StatusID":
						case "ActivityInfo/ActivityTypeIDFilter":
						case "FindingFilter/FindingClassification":
						case "ActivityFilter/ActivityType/ID":
						case "NotificationProperties/IsNew":
						case "NotificationProperties/IsChanged":
						case "NotificationProperties/IsWithoutAction":
						case "NotificationProperties/IsOnGoing":
						case "NotificationProperties/IsWithOverdueAction":
						case "NotificationProperties/IsWithoutOverdueAction":
							aModifiedFilters.push(innerItem);
							break;
						default:
							break;
					}
				}.bind(this));
			}
			return aModifiedFilters;
		},

		generateLinkRelatedFilters: function(oTileConfig) {
			switch (oTileConfig.sDashboardType) {
				case DashboardConstants.DASHBOARD_KEYS.RISK_LIVE:
					switch (oTileConfig.sTileType) {
						case DashboardConstants.TILE_KEYS.RL_RISK_TOTAL_OVERVIEW:
							return this.createFilters(this.calculateFilterForRiskLive({
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.RL_RISK_CATEGORY:
							return this.createFilters(this.calculateFilterForRiskLive({
								"RiskCategoryID": [],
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
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.RL_RISK_ACTION_STATUS:
						case DashboardConstants.TILE_KEYS.RL_RISK_TRENDS:
						case DashboardConstants.TILE_KEYS.RL_RISK_STATUS:
							return this.createFilters(this.calculateFilterForRiskLive({
								"RiskCategoryID": [],
								"RiskFactorTypeID": [],
								"TrendID": [],
								"StatusID": [],
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": "",
								"ChangedAt": "",
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.RL_SSU_TOLERANCE_MARKER:
						case DashboardConstants.TILE_KEYS.RL_BI_TOLERANCE_MARKER:
							return this.createFilters(this.calculateFilterForRiskLive({
								"RiskCategoryID": [],
								"RiskFactorTypeID": [],
								"RiskType": [],
								"MarkerID": [],
								"TrendID": [],
								"StatusID": [],
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": "",
								"ChangedAt": "",
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.RL_RISK_FACTORS:
							return this.createFilters(this.calculateFilterForRiskLive({
								"RiskCategoryID": [],
								"RiskFactorTypeID": [],
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": "",
								"ChangedAt": "",
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_ACTION_STATUS:
						case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_TREND:
						case DashboardConstants.TILE_KEYS.RL_RISK_ISSUE_STATUS:
							return this.createFilters(this.calculateFilterForRiskLive({
								"TrendID": [],
								"StatusID": [],
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": "",
								"ChangedAt": "",
							}, oTileConfig.aFilters));

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.ASSURANCE_HISTORICAL:
					switch (oTileConfig.sTileType) {
						case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING:
						case DashboardConstants.TILE_KEYS.AH_RED_FINDING:
						case DashboardConstants.TILE_KEYS.AH_FINDING_WITHOUT_ACTION_INTERNAL:
						case DashboardConstants.TILE_KEYS.AH_FINDING_WITHOUT_ACTION_EXTERNAL:
						case DashboardConstants.TILE_KEYS.AH_NEW_FINDINGS:
						case DashboardConstants.TILE_KEYS.AH_CLOSED_FINDINGS:
						case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING_INTERNAL_ACTIVITIES:
						case DashboardConstants.TILE_KEYS.AH_OPEN_FINDING_EXTERNAL_ACTIVITIES:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_ACTIONS:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_INTERNAL_ACTIVITIES:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_EXTERNAL_ACTIVITIES:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_GREEN_INTERNAL_ACTIVITIES:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_RED_YELLOW_GREEN_EXTERNAL_ACTIVITIES:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_INTERNAL_ORG_LEVEL:
						case DashboardConstants.TILE_KEYS.AH_OVERDUE_EXTERNAL_ORG_LEVEL:
							return this.createFilters(this.calculateFilterForAssuranceHistorical({
								"FilterRiskCategoryID": [],
								"ActivityTypeID": [],
								"FindingFilterFunctionAreaID": []
							}, oTileConfig.aFilters));

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.ASSURANCE_LIVE:
					switch (oTileConfig.sTileType) {
						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY_TOTAL_COUNT:
						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY:
							return this.createFilters(this.calculateFilterForAssuranceLive({
								"Status/ID": [],
								"FilterRiskCategoryID": [],
								"ActivityType/ID": [],
								"ActivityFilterFunctionAreaID": [],
								"WithoutFinding": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_FINDING_TOTAL_COUNT:
						case DashboardConstants.TILE_KEYS.AL_OPEN_FINDING:
						case DashboardConstants.TILE_KEYS.AL_FINDINGS_WITHOUT_ACTION_INTERNAL:
						case DashboardConstants.TILE_KEYS.AL_FINDINGS_WITHOUT_ACTION_EXTERNAL:
						case DashboardConstants.TILE_KEYS.AL_NEW_FINDINGS:
						case DashboardConstants.TILE_KEYS.AL_CLOSED_FINDINGS:
							return this.createFilters(this.calculateFilterForAssuranceLive({
								"AssuranceClassification/Classification": [],
								"FilterRiskCategoryID": [],
								"ActivityInfo/ActivityTypeIDFilter": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTION_TOTAL_COUNT:
						case DashboardConstants.TILE_KEYS.AL_OVERDUE_ACTION_FINDINGS_INTERNAL:
						case DashboardConstants.TILE_KEYS.AL_OVERDUE_ACTION_FINDINGS_EXTERNAL:
							return this.createFilters(this.calculateFilterForAssuranceLive({
								"Status/ID": [],
								"FindingFilter/FindingClassification": [],
								"FindingFilter/FindingRiskCategory": [],
								"ActivityFilter/ActivityType/ID": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AL_OPEN_ACTIONS_FINDINGS:
							return this.createFilters(this.calculateFilterForAssuranceLive({
								"Status/ID": [],
								"FindingFilter/FindingClassification": [],
								"FindingFilter/FindingRiskCategory": [],
								"ActivityFilter/ActivityType/ID": [],
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsSoon": "",
								"NotificationProperties/IsToday": "",
								"NotificationProperties/IsOvrdue": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AL_CLOSED_ACTIONS_FROM_FINDINGS:
							return this.createFilters(this.calculateFilterForAssuranceLive({
								"Status/ID": [],
								"FindingFilter/FindingClassification": [],
								"FindingFilter/FindingRiskCategory": [],
								"ActivityFilter/ActivityType/ID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AL_ASSURANCE_ACTIVITY_AND_FINDING_CLOSURE:
							return this.createFilters(this.calculateFilterForAssuranceLive({
								"FilterRiskCategoryID": [],
								"ActivityInfo/ActivityTypeIDFilter": [],
								"ActivityFilterFunctionAreaID": [],
								"FindingFilterFunctionAreaID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.ACTION_LIVE:
					switch (oTileConfig.sTileType) {
						case DashboardConstants.TILE_KEYS.ACTL_ACTION_DUE_DATE:
							return this.createFilters(this.calculateFilterForActionLive({
								"StatusID": [],
								"OutcomeID": [],
								"PriorityID": [],
								"CompletionRate": [],
								"ChangedAt": "",
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.ACTL_ACTION_STATUS:
						case DashboardConstants.TILE_KEYS.ACTL_ACTION_OUTCOME:
						case DashboardConstants.TILE_KEYS.ACTL_ACTION_COMPLETION:
						case DashboardConstants.TILE_KEYS.ACTL_ACTION_PRIORITY:
							return this.createFilters(this.calculateFilterForActionLive({
								"StatusID": [],
								"OutcomeID": [],
								"PriorityID": [],
								"CompletionRate": [],
								"DueDate": "",
								"ChangedAt": "",
							}, oTileConfig.aFilters));

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.A2A_FULL:
					switch (oTileConfig.sTileType) {
						case DashboardConstants.TILE_KEYS.AF_RISK_NOTIFICATIONS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskCategoryID": [],
								"ChangedAt": "",
								"StatusID": [],
								"TrendID": [],
								"RiskFactorTypeID": []
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AF_RISK_ISSUE_NOTIFICATIONS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskIssueCategory1ID": [],
								"RiskIssueCategory2ID": [],
								"StatusID": [],
								"TrendID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AF_TASK_RISK_NOTIFICATIONS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskTrmID": [],
								"StatusID": [],
								"TrendID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AF_ACTIVITY_STATUS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"FilterRiskCategoryID": [],
								"WithoutFinding": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AF_FINDING_CLASSIFICATIONS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"FilterRiskCategoryID": [],
								"ChangedAt": "",
								"AffectedOrgID": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AF_ASSURANCE_READY_FOR_CLOSURE:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AF_ASSURANCE_ACTION_NOTIFICATIONS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AF_ALL_ACTION_NOTIFICATIONS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"StatusID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AF_TASK_FROM_ACTION_NOTIFICATIONS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"StatusID": []
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AF_INDICATORS:
							return [];

						default:
							break;
					}
					break;

				case DashboardConstants.DASHBOARD_KEYS.A2A_ATTENTION:
					switch (oTileConfig.sTileType) {
						case DashboardConstants.TILE_KEYS.AA_RED_ORANGE_SSU_RISKS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskType": [],
								"RiskCategoryID": [],
								"TrendID": [],
								"StatusID": [],
								"NotificationProperties/IsNew": "",
								"NotificationProperties/IsChanged": "",
								"NotificationProperties/IsWithoutAction": "",
								"NotificationProperties/IsOnGoing": "",
								"NotificationProperties/IsWithOverdueAction": "",
								"NotificationProperties/IsWithoutOverdueAction": "",
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AA_RED_ORANGE_BI_RISKS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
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
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AA_RISK_OVERDUE_ACTIONS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"RiskCategoryID": [],
								"TrendID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AA_RISK_ISSUE_OVERDUE_ACTIONS:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"TrendID": [],
								"StatusID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AA_ASSURANCE_ACTIVITY_OVERDUE:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"Status/ID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						case DashboardConstants.TILE_KEYS.AA_RED_YELLOW_FINDING:
							return this.createFilters(this.calculateFilterForA2ADashboard({
								"ActivityType/ID": [],
								"ChangedAt": ""
							}, oTileConfig.aFilters));

						default:
							break;
					}
					break;

				default:
					break;
			}
		},

		generateFilterFromHash: function(aFilters) {
			let aNewFilters = [];
			aFilters.forEach(function(filters) {
				if (filters.sPath === "FilterRiskCategoryID" || filters.sPath === "FindingFilter/FindingRiskCategory" || filters.sPath === "RiskCategory") {
					aNewFilters.push(new sap.m.ViewSettingsItem({
						key: filters.oValue1.split("(")[1].split(".")[0],
						text: filters.oValue1.split("(")[1].split(".")[1].split(")")[0],
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					}));
				} else if (filters.sPath === "ActivityFilterFunctionAreaID" || filters.sPath === "FindingFilterFunctionAreaID") {
					aNewFilters.push(new sap.m.ViewSettingsItem({
						key: "",
						text: filters.oValue1,
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					}));
				} else if (filters.sPath === "RiskFactorTypeID") {
					aNewFilters.push(new sap.m.ViewSettingsItem({
						key: filters.oValue1,
						text: "",
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					}));
					MISServiceHelper.fetchValueFor("RiskFactorTypeID", filters.oValue1).then(function(sValue) {
						let oRiskFactorViewSettingItem = aNewFilters.filter(item => item.getCustomData()[0].getKey() ===
							"RiskFactorTypeID");
						oRiskFactorViewSettingItem.forEach(function(oViewItem) {
							if (oViewItem.getKey() === filters.oValue1) {
								oViewItem.setText(sValue);
							}
						});
					});
				} else if (filters.sPath === "ChangedAt") {
					aNewFilters.push(new sap.m.ViewSettingsItem({
						key: filters.oValue1,
						text: filters.oValue2,
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					}));
				} else if (filters.sPath.includes("Notification")) {
					aNewFilters.push(new sap.m.ViewSettingsItem({
						key: true,
						text: filters.sPath,
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					}));
				} else if (filters.sPath === "ActivityFilter/ActivityType/ID" || filters.sPath === "ActivityType/ID" || filters.sPath ===
					"ActivityInfo/ActivityTypeIDFilter" || filters.sPath === "ActivityType") {
					aNewFilters.push(new sap.m.ViewSettingsItem({
						key: Number(filters.oValue1.replace(/'/g, '')),
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					}));
				} else if (filters.sPath === "DueDate") {
					let oDateRangeControl = new sap.m.DateRangeSelection({
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					});
					oDateRangeControl.setDateValue(new Date((filters.oValue1).toString()));
					oDateRangeControl.setSecondDateValue(new Date((filters.oValue1).toString()));
					aNewFilters.push(new sap.m.ViewSettingsCustomItem({
						key: filters.sPath,
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						}),
						customControl: oDateRangeControl
					}));
				} else {
					aNewFilters.push(new sap.m.ViewSettingsItem({
						key: filters.oValue1,
						text: filters.oValue2,
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					}));
				}
			});
			return aNewFilters;
		}
	};

	return FilterGenerator;
});