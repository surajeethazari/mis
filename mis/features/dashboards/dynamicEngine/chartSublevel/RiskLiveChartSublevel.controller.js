sap.ui.define([
	"sap/m/Button",
	"mis/common/controller/BaseController",
	"sap/m/Dialog",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/Sorter",
	"mis/common/constants/constants",
	"mis/common/util/MISDevice",
	"sap/ui/core/mvc/ViewType",
	"mis/common/table/TableLinkUtil",
	"sap/ui/model/json/JSONModel"
], function(
	Button, BaseController, Dialog, Filter,
	FilterOperator, Sorter, constants, MISDevice, ViewType, TableLinkUtil,
	JSONModel
) {
	"use strict";

	let RiskLiveChartSublevel = BaseController.extend("mis.features.dashboards.dynamicEngine.chartSublevel.RiskLiveChartSublevel", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oDialog: null,
		_orgHierarchyLookups: [],
		_orgHierarchyTrees: [],
		_sMISSolutionID: null,
		_sOrgId: null,
		_sPeriodID: null,
		_sFilters: null,
		_sExpands: null,
		_oModel: null,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			if (BaseController.prototype.onInit) {
				BaseController.prototype.onInit.apply(this, arguments);
			}
			this._oViewModel = new JSONModel({
				"sChartType": ""
			});
			this.getView().setModel(this._oViewModel, "oViewModel");
		},

		onExit: function() {
			if (BaseController.prototype.onExit) {
				BaseController.prototype.onExit.apply(this, arguments);
			}

			this._oDialog = null;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		initialize: function(oCallerView, mParameters) {
			this.setParameters(mParameters);
			this._oModel = oCallerView.getModel();
			this._initializeData();
		},

		setParameters: function(mParameters) {
			this._sOrgId = mParameters.OrgID;
			this._sMISSolutionID = mParameters.MISSolutionID;
			this._sPeriodID = mParameters.PeriodID;
			this._sChartType = mParameters.ChartType;
			this._sObjectType = mParameters.ObjectType;
			this._sFilters = mParameters.filters;
			this._sExpands = mParameters.expands;

			this._oViewModel.setProperty("/sChartType", mParameters.ChartType);
		},

		initData(sMISSolutionID) {
			return new Promise((fnResolve, fnReject) => {
				if (!this._orgHierarchyLookups[sMISSolutionID] && this._sPeriodID) {
					let sPath = "/A2ALiveReportSet(ObjectType='" + this._sObjectType + "',MISSolutionID='" + this._sMISSolutionID +
						"',PeriodID='" + this._sPeriodID + "',OrgID='" + this._sOrgId +
						"',ChartType='" + this._sChartType + "')";
					let aFiltersWithoutNotification = this._sFilters.filter(item => !item.sPath.includes("NotificationProperties"));
					let aFiltersWithNotifications = this._sFilters.filter(item => item.sPath.includes("NotificationProperties"));
					if (aFiltersWithNotifications && aFiltersWithNotifications.length > 0) {
						aFiltersWithoutNotification.push(new Filter({
							filters: aFiltersWithNotifications,
							and: false
						}));
					}
					this._oModel.read(sPath, {
						filters: aFiltersWithoutNotification,
						urlParameters: {
							"$expand": this._sExpands
						},
						success: function(oData) {
							this._setOrgHierarchyData(this._sMISSolutionID, oData[this._sExpands].results)
								.then(() => {
									fnResolve();
								});

						}.bind(this),
						error: () => {
							fnReject();
						}
					});
				} else {
					fnResolve();
				}
			});
		},
		showDialog: function() {
			this._oDialog.open();
			return this._oDialog;
		},

		setBusyState: function(bBusyState) {
			if (this._oDialog) {
				this._oDialog.setBusy(bBusyState);
			}
		},

		closeDialog: function() {
			this._oDialog.close();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindLists: function() {
			this._orgHierarchyLookups = [];
			this._orgHierarchyTrees = [];
			this._bindOrgHierarchyTree(this._sMISSolutionID, this._sPeriodID, false);
		},

		_bindOrgHierarchyTree: function(sMISSolutionID, sPeriodID, bUseFlatList) {
			this.initData(sMISSolutionID).then(function() {
				this.setBusyState(false);
			}.bind(this));
			let oTree = this.byId("treeTableId");
			let oParameters = {};
			let sPath = "orgHierarchySublevel>/";
			if (bUseFlatList) {
				sPath += "flat/";
			} else {
				oParameters = {
					arrayNames: ["children"]
				};
			}
			sPath += sMISSolutionID;

			oTree.bindRows({
				path: sPath,
				parameters: oParameters
			});
			oTree.expandToLevel(1);

		},

		_setOrgHierarchyData: function(sMISSolutionID, aOrgHierarchyItems) {
			return new Promise((fnResolve, fnReject) => {
				let aOrgHierarchyItemsCopy = [];
				for (let i = 0; i < aOrgHierarchyItems.length; ++i) {
					let oItemCopy = jQuery.extend(false, {}, aOrgHierarchyItems[i]);
					delete oItemCopy.children;
					delete oItemCopy.parent;
					aOrgHierarchyItemsCopy.push(oItemCopy);
				}

				let aLookupTable = this._calculateLookupTable(aOrgHierarchyItems);
				let aCalculatedTreeData = this._calculateTree(aLookupTable);

				this._orgHierarchyLookups[sMISSolutionID] = aLookupTable;
				this._orgHierarchyTrees[sMISSolutionID] = aCalculatedTreeData;
				if (!this._orgHierarchyTrees.flat) {
					this._orgHierarchyTrees.flat = [];
				}
				this._orgHierarchyTrees.flat[sMISSolutionID] = this._cleanFlatList(aOrgHierarchyItemsCopy);

				// Load data to the model assigned to Dialog
				this.getModel("orgHierarchySublevel").setData(this._orgHierarchyTrees);
				//Data loaded and cleansed
				fnResolve();
			});

		},

		_calculateLookupTable: function(aOrgHierarchyItems) {
			let aLookup = [];
			if (aOrgHierarchyItems) {
				aOrgHierarchyItems.forEach(function(oItem) {
					if (!aLookup[oItem.OrgID]) {
						aLookup[oItem.OrgID] = {};
					}
					aLookup[oItem.OrgID] = oItem;
					oItem.parent = null;
					oItem.children = [];
				});
			}
			return aLookup;
		},

		_calculateTree: function(aLookupTable) {
			let aHierarchy = {
				children: []
			};
			let aLookupKeys = Object.keys(aLookupTable);
			aLookupKeys.forEach(function(sLookupKey) {
				let oItem = aLookupTable[sLookupKey];
				if (oItem.OrgParentOrgID !== "" && aLookupTable[oItem.OrgParentOrgID]) {
					let oParent = aLookupTable[oItem.OrgParentOrgID];
					if (oParent) {
						oParent.children.push(oItem);
						oItem.parent = oParent;
						oParent.children.sort(function(a, b) {
							return a.SortOrder - b.SortOrder;
						});
					}
				} else {
					aHierarchy.children.push(oItem);
				}
			});
			return aHierarchy;
		},

		_cleanFlatList: function(aFlatList) {
			aFlatList.forEach(function(oListItem) {
				delete oListItem.__metadata;
			});
			return aFlatList;
		},

		_initializeData: function() {
			this._bindLists();
		},

		_initializeDialog: function(oView, oCallerView, sDialogTitle) {
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			this._oDialog = new Dialog({
				content: oView,
				verticalScrolling: false,
				contentHeight: "60%",
				contentWidth: "60%",
				showHeader: true,
				title: sDialogTitle,
				horizontalScrolling: false,
				afterClose: function() {
					this._oDialog.destroy();
					this._oDialog = null;
				}.bind(this),
				buttons: [new Button({
					text: oBundle.getText("generalCloseButtonText"),
					visible: true,
					press: function() {
						this.closeDialog();
					}.bind(this)
				})]
			});
			this._oDialog.addStyleClass("misA2AChartDialog");
			this._oDialog.addStyleClass(MISDevice.getContentDensityClass());
			this._oDialog.setModel(new JSONModel(oCallerView.getModel()), "orgHierarchySublevel");
			this.setBusyState(true);
			oCallerView.addDependent(this._oDialog);
		},
		// /////////////////////////////////////////////////////////////////////////////
		// / Event Handler
		// ///////////////////////////////////////////////////////////////////////////

		onFilterOrgHierarchy: function(oEvent) {
			let sFilterValue = oEvent.getParameters().newValue;
			let oTree = this.byId("treeTableId");

			let aFilters = [];
			aFilters.push(new Filter({
				filters: [
					new Filter("OrgName", FilterOperator.Contains, sFilterValue),
					new Filter("OrgNameShort", FilterOperator.Contains, sFilterValue)
				],
				and: false
			}));

			let bUseFlatList = sFilterValue.length > 0;
			this._bindOrgHierarchyTree(this._sMISSolutionID, this._sPeriodID, bUseFlatList);
			if (!bUseFlatList) {
				oTree.collapseAll();
				oTree.expandToLevel(1);
			}
			oTree.toggleStyleClass("misTreeNoTreeIcon", bUseFlatList);
			oTree.getBinding("rows").filter(aFilters);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Events
		// /////////////////////////////////////////////////////////////////////////////

		onOpenA2A: function(oValue) {
			// let selectedOrgId = oEvent.getSource().data("orgData");
			if (oValue) {
				let sValue;
				switch (this._sChartType) {
					case "RRC":
					case "RRF":
					case "RT":
					case "BIRTM":
					case "SSURTM":
					case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_STATUS:
						sValue = this.onLoadRisk(oValue, this._sChartType);
						break;
					case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_TREND:
					case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_STATUS:
						sValue = this.onLoadRiskIssues(oValue, this._sChartType);
						break;
					case "RIAS":
						sValue = this.onLoadRiskIssueAction(oValue, this._sChartType);
						break;
					case "RAS":
						sValue = this.onLoadRiskAction(oValue, this._sChartType);
						break;
					default:
						// code block
				}
				return sValue;
			}
		},

		onPressA2A: function(oEvent) {
			window.open(oEvent.getSource().getProperty("href"), "_blank");
		},

		onOpenExplore: function(orgId) {
			// let selectedOrgId = oEvent.getSource().data("orgData");
			if (orgId) {
				let sValue;
				switch (this._sChartType) {
					case "RRC":
					case "RAS":
					case "RRF":
					case "RT":
					case "SSURTM":
					case "BIRTM":
					case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_STATUS:
						sValue = this.onLoadExplorer(orgId, this._sChartType, constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK);
						break;
					case "RIAS":
					case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_TREND:
					case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_STATUS:
						sValue = this.onLoadExplorer(orgId, this._sChartType, constants.ROUTING_ROUTE_NAMES.MY_AREA_RISKISSUE);
						break;
					default:
				}
				return sValue;
			}
		},

		onLoadRisk: function(selectedOrgId, sChartType) {
			let controlFilters = this.getFiltersA2A(selectedOrgId, sChartType).oCombinedFilters;
			let aModifiedFilters = controlFilters.filter(item => !item.sPath.includes("NotificationProperties"));
			let aAllNotificationFilters = controlFilters.filter(item => item.sPath.includes("NotificationProperties"));
			if (aAllNotificationFilters && aAllNotificationFilters.length > 0) {
				aModifiedFilters.push(new Filter({
					filters: aAllNotificationFilters,
					and: false
				}));
			}
			let filters = {
				controlFilters: aModifiedFilters,
				filters: this.getFiltersA2A(selectedOrgId, sChartType).aFilter,
				sorters: [new Sorter("RiskCategory", false), new Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let newUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK + "&subTab=" + constants.ROUTING_ROUTE_NAMES
				.MY_AREA_RISK + "&l=" + sFilterString;
			// window.open(openLink, "_blank");
			return newUrlStr;
		},

		onLoadRiskIssues: function(selectedOrgId, sChartType) {
			let controlFilters = this.getFiltersA2A(selectedOrgId, sChartType).oCombinedFilters;
			let aModifiedFilters = controlFilters.filter(item => !item.sPath.includes("NotificationProperties"));
			let aAllNotificationFilters = controlFilters.filter(item => item.sPath.includes("NotificationProperties"));
			if (aAllNotificationFilters && aAllNotificationFilters.length > 0) {
				aModifiedFilters.push(new Filter({
					filters: aAllNotificationFilters,
					and: false
				}));
			}
			let filters = {
				controlFilters: aModifiedFilters,
				filters: this.getFiltersA2A(selectedOrgId, sChartType).aFilter,
				sorters: [new Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let newUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK + "&subTab=" + constants.ROUTING_ROUTE_NAMES
				.MY_AREA_RISKISSUE + "&l=" + sFilterString;
			// window.open(openLink, "_blank");
			return newUrlStr;
		},

		onLoadRiskIssueAction: function(selectedOrgId, sChartType) {
			let controlFilters = this.getFiltersA2A(selectedOrgId, sChartType).oCombinedFilters;
			let aModifiedFilters = controlFilters.filter(item => !item.sPath.includes("NotificationProperties"));
			let aAllNotificationFilters = controlFilters.filter(item => item.sPath.includes("NotificationProperties"));
			let aGeneralNotificationFilters = aAllNotificationFilters.filter(item => item.sPath !==
				"NotificationProperties/IsWithoutAction" && item.sPath !== "NotificationProperties/IsWithOverdueAction" && item.sPath !==
				"NotificationProperties/IsWithoutOverdueAction");
			aAllNotificationFilters = aAllNotificationFilters.filter(item => item.sPath ===
				"NotificationProperties/IsWithoutAction" || item.sPath === "NotificationProperties/IsWithOverdueAction" || item.sPath ===
				"NotificationProperties/IsWithoutOverdueAction");

			let IsWithoutActionFilter = aAllNotificationFilters.find(item => item.sPath === "NotificationProperties/IsWithoutAction");
			let IsWithOverdueActionFilter = aAllNotificationFilters.find(item => item.sPath === "NotificationProperties/IsWithOverdueAction");
			let IsWithoutOverdueActionFilter = aAllNotificationFilters.find(item => item.sPath ===
				"NotificationProperties/IsWithoutOverdueAction");

			let oModifiedNotificationFilter, sNavigationPath;
			if (IsWithoutOverdueActionFilter && IsWithOverdueActionFilter && IsWithoutOverdueActionFilter.oValue1 === false && IsWithOverdueActionFilter
				.oValue1 === false) {
				oModifiedNotificationFilter = new sap.ui.model.Filter("NotificationProperties/IsWithoutAction", sap.ui.model.FilterOperator.EQ, true);
				aGeneralNotificationFilters.push(oModifiedNotificationFilter);
				sNavigationPath = constants.ROUTING_ROUTE_NAMES.MY_AREA_RISKISSUE;
			} else {
				if (IsWithOverdueActionFilter) {
					oModifiedNotificationFilter = new sap.ui.model.Filter("ActionFilter/ActionNotifications/IsOverdue", sap.ui.model.FilterOperator.EQ, true);
					sNavigationPath = "RiskIssueActions";
					aModifiedFilters.push(oModifiedNotificationFilter);
				} else if (IsWithoutOverdueActionFilter) {
					oModifiedNotificationFilter = new sap.ui.model.Filter("ActionFilter/ActionNotifications/IsOverdue", sap.ui.model.FilterOperator.EQ, false);
					sNavigationPath = "RiskIssueActions";
					aModifiedFilters.push(oModifiedNotificationFilter);
				}
			}
			if (aGeneralNotificationFilters.length > 0) {
				aModifiedFilters.push(new Filter({
					filters: aGeneralNotificationFilters,
					and: false
				}));
			}
			let filters = {
				controlFilters: aModifiedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.RISKISSUE).aFilter,
				sorters: [new Sorter("RiskIssueCategory1", false), new Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let newUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK + "&subTab=" + sNavigationPath + "&l=" + sFilterString;
			// window.open(openLink, "_blank");
			return newUrlStr;
		},

		onLoadRiskAction: function(selectedOrgId, sChartType) {
			let controlFilters = this.getFiltersA2A(selectedOrgId, sChartType).oCombinedFilters;
			let aModifiedFilters = controlFilters.filter(item => !item.sPath.includes("NotificationProperties"));
			let aAllNotificationFilters = controlFilters.filter(item => item.sPath.includes("NotificationProperties"));
			let aGeneralNotificationFilters = aAllNotificationFilters.filter(item => item.sPath !==
				"NotificationProperties/IsWithoutAction" && item.sPath !== "NotificationProperties/IsWithOverdueAction" && item.sPath !==
				"NotificationProperties/IsWithoutOverdueAction");
			aAllNotificationFilters = aAllNotificationFilters.filter(item => item.sPath ===
				"NotificationProperties/IsWithoutAction" || item.sPath === "NotificationProperties/IsWithOverdueAction" || item.sPath ===
				"NotificationProperties/IsWithoutOverdueAction");

			let IsWithoutActionFilter = aAllNotificationFilters.find(item => item.sPath === "NotificationProperties/IsWithoutAction");
			let IsWithOverdueActionFilter = aAllNotificationFilters.find(item => item.sPath === "NotificationProperties/IsWithOverdueAction");
			let IsWithoutOverdueActionFilter = aAllNotificationFilters.find(item => item.sPath ===
				"NotificationProperties/IsWithoutOverdueAction");


			let oModifiedNotificationFilter, sNavigationPath;
			if (IsWithoutOverdueActionFilter && IsWithOverdueActionFilter && IsWithoutOverdueActionFilter.oValue1 === false && IsWithOverdueActionFilter
				.oValue1 === false) {
				oModifiedNotificationFilter = new sap.ui.model.Filter("NotificationProperties/IsWithoutAction", sap.ui.model.FilterOperator.EQ, true);
				aGeneralNotificationFilters.push(oModifiedNotificationFilter);
				sNavigationPath = constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK;
			} else {
				if (IsWithOverdueActionFilter) {
					oModifiedNotificationFilter = new sap.ui.model.Filter("ActionFilter/ActionNotifications/IsOverdue", sap.ui.model.FilterOperator.EQ, true);
					sNavigationPath = "RiskActions";
					aModifiedFilters.push(oModifiedNotificationFilter);
				} else if (IsWithoutOverdueActionFilter) {
					oModifiedNotificationFilter = new sap.ui.model.Filter("ActionFilter/ActionNotifications/IsOverdue", sap.ui.model.FilterOperator.EQ, false);
					sNavigationPath = "RiskActions";
					aModifiedFilters.push(oModifiedNotificationFilter);
				}
			}
			if (aGeneralNotificationFilters.length > 0) {
				aModifiedFilters.push(new Filter({
					filters: aGeneralNotificationFilters,
					and: false
				}));
			}
			let filters = {
				controlFilters: aModifiedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.RISK).aFilter,
				sorters: [new Sorter("RiskCategory", false), new Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let newUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK + "&subTab=" + sNavigationPath + "&l=" + sFilterString;
			// window.open(openLink, "_blank");
			return newUrlStr;
		},

		getFiltersA2A: function(selectedOrgId, sChartType) {
			let aNormalFilters = [
				new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID),
				new Filter("PeriodID", FilterOperator.EQ, this._sPeriodID),
				new Filter("OrgID", FilterOperator.EQ, selectedOrgId)
			];
			let oCombinedFilters = [],
				aModifiedAppliedFilters, aNotificationFilters;
			switch (sChartType) {
				case "RRC":
				case "RRF":
				case "RT":
				case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_TREND:
				case "RAS":
				case "RIAS":
				case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_STATUS:
				case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_STATUS:
					aModifiedAppliedFilters = this._sFilters.filter(item => item.sPath !== "InclSublevels");
					oCombinedFilters = oCombinedFilters.concat(aModifiedAppliedFilters);
					break;
				case "BIRTM":
					aModifiedAppliedFilters = this._sFilters.filter(item => (item.sPath !== "InclSublevels" && item.sPath !== "RiskCategoryID"));
					let aDefaultBIRiskCatFilters = ['2'].map(item => new Filter("RiskCategoryID", FilterOperator.EQ, item));
					oCombinedFilters = oCombinedFilters.concat(aModifiedAppliedFilters).concat(aDefaultBIRiskCatFilters);
					break;
				case "SSURTM":
					aModifiedAppliedFilters = this._sFilters.filter(item => (item.sPath !== "InclSublevels" && item.sPath !== "RiskCategoryID"));
					let aSSURiskCatFilters = this._sFilters.filter(item => item.sPath === "RiskCategoryID");
					let aDefaultSSURiskCatFilters = ['8', '9', '11', '12', '13', '1'].map(item => new Filter("RiskCategoryID", FilterOperator.EQ, item));
					oCombinedFilters = oCombinedFilters.concat(aModifiedAppliedFilters).concat(aSSURiskCatFilters.length === 0 ?
						aDefaultSSURiskCatFilters : aSSURiskCatFilters);
					break;

			}
			return {
				aFilter: aNormalFilters,
				oCombinedFilters: oCombinedFilters
			};
		},

		getFiltersExplorer: function(selectedOrgId, sChartType, subLevelForTask) {
			let aFilters = [],
				aModifiedAppliedFilters, aNotificationFilters;
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			switch (sChartType) {
				case "RRC":
				case "RRF":
				case "RT":
				case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_STATUS:
				case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_TREND:
				case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_STATUS:
					aModifiedAppliedFilters = this._sFilters.filter(item => !item.sPath.includes("NotificationProperties"));
					aNotificationFilters = this._sFilters.filter(item => item.sPath.includes("NotificationProperties"));
					if (aNotificationFilters && aNotificationFilters.length > 0) {
						aNotificationFilters = new Filter({
							filters: aNotificationFilters,
							and: false,
							multiFilter: true
						});
						aModifiedAppliedFilters = aModifiedAppliedFilters.concat(aNotificationFilters);
					}
					aFilters = [
						new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID),
						new Filter("PeriodID", FilterOperator.EQ, this._sPeriodID),
						new Filter("OrgID", FilterOperator.EQ, selectedOrgId),
						new Filter("OriginArea", FilterOperator.EQ, "ADMIN"),
						new Filter("Inactive", FilterOperator.EQ, false)
					].concat(aModifiedAppliedFilters);
					break;
				case "RAS":
					aModifiedAppliedFilters = this._sFilters.filter(item => !item.sPath.includes("NotificationProperties"));
					aNotificationFilters = this._sFilters.filter(item => (item.sPath.includes("NotificationProperties") && item.oValue1));
					let oRiskWithoutOverDueFilter = this._sFilters.find(item => (item.sPath.includes("NotificationProperties/IsWithoutOverdueAction") && item
						.oValue1 === false));
					let oRiskWithOverdueFilter = this._sFilters.find(item => (item.sPath.includes("NotificationProperties/IsWithOverdueAction") && item
						.oValue1 === false));
					let oRiskWithoutActionFilter = this._sFilters.find(item => item.sPath.includes("NotificationProperties/IsWithoutAction"));
					if (oRiskWithoutOverDueFilter && oRiskWithOverdueFilter) {
						aNotificationFilters = aNotificationFilters.concat(oRiskWithoutActionFilter ? [] : [new Filter(
							"NotificationProperties/IsWithoutAction", FilterOperator.EQ, true)]);
					}
					if (aNotificationFilters && aNotificationFilters.length > 0) {
						aNotificationFilters = new Filter({
							filters: aNotificationFilters,
							and: false,
							multiFilter: true
						});
						aModifiedAppliedFilters = aModifiedAppliedFilters.concat(aNotificationFilters);
					}

					aFilters = [
						new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID),
						new Filter("PeriodID", FilterOperator.EQ, this._sPeriodID),
						new Filter("OrgID", FilterOperator.EQ, selectedOrgId),
						new Filter("OriginArea", FilterOperator.EQ, "ADMIN"),
						new Filter("Inactive", FilterOperator.EQ, false)
					].concat(aModifiedAppliedFilters);
					break;
				case "SSURTM":
					aModifiedAppliedFilters = this._sFilters.filter(item => (item.sPath !== "RiskCategoryMarker" && item.sPath !==
						"RiskCategoryID" && !item.sPath.includes("NotificationProperties")));
					aNotificationFilters = this._sFilters.filter(item => item.sPath.includes("NotificationProperties"));
					if (aNotificationFilters && aNotificationFilters.length > 0) {
						aNotificationFilters = new Filter({
							filters: aNotificationFilters,
							and: false,
							multiFilter: true
						});
						aModifiedAppliedFilters = aModifiedAppliedFilters.concat(aNotificationFilters);
					}
					let aSSURiskCatFilters = this._sFilters.filter(item => item.sPath === "RiskCategoryID");
					let aDefaultSSURiskCatFilters = ['8', '9', '11', '12', '13', '1'].map(item => new Filter("RiskCategoryID", FilterOperator.EQ, item));
					aModifiedAppliedFilters = aModifiedAppliedFilters.concat(aSSURiskCatFilters.length === 0 ? aDefaultSSURiskCatFilters :
						aSSURiskCatFilters);
					aFilters = [
						new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID),
						new Filter("PeriodID", FilterOperator.EQ, this._sPeriodID),
						new Filter("OrgID", FilterOperator.EQ, selectedOrgId),
						new Filter("OriginArea", FilterOperator.EQ, "ADMIN"),
						new Filter("Inactive", FilterOperator.EQ, false)
					].concat(aModifiedAppliedFilters);
					break;
				case "BIRTM":
					aModifiedAppliedFilters = this._sFilters.filter(item => (item.sPath !== "RiskCategoryMarker" && item.sPath !==
						"RiskCategoryID" && !item.sPath.includes("NotificationProperties")));
					aNotificationFilters = this._sFilters.filter(item => item.sPath.includes("NotificationProperties"));
					if (aNotificationFilters && aNotificationFilters.length > 0) {
						aNotificationFilters = new Filter({
							filters: aNotificationFilters,
							and: false,
							multiFilter: true
						});
						aModifiedAppliedFilters = aModifiedAppliedFilters.concat(aNotificationFilters);
					}
					let aDefaultBIRiskCatFilters = ['2'].map(item => new Filter("RiskCategoryID", FilterOperator.EQ, item));
					aModifiedAppliedFilters = aModifiedAppliedFilters.concat(aDefaultBIRiskCatFilters);
					aFilters = [
						new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID),
						new Filter("PeriodID", FilterOperator.EQ, this._sPeriodID),
						new Filter("OrgID", FilterOperator.EQ, selectedOrgId),
						new Filter("OriginArea", FilterOperator.EQ, "ADMIN"),
						new Filter("Inactive", FilterOperator.EQ, false)
					].concat(aModifiedAppliedFilters);
					break;
				case "RIAS":
					aModifiedAppliedFilters = this._sFilters.filter(item => !item.sPath.includes("NotificationProperties"));
					aNotificationFilters = this._sFilters.filter(item => (item.sPath.includes("NotificationProperties") && item.oValue1));
					let oRiskIssueWithoutOverDueFilter = this._sFilters.find(item => (item.sPath.includes("NotificationProperties/IsWithoutOverdueAction") &&
						item.oValue1 === false));
					let oRiskIssueWithOverdueFilter = this._sFilters.find(item => (item.sPath.includes("NotificationProperties/IsWithOverdueAction") && item
						.oValue1 === false));
					let oRiskIssueWithoutActionFilter = this._sFilters.find(item => item.sPath.includes("NotificationProperties/IsWithoutAction"));
					if (oRiskIssueWithoutOverDueFilter && oRiskIssueWithOverdueFilter) {
						aNotificationFilters = aNotificationFilters.concat(oRiskIssueWithoutActionFilter ? [] : [new Filter(
							"NotificationProperties/IsWithoutAction", FilterOperator.EQ, true)]);

					}
					if (aNotificationFilters && aNotificationFilters.length > 0) {
						aNotificationFilters = new Filter({
							filters: aNotificationFilters,
							and: false,
							multiFilter: true
						});
						aModifiedAppliedFilters = aModifiedAppliedFilters.concat(aNotificationFilters);
					}

					aFilters = [
						new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID),
						new Filter("PeriodID", FilterOperator.EQ, this._sPeriodID),
						new Filter("OrgID", FilterOperator.EQ, selectedOrgId),
						new Filter("OriginArea", FilterOperator.EQ, "ADMIN"),
						new Filter("Inactive", FilterOperator.EQ, false)
					].concat(aModifiedAppliedFilters);
					break;
				default:
					break;
			}
			return aFilters;
		},

		getSortersSublevel: function() {
			let aSorter = {
				"SharedOrgNameShort": false,
				'SharedOrgName': false,
				'Subject': false
			};
			return aSorter;
		},

		getSorterForExplorer: function(trigger) {
			let aSorter;
			switch (trigger) {
				case "RRC":
				case "RRF":
				case "RT":
				case "BIRTM":
				case "SSURTM":
				case "RAS":
				case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_STATUS:
				case constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_TREND:
					aSorter = [
						new Sorter("SharedOrgNameShort", false),
						new Sorter("SharedOrgName", false),
						new Sorter("RiskCategory", false),
						new Sorter("Subject", false)
					];
					break;
				case "RIAS":
					aSorter = [
						new Sorter("SharedOrgNameShort", false),
						new Sorter("SharedOrgName", false),
						new Sorter("Subject", false)
					];
					break;
				default:
					break;
			}
			return aSorter;
		},

		onLoadExplorer: function(selectedOrgId, sChartType, trigger) {
			let filters = {
				controlFilters: [],
				filters: this.getFiltersExplorer(selectedOrgId, sChartType),
				sorters: this.getSorterForExplorer(sChartType)
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let openLink = copyLink.replace(location.hash + '&', "#/Explorer/" + trigger + "?");
			// window.open(openLink, "_blank");
			return openLink;
		},

		_formatterForHtml: function(orgName, orgCount, orgId) {
			if (orgName && orgCount > -1 && orgId) {
				let urlLink = this.onOpenExplore(orgId);
				return ("<a style=\"color:#006F7A;\" href='" + urlLink + "'/>" + orgName + " <strong>(" + orgCount +
					")</strong></a>");
			}
		}
	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	RiskLiveChartSublevel.createController = function(oCallerView, sDensityStyleClass,
		mParameters) {
		return sap.ui.view({
			viewName: "mis.features.dashboards.dynamicEngine.chartSublevel.RiskLiveChartSublevel",
			type: ViewType.XML,
			async: true
		}).loaded().then(function(oView) {
			oView.addStyleClass(sDensityStyleClass);
			let oController = oView.getController();
			oView.setModel(oCallerView.getModel("i18n"), "i18n");

			oController._initializeDialog(oView, oCallerView, mParameters.dialogTitle);

			return oController;
		});
	};

	return RiskLiveChartSublevel;
});