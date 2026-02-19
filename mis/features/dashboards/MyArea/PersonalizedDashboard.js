sap.ui.define([
	"mis/features/dashboards/dynamicEngine/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/controls/utils/RequestUtil",
	"mis/common/controls/ActionButton",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants",
	"sap/m/Button",
	"sap/m/MessageToast",
	"sap/base/util/uid",
	"mis/common/controls/QuickEditViewSettingsDialog",
	"mis/common/valuehelps/ValueHelps",
	"sap/ui/core/dnd/DragInfo",
	"sap/f/dnd/GridDropInfo",
	"sap/viz/ui5/controls/VizFrame",
	"mis/features/dashboards/dynamicEngine/Util",
	"mis/features/dashboards/dynamicEngine/TileCompositor",
	"mis/features/dashboards/dynamicEngine/ChartSublevelSelector",
	"mis/features/dashboards/dynamicEngine/constants/DashboardConstants",
	"mis/features/dashboards/dynamicEngine/DataModifier",
	"mis/features/dashboards/dynamicEngine/FilterGenerator",
	"mis/features/dashboards/dynamicEngine/ChartInitializer",
	"mis/features/dashboards/dynamicEngine/DialogContentGenerator",
	"mis/features/dashboards/dynamicEngine/FilterCompositor",
	"mis/features/dashboards/dynamicEngine/MapTemplateController",
	"mis/features/dashboards/dynamicEngine/FilterDialogGenerator",
	"mis/features/dashboards/dynamicEngine/LinkGenerator",
], function(
	BaseController, JSONModel, Filter, FilterOperator, RequestUtil, ActionButton,
	formatter, constants, Button, MessageToast, uid,
	QuickEditViewSettingsDialog, ValueHelps, DragInfo,
	GridDropInfo, VizFrame, Util, TileCompositor,
	ChartSubLevelSelector, DashboardConstants, DataModifier, FilterGenerator,
	ChartInitializer, DialogContentGenerator, FilterCompositor, MapTemplateController, FilterDialogGenerator, LinkGenerator
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let PersonalizedDashboard = BaseController.extend("mis.features.dashboards.MyArea.PersonalizedDashboard", {

		metadata: {
			aggregations: {
				template: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {

				oRm.write("<div tabindex=\"6\"");
				oRm.writeControlData(oControl);
				oRm.addClass("misPersonalizedDashboard");
				oRm.writeClasses();
				oRm.write(">");
				oRm.renderControl(oControl.getAggregation("template"));
				oRm.write("</div>");
			},
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	PersonalizedDashboard.prototype.mRequestHandles = {};

	PersonalizedDashboard.prototype.init = function() {
		BaseController.prototype.init.apply(this);
		this.aGlobalFilterProps = FilterCompositor.getGlobalFilterProps(DashboardConstants.DASHBOARD_KEYS.MY_AREA_PERSONALIZED);
		this._loadMainTemplate();

		this.setModel(new JSONModel({
			aAllTiles: [],
			aDeletedTiles: [],
			aGlobalFilters: [],
			bAddVisible: true,
			bCancelVisible: false,
			bEditVisible: true,
			bSaveVisible: false,
			bAddEnabled: false,
			bEditEnabled: false,
			bDetectTileArrangementChanges: false
		}), "viewModel");
	};

	PersonalizedDashboard.prototype.onAfterRendering = function() {
		BaseController.prototype.onAfterRendering.apply(this);
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	PersonalizedDashboard.prototype.setVisible = function(bVisible) {
		this._bVisible = bVisible;
		return this.setProperty("visible", bVisible && this.getActive());
	};

	PersonalizedDashboard.prototype.setView = function(oView) {
		this.oView = oView;
	};

	PersonalizedDashboard.prototype.setOwnerComponent = function(oOwnerComponent) {
		this.oOwnerComponent = oOwnerComponent;
	};

	PersonalizedDashboard.prototype.setRouter = function(oRouter) {
		this.oRouter = oRouter;
	};

	PersonalizedDashboard.prototype.setUserID = function(sUserID) {
		this.sUserID = sUserID;
	};

	PersonalizedDashboard.prototype.getRouter = function() {
		return this.oRouter;
	};

	PersonalizedDashboard.prototype.getView = function() {
		return this.oView;
	};

	PersonalizedDashboard.prototype.getOwnerComponent = function() {
		return this.oOwnerComponent;
	};

	PersonalizedDashboard.prototype.getUserID = function() {
		return this.sUserID;
	};


	/////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	PersonalizedDashboard.prototype.handleTilePress = function(oEvent) {
		let sAction = oEvent.getParameter("action");
		let sScope = oEvent.getParameter("scope");
		if (sScope === sap.m.GenericTileScope.Actions && sAction === "Remove") {
			let oTile = oEvent.getSource();
			let aDeletedTiles = this.getModel("viewModel").getProperty("/aDeletedTiles");
			aDeletedTiles.push({
				sDashboardTitle: oTile.getModel().getProperty("/sDashboardTitle"),
				sTileTitle: oTile.getModel().getProperty("/sTileTitle"),
				sDashboardType: oTile.getModel().getProperty("/sDashboardType"),
				sTileType: oTile.getModel().getProperty("/sTileType"),
				sOrgUnit: oTile.getModel().getProperty("/sOrgUnit"),
				sOrgName: oTile.getModel().getProperty("/sOrgName"),
				iPosition: 0,
				sMode: "D",
			});
			this.getModel("viewModel").setProperty("/aDeletedTiles", aDeletedTiles);
			this._oGrid.removeItem(oTile);
			this.getModel("viewModel").setProperty("/bDetectTileArrangementChanges", true);
		} else {
			oEvent.preventDefault();
		}
	};

	PersonalizedDashboard.prototype.onPressEdit = function(oEvent) {
		this.getModel("viewModel").setProperty("/bAddVisible", false);
		this.getModel("viewModel").setProperty("/bEditVisible", false);
		this.getModel("viewModel").setProperty("/bCancelVisible", true);
		this.getModel("viewModel").setProperty("/bSaveVisible", true);
		this._oGrid.addDragDropConfig(new DragInfo({
			sourceAggregation: "items"
		}));
		this._oGrid.addDragDropConfig(new GridDropInfo({
			targetAggregation: "items",
			dropPosition: "Between",
			dropLayout: "Horizontal",
			drop: function(oInfo) {
				let oDragged = oInfo.getParameter("draggedControl"),
					oDropped = oInfo.getParameter("droppedControl"),
					oDragParent = oDragged.getParent(),
					oDropParent = oDropped.getParent(),
					sInsertPosition = oInfo.getParameter("dropPosition"),
					iDragPosition = oDragParent.indexOfItem(oDragged),
					iDropPosition = oDropParent.indexOfItem(oDropped);

				oDragParent.removeItem(oDragged);

				if (oDragParent === oDropParent && iDragPosition < iDropPosition) {
					iDropPosition--;
				}

				if (sInsertPosition === "Before") {
					oDropParent.insertItem(oDragged, iDropPosition);
				} else {
					oDropParent.insertItem(oDragged, iDropPosition + 1);
				}
				this.getModel("viewModel").setProperty("/bDetectTileArrangementChanges", iDragPosition !== iDropPosition);
			}.bind(this)
		}));

		this._oGrid.getItems().forEach(function(tile) {
			tile.setScope(sap.m.GenericTileScope.Actions);
			tile.addStyleClass("misDisableInnerInteraction");
		}.bind(this));

	};

	PersonalizedDashboard.prototype.onPressCancel = function(oEvent) {
		this.getModel("viewModel").setProperty("/bAddVisible", true);
		this.getModel("viewModel").setProperty("/bCancelVisible", false);
		this.getModel("viewModel").setProperty("/bSaveVisible", false);
		this.getModel("viewModel").setProperty("/bEditVisible", true);
		this._oGrid.removeAllDragDropConfig();
		let aAllTiles = this.getModel("viewModel").getProperty("/aAllTiles");
		this.getModel("viewModel").setProperty("/aDeletedTiles", []);
		aAllTiles.forEach(function(each) {
			each.oTile.setScope(sap.m.GenericTileScope.Display);
			each.oTile.removeStyleClass("misDisableInnerInteraction");
		}.bind(this));
		if (this.getModel("viewModel").getProperty("/bDetectTileArrangementChanges")) {
			this._oGrid.removeAllItems();
			aAllTiles.forEach(function(each) {
				this._oGrid.insertItem(each.oTile, each.iPosition);
			}.bind(this));
			this.getModel("viewModel").setProperty("/bDetectTileArrangementChanges", false);
		}
	};

	PersonalizedDashboard.prototype.onPressSaveConfig = function(oEvent) {
		this.getModel("viewModel").setProperty("/bAddVisible", true);
		this.getModel("viewModel").setProperty("/bCancelVisible", false);
		this.getModel("viewModel").setProperty("/bSaveVisible", false);
		this.getModel("viewModel").setProperty("/bEditVisible", true);
		this.getView().setBusy(true);
		this._oGrid.removeAllDragDropConfig();
		if (this.getModel("viewModel").getProperty("/bDetectTileArrangementChanges")) {
			let oTempTiles = [];
			this._oGrid.getItems().forEach(function(oTile, i) {
				let oTileConfig = oTile.getModel().getData();
				oTileConfig.iPosition = i + 1;
				oTempTiles.push(oTileConfig);
			}.bind(this));
			let aDeletedTiles = this.getModel("viewModel").getProperty("/aDeletedTiles");
			let oConfigPayloadToBeUpdated = oTempTiles.concat(aDeletedTiles).map(function(i) {
				return {
					UNAME: this.getUserID(),
					ORGID: i.sOrgUnit,
					ORGNAME: i.sOrgName,
					DASHBOARD_ID: i.sDashboardType,
					CHART_GRAPH_ID: i.sTileType,
					DASHBOARD_DESCRIPTION: i.sDashboardTitle,
					CHART_DESCRIPTION: i.sTileTitle,
					CHART_POSITION: i.iPosition,
					MODE: i.sMode
				};
			}.bind(this));
			this._updateConfig(oConfigPayloadToBeUpdated).then(function() {
				this.getModel("viewModel").setProperty("/aAllTiles", oTempTiles);
				this.getModel("viewModel").setProperty("/aDeletedTiles", []);
				this.getModel("viewModel").setProperty("/bDetectTileArrangementChanges", false);
				this.getView().setBusy(false);

				this._oGrid.removeAllItems();
				oTempTiles.forEach(function(each) {
					each.oTile.setScope(sap.m.GenericTileScope.Display);
					each.oTile.removeStyleClass("misDisableInnerInteraction");
					this._oGrid.insertItem(each.oTile, each.iPosition);
				}.bind(this));
				if (oTempTiles.length === 0) {
					this._oMessageStrip.setVisible(true);
				}
				this.getModel("viewModel").setProperty("/bEditEnabled", oTempTiles.length > 0);
			}.bind(this)).catch(function() {
				this._oGrid.removeAllItems();
				this.getModel("viewModel").getProperty("/aAllTiles").forEach(function(each) {
					each.oTile.setScope(sap.m.GenericTileScope.Display);
					each.oTile.removeStyleClass("misDisableInnerInteraction");
					this._oGrid.insertItem(each.oTile, each.iPosition);
				}.bind(this));
				this.getView().setBusy(false);
			}.bind(this));

		} else {
			this._oGrid.removeAllItems();
			this.getModel("viewModel").getProperty("/aAllTiles").forEach(function(each) {
				each.oTile.setScope(sap.m.GenericTileScope.Display);
				each.oTile.removeStyleClass("misDisableInnerInteraction");
				this._oGrid.insertItem(each.oTile, each.iPosition);
			}.bind(this));
			this.getView().setBusy(false);
		}

	};

	PersonalizedDashboard.prototype._updateConfig = function(oConfigPayloadToBeUpdated) {
		return new Promise(function(fnResolve, fnReject) {
			this.getModel().create("/MyPersonalizedDashboard", {
				UNAME: this.getUserID(),
				MyPersonalizedDasboardData: oConfigPayloadToBeUpdated
			}, {
				success: function(oData) {
					fnResolve(oData);
				},
				error: function(oError) {
					fnReject(oError);

				}
			});
		}.bind(this));
	};

	PersonalizedDashboard.prototype.onSelectOrgUnitValueHelp = function(oEvent) {
		let oMultiInput = oEvent.getSource();
		new ValueHelps(this.getModel()).selectMultipleOrgUnits(
			this.getView(),
			this.getOwnerComponent().getContentDensityClass(),
			constants.MIS_SOLUTIONS.A2A,
			oMultiInput.getBindingContext("DashboardTypes").getProperty("ORGUNITS").map((i) => i.key),
			constants.PERIODS.CURRENT_ID,
			/* bStartWithFav: */
			true,
			function onOrgUnitsSelected(oController, aSelectedOrgUnits) {
				let aTokens = aSelectedOrgUnits.map(function(oSelectedOrgUnit) {
					return new sap.m.Token({
						key: oSelectedOrgUnit.OrgID,
						text: oSelectedOrgUnit.OrgName
					});
				});

				let oBindingContext = oMultiInput.getBindingContext("DashboardTypes"),
					oModel = oBindingContext.getModel(),
					sPath = oBindingContext.getPath();
				oModel.setProperty(sPath + "/ORGUNITS", aTokens.map(function(i) {
					return {
						"key": i.getKey(),
						"text": i.getText()
					};
				}), oBindingContext);
				oController.closeDialog();
			}.bind(this),
			/* sAuthFieldToCheckInOrgUnit: */
			false
		);
	};

	PersonalizedDashboard.prototype.onPressOpenDashboardSelecter = function(oEvent) {
		if (this.oDashboardTypeSelector === undefined) {
			this.oDashboardTypeSelector = sap.ui.fragment({
				fragmentName: "mis.features.dashboards.MyArea.DashboardTypeSelector",
				type: "XML"
			}, this);
		}
		let oDashboardTypesData = this.getModel("viewModel").getProperty("/aDashboardTypes");
		let oTileConfigData = this.getModel("viewModel").getProperty("/aAllTiles");
		oDashboardTypesData.forEach(function(types) {
			types.ChartTypes.forEach(function(tile) {
				tile.SELECTED = false;
				tile.ORGUNITS = [];
			});
		});
		oTileConfigData.forEach(function(config) {
			oDashboardTypesData.forEach(function(types) {
				if (types.DASHBOARD_ID === config.sDashboardType) {
					types.ChartTypes.forEach(function(tile) {
						if (tile.CHART_GRAPH_ID === config.sTileType) {
							tile.SELECTED = true;
							tile.ORGUNITS.push({
								key: config.sOrgUnit,
								text: config.sOrgName
							});
						}
					});
				}
			});
		});

		this.oDashboardTypeSelector.setModel(new JSONModel({
			"types": this.getModel("viewModel").getProperty("/aDashboardTypes")
		}), "DashboardTypes");
		this.getView().addDependent(this.oDashboardTypeSelector);

		let oTreeTable = this.oDashboardTypeSelector.getContent()[0];
		if (oTreeTable) {
			oTreeTable.expand(0);
		}
		this.oDashboardTypeSelector.open();
	};

	PersonalizedDashboard.prototype.onPressAddToScreen = function() {
		let aAllTiles = this.getModel("viewModel").getProperty("/aAllTiles");
		let aNewTiles = [];
		let oModelData = this.oDashboardTypeSelector.getModel("DashboardTypes").getProperty("/types");
		let iDashboardTilePosition = this._oGrid.getItems().length;
		oModelData.forEach(function(type) {
			type.ChartTypes.forEach(function(tile) {
				if (tile.SELECTED && tile.ORGUNITS.length > 0) {
					tile.ORGUNITS.forEach(function(org) {
						let oTileExist = aAllTiles.find((i) => tile.KEY === i.sTileType && i.sOrgUnit === org.key);
						if (oTileExist === undefined) {
							iDashboardTilePosition = iDashboardTilePosition + 1;
							aNewTiles.push({
								sDashboardType: type.DASHBOARD_ID,
								sTileType: tile.CHART_GRAPH_ID,
								sOrgUnit: org.key,
								sOrgName: org.text,
								iPosition: iDashboardTilePosition,
								sMode: "C"
							});
						}
					});
				}
			});
		});
		this.oDashboardTypeSelector.close();
		this.getModel("viewModel").setProperty("/aAllTiles", aAllTiles.concat(aNewTiles));
		this.getModel("viewModel").setProperty("/bEditEnabled", this.getModel("viewModel").getProperty("/aAllTiles").length > 0);
		if (this.getModel("viewModel").getProperty("/aAllTiles").length > 0) {
			this._oMessageStrip.setVisible(false);
		}
		if (aNewTiles.length > 0) {
			this.getModel("viewModel").setProperty("/bAddEnabled", false);
			this.getModel("viewModel").setProperty("/bEditEnabled", false);
			this._getDataForTiles(aNewTiles);
			let oConfigPayloadToBeUpdated = this.getModel("viewModel").getProperty("/aAllTiles").map(function(i) {
				return {
					UNAME: this.getUserID(),
					ORGID: i.sOrgUnit,
					ORGNAME: i.sOrgName,
					DASHBOARD_ID: i.sDashboardType,
					CHART_GRAPH_ID: i.sTileType,
					DASHBOARD_DESCRIPTION: i.sDashboardTitle,
					CHART_DESCRIPTION: i.sTileTitle,
					CHART_POSITION: i.iPosition,
					MODE: i.sMode
				};
			}.bind(this));
			this._updateConfig(oConfigPayloadToBeUpdated);
		}

	};

	PersonalizedDashboard.prototype.onCancelSelecter = function() {
		this.oDashboardTypeSelector.close();
	};

	/////////////////////////////////////////////// Private Functions /////////////////////////////////////////////

	PersonalizedDashboard.prototype._loadGraphicalData = function() {
		this._oGrid.removeAllItems();
		this.mRequestHandles = {};
		let oViewModel = this.getModel("viewModel");
		jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
			oRequestHandle.abort();
		});
		this.getModel().read("/DashboardTypesSet", {
			urlParameters: {
				"$expand": "ChartTypes"
			},
			success: function(oData) {
				oData.results.forEach(function(dashboardType) {
					dashboardType.NAME = dashboardType["DASHBOARD_DESCRIPTION"];
					dashboardType.KEY = dashboardType["DASHBOARD_ID"];
					dashboardType.ChartTypes = dashboardType.ChartTypes.results;
					dashboardType.ChartTypes.forEach(function(chartType) {
						chartType.NAME = chartType["CHART_DESCRIPTION"];
						chartType.SELECTED = false;
						chartType.ORGUNITS = [];
						chartType.KEY = chartType["CHART_GRAPH_ID"];
					});
				});
				this.getModel("viewModel").setProperty("/aDashboardTypes", oData.results);
			}.bind(this)
		});

		let aFilters = [];
		aFilters.push(new Filter("MISSolutionID", FilterOperator.EQ, constants.MIS_SOLUTIONS.A2A));
		aFilters.push(new Filter("PeriodID", FilterOperator.EQ, constants.PERIODS.CURRENT_ID));
		this.getModel().read("/OrgUnitSet", {
			filters: aFilters,
			success: function(oData) {
				this.getModel("viewModel").setProperty("/orgData", oData.results);
			}.bind(this)
		});

		this.getModel().read("/LiveReportRiskCategorySet", {
			success: function(oData) {
				this.getModel("viewModel").setProperty("/aRiskLiveReportSSURiskCategory", oData.results);
			}.bind(this)
		});

		this.getModel().read("/RiskTypeVHSet", {
			success: function(oData) {
				this.getModel("viewModel").setProperty("/aRiskTypeSet", oData.results);
			}.bind(this)
		});

		this.getModel("viewModel").setProperty("/aFunctionAreas", this.getModel("functionAreaModel").getData());
		this.getModel("viewModel").setProperty("/aInternalActivityType", this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants
			.ASSURANCE_REPORTS_ACTIVITY_TYPES.INTERNAL_LIVE_AUDIT));
		this.getModel("viewModel").setProperty("/aExternalActivityType", this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants
			.ASSURANCE_REPORTS_ACTIVITY_TYPES.EXTERNAL_AUDIT));
		this.getModel("viewModel").setProperty("/aAllActivityType", this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants
			.ASSURANCE_REPORTS_ACTIVITY_TYPES.ALL));
		this.getModel("viewModel").setProperty("/bAddEnabled", oViewModel.getProperty("/aAllTiles").length === 0);
		this.getModel("viewModel").setProperty("/bEditEnabled", oViewModel.getProperty("/aAllTiles").length === 0);

		// BE call to get tile configs
		// Needs to be added in controller, for future if user wants to add from diifrent dashboard
		// this._getDataForTiles(oViewModel.getProperty("/aAllTiles"));
		let iQueryPos = location.hash.indexOf("?");
		if (iQueryPos > -1) {
			let sState = URI.parseQuery(location.hash.substr(iQueryPos)).l;
			if (sState) {
				LinkGenerator.setKeyParameters("oTileSettings", "oMapSettings");
				let mState = LinkGenerator.bindFromHashURL(sState, {
					aGlobalFilters: [],
					aViewSettingFilters: [],
					oTileSettings: [{
						sDashboardType: "",
						sTileType: "",
						aFilters: [],
						bDeafultFilterApplied: "",
						bTileVisible: "",
						iPosition: "",
						sOrgName: "",
						sOrgUnit: "",
						sFilterApplied: "",
						sFilterIconChanged: "",
						sFilterstring: ""
					}],
					oMapSettings: [{
						sDashboardType: "",
						sTileType: "",
						bTileVisible: "",
						iPosition: "",
						sOrgName: "",
						sOrgUnit: ""
					}]
				});
				this._changeViewFlags(mState);
				this._oGlobalFilterButton.setTooltip(mState.filterString);
				if (!sap.ui.getCore().getConfiguration().getDebug() && this.oRouter) {
					this.oRouter.removeHashPart("l");
				}
				let aAction = location.href.match(/action=openDialog([^&]*)/);
				if (aAction) {
					this.openDialogWithContent(aAction[1]);
					if (!sap.ui.getCore().getConfiguration().getDebug()) {
						this.oRouter.removeHashPart("action");
					}
				}
			} else {
				this._loadDashboardData().then(function(oData) {
					this.getView().setBusy(false);
					let aModifiedData = [];
					if (oData.results.length > 0) {
						oData.results[0].MyPersonalizedDasboardData.results.sort((a, b) => a.CHART_POSITION - b.CHART_POSITION);
						oData.results[0].MyPersonalizedDasboardData.results.forEach(function(obj) {
							aModifiedData.push({
								sDashboardType: obj.DASHBOARD_ID,
								sTileType: obj.CHART_GRAPH_ID,
								sOrgUnit: obj.ORGID,
								sOrgName: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + obj.ORGID +
										"')")
									.OrgName,
								sMode: "U",
								iPosition: obj.CHART_POSITION
							});
						}.bind(this));
					}
					this._oMessageStrip.setVisible(aModifiedData.length === 0);
					this.getModel("viewModel").setProperty("/bEditEnabled", aModifiedData.length > 0);
					this.getModel("viewModel").setProperty("/aAllTiles", aModifiedData);
					this._getDataForTiles(this.getModel("viewModel").getProperty("/aAllTiles"));
				}.bind(this));
			}
		}
	};

	PersonalizedDashboard.prototype._changeViewFlags = function(mState) {
		let aNewState = this.getFiltersFromHash(mState);

		this.getModel("viewModel").setProperty("/aGlobalFilters", aNewState.aGlobalFilters);
		this.getModel("viewModel").setProperty("/aViewSettingFilters", aNewState.aViewSettingFilters);
		this._oGlobalFilterButton.removeStyleClass(aNewState.aGlobalFilters.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
		this._oGlobalFilterButton.addStyleClass(aNewState.aGlobalFilters.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");
		this._oGlobalFilterButton.setTooltip(aNewState.sGlobalFilterString);

		let aConcatedTiles = aNewState.oTileSettings.concat(aNewState.oMapSettings ? aNewState.oMapSettings : []);
		aConcatedTiles.sort((a, b) => a.iPosition - b.iPosition);
		if (aConcatedTiles.length > 0) {
			this._oMessageStrip.setVisible(false);
		}
		this.getModel("viewModel").setProperty("/aAllTiles", aConcatedTiles);
		aConcatedTiles.forEach(function(each) {
			if (each.sDashboardType === DashboardConstants.DASHBOARD_KEYS.GRAPHS) {
				this._createDynamicTilesForMaps(each);
			} else {
				this._createDynamicTilesForCharts(each);
			}

		}.bind(this));

	};

	PersonalizedDashboard.prototype._loadDashboardData = function() {
		return new Promise(function(fnResolve, fnReject) {
			this.getModel().read("/MyPersonalizedDashboard", {
				urlParameters: {
					"$expand": "MyPersonalizedDasboardData"
				},
				success: function(oData) {
					fnResolve(oData);
				}
			});
		}.bind(this));
	};

	PersonalizedDashboard.prototype.onPressTileGetLink = function(oEvent) {
		let oTileConfig = oEvent.getSource().getModel("oTileConfig");
		let oActionStatus = oEvent.getParameter("actionStatus");
		LinkGenerator.setRouter(this.getRouter());
		LinkGenerator.setKeyParameters("oTileSettings", "oMapSettings");
		LinkGenerator.copyLink(this.getConfigsForLink({
				aGlobalFilters: this.getModel("viewModel").getProperty("/aGlobalFilters"),
				aViewSettingFilters: [],
				oTileSettings: [],
				oMapSettings: []
			}),
			oActionStatus.reportSuccess.bind(oActionStatus),
			oActionStatus.reset.bind(oActionStatus), {
				"action": "openDialog" + oTileConfig.getProperty("/sTileType")
			}
		);
	};

	PersonalizedDashboard.prototype.onPressGetLink = function(oEvent) {
		let oActionStatus = oEvent.getParameter("actionStatus");
		let oAllConfigs = {
			aGlobalFilters: this.getModel("viewModel").getProperty("/aGlobalFilters"),
			aViewSettingFilters: [],
			oTileSettings: [],
			oMapSettings: []
		};
		LinkGenerator.setRouter(this.getRouter());
		LinkGenerator.setKeyParameters("oTileSettings", "oMapSettings");
		let fnSuccess = oActionStatus.reportSuccess.bind(oActionStatus);
		let fnFailure = function() {
			oActionStatus.reset();
			LinkGenerator.showLink(this.getConfigsForLink(oAllConfigs));
		};
		LinkGenerator.copyLink(this.getConfigsForLink(oAllConfigs), fnSuccess, fnFailure);
	};

	PersonalizedDashboard.prototype._modifyState = function() {
		BaseController.prototype._modifyState.apply(this);
		let iDataCount = 0;
		let aAllTiles = this.getModel("viewModel").getProperty("/aAllTiles");
		aAllTiles.forEach(function(oTile) {
			if (oTile.bLoadedWithData) {
				iDataCount++;
			}
		});
		this.getModel("viewModel").setProperty("/bAddEnabled", iDataCount === this._oGrid.getItems().length);
		this.getModel("viewModel").setProperty("/bEditEnabled", iDataCount === this._oGrid.getItems().length);
	};

	PersonalizedDashboard.prototype._loadMainTemplate = function() {
		if (!this._pMainTemplateLoaded) {
			this._pMainTemplateLoaded = RequestUtil.loadXMLFragment(
				"mis.features.dashboards.MyArea.PersonalizedDashboard", this, this.getId() + "--personalizedReports"
			).then(function(oTemplate) {
				this.setAggregation("template", oTemplate);
				this._initializeControlsByID();
			}.bind(this));
		}
		return this._pMainTemplateLoaded;
	};

	PersonalizedDashboard.prototype._initializeControlsByID = function() {
		let sIdPrefix = this.getId() + "--personalizedReports--";
		let oCore = sap.ui.getCore();
		this._oMessageStrip = oCore.byId(sIdPrefix + "idMsgStrip");
		this._oGrid = oCore.byId(sIdPrefix + "misGridContainer");
		this._oGlobalFilterButton = oCore.byId(sIdPrefix + "idPDGlobalFilter");
	};


	return PersonalizedDashboard;

});