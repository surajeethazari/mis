sap.ui.define([
	"mis/common/controller/SharedController",
	"mis/common/routing/MISRouter",
	"sap/ui/model/json/JSONModel",
	"mis/common/popovers/Popovers",
	"mis/common/table/TableUtil",
	"mis/common/valuehelps/ValueHelps",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/textObject/formatter",
	"mis/common/textObject/RelatedObjectsUtil",
	"mis/common/util/MISDevice",
	"sap/base/Log",
	"mis/common/constants/constants",
	"mis/common/models/TextObjectUtil",
	"sap/m/Dialog",
	"sap/m/Button",
	"mis/common/controls/QuickEditViewSettingsDialog",
	"mis/common/controls/LevelList",
	"mis/common/controls/LevelListItem",
	"sap/ui/core/CustomData",
	"sap/m/MultiInput",
	"sap/m/Token",
	"mis/common/controls/TrmSearch",
	"mis/common/controls/textobject/valuehelps/ValueHelpTreeDialog",
	"mis/common/routing/RoutingState",
	"mis/common/util/DashboardFilterHandler",
	"mis/common/util/DashboardTileSettings",
	"mis/features/dashboards/dynamicEngine/chartSettings/MyAreaChartSettings",
	"sap/base/util/uid",
	"mis/common/controls/VizPopover",
], function(
	SharedController, MISRouter, JSONModel, Popovers, TableUtil, ValueHelps, ModelFilter, ModelFilterOperator,
	textObjectsFormatter, RelatedObjectsUtil, MISDevice, Log, constants, TextObjectUtil,
	Dialog, Button, QuickEditViewSettingsDialog, LevelList, LevelListItem, CustomData,
	MultiInput, Token, TrmSearch, ValueHelpTreeDialog, RoutingState, DashboardFilterHandler, DashboardTileSettings, ChartSettings, uid, VizPopover
) {
	"use strict";

	const _mValidSubTabKeys = {
		DEFAULT: "Dashboard",
		"Actions": [],
		"Links": [],
		"Approvals": [],
		"Risks": ["Risks", "RiskIssues", "TaskRisks"],
		"Meetings": [],
		"Access": ["AccessRoles", "AccessObjects"],
		"Assurance": ["Activities", "Findings"],
		"Dashboard": [],
		"LiveDashboard": []
	};

	return SharedController.extend("mis.features.myArea.MyArea", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_oTextObjectUtil: null,

		//helper for popovers
		_oPopovers: null,

		//helper class for table usage
		_oTableUtil: null,

		_formatter: textObjectsFormatter,

		_oNewLinkDialog: null,

		mRequestHandles: {},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		constructor: function() {
			SharedController.apply(this, arguments);
			this._oTextObjectUtil = new TextObjectUtil();
		},

		onInit: function() {
			this.aGlobalFilterProps = ["ChangedAt"];
			this.oAllTileProps = DashboardTileSettings.getTileSettingsForMyAreaDashboard({
				oThat: this
			});
			this.getView().addStyleClass("misMyAreaView");
			this.initialiseSAPFioriIcon();
			let oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			this._oViewModel = new JSONModel({
				sActionTileFilterTooltip: "",
				sTaskFromActionTileFilterTooltip: "",
				sRiskTileFilterTooltip: "",
				sRiskIssueTileFilterTooltip: "",
				sTaskRiskTileFilterTooltip: "",
				sAssuranceActivityTileFilterTooltip: "",
				sAssuranceFindingTileFilterTooltip: "",
				sAssuranceActionTileFilterTooltip: "",

				bGlobalFilterBtnPressed: false,
				aGlobalFilters: [],

				aActionFilters: [],
				bActionFilterApplied: "0",
				bActionFilterIconChanged: "0",
				bActionTileVisible: "1",

				aTaskFromActionFilters: [],
				bTaskFromActionFilterApplied: "0",
				bTaskFromActionFilterIconChanged: "0",
				bTaskFromActionTileVisible: "1",

				aRiskFilters: [],
				bRiskFilterApplied: "0",
				bRiskFilterIconChanged: "0",
				bRiskTileVisible: "1",

				aRiskIssueFilters: [],
				bRiskIssueFilterApplied: "0",
				bRiskIssueFilterIconChanged: "0",
				bRiskIssueTileVisible: "1",

				aTaskRiskFilters: [],
				bTaskRiskFilterApplied: "0",
				bTaskRiskFilterIconChanged: "0",
				bTaskRiskTileVisible: "1",

				aAssuranceActivityFilters: [],
				bAssuranceActivityFilterApplied: "0",
				bAssuranceActivityFilterIconChanged: "0",
				bAssuranceActivityTileVisible: "1",

				aAssuranceFindingFilters: [],
				bAssuranceFindingFilterApplied: "0",
				bAssuranceFindingFilterIconChanged: "0",
				bAssuranceFindingTileVisible: "1",

				aAssuranceActionFilters: [],
				bAssuranceActionFilterApplied: "0",
				bAssuranceActionFilterIconChanged: "0",
				bAssuranceActionTileVisible: "1",


				sSelectedView: "",
				sSelectedTabKey: "",
				sSelectedSubTabKey1: "",
				sSelectedSubTabKey2: "",
				sCountActions: "…",
				sCountApprovals: "…",
				sCountRisks: "…",
				sCountMeetings: "…",
				bActionTaskActiveOnlyFilter: true,
				bActionTaskActionsOnlyFilter: false,
				bShowMenuButton: true,
				bShowFocusTile: false,
				bRefreshable: false,
				focusTileTextObjects: [{
					text: oBundle.getText("riskTabTitle"),
					key: constants.TEXT_OBJECT_TYPES.RISK
				}, {
					text: oBundle.getText("generalExportRiskIssuesTabText"),
					key: constants.TEXT_OBJECT_TYPES.RISKISSUE
				}, {
					text: oBundle.getText("generalExportTaskRisksTabText"),
					key: constants.TEXT_OBJECT_TYPES.TRMRISK
				}, {
					text: oBundle.getText("indicatorIndFilterBarHeader"),
					key: constants.TEXT_OBJECT_TYPES.INDICATOR
				}, {
					text: oBundle.getText("riskActionsTabSubTitle"),
					key: constants.TEXT_OBJECT_TYPES.ACTION
				}, {
					text: oBundle.getText("riskAssuranceTabSubTitle"),
					key: constants.TEXT_OBJECT_TYPES.ACTIVITY
				}, {
					text: oBundle.getText("generalExportFindingTabText"),
					key: constants.TEXT_OBJECT_TYPES.FINDING
				}],
				aRiskTrends: [{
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
				}],
				sSelectedTextObject: constants.TEXT_OBJECT_TYPES.RISK
			});
			this.setModel(this._oViewModel, "viewModel");

			this._oActionsTable = this.byId("actionsTable");
			this._oLinksTable = this.byId("linksTable");
			this._oApprovalsTable = this.byId("approvalsTable");
			this._oRisksTable = this.byId("risksTable");
			this._oTaskRisksTable = this.byId("taskRisksTable");
			this._oRiskIssuesTable = this.byId("riskIssuesTable");
			this._oMeetingsTable = this.byId("meetingsTable");
			this._oAccessObjectsTable = this.byId("accessObjectsTable");
			this._oAccessRolesTable = this.byId("accessRolesTable");

			//Chart Tiles
			this._oActionTile = this.byId("idActionTile");
			this._oTaskFromActionTile = this.byId("idTaskFromActionTile");
			this._oRiskTile = this.byId("idRiskTile");
			this._oRiskIssueTile = this.byId("idRiskIssueTile");
			this._oTaskRiskTile = this.byId("idTaskRiskTile");
			this._oAssuranceActivityTile = this.byId("idAssuranceActivityTile");
			this._oAssuranceFindingTile = this.byId("idAssuranceFindingTile");
			this._oAssuranceActionTile = this.byId("idAssuranceActionTile");

			//Global filter button
			this._oGlobalFilterButton = this.byId("idGlobalFilter");

			// My Area Dashboard Graphs
			this._oActionGraph = this.byId("idActionChart");
			this._oTaskFromActionGraph = this.byId("idTaskFromActionChart");
			this._oRiskGraph = this.byId("idRiskChart");
			this._oRiskIssueGraph = this.byId("idRiskIssueChart");
			this._oTaskRiskGraph = this.byId("idTaskRiskChart");
			this._oAssuranceActivityGraph = this.byId("idAssuranceActivityChart");
			this._oAssuranceFindingGraph = this.byId("idAssuranceFindingChart");
			this._oAssuranceActionGraph = this.byId("idAssuranceActionChart");

			//Chart tile disable press event
			this.byId("myFocusTile").setPressEnabled(false);
			this.byId("meetingsTile").setPressEnabled(false);

			if (this.getRouter()) {
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_MY_AREA,
					this._onNavigatedToMyArea, this);
			}

			//add additional buttons to the header button overflow toolbar
			this._addAccessToolbarButtons(this._oAccessObjectsTable);
			this._addAccessToolbarButtons(this._oAccessRolesTable);

			this._addActionTaskToolbarButtons(this._oActionsTable);
		},

		onExit: function() {
			if (SharedController.prototype.onExit) {
				SharedController.prototype.onExit.apply(this, arguments);
			}
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_addActionTaskToolbarButtons: function(oTable) {
			let aAdditionalButtons = sap.ui.xmlfragment("mis.features.myArea.AdditionalActionTasksToolbarButtons",
				this);
			aAdditionalButtons.reverse().map(function(oButton) {
				oTable.getToolbar().insertContent(oButton, 3);
			});
		},

		_addAccessToolbarButtons: function(oTable) {
			let aAdditionalButtons = sap.ui.xmlfragment("mis.features.myArea.AdditionalAccessToolbarButtons", this);
			aAdditionalButtons.reverse().map(function(oButton) {
				oTable.getToolbar().insertContent(oButton, 3);
			});
		},

		_getExpandsForTaskTable: function() {
			return "TaskResponsibles,Links";
		},

		_getExpandsForActionTable: function() {
			return "RelatedRisks,RelatedRiskIssues,RelatedRiskTrm,RelatedFindings,Links,TaskResponsibles,ActionResponsibles";
		},

		_getExpandsForMeetingsTable: function() {
			return "Organizers,Owner";
		},

		_getExpandsForActivityTable: function() {
			return (
				"PersonResponsible,PersonOwner,Contributors,RiskCategories,ProcessAreas" +
				",RelatedFindings" +
				",RelatedRisks" +
				",RelatedRiskIssues,RelatedRiskTrm,Comments"
			);
		},

		_getExpandsForFindingTable: function() {
			return "PersonResponsibles,RelatedActions,RelatedActions/ObjLinkToAction,Comments";
		},

		_getTextObjectUtil: function() {
			return this._oTextObjectUtil;
		},

		_getExpandsRisksTable: function() {
			return "RiskOwner,RiskManagers,RelatedActions,RelatedActions/ObjLinkToAction,AccessCount";
		},

		_getExpandsForTaskRiskTable: function() {
			return "RiskManagers,RiskOwner,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,ShowOnMatrixChart,AccessCount";
		},

		_getExpandsAssActionTable: function() {
			return "PersonResponsibles,RelatedFindings,AccessCount";
		},

		_onNavigatedToMyArea: function(oEvent) {
			const oUserContextModel = this.getOwnerComponent().getModel("userContext");
			const bAuthApprovals = oUserContextModel.getProperty("/AuthEditReportDefinitions") === true;
			const oQuery = oEvent.getParameter("query");
			if (this._selectTab(oQuery)) {
				// _selectTab triggered a navigation event, do not bind tables now
				return;
			}

			const sTab = this._oViewModel.getProperty("/sSelectedTabKey");
			const sSubTab1 = this._oViewModel.getProperty("/sSelectedSubTabKey1");
			const sSubTab2 = this._oViewModel.getProperty("/sSelectedSubTabKey2");


			if (sap.ui.getCore().byId("filterActionTasks") || sSubTab1 == constants.ACTION_TASK_BUTTON.ACTIONS) {
				this._oViewModel.setProperty("/bActionTaskActionsQuickFilter", constants.ACTION_TASK_BUTTON.ACTIONS);
				sap.ui.getCore().byId("filterActionTasks").setSelectedKey(constants.ACTION_TASK_BUTTON.ACTIONS); // set default always to action
			}

			this.getView().setBusy(true);
			this.getView().setBusyIndicatorDelay(0);

			if (sTab !== constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD) {
				// Always fetch all counts
				this._fetchActionCount(this.getModel(), this._getCurrentUserID());
				this._fetchMeetingCount(this.getModel(), this._getCurrentUserID());
				this._fetchRisksCount(this.getModel(), this._getCurrentUserID());
				this._fetchRiskIssuesCount(this.getModel(), this._getCurrentUserID());
				this._fetchTaskRisksCount(this.getModel(), this._getCurrentUserID());
				this._fetchAssuranceActivityCount(this.getModel(), this._getCurrentUserID());
				this._fetchFindingCount(this.getModel(), this._getCurrentUserID());
				if (bAuthApprovals) {
					// Only fetch if the user has the right permissions
					this._fetchApprovalsCount(this.getModel());
				}
			}
			switch (sTab) {
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION:
					this._onSelectSubTab(sSubTab1, sSubTab2, bAuthApprovals);
					this.getView().setBusy(false);
					break;

				case constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD:
					//add logic to fetch chart data
					//this._fetchMeetingCount(this.getModel(), this._getCurrentUserID());
					//this.getView().getModel().setDeferredGroups(["group1", "group2"]);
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

					this._loadActionTileGraph();
					this._loadTaskFromActionTileGraph();
					this._loadRiskTileGraph();
					this._loadRiskIssueTileGraph();
					this._loadTaskRiskTileGraph();
					this._loadAssuranceActivityTileGraph();
					this._loadAssuranceFindingTileGraph();
					this._loadAssuranceActionTileGraph();

					this.loadMeetingTileData();
					this.loadRolesTileData();
					this.loadLinksTile();
					this.loadFavoritesTile();
					setTimeout(() => {
						this._oViewModel.setProperty("/bShowFocusTile", true);
						this.loadMyFocusTileData();
						this.getView().setBusy(false);
					}, 3000);

					break;

				case constants.ROUTING_ROUTE_NAMES.MY_AREA_PERSONALIZED_DASHBOARD:
					const oPersonalizedDashboard = this.byId("personalizedDashboard");
					oPersonalizedDashboard.setView(this.getView());
					oPersonalizedDashboard.setOwnerComponent(this.getOwnerComponent());
					oPersonalizedDashboard.setUserID(this._getCurrentUserID());
					oPersonalizedDashboard.setRouter(this.getRouter());
					setTimeout(function() {
						oPersonalizedDashboard._loadGraphicalData();
					}.bind(this), 10);
					break;
			}
		},

		_onSelectSubTab: function(sSubTab1, sSubTab2, bAuthApprovals) {
			switch (sSubTab1) {
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION:

					// this._oActionsTable.setEditMode(false);
					this._bindMyActionsTable(this._oActionsTable,
						"/ActionTaskExplorerSet",
						this._getExpandsForActionTable(),
						this._getCurrentUserID()
					);
					break;

				case constants.ROUTING_ROUTE_NAMES.MY_AREA_APPROVAL:
					if (bAuthApprovals) {
						// Only bind if the user has the right permissions
						this._oApprovalsTable.setEditMode(false);
						this._bindApprovalsTable();
					}
					break;

				case constants.ROUTING_ROUTE_NAMES.MY_AREA_MEETING:
					this._oMeetingsTable.setEditMode(false);
					this._bindMyMeetingsTable(this._oMeetingsTable,
						"/MeetingSet",
						this._getExpandsForMeetingsTable(),
						this._getCurrentUserID()
					);
					break;

				case constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK:
					if (sSubTab2 === constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK) {
						this._oRisksTable.setEditMode(false);
						this._bindMyRisksTable(this._oRisksTable,
							"/RiskSet",
							this._getExpandsRisksTable(),
							this._getCurrentUserID()
						);
					} else if (sSubTab2 === constants.ROUTING_ROUTE_NAMES.MY_AREA_RISKISSUE) {
						this._oRiskIssuesTable.setEditMode(false);
						this._bindMyRiskIssuesTable(this._oRiskIssuesTable,
							"/RiskIssueSet",
							this._getExpandsRisksTable(),
							this._getCurrentUserID()
						);
					} else if (sSubTab2 === constants.ROUTING_ROUTE_NAMES.MY_AREA_TASK_RISK) {
						this._oTaskRisksTable.setEditMode(false);
						this._bindMyTaskRisksTable(this._oTaskRisksTable,
							"/RiskTrmSet",
							this._getExpandsForTaskRiskTable(),
							this._getCurrentUserID()
						);
					}

					break;

				case constants.ROUTING_ROUTE_NAMES.MY_AREA_LINK:
					this._oLinksTable.setEditMode(false);
					this._bindMyLinksTable(this._oLinksTable, "/MyLinkSet");
					break;


				case constants.ROUTING_ROUTE_NAMES.MY_AREA_ACCESS:
					if (sSubTab2 === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACCESSOBJECT) {
						this._bindAccessObjectsTable();
					} else if (sSubTab2 === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACCESSROLE) {
						this._bindAccessRolesTable();
					}
					break;

				case constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCE:
					if (sSubTab2 === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTIVITY) {
						this._bindAssuranceActivities();
					} else if (sSubTab2 === constants.ROUTING_ROUTE_NAMES.MY_AREA_FINDING) {
						this._bindAssuranceFindings();
					}
					break;
			}

		},

		/**
		 * depending on the url parameters from routing either show the requested tab
		 * or select the first tab in case the parameter is not correct
		 * @param  {object} oQuery query object from routing
		 * @returns {bool} Returns true if it triggered a navigation
		 */
		_selectTab: function(oQuery) {
			//if the optional query contains tab check if the tab
			//is a valid key and if so then show the correct tab			
			if (oQuery && _mValidSubTabKeys[oQuery.tab]) {
				this._oViewModel.setProperty("/sSelectedSubTabKey2", "");
				if (oQuery.tab === constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD) {
					this._oViewModel.setProperty("/sSelectedTabKey", oQuery.tab);
					this._oViewModel.setProperty("/sSelectedSubTabKey1", "");
				} else if (oQuery.tab === constants.ROUTING_ROUTE_NAMES.MY_AREA_PERSONALIZED_DASHBOARD) {
					this._oViewModel.setProperty("/sSelectedTabKey", constants.ROUTING_ROUTE_NAMES.MY_AREA_PERSONALIZED_DASHBOARD);
					this._oViewModel.setProperty("/sSelectedSubTabKey1", "");
				} else {
					this._oViewModel.setProperty("/sSelectedTabKey", constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION);
					this._oViewModel.setProperty("/sSelectedSubTabKey1", oQuery.tab);
				}
				this._oViewModel.setProperty("/bForceShowAccessTab", false);
				this._oViewModel.setProperty("/bShowMenuButton", oQuery.tab === _mValidSubTabKeys.DEFAULT);
				if (oQuery.tab === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACCESS) {
					this._oViewModel.setProperty("/bForceShowAccessTab", true);
					MISDevice.showNotOptimizedErrorOnMobile();
				}

				if (oQuery.subTab && _mValidSubTabKeys[oQuery.tab] && _mValidSubTabKeys[oQuery.tab].indexOf(oQuery
						.subTab) > -1) {
					this._oViewModel.setProperty("/sSelectedSubTabKey2", oQuery.subTab);
				} else if (!oQuery.subTab && _mValidSubTabKeys[oQuery.tab].length === 0) {
					// Nothing to do					
				} else {
					this.getRouter().navToMyAreaTab(
						oQuery.tab,
						_mValidSubTabKeys[oQuery.tab] ? _mValidSubTabKeys[oQuery.tab][0] : undefined
					);
					return true;
				}
			} else {
				//not a valid tab key, trigger navigation to Overview
				this.getRouter().navToMyAreaTab(_mValidSubTabKeys["DEFAULT"]);
				return true;
			}

			return false;
		},

		_selectSubTabOne: function(sKey) {
			this.getRouter().navToMyAreaTab(sKey);
		},

		_selectSubTabTwo: function(sKey) {
			this.getRouter().navToMyAreaTab(this._oViewModel.getProperty("/sSelectedSubTabKey1"), sKey);
		},

		_fetchActionCount: function(oODataModel, sUserID) {
			let bActionTableActiveStatus = this._oViewModel.getProperty("/bActionTaskActiveOnlyFilter");
			this._oViewModel.setProperty("/sCountActions", "…");
			this._fetchCount(oODataModel, "/ActionTaskExplorerSet/$count", sUserID, function(sCount) {
				this._oViewModel.setProperty("/sCountActions", sCount);
			}.bind(this), bActionTableActiveStatus);
		},

		_fetchApprovalsCount: function(oODataModel, sUserID) {
			this._oViewModel.setProperty("/sCountApprovals", "…");
			let aFilters = this._getApprovalsFilters();
			this._fetchCountGeneric(aFilters, oODataModel, "/ReportDefinitionSet/$count", sUserID, function(sCount) {
				this._oViewModel.setProperty("/sCountApprovals", sCount);
			}.bind(this));
		},

		_fetchRisksCount: function(oODataModel, sUserID) {
			this._oViewModel.setProperty("/sCountRisks", "…");
			this._fetchCount(oODataModel, "/RiskSet/$count", sUserID, function(sCount) {
				this._oViewModel.setProperty("/sCountRisks", sCount);
			}.bind(this));
		},

		_fetchRiskIssuesCount: function(oODataModel, sUserID) {
			this._oViewModel.setProperty("/sCountRiskIssues", "…");
			this._fetchCount(oODataModel, "/RiskIssueSet/$count", sUserID, function(sCount) {
				this._oViewModel.setProperty("/sCountRiskIssues", sCount);
			}.bind(this));
		},

		_fetchTaskRisksCount: function(oODataModel, sUserID) {
			this._oViewModel.setProperty("/sCountTaskRisks", "…");
			this._fetchCount(oODataModel, "/RiskTrmSet/$count", sUserID, function(sCount) {
				this._oViewModel.setProperty("/sCountTaskRisks", sCount);
			}.bind(this));
		},


		_fetchMeetingCount: function(oODataModel, sUserID) {
			this._oViewModel.setProperty("/sCountMeetings", "…");
			this._fetchCount(oODataModel, "/MeetingSet/$count", sUserID, function(sCount) {
				this._oViewModel.setProperty("/sCountMeetings", sCount);
			}.bind(this));
		},
		//Fetch Finding set Count
		_fetchFindingCount: function(oDataModel, sUserID) {
			this._oViewModel.setProperty("/sCountFinding", '…');
			this._fetchCount(oDataModel, "/FindingSet/$count", sUserID, function(sCount) {
				this._oViewModel.setProperty("/sCountFinding", sCount);
			}.bind(this));
		},
		_fetchAssuranceActivityCount: function(oDataModel, sUserID) {
			this._oViewModel.setProperty("/sCountActivities", '…');
			this._fetchCount(oDataModel, "/ActivitySet/$count", sUserID, function(sCount) {
				this._oViewModel.setProperty("/sCountActivities", sCount);
			}.bind(this));
		},
		_fetchCount: function(oODataModel, sPath, sUserID, fnSetCount, bActionTableActiveStatus) {
			let aFilters = [];
			let oMISSolutionFilter = new ModelFilter({
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.PR)
				],
				and: false
			});
			aFilters.push(oMISSolutionFilter);
			if (bActionTableActiveStatus === true) {
				let oActiveOnlyFilter = new ModelFilter("IsActive", ModelFilterOperator.EQ, true);
				aFilters.push(oActiveOnlyFilter);
			}
			aFilters.push(new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA));
			if (typeof sUserID === "string" && !sPath.includes("Risk") && !sPath.includes("Activity")) {
				//set the current user as fixed filter
				aFilters.push(new ModelFilter("PersonResp", ModelFilterOperator.EQ, sUserID));
			} else if (sPath.includes("RiskTrm") || sPath.includes("Risk")) {
				aFilters.push(new ModelFilter("RiskManagerFilter", ModelFilterOperator.EQ, sUserID));
				aFilters.push(new ModelFilter("RiskOwnerFilter", ModelFilterOperator.EQ, sUserID));
			}

			this._fetchCountGeneric(aFilters, oODataModel, sPath, sUserID, fnSetCount);
		},

		// TODO: Replace separate $count call with attaching to change-event on the table binding, which will issue a count in any case and thus have the count in its length property
		_fetchCountGeneric: function(aFilters, oODataModel, sPath, sUserID, fnSetCount) {
			oODataModel.read(sPath, {
				filters: aFilters,
				success: function(sCount) {
					fnSetCount(sCount);
				},
				error: function(oError) {
					fnSetCount("--");
				}
			});
		},

		_getApprovalsFilters: function() {
			return [
				new ModelFilter("StatusID", ModelFilterOperator.EQ, constants.REPORT_DEFINITION_STATUS
					.TO_BE_APPROVED),
				new ModelFilter("StatusID", ModelFilterOperator.EQ, constants.REPORT_DEFINITION_STATUS.REJECTED)
			];
		},


		_bindAccessObjectsTable: function() {
			this._oAccessObjectsTable.bindRows({
				path: "/UserAuthObjectSet",
				filters: [
					new ModelFilter("UserID", ModelFilterOperator.EQ, this._getCurrentUserID())
				]
			});
		},

		_bindAccessRolesTable: function() {
			this._oAccessRolesTable.bindRows({
				path: "/UserRoleSet",
				filters: [
					new ModelFilter("UserID", ModelFilterOperator.EQ, this._getCurrentUserID())
				]
			});
		},

		_bindMyLinksTable: function(oTable, sPath) {

			oTable.bindItems({
				path: sPath
			});
		},


		_bindMyActionsTable: function(oTable, sPath, sExpands, sUserID) {

			let bActionTaskActiveOnlyFilter = this._oViewModel.getProperty("/bActionTaskActiveOnlyFilter");
			let bActionTaskQuickFilter = this._oViewModel.getProperty("/bActionTaskActionsQuickFilter");

			let aFilters = [];

			if (bActionTaskActiveOnlyFilter === true) {
				let oActiveOnlyFilter = new ModelFilter("IsActive", ModelFilterOperator.EQ, true);
				aFilters.push(oActiveOnlyFilter);
			}

			//For first time load and when switched between segment

			if (bActionTaskQuickFilter === constants.ACTION_TASK_BUTTON.ACTIONS || bActionTaskQuickFilter === undefined) {
				let oActionOnlyFilter = new ModelFilter("IsAction", ModelFilterOperator.EQ, true);
				aFilters.push(oActionOnlyFilter);
			} else if (bActionTaskQuickFilter === constants.ACTION_TASK_BUTTON.TASKS) {
				let oActionOnlyFilter = new ModelFilter("IsAction", ModelFilterOperator.EQ, false);
				aFilters.push(oActionOnlyFilter);
			}

			aFilters.push(new ModelFilter("PersonResp", ModelFilterOperator.EQ, sUserID));

			let oMISSolutionFilter = new ModelFilter({
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.PR)
				],
				and: false
			});
			aFilters.push(oMISSolutionFilter);

			aFilters.push(new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA));

			let oCombinedFilters = new ModelFilter({
				filters: aFilters,
				and: true
			});

			oTable.bindItems({
				path: sPath,
				filters: [oCombinedFilters],
				parameters: {
					expand: sExpands
				}
			});
			//Loading of tab count as there is a change in the binding
			this._fetchActionCount(this.getModel(), this._getCurrentUserID());
		},

		_bindMyMeetingsTable: function(oTable, sPath, sExpands, sUserID) {
			let aFilters = this.getFiltersForMeetings(sUserID);

			oTable.bindItems({
				path: sPath,
				filters: aFilters,
				parameters: {
					expand: sExpands
				}
			});
		},

		_bindApprovalsTable: function() {
			this._oApprovalsTable.bindItems({
				path: "/ReportDefinitionSet",
				filters: this._getApprovalsFilters()
			});
		},

		_bindMyTaskRisksTable: function(oTable, sPath, sExpands, sUserID) {
			let aFilters = [];

			aFilters.push(new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA));
			aFilters.push(new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A));

			//set the current user as fixed filter
			aFilters.push(new ModelFilter("RiskManagerFilter", ModelFilterOperator.EQ, sUserID));
			aFilters.push(new ModelFilter("RiskOwnerFilter", ModelFilterOperator.EQ, sUserID));

			oTable.bindItems({
				path: sPath,
				filters: aFilters,
				parameters: {
					expand: sExpands
				}
			});
		},


		_bindMyRisksTable: function(oTable, sPath, sExpands, sUserID) {
			let aFilters = [];

			aFilters.push(new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA));
			aFilters.push(new ModelFilter({
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS
						.A2A),
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.PR)
				],
				and: false
			}));

			//set the current user as fixed filter
			aFilters.push(new ModelFilter("RiskManagerFilter", ModelFilterOperator.EQ, sUserID));
			aFilters.push(new ModelFilter("RiskOwnerFilter", ModelFilterOperator.EQ, sUserID));
			/*aFilters.push(new ModelFilter({
				filters: [
					new ModelFilter("RiskManagerFilter", ModelFilterOperator.EQ, sUserID),
					new ModelFilter("RiskOwnerFilter", ModelFilterOperator.EQ, sUserID)
				],
				and: false
			}));*/

			oTable.bindItems({
				path: sPath,
				filters: aFilters,
				parameters: {
					expand: sExpands
				}
			});
		},

		_bindMyRiskIssuesTable: function(oTable, sPath, sExpands, sUserID) {
			let aFilters = [];

			aFilters.push(new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA));
			aFilters.push(new ModelFilter({
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS
						.A2A),
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.PR)
				],
				and: false
			}));

			//set the current user as fixed filter
			aFilters.push(new ModelFilter("RiskManagerFilter", ModelFilterOperator.EQ, sUserID));
			aFilters.push(new ModelFilter("RiskOwnerFilter", ModelFilterOperator.EQ, sUserID));
			/*aFilters.push(new ModelFilter({
				filters: [
					new ModelFilter("RiskManagerFilter", ModelFilterOperator.EQ, sUserID),
					new ModelFilter("RiskOwnerFilter", ModelFilterOperator.EQ, sUserID)
				],
				and: false
			}));*/

			oTable.bindItems({
				path: sPath,
				filters: aFilters,
				parameters: {
					expand: sExpands
				}
			});
		},

		_bindAssuranceActivities: function() {
			const oTable = this.byId("assuranceActivitiesTable");
			oTable.bindItems({
				path: "/ActivitySet",
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA)
				],
				parameters: {
					expand: this._getExpandsForActivityTable()
				}
			});
		},

		_bindAssuranceFindings: function() {
			const oTable = this.byId("assuranceFindingsTable");
			oTable.bindItems({
				path: "/FindingSet",
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA)
				],
				parameters: {
					expand: this._getExpandsForFindingTable()
				}
			});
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

		_rereadActionObject: function(oModel, sPath, oButton, res) {
			oModel.read(sPath, {
				success: function(count) {
					res(count);

				}
			});
		},

		/*
			we dont have the myArea context and the userID context for the backend.
			instead we filter down the EntitySet to the one specific text object.
		*/
		_rereadTextObject: function(oModel, sPath, sExpands, oTextObject) {
			let aFilters = [];
			aFilters.push(new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, oTextObject.MISSolutionID));
			aFilters.push(new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA));
			aFilters.push(new ModelFilter("ID", ModelFilterOperator.EQ, oTextObject.ID));

			if (sPath.includes("Risk")) {
				aFilters.push(new ModelFilter("RiskManagerFilter", ModelFilterOperator.EQ, this._getCurrentUserID()));
			} else if (!sPath.includes("ActivitySet")) {
				aFilters.push(new ModelFilter("PersonResp", ModelFilterOperator.EQ, this._getCurrentUserID()));
			}

			oModel.read(sPath, {
				filters: aFilters,
				urlParameters: {
					"$expand": sExpands
				}
			});
		},

		_selectOrgUnit: function(aMISSolutionIDs, sAuthFieldToCheckInOrgUnit) {
			return new Promise(function(fnResolve, fnReject) {
				let onOrgUnitSelected = function(oController, mSelectedOrgUnit, sSelectedSolutionID) {
					if (mSelectedOrgUnit.OrgID) {
						fnResolve({
							sOrgUnitId: mSelectedOrgUnit.OrgID,
							sSolutionID: sSelectedSolutionID
						});
					} else {
						fnReject();
					}
					oController.closeDialog();
				};

				let bStartWithFavorites = true;
				if (aMISSolutionIDs && aMISSolutionIDs.length > 0) {
					new ValueHelps(this._oViewModel).selectSolutionAndOrgUnit(
						this.getView(),
						this.getOwnerComponent().getContentDensityClass(),
						aMISSolutionIDs,
						undefined, // No preselected solution
						undefined, // No preselected org unit in org hierarchy
						constants.PERIODS.CURRENT_ID,
						bStartWithFavorites,
						onOrgUnitSelected,
						null, // No solution change handler
						sAuthFieldToCheckInOrgUnit
					);
				} else {
					new ValueHelps(this._oViewModel).selectOrgUnit(
						this.getView(),
						this.getOwnerComponent().getContentDensityClass(),
						constants.MIS_SOLUTIONS.A2A,
						undefined, // No preselected org unit in org hierarchy
						constants.PERIODS.CURRENT_ID,
						bStartWithFavorites,
						onOrgUnitSelected,
						sAuthFieldToCheckInOrgUnit
					);
				}
			}.bind(this));
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterLink: function(sMISSolutionID, sObjID) {
			return this.getRouter().urlForIndicatorVariantDetail(sObjID, sMISSolutionID, constants.PERIODS.FUTURE_ID);
		},

		_formatterUrlForAction: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID);
		},

		_formatterUrlForActionTask: function(sActionID, sID, sMISSolutionID, sPeriodID, bIsAction) {
			let sTextObjectID = bIsAction ? sID : sActionID;
			return this.getRouter().urlForActionInMISSolution(sTextObjectID, sMISSolutionID, sPeriodID);
		},

		_formatterUrlForReportDefinition: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForReportDefinition(sID);
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onActionTaskQuickFilterPressed: function(oEvent) {

			let sSelectedKey = constants.ACTION_TASK_BUTTON.ACTIONS; // defaulted to ALL "A";

			if (oEvent === undefined) {
				sSelectedKey = this.getView().byId("filterActionTasks").getSelectedKey();
			} else {
				if (oEvent.getParameter("id") === "filterActionTasks") {
					sSelectedKey = oEvent.getParameter("item").getKey();
				}
			}
			if (oEvent.getParameter("id") !== "filterActionTasks") {
				sSelectedKey = this._oViewModel.getProperty("/bActionTaskActionsQuickFilter");
			}
			this._oViewModel.setProperty("/bActionTaskActionsQuickFilter", sSelectedKey);

			this._bindMyActionsTable(this._oActionsTable,
				"/ActionTaskExplorerSet",
				this._getExpandsForActionTable(),
				this._getCurrentUserID()
			);
		},

		onShowTaskExternalLinks: function(oEvent) {
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();

			let oTextObject = oButton.getBindingContext().getObject();
			let oModel = this.getModel();
			let sExpands = this._getExpandsForTaskTable();

			//TODO ChangeProperties are missing in backend

			this._getPopovers().showExternalLinks(oButton, sPath + "/Links",
				oTextObject.ChangeProperties.CanEdit,
				oTextObject.ChangeProperties.AuthEdit,
				function onAfterCountChange() {
					this._rereadTextObject(oModel, "/ActionTaskExplorerSet", sExpands, oTextObject);
				}.bind(this)
			);
		},

		onSubTabOneSelect: function(oEvent) {
			this._selectSubTabOne(oEvent.getParameter("key"));
		},

		onSubTabTwoSelect: function(oEvent) {
			this._selectSubTabTwo(oEvent.getParameter("key"));
		},

		/*
			Called from Start Meeting button in Meetings table
		 */
		onStartMeetingPressed: function(oEvent) {
			var oCtx = oEvent.getSource().getBindingContext();
			this.getOwnerComponent().startMeeting(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"));
		},

		_onOpenDocumentLink: function(oEvent) {
			let oDocumentLink = oEvent.getSource().getBindingContext().getObject();
			let oWindow = window.open(oDocumentLink.Link, "_blank");
			oWindow.focus();
		},

		onOpenRoleDescriptions: function(oEvent) {
			this._onOpenDocumentLink(oEvent);
		},

		onOpenAccessIT: function(oEvent) {
			this._onOpenDocumentLink(oEvent);
		},

		/*
			Filter for Responsible
		 */
		onResponsibleValueHelp: function(oEvent) {
			let oModel = this.getOwnerComponent().getModel();
			let oInput = oEvent.getSource();
			this._getTableUtil().showResponsibleValueHelp(oModel, oInput);
		},

		/*
			Filter for Meetings
		 */
		onOwnerValueHelp: function(oEvent) {
			let oModel = this.getOwnerComponent().getModel();
			let oInput = oEvent.getSource();
			this._getTableUtil().showResponsibleValueHelp(oModel, oInput);
		},

		/*
			Filter for Meetings
		 */
		onOrganizerValueHelp: function(oEvent) {
			let oModel = this.getOwnerComponent().getModel();
			let oInput = oEvent.getSource();
			this._getTableUtil().showResponsibleValueHelp(oModel, oInput);
		},

		/*
			Called from New button above Meetings table
		 */
		onCreateMeeting: async function(oEvent) {
			let sPeriodId = constants.PERIODS.CURRENT_ID;
			let sMyAreaViewType = this._oViewModel.getProperty("/sSelectedTabKey");
			this._selectOrgUnit([constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR], constants.ORGUNIT_AUTH_FIELDS
				.AUTH_EDIT_MEETINGS).then(
				async function(oResult) {
					let sOrgUnitId = oResult.sOrgUnitId;
					let sSolutionId = oResult.sSolutionID;
					let oComponent = this.getOwnerComponent();
					if (oComponent.isMeetingActive()) {
						// In place:
						this.getRouter().navToNewMeeting(sSolutionId, sPeriodId, sOrgUnitId);
					} else {
						// In dialog:
						await oComponent.getTextObjectDialogHelper().createMeeting(
							sSolutionId, sOrgUnitId, sPeriodId
						);
						if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD) {
							//this._fetchMeetingCount(this.getModel(), this._getCurrentUserID());
							this.loadMeetingTileData();
						} else if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION) {
							this._fetchMeetingCount(this.getModel(), this._getCurrentUserID());
							this._oMeetingsTable.getBinding("items").refresh(true);
						}
					}
				}.bind(this));
		},

		onTaskItemPress: function(oEvent) {
			const oCtx = oEvent.getSource().getBindingContext();
			this._navToAction(oCtx, oCtx.getProperty("ActionID"));
		},

		onActionTaskItemPress: function(oEvent) {
			const oCtx = oEvent.getSource().getBindingContext();
			let sTextObjectID = oCtx.getProperty("IsAction") ?
				oCtx.getProperty("ID") :
				oCtx.getProperty("ActionID");

			this._navToAction(oCtx, sTextObjectID);
		},

		onLinkItemPress: function(oEvent) {
			let sTextObjectID = oEvent.getSource().getBindingContext().getProperty("Link");
			//	this._navToAction(oEvent, sTextObjectID);
			window.open(sTextObjectID);
		},

		_navToAction: function(oCtx, sTextObjectID) {
			this.getRouter().navToAction(oCtx.getProperty("MISSolutionID"), sTextObjectID, false, oCtx.getProperty(
				"PeriodID"));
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

		onFindingActivityItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToActivity(
				oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ActivityInfo/ID"), false, oCtx.getProperty("PeriodID")
			);
		},

		onCreateNewActivity: async function(oEvent) {
			const oComponent = this.getOwnerComponent();
			let sMyAreaViewType = this._oViewModel.getProperty("/sSelectedTabKey");
			this._selectOrgUnit(
				[constants.MIS_SOLUTIONS.A2A],
				constants.ORGUNIT_AUTH_FIELDS.AUTH_EDIT_ACTIONS
			).then(async function(oResult) {
				if (oComponent.isMeetingActive()) {
					// In place:
					this.getRouter().navToNewActivity(constants.MIS_SOLUTIONS.A2A, oResult.sOrgUnitId, constants.PERIODS.CURRENT_ID);
				} else {
					// In dialog:
					await oComponent.getTextObjectDialogHelper().createActivity(
						constants.MIS_SOLUTIONS.A2A,
						oResult.sOrgUnitId,
						constants.PERIODS.CURRENT_ID
					);
					if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD) {
						this._loadAssuranceFindingTileGraph();
						this._loadAssuranceActivityTileGraph();
					} else if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION) {
						this._fetchAssuranceActivityCount(this.getModel(), this._getCurrentUserID());
						this._fetchFindingCount(this.getModel(), this._getCurrentUserID());
						this.byId("assuranceActivitiesTable").getBinding("items").refresh(true);
					}
				}
			}.bind(this));
		},

		getMyAssuranceFindingTileData: function() {
			var oTile = this.getView().byId("idMyAssurancFindingsTile");
			var oModel = this.getOwnerComponent().getModel();
			let aFilters = [];
			aFilters.push(new ModelFilter("TileName", ModelFilterOperator.EQ, 'MYFINDING'));
			aFilters.push(new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A));
			aFilters.push(new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA));
			let oCombinedFilters = new ModelFilter({
				filters: aFilters,
				and: true
			});
			oModel.read("/TileCountSet", {
				filters: [oCombinedFilters],
				success: function(odata) {
					odata.results.forEach(function(item, index) {
						item.NotificationName = item.NotificationName === "Start" ? "Started" : item.NotificationName;
					});
					oTile.setModel(new JSONModel(odata.results));
				},
				error: function(oError) {

				}
			});
		},

		onCreateNewAction: async function(oEvent) {
			let sPeriodId = constants.PERIODS.CURRENT_ID;
			let sMyAreaViewType = this._oViewModel.getProperty("/sSelectedTabKey");
			this._selectOrgUnit([constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR], constants.ORGUNIT_AUTH_FIELDS
				.AUTH_EDIT_ACTIONS).then(
				async function(oResult) {
					let sOrgUnitId = oResult.sOrgUnitId;
					let sSolutionId = oResult.sSolutionID;
					let oComponent = this.getOwnerComponent();
					if (oComponent.isMeetingActive()) {
						// In place:
						this.getRouter().navToNewAction(sSolutionId, sPeriodId, sOrgUnitId);
					} else {
						// In dialog:
						await oComponent.getTextObjectDialogHelper().createAction(
							sSolutionId,
							sOrgUnitId,
							sPeriodId
						);
						if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD) {
							this._loadActionTileGraph();
							this._loadTaskFromActionTileGraph();
						} else if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION) {
							this._fetchActionCount(this.getModel(), this._getCurrentUserID());
							this._oActionsTable.getBinding("items").refresh(true);
						}
						if (this.oTitlePopover) {
							let aFilters = this.getFillters("IsAction", true, true);
							let oCombinedFilters = new ModelFilter({
								filters: aFilters,
								and: true
							});
							this.getHeaderPopoverData(this.oTitlePopover, "/ActionTaskExplorerSet", oCombinedFilters);
						}
					}
				}.bind(this));
		},

		onMeetingItemPress: function(oEvent) {
			const oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToMeeting(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onApprovalItemPress: function(oEvent) {
			let oReportDefinition = oEvent.getSource().getBindingContext().getObject();
			this.getRouter().navToReportDefinition(oReportDefinition.ID);
		},

		/**
		 * the user clicked on one of the 2nd level tabs.
		 * trigger navigation to this tab.
		 */
		onTabSelect: function() {
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			this.getRouter().navToMyAreaTab(sTabKey);
		},

		onSelectOrgUnitValueHelp: function(oEvent) {
			let oInput = oEvent.getSource();

			new ValueHelps(this._oViewModel).selectSolutionAndOrgUnit(
				this.getView(),
				this.getOwnerComponent().getContentDensityClass(),
				[constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR],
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

		onShowRelatedRisksFromAction: function(oEvent) {
			let oButton = oEvent.getSource();
			let oTextObject = oButton.getBindingContext().getObject();
			let sPath = "/ActionSet(ID=guid'" + oTextObject.ID + "',MISSolutionID='" + oTextObject
				.MISSolutionID +
				"',PeriodID='" + oTextObject.PeriodID + "',SharedOrgID='" + oTextObject.SharedOrgID + "')";
			let oModel = this.getModel();
			let oValueHelps = new ValueHelps(oModel);
			const fnRefresh = () => {
				Promise.all([
					new Promise((resolve, reject) => {
						this._rereadActionObject(oModel, oButton.getBindingContext().getPath() +
							"/RelatedRisks/$count",
							oButton, resolve);
					}),
					new Promise((resolve, reject) => {
						this._rereadActionObject(oModel, oButton.getBindingContext().getPath() +
							"/RelatedRiskIssues/$count",
							oButton, resolve);
					}),
					new Promise((resolve, reject) => {
						this._rereadActionObject(oModel, oButton.getBindingContext().getPath() +
							"/RelatedRiskTrm/$count",
							oButton, resolve);
					})
				]).then(function(data) {
					let count = 0;
					data.forEach(function(eachCount) {
						count = count + parseInt(eachCount);
					});
					setTimeout(() => {
						oButton.setText(count === 0 ? "" : count);
					}, 0);
				});
			};

			this._getTableUtil().onShowRelatedRisks(oTextObject.MISSolutionID, oModel, this._getPopovers(), oButton,
				sPath, "RelatedRisks,RelatedRiskIssues,RelatedRiskTrm",
				oTextObject.ChangeProperties.CanEdit,
				oTextObject.ChangeProperties.AuthEdit,
				function onAddPressed(sType) {
					let sOrgUnitID = oTextObject.OrgID;
					oValueHelps.selectTextObject(this.getView(), oTextObject, this.getOwnerComponent()
						.getContentDensityClass(), oTextObject.MISSolutionID,
						sOrgUnitID, oTextObject.PeriodID, false, constants.LINKING_ORIGIN_AREAS.ACTION, sType,
						function onObjectSelected(mSelectedObjects) {
							RelatedObjectsUtil.createRelations(oModel, sPath, mSelectedObjects, function() {
								fnRefresh();
							}.bind(this));
						}.bind(this), true
					);
				}.bind(this), fnRefresh);
		},

		onShowRelatedRisksFromActivity: function(oEvent) {
			let oButton = oEvent.getSource();
			let oTextObject = oButton.getBindingContext().getObject();
			let sPath = oButton.getBindingContext().getPath();
			let oModel = this.getModel();
			let oValueHelps = new ValueHelps(oModel);
			let sExpands = this._getExpandsForActivityTable();

			this._getTableUtil().onShowRelatedRisks(oTextObject.MISSolutionID, oModel, this._getPopovers(), oButton,
				sPath, sExpands,
				oTextObject.ChangeProperties.CanEdit,
				oTextObject.ChangeProperties.AuthEdit,
				function onAddPressed(sType) {
					let sOrgUnitID = oTextObject.OrgID;
					oValueHelps.selectTextObject(this.getView(), oTextObject, this.getOwnerComponent()
						.getContentDensityClass(), oTextObject.MISSolutionID,
						sOrgUnitID, oTextObject.PeriodID, false, constants.LINKING_ORIGIN_AREAS.ACTIVITY, sType,
						function onObjectSelected(mSelectedObjects) {
							RelatedObjectsUtil.createRelations(oModel, sPath, mSelectedObjects, function() {
								this._rereadTextObject(oModel, "/ActivitySet", sExpands,
									oTextObject, oButton);
							}.bind(this));
						}.bind(this), true
					);
				}.bind(this));
		},

		onShowRelatedFindingsForActivities: function(oEvent) {
			const oButton = oEvent.getSource();
			const sPath = oButton.getBindingContext().getPath();
			const mTextObject = oButton.getBindingContext().getObject();
			const oModel = this.getModel();
			const sExpands = this._getExpandsForActivityTable();
			this.getOwnerComponent().getModel("textObjectOptions").setProperty("/mOptions", {
				sPath: sPath,
				oButton: oButton,
				sExpand: "PersonResponsible,PersonOwner,RiskCategories,ProcessAreas,RelatedRisks,RelatedRiskTrm,ExternalAssuranceProviders,RelatedRiskIssues,RelatedFindings,Comments"
			});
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


			const fnOrgSelected = async (oController, mSelectedOrgUnit) => {
				oController.closeDialog();
				await this.getOwnerComponent().getTextObjectDialogHelper().createRelatedTextobject(constants.TEXT_OBJECT_TYPES.FINDING, {
					solutionID: mSelectedOrgUnit.MISSolutionID || mTextObject.MISSolutionID,
					periodID: mSelectedOrgUnit.PeriodID || mTextObject.PeriodID,
					orgUnitID: mSelectedOrgUnit.OrgID || mTextObject.OrgID,
					relation: {
						object: mTextObject,
						path: "RelatedActivities"
					},
					defaultFA: this._oViewModel.getProperty("/AssuranceFA"),
					defaultRC: this._oViewModel.getProperty("/AssuranceRC"),
					defaultAccess: this._oViewModel.getProperty("/AssuranceAccess"),
					defaultAccessTitle: this._oViewModel.getProperty("/AssuranceAccessTitle")
				});
				this._rereadTextObject(oModel, sPath, sExpands, mTextObject);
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
				showAddRelated: false,
				showRemoveRelated: false,

				onNewPressed: fnCreate,
				onAfterChange: fnRefresh,
				onAddPressed: false,
				onAfterClose: false
			});
		},

		onCreateRelated: function(sType, oContext, vAuthorityCheck, oButton, sRelatedProperty) {
			const oTextObjectDialogHelper = this.getOwnerComponent().getTextObjectDialogHelper();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = oContext.getModel();
			let sExpands = this._getExpandsForFindingTable();

			if (sRelatedProperty === "RelatedRisks" || sRelatedProperty === "RelatedRiskIssues" || sRelatedProperty === "RelatedRiskTrm") {
				sExpands = this._getExpandsRisksTable();
			}

			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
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
						path: sRelatedProperty
					}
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

		onAddRelatedFinding: function(sType, sOriginArea, oContext, oButton) {
			const mTextObject = oContext.getObject();
			const sPath = "/ActionSet(ID=guid'" + mTextObject.ID + "',MISSolutionID='" + mTextObject
				.MISSolutionID +
				"',PeriodID='" + mTextObject.PeriodID + "',SharedOrgID='" + mTextObject.SharedOrgID + "')";
			const oModel = this.getModel();
			const fnRefresh = () => {
				oModel.read(oContext.getPath() + "/RelatedFindings/$count", {
					success: (count) => {
						setTimeout(() => {
							oButton.setText(count);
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

		onAddRelated: function(sType, sOriginArea, oContext, oButton, oExpands) {
			const mTextObject = oContext.getObject();
			const sPath = oContext.getPath();
			const oModel = this.getModel();
			let sExpands = this._getExpandsForFindingTable();
			if (sOriginArea === "LINKING_A") {
				sExpands = oExpands;
			} else if (sOriginArea === constants.LINKING_ORIGIN_AREAS.RISK || sOriginArea === constants.LINKING_ORIGIN_AREAS.RISKISSUE || sOriginArea ===
				constants.LINKING_ORIGIN_AREAS.TRM) {
				sExpands = this._getExpandsRisksTable();
			}
			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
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

				onAddPressed: this.onAddRelated.bind(this, constants.TEXT_OBJECT_TYPES.ACTION, constants.LINKING_ORIGIN_AREAS.FINDING, oContext,
					oButton),
				onNewPressed: this.onCreateRelated.bind(this, constants.TEXT_OBJECT_TYPES.ACTION, oContext, false, oButton, "RelatedFindings"),
				onAfterChange: fnRefresh,
				onAfterClose: false
			});
		},

		onShowRelatedFindingsForActions: function(oEvent) {

			let oButton = oEvent.getSource();
			let oContext = oButton.getBindingContext();
			let mTextObject = oContext.getObject();
			let sPath = "/ActionSet(ID=guid'" + mTextObject.ID + "',MISSolutionID='" + mTextObject
				.MISSolutionID +
				"',PeriodID='" + mTextObject.PeriodID + "',SharedOrgID='" + mTextObject.SharedOrgID + "')";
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
				this._rereadTextObject(oModel, sPath, sExpands, mTextObject);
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
				oModel.read(oContext.getPath() + "/RelatedFindings/$count", {
					success: (count) => {
						setTimeout(() => {
							oButton.setText(count === 0 ? "" : count);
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
				showAddRelated: true,
				canAddRelated: true,
				showRemoveRelated: false,

				onNewPressed: fnCreate,
				onAfterChange: fnRefresh,
				onAddPressed: this.onAddRelatedFinding.bind(
					this, constants.TEXT_OBJECT_TYPES.FINDING, constants.LINKING_ORIGIN_AREAS.ACTION, oContext, oButton
				),
				onAfterClose: false
			});
		},

		onShowRelatedStrategicObjectives: function(oEvent) {
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			let oTextObject = oButton.getBindingContext().getObject();
			let oModel = this.getModel();
			let sExpands = this._getExpandsForActionTable();
			let oValueHelps = new ValueHelps(oModel);
			this._getTableUtil().onShowRelatedStrategicObjectives(oModel, this._getPopovers(), oButton, sPath, sExpands,
				oTextObject.ChangeProperties.CanEdit,
				oTextObject.ChangeProperties.AuthEdit,
				function onAddPressed() {
					let sOrgUnitID = oTextObject.OrgID;
					let sOriginArea = constants.LINKING_ORIGIN_AREAS.ACTION;
					oValueHelps.selectTextObject(this.getView(), oTextObject, this.getOwnerComponent()
						.getContentDensityClass(), oTextObject.MISSolutionID,
						sOrgUnitID, oTextObject.PeriodID, false, sOriginArea, constants.TEXT_OBJECT_TYPES
						.STRATEGIC_OBJECTIVE,
						function onObjectSelected(mSelectedObjects) {
							RelatedObjectsUtil.createRelations(oModel, sPath, mSelectedObjects, function() {
								this._rereadTextObject(oModel, "/ActionTaskExplorerSet", sExpands,
									oTextObject);
							}.bind(this));
						}.bind(this)
					);
				}.bind(this)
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
		onShowCommentsForActivities: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			this.getView().setBindingContext(oButton.getBindingContext());
			let bAllowEdit = mTextObject.ChangeProperties.CanEditComment;
			let sCreateCommentPath = oContext.getPath() + "/Comments";

			this.getView().setBindingContext(oButton.getBindingContext());

			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": "PersonResponsible,PersonOwner,RiskCategories,ProcessAreas,RelatedRisks,ExternalAssuranceProviders,RelatedRiskIssues,RelatedFindings,Comments"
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
						mTextObject.MISSolutionID,
						mTextObject.SharedOrgID,
						mTextObject.PeriodID,
						/* onAfterCloseDialog: */
						fnRefresh
					);
				}.bind(this),
				function onCommentSelected(oComment) {
					let oPromise = this.getOwnerComponent().getTextObjectDialogHelper().showComment(
						mTextObject.MISSolutionID, mTextObject.SharedOrgID, oComment.ID, oComment.PeriodID, null, false, false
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

		onShowCommentsForFindings: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			this.getView().setBindingContext(oButton.getBindingContext());
			let bAllowEdit = mTextObject.ChangeProperties.CanEditComment;
			let sCreateCommentPath = oContext.getPath() + "/Comments";
			let oMISSolutionID = mTextObject.MISSolutionID;
			let oOrgID = mTextObject.OrgID;
			let oPeriodID = mTextObject.PeriodID;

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
						mTextObject.MISSolutionID,
						mTextObject.SharedOrgID,
						mTextObject.PeriodID,
						/* onAfterCloseDialog: */
						fnRefresh
					);
				}.bind(this),
				function onCommentSelected(oComment) {
					let oPromise = this.getOwnerComponent().getTextObjectDialogHelper().showComment(
						mTextObject.MISSolutionID, mTextObject.SharedOrgID, oComment.ID, oComment.PeriodID, null, false, false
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

		onAccessObjectTitlePressed: function(oEvent) {
			const oObject = oEvent.getSource().getBindingContext().getObject();
			const sObjectType = oObject.ObjectType;
			const oLink = oEvent.getSource();
			const sPath = oLink.getBindingContext().getPath();
			const oModel = this.getModel();
			const oDialogHelper = this.getOwnerComponent().getTextObjectDialogHelper();

			let oOnDialogClosed = null;

			if (sObjectType === constants.TEXT_OBJECT_TYPES.ACTION) {
				oOnDialogClosed = oDialogHelper.showAction(oObject.MISSolutionID, oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.RISK) {
				oOnDialogClosed = oDialogHelper.showRisk(oObject.MISSolutionID, oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.RISKISSUE) {
				oOnDialogClosed = oDialogHelper.showRiskIssue(oObject.MISSolutionID, oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE) {
				oOnDialogClosed = oDialogHelper.showStrategicObjective(oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.WEEKLYREPORT) {
				oOnDialogClosed = oDialogHelper.showWeeklyReport(oObject.MISSolutionID, oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.COMMENT) {
				oOnDialogClosed = oDialogHelper.showComment(oObject.MISSolutionID, oObject.OrgID, oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.INDICATOR) {
				oOnDialogClosed = oDialogHelper.showIndicatorVariantDetail(oObject.MISSolutionID, oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.MEETING) {
				oOnDialogClosed = oDialogHelper.showMeeting(oObject.MISSolutionID, oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.ACTIVITY) {
				oOnDialogClosed = oDialogHelper.showActivity(oObject.MISSolutionID, oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.FINDING) {
				oOnDialogClosed = oDialogHelper.showFinding(oObject.MISSolutionID, oObject.ID, oObject.PeriodID);
			}

			if (oOnDialogClosed) {
				oOnDialogClosed.then(function() {
					oModel.read(sPath, {});
				});
			}

		},

		refreshCounts: function(oModel, aRefreshCommands, sPath) {
			this._getTextObjectUtil().executeRefreshCommands(oModel, this._oViewModel, aRefreshCommands, sPath);
		},

		onCreateNewTaskRisk: async function(oEvent) {
			let sPeriodId = constants.PERIODS.CURRENT_ID;
			let sMyAreaViewType = this._oViewModel.getProperty("/sSelectedTabKey");
			this._selectOrgUnit([constants.MIS_SOLUTIONS.A2A], constants.ORGUNIT_AUTH_FIELDS
				.AUTH_EDIT_TASK_RISKS).then(
				async function(oResult) {
					let sOrgUnitId = oResult.sOrgUnitId;
					let sSolutionId = oResult.sSolutionID;
					let oComponent = this.getOwnerComponent();
					if (oComponent.isMeetingActive()) {
						// In place:
						this.getRouter().navToNewTaskRisk(sSolutionId, sPeriodId, sOrgUnitId);
					} else {
						// In dialog:
						await oComponent.getTextObjectDialogHelper().createTaskRisk(
							sSolutionId,
							sOrgUnitId,
							sPeriodId
						);
						if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD) {
							this._loadTaskRiskTileGraph();
						} else if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION) {
							this._oTaskRisksTable.getBinding("items").refresh(true);
							this._fetchTaskRisksCount(this.getModel(), this._getCurrentUserID());
						}
					}
				}.bind(this));
		},

		onCreateNewRisk: async function(oEvent) {
			let sPeriodId = constants.PERIODS.CURRENT_ID;
			let sMyAreaViewType = this._oViewModel.getProperty("/sSelectedTabKey");
			this._selectOrgUnit([constants.MIS_SOLUTIONS.A2A], constants.ORGUNIT_AUTH_FIELDS
				.AUTH_EDIT_RISKS).then(
				async function(oResult) {
					let sOrgUnitId = oResult.sOrgUnitId;
					let sSolutionId = oResult.sSolutionID;
					let oComponent = this.getOwnerComponent();
					if (oComponent.isMeetingActive()) {
						// In place:
						this.getRouter().navToNewRisk(sSolutionId, sPeriodId, sOrgUnitId);
					} else {
						// In dialog:
						await oComponent.getTextObjectDialogHelper().createRisk(
							sSolutionId,
							sOrgUnitId,
							sPeriodId
						);
						if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD) {
							this._loadRiskTileGraph();
						} else if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION) {
							this._oRisksTable.getBinding("items").refresh(true);
							this._fetchRisksCount(this.getModel(), this._getCurrentUserID());
						}
					}
				}.bind(this));
		},

		onCreateNewRiskIssue: async function(oEvent) {
			let sPeriodId = constants.PERIODS.CURRENT_ID;
			let sMyAreaViewType = this._oViewModel.getProperty("/sSelectedTabKey");
			this._selectOrgUnit([constants.MIS_SOLUTIONS.A2A], constants.ORGUNIT_AUTH_FIELDS
				.AUTH_EDIT_RISKISSUES).then(
				async function(oResult) {
					let sOrgUnitId = oResult.sOrgUnitId;
					let sSolutionId = oResult.sSolutionID;
					let oComponent = this.getOwnerComponent();
					if (oComponent.isMeetingActive()) {
						// In place:
						this.getRouter().navToNewRiskIssue(sSolutionId, sPeriodId, sOrgUnitId);
					} else {
						// In dialog:
						await oComponent.getTextObjectDialogHelper().createRiskIssue(
							sSolutionId,
							sOrgUnitId,
							sPeriodId
						);
						if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD) {
							this._loadRiskIssueTileGraph();
						} else if (sMyAreaViewType === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION) {
							this._oRiskIssuesTable.getBinding("items").refresh(true);
							this._fetchRiskIssuesCount(this.getModel(), this._getCurrentUserID());
						}
					}
				}.bind(this));
		},

		onShowRelatedActionsPopoverForTaskRisk: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			const sExpands = this._getExpandsForTaskRiskTable();

			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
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

				onAddPressed: this.onAddRelated.bind(this, constants.TEXT_OBJECT_TYPES.ACTION, constants.LINKING_ORIGIN_AREAS.TRM, oContext,
					oButton),
				onNewPressed: this.onCreateRelated.bind(this, constants.TEXT_OBJECT_TYPES.ACTION, oContext, false, oButton, "RelatedRiskTrm"),
				onAfterChange: fnRefresh,
				onAfterClose: false
			});
		},

		onShowRelatedActionsPopoverForRisk: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			const sExpands = this._getExpandsRisksTable();

			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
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

				onAddPressed: this.onAddRelated.bind(this, constants.TEXT_OBJECT_TYPES.ACTION, constants.LINKING_ORIGIN_AREAS.RISK, oContext,
					oButton),
				onNewPressed: this.onCreateRelated.bind(this, constants.TEXT_OBJECT_TYPES.ACTION, oContext, false, oButton, "RelatedRisks"),
				onAfterChange: fnRefresh,
				onAfterClose: false
			});
		},

		onShowRelatedActionsPopoverForRiskIssue: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			const sExpands = this._getExpandsRisksTable();

			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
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

				onAddPressed: this.onAddRelated.bind(this, constants.TEXT_OBJECT_TYPES.ACTION, constants.LINKING_ORIGIN_AREAS.RISKISSUE, oContext,
					oButton),
				onNewPressed: this.onCreateRelated.bind(this, constants.TEXT_OBJECT_TYPES.ACTION, oContext, false, oButton, "RelatedRiskIssues"),
				onAfterChange: fnRefresh,
				onAfterClose: false
			});
		},

		onTaskRiskItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToTRM(
				oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, constants.PERIODS.CURRENT_ID
			);
		},

		onRiskItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToRisk(
				oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, constants.PERIODS.CURRENT_ID
			);
		},

		onRiskIssueItemPress: function(oEvent) {
			let oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToRiskIssue(
				oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, constants.PERIODS.CURRENT_ID
			);
		},

		onAddTextObject: function(oEvent) {
			const sType = oEvent.getParameter("item").data("type");
			switch (sType) {
				case constants.TEXT_OBJECT_TYPES.RISK:
					this.onCreateNewRisk();
					break;

				case constants.TEXT_OBJECT_TYPES.RISKISSUE:
					this.onCreateNewRiskIssue();
					break;

				case constants.TEXT_OBJECT_TYPES.TRMRISK:
					this.onCreateNewTaskRisk();
					break;

				case constants.TEXT_OBJECT_TYPES.ACTION:
					this.onCreateNewAction();
					break;

				case constants.TEXT_OBJECT_TYPES.MEETING:
					this.onCreateMeeting();
					break;

				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					this.onCreateNewActivity();
					break;
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////


		_formatterFullPathForOrgID: function(sOrgID, sMISSolutionID) {
			if (sMISSolutionID === "*") {
				sMISSolutionID = "A2A";
			}

			return this.getModel("orgHierarchy").getFullPath(sMISSolutionID, sOrgID);
		},

		_formatterObjectType2FullName: function(sObjectType) {
			if (sObjectType === null || sObjectType === undefined) {
				return "";
			}

			let oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			if (sObjectType === constants.TEXT_OBJECT_TYPES.ACTION) {
				return oResourceBundle.getText("generalAction");
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.RISK) {
				return oResourceBundle.getText("generalRisk");
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.RISKISSUE) {
				return oResourceBundle.getText("generalRiskIssue");
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE) {
				return oResourceBundle.getText("generalStrategicObjective");
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.WEEKLYREPORT) {
				return oResourceBundle.getText("generalWeeklyReport");
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.COMMENT) {
				return oResourceBundle.getText("generalComment");
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.INDICATOR) {
				return oResourceBundle.getText("generalIndicator");
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR) {
				return oResourceBundle.getText("generalPeriodIndicator");
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.MEETING) {
				return oResourceBundle.getText("generalMeeting");
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.ACTIVITY) {
				return oResourceBundle.getText("generalActivity");
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.FINDING) {
				return oResourceBundle.getText("generalFinding");
			}

			return "";
		},


		_formatterSecurityClassification: function(sSecurityClassificationID) {
			return this._formatter.securityClassificationToFullText(this.getOwnerComponent().getModel("i18n"),
				sSecurityClassificationID);
		},

		_formatterUrlForRisk: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForRiskInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		},

		_formatterUrlForTaskRisk: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForRiskTrmInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		},

		_formatterUrlForRiskIssue: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForRiskIssueInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		},

		_formatterUrlForActivity: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActivityInMISSolution(sID, sMISSolutionID, sPeriodID);
		},

		_formatterUrlForFinding: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForFindingInMISSolution(sID, sMISSolutionID, sPeriodID);
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// My Area Chart Section
		// /////////////////////////////////////////////////////////////////////////////

		loadMeetingTileData: function() {
			var oTile = this.getView().byId("meetingsTile");
			var oTable = this.getView().byId("idMeetingsTileTable");
			var oModel = this.getModel();
			var sUserID = this._getCurrentUserID();
			var sExpands = this._getExpandsForMeetingsTable();
			let aFilters = this.getFiltersForMeetings(sUserID);
			var oTemplate = sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyMeetingColumnListItem", this);
			oModel.read("/MeetingSet", {
				filters: [aFilters],
				sorters: [new sap.ui.model.Sorter("StartDate", false)],
				urlParameters: {
					"$expand": sExpands
				},
				success: function(oData) {
					if (oData.results.length > 0) {
						oTile.setVisible(true);
					}
					oTile.setModel(new JSONModel(oData));
					oTable.bindAggregation("items", {
						path: "/results",
						template: oTemplate
					});

				},
				error: function(oError) {

				}
			});
		},

		getFillters: function(sType, bVal, bIsActive) {
			let bActionTaskActiveOnlyFilter = this._oViewModel.getProperty("/bActionTaskActiveOnlyFilter");
			let aFilters = [];
			if (bActionTaskActiveOnlyFilter === true && bIsActive) {
				let oActiveOnlyFilter = new ModelFilter("IsActive", ModelFilterOperator.EQ, true);
				aFilters.push(oActiveOnlyFilter);
			}
			let oActionOnlyFilter = new ModelFilter(sType, ModelFilterOperator.EQ, bVal);
			aFilters.push(oActionOnlyFilter);
			aFilters.push(new ModelFilter("PersonResp", ModelFilterOperator.EQ, this._getCurrentUserID()));
			let oMISSolutionFilter = new ModelFilter({
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.PR)
				],
				and: false
			});
			aFilters.push(oMISSolutionFilter);

			aFilters.push(new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA));
			return aFilters;
		},

		getHeaderPopoverData: function(oPopover, sPath, aFilters, sExpand) {
			oPopover.setBusy(true);
			this.getModel().read(sPath, {
				filters: [aFilters],
				urlParameters: {
					'$expand': sExpand
				},
				success: function(odata) {
					oPopover.setModel(new JSONModel(odata.results));
					oPopover.setBusy(false);
				},
				error: function(oError) {
					oPopover.setBusy(false);
				}
			});
		},

		onTitlePressed: function(oEvent) {
			var sPath = oEvent.getSource().getBindingContext().getPath();
			var oBindingObj = oEvent.getSource().getBindingContext().getObject();
			if (sPath.includes("FindingSet")) {
				this.getOwnerComponent().getTextObjectDialogHelper().showFinding(oBindingObj.MISSolutionID, oBindingObj.ID,
					oBindingObj.PeriodID).then(function() {
					this._loadAssuranceFindingTileGraph();
				}.bind(this));
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showAction(oBindingObj.MISSolutionID, oBindingObj.ID,
					oBindingObj.PeriodID).then(function() {
					this._loadActionTileGraph();
				}.bind(this));
			}
			oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute 
		},

		onMeetingTitlePressed: function(oEvent) {
			var oBindingObj = oEvent.getSource().getBindingContext().getObject();
			this.getOwnerComponent().getTextObjectDialogHelper().showMeeting(oBindingObj.MISSolutionID, oBindingObj.ID,
				oBindingObj.PeriodID).then(function() {
				this.loadMeetingTileData();
			}.bind(this));;
			oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute 
		},

		urlForMeeting: function(sID, sPeriodID, sMISSolutionID) {
			return MISRouter.getInstance().urlForMeetingInMISSolution(sID, sMISSolutionID, sPeriodID);
		},

		getFiltersForMeetings: function(sUserID) {
			let aFilters = [];

			aFilters.push(new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.MYAREA));
			aFilters.push(new ModelFilter({
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS
						.A2A),
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.PR)
				],
				and: false
			}));

			//set the current user as fixed filter
			aFilters.push(new ModelFilter("PersonResp", ModelFilterOperator.EQ, sUserID));
			return aFilters;
		},

		riskTrendIDToIcon: function(sTrendID) {
			if (constants.RISK_TREND[sTrendID]) {
				return constants.RISK_TREND[sTrendID];
			} else {
				return null;
			}
		},

		riskTrendIDToText: function(sTrendID) {
			sTrendID = sTrendID === "" ? "0" : sTrendID;
			if (constants.RISK_TREND_TEXT[sTrendID]) {
				return constants.RISK_TREND_TEXT[sTrendID];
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

		//Dashboard event
		onDashboardClick: function(oEvent) {
			let sSelected = oEvent.getParameter("item").data("type");
			let sStartOrgUnit = "";
			let sFavOrgUnit = this._oViewModel.getProperty("/FavoriteOrg");
			this._sPeriodID = constants.PERIODS.CURRENT_ID;
			if (sFavOrgUnit.length > 0) {
				sFavOrgUnit.forEach((item) => {
					if (item.IsHome && item.MISSolutionID === constants.MIS_SOLUTIONS.A2A) {
						sStartOrgUnit = item.OrgID;
						this._sPeriodID = item.PeriodID;
					}
				});
			}
			if (sStartOrgUnit === "") {
				sStartOrgUnit = this.getOwnerComponent().getModel("overviewSettings").getProperty("/solutions/A2A/startOrgUnit");
			}
			let newUrlStr = "";
			switch (sSelected) {
				case "A":
					newUrlStr = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + sStartOrgUnit + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
						.MY_AREA_ACTION + "&subTab=ActionLiveReports";
					break;
				case "RL":
					newUrlStr = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + sStartOrgUnit + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
						.MY_AREA_RISK + "&subTab=RiskLiveReports";
					break;
				case "MAD":
					newUrlStr = location.origin + location.pathname + "#/" + "" +
						constants.ROUTING_ROUTE_NAMES.MY_AREA + "/?tab=" + constants.ROUTING_ROUTE_NAMES
						.MY_AREA_DASHBOARD;
					break;
				case "AFD":
					newUrlStr = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + sStartOrgUnit + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
						.MY_AREA_DASHBOARD + "&subTab=Full";
					break;
				case "AAD":
					newUrlStr = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + sStartOrgUnit + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
						.MY_AREA_DASHBOARD + "&subTab=Attention";
					break;
				case "AH":
					newUrlStr = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + sStartOrgUnit + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
						.MY_AREA_ASSURANCE + "&subTab=HistoricalReports";
					break;
				case "AL":
					newUrlStr = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + sStartOrgUnit + "/" + this._sPeriodID + "/?tab=" + constants.ROUTING_ROUTE_NAMES
						.MY_AREA_ASSURANCE + "&subTab=LiveReports";
					break;
				case "ID":
					newUrlStr = location.origin + location.pathname + "#/" +
						constants.MIS_SOLUTIONS.A2A + "/" + sStartOrgUnit + "/" + constants.PERIODS.REPORT_ID + "/?tab=Indicators" +
						"&subTab=IndicatorPerformance";
					break;

			}
			window.open(newUrlStr, "_blank");
		},

		onShowInformationLink: function() {
			this.getModel().read("/DocumentLinkSet('GUIDELINE')", {
				success: function(oData) {
					setTimeout(() => {
						window.open(oData.Link, '_blank');
					});
				},
				error: function(oError) {}
			});
		},

		onPressNavigateToA2A: function() {
			const mRoutingState = RoutingState.process(constants.ROUTING_ROUTE_NAMES.A2A_MAIN, {});
			mRoutingState.options.query = {
				tab: constants.ROUTING_ROUTE_NAMES.HOME
			};
			this.getRouter().navTo(constants.ROUTING_ROUTE_NAMES.A2A_MAIN, mRoutingState.options, true);
		},

		/////////////////////////////////////////////////////////////////////////////////////////////////////
		// My Area Dashboard Section
		/////////////////////////////////////////////////////////////////////////////////////////////////////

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
							} else {
								individualFilterArray.push(new ModelFilter(property, ModelFilterOperator.EQ,
									aFilters[property]));
							}
						}
					}
				};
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
					contentRight: [
						new sap.m.Button({
							tooltip: mParameters.sFilterString,
							icon: mParameters.bFilterIconChanged === "0" ? "sap-icon://filter" : "sap-icon://add-filter",
							press: function(oEvent) {
								this.onPressFilters(mParameters);
							}.bind(this)
						}).addStyleClass(mParameters.bFilterApplied === "1" ? "misTileFilterApplied misA2AChartDialogFilterButton" :
							"misChartViewExpandButton misA2AChartDialogFilterButton")
					]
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
				buttons: [new Button({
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
					case "idAssuranceActionTile":
						oInnerControl = this._oAssuranceActionGraph.clone();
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
			if (sTileId.includes("idActionTile")) {
				oDialog = this._openDialog({
					sFilterButtonId: "idActionFilter",
					sTileId: "idActionTile",
					sTitle: oBundle.getText("myActionTileTitle"),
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
						sTitle: oBundle.getText("myActionTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idTaskFromActionTile")) {
				oDialog = this._openDialog({
					sFilterButtonId: "idTaskFromActionFilter",
					sTileId: "idTaskFromActionTile",
					sTitle: oBundle.getText("myAreaTaskTileTitle"),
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
						sTitle: oBundle.getText("myAreaTaskTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idRiskTile")) {
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskFilter",
					sTileId: "idRiskTile",
					sTitle: oBundle.getText("myAreaRiskTileTitle"),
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
						sTitle: oBundle.getText("myAreaRiskTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idRiskIssueTile")) {
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskIssueFilter",
					sTileId: "idRiskIssueTile",
					sTitle: oBundle.getText("myAreaRiskIssueTileTitle"),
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
						sTitle: oBundle.getText("myAreaRiskIssueTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idTaskRiskTile")) {
				oDialog = this._openDialog({
					sFilterButtonId: "idTaskRiskFilter",
					sTileId: "idTaskRiskTile",
					sTitle: oBundle.getText("myAreaTaskRiskTileTitle"),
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
						sTitle: oBundle.getText("myAreaTaskRiskTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idAssuranceActivityTile")) {
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceActivityFilter",
					sTileId: "idAssuranceActivityTile",
					sTitle: oBundle.getText("myAssuranceActivitiesTileTitle"),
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
						sTitle: oBundle.getText("myAssuranceActivitiesTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idAssuranceFindingTile")) {
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceFindingFilter",
					sTileId: "idAssuranceFindingTile",
					sTitle: oBundle.getText("myAreaAssuranceFindingTileTitle"),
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
						sTitle: oBundle.getText("myAreaAssuranceFindingTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
			} else if (sTileId.includes("idAssuranceActionTile")) {
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceActionFilter",
					sTileId: "idAssuranceActionTile",
					sTitle: oBundle.getText("myAssuranceActionsTileTitle"),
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
						sTitle: oBundle.getText("myAssuranceActionsTileTitle"),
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
						oBindingObj.MISSolutionID, oBindingObj.ID, oBindingObj.PeriodID);
					break;
				case constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR:
					this.getOwnerComponent().getTextObjectDialogHelper().showPeriodIndicatorVariantDetail(
						oBindingObj.LastPublishedIndicator.MISSolution, oBindingObj.LastPublishedIndicator.ID, oBindingObj.LastPublishedIndicator.PeriodID);
					break;
				default:
					break;
			}
		},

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
						if (filter.getCustomData()[0].getKey() === "TrendID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "StatusIDTask" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "RiskFactorTypeID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "AffectedOrgID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "RiskTrmID" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}
						if (filter.getCustomData()[0].getKey() === "WithoutFinding" && filter.getCustomData()[0].getKey() === i) {
							oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
						}

					});
				}
			}

			return oAdditionalFilter;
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
					},
					{
						sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
						sFilterKey: "ChangedAt",
						bMultieSelect: false,
						sBEPropertyKey: "ChangedAt"
					}
				];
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
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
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
					oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aGlobalFilters");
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
				case "idActionFilter":
					oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aActionFilters");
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
						sTooltip: oEvent.getParameter("filterString")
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
					oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aTaskFromActionFilters");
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
						sTooltip: oEvent.getParameter("filterString")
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
				case "idRiskFilter":
					oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aRiskFilters");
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
						sTooltip: oEvent.getParameter("filterString")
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
					oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aRiskIssueFilters");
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
						sTooltip: oEvent.getParameter("filterString")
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
					oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aTaskRiskFilters");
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
						sTooltip: oEvent.getParameter("filterString")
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
					oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aAssuranceActivityFilters");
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
						sTooltip: oEvent.getParameter("filterString")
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
					oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aAssuranceFindingFilters");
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
						sTooltip: oEvent.getParameter("filterString")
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
				case "idAssuranceActionFilter":
					oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aAssuranceActionFilters");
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
						sTooltip: oEvent.getParameter("filterString")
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
					"/" + this.oAllTileProps[mParams.index].bFilterIconColorProp) === "0" ? "misTileFilterApplied" : "misChartViewExpandButton");
				this._oDialog.getCustomHeader().getContentRight()[0].addStyleClass(this.getModel("viewModel").getProperty(
					"/" + this.oAllTileProps[mParams.index].bFilterIconColorProp) === "1" ? "misTileFilterApplied" : "misChartViewExpandButton");
				this._oDialog.getCustomHeader().getContentRight()[0].setIcon(this.getModel("viewModel").getProperty(
					"/" + this.oAllTileProps[mParams.index].bFilterIconProp) === "0" ? "sap-icon://filter" : "sap-icon://add-filter");
			}
		},


		_generateAllFilters: function(filterItems, sExistingFilterProp) {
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
						case "AffectedOrgID":
						case "StatusID":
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

		//Tile related methods end

		// Action tile start

		_loadActionTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oActionTile.setBusy(true);
			this._getDataForActionTile().then(function(oData) {
				this._oActionTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForActionTypeGraph({
					sType: "Action",
					sTitle: oBundle.getText("myActionTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oActionTileData"),
					oControl: this._oActionGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForActionTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"TileName": "MYACTION",
				"IsAction": true,
				"IsActive": true,
				"OriginArea": constants.ORIGIN_AREAS.MYAREA,
				"PersonResp": this._getCurrentUserID(),
				"MISSolutionID": [constants.MIS_SOLUTIONS.A2A]
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aActionFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read("/TileCountSet", {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "ActionCountGroup",
					success: function(mData) {
						let iCount = 0;
						if (mData && mData.results && mData.results.length > 0) {
							mData.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("viewModel").setProperty("/oActionTileData", iCount === 0 ? [] : mData);
						this.getModel("viewModel").setProperty("/bActionTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onActionDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			let aModifiedStatusId = [];
			const statusMap = {
				"1": "Wait",
				"2": "Started"
			};
			this._calculateFilter({
				"StatusID": []
			}, this._oViewModel.getProperty("/ActionFilter"))["StatusID"].forEach(item => {
				aModifiedStatusId.push(statusMap[item] || "");
			});
			this.triggerSelectDataPress({
				"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
				"originArea": constants.ORIGIN_AREAS.MYAREA,
				"oEvent": oEvent,
				"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyActionPopover", this),
				"popoverTitle": oBundle.getText("myActionTileTitle"),
				"sDataPath": "/ActionTaskExplorerSet",
				"filters": Object.assign({}, {
					//BE FilterName: value
					"IsAction": true,
					"IsActive": true,
					"OriginArea": constants.ORIGIN_AREAS.MYAREA,
					"PersonResp": this._getCurrentUserID(),
					"MISSolutionID": [constants.MIS_SOLUTIONS.A2A],
					"Status": aModifiedStatusId,
					"Notification": [this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data["NotificationName"],
						"NotificationPropertiesAction",
						this), this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data["NotificationName"],
						"NotificationPropertiesTask",
						this)]
				}, this._calculateFilter({
					"ChangedAt": "",
				}, this._oViewModel.getProperty("/aActionFilters"))),
				"sorters": {
					"OutcomeID": false
				},
				"expands": this._getExpandsForActionTable()
			});

		},

		onActionTitlePressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.ACTION, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Action tile end

		// Task from Action Tile starts

		_loadTaskFromActionTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oTaskFromActionTile.setBusy(true);
			this._getDataForTaskFromActionTile().then(function(oData) {
				this._oTaskFromActionTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForTaskTypeGraph({
					sType: "TaskFromAction",
					sTitle: oBundle.getText("myAreaTaskTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oTaskFromActionTileData"),
					oControl: this._oTaskFromActionGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForTaskFromActionTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"TileName": "MYTASK",
				"IsAction": false,
				"IsActive": true,
				"OriginArea": constants.ORIGIN_AREAS.MYAREA,
				"PersonResp": this._getCurrentUserID(),
				"MISSolutionID": [constants.MIS_SOLUTIONS.A2A]
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"StatusID": []
				}, this.getModel("viewModel").getProperty("/aTaskFromActionFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read("/TileCountSet", {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "TaskCountGroup",
					success: function(mData) {
						let iCount = 0;
						if (mData && mData.results && mData.results.length > 0) {
							mData.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("viewModel").setProperty("/oTaskFromActionTileData", iCount === 0 ? [] : mData);
						this.getModel("viewModel").setProperty("/bTaskFromActionTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData);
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
			let aModifiedStatusId = [];
			const statusMap = {
				"1": "Wait",
				"2": "Started",
				"3": "Done",
				"4": "Cancelled"
			};
			this._calculateFilter({
				"StatusID": []
			}, this._oViewModel.getProperty("/aTaskFromActionFilters"))["StatusID"].forEach(item => {
				aModifiedStatusId.push(statusMap[item] || "");
			});
			this.triggerSelectDataPress({
				"textObject": constants.TEXT_OBJECT_TYPES.TASK,
				"originArea": constants.ORIGIN_AREAS.MYAREA,
				"oEvent": oEvent,
				"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyTaskPopover", this),
				"popoverTitle": oBundle.getText("myAreaTaskCalloutTitle"),
				"sDataPath": "/ActionTaskExplorerSet",
				"filters": Object.assign({}, {
					//BE FilterName: value
					"IsAction": false,
					"IsActive": true,
					"OriginArea": constants.ORIGIN_AREAS.MYAREA,
					"Status": aModifiedStatusId,
					"PersonResp": this._getCurrentUserID(),
					"MISSolutionID": [constants.MIS_SOLUTIONS.A2A],
					"Notification": [this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data["NotificationName"],
						"NotificationPropertiesAction",
						this), this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0].data["NotificationName"],
						"NotificationPropertiesTask",
						this)]
				}),
				"sorters": {
					"OutcomeID": false,
					"Subject": false
				},
				"expands": this._getExpandsForTaskTable()
			});
		},

		onTaskTitlePopoverItemPressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.TASK, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Task From Action tile ends

		// Risk tile starts

		_loadRiskTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oRiskTile.setBusy(true);
			this._getDataForRiskTile().then(function(oData) {
				this._oRiskTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForRiskTypeGraph({
					sType: "Risk",
					sTitle: oBundle.getText("myAreaRiskTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oRiskTileData"),
					oControl: this._oRiskGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForRiskTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"TileName": "MYRISK",
				"OriginArea": constants.ORIGIN_AREAS.MYAREA,
				"RiskManagerFilter": this._getCurrentUserID(),
				"RiskOwnerFilter": this._getCurrentUserID(),
				"MISSolutionID": [constants.MIS_SOLUTIONS.A2A]
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"ChangedAt": "",
					"RiskFactorTypeID": [],
					"StatusID": [],
					"TrendID": []
				}, this.getModel("viewModel").getProperty("/aRiskFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read("/TileCountSet", {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "RiskCountGroup",
					success: function(mData) {
						let iCount = 0;
						if (mData && mData.results && mData.results.length > 0) {
							mData.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("viewModel").setProperty("/oRiskTileData", iCount === 0 ? [] : mData);
						this.getModel("viewModel").setProperty("/bRiskTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData);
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
			this.triggerSelectDataPress({
				"textObject": constants.TEXT_OBJECT_TYPES.RISK,
				"originArea": constants.ORIGIN_AREAS.MYAREA,
				"oEvent": oEvent,
				"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyRiskPopover", this),
				"popoverTitle": oBundle.getText("myAreaRiskTileTitle"),
				"sDataPath": "/RiskSet",
				"filters": Object.assign({}, {
					//BE FilterName: value
					"OriginArea": constants.ORIGIN_AREAS.MYAREA,
					"RiskManagerFilter": this._getCurrentUserID(),
					"RiskOwnerFilter": this._getCurrentUserID(),
					"MISSolutionID": [constants.MIS_SOLUTIONS.A2A],
				}, this._calculateFilter({
					"RiskCategoryID": [],
					"ChangedAt": "",
					"RiskFactorTypeID": [],
					"StatusID": [],
					"TrendID": []
				}, this._oViewModel.getProperty("/aRiskFilters")), this._getNotificationPropertyFilterObject(oEvent.getParameters().data[0]
					.data["NotificationName"],
					oBundle.getText("generalNotificationProperty"),
					this)),
				"sorters": null,
				"expands": this._getExpandsRisksTable()
			});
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
				"TileName": "MYRISKISSUE",
				"OriginArea": constants.ORIGIN_AREAS.MYAREA,
				"RiskManagerFilter": this._getCurrentUserID(),
				"RiskOwnerFilter": this._getCurrentUserID(),
				"MISSolutionID": [constants.MIS_SOLUTIONS.A2A]
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskIssueCategory1ID": [],
					"RiskIssueCategory2ID": [],
					"ChangedAt": "",
					"StatusID": [],
					"TrendID": []
				}, this.getModel("viewModel").getProperty("/aRiskIssueFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read("/TileCountSet", {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "RiskIssueCountGroup",
					success: function(mData) {
						let iCount = 0;
						if (mData && mData.results && mData.results.length > 0) {
							mData.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("viewModel").setProperty("/oRiskIssueTileData", iCount === 0 ? [] : mData);
						this.getModel("viewModel").setProperty("/bRiskIssueTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData);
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
			this.triggerSelectDataPress({
				"textObject": constants.TEXT_OBJECT_TYPES.RISKISSUE,
				"originArea": constants.ORIGIN_AREAS.MYAREA,
				"oEvent": oEvent,
				"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyRiskIssuePopover", this),
				"popoverTitle": oBundle.getText("myAreaRiskIssueTileTitle"),
				"sDataPath": "/RiskIssueSet",
				"filters": Object.assign({}, {
					//BE FilterName: value
					"OriginArea": constants.ORIGIN_AREAS.MYAREA,
					"RiskManagerFilter": this._getCurrentUserID(),
					"RiskOwnerFilter": this._getCurrentUserID(),
					"MISSolutionID": [constants.MIS_SOLUTIONS.A2A],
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
				"sorters": null,
				"expands": this._getExpandsRisksTable()
			});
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
				"TileName": "MYTASKRISK",
				"OriginArea": constants.ORIGIN_AREAS.MYAREA,
				"RiskManagerFilter": this._getCurrentUserID(),
				"RiskOwnerFilter": this._getCurrentUserID(),
				"MISSolutionID": [constants.MIS_SOLUTIONS.A2A]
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
				this.mRequestHandles[guid] = this.getModel().read("/TileCountSet", {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "TaskRiskCountGroup",
					success: function(mData) {
						let iCount = 0;
						if (mData && mData.results && mData.results.length > 0) {
							mData.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("viewModel").setProperty("/oTaskRiskTileData", iCount === 0 ? [] : mData);
						this.getModel("viewModel").setProperty("/bTaskRiskTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData);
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
			this.triggerSelectDataPress({
				"textObject": constants.TEXT_OBJECT_TYPES.TRMRISK,
				"originArea": constants.ORIGIN_AREAS.MYAREA,
				"oEvent": oEvent,
				"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyTaskRiskPopover", this),
				"popoverTitle": oBundle.getText("myAreaTaskRiskTileTitle"),
				"sDataPath": "/RiskTrmSet",
				"filters": Object.assign({}, {
					//BE FilterName: value
					"OriginArea": constants.ORIGIN_AREAS.MYAREA,
					"RiskManagerFilter": this._getCurrentUserID(),
					"RiskOwnerFilter": this._getCurrentUserID(),
					"MISSolutionID": [constants.MIS_SOLUTIONS.A2A],
				}, this._calculateFilter({
					"RiskTrmID": [],
					"StatusID": [],
					"TrendID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aTaskRiskFilters")), this._getNotificationPropertyFilterObject(oEvent
					.getParameters().data[0].data["NotificationName"],
					oBundle.getText("generalNotificationProperty"),
					this)),
				"sorters": null,
				"expands": this._getExpandsForTaskRiskTable()
			});
		},

		onTaskRiskTitlePopoverItemPressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.TRMRISK, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Task Risk tile ends

		// Assurance Activity tile starts

		//modify data for myArea assuranceActivity Tile
		modifyDataForAssuranceActivity: function(odata) {
			var sData = [{
				"Name": constants.CHART_PROPERTY.RESPONSIBLE,
				"CountTotal": 0,
				"New": 0,
				"Today": 0,
				"Soon": 0,
				"Overdue": 0,
				"No notification": 0
			}, {
				"Name": constants.CHART_PROPERTY.OWNER,
				"CountTotal": 0,
				"New": 0,
				"Today": 0,
				"Soon": 0,
				"Overdue": 0,
				"No notification": 0
			}, {
				"Name": constants.CHART_PROPERTY.CONTRIBUTER,
				"CountTotal": 0,
				"New": 0,
				"Today": 0,
				"Soon": 0,
				"Overdue": 0,
				"No notification": 0
			}];
			if (odata.length > 0) {
				sData[0].CountTotal = odata[0]["CountTotal"];
				sData[1].CountTotal = odata[0]["CountTotal"];
				sData[2].CountTotal = odata[0]["CountTotal"];
			}
			for (var key in odata) {
				var obj = odata[key];
				if (obj["Name"] === constants.CHART_PROPERTY.RESPONSIBLE) {
					sData[0].CountTotal = obj["CountTotal"];
					if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.NEW) {
						sData[0].New = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.TODAY) {
						sData[0].Today = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.SOON) {
						sData[0].Soon = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.OVERDUE) {
						sData[0].Overdue = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.NONOTIFICATION) {
						sData[0][constants.CHART_PROPERTY.NONOTIFICATION] = obj["Count"];
					}
				} else if (obj["Name"] === constants.CHART_PROPERTY.OWNER) {
					sData[1].CountTotal = obj["CountTotal"];
					if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.NEW) {
						sData[1].New = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.TODAY) {
						sData[1].Today = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.SOON) {
						sData[1].Soon = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.OVERDUE) {
						sData[1].Overdue = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.NONOTIFICATION) {
						sData[1][constants.CHART_PROPERTY.NONOTIFICATION] = obj["Count"];
					}
				} else if (obj["Name"] === constants.CHART_PROPERTY.CONTRIBUTER) {
					sData[1].CountTotal = obj["CountTotal"];
					if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.NEW) {
						sData[2].New = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.TODAY) {
						sData[2].Today = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.SOON) {
						sData[2].Soon = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.OVERDUE) {
						sData[2].Overdue = obj["Count"];
					} else if (obj[constants.CHART_PROPERTY.PROPERTY_NAME] === constants.CHART_PROPERTY.NONOTIFICATION) {
						sData[2][constants.CHART_PROPERTY.NONOTIFICATION] = obj["Count"];
					}
				}
			}
			return sData;
		},

		_loadAssuranceActivityTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oAssuranceActivityTile.setBusy(true);
			this._getDataForAssuranceActivityTile().then(function(oData) {
				this._oAssuranceActivityTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
					sType: "AssuranceActivity",
					sTitle: oBundle.getText("myAssuranceActivitiesTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oAssuranceActivityTileData"),
					oControl: this._oAssuranceActivityGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForAssuranceActivityTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"TileName": "MYASSURACTIVITY",
				"OriginArea": constants.ORIGIN_AREAS.MYAREA,
				"MISSolutionID": [constants.MIS_SOLUTIONS.A2A]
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
				this.mRequestHandles[guid] = this.getModel().read("/TileCountSet", {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "AssuranceActivityCountGroup",
					success: function(mData) {
						let iCount = 0;
						if (mData && mData.results && mData.results.length > 0) {
							mData.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("viewModel").setProperty("/oAssuranceActivityTileData", iCount === 0 ? [] : {
							results: this.modifyDataForAssuranceActivity(mData.results)
						});
						this.getModel("viewModel").setProperty("/bAssuranceActivityTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : {
							results: this.modifyDataForAssuranceActivity(mData.results)
						});
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onAssuranceActivityDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle(),
				filterProp = oEvent.getParameters().data[0].data["Name"],
				filterPropObj = {};
			if (filterProp === "Responsible") {
				filterPropObj.PersonResp = this._getCurrentUserID();
			} else if (filterProp === "Contributor") {
				filterPropObj.Personcontributor = this._getCurrentUserID();
			} else {
				filterPropObj.Owner = this._getCurrentUserID();
			}
			this.triggerSelectDataPress({
				"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
				"originArea": constants.ORIGIN_AREAS.MYAREA,
				"oEvent": oEvent,
				"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyAssuranceActivitiesPopover", this),
				"popoverTitle": oBundle.getText("myAssuranceActivitiesCalloutTitle"),
				"sDataPath": "/ActivitySet",
				"filters": Object.assign({}, {
					//BE FilterName: value
					"OriginArea": constants.ORIGIN_AREAS.MYAREA,
					"MISSolutionID": [constants.MIS_SOLUTIONS.A2A]
				}, this._calculateFilter({
					"ActivityType/ID": [],
					"FilterRiskCategoryID": [],
					"WithoutFinding": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/aAssuranceActivityFilters")), this._getNotificationPropertyFilterObject(oEvent
					.getParameters().data[0].data["measureNames"],
					oBundle.getText("generalNotificationProperty"),
					this), filterPropObj),
				"sorters": null,
				"expands": "PersonResponsible,PersonOwner"
			});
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
					sTitle: oBundle.getText("myAreaAssuranceFindingTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oAssuranceFindingTileData"),
					oControl: this._oAssuranceFindingGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForAssuranceFindingTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"TileName": "MYFINDING",
				"OriginArea": constants.ORIGIN_AREAS.MYAREA,
				"PersonResp": this._getCurrentUserID(),
				"MISSolutionID": constants.MIS_SOLUTIONS.A2A
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"ActivityType/ID": [],
					"FilterRiskCategoryID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aAssuranceFindingFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read("/TileCountSet", {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "AssuranceFindingCountGroup",
					success: function(mData) {
						let iCount = 0;
						if (mData && mData.results && mData.results.length > 0) {
							mData.results.forEach(function(item) {
								iCount = iCount + item.SubGrp1Count + item.SubGrp2Count + item.SubGrp3Count;
								item["Red"] = item.SubGrp1Count;
								item["Yellow"] = item.SubGrp2Count;
								item["Green"] = item.SubGrp3Count;
							});
						}
						this.getModel("viewModel").setProperty("/oAssuranceFindingTileData", iCount === 0 ? [] : mData);
						this.getModel("viewModel").setProperty("/bAssuranceFindingTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onAssuranceFindingDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			let aModifiedActivityId = [];
			this._calculateFilter({
				"ActivityType/ID": []
			}, this._oViewModel.getProperty("/aAssuranceFindingFilters"))["ActivityType/ID"].forEach(function(item) {
				aModifiedActivityId.push(item);
			});
			let notificationProp = oEvent.getParameters().data[0].data.NotificationName;
			let oFilter = {};
			if (notificationProp.toUpperCase().includes(oBundle.getText("accessRestrictionNotificationNoActions").toUpperCase())) {
				oFilter = {
					"OriginArea": constants.ORIGIN_AREAS.MYAREA,
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"Status/ID": "STARTED",
					"AssuranceClassification/Classification": oEvent.getParameters().data[0].data[
						"measureNames"],
					"NotificationProperties/IsWithoutAction": true
				};
			} else {
				oFilter = {
					"OriginArea": constants.ORIGIN_AREAS.MYAREA,
					"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
					"Status/ID": notificationProp.toUpperCase(),
					"AssuranceClassification/Classification": oEvent.getParameters().data[0].data[
						"measureNames"],
					"ActivityInfo/ActivityTypeIDFilter": aModifiedActivityId
				};
			}
			this.triggerSelectDataPress({
				"textObject": constants.TEXT_OBJECT_TYPES.TASK,
				"originArea": constants.ORIGIN_AREAS.MYAREA,
				"oEvent": oEvent,
				"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyFindingsPopover", this),
				"popoverTitle": oBundle.getText("myAreaAssuranceFindingCalloutTitle"),
				"sDataPath": "/FindingSet",
				"filters": Object.assign({}, oFilter, this._calculateFilter({
					"FilterRiskCategoryID": [],
					"ChangedAt": "",
				}, this._oViewModel.getProperty("/aAssuranceFindingFilters"))),
				"sorters": {
					"AssuranceClassification/Classification": true,
					"Status/ID": false
				},
				"expands": this._getExpandsForFindingTable()
			});
		},

		onFindingTitlePopoverItemPressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.FINDING, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Assurance Finding tile ends

		// Assurance Action tile starts

		_loadAssuranceActionTileGraph: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oAssuranceActionTile.setBusy(true);
			this._getDataForAssuranceActionTile().then(function(oData) {
				this._oAssuranceActionTile.setBusy(oData === null);
				ChartSettings.setVizChartPropertiesForActionTypeGraph({
					sType: "AssuranceAction",
					sTitle: oBundle.getText("myAssuranceActionsTileTitle"),
					aData: this.getModel("viewModel").getProperty("/oAssuranceActionTileData"),
					oControl: this._oAssuranceActionGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			}.bind(this));
		},

		_getDataForAssuranceActionTile: function() {
			let aTileSpecificConstantFilters = this.createFilters({
				"TileName": "MYASSURACTION",
				"IsAssurAction": true,
				"IsActive": false,
				"OriginArea": constants.ORIGIN_AREAS.MYAREA,
				"PersonResp": this._getCurrentUserID(),
				"MISSolutionID": [constants.MIS_SOLUTIONS.A2A]
			});
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"ActivityType/ID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("viewModel").getProperty("/aAssuranceActionFilters")));
			return new Promise(function(fnResolve, fnReject) {
				let guid = uid();
				this.mRequestHandles[guid] = this.getModel().read("/TileCountSet", {
					filters: aTileSpecificConstantFilters.concat(appliedTileFilters),
					groupId: "AssuranceActionCountGroup",
					success: function(mData) {
						let iCount = 0;
						if (mData && mData.results && mData.results.length > 0) {
							mData.results.forEach(function(item) {
								iCount = iCount + item.Count;
							});
						}
						this.getModel("viewModel").setProperty("/oAssuranceActionTileData", iCount === 0 ? [] : mData);
						this.getModel("viewModel").setProperty("/bAssuranceActionTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : mData);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
			}.bind(this));
		},

		onAssuranceActionDataSelect: function(oEvent) {
			oEvent.getSource().vizSelection(this._oDialog ? oEvent.getSource().getModel("aTileData").getData() : [], {
				"clearSelection": this._oDialog ? false : true
			});
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			let aModifiedActivityId = [];
			this._calculateFilter({
				"ActivityType/ID": []
			}, this._oViewModel.getProperty("/AssuranceActionFilter"))["ActivityType/ID"].forEach(function(item) {
				aModifiedActivityId.push("'" + item + "'");
			});
			this.triggerSelectDataPress({
				"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
				"originArea": constants.ORIGIN_AREAS.MYAREA,
				"oEvent": oEvent,
				"popoverFragment": sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyAssuranceActionsPopover", this),
				"popoverTitle": oBundle.getText("myAssuranceActionsCalloutTitle"),
				"sDataPath": "/ActionSet",
				"filters": Object.assign({}, {
					//BE FilterName: value
					"IsAssurAction": true,
					"OriginArea": constants.ORIGIN_AREAS.MYAREA,
					"PersonResp": this._getCurrentUserID(),
					"MISSolutionID": [constants.MIS_SOLUTIONS.A2A],
					"ActivityFilter/ActivityType/ID": aModifiedActivityId
				}, this._calculateFilter({
					"StatusID": [],
					"ChangedAt": ""
				}, this._oViewModel.getProperty("/AssuranceActionFilter")), this._getNotificationPropertyFilterObject(oEvent
					.getParameters().data[0].data["NotificationName"],
					oBundle.getText("generalNotificationProperty"),
					this)),
				"sorters": {
					"OutcomeID": false
				},
				"expands": this._getExpandsAssActionTable()
			});
		},

		onAssuranceTitlePressed: function(oEvent) {
			this.onTextObjectTitlePressed(constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT, oEvent.getSource().getBindingContext().getObject());
			oEvent.preventDefault();
		},

		// Assurance Action tile ends

	});
});