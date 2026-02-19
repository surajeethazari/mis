sap.ui.define([
	"sap/ui/core/Control",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/controls/utils/RequestUtil",
	"mis/common/controls/ActionButton",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants",
	"sap/base/Log",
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
	"mis/features/dashboards/dynamicEngine/LinkGenerator"
], function(
	Control, JSONModel, Filter, FilterOperator, RequestUtil, ActionButton,
	formatter, constants, Log, Button, MessageToast, uid,
	QuickEditViewSettingsDialog, ValueHelps, DragInfo,
	GridDropInfo, VizFrame, Util, TileCompositor,
	ChartSubLevelSelector, DashboardConstants, DataModifier, FilterGenerator,
	ChartInitializer, DialogContentGenerator, FilterCompositor, MapTemplateController, FilterDialogGenerator, LinkGenerator
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let BaseController = Control.extend("mis.features.dashboards.dynamicEngine.controller.BaseController", {
		renderer: {
			render: function() {
				Log.error("Cannot be rendered on its own");
			}
		}
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	BaseController.prototype.mRequestHandles = {};

	BaseController.prototype.init = function() {
		this._formatter = formatter;
	};

	BaseController.prototype.onAfterRendering = function() {
		let oi18nModel = this.getModel("i18n");
		this.getModel("viewModel").setProperty("/aAssuranceNotifications", [{
			text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationNew"),
			key: "NotificationProperties/IsNew",
		}, {
			text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationSoon"),
			key: "NotificationProperties/IsSoon"
		}, {
			text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationToday"),
			key: "NotificationProperties/IsToday"
		}, {
			text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationOverdue"),
			key: "NotificationProperties/IsOverdue"
		}, {
			text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationChanged"),
			key: "NotificationProperties/IsChanged"
		}, {
			text: oi18nModel.getResourceBundle().getText("accessRestrictionNotificationNoActions"),
			key: "NotificationProperties/IsWithoutAction"
		}]);
		this.getModel("viewModel").setProperty("/aAssuranceFindingStatus", [{
			key: "1",
			text: "Wait"
		}, {
			key: "2",
			text: "Started"
		}]);
		this.getModel("viewModel").setProperty("/aRiskLiveReportNotifications", [{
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
		this.getModel("viewModel").setProperty("/aRiskLiveReportTrends", [{
			text: "Missing",
			key: " ",
		}, {
			text: "Neutral",
			key: "1"
		}, {
			text: "Better",
			key: "2"
		}, {
			text: "Worse",
			key: "3"
		}]);
		this.getModel("viewModel").setProperty("/aRiskLiveReportReputationalEffects", [{
			text: "No",
			key: false,
		}, {
			text: "Yes",
			key: true
		}]);
		this.getModel("viewModel").setProperty("/aRiskLiveReportBIRiskCategory", [{
			RiskCategory: "Business Integrity",
			RiskCategoryID: "2"
		}]);
		this.getModel("viewModel").setProperty("/aRiskTrends", [{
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

	};

	/////////////////////////////////////////////// Formatteres /////////////////////////////////////////////

	BaseController.prototype.formatterUpsideX = function(oMatrixChart) {
		if (oMatrixChart !== undefined || oMatrixChart !== null) {
			let iUpsideX = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideX");
			return iUpsideX;
		} else {
			return "";
		}
	};

	BaseController.prototype.formatterUpsideY = function(oMatrixChart) {
		if (oMatrixChart !== undefined || oMatrixChart !== null) {
			let iUpsideY = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideY");
			return iUpsideY;
		} else {
			return "";
		}
	};

	BaseController.prototype.formatterDownsideX = function(oMatrixChart) {
		if (oMatrixChart !== undefined || oMatrixChart !== null) {
			let iDownsideX = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/DownsideX");
			return iDownsideX;
		} else {
			return "";
		}
	};

	BaseController.prototype.formatterDownsideY = function(oMatrixChart) {
		if (oMatrixChart !== undefined || oMatrixChart !== null) {
			let iDownsideY = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/DownsideY");
			return iDownsideY;
		} else {
			return "";
		}
	};

	BaseController.prototype._formatterMultipleManagers = function(aManagers) {
		if (aManagers.__list) {
			return this._formatters.multipleObjects(this.getModel(), "FullName", aManagers.__list);
		}
	};

	BaseController.prototype.completionRate = function(sCompletionRate) {
		if (sCompletionRate === "") {
			return parseInt("000", 10);
		} else {
			return parseInt(sCompletionRate, 10);
		}
	};

	BaseController.prototype.riskTrendIDToIcon = function(sTrendID) {
		if (constants.RISK_TREND[sTrendID]) {
			return constants.RISK_TREND[sTrendID];
		} else {
			return null;
		}
	};

	BaseController.prototype.riskTrendIDToIconColor = function(sTrendID) {
		if (constants.RISK_TREND_COLOR[sTrendID]) {
			return constants.RISK_TREND_COLOR[sTrendID];
		} else {
			return null;
		}
	};

	BaseController.prototype._formatterShared = function(sID1, sID2, sOrgName) {
		return sID1 === sID2 ? "" : sOrgName;
	};

	BaseController.prototype._formatterUrlForRiskTrm = function(sID) {
		return this.getRouter().urlForRiskTrmInMISSolution(sID, constants.MIS_SOLUTIONS.A2A, constants.PERIODS.CURRENT_ID);
	};

	BaseController.prototype._formatterUrlForAction = function(sID) {
		return this.getRouter().urlForActionInMISSolution(sID, constants.MIS_SOLUTIONS.A2A, constants.PERIODS.CURRENT_ID);
	};

	BaseController.prototype._formatterUrlForRiskIssue = function(sID) {
		return this.getRouter().urlForRiskIssueInMISSolution(sID, constants.MIS_SOLUTIONS.A2A, constants.PERIODS.CURRENT_ID);
	};

	BaseController.prototype._formatterUrlForRisk = function(sID) {
		return this.getRouter().urlForRiskInMISSolution(sID, constants.MIS_SOLUTIONS.A2A, constants.PERIODS.CURRENT_ID);
	};

	BaseController.prototype._formatterUrlForActivities = function(sID) {
		return this.getRouter().urlForActivityInMISSolution(sID, constants.MIS_SOLUTIONS.A2A, constants.PERIODS.CURRENT_ID);
	};

	BaseController.prototype._formatterUrlForRiskResponse = function(sID, sTextObjectType) {
		if (sID && sTextObjectType) {
			if (sTextObjectType === 'R') {
				return this.getRouter().urlForRiskInMISSolution(sID, constants.MIS_SOLUTIONS.A2A, constants.PERIODS.CURRENT_ID);
			} else {
				return this.getRouter().urlForRiskIssueInMISSolution(sID, constants.MIS_SOLUTIONS.A2A, constants.PERIODS.CURRENT_ID);
			}
		}
	};

	BaseController.prototype._formattEffectiveness = function(oValue) {
		if (oValue) {
			return ["Unsatisfactory", "Limited", "Moderate", "Satisfactory"][oValue - 1];
		}
	};

	/////////////////////////////////////////////// Private Functions /////////////////////////////////////////////

	BaseController.prototype._getConfiguration = function(mParameters) {
		let aAllDashboardTiles = TileCompositor.getTileConfig(mParameters);
		return aAllDashboardTiles.find((i) => i.sDashboardType === mParameters.sDashboardType && i.sTileType === mParameters.sTileType);
	};

	BaseController.prototype._getDataForTiles = function(allTileConfigs) {
		let oi18nModel = this.getModel("i18n");
		allTileConfigs.forEach(function(each) {
			let oTileConfig = Object.assign(each, this._getConfiguration({
				sDashboardType: each.sDashboardType,
				sTileType: each.sTileType,
				sOrgUnit: each.sOrgUnit,
				sPeriodID: constants.PERIODS.CURRENT_ID,
				oi18nModel: oi18nModel
			}));
			oTileConfig.oViewModel = this.getModel("viewModel");
			oTileConfig.oDataModel = this.getModel();
			oTileConfig.oi18nModel = oi18nModel;
			oTileConfig.bIncludeSubLevel = true;
			oTileConfig.bShared = true;
			if (each.sDashboardType === DashboardConstants.DASHBOARD_KEYS.GRAPHS) {
				this._createDynamicTilesForMaps(oTileConfig);
			} else {
				this._createDynamicTilesForCharts(oTileConfig);
			}

		}.bind(this));
	};

	BaseController.prototype._createDynamicTilesForMaps = function(oTileConfig) {
		let oTile = new sap.m.GenericTile({
			busyIndicatorDelay: 0,
			press: this.handleTilePress.bind(this),
			visible: "{= ${/bTileVisible} === '1'}"
		}).addStyleClass("misGenericTile");
		oTile.setLayoutData(new sap.f.GridContainerItemLayoutData({
			minRows: 2,
			columns: 2
		}));
		oTile.setModel(new JSONModel(oTileConfig));
		let oTileContent = new sap.m.TileContent();
		oTileConfig.oControl = sap.ui.xmlfragment(oTileConfig.sFragmentPath, this);
		oTile.getModel().setProperty("/oTemplate", MapTemplateController.getTemplate(oTileConfig));
		oTileContent.setContent(new sap.m.VBox({
			items: [
				new sap.m.HBox({
					alignItems: "Center",
					justifyContent: "SpaceBetween",
					items: [
						new sap.m.Label({
							design: "Bold",
							wrapping: true,
							text: "{/sTileTitle}"
						}).addStyleClass("sapUiTinyMarginEnd"),
						new sap.m.HBox({
							justifyContent: "SpaceAround",
							items: new sap.m.Button({
								icon: "sap-icon://full-screen",
								customData: [],
								press: this.onPressExpand.bind(this)
							}).addStyleClass("misChartViewExpandButton sapUiTinyMarginBegin")

						})
					]
				}),
				new sap.m.Title({
					text: "Org Unit: {/sOrgName}",
					tooltip: "{/sOrgName}",
					wrapping: true
				}).addStyleClass("misTileOrUnitText"),
				new sap.m.VBox({
					items: oTileConfig.oControl
				}).addStyleClass("sapUiTinyMarginTop")
			]
		}));
		oTile.removeAllTileContent();
		oTile.insertTileContent(oTileContent);
		this._oGrid.insertItem(oTile, oTileConfig.iPosition);
		oTileConfig.oTile = oTile;
		if (!oTileConfig.bLoadedWithData) {
			this._loadMapsData(oTileConfig);
		}

	};

	BaseController.prototype._loadMapsData = function(oTileConfig) {
		let oChart = oTileConfig.oControl;
		oChart.setModel(this.getModel());
		oChart.setBusy(true);
		let oTemplate = oTileConfig.oTile.getModel().getProperty("/oTemplate");
		if (oTileConfig.bTileHasConfiguration) {
			oChart.bindElement({
				path: oTileConfig.sConfigUrl,
				parameters: {
					batchGroupId: oTileConfig.sType
				}
			});
		}
		return new Promise(function(fnResolve, fnReject) {
			oChart.bindAggregation(oTileConfig.sAggregationName, {
				length: 99999,
				template: oTemplate,
				path: oTileConfig.sUrl,
				filters: oTileConfig.aDefaultFilters,
				parameters: {
					batchGroupId: oTileConfig.sType,
					expand: oTileConfig.sExpand
				},
				events: {
					dataReceived: function(oData) {
						oTileConfig.oTile.getModel().setProperty("/bLoadedWithData", true);
						oChart.setBusy(false);
						this._modifyState();
						fnResolve(oData);
					}.bind(this)
				}
			});
		}.bind(this));

	};

	BaseController.prototype._createDynamicTilesForCharts = function(oTileConfig) {
		let oTile = new sap.m.GenericTile({
			busyIndicatorDelay: 0,
			press: this.handleTilePress.bind(this),
			visible: "{= ${/bTileVisible} === '1'}"
		}).addStyleClass(oTileConfig.bHighlightTile ? "misGenericTile misGenericTileHighlight" : "misGenericTile");
		oTile.setLayoutData(new sap.f.GridContainerItemLayoutData({
			minRows: 2,
			columns: 2
		}));
		oTile.setModel(new JSONModel(oTileConfig));
		let oTileContent = new sap.m.TileContent();
		let oVizFrame = new VizFrame({
			height: "17rem",
			width: "18rem",
			selectData: this.onSelectionchange.bind(this, oTileConfig)
		});
		if (oTileConfig.sDashboardType === DashboardConstants.DASHBOARD_KEYS.A2A_FULL || oTileConfig.sDashboardType === DashboardConstants.DASHBOARD_KEYS
			.A2A_ATTENTION) {
			oVizFrame.setUiConfig({
				applicationSet: 'fiori'
			});
		}
		oTileConfig.oControl = oVizFrame;
		oTileContent.setContent(new sap.m.VBox({
			items: [
				new sap.m.HBox({
					alignItems: "Center",
					justifyContent: "SpaceBetween",
					items: [
						new sap.m.Label({
							design: "Bold",
							wrapping: true,
							text: "{/sTileTitle}"
						}).addStyleClass("sapUiTinyMarginEnd"),
						new sap.m.HBox({
							justifyContent: "SpaceAround",
							items: [
								new sap.m.Button({
									tooltip: "{/sFilterstring}",
									visible: "{/bShowFilter}",
									icon: "{= ${/sFilterIconChanged} === '0' ? 'sap-icon://filter' : 'sap-icon://add-filter'}",
									customData: [
										new sap.ui.core.CustomData({
											key: "is-changed",
											value: "{/sFilterApplied}",
											writeToDom: true
										})
									],
									press: this.onPressFilters.bind(this)
								}).addStyleClass("misChartViewExpandButton sapUiTinyMarginBegin"),
								new sap.m.Button({
									tooltip: "Expand",
									icon: "sap-icon://full-screen",
									customData: [],
									press: this.onPressExpand.bind(this)
								}).addStyleClass("misChartViewExpandButton sapUiTinyMarginBegin")
							]
						})
					]
				}),
				new sap.m.Title({
					text: "Org Unit: {/sOrgName} {= ${/bShowAdditionalTextOnTile} ? ${/sAdditionalText}: ''}",
					tooltip: "{/sOrgName}",
					wrapping: true
				}).addStyleClass("misTileOrgUnitText"),
				new sap.m.VBox({
					items: [
						new sap.m.VBox({
							justifyContent: "Center",
							alignItems: "Center",
							visible: "{= !${/bTileHasData}}",
							items: new sap.m.Title({
								text: "No Data"
							})
						}).addStyleClass("misMyAReaDynamicChartNoDataSection"),
						new sap.m.VBox({
							visible: "{/bTileHasData}",
							items: oTileConfig.oControl
						})
					]
				})
			]
		}));
		oTile.removeAllTileContent();
		oTile.insertTileContent(oTileContent);
		this._oGrid.insertItem(oTile, oTileConfig.iPosition);
		oTileConfig.oTile = oTile;

		if (!oTileConfig.bLoadedWithData) {
			// Some Tiles misses legend data, explicit call to get that
			if (oTileConfig.bMissingLegenData) {
				let aFilters = FilterGenerator.generateFilters(oTile.getModel());
				this.getModel().read(oTileConfig.sLegendUrl, {
					filters: aFilters,
					batchGroupId: oTileConfig.sType,
					urlParameters: {
						"$expand": oTileConfig.sLegendExpand
					},
					success: function(oData) {
						let iCount = DataModifier.modifyData(oData, oTileConfig)["iCount"];
						oData = DataModifier.modifyData(oData, oTileConfig)["oData"];
						oTile.getModel().setProperty("/aMissingLegendData", iCount === 0 ? [] : oData);
					}.bind(this)
				});
			}
			this._loadTileData(oTileConfig).then(function(oData) {
				let oTileModel = oTile.getModel();
				oTileConfig.oTile.setBusy(false);
				if (oData && oData.results && oData.results.length > 0) {
					Util.setTileWidthBasedOnData(oTileConfig);
					this._oGrid.invalidate();
					ChartInitializer.setVizProperties({
						sDashboardType: oTileModel.getProperty("/sDashboardType"),
						sTileType: oTileModel.getProperty("/sTileType"),
						sType: oTileModel.getProperty("/sType"),
						sTitle: oTileModel.getProperty("/sTileTitle"),
						aData: oTileModel.getProperty("/aData"),
						oGraph: oTileModel.getProperty("/oControl"),
						oTile: oTileModel.getProperty("/oTile"),
						oModel: this.getModel(),
						bDialogMode: false
					});
				}
			}.bind(this)).catch(function(oError) {
				this._oGrid.removeItem(oTileConfig.oTile, oTileConfig.iPosition);
				this.getModel("viewModel").setProperty("/bAddEnabled", true);
				this.getModel("viewModel").setProperty("/bEditEnabled", this._oGrid.getItems().length > 0);
			}.bind(this));
		}
	};

	BaseController.prototype._loadTileData = function(oTileConfig) {
		let oTileModel = oTileConfig.oTile.getModel();
		oTileConfig.oTile.setBusy(true);
		return new Promise(function(fnResolve, fnReject) {
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(oTileConfig.sUrl, {
				filters: FilterGenerator.generateFilters(oTileModel),
				sorters: oTileConfig.aDefaultSorters,
				batchGroupId: oTileConfig.sType,
				urlParameters: {
					"$expand": oTileConfig.sExpand
				},
				success: function(oData) {
					DataModifier.modifyData(oData, oTileConfig).then(function(obj) {
						oTileModel.setProperty("/bDeafultFilterApplied", false);
						oTileModel.setProperty("/bLoadedWithData", true);
						if (oTileConfig.sDynamicColorPallete) {
							Util.getColorPalette(obj.oData, oTileModel);
						}
						oTileModel.setProperty("/aLegendData", obj.iCount === 0 ? [] : obj.oData);
						oTileModel.setProperty("/aData", obj.iCount === 0 ? [] : obj.oData);
						oTileModel.setProperty("/bTileHasData", !(obj.iCount === 0));
						this._modifyState();
						fnResolve(obj.iCount === 0 ? [] : obj.oData);
					}.bind(this));
				}.bind(this),
				error: function(oError) {
					fnReject(oError);
				}
			});
		}.bind(this));

	};

	BaseController.prototype._modifyState = function() {
		this.getView().setBusy(false);
		// extend in other controller level
	};

	BaseController.prototype.onPressGlobalFilter = function() {
		let oi18nModel = this.getModel("i18n");
		if (!this._oGlobalFilterDialog) {
			this._oGlobalFilterDialog = new QuickEditViewSettingsDialog({
				confirm: function(oEvent) {
					this.handleConfirmGlobalFilters(oEvent);
				}.bind(this)
			});
		}
		this._oGlobalFilterDialog.setModel(this.getModel("vh"), "vh");
		this._oGlobalFilterDialog.setModel(this.getModel("i18n"), "i18n");
		this._oGlobalFilterDialog.setModel(this.getModel("viewModel"), "viewModel");
		this._oGlobalFilterDialog.addStyleClass("sapUiSizeCompact");
		FilterDialogGenerator.setView(this.getView());
		FilterDialogGenerator.generateFilterItems({
			filterProps: FilterCompositor.getGlobalFilterConfig({
				sDashboardType: DashboardConstants.DASHBOARD_KEYS.MY_AREA_PERSONALIZED,
				oi18nModel: oi18nModel
			}),
			existingFilters: this.getModel("viewModel").getProperty("/aGlobalFilters"),
			filterDialogControl: this._oGlobalFilterDialog,
		});
		this._oGlobalFilterDialog.open();
	};

	BaseController.prototype.handleConfirmGlobalFilters = function(oEvent) {
		let oi18nModel = this.getModel("i18n");
		let aAllTileConfigs = this.getModel("viewModel").getProperty("/aAllTiles");
		let oFilterSelected = FilterGenerator.modifyEachFilters(oEvent.getParameters().filterItems, this.getModel("viewModel").getProperty("/aGlobalFilters"));
		this.getModel("viewModel").setProperty("/aGlobalFilters", oFilterSelected);
		jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
			oRequestHandle.abort();
		});
		this.mRequestHandles = {};
		this.sGlobalFilterString = oEvent.getParameter("filterString") === "" ? oi18nModel.getResourceBundle().getText("globalFilters") : oEvent.getParameter(
			"filterString");
		this._oGlobalFilterButton.setTooltip(this.sGlobalFilterString);
		this._oGlobalFilterButton.removeStyleClass(oFilterSelected.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
		this._oGlobalFilterButton.addStyleClass(oFilterSelected.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

		Util.applyTileFiltersWhenGlobalFiltersApplied({
			aGlobalFilterProps: this.aGlobalFilterProps,
			aGlobalFilters: this.getModel("viewModel").getProperty("/aGlobalFilters"),
			aAllTileConfigs: aAllTileConfigs
		});

		Util.applyTileSettingsWhenGlobalFiltersApplied({
			aGlobalFilters: this.getModel("viewModel").getProperty("/aGlobalFilters"),
			aAllTileConfigs: aAllTileConfigs
		});

		Util.setTileFilterString({
			sGlobalFilterString: this.sGlobalFilterString,
			oModel: this.getModel("viewModel"),
			aAllTileConfigs: aAllTileConfigs
		});

		aAllTileConfigs.forEach(function(oTileConfig) {
			if (oTileConfig.sDashboardType !== DashboardConstants.DASHBOARD_KEYS.GRAPHS && oTileConfig.bTileVisible === "1") {
				this._loadTileData(oTileConfig).then(function(oData) {
					oTileConfig.oTile.setBusy(false);
					let oTileModel = oTileConfig.oTile.getModel();
					Util.setTileWidthBasedOnData(oTileModel.getData());
					this._oGrid.invalidate();
					if (oData && oData.results && oData.results.length > 0) {
						ChartInitializer.setVizProperties({
							sDashboardType: oTileModel.getProperty("/sDashboardType"),
							sTileType: oTileModel.getProperty("/sTileType"),
							sType: oTileModel.getProperty("/sType"),
							sTitle: oTileModel.getProperty("/sTileTitle"),
							aData: oTileModel.getProperty("/aData"),
							oGraph: oTileModel.getProperty("/oControl"),
							oTile: oTileModel.getProperty("/oTile"),
							oModel: this.getModel(),
							bDialogMode: false
						});
					}
				}.bind(this));
			}
		}.bind(this));
	};

	BaseController.prototype.onPressFilters = function(oEvent) {
		let oTileConfig = oEvent.sTileType ? this.getModel("viewModel").getProperty("/oCurrentTileConfig") : oEvent.getSource().getModel();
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
		FilterDialogGenerator.setView(this.getView());
		this.getModel("viewModel").setProperty("/oCurrentTileConfig", oTileConfig);

		FilterDialogGenerator.generateFilterItems({
			filterProps: FilterCompositor.getIndividualTileFilterConfig(oTileConfig.getData()),
			existingFilters: oTileConfig.getProperty("/aFilters"),
			filterDialogControl: this._oFilterDialog,

		});
		this._oFilterDialog.open();
	};

	BaseController.prototype.handleConfirmFilters = function(oEvent) {
		let oCurrentTileConfig = this.getModel("viewModel").getProperty("/oCurrentTileConfig");
		let oFilterSelected = FilterGenerator.modifyEachFilters(oEvent.getParameters().filterItems, oCurrentTileConfig);
		oCurrentTileConfig.setProperty("/aFilters", oFilterSelected);
		oCurrentTileConfig.setProperty("/sFilterstring", oEvent.getParameter("filterString"));
		let oTileConfig = oCurrentTileConfig.getData();

		Util.applyTileSettingsWhenTileFiltersApplied({
			oTileProps: oTileConfig,
			aGlobalFilters: this.getModel("viewModel").getProperty("/aGlobalFilters"),
			aGlobalFilterProps: this.aGlobalFilterProps
		});

		Util.resetGlobalFilters({
			aAllTileConfigs: this.getModel("viewModel").getProperty("/aAllTiles"),
			oGlobalFilterButton: this._oGlobalFilterButton,
			aGlobalFilters: this.getModel("viewModel").getProperty("/aGlobalFilters"),
			aGlobalFilterProps: this.aGlobalFilterProps,
			oModel: this.getModel("viewModel")

		});

		this.handleDialogFilterButtonProps(oTileConfig);
		this._loadTileData(oTileConfig).then(function(oData) {
			oTileConfig.oTile.setBusy(false);
			let oTileModel = oTileConfig.oTile.getModel();
			Util.setTileWidthBasedOnData(oTileModel.getData());
			this._oGrid.invalidate();
			if (oData && oData.results && oData.results.length > 0) {
				ChartInitializer.setVizProperties({
					sDashboardType: oTileModel.getProperty("/sDashboardType"),
					sTileType: oTileModel.getProperty("/sTileType"),
					sType: oTileModel.getProperty("/sType"),
					sTitle: oTileModel.getProperty("/sTileTitle"),
					aData: oTileModel.getProperty("/aData"),
					oGraph: oTileModel.getProperty("/oControl"),
					oTile: oTileModel.getProperty("/oTile"),
					oModel: this.getModel(),
					bDialogMode: false
				});
			}
			if (this._oDialog) {
				this._oDialog.setBusy(false);
				this._oDialog.removeAllContent();
				let oContent = DialogContentGenerator.getContent(oTileModel.getData());
				this._oDialog.addContent(oContent);
				this._oDialog.getContent()[0].setHeight("100%");
				this._oDialog.getContent()[0].setWidth("100%");
				this._oDialog.setModel(new JSONModel(oTileModel.getData()), "oTileConfig");
				if (oData && oData.results && oData.results.length > 0) {
					ChartInitializer.setVizProperties({
						sDashboardType: oTileModel.getProperty("/sDashboardType"),
						sTileType: oTileModel.getProperty("/sTileType"),
						sType: oTileModel.getProperty("/sType"),
						sTitle: oTileModel.getProperty("/sTileTitle"),
						aData: oTileModel.getProperty("/aData"),
						oGraph: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
						oTile: oTileModel.getProperty("/oTile"),
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
			}
		}.bind(this));

	};

	BaseController.prototype.handleDialogFilterButtonProps = function(mParams) {
		if (this._oDialog) {
			this._oDialog.setBusy(true);
			this._oDialog.setBusyIndicatorDelay(0);
			this._oDialog.getCustomHeader().getContentRight()[0].setTooltip(mParams.sFilterstring);
			this._oDialog.getCustomHeader().getContentRight()[0].removeStyleClass(mParams.sFilterApplied === "0" ? "misTileFilterApplied" : "misChartViewExpandButton");
			this._oDialog.getCustomHeader().getContentRight()[0].addStyleClass(mParams.sFilterApplied === "1" ? "misTileFilterApplied" : "misChartViewExpandButton");
			this._oDialog.getCustomHeader().getContentRight()[0].setIcon(mParams.sFilterIconChanged === "0" ? "sap-icon://filter" : "sap-icon://add-filter");
		}
	};

	BaseController.prototype.onPressExpand = function(oEvent) {
		let oTileModel = oEvent.getSource().getModel();
		this.getModel("viewModel").setProperty("/oCurrentTileConfig", oTileModel);
		let oDialog;
		if (oTileModel.getProperty("/sDashboardType") === DashboardConstants.DASHBOARD_KEYS.GRAPHS) {
			oTileModel.setProperty("/bShowAllInfo", true);
			oDialog = this._openSVGChartInDialog(oTileModel.getData());
			oDialog.setModel(new JSONModel(oTileModel.getData()), "oTileConfig");
			this._loadMapsData(oTileModel.getData());
		} else {
			oDialog = this._openDialog(oTileModel.getData());
			oDialog.removeAllContent();
			let oData = oTileModel.getProperty("/aData");
			let oContent = DialogContentGenerator.getContent(oTileModel.getData());
			oDialog.addContent(oContent);
			oDialog.getContent()[0].setHeight("100%");
			oDialog.getContent()[0].setWidth("100%");
			oDialog.setModel(new JSONModel(oTileModel.getData()), "oTileConfig");
			if (oData && oData.results && oData.results.length > 0) {
				ChartInitializer.setVizProperties({
					sDashboardType: oTileModel.getProperty("/sDashboardType"),
					sTileType: oTileModel.getProperty("/sTileType"),
					sType: oTileModel.getProperty("/sType"),
					sTitle: oTileModel.getProperty("/sTileTitle"),
					aData: oTileModel.getProperty("/aData"),
					oGraph: oDialog.getContent()[0].getItems()[0].getItems()[0],
					oTile: oTileModel.getProperty("/oTile"),
					oModel: this.getModel(),
					bDialogMode: true
				});
			}
		}
		oDialog.open();
	};

	BaseController.prototype._openSVGChartInDialog = function(mParameters) {
		let oBundle = this.getView().getModel("i18n").getResourceBundle();
		let oDialogView = sap.ui.xmlfragment(mParameters.sFragmentPath, this);
		if (mParameters.sType === "RiskFull" || mParameters.sType === "RiskMon" || mParameters.sType === "RiskNonMon") {
			oDialogView.setShowReferenceText(true);
		}
		mParameters.oControl = oDialogView;
		this._oDialog = new sap.m.Dialog({
			busyIndicatorDelay: 0,
			title: mParameters.sTileType,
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
					press: this.onPressTileGetLink.bind(this),
					icon: "sap-icon://chain-link",
				}),
				new Button({
					text: oBundle.getText("generalCloseButtonText"),
					press: function() {
						this._oDialog.close();
					}.bind(this)

				})
			]
		});
		this._oDialog.addStyleClass("misA2AChartDialog sapUiSizeCompact");
		this._oDialog.setModel(this.getView().getModel("i18n"), "i18n");
		this._oDialog.setModel(this.getView().getModel("vh"), "vh");
		this.getView().addDependent(this._oDialog);
		this.getView().getController()._oDialog = this._oDialog;
		oDialogView.setHeight("100%");
		oDialogView.setWidth("100%");
		return this._oDialog;


	};

	BaseController.prototype._openDialog = function(mParameters) {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oDialog = new sap.m.Dialog({
			customHeader: new sap.m.Bar({
				contentMiddle: [new sap.m.Title({
					text: mParameters.sTileType
				})],
				contentRight: [
					new sap.m.Button({
						tooltip: "{oTileConfig>/sFilterstring}",
						icon: mParameters.sFilterIconChanged === "0" ? "sap-icon://filter" : "sap-icon://add-filter",
						press: function(oEvent) {
							this.onPressFilters(mParameters);
						}.bind(this)
					}).addStyleClass(mParameters.sFilterApplied === "1" ? "misTileFilterApplied misA2AChartDialogFilterButton" :
						"misChartViewExpandButton misA2AChartDialogFilterButton")
				]
			}),
			verticalScrolling: false,
			contentHeight: "80%",
			contentWidth: "95%",
			showHeader: true,
			title: mParameters.sTileType,
			horizontalScrolling: false,
			afterClose: function() {
				this._oDialog.destroy();
				this._oDialog = null;
			}.bind(this),
			buttons: [
				new ActionButton({
					text: oBundle.getText("generalGetLink"),
					tooltip: oBundle.getText("generalGetLink"),
					press: this.onPressTileGetLink.bind(this),
					icon: "sap-icon://chain-link",
				}),
				new Button({
					text: oBundle.getText("generalCloseButtonText"),
					visible: true,
					press: function(oEvent) {
						this._oDialog.close();
					}.bind(this)
				})
			]
		});
		this._oDialog.addStyleClass("misA2AChartDialog sapUiSizeCompact");
		this._oDialog.setModel(this.getModel("i18n"), "i18n");
		this.getView().addDependent(this._oDialog);
		return this._oDialog;
	};

	BaseController.prototype.onSelectionchange = function(oTileConfig, oEvent) {
		if (oTileConfig.sDashboardType === "Assurance Historical") {
			let sMeasurement = oEvent.getParameter("data")[0].data.measureNames;
			if (oTileConfig.sType === constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING ||
				oTileConfig.sType === constants.ASSURANCE_REPORTS_CHART_TYPES.RED_FINDING ||
				oTileConfig.sType === constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH ||
				oTileConfig.sType === constants.ASSURANCE_REPORTS_CHART_TYPES.CLOSED_FINDINGS ||
				oTileConfig.sType === constants.ASSURANCE_REPORTS_CHART_TYPES.NEW_FINDINGS ||
				oTileConfig.sType === constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL ||
				oTileConfig.sType === constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL ||
				oTileConfig.sType === constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_RED_YELLOW_GREEN_FINDINGS) {
				oEvent.getSource().vizSelection(oEvent.getSource().getModel("aTileData").getData(), {
					"clearSelection": true
				});
				let orgExistenncy = this.getModel("viewModel").getProperty("/orgData").find((item) => item.OrgID === sMeasurement);
				if (orgExistenncy) {
					sap.m.URLHelper.redirect("#/A2A/" + sMeasurement + "/CURRENT?tab=Assurance&subTab=HistoricalReports", true);
				} else {
					MessageToast.show("Org Unit " + oEvent.getParameter("data")[0].data.measureNames +
						" does not exist in the current Organizational Structure.");
				}
			}
		} else {
			ChartSubLevelSelector.selectDataPoint()[oTileConfig.sDashboardType][oTileConfig.sTileType](Object.assign(oTileConfig, {
				oEvent: oEvent,
				oModel: this.getView().getModel(),
				oView: this.getView(),
				oOwnerComponent: this.getOwnerComponent(),
				sPeriodId: constants.PERIODS.CURRENT_ID,
				oBundle: this.getView().getModel("i18n").getResourceBundle(),
				oViewModel: this.getModel("viewModel")
			}));
		}
	};

	BaseController.prototype.getConfigsForLink = function(oAllConfigs) {
		let oTempTileConfig = this.getModel("viewModel").getProperty("/aAllTiles");
		oTempTileConfig = oTempTileConfig.forEach(function(oConfig) {
			if (oConfig.sDashboardType === DashboardConstants.DASHBOARD_KEYS.GRAPHS) {
				oAllConfigs.oMapSettings.push({
					sDashboardType: oConfig.sDashboardType,
					sTileType: oConfig.sTileType,
					bTileVisible: oConfig.bTileVisible,
					iPosition: oConfig.iPosition,
					sOrgName: oConfig.sOrgName,
					sOrgUnit: oConfig.sOrgUnit
				});
			} else {
				oAllConfigs.oTileSettings.push({
					sDashboardType: oConfig.sDashboardType,
					sTileType: oConfig.sTileType,
					aFilters: FilterGenerator.generateLinkRelatedFilters(oConfig),
					bDeafultFilterApplied: oConfig.bDeafultFilterApplied,
					bTileVisible: oConfig.bTileVisible,
					iPosition: oConfig.iPosition,
					sOrgName: oConfig.sOrgName,
					sOrgUnit: oConfig.sOrgUnit,
					sFilterApplied: oConfig.sFilterApplied,
					sFilterIconChanged: oConfig.sFilterIconChanged,
					sFilterstring: oConfig.sFilterstring
				});
			}
		}.bind(this));
		return oAllConfigs;
	};

	BaseController.prototype.getFiltersFromHash = function(mState) {
		let oi18nModel = this.getModel("i18n");
		mState.aGlobalFilters = FilterGenerator.generateFilterFromHash(mState.aGlobalFilters);
		mState.aViewSettingFilters = FilterGenerator.generateFilterFromHash(mState.aViewSettingFilters);
		let oTileConfig;
		if (mState.oTileSettings) {
			for (let i = 0; i < mState.oTileSettings.length; i++) {
				oTileConfig = this._getConfiguration({
					sDashboardType: mState.oTileSettings[i].sDashboardType,
					sTileType: mState.oTileSettings[i].sTileType,
					sOrgUnit: mState.oTileSettings[i].sOrgUnit,
					sPeriodID: constants.PERIODS.CURRENT_ID,
					oi18nModel: oi18nModel
				});
				oTileConfig.oViewModel = this.getModel("viewModel");
				oTileConfig.oDataModel = this.getModel();
				oTileConfig.oi18nModel = oi18nModel;
				oTileConfig.sFilterApplied = mState.oTileSettings[i].sFilterApplied;
				oTileConfig.sFilterIconChanged = mState.oTileSettings[i].sFilterIconChanged;
				oTileConfig.sFilterstring = mState.oTileSettings[i].sFilterstring;
				oTileConfig.aFilters = FilterGenerator.generateFilterFromHash(mState.oTileSettings[i].aFilters);
				oTileConfig.iPosition = Number(mState.oTileSettings[i].iPosition);
				oTileConfig.sOrgName = mState.oTileSettings[i].sOrgName;
				oTileConfig.sOrgUnit = mState.oTileSettings[i].sOrgUnit;
				oTileConfig.bTileVisible = mState.oTileSettings[i].bTileVisible;
				oTileConfig.bDeafultFilterApplied = JSON.parse(mState.oTileSettings[i].bDeafultFilterApplied);
				oTileConfig.bIncludeSubLevel = true;
				oTileConfig.bShared = true;
				mState.oTileSettings[i] = oTileConfig;
			};
		}

		if (mState.oMapSettings) {
			for (let i = 0; i < mState.oTileSettings.length; i++) {
				oTileConfig = this._getConfiguration({
					sDashboardType: mState.oTileSettings[i].sDashboardType,
					sTileType: mState.oTileSettings[i].sTileType,
					sOrgUnit: mState.oTileSettings[i].sOrgUnit,
					sPeriodID: constants.PERIODS.CURRENT_ID,
					oi18nModel: oi18nModel
				});
				oTileConfig.iPosition = Number(mState.oTileSettings[i].iPosition);
				oTileConfig.oViewModel = this.getModel("viewModel");
				oTileConfig.oDataModel = this.getModel();
				oTileConfig.oi18nModel = oi18nModel;
				oTileConfig.sOrgName = mState.oTileSettings[i].sOrgName;
				oTileConfig.sOrgUnit = mState.oTileSettings[i].sOrgUnit;
				oTileConfig.bTileVisible = mState.oTileSettings[i].bTileVisible;
				oTileConfig.bIncludeSubLevel = true;
				oTileConfig.bShared = true;
				mState.oTileSettings[i] = oTileConfig;
			};
		}
		return mState;
	};

	BaseController.prototype.openDialogWithContent = function(sTileType) {
		let oAllTileConfig = this.getModel("viewModel").getProperty("/aAllTiles");
		let oCurrentConfig = oAllTileConfig.find((i) => i.sTileType === sTileType);
		this.getModel("viewModel").setProperty("/oCurrentTileConfig", new JSONModel(oCurrentConfig));
		let oTileModel = this.getModel("viewModel").getProperty("/oCurrentTileConfig");
		let oDialog;

		if (oTileModel.getProperty("/sDashboardType") === DashboardConstants.DASHBOARD_KEYS.GRAPHS) {
			oTileModel.setProperty("/bShowAllInfo", true);
			oDialog = this._openSVGChartInDialog(oTileModel.getData());
			oDialog.setModel(new JSONModel(oTileModel.getData()), "oTileConfig");
			this._oDialog.setBusy(true);
			this._loadMapsData(oTileModel.getData()).then(function() {
				oDialog.open();
				this._oDialog.setBusy(false);
			}.bind(this));
		} else {
			oDialog = this._openDialog(oTileModel.getData());
			this._oDialog.setBusy(true);
			oDialog.open();
			this._loadTileData(oTileModel.getData()).then(function(oData) {
				oDialog.setBusy(false);
				oDialog.removeAllContent();
				let oContent = DialogContentGenerator.getContent(oTileModel.getData());
				oDialog.addContent(oContent);
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				oDialog.setModel(new JSONModel(oTileModel.getData()), "oTileConfig");
				if (oData && oData.results && oData.results.length > 0) {
					ChartInitializer.setVizProperties({
						sDashboardType: oTileModel.getProperty("/sDashboardType"),
						sTileType: oTileModel.getProperty("/sTileType"),
						sType: oTileModel.getProperty("/sType"),
						sTitle: oTileModel.getProperty("/sTileTitle"),
						aData: oTileModel.getProperty("/aData"),
						oGraph: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oTile: oTileModel.getProperty("/oTile"),
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
			}.bind(this));
		}
	};


	return BaseController;

});