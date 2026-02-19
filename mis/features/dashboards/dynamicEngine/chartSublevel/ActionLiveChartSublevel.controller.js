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

	let ActionLiveChartSublevel = BaseController.extend("mis.features.dashboards.dynamicEngine.chartSublevel.ChartSublevel", {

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
				"sChartType": "",
				"bShowOnlyAssuranceActions": false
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
			this._bShowOnlyAssuranceActions = mParameters.bShowOnlyAssuranceActions;

			this._oViewModel.setProperty("/sChartType", mParameters.ChartType);
			this._oViewModel.setProperty("/bShowOnlyAssuranceActions", mParameters.bShowOnlyAssuranceActions);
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
							this.NotOverdueStartDate = new Date(oData.NotiDueDateStart);
							this.NotOverdueEndDate = new Date(oData.NotiDueDateEnd);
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
					case constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE:
					case constants.ACTION_REPORT_CHART_TYPES.ACTION_STATUS:
					case constants.ACTION_REPORT_CHART_TYPES.ACTION_OUTCOME:
					case constants.ACTION_REPORT_CHART_TYPES.ACTION_CR:
					case constants.ACTION_REPORT_CHART_TYPES.ACTION_PRIORITY:
						sValue = this.onLoadAction(oValue, this._sChartType);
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
					case constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE:
					case constants.ACTION_REPORT_CHART_TYPES.ACTION_STATUS:
					case constants.ACTION_REPORT_CHART_TYPES.ACTION_OUTCOME:
					case constants.ACTION_REPORT_CHART_TYPES.ACTION_CR:
					case constants.ACTION_REPORT_CHART_TYPES.ACTION_PRIORITY:
						sValue = this._bShowOnlyAssuranceActions ? this.onLoadExplorer(orgId, this._sChartType, constants.ROUTING_ROUTE_NAMES
								.MY_AREA_ASSURANCEACTIONS) :
							this.onLoadExplorer(orgId, this._sChartType, constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION);
						break;
					default:
				}
				return sValue;
			}
		},

		onLoadAction: function(selectedOrgId, sChartType) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, sChartType).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, sChartType).aFilter,
				sorters: [new Sorter("DueDate", false), new Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let newUrlStr = "";
			if (this._bShowOnlyAssuranceActions) {
				newUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
					constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCE + "&subTab=" + constants.ROUTING_ROUTE_NAMES
					.MY_AREA_ACTION + "&orgUnitOnly=true" + "&l=" + sFilterString;
			} else {
				newUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
					constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION + "&subTab=ActionRegister" + "&l=" + sFilterString;
			}
			return newUrlStr;
		},

		getFiltersA2A: function(selectedOrgId, sChartType) {
			let aNormalFilters = [
				new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID),
				new Filter("PeriodID", FilterOperator.EQ, this._sPeriodID)
			];
			let oCombinedFilters = [],
				aModifiedAppliedFilters = this._sFilters.filter(item => item.sPath !== "InclSublevels" && item.sPath !== "OriginArea" && item.sPath !==
					"IsAssurAction"),
				aNotificationFilter = this._sFilters.filter(item => item.sPath === "NotificationProperties/IsNew" || item.sPath ===
					"NotificationProperties/IsOnGoing");
			if (this._bShowOnlyAssuranceActions) {
				aNormalFilters = aNormalFilters.concat([
					new Filter("AffectedOrgID", FilterOperator.EQ, selectedOrgId),
					new Filter("SharedOrgID", FilterOperator.EQ, selectedOrgId),
					new Filter("OrgUnitOnly", FilterOperator.EQ, true)
				]);
				oCombinedFilters = oCombinedFilters.concat([
					new Filter("OrgID", FilterOperator.EQ, selectedOrgId)
				]);
			} else {
				aNormalFilters = aNormalFilters.concat([
					new Filter("OrgID", FilterOperator.EQ, selectedOrgId)
				]);
			}
			switch (sChartType) {
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE:
					if (aNotificationFilter.length > 0) {
						aModifiedAppliedFilters = aModifiedAppliedFilters.filter(item => item.sPath !== "NotificationProperties/IsNew" && item.sPath !==
							"NotificationProperties/IsOnGoing");
						oCombinedFilters.push(new Filter("DueDate", FilterOperator.GE, this.NotOverdueStartDate));
						oCombinedFilters.push(new Filter("DueDate", FilterOperator.LE, this.NotOverdueEndDate));
					}
					oCombinedFilters = oCombinedFilters.concat(aModifiedAppliedFilters);
					break;
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_STATUS:
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_OUTCOME:
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_CR:
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_PRIORITY:
					oCombinedFilters = oCombinedFilters.concat(aModifiedAppliedFilters);
					break;
				default:
					//code block
			}
			return {
				aFilter: aNormalFilters,
				oCombinedFilters: oCombinedFilters
			};
		},

		getFiltersExplorer: function(selectedOrgId, sChartType, subLevelForTask) {
			let aFilters = [],
				aNotificationFilter = this._sFilters.filter(item => item.sPath === "NotificationProperties/IsNew" || item.sPath ===
					"NotificationProperties/IsOnGoing"),
				aModifiedAppliedFilters = this._sFilters.filter(item => item.sPath !== "OriginArea" && item.sPath !== "IsAssurAction");
			let aNormalFilters = [
				new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID),
				new Filter("PeriodID", FilterOperator.EQ, this._sPeriodID),
				new Filter("OrgID", FilterOperator.EQ, selectedOrgId),
				new Filter("OriginArea", FilterOperator.EQ, "ADMIN"),
				new Filter("Inactive", FilterOperator.EQ, false)
			];
			if (this._bShowOnlyAssuranceActions) {
				aFilters = aFilters.concat([
					new Filter("AffectedOrgID", FilterOperator.EQ, selectedOrgId),
					new Filter("SharedOrgID", FilterOperator.EQ, selectedOrgId),
					new Filter("OrgUnitOnly", FilterOperator.EQ, true)
				]);
			}
			switch (sChartType) {
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE:
					if (aNotificationFilter.length > 0) {
						aModifiedAppliedFilters = aModifiedAppliedFilters.filter(item => item.sPath !== "NotificationProperties/IsNew" && item.sPath !==
							"NotificationProperties/IsOnGoing");
						aFilters.push(new Filter("DueDate", FilterOperator.GE, this.NotOverdueStartDate));
						aFilters.push(new Filter("DueDate", FilterOperator.LE, this.NotOverdueEndDate));
					}
					aFilters = aFilters.concat(aNormalFilters, aModifiedAppliedFilters);
					break;
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_STATUS:
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_OUTCOME:
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_CR:
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_PRIORITY:
					aFilters = aFilters.concat(aNormalFilters, aModifiedAppliedFilters);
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
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE:
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_STATUS:
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_OUTCOME:
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_CR:
				case constants.ACTION_REPORT_CHART_TYPES.ACTION_PRIORITY:
					aSorter = [
						new Sorter("DueDate", false),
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

	ActionLiveChartSublevel.createController = function(oCallerView, sDensityStyleClass,
		mParameters) {
		return sap.ui.view({
			viewName: "mis.features.dashboards.dynamicEngine.chartSublevel.ActionLiveChartSublevel",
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

	return ActionLiveChartSublevel;
});