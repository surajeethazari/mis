sap.ui.define([
	"mis/common/controller/MISSolutionController",
	"sap/ui/model/Sorter",
	"sap/base/Log",
	"mis/common/models/TextObjectUtil",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/common/controller/RiskInMISSolutionUtil",
	"mis/features/exportDialogs/ExportA2A.controller",
	"mis/features/riskChartDialog/RiskRadarChartDialog.controller",
	"mis/common/popovers/Popovers",
	"mis/common/table/TableUtil",
	"mis/common/table/TableLinkUtil",
	"mis/common/textObject/TextObjectBindingHelper",
	"mis/features/indicatorVariant/IndicatorWizard.controller",
	"mis/common/textObject/formatter",
	"mis/common/textObject/RelatedObjectsUtil",
	"mis/common/util/Dialogs",
	"mis/common/util/RelatedActivityFormatter",
	"mis/common/util/export/AssuranceActionExcelExport",
	"mis/common/types/RiskNumber", //Type has to be loaded so XML can use it.
	"mis/common/types/Time",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator", // Needed so it is available in the view
	"sap/ui/model/json/JSONModel",
	"mis/features/a2a/main/excelController/mainExport.controller",
	"sap/m/Dialog",
	"sap/m/Button",
	"sap/m/ViewSettingsFilterItem",
	"sap/m/ViewSettingsItem",
	"mis/common/controls/VizChartTooltip",
	"mis/features/dashboards/dynamicEngine/chartSublevel/A2AChartSubLevel.controller",
	"sap/m/MessageToast",
	"mis/common/controls/LevelList",
	"mis/common/controls/LevelListItem",
	"mis/common/controls/QuickEditViewSettingsDialog",
	"sap/m/VBox",
	"sap/m/Title",
	"sap/ui/core/CustomData",
	"sap/m/MultiInput",
	"sap/m/Token",
	"sap/m/DatePicker",
	"mis/common/controls/textobject/valuehelps/ValueHelpTreeDialog",
	"mis/common/controls/TrmSearch",
	"mis/common/controls/ActionButton",
	"mis/common/dashboard/DashboardLinkUtil",
	"mis/common/models/MISServiceHelper",
	"mis/features/exportDialogs/ExportRisk.controller",
	"mis/common/util/DashboardFilterHandler",
	"mis/common/util/DashboardTileSettings",
	"mis/features/dashboards/dynamicEngine/chartSettings/A2AChartSettings",
	"sap/base/util/uid",
	"mis/common/controls/VizPopover"
], function(
	MISSolutionController, Sorter, Log, TextObjectUtil, MISRouter,
	constants, RiskInMISSolutionUtil, ExportA2A, RiskRadarChartDialog, Popovers, TableUtil, TableLinkUtil,
	TextObjectBindingHelper, IndicatorWizard, formatter, RelatedObjectsUtil, Dialogs, relatedActivityFormatter,
	AssuranceActionExcelExport, RiskNumber, TimeType, ModelFilter, ModelFilterOperator, JSONModel, mainExport,
	Dialog, Button, ViewSettingsFilterItem, ViewSettingsItem, VizChartTooltip, ChartSubLevelController, MessageToast,
	LevelList, LevelListItem, QuickEditViewSettingsDialog, VBox, Title, CustomData, MultiInput, Token, DatePicker,
	ValueHelpTreeDialog, TrmSearch, ActionButton, DashboardLinkUtil, MISServiceHelper, ExportRisk, DashboardFilterHandler,
	DashboardTileSettings, ChartSettings, uid, VizPopover
) {
	"use strict";


	const _aValidTabKeys = ["Home", "Overview", "Cards", "Dashboard", "Risks", "Actions", "Indicators", "Meetings", "Assurance"];
	const _aValidRiskTabKeys = ["Risks", "RiskActions", "RiskAssurance", "RiskPublishing", "RiskIssues", "RiskIssueActions", "RiskIssueAssurance",
		"RiskResponse",
		"RiskLiveReports",
		"TaskRiskManagement",
		"TaskRiskActions"
	];
	const _aValidRiskResponseSubTabKeys = ["R", "RI", "RRM"];
	const _aValidDashboardSubTabKeys = ["Attention", "Full"];
	const _aValidAssuranceTabKeys = ["Activities", "Findings", "Actions", "Relations", "HistoricalReports", "LiveReports"];
	const _aValidIndicatorTabKeys = ["IndicatorList", "IndicatorPerformance"];
	const _aValidOverviewTabKeys = ["Perspectives", "StrategicPillars"];
	const _aValidActionTabKeys = ["ActionRegister", "ActionLiveReports"];
	async function fnGotData(oBinding) {
		if (!oBinding) {
			return;
		}

		await new Promise(fnResolve => {
			setTimeout(fnResolve, 3000);
			oBinding.attachEventOnce("dataReceived", fnResolve);
		});
	}

	const A2AMainController = MISSolutionController.extend("mis.features.a2a.main.A2AMain", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oActionsTable: null,

		_oIndicatorsTable: null,

		_oRiskIssuesTable: null,
		_oRiskRadarChart: null,

		_oRiskIssueActionsTable: null,
		_oRiskIssueAssuTable: null,
		_oRiskActionsRadarChart: null,

		//helper for popovers
		_oPopovers: null,

		//helper class for table usage
		_oTableUtil: null,

		_formatter: formatter,

		_oRiskInMISSolutionUtil: null,

		_mAuth: null, // cache authentication to survive rebinding of scorecard

		_oMainScrollContainer: null,

		_oRisksTable: null,
		_oRiskMapChart: null,
		_oRiskSSUChart: null,
		_oRiskTRMChart: null,
		_oRiskBIChart: null,
		_oRiskMapChartTemplate: null,
		_oRiskSSUChartTemplate: null,
		_oRiskTRMChartTemplate: null,
		_oTRMTable: null,
		_oRiskReponseTable: null,
		_oRiskMonetaryChart: null,
		_oRiskNonMonetaryChart: null,

		//Request Handler objet initialization for A2A Org Chart View
		mRequestHandles: {},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			this.aGlobalFilterProps = ["ChangedAt"];
			this.oAllTileProps = DashboardTileSettings.getTileSettingsForA2ADashboard({
				oThat: this
			});

			this.aAttentionGlobalFilterProps = ["ChangedAt"];
			this.oAllAttentionTileProps = DashboardTileSettings.getTileSettingsForA2AAttentionDashboard({
				oThat: this
			});

			if (MISSolutionController.prototype.onInit) {
				MISSolutionController.prototype.onInit.apply(this, arguments);
			}
			this._setMISSolution(constants.MIS_SOLUTIONS.A2A);

			this._oActionsTable = this.byId("actionsTable");
			this._oIndicatorsTable = this.byId("indicatorsTable");
			this._oFindingsTable = this.byId("assuranceFindingsTable");
			this._oActivitiesTable = this.byId("assuranceActivitiesTable");
			this._oAssuranceActionsTable = this.byId("assuranceActionsTable");
			this._oAssuranceRelationsTable = this.byId("assuranceRelationsTable");

			this._oRiskIssuesTable = this.byId("riskIssuesTable");
			this._oRiskRadarChart = this.byId("riskRadarChart");
			this._oRiskRadarChartTemplate = this._oRiskRadarChart.getBubbles()[0];
			this._oRiskRadarChart.removeBubble(this._oRiskRadarChartTemplate);

			// Risk Issue Response
			this._oRiskIssuesResponseTable = this.byId("riskIssuesResponseTable");
			this._oRiskIssueResponseRadarChart = this.byId("riskIssueResponseRadarChart");
			this._oRiskIssueResponseRadarChartTemplate = this._oRiskIssueResponseRadarChart.getBubbles()[0];
			this._oRiskIssueResponseRadarChart.removeBubble(this._oRiskIssueResponseRadarChartTemplate);

			//Radar chart for tile
			this._oRiskIssueRadarTileChart = this.byId("idRiskIssueRadarChart");
			this._oRiskRadarChartTemplateTile = this._oRiskIssueRadarTileChart.getBubbles()[0];
			this._oRiskIssueRadarTileChart.removeBubble(this._oRiskRadarChartTemplateTile);

			this._oRisksTable = this.byId("risksTable");
			this._oRiskMapChart = this.byId("riskMapChart");
			this._oRiskSSUChart = this.byId("riskSSUChart");
			this._oRiskBIChart = this.byId("riskBIChart");
			this._oRiskTRMChart = this.byId("riskTRMChart");
			this._oRiskMapChartTemplate = this._oRiskMapChart.getItems()[0];
			this._oRiskSSUChartTemplate = this._oRiskSSUChart.getSSUitems()[0];
			this._oRiskBIChartTemplate = this._oRiskBIChart.getSSUitems()[0];
			this._oRiskTRMChartTemplate = this._oRiskTRMChart.getTRMitems()[0];
			//Trm Chart
			this._oTaskRiskMatrixChart = this.byId("idTaskRiskMatrixChart");
			this._oTaskRiskMatrixChartTemplateTile = this._oTaskRiskMatrixChart.getTRMitems()[0];

			//A2A Dashboard Risk Response Chart
			this._oRiskResponseMatrixChartA2A = this.byId("idRiskResponseMatrixChart");
			this._oRiskResponseMatrixChartA2ATemplateTile = this._oRiskResponseMatrixChartA2A.getItems()[0];

			//Risk Response Matrix Chart
			this._oRiskResponseMatrixTable = this.byId("riskResponseMatrixTable");
			this._oRiskResponseMatrixChart = this.byId("riskResponseMatrixChart");
			this.__oRiskResponseMatrixChartTemplate = this._oRiskResponseMatrixChart.getItems()[0];
			//riskIssueActions
			this._oRiskIssueActionsTable = this.byId("riskIssueActionsTable");
			this._oRiskActionsRadarChart = this.byId("riskActionsRadarChart");
			this._oRiskActionsRadarChartTemplate = this._oRiskActionsRadarChart.getBubbles()[0];
			this._oRiskActionsRadarChart.removeBubble(this._oRiskActionsRadarChartTemplate);

			//RiskIssueAssurance
			this._oRiskIssueAssuTable = this.byId("riskIssueAssuTable");
			this._oRiskAssuRadarChart = this.byId("riskAssuRadarChart");
			this._oRiskAssuRadarChartTemplate = this._oRiskAssuRadarChart.getBubbles()[0];
			this._oRiskAssuRadarChart.removeBubble(this._oRiskAssuRadarChartTemplate);

			this._oRiskMonetaryChart = this.byId("riskMapChartMonetary");
			this._oRiskNonMonetaryChart = this.byId("riskMapChartNonMon");

			this._oRiskPublishingTable = this.byId("riskPublishingTable");
			//Risk Response
			this._oRiskResponseTable = this.byId("riskResponseTable");
			//Task Risk Management
			this._oTRMTable = this.byId("trmTable");
			this._oTRMActionTable = this.byId("taskRiskActionsTable");

			// A2A Full Dashboard Global filter button
			this._oGlobalFilterButton = this.byId("idGlobalFilter");

			// A2A Full Dashboard Chart Tiles
			this._oRiskTile = this.byId("idRiskTile");
			this._oRiskIssueTile = this.byId("idRiskIssueTile");
			this._oTaskRiskTile = this.byId("idTaskRiskTile");
			this._oAssuranceActivityTile = this.byId("idAssuranceActivityTile");
			this._oAssuranceFindingTile = this.byId("idAssuranceFindingTile");
			this._oAssuranceClosureTile = this.byId("idAssuranceClosureTile");
			this._oAssuranceActionTile = this.byId("idAssuranceActionTile");
			this._oActionTile = this.byId("idActionTile");
			this._oTaskFromActionTile = this.byId("idTaskFromActionTile");

			this._oRiskMapChartTile = this.byId("idRiskMapCombinedChart");
			this._oRiskMapChartTileTemplate = this._oRiskMapChartTile.getItems()[0];
			this._oRiskMonetaryChartTile = this.byId("idRiskMapMonetaryChart");
			this._oRiskNonMonetaryChartTile = this.byId("idRiskMapNonMonetaryChart");
			this._oRiskSSUChartTile = this.byId("idRiskSSUChart");
			this._oRiskSSUChartTileTemplate = this._oRiskSSUChartTile.getSSUitems()[0];
			this._oRiskBIChartTile = this.byId("idRiskBIChart");
			this._oRiskBIChartTileTemplate = this._oRiskBIChartTile.getSSUitems()[0];

			this._oIndicatorTile = this.byId("idIndicatorTile");
			this._oIndicatorListTile = this.byId("indicatorsFocusTile");
			this._oIndicatorListTile.setPressEnabled(false);

			// A2A Full Dashboard Tile Graphs
			this._oRiskGraph = this.byId("idRiskChart");
			this._oRiskIssueGraph = this.byId("idRiskIssueChart");
			this._oTaskRiskGraph = this.byId("idTaskRiskChart");
			this._oAssuranceActivityGraph = this.byId("idAssuranceActivityChart");
			this._oAssuranceFindingGraph = this.byId("idAssuranceFindingChart");
			this._oAssuranceClosureGraph = this.byId("idAssuranceClosureChart");
			this._oAssuranceActionGraph = this.byId("idAssuranceActionChart");
			this._oActionGraph = this.byId("idActionChart");
			this._oTaskFromActionGraph = this.byId("idTaskFromActionChart");
			this._oIndicatorGraph = this.byId("idIndicatorChart");
			this._oIndicatorOutcomeGraph = this.byId("idIndChart");

			// A2A Attention Dashboard Global filter button
			this._oAttentionGlobalFilterButton = this.byId("idAttentionGlobalFilter");

			// A2A Attention Dashboard Chart Tiles
			this._oRedOrangeSSURiskTile = this.byId("idRedOrangeSSURiskTile");
			this._oRedOrangeBIRiskTile = this.byId("idRedOrangeBIRiskTile");
			this._oRiskWithOverdueActionsTile = this.byId("idRiskWithOverdueActionsTile");
			this._oRiskIssueWithOverdueActionsTile = this.byId("idRiskIssueWithOverdueActionsTile");
			this._oActivityOverdueTile = this.byId("idActivityOverdueTile");
			this._oRedAndYellowFindingTile = this.byId("idRedAndYellowFindingTile");

			// A2A Attention Dashboard Tile Graphs
			this._oRedOrangeSSURiskGraph = this.byId("idRedOrangeSSURiskChart");
			this._oRedOrangeBIRiskGraph = this.byId("idRedOrangeBIRiskChart");
			this._oRiskWithOverdueActionsGraph = this.byId("idRiskWithOverdueActionsChart");
			this._oRiskIssueWithOverdueActionsGraph = this.byId("idRiskIssueWithOverdueActionsChart");
			this._oActivityOverdueGraph = this.byId("idActivityOverdueChart");
			this._oRedAndYellowFindingGraph = this.byId("idRedAndYellowFindingChart");

			//Indicator Outcome Chart tile
			this._oIndicatorOutcomeTile = this.byId("idIndOutcomeTile");


			this._aChartFilter = [];
			this._aChartIssueFilter = [];
			this._oMeetingsTable = this.byId("meetingsTable");

			this._oTextObjectUtil = new TextObjectUtil();
			this._oTextObjectBindingHelper = new TextObjectBindingHelper();

			this._oRiskInMISSolutionUtil = new RiskInMISSolutionUtil().setControllerDelegate(this);
			this._oRiskInMISSolutionUtil.initializeRiskControls();

			this._createdChartOneEntries = {};

			this._viewId = this.getView().getId();
			this._oMainScrollContainer = this.byId("mainScrollContainer");

			this.byId("overview").setRouter(this.getRouter());
			this.byId("strategicPillars").setRouter(this.getRouter());
			this.byId("indicatorDashboard").setRouter(this.getRouter());
			this.byId("historicalReports").setRouter(this.getRouter());
			this.byId("liveReports").setRouter(this.getRouter());
			this.byId("riskLiveReports").setRouter(this.getRouter());
			this.byId("actionLiveReports").setRouter(this.getRouter());

			let oOwnerComponent = this.getOwnerComponent();
			if (!oOwnerComponent) {
				//save
				Log.error("OwnerComponent not accessible", "", "A2AMain.controller");
				return;
			}

			let oi18nModel = this.getOwnerComponent().getModel("i18n");

			// A2A Attention Dashboard viewModel properties
			this._oViewModel.setProperty("/bRedOrangeSSURiskFilterIconChanged", "0");
			this._oViewModel.setProperty("/bRedOrangeBIRiskFilterIconChanged", "0");
			this._oViewModel.setProperty("/bRiskWithOverdueActionsFilterIconChanged", "0");
			this._oViewModel.setProperty("/bRiskIssueWithOverdueActionsFilterIconChanged", "0");
			this._oViewModel.setProperty("/bActivityOverdueFilterIconChanged", "0");
			this._oViewModel.setProperty("/bRedAndYellowFindingFilterIconChanged", "0");

			this._oViewModel.setProperty("/bRedOrangeSSURiskFilterApplied", "0");
			this._oViewModel.setProperty("/bRedOrangeBIRiskFilterApplied", "0");
			this._oViewModel.setProperty("/bRiskWithOverdueActionsFilterApplied", "0");
			this._oViewModel.setProperty("/bRiskIssueWithOverdueActionsFilterApplied", "0");
			this._oViewModel.setProperty("/bActivityOverdueFilterApplied", "0");
			this._oViewModel.setProperty("/bRedAndYellowFindingFilterApplied", "0");

			this._oViewModel.setProperty("/sRedOrangeSSURiskTileFilterTooltip", "");
			this._oViewModel.setProperty("/sRedOrangeRiskTileFilterTooltip", "");
			this._oViewModel.setProperty("/sRiskWithOverdueActionsTileFilterTooltip", "");
			this._oViewModel.setProperty("/sRiskIssueWithOverdueActionsTileFilterTooltip", "");
			this._oViewModel.setProperty("/sActivityOverdueTileFilterTooltip", "");
			this._oViewModel.setProperty("/sRedAndYellowFindingTileFilterTooltip", "");

			this._oViewModel.setProperty("/bRedOrangeSSURiskTileVisible", "1");
			this._oViewModel.setProperty("/bRedOrangeBIRiskTileVisible", "1");
			this._oViewModel.setProperty("/bRiskWithOverdueActionsTileVisible", "1");
			this._oViewModel.setProperty("/bRiskIssueWithOverdueActionsTileVisible", "1");
			this._oViewModel.setProperty("/bActivityOverdueTileVisible", "1");
			this._oViewModel.setProperty("/bRedAndYellowFindingTileVisible", "1");

			this._oViewModel.setProperty("/bAttentionGlobalFilterBtnPressed", false);
			this._oViewModel.setProperty("/aAttentionGlobalFilters", []);

			this._oViewModel.setProperty("/aRedOrangeSSURiskFilters", []);
			this._oViewModel.setProperty("/aRedOrangeBIRiskFilters", []);
			this._oViewModel.setProperty("/aRiskWithOverdueActionsFilters", []);
			this._oViewModel.setProperty("/aRiskIssueWithOverdueActionsFilters", []);
			this._oViewModel.setProperty("/aActivityOverdueFilters", []);
			this._oViewModel.setProperty("/aRedAndYellowFindingFilters", []);

			this._oViewModel.setProperty("/bAttentionSubLevelBtnPressed", false);
			this._oViewModel.setProperty("/bAttentionMyObjectsPressed", false);
			this._oViewModel.setProperty("/bAttentionExcludeSharingBtnPressed", false);
			this._oViewModel.setProperty("/bAttentionChartViewRefreshBtnVisible", false);

			this._oViewModel.setProperty("/bRedOrangeSSURiskTileRiskTypeDefaultFilterApplied", true);
			this._oViewModel.setProperty("/bRedOrangeBIRiskTileRiskTypeDefaultFilterApplied", true);

			this._oViewModel.setProperty("/aAttentionDashboardNotificationFilters", [{
				text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationNew"),
				key: "NotificationProperties/IsNew",
			}, {
				text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationChanged"),
				key: "NotificationProperties/IsChanged"
			}, {
				text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationNoActions"),
				key: "NotificationProperties/IsWithoutAction"
			}, {
				text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationNoNotification"),
				key: "NotificationProperties/IsOnGoing"
			}, {
				text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationWithOverdueActions"),
				key: "NotificationProperties/IsWithOverdueAction"
			}, {
				text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationWithoutOverdueActions"),
				key: "NotificationProperties/IsWithoutOverdueAction"
			}]);

			// A2A Full Dashboard viewModel properties
			this._oViewModel.setProperty("/bRiskFilterIconChanged", "0");
			this._oViewModel.setProperty("/bRiskIssueFilterIconChanged", "0");
			this._oViewModel.setProperty("/bTaskRiskFilterIconChanged", "0");
			this._oViewModel.setProperty("/bAssuranceActivityFilterIconChanged", "0");
			this._oViewModel.setProperty("/bAssuranceFindingFilterIconChanged", "0");
			this._oViewModel.setProperty("/bAssuranceClosureFilterIconChanged", "0");
			this._oViewModel.setProperty("/bAssuranceActionFilterIconChanged", "0");
			this._oViewModel.setProperty("/bActionFilterIconChanged", "0");
			this._oViewModel.setProperty("/bTaskFromActionFilterIconChanged", "0");

			this._oViewModel.setProperty("/bRiskFilterApplied", "0");
			this._oViewModel.setProperty("/bRiskIssueFilterApplied", "0");
			this._oViewModel.setProperty("/bTaskRiskFilterApplied", "0");
			this._oViewModel.setProperty("/bAssuranceActivityFilterApplied", "0");
			this._oViewModel.setProperty("/bAssuranceFindingFilterApplied", "0");
			this._oViewModel.setProperty("/bAssuranceClosureFilterApplied", "0");
			this._oViewModel.setProperty("/bAssuranceActionFilterApplied", "0");
			this._oViewModel.setProperty("/bActionFilterApplied", "0");
			this._oViewModel.setProperty("/bTaskFromActionFilterApplied", "0");

			this._oViewModel.setProperty("/sRiskTileFilterTooltip", "");
			this._oViewModel.setProperty("/sRiskIssueTileFilterTooltip", "");
			this._oViewModel.setProperty("/sTaskRiskTileFilterTooltip", "");
			this._oViewModel.setProperty("/sAssuranceActivityTileFilterTooltip", "");
			this._oViewModel.setProperty("/sAssuranceFindingTileFilterTooltip", "");
			this._oViewModel.setProperty("/sAssuranceClosureTileFilterTooltip", "");
			this._oViewModel.setProperty("/sAssuranceActionTileFilterTooltip", "");
			this._oViewModel.setProperty("/sActionTileFilterTooltip", "");
			this._oViewModel.setProperty("/sTaskFromActionTileFilterTooltip", "");

			this._oViewModel.setProperty("/bRiskTileVisible", "1");
			this._oViewModel.setProperty("/bRiskIssueTileVisible", "1");
			this._oViewModel.setProperty("/bTaskRiskTileVisible", "1");
			this._oViewModel.setProperty("/bAssuranceActivityTileVisible", "1");
			this._oViewModel.setProperty("/bAssuranceFindingTileVisible", "1");
			this._oViewModel.setProperty("/bAssuranceClosureTileVisible", "1");
			this._oViewModel.setProperty("/bAssuranceActionTileVisible", "1");
			this._oViewModel.setProperty("/bActionTileVisible", "1");
			this._oViewModel.setProperty("/bTaskFromActionTileVisible", "1");

			this._oViewModel.setProperty("/ChangedAt", "");
			this._oViewModel.setProperty("/bGlobalFilterBtnPressed", false);
			this._oViewModel.setProperty("/aGlobalFilters", []);

			this._oViewModel.setProperty("/aRiskFilters", []);
			this._oViewModel.setProperty("/aRiskIssueFilters", []);
			this._oViewModel.setProperty("/aTaskRiskFilters", []);
			this._oViewModel.setProperty("/aAssuranceActivityFilters", []);
			this._oViewModel.setProperty("/aAssuranceFindingFilters", []);
			this._oViewModel.setProperty("/aAssuranceClosureFilters", []);
			this._oViewModel.setProperty("/aAssuranceActionFilters", []);
			this._oViewModel.setProperty("/aActionFilters", []);
			this._oViewModel.setProperty("/aTaskFromActionFilters", []);

			this.sLastChangedTooltipString = oi18nModel.getResourceBundle().getText("generalLastChangedLabelText");


			this._oViewModel.setProperty("/bEditMode", false);
			this._oViewModel.setProperty("/bSubLevelBtnPressed", false);
			this._oViewModel.setProperty("/bHideRiskChartsPressed", false);
			this._oViewModel.setProperty("/bHideRiskCharts", true);
			this._oViewModel.setProperty("/bExcludeSharingBtnPressed", false);
			this._oViewModel.setProperty("/bChartViewRefreshBtnVisible", false);
			this._oViewModel.setProperty("/bSSURiskChartVisible", false);
			this._oViewModel.setProperty("/bBIRiskChartVisible", false);
			this._oViewModel.setProperty("/bRRMChartVisible", false);
			this._oViewModel.setProperty("/bRiskMapChartVisible", false);
			this._oViewModel.setProperty("/bRadarChartVisible", false);
			this._oViewModel.setProperty("/bTrmChartVisible", false);
			this._oViewModel.setProperty("/bIndicatorListVisible", false);

			// to hide all charts
			this._oViewModel.setProperty("/bshowRiskChart", true);
			this._oViewModel.setProperty("/bshowRiskActionsChart", true);
			this._oViewModel.setProperty("/bshowAssuranceChart", true);
			this._oViewModel.setProperty("/bshowRiskIssueChart", true);
			this._oViewModel.setProperty("/bshowRiskIssueActionsChart", true);
			this._oViewModel.setProperty("/bshowIssueAssChart", true);
			this._oViewModel.setProperty("/bshowTrmChart", true);
			this._oViewModel.setProperty("/bshowTrmActionChart", true);
			this._oViewModel.setProperty("/bshowResponseChart", true);
			this._oViewModel.setProperty("/bshowIssueResponseChart", true);
			this._oViewModel.setProperty("/bshowRiskResponseMatrixChart", true);

			this._oViewModel.setProperty("/sMyIndicatorListTableActionIcon", "sap-icon://edit");
			this._oViewModel.setProperty("/bShowDeleteIndOnIndicatorkList", false);
			this._oViewModel.setProperty("/sMyIndicatorListTableActionKey", "delete");
			this._oViewModel.setProperty("/bAddNewIndicatorButton", true);
			this._oViewModel.setProperty("/bMyIndicatorListItemLink", true);

			this._oViewModel.setProperty("/bShowMenuButton", true);
			this._oViewModel.setProperty("/bShowFocusTile", false);
			this._oViewModel.setProperty("/bRefreshable", false);
			this._oViewModel.setProperty("/sSelectedTextObject", constants.TEXT_OBJECT_TYPES.RISK);
			this._oViewModel.setProperty("/focusTileTextObjects", [{
				text: oi18nModel.getResourceBundle().getText("riskTabTitle"),
				key: constants.TEXT_OBJECT_TYPES.RISK
			}, {
				text: oi18nModel.getResourceBundle().getText("generalExportRiskIssuesTabText"),
				key: constants.TEXT_OBJECT_TYPES.RISKISSUE
			}, {
				text: oi18nModel.getResourceBundle().getText("generalExportTaskRisksTabText"),
				key: constants.TEXT_OBJECT_TYPES.TRMRISK
			}, {
				text: oi18nModel.getResourceBundle().getText("indicatorIndFilterBarHeader"),
				key: constants.TEXT_OBJECT_TYPES.INDICATOR
			}, {
				text: oi18nModel.getResourceBundle().getText("riskActionsTabSubTitle"),
				key: constants.TEXT_OBJECT_TYPES.ACTION
			}, {
				text: oi18nModel.getResourceBundle().getText("riskAssuranceTabSubTitle"),
				key: constants.TEXT_OBJECT_TYPES.ACTIVITY
			}, {
				text: oi18nModel.getResourceBundle().getText("generalExportFindingTabText"),
				key: constants.TEXT_OBJECT_TYPES.FINDING
			}]);

			this._oViewModel.setProperty("/aRiskHTMLExportItems", [{
				text: oi18nModel.getResourceBundle().getText("RiskExportItem1"),
				key: constants.EXPORT_HTML_IDENTIFER.ALL
			}, {
				text: oi18nModel.getResourceBundle().getText("RiskExportItem2"),
				key: constants.EXPORT_HTML_IDENTIFER.COM
			}, {
				text: oi18nModel.getResourceBundle().getText("RiskExportItem3"),
				key: constants.EXPORT_HTML_IDENTIFER.MON
			}, {
				text: oi18nModel.getResourceBundle().getText("RiskExportItem4"),
				key: constants.EXPORT_HTML_IDENTIFER.NONMON
			}, {
				text: oi18nModel.getResourceBundle().getText("RiskExportItem5"),
				key: constants.EXPORT_HTML_IDENTIFER.SSU
			}, {
				text: oi18nModel.getResourceBundle().getText("RiskExportItem6"),
				key: constants.EXPORT_HTML_IDENTIFER.BI
			}]);

			this._oViewModel.setProperty("/aRiskIssueHTMLExportItems", [{
				text: oi18nModel.getResourceBundle().getText("RiskIssueExportItem1"),
				key: constants.EXPORT_HTML_IDENTIFER.ALL
			}, {
				text: oi18nModel.getResourceBundle().getText("RiskIssueExportItem2"),
				key: constants.EXPORT_HTML_IDENTIFER.RADAR
			}]);

			this._oViewModel.setProperty("/aRiskResponseHTMLExportItems", [{
				text: oi18nModel.getResourceBundle().getText("RiskResponseExportItem1"),
				key: constants.EXPORT_HTML_IDENTIFER.ALL
			}, {
				text: oi18nModel.getResourceBundle().getText("RiskResponseExportItem2"),
				key: constants.EXPORT_HTML_IDENTIFER.RESPONSE
			}]);

			this._oViewModel.setProperty("/aTaskRiskHTMLExportItems", [{
				text: oi18nModel.getResourceBundle().getText("TaskRiskExportItem1"),
				key: constants.EXPORT_HTML_IDENTIFER.ALL
			}, {
				text: oi18nModel.getResourceBundle().getText("TaskRiskExportItem2"),
				key: constants.EXPORT_HTML_IDENTIFER.TASKRISK
			}]);
			this._oViewModel.setProperty("/aRiskTrends", [{
				text: constants.RISK_TRENDS.MISSING,
				key: " ",
			}, {
				text: constants.RISK_TRENDS.NEUTRAL,
				key: "1"
			}, {
				text: constants.RISK_TRENDS.BETTER,
				key: "2"
			}, {
				text: constants.RISK_TRENDS.WORSE,
				key: "3"
			}]);



			this._bEnableCards = location.search.indexOf("mis-cards=true") > -1;
			this._oViewModel.setProperty("/bEnableCards", this._bEnableCards);
			//Using event bus for Indicator setup functionality
			let oEventBus = this.getOwnerComponent().getEventBus();
			oEventBus.subscribe("onIndicatorTileload", "MyEvent", this._loadIndicatorTileGraph, this);
			//for refresh button in Indicator outcome list
			sap.ui.getCore().getEventBus().subscribe("onLoadIndicatorOutcomeChart", "refreshEvent", this._loadIndicatorOutcomeTileGraph, this);

			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_A2A_MAIN,
				this._onNavigatedToA2A, this);


			/*this.getView().byId("idDashboardFilter").attachEvent("press", function(oEvent) {
				oEvent.stopPropagation();
			});*/

		},

		_setLastChangedFilterKeys: function(iMonth) {
			let date = new Date();
			// accessing current month of the date
			let currentMonth = date.getMonth();
			// subtracting required number of months
			date.setMonth(currentMonth - iMonth);
			return date;
		},

		onAfterRendering: function() {
			this._restoreScrollPosition(this._oMainScrollContainer);
		},

		onOrgUnitChanged: function(sOrgUnitID, sPeriodID) {
			// Bind OrgUnitDefaults to a context under a different model name
			const oView = this.getView();
			if (!oView.getModel("orgDefaults")) {
				const oOrgDefaultsModel = oView.getModel();
				oView.setModel(oOrgDefaultsModel, "orgDefaults");
			}


			const sPath = "/OrgUnitOptionsSet(MISSolutionID='" + this._sMISSolutionID + "',OrgID='" + sOrgUnitID + "')";

			oView.bindObject({
				path: sPath,
				model: "orgDefaults"
			});
			oView.getModel("orgDefaults").read(sPath, {
				success: function(mData) {
					this._oViewModel.setProperty(
						"/sSelectedRiskShare",
						mData.DisplayTotalIndicator ? constants.RISK_SHARE.TOTAL_SHARE_ID : constants
						.RISK_SHARE.EQUINOR_SHARE_ID
					);
					this._oViewModel.setProperty("/RiskMapSetting", mData.RiskMapSetting);
				}.bind(this)
			});

			this.byId("overview").setRefreshable(false);
			this.byId("strategicPillars").setRefreshable(false);
		},

		/**
		 * Gets called on when the browser was navigated to A2A solution.
		 * Bind the view to the given period and orgUnitID.
		 * Select the correct tab of the 2nd level navigation based on url query param.
		 * @param  {object} oEvent event params
		 */
		_onNavigatedToA2A: function(oEvent) {
			//remember the last scroll position before a rerender happens
			this._rememberScrollPosition(this._oMainScrollContainer);
			this._oNavigationQuery = oEvent.getParameter("query");
			// if (oEvent.getParameter("query")) {
			// 	this._getCurrentTable(oEvent.getParameter("query").tab);
			// }
			this._oViewModel.setProperty("/sOrgID", oEvent.getParameter("orgUnitID"));
			this._navigatedToMISSolution(oEvent.getParameters(), function(sOrgUnitID, sPeriodID, bOrgOrPeriodChanged) {
				//bOrgOrPeriodChanged is true when the orgID or periodID changed

				const bTabChanged = this._selectTab();

				if (!this._oNavigationQuery || (bTabChanged && !bOrgOrPeriodChanged)) {
					// a navigation was triggered so wait for the next call to this function
					if (this._oNavigationQuery.tab === "Overview" && this._oNavigationQuery.subTab === "Perspectives") {
						this._bindScoreCard(sOrgUnitID, sPeriodID, false).then(function() {
							this.byId("overview").setActive(true);
						}.bind(this));
					}
					if (this._oNavigationQuery.tab === "Overview" && this._oNavigationQuery.subTab === "StrategicPillars") {
						this._bindScoreCardStrategicPillars(sOrgUnitID, sPeriodID, false).then(function() {
							this.byId("strategicPillars").setActive(true);
						}.bind(this));
					}
					return;
				}
				this._oViewModel.setProperty("/bIndOutcomeChartVisible", true);
				if (sPeriodID === constants.PERIODS.FUTURE_ID) {
					this._oViewModel.setProperty("/bIndDashboardPerfTab", false);
				} else {
					this._oViewModel.setProperty("/bIndDashboardPerfTab", true);
				}
				const sTab = this._oNavigationQuery.tab;
				const sSubTab = this._oNavigationQuery.subTab;
				const sVeiwTab = this._oNavigationQuery.view;

				const bOrgUnitOnly = this._oNavigationQuery.orgUnitOnly === undefined ? 'OAL' : this._oNavigationQuery.orgUnitOnly === "true";

				const bClosedActionsOnly = this._oNavigationQuery.closedActionsOnly === undefined ? false : this._oNavigationQuery.closedActionsOnly ===
					"true";

				if (sPeriodID === constants.PERIODS.FUTURE_ID || sPeriodID === constants.PERIODS.CURRENT_ID) {
					this._oViewModel.setProperty("/bVisibleChartView", true);
					this._oViewModel.setProperty("/bVisibleAssuranceLiveReports", true);
					this._oViewModel.setProperty("/bIndOutcomeChartVisible", false);
					this._oViewModel.setProperty("/bVisibleRiskLiveReports", true);
					this._oViewModel.setProperty("/bVisibleActionLiveReports", true);
					this._oViewModel.setProperty("/bVisibleAssuranceHistoricalReports", sPeriodID === constants.PERIODS.CURRENT_ID);
				} else {
					this._oViewModel.setProperty("/bVisibleAssuranceHistoricalReports", false);
					this._oViewModel.setProperty("/bVisibleChartView", false);
					this._oViewModel.setProperty("/bVisibleAssuranceLiveReports", false);
					this._oViewModel.setProperty("/bVisibleRiskLiveReports", false);
					this._oViewModel.setProperty("/bVisibleActionLiveReports", false);
				}
				//Show Indicator tile only for current period

				if (bOrgOrPeriodChanged) {
					this._unbindTextObjectTable(this._oIndicatorsTable);
					this._unbindTextObjectTable(this._oActionsTable);
					this._unbindTextObjectTable(this._oRiskIssuesTable);
					this._unbindTextObjectTable(this._oRiskIssueActionsTable);
					this._unbindTextObjectTable(this._oMeetingsTable);
					this._unbindTextObjectTable(this._oRiskPublishingTable);
					this._unbindTextObjectTable(this._oFindingsTable);
					this._unbindTextObjectTable(this._oActivitiesTable);
					this._unbindTextObjectTable(this._oAssuranceActionsTable);
					this._unbindTextObjectTable(this._oRiskIssueAssuTable);
					this._unbindTextObjectTable(this._oAssuranceRelationsTable);
					this._unbindTextObjectTable(this._oTRMTable);
					this._unbindTextObjectTable(this._oTRMActionTable);
					this._unbindTextObjectTable(this._oRiskResponseTable);
					this._unbindTextObjectTable(this._oRiskIssuesResponseTable);
					//unbind chart tiles on period change
					this._unbindCharts(this._oRiskTile);
					this._unbindCharts(this._oRiskIssueTile);
					this._unbindCharts(this._oTaskRiskTile);
					this._unbindCharts(this._oAssuranceActivityTile);
					this._unbindCharts(this._oAssuranceFindingTile);
					this._unbindCharts(this._oAssuranceClosureTile);
					this._unbindCharts(this._oAssuranceActionTile);
					this._unbindCharts(this._oActionTile);
					this._unbindCharts(this._oTaskFromActionTile);
					this._unbindCharts(this._oIndicatorTile);
					this._unbindCharts(this._oIndicatorOutcomeTile);

					this._unbindCharts(this._oRedOrangeSSURiskTile);
					this._unbindCharts(this._oRedOrangeBIRiskTile);
					this._unbindCharts(this._oRiskWithOverdueActionsTile);
					this._unbindCharts(this._oRiskIssueWithOverdueActionsTile);
					this._unbindCharts(this._oActivityOverdueTile);
					this._unbindCharts(this._oRedAndYellowFindingTile);

					this._oRiskInMISSolutionUtil.unbind();
					this._bInidcatorDashboardCahched = false;
					this._bAssuHistoricalReportsCahched = false;
					this._bAssuLiveReportsCahched = false;
					this._bRiskLiveReportsCahched = false;
					this._bActionLiveReportsCached = false;
				} else if (this._bScorecardCached && sTab === "Overview" && sSubTab === "Perspectives" && !this._oNavigationQuery
					.newIndicator) {
					// Returning to already loaded Perspectives overview
					this.byId("overview").setRefreshable(true);
					return;
				} else if (this._bScorecardSPCached && sTab === "Overview" && sSubTab === "StrategicPillars" && !this._oNavigationQuery
					.newIndicator) {
					// Returning to already loaded Strategic Pillars Overview					
					this.byId("strategicPillars").setRefreshable(true);
					return;
				} else if (sSubTab === "IndicatorPerformance") {
					if (this._bInidcatorDashboardCahched) {
						this.byId("indicatorDashboard").setRefreshable(true);
						return;
					} else {
						this._bindIndicatorDashboard(sOrgUnitID, sPeriodID).then(function() {
							this.byId("indicatorDashboard").setActive(true);
						}.bind(this));
					}
				} else if (sSubTab === "HistoricalReports") {
					if (this._bAssuHistoricalReportsCahched) {
						const oHistoricalReports = this.byId("historicalReports");
						oHistoricalReports.setRefreshable(true);
						return;
					} else {
						this._bindAssuranceHistoricalReports(sOrgUnitID);
					}

				} else if (sSubTab === "LiveReports") {
					if (this._bAssuLiveReportsCahched) {
						const oLiveReports = this.byId("liveReports");
						oLiveReports.setRefreshable(true);
						return;
					} else {
						this._bindAssuranceLiveReports(sOrgUnitID, sPeriodID);
					}

				} else if (sSubTab === "RiskLiveReports") {
					if (this._bRiskLiveReportsCahched) {
						const oRiskLiveReports = this.byId("riskLiveReports");
						oRiskLiveReports.setRefreshable(true);
						return;
					} else {
						this._bindRiskLiveReports(sOrgUnitID, sPeriodID);
					}

				} else if (sSubTab === "ActionLiveReports") {
					if (this._bActionLiveReportsCached) {
						const oActionLiveReports = this.byId("actionLiveReports");
						oActionLiveReports.setRefreshable(true);
						return;
					} else {
						this._bindActionLiveReports(sOrgUnitID, sPeriodID);
					}
				}

				if (this._oNavigationQuery.tab === "Overview" && this._oNavigationQuery.subTab === "StrategicPillars") {

					this._bindScoreCardStrategicPillars(sOrgUnitID, sPeriodID, true).then(function(mAuth) {
						this._bindClosedObjects(sVeiwTab, bClosedActionsOnly);
						this._bindOrgUnitOnly(sSubTab, bOrgUnitOnly);
						this._bindAvailableLists(bOrgUnitOnly);
						this._bindControls(sOrgUnitID, sPeriodID, sTab, sSubTab, sVeiwTab, mAuth, bOrgUnitOnly, bClosedActionsOnly);

						//In case we called strategic pillar overview with param newIndicator
						if (this._oNavigationQuery.newIndicator) {
							this._bFromStrategicPillar = true;

							this.onCreateNewIndicator();
						}
					}.bind(this));

				} else {
					this._bindScoreCard(sOrgUnitID, sPeriodID, true).then(function(mAuth) {
						this._bindClosedObjects(sVeiwTab, bClosedActionsOnly);
						this._bindOrgUnitOnly(sSubTab, bOrgUnitOnly);
						this._bindAvailableLists(bOrgUnitOnly);
						this._bindControls(sOrgUnitID, sPeriodID, sTab, sSubTab, sVeiwTab, mAuth, bOrgUnitOnly, bClosedActionsOnly);

						//In case we called perspective overview with param newIndicator
						if (this._oNavigationQuery.newIndicator) {
							this._bFromOverview = true;

							this.onCreateNewIndicator();
						}
					}.bind(this));
				}


			}.bind(this));

			//Set the model for Own Activity Only filter in Assurance Finding tile			
			let aOwnActivityOnlyListItem = [{
				text: this.getModel("i18n").getResourceBundle().getText("OwnActivityOnlyFilterItemText"),
				key: this._oViewModel.getProperty("/sOrgID"),
				selected: false
			}];
			this._oViewModel.setProperty("/aOwnActivityOnlyFilterItem", aOwnActivityOnlyListItem);
		},

		_bindClosedObjects: function(sVeiwTab, bClosedActionsOnly) {
			switch (sVeiwTab) {
				case constants.TEXT_OBJECT_TYPES.RISK:
					this._oViewModel.setProperty("/bRiskResponseClosedObjects", bClosedActionsOnly);
					break;
				case constants.TEXT_OBJECT_TYPES.RISKISSUE:
					this._oViewModel.setProperty("/bRiskIssueResponseClosedObjects", bClosedActionsOnly);
					break;
				case constants.TEXT_OBJECT_TYPES.RISKRESPONSEMATRIX:
					this._oViewModel.setProperty("/bRiskResponseMatrixClosedObjects", bClosedActionsOnly);
					break;
			}
		},

		_bindOrgUnitOnly: function(sSubTab, bOrgUnitOnly) {
			switch (sSubTab) {
				case "Actions":
					this._oViewModel.setProperty("/bActionsOrgUnitFilterActive", bOrgUnitOnly);
					break;
				case "Findings":
					this._oViewModel.setProperty("/bFindingsOrgUnitFilterActive", bOrgUnitOnly);
					break;
			}
		},

		_bindAvailableLists: function(bOrgUnitOnly) {
			switch (bOrgUnitOnly) {
				case true:
					this._oViewModel.setProperty("/sFindingsAvailableListsSelectedFilterKey", "OrgUnitOnly");
					break;
				case "OAL":
					this._oViewModel.setProperty("/sFindingsAvailableListsSelectedFilterKey", "OwnActivityOnly");
					break;
				case false:
					this._oViewModel.setProperty("/sFindingsAvailableListsSelectedFilterKey", "FullList");
					break;
			}
			let oi18nModel = this.getModel("i18n");
			let bAvailableListFilterItems = [{
				text: oi18nModel.getResourceBundle().getText("ListsOrgUnitOnlyItemText"),
				key: oi18nModel.getResourceBundle().getText("ListsOrgUnitOnlyItemKey"),
				selected: bOrgUnitOnly
			}, {
				text: oi18nModel.getResourceBundle().getText("ListOwnActivityOnlyItemText"),
				key: oi18nModel.getResourceBundle().getText("ListOwnActivityOnlyItemKey"),
				selected: bOrgUnitOnly === "OAL" ? true : false
			}, {
				text: oi18nModel.getResourceBundle().getText("ListFullListItemText"),
				key: oi18nModel.getResourceBundle().getText("ListFullListItemKey"),
				selected: bOrgUnitOnly
			}];
			this._oViewModel.setProperty("/bAvailableListFilterItems", bAvailableListFilterItems);
		},


		onPressHideRiskCharts: function(oEvent) {
			//Hide risk map charts
			this._oViewModel.setProperty("/bRadarChartVisible", !oEvent.getSource().getPressed());
			this._oViewModel.setProperty("/bTrmChartVisible", !oEvent.getSource().getPressed());
			this._oViewModel.setProperty("/bRiskMapChartVisible", !oEvent.getSource().getPressed());
			this._oViewModel.setProperty("/bSSURiskChartVisible", !oEvent.getSource().getPressed());
			this._oViewModel.setProperty("/bBIRiskChartVisible", !oEvent.getSource().getPressed());
			this._oViewModel.setProperty("/bRRMChartVisible", !oEvent.getSource().getPressed());
		},

		//chart view sublevel button press event
		onPressSubLevel: function(oEvent) {
			this._oViewModel.setProperty("/bSubLevelBtnPressed", oEvent.getSource().getPressed());
			this._oViewModel.setProperty("/bHideRiskCharts", !oEvent.getSource().getPressed());
			this._oViewModel.setProperty("/bIndicatorListVisible", !oEvent.getSource().getPressed());
			if (!this._oViewModel.getProperty("/bHideRiskChartsPressed")) {
				this._oViewModel.setProperty("/bRiskMapChartVisible", !oEvent.getSource().getPressed());
				this._oViewModel.setProperty("/bSSURiskChartVisible", !oEvent.getSource().getPressed());
				this._oViewModel.setProperty("/bBIRiskChartVisible", !oEvent.getSource().getPressed());
				this._oViewModel.setProperty("/bRRMChartVisible", !oEvent.getSource().getPressed());
				this._oViewModel.setProperty("/bRadarChartVisible", !oEvent.getSource().getPressed());
				this._oViewModel.setProperty("/bTrmChartVisible", !oEvent.getSource().getPressed());
			}
			//Here batch calls are cancelled 
			jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
				oRequestHandle.abort();
			});
			this.mRequestHandles = {};

			this.onRefreshCharts();
			this._loadIndicatorTileGraph();
		},

		//Chart view exclude sharing event
		onPressExcludeSharing: function(oEvent) {
			this._oViewModel.setProperty("/bExcludeSharingBtnPressed", oEvent.getSource().getPressed());
			const bIncludeSubLevel = this._oViewModel.getProperty("/bSubLevelBtnPressed");
			jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
				oRequestHandle.abort();
			});
			this.mRequestHandles = {};

			this.onRefreshCharts();
			this._loadIndicatorTileGraph();
		},

		//Refresh All Charts
		onRefreshCharts: function(excludeSharingBtnPressed) {
			this._oViewModel.setProperty("/bChartViewRefreshBtnVisible", false);
			this._loadRiskTileGraph();
			this._loadRiskIssueTileGraph();
			this._loadTaskRiskTileGraph();
			this._loadAssuranceActivityTileGraph();
			this._loadAssuranceFindingTileGraph();
			this._loadAssuranceClosureTileGraph();
			this._loadAssuranceActionTileGraph();
			this._loadActionTileGraph();
			this._loadTaskFromActionTileGraph();

		},

		loadA2AMonetaryAndNonMonetaryTile: function() {
			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				if (!this._oRiskMapChart.getVisible()) {
					this.loadIndividualRiskMapChart(this._oRiskMonetaryChartTile, "2", false, true);
					this.loadIndividualRiskMapChart(this._oRiskNonMonetaryChartTile, "3", false, false);
					this.byId("idRiskMapNonMonetaryTile").setBusy(false);
					this.byId("idRiskMapMonetaryTile").setBusy(false);
				} else {
					this.loadIndividualRiskMapChart(this._oRiskMapChartTile, "1", false);
					this.byId("idRiskMapCombinedTile").setBusy(false);
				}
			}
		},

		loadIndividualRiskMapChart: function(oChart, chartOption, isInDialog, riskSetting) {
			let aRiskChartId = ["idRiskMapCombinedTile", "idRiskMapMonetaryTile", "idRiskMapNonMonetaryTile"],
				sIdOfChart = aRiskChartId[parseInt(chartOption) - 1],
				oControl = this._oDialog ? this._oDialog : this.byId(sIdOfChart);
			oControl.setBusy(true);
			oChart.setShowReferenceText(isInDialog);
			let mBindingInfo = this._oRisksTable.getRowBindingInfo("items");
			let template = oChart.getItems()[0] || this._oRiskMapChartTileTemplate;
			oChart.removeItem(oChart.getItems()[0]);
			this._oViewModel.setProperty("/sRiskChartMap", chartOption);
			oChart.bindElement({
				path: "/ChartOptionSet(" +
					"MISSolutionID='" + constants.MIS_SOLUTIONS.A2A + "'," +
					"OrgID='" + this.getModel("viewModel").getProperty("/sOrgID") + "'," +
					"PeriodID='" + this.getModel("periodsModel").getProperty("/sSelectedPeriod") + "'," +
					"ChartType='" + constants.CHART_OPTIONS.PLOT + "'" +
					"," + "ChartOptionMap='" + chartOption + "')",
				parameters: {
					batchGroupId: "bg-riskmap-chartoptions"
				},
				events: {
					change: function(oEvent) {
						let oContextBinding = oEvent.getSource();
						oContextBinding.refresh(false);
					}.bind(this)
				}
			});
			this._oRiskInMISSolutionUtil.bindMapChart(oChart,
				template, mBindingInfo ? [] : [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("OrgID", ModelFilterOperator.EQ, this.getModel("viewModel").getProperty("/sOrgID")),
					new ModelFilter("PeriodID", ModelFilterOperator.EQ, this.getModel("periodsModel").getProperty("/sSelectedPeriod"))
				], riskSetting);
			oControl.setBusy(false);
		},

		loadA2ARiskSSUTile: function(oChart) {
			let oControl = this._oDialog ? this._oDialog : this.byId("idRiskSSUTile");
			oControl.setBusy(true);
			let oTemplate = oChart.getSSUitems()[0] || this._oRiskSSUChartTileTemplate;
			oChart.removeSSUitem(oChart.getSSUitems()[0]);
			this._oRiskInMISSolutionUtil.bindSSUChart(
				oChart,
				oTemplate,
				[
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("OrgID", ModelFilterOperator.EQ, this.getModel("viewModel").getProperty("/sOrgID")),
					new ModelFilter("PeriodID", ModelFilterOperator.EQ, this.getModel("periodsModel").getProperty("/sSelectedPeriod"))
				]
			);
			oControl.setBusy(false);
		},

		loadA2ARiskBITile: function(oChart) {
			let oControl = this._oDialog ? this._oDialog : this.byId("idRiskBITile");
			oControl.setBusy(true);
			let oTemplate = oChart.getSSUitems()[0] || this._oRiskBIChartTileTemplate;
			oChart.removeSSUitem(oChart.getSSUitems()[0]);
			this._oRiskInMISSolutionUtil.bindBIChart(
				oChart,
				oTemplate,
				[
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("OrgID", ModelFilterOperator.EQ, this.getModel("viewModel").getProperty("/sOrgID")),
					new ModelFilter("PeriodID", ModelFilterOperator.EQ, this.getModel("periodsModel").getProperty("/sSelectedPeriod"))
				]
			);
			oControl.setBusy(false);
		},

		loadTrmChart: function(oChart) {
			let oControl = this._oDialog ? this._oDialog : this.byId("idTaskRiskMatrixTile");
			oControl.setBusy(true);
			let oTemplate = oChart.getTRMitems()[0] || this._oTaskRiskMatrixChartTemplateTile;
			oChart.removeTRMitem(oChart.getTRMitems()[0]);
			this._oRiskInMISSolutionUtil.bindTRMChart(
				oChart,
				oTemplate,
				[
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("OrgID", ModelFilterOperator.EQ, this.getModel("viewModel").getProperty("/sOrgID")),
					new ModelFilter("PeriodID", ModelFilterOperator.EQ, this.getModel("periodsModel").getProperty("/sSelectedPeriod"))
				]
			);
			oControl.setBusy(false);
		},

		loadRiskResponseChart: function(oChart) {
			let oControl = this._oDialog ? this._oDialog : this.byId("idRiskResponseMatrixTile");
			oControl.setBusy(true);
			let oTemplate = oChart.getItems()[0] || this._oRiskResponseMatrixChartA2ATemplateTile;
			oChart.removeItem(oChart.getItems()[0]);
			this._oRiskInMISSolutionUtil.bindRRMChart(
				oChart,
				oTemplate,
				[
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("OrgID", ModelFilterOperator.EQ, this.getModel("viewModel").getProperty("/sOrgID")),
					new ModelFilter("PeriodID", ModelFilterOperator.EQ, this.getModel("periodsModel").getProperty("/sSelectedPeriod"))
				]
			);
			oControl.setBusy(false);
		},

		loadRiskIssueRadarChart: function(oChart) {
			let oControl = this._oDialog ? this._oDialog : this.byId("idRiskIssueRadarTile");
			oControl.setBusy(true);
			oChart.unbindAggregation("bubbles");
			let oTemplate = oChart.getBubbles()[0] || this._oRiskRadarChartTemplateTile;
			oChart.removeBubble(oChart.getBubbles()[0]);
			oChart.bindElement({
				path: "/ChartOptionSet(" +
					"MISSolutionID='" + constants.MIS_SOLUTIONS.A2A + "'," +
					"OrgID='" + this.getModel("viewModel").getProperty("/sOrgID") + "'," +
					"PeriodID='" + this.getModel("periodsModel").getProperty("/sSelectedPeriod") + "'," +
					"ChartType='" + constants.CHART_OPTIONS.RADAR + "'" +
					"," + "ChartOptionMap='')",
				parameters: {
					batchGroupId: "bg-radar-chartoptions"
				}
			});

			this._bindIssueChart(oChart, [
				new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
				new ModelFilter("OrgID", ModelFilterOperator.EQ, this.getModel("viewModel").getProperty("/sOrgID")),
				new ModelFilter("PeriodID", ModelFilterOperator.EQ, this.getModel("periodsModel").getProperty("/sSelectedPeriod"))
			], "bubbles", oTemplate);
			oControl.setBusy(false);
		},


		/* eslint-disable complexity */
		_bindControls: function(sOrgUnitID, sPeriodID, sTab, sSubTab, sVeiwTab, mAuth, bOrgUnitOnly, bClosedActionsOnly) {
			if (sTab === "Home") {
				this._oViewModel.setProperty("/sMyFocusListTableActionIcon", 'sap-icon://edit');
				this._oViewModel.setProperty("/bShowDeleteIndOnFocusList", false);
				this._oViewModel.setProperty("/sMyFocusListIndicatorKey", 'delete');
				this._oViewModel.setProperty("/bAddNewFocusTextObjectButton", true);
				this._oViewModel.setProperty("/bMyFocusListItemLink", true);

				this._oViewModel.setProperty("/sMyBookmarkListTableActionIcon", 'sap-icon://edit');
				this._oViewModel.setProperty("/bShowDeleteIndOnBookmarkList", false);
				this._oViewModel.setProperty("/sMyBookmarkListIndicatorKey", 'delete');
				this._oViewModel.setProperty("/bAddNewBookmarkTextObjectButton", true);
				this._oViewModel.setProperty("/bMyBookmarkItemLink", true);

				this._oViewModel.setProperty("/sMyFavListTableActionIcon", 'sap-icon://edit');
				this._oViewModel.setProperty("/bShowDeleteIndOnFavList", false);
				this._oViewModel.setProperty("/sMyFavListIndicatorKey", 'delete');
				this.byId("myFocusTile").setPressEnabled(false);
				this.initialiseSAPFioriIcon();
				this.getView().setBusy(false);
				this.loadLinksTile();
				this.loadFavoritesTile();
				this.loadRolesTileData();
				setTimeout(() => {
					this._oViewModel.setProperty("/bShowFocusTile", true);
					this.loadMyFocusTileData();
					this.getView().setBusy(false);
				}, 3000);
			}
			if (sTab === "Overview" || sTab === "Cards") {
				if (sSubTab === "Perspectives") {
					this._bindScoreCard(sOrgUnitID, sPeriodID, false).then(function() {
						this.byId("overview").setActive(true);
					}.bind(this));
				} else if (sSubTab === "StrategicPillars") {
					this._bindScoreCardStrategicPillars(sOrgUnitID, sPeriodID, false).then(function() {
						this.byId("strategicPillars").setActive(true);
					}.bind(this));
				}
			} else if (!this._bInidcatorDashboardCahched && sSubTab === "IndicatorPerformance") {
				this._bindIndicatorDashboard(sOrgUnitID, sPeriodID).then(function() {
					this.byId("indicatorDashboard").setActive(true);
				}.bind(this));
			} else if (!this._bAssuHistoricalReportsCahched && sSubTab === "HistoricalReports") {
				this._chartDialogRefresh();
				this._bindAssuranceHistoricalReports(sOrgUnitID);
			} else if (!this._bAssuLiveReportsCahched && sSubTab === "LiveReports") {
				this._chartDialogRefresh();
				this._bindAssuranceLiveReports(sOrgUnitID, sPeriodID);
			} else if (!this._bRiskLiveReportsCahched && sSubTab === "RiskLiveReports") {
				this._chartDialogRefresh();
				this._bindRiskLiveReports(sOrgUnitID, sPeriodID);
			} else if (!this._bActionLiveReportsCached && sSubTab === "ActionLiveReports") {
				this._chartDialogRefresh();
				this._bindActionLiveReports(sOrgUnitID, sPeriodID);
			}

			if (sTab === constants.ROUTING_ROUTE_NAMES.CHART_VIEW && sSubTab === constants.ROUTING_ROUTE_NAMES.A2A_ATTENTION_DASHBOARD) {
				if (!this.getModel("viewModel").getProperty("/aSSURiskCategory")) {
					this.getModel().read("/LiveReportRiskCategorySet", {
						success: function(oData) {
							this.getModel("viewModel").setProperty("/aSSURiskCategory", oData.results);
						}.bind(this)
					});
				}
				if (!this.getModel("viewModel").getProperty("/aBIRiskCategory")) {
					this.getModel("viewModel").setProperty("/aBIRiskCategory", [{
						RiskCategory: "Business Integrity",
						RiskCategoryID: "2"
					}]);
				}
				// Destroying the dialog (if exists) - Fix when Get Link URL is pasted in the same tab
				this._chartDialogRefresh();
				this.getModel("periodsModel")._changeDisplayedPeriods(constants.TEXT_OBJECT_TYPES.CHART_VIEW,
					sPeriodID);
				let oView = this.getView();
				if (!this.byId("idRedOrangeSSURiskTile").getModel().getProperty("/loadingState")) {
					this._oViewModel.setProperty("/bAttentionChartViewRefreshBtnVisible", true);

				} else {
					// this check is for wheather a user does or does not have authorization for some org unit(i.e 50002784)
					if (oView.getBindingContext()) {
						this._oViewModel.setProperty("/bAttentionViewIncludeSubLevelBtnVisible", true);
						let iQueryPos = location.hash.indexOf("?");
						if (iQueryPos > -1) {
							let sState = URI.parseQuery(location.hash.substr(iQueryPos)).l;
							if (sState) {
								let mState = DashboardLinkUtil.bindFromHashURL(sState, {
									sGlobalFilterString: "",
									sRedOrangeSSURiskTileFilterTooltip: "",
									sRedOrangeBIRiskTileFilterTooltip: "",
									sRiskWithOverdueActionsTileFilterTooltip: "",
									sRiskIssueWithOverdueActionsTileFilterTooltip: "",
									sActivityOverdueTileFilterTooltip: "",
									sRedAndYellowFindingTileFilterTooltip: "",

									bRedOrangeSSURiskFilterIconChanged: "",
									bRedOrangeBIRiskFilterIconChanged: "",
									bRiskWithOverdueActionsFilterIconChanged: "",
									bRiskIssueWithOverdueActionsFilterIconChanged: "",
									bActivityOverdueFilterIconChanged: "",
									bRedAndYellowFindingFilterIconChanged: "",

									bRedOrangeSSURiskFilterApplied: "",
									bRedOrangeBIRiskFilterApplied: "",
									bRiskWithOverdueActionsFilterApplied: "",
									bRiskIssueWithOverdueActionsFilterApplied: "",
									bActivityOverdueFilterApplied: "",
									bRedAndYellowFindingFilterApplied: "",

									bRedOrangeSSURiskTileVisible: "",
									bRedOrangeBIRiskTileVisible: "",
									bRiskWithOverdueActionsTileVisible: "",
									bRiskIssueWithOverdueActionsTileVisible: "",
									bActivityOverdueTileVisible: "",
									bRedAndYellowFindingTileVisible: "",

									comonFilters: [],

									aGlobalFilters: [],

									aRedOrangeSSURiskFilters: [],
									aRedOrangeBIRiskFilters: [],
									aRiskWithOverdueActionsFilters: [],
									aRiskIssueWithOverdueActionsFilters: [],
									aActivityOverdueFilters: [],
									aRedAndYellowFindingFilters: [],
								});
								this._getAttentionFilterFromHashCode(mState);
								this.onRefreshAttentionCharts();
								let aA2ChartAction = location.href.match(/action=showA2ADashboardGraph([^&]*)/);
								if (aA2ChartAction) {
									this._openA2ADashoboardCharts(aA2ChartAction[1]);
									if (!sap.ui.getCore().getConfiguration().getDebug()) {
										this.getRouter().removeHashPart("action");
										this.getRouter().removeHashPart("l");
									}
								}
							} else {
								this.onRefreshAttentionCharts();
							}
						}
					} else {
						this._oViewModel.setProperty("/bRedOrangeSSURisTileVisible", "0");
						this._oViewModel.setProperty("/bRiskWithOverdueActionsTileVisible", "0");
					}
				}
			}

			if (sTab === constants.ROUTING_ROUTE_NAMES.CHART_VIEW && sSubTab === constants.ROUTING_ROUTE_NAMES.A2A_FULL_DASHBOARD) {
				this.getModel("periodsModel")._changeDisplayedPeriods(constants.TEXT_OBJECT_TYPES.CHART_VIEW,
					sPeriodID);
				let oView = this.getView();

				if (!this.byId("idRiskTile").getModel().getProperty("/loadingState")) {
					this._oViewModel.setProperty("/bChartViewRefreshBtnVisible", true);

				} else {
					// this check is for wheather a user does or does not have authorization for some org unit(i.e 50002784)
					if (oView.getBindingContext()) {
						this._oViewModel.setProperty("/bChartViewIncludeSubLevelBtnVisible", true);
						this._oViewModel.setProperty("/bIndicatorTileVisible", sPeriodID === constants.PERIODS.CURRENT_ID);
						let iQueryPos = location.hash.indexOf("?");
						if (iQueryPos > -1) {
							let sState = URI.parseQuery(location.hash.substr(iQueryPos)).l;
							if (sState) {
								let mState = DashboardLinkUtil.bindFromHashURL(sState, {
									sGlobalFilterString: "",
									sRiskTileFilterTooltip: "",
									sRiskIssueTileFilterTooltip: "",
									sTaskRiskTileFilterTooltip: "",
									sAssuranceActivityTileFilterTooltip: "",
									sAssuranceFindingTileFilterTooltip: "",
									sAssuranceClosureTileFilterTooltip: "",
									sAssuranceActionTileFilterTooltip: "",
									sActionTileFilterTooltip: "",
									sTaskFromActionTileFilterTooltip: "",

									bRiskFilterIconChanged: "",
									bRiskIssueFilterIconChanged: "",
									bTaskRiskFilterIconChanged: "",
									bAssuranceActivityFilterIconChanged: "",
									bAssuranceFindingFilterIconChanged: "",
									bAssuranceClosureFilterIconChanged: "",
									bAssuranceActionFilterIconChanged: "",
									bActionFilterIconChanged: "",
									bTaskFromActionFilterIconChanged: "",

									bRiskFilterApplied: "",
									bRiskIssueFilterApplied: "",
									bTaskRiskFilterApplied: "",
									bAssuranceActivityFilterApplied: "",
									bAssuranceFindingFilterApplied: "",
									bAssuranceClosureFilterApplied: "",
									bAssuranceActionFilterApplied: "",
									bActionFilterApplied: "",
									bTaskFromActionFilterApplied: "",

									bRiskTileVisible: "",
									bRiskIssueTileVisible: "",
									bTaskRiskTileVisible: "",
									bAssuranceActivityTileVisible: "",
									bAssuranceFindingTileVisible: "",
									bAssuranceClosureTileVisible: "",
									bAssuranceActionTileVisible: "",
									bActionTileVisible: "",
									bTaskFromActionTileVisible: "",

									comonFilters: [],

									aGlobalFilters: [],

									aRiskFilters: [],
									aRiskIssueFilters: [],
									aTaskRiskFilters: [],
									aTaskFromActionFilters: [],
									aActionFilters: [],
									aAssuranceActivityFilters: [],
									aAssuranceFindingFilters: [],
									aAssuranceClosureFilters: [],
									aAssuranceActionFilters: []
								});
								this._getFilterFromHashCode(mState);
								this.onRefreshCharts();
								if (sPeriodID === constants.PERIODS.CURRENT_ID) {
									this._loadIndicatorTileGraph();
								}
								this.loadIndicatorListTile();
								let aA2ChartAction = location.href.match(/action=showA2ADashboardGraph([^&]*)/);
								if (aA2ChartAction) {
									this._openA2ADashoboardCharts(aA2ChartAction[1]);
									if (!sap.ui.getCore().getConfiguration().getDebug()) {
										this.getRouter().removeHashPart("action");
										this.getRouter().removeHashPart("l");
									}
								}
							} else {
								this.onTogglePressEditIndicatorListTable();
								this._oViewModel.setProperty("/bIndicatorListVisible", true);
								this.onRefreshCharts();
								if (sPeriodID === constants.PERIODS.CURRENT_ID) {
									this._loadIndicatorTileGraph();
								}
								this.loadIndicatorListTile();
							}
						}
					} else {
						this._oViewModel.setProperty("/bRiskTileVisible", "0");
						this._oViewModel.setProperty("/bRiskIssueTileVisible", "0");
						this._oViewModel.setProperty("/bTaskRiskTileVisible", "0");
						this._oViewModel.setProperty("/bAssuranceActivityTileVisible", "0");
						this._oViewModel.setProperty("/bAssuranceFindingTileVisible", "0");
						this._oViewModel.setProperty("/bAssuranceClosureTileVisible", "0");
						this._oViewModel.setProperty("/bAssuranceActionTileVisible", "0");
						this._oViewModel.setProperty("/bActionTileVisible", "0");
						this._oViewModel.setProperty("/bTaskFromActionTileVisible", "0");
						this._oViewModel.setProperty("/bIndicatorTileVisible", false);
						this._oViewModel.setProperty("/bRiskMapChartVisible", false);
						this._oViewModel.setProperty("/bSSURiskChartVisible", false);
						this._oViewModel.setProperty("/bBIRiskChartVisible", false);
						this._oViewModel.setProperty("/bRRMChartVisible", false);
						this._oViewModel.setProperty("/bRadarChartVisible", false);
						this._oViewModel.setProperty("/bTrmChartVisible", false);
						this._oViewModel.setProperty("/bIndicatorListVisible", false);
					}
				}
			}

			if (mAuth && mAuth.AuthDispActions && sTab === "Actions") {
				this._bindActionControls(sOrgUnitID, sPeriodID);
			}

			if (mAuth && mAuth.AuthDispIndicators) {
				//bind indicators
				this._bindIndicatorControls(sOrgUnitID, sPeriodID, sTab);
			}

			if (mAuth && mAuth.AuthDispRisks && sTab === "Risks" && sSubTab === "Risks") {
				this._oRiskInMISSolutionUtil.bindRiskControls(this._sMISSolutionID, sOrgUnitID, sPeriodID);
			}

			if (mAuth && mAuth.AuthDispRisks && mAuth.AuthDispActions && sTab === "Risks" && sSubTab === "RiskActions") {
				this._oRiskInMISSolutionUtil.bindRiskActionsControls(this._sMISSolutionID, sOrgUnitID, sPeriodID);
			}

			if (mAuth && mAuth.AuthDispRisks && mAuth.AuthDispActions && sTab === "Risks" && sSubTab === "RiskAssurance") {
				this._oRiskInMISSolutionUtil.bindRiskAssuranceControls(this._sMISSolutionID, sOrgUnitID, sPeriodID);
			}

			if (sTab === "Risks" && sSubTab === "RiskPublishing") {
				this._bindRiskPublishingControls(sOrgUnitID, sPeriodID);
			}

			if (mAuth && mAuth.AuthDispRiskIssues && sTab === "Risks" && sSubTab === "RiskIssues") {
				this._bindRiskIssueControls(this._sMISSolutionID, sOrgUnitID, sPeriodID);
			}

			if (mAuth && mAuth.AuthDispRiskIssues && mAuth.AuthDispActions && sTab === "Risks" && sSubTab ===
				"RiskIssueActions") {
				this._bindRiskIssueActionsControls(sOrgUnitID, sPeriodID);
			}

			if (mAuth && mAuth.AuthDispRiskIssues && mAuth.AuthDispActions && sTab === "Risks" && sSubTab ===
				"RiskIssueAssurance") {
				this._bindRiskIssueAssuControls(sOrgUnitID, sPeriodID);
			}

			if (mAuth && mAuth.AuthDispRisks && sTab === "Risks" && sSubTab === "TaskRiskManagement") {
				this._oRiskInMISSolutionUtil.bindTRMControls(this._sMISSolutionID, sOrgUnitID, sPeriodID);
			}

			if (mAuth && mAuth.AuthDispRisks && sTab === "Risks" && sSubTab === "TaskRiskActions") {
				this._oRiskInMISSolutionUtil.bindTRMActionControls(this._sMISSolutionID, sOrgUnitID, sPeriodID);
			}

			if (mAuth && mAuth.AuthDispRisks && sTab === "Risks" && sSubTab === "RiskResponse" && sVeiwTab === "RRM") {
				this._oRiskInMISSolutionUtil.bindRiskResponseMatrixControls(this._sMISSolutionID, sOrgUnitID, sPeriodID, bClosedActionsOnly ? this
					._getExpandsForRiskResponseMatrixTableWithClosedActions() : this._getExpandsForRiskResponseMatrixTable());
			}

			if (mAuth && mAuth.AuthDispRisks && sTab === "Risks" && sSubTab === "RiskResponse" && sVeiwTab === "R") {
				this._oRiskInMISSolutionUtil.bindRiskResponseControls(this._sMISSolutionID, sOrgUnitID, sPeriodID, bClosedActionsOnly ? this
					._getExpandsForRiskResponseTableWithClosedActions() : this._getExpandsForRiskResponseTable());
			}

			if (mAuth && mAuth.AuthDispRisks && sTab === "Risks" && sSubTab === "RiskResponse" && sVeiwTab === "RI") {
				this._bindRiskIssueResponseControls(this._sMISSolutionID, sOrgUnitID, sPeriodID, bClosedActionsOnly ? this
					._getExpandsForRiskIssueResponseTableWithClosedActions() : this._getExpandsForRiskIssueResponseTable());
			}

			if (mAuth && mAuth.AuthDispMeetings && sTab === "Meetings") {
				this._bindMeetingControls(sOrgUnitID, sPeriodID);
			}

			if (sTab === "Assurance") {
				switch (sSubTab) {
					case "Activities":
						this._bindAssuranceActivities(sOrgUnitID, sPeriodID);
						break;

					case "Findings":
						this._bindAssuranceFindings(sOrgUnitID, sPeriodID, bOrgUnitOnly);
						break;

					case "Actions":
						this._bindAssuranceActions(sOrgUnitID, sPeriodID, bOrgUnitOnly);
						break;

					case "Relations":
						this._bindAssuranceRelations(sOrgUnitID, sPeriodID, bOrgUnitOnly);
						break;
				}
			}

			// Open Dialog for ChartDialog's GetLink feature
			let aAction = location.href.match(/action=showChart([^&]*)/);
			if (aAction) {
				// Destroying the dialog (if exists) - Fix when Get link URL is pasted in the same tab
				this._chartDialogRefresh();
				this._openChart(aAction[1]);
				if (!sap.ui.getCore().getConfiguration().getDebug()) {
					this.getRouter().removeHashPart("action");
				}
			}

		},
		/* eslint-enable complexity */

		_chartDialogRefresh: function() {
			if (this._oDialog) {
				if (this._oDialog.isOpen() !== null) {
					this._oDialog.close();
				}
				this._oDialog.destroy();
				this._oDialog = null;
			}
			return;
		},

		_getSharedViewSeetingsFilter: function() {
			let oi18nModel = this.getModel("i18n");
			return new ViewSettingsFilterItem({
				text: oi18nModel.getResourceBundle().getText("generalSharing"),
				multiSelect: true,
				key: "Shared",
				items: [
					new ViewSettingsItem({
						text: oi18nModel.getResourceBundle().getText("generalSharedItems"),
						key: "Shared|true"
					}),
					new ViewSettingsItem({
						text: oi18nModel.getResourceBundle().getText("generalNotSharedItems"),
						key: "Shared|false"
					})
				]
			});
		},

		_bindAssuranceActivities: function(sOrgUnitID, sPeriodID) {
			this._bindTextObjectTable(this._oActivitiesTable, {
				path: "/ActivitySet",
				solutionID: constants.MIS_SOLUTIONS.A2A,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._getExpandsForActivityTable(),
				columnConfig: mainExport.createColumnConfig("assuranceActivites", this.getView().getModel("i18n").getResourceBundle()),
				viewName: "mis.features.a2a.assurance.Activities"
			});
		},

		_bindAssuranceFindings: function(sOrgUnitID, sPeriodID, bThisUnitOnly) {
			let affecteOrgIDObj = {},
				activityInfoOrgIDObj = [],
				bOwnActivityOnly = false;
			const existingFilterItems = this._oFindingsTable.getViewSettingsDialog().getFilterItems();
			const existingSharedFilter = existingFilterItems.find(item => item.getProperty("key") === "Shared");
			if (this._oViewModel.getProperty("/bFindingsOrgUnitFilterActive") === "OAL") {
				activityInfoOrgIDObj = new ModelFilter("ActivityInfo/OrgID", ModelFilterOperator.EQ, sOrgUnitID);
				affecteOrgIDObj.filterPropertyOrgUnitID = "AffectedOrgID";
				bOwnActivityOnly = true;
				if (existingSharedFilter) {
					this._oFindingsTable.getViewSettingsDialog().removeFilterItem(existingSharedFilter);
				}
			} else if (this._oViewModel.getProperty("/bFindingsOrgUnitFilterActive")) {
				if (!existingSharedFilter) {
					this._oFindingsTable.getViewSettingsDialog().insertFilterItem(this._getSharedViewSeetingsFilter(), 3);
				}
			} else {
				if (existingSharedFilter) {
					this._oFindingsTable.getViewSettingsDialog().removeFilterItem(existingSharedFilter);
				}
				affecteOrgIDObj.filterPropertyOrgUnitID = "AffectedOrgID";
			}
			if (bOwnActivityOnly) {
				this._bindTextObjectTable(this._oFindingsTable, Object.assign({
					path: "/FindingSet",
					solutionID: constants.MIS_SOLUTIONS.A2A,
					periodID: sPeriodID,
					expand: this._getExpandsForFindingTable(),
					columnConfig: mainExport.createColumnConfig("assuranceFindings", this.getView().getModel("i18n").getResourceBundle()),
					viewName: "mis.features.a2a.assurance.Findings",
					additionalFilters: [activityInfoOrgIDObj]
				}, affecteOrgIDObj));
			} else {
				this._bindTextObjectTable(this._oFindingsTable, Object.assign({
					path: "/FindingSet",
					solutionID: constants.MIS_SOLUTIONS.A2A,
					orgUnitID: sOrgUnitID,
					periodID: sPeriodID,
					expand: this._getExpandsForFindingTable(),
					columnConfig: mainExport.createColumnConfig("assuranceFindings", this.getView().getModel("i18n").getResourceBundle()),
					viewName: "mis.features.a2a.assurance.Findings",
					additionalFilters: (this._oViewModel.getProperty("/bFindingsOrgUnitFilterActive") === true) ? [new ModelFilter("SharedOrgID",
						ModelFilterOperator
						.EQ, sOrgUnitID)] : []
				}, affecteOrgIDObj));
			}
			this._updateTableInfoToolbar(this._oFindingsTable);
		},

		onFindingDataUpdate: function(oEvent) {
			let aFilters = oEvent.getParameter("filters");
			let oBinding = oEvent.getParameter("bindingInfo");
			const oInfoToolbar = this._oFindingsTable.getInfoToolbar();
			const sharedFilterIndex = oBinding.filters.findIndex(filter => filter.sPath === "SharedOrgID");
			if (sharedFilterIndex === -1 && aFilters) {
				for (let i = aFilters.length - 1; i >= 0; i--) {
					if (aFilters[i].sPath === "Shared") {
						aFilters.splice(i, 1);
					}
				}
				oInfoToolbar.setVisible(aFilters.length > 0);
				//oInfoToolbar.getContent()[0].setText(this._oFindingsTable.getViewSettingsDialog().getSelectedFilterString());
				this._updateTableInfoToolbar(this._oFindingsTable);
			}
			this._oFindingsTable.getBinding("items").filter(aFilters);
		},

		_bindAssuranceActions: function(sOrgUnitID, sPeriodID, bThisUnitOnly) {
			let orgUnitFilter = [new ModelFilter("OrgUnitOnly", ModelFilterOperator.EQ,
				this._oViewModel.getProperty("/bActionsOrgUnitFilterActive"))];
			const existingFilterItems = this._oAssuranceActionsTable.getViewSettingsDialog().getFilterItems();
			const existingSharedFilter = existingFilterItems.find(item => item.getProperty("key") === "Shared");
			if (this._oViewModel.getProperty("/bActionsOrgUnitFilterActive")) {
				if (!existingSharedFilter) {
					this._oAssuranceActionsTable.getViewSettingsDialog().insertFilterItem(this._getSharedViewSeetingsFilter(), 3);
				}
			} else {
				this._oAssuranceActionsTable.getViewSettingsDialog().removeFilterItem(existingSharedFilter);
			}
			this._bindTextObjectTable(this._oAssuranceActionsTable, Object.assign({
				path: "/ActionSet",
				solutionID: constants.MIS_SOLUTIONS.A2A,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._getExpandsForAssuranceActionTable(),
				filterPropertyOrgUnitID: "AffectedOrgID",
				additionalFilters: this._oViewModel.getProperty("/bActionsOrgUnitFilterActive") ? orgUnitFilter.concat([new ModelFilter(
					"SharedOrgID",
					ModelFilterOperator.EQ, sOrgUnitID)]) : orgUnitFilter
			}));

		},

		onAssuranceActionDataUpdate: function(oEvent) {
			let aFilters = oEvent.getParameter("filters");
			let oBinding = oEvent.getParameter("bindingInfo");
			const oInfoToolbar = this._oAssuranceActionsTable.getInfoToolbar();
			const sharedFilterIndex = oBinding.filters.findIndex(filter => filter.sPath === "SharedOrgID");
			if (sharedFilterIndex === -1 && aFilters) {
				for (let i = aFilters.length - 1; i >= 0; i--) {
					if (aFilters[i].sPath === "Shared") {
						aFilters.splice(i, 1);
					}
				}
				oInfoToolbar.setVisible(aFilters.length > 0);
				oInfoToolbar.getContent()[0].setText(this._oAssuranceActionsTable.getViewSettingsDialog().getSelectedFilterString());
			}
			this._oAssuranceActionsTable.getBinding("items").filter(aFilters);
		},

		_bindAssuranceRelations: function(sOrgUnitID, sPeriodID) {
			this._bindTextObjectTable(this._oAssuranceRelationsTable, {
				path: "/ActivitySet",
				solutionID: constants.MIS_SOLUTIONS.A2A,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._getExpandsForRelationsTable(),
				additionalFilters: [new ModelFilter("Status/ID", ModelFilterOperator.EQ, "SUBMITTED")]
			});

			setTimeout(function() {
				let _oRelationsTblSettingsDialog = this._oAssuranceRelationsTable.getViewSettingsDialog();
				const iStatusFilterIndex = _oRelationsTblSettingsDialog.getFilterItems().findIndex(filter => filter.getKey() === "Status/ID");
				if (iStatusFilterIndex > 0) {
					const iStatusSubmittedIndex = _oRelationsTblSettingsDialog.getFilterItems()[iStatusFilterIndex].getItems().findIndex(filter =>
						filter
						.getKey() === "Status/ID|SUBMITTED");
					if (iStatusSubmittedIndex > 0) {
						_oRelationsTblSettingsDialog.getFilterItems()[iStatusFilterIndex].getItems()[iStatusSubmittedIndex].setSelected(true);
					}
				}
				const oInfoToolbar = this._oAssuranceRelationsTable.getInfoToolbar();
				if (!oInfoToolbar.getProperty("visible")) {
					oInfoToolbar.setVisible(true);
					oInfoToolbar.getContent()[0].setText(this._oAssuranceRelationsTable.getViewSettingsDialog().getSelectedFilterString());
				}
			}.bind(this), 1000);
		},

		_bindActionControls: function(sOrgUnitID, sPeriodID) {
			let oBindingInfo = this._oActionsTable.getBindingInfo("items");
			if (oBindingInfo && !this._oActionsTable.getEditMode()) {
				this._oActionsTable.setShowRefreshButton(true);
				return;
			}
			this._oActionsTable.setShowRefreshButton(false);

			this._bindTextObjectTable(this._oActionsTable, {
				path: "/ActionSet",
				solutionID: constants.MIS_SOLUTIONS.A2A,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._getExpandsForActionTableA2A(),
				columnConfig: mainExport.createColumnConfig("Actions", this.getView().getModel("i18n").getResourceBundle(), constants.MIS_SOLUTIONS
					.A2A),
				viewName: "mis.features.a2a.Actions"

			});
		},

		_bindIndicatorControls: function(sOrgUnitID, sPeriodID, sTab) {
			this._bindIndicatorTable(sOrgUnitID, sPeriodID, sTab);
		},

		_bindIndicatorTable: function(sOrgUnitID, sPeriodID, sTab) {
			let oBindingInfo = this._oIndicatorsTable.getBindingInfo("items");
			if (oBindingInfo && !this._oIndicatorsTable.getEditMode()) {
				this._oIndicatorsTable.setShowRefreshButton(true);
				return;
			}
			this._oIndicatorsTable.setShowRefreshButton(false);

			if (sTab !== "Indicators") {
				return;
			}
			this.onFilterIndicator();
		},

		_bindRiskIssueControls: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			let oBindingInfo = this._oRiskIssuesTable.getBindingInfo("items");
			if (oBindingInfo && !this._oRiskIssuesTable.getEditMode()) {
				this._oRiskIssuesTable.setShowRefreshButton(true);
				return;
			}
			this._oRiskIssuesTable.setShowRefreshButton(false);

			this._bindTextObjectTable(this._oRiskIssuesTable, {
				path: "/RiskIssueSet",
				solutionID: constants.MIS_SOLUTIONS.A2A,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._getExpandsForRiskIssueTable(),
				columnConfig: mainExport.createColumnConfig("RiskIssue", this.getView().getModel("i18n").getResourceBundle()),
				viewName: "mis.features.a2a.riskissue.RiskIssues"

			}).then(function() {
				this._oRiskRadarChart.bindElement({
					path: "/ChartOptionSet(" +
						"MISSolutionID='" + sMISSolutionID + "'," +
						"OrgID='" + sOrgUnitID + "'," +
						"PeriodID='" + sPeriodID + "'," +
						"ChartType='" + constants.CHART_OPTIONS.RADAR + "'" +
						"," + "ChartOptionMap='')",
					parameters: {
						batchGroupId: "bg-radar-chartoptions"
					}
				});

				this._bindIssueChart(this._oRiskRadarChart, this._aChartIssueFilter, "bubbles", this._oRiskRadarChartTemplate);
			}.bind(this));
		},

		_bindRiskIssueResponseControls: function(sMISSolutionID, sOrgUnitID, sPeriodID, sExpands) {
			this._bindTextObjectTable(this._oRiskIssuesResponseTable, {
				path: "/RiskIssueSet",
				solutionID: constants.MIS_SOLUTIONS.A2A,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: sExpands,
				viewName: "mis.features.a2a.riskissue.RiskIssueResponse",
				additionalFilters: [
					new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
				],
			}).then(function() {
				this._oRiskRadarChart.bindElement({
					path: "/ChartOptionSet(" +
						"MISSolutionID='" + sMISSolutionID + "'," +
						"OrgID='" + sOrgUnitID + "'," +
						"PeriodID='" + sPeriodID + "'," +
						"ChartType='" + constants.CHART_OPTIONS.RADAR + "'" +
						"," + "ChartOptionMap='')",
					parameters: {
						batchGroupId: "bg-radar-chartoptions"
					}
				});

				this._bindIssueChart(this._oRiskIssueResponseRadarChart, this._aChartIssueFilter, "bubbles", this
					._oRiskIssueResponseRadarChartTemplate);
			}.bind(this));
		},

		_bindRiskIssueActionsControls: function(sOrgUnitID, sPeriodID) {
			let oBindingInfo = this._oRiskIssueActionsTable.getBindingInfo("items");
			if (oBindingInfo && !this._oRiskIssueActionsTable.getEditMode()) {
				this._oRiskIssueActionsTable.setShowRefreshButton(true);
				return;
			}
			this._oRiskIssueActionsTable.setShowRefreshButton(false);

			this._bindTextObjectTable(this._oRiskIssueActionsTable, {
				path: "/RiskIssueSet",
				solutionID: constants.MIS_SOLUTIONS.A2A,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._getExpandsForRiskIssueTable(),
				columnConfig: mainExport.createColumnConfig("RiskIssueActions", this.getView().getModel("i18n").getResourceBundle(), this.getView()
					.getModel(
						"i18n")
					.getResourceBundle().getText("exportRiskIssueTableTitle"), true),
				viewName: "mis.features.a2a.riskIssue.RiskActions"
			});

			this._oRiskActionsRadarChart.bindAggregation("bubbles", {
				length: 99999,
				template: this._oRiskActionsRadarChartTemplate,
				path: "/RiskIssueSet",
				parameters: {
					expand: this._getExpandsForRiskIssueTable(),
					batchGroupId: "bg-radar-chart"
				},
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
					new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
					new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
					new ModelFilter("ShowOnRadarChartFlag", ModelFilterOperator.EQ, true)
				].concat(this._aChartIssueFilter || [])
			});
		},

		_bindRiskIssueAssuControls: function(sOrgUnitID, sPeriodID) {
			let oBindingInfo = this._oRiskIssueAssuTable.getBindingInfo("items");
			if (oBindingInfo && !this._oRiskIssueAssuTable.getEditMode()) {
				this._oRiskIssueAssuTable.setShowRefreshButton(true);
				return;
			}
			this._oRiskIssueAssuTable.setShowRefreshButton(false);

			this._bindTextObjectTable(this._oRiskIssueAssuTable, {
				path: "/RiskIssueSet",
				solutionID: constants.MIS_SOLUTIONS.A2A,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._getExpandsForRiskIssueAssuTable(),
				additionalFilters: [
					new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
				],
				columnConfig: mainExport.createColumnConfig("RiskIssueAssurance", this.getView().getModel("i18n").getResourceBundle(), this.getView()
					.getModel(
						"i18n").getResourceBundle().getText("exportRiskIssueTableTitle"), true),
				viewName: "mis.features.a2a.riskIssue.RiskAssurance"
			});

			this._oRiskAssuRadarChart.bindAggregation("bubbles", {
				length: 99999,
				template: this._oRiskAssuRadarChartTemplate,
				path: "/RiskIssueSet",
				parameters: {
					expand: this._getExpandsForRiskIssueChart(),
					batchGroupId: "bg-radar-chart"
				},
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
					new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
					new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
					new ModelFilter("ShowOnRadarChartFlag", ModelFilterOperator.EQ, true)
				].concat(this._aChartIssueFilter || [])
			});
		},

		_bindMeetingControls: function(sOrgUnitID, sPeriodID) {
			let oBindingInfo = this._oMeetingsTable.getBindingInfo("items");
			if (oBindingInfo && !this._oMeetingsTable.getEditMode()) {
				this._oMeetingsTable.setShowRefreshButton(true);
				return;
			}
			this._oMeetingsTable.setShowRefreshButton(false);

			this._bindTextObjectTable(this._oMeetingsTable, {
				path: "/MeetingSet",
				solutionID: constants.MIS_SOLUTIONS.A2A,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._getExpandsForMeetingTable(),
				columnConfig: mainExport.createColumnConfig("Meetings", this.getView().getModel("i18n").getResourceBundle(),
					this.getView().getModel("i18n").getResourceBundle().getText("navigationA2ASpecificNavListItemText")),
				viewName: "mis.features.a2a.Meetings"
			});
		},

		_bindRiskPublishingControls: function(sOrgUnitID, sPeriodID) {
			const oBindingInfo = this._oRiskPublishingTable.getBindingInfo("items");
			this._oRiskPublishingTable.setShowRefreshButton(true);

			this._oRiskPublishingTable.bindAggregation("items", {
				path: "/RiskPublishSet",
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
					new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID)
				],
				sorter: [
					new Sorter("RiskCategory", false),
					new Sorter("Subject", false)
				],
				parameters: {
					expand: "PBRiskToPublishAction,PBRiskToPRRisk"
				}
			});
		},

		_sLastOrgUnitID: null,
		_sLastPeriodID: null,
		_mBoundScorecards: {},
		_mBoundScorecardsStrategicPillars: {},

		/**
		 * bind the view to the A2A set depending on OrgID and Period
		 * @param {string} sOrgUnitID id of the A2A org unit to bind the view to
		 * @param {string} sPeriodID  id of the A2A period to bind the view to
		 * @param {boolean} bMinimalBinding - if set to true the scorecard is bound without expands. Needed for additional information propagation like Period and OrgUnit
		 * @returns {Promise} if the scorecard was successful bound
		 */
		_bindScoreCard: function(sOrgUnitID, sPeriodID, bMinimalBinding) {
			const bOrgOrPeriodChanged = this._sLastOrgUnitID !== sOrgUnitID || this._sLastPeriodID !== sPeriodID;
			if (bOrgOrPeriodChanged) {
				// Always do a new binding if the period or OrgUnit changes
				this._mBoundScorecards = {};
			}

			const pBound = this._mBoundScorecards[sOrgUnitID + "|" + sPeriodID + "|" + !!bMinimalBinding];

			const bIsPIVMode = sPeriodID !== constants.PERIODS.FUTURE_ID;
			this._oViewModel.setProperty("/bIsPIVMode", bIsPIVMode);

			const oOverview = this.byId("overview");
			if (pBound) {
				oOverview.setRefreshable(true);
				return pBound;
			}

			this._sLastOrgUnitID = sOrgUnitID;
			this._sLastPeriodID = sPeriodID;

			const oView = this.getView();

			let pScorecardBound = new Promise(function(fnResolve, fnReject) {
				const sBindingPath = "/A2ASet(OrgID='" + sOrgUnitID + "',PeriodID='" + sPeriodID + "')";

				let sExpands = "Breadcrumbs,SingleFavorite,AccessCount";
				if (!bMinimalBinding) {
					sExpands += "," +
						"PrincipleObjectives/Perspectives/StrategicObjectives," +
						"PrincipleObjectives/Perspectives/RisksRiskIssues," +
						"PrincipleObjectives/Perspectives/RisksRiskIssues/RelatedActions," +
						"PrincipleObjectives/Perspectives/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
						"PrincipleObjectives/Perspectives/Actions," +
						"PrincipleObjectives/Perspectives/Actions/PersonResponsibles,";

					if (bIsPIVMode) {
						sExpands += "PrincipleObjectives/Perspectives/PeriodIndicators";
					} else {
						sExpands += "PrincipleObjectives/Perspectives/Indicators";
					}
				}

				oView.setBusy(true);

				// Make sure the data is always fetched from server, D-26667
				oView.getModel().invalidateEntry(sBindingPath);

				oView.bindElement({
					path: sBindingPath,
					parameters: {
						expand: sExpands
					},
					events: {
						change: function() {
							this._bScoreCardBound = true;
							let aRefreshCommands = [this._getTextObjectUtil().getCountCommand("Comments")];
							this._getTextObjectUtil().executeRefreshCommands(this.getModel(), this
								._oViewModel, aRefreshCommands, sBindingPath);
						}.bind(this),
						dataReceived: function(oEvent) {
							const mData = oEvent.getParameter("data") || {};

							// Bind extra context to allow access to A2ASet-data on A2A tables
							if (!oView.getModel("a2a")) {
								const oA2AModel = oView.getModel();
								oView.setModel(oA2AModel, "a2a");
							}
							oView.setBindingContext(oView.getBindingContext(), "a2a");

							oOverview.setRefreshable(false);
							oView.setBusy(false);

							if (!bMinimalBinding) {
								this._bScorecardCached = true;
							}

							fnResolve(mData.ChangeProperties);
							// No need to reject - message from backend will cause navigation to error page
						}.bind(this)
					}
				});
			}.bind(this));

			if (this._bEnableCards) {
				pScorecardBound = pScorecardBound.then(function(mChangeProperties) {
					if (!this._oCardOverview) {
						this._oCardOverview = sap.ui.fragment({
							fragmentName: "mis.features.a2a.main.CardsOverview",
							type: "XML"
						});
						this._oCardOverview.setRouter(this.getRouter());
					}
					this.byId("tmpCardsOverview").setVisible(true);
					this.byId("tmpCardsOverview").addContent(this._oCardOverview);
					return mChangeProperties;
				}.bind(this));
			}

			this._mBoundScorecards[sOrgUnitID + "|" + sPeriodID + "|" + !!bMinimalBinding] = pScorecardBound;
			return pScorecardBound;
		},

		_mBoundRiskLiveReports: {},
		_bindRiskLiveReports: function(sOrgUnitID, sPeriodID) {
			if (!this._bRiskLiveReportsCahched) {
				// Always do a new binding if the period or OrgUnit changes
				this._mBoundRiskLiveReports = {};
			}
			const pBound = this._mBoundRiskLiveReports[sOrgUnitID];
			const oRiskLiveReports = this.byId("riskLiveReports");
			if (pBound) {
				oRiskLiveReports.setRefreshable(true);
				return pBound;
			}
			oRiskLiveReports.setView(this.getView());
			oRiskLiveReports.setOwnerComponent(this.getOwnerComponent());
			oRiskLiveReports.setPeriodID(sPeriodID);
			oRiskLiveReports.setOrgUnitID(sOrgUnitID);
			let pRiskLiveReportBound = new Promise(function(fnResolve, fnReject) {
				this._bRiskLiveReportsCahched = true;
				oRiskLiveReports.setRefreshable(false);
				oRiskLiveReports._loadGraphicalData();
			}.bind(this));

			this._mBoundRiskLiveReports[sOrgUnitID] = pRiskLiveReportBound;
			return pRiskLiveReportBound;

		},

		// Binding Action Live Reports to the main controller
		_mBoundActionLiveReports: {},
		_bindActionLiveReports: function(sOrgUnitID, sPeriodID) {
			if (!this._bActionLiveReportsCached) {
				// Always do a new binding if the period or OrgUnit changes
				this._mBoundActionLiveReports = {};
			}
			const pBound = this._mBoundActionLiveReports[sOrgUnitID];
			const oActionLiveReports = this.byId("actionLiveReports");
			if (pBound) {
				oActionLiveReports.setRefreshable(true);
				return pBound;
			}
			oActionLiveReports.setView(this.getView());
			oActionLiveReports.setOwnerComponent(this.getOwnerComponent());
			oActionLiveReports.setPeriodID(sPeriodID);
			oActionLiveReports.setOrgUnitID(sOrgUnitID);
			let pActionLiveReportBound = new Promise(function(fnResolve, fnReject) {
				this._bActionLiveReportsCached = true;
				oActionLiveReports.setRefreshable(false);
				oActionLiveReports._loadGraphicalData();
			}.bind(this));

			this._mBoundActionLiveReports[sOrgUnitID] = pActionLiveReportBound;
			return pActionLiveReportBound;

		},

		_bindScoreCardStrategicPillars: function(sOrgUnitID, sPeriodID, bMinimalBinding) {

			const bOrgOrPeriodChanged = this._sLastOrgUnitID !== sOrgUnitID || this._sLastPeriodID !== sPeriodID;
			if (bOrgOrPeriodChanged) {
				// Always do a new binding if the period or OrgUnit changes
				this._mBoundScorecardsStrategicPillars = {};
			}

			const pBound = this._mBoundScorecardsStrategicPillars[sOrgUnitID + "|" + sPeriodID + "|" + !!bMinimalBinding];

			const bIsPIVMode = sPeriodID !== constants.PERIODS.FUTURE_ID;
			this._oViewModel.setProperty("/bIsPIVMode", bIsPIVMode);

			const oSPOverview = this.byId("strategicPillars");
			if (pBound) {
				oSPOverview.setRefreshable(true);
				return pBound;
			}

			this._sLastOrgUnitID = sOrgUnitID;
			this._sLastPeriodID = sPeriodID;

			const oView = this.getView();

			let pScorecardBound = new Promise(function(fnResolve, fnReject) {
				const sBindingPath = "/A2ASet(OrgID='" + sOrgUnitID + "',PeriodID='" + sPeriodID + "')";
				const oViewModel = oView.getModel();

				let sExpands = "Breadcrumbs,SingleFavorite,AccessCount";
				if (!bMinimalBinding) {
					sExpands += "," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/StrategicObjectives," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/StrategicObjectives," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/StrategicObjectives," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/StrategicObjectives," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/RisksRiskIssues," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/RisksRiskIssues," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/RisksRiskIssues," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/RisksRiskIssues," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/RisksRiskIssues/RelatedActions," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/RisksRiskIssues/RelatedActions," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/RisksRiskIssues/RelatedActions," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/RisksRiskIssues/RelatedActions," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Actions," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Actions," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Actions," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Actions," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Actions/PersonResponsibles," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Actions/PersonResponsibles," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Actions/PersonResponsibles," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Actions/PersonResponsibles," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Activities," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Activities," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Activities," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Activities," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Activities/RelatedFindings," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Activities/RelatedFindings," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Activities/RelatedFindings," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Activities/RelatedFindings," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Activities/RelatedFindings/ObjLinkToFinding," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Activities/RelatedFindings/ObjLinkToFinding," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Activities/RelatedFindings/ObjLinkToFinding," +
						"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Activities/RelatedFindings/ObjLinkToFinding";

					if (bIsPIVMode) {
						sExpands += "," + "PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/PeriodIndicators," +
							"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/PeriodIndicators," +
							"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/PeriodIndicators," +
							"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/PeriodIndicators";
					} else {
						sExpands += "," + "PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Indicators," +
							"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Indicators," +
							"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Indicators," +
							"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Indicators";
					}
				}

				oView.setBusy(true);

				// Make sure the data is always fetched from server, D-26667
				oView.getModel().invalidateEntry(sBindingPath);

				oView.bindElement({
					path: sBindingPath,
					parameters: {
						expand: sExpands
					},
					events: {
						change: function() {
							this._bScoreCardBound = true;
							let aRefreshCommands = [this._getTextObjectUtil().getCountCommand("CommentsStrategicPillars")];
							this._getTextObjectUtil().executeRefreshCommands(this.getModel(), this
								._oViewModel, aRefreshCommands, sBindingPath);
						}.bind(this),
						dataReceived: function(oEvent) {
							const mData = oEvent.getParameter("data") || {};

							// Bind extra context to allow access to A2ASet-data on A2A tables
							if (!oView.getModel("a2a")) {
								const oA2AModel = oView.getModel();
								oView.setModel(oA2AModel, "a2a");
							}
							oView.setBindingContext(oView.getBindingContext(), "a2a");

							oSPOverview.setRefreshable(false);
							oView.setBusy(false);

							if (!bMinimalBinding) {
								this._bScorecardSPCached = true;
							}

							fnResolve(mData.ChangeProperties);
							// No need to reject - message from backend will cause navigation to error page
						}.bind(this)
					}
				});
			}.bind(this));

			if (this._bEnableCards) {
				pScorecardBound = pScorecardBound.then(function(mChangeProperties) {
					if (!this._oCardOverview) {
						this._oCardOverview = sap.ui.fragment({
							fragmentName: "mis.features.a2a.main.CardsOverview",
							type: "XML"
						});
						this._oCardOverview.setRouter(this.getRouter());
					}
					this.byId("tmpCardsOverview").setVisible(true);
					this.byId("tmpCardsOverview").addContent(this._oCardOverview);
					return mChangeProperties;
				}.bind(this));
			}

			this._mBoundScorecardsStrategicPillars[sOrgUnitID + "|" + sPeriodID + "|" + !!bMinimalBinding] = pScorecardBound;
			return pScorecardBound;

		},

		_mBoundLiveReports: {},
		_bindAssuranceLiveReports: function(sOrgUnitID, sPeriodID) {
			if (!this._bAssuLiveReportsCahched) {
				// Always do a new binding if the period or OrgUnit changes
				this._mBoundLiveReports = {};
			}
			const pBound = this._mBoundLiveReports[sOrgUnitID];
			const oLiveReports = this.byId("liveReports");
			if (pBound) {
				oLiveReports.setRefreshable(true);
				return pBound;
			}
			oLiveReports.setView(this.getView());
			oLiveReports.setOwnerComponent(this.getOwnerComponent());
			oLiveReports.setPeriodID(sPeriodID);
			oLiveReports.setOrgUnitID(sOrgUnitID);
			let pLiveReportBound = new Promise(function(fnResolve, fnReject) {
				this._bAssuLiveReportsCahched = true;
				oLiveReports.setRefreshable(false);
				oLiveReports._loadGraphicalData();
			}.bind(this));

			this._mBoundLiveReports[sOrgUnitID] = pLiveReportBound;
			return pLiveReportBound;

		},

		_mBoundHistoricalReports: {},
		_bindAssuranceHistoricalReports: function(sOrgUnitID) {
			if (!this._bAssuHistoricalReportsCahched) {
				// Always do a new binding if the period or OrgUnit changes
				this._mBoundHistoricalReports = {};
			}
			const pBound = this._mBoundHistoricalReports[sOrgUnitID];
			const oHistoricalReports = this.byId("historicalReports");
			if (pBound) {
				oHistoricalReports.setRefreshable(true);
				return pBound;
			}
			oHistoricalReports.setView(this.getView());
			oHistoricalReports.setOrgUnitID(sOrgUnitID);
			let pHistoricalReportBound = new Promise(function(fnResolve, fnReject) {
				this._bAssuHistoricalReportsCahched = true;
				oHistoricalReports.setRefreshable(false);
				oHistoricalReports._loadGraphicalData();
			}.bind(this));

			this._mBoundHistoricalReports[sOrgUnitID] = pHistoricalReportBound;
			return pHistoricalReportBound;

		},

		_mBoundIndDashboard: {},
		_bindIndicatorDashboard: function(sOrgUnitID, sPeriodID) {

			// const bOrgOrPeriodChanged = this._sLastOrgUnitID !== sOrgUnitID || this._sLastPeriodID !== sPeriodID;
			if (!this._bInidcatorDashboardCahched) {
				// Always do a new binding if the period or OrgUnit changes
				this._mBoundIndDashboard = {};
			}

			const pBound = this._mBoundIndDashboard[sOrgUnitID + "|" + sPeriodID];

			const bIsPIVMode = sPeriodID !== constants.PERIODS.FUTURE_ID;
			this._oViewModel.setProperty("/bIsPIVMode", bIsPIVMode);

			const oIndicatorDashboard = this.byId("indicatorDashboard");
			oIndicatorDashboard.setParameters(sOrgUnitID, sPeriodID);
			if (pBound) {
				oIndicatorDashboard.setRefreshable(true);
				return pBound;
			}

			this._sLastOrgUnitID = sOrgUnitID;
			this._sLastPeriodID = sPeriodID;

			let pIndDashboardBound = new Promise(function(fnResolve, fnReject) {
				let sBindingPath;
				this._oIndicatorOutcomeTile.setBusy(true);
				let sExpands = "Indicators";
				let indicatorDashboard = this.byId("indicatorDashboard");
				indicatorDashboard.setModel(this.getModel(), "indicatorDashboard");
				// indicatorDashboard.setModel(this.getModel("a2a"), "a2a");
				this._bInidcatorDashboardCahched = true;
				if (this._oViewModel.getProperty("/bIndDashboardPerfTab")) {
					this.byId("indicatorDashboard").doBinding();
				}

				this._loadIndicatorOutcomeTileGraph();
				fnResolve();

			}.bind(this));

			this._mBoundIndDashboard[sOrgUnitID + "|" + sPeriodID] = pIndDashboardBound;
			return pIndDashboardBound;
		},

		_openChart: function(sType) {
			/* eslint-disable sap-timeout-usage */
			setTimeout(function() {
				let sSubTab = this._oViewModel.getProperty("/sSelectedSubTabKey");

				switch (sType) {
					case "Map":
						if (sSubTab === "RiskResponse") {
							this.onShowRiskResponseMapChartInDialog(sType);
						} else if (sSubTab === "RiskActions") {
							this.onShowRiskActionsMapChartInDialog(sType);
						} else if (sSubTab === "RiskAssurance") {
							this.onShowRiskAssuMapChartInDialog(sType);
						} else {
							this.onShowRiskMapChartInDialog(sType);
						}
						break;

					case "MonMap":
						if (sSubTab === "RiskResponse") {
							this.onShowRiskResponseMapChartInDialog(sType);
						} else if (sSubTab === "RiskActions") {
							this.onShowRiskActionsMapChartInDialog(sType);
						} else if (sSubTab === "RiskAssurance") {
							this.onShowRiskAssuMapChartInDialog(sType);
						} else {
							this.onShowRiskMapChartInDialog(sType);
						}
						break;

					case "NonMonMap":
						if (sSubTab === "RiskResponse") {
							this.onShowRiskResponseMapChartInDialog(sType);
						} else if (sSubTab === "RiskActions") {
							this.onShowRiskActionsMapChartInDialog(sType);
						} else if (sSubTab === "RiskAssurance") {
							this.onShowRiskAssuMapChartInDialog(sType);
						} else {
							this.onShowRiskMapChartInDialog(sType);
						}
						break;

					case "SSU":
						if (sSubTab === "RiskResponse") {
							this.onShowRiskResponseSSUChartInDialog(sType);
						} else if (sSubTab === "RiskActions") {
							this.onShowRiskActionsSSUChartInDialog();
						} else if (sSubTab === "RiskAssurance") {
							this.onShowRiskAssuSSUChartInDialog();
						} else {
							this.onShowRiskSSUChartInDialog();
						}
						break;

					case "BI":
						if (sSubTab === "RiskResponse") {
							this.onShowRiskResponseBIChartInDialog(sType);
						} else if (sSubTab === "RiskActions") {
							this.onShowRiskActionsBIChartInDialog();
						} else if (sSubTab === "RiskAssurance") {
							this.onShowRiskAssuBIChartInDialog();
						} else {
							this.onShowRiskBIChartInDialog();
						}
						break;

					case "TRM":
						this.onShowTRMChartInDialog();
						break;

					case "Radar":
						if (sSubTab === "RiskIssueResponse") {
							this.onShowRiskIssueResponeRadarChartInDialog();
						} else if (sSubTab === "RiskIssueActions") {
							this.onShowRiskActionsRadarChartInDialog();
						} else if (sSubTab === "RiskIssueAssurance") {
							this.onShowRiskAssuRadarChartInDialog();
						} else {
							this.onShowRiskRadarChartInDialog();
						}
						break;
					case "RRM":
						this.onShowRiskResponseMatrixChartInDialog();
						break;
				}
			}.bind(this), 500);
			/* eslint-enable sap-timeout-usage */
		},

		/**
		 * depending on the url parameters from routing either show the requested tab
		 * or select the first tab in case the parameter is not correct
		 * @returns {boolean} true if it will navigate to the overview
		 */
		_selectTab: function() {
			let bReturn = false;
			let sQuery = "";

			if (!this._oNavigationQuery) {
				//not a valid tab key, trigger navigation to Overview
				this._oNavigationQuery = {
					tab: _aValidTabKeys[0]
				};
				sQuery = "?tab=" + _aValidTabKeys[0];
				this.getRouter().navToA2ATab({
					sTabKey: this._oNavigationQuery.tab
				});
				bReturn = true;
			}

			//if the optional query contains tab check if the tab
			//is a valid key and if so then show the correct tab
			if (this._oNavigationQuery && _aValidTabKeys.indexOf(this._oNavigationQuery.tab) > -1) {
				this._oViewModel.setProperty("/sSelectedTabKey", this._oNavigationQuery.tab);
				sQuery = "?tab=" + this._oNavigationQuery.tab;

				// Set the sub tab if it exists
				let aSubTabs = null;
				if (this._oNavigationQuery.tab === "Dashboard") {
					aSubTabs = _aValidDashboardSubTabKeys;
				} else if (this._oNavigationQuery.tab === "Risks") {
					aSubTabs = _aValidRiskTabKeys;
				} else if (this._oNavigationQuery.tab === "Assurance") {
					aSubTabs = _aValidAssuranceTabKeys;
				} else if (this._oNavigationQuery.tab === "Indicators") {
					aSubTabs = _aValidIndicatorTabKeys;
				} else if (this._oNavigationQuery.tab === "Overview") {
					aSubTabs = _aValidOverviewTabKeys;
				} else if (this._oNavigationQuery.tab === "Actions") {
					aSubTabs = _aValidActionTabKeys;
				}

				let aViewTabs = null;
				if (aSubTabs) {
					if (aSubTabs.indexOf(this._oNavigationQuery.subTab) > -1) {
						this._oViewModel.setProperty("/sSelectedSubTabKey", this._oNavigationQuery.subTab);
						if (this._oNavigationQuery.orgUnitOnly !== undefined) {
							sQuery += "&subTab=" + this._oNavigationQuery.subTab + "&orgUnitOnly=" + this._oNavigationQuery.orgUnitOnly;
						} else {
							if (this._oNavigationQuery.subTab === "RiskResponse") {
								aViewTabs = _aValidRiskResponseSubTabKeys;
								if (aViewTabs) {
									if (aViewTabs.indexOf(this._oNavigationQuery.view) > -1) {
										this._oViewModel.setProperty("/sSelectedViewTabKey", this._oNavigationQuery.view);
										if (this._oNavigationQuery.closedActionsOnly !== undefined) {
											sQuery += "&subTab=" + this._oNavigationQuery.subTab + "&view=" + this._oNavigationQuery.view +
												"&closedActionsOnly=" + this
												._oNavigationQuery.closedActionsOnly;
										}
									} else {
										sQuery += "&subTab=" + this._oNavigationQuery.subTab + "&view=" + this._oNavigationQuery.view;
									}
								}
							} else {
								sQuery += "&subTab=" + this._oNavigationQuery.subTab;
							}
						}
						// if (this._oNavigationQuery.strategicPillar === "true") {
						// 	this.getRouter().navToA2ATab(this._oNavigationQuery.tab, aSubTabs[1]);
						// 	sQuery = "tab=" + this._oNavigationQuery.tab + "&subTab=" + this._oNavigationQuery.subTab;
						// 	bReturn = true;

						// }
					} else {
						this.getRouter().navToA2ATab({
							sTabKey: this._oNavigationQuery.tab,
							sSubTab: aSubTabs[0]
						});
						sQuery += "&subTab=" + aSubTabs[0];
						bReturn = true;
					}
				}

			}

			this._oViewModel.setProperty("/sQuery", sQuery);

			return bReturn;
		},

		_getTextObjectUtil: function() {
			return this._oTextObjectUtil;
		},

		_bindIssueChart: function(oChart, aAdditionalFilters, sChart, chartTemplate) {
			// Synchronize the binding with the RiskIssue table
			let oTable = this._oRiskIssuesTable;
			let mBindingInfo = jQuery.extend({}, oTable.getRowBindingInfo("items"));
			if (oChart.getId().toLowerCase().includes(constants.ASSURANCE.ASSURANCE_VALUE)) {
				oTable = this._oRiskIssueAssuTable;
				mBindingInfo = jQuery.extend({}, oTable.getRowBindingInfo("items"));
			} else if (oChart.getId().toLowerCase().includes(constants.RISK.RISK_ACTION)) {
				oTable = this._oRiskIssueActionsTable;
				mBindingInfo = jQuery.extend({}, oTable.getRowBindingInfo("items"));
			} else if (oChart.getId().toLowerCase().includes(constants.RISK_ISSUE.RISK_ISSUE_RESPONSE)) {
				mBindingInfo = {
					path: "/RiskIssueSet",
					parameters: {
						expand: this._oViewModel.getProperty("/bRiskIssueResponseClosedObjects") ?
							"RiskOwner,RiskManagers,RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsIncludingClosed/ObjLinkToAction/PersonResponsibles,ShowOnRadarChart,AccessCount" :
							this._getExpandsForRiskIssueTable(),
						viewName: "mis.features.a2a.riskissue.RiskIssueResponse"
					},
					filters: this.getDefaultFilters({
						solutionID: this._sMISSolutionID,
						orgUnitID: this._sOrgUnitID,
						periodID: this._sPeriodID,
					}).concat([new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")])
				};
			}

			oChart.setBusy(true);
			mBindingInfo.template = chartTemplate;
			mBindingInfo.length = 99999; // big number :)


			let radarChartFilters = [];
			let additionalFiltersWithoutChart = [];
			let addFilter = aAdditionalFilters ? aAdditionalFilters : [];
			addFilter.forEach(filters => {
				switch (filters.sPath) {
					case "ShowOnRadarChartFlag":
						radarChartFilters.push(filters);
						break;
					default:
						break;
				}
				if (filters.sPath !== "ShowOnRadarChartFlag") {
					additionalFiltersWithoutChart.push(filters);
				}
			});

			mBindingInfo.filters = (mBindingInfo.filters || []).slice(0).concat(
				radarChartFilters.length > 0 ? radarChartFilters : [new ModelFilter("ShowOnRadarChartFlag", ModelFilterOperator.EQ, true)]
			).concat(additionalFiltersWithoutChart || []);

			if (!chartTemplate) {
				mBindingInfo.parameters.batchGroupId = "bg-radar-chart";
			}
			if (sChart) {
				oChart.bindAggregation("bubbles", {
					length: 99999,
					template: chartTemplate ? chartTemplate : this._oRiskRadarChartTemplate,
					path: "/RiskIssueSet",
					parameters: {
						expand: this._oViewModel.getProperty("/bRiskIssueResponseClosedObjects") ?
							"RiskOwner,RiskManagers,RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsIncludingClosed/ObjLinkToAction/PersonResponsibles,ShowOnRadarChart,AccessCount" :
							this._getExpandsForRiskIssueTable(),
						batchGroupId: "bg-radar-chart"
					},
					filters: mBindingInfo.filters
				});
			} else {
				oChart.bindAggregation("bubbles", mBindingInfo);
			}
			fnGotData(oChart.getBinding("bubbles")).then(oChart.setBusy.bind(oChart, false, undefined));
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * the user selected another period.
		 * navigate to a2a in the selected period.
		 * special handling for subtab because changing period on subtab did not
		 * refresh the A2ASet binding
		 */



		onPeriodChanged: function() {
			//trigger a navigation to the period in the current MISSolution
			const oRouter = this.getRouter();
			const sSelectedPeriod = this.getModel("periodsModel").getProperty("/sSelectedPeriod");
			const sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			let sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
			let sVeiwTabKey = this._oViewModel.getProperty("/sSelectedViewTabKey");
			if (sTabKey === "Risks" || sTabKey === "Assurance" || sTabKey === "Indicators") {
				if (this._oNavigationQuery.orgUnitOnly !== undefined) {
					sSubTabKey = sSubTabKey + "&orgUnitOnly=" + this._oNavigationQuery.orgUnitOnly;
				}
				if (this._oNavigationQuery.view !== undefined) {
					if (this._oNavigationQuery.closedActionsOnly !== undefined) {
						sSubTabKey = sSubTabKey + "&view=" + sVeiwTabKey + "&closedActionsOnly=" + this._oNavigationQuery.closedActionsOnly;
					} else {
						sSubTabKey = sSubTabKey + "&view=" + sVeiwTabKey;
					}
				}

				oRouter.navToPeriodAndTab(sSelectedPeriod, sTabKey, sSubTabKey);
			} else {
				oRouter.navToPeriodAndTab(sSelectedPeriod, sTabKey, sSubTabKey);
			}
			this.byId("overview").setRefreshable(false);
			this.byId("strategicPillars").setRefreshable(false);
		},

		onShowRelatedActionsPopoverForRisk: function(oEvent) {
			this.onShowRelatedActionsPopover(oEvent, "RelatedRisks", this._getExpandsForRiskTable(), constants.LINKING_ORIGIN_AREAS.RISK);
		},

		onShowRelatedActionsPopoverForTRMRisk: function(oEvent) {
			this.onShowRelatedActionsPopover(oEvent, "RelatedRiskTrm", this._getExpandsForTRMTable(), constants.LINKING_ORIGIN_AREAS.TRM);
		},

		onShowRelatedActionsPopoverForRiskIssue: function(oEvent) {
			this.onShowRelatedActionsPopover(oEvent, "RelatedRiskIssues", this._getExpandsForRiskIssueTable(), constants.LINKING_ORIGIN_AREAS.RISKISSUE);
		},


		onShowSharedToOrgUnit: function(oEvent) {
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			let oModel = this.getModel();
			let oTextObject = oButton.getBindingContext().getObject();

			const fnRefresh = () => {
				oModel.read(sPath + "/Shares", {

					success: () => {

						oButton.getBinding("text").refresh(true);

					}
				});
			};

			this._getPopovers().showShares(oButton, sPath + "/Shares", oTextObject.ChangeProperties.CanEdit,
				oTextObject.ChangeProperties.AuthEdit,
				function onOrgUnitSelected(sOrgUnitID) {
					this.getRouter().navToOrgUnit({
						OrgUnitID: sOrgUnitID
					});
				}.bind(this), fnRefresh, true);

			oEvent.preventDefault();

		},

		onShowRelatedStrategicObjectives: function(oEvent) {
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			let oTextObject = oButton.getBindingContext().getObject();
			let oModel = this.getModel();
			let sExpands = this._getExpandsForActionTable();
			this._getTableUtil().onShowRelatedStrategicObjectives(oModel, this._getPopovers(), oButton, sPath, sExpands,
				oTextObject.ChangeProperties.CanEdit,
				oTextObject.ChangeProperties.AuthEdit,
				function onAddPressed() {
					let sOrgUnitID = oTextObject.OrgID;
					let originArea = ""; // TODO: Determine origin area
					this._getValueHelps().selectTextObject(this.getView(), oTextObject, this.getOwnerComponent()
						.getContentDensityClass(),
						oTextObject.MISSolutionID,
						sOrgUnitID, oTextObject.PeriodID, false, originArea, constants.TEXT_OBJECT_TYPES
						.STRATEGIC_OBJECTIVE,
						function onObjectSelected(mSelectedObjects) {
							RelatedObjectsUtil.createRelations(oModel, sPath, mSelectedObjects, function() {
								this._rereadTextObject(oModel, sPath, sExpands);
							}.bind(this));
						}.bind(this)
					);
				}.bind(this)
			);
		},

		onCreateRelated: function(sType, oContext, vAuthorityCheck, sExpands, oButton, sRelationNavigation) {
			const oTextObjectDialogHelper = this.getOwnerComponent().getTextObjectDialogHelper();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = oContext.getModel();

			if (sType === constants.TEXT_OBJECT_TYPES.FINDING) {
				let aFunctionArea = [],
					aRiskCat = [];
				for (let i in oModel.getProperty(sPath + "/RiskCategories")) {
					aRiskCat.push(oModel.getProperty("/" + oModel.getProperty(sPath + "/RiskCategories")[i]));
				}
				for (let j in oModel.getProperty(sPath + "/FunctionAreas")) {
					aFunctionArea.push(oModel.getProperty("/" + oModel.getProperty(sPath + "/FunctionAreas")[j]));
				}
				this._oViewModel.setProperty("/AssuranceFA", aFunctionArea);
				this._oViewModel.setProperty("/AssuranceRC", aRiskCat);
				if (oModel.getProperty(sPath + "/ActivityType/Text").includes("CAI")) {
					this._oViewModel.setProperty("/AssuranceAccess", "Restricted Level 1");
					this._oViewModel.setProperty("/AssuranceAccessTitle", true);
				} else {
					this._oViewModel.setProperty("/AssuranceAccess", this.getModel("viewModel").getProperty("/sDefaultRestriction"));
					this._oViewModel.setProperty("/AssuranceAccessTitle", false);
				}
			}
			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
							oButton.getBinding("type").refresh(true);
						}, 0);
					}
				});
			};

			const fnOrgSelected = async (oController, mSelectedOrgUnit) => {
				oController.closeDialog();
				await oTextObjectDialogHelper.createRelatedTextobject(sType, {
					solutionID: mSelectedOrgUnit.MISSolutionID || mTextObject.MISSolutionID,
					periodID: mSelectedOrgUnit.PeriodID || mTextObject.PeriodID,
					orgUnitID: mSelectedOrgUnit.OrgID || mTextObject.OrgID,
					relation: {
						object: mTextObject,
						path: sRelationNavigation
					},
					defaultFA: this._oViewModel.getProperty("/AssuranceFA"),
					defaultRC: this._oViewModel.getProperty("/AssuranceRC"),
					defaultAccess: this._oViewModel.getProperty("/AssuranceAccess"),
					defaultAccessTitle: this._oViewModel.getProperty("/AssuranceAccessTitle")
				});
				fnRefresh();
			};

			this._getValueHelps().selectOrgUnit(
				this.getView(),
				this.getOwnerComponent().getContentDensityClass(),
				mTextObject.MISSolutionID,
				mTextObject.OrgID,
				mTextObject.PeriodID,
				false,
				fnOrgSelected,
				typeof vAuthorityCheck === "string" ? vAuthorityCheck : !!vAuthorityCheck
			);
		},

		onAddRelated: function(sType, sOriginArea, oContext, sExpands, oButton) {
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = oContext.getModel();

			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
							oButton.getBinding("type").refresh(true);
						}, 0);
					}
				});
			};

			const fnOnObjectSelected = (mSelectedObjects) => {
				RelatedObjectsUtil.createRelations(oContext.getModel(), sPath, mSelectedObjects, fnRefresh);
			};

			this._getValueHelps().selectTextObject(
				this.getView(),
				mTextObject,
				this.getOwnerComponent().getContentDensityClass(),
				mTextObject.MISSolutionID,
				mTextObject.OrgID,
				mTextObject.PeriodID,
				false,
				sOriginArea,
				sType,
				fnOnObjectSelected
			);
		},

		onShowRelatedFindingsForActivities: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			const sExpands = this._getExpandsForRelatedFindingsTable();
			this.getOwnerComponent().getModel("textObjectOptions").setProperty("/mOptions", {
				sPath: sPath,
				oButton: oButton,
				sExpand: this._getExpandsForActivityTable()
			});
			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
							oButton.getBinding("type").refresh(true);
						}, 0);
					}
				});
			};

			this._getPopovers().showRelated(constants.TEXT_OBJECT_TYPES.FINDING, {
				path: sPath,
				periodID: mTextObject.PeriodID,
				source: oButton,

				authEdit: mTextObject.ChangeProperties.AuthEdit,
				canEdit: mTextObject.ChangeProperties.CanEdit,

				showCreateRelated: true,
				canCreateRelated: mTextObject.ChangeProperties.CanCreateRelatedFinding,
				showAddRelated: false,
				showRemoveRelated: false,

				onAddPressed: this.onAddRelated.bind(
					this, constants.TEXT_OBJECT_TYPES.FINDING, constants.LINKING_ORIGIN_AREAS.ACTIVITY, oContext, sExpands, oButton
				),
				onNewPressed: this.onCreateRelated.bind(
					this, constants.TEXT_OBJECT_TYPES.FINDING, oContext, false, sExpands, oButton, "RelatedActivities"
				),
				onAfterChange: fnRefresh,
				onAfterClose: false
			});
		},

		onShowRelatedRisksForActions: function(oEvent) {
			return this.onShowRelatedRisks(oEvent, "RelatedRisks,RelatedRiskIssues,RelatedRiskTrm", constants.LINKING_ORIGIN_AREAS.ACTION);
		},

		onShowRelatedFindingsForActions: function(oEvent) {
			let oButton = oEvent.getSource();
			let oContext = oButton.getBindingContext();
			let sPath = oContext.getPath();
			let mTextObject = oContext.getObject();
			let oModel = this.getModel();
			let sExpands = "RelatedFindings";

			const fnOrgSelected = async (oController, mSelectedOrgUnit) => {
				oController.closeDialog();
				await this.getOwnerComponent().getTextObjectDialogHelper().createRelatedTextobject(constants.TEXT_OBJECT_TYPES.FINDING, {
					solutionID: mSelectedOrgUnit.MISSolutionID || mTextObject.MISSolutionID,
					periodID: mSelectedOrgUnit.PeriodID || mTextObject.PeriodID,
					orgUnitID: mSelectedOrgUnit.OrgID || mTextObject.OrgID,
					relation: {
						object: mTextObject,
						path: "ActionSet"
					}
				});

			};

			const fnCreate = () => {
				this._getValueHelps().selectOrgUnit(
					this.getView(),
					this.getOwnerComponent().getContentDensityClass(),
					mTextObject.MISSolutionID,
					mTextObject.OrgID,
					mTextObject.PeriodID,
					false,
					fnOrgSelected,
					false
				);
			};

			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					}
				});
			};

			this._getPopovers().showRelated(constants.TEXT_OBJECT_TYPES.FINDING, {
				path: sPath,
				periodID: mTextObject.PeriodID,
				source: oButton,

				authEdit: mTextObject.ChangeProperties.AuthEdit,
				canEdit: mTextObject.ChangeProperties.CanEdit,

				showCreateRelated: true,
				canCreateRelated: mTextObject.ChangeProperties.CanCreateRelatedFinding,
				showAddRelated: true,
				canAddRelated: true,
				showRemoveRelated: false,

				onNewPressed: fnCreate,
				onAfterChange: fnRefresh,
				onAddPressed: this.onAddRelated.bind(
					this, constants.TEXT_OBJECT_TYPES.FINDING, constants.LINKING_ORIGIN_AREAS.ACTION, oContext, sExpands, oButton
				),
				onAfterClose: false
			});
		},

		onShowRelatedActionsPopoverForFinding: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			const sExpands = this._getExpandsForFindingTable();
			this.getOwnerComponent().getModel("textObjectOptions").setProperty("/mOptions", {
				sPath: sPath,
				oButton: oButton,
				sExpand: this._getExpandsForFindingTable()
			});
			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
							oButton.getBinding("type").refresh(true);
						}, 0);
					}
				});
			};

			this._getPopovers().showRelated(constants.TEXT_OBJECT_TYPES.ACTION, {
				path: sPath,
				periodID: mTextObject.PeriodID,
				source: oButton,

				authEdit: mTextObject.ChangeProperties.AuthEdit,
				canEdit: mTextObject.ChangeProperties.CanEdit,

				canCreateRelated: mTextObject.ChangeProperties.CanCreateRelatedAction,
				canAddRelated: mTextObject.ChangeProperties.CanAddRelatedAction,
				canRemoveRelated: mTextObject.ChangeProperties.CanDeleteRelatedAction,

				onAddPressed: this.onAddRelated.bind(
					this, constants.TEXT_OBJECT_TYPES.ACTION, constants.LINKING_ORIGIN_AREAS.FINDING, oContext, sExpands, oButton
				),
				onNewPressed: this.onCreateRelated.bind(
					this, constants.TEXT_OBJECT_TYPES.ACTION, oContext, false, sExpands, oButton, "RelatedFindings"
				),
				onAfterChange: fnRefresh,
				onAfterClose: false
			});
		},

		/**
		 * Event handler for the comments button.
		 * @param {object} oEvent the event itself
		 * @param {string} sCreateCommentPath the path to create the comment to
		 * @param {function} fnRefresh the refresh function
		 * @param {boolean} bSupportCopy should it support copy
		 * @param {boolean} bAllowEdit should it be editable
		 */
		onShowCommentsForActivities: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			let bAllowEdit = mTextObject.ChangeProperties.CanEditComment;
			let sCreateCommentPath = oContext.getPath() + "/Comments";

			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": this._getExpandsForActivityTable()
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
						}, 0);
					}
				});
			};

			this._getPopovers().showComments(oButton, sPath + "/Comments", bAllowEdit,
				function onAddComment() {
					this.getOwnerComponent().getTextObjectDialogHelper().createComment(
						sCreateCommentPath,
						this._sMISSolutionID,
						this._sOrgUnitID,
						this._sPeriodID,
						/* onAfterCloseDialog: */
						fnRefresh
					);
				}.bind(this),
				function onCommentSelected(oComment) {
					let oPromise = this.getOwnerComponent().getTextObjectDialogHelper().showComment(
						this._sMISSolutionID, this._sOrgUnitID, oComment.ID, oComment.PeriodID, null, false, false
					);
					oPromise.then( /* onAfterCloseDialog: */ fnRefresh);
				}.bind(this),
				/* onAfterCountChange: */
				fnRefresh,
				function onAfterPopoverClose() {
					//nothing to do here
				},
				constants.MIS_SOLUTIONS.A2A
			);
		},

		/**
		 * Event handler for the comments button.
		 * @param {object} oEvent the event itself
		 * @param {string} sCreateCommentPath the path to create the comment to
		 * @param {function} fnRefresh the refresh function
		 * @param {boolean} bSupportCopy should it support copy
		 * @param {boolean} bAllowEdit should it be editable
		 */
		onShowCommentsForFindings: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			let bAllowEdit = mTextObject.ChangeProperties.CanEditComment;
			let sCreateCommentPath = oContext.getPath() + "/Comments";

			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": this._getExpandsForFindingTable()
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
						}, 0);
					}
				});
			};

			this._getPopovers().showComments(oButton, sPath + "/Comments", bAllowEdit,
				function onAddComment() {
					this.getOwnerComponent().getTextObjectDialogHelper().createComment(
						sCreateCommentPath,
						this._sMISSolutionID,
						this._sOrgUnitID,
						this._sPeriodID,
						/* onAfterCloseDialog: */
						fnRefresh
					);
				}.bind(this),
				function onCommentSelected(oComment) {
					let oPromise = this.getOwnerComponent().getTextObjectDialogHelper().showComment(
						this._sMISSolutionID, this._sOrgUnitID, oComment.ID, oComment.PeriodID, null, false, false
					);
					oPromise.then( /* onAfterCloseDialog: */ fnRefresh);
				}.bind(this),
				/* onAfterCountChange: */
				fnRefresh,
				function onAfterPopoverClose() {
					//nothing to do here
				},
				constants.MIS_SOLUTIONS.A2A
			);
		},

		onPressStrategicObjectives: function() {
			let copyLink = TableLinkUtil.createLink({
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
					new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
					new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
					new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false),
					new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
					new ModelFilter("Inactive", ModelFilterOperator.EQ, false)
				],
				sorters: [
					new Sorter("OrgNameShort", false),
					new Sorter("OrgName", false),
					new Sorter("Perspective", false),
					new Sorter("Subject", false)
				]
			});
			window.open("#/Explorer/StrategicObjectives" + "?l=" + copyLink.split("l=")[1], "_blank");
		},

		onExport: function() {
			let oTextObject = this.getView().getBindingContext().getObject();
			let sServiceUrl = this.getOwnerComponent().getServicePathFromManifest();
			let oExportDialog = ExportA2A.createController(this.getModel("i18n"), this.getView(), this
				.getOwnerComponent().getContentDensityClass(),
				sServiceUrl,
				function() {
					//on dialog close
				});

			oExportDialog.showDialog();
			oExportDialog.loadTextObjects(constants.MIS_SOLUTIONS.A2A, this._sOrgUnitID, this._sPeriodID, oTextObject
				.ChangeProperties, this._oViewModel.getProperty("/RiskMapSetting"));
		},

		onExportRiskIssues: function() {
			const sFilterStateString = TableLinkUtil.serialize(this.byId("riskIssuesTable"), this.getDefaultFilters());
			const sSubTab = this._oNavigationQuery.subTab;
			this._oRiskInMISSolutionUtil.openExport(
				this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, "issue", sFilterStateString, sSubTab
			);
		},

		onExportRisks: function(oEvent) {
			const sFilterStateString = TableLinkUtil.serialize(this.byId("risksTable"), this.getDefaultFilters());
			const sSubTab = this._oNavigationQuery.subTab;
			const sShareType = this._oViewModel.getProperty("/sSelectedRiskShare") || constants.RISK_SHARE
				.EQUINOR_SHARE_ID;

			this._oRiskInMISSolutionUtil.openExport(
				this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, "risk", sFilterStateString, sSubTab,
				sShareType
			);
		},

		onExportMonetaryRisks: function(oEvent) {
			const sFilterStateString = TableLinkUtil.serialize(this.byId("risksTable"), this.getDefaultFilters());
			const sSubTab = this._oNavigationQuery.subTab;
			const sShareType = this._oViewModel.getProperty("/sSelectedRiskShare") || constants.RISK_SHARE
				.EQUINOR_SHARE_ID;

			this._oRiskInMISSolutionUtil.openExport(
				this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, "risk", sFilterStateString, sSubTab,
				sShareType, true
			);
		},

		onExportNonMonetaryRisks: function(oEvent) {
			const sFilterStateString = TableLinkUtil.serialize(this.byId("risksTable"), this.getDefaultFilters());
			const sSubTab = this._oNavigationQuery.subTab;
			const sShareType = this._oViewModel.getProperty("/sSelectedRiskShare") || constants.RISK_SHARE
				.EQUINOR_SHARE_ID;

			this._oRiskInMISSolutionUtil.openExport(
				this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, "risk", sFilterStateString, sSubTab,
				sShareType, false
			);
		},

		onExportRisksSSU: function() {
			const sFilterStateString = TableLinkUtil.serialize(this.byId("risksTable"), this.getDefaultFilters());
			const sSubTab = this._oNavigationQuery.subTab;
			const sShareType = this._oViewModel.getProperty("/sSelectedRiskShare") || constants.RISK_SHARE
				.EQUINOR_SHARE_ID;

			this._oRiskInMISSolutionUtil.openExport(
				this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, "ssu", sFilterStateString, sSubTab,
				sShareType
			);
		},

		onExportRisksBIChart: function() {
			const sFilterStateString = TableLinkUtil.serialize(this.byId("risksTable"), this.getDefaultFilters());
			const sSubTab = this._oNavigationQuery.subTab;
			const sShareType = this._oViewModel.getProperty("/sSelectedRiskShare") || constants.RISK_SHARE
				.EQUINOR_SHARE_ID;

			this._oRiskInMISSolutionUtil.openExport(
				this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, "bi", sFilterStateString, sSubTab,
				sShareType
			);
		},

		onExportTRMChart: function() {
			const sFilterStateString = TableLinkUtil.serialize(this.byId("trmTable"), this.getDefaultFilters());
			const sSubTab = this._oNavigationQuery.subTab;

			this._oRiskInMISSolutionUtil.openExport(
				this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, "trm", sFilterStateString, sSubTab
			);
		},

		onExportRiskResponseMatrixChart: function() {
			const sFilterStateString = TableLinkUtil.serialize(this.byId("riskResponseMatrixTable"), this.getDefaultFilters());
			const sSubTab = this._oNavigationQuery.subTab;

			this._oRiskInMISSolutionUtil.openExport(
				this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, "rrm", sFilterStateString, sSubTab
			);
		},

		onOpenAssurance: function(oEvent) {
			let oDocumentLink = oEvent.getSource().getBindingContext().getObject();
			let oWindow = window.open(oDocumentLink.Link, "_blank");
			oWindow.focus();
		},

		onNavigateToPRRiskInNewTab: function(oEvent) {
			let sPROrgID = oEvent.getSource().getBindingContext().getProperty("PROrgID");
			window.open(this.getRouter().urlForPROrgUnit(sPROrgID) + "/?tab=Risks&subTab=Risks");
		},

		onCreateNewRTRMInDialog: function() {
			this.getOwnerComponent().getTextObjectDialogHelper().createTaskRisk(constants.MIS_SOLUTIONS.A2A, this
				._sOrgUnitID, this._sPeriodID);
		},

		onCreateNewRiskInDialog: function() {
			this.getOwnerComponent().getTextObjectDialogHelper().createRisk(constants.MIS_SOLUTIONS.A2A, this
				._sOrgUnitID, this._sPeriodID);
		},

		onCreateNewRisk: function() {
			this.getRouter().navToNewRisk(constants.MIS_SOLUTIONS.A2A);
		},

		onCreateNewTRM: function() {
			this.getRouter().navToNewTaskRisk(constants.MIS_SOLUTIONS.A2A);
		},

		onCreateNewRiskIssueInDialog: function() {
			this.getOwnerComponent().getTextObjectDialogHelper().createRiskIssue(constants.MIS_SOLUTIONS.A2A, this
				._sOrgUnitID, this._sPeriodID);
		},

		onCreateNewRiskIssue: function() {
			this.getRouter().navToNewRiskIssue(constants.MIS_SOLUTIONS.A2A);
		},

		onCreateNewAction: function() {
			this.getRouter().navToNewAction(constants.MIS_SOLUTIONS.A2A);
		},

		onCreateNewActionInDialog: function() {
			this.getOwnerComponent().getTextObjectDialogHelper().createAction(constants.MIS_SOLUTIONS.A2A, this
				._sOrgUnitID, this._sPeriodID);
		},

		onCreateNewMeeting: function() {
			this.getRouter().navToNewMeeting(constants.MIS_SOLUTIONS.A2A);
		},

		onTRMItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToTRM(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onActionItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToAction(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onRiskItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToRisk(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onRiskActionItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToAction(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onRiskIssueItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToRiskIssue(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onRiskIssueActionItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToAction(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onActivityItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToActivity(
				oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx.getProperty("PeriodID")
			);
		},

		onFindingItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToFinding(
				oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx.getProperty("PeriodID")
			);
		},

		onActionFindingItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToFinding(
				oCtx.getProperty("ObjLinkToFinding/MISSolutionID"),
				oCtx.getProperty("ObjLinkToFinding/ID"),
				false,
				oCtx.getProperty("ObjLinkToFinding/PeriodID")
			);
		},

		onFindingActivityItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToActivity(
				oCtx.getProperty("MISSolutionID"),
				oCtx.getProperty("ActivityInfo/ID"),
				false,
				oCtx.getProperty("PeriodID")
			);
		},

		onActionActivityItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToActivity(
				oCtx.getProperty("ObjLinkToFinding/MISSolutionID"),
				oCtx.getProperty("ObjLinkToFinding/ActivityInfo/ID"),
				false,
				oCtx.getProperty("ObjLinkToFinding/PeriodID")
			);
		},

		onCreateNewIndicator: function() {
			let oIndicatorWizard = IndicatorWizard.createController({
					undefined: this.getModel(),
					vh: this.getModel("vh"),
					i18n: this.getModel("i18n"),
					textObjectRules: this.getModel("textObjectRules"),
					message: this.getModel("message"),
					userContext: this.getModel("userContext"),
					periodsModel: this.getModel("periodsModel"),
					rules: this.getModel("rules")
				},
				function onDialogClose(bCreateSuccessful) {
					if (this._bFromOverview) {
						this.getRouter().removeHashPart("newIndicator");
						this.getRouter().removeHashPart("overview");

						this.byId("overview").refresh();

						if (bCreateSuccessful === true && this._oIndicatorsTable.getBinding("items")) {
							this._oIndicatorsTable.getBinding("items").refresh(true);
						}

						this._bFromOverview = false;
					} else if (this._bFromStrategicPillar) {
						this.getRouter().removeHashPart("newIndicator");
						this.getRouter().removeHashPart("strategicPillar");

						this.byId("strategicPillars").refresh();

						if (bCreateSuccessful === true && this._oIndicatorsTable.getBinding("items")) {
							this._oIndicatorsTable.getBinding("items").refresh(true);
						}

						this._bFromStrategicPillar = false;
					} else if (bCreateSuccessful === true) {
						this._oIndicatorsTable.getBinding("items").refresh(true);
					}
				}.bind(this));
			let oBundle = this.getModel("i18n").getResourceBundle();
			oIndicatorWizard.setDataReference(constants.MIS_SOLUTIONS.A2A, this._sOrgUnitID, this._sPeriodID, this
				._getOrgUnitName(), this._bFromOverview, this._bFromStrategicPillar);
			oIndicatorWizard.setCheckObjectVisibilityAfterCreate(true);
			oIndicatorWizard.setRouter(this.getRouter());
			oIndicatorWizard.setTitle(oBundle.getText("reportTemplateNewIndicatorButtonText"));
			//oIndicatorWizard.setDefaultTitle(oBundle.getText("indicatorNewIRIndicatorWizardDefaultTitle"));
			oIndicatorWizard.showDialog();
		},

		onMeetingItemPress: function(oEvent) {
			const oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToMeeting(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"), "", this._oViewModel.getProperty("/RiskMapSetting"));
		},

		onStartMeetingPressed: function(oEvent) {
			this.getOwnerComponent().startMeeting(constants.MIS_SOLUTIONS.A2A, oEvent.getSource().getBindingContext()
				.getProperty("ID"));
		},

		/**
		 * the user clicked on one of the 2nd level tabs.
		 * trigger navigation to this tab.
		 */
		onTabSelect: function() {
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			this.getRouter().navToA2ATab({
				sTabKey: sTabKey
			});
		},

		/**
		 * Returns either the Risk- or the RiskAction Table depending on the currently shown tab.
		 * This is used to create the correct link containing the table state for the chart dialog's GetLink-Feature
		 * @returns {object} either a reference to the riskActionTable or the risksTable
		 */
		getCurrentRiskTable: function() {
			switch (this._oViewModel.getProperty("/sSelectedSubTabKey")) {
				case "RiskActions":
					return this.byId("riskActionsTable");
				case "RiskAssurance":
					return this.byId("riskAssuranceTable");
				case "RiskResponse":
					return this.byId("riskResponseTable");
				default:
					return this.byId("risksTable");
			}
		},

		getCurrentTrmTable: function() {
			switch (this._oViewModel.getProperty("/sSelectedSubTabKey")) {
				case "TaskRiskActions":
					return this.byId("taskRiskActionsTable");

				default:
					return this.byId("trmTable");
			}
		},


		/**
		 * the user clicked on one of the 3rd level tabs (contained in risks).
		 * trigger navigation to this tab.
		 */
		onSubTabSelect: function() {
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			let sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
			if (sSubTabKey === "Findings" || sSubTabKey === "Actions") {
				this.getRouter().navToA2ATab({
					sTabKey: sTabKey,
					sSubTab: sSubTabKey,
					orgUnitOnly: true
				});
			} else if (sSubTabKey === "RiskResponse") {
				this.getRouter().navToA2ATab({
					sTabKey: sTabKey,
					sSubTab: sSubTabKey,
					sVeiwTab: "R",
					closedActionsOnly: false
				});
			} else {
				this.getRouter().navToA2ATab({
					sTabKey: sTabKey,
					sSubTab: sSubTabKey
				});
			}
		},

		onSubViewTabSelect: function() {
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			let sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
			let sVeiwTabKey = this._oViewModel.getProperty("/sSelectedViewTabKey");
			this.getRouter().navToA2ATab({
				sTabKey: sTabKey,
				sSubTab: sSubTabKey,
				sVeiwTab: sVeiwTabKey,
				closedActionsOnly: false
			});
		},

		onNewChartOne: function(oEvent) {
			this._oRiskInMISSolutionUtil.newChartOne(oEvent, this._sOrgUnitID);
		},


		onNewChartTwo: function(oEvent) {
			this._oRiskInMISSolutionUtil.newChartTwo(oEvent, this._sOrgUnitID);
		},

		_createdShowOnRadarChartEntries: {},

		onNewShowOnRadarChart: function(oEvent) {
			let oSource = oEvent.getSource();
			let oContext = oSource.getBindingContext();
			let bSelected = oSource.getSelected();

			if (!this._createdShowOnRadarChartEntries[oContext.getPath()]) {
				let oModel = this.getModel();

				let sCreatePath = oContext.getPath() + "/ShowOnRadarChart";

				let oNewContext = oModel.createEntry(sCreatePath);

				oModel.setProperty("OrgID", this._sOrgUnitID, oNewContext);
				oModel.setProperty("Show", bSelected, oNewContext);

				oSource.setBindingContext(oNewContext);
				oSource.bindProperty("selected", {
					path: "Show",
					mode: "TwoWay"
				});

				// If this is already a newly created entry, do not create another one.
				this._createdShowOnRadarChartEntries[oNewContext.getPath()] = true;
			}
		},

		onResponsibleValueHelp: function(oEvent) {
			let oModel = this.getOwnerComponent().getModel();
			let oInput = oEvent.getSource();
			this._getTableUtil().showResponsibleValueHelp(oModel, oInput);
		},

		onValueHelpPersonMulti: function(oEvent) {
			let oModel = this.getOwnerComponent().getModel();
			let oInput = oEvent.getSource();
			this._getTableUtil().showMultiResponsibleValueHelp(oModel, oInput);
		},

		onOwnerValueHelp: function(oEvent) {
			let oModel = this.getOwnerComponent().getModel();
			let oInput = oEvent.getSource();
			this._getTableUtil().showResponsibleValueHelp(oModel, oInput);
		},

		onOrganizerValueHelp: function(oEvent) {
			let oModel = this.getOwnerComponent().getModel();
			let oInput = oEvent.getSource();
			this._getTableUtil().showResponsibleValueHelp(oModel, oInput);
		},

		onValueHelpRiskFactorType: async function(oEvent) {
			const oSource = oEvent.getSource();
			const oDialog = new ValueHelpTreeDialog();
			this.getView().addDependent(oDialog);

			try {
				const aEntities = await oDialog.show({
					title: "{i18n>generalRiskFactorVHDialogTitle}",

					label1: "{i18n>RiskFactor}",
					text1: "{FactorType}",

					tokens: oSource.getTokens(),
					keyName: "FactorTypeID",
					textName: "FactorType",
					useGroupMode: true,
					groupProperty: "FactorType",
					enableSelectAll: false,

					rowBinding: {
						path: "/RiskFactorTypeVHSet",
						parameters: {
							numberOfExpandedLevels: 1,
							treeAnnotationProperties: {
								hierarchyLevelFor: "Level",
								hierarchyParentNodeFor: "ParentID",
								hierarchyNodeFor: "FactorTypeID",
								hierarchyDrillStateFor: "DrillState"
							}
						}
					}
				});

				// OK pressed
				oSource.destroyTokens();
				aEntities.map(mEntity => {
					const oToken = new Token({
						key: mEntity["FactorTypeID"],
						text: mEntity["FactorType"],
						customData: new CustomData({
							key: "RiskFactorTypeID",
							writeToDom: true
						})
					});
					oToken.data("entity", mEntity);
					oSource.addToken(oToken);
				});
			} catch (ex) {
				// Cancel pressed, ignore
			}

			oDialog.destroy();

		},

		onShowRiskMapChartInDialog: function(oEvent) {
			let sMapId;

			if (oEvent === "Map") {
				sMapId = this._oRiskMapChart.getId();
			} else if (oEvent === "MonMap") {
				sMapId = this._oRiskMonetaryChart.getId();
			} else if (oEvent === "NonMonMap") {
				sMapId = this._oRiskNonMonetaryChart.getId();
			} else {
				sMapId = oEvent.getParameter("id");
			}
			this._oRiskInMISSolutionUtil.showRiskMapChartInDialog(this._sMISSolutionID, sMapId);
		},

		onShowRiskActionsMapChartInDialog: function(oEvent) {
			let sMapId;

			if (oEvent === "Map") {
				sMapId = this.getView().byId("riskActionsMapChart").getId();
			} else if (oEvent === "MonMap") {
				sMapId = this.getView().byId("riskActionsMonChart").getId();
			} else if (oEvent === "NonMonMap") {
				sMapId = this.getView().byId("riskActionsNonMonChart").getId();
			} else {
				sMapId = oEvent.getParameter("id");
			}

			this._oRiskInMISSolutionUtil.showRiskActionsMapChartInDialog(this._sMISSolutionID, sMapId);
		},

		onShowRiskAssuMapChartInDialog: function(oEvent) {
			let sMapId;

			if (oEvent === "Map") {
				sMapId = this.getView().byId("riskAssuranceMapChart").getId();
			} else if (oEvent === "MonMap") {
				sMapId = this.getView().byId("riskAssuMonChart").getId();
			} else if (oEvent === "NonMonMap") {
				sMapId = this.getView().byId("riskAssuNonMonChart").getId();
			} else {
				sMapId = oEvent.getParameter("id");
			}
			this._oRiskInMISSolutionUtil.showRiskAssuMapChartInDialog(this._sMISSolutionID, sMapId);
		},

		onShowRiskResponseMapChartInDialog: function(oEvent) {
			let sMapId;

			if (oEvent === "Map") {
				sMapId = this.getView().byId("riskResponseMapChart").getId();
			} else if (oEvent === "MonMap") {
				sMapId = this.getView().byId("riskResponseMapChartMonetary").getId();
			} else if (oEvent === "NonMonMap") {
				sMapId = this.getView().byId("riskResponseMapChartNonMon").getId();
			} else {
				sMapId = oEvent.getParameter("id");
			}
			this._oRiskInMISSolutionUtil.showRiskResponseMapChartInDialog(this._sMISSolutionID, sMapId);
		},

		onShowTRMChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showTRMChartInDialog(this._sMISSolutionID);
		},

		onShowTRMActionChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showTRMActionChartInDialog(this._sMISSolutionID);
		},

		onShowRiskResponseMatrixChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskResponseMatrixChartInDialog(this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID);
		},

		onShowRiskSSUChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskSSUChartInDialog(this._sMISSolutionID);
		},

		onShowRiskBIChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskBIChartInDialog(this._sMISSolutionID);
		},

		onShowRiskActionsSSUChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskActionsSSUChartInDialog(this._sMISSolutionID);
		},

		onShowRiskActionsBIChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskActionsBIChartInDialog(this._sMISSolutionID);
		},

		onShowRiskAssuSSUChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskAssuSSUChartInDialog(this._sMISSolutionID);
		},

		onShowRiskResponseSSUChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskResponseSSUChartInDialog(this._sMISSolutionID);
		},

		onShowRiskResponseBIChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskResponseBIChartInDialog(this._sMISSolutionID);
		},

		onShowRiskAssuBIChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskAssuBIChartInDialog(this._sMISSolutionID);
		},

		onShowRiskRadarChartInDialog: function(oEvent) {
			this._showRiskRadarChartInDialog(this._oRiskRadarChart, this._aChartIssueFilter);
		},

		onShowRiskIssueResponeRadarChartInDialog: function(oEvent) {
			this._showRiskRadarChartInDialog(this._oRiskIssueResponseRadarChart, this._aChartIssueFilter);
		},

		onShowRiskActionsRadarChartInDialog: function(oEvent) {
			this._showRiskRadarChartInDialog(this._oRiskActionsRadarChart, null);
		},

		onShowRiskAssuRadarChartInDialog: function(oEvent) {
			this._showRiskRadarChartInDialog(this._oRiskAssuRadarChart, null);
		},

		_showRiskRadarChartInDialog: function(oChart, aAdditionalFilters) {
			//let sPeriodID = oChart.getBindingContext().getProperty("PeriodID");

			let oDialogController = RiskRadarChartDialog.createRiskRadarChartController(this.getView(),
				this.getOwnerComponent().getContentDensityClass(),
				function() {
					//on dialog close
				});

			let oContext = oChart.getBindingContext() ? oChart.getBindingContext() : oDialogController.oView.getBindingContext();
			let sPeriodID = this._sPeriodID;
			let sOrgID = oContext.getProperty("OrgID");
			oDialogController.enableEditMode(
				oContext.getProperty("ChangeProperties/AuthEditRiskIssues"),
				oContext.getProperty("ChangeProperties/CanEditRisks")
			);

			let sRiskTab = this._oViewModel.getProperty("/sSelectedSubTabKey");

			oDialogController.loadRiskIssues(
				oChart,
				constants.MIS_SOLUTIONS.A2A,
				sOrgID,
				sPeriodID,
				aAdditionalFilters,
				sRiskTab === "RiskIssueActions" ? this._oRiskIssueActionsTable : sRiskTab === "RiskIssueAssurance" ? this._oRiskIssueAssuTable :
				sRiskTab === "RiskIssueResponse" ? this._oRiskIssuesResponseTable : this._oRiskIssuesTable
			);
			oDialogController.showRadarChartDialog();
		},

		onRiskActionDataUpdate: function(oEvent) {
			this._oRiskInMISSolutionUtil.onRiskActionDataUpdate(oEvent);
		},

		onRiskActivityDataUpdate: function(oEvent) {
			this._oRiskInMISSolutionUtil.onRiskActivityDataUpdate(oEvent);
		},

		onRiskDataUpdate: function(oEvent) {
			this._oRiskInMISSolutionUtil.onRiskDataUpdate(oEvent);
		},

		onRiskResponseDataUpdate: function(oEvent) {
			this._oRiskInMISSolutionUtil.onRiskResponseDataUpdate(oEvent);
		},

		onTRMDataUpdate: function(oEvent) {
			this._oRiskInMISSolutionUtil.onTRMDataUpdate(oEvent);
		},

		onTrmActionDataUpdate: function(oEvent) {
			//let aAdditionalFilters = oEvent.getParameter("filters");
			this._oRiskInMISSolutionUtil.onTrmActionDataUpdate(oEvent);
		},

		onRiskIssueActionDataUpdate: function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartIssueFilter = aAdditionalFilters;
			this._bindIssueChart(this._oRiskActionsRadarChart, aAdditionalFilters ? aAdditionalFilters : [], "bubbles", this._oRiskActionsRadarChartTemplate);
		},

		onRiskIssueAssuranceDataUpdate: function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartIssueFilter = aAdditionalFilters;
			this._bindIssueChart(this._oRiskAssuRadarChart, aAdditionalFilters ? aAdditionalFilters : [], "bubbles", this._oRiskAssuRadarChartTemplate);
		},

		onRiskIssueDataUpdate: function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartIssueFilter = aAdditionalFilters;
			this._bindIssueChart(this._oRiskRadarChart, aAdditionalFilters ? aAdditionalFilters : [], "bubbles", this._oRiskRadarChartTemplate);
		},

		onRiskIssueResponseDataUpdate: function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartIssueFilter = aAdditionalFilters;
			this._bindIssueChart(this._oRiskIssueResponseRadarChart, aAdditionalFilters ? aAdditionalFilters : [], "bubbles", this
				._oRiskIssueResponseRadarChartTemplate);
		},

		onRiskResponseMatrixDataUpdate: function(oEvent) {
			this._oRiskInMISSolutionUtil.onRiskResponseMatrixDataUpdate(oEvent);
		},

		onRiskShareSelectionChange: function(oEvent) {
			const oRouter = this.getRouter();

			const sSelectedPeriod = this.getModel("periodsModel").getProperty("/sSelectedPeriod");
			const sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			const sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");

			oRouter.navToPeriodAndTab(sSelectedPeriod, sTabKey, sSubTabKey, true);
		},

		onRiskTableModeSwitch: function(oEvent) {
			this._oViewModel.setProperty("/bEditMode", oEvent.getParameter("bEditMode"));
		},

		onTRMTableModeSwitch: function(oEvent) {
			this._oViewModel.setProperty("/bEditMode", oEvent.getParameter("bEditMode"));
		},

		onShowRiskDefaultsDialog: function(oEvent) {
			const oModel = this.getView().getModel("orgDefaults");
			const oContext = this.getView().getBindingContext("orgDefaults");
			let oThat = this;
			oModel.setProperty("/RiskMap", "Combined map");
			Dialogs.confirm({
				content: "mis.features.a2a.risk.DefaultsDialogContent",
				controller: this,
				title: "{i18n>riskDefaultsDialogTitle}",
				classes: "misRiskDefaultsDialog",
				state: "None",
				models: {
					orgDefaults: oModel,
					i18n: this.getView().getModel("i18n"),
					vh: this.getView().getModel("vh")
				},
				contexts: {
					orgDefaults: oContext
				},
				confirm: {
					text: "{i18n>generalSaveButtonText}"
				},
				reject: {
					text: "{i18n>generalCancelButtonText}"
				}
			}).then(function() {
				// Save
				return new Promise(function(fnResolve, fnReject) {
					if (oModel.hasPendingChanges()) {
						oModel.submitChanges({
							success: function(oData) {
								if (oThat._oViewModel.getProperty("/RiskMapSetting") === "2") {
									oThat._oRiskInMISSolutionUtil._bindChart(oThat._oRiskMonetaryChart, oThat
										._oRiskMapChartTemplate,
										oThat._oRisksTable
										._currentFilters, "items", "bg-map-chart", "ShowOnPlotChartFlag", true);
									oThat._oRiskInMISSolutionUtil._bindChart(oThat._oRiskNonMonetaryChart,
										oThat._oRiskMapChartTemplate, oThat._oRisksTable
										._currentFilters, "items", "bg-map-chart", "ShowOnPlotChartFlag", false);
								} else {
									oThat._oRiskInMISSolutionUtil._bindChart(oThat._oRiskMapChart, oThat._oRiskMapChartTemplate,
										[], "items", "bg-map-chart", "ShowOnPlotChartFlag", undefined);
								}
								oThat.loadA2AMonetaryAndNonMonetaryTile();
								oThat._oRiskInMISSolutionUtil._bindRiskActionMapData(oThat._sMISSolutionID, oThat._sOrgUnitID, oThat
									._sPeriodID);
								oThat._oRiskInMISSolutionUtil._bindRiskAssuMapData(oThat._sMISSolutionID, oThat._sOrgUnitID, oThat
									._sPeriodID);
								oThat._oRiskInMISSolutionUtil._bindRiskResponseMapData(oThat._sMISSolutionID, oThat._sOrgUnitID,
									oThat
									._sPeriodID);
							},
							error: fnReject
						});
					} else {
						fnResolve();
					}
				});
			}, function() {
				// Cancel - ignore
				if (oModel.hasPendingChanges()) {
					oModel.resetChanges();
				}

			}).catch(function(oError) {
				// Error saving - also ignored since an error message from the back-end is shown on screen.
			});
		},
		onIndicatorTableModeSwitch: function(oEvent) {
			let indFutureButton = this.byId("filterIndicatorFuture");
			if (oEvent.getParameter("bEditMode")) {
				indFutureButton.addStyleClass("IndEditMode");
			} else {
				indFutureButton.removeStyleClass("IndEditMode");
			}
		},

		onIndicatorDataUpdate: function(oEvent) {
			let aFilters = oEvent.getParameter("filters");
			let aSorters = oEvent.getParameter("bindingInfo").binding.aSorters;
			let oBinding = oEvent.getParameter("bindingInfo");
			const oInfoToolbar = this._oIndicatorsTable.getInfoToolbar();
			const indFilterIndex = oBinding.filters.findIndex(filter => filter.sPath === "IndPerfOverview");
			const dashboardFilterIndex = oBinding.filters.findIndex(filter => filter.sPath === "DashboardPosition");
			const indSortIndex = oBinding.binding.aSorters.findIndex(filter => filter.sPath === "IndPerfOverview");
			const dashSortFilterIndex = oBinding.binding.aSorters.findIndex(filter => filter.sPath === "DashboardPosition");
			if ((indFilterIndex === -1 || dashboardFilterIndex === -1) && aFilters) {
				for (let i = aFilters.length - 1; i >= 0; i--) {
					if ((aFilters[i].sPath === "IndPerfOverview" || aFilters[i].sPath === "DashboardPosition") && this._sPeriodID === constants.PERIODS
						.FUTURE_ID) {
						aFilters.splice(i, 1);
					} else if (this._oViewModel.getProperty("/sSelectedSegment") === constants.SELECTED_KEY_INDICATOR.PERF && aFilters[i].sPath ===
						"IndPerfOverview") {
						aFilters.splice(i, 1);
					}
				}

				oInfoToolbar.setVisible(aFilters.length > 0);
				oInfoToolbar.getContent()[0].setText(this._oIndicatorsTable.getViewSettingsDialog().getSelectedFilterString());
				this._oIndicatorsTable.getBinding("items").filter(aFilters);
			}
			if ((indSortIndex === -1 || dashSortFilterIndex === -1) && aSorters) {
				for (let i = aSorters.length - 1; i >= 0; i--) {
					if ((aSorters[i].sPath === "IndPerfOverview" || aSorters[i].sPath === "DashboardPosition") && this._sPeriodID === constants.PERIODS
						.FUTURE_ID) {
						aSorters.splice(i, 1);
					}
				}
				this._oIndicatorsTable.getBinding("items").sort(aSorters);
			}
		},
		_getSortFilterIndicator: function(sSelectedKey) {

			const oFilterItems = this._oIndicatorsTable.getViewSettingsDialog().getFilterItems();
			const oPerfFilter = oFilterItems.find(item => item.getProperty("key") === "IndPerfOverview");
			const oDashFilter = oFilterItems.find(item => item.getProperty("key") === "DashboardPosition");
			let oi18nModel = this.getView().getModel("i18n").getResourceBundle();

			const oSortItems = this._oIndicatorsTable.getViewSettingsDialog().getSortItems();
			const oPerfSort = oSortItems.find(item => item.getProperty("key") === "IndPerfOverview");
			const oDashSort = oSortItems.find(item => item.getProperty("key") === "DashboardPosition");


			if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
				if (oPerfFilter) {
					this._oIndicatorsTable.getViewSettingsDialog().removeFilterItem(oPerfFilter);
				}
				if (oDashFilter) {
					this._oIndicatorsTable.getViewSettingsDialog().removeFilterItem(oDashFilter);
				}
				if (oPerfSort) {
					this._oIndicatorsTable.getViewSettingsDialog().removeSortItem(oPerfSort);
				}
				if (oDashSort) {
					this._oIndicatorsTable.getViewSettingsDialog().removeSortItem(oDashSort);
				}
			} else if (sSelectedKey === constants.SELECTED_KEY_INDICATOR.PERF) {
				this._oIndicatorsTable.getViewSettingsDialog().removeFilterItem(oPerfFilter);
				if (!oDashFilter) {
					this._oIndicatorsTable.getViewSettingsDialog().insertFilterItem(new ViewSettingsFilterItem({
						text: oi18nModel.getText("indicatorDashboardToggle"),
						multiSelect: true,
						key: "DashboardPosition",
						items: [
							new ViewSettingsItem({
								text: oi18nModel.getText("generalYes"),
								customData: [{
									key: "filterOperator",
									value: "LT"
								}],
								key: "DashboardPosition|9999"
							}),
							new ViewSettingsItem({
								text: oi18nModel.getText("generalNo"),
								customData: [{
									key: "filterOperator",
									value: "EQ"
								}],
								key: "DashboardPosition|9999"
							})
						]
					}), 5);
				}

				if (!oDashSort) {
					this._oIndicatorsTable.getViewSettingsDialog().insertSortItem(new ViewSettingsItem({
						text: oi18nModel.getText("indicatorDashboardToggle"),
						key: "DashboardPosition"
					}), 5);
				}

			} else if (sSelectedKey !== constants.SELECTED_KEY_INDICATOR.PERF) {
				if (!oPerfFilter) {
					this._oIndicatorsTable.getViewSettingsDialog().insertFilterItem(new ViewSettingsFilterItem({
						text: oi18nModel.getText("indicatorPerformanceToggle"),
						multiSelect: true,
						key: "IndPerfOverview",
						items: [
							new ViewSettingsItem({
								text: oi18nModel.getText("generalYes"),
								key: "IndPerfOverview|true"
							}),
							new ViewSettingsItem({
								text: oi18nModel.getText("generalNo"),
								key: "IndPerfOverview|false"
							})
						]
					}), 5);
				}

				if (!oPerfSort) {
					this._oIndicatorsTable.getViewSettingsDialog().insertSortItem(new ViewSettingsItem({
						text: oi18nModel.getText("indicatorPerformanceToggle"),
						key: "IndPerfOverview"
					}), 5);
				}

				if (!oDashFilter) {
					this._oIndicatorsTable.getViewSettingsDialog().insertFilterItem(new ViewSettingsFilterItem({
						text: oi18nModel.getText("indicatorDashboardToggle"),
						multiSelect: true,
						key: "DashboardPosition",
						items: [
							new ViewSettingsItem({
								text: oi18nModel.getText("generalYes"),
								customData: [{
									key: "filterOperator",
									value: "LT"
								}],
								key: "DashboardPosition|9999"
							}),
							new ViewSettingsItem({
								text: oi18nModel.getText("generalNo"),
								customData: [{
									key: "filterOperator",
									value: "EQ"
								}],
								key: "DashboardPosition|9999"
							})
						]
					}), 6);
				}

				if (!oDashSort) {
					this._oIndicatorsTable.getViewSettingsDialog().insertSortItem(new ViewSettingsItem({
						text: oi18nModel.getText("indicatorDashboardToggle"),
						key: "DashboardPosition"
					}), 6);
				}
			}
		},

		onFilterIndicator: function(oEvent) {
			let sSelectedKey = constants.SELECTED_KEY_INDICATOR.ALL;

			this._oIndicatorsTable.setShowRefreshButton(true);

			if (oEvent === undefined) {
				if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
					sSelectedKey = this.getView().byId("filterIndicatorFuture").getSelectedKey();
					this.getModel("viewModel").setProperty("/sSelectedSegmentFuture", sSelectedKey);
				} else {
					sSelectedKey = this.getView().byId("filterIndicator").getSelectedKey();
					this.getModel("viewModel").setProperty("/sSelectedSegmentNotFuture", sSelectedKey);
				}
			} else {
				sSelectedKey = oEvent.getParameter("item").getKey();
				if (oEvent.getSource().getId().includes("filterIndicatorFuture")) {
					this.getModel("viewModel").setProperty("/sSelectedSegmentFuture", sSelectedKey);
				} else {
					this.getModel("viewModel").setProperty("/sSelectedSegmentNotFuture", sSelectedKey);
				}
			}

			this.getModel("viewModel").setProperty("/sSelectedSegment", sSelectedKey);
			this._getSortFilterIndicator(sSelectedKey);

			if (sSelectedKey === constants.SELECTED_KEY_INDICATOR.NONPUB) {
				this._bindTextObjectTable(this._oIndicatorsTable, {
					path: this._sPeriodID === constants.PERIODS.FUTURE_ID ? "/IndicatorVariantSet" : "/IndicatorPeriodVariantSet",
					solutionID: constants.MIS_SOLUTIONS.A2A,
					orgUnitID: this._sOrgUnitID,
					periodID: this._sPeriodID,
					expand: this._getExpandsForIndicatorTable(),
					columnConfig: mainExport.createColumnConfig("Indicator", this.getView().getModel("i18n").getResourceBundle()),
					viewName: "mis.features.a2a.Indicators",
					source: "A2A Specific",
					additionalFilters: [
						new ModelFilter("PublishingMode", ModelFilterOperator.EQ, constants.PUBLISHING_MODE.PUBLISH),
						new ModelFilter("PublishingMode", ModelFilterOperator.EQ, ""),
						new ModelFilter("PublishingStatusID", ModelFilterOperator.EQ, constants.PUBLISHING_STATUS.NOTPUBLISHED)
					]
				});
			} else if (sSelectedKey === constants.SELECTED_KEY_INDICATOR.PUBLISH) {
				this._bindTextObjectTable(this._oIndicatorsTable, {
					path: this._sPeriodID === constants.PERIODS.FUTURE_ID ? "/IndicatorVariantSet" : "/IndicatorPeriodVariantSet",
					solutionID: constants.MIS_SOLUTIONS.A2A,
					orgUnitID: this._sOrgUnitID,
					periodID: this._sPeriodID,
					expand: this._getExpandsForIndicatorTable(),
					columnConfig: mainExport.createColumnConfig("Indicator", this.getView().getModel("i18n").getResourceBundle()),
					viewName: "mis.features.a2a.Indicators",
					source: "A2A Specific",
					additionalFilters: [
						new ModelFilter("PublishingMode", ModelFilterOperator.EQ, constants.PUBLISHING_MODE.PUBLISH),
						new ModelFilter("PublishingMode", ModelFilterOperator.EQ, ""),
						new ModelFilter("PublishingStatusID", ModelFilterOperator.EQ, constants.PUBLISHING_STATUS.PUBLISHED)
					]
				});
			} else if (sSelectedKey === constants.SELECTED_KEY_INDICATOR.LIVE) {
				this._bindTextObjectTable(this._oIndicatorsTable, {
					path: this._sPeriodID === constants.PERIODS.FUTURE_ID ? "/IndicatorVariantSet" : "/IndicatorPeriodVariantSet",
					solutionID: constants.MIS_SOLUTIONS.A2A,
					orgUnitID: this._sOrgUnitID,
					periodID: this._sPeriodID,
					expand: this._getExpandsForIndicatorTable(),
					columnConfig: mainExport.createColumnConfig("Indicator", this.getView().getModel("i18n").getResourceBundle()),
					viewName: "mis.features.a2a.Indicators",
					source: "A2A Specific",
					additionalFilters: [
						new ModelFilter("PublishingMode", ModelFilterOperator.EQ, constants.PUBLISHING_MODE.LIVE)
					]
				});
			} else if (sSelectedKey === constants.SELECTED_KEY_INDICATOR.PERF) {
				this._bindTextObjectTable(this._oIndicatorsTable, {
					path: this._sPeriodID === constants.PERIODS.FUTURE_ID ? "/IndicatorVariantSet" : "/IndicatorPeriodVariantSet",
					solutionID: constants.MIS_SOLUTIONS.A2A,
					orgUnitID: this._sOrgUnitID,
					periodID: this._sPeriodID,
					expand: this._getExpandsForIndicatorTable(),
					columnConfig: mainExport.createColumnConfig("Indicator", this.getView().getModel("i18n").getResourceBundle()),
					viewName: "mis.features.a2a.Indicators",
					source: "A2A Specific",
					additionalFilters: [
						new ModelFilter("IndPerfOverview", ModelFilterOperator.EQ, true)
					]
				});
			} else if (sSelectedKey === constants.SELECTED_KEY_INDICATOR.MANUAL) {
				this._bindTextObjectTable(this._oIndicatorsTable, {
					path: this._sPeriodID === constants.PERIODS.FUTURE_ID ? "/IndicatorVariantSet" : "/IndicatorPeriodVariantSet",
					solutionID: constants.MIS_SOLUTIONS.A2A,
					orgUnitID: this._sOrgUnitID,
					periodID: this._sPeriodID,
					expand: this._getExpandsForIndicatorTable(),
					columnConfig: mainExport.createColumnConfig("Indicator", this.getView().getModel("i18n").getResourceBundle()),
					viewName: "mis.features.a2a.Indicators",
					source: "A2A Specific",
					additionalFilters: [
						new ModelFilter("GeneratingMethod", ModelFilterOperator.EQ, "1")
					]
				});
			} else {
				this._bindTextObjectTable(this._oIndicatorsTable, {
					path: this._sPeriodID === constants.PERIODS.FUTURE_ID ? "/IndicatorVariantSet" : "/IndicatorPeriodVariantSet",
					solutionID: constants.MIS_SOLUTIONS.A2A,
					orgUnitID: this._sOrgUnitID,
					periodID: this._sPeriodID,
					expand: this._getExpandsForIndicatorTable(),
					columnConfig: mainExport.createColumnConfig("Indicator", this.getView().getModel("i18n").getResourceBundle()),
					viewName: "mis.features.a2a.Indicators",
					source: "A2A Specific"
				});
			}
		},

		onCreateNewActivity: function(oEvent) {
			this.getRouter().navToNewActivity(constants.MIS_SOLUTIONS.A2A);
		},


		onSelectOrgUnitValueHelp: function(oEvent) {
			let oInput = oEvent.getSource();

			this._getValueHelps().selectSolutionAndOrgUnit(
				this.getView(),
				this.getOwnerComponent().getContentDensityClass(),
				[constants.MIS_SOLUTIONS.A2A],
				this._sMISSolutionID,
				null, // No preselected org unit in org hierarchy
				constants.PERIODS.CURRENT_ID,
				false,
				function onOrgUnitSelected(oController, oSelectedOrgUnit) {
					if (!oSelectedOrgUnit) {
						return;
					}

					oInput.removeAllTokens();
					oInput.addToken(new sap.m.Token({
						key: oSelectedOrgUnit.OrgID,
						text: oSelectedOrgUnit.OrgName
					}));

					oController.closeDialog();
				},
				function onSolutionChanged(oController, sSolutionID) {
					/* noop */
				},
				constants.ORGUNIT_AUTH_FIELDS.AUTH_EDIT_ACTIONS
			);
		},

		onOrgUnitFilterPressed: function(oEvent) {
			const bThisUnitOnly = oEvent.getSource().getPressed();
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			let sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
			this.getRouter().navToA2ATab({
				sTabKey: sTabKey,
				sSubTab: sSubTabKey,
				orgUnitOnly: bThisUnitOnly
			});
		},

		onExcelExport: async function() {
			this._oAssuranceActionsTable.setBusy(true);
			let sOrigin = constants.ORIGIN_AREAS.A2A;
			await AssuranceActionExcelExport.exportToExcel(sOrigin, this.getView().getModel(), this._oAssuranceActionsTable.getBindingInfo("items"));
			this._oAssuranceActionsTable.setBusy(false);
		},

		onPressRiskLink: function(oEvent) {
			sap.m.URLHelper.redirect("#/" + oEvent.getSource().getBindingContext().getProperty("MISSolutionID") + "/risk/" + oEvent.getSource()
				.getBindingContext().getProperty("ID") + "/" + oEvent
				.getSource().getBindingContext().getProperty("PeriodID"));
		},

		onPressRiskActionLink: function(oEvent) {
			sap.m.URLHelper.redirect("#/" + oEvent.getSource().getBindingContext().getProperty("ObjLinkToAction/MISSolutionID") + "/action/" + oEvent
				.getSource().getBindingContext().getProperty("ObjLinkToAction/ID") + "/" + oEvent
				.getSource().getBindingContext().getProperty("ObjLinkToAction/PeriodID"));
		},

		onPressRiskActivityLink: function(oEvent) {
			sap.m.URLHelper.redirect("#/" + oEvent.getSource().getBindingContext().getProperty("ObjLinkToActivity/MISSolutionID") + "/activity/" + oEvent
				.getSource().getBindingContext().getProperty("ObjLinkToActivity/ID") + "/" + oEvent
				.getSource().getBindingContext().getProperty("ObjLinkToActivity/PeriodID"));
		},

		onPressRiskIssueLink: function(oEvent) {
			sap.m.URLHelper.redirect("#/" + oEvent.getSource().getBindingContext().getProperty("MISSolutionID") + "/riskissue/" + oEvent.getSource()
				.getBindingContext().getProperty("ID") + "/" + oEvent
				.getSource().getBindingContext().getProperty("PeriodID"));
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterTRMImpact: function(sValue) {
			if (sValue && sValue != "") {
				return ["", "Low", "Medium", "High"][parseInt(sValue)];
			}
		},

		_formatterTRMDownImpact: function(sValue) {
			if (sValue) {
				return ["", "Very Low", "Low", "Medium", "High", "Very High"][parseInt(sValue)];
			}
		},

		formatActivity: relatedActivityFormatter,
		_formatterRiskIssueCategoryWithPrefix: function(sRiskCategory1, sRiskCategory2) {
			if (sRiskCategory2) {
				return sRiskCategory1 + " / " + sRiskCategory2;
			} else {
				return sRiskCategory1;
			}
		},

		_formatterUrlForAction: function(sID) {
			return this.getRouter().urlForAction(sID);
		},

		_formatterUrlForRiskIssue: function(sID) {
			return this.getRouter().urlForRiskIssue(sID);
		},

		_formatterUrlForRiskTrm: function(sID) {
			return this.getRouter().urlForRiskTrm(sID);
		},

		_formatterUrlForActivities: function(sID) {
			if (!sID) {
				return "";
			}
			return this.getRouter().urlForActivity(sID);
		},

		_formatterUrlForRiskResponse: function(sID, sTextObjectType) {
			if (sID && sTextObjectType) {
				if (sTextObjectType === 'R') {
					return this.getRouter().urlForRisk(sID);
				} else {
					return this.getRouter().urlForRiskIssue(sID);
				}
			}
		},

		_formatterUrlForFinding: function(sID) {
			return this.getRouter().urlForFinding(sID);
		},

		_formatterUrlForActvity: function(sID) {
			return this.getRouter().urlForActivity(sID);
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},

		_formatTrmRiskManagersTooltip: function(aPerson) {
			if (Array.isArray(aPerson)) {
				return this._formatter.multiplePeople(this.getModel(), aPerson);
			}
		},

		_formatterPlantID: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "PlantID", aObjects);
		},

		_formatterProcessAreas: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "ProcessArea", aObjects);
		},

		_formatterFunctionAreas: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "FunctionArea", aObjects);
		},

		_formatterRiskCategories: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "RiskCategory", aObjects);
		},

		_formatterExternalAssuranceProviders: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "ExtAssuranceProvider", aObjects);
		},

		_formatterPerformanceStandardID: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "PerfStandardID", aObjects);
		},
		_formatterPerformanceStandard: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "PerfStandard", aObjects);
		},

		_formatterOrgUnits: function(aOrgUnits) {
			return this._formatter.multipleObjects(this.getModel(), "OrgNameShort", aOrgUnits);
		},

		_formatterCurrencyForRiskShare: function(sCurrency, sSelectedRiskShare) {
			if (!sCurrency || sSelectedRiskShare === constants.RISK_SHARE.EQUINOR_SHARE_ID) {
				sCurrency = constants.RISK_SHARE.DEFAULT_CURRENCY;
			}
			return sCurrency;
		},

		_formatterUrlForPRRisk: function(sID) {
			return this.getRouter()._urlForTextObjectInSolution("risk", sID, constants.MIS_SOLUTIONS.PR);
		},

		_formatterForActionTables: function(CanEdit, AuthEdit, statusId) {
			return CanEdit && AuthEdit && (statusId === "1" || statusId === "2");
		},

		_formatterTRMUpImpact: function(impact) {
			switch (impact) {
				case "1":
					return "Low";
				case "2":
					return "Medium";
				case "3":
					return "High";
				default:
					return "";
			}
		},

		_formatRiskFactorTypes: function(aRiskFactorType) {
			return this._formatter.riskFactorTypeToText(this.getModel(), aRiskFactorType);
		},

		_formatterUrlForTaskRisk: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForRiskTrmInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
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

			return color || "#fff";
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

		_getExpandsForActionTable: function() {
			return "PersonResponsibles,AccessCount";
		},

		_getExpandsForActionTableA2A: function() {
			return "PersonResponsibles,AccessCount,ActiveTaskCounter,Tasks,Tasks/Responsibles,RelatedFindings,RelatedRisks,RelatedRiskIssues,RelatedRiskTrm";
		},

		_getExpandsForRelatedFindingsTable: function() {
			return "PersonResponsible,AccessCount,RelatedFindings,Shares";
		},

		_getExpandsForIndicatorTable: function() {
			return "AccessCount";
		},

		_getExpandsForRiskTable: function() {
			return "RiskOwner,RiskManagers,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,Shares,ShowOnPlotChart,ShowOnMatrixChart,AccessCount,RiskFactorTypes";
		},

		_getExpandsForTRMTable: function() {
			return "RiskManagers,RiskOwner,RiskFactorTypes,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,ShowOnMatrixChart,AccessCount";
		},

		_getExpandsForRiskCharts: function() {
			return "RiskOwner,RiskManagers,Shares,ShowOnPlotChart,ShowOnMatrixChart,RelatedActions,RelatedActions/ObjLinkToAction,AccessCount,RiskFactorTypes";
		},

		_getExpandsForRiskAssuTable: function() {
			return "ShowOnPlotChart,ShowOnMatrixChart,RelatedActivities,RelatedActivities/ObjLinkToActivity";
		},

		_getExpandsForRiskActionsTable: function() {
			return "PersonResponsibles,RelatedRisks,RelatedRisks/ObjLinkToRisk,AccessCount";
		},

		_getExpandsForRiskIssueTable: function() {
			return "RiskOwner,RiskManagers,Shares,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,ShowOnRadarChart,AccessCount";
		},

		_getExpandsForRiskIssueResponseTable: function() {
			return "RiskOwner,RiskManagers,RelatedActions,ShowOnRadarChart,AccessCount,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner";
		},

		_getExpandsForRiskIssueResponseTableWithClosedActions: function() {
			return "RiskOwner,RiskManagers,RelatedActionsIncludingClosed,ShowOnRadarChart,AccessCount,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsIncludingClosed/ObjLinkToAction/PersonResponsibles,RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner";
		},

		_getExpandsForRiskIssueChart: function() {
			return "RiskOwner,RiskManagers,Shares,RelatedActions,ShowOnRadarChart,AccessCount";
		},

		_getExpandsForRiskIssueActionsTable: function() {
			return "PersonResponsibles,RelatedRiskIssues,RelatedRiskIssues/ObjLinkToRiskIssue,AccessCount";
		},

		_getExpandsForRiskIssueAssuTable: function() {
			return "RelatedActivities,RelatedActivities/ObjLinkToActivity,ShowOnRadarChart,AccessCount";
		},

		_getExpandsForMeetingTable: function() {
			return "Owner,Organizers,AccessCount";
		},

		_getExpandsForActivityTable: function() {
			return "PersonResponsible,PersonOwner,RiskCategories,ProcessAreas,FunctionAreas,Shares,RelatedRisks,ExternalAssuranceProviders,ActivityPlantID,RelatedRiskIssues,RelatedRiskTrm,RelatedFindings,Comments";
		},

		_getExpandsForFindingTable: function() {
			return "PersonResponsibles,RelatedActions,RelatedActions/ObjLinkToAction,Comments";
		},

		_getExpandsForAssuranceActionTable: function() {
			return "PersonResponsibles,RelatedFindings,RelatedFindings/ObjLinkToFinding";
		},

		_getExpandsForRelationsTable: function() {
			return "Shares,RelatedFindings,RelatedFindings/ObjLinkToFinding,RelatedFindings/ObjLinkToFinding/PersonResponsibles,RelatedFindings/ObjLinkToFinding/RelatedActions/ObjLinkToAction";
		},

		_getExpandsForRiskResponseTable: function() {
			return "RiskOwner,RiskManagers,ShowOnPlotChart,ShowOnMatrixChart,AccessCount,RiskFactorTypes,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner";
		},

		_getExpandsForRiskResponseTableWithClosedActions: function() {
			return "RiskOwner,RiskManagers,ShowOnPlotChart,ShowOnMatrixChart,AccessCount,RiskFactorTypes,RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsIncludingClosed/ObjLinkToAction/PersonResponsibles,RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner";
		},

		_getExpandsForRiskResponseMatrixTable: function() {
			return "RiskOwner,RiskManagers,ShowOnRiskResponseMatrixChart,AccessCount,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner";
		},

		_getExpandsForRiskResponseMatrixTableWithClosedActions: function() {
			return "RiskOwner,RiskManagers,ShowOnRiskResponseMatrixChart,AccessCount,RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsIncludingClosed/ObjLinkToAction/PersonResponsibles,RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner";
		},

		_getPopovers: function() {
			if (!this._oPopovers) {
				this._oPopovers = new Popovers(this.getOwnerComponent(), this.getModel(), this.getView());
			}
			return this._oPopovers;
		},

		_getTableUtil: function() {
			if (!this._oTableUtil) {
				this._oTableUtil = new TableUtil();
			}
			return this._oTableUtil;
		},

		onRiskMapToggled: function(oEvent) {
			const bPressed = oEvent.getParameter("pressed");
			let sMonetary = oEvent.getSource().getBindingContext().getProperty("RiskCategoryMonetary"),
				sRiskSetting = this._oViewModel.getProperty("/RiskMapSetting");

			if (sRiskSetting === "2" && sMonetary) {
				this._updateRiskToggled(oEvent.getSource(), bPressed, "/ShowOnPlotChart", this._oRiskMonetaryChart, this._oRiskMapChartTemplate,
					"items", "bg-map-chart", "ShowOnPlotChartFlag", true);
			} else if (sRiskSetting === "2" && !sMonetary) {
				this._updateRiskToggled(oEvent.getSource(), bPressed, "/ShowOnPlotChart", this._oRiskNonMonetaryChart, this._oRiskMapChartTemplate,
					"items", "bg-map-chart", "ShowOnPlotChartFlag", false);
			} else {
				this._updateRiskToggled(oEvent.getSource(), bPressed, "/ShowOnPlotChart", this._oRiskMapChart, this._oRiskMapChartTemplate,
					"items", "bg-map-chart", "ShowOnPlotChartFlag");
			}
		},

		onRiskResponseMapToggled: function(oEvent) {
			const bPressed = oEvent.getParameter("pressed");
			this._updateRiskToggled(oEvent.getSource(), bPressed, "/ShowOnRiskResponseMatrixChart", this._oRiskResponseMatrixChart, this
				.__oRiskResponseMatrixChartTemplate,
				"items", "bg-rrm-chart", "ShowOnRiskResponseMatrixChartFlag");

		},

		_columnConfigForRiskTable: function() {
			return mainExport.createColumnConfig("Risk", this.getView().getModel("i18n").getResourceBundle(), this.getView().getModel("i18n")
				.getResourceBundle().getText("navigationA2ASpecificNavListItemText"));
		},

		_columnConfigForTRMTable: function() {
			return mainExport.createColumnConfig("TrimRisk", this.getView().getModel("i18n").getResourceBundle(), this.getView().getModel("i18n")
				.getResourceBundle().getText("navigationA2ASpecificNavListItemText"));
		},

		_columnConfigForTRMActionsTable: function() {
			return mainExport.createColumnConfig("TrimRiskAction", this.getView().getModel("i18n").getResourceBundle(), this.getView().getModel("i18n")
				.getResourceBundle().getText("navigationA2ASpecificNavListItemText"));
		},

		_columnConfigForRiskActionTable: function() {
			return mainExport.createColumnConfig("RiskAction", this.getView().getModel("i18n").getResourceBundle(), this.getView().getModel("i18n")
				.getResourceBundle().getText("exportRiskTableTitle"), true);
		},

		_columnConfigForRiskAssuranceTable: function() {
			return mainExport.createColumnConfig("RiskAssurance", this.getView().getModel("i18n").getResourceBundle(), this.getView().getModel("i18n")
				.getResourceBundle().getText("exportRiskTableTitle"), true);
		},

		onRiskSSUToggled: function(oEvent) {
			const bPressed = oEvent.getParameter("pressed");
			this._updateRiskToggled(oEvent.getSource(), bPressed, "/ShowOnMatrixChart", this._oRiskSSUChart, this._oRiskSSUChartTemplate,
				"SSUitems", "bg-ssu-chart", "ShowOnMatrixChartFlag");
		},

		onRiskBIToggled: function(oEvent) {
			const bPressed = oEvent.getParameter("pressed");
			this._updateRiskToggled(oEvent.getSource(), bPressed, "/ShowOnMatrixChart", this._oRiskBIChart, this._oRiskBIChartTemplate,
				"SSUitems", "bg-bi-chart", "ShowOnBIMatrixChartFlag");
		},

		onRiskRadarToggled: function(oEvent) {
			const bPressed = oEvent.getParameter("pressed");
			this._updateRiskToggled(oEvent.getSource(), bPressed, "/ShowOnRadarChart", this._oRiskRadarChart, this._oRiskRadarChartTemplate,
				"bubbles", "bg-radar-chart", "ShowOnRadarChartFlag");

		},

		onTRMMapToggled: function(oEvent) {
			const bPressed = oEvent.getParameter("pressed");
			this._updateRiskToggled(oEvent.getSource(), bPressed, "/ShowOnMatrixChart", this._oRiskTRMChart, this._oRiskTRMChartTemplate,
				"SSUitems", "bg-trm-chart", "ShowOnMatrixChartFlag");
		},

		_updateRiskToggled: function(oSource, bToggled, sProperty, oChart, oTemplate, sChart, sBatchID, sFlag, sRiskSetting) {
			let oModel = this.getModel(),
				oThat = this,
				sPath = oModel.getProperty(oSource.getBindingContext().getPath() + sProperty);

			if ((sPath === undefined || sPath.length === 0) && !this._createdChartOneEntries[oSource.getBindingContext() + sProperty]) {
				let sCreatePath = oSource.getBindingContext().getPath() + sProperty;
				oSource.setPressed(bToggled);
				oModel.create(sCreatePath, {
					OrgID: this._sOrgUnitID,
					Show: bToggled
				}, {
					success: function(oData) {
						if (sFlag === "ShowOnRadarChartFlag") {
							oThat._bindIssueChart(oChart, oThat._oRiskIssuesTable._currentFilters, sChart, oTemplate);
						} else {
							if (sBatchID === "bg-trm-chart") {
								oThat._oRiskInMISSolutionUtil.bindTRMChart(oChart, oTemplate, oThat._oTRMTable._currentFilters);
							} else if (sBatchID === "bg-rrm-chart") {
								oThat._oRiskInMISSolutionUtil.bindRRMChart(oChart, oTemplate, oThat._oRiskResponseMatrixTable._currentFilters);
							} else {
								oThat._oRiskInMISSolutionUtil._bindChart(oChart, oTemplate, oThat._oRisksTable
									._currentFilters, sChart, sBatchID, sFlag, sRiskSetting);
							}
						}
						oThat._createdChartOneEntries[oSource.getBindingContext() + sProperty] = "ShowOnChartSet(guid'" + oData.ID + "')";
					},
					error: function() {
						oModel.resetChanges();
					}
				});
			} else {
				sPath = sPath.length !== 0 ? sPath[0] : this._createdChartOneEntries[oSource.getBindingContext() + sProperty];
				oModel.update("/" + sPath, {
					"Show": bToggled
				}, {
					success: function() {
						if (sFlag === "ShowOnRadarChartFlag") {
							oThat._bindIssueChart(oChart, oThat._oRiskIssuesTable._currentFilters, sChart, oTemplate);
						} else {
							if (sBatchID === "bg-trm-chart") {
								oThat._oRiskInMISSolutionUtil.bindTRMChart(oChart, oTemplate, oThat._oTRMTable._currentFilters);
							} else if (sBatchID === "bg-rrm-chart") {
								oThat._oRiskInMISSolutionUtil.bindRRMChart(oChart, oTemplate, oThat._oRiskResponseMatrixTable._currentFilters);
							} else {
								oThat._oRiskInMISSolutionUtil._bindChart(oChart, oTemplate, oThat._oRisksTable
									._currentFilters, sChart, sBatchID, sFlag, sRiskSetting);
							}
						}
					},
					error: function() {
						oModel.resetChanges();
					}
				});
			}
		},

		onRiskMapChange: function(oEvent) {
			this._oViewModel.setProperty("/RiskMapSetting", oEvent.getSource().getSelectedKey());
		},

		_createScoreCardKey: function(sOrgUnitID, sPeriodID) {
			return this.getModel().createKey("/A2ASet", {
				OrgID: sOrgUnitID,
				PeriodID: sPeriodID
			});
		},

		onShowRelatedActionsPopoverForRelations: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();

			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			const sRelatedPath = "/" + mTextObject.ObjLinkToFinding.__ref;
			const mRelatedFinding = oModel.getData(sRelatedPath);
			this.getOwnerComponent().getModel("textObjectOptions").setProperty("/mOptions", {
				sPath: sRelatedPath,
				oButton: oButton,
				sExpand: "PersonResponsibles,ProcessAreas,FunctionAreas,RiskCategories,PerformanceStandard,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,RelatedActivities,RelatedActivities/ObjLinkToActivity,AllowedStatusTransitions,Comments,AccessCount"
			});
			this._getPopovers().showRelated(constants.TEXT_OBJECT_TYPES.ACTION, {
				path: sRelatedPath,
				periodID: mRelatedFinding.PeriodID,
				source: oButton,
				authEdit: false,
				onAfterClose: false
			});
		},

		_formatterUrlForActionFromAssurance: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		},
		_formatterUrlForFindingFromAssurance: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForFindingInMISSolution(sID, sMISSolutionID, sPeriodID);
		},
		_formatterUrlForActivityFromAssurance: function(oRelatedFinding) {
			var sActivityId = oRelatedFinding.ActivityInfo.ID;
			var sMISSolutionID = oRelatedFinding.MISSolutionID;
			var sPeriodID = oRelatedFinding.PeriodID;
			return this.getRouter().urlForActivityInMISSolution(sActivityId, sMISSolutionID, sPeriodID);
		},
		_formatterUrlForActivityFromFindings: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActivityInMISSolution(sID, sMISSolutionID, sPeriodID);
		},
		_formatterUrlForActionTask: function(sActionID, sID, sMISSolutionID, sPeriodID, bIsAction) {
			let sTextObjectID = bIsAction ? sID : sActionID;
			return this.getRouter().urlForActionInMISSolution(sTextObjectID, sMISSolutionID, sPeriodID);
		},
		_formatterUrlForActivity: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActivityInMISSolution(sID, sMISSolutionID, sPeriodID);
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Overwritte methods
		// /////////////////////////////////////////////////////////////////////////////

		getMessagePaths: function() {
			return MISSolutionController.prototype.getMessagePaths.apply(this).concat([
				"/ActionSet", "/IndicatorPeriodVariantSet", "/IndicatorVariantSet", "/RiskSet", "/RiskIssueSet",
				"/MeetingSet"
			]);
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// A2A Pie chart tooltip
		// ////////////////////////////////////////////////////////////////////////////

		addToolTip: function(ovizFrame) {
			// let oVizFrameToolTip;
			// let toolTip = new VizChartTooltip({});
			// let getTooltip = document.getElementsByClassName('viz-controls-chartTooltip');
			// if (getTooltip.length > 0) {
			// 	for (let i = getTooltip.length; i > 0; i--) {
			// 		getTooltip[i - 1].remove();
			// 	}
			// }
			// setTimeout(function() {
			// 	oVizFrameToolTip = ovizFrame;
			// 	toolTip.connect(oVizFrameToolTip.getVizUid());
			// }.bind(this), 500);
		},

		onTogglePressEditIndicatorListTable: function(oEvent) {
			if (oEvent && oEvent.getSource().getIcon() === "sap-icon://edit") {
				this._oViewModel.setProperty("/sMyIndicatorListTableActionIcon", "sap-icon://accept");
				this._oViewModel.setProperty("/bShowDeleteIndOnIndicatorkList", true);
				this._oViewModel.setProperty("/sMyIndicatorListTableActionKey", "accept");
				this._oViewModel.setProperty("/bAddNewIndicatorButton", false);
				this._oViewModel.setProperty("/bMyIndicatorListItemLink", false);
			} else {
				this._oViewModel.setProperty("/sMyIndicatorListTableActionIcon", "sap-icon://edit");
				this._oViewModel.setProperty("/bShowDeleteIndOnIndicatorkList", false);
				this._oViewModel.setProperty("/sMyIndicatorListTableActionKey", "delete");
				this._oViewModel.setProperty("/bAddNewIndicatorButton", true);
				this._oViewModel.setProperty("/bMyIndicatorListItemLink", true);
			}
		},

		_formatterLink: function(sMISSolutionID, sObjID) {
			return this.getRouter().urlForIndicatorVariantDetail(sObjID, sMISSolutionID, constants.PERIODS.FUTURE_ID);
		},

		onRemoveIndicatorItemFromFav: function(oEvent) {
			this._oIndicatorListTile.setBusy(true);
			let oIcon = oEvent.getSource(),
				object = oIcon.getBindingContext("textObjectListData").getObject();
			this.getOwnerComponent().getModel().remove("/ObjectListSet(OriginArea='" +
				constants.ORIGIN_AREAS.A2ACHART + "',MISSolutionID='" +
				object.MISSolutionID + "',ObjID=guid'" +
				object.ObjID + "',OrgID='" +
				object.OrgID + "')", {
					success: function(oData) {
						this.loadIndicatorListTile();
					}.bind(this)
				});
		},

		onCreateNewIndicatorFavItem: function() {
			let favArray = [];
			this.byId("idIndicatorListTable").getItems().forEach(function(item) {
				favArray.push(item.getBindingContext("textObjectListData").getObject().ObjID);
			});
			this._getValueHelps().createTextObject(
				this.getView(),
				constants.MIS_SOLUTIONS.A2A,
				undefined,
				constants.PERIODS.FUTURE_ID,
				// this._sPeriodID
				constants.TEXT_OBJECT_TYPES.INDICATOR,
				// this._sPeriodID === "FUTURE" ? constants.TEXT_OBJECT_TYPES.INDICATOR : constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR,
				favArray,
				constants.MIS_SOLUTIONS.A2A,
				function onObjectSelected(mSelectedObjects) {
					let aUpdates = [],
						that = this;
					this._oIndicatorListTile.setBusy(true);
					// mSelectedObjects[that._sPeriodID === "FUTURE" ? constants.TEXT_OBJECT_TYPES.INDICATOR : constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR]					
					mSelectedObjects[constants.TEXT_OBJECT_TYPES.INDICATOR]
						.forEach(function(oObject, i) {
							let oPromise = new Promise(function(fnResolve, fnReject) {
								that.getModel().create("/ObjectListSet", {
									OriginArea: constants.ORIGIN_AREAS.A2ACHART,
									MISSolutionID: oObject.MISSolutionID,
									OrgID: that._sOrgUnitID,
									ObjID: oObject.ID,
									ObjTyp: constants.TEXT_OBJECT_TYPES.INDICATOR,
									// ObjTyp: that._sPeriodID === "FUTURE" ? constants.TEXT_OBJECT_TYPES.INDICATOR : constants
									// 	.TEXT_OBJECT_TYPES.PERIOD_INDICATOR,
									IsFavorite: true
								}, {
									success: function() {
										fnResolve();
									},
									error: function() {
										fnReject();
									}
								});
							});
							aUpdates.push(oPromise);
							that.loadIndicatorListTile();
							that.onTogglePressEditIndicatorListTable();

						});
				}.bind(this)
			);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// A2A Chart View
		// ////////////////////////////////////////////////////////////////////////////

		//Indicator List Tile
		loadIndicatorListTile: function() {
			if (this._oViewModel.getProperty("/bIndicatorListVisible")) {
				this._oIndicatorListTile.setBusy(true);
				this.getModel().read("/ObjectListSet", {
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
						new ModelFilter("ObjTyp", ModelFilterOperator.EQ, constants.TEXT_OBJECT_TYPES.INDICATOR),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID)
					],
					sorters: [
						new sap.ui.model.Sorter("MISSolutionID", false),
						new sap.ui.model.Sorter("OrgName", false),
						new sap.ui.model.Sorter("Subject", false)
					],
					success: function(oData) {
						this._oIndicatorListTile.setBusy(false);
						if (oData.results.length === 0) {
							this._oViewModel.setProperty("/bEditIndicatorFavBtn", false);
							this._oViewModel.setProperty("/bAddNewIndicatorButton", true);
						} else {
							this._oViewModel.setProperty("/bEditIndicatorFavBtn", true);
						}
						this.byId("idIndicatorListTable").setModel(new JSONModel(oData.results), "textObjectListData");

					}.bind(this)
				});
			}
		},

		//Get Key in common
		_getKey: function() {
			let oKey = {
				"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
				"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
				"OrgID": this.getModel("viewModel").getProperty("/sOrgID")
			};
			let sPath = this.getModel().createKey("/A2AChartSet", oKey);
			return sPath;
		},

		onChartViewSublevel: function(mParameters) {
			//Create controller for chartview Dialog
			ChartSubLevelController.createController(this.getView(), this.getOwnerComponent()
				.getContentDensityClass(), mParameters).then(function(oController) {
				oController.initialize(this.getView(),
					mParameters);
				return oController.showDialog();
			}.bind(this));

		},

		riskTrendIDToText: function(sTrendID) {
			sTrendID = sTrendID === "" ? "0" : sTrendID;
			if (constants.RISK_TREND_TEXT[sTrendID]) {
				return constants.RISK_TREND_TEXT[sTrendID];
			} else {
				return null;
			}
		},

		riskTrendIDToIcon: function(sTrendID) {
			if (constants.RISK_TREND[sTrendID]) {
				return constants.RISK_TREND[sTrendID];
			} else {
				return null;
			}
		},

		riskTrendIDToIconColor: function(sTrendID) {
			if (constants.RISK_TREND_COLOR[sTrendID]) {
				return constants.RISK_TREND_COLOR[sTrendID];
			} else {
				return null;
			}
		},

		_formatterShared: function(sID1, sID2, sOrgName) {
			return sID1 === sID2 ? "" : sOrgName;
		},

		_formatterMultipleManagers: function(aManagers) {
			if (aManagers.__list) {
				return this._formatters.multipleObjects(this.getModel(), "FullName", aManagers.__list);
			}
		},

		_formatterUrlForIndicators: function(sID, sMISSolutionID, sPeriodID) {
			if (sPeriodID === constants.PERIODS.FUTURE_ID) {
				return this.getRouter().urlForIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			} else {
				return this.getRouter().urlForPeriodIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			}
		},

		_formatterEffectivenessIcon: function(sIcon) {
			return sIcon ? sIcon : null;
		},

		onExit: function() {
			let oEventBus = this.getOwnerComponent().getEventBus();
			oEventBus.unsubscribe("onIndicatorTileload", "MyEvent", this._loadIndicatorTileGraph, this);
			sap.ui.getCore().getEventBus().unsubscribe("onLoadIndicatorOutcomeChart", "refreshEvent", this._loadIndicatorOutcomeTileGraph, this);
		},

		onShowTasksForActions: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			this._getPopovers().showRelated(constants.TEXT_OBJECT_TYPES.TASK, {
				path: sPath,
				periodID: mTextObject.PeriodID,
				source: oButton,
				authEdit: false,
				canEdit: false,
				showCreateRelated: false,
				canCreateRelated: false,
				showAddRelated: false,
				canAddRelated: false,
				showRemoveRelated: false,
				onNewPressed: null,
				onAfterChange: null,
				onAddPressed: null,
				onAfterClose: false
			});
		},

		onPerformanceInd: function(oEvent) {
			let sPath = oEvent.getSource().getBindingContext().getPath();
			let bToggled = oEvent.getSource().getPressed();
			let oModel = this.getModel();
			let oi18nModel = this.getModel("i18n");
			oModel.update(sPath, {
				"IndPerfOverview": bToggled
			}, {
				refreshAfterChange: true,
				success: function() {
					MessageToast.show(oi18nModel.getResourceBundle().getText(
						"messageIndicatorPerformance"));
				},
				error: function() {
					oModel.resetChanges();
				}
			});
		},

		onDashboardShow: function(oEvent) {
			const oSource = oEvent.getSource();
			const oContext = oSource.getBindingContext();
			const iDashboardPosition = oEvent.getParameter("state") ? 1 : 9999;
			const oModel = this.getModel();
			let oi18nModel = this.getModel("i18n");
			this._bInidcatorDashboardCahched = false;
			oModel.update(oContext.getPath(), {
				"DashboardPosition": iDashboardPosition
			}, {
				refreshAfterChange: false,
				success: function() {
					MessageToast.show(oi18nModel.getResourceBundle().getText(
						"messageIndicatorPerformance"));
				}.bind(this)
			});
		},

		onAvailableListsChanged: function(oEvent) {
			let sSelected = oEvent.getParameter("item").getKey();
			this._oViewModel.setProperty("/sFindingsAvailableListsSelectedFilterKey", sSelected);
			let bThisUnitOnly = false;
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			let sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
			switch (sSelected) {
				case "OrgUnitOnly":
					bThisUnitOnly = true;
					this._oViewModel.setProperty("/bFindingsOrgUnitFilterActive", true);
					this.getRouter().navToA2ATab({
						sTabKey: sTabKey,
						sSubTab: sSubTabKey,
						orgUnitOnly: bThisUnitOnly
					});
					break;
				case "OwnActivityOnly":
					this._oViewModel.setProperty("/bFindingsOrgUnitFilterActive", "OAL");
					this.getRouter().navToA2ATab({
						sTabKey: sTabKey,
						sSubTab: sSubTabKey
					});
					break;
				case "FullList":
					bThisUnitOnly = false;
					this._oViewModel.setProperty("/bFindingsOrgUnitFilterActive", false);
					this.getRouter().navToA2ATab({
						sTabKey: sTabKey,
						sSubTab: sSubTabKey,
						orgUnitOnly: bThisUnitOnly
					});
					break;
			}
		},

		/**
		 * Method to update the message in the Info toolbar in the Assurance Findings table
		 * Findings sub tab in the Assurance tab	
		 * Filtered text that is shown in the toolbar based on the value selected from Available Lists dropdown	 
		 * Also, update the CSS of dropdown menu button		 
		 */
		_updateTableInfoToolbar: function(oFindingsTable) {
			let oi18nModel = this.getOwnerComponent().getModel("i18n"),
				oInfoToolbarContent = oFindingsTable.getInfoToolbar().getContent()[0],
				sSelectedValueText = '',
				sSelectedKey = this._oViewModel.getProperty("/sFindingsAvailableListsSelectedFilterKey"),
				oMenuList = this.byId("idAvailableLists").getParent();
			if (sSelectedKey !== "0") {
				oMenuList.removeStyleClass("misQuickEditAddMenuButton misQuickEditTblToggleButton");
				oMenuList.addStyleClass("misAvailableListSelected");
			} else {
				oMenuList.removeStyleClass("misAvailableListSelected");
				oMenuList.addStyleClass("misQuickEditAddMenuButton misQuickEditTblToggleButton");
			}
			//Get the text to be displayed based on the value selected from Available Lists filter
			switch (sSelectedKey) {
				case "OrgUnitOnly":
					sSelectedValueText = oi18nModel.getResourceBundle().getText("OrgUnitOnlySelectedText");
					break;
				case "OwnActivityOnly":
					sSelectedValueText = oi18nModel.getResourceBundle().getText("OwnActivityOnlySelectedText");
					break;
				case "FullList":
					sSelectedValueText = oi18nModel.getResourceBundle().getText("FullListSelectedText");
					break;
			}
			let oSelViewFilterItems = this._oFindingsTable.getViewSettingsDialog().getSelectedFilterItems(),
				sSelFilterString = this._oFindingsTable.getViewSettingsDialog().getSelectedFilterString();
			sSelectedValueText = (oSelViewFilterItems !== undefined && oSelViewFilterItems.length > 0) ? sSelectedValueText.concat(" and " +
					sSelFilterString) :
				sSelectedValueText;
			oInfoToolbarContent.setText(sSelectedValueText);
			//Check if the toolbar is visible
			if (!oFindingsTable.getInfoToolbar().getProperty("visible"))
				oFindingsTable.getInfoToolbar().setVisible(true);
		},

		//Dashboard event
		onDashboardClick: function(oEvent) {
			let sSelected = oEvent.getParameter("item").data("type");
			let newUrlStr = "";
			switch (sSelected) {
				case "A":
					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						newUrlStr = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
							.MY_AREA_ACTION + "&subTab=ActionLiveReports";
					} else {
						newUrlStr = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
							.MY_AREA_ACTION + "&subTab=ActionLiveReports";
					}
					break;
				case "MAD":
					newUrlStr = location.origin + location.pathname + "#/" + "" +
						constants.ROUTING_ROUTE_NAMES.MY_AREA + "/?tab=" + constants.ROUTING_ROUTE_NAMES
						.MY_AREA_DASHBOARD;
					break;
				case "AFD":
					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						newUrlStr = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
							.MY_AREA_DASHBOARD + "&subTab=Full";
					} else {
						newUrlStr = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
							.MY_AREA_DASHBOARD + "&subTab=Full";
					}
					break;
				case "AAD":
					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						newUrlStr = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
							.MY_AREA_DASHBOARD + "&subTab=Attention";;
					} else {
						newUrlStr = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
							.MY_AREA_DASHBOARD + "&subTab=Attention";;
					}
					break;
				case "AH":
					newUrlStr = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
						.MY_AREA_ASSURANCE + "&subTab=HistoricalReports";
					break;
				case "AL":
					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						newUrlStr = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
							.MY_AREA_ASSURANCE + "&subTab=LiveReports";
					} else {
						newUrlStr = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
							.MY_AREA_ASSURANCE + "&subTab=LiveReports";
					}
					break;
				case "ID":
					newUrlStr = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.REPORT_ID + "/?tab=Indicators" +
						"&subTab=IndicatorPerformance";
					break;
				case "RL":
					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						newUrlStr = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
							.MY_AREA_RISK + "&subTab=RiskLiveReports";
					} else {
						newUrlStr = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
							.MY_AREA_RISK + "&subTab=RiskLiveReports";
					}
					break;

			}
			window.open(newUrlStr, "_blank");
		},

		handleDislpayClosedActions: function(oEvent) {
			const bClosedActionsOnly = oEvent.getSource().getPressed();
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			let sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
			let sVeiwTabKey = this._oViewModel.getProperty("/sSelectedViewTabKey");
			this.getRouter().navToA2ATab({
				sTabKey: sTabKey,
				sSubTab: sSubTabKey,
				sVeiwTab: sVeiwTabKey,
				closedActionsOnly: bClosedActionsOnly
			});
		},

		// event for new HTML export for risk and risk issues

		onExportItemSelected: function(oEvent) {
			let sSelectedKey = oEvent.getParameter("item").getProperty("key");
			if (sSelectedKey === constants.EXPORT_HTML_IDENTIFER.ALL) {
				let sSelectedTab = this._oViewModel.getProperty("/sSelectedTabKey");
				let sSelectedSubTab = this._oViewModel.getProperty("/sSelectedSubTabKey");
				let sVeiwTabKey = this._oViewModel.getProperty("/sSelectedViewTabKey");
				let oBindingContext = oEvent.getSource().getParent().getParent().getParent().getBindingInfo("items");
				let bClosedObjects;

				let oExportDialog = ExportRisk.createController(this.getModel("i18n"), this.getView(), this
					.getOwnerComponent().getContentDensityClass(),
					this._RiskMapSetting,
					this._sEquinorShare,
					function() {
						//on dialog close
					});

				if (sSelectedSubTab.includes("RiskResponse")) {
					if (sVeiwTabKey === "R") {
						bClosedObjects = this._oViewModel.getProperty("/bRiskResponseClosedObjects");
					} else if (sVeiwTabKey === "RI") {
						bClosedObjects = this._oViewModel.getProperty("/bRiskIssueResponseClosedObjects");
					} else {
						bClosedObjects = this._oViewModel.getProperty("/bRiskResponseMatrixClosedObjects");
					}
				}
				oExportDialog.loadRisk(this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, this._sTextObjectID, this._oViewModel.getProperty(
						"/RiskMapSetting"), this._oViewModel.getProperty("/sSelectedRiskShare"), sSelectedTab, sSelectedSubTab, sVeiwTabKey,
					oBindingContext,
					bClosedObjects);
				oExportDialog
					.showDialog();
			} else if (sSelectedKey === constants.EXPORT_HTML_IDENTIFER.COM) {
				this.onExportRisks();
			} else if (sSelectedKey === constants.EXPORT_HTML_IDENTIFER.MON) {
				this.onExportMonetaryRisks();
			} else if (sSelectedKey === constants.EXPORT_HTML_IDENTIFER.NONMON) {
				this.onExportNonMonetaryRisks();
			} else if (sSelectedKey === constants.EXPORT_HTML_IDENTIFER.SSU) {
				this.onExportRisksSSU();
			} else if (sSelectedKey === constants.EXPORT_HTML_IDENTIFER.BI) {
				this.onExportRisksBIChart();
			} else if (sSelectedKey === constants.EXPORT_HTML_IDENTIFER.RESPONSE) {
				this.onExportRiskResponseMatrixChart();
			} else if (sSelectedKey === constants.EXPORT_HTML_IDENTIFER.RADAR) {
				this.onExportRiskIssues();
			} else if (sSelectedKey === constants.EXPORT_HTML_IDENTIFER.TASKRISK) {
				this.onExportTRMChart();
			}
		},

		//event for HTML export for assurance module

		onHtmlAssuExport: function(oEvent) {

			let oContext = oEvent.getSource().getBindingInfo("items");

			let aFilter = (oContext.binding.aFilters || []).concat(oContext.binding.aApplicationFilters);

			let mExportData = {
				date: Date.now(), // SO we can clean up if needed
				solutionID: this._sMISSolutionID,
				periodID: this._sPeriodID,
				orgUnitID: this._sOrgUnitID,
				mode: this._oViewModel.getProperty("/sSelectedSubTabKey"),
				selectedTab: this._oViewModel.getProperty("/sSelectedTabKey"),
				selectedSubTab: this._oViewModel.getProperty("/sSelectedSubTabKey"),
				sorter: oContext.binding.aSorters,
				expand: oContext.parameters.expand,
				filters: aFilter
			};
			// TODO: Add support for multiple exports without filling up local storage
			// this.getModel("state").setProperty("/exports/" + sExportID, mExportData);
			this.getModel("state").setProperty("/exports/data", mExportData);

			let sUrl = "solutionExport.html";
			// TODO: Add support for multiple exports without filling up local storage
			// sUrl += "?mis-exportID=" + sExportID;
			window.open(sUrl, "_blank");
		},

		onHtmlActionExport: function(oEvent) {

			let oContext = oEvent.getSource().getBindingInfo("items");

			let aFilter = (oContext.binding.aFilters || []).concat(oContext.binding.aApplicationFilters);

			let mExportData = {
				date: Date.now(), // SO we can clean up if needed
				solutionID: this._sMISSolutionID,
				periodID: this._sPeriodID,
				orgUnitID: this._sOrgUnitID,
				mode: this._oViewModel.getProperty("/sSelectedTabKey"),
				selectedTab: this._oViewModel.getProperty("/sSelectedTabKey"),
				selectedSubTab: this._oViewModel.getProperty("/sSelectedTabKey"),
				sorter: oContext.binding.aSorters,
				expand: oContext.parameters.expand,
				filters: aFilter
			};
			// TODO: Add support for multiple exports without filling up local storage
			// this.getModel("state").setProperty("/exports/" + sExportID, mExportData);
			this.getModel("state").setProperty("/exports/data", mExportData);

			let sUrl = "solutionExport.html";
			// TODO: Add support for multiple exports without filling up local storage
			// sUrl += "?mis-exportID=" + sExportID;
			window.open(sUrl, "_blank");
		},

		//////////////////////////////////// Home Controller/////////////////////////////////////////////

		// Start of Landing oage A2A Section

		formatA2APageLinks: function(sTitle, sOrgId) {
			if (sOrgId && sTitle) {
				return this._getUrlForLandingPageA2ASection(sTitle);
			};
		},

		onA2AListItemPress: function(oEvent) {
			window.open(this._getUrlForLandingPageA2ASection(oEvent.getSource().getText()), "_self");
		},

		_getUrlForLandingPageA2ASection: function(sTitle) {
			let oBundle = this.getModel("i18n").getResourceBundle(),
				sUrl, copyLink, filters;
			switch (sTitle) {
				case oBundle.getText("landingPerspectives"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Overview&subTab=Perspectives";
					break;
				case oBundle.getText("generalStrategicPillars"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Overview&subTab=StrategicPillars";
					break;
				case oBundle.getText("riskTabSubTitle"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Risks&subTab=Risks";
					break;
				case oBundle.getText("riskResponseChartColumnLabel"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Risks&subTab=RiskResponse&view=RRM&closedActionsOnly=false";
					break;
				case oBundle.getText("riskIssueTabSubTitle"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Risks&subTab=RiskIssues";
					break;
				case oBundle.getText("trmTabSubTitle"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Risks&subTab=TaskRiskManagement";
					break;
				case oBundle.getText("generalActions"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Actions";
					break;
				case oBundle.getText("riskAssuranceTabSubTitle"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Assurance&subTab=Activities";
					break;
				case oBundle.getText("generalExportFindingTabText"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Assurance&subTab=Findings&orgUnitOnly=true";

					break;
				case oBundle.getText("generalAssuranceActions"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Assurance&subTab=Actions&orgUnitOnly=true";
					break;
				case oBundle.getText("meetingTabTitle"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Meetings";
					break;
				case oBundle.getText("generalTagFilterAndText"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, constants.PERIODS.REPORT_ID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID)
						],
						sorters: [
							new Sorter("PerspectiveID", false),
							new Sorter("StrategicPillar", false),
							new Sorter("SubjectConcatenated", false),
							new Sorter("OverviewPosition", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + constants.PERIODS.REPORT_ID +
						"/?tab=Indicators&subTab=IndicatorList&l=" + copyLink.split("l=")[1];
					break;
				case oBundle.getText("indicatorManualRadioButtonText"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, constants.PERIODS.REPORT_ID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("GeneratingMethod", ModelFilterOperator.EQ, "1"),
						],
						sorters: [
							new Sorter("PerspectiveID", false),
							new Sorter("StrategicPillar", false),
							new Sorter("SubjectConcatenated", false),
							new Sorter("OverviewPosition", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + constants.PERIODS.REPORT_ID +
						"/?tab=Indicators&subTab=IndicatorList&l=" + copyLink.split("l=")[1];
					break;
				case oBundle.getText("generalPublished"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, constants.PERIODS.REPORT_ID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("PublishingStatusID", ModelFilterOperator.EQ, "1"),
						],
						sorters: [
							new Sorter("PerspectiveID", false),
							new Sorter("StrategicPillar", false),
							new Sorter("SubjectConcatenated", false),
							new Sorter("OverviewPosition", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + constants.PERIODS.REPORT_ID +
						"/?tab=Indicators&subTab=IndicatorList&l=" + copyLink.split("l=")[1];
					break;
				case oBundle.getText("generalNotPublished"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, constants.PERIODS.REPORT_ID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("PublishingStatusID", ModelFilterOperator.EQ, "2"),
						],
						sorters: [
							new Sorter("PerspectiveID", false),
							new Sorter("StrategicPillar", false),
							new Sorter("SubjectConcatenated", false),
							new Sorter("OverviewPosition", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + constants.PERIODS.REPORT_ID +
						"/?tab=Indicators&subTab=IndicatorList&l=" + copyLink.split("l=")[1];
					break;
				case oBundle.getText("indicatorPerformanceToggle"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, constants.PERIODS.REPORT_ID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("IndPerfOverview", ModelFilterOperator.EQ, true),
						],
						sorters: [
							new Sorter("PerspectiveID", false),
							new Sorter("StrategicPillar", false),
							new Sorter("SubjectConcatenated", false),
							new Sorter("OverviewPosition", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + constants.PERIODS.REPORT_ID +
						"/?tab=Indicators&subTab=IndicatorList&l=" + copyLink.split("l=")[1];
					break;
				case oBundle.getText("generalLive"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, constants.PERIODS.REPORT_ID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("PublishingMode", ModelFilterOperator.EQ, "1"),
						],
						sorters: [
							new Sorter("PerspectiveID", false),
							new Sorter("StrategicPillar", false),
							new Sorter("SubjectConcatenated", false),
							new Sorter("OverviewPosition", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + constants.PERIODS.REPORT_ID +
						"/?tab=Indicators&subTab=IndicatorList&l=" + copyLink.split("l=")[1];
					break;
				case oBundle.getText("assuranceRelations"):
					sUrl = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + this._sOrgUnitID + "/" + this._sPeriodID +
						"/?tab=Assurance&subTab=Relations";
					break;
				default:
					break;
			}
			return sUrl;
		},

		// End of Landing page A2A Section

		// Start of Landing page A2A Dashboard Section

		formatA2ADashboardPageLinks: function(sTitle, sOrgId) {
			if (sOrgId && sTitle) {
				return this._getUrlForLandingPageA2ADashboardSection(sTitle);
			};
		},

		onA2ADashboardListItemPress: function(oEvent) {
			window.open(this._getUrlForLandingPageA2ADashboardSection(oEvent.getSource().getCustomData()[0].getValue()), "_self");
		},

		_getUrlForLandingPageA2ADashboardSection: function(sTitle) {
			let oBundle = this.getModel("i18n").getResourceBundle(),
				sUrl;
			switch (sTitle) {
				case oBundle.getText("navigationMyAreaAdvancedNavListItemText"):
					sUrl = location.origin + location.pathname + "#/" + "" +
						constants.ROUTING_ROUTE_NAMES.MY_AREA + "/?tab=" + constants.ROUTING_ROUTE_NAMES
						.MY_AREA_DASHBOARD;
					break;
				case oBundle.getText("landingA2AFull"):
					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						sUrl = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + this._sPeriodID + "/?tab=" + constants
							.ROUTING_ROUTE_NAMES
							.MY_AREA_DASHBOARD + "&subTab=Full";
					} else {
						sUrl = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID +
							"/?tab=" + constants
							.ROUTING_ROUTE_NAMES
							.MY_AREA_DASHBOARD + "&subTab=Full";
					}
					break;
				case oBundle.getText("landingA2AAttention"):
					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						sUrl = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + this._sPeriodID + "/?tab=" + constants
							.ROUTING_ROUTE_NAMES
							.MY_AREA_DASHBOARD + "&subTab=Attention";
					} else {
						sUrl = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID +
							"/?tab=" + constants
							.ROUTING_ROUTE_NAMES
							.MY_AREA_DASHBOARD + "&subTab=Attention";
					}
					break;
				case oBundle.getText("assurancehistorical"):
					sUrl = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID + "/?tab=" +
						constants
						.ROUTING_ROUTE_NAMES
						.MY_AREA_ASSURANCE + "&subTab=HistoricalReports";
					break;
				case oBundle.getText("assuranceLive"):
					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						sUrl = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + this._sPeriodID + "/?tab=" + constants
							.ROUTING_ROUTE_NAMES
							.MY_AREA_ASSURANCE + "&subTab=LiveReports";
					} else {
						sUrl = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID +
							"/?tab=" + constants
							.ROUTING_ROUTE_NAMES
							.MY_AREA_ASSURANCE + "&subTab=LiveReports";
					}
					break;
				case oBundle.getText("landingActionLiveDashboard"):
					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						sUrl = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + this._sPeriodID + "/?tab=" + constants
							.ROUTING_ROUTE_NAMES
							.MY_AREA_ACTION + "&subTab=ActionLiveReports";
					} else {
						sUrl = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID +
							"/?tab=" + constants
							.ROUTING_ROUTE_NAMES
							.MY_AREA_ACTION + "&subTab=ActionLiveReports";
					}
					break;
				case oBundle.getText("generalIndicator"):
					sUrl = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.REPORT_ID +
						"/?tab=Indicators" +
						"&subTab=IndicatorPerformance";
					break;
				case oBundle.getText("riskLive"):
					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						sUrl = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + this._sPeriodID + "/?tab=" + constants
							.ROUTING_ROUTE_NAMES
							.MY_AREA_RISK + "&subTab=RiskLiveReports";
					} else {
						sUrl = location.origin + location.pathname + "#/" +
							constants.MIS_SOLUTIONS.A2A + "/" + this._sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID +
							"/?tab=" + constants
							.ROUTING_ROUTE_NAMES
							.MY_AREA_RISK + "&subTab=RiskLiveReports";
					}
					break;
				default:
					break;
			}
			return sUrl;
		},

		// End of Landing page A2A Dashboard Section

		// Start of Landing page Explore Section

		formatExplorePageLinks: function(sTitle, sOrgId) {
			if (sOrgId && sTitle) {
				return this._getUrlForLandingPageExploreSection(sTitle);
			};
		},

		onExploreListItemPress: function(oEvent) {
			window.open(this._getUrlForLandingPageExploreSection(oEvent.getSource().getText()), "_self");
		},

		_getUrlForLandingPageExploreSection: function(sTitle) {
			let oBundle = this.getModel("i18n").getResourceBundle(),
				sUrl, copyLink, filters;
			switch (sTitle) {
				case oBundle.getText("riskTabTitle"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("SharedOrgName", false),
							new Sorter("RiskCategory", false),
							new Sorter("Subject", false),
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/Risks?l=" + copyLink.split('l=')[1];
					break;
				case oBundle.getText("generalExportRiskIssuesTabText"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("SharedOrgName", false),
							new Sorter("Subject", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/RiskIssues?l=" + copyLink.split('l=')[1];
					break;
				case oBundle.getText("generalExportTaskRisksTabText"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("Subject", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/TaskRisks?l=" + copyLink.split('l=')[1];
					break;
				case oBundle.getText("generalActions"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("SharedOrgName", false),
							new Sorter("Perspective", false),
							new Sorter("Subject", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/Actions?l=" + copyLink.split('l=')[1];

					break;
				case oBundle.getText("generalAmbitionStatements"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("OrgNameShort", false),
							new Sorter("OrgName", false),
							new Sorter("AmbitionStatement", false),
							new Sorter("Subject", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/AmbitionStatement?l=" + copyLink.split('l=')[1];
					break;
				case oBundle.getText("generalStrategicObjectives"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("OrgNameShort", false),
							new Sorter("OrgName", false),
							new Sorter("Perspective", false),
							new Sorter("Subject", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/StrategicObjectives?l=" + copyLink.split('l=')[1];
					break;
				case oBundle.getText("riskAssuranceTabSubTitle"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("SharedOrgName", false),
							new Sorter("Subject", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/Activity?l=" + copyLink.split('l=')[1];

					break;
				case oBundle.getText("generalExportFindingTabText"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("SharedOrgName", false),
							new Sorter("Subject", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/Finding?l=" + copyLink.split('l=')[1];

					break;
				case oBundle.getText("generalAssuranceActions"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("AffectedOrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OrgUnitOnly", ModelFilterOperator.EQ, true),
							new ModelFilter("SharedOrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("SharedOrgName", false),
							new Sorter("PerspectiveID", false),
							new Sorter("Subject", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/AssuranceActions?l=" + copyLink.split('l=')[1];

					break;
				case oBundle.getText("landingTaskWithinActions"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("SharedOrgName", false),
							new Sorter("Perspective", false),
							new Sorter("ActionSubject", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/Tasks?l=" + copyLink.split('l=')[1];
					break;
				case oBundle.getText("meetingTabTitle"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("InclAgendaTopic", ModelFilterOperator.EQ, false),
							new ModelFilter("InclAgendaResp", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false)
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("SharedOrgName", false),
							new Sorter("Subject", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/Meetings?l=" + copyLink.split('l=')[1];

					break;
				case oBundle.getText("landingAccessRightforObjects"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							// new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this.getModel("orgHierarchy").getProperty("/A2A/children/0/OrgID") ? this
								.getModel("orgHierarchy").getProperty("/A2A/children/0/OrgID") : ""),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, true),
							new ModelFilter("UserID", ModelFilterOperator.EQ, this._getCurrentUserID())
						],
						sorters: [
							new Sorter("OrgNameShort", false),
							new Sorter("OrgName", false),
							new Sorter("ObjectType", false),
							new Sorter("ObjectTitle", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Setup/AccessObjects?l=" + copyLink.split('l=')[1];
					break;
				case oBundle.getText("landingAccessRightsRoles"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							// new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this.getModel("orgHierarchy").getProperty("/A2A/children/0/OrgID") ? this
								.getModel("orgHierarchy").getProperty("/A2A/children/0/OrgID") : ""),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, true),
							new ModelFilter("UserID", ModelFilterOperator.EQ, this._getCurrentUserID())
						],
						sorters: [
							new Sorter("OrgNameShort", false),
							new Sorter("OrgName", false),
							new Sorter("UserName", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Setup/AccessRoles?l=" + copyLink.split('l=')[1];
					break;
				case oBundle.getText("generalIndicators"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false),
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("SubjectConcatenated", false),
							new Sorter("PeriodID", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Explorer/Indicators?l=" + copyLink.split('l=')[1];
					break;
				case oBundle.getText("landingAdminofIndicators"):
					filters = {
						controlFilters: [],
						filters: [
							new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
							new ModelFilter("PeriodID", ModelFilterOperator.EQ, this._sPeriodID),
							new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
							new ModelFilter("OriginArea", ModelFilterOperator.EQ, "ADMIN"),
							new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
							new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false),
						],
						sorters: [
							new Sorter("SharedOrgNameShort", false),
							new Sorter("SharedOrgName", false),
							new Sorter("Perspective", false),
							new Sorter("SubjectConcatenated", false)
						]
					};
					copyLink = TableLinkUtil.createLink(filters);
					sUrl = location.origin + location.pathname + "#/Setup/Indicators?l=" + copyLink.split('l=')[1];
					break;
				case oBundle.getText("reportTemplatesLinkText"):
					sUrl = location.origin + location.pathname + "#/Setup/ReportTemplates";
					break;
				case oBundle.getText("reportDefinitionFilterBarHeader"):
					sUrl = location.origin + location.pathname + "#/Definitions";
					break;
				case oBundle.getText("landingIndicatorMassUpdate"):
					sUrl = location.origin + location.pathname + "#/Setup/ReportVariables";
					break;
				default:
					break;
			}
			return sUrl;
		},

		// End of Landing page Explore Section



		onPressMyArea: function() {
			window.open(location.origin + location.pathname + "#/" + "" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA, "_self");
		},


		////////////////////////////////////////////////////////////////////////////////////////////////////////////
		// A2A Dashboard Chart section
		////////////////////////////////////////////////////////////////////////////////////////////////////////////

		_calculateFilter: function(oAdditionalFilter, oTileFilter) {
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

		_generateAllFiters: function(filterItems, sExistingFilterProp) {
			let aModifiedFilters = [];
			if (filterItems.length > 0) {
				filterItems.forEach(function(innerItem) {
					switch (innerItem.getCustomData()[0].getKey()) {
						case "FilterRiskCategoryID":
							let aRiskCatSelectedItems = innerItem.getCustomControl().getSelectedItems();
							if (innerItem.getCustomControl()._eventHandledByControl) {
								aRiskCatSelectedItems.forEach(function(oLevelListItem) {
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
								let oRiskCatFilters = this.getModel("viewModel").getProperty("/" + sExistingFilterProp).filter(item => item
									.getCustomData()[0].getKey() === innerItem.getCustomData()[0].getKey());
								oRiskCatFilters.forEach(function(filter) {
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
						case "RiskTrmID":
							innerItem.getCustomControl().getFilterValues().forEach(function(value) {
								aModifiedFilters.push(new sap.m.ViewSettingsItem({
									key: value[0],
									customData: new sap.ui.core.CustomData({
										key: "RiskTrmID",
										writeToDom: true
									})
								}));
							});
							break;
						case "RiskType":
						case "NotificationProperties/IsNew":
						case "NotificationProperties/IsChanged":
						case "NotificationProperties/IsWithoutAction":
						case "NotificationProperties/IsOnGoing":
						case "NotificationProperties/IsWithOverdueAction":
						case "NotificationProperties/IsWithoutOverdueAction":
						case "AffectedOrgID":
						case "StatusID":
						case "Status/ID":
						case "TrendID":
						case "WithoutFinding":
						case "RiskIssueCategory2ID":
						case "RiskIssueCategory1ID":
						case "RiskCategoryID":
						case "ActivityType/ID":
							aModifiedFilters.push(innerItem);
							break;
						default:
							break;
					}
				}.bind(this));
			}
			return aModifiedFilters;
		},

		createFilters: function(oFilterProperty) {
			let oFilters = [];
			if (oFilterProperty) {
				Object.keys(oFilterProperty).forEach(key => {
					const value = oFilterProperty[key];
					if (Array.isArray(value)) {
						value.forEach(function(innerVal) {
							oFilters.push(new ModelFilter(key, ModelFilterOperator.EQ, innerVal));
						});
					} else {
						if (value !== "") {
							if (key === "ChangedAt") {
								oFilters.push(new ModelFilter(key, ModelFilterOperator.LE, value));
							} else if (key === "DashboardPosition") {
								oFilters.push(new ModelFilter(key, ModelFilterOperator.NE, value));
							} else {
								oFilters.push(new ModelFilter(key, ModelFilterOperator.EQ, value));
							}
						}
					}
				});
			}
			return oFilters;
		},

		triggerSelectDataPress: function(mParameters) {
			//Viz frame data point selection
			//check if the control is scrollcontainer / list inside popover (i.e.risk/risk issue has it)
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			let oContent = mParameters.popoverFragment.getItems()[1].getMetadata()._sClassName === "sap.m.ScrollContainer" ?
				mParameters.popoverFragment.getItems()[1].getContent()[0] : mParameters.popoverFragment.getItems()[1];
			oContent.setBusy(true);
			this.oVizChart = mParameters.oEvent.getSource();
			mParameters.popoverFragment.setModel(this.getModel("i18n"), "i18n");
			mParameters.popoverFragment.getItems()[0].getContent()[0].setText(mParameters.popoverTitle, true);
			this.getModel().read(mParameters.sDataPath, {
				filters: [this.createFiltersForPopOver(mParameters.filters, oBundle)],
				sorters: this.createSortersForPopOver(mParameters.sorters),
				urlParameters: {
					"$expand": mParameters.expands
				},
				success: function(odata) {
					mParameters.popoverFragment.setModel(new JSONModel(odata.results));
					oContent.setBusy(false);
				}.bind(this),
				error: function(oError) {
					oContent.setBusy(false);
				}.bind(this)
			});
			let oPopOver = new VizPopover();
			oPopOver.setCustomDataControl(function() {
				if (this.oVizChart) {
					oPopOver.removeStyleClass("misHideChartPopover");
					this.oVizChart = null;
					return mParameters.popoverFragment;
				} else {
					oPopOver.addStyleClass("misHideChartPopover");
				}
			}.bind(this));
			oPopOver.connect(mParameters.oEvent.getSource().getVizUid());
			oPopOver.addStyleClass("misMyAreaVizFramePopover");

		},

		createFiltersForPopOver: function(aFilters, oBundle) {
			// Creates filters array from object passed through triggerSelectDataPress function
			if (aFilters) {
				let individualFilterArray = new Array();
				let notificationFilterArray = new Array();
				for (let property in aFilters) {
					//this if condition to check multiple filters
					if (typeof aFilters[property] === "object") {
						let andFilterArray = new Array();
						if (property === "Notification") {
							aFilters[property].forEach(function(notificationObj) {
								andFilterArray.push(new ModelFilter(Object.keys(notificationObj)[0], ModelFilterOperator.EQ,
									true));
							});
						} else if (property === "RiskTrmID") {
							aFilters[property].forEach(function(andFilter) {
								andFilterArray.push(new ModelFilter(property, ModelFilterOperator.Contains,
									andFilter));
							});
						} else if (property === "ChangedAt") {
							individualFilterArray.push(new ModelFilter(property, ModelFilterOperator.LE,
								aFilters[property]));
						} else if (property === "StartDate") {
							let oFirstFilter = new ModelFilter(property, ModelFilterOperator.GE, aFilters[property][0]);
							let oSecondFilter = new ModelFilter(property, ModelFilterOperator.LE, aFilters[property][1]);

							let oCombinedDateFilter = new ModelFilter({
								filters: [oFirstFilter, oSecondFilter],
								and: true
							});
							individualFilterArray.push(oCombinedDateFilter);
						} else {
							aFilters[property].forEach(function(andFilter) {
								andFilterArray.push(new ModelFilter(property, ModelFilterOperator.EQ,
									andFilter));
							});
						}
						if (andFilterArray.length > 0) {
							individualFilterArray.push(new ModelFilter({
								filters: andFilterArray,
								and: false
							}));
						}
					} else {
						if (oBundle && property === oBundle.getText("indicatorPropertyPerspective")) {
							individualFilterArray.push(new ModelFilter(property, ModelFilterOperator.Contains,
								aFilters[property]));
						} else if (property === "DashboardPosition") {
							individualFilterArray.push(new ModelFilter(property, ModelFilterOperator.NE,
								aFilters[property]));
						} else if (property === "StartDate") {
							individualFilterArray.push(new ModelFilter(property, ModelFilterOperator.GE,
								aFilters[property][0]));
							individualFilterArray.push(new ModelFilter(property, ModelFilterOperator.LE,
								aFilters[property][1]));
						} else if (aFilters[property] !== "") {
							if (property === "ChangedAt") {
								individualFilterArray.push(new ModelFilter(property, ModelFilterOperator.LE,
									aFilters[property]));
							} else if (property.includes("NotificationProperties")) {
								notificationFilterArray.push(new ModelFilter(property, ModelFilterOperator.EQ,
									aFilters[property]));
							} else {
								individualFilterArray.push(new ModelFilter(property, ModelFilterOperator.EQ,
									aFilters[property]));
							}
						}
					}
				};
				if (notificationFilterArray.length > 0) {
					individualFilterArray.push(new ModelFilter({
						filters: notificationFilterArray,
						and: false
					}));
				}
				let oCombinedFilters = new ModelFilter({
					filters: individualFilterArray,
					and: true
				});
				return oCombinedFilters;
			} else {
				return [];
			}

		},

		createSortersForPopOver: function(aSorter) {
			if (aSorter) {
				let sortArray = new Array();
				for (let property in aSorter) {
					sortArray.push(new sap.ui.model.Sorter(property, aSorter[property]));
				}
				return sortArray;
			} else {
				return [];
			}
		},

		_getNotificationPropertyFilterObject: function(sNotificationProperty, sPrefix, oController) {
			let oBundle = oController.getView().getModel("i18n").getResourceBundle(),
				sSelectedSection = sNotificationProperty,
				notificationObject = {},
				sNotificationType;
			if (sNotificationProperty === oBundle.getText("accessRestrictionNotificationNoActions")) {
				sSelectedSection = oBundle.getText("accessRestrictionNotificationWithoutAction");
			} else if (sNotificationProperty === oBundle.getText("notifcationNoNotification")) {
				sSelectedSection = oBundle.getText("notifcationCorrectedonGoing");
			}

			if (sPrefix === oBundle.getText("assuranceStatus")) {
				sNotificationType = sPrefix + "/ID";
				if (sNotificationProperty.toUpperCase().includes(oBundle.getText("accessRestrictionNotificationNoActions").toUpperCase())) {
					notificationObject["NotificationProperties/IsWithoutAction"] = true;
				} else {
					notificationObject[sNotificationType] = sNotificationProperty.toUpperCase();
				}
			} else {
				sNotificationType = sPrefix + "/Is" + (sSelectedSection);
				notificationObject[sNotificationType] = true;
			}
			return notificationObject;
		},

		_openDialog: function(mParameters) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oDialog = new sap.m.Dialog({
				customHeader: new sap.m.Bar({
					contentMiddle: [new sap.m.Title({
						text: mParameters.sTitle
					})],
					contentRight: mParameters.bFilterable ? [
						new sap.m.Button({
							tooltip: mParameters.sFilterString,
							icon: mParameters.bFilterIconChanged === "0" ? "sap-icon://filter" : "sap-icon://add-filter",
							press: function(oEvent) {
								this.onPressFilters(mParameters);
							}.bind(this)
						}).addStyleClass(mParameters.bFilterApplied === "1" ? "misTileFilterApplied misA2AChartDialogFilterButton" :
							"misChartViewExpandButton misA2AChartDialogFilterButton")
					] : []
				}),
				verticalScrolling: false,
				contentHeight: "80%",
				contentWidth: "95%",
				showHeader: true,
				title: mParameters.sTitle,
				horizontalScrolling: false,
				afterClose: function() {
					this._oDialog.destroy();
					this._oDialog = null;
				}.bind(this),
				buttons: [new ActionButton({
					text: oBundle.getText("generalGetLink"),
					tooltip: oBundle.getText("generalGetLink"),
					press: this.onPressTileGetLink.bind(this),
					icon: "sap-icon://chain-link",
				}), new Button({
					text: oBundle.getText("generalCloseButtonText"),
					visible: true,
					press: function(oEvent) {
						this._oDialog.close();
					}.bind(this)
				})]
			});
			this._oDialog.addStyleClass("misA2AChartDialog sapUiSizeCompact");
			this._oDialog.setModel(this.getModel("i18n"), "i18n");
			return this._oDialog;
		},

		renderDialogContent: function(mParameters) {
			let oContent;
			if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
				let oInnerControl;
				switch (mParameters.sTileId) {
					case "idActionTile":
						oInnerControl = this._oActionGraph.clone();
						break;
					case "idTaskFromActionTile":
						oInnerControl = this._oTaskFromActionGraph.clone();
						break;
					case "idRiskTile":
						oInnerControl = this._oRiskGraph.clone();
						break;
					case "idRiskIssueTile":
						oInnerControl = this._oRiskIssueGraph.clone();
						break;
					case "idTaskRiskTile":
						oInnerControl = this._oTaskRiskGraph.clone();
						break;
					case "idAssuranceActivityTile":
						oInnerControl = this._oAssuranceActivityGraph.clone();
						break;
					case "idAssuranceFindingTile":
						oInnerControl = this._oAssuranceFindingGraph.clone();
						break;
					case "idAssuranceClosureTile":
						oInnerControl = this._oAssuranceClosureGraph.clone();
						break;
					case "idAssuranceActionTile":
						oInnerControl = this._oAssuranceActionGraph.clone();
						break;
					case "idIndicatorTile":
						oInnerControl = this._oIndicatorGraph.clone();
						break;
					case "idIndOutcomeTile":
						oInnerControl = this._oIndicatorOutcomeGraph.clone();
						break;
					case "idRedOrangeSSURiskTile":
						oInnerControl = this._oRedOrangeSSURiskGraph.clone();
						break;
					case "idRedOrangeBIRiskTile":
						oInnerControl = this._oRedOrangeBIRiskGraph.clone();
						break;
					case "idRiskWithOverdueActionsTile":
						oInnerControl = this._oRiskWithOverdueActionsGraph.clone();
						break;
					case "idRiskIssueWithOverdueActionsTile":
						oInnerControl = this._oRiskIssueWithOverdueActionsGraph.clone();
						break;
					case "idActivityOverdueTile":
						oInnerControl = this._oActivityOverdueGraph.clone();
						break;
					case "idRedAndYellowFindingTile":
						oInnerControl = this._oRedAndYellowFindingGraph.clone();
						break;
					default:
						break;
				}
				oInnerControl.setHeight("100%");
				oInnerControl.setWidth("100%");
				oContent = new sap.m.HBox({
					items: [
						new sap.m.HBox({
							width: "100%",
							items: [
								oInnerControl
							]
						})
					]
				}).addStyleClass("misLiveReportDialogWrapper");
			} else {
				oContent = new sap.m.VBox({
					height: "100%",
					justifyContent: "Center",
					alignItems: "Center",
					items: [
						new sap.m.Title({
							text: "No Data"
						})
					]
				});
			}

			return oContent;
		},

		onGraphTilePress: function(oEvent) {
			let oBundle = this.getModel("i18n").getResourceBundle(),
				oDialog;
			let oData;
			let sTileId = oEvent.getSource().getParent().getParent().getParent().getParent().getParent().getId();
			if (sTileId.includes("idRiskTile")) {
				this.chartId = "idRiskChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idRiskFilter",
					sTileId: "idRiskTile",
					sTitle: oBundle.getText("A2ARiskTileTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bRiskFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bRiskFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sRiskTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oRiskTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForRiskTypeGraph({
						sType: "Risk",
						sTitle: oBundle.getText("A2ARiskTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idRiskIssueTile")) {
				this.chartId = "idRiskIssueChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idRiskIssueFilter",
					sTileId: "idRiskIssueTile",
					sTitle: oBundle.getText("A2ARiskIssueTileTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bRiskIssueFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bRiskIssueFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sRiskIssueTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oRiskIssueTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskIssueTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForRiskTypeGraph({
						sType: "RiskIssue",
						sTitle: oBundle.getText("A2ARiskIssueTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idTaskRiskTile")) {
				this.chartId = "idTaskRiskChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idTaskRiskFilter",
					sTileId: "idTaskRiskTile",
					sTitle: oBundle.getText("A2ATaskRiskTileTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bTaskRiskFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bTaskRiskFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sTaskRiskTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oTaskRiskTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idTaskRiskTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForRiskTypeGraph({
						sType: "TaskRisk",
						sTitle: oBundle.getText("A2ATaskRiskTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idAssuranceActivityTile")) {
				this.chartId = "idAssuranceActivityChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idAssuranceActivityFilter",
					sTileId: "idAssuranceActivityTile",
					sTitle: oBundle.getText("a2aActivityTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bAssuranceActivityFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bAssuranceActivityFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sAssuranceActivityTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oAssuranceActivityTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idAssuranceActivityTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
						sType: "AssuranceActivity",
						sTitle: oBundle.getText("a2aActivityTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idAssuranceFindingTile")) {
				this.chartId = "idAssuranceFindingChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idAssuranceFindingFilter",
					sTileId: "idAssuranceFindingTile",
					sTitle: oBundle.getText("a2aFindingTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bAssuranceFindingFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bAssuranceFindingFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sAssuranceFindingTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oAssuranceFindingTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idAssuranceFindingTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForAssuranceFindingGraph({
						sType: "AssuranceFinding",
						sTitle: oBundle.getText("a2aFindingTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idAssuranceClosureTile")) {
				this.chartId = "idAssuranceClosureChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idAssuranceClosureFilter",
					sTileId: "idAssuranceClosureTile",
					sTitle: oBundle.getText("a2aAssuranceTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bAssuranceClosureFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bAssuranceClosureFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sAssuranceClosureTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oAssuranceClosureTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idAssuranceClosureTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
						sType: "AssuranceClosure",
						sTitle: oBundle.getText("a2aAssuranceTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idAssuranceActionTile")) {
				this.chartId = "idAssuranceActionChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idAssuranceActionFilter",
					sTileId: "idAssuranceActionTile",
					sTitle: oBundle.getText("a2aAssuranceActionTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bAssuranceActionFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bAssuranceActionFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sAssuranceActionTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oAssuranceActionTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idAssuranceActionTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForActionTypeGraph({
						sType: "AssuranceAction",
						sTitle: oBundle.getText("a2aAssuranceActionTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idActionTile")) {
				this.chartId = "idActionChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idActionFilter",
					sTileId: "idActionTile",
					sTitle: oBundle.getText("a2aActionTileTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bActionFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bActionFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sActionTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oActionTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idActionTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForActionTypeGraph({
						sType: "Action",
						sTitle: oBundle.getText("a2aActionTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idTaskFromActionTile")) {
				this.chartId = "idTaskFromActionChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idTaskFromActionFilter",
					sTileId: "idTaskFromActionTile",
					sTitle: oBundle.getText("a2aTaskTileTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bTaskFromActionFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bTaskFromActionFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sTaskFromActionTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oTaskFromActionTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idTaskFromActionTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForTaskTypeGraph({
						sType: "TaskFromAction",
						sTitle: oBundle.getText("a2aTaskTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idIndicatorTile")) {
				this.chartId = "idIndicatorChart";
				oDialog = this._openDialog({
					bFilterable: false,
					sTileId: "idIndicatorTile",
					sTitle: oBundle.getText("indicatorTile"),
					bFilterApplied: "0",
					bFilterIconChanged: "0",
					sFilterString: ""
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oIndicatorTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idIndicatorTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForIndicatorGraph({
						sType: "Indicator",
						sTitle: oBundle.getText("indicatorTile"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idRiskMapMonetaryTile")) {
				this.chartId = "idRiskMapMonetaryChart";
				//Refresh the dialog, when the page is reopened in the same window during Get link
				if (this._oDialog) {
					this._chartDialogRefresh();
				}
				this._openSVGChartInDialog("idRiskMapMonetaryChart", oBundle.getText("exportMonRiskChartTitle"), "idRiskMapMonetaryTile",
					"mis.features.dashboards.Dependencies.MyRiskMapMonetaryChart");
			} else if (sTileId.includes("idRiskMapNonMonetaryTile")) {
				this.chartId = "idRiskMapNonMonetaryChart";
				if (this._oDialog) {
					this._chartDialogRefresh();
				}
				this._openSVGChartInDialog("idRiskMapNonMonetaryChart", oBundle.getText("exportNonMonRiskChartTitle"), "idRiskMapNonMonetaryTile",
					"mis.features.dashboards.Dependencies.MyRiskMapNonMonetaryChart");
			} else if (sTileId.includes("idRiskMapCombinedTile")) {
				this.chartId = "idRiskMapCombinedChart";
				if (this._oDialog) {
					this._chartDialogRefresh();
				}
				this._openSVGChartInDialog("idRiskMapCombinedChart", oBundle.getText("exportRiskChartTitle"), "idRiskMapCombinedTile",
					"mis.features.dashboards.Dependencies.MyRiskMapChart");
			} else if (sTileId.includes("idRiskSSUTile")) {
				this.chartId = "idRiskSSUChart";
				if (this._oDialog) {
					this._chartDialogRefresh();
				}
				this._openSVGChartInDialog("idRiskSSUChart", oBundle.getText("generalChartSelectLabelSSU"), "idRiskSSUTile",
					"mis.features.dashboards.Dependencies.MyRiskSSUChart");
			} else if (sTileId.includes("idRiskBITile")) {
				this.chartId = "idRiskBIChart";
				if (this._oDialog) {
					this._chartDialogRefresh();
				}
				this._openSVGChartInDialog("idRiskBIChart", oBundle.getText("generalChartSelectLabelBI"), "idRiskBITile",
					"mis.features.dashboards.Dependencies.MyRiskBIChart");
			} else if (sTileId.includes("idRiskIssueRadarTile")) {
				this.chartId = "idRiskIssueRadarChart";
				if (this._oDialog) {
					this._chartDialogRefresh();
				}
				this._openSVGChartInDialog("idRiskIssueRadarChart", oBundle.getText("riskIssueRadarChartLabel"), "idRiskIssueRadarTile",
					"mis.features.dashboards.Dependencies.MyRiskIssueRadar");
			} else if (sTileId.includes("idTaskRiskMatrixTile")) {
				this.chartId = "idTaskRiskMatrixChart";
				if (this._oDialog) {
					this._chartDialogRefresh();
				}
				this._openSVGChartInDialog("idTaskRiskMatrixChart", oBundle.getText("riskLabelTRMChart"), "idTaskRiskMatrixTile",
					"mis.features.dashboards.Dependencies.MyTaskRiskMatrix");
			} else if (sTileId.includes("idRiskResponseMatrixTile")) {
				this.chartId = "idRiskResponseMatrixChart";
				if (this._oDialog) {
					this._chartDialogRefresh();
				}
				this._openSVGChartInDialog("idRiskResponseMatrixChart", oBundle.getText("riskResponseMatrixChartLabel"), "idRiskResponseMatrixTile",
					"mis.features.dashboards.Dependencies.MyRiskResponseMatrix");
			} else if (sTileId.includes("idRedOrangeSSURiskTile")) {
				this.chartId = "idRedOrangeSSURiskChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idRedOrangeSSURiskFilter",
					sTileId: "idRedOrangeSSURiskTile",
					sTitle: oBundle.getText("redOrangeSSURisksTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bRedOrangeSSURiskFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bRedOrangeSSURiskFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sRedOrangeSSURiskTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oRedOrangeSSURiskTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRedOrangeSSURiskTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
						sType: "RedOrangeSSURisk",
						sTitle: oBundle.getText("redOrangeSSURisksTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idRedOrangeBIRiskTile")) {
				this.chartId = "idRedOrangeBIRiskChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idRedOrangeBIRiskFilter",
					sTileId: "idRedOrangeBIRiskTile",
					sTitle: oBundle.getText("redOrangeBIRisksTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bRedOrangeBIRiskFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bRedOrangeBIRiskFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sRedOrangeBIRiskTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oRedOrangeBIRiskTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRedOrangeBIRiskTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
						sType: "RedOrangeBIRisk",
						sTitle: oBundle.getText("redOrangeBIRisksTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idRiskWithOverdueActionsTile")) {
				this.chartId = "idRiskWithOverdueActionsChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idRiskWithOverdueActionsFilter",
					sTileId: "idRiskWithOverdueActionsTile",
					sTitle: oBundle.getText("riskWithOverdueActionsTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bRiskWithOverdueActionsFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bRiskWithOverdueActionsFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sRiskWithOverdueActionsTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oRiskWithOverdueActionsTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskWithOverdueActionsTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
						sType: "RiskWithOverdueActions",
						sTitle: oBundle.getText("riskWithOverdueActionsTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idRiskIssueWithOverdueActionsTile")) {
				this.chartId = "idRiskIssueWithOverdueActionsChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idRiskIssueWithOverdueActionsFilter",
					sTileId: "idRiskIssueWithOverdueActionsTile",
					sTitle: oBundle.getText("riskIssueWithOverdueActionsTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bRiskIssueWithOverdueActionsFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bRiskIssueWithOverdueActionsFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sRiskIssueWithOverdueActionsTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oRiskIssueWithOverdueActionsTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskIssueWithOverdueActionsTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
						sType: "RiskIssueWithOverdueActions",
						sTitle: oBundle.getText("riskIssueWithOverdueActionsTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idActivityOverdueTile")) {
				this.chartId = "idActivityOverdueChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idActivityOverdueFilter",
					sTileId: "idActivityOverdueTile",
					sTitle: oBundle.getText("activityOverdueTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bActivityOverdueFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bActivityOverdueFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sActivityOverdueTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oActivityOverdueTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idActivityOverdueTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
						sType: "ActivityOverdue",
						sTitle: oBundle.getText("activityOverdueTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idRedAndYellowFindingTile")) {
				this.chartId = "idRedAndYellowFindingChart";
				oDialog = this._openDialog({
					bFilterable: true,
					sFilterButtonId: "idRedAndYellowFindingFilter",
					sTileId: "idRedAndYellowFindingTile",
					sTitle: oBundle.getText("redAndYellowFindingTitle"),
					bFilterApplied: this.getModel("viewModel").getProperty("/bRedAndYellowFindingFilterApplied"),
					bFilterIconChanged: this.getModel("viewModel").getProperty("/bRedAndYellowFindingFilterIconChanged"),
					sFilterString: this.getModel("viewModel").getProperty("/sRedAndYellowFindingTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("viewModel").getProperty("/oRedAndYellowFindingTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRedAndYellowFindingTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationRelatedGraph({
						sType: "RedAndYellowFinding",
						sTitle: oBundle.getText("redAndYellowFindingTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			}
		},

		checkAndLoad: function(textObj, sSelectedTile) {
			let checkSaveDone = this.getModel("state").getProperty("/A2AChartSaveCheck");
			if (checkSaveDone) {
				switch (textObj) {
					case constants.TEXT_OBJECT_TYPES.RISK:
						this._loadRiskTileGraph();
						break;
					case constants.TEXT_OBJECT_TYPES.RISKISSUE:
						this._loadRiskIssueTileGraph();
						break;
					case constants.TEXT_OBJECT_TYPES.TRMRISK:
						this._loadTaskRiskTileGraph();
						break;
					case constants.TEXT_OBJECT_TYPES.ACTION:
						this._loadActionTileGraph();
						break;
					case constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT:
						this._loadAssuranceActionTileGraph();
						break;
					case constants.TEXT_OBJECT_TYPES.TASK:
						this._loadTaskFromActionTileGraph();
						break;
					case constants.TEXT_OBJECT_TYPES.ACTIVITY:
						this._loadAssuranceActivityTileGraph();
						break;
					case constants.TEXT_OBJECT_TYPES.FINDING:
						this._loadAssuranceFindingTileGraph();
						break;
					default:
						break;
				}
			} else {
				if (this._oDialog) {
					this._oDialog.setBusy(false);
				}
			}
		},

		onTextObjectTitlePressed: function(sType, oBindingObj, sSelectedTile) {
			this.getModel("state").setProperty("/A2AChartSaveCheck", false);
			//switch case condition needs to be added here for futher go.
			switch (sType) {

				case constants.TEXT_OBJECT_TYPES.RISK:
					this.getOwnerComponent().getTextObjectDialogHelper().showRisk(oBindingObj.MISSolutionID, oBindingObj.ID,
						oBindingObj.PeriodID).then(
						function() {
							this.checkAndLoad(constants.TEXT_OBJECT_TYPES.RISK);
						}.bind(this));
					break;
				case constants.TEXT_OBJECT_TYPES.RISKISSUE:
					this.getOwnerComponent().getTextObjectDialogHelper().showRiskIssue(oBindingObj.MISSolutionID, oBindingObj.ID,
						oBindingObj.PeriodID).then(
						function() {
							this.checkAndLoad(constants.TEXT_OBJECT_TYPES.RISKISSUE);
						}.bind(this));
					break;
				case constants.TEXT_OBJECT_TYPES.TRMRISK:
					this.getOwnerComponent().getTextObjectDialogHelper().showTaskRisk(oBindingObj.MISSolutionID, oBindingObj.ID,
						oBindingObj.PeriodID).then(
						function() {
							this.checkAndLoad(constants.TEXT_OBJECT_TYPES.TRMRISK);
						}.bind(this));
					break;
				case constants.TEXT_OBJECT_TYPES.ACTION:
					this.getOwnerComponent().getTextObjectDialogHelper().showAction(oBindingObj.MISSolutionID, oBindingObj.ID,
						oBindingObj.PeriodID).then(function() {
						this.checkAndLoad(constants.TEXT_OBJECT_TYPES.ACTION);
					}.bind(this));
					break;
				case constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT:
					this.getOwnerComponent().getTextObjectDialogHelper().showAction(oBindingObj.MISSolutionID, oBindingObj.ID,
						oBindingObj.PeriodID).then(function() {
						this.checkAndLoad(constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT);
					}.bind(this));
					break;
				case constants.TEXT_OBJECT_TYPES.TASK:
					this.getOwnerComponent().getTextObjectDialogHelper().showAction(oBindingObj.MISSolutionID, oBindingObj.ActionID,
						oBindingObj.PeriodID).then(function() {
						this.checkAndLoad(constants.TEXT_OBJECT_TYPES.TASK);
					}.bind(this));
					break;
				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					this.getOwnerComponent().getTextObjectDialogHelper().showActivity(oBindingObj.MISSolutionID, oBindingObj.ID,
						oBindingObj.PeriodID).then(function() {
						this.checkAndLoad(constants.TEXT_OBJECT_TYPES.ACTIVITY, sSelectedTile);
					}.bind(this));
					break;
				case constants.TEXT_OBJECT_TYPES.FINDING:
					this.getOwnerComponent().getTextObjectDialogHelper().showFinding(oBindingObj.MISSolutionID, oBindingObj.ID,
						oBindingObj.PeriodID).then(function() {
						this.checkAndLoad(constants.TEXT_OBJECT_TYPES.FINDING, sSelectedTile);
					}.bind(this));
					break;
				case constants.TEXT_OBJECT_TYPES.INDICATOR:
					this.getOwnerComponent().getTextObjectDialogHelper().showPeriodIndicatorVariantDetail(
						oBindingObj.MISSolutionID, oBindingObj.ID, oBindingObj.PeriodID).then(function() {
						this._loadIndicatorTileGraph();
					});
					break;
				case constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR:
					this.getOwnerComponent().getTextObjectDialogHelper().showPeriodIndicatorVariantDetail(
							oBindingObj.LastPublishedIndicator.MISSolution, oBindingObj.LastPublishedIndicator.ID, oBindingObj.LastPublishedIndicator.PeriodID)
						.then(function() {
							this._loadIndicatorTileGraph();
						});
					break;
				default:
					break;
			}
		},

		onPressFilters: function(oEvent) {
			let oi18nModel = this.getModel("i18n");
			if (!this._oFilterDialog) {
				this._oFilterDialog = new QuickEditViewSettingsDialog({
					confirm: function(oEvent) {
						this.handleConfirmFilters(oEvent);
					}.bind(this)
				});
			}
			this._oFilterDialog.setModel(this.getModel("vh"), "vh");
			this._oFilterDialog.setModel(this.getModel("i18n"), "i18n");
			this._oFilterDialog.setModel(this.getModel("viewModel"), "viewModel");
			this._oFilterDialog.addStyleClass("sapUiSizeCompact");
			DashboardFilterHandler.setView(this.getView());
			let aFilterProp, sActiveFilterDialogType, aExistingFilters;
			let sActiveFilter = oEvent.sFilterButtonId ? oEvent.sFilterButtonId : oEvent.getSource().getId();

			if (sActiveFilter.includes("idGlobalFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idGlobalFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aGlobalFilters");
			} else if (sActiveFilter.includes("idAttentionGlobalFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idAttentionGlobalFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aAttentionGlobalFilters");
			} else if (sActiveFilter.includes("idRiskFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "vh",
					sModelPath: "RiskCategoryVHSet",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: true,
					afilters: [new ModelFilter("Level", ModelFilterOperator.EQ, "0")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskFactors"),
					sFilterKey: "RiskFactorTypeID",
					bMultieSelect: true,
					sBEPropertyKey: "RiskFactorTypeID"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aRiskFilters");
			} else if (sActiveFilter.includes("idRiskIssueFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("riskIssueCategoryIViewSettingsItemText"),
					sFilterKey: "RiskIssueCategory1ID",
					sBEPropertyKey: "RiskIssueCategory1ID",
					sModelName: "vh",
					sModelPath: "RiskIssueCategoryVHSet",
					sFilterItemKeyProp: "RiskIssueCategoryID",
					sFilterItemTextProp: "RiskIssueCategory",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("riskIssueCategoryIIViewSettingsItemText"),
					sFilterKey: "RiskIssueCategory2ID",
					sBEPropertyKey: "RiskIssueCategory2ID",
					sModelName: "vh",
					sModelPath: "RiskIssueCategoryVHSet",
					sFilterItemKeyProp: "RiskIssueCategoryID",
					sFilterItemTextProp: "RiskIssueCategory",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskIssueFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aRiskIssueFilters");
			} else if (sActiveFilter.includes("idTaskRiskFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrimID"),
					sFilterKey: "RiskTrmID",
					sBEPropertyKey: "RiskTrmID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idTaskRiskFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aTaskRiskFilters");
			} else if (sActiveFilter.includes("idAssuranceActivityFilter")) {
				aFilterProp = [{
						sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
						sFilterKey: "ActivityType",
						sBEPropertyKey: "ActivityType/ID",
						sModelName: "vh",
						sModelPath: "ActivityTypeVHSet",
						sFilterItemKeyProp: "ID",
						sFilterItemTextProp: "Text",
						bMultieSelect: true,
						afilters: [new ModelFilter("LevelID", ModelFilterOperator.EQ, "1")]
					}, {
						sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
						sFilterKey: "RiskCategoryLevelList",
						sBEPropertyKey: "FilterRiskCategoryID",
						sModelName: "vh",
						sModelPath: "ActivityTypeVHSet",
						sFilterItemKeyProp: "ID",
						sFilterItemTextProp: "Text",
						bMultieSelect: true
					}, {
						sFilterName: oi18nModel.getResourceBundle().getText("a2aAssuranceWithoutFinding"),
						sFilterKey: "WithoutFinding",
						sBEPropertyKey: "WithoutFinding",
						bMultieSelect: true
					},
					{
						sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
						sFilterKey: "ChangedAt",
						bMultieSelect: false,
						sBEPropertyKey: "ChangedAt"
					}
				];
				sActiveFilterDialogType = "idAssuranceActivityFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aAssuranceActivityFilters");
			} else if (sActiveFilter.includes("idAssuranceFindingFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityType/ID",
					sModelName: "vh",
					sModelPath: "ActivityTypeVHSet",
					sFilterItemKeyProp: "ID",
					sFilterItemTextProp: "Text",
					bMultieSelect: true,
					afilters: [new ModelFilter("LevelID", ModelFilterOperator.EQ, "1")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("ListOwnActivityOnlyItemText"),
					sFilterKey: "AffectedOrgID",
					sBEPropertyKey: "AffectedOrgID",
					sModelName: "viewModel",
					sModelPath: "OwnActivityOnly",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FilterRiskCategoryID",
					sModelName: "vh",
					sModelPath: "ActivityTypeVHSet",
					sFilterItemKeyProp: "ID",
					sFilterItemTextProp: "Text",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idAssuranceFindingFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aAssuranceFindingFilters");
			} else if (sActiveFilter.includes("idAssuranceClosureFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityType/ID",
					sModelName: "vh",
					sModelPath: "ActivityTypeVHSet",
					sFilterItemKeyProp: "ID",
					sFilterItemTextProp: "Text",
					bMultieSelect: true,
					afilters: [new ModelFilter("LevelID", ModelFilterOperator.EQ, "1")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idAssuranceClosureFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aAssuranceClosureFilters");
			} else if (sActiveFilter.includes("idAssuranceActionFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityType/ID",
					sModelName: "vh",
					sModelPath: "ActivityTypeVHSet",
					sFilterItemKeyProp: "ID",
					sFilterItemTextProp: "Text",
					bMultieSelect: true,
					afilters: [new ModelFilter("LevelID", ModelFilterOperator.EQ, "1")]
				}, {
					sFilterName: "Status",
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idAssuranceActionFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aAssuranceActionFilters");
			} else if (sActiveFilter.includes("idActionFilter")) {
				aFilterProp = [{
					sFilterName: "Status",
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idActionFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aActionFilters");
			} else if (sActiveFilter.includes("idTaskFromActionFilter")) {
				aFilterProp = [{
					sFilterName: "Status",
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultieSelect: true,
					afilters: []
				}];
				sActiveFilterDialogType = "idTaskFromActionFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aTaskFromActionFilters");
			} else if (sActiveFilter.includes("idRedOrangeSSURiskFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskType"),
					sFilterKey: "RiskType",
					sBEPropertyKey: "RiskType",
					sModelName: "vh",
					sModelPath: "RiskTypeVHSet",
					sFilterItemKeyProp: "RiskType",
					sFilterItemTextProp: "RiskTypeText",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "viewModel",
					sModelPath: "aSSURiskCategory",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aAttentionDashboardNotificationFilters",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRedOrangeSSURiskFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aRedOrangeSSURiskFilters");
			} else if (sActiveFilter.includes("idRedOrangeBIRiskFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskType"),
					sFilterKey: "RiskType",
					sBEPropertyKey: "RiskType",
					sModelName: "vh",
					sModelPath: "RiskTypeVHSet",
					sFilterItemKeyProp: "RiskType",
					sFilterItemTextProp: "RiskTypeText",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aAttentionDashboardNotificationFilters",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRedOrangeBIRiskFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aRedOrangeBIRiskFilters");
			} else if (sActiveFilter.includes("idRiskWithOverdueActionsFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "vh",
					sModelPath: "RiskCategoryVHSet",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: true,
					afilters: [new ModelFilter("Level", ModelFilterOperator.EQ, "0")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskWithOverdueActionsFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aRiskWithOverdueActionsFilters");
			} else if (sActiveFilter.includes("idRiskIssueWithOverdueActionsFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskIssueWithOverdueActionsFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aRiskIssueWithOverdueActionsFilters");
			} else if (sActiveFilter.includes("idActivityOverdueFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityType/ID",
					sModelName: "vh",
					sModelPath: "ActivityTypeVHSet",
					sFilterItemKeyProp: "ID",
					sFilterItemTextProp: "Text",
					bMultieSelect: true,
					afilters: [new ModelFilter("LevelID", ModelFilterOperator.EQ, "1")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("actionStatus"),
					sFilterKey: "ActivityStatus",
					sBEPropertyKey: "Status/ID",
					sModelName: "vh",
					sModelPath: "StatusAdvancedVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "StatusText",
					bMultieSelect: true,
					afilters: [new ModelFilter("ObjectName", ModelFilterOperator.EQ, "Activity")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idActivityOverdueFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aActivityOverdueFilters");
			} else if (sActiveFilter.includes("idRedAndYellowFindingFilter")) {
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityType/ID",
					sModelName: "vh",
					sModelPath: "ActivityTypeVHSet",
					sFilterItemKeyProp: "ID",
					sFilterItemTextProp: "Text",
					bMultieSelect: true,
					afilters: [new ModelFilter("LevelID", ModelFilterOperator.EQ, "1")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRedAndYellowFindingFilter";
				aExistingFilters = this.getModel("viewModel").getProperty("/aRedAndYellowFindingFilters");
			}
			this.getModel("viewModel").setProperty("/sActiveFilterDialogType", sActiveFilterDialogType);
			DashboardFilterHandler.generateFilters({
				filterProps: aFilterProp,
				existingFilters: aExistingFilters,
				filterDialogControl: this._oFilterDialog,

			});
			this._oFilterDialog.open();

		},

		handleConfirmFilters: function(oEvent) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oFilterSelected;
			let sActiveFilterDialogType = this.getModel("viewModel").getProperty("/sActiveFilterDialogType");
			switch (sActiveFilterDialogType) {
				case "idGlobalFilter":
					jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
						oRequestHandle.abort();
					});
					this.mRequestHandles = {};
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aGlobalFilters");
					this.getModel("viewModel").setProperty("/aGlobalFilters", oFilterSelected);
					this.sGlobalFilterString = oEvent.getParameter("filterString") === "" ? oBundle.getText("globalFilters") : oEvent.getParameter(
						"filterString");
					this._oGlobalFilterButton.setTooltip(this.sGlobalFilterString);
					this._oGlobalFilterButton.removeStyleClass(oFilterSelected.length > 0 ? "misLiveReportsFilterButtons" :
						"misLiveReportsGlobalFilterSelected");
					this._oGlobalFilterButton.addStyleClass(oFilterSelected.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

					DashboardFilterHandler.setIndividualTileFiltersFromAppliedGlobalFilters({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfGlobal({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps
					});
					DashboardFilterHandler.setFilterStringForIndividualTiles({
						oEvent: oEvent,
						sGlobalFilterString: this.sGlobalFilterString,
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps
					});
					for (let index = 0; index < this.oAllTileProps.length; index++) {
						if (this.getModel("viewModel").getProperty("/" + this.oAllTileProps[index].bVisibleProp) === "1") {
							this.oAllTileProps[index].loadData();
						}
					}
					break;
				case "idAttentionGlobalFilter":
					jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
						oRequestHandle.abort();
					});
					this.mRequestHandles = {};
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aAttentionGlobalFilters");
					this.getModel("viewModel").setProperty("/aAttentionGlobalFilters", oFilterSelected);
					this.sGlobalFilterString = oEvent.getParameter("filterString") === "" ? oBundle.getText("globalFilters") : oEvent.getParameter(
						"filterString");
					this._oAttentionGlobalFilterButton.setTooltip(this.sGlobalFilterString);
					this._oAttentionGlobalFilterButton.removeStyleClass(oFilterSelected.length > 0 ? "misLiveReportsFilterButtons" :
						"misLiveReportsGlobalFilterSelected");
					this._oAttentionGlobalFilterButton.addStyleClass(oFilterSelected.length > 0 ? "misLiveReportsGlobalFilterSelected" :
						"misLiveReportsFilterButtons");

					DashboardFilterHandler.setIndividualTileFiltersFromAppliedGlobalFilters({
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllAttentionTileProps,
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfGlobal({
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllAttentionTileProps,
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					DashboardFilterHandler.setFilterStringForIndividualTiles({
						oEvent: oEvent,
						sGlobalFilterString: this.sGlobalFilterString,
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllAttentionTileProps
					});
					for (let index = 0; index < this.oAllAttentionTileProps.length; index++) {
						if (this.getModel("viewModel").getProperty("/" + this.oAllAttentionTileProps[index].bVisibleProp) === "1") {
							this.oAllAttentionTileProps[index].loadData();
						}
					}
					break;
				case "idRiskFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aRiskFilters");
					this.getModel("viewModel").setProperty("/aRiskFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sRiskTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps,
						oGlobalFilterButton: this._oGlobalFilterButton,
						aGlobalFilterProps: this.aGlobalFilterProps
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskFilters")
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllTileProps
					});
					this._oRiskTile.setBusy(true);
					this._getDataForRiskTile().then(function(oData) {
						this._oRiskTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForRiskTypeGraph({
								sType: "Risk",
								sTitle: oBundle.getText("myAreaRiskTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oRiskTileData"),
								oControl: this._oRiskGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idRiskTile",
								aData: this.getModel("viewModel").getProperty("/oRiskTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForRiskTypeGraph({
									sType: "Risk",
									sTitle: oBundle.getText("myAreaRiskTileTitle"),
									aData: this.getModel("viewModel").getProperty("/oRiskTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idRiskIssueFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aRiskIssueFilters");
					this.getModel("viewModel").setProperty("/aRiskIssueFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sRiskIssueTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps,
						oGlobalFilterButton: this._oGlobalFilterButton,
						aGlobalFilterProps: this.aGlobalFilterProps
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskIssueFilters")
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskIssueFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllTileProps
					});
					this._oRiskIssueTile.setBusy(true);
					this._getDataForRiskIssueTile().then(function(oData) {
						this._oRiskIssueTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForRiskTypeGraph({
								sType: "RiskIssue",
								sTitle: oBundle.getText("myAreaRiskIssueTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oRiskIssueTileData"),
								oControl: this._oRiskIssueGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idRiskIssueTile",
								aData: this.getModel("viewModel").getProperty("/oRiskIssueTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForRiskTypeGraph({
									sType: "RiskIssue",
									sTitle: oBundle.getText("myAreaRiskIssueTileTitle"),
									aData: this.getModel("viewModel").getProperty("/oRiskIssueTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idTaskRiskFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aTaskRiskFilters");
					this.getModel("viewModel").setProperty("/aTaskRiskFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sTaskRiskTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps,
						oGlobalFilterButton: this._oGlobalFilterButton,
						aGlobalFilterProps: this.aGlobalFilterProps
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aTaskRiskFilters")
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllTileProps.findIndex(o => o.aDataProp === "aTaskRiskFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllTileProps
					});
					this._oTaskRiskTile.setBusy(true);
					this._getDataForTaskRiskTile().then(function(oData) {
						this._oTaskRiskTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForRiskTypeGraph({
								sType: "TaskRisk",
								sTitle: oBundle.getText("myAreaTaskRiskTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oTaskRiskTileData"),
								oControl: this._oTaskRiskGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idTaskRiskTile",
								aData: this.getModel("viewModel").getProperty("/oTaskRiskTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForRiskTypeGraph({
									sType: "TaskRisk",
									sTitle: oBundle.getText("myAreaTaskRiskTileTitle"),
									aData: this.getModel("viewModel").getProperty("/oTaskRiskTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idAssuranceActivityFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aAssuranceActivityFilters");
					this.getModel("viewModel").setProperty("/aAssuranceActivityFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sAssuranceActivityTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps,
						oGlobalFilterButton: this._oGlobalFilterButton,
						aGlobalFilterProps: this.aGlobalFilterProps
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aAssuranceActivityFilters")
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllTileProps.findIndex(o => o.aDataProp === "aAssuranceActivityFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllTileProps
					});
					this._oAssuranceActivityTile.setBusy(true);
					this._getDataForAssuranceActivityTile().then(function(oData) {
						this._oAssuranceActivityTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
								sType: "AssuranceActivity",
								sTitle: oBundle.getText("myAssuranceActivitiesTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oAssuranceActivityTileData"),
								oControl: this._oAssuranceActivityGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idAssuranceActivityTile",
								aData: this.getModel("viewModel").getProperty("/oAssuranceActivityTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
									sType: "AssuranceActivity",
									sTitle: oBundle.getText("myAssuranceActivitiesTileTitle"),
									aData: this.getModel("viewModel").getProperty("/oAssuranceActivityTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idAssuranceFindingFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aAssuranceFindingFilters");
					this.getModel("viewModel").setProperty("/aAssuranceFindingFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sAssuranceFindingTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps,
						oGlobalFilterButton: this._oGlobalFilterButton,
						aGlobalFilterProps: this.aGlobalFilterProps
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aAssuranceFindingFilters")
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllTileProps.findIndex(o => o.aDataProp === "aAssuranceFindingFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllTileProps
					});
					this._oAssuranceFindingTile.setBusy(true);
					this._getDataForAssuranceFindingTile().then(function(oData) {
						this._oAssuranceFindingTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForAssuranceFindingGraph({
								sType: "AssuranceFinding",
								sTitle: oBundle.getText("myAreaAssuranceFindingTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oAssuranceFindingTileData"),
								oControl: this._oAssuranceFindingGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idAssuranceFindingTile",
								aData: this.getModel("viewModel").getProperty("/oAssuranceFindingTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForAssuranceFindingGraph({
									sType: "AssuranceFinding",
									sTitle: oBundle.getText("myAreaAssuranceFindingTileTitle"),
									aData: this.getModel("viewModel").getProperty("/oAssuranceFindingTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idAssuranceClosureFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aAssuranceClosureFilters");
					this.getModel("viewModel").setProperty("/aAssuranceClosureFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sAssuranceClosureTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps,
						oGlobalFilterButton: this._oGlobalFilterButton,
						aGlobalFilterProps: this.aGlobalFilterProps
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aAssuranceClosureFilters")
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllTileProps.findIndex(o => o.aDataProp === "aAssuranceClosureFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllTileProps
					});
					this._oAssuranceClosureTile.setBusy(true);
					this._getDataForAssuranceClosureTile().then(function(oData) {
						this._oAssuranceClosureTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
								sType: "AssuranceClosure",
								sTitle: oBundle.getText("myAcmyAssuranceActionsTileTitletionTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oAssuranceClosureTileData"),
								oControl: this._oAssuranceClosureGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idAssuranceClosureTile",
								aData: this.getModel("viewModel").getProperty("/oAssuranceClosureTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
									sType: "myAssuranceClosuresTileTitle",
									sTitle: oBundle.getText("myActionTileTitle"),
									aData: this.getModel("viewModel").getProperty("/oAssuranceClosureTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idAssuranceActionFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aAssuranceActionFilters");
					this.getModel("viewModel").setProperty("/aAssuranceActionFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sAssuranceActionTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps,
						oGlobalFilterButton: this._oGlobalFilterButton,
						aGlobalFilterProps: this.aGlobalFilterProps
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aAssuranceActionFilters")
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllTileProps.findIndex(o => o.aDataProp === "aAssuranceActionFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllTileProps
					});
					this._oAssuranceActionTile.setBusy(true);
					this._getDataForAssuranceActionTile().then(function(oData) {
						this._oAssuranceActionTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForActionTypeGraph({
								sType: "AssuranceAction",
								sTitle: oBundle.getText("myAcmyAssuranceActionsTileTitletionTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oAssuranceActionTileData"),
								oControl: this._oAssuranceActionGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idAssuranceActionTile",
								aData: this.getModel("viewModel").getProperty("/oAssuranceActionTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForActionTypeGraph({
									sType: "myAssuranceActionsTileTitle",
									sTitle: oBundle.getText("myActionTileTitle"),
									aData: this.getModel("viewModel").getProperty("/oAssuranceActionTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idActionFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aActionFilters");
					this.getModel("viewModel").setProperty("/aActionFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sActionTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps,
						oGlobalFilterButton: this._oGlobalFilterButton,
						aGlobalFilterProps: this.aGlobalFilterProps
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aActionFilters")
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllTileProps.findIndex(o => o.aDataProp === "aActionFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllTileProps
					});
					this._oActionTile.setBusy(true);
					this._getDataForActionTile().then(function(oData) {
						this._oActionTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForActionTypeGraph({
								sType: "Action",
								sTitle: oBundle.getText("myActionTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oActionTileData"),
								oControl: this._oActionGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idActionTile",
								aData: this.getModel("viewModel").getProperty("/oActionTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForActionTypeGraph({
									sType: "Action",
									sTitle: oBundle.getText("myActionTileTitle"),
									aData: this.getModel("viewModel").getProperty("/oActionTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idTaskFromActionFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aTaskFromActionFilters");
					this.getModel("viewModel").setProperty("/aTaskFromActionFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sTaskFromActionTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllTileProps,
						oGlobalFilterButton: this._oGlobalFilterButton,
						aGlobalFilterProps: this.aGlobalFilterProps
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aTaskFromActionFilters")
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllTileProps.findIndex(o => o.aDataProp === "aTaskFromActionFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllTileProps
					});
					this._oTaskFromActionTile.setBusy(true);
					this._getDataForTaskFromActionTile().then(function(oData) {
						this._oTaskFromActionTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForTaskTypeGraph({
								sType: "TaskFromAction",
								sTitle: oBundle.getText("myAreaTaskTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oTaskFromActionTileData"),
								oControl: this._oTaskFromActionGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idTaskFromActionTile",
								aData: this.getModel("viewModel").getProperty("/oTaskFromActionTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForTaskTypeGraph({
									sType: "TaskFromAction",
									sTitle: oBundle.getText("myAreaTaskTileTitle"),
									aData: this.getModel("viewModel").getProperty("/oTaskFromActionTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idRedOrangeSSURiskFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aRedOrangeSSURiskFilters");
					this.getModel("viewModel").setProperty("/aRedOrangeSSURiskFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sRedOrangeSSURiskTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllAttentionTileProps,
						oGlobalFilterButton: this._oAttentionGlobalFilterButton,
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllAttentionTileProps.find(o => o.aDataProp === "aRedOrangeSSURiskFilters"),
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllAttentionTileProps.findIndex(o => o.aDataProp === "aRedOrangeSSURiskFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllAttentionTileProps
					});
					this._oRedOrangeSSURiskTile.setBusy(true);
					this._getDataForRedOrangeSSURiskTile().then(function(oData) {
						this._oRedOrangeSSURiskTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
								sType: "RedOrangeSSURisk",
								sTitle: oBundle.getText("redOrangeSSURisksTitle"),
								aData: this.getModel("viewModel").getProperty("/oRedOrangeSSURiskTileData"),
								oControl: this._oRedOrangeSSURiskGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idRedOrangeSSURiskTile",
								aData: this.getModel("viewModel").getProperty("/oRedOrangeSSURiskTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
									sType: "RedOrangeSSURisk",
									sTitle: oBundle.getText("redOrangeSSURisksTitle"),
									aData: this.getModel("viewModel").getProperty("/oRedOrangeSSURiskTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idRedOrangeBIRiskFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aRedOrangeBIRiskFilters");
					this.getModel("viewModel").setProperty("/aRedOrangeBIRiskFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sRedOrangeBIRiskTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllAttentionTileProps,
						oGlobalFilterButton: this._oAttentionGlobalFilterButton,
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllAttentionTileProps.find(o => o.aDataProp === "aRedOrangeBIRiskFilters"),
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllAttentionTileProps.findIndex(o => o.aDataProp === "aRedOrangeBIRiskFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllAttentionTileProps
					});
					this._oRedOrangeBIRiskTile.setBusy(true);
					this._getDataForRedOrangeBIRiskTile().then(function(oData) {
						this._oRedOrangeBIRiskTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
								sType: "RedOrangeBIRisk",
								sTitle: oBundle.getText("redOrangeBIRisksTitle"),
								aData: this.getModel("viewModel").getProperty("/oRedOrangeBIRiskTileData"),
								oControl: this._oRedOrangeBIRiskGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idRedOrangeBIRiskTile",
								aData: this.getModel("viewModel").getProperty("/oRedOrangeBIRiskTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
									sType: "RedOrangeBIRisk",
									sTitle: oBundle.getText("redOrangeBIRisksTitle"),
									aData: this.getModel("viewModel").getProperty("/oRedOrangeBIRiskTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idRiskWithOverdueActionsFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aRiskWithOverdueActionsFilters");
					this.getModel("viewModel").setProperty("/aRiskWithOverdueActionsFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sRiskWithOverdueActionsTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllAttentionTileProps,
						oGlobalFilterButton: this._oAttentionGlobalFilterButton,
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllAttentionTileProps.find(o => o.aDataProp === "aRiskWithOverdueActionsFilters"),
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllAttentionTileProps.findIndex(o => o.aDataProp === "aRiskWithOverdueActionsFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllAttentionTileProps
					});
					this._oRiskWithOverdueActionsTile.setBusy(true);
					this._getDataForRiskWithOverdueActionsTile().then(function(oData) {
						this._oRiskWithOverdueActionsTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
								sType: "RiskWithOverdueActions",
								sTitle: oBundle.getText("riskWithOverdueActionsTitle"),
								aData: this.getModel("viewModel").getProperty("/oRiskWithOverdueActionsTileData"),
								oControl: this._oRiskWithOverdueActionsGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idRiskWithOverdueActionsTile",
								aData: this.getModel("viewModel").getProperty("/oRiskWithOverdueActionsTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
									sType: "RiskWithOverdueActions",
									sTitle: oBundle.getText("riskWithOverdueActionsTitle"),
									aData: this.getModel("viewModel").getProperty("/oRiskWithOverdueActionsTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idRiskIssueWithOverdueActionsFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aRiskIssueWithOverdueActionsFilters");
					this.getModel("viewModel").setProperty("/aRiskIssueWithOverdueActionsFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sRiskIssueWithOverdueActionsTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllAttentionTileProps,
						oGlobalFilterButton: this._oAttentionGlobalFilterButton,
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllAttentionTileProps.find(o => o.aDataProp === "aRiskIssueWithOverdueActionsFilters"),
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllAttentionTileProps.findIndex(o => o.aDataProp === "aRiskIssueWithOverdueActionsFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllAttentionTileProps
					});
					this._oRiskIssueWithOverdueActionsTile.setBusy(true);
					this._getDataForRiskIssueWithOverdueActionsTile().then(function(oData) {
						this._oRiskIssueWithOverdueActionsTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
								sType: "RiskIssueWithOverdueActions",
								sTitle: oBundle.getText("riskIssueWithOverdueActionsTitle"),
								aData: this.getModel("viewModel").getProperty("/oRiskIssueWithOverdueActionsTileData"),
								oControl: this._oRiskIssueWithOverdueActionsGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idRiskIssueWithOverdueActionsTile",
								aData: this.getModel("viewModel").getProperty("/oRiskIssueWithOverdueActionsTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
									sType: "RiskIssueWithOverdueActions",
									sTitle: oBundle.getText("riskIssueWithOverdueActionsTitle"),
									aData: this.getModel("viewModel").getProperty("/oRiskIssueWithOverdueActionsTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idActivityOverdueFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aActivityOverdueFilters");
					this.getModel("viewModel").setProperty("/aActivityOverdueFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sActivityOverdueTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllAttentionTileProps,
						oGlobalFilterButton: this._oAttentionGlobalFilterButton,
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllAttentionTileProps.find(o => o.aDataProp === "aActivityOverdueFilters"),
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllAttentionTileProps.findIndex(o => o.aDataProp === "aActivityOverdueFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllAttentionTileProps
					});
					this._oActivityOverdueTile.setBusy(true);
					this._getDataForActivityOverdueTile().then(function(oData) {
						this._oActivityOverdueTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
								sType: "ActivityOverdue",
								sTitle: oBundle.getText("activityOverdueTitle"),
								aData: this.getModel("viewModel").getProperty("/oActivityOverdueTileData"),
								oControl: this._oActivityOverdueGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idActivityOverdueTile",
								aData: this.getModel("viewModel").getProperty("/oActivityOverdueTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
									sType: "ActivityOverdue",
									sTitle: oBundle.getText("activityOverdueTitle"),
									aData: this.getModel("viewModel").getProperty("/oActivityOverdueTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				case "idRedAndYellowFindingFilter":
					oFilterSelected = this._generateAllFiters(oEvent.getParameters().filterItems, "aRedAndYellowFindingFilters");
					this.getModel("viewModel").setProperty("/aRedAndYellowFindingFilters", oFilterSelected);
					this.getModel("viewModel").setProperty("/sRedAndYellowFindingTileFilterTooltip", oEvent.getParameter("filterString"));

					DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
						oModel: this.getModel("viewModel"),
						oAllTileProps: this.oAllAttentionTileProps,
						oGlobalFilterButton: this._oAttentionGlobalFilterButton,
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
						aGlobalFilterProps: this.aAttentionGlobalFilterProps,
						oModel: this.getModel("viewModel"),
						oTileProps: this.oAllAttentionTileProps.find(o => o.aDataProp === "aRedAndYellowFindingFilters"),
						aGlobalFilters: "aAttentionGlobalFilters"
					});
					this.handleDialogFilterButtonProps({
						index: this.oAllAttentionTileProps.findIndex(o => o.aDataProp === "aRedAndYellowFindingFilters"),
						sTooltip: oEvent.getParameter("filterString"),
						oAllTileProps: this.oAllAttentionTileProps
					});
					this._oRedAndYellowFindingTile.setBusy(true);
					this._getDataForRedAndYellowFindingTile().then(function(oData) {
						this._oRedAndYellowFindingTile.setBusy(oData === null);
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationRelatedGraph({
								sType: "RedAndYellowFinding",
								sTitle: oBundle.getText("redAndYellowFindingTitle"),
								aData: this.getModel("viewModel").getProperty("/oRedAndYellowFindingTileData"),
								oControl: this._oRedAndYellowFindingGraph,
								oModel: this.getModel(),
								bDialogMode: false
							});
						}
						if (this._oDialog) {
							this._oDialog.setBusy(false);
							let oBundle = this.getModel("i18n").getResourceBundle();
							this._oDialog.removeAllContent();
							this._oDialog.addContent(this.renderDialogContent({
								sTileId: "idRedAndYellowFindingTile",
								aData: this.getModel("viewModel").getProperty("/oRedAndYellowFindingTileData"),
							}));
							this._oDialog.getContent()[0].setHeight("100%");
							this._oDialog.getContent()[0].setWidth("100%");
							if (oData && oData.results && oData.results.length > 0) {
								ChartSettings.setVizChartPropertiesForClassificationRelatedGraph({
									sType: "RedAndYellowFinding",
									sTitle: oBundle.getText("redAndYellowFindingTitle"),
									aData: this.getModel("viewModel").getProperty("/oRedAndYellowFindingTileData"),
									oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
									oModel: this.getModel(),
									bDialogMode: true
								});
							}
						}
					}.bind(this));
					break;
				default:
					break;

			}
		},

		handleDialogFilterButtonProps: function(mParams) {
			if (this._oDialog) {
				this._oDialog.setBusy(true);
				this._oDialog.setBusyIndicatorDelay(0);
				this._oDialog.getCustomHeader().getContentRight()[0].setTooltip(mParams.sTooltip);
				this._oDialog.getCustomHeader().getContentRight()[0].removeStyleClass(this.getModel("viewModel").getProperty(
					"/" + mParams.oAllTileProps[mParams.index].bFilterIconColorProp) === "0" ? "misTileFilterApplied" : "misChartViewExpandButton");
				this._oDialog.getCustomHeader().getContentRight()[0].addStyleClass(this.getModel("viewModel").getProperty(
					"/" + mParams.oAllTileProps[mParams.index].bFilterIconColorProp) === "1" ? "misTileFilterApplied" : "misChartViewExpandButton");
				this._oDialog.getCustomHeader().getContentRight()[0].setIcon(this.getModel("viewModel").getProperty(
					"/" + mParams.oAllTileProps[mParams.index].bFilterIconProp) === "0" ? "sap-icon://filter" : "sap-icon://add-filter");
			}
		},

		onIndicatorDasbordChartTilePress: function(oEvent) {
			if (this._oViewModel.getProperty("/bFilterActive")) {
				this._oViewModel.setProperty("/bFilterActive", false);
				return;
			}
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this.chartId = "idIndChart";
			let oDialog = this._openDialog({
				bFilterable: false,
				sTileId: "idIndOutcomeTile",
				sTitle: oBundle.getText("indicatorOutcomeChartTitle")
			});
			oDialog.removeAllContent();
			let oData = this.getModel("viewModel").getProperty("/oIndicatorOutcomeTileData");
			oDialog.addContent(this.renderDialogContent({
				sTileId: "idIndOutcomeTile",
				aData: oData,
			}));
			oDialog.getContent()[0].setHeight("100%");
			oDialog.getContent()[0].setWidth("100%");
			if (oData && oData.results && oData.results.length > 0) {
				ChartSettings.setVizChartPropertiesForIndicatorOutcomeGraph({
					sType: "IndicatorOutcome",
					sTitle: oBundle.getText("indicatorOutcomeChartTitle"),
					aData: oData,
					oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
					oModel: this.getModel(),
					bDialogMode: true
				});
			}
			oDialog.open();

		},

		_openSVGChartInDialog: function(chartId, title, oTileId, fragmentPath) {
			if (!this._oDialog) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				let oDialogView = sap.ui.xmlfragment(fragmentPath, this.getView().getController());
				if (oTileId === "idRiskMapMonetaryTile" || oTileId === "idRiskMapNonMonetaryTile" || oTileId === "idRiskMapCombinedTile") {
					oDialogView.setShowReferenceText(true);
				}

				this._oDialog = new Dialog({
					busyIndicatorDelay: 0,
					title: title,
					content: oDialogView,
					verticalScrolling: false,
					contentHeight: "95%",
					contentWidth: "72%",
					showHeader: true,
					horizontalScrolling: false,
					afterClose: function() {
						this._oDialog.destroy();
						this._oDialog = null;
					}.bind(this),
					buttons: [
						new ActionButton({
							text: oBundle.getText("generalGetLink"),
							tooltip: oBundle.getText("generalGetLink"),
							icon: "sap-icon://chain-link",
							press: function(oEvent) {
								this.onPressTileGetLink(oEvent);
							}.bind(this)
						}),
						new Button({
							text: oBundle.getText("generalCloseButtonText"),
							visible: "{viewModel>/bShowCloseButton}",
							press: function() {
								this._oDialog.close();
							}.bind(this)

						})
					]
				});
				this._oDialog.addStyleClass("misA2AChartDialog sapUiSizeCompact");
				this._oDialog.setModel(this.getView().byId(chartId).getModel());
				this._oDialog.setModel(this.getView().getModel("i18n"), "i18n");
				oDialogView.setHeight("100%");
				oDialogView.setWidth("100%");
				switch (oTileId) {
					case "idRiskSSUTile":
						this.loadA2ARiskSSUTile(oDialogView);
						break;
					case "idRiskBITile":
						this.loadA2ARiskBITile(oDialogView);
						break;
					case "idRiskMapMonetaryTile":
						this.loadIndividualRiskMapChart(oDialogView, "2", true, true);
						oDialogView.getLegendItems().forEach(oItem => {
							if ((oItem.getProperty("icon") === "blue" || oItem.getProperty("icon") === "purple" || oItem.getProperty(
									"icon") === "marker1") || oItem.getProperty("icon") === "marker2")
								oItem.destroy();
						});
						break;
					case "idRiskMapNonMonetaryTile":
						this.loadIndividualRiskMapChart(oDialogView, "3", true, false);
						oDialogView.getLegendItems().forEach(oItem => {
							if (oItem.getProperty("icon") === "white" || oItem.getProperty("icon") === "marker") {
								oItem.destroy();
							}
						});
						break;
					case "idRiskMapCombinedTile":
						this.loadIndividualRiskMapChart(oDialogView, "1", true);
						oDialogView.getLegendItems().forEach(oItem => {
							if (oItem.getProperty("icon") === "marker") {
								oItem.destroy();
							}
						});
						break;
					case "idRiskIssueRadarTile":
						this.getView().addDependent(this._oDialog);
						this.loadRiskIssueRadarChart(oDialogView);
						break;
					case "idTaskRiskMatrixTile":
						this.getView().addDependent(this._oDialog);
						this.loadTrmChart(oDialogView);
						break;
					case "idRiskResponseMatrixTile":
						this.getView().addDependent(this._oDialog);
						this.loadRiskResponseChart(oDialogView);
						break;

					default:
						break;
				}
				this._oDialog.open();
			}

		},

		_openA2ADashoboardCharts: function(graphType) {
			let oBundle = this.getModel("i18n").getResourceBundle(),
				oDialog;
			switch (graphType) {
				case "idRiskChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idRiskFilter",
						sTileId: "idRiskTile",
						sTitle: oBundle.getText("A2ARiskTileTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bRiskFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bRiskFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sRiskTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForRiskTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskTile",
							aData: this.getModel("viewModel").getProperty("/oRiskTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForRiskTypeGraph({
								sType: "Risk",
								sTitle: oBundle.getText("A2ARiskTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oRiskTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idRiskIssueChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idRiskIssueFilter",
						sTileId: "idRiskIssueTile",
						sTitle: oBundle.getText("A2ARiskIssueTileTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bRiskIssueFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bRiskIssueFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sRiskIssueTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForRiskIssueTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskIssueTile",
							aData: this.getModel("viewModel").getProperty("/oRiskIssueTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForRiskTypeGraph({
								sType: "RiskIssue",
								sTitle: oBundle.getText("A2ARiskIssueTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oRiskIssueTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idTaskRiskChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idTaskRiskFilter",
						sTileId: "idTaskRiskTile",
						sTitle: oBundle.getText("A2ATaskRiskTileTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bTaskRiskFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bTaskRiskFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sTaskRiskTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForTaskRiskTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idTaskRiskTile",
							aData: this.getModel("viewModel").getProperty("/oTaskRiskTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForRiskTypeGraph({
								sType: "TaskRisk",
								sTitle: oBundle.getText("A2ATaskRiskTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oTaskRiskTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idActionChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idActionFilter",
						sTileId: "idActionTile",
						sTitle: oBundle.getText("a2aActionTileTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bActionFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bActionFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sActionTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForActionTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idActionTile",
							aData: this.getModel("viewModel").getProperty("/oActionTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForActionTypeGraph({
								sType: "Action",
								sTitle: oBundle.getText("a2aActionTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oActionTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idAssuranceActionChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idAssuranceActionFilter",
						sTileId: "idAssuranceActionTile",
						sTitle: oBundle.getText("a2aAssuranceActionTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bAssuranceActionFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bAssuranceActionFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sAssuranceActionTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForAssuranceActionTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idAssuranceActionTile",
							aData: this.getModel("viewModel").getProperty("/oAssuranceActionTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForActionTypeGraph({
								sType: "AssuranceAction",
								sTitle: oBundle.getText("a2aAssuranceActionTitle"),
								aData: this.getModel("viewModel").getProperty("/oAssuranceActionTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idTaskFromActionChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idTaskFromActionFilter",
						sTileId: "idTaskFromActionTile",
						sTitle: oBundle.getText("a2aTaskTileTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bTaskFromActionFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bTaskFromActionFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sTaskFromActionTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForTaskFromActionTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idTaskFromActionTile",
							aData: this.getModel("viewModel").getProperty("/oTaskFromActionTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForTaskTypeGraph({
								sType: "TaskFromAction",
								sTitle: oBundle.getText("a2aTaskTileTitle"),
								aData: this.getModel("viewModel").getProperty("/oTaskFromActionTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idAssuranceActivityChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idAssuranceActivityFilter",
						sTileId: "idAssuranceActivityTile",
						sTitle: oBundle.getText("a2aActivityTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bAssuranceActivityFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bAssuranceActivityFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sAssuranceActivityTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForAssuranceActivityTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idAssuranceActivityTile",
							aData: this.getModel("viewModel").getProperty("/oAssuranceActivityTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
								sType: "AssuranceActivity",
								sTitle: oBundle.getText("a2aActivityTitle"),
								aData: this.getModel("viewModel").getProperty("/oAssuranceActivityTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idAssuranceFindingChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idAssuranceFindingFilter",
						sTileId: "idAssuranceFindingTile",
						sTitle: oBundle.getText("a2aFindingTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bAssuranceFindingFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bAssuranceFindingFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sAssuranceFindingTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForAssuranceFindingTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idAssuranceFindingTile",
							aData: this.getModel("viewModel").getProperty("/oAssuranceFindingTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForAssuranceFindingGraph({
								sType: "AssuranceFinding",
								sTitle: oBundle.getText("a2aFindingTitle"),
								aData: this.getModel("viewModel").getProperty("/oAssuranceFindingTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idAssuranceClosureChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idAssuranceClosureFilter",
						sTileId: "idAssuranceClosureTile",
						sTitle: oBundle.getText("a2aAssuranceTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bAssuranceClosureFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bAssuranceClosureFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sAssuranceClosureTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForAssuranceClosureTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idAssuranceClosureTile",
							aData: this.getModel("viewModel").getProperty("/oAssuranceClosureTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
								sType: "AssuranceClosure",
								sTitle: oBundle.getText("a2aAssuranceTitle"),
								aData: this.getModel("viewModel").getProperty("/oAssuranceClosureTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idIndicatorChart":
					oDialog = this._openDialog({
						bFilterable: false,
						sTileId: "idIndicatorTile",
						sTitle: oBundle.getText("indicatorTile"),
						bFilterApplied: "",
						bFilterIconChanged: "",
						sFilterString: ""
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForIndicatorTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idIndicatorTile",
							aData: this.getModel("viewModel").getProperty("/oIndicatorTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForIndicatorGraph({
								sType: "Indicator",
								sTitle: oBundle.getText("indicatorTile"),
								aData: this.getModel("viewModel").getProperty("/oIndicatorTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idIndChart":
					oDialog = this._openDialog({
						bFilterable: false,
						sTileId: "idIndOutcomeTile",
						sTitle: oBundle.getText("indicatorOutcomeChartTitle")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForIndicatorOutcomeTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idIndOutcomeTile",
							aData: this.getModel("viewModel").getProperty("/oIndicatorOutcomeTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForIndicatorOutcomeGraph({
								sType: "IndicatorOutcome",
								sTitle: oBundle.getText("indicatorOutcomeChartTitle"),
								aData: this.getModel("viewModel").getProperty("/oIndicatorOutcomeTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idRiskMapMonetaryChart":
					this._openSVGChartInDialog("idRiskMapMonetaryChart", oBundle.getText("exportMonRiskChartTitle"), "idRiskMapMonetaryTile",
						"mis.features.dashboards.Dependencies.MyRiskMapMonetaryChart");
					break;
				case "idRiskMapNonMonetaryChart":
					this._openSVGChartInDialog("idRiskMapNonMonetaryChart", oBundle.getText("exportNonMonRiskChartTitle"), "idRiskMapNonMonetaryTile",
						"mis.features.dashboards.Dependencies.MyRiskMapNonMonetaryChart");
					break;
				case "idRiskMapCombinedChart":
					this._openSVGChartInDialog("idRiskMapCombinedChart", oBundle.getText("exportRiskChartTitle"), "idRiskMapCombinedTile",
						"mis.features.dashboards.Dependencies.MyRiskMapChart");
					break;
				case "idRiskSSUChart":
					this._openSVGChartInDialog("idRiskSSUChart", oBundle.getText("generalChartSelectLabelSSU"), "idRiskSSUTile",
						"mis.features.dashboards.Dependencies.MyRiskSSUChart");
					break;
				case "idRiskBIChart":
					this._openSVGChartInDialog("idRiskBIChart", oBundle.getText("generalChartSelectLabelBI"), "idRiskBITile",
						"mis.features.dashboards.Dependencies.MyRiskBIChart");
					break;
				case "idRiskIssueRadarChart":
					this._openSVGChartInDialog("idRiskIssueRadarChart", oBundle.getText("riskIssueRadarChartLabel"), "idRiskIssueRadarTile",
						"mis.features.dashboards.Dependencies.MyRiskIssueRadar");
					break;
				case "idTaskRiskMatrixChart":
					this._openSVGChartInDialog("idTaskRiskMatrixChart", oBundle.getText("riskLabelTRMChart"), "idTaskRiskMatrixTile",
						"mis.features.dashboards.Dependencies.MyTaskRiskMatrix");
					break;
				case "idRiskResponseMatrixChart":
					this._openSVGChartInDialog("idRiskResponseMatrixChart", oBundle.getText("riskResponseMatrixChartLabel"), "idRiskResponseMatrixTile",
						"mis.features.dashboards.Dependencies.MyRiskResponseMatrix");
					break;
				case "idRedOrangeSSURiskChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idRedOrangeSSURiskFilter",
						sTileId: "idRedOrangeSSURiskTile",
						sTitle: oBundle.getText("redOrangeSSURisksTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bRedOrangeSSURiskFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bRedOrangeSSURiskFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sRedOrangeSSURiskTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForRedOrangeSSURiskTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRedOrangeSSURiskTile",
							aData: this.getModel("viewModel").getProperty("/oRedOrangeSSURiskTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
								sType: "RedOrangeSSURisk",
								sTitle: oBundle.getText("redOrangeSSURisksTitle"),
								aData: this.getModel("viewModel").getProperty("/oRedOrangeSSURiskTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idRedOrangeBIRiskChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idRedOrangeBIRiskFilter",
						sTileId: "idRedOrangeBIRiskTile",
						sTitle: oBundle.getText("redOrangeBIRisksTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bRedOrangeBIRiskFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bRedOrangeBIRiskFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sRedOrangeBIRiskTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForRedOrangeBIRiskTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRedOrangeBIRiskTile",
							aData: this.getModel("viewModel").getProperty("/oRedOrangeBIRiskTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
								sType: "RedOrangeBIRisk",
								sTitle: oBundle.getText("redOrangeBIRisksTitle"),
								aData: this.getModel("viewModel").getProperty("/oRedOrangeBIRiskTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idRiskWithOverdueActionsChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idRiskWithOverdueActionsFilter",
						sTileId: "idRiskWithOverdueActionsTile",
						sTitle: oBundle.getText("riskWithOverdueActionsTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bRiskWithOverdueActionsFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bRiskWithOverdueActionsFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sRiskWithOverdueActionsTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForRiskWithOverdueActionsTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskWithOverdueActionsTile",
							aData: this.getModel("viewModel").getProperty("/oRiskWithOverdueActionsTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
								sType: "RiskWithOverdueActions",
								sTitle: oBundle.getText("riskWithOverdueActionsTitle"),
								aData: this.getModel("viewModel").getProperty("/oRiskWithOverdueActionsTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idRiskIssueWithOverdueActionsChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idRiskIssueWithOverdueActionsFilter",
						sTileId: "idRiskIssueWithOverdueActionsTile",
						sTitle: oBundle.getText("riskIssueWithOverdueActionsTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bRiskIssueWithOverdueActionsFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bRiskIssueWithOverdueActionsFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sRiskIssueWithOverdueActionsTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForRiskIssueWithOverdueActionsTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskIssueWithOverdueActionsTile",
							aData: this.getModel("viewModel").getProperty("/oRiskIssueWithOverdueActionsTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
								sType: "RiskIssueWithOverdueActions",
								sTitle: oBundle.getText("riskIssueWithOverdueActionsTitle"),
								aData: this.getModel("viewModel").getProperty("/oRiskIssueWithOverdueActionsTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idActivityOverdueChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idActivityOverdueFilter",
						sTileId: "idActivityOverdueTile",
						sTitle: oBundle.getText("activityOverdueTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bActivityOverdueFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bActivityOverdueFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sActivityOverdueTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForActivityOverdueTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idActivityOverdueTile",
							aData: this.getModel("viewModel").getProperty("/oActivityOverdueTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
								sType: "ActivityOverdue",
								sTitle: oBundle.getText("activityOverdueTitle"),
								aData: this.getModel("viewModel").getProperty("/oActivityOverdueTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				case "idRedAndYellowFindingChart":
					oDialog = this._openDialog({
						bFilterable: true,
						sFilterButtonId: "idRedAndYellowFindingFilter",
						sTileId: "idRedAndYellowFindingTile",
						sTitle: oBundle.getText("redAndYellowFindingTitle"),
						bFilterApplied: this.getModel("viewModel").getProperty("/bRedAndYellowFindingFilterApplied"),
						bFilterIconChanged: this.getModel("viewModel").getProperty("/bRedAndYellowFindingFilterIconChanged"),
						sFilterString: this.getModel("viewModel").getProperty("/sRedAndYellowFindingTileFilterTooltip")
					});
					oDialog.setBusy(true);
					oDialog.open();
					this._getDataForRedAndYellowFindingTile().then(function(oData) {
						oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRedAndYellowFindingTile",
							aData: this.getModel("viewModel").getProperty("/oRedAndYellowFindingTileData"),
						}));
						oDialog.getContent()[0].setHeight("100%");
						oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationRelatedGraph({
								sType: "RedAndYellowFinding",
								sTitle: oBundle.getText("redAndYellowFindingTitle"),
								aData: this.getModel("viewModel").getProperty("/oRedAndYellowFindingTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}

					}.bind(this));
					break;
				default:
					break;
			}
		},

		// Indicator Outcome tile starts

		_loadIndicatorOutcomeTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oIndicatorOutcomeTile.setBusy(true);
			this._getDataForIndicatorOutcomeTile().then(function(oData) {
				this._oIndicatorOutcomeTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForIndicatorOutcomeGraph({
					sType: "IndicatorOutcome",
					sTitle: oBundle.getText("indicatorOutcomeChartTitle"),
					aData: oData,
					oControl: this._oIndicatorOutcomeGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
				this.addToolTip(this._oIndicatorOutcomeGraph);
			}.bind(this));
		},

		_getDataForIndicatorOutcomeTile: function() {
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				if (this._oViewModel.getProperty("/bIndDashboardPerfTab") &&
					this._oViewModel.getProperty("/bIndOutcomeChartVisible")) {
					let aTileSpecificConstantFilters = this.createFilters({
						"InclSublevels": false,
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"DashboardPosition": 9999,
					});
					this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
						filters: aTileSpecificConstantFilters,
						groupId: "IndicatorCountGroup",
						urlParameters: {
							"$expand": "IndPerVarNotificationCount"
						},
						success: function(oData) {
							let iCount = 0;
							if (oData.IndPerVarNotificationCount && oData.IndPerVarNotificationCount.results && oData
								.IndPerVarNotificationCount.results
								.length > 0) {
								oData.IndPerVarNotificationCount.results.forEach(function(item) {
									iCount = iCount + item.Count;
								});
							}
							this.getModel("viewModel").setProperty("/oIndicatorOutcomeTileData", iCount === 0 ? [] : oData
								.IndPerVarNotificationCount);
							this.getModel("viewModel").setProperty("/bIndicatorOutcomeTileHasData", !(iCount === 0));
							fnResolve(iCount === 0 ? [] : oData.IndPerVarNotificationCount);
						}.bind(this),
						error: function() {
							fnResolve(null);
						}
					});
				} else {
					fnResolve(null);
				}
			}.bind(this));
		},

		onIndicatorOutcomeDataSelect: function(oEvent) {
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.INDICATOR;
			if (this._oDialog) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				let outcomeId = {
					"Green": '1',
					"Red": '2',
					"Yellow": '3'
				};
				let createFilterProperty = {
					"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"OutcomeID": outcomeId[oEvent.getParameters().data[0].data["NotificationName"]],
					"DashboardPosition": 9999
				};
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.INDICATOR,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"oController": this,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyIndicatorPopover", this),
					"popoverTitle": oBundle.getText("indicatorOutcomeList"),
					"sDataPath": "/IndicatorPeriodVariantSet",
					"filters": Object.assign({}, createFilterProperty),
					"sorters": {
						//if there is no sorters make it as null
						"SubjectConcatenated": false,
						"DashboardPosition": false
					},
					"expands": "AccessCount"
				});
			}
		},

		// Indicator Outcome tile ends

		// Indicator tile starts

		_loadIndicatorTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oIndicatorTile.setBusy(true);
			this._getDataForIndicatorTile().then(function(oData) {
				this._oIndicatorTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForIndicatorGraph({
					sType: "Indicator",
					sTitle: oBundle.getText("indicatorTile"),
					aData: this.getModel("viewModel").getProperty("/oIndicatorTileData"),
					oControl: this._oIndicatorGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
				this.addToolTip(this._oIndicatorGraph);
			}.bind(this));
		},

		_getDataForIndicatorTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"IndicatorCategoryID": [],
					"ChangedAt": "",
					"IndicatorFactorTypeID": []
				}, this.getModel("viewModel").getProperty("/aIndicatorFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "IndicatorCountGroup",
					urlParameters: {
						"$expand": "IndicatorNotificationCount"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.IndicatorNotificationCount && mData.IndicatorNotificationCount.results && mData.IndicatorNotificationCount
							.results
							.length > 0) {
							mData.IndicatorNotificationCount.results.forEach(function(item) {
								iCount = iCount + item.SubGrp1Count + item.SubGrp2Count + item.SubGrp3Count;
								item["Live"] = item.SubGrp1Count;
								item["Published"] = item.SubGrp2Count;
								item["Not Published"] = item.SubGrp3Count;
							});
						}
						this.getModel("state").setProperty("/A2AChartSaveCheck", false);
						this._oViewModel.setProperty("/bIndicatorTileVisible", this.getModel("periodsModel").getProperty(
								"/sSelectedPeriod") ===
							constants
							.PERIODS.CURRENT_ID ? true : false);
						this.getModel("viewModel").setProperty("/oIndicatorTileData", iCount === 0 ? [] : mData.IndicatorNotificationCount);
						this.getModel("viewModel").setProperty("/bIndicatorTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.IndicatorNotificationCount);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onIndicatorDataSelect: function(oEvent) {
			this.addToolTip(this.getView().byId(oEvent.getSource().getId()));
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.INDICATOR;
			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				let createFilterProperty = {
					"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"PeriodID": constants.PERIODS.REPORT_ID,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"Perspective": oEvent.getParameters().data[0].data["Perspective"],
					"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false]
				};
				let selectOutcomeData = {
					"Published": {
						"PublishingMode": ['', '2'],
						"PublishingStatusID": '1'
					},
					"Live": {
						"PublishingMode": '1'
					},
					"Not Published": {
						"PublishingMode": ['', '2'],
						"PublishingStatusID": '2'
					}
				};
				Object.assign(createFilterProperty, selectOutcomeData[oEvent.getParameters().data[0].data["measureNames"]]);
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.INDICATOR,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"oController": this,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyIndicatorPopover", this),
					"popoverTitle": oBundle.getText("indicatorTile"),
					"sDataPath": "/IndicatorPeriodVariantSet",
					"filters": Object.assign({}, createFilterProperty),
					"sorters": {
						//if there is no sorters make it as null
						"PerspectiveID": false,
						"SubjectConcatenated": false,
						"OverviewPosition": false
					},
					"expands": "AccessCount"
				});
			}
		},

		onIndicatorPeriodPopoverPressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},


		// Indicator tile ends

		// Risk tile starts

		_loadRiskTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oRiskTile.setBusy(true);
			this._getDataForRiskTile().then(function(oData) {
				this._oRiskTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForRiskTypeGraph({
					sType: "Risk",
					sTitle: oBundle.getText("A2ARiskTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oRiskTileData"),
					oControl: this._oRiskGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForRiskTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"StatusID": [],
					"TrendID": [],
					"ChangedAt": "",
					"RiskFactorTypeID": []
				}, this.getModel("viewModel").getProperty("/aRiskFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "RiskCountGroup",
					urlParameters: {
						"$expand": "RiskNotificationCount"
					},
					success: function(mData) {
						this._oRiskTile.getModel().setProperty("/loadingState", false);
						let iCount = 0;
						if (mData.RiskNotificationCount && mData.RiskNotificationCount.results && mData.RiskNotificationCount.results
							.length > 0) {
							mData.RiskNotificationCount.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("state").setProperty("/A2AChartSaveCheck", false);
						const bVisible = !this._oViewModel.getProperty("/bSubLevelBtnPressed");
						this._oViewModel.setProperty("/bRiskMapChartVisible", bVisible && !this._oViewModel
							.getProperty("/bHideRiskChartsPressed"));
						this._oViewModel.setProperty("/bSSURiskChartVisible", bVisible && !this._oViewModel
							.getProperty("/bHideRiskChartsPressed"));
						this._oViewModel.setProperty("/bBIRiskChartVisible", bVisible && !this._oViewModel
							.getProperty("/bHideRiskChartsPressed"));
						this._oViewModel.setProperty("/bRRMChartVisible", bVisible && !this._oViewModel
							.getProperty("/bHideRiskChartsPressed"));
						if (bVisible && this._oViewModel.getProperty("/bExcludeSharingBtnPressed") !== true) {
							if (this._oViewModel.getProperty("/RiskMapSetting") === "2") {
								this.loadIndividualRiskMapChart(this._oRiskMonetaryChartTile, "2", false, true);
								this.loadIndividualRiskMapChart(this._oRiskNonMonetaryChartTile, "3", false, false);
							} else {
								this.loadIndividualRiskMapChart(this._oRiskMapChartTile, "1", false);
							}
							this.loadA2ARiskSSUTile(this._oRiskSSUChartTile);
							this.loadA2ARiskBITile(this._oRiskBIChartTile);
							this.loadRiskResponseChart(this._oRiskResponseMatrixChartA2A);
						}
						this.getModel("viewModel").setProperty("/oRiskTileData", iCount === 0 ? [] : mData.RiskNotificationCount);
						this.getModel("viewModel").setProperty("/bRiskTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.RiskNotificationCount);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onRiskDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.RISK;
			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.RISK,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyRiskPopover", this),
					"popoverTitle": oBundle.getText("A2ARiskTileTitle"),
					"sDataPath": "/RiskSet",
					"filters": Object.assign({}, {
						//BE FilterName: value
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false
					}, this._calculateFilter({
						"RiskCategoryID": [],
						"StatusID": [],
						"TrendID": [],
						"ChangedAt": "",
						"RiskFactorTypeID": []
					}, this._oViewModel.getProperty("/aRiskFilters")), this._getNotificationPropertyFilterObject(oEvent.getParameters().data[
							0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this)),
					//if there is no sorters make it as null or []
					"sorters": {
						//if there is no sorters make it as null
						"RiskCategory": false,
						"SharedOrgNameShort": false,
						"SharedOrgName": false,
						"Subject": false
					},
					"expands": "RiskOwner,RiskFactorTypes"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.RISK,
					"dialogTitle": oBundle.getText("riskTabTitle") + " - " + oEvent.getParameters().data[0].data["NotificationName"],
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false]
					}, this._calculateFilter({
						"RiskCategoryID": [],
						"StatusID": [],
						"TrendID": [],
						"ChangedAt": "",
						"RiskFactorTypeID": []
					}, this._oViewModel.getProperty("/aRiskFilters")), this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0]
						.data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this)),
					"notification": this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this),
					"expands": ["RiskNotificationCount", "RiskNotificationOrgCount", "RiskFactorTypes"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		onRiskTitlePopoverItemPressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.RISK, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Risk tile ends

		// Risk Issue tile starts

		_loadRiskIssueTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oRiskIssueTile.setBusy(true);
			this._getDataForRiskIssueTile().then(function(oData) {
				this._oRiskIssueTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForRiskTypeGraph({
					sType: "RiskIssue",
					sTitle: oBundle.getText("myAreaRiskIssueTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oRiskIssueTileData"),
					oControl: this._oRiskIssueGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForRiskIssueTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskIssueCategory1ID": [],
					"RiskIssueCategory2ID": [],
					"StatusID": [],
					"TrendID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aRiskIssueFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "RiskIssueCountGroup",
					urlParameters: {
						"$expand": "RiskIssueNotificationCount"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.RiskIssueNotificationCount && mData.RiskIssueNotificationCount.results && mData.RiskIssueNotificationCount
							.results.length > 0) {
							mData.RiskIssueNotificationCount.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						const bVisible = !this._oViewModel.getProperty("/bSubLevelBtnPressed");
						this._oViewModel.setProperty("/bRadarChartVisible", bVisible && !this._oViewModel
							.getProperty("/bHideRiskChartsPressed"));
						if (bVisible && this._oViewModel.getProperty("/bExcludeSharingBtnPressed") !== true) {
							this.loadRiskIssueRadarChart(this._oRiskIssueRadarTileChart);
						}
						this.getModel("state").setProperty("/A2AChartSaveCheck", false);
						this.getModel("viewModel").setProperty("/oRiskIssueTileData", iCount === 0 ? [] : mData.RiskIssueNotificationCount);
						this.getModel("viewModel").setProperty("/bRiskIssueTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.RiskIssueNotificationCount);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onRiskIssueDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.RISKISSUE;
			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyRiskIssuePopover", this),
					"popoverTitle": oBundle.getText("A2ARiskIssueTileTitle"),
					"sDataPath": "/RiskIssueSet",
					"filters": Object.assign({}, {
						//BE FilterName: value
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false
					}, this._calculateFilter({
						"RiskIssueCategory1ID": [],
						"RiskIssueCategory2ID": [],
						"StatusID": [],
						"TrendID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aRiskIssueFilters")), this._getNotificationPropertyFilterObject(oEvent
						.getParameters()
						.data[0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this)),
					//if there is no sorters make it as null or []
					"sorters": {
						//if there is no sorters make it as null
						"SharedOrgNameShort": false,
						"SharedOrgName": false,
						"Subject": false
					},
					"expands": "RiskOwner"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.RISKISSUE,
					"dialogTitle": oBundle.getText("generalRiskIssuesLabel") + " - " + oEvent.getParameters().data[0].data["NotificationName"],
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false]
					}, this._calculateFilter({
						"RiskIssueCategory1ID": [],
						"RiskIssueCategory2ID": [],
						"StatusID": [],
						"TrendID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aRiskIssueFilters")), this._getNotificationPropertyFilterObject(oEvent.getParameters()
						.data[0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this)),
					"notification": this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this),
					"expands": ["RiskIssueNotificationCount", "RiskIssueNotificationOrgCount"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		onRiskIssueTitlePopoverItemPressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.RISKISSUE, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Risk Issue tile ends

		// Task Risk tile starts

		_loadTaskRiskTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oTaskRiskTile.setBusy(true);
			this._getDataForTaskRiskTile().then(function(oData) {
				this._oTaskRiskTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForRiskTypeGraph({
					sType: "TaskRisk",
					sTitle: oBundle.getText("myAreaTaskRiskTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oTaskRiskTileData"),
					oControl: this._oTaskRiskGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForTaskRiskTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskTrmID": [],
					"StatusID": [],
					"TrendID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aTaskRiskFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "TaskRiskCountGroup",
					urlParameters: {
						"$expand": "RiskTrmNotificationCount"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.RiskTrmNotificationCount && mData.RiskTrmNotificationCount.results && mData.RiskTrmNotificationCount
							.results.length > 0) {
							mData.RiskTrmNotificationCount.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("state").setProperty("/A2AChartSaveCheck", false);
						const bVisible = !this._oViewModel.getProperty("/bSubLevelBtnPressed");
						this._oViewModel.setProperty("/bTrmChartVisible", bVisible && !this._oViewModel
							.getProperty("/bHideRiskChartsPressed"));
						if (bVisible && this._oViewModel.getProperty("/bExcludeSharingBtnPressed") !== true) {
							this.loadTrmChart(this._oTaskRiskMatrixChart);
						}
						this.getModel("viewModel").setProperty("/oTaskRiskTileData", iCount === 0 ? [] : mData.RiskTrmNotificationCount);
						this.getModel("viewModel").setProperty("/bTaskRiskTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.RiskTrmNotificationCount);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onTaskRiskDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.TRMRISK;
			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyTaskRiskPopover", this),
					"popoverTitle": oBundle.getText("A2ATaskRiskTileTitle"),
					"sDataPath": "/RiskTrmSet",
					"filters": Object.assign({}, {
						//BE FilterName: value
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false
					}, this._calculateFilter({
						"RiskTrmID": [],
						"StatusID": [],
						"TrendID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aTaskRiskFilters")), this._getNotificationPropertyFilterObject(oEvent.getParameters()
						.data[
							0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this)),
					//if there is no sorters make it as null or []
					"sorters": {
						//if there is no sorters make it as null
						"RiskTrmID": false,
						"Subject": false
					},
					"expands": "RiskManagers"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.TRMRISK,
					"dialogTitle": oBundle.getText("generalTaskRisksLabel") + " - " + oEvent.getParameters().data[0].data["NotificationName"],
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false]
					}, this._calculateFilter({
						"RiskTrmID": [],
						"StatusID": [],
						"TrendID": [],
						"ChangedAt": "",
					}, this._oViewModel.getProperty("/aTaskRiskFilters")), this._getNotificationPropertyFilterObject(oEvent.getParameters()
						.data[
							0]
						.data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this)),
					"notification": this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this),
					"expands": ["RiskTrmNotificationCount", "RiskTrmNotificationOrgCount", "RiskFactorTypes"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		onTaskRiskTitlePopoverItemPressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.TRMRISK, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Task Risk tile ends

		// Assurance Activity tile starts

		_loadAssuranceActivityTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oAssuranceActivityTile.setBusy(true);
			this._getDataForAssuranceActivityTile().then(function(oData) {
				this._oAssuranceActivityTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
					sType: "AssuranceActivity",
					sTitle: oBundle.getText("a2aActivityTitle"),
					aData: this.getModel("viewModel").getProperty("/oAssuranceActivityTileData"),
					oControl: this._oAssuranceActivityGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
				this.addToolTip(this._oAssuranceActivityGraph);
			}.bind(this));
		},

		_getDataForAssuranceActivityTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"ActivityType/ID": [],
					"FilterRiskCategoryID": [],
					"WithoutFinding": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aAssuranceActivityFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "AssuranceActivityCountGroup",
					urlParameters: {
						"$expand": "ActivityNotificationCount"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.ActivityNotificationCount && mData.ActivityNotificationCount.results && mData.ActivityNotificationCount
							.results.length > 0) {
							mData.ActivityNotificationCount.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("state").setProperty("/A2AChartSaveCheck", false);
						this.getModel("viewModel").setProperty("/oAssuranceActivityTileData", iCount === 0 ? [] : mData
							.ActivityNotificationCount);
						this.getModel("viewModel").setProperty("/bAssuranceActivityTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.ActivityNotificationCount);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},


		onAssuranceActivityDataSelect: function(oEvent) {
			this.addToolTip(this.getView().byId(oEvent.getSource().getId()));
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.ACTIVITY;
			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyAssuranceActivitiesPopover", this),
					"popoverTitle": oBundle.getText("a2aActivityTitle"),
					"sDataPath": "/ActivitySet",
					"filters": Object.assign({}, {
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false
					}, this._calculateFilter({
						"ActivityType/ID": [],
						"FilterRiskCategoryID": [],
						"WithoutFinding": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aAssuranceActivityFilters")), this._getNotificationPropertyFilterObject(oEvent
						.getParameters()
						.data[0].data["NotificationName"],
						oBundle.getText("assuranceStatus"),
						this)),
					"sorters": {
						//if there is no sorters make it as null						
						"Subject": false
					},
					"expands": "PersonOwner"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
					"dialogTitle": oBundle.getText("assuranceActivitiesExploreTitle") + " - " + oEvent.getParameters().data[0].data["NotificationName"],
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
					}, this._calculateFilter({
						"ActivityType/ID": [],
						"FilterRiskCategoryID": [],
						"WithoutFinding": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aAssuranceActivityFilters")), {
						"Status/ID": [oEvent.getParameters().data[0].data["NotificationName"].toUpperCase()]
					}),
					"expands": ["ActivityNotificationCount", "ActivityNotificationOrgCount"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		onAssActPopoverTitlePressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.ACTIVITY, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Assurance Activity tile ends

		// Assurance Finding tile starts

		_loadAssuranceFindingTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oAssuranceFindingTile.setBusy(true);
			this._getDataForAssuranceFindingTile().then(function(oData) {
				this._oAssuranceFindingTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForAssuranceFindingGraph({
					sType: "AssuranceFinding",
					sTitle: oBundle.getText("a2aFindingTitle"),
					aData: this.getModel("viewModel").getProperty("/oAssuranceFindingTileData"),
					oControl: this._oAssuranceFindingGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
				this.addToolTip(this._oAssuranceFindingGraph);
			}.bind(this));
		},

		_getDataForAssuranceFindingTile: function() {
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"ActivityType/ID": [],
					"FilterRiskCategoryID": [],
					"ChangedAt": "",
					"AffectedOrgID": ""
				}, this.getModel("viewModel").getProperty("/aAssuranceFindingFilters")));
			let aAffectedOrgIDFilter = this._calculateFilter({
				"AffectedOrgID": ""
			}, this.getModel("viewModel").getProperty("/aAssuranceFindingFilters"))["AffectedOrgID"];

			let aTileSpecificConstantFilters = this.createFilters(Object.assign({
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			}, aAffectedOrgIDFilter !== "" ? {
				"ActivityInfo/OrgID": aAffectedOrgIDFilter
			} : {}));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "AssuranceFindingCountGroup",
					urlParameters: {
						"$expand": "FindingNotificationCount"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.FindingNotificationCount && mData.FindingNotificationCount.results && mData.FindingNotificationCount
							.results.length > 0) {
							mData.FindingNotificationCount.results.forEach(function(item) {
								iCount = iCount + item.SubGrp1Count + item.SubGrp2Count + item.SubGrp3Count;
								item["Red"] = item.SubGrp1Count;
								item["Yellow"] = item.SubGrp2Count;
								item["Green"] = item.SubGrp3Count;
							});
						}
						this.getModel("state").setProperty("/A2AChartSaveCheck", false);
						this.getModel("viewModel").setProperty("/oAssuranceFindingTileData", iCount === 0 ? [] : mData
							.FindingNotificationCount);
						this.getModel("viewModel").setProperty("/bAssuranceFindingTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.FindingNotificationCount);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onAssuranceFindingDataSelect: function(oEvent) {
			this.addToolTip(this.getView().byId(oEvent.getSource().getId()));
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.FINDING;
			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyFindingsPopover", this),
					"popoverTitle": oBundle.getText("a2aAssuranceFindingCalloutTitle"),
					"sDataPath": "/FindingSet",
					"filters": Object.assign({}, {
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false,
						"AssuranceClassification/Classification": oEvent.getParameters().data[0].data[
							"measureNames"],
						"ActivityInfo/ActivityTypeIDFilter": this._calculateFilter({
								"ActivityType/ID": []
							}, this._oViewModel.getProperty("/aAssuranceFindingFilters"))["ActivityType/ID"].length > 0 ? this
							._calculateFilter({
								"ActivityType/ID": []
							}, this._oViewModel.getProperty("/aAssuranceFindingFilters"))["ActivityType/ID"] : []
					}, this._calculateFilter({
						"FilterRiskCategoryID": [],
						"ChangedAt": "",
						"AffectedOrgID": ""
					}, this._oViewModel.getProperty("/aAssuranceFindingFilters")), this._calculateFilter({
						"AffectedOrgID": ""
					}, this._oViewModel.getProperty("/aAssuranceFindingFilters"))["AffectedOrgID"] !== "" ? {
						"ActivityInfo/OrgID": this._calculateFilter({
							"AffectedOrgID": ""
						}, this._oViewModel.getProperty("/aAssuranceFindingFilters"))["AffectedOrgID"]
					} : {}, this._getNotificationPropertyFilterObject(oEvent
						.getParameters().data[0].data[
							constants.CHART_PROPERTY.PROPERTY_NAME],
						oBundle.getText("assuranceStatus"),
						this)),
					"sorters": {
						//if there is no sorters make it as null						
						"Subject": false
					},
					"expands": "PersonResponsibles"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
					"dialogTitle": oBundle.getText("a2aAssuranceFindingCalloutTitle") + " - " + oEvent.getParameters().data[0].data[constants.CHART_PROPERTY
						.PROPERTY_NAME],
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"AssuranceClassification/Classification": oEvent.getParameters().data[0].data[
							"measureNames"]
					}, this._calculateFilter({
						"ActivityType/ID": [],
						"FilterRiskCategoryID": [],
						"ChangedAt": "",
						"AffectedOrgID": ""
					}, this._oViewModel.getProperty("/aAssuranceFindingFilters")), this._calculateFilter({
						"AffectedOrgID": ""
					}, this._oViewModel.getProperty("/aAssuranceFindingFilters"))["AffectedOrgID"] !== "" ? {
						"ActivityInfo/OrgID": this._calculateFilter({
							"AffectedOrgID": ""
						}, this._oViewModel.getProperty("/aAssuranceFindingFilters"))["AffectedOrgID"]
					} : {}, this._getNotificationPropertyFilterObject(oEvent
						.getParameters().data[0].data[
							constants.CHART_PROPERTY.PROPERTY_NAME],
						oBundle.getText("assuranceStatus"),
						this)),
					"notification": this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data[
							constants.CHART_PROPERTY.PROPERTY_NAME],
						oBundle.getText("assuranceStatus"),
						this),
					"expands": ["FindingNotificationCount", "FindingNotificationOrgCount"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		onFindingTitlePopoverItemPressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.FINDING, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Assurance Finding tile ends

		// Assurance Closure tile starts

		_loadAssuranceClosureTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oAssuranceClosureTile.setBusy(true);
			this._getDataForAssuranceClosureTile().then(function(oData) {
				this._oAssuranceClosureTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
					sType: "AssuranceClosure",
					sTitle: oBundle.getText("a2aAssuranceTitle"),
					aData: this.getModel("viewModel").getProperty("/oAssuranceClosureTileData"),
					oControl: this._oAssuranceClosureGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
				this.addToolTip(this._oAssuranceClosureGraph);
			}.bind(this));
		},

		_getDataForAssuranceClosureTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"ActivityType/ID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aAssuranceClosureFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "AssuranceClosureCountGroup",
					urlParameters: {
						"$expand": "AssuranceClosureCount"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.AssuranceClosureCount && mData.AssuranceClosureCount.results && mData.AssuranceClosureCount
							.results.length > 0) {
							mData.AssuranceClosureCount.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("state").setProperty("/A2AChartSaveCheck", false);
						this.getModel("viewModel").setProperty("/oAssuranceClosureTileData", iCount === 0 ? [] : mData
							.AssuranceClosureCount);
						this.getModel("viewModel").setProperty("/bAssuranceClosureTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.AssuranceClosureCount);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onAssuranceClosureDataSelect: function(oEvent) {
			this.addToolTip(this.getView().byId(oEvent.getSource().getId()));
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			let sSelectedBar = oEvent.getParameters().data[0].data.NotificationName;
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.ASSURANCE_FOR_CLOSURE;
			let oActivityFilter = Object.assign({
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
				"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
				"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
				"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"Inactive": false,
				"Status/ID": "SUBMITTED",
				"RelatedFindingCompleted": true
			}, this._calculateFilter({
				"ActivityType/ID": [],
				"ChangedAt": ""
			}, this._oViewModel.getProperty("/aAssuranceClosureFilters")));
			let oFindingFilter = Object.assign({
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
				"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
				"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
				"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"Inactive": false,
				"RelatedActionCompleted": true,
				"Status/ID": "STARTED",
				"ActivityInfo/ActivityTypeIDFilter": this._calculateFilter({
					"ActivityType/ID": []
				}, this._oViewModel.getProperty("/aAssuranceClosureFilters"))["ActivityType/ID"].length > 0 ? this._calculateFilter({
					"ActivityType/ID": []
				}, this._oViewModel.getProperty("/aAssuranceClosureFilters"))["ActivityType/ID"] : []
			}, this._calculateFilter({
				"ChangedAt": ""
			}, this._oViewModel.getProperty("/aAssuranceClosureFilters")));

			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				this.triggerSelectDataPress({
					"textObject": sSelectedBar === oBundle.getText("a2aAssuranceFindingCalloutTitle") ? constants.TEXT_OBJECT_TYPES.FINDING : constants
						.TEXT_OBJECT_TYPES.ACTIVITY,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"oController": this,
					"popoverFragment": sap.ui.xmlfragment(sSelectedBar === oBundle.getText("a2aAssuranceFindingCalloutTitle") ?
						"mis.features.dashboards.Dependencies.MyFindingsPopover" :
						"mis.features.dashboards.Dependencies.MyAssuranceActivitiesPopover", this),
					"popoverTitle": sSelectedBar === oBundle.getText("a2aAssuranceFindingCalloutTitle") ? oBundle.getText(
						"a2aAssuranceFindingCalloutTitle") : oBundle.getText("generalExportActivityTabText"),
					"sDataPath": sSelectedBar === oBundle.getText("a2aAssuranceFindingCalloutTitle") ? "/FindingSet" : "/ActivitySet",
					"filters": Object.assign({},
						sSelectedBar === oBundle.getText("a2aAssuranceFindingCalloutTitle") ? oFindingFilter : oActivityFilter
					),
					"sorters": {
						//if there is no sorters make it as null						
						"Subject": false
					},
					"expands": sSelectedBar === oBundle.getText("a2aAssuranceFindingCalloutTitle") ? ("RelatedDoneActions" + ",PersonResponsibles") : (
						"RelatedClosedFindings" + ",PersonOwner")
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.ASSURANCE_FOR_CLOSURE,
					"dialogTitle": sSelectedBar === oBundle.getText("a2aAssuranceFindingCalloutTitle") ? oBundle.getText(
						"a2aAssuranceFindingCalloutTitle") : oBundle.getText("generalExportActivityTabText"),
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"Status/ID": sSelectedBar === oBundle.getText("a2aAssuranceFindingCalloutTitle") ? "STARTED" : "SUBMITTED",
						"ObjectClosure": sSelectedBar === oBundle.getText("a2aAssuranceFindingCalloutTitle") ? "FINDING" : "ACTIVITY"
					}, sSelectedBar === oBundle.getText("a2aAssuranceFindingCalloutTitle") ? {
						"RelatedActionCompleted": true
					} : {
						"RelatedFindingCompleted": true
					}, this._calculateFilter({
						"ActivityType/ID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aAssuranceClosureFilters"))),
					"expands": ["AssuranceClosureCount", "AssuranceClosureOrgCount"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		// Assurance Closure tile ends

		// Assurance Action tile starts

		_loadAssuranceActionTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oAssuranceActionTile.setBusy(true);
			this._getDataForAssuranceActionTile().then(function(oData) {
				this._oAssuranceActionTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForActionTypeGraph({
					sType: "AssuranceAction",
					sTitle: oBundle.getText("a2aActionTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oAssuranceActionTileData"),
					oControl: this._oAssuranceActionGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
				this.addToolTip(this._oAssuranceActionGraph);
			}.bind(this));
		},

		_getDataForAssuranceActionTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"ActivityType/ID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aAssuranceActionFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "AssuranceActionCountGroup",
					urlParameters: {
						"$expand": "AssuranceNotificationCount"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.AssuranceNotificationCount && mData.AssuranceNotificationCount.results && mData.AssuranceNotificationCount
							.results.length > 0) {
							mData.AssuranceNotificationCount.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("state").setProperty("/A2AChartSaveCheck", false);
						this.getModel("viewModel").setProperty("/oAssuranceActionTileData", iCount === 0 ? [] : mData
							.AssuranceNotificationCount);
						this.getModel("viewModel").setProperty("/bAssuranceActionTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.AssuranceNotificationCount);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onAssuranceActionDataSelect: function(oEvent) {
			this.addToolTip(this.getView().byId(oEvent.getSource().getId()));
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				let activityFilter = [];
				if (this._calculateFilter({
						"ActivityType/ID": []
					}, this._oViewModel.getProperty("/aAssuranceActionFilters"))["ActivityType/ID"].length > 0) {
					this._calculateFilter({
						"ActivityType/ID": []
					}, this._oViewModel.getProperty("/aAssuranceActionFilters"))["ActivityType/ID"].forEach(function(sValue) {
						activityFilter.push("'" + sValue + "'");
					});
				}
				this._sSelectedTile = constants.TEXT_OBJECT_TYPES.ACTION;
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyAssuranceActionsPopover", this),
					"popoverTitle": oBundle.getText("a2aAssuranceActionCalloutTitle"),
					"sDataPath": "/ActionSet",
					"filters": Object.assign({}, {
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"SharedOrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"AffectedOrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"OrgUnitOnly": true,
						"Inactive": false,
						//or filters to be mentioned within an array
						"StatusID": this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aAssuranceActionFilters")).StatusID.length > 0 ? this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aAssuranceActionFilters")).StatusID : ["1", "2"],
						"ActivityFilter/ActivityType/ID": activityFilter && activityFilter.length > 0 ? activityFilter : []
					}, this._calculateFilter({
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aAssuranceActionFilters")), this._getNotificationPropertyFilterObject(oEvent
						.getParameters().data[0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this)),
					"sorters": {
						//if there is no sorters make it as null
						"OutcomeID": false
					},
					"expands": "PersonResponsibles,RelatedFindings,RelatedFindings/ObjLinkToFinding"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				this._sSelectedTile = constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT;
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT,
					"dialogTitle": oBundle.getText("a2aAssuranceActionCalloutTitle") + " - " + oEvent.getParameters().data[0].data["NotificationName"],
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"StatusID": this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aAssuranceActionFilters")).StatusID.length > 0 ? this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aAssuranceActionFilters")).StatusID : ["1", "2"],
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
					}, this._calculateFilter({
						"ActivityType/ID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aAssuranceActionFilters")), this._getNotificationPropertyFilterObject(oEvent
						.getParameters().data[0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this)),
					"notification": this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this),
					"expands": ["AssuranceNotificationCount", "AssuranceNotificationOrgCount"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		onAssuranceTitlePressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Assurance Action tile ends

		// Action tile starts

		_loadActionTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oActionTile.setBusy(true);
			this._getDataForActionTile().then(function(oData) {
				this._oActionTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForActionTypeGraph({
					sType: "Action",
					sTitle: oBundle.getText("a2aActionTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oActionTileData"),
					oControl: this._oActionGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
				this.addToolTip(this._oActionGraph);
			}.bind(this));
		},

		_getDataForActionTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aActionFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "ActionCountGroup",
					urlParameters: {
						"$expand": "ActionNotificationCount"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.ActionNotificationCount && mData.ActionNotificationCount.results && mData.ActionNotificationCount
							.results.length > 0) {
							mData.ActionNotificationCount.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("state").setProperty("/A2AChartSaveCheck", false);
						this.getModel("viewModel").setProperty("/oActionTileData", iCount === 0 ? [] : mData
							.ActionNotificationCount);
						this.getModel("viewModel").setProperty("/bActionTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.ActionNotificationCount);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onActionDataSelect: function(oEvent) {
			this.addToolTip(this.getView().byId(oEvent.getSource().getId()));
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.ACTION;
			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyA2AActionPopover", this),
					"popoverTitle": oBundle.getText("a2aActionTileTitle"),
					"sDataPath": "/ActionSet",
					"filters": Object.assign({}, {
						//BE FilterName: value
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false,
						"StatusID": this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aActionFilters")).StatusID.length > 0 ? this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aActionFilters")).StatusID : ["1", "2"]
					}, this._calculateFilter({
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aActionFilters")).ChangedAt !== "" ? this._calculateFilter({
						"ChangedAt": "",
					}, this._oViewModel.getProperty("/aActionFilters")) : {}, this._getNotificationPropertyFilterObject(oEvent
						.getParameters()
						.data[0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this)),
					"sorters": {
						//if there is no sorters make it as null
						"OutcomeID": false
					},
					"expands": "PersonResponsibles"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
					"dialogTitle": oBundle.getText("a2aActionTileTitle") + " - " + oEvent.getParameters().data[0].data["NotificationName"],
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"StatusID": this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aActionFilters")).StatusID.length > 0 ? this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aActionFilters")).StatusID : ["1", "2"]
					}, this._calculateFilter({
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aActionFilters")).ChangedAt !== "" ? this._calculateFilter({
						"ChangedAt": "",
					}, this._oViewModel.getProperty("/aActionFilters")) : {}, this._getNotificationPropertyFilterObject(oEvent
						.getParameters().data[0]
						.data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this)),
					"notification": this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data["NotificationName"],
						oBundle.getText("generalNotificationProperty"),
						this),
					"expands": ["ActionNotificationCount", "ActionNotificationOrgCount"]
				};
				this.onChartViewSublevel(mParameters);

			}
		},

		onActionTitlePressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.ACTION, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Action tile ends

		// Task from Action tile starts

		_loadTaskFromActionTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oTaskFromActionTile.setBusy(true);
			this._getDataForTaskFromActionTile().then(function(oData) {
				this._oTaskFromActionTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForTaskTypeGraph({
					sType: "TaskFromAction",
					sTitle: oBundle.getText("a2aTaskTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oTaskFromActionTileData"),
					oControl: this._oTaskFromActionGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForTaskFromActionTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"StatusID": []
				}, this.getModel("viewModel").getProperty("/aTaskFromActionFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "TaskFromActionCountGroup",
					urlParameters: {
						"$expand": "TaskNotificationCount"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.TaskNotificationCount && mData.TaskNotificationCount.results && mData.TaskNotificationCount
							.results.length > 0) {
							mData.TaskNotificationCount.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("state").setProperty("/A2AChartSaveCheck", false);
						this.getModel("viewModel").setProperty("/oTaskFromActionTileData", iCount === 0 ? [] : mData
							.TaskNotificationCount);
						this.getModel("viewModel").setProperty("/bTaskFromActionTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.TaskNotificationCount);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onTaskFromActionDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.TASK;
			if (!this._oViewModel.getProperty("/bSubLevelBtnPressed")) {
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.TASK,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyTaskPopover", this),
					"popoverTitle": oBundle.getText("a2aAssuranceTaskCalloutTitle"),
					"sDataPath": "/ActionTaskExplorerSet",
					"filters": Object.assign({}, {
						//BE FilterName: value					
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"StatusID": this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aTaskFromActionFilters")).StatusID.length > 0 ? this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aTaskFromActionFilters")).StatusID : ["1", "2"]
					}, this._getNotificationPropertyFilterObject(oEvent.getParameters().data[
						0].data["NotificationName"], oBundle.getText(
						"generalNotificationPropertyTask"), this)),
					"sorters": {
						//if there is no sorters make it as null
						"OutcomeID": false,
						"Subject": false
					},
					"expands": "TaskResponsibles"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.TASK,
					"dialogTitle": oBundle.getText("a2aAssuranceTaskCalloutTitle") + " - " + oEvent.getParameters().data[0].data["NotificationName"],
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
						"StatusID": this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aTaskFromActionFilters")).StatusID.length > 0 ? this._calculateFilter({
							"StatusID": []
						}, this._oViewModel.getProperty("/aTaskFromActionFilters")).StatusID : ["1", "2"]
					}, this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0]
						.data["NotificationName"],
						oBundle.getText("generalNotificationPropertyTask"),
						this)),
					"notification": this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data["NotificationName"],
						oBundle.getText("generalNotificationPropertyTask"),
						this),
					"expands": ["TaskNotificationCount", "TaskNotificationOrgCount"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		onTaskTitlePopoverItemPressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.TASK, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Task from Action tile ends

		////////////////////////////////////////////// A2A Dashboard GetLink section /////////////////////////////////////////////////

		onPressTileGetLink: function(oEvent) {
			let sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
			let oActionStatus = oEvent.getParameter("actionStatus");
			if (this.chartId !== "idIndChart") {
				DashboardLinkUtil.copyLink(
					sSubTabKey === constants.ROUTING_ROUTE_NAMES.A2A_ATTENTION_DASHBOARD ? this._getAttentionFiltersForGetLink() : this
					._getFiltersForGetLink(),
					/* fnSuccess: */
					oActionStatus.reportSuccess.bind(oActionStatus),
					/* fnFailure: */
					oActionStatus.reset.bind(oActionStatus),
					/* mHashValues */
					{
						"action": "showA2ADashboardGraph" + this.chartId
					}
				);
			} else {
				DashboardLinkUtil.copyLink(
					[],
					/* fnSuccess: */
					oActionStatus.reportSuccess.bind(oActionStatus),
					/* fnFailure: */
					oActionStatus.reset.bind(oActionStatus),
					/* mHashValues */
					{
						"action": "showA2ADashboardGraph" + this.chartId
					}
				);
			}
		},

		_getFiltersForGetLink: function() {
			let oFilters = {
				sGlobalFilterString: this.sGlobalFilterString,
				sRiskTileFilterTooltip: this._oViewModel.getProperty("/sRiskTileFilterTooltip"),
				sRiskIssueTileFilterTooltip: this._oViewModel.getProperty("/sRiskIssueTileFilterTooltip"),
				sTaskRiskTileFilterTooltip: this._oViewModel.getProperty("/sTaskRiskTileFilterTooltip"),
				sAssuranceActivityTileFilterTooltip: this._oViewModel.getProperty("/sAssuranceActivityTileFilterTooltip"),
				sAssuranceFindingTileFilterTooltip: this._oViewModel.getProperty("/sAssuranceFindingTileFilterTooltip"),
				sAssuranceClosureTileFilterTooltip: this._oViewModel.getProperty("/sAssuranceClosureTileFilterTooltip"),
				sAssuranceActionTileFilterTooltip: this._oViewModel.getProperty("/sAssuranceActionTileFilterTooltip"),
				sActionTileFilterTooltip: this._oViewModel.getProperty("/sActionTileFilterTooltip"),
				sTaskFromActionTileFilterTooltip: this._oViewModel.getProperty("/sTaskFromActionTileFilterTooltip"),

				bRiskFilterIconChanged: this._oViewModel.getProperty("/bRiskFilterIconChanged"),
				bRiskIssueFilterIconChanged: this._oViewModel.getProperty("/bRiskIssueFilterIconChanged"),
				bTaskRiskFilterIconChanged: this._oViewModel.getProperty("/bTaskRiskFilterIconChanged"),
				bAssuranceActivityFilterIconChanged: this._oViewModel.getProperty("/bAssuranceActivityFilterIconChanged"),
				bAssuranceFindingFilterIconChanged: this._oViewModel.getProperty("/bAssuranceFindingFilterIconChanged"),
				bAssuranceClosureFilterIconChanged: this._oViewModel.getProperty("/bAssuranceClosureFilterIconChanged"),
				bAssuranceActionFilterIconChanged: this._oViewModel.getProperty("/bAssuranceActionFilterIconChanged"),
				bActionFilterIconChanged: this._oViewModel.getProperty("/bActionFilterIconChanged"),
				bTaskFromActionFilterIconChanged: this._oViewModel.getProperty("/bTaskFromActionFilterIconChanged"),

				bRiskFilterApplied: this._oViewModel.getProperty("/bRiskFilterApplied"),
				bRiskIssueFilterApplied: this._oViewModel.getProperty("/bRiskIssueFilterApplied"),
				bTaskRiskFilterApplied: this._oViewModel.getProperty("/bTaskRiskFilterApplied"),
				bAssuranceActivityFilterApplied: this._oViewModel.getProperty("/bAssuranceActivityFilterApplied"),
				bAssuranceFindingFilterApplied: this._oViewModel.getProperty("/bAssuranceFindingFilterApplied"),
				bAssuranceClosureFilterApplied: this._oViewModel.getProperty("/bAssuranceClosureFilterApplied"),
				bAssuranceActionFilterApplied: this._oViewModel.getProperty("/bAssuranceActionFilterApplied"),
				bActionFilterApplied: this._oViewModel.getProperty("/bActionFilterApplied"),
				bTaskFromActionFilterApplied: this._oViewModel.getProperty("/bTaskFromActionFilterApplied"),

				bRiskTileVisible: this._oViewModel.getProperty("/bRiskTileVisible"),
				bRiskIssueTileVisible: this._oViewModel.getProperty("/bRiskIssueTileVisible"),
				bTaskRiskTileVisible: this._oViewModel.getProperty("/bTaskRiskTileVisible"),
				bAssuranceActivityTileVisible: this._oViewModel.getProperty("/bAssuranceActivityTileVisible"),
				bAssuranceFindingTileVisible: this._oViewModel.getProperty("/bAssuranceFindingTileVisible"),
				bAssuranceClosureTileVisible: this._oViewModel.getProperty("/bAssuranceClosureTileVisible"),
				bAssuranceActionTileVisible: this._oViewModel.getProperty("/bAssuranceActionTileVisible"),
				bActionTileVisible: this._oViewModel.getProperty("/bActionTileVisible"),
				bTaskFromActionTileVisible: this._oViewModel.getProperty("/bTaskFromActionTileVisible"),

				comonFilters: this.createFilters({
					"bSubLevelBtnPressed": this._oViewModel.getProperty("/bSubLevelBtnPressed"),
					"bExcludeSharingBtnPressed": this._oViewModel.getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
					"bHideRiskCharts": this._oViewModel.getProperty("/bHideRiskCharts")
				}),

				aGlobalFilters: this.createFilters(this._calculateFilter({
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aGlobalFilters"))),

				aRiskFilters: this.createFilters(this._calculateFilter({
					"RiskCategoryID": [],
					"ChangedAt": "",
					"StatusID": [],
					"TrendID": [],
					"RiskFactorTypeID": []
				}, this._oViewModel.getProperty("/aRiskFilters"))),


				aRiskIssueFilters: this.createFilters(this._calculateFilter({
					"RiskIssueCategory1ID": [],
					"RiskIssueCategory2ID": [],
					"StatusID": [],
					"TrendID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aRiskIssueFilters"))),

				aTaskRiskFilters: this.createFilters(this._calculateFilter({
					"RiskTrmID": [],
					"StatusID": [],
					"TrendID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aTaskRiskFilters"))),

				aTaskFromActionFilters: this.createFilters(this._calculateFilter({
					"StatusID": []
				}, this._oViewModel.getProperty("/aTaskFromActionFilters"))),

				aActionFilters: this.createFilters(this._calculateFilter({
					"StatusID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aActionFilters"))),

				aAssuranceActivityFilters: this.createFilters(this._calculateFilter({
					"ActivityType/ID": [],
					"FilterRiskCategoryID": [],
					"WithoutFinding": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aAssuranceActivityFilters"))),

				aAssuranceFindingFilters: this.createFilters(this._calculateFilter({
					"ActivityType/ID": [],
					"FilterRiskCategoryID": [],
					"ChangedAt": "",
					"AffectedOrgID": ""
				}, this._oViewModel.getProperty("/aAssuranceFindingFilters"))),

				aAssuranceClosureFilters: this.createFilters(this._calculateFilter({
					"ActivityType/ID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aAssuranceClosureFilters"))),

				aAssuranceActionFilters: this.createFilters(this._calculateFilter({
					"ActivityType/ID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aAssuranceActionFilters")))
			};
			return oFilters;
		},

		_generateFiltersFromHash: function(filters) {
			let newFilterArray = [];
			filters.forEach(function(filters) {
				if (filters.sPath === "FilterRiskCategoryID") {
					newFilterArray.push(new sap.m.ViewSettingsItem({
						text: filters.oValue1.split("(")[1].split(".")[1].split(")")[0],
						key: filters.oValue1.split("(")[1].split(".")[0],
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					}));
				} else if (filters.sPath === "RiskFactorTypeID") {
					newFilterArray.push(new sap.m.ViewSettingsItem({
						key: filters.oValue1,
						text: "",
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					}));
					MISServiceHelper.fetchValueFor("RiskFactorTypeID", filters.oValue1).then(function(sValue) {
						let oRiskFactorViewSettingItem = newFilterArray.filter(item => item.getCustomData()[0].getKey() === "RiskFactorTypeID");
						oRiskFactorViewSettingItem.forEach(function(oViewItem) {
							if (oViewItem.getKey() === filters.oValue1) {
								oViewItem.setText(sValue);
							}
						});
					});
				} else {
					newFilterArray.push(new sap.m.ViewSettingsItem({
						key: filters.oValue1,
						text: filters.oValue2,
						customData: new sap.ui.core.CustomData({
							key: filters.sPath,
							writeToDom: true
						})
					}));
				}

			});
			return newFilterArray;
		},

		_getFilterFromHashCode: function(mState) {
			let sharedFilters = mState.comonFilters.filter(filter => filter.sPath === "bExcludeSharingBtnPressed");
			this._oViewModel.setProperty("/bExcludeSharingBtnPressed", sharedFilters.length === 1 ? true : false);

			let newGlobalFilterArray = this._generateFiltersFromHash(mState.aGlobalFilters);
			this._oViewModel.setProperty("/aGlobalFilters", newGlobalFilterArray);

			this._oGlobalFilterButton.removeStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
			this._oGlobalFilterButton.addStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

			this._oGlobalFilterButton.setTooltip(mState.sGlobalFilterString);

			this._oViewModel.setProperty("/bSubLevelBtnPressed", mState.comonFilters.find(item => item.sPath === "bSubLevelBtnPressed").oValue1);
			this._oViewModel.setProperty("/bIndicatorListVisible", !mState.comonFilters.find(item => item.sPath === "bSubLevelBtnPressed").oValue1);
			this._oViewModel.setProperty("/bHideRiskCharts", mState.comonFilters.find(item => item.sPath === "bHideRiskCharts").oValue1);

			this._oViewModel.setProperty("/sRiskTileFilterTooltip", mState.sRiskTileFilterTooltip);
			this._oViewModel.setProperty("/sRiskIssueTileFilterTooltip", mState.sRiskIssueTileFilterTooltip);
			this._oViewModel.setProperty("/sTaskRiskTileFilterTooltip", mState.sTaskRiskTileFilterTooltip);
			this._oViewModel.setProperty("/sAssuranceActivityTileFilterTooltip", mState.sAssuranceActivityTileFilterTooltip);
			this._oViewModel.setProperty("/sAssuranceFindingTileFilterTooltip", mState.sAssuranceFindingTileFilterTooltip);
			this._oViewModel.setProperty("/sAssuranceClosureTileFilterTooltip", mState.sAssuranceClosureTileFilterTooltip);
			this._oViewModel.setProperty("/sAssuranceActionTileFilterTooltip", mState.sAssuranceActionTileFilterTooltip);
			this._oViewModel.setProperty("/sActionTileFilterTooltip", mState.sActionTileFilterTooltip);
			this._oViewModel.setProperty("/sTaskFromActionTileFilterTooltip", mState.sTaskFromActionTileFilterTooltip);

			this._oViewModel.setProperty("/bRiskFilterIconChanged", mState.bRiskFilterIconChanged);
			this._oViewModel.setProperty("/bRiskIssueFilterIconChanged", mState.bRiskIssueFilterIconChanged);
			this._oViewModel.setProperty("/bTaskRiskFilterIconChanged", mState.bTaskRiskFilterIconChanged);
			this._oViewModel.setProperty("/bAssuranceActivityFilterIconChanged", mState.bAssuranceActivityFilterIconChanged);
			this._oViewModel.setProperty("/bAssuranceFindingFilterIconChanged", mState.bAssuranceFindingFilterIconChanged);
			this._oViewModel.setProperty("/bAssuranceClosureFilterIconChanged", mState.bAssuranceClosureFilterIconChanged);
			this._oViewModel.setProperty("/bAssuranceActionFilterIconChanged", mState.bAssuranceActionFilterIconChanged);
			this._oViewModel.setProperty("/bActionFilterIconChanged", mState.bActionFilterIconChanged);
			this._oViewModel.setProperty("/bTaskFromActionFilterIconChanged", mState.bTaskFromActionFilterIconChanged);

			this._oViewModel.setProperty("/bRiskFilterApplied", mState.bRiskFilterApplied);
			this._oViewModel.setProperty("/bRiskIssueFilterApplied", mState.bRiskIssueFilterApplied);
			this._oViewModel.setProperty("/bTaskRiskFilterApplied", mState.bTaskRiskFilterApplied);
			this._oViewModel.setProperty("/bAssuranceActivityFilterApplied", mState.bAssuranceActivityFilterApplied);
			this._oViewModel.setProperty("/bAssuranceFindingFilterApplied", mState.bAssuranceFindingFilterApplied);
			this._oViewModel.setProperty("/bAssuranceClosureFilterApplied", mState.bAssuranceClosureFilterApplied);
			this._oViewModel.setProperty("/bAssuranceActionFilterApplied", mState.bAssuranceActionFilterApplied);
			this._oViewModel.setProperty("/bActionFilterApplied", mState.bActionFilterApplied);
			this._oViewModel.setProperty("/bTaskFromActionFilterApplied", mState.bTaskFromActionFilterApplied);

			this._oViewModel.setProperty("/bRiskTileVisible", mState.bRiskTileVisible);
			this._oViewModel.setProperty("/bRiskIssueTileVisible", mState.bRiskIssueTileVisible);
			this._oViewModel.setProperty("/bTaskRiskTileVisible", mState.bTaskRiskTileVisible);
			this._oViewModel.setProperty("/bAssuranceActivityTileVisible", mState.bAssuranceActivityTileVisible);
			this._oViewModel.setProperty("/bAssuranceFindingTileVisible", mState.bAssuranceFindingTileVisible);
			this._oViewModel.setProperty("/bAssuranceClosureTileVisible", mState.bAssuranceClosureTileVisible);
			this._oViewModel.setProperty("/bAssuranceActionTileVisible", mState.bAssuranceActionTileVisible);
			this._oViewModel.setProperty("/bActionTileVisible", mState.bActionTileVisible);
			this._oViewModel.setProperty("/bTaskFromActionTileVisible", mState.bTaskFromActionTileVisible);

			this._oViewModel.setProperty("/aRiskFilters", this._generateFiltersFromHash(mState.aRiskFilters));
			this._oViewModel.setProperty("/aRiskIssueFilters", this._generateFiltersFromHash(mState.aRiskIssueFilters));
			this._oViewModel.setProperty("/aTaskRiskFilters", this._generateFiltersFromHash(mState.aTaskRiskFilters));
			this._oViewModel.setProperty("/aTaskFromActionFilters", this._generateFiltersFromHash(mState.aTaskFromActionFilters));
			this._oViewModel.setProperty("/aActionFilters", this._generateFiltersFromHash(mState.aActionFilters));
			this._oViewModel.setProperty("/aAssuranceActivityFilters", this._generateFiltersFromHash(mState.aAssuranceActivityFilters));
			this._oViewModel.setProperty("/aAssuranceFindingFilters", this._generateFiltersFromHash(mState.aAssuranceFindingFilters));
			this._oViewModel.setProperty("/aAssuranceClosureFilters", this._generateFiltersFromHash(mState.aAssuranceClosureFilters));
			this._oViewModel.setProperty("/aAssuranceActionFilters", this._generateFiltersFromHash(mState.aAssuranceActionFilters));

			for (let index = 0; index < this.oAllTileProps.length; index++) {
				if (this.getModel("viewModel").getProperty("/" + this.oAllTileProps[index].bVisibleProp) === "1") {
					this.oAllTileProps[index].loadData();
				}
			}

		},

		onPressGlobalGetLink: function(oEvent) {
			let sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
			let oActionStatus = oEvent.getParameter("actionStatus");
			DashboardLinkUtil.setRouter(this.oRouter);
			let fnSuccess = oActionStatus.reportSuccess.bind(oActionStatus);
			let fnFailure = function() {
				oActionStatus.reset();
				DashboardLinkUtil.showLink(sSubTabKey === constants.ROUTING_ROUTE_NAMES.A2A_ATTENTION_DASHBOARD ? this._getAttentionFiltersForGetLink() :
					this._getFiltersForGetLink());
			};

			DashboardLinkUtil.copyLink(sSubTabKey === constants.ROUTING_ROUTE_NAMES.A2A_ATTENTION_DASHBOARD ? this._getAttentionFiltersForGetLink() : this
				._getFiltersForGetLink(), fnSuccess, fnFailure);
		},

		///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
		////////////////////////////////////////////// A2A Attention Dashboard section /////////////////////////////////////////////////
		///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

		onPressMyObjects: function(oEvent) {
			this._oViewModel.setProperty("/bAttentionMyObjectsPressed", oEvent.getSource().getPressed());
			//Here batch calls are cancelled 
			jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
				oRequestHandle.abort();
			});
			this.mRequestHandles = {};

			this.onRefreshAttentionCharts();
		},

		onPressAttentionSubLevel: function(oEvent) {
			this._oViewModel.setProperty("/bAttentionSubLevelBtnPressed", oEvent.getSource().getPressed());
			//Here batch calls are cancelled 
			jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
				oRequestHandle.abort();
			});
			this.mRequestHandles = {};

			this.onRefreshAttentionCharts();
		},

		onPressAttentionExcludeSharing: function(oEvent) {
			this._oViewModel.setProperty("/bAttentionExcludeSharingBtnPressed", oEvent.getSource().getPressed());
			const bIncludeSubLevel = this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed");
			jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
				oRequestHandle.abort();
			});
			this.mRequestHandles = {};

			this.onRefreshAttentionCharts();
		},

		_getAttentionFiltersForGetLink: function() {
			let oFilters = {
				sGlobalFilterString: this.sGlobalFilterString,
				sRedOrangeSSURiskTileFilterTooltip: this._oViewModel.getProperty("/sRedOrangeSSURiskTileFilterTooltip"),
				sRedOrangeBIRiskTileFilterTooltip: this._oViewModel.getProperty("/sRedOrangeBIRiskTileFilterTooltip"),
				sRiskWithOverdueActionsTileFilterTooltip: this._oViewModel.getProperty("/sRiskWithOverdueActionsTileFilterTooltip"),
				sRiskIssueWithOverdueActionsTileFilterTooltip: this._oViewModel.getProperty("/sRiskIssueWithOverdueActionsTileFilterTooltip"),
				sActivityOverdueTileFilterTooltip: this._oViewModel.getProperty("/sActivityOverdueTileFilterTooltip"),
				sRedAndYellowFindingTileFilterTooltip: this._oViewModel.getProperty("/sRedAndYellowFindingTileFilterTooltip"),

				bRedOrangeSSURiskFilterIconChanged: this._oViewModel.getProperty("/bRedOrangeSSURiskFilterIconChanged"),
				bRedOrangeBIRiskFilterIconChanged: this._oViewModel.getProperty("/bRedOrangeBIRiskFilterIconChanged"),
				bRiskWithOverdueActionsFilterIconChanged: this._oViewModel.getProperty("/bRiskWithOverdueActionsFilterIconChanged"),
				bRiskIssueWithOverdueActionsFilterIconChanged: this._oViewModel.getProperty("/bRiskIssueWithOverdueActionsFilterIconChanged"),
				bActivityOverduesFilterIconChanged: this._oViewModel.getProperty("/bActivityOverdueFilterIconChanged"),
				bRedAndYellowFindingFilterIconChanged: this._oViewModel.getProperty("/bRedAndYellowFindingFilterIconChanged"),

				bRedOrangeSSURiskFilterApplied: this._oViewModel.getProperty("/bRedOrangeSSURiskFilterApplied"),
				bRedOrangeBIRiskFilterApplied: this._oViewModel.getProperty("/bRedOrangeBIRiskFilterApplied"),
				bRiskWithOverdueActionsFilterApplied: this._oViewModel.getProperty("/bRiskWithOverdueActionsFilterApplied"),
				bRiskIssueWithOverdueActionsFilterApplied: this._oViewModel.getProperty("/bRiskIssueWithOverdueActionsFilterApplied"),
				bActivityOverdueFilterApplied: this._oViewModel.getProperty("/bActivityOverdueFilterApplied"),
				bRedAndYellowFindingFilterApplied: this._oViewModel.getProperty("/bRedAndYellowFindingFilterApplied"),

				bRedOrangeSSURiskTileVisible: this._oViewModel.getProperty("/bRedOrangeSSURiskTileVisible"),
				bRedOrangeBIRiskTileVisible: this._oViewModel.getProperty("/bRedOrangeBIRiskTileVisible"),
				bRiskWithOverdueActionsTileVisible: this._oViewModel.getProperty("/bRiskWithOverdueActionsTileVisible"),
				bRiskIssueWithOverdueActionsTileVisible: this._oViewModel.getProperty("/bRiskIssueWithOverdueActionsTileVisible"),
				bActivityOverdueTileVisible: this._oViewModel.getProperty("/bActivityOverdueTileVisible"),
				bRedAndYellowFindingTileVisible: this._oViewModel.getProperty("/bRedAndYellowFindingTileVisible"),

				comonFilters: this.createFilters({
					"bAttentionSubLevelBtnPressed": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
					"bAttentionExcludeSharingBtnPressed": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true,
						false
					],
					"bAttentionMyObjectsPressed": this._oViewModel.getProperty("/bAttentionMyObjectsPressed")
				}),

				aGlobalFilters: this.createFilters(this._calculateFilter({
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aAttentionGlobalFilters"))),

				aRedOrangeSSURiskFilters: this.createFilters(this._calculateFilter({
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
				}, this._oViewModel.getProperty("/aRedOrangeSSURiskFilters"))),

				aRedOrangeBIRiskFilters: this.createFilters(this._calculateFilter({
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
				}, this._oViewModel.getProperty("/aRedOrangeBIRiskFilters"))),


				aRiskWithOverdueActionsFilters: this.createFilters(this._calculateFilter({
					"RiskCategoryID": [],
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aRiskWithOverdueActionsFilters"))),

				aRiskIssueWithOverdueActionsFilters: this.createFilters(this._calculateFilter({
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aRiskIssueWithOverdueActionsFilters"))),

				aActivityOverdueFilters: this.createFilters(this._calculateFilter({
					"ActivityType/ID": [],
					"Status/ID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aActivityOverdueFilters"))),

				aRedAndYellowFindingFilters: this.createFilters(this._calculateFilter({
					"ActivityType/ID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aRedAndYellowFindingFilters"))),

			};
			return oFilters;
		},

		// Red & Orange SSU Risk tile starts

		_loadRedOrangeSSURiskTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oRedOrangeSSURiskTile.setBusy(true);
			this._getDataForRedOrangeSSURiskTile().then(function(oData) {
				this._oRedOrangeSSURiskTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
					sType: "RedOrangeSSURisk",
					sTitle: oBundle.getText("redOrangeSSURisksTitle"),
					aData: this.getModel("viewModel").getProperty("/oRedOrangeSSURiskTileData"),
					oControl: this._oRedOrangeSSURiskGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForRedOrangeSSURiskTile: function() {
			let aTileSpecificConstantFilters = this.createFilters(Object.assign({
				"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
			}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
				"RiskOwnerFilter": this._getCurrentUserID(),
				"RiskManagerFilter": this._getCurrentUserID()
			} : {}));
			if (this.getModel("viewModel").getProperty("/bRedOrangeSSURiskTileRiskTypeDefaultFilterApplied")) {
				let newFilterArray = [];
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: 'A',
					text: "Asset/Unit Risk",
					customData: new sap.ui.core.CustomData({
						key: "RiskType",
						writeToDom: true
					})
				}));
				this.getModel("viewModel").setProperty("/aRedOrangeSSURiskFilters", newFilterArray);
				this.getModel("viewModel").setProperty("/bRedOrangeSSURiskFilterIconChanged", "1");
				this.getModel("viewModel").setProperty("/bRedOrangeSSURiskFilterApplied", "1");
				this.getModel("viewModel").setProperty("/sRedOrangeSSURiskTileFilterTooltip", "Filtered by: Risk Type (Asset / Unit Risk)");
			}
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskType": [],
					"RiskCategoryID": [],
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aRedOrangeSSURiskFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": "",
			}, this.getModel("viewModel").getProperty("/aRedOrangeSSURiskFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new ModelFilter(key, ModelFilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new ModelFilter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "RedOrangSSURiskCountGroup",
					urlParameters: {
						"$expand": "AttDashbRedOrangSSURiskCnt"
					},
					success: function(mData) {
						this._oRedOrangeSSURiskTile.getModel().setProperty("/loadingState", false);
						let iCount = 0;
						if (mData.AttDashbRedOrangSSURiskCnt && mData.AttDashbRedOrangSSURiskCnt.results && mData.AttDashbRedOrangSSURiskCnt
							.results
							.length > 0) {
							mData.AttDashbRedOrangSSURiskCnt.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("viewModel").setProperty("/bRedOrangeSSURiskTileRiskTypeDefaultFilterApplied", false);
						this.getModel("viewModel").setProperty("/oRedOrangeSSURiskTileData", iCount === 0 ? [] : mData
							.AttDashbRedOrangSSURiskCnt);
						this.getModel("viewModel").setProperty("/bRedOrangeSSURiskTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.AttDashbRedOrangSSURiskCnt);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onRedOrangeSSURiskDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.RISK;
			if (this._oViewModel.getProperty("/bAttentionMyObjectsPressed") || !this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.RISK,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyRiskPopover", this),
					"popoverTitle": oBundle.getText(oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? "redSSURisks" :
						"orangeSSURisks"),
					"sDataPath": "/RiskSet",
					"filters": Object.assign({}, {
						//BE FilterName: value
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false
					}, this._calculateFilter({
						"RiskCategoryID": []
					}, this._oViewModel.getProperty("/aRedOrangeSSURiskFilters"))["RiskCategoryID"].length === 0 ? {
						"RiskCategoryID": this.getModel("viewModel").getProperty("/aSSURiskCategory").map((item) => item.RiskCategoryID)
					} : this._calculateFilter({
						"RiskCategoryID": []
					}, this._oViewModel.getProperty("/aRedOrangeSSURiskFilters")), this._calculateFilter({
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
					}, this._oViewModel.getProperty("/aRedOrangeSSURiskFilters")), {
						"RiskCategoryMarker": true
					}, oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? {
						"MarkerID": "3"
					} : {
						"MarkerID": "2"
					}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
						"RiskOwnerFilter": this._getCurrentUserID(),
						"RiskManagerFilter": this._getCurrentUserID()
					} : {}),
					//if there is no sorters make it as null or []
					"sorters": {
						//if there is no sorters make it as null
						"RiskCategory": false,
						"SharedOrgNameShort": false,
						"SharedOrgName": false,
						"Subject": false
					},
					"expands": "RiskOwner,RiskFactorTypes"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.RISK,
					"dialogTitle": oBundle.getText(oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? "redSSURisks" :
						"orangeSSURisks"),
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false]
					}, oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? {
						"MarkerID": "3"
					} : {
						"MarkerID": "2"
					}, this._calculateFilter({
						"RiskCategoryID": []
					}, this._oViewModel.getProperty("/aRedOrangeSSURiskFilters"))["RiskCategoryID"].length === 0 ? {
						"RiskCategoryID": this.getModel("viewModel").getProperty("/aSSURiskCategory").map((item) => item.RiskCategoryID)
					} : this._calculateFilter({
						"RiskCategoryID": []
					}, this._oViewModel.getProperty("/aRedOrangeSSURiskFilters")), this._calculateFilter({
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
					}, this._oViewModel.getProperty("/aRedOrangeSSURiskFilters"))),
					"expands": ["AttDashbRedOrangSSURiskCnt", "AttDashbRedOrangSSURiskOrgCnt"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		// Red & Orange BI Risk tile starts

		_loadRedOrangeBIRiskTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oRedOrangeBIRiskTile.setBusy(true);
			this._getDataForRedOrangeBIRiskTile().then(function(oData) {
				this._oRedOrangeBIRiskTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForMarkerRelatedGraph({
					sType: "RedOrangeBIRisk",
					sTitle: oBundle.getText("redOrangeBIRisksTitle"),
					aData: this.getModel("viewModel").getProperty("/oRedOrangeBIRiskTileData"),
					oControl: this._oRedOrangeBIRiskGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForRedOrangeBIRiskTile: function() {
			let aTileSpecificConstantFilters = this.createFilters(Object.assign({
				"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
				"RiskOwnerFilter": this._getCurrentUserID(),
				"RiskManagerFilter": this._getCurrentUserID()
			} : {}));
			if (this.getModel("viewModel").getProperty("/bRedOrangeBIRiskTileRiskTypeDefaultFilterApplied")) {
				let newFilterArray = [];
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: 'A',
					text: "Asset/Unit Risk",
					customData: new sap.ui.core.CustomData({
						key: "RiskType",
						writeToDom: true
					})
				}));
				this.getModel("viewModel").setProperty("/aRedOrangeBIRiskFilters", newFilterArray);
				this.getModel("viewModel").setProperty("/bRedOrangeBIRiskFilterIconChanged", "1");
				this.getModel("viewModel").setProperty("/bRedOrangeBIRiskFilterApplied", "1");
				this.getModel("viewModel").setProperty("/sRedOrangeBIRiskTileFilterTooltip", "Filtered by: Risk Type (Asset / Unit Risk)");
			}
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskType": [],
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aRedOrangeBIRiskFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": "",
			}, this.getModel("viewModel").getProperty("/aRedOrangeBIRiskFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new ModelFilter(key, ModelFilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new ModelFilter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "RedOrangBIRiskCountGroup",
					urlParameters: {
						"$expand": "AttDashbRedOrangBIRiskCnt"
					},
					success: function(mData) {
						this._oRedOrangeBIRiskTile.getModel().setProperty("/loadingState", false);
						let iCount = 0;
						if (mData.AttDashbRedOrangBIRiskCnt && mData.AttDashbRedOrangBIRiskCnt.results && mData.AttDashbRedOrangBIRiskCnt
							.results
							.length > 0) {
							mData.AttDashbRedOrangBIRiskCnt.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("viewModel").setProperty("/bRedOrangeBIRiskTileRiskTypeDefaultFilterApplied", false);
						this.getModel("viewModel").setProperty("/oRedOrangeBIRiskTileData", iCount === 0 ? [] : mData
							.AttDashbRedOrangBIRiskCnt);
						this.getModel("viewModel").setProperty("/bRedOrangeBIRiskTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.AttDashbRedOrangBIRiskCnt);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onRedOrangeBIRiskDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.RISK;
			if (this._oViewModel.getProperty("/bAttentionMyObjectsPressed") || !this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.RISK,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyRiskPopover", this),
					"popoverTitle": oBundle.getText(oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? "redBIRisks" :
						"orangeBIRisks"),
					"sDataPath": "/RiskSet",
					"filters": Object.assign({}, {
						//BE FilterName: value
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false,
					}, this._calculateFilter({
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
					}, this._oViewModel.getProperty("/aRedOrangeBIRiskFilters")), {
						"RiskCategoryMarker": true
					}, oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? {
						"MarkerID": "3"
					} : {
						"MarkerID": "2"
					}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
						"RiskOwnerFilter": this._getCurrentUserID(),
						"RiskManagerFilter": this._getCurrentUserID()
					} : {}, {
						"RiskCategoryID": this.getModel("viewModel").getProperty("/aBIRiskCategory").map((item) => item.RiskCategoryID)
					}),
					//if there is no sorters make it as null or []
					"sorters": {
						//if there is no sorters make it as null
						"RiskCategory": false,
						"SharedOrgNameShort": false,
						"SharedOrgName": false,
						"Subject": false
					},
					"expands": "RiskOwner,RiskFactorTypes"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.RISK,
					"dialogTitle": oBundle.getText(oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? "redBIRisks" :
						"orangeBIRisks"),
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false]
					}, oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? {
						"MarkerID": "3"
					} : {
						"MarkerID": "2"
					}, {
						"RiskCategoryID": this.getModel("viewModel").getProperty("/aBIRiskCategory").map((item) => item.RiskCategoryID)
					}, this._calculateFilter({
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
					}, this._oViewModel.getProperty("/aRedOrangeBIRiskFilters"))),
					"expands": ["AttDashbRedOrangBIRiskCnt", "AttDashbRedOrangBIRiskOrgCnt"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		// Risk with overdue actions tile starts

		_loadRiskWithOverdueActionsTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oRiskWithOverdueActionsTile.setBusy(true);
			this._getDataForRiskWithOverdueActionsTile().then(function(oData) {
				this._oRiskWithOverdueActionsTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
					sType: "RiskWithOverdueActions",
					sTitle: oBundle.getText("riskWithOverdueActionsTitle"),
					aData: this.getModel("viewModel").getProperty("/oRiskWithOverdueActionsTileData"),
					oControl: this._oRiskWithOverdueActionsGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForRiskWithOverdueActionsTile: function() {
			let aTileSpecificConstantFilters = this.createFilters(Object.assign({
				"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
				"RiskOwnerFilter": this._getCurrentUserID(),
				"RiskManagerFilter": this._getCurrentUserID()
			} : {}));
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aRiskWithOverdueActionsFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "OverdueRiskCountGroup",
					urlParameters: {
						"$expand": "AttDashbOverdueRiskCnt"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.AttDashbOverdueRiskCnt && mData.AttDashbOverdueRiskCnt.results && mData.AttDashbOverdueRiskCnt.results
							.length > 0) {
							mData.AttDashbOverdueRiskCnt.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}

						this.getModel("viewModel").setProperty("/oRiskWithOverdueActionsTileData", iCount === 0 ? [] : mData
							.AttDashbOverdueRiskCnt);
						this.getModel("viewModel").setProperty("/bRiskWithOverdueActionsTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.AttDashbOverdueRiskCnt);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onRiskWithOverdueActionsDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.RISK;
			if (this._oViewModel.getProperty("/bAttentionMyObjectsPressed") || !this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.RISK,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyRiskPopover", this),
					"popoverTitle": oBundle.getText("riskWithOverdueActionsTitle"),
					"sDataPath": "/RiskSet",
					"filters": Object.assign({}, {
						//BE FilterName: value
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false
					}, this._calculateFilter({
						"RiskCategoryID": [],
						"TrendID": [],
						"StatusID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aRiskWithOverdueActionsFilters")), {
						"NotificationProperties/IsWithOverdueAction": true
					}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
						"RiskOwnerFilter": this._getCurrentUserID(),
						"RiskManagerFilter": this._getCurrentUserID()
					} : {}),
					//if there is no sorters make it as null or []
					"sorters": {
						//if there is no sorters make it as null
						"RiskCategory": false,
						"SharedOrgNameShort": false,
						"SharedOrgName": false,
						"Subject": false
					},
					"expands": "RiskOwner,RiskFactorTypes"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": "RAS",
					"dialogTitle": oBundle.getText("riskWithOverdueActionsTitle").substring(3),
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false]
					}, this._calculateFilter({
						"RiskCategoryID": [],
						"TrendID": [],
						"StatusID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aRiskWithOverdueActionsFilters")), {
						"NotificationProperties/IsWithOverdueAction": true
					}),
					"expands": ["AttDashbOverdueRiskCnt", "AttDashbOverdueRiskOrgCnt"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		// Risk Issue with overdue actions tile starts

		_loadRiskIssueWithOverdueActionsTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oRiskIssueWithOverdueActionsTile.setBusy(true);
			this._getDataForRiskIssueWithOverdueActionsTile().then(function(oData) {
				this._oRiskIssueWithOverdueActionsTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
					sType: "RiskIssueWithOverdueActions",
					sTitle: oBundle.getText("riskIssueWithOverdueActionsTitle"),
					aData: this.getModel("viewModel").getProperty("/oRiskIssueWithOverdueActionsTileData"),
					oControl: this._oRiskIssueWithOverdueActionsGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForRiskIssueWithOverdueActionsTile: function() {
			let aTileSpecificConstantFilters = this.createFilters(Object.assign({
				"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
				"RiskOwnerFilter": this._getCurrentUserID(),
				"RiskManagerFilter": this._getCurrentUserID()
			} : {}));
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aRiskIssueWithOverdueActionsFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "OverdueRiskIssueCountGroup",
					urlParameters: {
						"$expand": "AttDashbOverdueRiskIssueCnt"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.AttDashbOverdueRiskIssueCnt && mData.AttDashbOverdueRiskIssueCnt.results && mData
							.AttDashbOverdueRiskIssueCnt.results
							.length > 0) {
							mData.AttDashbOverdueRiskIssueCnt.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}

						this.getModel("viewModel").setProperty("/oRiskIssueWithOverdueActionsTileData", iCount === 0 ? [] : mData
							.AttDashbOverdueRiskIssueCnt);
						this.getModel("viewModel").setProperty("/bRiskIssueWithOverdueActionsTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.AttDashbOverdueRiskIssueCnt);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onRiskIssueWithOverdueActionsDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.RISK;
			if (this._oViewModel.getProperty("/bAttentionMyObjectsPressed") || !this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.RISK_ISSUE,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyRiskIssuePopover", this),
					"popoverTitle": oBundle.getText("riskIssueWithOverdueActionsTitle"),
					"sDataPath": "/RiskIssueSet",
					"filters": Object.assign({}, {
						//BE FilterName: value
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false
					}, this._calculateFilter({
						"TrendID": [],
						"StatusID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aRiskIssueWithOverdueActionsFilters")), {
						"NotificationProperties/IsWithOverdueAction": true
					}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
						"RiskOwnerFilter": this._getCurrentUserID(),
						"RiskManagerFilter": this._getCurrentUserID()
					} : {}),
					//if there is no sorters make it as null or []
					"sorters": {
						//if there is no sorters make it as null
						"SharedOrgNameShort": false,
						"SharedOrgName": false,
						"Subject": false
					},
					"expands": "RiskOwner"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": "RIAS",
					"dialogTitle": oBundle.getText("riskIssueWithOverdueActionsTitle").substring(3),
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false]
					}, this._calculateFilter({
						"TrendID": [],
						"StatusID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aRiskIssueWithOverdueActionsFilters")), {
						"NotificationProperties/IsWithOverdueAction": true
					}),
					"expands": ["AttDashbOverdueRiskIssueCnt", "AttDashbOverdueRiskIssueOrgCnt"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		// Activity with overdue tile starts

		_loadActivityOverdueTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oActivityOverdueTile.setBusy(true);
			this._getDataForActivityOverdueTile().then(function(oData) {
				this._oActivityOverdueTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForOverdueRelatedGraph({
					sType: "ActivityOverdue",
					sTitle: oBundle.getText("activityOverdueTitle"),
					aData: this.getModel("viewModel").getProperty("/oActivityOverdueTileData"),
					oControl: this._oActivityOverdueGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForActivityOverdueTile: function() {
			let aTileSpecificConstantFilters = this.createFilters(Object.assign({
				"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
				"PersonResp": this._getCurrentUserID(),
				"Owner": this._getCurrentUserID(),
				"Personcontributor": this._getCurrentUserID()
			} : {}));
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"ActivityType/ID": [],
					"Status/ID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aActivityOverdueFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "ActivityOverdueCountGroup",
					urlParameters: {
						"$expand": "AttDashbOverdueActvtCnt"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.AttDashbOverdueActvtCnt && mData.AttDashbOverdueActvtCnt.results && mData
							.AttDashbOverdueActvtCnt.results
							.length > 0) {
							mData.AttDashbOverdueActvtCnt.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}

						this.getModel("viewModel").setProperty("/oActivityOverdueTileData", iCount === 0 ? [] : mData
							.AttDashbOverdueActvtCnt);
						this.getModel("viewModel").setProperty("/bActivityOverdueTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.AttDashbOverdueActvtCnt);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onActivityOverdueDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.RISK;
			if (this._oViewModel.getProperty("/bAttentionMyObjectsPressed") || !this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyAssuranceActivitiesPopover", this),
					"popoverTitle": oBundle.getText("activityOverdueTitle"),
					"sDataPath": "/ActivitySet",
					"filters": Object.assign({}, {
						//BE FilterName: value
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false
					}, this._calculateFilter({
						"ActivityType/ID": [],
						"Status/ID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aActivityOverdueFilters")), {
						"NotificationProperties/IsOverdue": true
					}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
						"PersonResp": this._getCurrentUserID(),
						"Owner": this._getCurrentUserID(),
						"Personcontributor": this._getCurrentUserID()
					} : {}),
					//if there is no sorters make it as null or []
					"sorters": {
						//if there is no sorters make it as null
						"Subject": false
					},
					"expands": "PersonOwner"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
					"dialogTitle": oBundle.getText("activityOverdueTitle").substring(3),
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false]
					}, this._calculateFilter({
						"ActivityType/ID": [],
						"Status/ID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aActivityOverdueFilters")), {
						"NotificationProperties/IsOverdue": true
					}),
					"expands": ["AttDashbOverdueActvtCnt", "AttDashbOverdueActvtOrgCnt"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		// Red And Yellow Finding tile starts

		_loadRedAndYellowFindingTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oRedAndYellowFindingTile.setBusy(true);
			this._getDataForRedAndYellowFindingTile().then(function(oData) {
				this._oRedAndYellowFindingTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForClassificationRelatedGraph({
					sType: "RedAndYellowFinding",
					sTitle: oBundle.getText("redAndYellowFindingTitle"),
					aData: this.getModel("viewModel").getProperty("/oRedAndYellowFindingTileData"),
					oControl: this._oRedAndYellowFindingGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForRedAndYellowFindingTile: function() {
			let aTileSpecificConstantFilters = this.createFilters(Object.assign({
				"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
				"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
				"OriginArea": constants.ORIGIN_AREAS.A2ACHART
			}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
				"PersonResp": this._getCurrentUserID()
			} : {}));
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"ActivityType/ID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aRedAndYellowFindingFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read(this._getKey(), {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "RedAndYellowFindingCountGroup",
					urlParameters: {
						"$expand": "AttDashbRedYellowFndCnt"
					},
					success: function(mData) {
						let iCount = 0;
						if (mData.AttDashbRedYellowFndCnt && mData.AttDashbRedYellowFndCnt.results && mData
							.AttDashbRedYellowFndCnt.results
							.length > 0) {
							mData.AttDashbRedYellowFndCnt.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}

						this.getModel("viewModel").setProperty("/oRedAndYellowFindingTileData", iCount === 0 ? [] : mData
							.AttDashbRedYellowFndCnt);
						this.getModel("viewModel").setProperty("/bRedAndYellowFindingTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData.AttDashbRedYellowFndCnt);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onRedAndYellowFindingDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._sSelectedTile = constants.TEXT_OBJECT_TYPES.RISK;
			if (this._oViewModel.getProperty("/bAttentionMyObjectsPressed") || !this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed")) {
				let oBundle = this.getView().getModel("i18n").getResourceBundle();
				this.triggerSelectDataPress({
					"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
					"originArea": constants.ORIGIN_AREAS.ADMIN,
					"oEvent": oEvent,
					"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyFindingsPopover", this),
					"popoverTitle": oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? oBundle.getText("redFindingTitle") :
						oBundle.getText("yellowFindingTitle"),
					"sDataPath": "/FindingSet",
					"filters": Object.assign({}, {
						//BE FilterName: value
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
						"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
						"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
						"Inactive": false
					}, this._calculateFilter({
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aRedAndYellowFindingFilters")), {
						"AssuranceClassification/Classification": oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ?
							"Red" : "Yellow"
					}, this._oViewModel.getProperty("/bAttentionMyObjectsPressed") ? {
						"PersonResp": this._getCurrentUserID()
					} : {}, {
						"ActivityInfo/ActivityTypeIDFilter": this._calculateFilter({
							"ActivityType/ID": []
						}, this._oViewModel.getProperty("/aRedAndYellowFindingFilters"))["ActivityType/ID"]
					}),
					//if there is no sorters make it as null or []
					"sorters": {
						//if there is no sorters make it as null
						"Subject": false
					},
					"expands": "PersonResponsibles"
				});
			} else {
				//Create filters and neccessary parameters for chart sublevel dialog
				let mParameters = {
					"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
					"dialogTitle": oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ? oBundle.getText("redFindingTitle") : oBundle
						.getText("yellowFindingTitle"),
					"PeriodID": this.getModel("periodsModel").getProperty("/sSelectedPeriod"),
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"OrgID": this.getModel("viewModel").getProperty("/sOrgID"),
					"filters": Object.assign({}, {
						"InclSublevels": this._oViewModel.getProperty("/bAttentionSubLevelBtnPressed"),
						"OriginArea": constants.ORIGIN_AREAS.A2ACHART,
						"Shared": this._oViewModel.getProperty("/bAttentionExcludeSharingBtnPressed") ? false : [true, false],
						"AssuranceClassification/Classification": oEvent.getParameters().data[0].data["ToleranceMarkerName"].includes("Red") ?
							"Red" : "Yellow"
					}, this._calculateFilter({
						"ActivityType/ID": [],
						"ChangedAt": ""
					}, this._oViewModel.getProperty("/aRedAndYellowFindingFilters"))),
					"expands": ["AttDashbRedYellowFndCnt", "AttDashbRedYellowFndOrgCnt"]
				};
				this.onChartViewSublevel(mParameters);
			}
		},

		// Refresh All Attention Charts
		onRefreshAttentionCharts: function() {
			this._oViewModel.setProperty("/bAttentionChartViewRefreshBtnVisible", false);
			this._loadRedOrangeSSURiskTileGraph();
			this._loadRedOrangeBIRiskTileGraph();
			this._loadRiskWithOverdueActionsTileGraph();
			this._loadRiskIssueWithOverdueActionsTileGraph();
			this._loadActivityOverdueTileGraph();
			this._loadRedAndYellowFindingTileGraph();

		},

		_generateAttentionFiltersFromHash: function(filters) {
			let newFilterArray = [];
			filters.forEach(function(filters) {
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: filters.oValue1,
					text: filters.oValue2,
					customData: new sap.ui.core.CustomData({
						key: filters.sPath,
						writeToDom: true
					})
				}));

			});
			return newFilterArray;
		},

		_getAttentionFilterFromHashCode: function(mState) {
			let sharedFilters = mState.comonFilters.filter(filter => filter.sPath === "bAttentionExcludeSharingBtnPressed");
			this._oViewModel.setProperty("/bAttentionExcludeSharingBtnPressed", sharedFilters.length === 1 ? true : false);
			this.getModel("viewModel").setProperty("/bRedOrangeSSURiskTileRiskTypeDefaultFilterApplied", false);
			this.getModel("viewModel").setProperty("/bRedOrangeBIRiskTileRiskTypeDefaultFilterApplied", false);

			let newGlobalFilterArray = this._generateAttentionFiltersFromHash(mState.aGlobalFilters);
			this._oViewModel.setProperty("/aGlobalFilters", newGlobalFilterArray);

			this._oAttentionGlobalFilterButton.removeStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsFilterButtons" :
				"misLiveReportsGlobalFilterSelected");
			this._oAttentionGlobalFilterButton.addStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsGlobalFilterSelected" :
				"misLiveReportsFilterButtons");

			this._oAttentionGlobalFilterButton.setTooltip(mState.sGlobalFilterString);

			this._oViewModel.setProperty("/bAttentionSubLevelBtnPressed", mState.comonFilters.find(item => item.sPath === "bAttentionSubLevelBtnPressed")
				.oValue1);

			this._oViewModel.setProperty("/bAttentionMyObjectsPressed", mState.comonFilters.find(item => item.sPath === "bAttentionMyObjectsPressed")
				.oValue1);

			this._oViewModel.setProperty("/sRedOrangeSSURiskTileFilterTooltip", mState.sRedOrangeSSURiskTileFilterTooltip);
			this._oViewModel.setProperty("/sRedOrangeBIRiskTileFilterTooltip", mState.sRedOrangeBIRiskTileFilterTooltip);
			this._oViewModel.setProperty("/sRiskWithOverdueActionsTileFilterTooltip", mState.sRiskWithOverdueActionsTileFilterTooltip);
			this._oViewModel.setProperty("/sRiskIssueWithOverdueActionsTileFilterTooltip", mState.sRiskIssueWithOverdueActionsTileFilterTooltip);
			this._oViewModel.setProperty("/ActivityOverdueTileFilterTooltip", mState.sActivityOverdueTileFilterTooltip);
			this._oViewModel.setProperty("/sRedAndYellowFindingTileFilterTooltip", mState.sRedAndYellowFindingTileFilterTooltip);

			this._oViewModel.setProperty("/bRedOrangeSSURiskFilterIconChanged", mState.bRedOrangeSSURiskFilterIconChanged);
			this._oViewModel.setProperty("/bRedOrangeBIRiskFilterIconChanged", mState.bRedOrangeBIRiskFilterIconChanged);
			this._oViewModel.setProperty("/bRiskWithOverdueActionsFilterIconChanged", mState.bRiskWithOverdueActionsFilterIconChanged);
			this._oViewModel.setProperty("/bRiskIssueWithOverdueActionsFilterIconChanged", mState.bRiskIssueWithOverdueActionsFilterIconChanged);
			this._oViewModel.setProperty("/bActivityOverdueFilterIconChanged", mState.bActivityOverdueFilterIconChanged);
			this._oViewModel.setProperty("/bRedAndYellowFindingFilterIconChanged", mState.bRedAndYellowFindingFilterIconChanged);

			this._oViewModel.setProperty("/bRedOrangeSSURiskFilterApplied", mState.bRedOrangeSSURiskFilterApplied);
			this._oViewModel.setProperty("/bRedOrangeBIRiskFilterApplied", mState.bRedOrangeBIRiskFilterApplied);
			this._oViewModel.setProperty("/bRiskWithOverdueActionsFilterApplied", mState.bRiskWithOverdueActionsFilterApplied);
			this._oViewModel.setProperty("/bRiskIssueWithOverdueActionsFilterApplied", mState.bRiskIssueWithOverdueActionsFilterApplied);
			this._oViewModel.setProperty("/bActivityOverdueFilterApplied", mState.bActivityOverdueFilterApplied);
			this._oViewModel.setProperty("/bRedAndYellowFindingFilterApplied", mState.bRedAndYellowFindingFilterApplied);

			this._oViewModel.setProperty("/bRedOrangeSSURiskTileVisible", mState.bRedOrangeSSURiskTileVisible);
			this._oViewModel.setProperty("/bRedOrangeBIRiskTileVisible", mState.bRedOrangeBIRiskTileVisible);
			this._oViewModel.setProperty("/bRiskWithOverdueActionsTileVisible", mState.bRiskWithOverdueActionsTileVisible);
			this._oViewModel.setProperty("/bRiskIssueWithOverdueActionsTileVisible", mState.bRiskIssueWithOverdueActionsTileVisible);
			this._oViewModel.setProperty("/bActivityOverdueTileVisible", mState.bActivityOverdueTileVisible);
			this._oViewModel.setProperty("/bRedAndYellowFindingTileVisible", mState.bRedAndYellowFindingTileVisible);

			this._oViewModel.setProperty("/aRedOrangeSSURiskFilters", this._generateAttentionFiltersFromHash(mState.aRedOrangeSSURiskFilters));
			this._oViewModel.setProperty("/aRedOrangeBIRiskFilters", this._generateAttentionFiltersFromHash(mState.aRedOrangeBIRiskFilters));
			this._oViewModel.setProperty("/aRiskWithOverdueActionsFilters", this._generateAttentionFiltersFromHash(mState.aRiskWithOverdueActionsFilters));
			this._oViewModel.setProperty("/aRiskIssueWithOverdueActionsFilters", this._generateAttentionFiltersFromHash(mState
				.aRiskIssueWithOverdueActionsFilters));
			this._oViewModel.setProperty("/aActivityOverdueFilters", this._generateAttentionFiltersFromHash(mState.aActivityOverdueFilters));
			this._oViewModel.setProperty("/aRedAndYellowFindingFilters", this._generateAttentionFiltersFromHash(mState.aRedAndYellowFindingFilters));

			for (let index = 0; index < this.oAllAttentionTileProps.length; index++) {
				if (this.getModel("viewModel").getProperty("/" + this.oAllAttentionTileProps[index].bVisibleProp) === "1") {
					this.oAllAttentionTileProps[index].loadData();
				}
			}

		}

	});


	return A2AMainController;

});