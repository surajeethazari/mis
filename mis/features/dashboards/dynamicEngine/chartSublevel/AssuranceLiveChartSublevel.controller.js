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
	Button, BaseController, Dialog, Filter, FilterOperator, Sorter,
	constants, MISDevice, ViewType, TableLinkUtil, JSONModel
) {
	"use strict";

	let AssuranceLiveChartSublevel = BaseController.extend("mis.features.dashboards.dynamicEngine.chartSublevel.AssuranceLiveChartSublevel", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oDialog: null,
		_orgHierarchyLookups: [],
		_orgHierarchyTrees: [],
		_sIncludeSublevel: null,
		_sMISSolutionID: null,
		_sNotificationType: null,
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
				"sTextObject": ""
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
			this._sIncludeSublevel = mParameters.filters.InclSublevels;
			this._sNotificationType = mParameters.notification ? Object.keys(mParameters.notification)[0] : "";
			this._sTextObject = mParameters.textObject;
			this._sFilters = mParameters.filters;
			this._sExpands = mParameters.expands;
			this._sTileID = mParameters.filters.TileType;
			this._oNFStartDate = mParameters.StartDate;

			this._oViewModel.setProperty("/sTextObject", mParameters.textObject);
		},

		createSorters: function(aSorter) {
			if (aSorter) {
				let sortArray = new Array();
				for (let property in aSorter) {
					sortArray.push(new Sorter(property, aSorter[property]));
				}
				return sortArray;
			} else {
				return [];
			}
		},

		createFilters: function(aFilters, oBundle) {
			if (aFilters) {
				let individualFilterArray = new Array();
				for (let property in aFilters) {
					//this if condition to check multiple filters
					if (typeof aFilters[property] === "object") {
						let andFilterArray = new Array();
						if (property === "Notification") {
							aFilters[property].forEach(function(notificationObj) {
								andFilterArray.push(new Filter(Object.keys(notificationObj)[0], FilterOperator.EQ,
									true));
							});
						} else if (property === "RiskTrmID") {
							aFilters[property].forEach(function(andFilter) {
								andFilterArray.push(new Filter(property, FilterOperator.Contains,
									andFilter));
							});
						} else if (property === "ChangedAt") {
							individualFilterArray.push(new Filter(property, FilterOperator.LE,
								aFilters[property]));
						} else if (property === "StartDate") {
							let oFirstFilter = new Filter(property, FilterOperator.GE, aFilters[property][0]);
							let oSecondFilter = new Filter(property, FilterOperator.LE, aFilters[property][1]);

							let oCombinedDateFilter = new Filter({
								filters: [oFirstFilter, oSecondFilter],
								and: true
							});
							individualFilterArray.push(oCombinedDateFilter);
						} else {
							aFilters[property].forEach(function(andFilter) {
								andFilterArray.push(new Filter(property, FilterOperator.EQ,
									andFilter));
							});
						}
						if (andFilterArray.length > 0) {
							individualFilterArray.push(new Filter({
								filters: andFilterArray,
								and: false
							}));
						}
					} else {
						if (oBundle && property === oBundle.getText("indicatorPropertyPerspective")) {
							individualFilterArray.push(new Filter(property, FilterOperator.Contains,
								aFilters[property]));
						} else if (property === "DashboardPosition") {
							individualFilterArray.push(new Filter(property, FilterOperator.NE,
								aFilters[property]));
						} else if (property === "StartDate") {
							individualFilterArray.push(new Filter(property, FilterOperator.GE,
								aFilters[property][0]));
							individualFilterArray.push(new Filter(property, FilterOperator.LE,
								aFilters[property][1]));
						} else if (aFilters[property] !== "") {
							if (property === "ChangedAt") {
								individualFilterArray.push(new Filter(property, FilterOperator.LE,
									aFilters[property]));
							} else {
								individualFilterArray.push(new Filter(property, FilterOperator.EQ,
									aFilters[property]));
							}
						}
					}
				};
				let oCombinedFilters = new Filter({
					filters: individualFilterArray,
					and: true
				});
				return oCombinedFilters;
			} else {
				return [];
			}

		},

		initData(sMISSolutionID) {
			return new Promise((fnResolve, fnReject) => {
				if (!this._orgHierarchyLookups[sMISSolutionID] && this._sPeriodID) {
					let sPath = "/A2ALiveAssuranceReportSet(ObjectType='" + this._sTextObject + "',MISSolutionID='" + this._sMISSolutionID +
						"',PeriodID='" + this._sPeriodID + "',OrgID='" + this._sOrgId +
						"')";
					let aFilters = Object.assign({}, this._sFilters);
					delete aFilters.RelatedFindingCompleted;
					delete aFilters.RelatedActionCompleted;
					this._oModel.read(sPath, {
						filters: [this.createFilters(aFilters)],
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
				switch (this._sTextObject) {
					case constants.TEXT_OBJECT_TYPES.ACTIVITY:
						sValue = this.onLoadActivity(oValue, constants.TEXT_OBJECT_TYPES.ACTIVITY);
						break;
					case constants.TEXT_OBJECT_TYPES.FINDING:
						sValue = this.onLoadFinding(oValue, constants.TEXT_OBJECT_TYPES.FINDING);
						break;
					case constants.TEXT_OBJECT_TYPES.ACTION:
						sValue = this.onLoadAction(oValue, constants.TEXT_OBJECT_TYPES.ACTION);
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
				switch (this._sTextObject) {
					case constants.TEXT_OBJECT_TYPES.ACTIVITY:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTIVITY_SINGLE);
						break;
					case constants.TEXT_OBJECT_TYPES.FINDING:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_FINDING_SINGLE);
						break;
					case constants.TEXT_OBJECT_TYPES.ACTION:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCEACTIONS);
						break;
					default:
				}
				return sValue;
			}
		},

		onLoadActivity: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.ACTIVITY).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.ACTIVITY).aFilter,
				sorters: [new sap.ui.model.Sorter("Status/ID", false), new sap.ui.model.Sorter("ActivityType/SortOrder", false), new sap.ui.model.Sorter(
					"Subject", false)]
			};
			let replaceString = {
				[constants.ROUTING_ROUTE_NAMES.CHART_VIEW]: constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCE + "&subTab=" + constants.ROUTING_ROUTE_NAMES
					.MY_AREA_ACTIVITY,
				[this._sOrgId]: selectedOrgId
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let newUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCE + "&subTab=" + constants.ROUTING_ROUTE_NAMES
				.MY_AREA_ACTIVITY + "&l=" + sFilterString;
			// window.open(openLink, "_blank");
			return newUrlStr;
		},

		onLoadFinding: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.FINDING).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.FINDING).aFilter,
				sorters: [new sap.ui.model.Sorter("ActivityInfo/Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let newUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCE + "&subTab=" + constants.ROUTING_ROUTE_NAMES
				.MY_AREA_FINDING + "&orgUnitOnly=true&l=" + sFilterString;
			// window.open(openLink, "_blank");
			return newUrlStr;
		},

		onLoadAction: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.ACTION).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.ACTION).aFilter,
				sorters: [new sap.ui.model.Sorter("DueDate", false), new sap.ui.model.Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let newUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCE + "&subTab=" + constants.ROUTING_ROUTE_NAMES
				.MY_AREA_ACTION + "&orgUnitOnly=true" + "&l=" + sFilterString;
			// window.open(openLink, "_blank");
			return newUrlStr;
		},

		getFiltersA2A: function(selectedOrgId, trigger) {
			let aNormalFilters = [];
			let oCombinedFilters = [];
			let oBundle = this.getView().getModel("i18n").getResourceBundle();

			switch (trigger) {
				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId
					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						"Shared": this._sFilters.Shared,
						"FilterFunctionAreaID": this._sFilters.ActivityFilterFunctionAreaID ? this._sFilters.ActivityFilterFunctionAreaID : "",
						"FilterRiskCategoryID": this._sFilters.FilterRiskCategoryID ? this._sFilters.FilterRiskCategoryID : "",
						"Status/ID": this._sFilters["Status/ID"] ? this._sFilters["Status/ID"] : "",
						"ActivityType/ID": this._sFilters["ActivityType/ID"] ? this._sFilters["ActivityType/ID"] : this._sFilters[
							"ActivityInfo/ActivityTypeIDFilter"] ? this._sFilters["ActivityInfo/ActivityTypeIDFilter"] : "",
						"WithoutFinding": this._sFilters["WithoutFinding"] ? this._sFilters["WithoutFinding"] : ""
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sFilters.RelatedFindingCompleted ? {
						"RelatedFindingCompleted": true
					} : {}));
					break;
				case constants.TEXT_OBJECT_TYPES.FINDING:
					if (this._sTileID !== undefined && this._sTileID === constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS) {
						aNormalFilters = this.createFilters(Object.assign({}, {
							"MISSolutionID": this._sMISSolutionID,
							"PeriodID": this._sPeriodID,
							"OrgID": selectedOrgId,
							"SharedOrgID": selectedOrgId,
						}));
						oCombinedFilters = this.createFilters(Object.assign({}, {
							// "InclSublevels": this._sFilters["InclSublevels"],
							// "Inactive": false,
							"Shared": this._sFilters.Shared,
							"FilterFunctionAreaID": this._sFilters.FindingFilterFunctionAreaID ? this._sFilters
								.FindingFilterFunctionAreaID : "",
							"AssuranceClassification/Classification": this._sFilters["AssuranceClassification/Classification"] ? this._sFilters[
								"AssuranceClassification/Classification"] : "",
							"Status/ID": this._sFilters["Status/ID"] ? this._sFilters["Status/ID"] : "",
							"FilterRiskCategoryID": this._sFilters.FilterRiskCategoryID ? this._sFilters.FilterRiskCategoryID : "",
							"ActivityInfo/ActivityTypeIDFilter": this._sFilters["ActivityInfo/ActivityTypeIDFilter"] ? this._sFilters[
								"ActivityInfo/ActivityTypeIDFilter"] : "",
							"NotificationProperties/IsWithoutAction": this._sFilters["NotificationProperties/IsWithoutAction"] ? this._sFilters[
								"NotificationProperties/IsWithoutAction"] : "",
							"StartDate": this._oNFStartDate
						}, this._sFilters.ChangedAt ? {
							"ChangedAt": this._sFilters.ChangedAt
						} : {}, this._sFilters.RelatedActionCompleted ? {
							"RelatedActionCompleted": true
						} : {}));
					} else {
						aNormalFilters = this.createFilters(Object.assign({}, {
							"MISSolutionID": this._sMISSolutionID,
							"PeriodID": this._sPeriodID,
							"OrgID": selectedOrgId,
							"SharedOrgID": selectedOrgId,

						}));
						oCombinedFilters = this.createFilters(Object.assign({}, {
							// "InclSublevels": this._sFilters["InclSublevels"],
							// "Inactive": false,
							"Shared": this._sFilters.Shared,
							"FilterFunctionAreaID": this._sFilters.FindingFilterFunctionAreaID ? this._sFilters
								.FindingFilterFunctionAreaID : "",
							"AssuranceClassification/Classification": this._sFilters["AssuranceClassification/Classification"] ? this._sFilters[
								"AssuranceClassification/Classification"] : "",
							"Status/ID": this._sFilters["Status/ID"] ? this._sFilters["Status/ID"] : "",
							"FilterRiskCategoryID": this._sFilters.FilterRiskCategoryID ? this._sFilters.FilterRiskCategoryID : "",
							"ActivityInfo/ActivityTypeIDFilter": this._sFilters["ActivityInfo/ActivityTypeIDFilter"] ? this._sFilters[
								"ActivityInfo/ActivityTypeIDFilter"] : "",
							"NotificationProperties/IsWithoutAction": this._sFilters["NotificationProperties/IsWithoutAction"] ? this._sFilters[
								"NotificationProperties/IsWithoutAction"] : ""
						}, this._sFilters.ChangedAt ? {
							"ChangedAt": this._sFilters.ChangedAt
						} : {}, this._sFilters.RelatedActionCompleted ? {
							"RelatedActionCompleted": true
						} : {}));
					}
					break;
				case constants.TEXT_OBJECT_TYPES.ACTION:
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"AffectedOrgID": selectedOrgId,
						"SharedOrgID": selectedOrgId,
						"OrgUnitOnly": true
					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						// "Shared": this._sFilters.Shared,
						// "Inactive": false,
						"StatusID": this._sFilters["Status/ID"] ? this._sFilters["Status/ID"] : "",
						"FindingFilter/FindingFunctionArea": this._sFilters["FindingFilterFunctionAreaID"] ? this._sFilters[
							"FindingFilterFunctionAreaID"] : "",
						"FindingFilter/FindingClassification": this._sFilters["FindingFilter/FindingClassification"] ? this._sFilters[
							"FindingFilter/FindingClassification"] : "",
						"NotificationProperties/IsOverdue": this._sFilters["NotificationProperties/IsOverdue"] ? this._sFilters[
							"NotificationProperties/IsOverdue"] : "",
						"ActivityFilter/ActivityType/ID": this._sFilters["ActivityFilter/ActivityType/ID"] ? this._sFilters[
							"ActivityFilter/ActivityType/ID"] : "",
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}));
					break;
			}
			return {
				aFilter: aNormalFilters.aFilters,
				oCombinedFilters: oCombinedFilters.aFilters
			};
		},

		getFiltersExplorer: function(selectedOrgId, trigger, subLevelForTask) {
			let aFilters = [];
			let oBundle = this.getView().getModel("i18n").getResourceBundle();

			switch (trigger) {
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_FINDING_SINGLE:
					if (this._sTileID !== undefined && this._sTileID === constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS) {
						aFilters = this.createFilters(Object.assign({}, {
							//BE FilterName: value
							"PeriodID": this._sPeriodID,
							"MISSolutionID": this._sMISSolutionID,
							"OrgID": selectedOrgId,
							"OriginArea": "ADMIN",
							"InclSublevels": this._sFilters["InclSublevels"],
							"Inactive": false,
							"Shared": this._sFilters.Shared,
							"FilterFunctionAreaID": this._sFilters.FindingFilterFunctionAreaID ? this._sFilters
								.FindingFilterFunctionAreaID : "",
							"AssuranceClassification/Classification": this._sFilters["AssuranceClassification/Classification"] ? this._sFilters[
								"AssuranceClassification/Classification"] : "",
							"FilterRiskCategoryID": this._sFilters.FilterRiskCategoryID ? this._sFilters.FilterRiskCategoryID : "",
							"ActivityInfo/ActivityTypeIDFilter": this._sFilters["ActivityInfo/ActivityTypeIDFilter"] ? this._sFilters[
								"ActivityInfo/ActivityTypeIDFilter"] : "",
							"Status/ID": this._sFilters["Status/ID"] ? this._sFilters["Status/ID"] : "",
							"NotificationProperties/IsWithoutAction": this._sFilters["NotificationProperties/IsWithoutAction"] ? this._sFilters[
								"NotificationProperties/IsWithoutAction"] : "",
							"StartDate": this._oNFStartDate
						}, this._sFilters.ChangedAt ? {
							"ChangedAt": this._sFilters.ChangedAt
						} : {}, this._sFilters.RelatedActionCompleted ? {
							"RelatedActionCompleted": true
						} : {}));
					} else {
						aFilters = this.createFilters(Object.assign({}, {
							//BE FilterName: value
							"PeriodID": this._sPeriodID,
							"MISSolutionID": this._sMISSolutionID,
							"OrgID": selectedOrgId,
							"OriginArea": "ADMIN",
							"InclSublevels": this._sFilters["InclSublevels"],
							"Inactive": false,
							"Shared": this._sFilters.Shared,
							"FilterFunctionAreaID": this._sFilters.FindingFilterFunctionAreaID ? this._sFilters
								.FindingFilterFunctionAreaID : "",
							"AssuranceClassification/Classification": this._sFilters["AssuranceClassification/Classification"] ? this._sFilters[
								"AssuranceClassification/Classification"] : "",
							"FilterRiskCategoryID": this._sFilters.FilterRiskCategoryID ? this._sFilters.FilterRiskCategoryID : "",
							"ActivityInfo/ActivityTypeIDFilter": this._sFilters["ActivityInfo/ActivityTypeIDFilter"] ? this._sFilters[
								"ActivityInfo/ActivityTypeIDFilter"] : "",
							"Status/ID": this._sFilters["Status/ID"] ? this._sFilters["Status/ID"] : "",
							"NotificationProperties/IsWithoutAction": this._sFilters["NotificationProperties/IsWithoutAction"] ? this._sFilters[
								"NotificationProperties/IsWithoutAction"] : "",
						}, this._sFilters.ChangedAt ? {
							"ChangedAt": this._sFilters.ChangedAt
						} : {}, this._sFilters.RelatedActionCompleted ? {
							"RelatedActionCompleted": true
						} : {}));
					}
					break;
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTIVITY_SINGLE:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": this._sFilters["InclSublevels"],
						"Inactive": false,
						"Shared": this._sFilters.Shared,
						"Status/ID": this._sFilters["Status/ID"] ? this._sFilters["Status/ID"] : "",
						"FilterFunctionAreaID": this._sFilters.ActivityFilterFunctionAreaID ? this._sFilters.ActivityFilterFunctionAreaID : "",
						"FilterRiskCategoryID": this._sFilters.FilterRiskCategoryID ? this._sFilters.FilterRiskCategoryID : "",
						"ActivityType/ID": this._sFilters["ActivityType/ID"] ? this._sFilters["ActivityType/ID"] : this._sFilters[
							"ActivityInfo/ActivityTypeIDFilter"] ? this._sFilters["ActivityInfo/ActivityTypeIDFilter"] : "",
						"WithoutFinding": this._sFilters["WithoutFinding"] ? this._sFilters["WithoutFinding"] : ""
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sFilters.RelatedFindingCompleted ? {
						"RelatedFindingCompleted": true
					} : {}));
					break;
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCEACTIONS:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": this._sFilters["InclSublevels"],
						"Shared": this._sFilters.Shared,
						"OrgUnitOnly": true,
						"FindingFilter/FindingFunctionArea": this._sFilters["FindingFilterFunctionAreaID"] ? this._sFilters[
							"FindingFilterFunctionAreaID"] : "",
						"FindingFilter/FindingClassification": this._sFilters["FindingFilter/FindingClassification"] ? this._sFilters[
							"FindingFilter/FindingClassification"] : "",
						"FindingFilter/FindingRiskCategory": this._sFilters["FindingFilter/FindingRiskCategory"] ? this._sFilters[
							"FindingFilter/FindingRiskCategory"] : "",
						"ActivityFilter/ActivityType/ID": this._sFilters["ActivityFilter/ActivityType/ID"] ? this._sFilters[
							"ActivityFilter/ActivityType/ID"] : "",
						"StatusID": this._sFilters["Status/ID"] ? this._sFilters["Status/ID"] : "",
						"NotificationProperties/IsOverdue": this._sFilters["NotificationProperties/IsOverdue"] ? this._sFilters[
							"NotificationProperties/IsOverdue"] : ""
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}));
					break;
				default:
					break;
			}
			return aFilters.aFilters;
		},

		getSortersSublevel: function() {
			let aSorter = {
				"SharedOrgNameShort": false,
				'SharedOrgName': false,
				'Subject': false
			};
			return aSorter;
		},

		onLoadExplorer: function(selectedOrgId, trigger, subLevelForTask) {
			let filters = {
				controlFilters: [],
				filters: this.getFiltersExplorer(selectedOrgId, trigger, subLevelForTask),
				sorters: this.createSorters(this.getSortersSublevel())
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let regex = /[?&]l=([^&#]*)/;
			let match = regex.exec(copyLink);
			let lValue = match ? match[1] : null;
			let openLink = location.origin + location.pathname + "#/Explorer/" + trigger + "?l=" + lValue;
			// window.open(openLink, "_blank");
			return openLink;
		},

		_formatterForHtml: function(orgName, orgCount, orgId, sTextObject) {
			if (orgName && orgCount > -1 && orgId) {
				if (sTextObject !== "AsC") {
					let urlLink = this.onOpenExplore(orgId);
					return ("<a style=\"color:#006F7A;\" href='" + urlLink + "'/>" + orgName + " <strong>(" + orgCount +
						")</strong></a>");
				} else {
					return ("<plaintext>" + orgName + "<strong> (" + orgCount + ")<strong></plaintext>");
				}
			}
		}
	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	AssuranceLiveChartSublevel.createController = function(oCallerView, sDensityStyleClass,
		mParameters) {
		return sap.ui.view({
			viewName: "mis.features.dashboards.dynamicEngine.chartSublevel.AssuranceLiveChartSublevel",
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

	return AssuranceLiveChartSublevel;
});