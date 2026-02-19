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
	FilterOperator, Sorter, constants, MISDevice, ViewType, TableLinkUtil, JSONModel
) {
	"use strict";

	let A2AChartSublevel = BaseController.extend("mis.features.dashboards.dynamicEngine.chartSublevel.A2AChartSublevel", {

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
				let notificationFilterArray = new Array();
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
							} else if (property.includes("NotificationProperties")) {
								notificationFilterArray.push(new Filter(property, FilterOperator.EQ,
									aFilters[property]));
							} else {
								individualFilterArray.push(new Filter(property, FilterOperator.EQ,
									aFilters[property]));
							}
						}
					}
				};
				if (notificationFilterArray.length > 0) {
					individualFilterArray.push(new Filter({
						filters: notificationFilterArray,
						and: false
					}));
				}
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
					let aFilters = Object.assign({}, this._sFilters);
					delete aFilters.RelatedFindingCompleted;
					delete aFilters.RelatedActionCompleted;
					let sPath = "/A2AChartSet(MISSolutionID='" + this._sMISSolutionID + "',PeriodID='" + this._sPeriodID + "',OrgID='" + this._sOrgId +
						"')";
					this._oModel.read(sPath, {
						filters: [this.createFilters(aFilters)],
						urlParameters: {
							"$expand": typeof(this._sExpands) === "object" ? this._sExpands[0] + "/" + this._sExpands[1] : this._sExpands
						},
						success: function(oData) {
							this._setOrgHierarchyData(this._sMISSolutionID, oData[this._sExpands[0]].results[0][this._sExpands[1]].results)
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
					case constants.TEXT_OBJECT_TYPES.ACTION:
						sValue = this.onLoadActions(oValue, constants.TEXT_OBJECT_TYPES.ACTION);
						break;
					case constants.TEXT_OBJECT_TYPES.TASK:
						sValue = this.onLoadExplorer(oValue, constants.ROUTING_ROUTE_NAMES.MY_AREA_TASK_SINGLE, true);
						break;
					case constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT:
						sValue = this.onLoadAssurance(oValue, constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT);
						break;
					case constants.TEXT_OBJECT_TYPES.ASSURANCE_FOR_CLOSURE:
						if (this._sFilters.RelatedFindingCompleted) {
							sValue = this.onLoadActivity(oValue, constants.TEXT_OBJECT_TYPES.ACTIVITY);
						} else {
							sValue = this.onLoadFinding(oValue, constants.TEXT_OBJECT_TYPES.FINDING);
						}
						break;
					case constants.TEXT_OBJECT_TYPES.RISK:
						sValue = this.onLoadRisk(oValue, constants.TEXT_OBJECT_TYPES.RISK);
						break;
					case constants.TEXT_OBJECT_TYPES.RISKISSUE:
						sValue = this.onLoadRiskIssue(oValue, constants.TEXT_OBJECT_TYPES.RISKISSUE);
						break;
					case constants.TEXT_OBJECT_TYPES.TRMRISK:
						sValue = this.onLoadTaskRisk(oValue, constants.TEXT_OBJECT_TYPES.TRM);
						break;
					case constants.TEXT_OBJECT_TYPES.ACTIVITY:
						sValue = this.onLoadActivity(oValue, constants.TEXT_OBJECT_TYPES.ACTIVITY);
						break;
					case constants.TEXT_OBJECT_TYPES.FINDING:
						sValue = this.onLoadFinding(oValue, constants.TEXT_OBJECT_TYPES.FINDING);
						break;
					case "RAS":
						sValue = this.onLoadRiskAction(oValue, "RAS");
						break;
					case "RIAS":
						sValue = this.onLoadRiskIssueAction(oValue, "RIAS");
						break;
					default:
						// code block
				}
				return sValue;
			}
		},

		onPressExplore: function(oEvent) {
			window.open(oEvent.getSource().getProperty("href"), "_blank");
		},

		onPressA2A: function(oEvent) {
			window.open(oEvent.getSource().getProperty("href"), "_blank");
		},

		onOpenExplore: function(orgId) {
			// let selectedOrgId = oEvent.getSource().data("orgData");
			if (orgId) {
				let sValue;
				switch (this._sTextObject) {
					case constants.TEXT_OBJECT_TYPES.ACTION:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION);
						break;
					case constants.TEXT_OBJECT_TYPES.TASK:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_TASK_SINGLE);
						break;
					case constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCEACTIONS);
						break;
					case constants.TEXT_OBJECT_TYPES.ASSURANCE_FOR_CLOSURE:
						if (this._sFilters.RelatedFindingCompleted) {
							sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTIVITY_SINGLE);
						} else {
							sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_FINDING_SINGLE);
						}
						break;
					case constants.TEXT_OBJECT_TYPES.RISK:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK);
						break;
					case constants.TEXT_OBJECT_TYPES.RISKISSUE:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_RISKISSUE);
						break;
					case constants.TEXT_OBJECT_TYPES.TRMRISK:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_TASK_RISK);
						break;
					case constants.TEXT_OBJECT_TYPES.ACTIVITY:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTIVITY_SINGLE);
						break;
					case constants.TEXT_OBJECT_TYPES.FINDING:
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_FINDING_SINGLE);
						break;
					case "RAS":
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK);
						break;
					case "RIAS":
						sValue = this.onLoadExplorer(orgId, constants.ROUTING_ROUTE_NAMES.MY_AREA_RISKISSUE);
						break;
					default:
				}
				return sValue;
			}
		},

		onLoadActions: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.ACTION).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.ACTION).aFilter,
				sorters: [new sap.ui.model.Sorter("Perspective", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let sNewUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION + "&subTab=ActionRegister" + "&l=" + sFilterString;
			return sNewUrlStr;
		},

		onLoadAssurance: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT).aFilter,
				sorters: [new sap.ui.model.Sorter("DueDate", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let sNewUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCE + "&subTab=" + constants.ROUTING_ROUTE_NAMES
				.MY_AREA_ACTION + "&l=" + sFilterString;
			return sNewUrlStr;
		},

		onLoadRisk: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.RISK).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.RISK).aFilter,
				sorters: [new sap.ui.model.Sorter("RiskCategory", false), new sap.ui.model.Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let sNewUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK + "&subTab=" + constants.ROUTING_ROUTE_NAMES
				.MY_AREA_RISK + "&l=" + sFilterString;
			return sNewUrlStr;
		},

		onLoadRiskIssue: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.RISKISSUE).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.RISKISSUE).aFilter,
				sorters: [new sap.ui.model.Sorter("RiskIssueCategory1", false), new sap.ui.model.Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let sNewUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK + "&subTab=" + constants.ROUTING_ROUTE_NAMES
				.MY_AREA_RISKISSUE + "&l=" + sFilterString;
			return sNewUrlStr;
		},

		onLoadTaskRisk: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.TRMRISK).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.TRMRISK).aFilter,
				sorters: [new sap.ui.model.Sorter("RiskTrmID", false), new sap.ui.model.Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let sNewUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK + "&subTab=TaskRiskManagement" + "&l=" + sFilterString;
			return sNewUrlStr;
		},

		onLoadActivity: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.ACTIVITY).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.ACTIVITY).aFilter,
				sorters: [new sap.ui.model.Sorter("Status/ID", false), new sap.ui.model.Sorter("ActivityType/SortOrder", false), new sap.ui.model.Sorter(
					"Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let sNewUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCE + "&subTab=" + constants.ROUTING_ROUTE_NAMES
				.MY_AREA_ACTIVITY + "&l=" + sFilterString;
			return sNewUrlStr;
		},

		onLoadFinding: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.FINDING).oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, constants.TEXT_OBJECT_TYPES.FINDING).aFilter,
				sorters: [new sap.ui.model.Sorter("ActivityInfo/Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let sNewUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCE + "&subTab=" + constants.ROUTING_ROUTE_NAMES
				.MY_AREA_FINDING + "&l=" + sFilterString;
			return sNewUrlStr;
		},

		onLoadRiskAction: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, "RAS").oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, "RAS").aFilter,
				sorters: [new sap.ui.model.Sorter("RiskCategory", false), new sap.ui.model.Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let sNewUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK + "&subTab=RiskActions" + "&l=" + sFilterString;
			return sNewUrlStr;
		},

		onLoadRiskIssueAction: function(selectedOrgId) {
			let filters = {
				controlFilters: this.getFiltersA2A(selectedOrgId, "RIAS").oCombinedFilters,
				filters: this.getFiltersA2A(selectedOrgId, "RIAS").aFilter,
				sorters: [new sap.ui.model.Sorter("Subject", false)]
			};
			let copyLink = TableLinkUtil.createLink(filters);
			let sFilterString = copyLink.split("l=")[1];
			let sNewUrlStr = location.origin + location.pathname + "#/" + this._sMISSolutionID + "/" + selectedOrgId + "/" + this._sPeriodID + "/?tab=" +
				constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK + "&subTab=RiskIssueActions" + "&l=" + sFilterString;
			return sNewUrlStr;
		},

		getFiltersA2A: function(selectedOrgId, trigger) {
			let aNormalFilters = [];
			let oCombinedFilters = [];
			let oBundle = this.getView().getModel("i18n").getResourceBundle();

			switch (trigger) {
				case constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT:
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"AffectedOrgID": selectedOrgId,
						"SharedOrgID": selectedOrgId
					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						"StatusID": this._sFilters.StatusID.length > 0 ? this._sFilters.StatusID : ["1", "2"],
						"Shared": this._sFilters.Shared,
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}));
					let activityFilter = [];
					if (this._sFilters["ActivityType/ID"] && this._sFilters["ActivityType/ID"].length > 0) {
						this._sFilters["ActivityType/ID"].forEach(function(sValue1) {
							activityFilter.push(new Filter("ActivityFilter/ActivityType/ID", FilterOperator.EQ, "'" + sValue1 + "'"));
						});
					}
					oCombinedFilters.aFilters = activityFilter.concat(oCombinedFilters.aFilters);
					break;
				case constants.TEXT_OBJECT_TYPES.ACTION:
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						"StatusID": this._sFilters.StatusID.length > 0 ? this._sFilters.StatusID : ["1", "2"],
						"Shared": this._sFilters.Shared
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: true
					} : {}));
					break;
				case constants.TEXT_OBJECT_TYPES.RISK:
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId
					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						"Shared": this._sFilters.Shared,
						"RiskCategoryID": this._sFilters.RiskCategoryID
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sFilters.RiskFactorTypeID ? {
						"RiskFactorTypeID": this._sFilters.RiskFactorTypeID
					} : {}, this._sFilters.TrendID ? {
						"TrendID": this._sFilters.TrendID
					} : {}, this._sFilters.StatusID ? {
						"StatusID": this._sFilters.StatusID
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}, this._sFilters["NotificationProperties/IsNew"] ? {
						"NotificationProperties/IsNew": this._sFilters["NotificationProperties/IsNew"]
					} : {}, this._sFilters["NotificationProperties/IsChanged"] ? {
						"NotificationProperties/IsChanged": this._sFilters["NotificationProperties/IsChanged"]
					} : {}, this._sFilters["NotificationProperties/IsWithoutAction"] ? {
						"NotificationProperties/IsWithoutAction": this._sFilters["NotificationProperties/IsWithoutAction"]
					} : {}, this._sFilters["NotificationProperties/IsOnGoing"] ? {
						"NotificationProperties/IsOnGoing": this._sFilters["NotificationProperties/IsOnGoing"]
					} : {}, this._sFilters["NotificationProperties/IsWithOverdueAction"] ? {
						"NotificationProperties/IsWithOverdueAction": this._sFilters["NotificationProperties/IsWithOverdueAction"]
					} : {}, this._sFilters["NotificationProperties/IsWithoutOverdueAction"] ? {
						"NotificationProperties/IsWithoutOverdueAction": this._sFilters["NotificationProperties/IsWithoutOverdueAction"]
					} : {}, this._sFilters.RiskType ? {
						"RiskType": this._sFilters.RiskType
					} : {}, this._sFilters.MarkerID ? {
						"RiskCategoryMarker": true,
						"MarkerID": this._sFilters.MarkerID
					} : {}));
					break;
				case "RAS":
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId
					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						"Shared": this._sFilters.Shared,
						"ActionFilter/ActionNotifications/IsOverdue": true
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sFilters.RiskCategoryID ? {
						"RiskCategoryID": this._sFilters.RiskCategoryID
					} : {}, this._sFilters.TrendID ? {
						"TrendID": this._sFilters.TrendID
					} : {}, this._sFilters.StatusID ? {
						"StatusID": this._sFilters.StatusID
					} : {}));
					break;
				case constants.TEXT_OBJECT_TYPES.RISKISSUE:
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId
					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						"Shared": this._sFilters.Shared,
						"RiskIssueCategory1ID": this._sFilters.RiskIssueCategory1ID,
						"RiskIssueCategory2ID": this._sFilters.RiskIssueCategory2ID
					}, this._sFilters.TrendID ? {
						"TrendID": this._sFilters.TrendID
					} : {}, this._sFilters.StatusID ? {
						"StatusID": this._sFilters.StatusID
					} : {}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}));
					break;
				case "RIAS":
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId
					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						"Shared": this._sFilters.Shared,
						"ActionFilter/ActionNotifications/IsOverdue": true
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sFilters.TrendID ? {
						"TrendID": this._sFilters.TrendID
					} : {}, this._sFilters.StatusID ? {
						"StatusID": this._sFilters.StatusID
					} : {}));
					break;
				case constants.TEXT_OBJECT_TYPES.TRMRISK:
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId
					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						"Shared": this._sFilters.Shared,
						"RiskTrmID": this._sFilters.RiskTrmID
					}, this._sFilters.TrendID ? {
						"TrendID": this._sFilters.TrendID
					} : {}, this._sFilters.StatusID ? {
						"StatusID": this._sFilters.StatusID
					} : {}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}));
					break;

				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId
					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						"Shared": this._sFilters.Shared
					}, this._sFilters["Status/ID"] ? {
						"Status/ID": this._sFilters["Status/ID"]
					} : {}, this._sFilters.FilterRiskCategoryID ? {
						"FilterRiskCategoryID": this._sFilters.FilterRiskCategoryID,
					} : {}, this._sFilters["ActivityType/ID"] ? {
						"ActivityType/ID": this._sFilters["ActivityType/ID"]
					} : {}, this._sFilters["WithoutFinding"] ? {
						"WithoutFinding": this._sFilters["WithoutFinding"]
					} : {}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sFilters.RelatedFindingCompleted ? {
						"RelatedFindingCompleted": true
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}, this._sFilters["NotificationProperties/IsOverdue"] ? {
						"NotificationProperties/IsOverdue": this._sFilters["NotificationProperties/IsOverdue"]
					} : {}));
					break;
				case constants.TEXT_OBJECT_TYPES.FINDING:
					aNormalFilters = this.createFilters(Object.assign({}, {
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"SharedOrgID": selectedOrgId,

					}));
					oCombinedFilters = this.createFilters(Object.assign({}, {
						"Inactive": false,
						"Shared": this._sFilters.Shared,
						"Status/ID": this._sFilters["NotificationProperties/IsWithoutAction"] ? "STARTED" : this._sFilters["Status/ID"] ? Array
							.isArray(this._sFilters["Status/ID"]) ? this._sFilters["Status/ID"] : this
							._sFilters["Status/ID"]
							.toUpperCase() : ""
					}, this._sFilters["AssuranceClassification/Classification"] ? {
						"AssuranceClassification/Classification": this._sFilters["AssuranceClassification/Classification"],
					} : {}, this._sFilters.FilterRiskCategoryID ? {
						"FilterRiskCategoryID": this._sFilters.FilterRiskCategoryID,
					} : {}, this._sFilters["ActivityType/ID"] ? {
						"ActivityInfo/ActivityTypeIDFilter": this._sFilters["ActivityType/ID"]
					} : {}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sFilters["NotificationProperties/IsWithoutAction"] ? {
						"NotificationProperties/IsWithoutAction": true,
						"Status/ID": "STARTED"
					} : {}, this._sFilters.AffectedOrgID ? {
						"AffectedOrgID": this._sFilters.AffectedOrgID,
						"ActivityInfo/OrgID": this._sFilters.AffectedOrgID
					} : {}, this._sFilters.RelatedActionCompleted ? {
						"RelatedActionCompleted": true
					} : {}, this._sFilters["PersonResp"] ? {
						"PersonResp": this._sFilters["PersonResp"]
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
			//creating filter using this function
			switch (trigger) {
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_FINDING_SINGLE:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": subLevelForTask ? !subLevelForTask : this._sIncludeSublevel,
						"Inactive": false,
						"Shared": this._sFilters.Shared,
						"Status/ID": this._sFilters["NotificationProperties/IsWithoutAction"] ? "STARTED" : this._sFilters["Status/ID"] ? Array
							.isArray(this._sFilters["Status/ID"]) ? this._sFilters["Status/ID"] : this
							._sFilters["Status/ID"]
							.toUpperCase() : ""
					}, this._sFilters["AssuranceClassification/Classification"] ? {
						"AssuranceClassification/Classification": this._sFilters["AssuranceClassification/Classification"],
					} : {}, this._sFilters.FilterRiskCategoryID ? {
						"FilterRiskCategoryID": this._sFilters.FilterRiskCategoryID,
					} : {}, this._sFilters["ActivityType/ID"] ? {
						"ActivityInfo/ActivityTypeIDFilter": this._sFilters["ActivityType/ID"]
					} : {}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sFilters["NotificationProperties/IsWithoutAction"] ? {
						"NotificationProperties/IsWithoutAction": true
					} : {}, this._sFilters.AffectedOrgID ? {
						"AffectedOrgID": this._sFilters.AffectedOrgID,
						"ActivityInfo/OrgID": this._sFilters.AffectedOrgID
					} : {}, this._sFilters.RelatedActionCompleted ? {
						"RelatedActionCompleted": true
					} : {}, this._sFilters["PersonResp"] ? {
						"PersonResp": this._sFilters["PersonResp"]
					} : {}));
					break;
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_RISK:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": subLevelForTask ? !subLevelForTask : this._sIncludeSublevel,
						"Shared": this._sFilters.Shared,
					}, this._sFilters["RiskCategoryID"] ? {
						"RiskCategoryID": this._sFilters["RiskCategoryID"]
					} : {}, this._sFilters.TrendID ? {
						"TrendID": this._sFilters.TrendID
					} : {}, this._sFilters.StatusID ? {
						"StatusID": this._sFilters.StatusID
					} : {}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}, this._sFilters.RiskFactorTypeID ? {
						"RiskFactorTypeID": this._sFilters.RiskFactorTypeID
					} : {}, this._sFilters["NotificationProperties/IsNew"] ? {
						"NotificationProperties/IsNew": this._sFilters["NotificationProperties/IsNew"]
					} : {}, this._sFilters["NotificationProperties/IsChanged"] ? {
						"NotificationProperties/IsChanged": this._sFilters["NotificationProperties/IsChanged"]
					} : {}, this._sFilters["NotificationProperties/IsWithoutAction"] ? {
						"NotificationProperties/IsWithoutAction": this._sFilters["NotificationProperties/IsWithoutAction"]
					} : {}, this._sFilters["NotificationProperties/IsOnGoing"] ? {
						"NotificationProperties/IsOnGoing": this._sFilters["NotificationProperties/IsOnGoing"]
					} : {}, this._sFilters["NotificationProperties/IsWithOverdueAction"] ? {
						"NotificationProperties/IsWithOverdueAction": this._sFilters["NotificationProperties/IsWithOverdueAction"]
					} : {}, this._sFilters["NotificationProperties/IsWithoutOverdueAction"] ? {
						"NotificationProperties/IsWithoutOverdueAction": this._sFilters["NotificationProperties/IsWithoutOverdueAction"]
					} : {}, this._sFilters.RiskType ? {
						"RiskType": this._sFilters.RiskType
					} : {}, this._sFilters.MarkerID ? {
						"RiskCategoryMarker": true,
						"MarkerID": this._sFilters.MarkerID
					} : {}));
					break;
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_RISKISSUE:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": subLevelForTask ? !subLevelForTask : this._sIncludeSublevel,
						"Shared": this._sFilters.Shared,
					}, this._sFilters.TrendID ? {
						"TrendID": this._sFilters.TrendID
					} : {}, this._sFilters.StatusID ? {
						"StatusID": this._sFilters.StatusID
					} : {}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}, this._sFilters.RiskIssueCategory1ID ? {
						"RiskIssueCategory1ID": this._sFilters.RiskIssueCategory1ID
					} : {}, this._sFilters.RiskIssueCategory2ID ? {
						"RiskIssueCategory2ID": this._sFilters.RiskIssueCategory2ID
					} : {}, this._sFilters["NotificationProperties/IsWithOverdueAction"] ? {
						"NotificationProperties/IsWithOverdueAction": this._sFilters["NotificationProperties/IsWithOverdueAction"]
					} : {}));
					break;
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_TASK_RISK:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": subLevelForTask ? !subLevelForTask : this._sIncludeSublevel,
						"Shared": this._sFilters.Shared,
						"RiskTrmID": this._sFilters.RiskTrmID
					}, this._sFilters.TrendID ? {
						"TrendID": this._sFilters.TrendID
					} : {}, this._sFilters.StatusID ? {
						"StatusID": this._sFilters.StatusID
					} : {}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}));
					break;
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTIVITY_SINGLE:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": subLevelForTask ? !subLevelForTask : this._sIncludeSublevel,
						"Inactive": false,
						"Shared": this._sFilters.Shared
					}, this._sFilters["Status/ID"] ? {
						"Status/ID": this._sFilters["Status/ID"]
					} : {}, this._sFilters.FilterRiskCategoryID ? {
						"FilterRiskCategoryID": this._sFilters.FilterRiskCategoryID,
					} : {}, this._sFilters["ActivityType/ID"] ? {
						"ActivityType/ID": this._sFilters["ActivityType/ID"]
					} : {}, this._sFilters["WithoutFinding"] ? {
						"WithoutFinding": this._sFilters["WithoutFinding"]
					} : {}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sFilters.RelatedFindingCompleted ? {
						"RelatedFindingCompleted": true
					} : {}, this._sFilters["NotificationProperties/IsOverdue"] ? {
						"NotificationProperties/IsOverdue": this._sFilters["NotificationProperties/IsOverdue"]
					} : {}));
					break;
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_TASK_SINGLE:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": subLevelForTask ? !subLevelForTask : this._sIncludeSublevel,
						"Shared": this._sFilters.Shared,
						//or filters to be mentioned within an array
						"StatusID": this._sFilters.StatusID
					}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}));
					break;
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": subLevelForTask ? !subLevelForTask : this._sIncludeSublevel,
						"Shared": this._sFilters.Shared,
						//or filters to be mentioned within an array
						"StatusID": this._sFilters.StatusID
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}));
					break;
				case constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCEACTIONS:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": subLevelForTask ? !subLevelForTask : this._sIncludeSublevel,
						"Shared": this._sFilters.Shared,
						"StatusID": this._sFilters.StatusID.length > 0 ? this._sFilters.StatusID : ["1", "2"]
					}, this._sFilters.ChangedAt ? {
						"ChangedAt": this._sFilters.ChangedAt
					} : {}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}));
					let activityFilter = [];
					if (this._sFilters["ActivityType/ID"] && this._sFilters["ActivityType/ID"].length > 0) {
						this._sFilters["ActivityType/ID"].forEach(function(sValue1) {
							activityFilter.push(new Filter("ActivityFilter/ActivityType/ID", FilterOperator.EQ, "'" + sValue1 + "'"));
						});
					}
					aFilters.aFilters = activityFilter.concat(aFilters.aFilters);
					break;
				default:
					aFilters = this.createFilters(Object.assign({}, {
						//BE FilterName: value
						"MISSolutionID": this._sMISSolutionID,
						"PeriodID": this._sPeriodID,
						"OrgID": selectedOrgId,
						"OriginArea": "ADMIN",
						"InclSublevels": subLevelForTask ? !subLevelForTask : this._sIncludeSublevel,
						"Shared": this._sFilters.Shared,
						//or filters to be mentioned within an array
						"StatusID": ["1", "2"]
					}, this._sNotificationType !== "" ? {
						[this._sNotificationType]: [true]
					} : {}));
					break;
			}

			if (trigger === constants.ROUTING_ROUTE_NAMES.MY_AREA_ASSURANCEACTIONS) {
				aFilters.aFilters.push(new Filter("OrgUnitOnly", FilterOperator.EQ, true));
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
				let urlLink = this.onOpenExplore(orgId);
				return ("<a style=\"color:#006F7A;\" href='" + urlLink + "'/>" + orgName + " <strong>(" + orgCount +
					")</strong></a>");
			}
		}
	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	A2AChartSublevel.createController = function(oCallerView, sDensityStyleClass,
		mParameters) {
		return sap.ui.view({
			viewName: "mis.features.dashboards.dynamicEngine.chartSublevel.A2AChartSublevel",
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

	return A2AChartSublevel;
});