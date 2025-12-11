sap.ui.define([], function() {
	"use strict";

	let DashboardTileSettings = {

		getTileSettingsForAssuranceHistoricalReport: function(oParams) {
			return [{
				aDataProp: "aOpenFindingFilters",
				bFilterIconColorProp: "bOpenFindingFilterApplied",
				bFilterIconProp: "bOpenFindingFilterIconChanged",
				bVisibleProp: "bOpenFindingTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOpenFindingTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOpenFindingTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRedFindingFilters",
				bFilterIconColorProp: "bRedFindingFilterApplied",
				bFilterIconProp: "bRedFindingFilterIconChanged",
				bVisibleProp: "bRedFindingTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sRedFindingTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRedFindingTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aFindingWithoutActionInternalFilters",
				bFilterIconColorProp: "bFindingWithoutActionInternalFilterApplied",
				bFilterIconProp: "bFindingWithoutActionInternalFilterIconChanged",
				bVisibleProp: "bFindingWithoutActionInternalTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aInternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sFindingWithoutActionInternalTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadFindingWithoutActionInternalTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aFindingWithoutActionExternalFilters",
				bFilterIconColorProp: "bFindingWithoutActionExternalFilterApplied",
				bFilterIconProp: "bFindingWithoutActionExternalFilterIconChanged",
				bVisibleProp: "bFindingWithoutActionExternalTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aExternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sFindingWithoutActionExternalTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadFindingWithoutActionExternalTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aNewFindingFilters",
				bFilterIconColorProp: "bNewFindingFilterApplied",
				bFilterIconProp: "bNewFindingFilterIconChanged",
				bVisibleProp: "bNewFindingTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sNewFindingTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadNewFindingTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aClosedFindingFilters",
				bFilterIconColorProp: "bClosedFindingFilterApplied",
				bFilterIconProp: "bClosedFindingFilterIconChanged",
				bVisibleProp: "bClosedFindingTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sClosedFindingTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadClosedFindingTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aOpenFindingInternalFilters",
				bFilterIconColorProp: "bOpenFindingInternalFilterApplied",
				bFilterIconProp: "bOpenFindingInternalFilterIconChanged",
				bVisibleProp: "bOpenFindingInternalTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aInternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOpenFindingInternalTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOpenFindingInternalTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aOpenFindingExternalFilters",
				bFilterIconColorProp: "bOpenFindingExternalFilterApplied",
				bFilterIconProp: "bOpenFindingExternalFilterIconChanged",
				bVisibleProp: "bOpenFindingExternalTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aExternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOpenFindingExternalTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOpenFindingExternalTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aOverdueActionFilters",
				bFilterIconColorProp: "bOverdueActionFilterApplied",
				bFilterIconProp: "bOverdueActionFilterIconChanged",
				bVisibleProp: "bOverdueActionTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOverdueActionTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOverdueActionTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aOverdueActionInternalFilters",
				bFilterIconColorProp: "bOverdueActionInternalFilterApplied",
				bFilterIconProp: "bOverdueActionInternalFilterIconChanged",
				bVisibleProp: "bOverdueActionInternalTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aInternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOverdueActionInternalTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOverdueActionInternalTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aOverdueActionExternalFilters",
				bFilterIconColorProp: "bOverdueActionExternalFilterApplied",
				bFilterIconProp: "bOverdueActionExternalFilterIconChanged",
				bVisibleProp: "bOverdueActionExternalTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aExternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOverdueActionExternalTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOverdueActionExternalTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aOverdueActionInternalActivityFilters",
				bFilterIconColorProp: "bOverdueActionInternalActivityFilterApplied",
				bFilterIconProp: "bOverdueActionInternalActivityFilterIconChanged",
				bVisibleProp: "bOverdueActionInternalActivityTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aInternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOverdueActionInternalActivityTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOverdueActionInternalActivityTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aOverdueActionExternalActivityFilters",
				bFilterIconColorProp: "bOverdueActionExternalActivityFilterApplied",
				bFilterIconProp: "bOverdueActionExternalActivityFilterIconChanged",
				bVisibleProp: "bOverdueActionExternalActivityTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aExternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOverdueActionExternalActivityTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOverdueActionExternalActivityTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aOverdueActionInternalActivityOrgLevelFilters",
				bFilterIconColorProp: "bOverdueActionInternalActivityOrgLevelFilterApplied",
				bFilterIconProp: "bOverdueActionInternalActivityOrgLevelFilterIconChanged",
				bVisibleProp: "bOverdueActionInternalActivityOrgLevelTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aInternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOverdueActionInternalActivityOrgLevelTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOverdueActionInternalActivityOrgLevelTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aOverdueActionExternalActivityOrgLevelFilters",
				bFilterIconColorProp: "bOverdueActionExternalActivityOrgLevelFilterApplied",
				bFilterIconProp: "bOverdueActionExternalActivityOrgLevelFilterIconChanged",
				bVisibleProp: "bOverdueActionExternalActivityOrgLevelTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityTypeID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aExternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOverdueActionExternalActivityOrgLevelTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOverdueActionExternalActivityOrgLevelTileGraph();
				}.bind(oParams.oThat)
			}];
		},

		getTileSettingsForAssuranceLiveReport: function(oParams) {
			return [{
				aDataProp: "aAssuranceActivityTotalCountFilters",
				bFilterIconColorProp: "bAssuranceActivityTotalCountFilterApplied",
				bFilterIconProp: "bAssuranceActivityTotalCountFilterIconChanged",
				bVisibleProp: "bAssuranceActivityTotalCountTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "Status/ID",
					sKey: "Status",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityType/ID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "ActivityFilterFunctionAreaID",
					sKey: "ActivityFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Function Area",
					bUnique: true
				}, {
					sBEKey: "WithoutFinding",
					sKey: "WithoutFinding",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Submitted Without Findings",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["Status"],
				sTooltipProp: "sAssuranceActivityTotalCountTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceActivityTotalCountTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceActivityFilters",
				bFilterIconColorProp: "bAssuranceActivityFilterApplied",
				bFilterIconProp: "bAssuranceActivityFilterIconChanged",
				bVisibleProp: "bAssuranceActivityTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "Status/ID",
					sKey: "Status",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityType/ID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "ActivityFilterFunctionAreaID",
					sKey: "ActivityFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Function Area",
					bUnique: true
				}, {
					sBEKey: "WithoutFinding",
					sKey: "WithoutFinding",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Submitted Without Findings",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["Status"],
				sTooltipProp: "sAssuranceActivityTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceActivityTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceFindingTotalCountFilters",
				bFilterIconColorProp: "bAssuranceFindingTotalCountFilterApplied",
				bFilterIconProp: "bAssuranceFindingTotalCountFilterIconChanged",
				bVisibleProp: "bAssuranceFindingTotalCountTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "AssuranceClassification/Classification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityInfo/ActivityTypeIDFilter",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sAssuranceFindingTotalCountTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceFindingTotalCountTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aOpenFindingFilters",
				bFilterIconColorProp: "bOpenFindingFilterApplied",
				bFilterIconProp: "bOpenFindingFilterIconChanged",
				bVisibleProp: "bOpenFindingTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "AssuranceClassification/Classification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityInfo/ActivityTypeIDFilter",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sOpenFindingTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadOpenFindingTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aFindingWithoutActionInternalFilters",
				bFilterIconColorProp: "bFindingWithoutActionInternalFilterApplied",
				bFilterIconProp: "bFindingWithoutActionInternalFilterIconChanged",
				bVisibleProp: "bFindingWithoutActionInternalTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "AssuranceClassification/Classification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityInfo/ActivityTypeIDFilter",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aInternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sFindingWithoutActionInternalTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadFindingWithoutActionInternalTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aFindingWithoutActionExternalFilters",
				bFilterIconColorProp: "bFindingWithoutActionExternalFilterApplied",
				bFilterIconProp: "bFindingWithoutActionExternalFilterIconChanged",
				bVisibleProp: "bFindingWithoutActionExternalTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "AssuranceClassification/Classification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityInfo/ActivityTypeIDFilter",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aExternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sFindingWithoutActionExternalTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadFindingWithoutActionExternalTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aNewFindingFilters",
				bFilterIconColorProp: "bNewFindingFilterApplied",
				bFilterIconProp: "bNewFindingFilterIconChanged",
				bVisibleProp: "bNewFindingTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "AssuranceClassification/Classification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityInfo/ActivityTypeIDFilter",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sNewFindingTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadNewFindingTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aClosedFindingFilters",
				bFilterIconColorProp: "bClosedFindingFilterApplied",
				bFilterIconProp: "bClosedFindingFilterIconChanged",
				bVisibleProp: "bClosedFindingTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "AssuranceClassification/Classification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FilterRiskCategoryID",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityInfo/ActivityTypeIDFilter",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sClosedFindingTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadClosedFindingTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceActionTotalCountFilters",
				bFilterIconColorProp: "bAssuranceActionTotalCountFilterApplied",
				bFilterIconProp: "bAssuranceActionTotalCountFilterIconChanged",
				bVisibleProp: "bAssuranceActionTotalCountTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "Status/ID",
					sKey: "Status",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sBEKey: "FindingFilter/FindingClassification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FindingFilter/FindingRiskCategory",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityFilter/ActivityType/ID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sAssuranceActionTotalCountTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceActionTotalCountTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aFindingOverdueActionInternalFilters",
				bFilterIconColorProp: "bFindingOverdueActionInternalFilterApplied",
				bFilterIconProp: "bFindingOverdueActionInternalFilterIconChanged",
				bVisibleProp: "bFindingOverdueActionInternalTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "Status/ID",
					sKey: "Status",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sBEKey: "FindingFilter/FindingClassification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FindingFilter/FindingRiskCategory",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityFilter/ActivityType/ID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aInternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["Status"],
				sTooltipProp: "sFindingOverdueActionInternalTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadFindingOverdueActionInternalTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aFindingOverdueActionExternalFilters",
				bFilterIconColorProp: "bFindingOverdueActionExternalFilterApplied",
				bFilterIconProp: "bFindingOverdueActionExternalFilterIconChanged",
				bVisibleProp: "bFindingOverdueActionExternalTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "Status/ID",
					sKey: "Status",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sBEKey: "FindingFilter/FindingClassification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FindingFilter/FindingRiskCategory",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityFilter/ActivityType/ID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: oParams.aExternalActivityTypeIntegers,
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["Status"],
				sTooltipProp: "sFindingOverdueActionExternalTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadFindingOverdueActionExternalTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aFindingOpenActionFilters",
				bFilterIconColorProp: "bFindingOpenActionFilterApplied",
				bFilterIconProp: "bFindingOpenActionFilterIconChanged",
				bVisibleProp: "bFindingOpenActionTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "Status/ID",
					sKey: "Status",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sBEKey: undefined,
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notification",
					bUnique: true
				}, {
					sBEKey: "FindingFilter/FindingClassification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FindingFilter/FindingRiskCategory",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityFilter/ActivityType/ID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["Status", "Notification"],
				sTooltipProp: "sFindingOpenActionTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadFindingOpenActionTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aFindingClosedActionFilters",
				bFilterIconColorProp: "bFindingClosedActionFilterApplied",
				bFilterIconProp: "bFindingClosedActionFilterIconChanged",
				bVisibleProp: "bFindingClosedActionTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FindingFilter/FindingClassification",
					sKey: "Classification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Classification",
					bUnique: false
				}, {
					sBEKey: "FindingFilter/FindingRiskCategory",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityFilter/ActivityType/ID",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sFindingClosedActionTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadFindingClosedActionTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceFindingClosureFilters",
				bFilterIconColorProp: "bAssuranceFindingClosureFilterApplied",
				bFilterIconProp: "bAssuranceFindingClosureFilterIconChanged",
				bVisibleProp: "bAssuranceFindingClosureTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sBEKey: "FindingFilter/FindingRiskCategory",
					sKey: "RiskCategory",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sBEKey: "ActivityInfo/ActivityTypeIDFilter",
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: false
				}, {
					sBEKey: "ActivityFilterFunctionAreaID",
					sKey: "ActivityFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Function Area",
					bUnique: true
				}, {
					sBEKey: "FindingFilterFunctionAreaID",
					sKey: "FindingFilterFunctionAreaID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Finding Function Area",
					bUnique: true
				}, {
					sBEKey: "ChangedAt",
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sAssuranceFindingClosureTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceFindingClosureTileGraph();
				}.bind(oParams.oThat)
			}];
		},

		getTileSettingsForA2AAttentionDashboard: function(oParams) {
			return [{
				aDataProp: "aRedOrangeSSURiskFilters",
				bFilterIconColorProp: "bRedOrangeSSURiskFilterApplied",
				bFilterIconProp: "bRedOrangeSSURiskFilterIconChanged",
				bVisibleProp: "bRedOrangeSSURiskTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Type",
					bUnique: true
				}, {
					sKey: "RiskCategoryID",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: ['8', '9', '11', '12', '13', '1'],
					sFilterName: "Risk Category",
					bUnique: true
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: true
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["RiskType", "RiskCategoryID", "Notification", "TrendID", "StatusID"],
				sTooltipProp: "sRedOrangeSSURiskTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRedOrangeSSURiskTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRedOrangeBIRiskFilters",
				bFilterIconColorProp: "bRedOrangeBIRiskFilterApplied",
				bFilterIconProp: "bRedOrangeBIRiskFilterIconChanged",
				bVisibleProp: "bRedOrangeBIRiskTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Type",
					bUnique: true
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: true
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: true
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["RiskType", "Notification", "TrendID", "StatusID"],
				sTooltipProp: "sRedOrangeBIRiskTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRedOrangeBIRiskTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskWithOverdueActionsFilters",
				bFilterIconColorProp: "bRiskWithOverdueActionsFilterApplied",
				bFilterIconProp: "bRiskWithOverdueActionsFilterIconChanged",
				bVisibleProp: "bRiskWithOverdueActionsTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskCategoryID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: true
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: true
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["RiskCategoryID", "TrendID", "StatusID"],
				sTooltipProp: "sRiskWithOverdueActionsTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskWithOverdueActionsTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskIssueWithOverdueActionsFilters",
				bFilterIconColorProp: "bRiskIssueWithOverdueActionsFilterApplied",
				bFilterIconProp: "bRiskIssueWithOverdueActionsFilterIconChanged",
				bVisibleProp: "bRiskIssueWithOverdueActionsTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: true
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["TrendID", "StatusID"],
				sTooltipProp: "sRiskIssueWithOverdueActionsTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskIssueWithOverdueActionsTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aActivityOverdueFilters",
				bFilterIconColorProp: "bActivityOverdueFilterApplied",
				bFilterIconProp: "bActivityOverdueFilterIconChanged",
				bVisibleProp: "bActivityOverdueTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: true
				}, {
					sKey: "Status",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["ActivityType", "Status"],
				sTooltipProp: "sActivityOverdueTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadActivityOverdueTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRedAndYellowFindingFilters",
				bFilterIconColorProp: "bRedAndYellowFindingFilterApplied",
				bFilterIconProp: "bRedAndYellowFindingFilterIconChanged",
				bVisibleProp: "bRedAndYellowFindingTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["ActivityType"],
				sTooltipProp: "sRedAndYellowFindingTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRedAndYellowFindingTileGraph();
				}.bind(oParams.oThat)
			}];
		},

		getTileSettingsForA2ADashboard: function(oParams) {
			return [{
				aDataProp: "aRiskFilters",
				bFilterIconColorProp: "bRiskFilterApplied",
				bFilterIconProp: "bRiskFilterIconChanged",
				bVisibleProp: "bRiskTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskCategoryID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: true
				}, {
					sKey: "RiskFactorTypeID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Factors",
					bUnique: true
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: true
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["RiskCategoryID", "RiskFactorTypeID"],
				sTooltipProp: "sRiskTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskIssueFilters",
				bFilterIconColorProp: "bRiskIssueFilterApplied",
				bFilterIconProp: "bRiskIssueFilterIconChanged",
				bVisibleProp: "bRiskIssueTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskCategory1ID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: true
				}, {
					sKey: "RiskCategory2ID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: true
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: true
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["RiskCategory1ID", "RiskFactorType2ID"],
				sTooltipProp: "sRiskIssueTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskIssueTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aTaskRiskFilters",
				bFilterIconColorProp: "bTaskRiskFilterApplied",
				bFilterIconProp: "bTaskRiskFilterIconChanged",
				bVisibleProp: "bTaskRiskTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskTrmID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Task ID",
					bUnique: true
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: true
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["RiskTrmID"],
				sTooltipProp: "sTaskRiskTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadTaskRiskTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceActivityFilters",
				bFilterIconColorProp: "bAssuranceActivityFilterApplied",
				bFilterIconProp: "bAssuranceActivityFilterIconChanged",
				bVisibleProp: "bAssuranceActivityTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
						sKey: "ActivityType",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Activity Type",
						bUnique: true
					}, {
						sKey: "FilterRiskCategoryID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Risk Category",
						bUnique: true
					}, {
						sKey: "WithoutFinding",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Submitted Without Findings",
						bUnique: true
					},
					{
						sKey: "ChangedAt",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Last Changed",
						bUnique: false
					}
				],
				aOnlyTileSpecificFilters: ["ActivityType", "FilterRiskCategoryID"],
				sTooltipProp: "sAssuranceActivityTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceActivityTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceFindingFilters",
				bFilterIconColorProp: "bAssuranceFindingFilterApplied",
				bFilterIconProp: "bAssuranceFindingFilterIconChanged",
				bVisibleProp: "bAssuranceFindingTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: true
				}, {
					sKey: "OwnActivityOnlyList",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Own Activity Only",
					bUnique: true
				}, {
					sKey: "FilterRiskCategoryID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["ActivityType", "OwnActivityOnlyList", "FilterRiskCategoryID"],
				sTooltipProp: "sAssuranceFindingTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceFindingTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceClosureFilters",
				bFilterIconColorProp: "bAssuranceClosureFilterApplied",
				bFilterIconProp: "bAssuranceClosureFilterIconChanged",
				bVisibleProp: "bAssuranceClosureTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["ActivityType"],
				sTooltipProp: "sAssuranceClosureTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceClosureTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceActionFilters",
				bFilterIconColorProp: "bAssuranceActionFilterApplied",
				bFilterIconProp: "bAssuranceActionFilterIconChanged",
				bVisibleProp: "bAssuranceActionTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: true
				}, {
					sKey: "Status",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["ActivityType", "Status"],
				sTooltipProp: "sAssuranceActionTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceActionTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aActionFilters",
				bFilterIconColorProp: "bActionFilterApplied",
				bFilterIconProp: "bActionFilterIconChanged",
				bVisibleProp: "bActionTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["StatusID"],
				sTooltipProp: "sActionTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadActionTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aTaskFromActionFilters",
				bFilterIconColorProp: "bTaskFromActionFilterApplied",
				bFilterIconProp: "bTaskFromActionFilterIconChanged",
				bVisibleProp: "bTaskFromActionTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: ["Status"],
				sTooltipProp: "sTaskFromActionTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadTaskFromActionTileGraph();
				}.bind(oParams.oThat)
			}];
		},

		getTileSettingsForRiskLiveReport: function(oParams) {
			return [{
				aDataProp: "aRiskTotalOverviewFilters",
				bFilterIconColorProp: "bRiskTotalOverviewFilterApplied",
				bFilterIconProp: "bRiskTotalOverviewFilterIconChanged",
				bVisibleProp: "bRiskTotalOverviewTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sRiskTotalOverviewTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskTotalOverviewTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskCategoryFilters",
				bFilterIconColorProp: "bRiskCategoryFilterApplied",
				bFilterIconProp: "bRiskCategoryFilterIconChanged",
				bVisibleProp: "bRiskCategoryTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskCategoryID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sKey: "RiskFactorTypeID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Factors",
					bUnique: false
				}, {
					sKey: "ReputationalEffect",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Reputation Impact",
					bUnique: true
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: false
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: false
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: false
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["ReputationalEffect"],
				sTooltipProp: "sRiskCategoryTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskCategoryTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskActionFilters",
				bFilterIconColorProp: "bRiskActionFilterApplied",
				bFilterIconProp: "bRiskActionFilterIconChanged",
				bVisibleProp: "bRiskActionTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskCategoryID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sKey: "RiskFactorTypeID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Factors",
					bUnique: false
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: false
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: false
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: false
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sRiskActionTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskActionTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskSSUFilters",
				bFilterIconColorProp: "bRiskSSUFilterApplied",
				bFilterIconProp: "bRiskSSUFilterIconChanged",
				bVisibleProp: "bRiskSSUTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskCategoryID",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: ['8', '9', '11', '12', '13', '1'],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sKey: "RiskFactorTypeID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Factors",
					bUnique: false
				}, {
					sKey: "RiskType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Type",
					bUnique: true
				}, {
					sKey: "MarkerID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Tolerance Marker",
					bUnique: true
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: false
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: false
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: false
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["RiskType", "MarkerID"],
				sTooltipProp: "sRiskSSUTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskSSUTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskBIFilters",
				bFilterIconColorProp: "bRiskBIFilterApplied",
				bFilterIconProp: "bRiskBIFilterIconChanged",
				bVisibleProp: "bRiskBITileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskCategoryID",
					bHasDifferentValuesFromGlobal: true,
					aTileSpecificKeys: ['2'],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sKey: "RiskFactorTypeID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Factors",
					bUnique: false
				}, {
					sKey: "RiskType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Type",
					bUnique: true
				}, {
					sKey: "MarkerID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Tolerance Marker",
					bUnique: true
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: false
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: false
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: false
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["RiskType", "MarkerID"],
				sTooltipProp: "sRiskBITileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskBITileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskTrendFilters",
				bFilterIconColorProp: "bRiskTrendFilterApplied",
				bFilterIconProp: "bRiskTrendFilterIconChanged",
				bVisibleProp: "bRiskTrendTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskCategoryID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sKey: "RiskFactorTypeID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Factors",
					bUnique: false
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: false
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: false
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: false
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["TrendID"],
				sTooltipProp: "sRiskTrendTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskTrendTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskFactorFilters",
				bFilterIconColorProp: "bRiskFactorFilterApplied",
				bFilterIconProp: "bRiskFactorFilterIconChanged",
				bVisibleProp: "bRiskFactorTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskCategoryID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sKey: "RiskFactorTypeID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Factors",
					bUnique: false
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: false
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sRiskFactorTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskFactorTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskIssueActionStatusFilters",
				bFilterIconColorProp: "bRiskIssueActionStatusFilterApplied",
				bFilterIconProp: "bRiskIssueActionStatusFilterIconChanged",
				bVisibleProp: "bRiskIssueActionStatusTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: false
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: false
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: false
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sRiskIssueActionStatusTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskIssueActionStatusTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskStatusFilters",
				bFilterIconColorProp: "bRiskStatusFilterApplied",
				bFilterIconProp: "bRiskStatusFilterIconChanged",
				bVisibleProp: "bRiskStatusTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "RiskCategoryID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: false
				}, {
					sKey: "RiskFactorTypeID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Factors",
					bUnique: false
				}, {
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: true
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: false
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sRiskStatusTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskStatusTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskIssueTrendFilters",
				bFilterIconColorProp: "bRiskIssueTrendFilterApplied",
				bFilterIconProp: "bRiskIssueTrendFilterIconChanged",
				bVisibleProp: "bRiskIssueTrendTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: true
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: false
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sRiskIssueTrendTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskIssueTrendTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskIssueStatusFilters",
				bFilterIconColorProp: "bRiskIssueStatusFilterApplied",
				bFilterIconProp: "bRiskIssueStatusFilterIconChanged",
				bVisibleProp: "bRiskIssueStatusTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "TrendID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Trend",
					bUnique: true
				}, {
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "Notification",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Notifications",
					bUnique: false
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: [],
				sTooltipProp: "sRiskIssueStatusTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskIssueStatusTileGraph();
				}.bind(oParams.oThat)
			}];
		},

		getTileSettingsForMyAreaDashboard: function(oParams) {
			return [{
				aDataProp: "aActionFilters",
				bFilterIconColorProp: "bActionFilterApplied",
				bFilterIconProp: "bActionFilterIconChanged",
				bVisibleProp: "bActionTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["StatusID"],
				sTooltipProp: "sActionTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadActionTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aTaskFromActionFilters",
				bFilterIconColorProp: "bTaskFromActionFilterApplied",
				bFilterIconProp: "bTaskFromActionFilterIconChanged",
				bVisibleProp: "bTaskFromActionTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "StatusID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}],
				aOnlyTileSpecificFilters: ["Status"],
				sTooltipProp: "sTaskFromActionTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadTaskFromActionTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskFilters",
				bFilterIconColorProp: "bRiskFilterApplied",
				bFilterIconProp: "bRiskFilterIconChanged",
				bVisibleProp: "bRiskTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
						sKey: "RiskCategoryID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Risk Category",
						bUnique: true
					}, {
						sKey: "RiskFactorTypeID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Risk Factors",
						bUnique: true
					}, {
						sKey: "TrendID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Trend",
						bUnique: true
					},
					{
						sKey: "StatusID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Status",
						bUnique: true
					}, {
						sKey: "ChangedAt",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Last Changed",
						bUnique: false
					}
				],
				aOnlyTileSpecificFilters: ["RiskCategoryID", "RiskFactorTypeID"],
				sTooltipProp: "sRiskTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aRiskIssueFilters",
				bFilterIconColorProp: "bRiskIssueFilterApplied",
				bFilterIconProp: "bRiskIssueFilterIconChanged",
				bVisibleProp: "bRiskIssueTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
						sKey: "RiskCategory1ID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Risk Category",
						bUnique: true
					}, {
						sKey: "RiskCategory2ID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Risk Category",
						bUnique: true
					}, {
						sKey: "TrendID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Trend",
						bUnique: true
					},
					{
						sKey: "StatusID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Status",
						bUnique: true
					}, {
						sKey: "ChangedAt",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Last Changed",
						bUnique: false
					}
				],
				aOnlyTileSpecificFilters: ["RiskCategory1ID", "RiskFactorType2ID"],
				sTooltipProp: "sRiskIssueTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadRiskIssueTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aTaskRiskFilters",
				bFilterIconColorProp: "bTaskRiskFilterApplied",
				bFilterIconProp: "bTaskRiskFilterIconChanged",
				bVisibleProp: "bTaskRiskTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
						sKey: "RiskTrmID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Task ID",
						bUnique: true
					}, {
						sKey: "TrendID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Trend",
						bUnique: true
					},
					{
						sKey: "StatusID",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Status",
						bUnique: true
					}, {
						sKey: "ChangedAt",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Last Changed",
						bUnique: false
					}
				],
				aOnlyTileSpecificFilters: ["RiskTrmID"],
				sTooltipProp: "sTaskRiskTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadTaskRiskTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceActivityFilters",
				bFilterIconColorProp: "bAssuranceActivityFilterApplied",
				bFilterIconProp: "bAssuranceActivityFilterIconChanged",
				bVisibleProp: "bAssuranceActivityTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: true
				}, {
					sKey: "FilterRiskCategoryID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["ActivityType", "FilterRiskCategoryID"],
				sTooltipProp: "sAssuranceActivityTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceActivityTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceFindingFilters",
				bFilterIconColorProp: "bAssuranceFindingFilterApplied",
				bFilterIconProp: "bAssuranceFindingFilterIconChanged",
				bVisibleProp: "bAssuranceFindingTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: true
				}, {
					sKey: "FilterRiskCategoryID",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Risk Category",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["ActivityType", "FilterRiskCategoryID"],
				sTooltipProp: "sAssuranceFindingTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceFindingTileGraph();
				}.bind(oParams.oThat)
			}, {
				aDataProp: "aAssuranceActionFilters",
				bFilterIconColorProp: "bAssuranceActionFilterApplied",
				bFilterIconProp: "bAssuranceActionFilterIconChanged",
				bVisibleProp: "bAssuranceActionTileVisible",
				bResetGlobalFilters: false,
				aFiltersExist: [{
					sKey: "ActivityType",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Activity Type",
					bUnique: true
				}, {
					sKey: "Status",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Status",
					bUnique: true
				}, {
					sKey: "ChangedAt",
					bHasDifferentValuesFromGlobal: false,
					aTileSpecificKeys: [],
					sFilterName: "Last Changed",
					bUnique: false
				}],
				aOnlyTileSpecificFilters: ["ActivityType", "Status"],
				sTooltipProp: "sAssuranceActionTileFilterTooltip",
				loadData: function() {
					oParams.oThat._loadAssuranceActionTileGraph();
				}.bind(oParams.oThat)
			}];
		},

		getTileSettingsForActionReport: function(oParams) {
			return [{
					aDataProp: "aActionsDueDateFilters",
					bFilterIconColorProp: "bActionsDueDateFilterApplied",
					bFilterIconProp: "bActionsDueDateFilterIconChanged",
					bVisibleProp: "bActionsDueDateTileVisible",
					bResetGlobalFilters: false,
					aFiltersExist: [{
						sKey: "Status",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Status",
						bUnique: false
					}, {
						sKey: "Outcome",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Outcome",
						bUnique: true
					}, {
						sKey: "CompletionRate",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Completion Rate",
						bUnique: false
					}, {
						sKey: "Priority",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Priority",
						bUnique: false
					}, {
						sKey: "ChangedAt",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Last Changed",
						bUnique: false
					}],
					aOnlyTileSpecificFilters: [],
					sTooltipProp: "sActionsDueDateTileFilterTooltip",
					loadData: function() {
						oParams.oThat._loadActionsDueDateTileGraph();
					}.bind(oParams.oThat)
				}, {
					aDataProp: "aActionStatusFilters",
					bFilterIconColorProp: "bActionStatusFilterApplied",
					bFilterIconProp: "bActionStatusFilterIconChanged",
					bVisibleProp: "bActionStatusTileVisible",
					bResetGlobalFilters: false,
					aFiltersExist: [{
						sKey: "Status",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Status",
						bUnique: false
					}, {
						sKey: "Outcome",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Outcome",
						bUnique: true
					}, {
						sKey: "CompletionRate",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Completion Rate",
						bUnique: false
					}, {
						sKey: "Priority",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Priority",
						bUnique: false
					}, {
						sKey: "DueDate",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Due Date",
						bUnique: true
					}, {
						sKey: "ChangedAt",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Last Changed",
						bUnique: false
					}],
					aOnlyTileSpecificFilters: ["DueDate"],
					sTooltipProp: "sActionStatusTileFilterTooltip",
					loadData: function() {
						oParams.oThat._loadActionStatusTileGraph();
					}.bind(oParams.oThat)
				}, {
					aDataProp: "aActionOutcomeFilters",
					bFilterIconColorProp: "bActionOutcomeFilterApplied",
					bFilterIconProp: "bActionOutcomeFilterIconChanged",
					bVisibleProp: "bActionOutcomeTileVisible",
					bResetGlobalFilters: false,
					aFiltersExist: [{
						sKey: "Status",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Status",
						bUnique: false
					}, {
						sKey: "Outcome",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Outcome",
						bUnique: true
					}, {
						sKey: "CompletionRate",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Completion Rate",
						bUnique: false
					}, {
						sKey: "Priority",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Priority",
						bUnique: false
					}, {
						sKey: "DueDate",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Due Date",
						bUnique: true
					}, {
						sKey: "ChangedAt",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Last Changed",
						bUnique: false
					}, ],
					aOnlyTileSpecificFilters: ["DueDate"],
					sTooltipProp: "sActionOutcomeTileFilterTooltip",
					loadData: function() {
						oParams.oThat._loadActionOutcomeTileGraph();
					}.bind(oParams.oThat)
				},
				{
					aDataProp: "aActionCRFilters",
					bFilterIconColorProp: "bActionCRFilterApplied",
					bFilterIconProp: "bActionCRFilterIconChanged",
					bVisibleProp: "bActionCRTileVisible",
					bResetGlobalFilters: false,
					aFiltersExist: [{
						sKey: "Status",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Status",
						bUnique: false
					}, {
						sKey: "Outcome",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Outcome",
						bUnique: true
					}, {
						sKey: "CompletionRate",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Completion Rate",
						bUnique: false
					}, {
						sKey: "Priority",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Priority",
						bUnique: false
					}, {
						sKey: "DueDate",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Due Date",
						bUnique: true
					}, {
						sKey: "ChangedAt",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Last Changed",
						bUnique: false
					}],
					aOnlyTileSpecificFilters: ["DueDate"],
					sTooltipProp: "sActionCRTileFilterTooltip",
					loadData: function() {
						oParams.oThat._loadActionCRTileGraph();
					}.bind(oParams.oThat)
				}, {
					aDataProp: "aActionPriorityFilters",
					bFilterIconColorProp: "bActionPriorityFilterApplied",
					bFilterIconProp: "bActionPriorityFilterIconChanged",
					bVisibleProp: "bActionPriorityTileVisible",
					bResetGlobalFilters: false,
					aFiltersExist: [{
						sKey: "Status",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Status",
						bUnique: false
					}, {
						sKey: "Outcome",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Outcome",
						bUnique: true
					}, {
						sKey: "CompletionRate",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Completion Rate",
						bUnique: false
					}, {
						sKey: "Priority",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Priority",
						bUnique: false
					}, {
						sKey: "DueDate",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Due Date",
						bUnique: true
					}, {
						sKey: "ChangedAt",
						bHasDifferentValuesFromGlobal: false,
						aTileSpecificKeys: [],
						sFilterName: "Last Changed",
						bUnique: false
					}],
					aOnlyTileSpecificFilters: ["DueDate"],
					sTooltipProp: "sActionPriorityTileFilterTooltip",
					loadData: function() {
						oParams.oThat._loadActionPriorityTileGraph();
					}.bind(oParams.oThat)
				}

			];
		}

	};

	return DashboardTileSettings;
});