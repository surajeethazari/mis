sap.ui.define([
	"sap/ui/core/Control",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Sorter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/controls/utils/RequestUtil",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants",
	"sap/viz/ui5/format/ChartFormatter",
	"sap/viz/ui5/api/env/Format",
	"mis/common/models/ODataHelper",
	"sap/m/Button",
	"mis/common/controls/ActionButton",
	"sap/m/Dialog",
	"sap/m/MessageToast",
	"sap/base/strings/formatMessage",
	"mis/common/dashboard/DashboardLinkUtil",
	"mis/features/dashboards/dynamicEngine/chartSettings/RiskLiveChartSettings",
	"mis/features/dashboards/dynamicEngine/chartSublevel/RiskLiveChartSublevel.controller",
	"mis/common/models/MISServiceHelper",
	"mis/common/controls/LevelListItem",
	"sap/m/DatePicker",
	"sap/base/util/uid",
	"mis/common/util/DashboardFilterHandler",
	"mis/common/util/DashboardTileSettings",
	"mis/common/controls/QuickEditViewSettingsDialog",
], function(
	Control, JSONModel, Sorter, Filter, FilterOperator, RequestUtil,
	formatter, constants, ChartFormatter,
	Format, ODataHelper, Button, ActionButton, Dialog, MessageToast, formatMessage,
	DashboardLinkUtil, ChartSettings, ChartSublevel, MISServiceHelper, LevelListItem, DatePicker, uid, DashboardFilterHandler,
	DashboardTileSettings, QuickEditViewSettingsDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Reports = Control.extend("mis.features.dashboards.Risks.Reports", {

		metadata: {
			properties: {
				refreshable: {
					type: "boolean",
					defaultValue: false
				},
				modelName: {
					type: "string",
					defaultValue: ""
				},
			},
			aggregations: {
				// Internal controls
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
				oRm.addClass("misRiskLiveReport");
				oRm.writeClasses();
				oRm.write(">");
				oRm.renderControl(oControl.getAggregation("template"));
				oRm.write("</div>");
			},
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Reports.prototype.mRequestHandles = {};

	Reports.prototype.init = function() {
		this.aGlobalFilterProps = ["RiskCategoryID", "RiskFactorTypeID", "TrendID", "StatusID", "Notification", "ChangedAt"];
		this.oAllTileProps = DashboardTileSettings.getTileSettingsForRiskLiveReport({
			oThat: this
		});
		this._formatter = formatter;
		this.setModel(new JSONModel({
			sRiskTotalOverviewTileFilterTooltip: "",
			sRiskCategoryTileFilterTooltip: "",
			sRiskActionTileFilterTooltip: "",
			sRiskSSUTileFilterTooltip: "",
			sRiskBITileFilterTooltip: "",
			sRiskTrendTileFilterTooltip: "",
			sRiskFactorTileFilterTooltip: "",
			sRiskIssueActionStatusTileFilterTooltip: "",
			sRiskStatusTileFilterTooltip: "",
			sRiskIssueTrendTileFilterTooltip: "",
			sRiskIssueStatusTileFilterTooltip: "",
			bRefreshable: false,
			bSubLevelBtnPressed: true,
			bGlobalFilterBtnPressed: false,
			bExcludeSharingBtnPressed: false,
			aGlobalFilters: [],

			aRiskTotalOverviewFilters: [],
			bRiskTotalOverviewFilterApplied: "0",
			bRiskTotalOverviewFilterIconChanged: "0",
			bRiskTotalOverviewTileVisible: "1",

			aRiskCategoryFilters: [],
			bRiskCategoryFilterApplied: "0",
			bRiskCategoryFilterIconChanged: "0",
			bRiskCategoryTileVisible: "1",

			aRiskActionFilters: [],
			bRiskActionFilterApplied: "0",
			bRiskActionFilterIconChanged: "0",
			bRiskActionTileVisible: "1",

			aRiskSSUFilters: [],
			bRiskSSUFilterApplied: "0",
			bRiskSSUFilterIconChanged: "0",
			bRiskSSUTileVisible: "1",

			aRiskBIFilters: [],
			bRiskBIFilterApplied: "0",
			bRiskBIFilterIconChanged: "0",
			bRiskBITileVisible: "1",

			aRiskTrendFilters: [],
			bRiskTrendFilterApplied: "0",
			bRiskTrendFilterIconChanged: "0",
			bRiskTrendTileVisible: "1",

			aRiskFactorFilters: [],
			bRiskFactorFilterApplied: "0",
			bRiskFactorFilterIconChanged: "0",
			bRiskFactorTileVisible: "1",

			aRiskIssueActionStatusFilters: [],
			bRiskIssueActionStatusFilterApplied: "0",
			bRiskIssueActionStatusFilterIconChanged: "0",
			bRiskIssueActionStatusTileVisible: "1",

			aRiskStatusFilters: [],
			bRiskStatusFilterApplied: "0",
			bRiskStatusFilterIconChanged: "0",
			bRiskStatusTileVisible: "1",

			aRiskIssueTrendFilters: [],
			bRiskIssueTrendFilterApplied: "0",
			bRiskIssueTrendFilterIconChanged: "0",
			bRiskIssueTrendTileVisible: "1",

			aRiskIssueStatusFilters: [],
			bRiskIssueStatusFilterApplied: "0",
			bRiskIssueStatusFilterIconChanged: "0",
			bRiskIssueStatusTileVisible: "1",

			bRiskSSUTileRiskTypeDefaultFilterApplied: true,
			bRiskBITileRiskTypeDefaultFilterApplied: true
		}), "riskLiveReportModel");
		this._loadMainTemplate();
	};

	Reports.prototype.onAfterRendering = function() {
		let oi18nModel = this.getModel("i18n");
		if (this.getModel("periodsModel")) {
			this.getModel("periodsModel")._changeDisplayedPeriods(constants.TEXT_OBJECT_TYPES.LIVE_RISK_REPORT,
				this.getModel("periodsModel").getProperty("/sSelectedPeriod"));
		}
		this.getModel("riskLiveReportModel").setProperty("/aRiskLiveReportNotifications", [{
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
		this.getModel("riskLiveReportModel").setProperty("/aRiskLiveReportTrends", [{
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
		this.getModel("riskLiveReportModel").setProperty("/aRiskLiveReportReputationalEffects", [{
			text: "No",
			key: false,
		}, {
			text: "Yes",
			key: true
		}]);
		this.getModel("riskLiveReportModel").setProperty("/aRiskLiveReportBIRiskCategory", [{
			RiskCategory: "Business Integrity",
			RiskCategoryID: "2"
		}]);
		this.getModel().read("/LiveReportRiskCategorySet", {
			success: function(oData) {
				this.getModel("riskLiveReportModel").setProperty("/aRiskLiveReportSSURiskCategory", oData.results);
			}.bind(this)
		});
	};

	Reports.prototype._refreshOverview = function(oEvent) {
		this._loadMainTemplate().then(function() {
			this.setRefreshable(false);
			this._loadGraphicalData();
		}.bind(this));
	};

	Reports.prototype.onPressRefresh = function(oEvent) {
		this._refreshOverview();
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	Reports.prototype.setVisible = function(bVisible) {
		this._bVisible = bVisible;
		return this.setProperty("visible", bVisible && this.getActive());
	};

	Reports.prototype.setRefreshable = function(bRefreshable) {
		this._loadMainTemplate().then(function() {
			this.getModel("riskLiveReportModel").setProperty("/bRefreshable", !!bRefreshable);
		}.bind(this));
		return this.setProperty("refreshable", bRefreshable, true);
	};

	Reports.prototype.setPeriodID = function(sPeriodID) {
		this.sPeriodID = sPeriodID;
	};

	Reports.prototype.setOrgUnitID = function(sOrgUnitID) {
		this.sOrgUnitID = sOrgUnitID;
	};

	Reports.prototype.setView = function(oView) {
		this.oView = oView;
	};

	Reports.prototype.setOwnerComponent = function(oOwnerComponent) {
		this.oOwnerComponent = oOwnerComponent;
	};

	Reports.prototype.setRouter = function(oRouter) {
		this.oRouter = oRouter;
	};

	Reports.prototype.getOrgUnitID = function() {
		return this.sOrgUnitID;
	};

	Reports.prototype.getPeriodID = function() {
		return this.sPeriodID;
	};

	Reports.prototype.getView = function() {
		return this.oView;
	};

	Reports.prototype.getOwnerComponent = function() {
		return this.oOwnerComponent;
	};


	/////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	Reports.prototype.renderDialogContent = function(mParameters) {
		let oList = new sap.m.List();
		oList.bindItems("legendItems>/results", new sap.m.StandardListItem({
			type: "Active",
			title: "{legendItems>OrgShort}",
			tooltip: "{legendItems>OrgFullPath}",
			press: function(oEvent) {
				let oBindingContext = oEvent.getSource().getBindingContext("legendItems");
				sap.m.URLHelper.redirect("#/A2A/" + oBindingContext.getProperty("OrgID") + "/CURRENT?tab=Risks&subTab=RiskLiveReports", true);
			}.bind(this)
		}));
		oList.setModel(new JSONModel(mParameters.sTileId === "idRiskTotalOverviewTile" ? this.getModel("riskLiveReportModel").getProperty("/alegendData") : mParameters
			.aData), "legendItems");
		let oContent;
		if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
			let oInnerControl;
			switch (mParameters.sTileId) {
				case "idRiskTotalOverviewTile":
					oInnerControl = this._oRiskTotalOverviewGraph.clone();
					break;
				case "idRiskCategoryTile":
					oInnerControl = this._oRiskCategoryGraph.clone();
					break;
				case "idRiskActionTile":
					oInnerControl = this._oRiskActionGraph.clone();
					break;
				case "idSSURiskTile":
					oInnerControl = this._oRiskSSUGraph.clone();
					break;
				case "idBIRiskTile":
					oInnerControl = this._oRiskBIGraph.clone();
					break;
				case "idRiskTrendTile":
					oInnerControl = this._oRiskTrendGraph.clone();
					break;
				case "idRiskFactorTile":
					oInnerControl = this._oRiskFactorGraph.clone();
					break;
				case "idRiskIssueActionStatusTile":
					oInnerControl = this._oRiskIssueGraph.clone();
					break;
				case "idRiskStatusTile":
					oInnerControl = this._oRiskStatusGraph.clone();
					break;
				case "idRiskIssueTrendTile":
					oInnerControl = this._oRiskIssueTrendGraph.clone();
					break;
				case "idRiskIssueStatusTile":
					oInnerControl = this._oRiskIssueStatusGraph.clone();
					break;

				default:
					break;
			}
			oInnerControl.setHeight("100%");
			oInnerControl.setWidth("100%");
			oContent = new sap.m.HBox({
				items: [
					new sap.m.HBox({
						width: "90%",
						items: [
							oInnerControl
						]
					}),
					new sap.m.VBox({
						width: "7%",
						alignItems: "Center",
						justifyContent: "Center",
						items: [
							new sap.m.VBox({
								alignItems: "End",
								justifyContent: "End",
								height: "4%",
								items: [
									new sap.m.Label({
										text: "Go to Org Unit",
										design: "Bold"
									})
								]
							}),
							new sap.m.VBox({
								height: "70%",
								items: [
									new sap.m.ScrollContainer({
										vertical: true,
										height: "100%",
										content: [
											oList
										]
									})
								]
							})

						]
					}).addStyleClass("misAssuraceLReportDialoglegendContainer"),
					new sap.m.VBox({
						width: "3%"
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
	};

	Reports.prototype._getHelperTextForHiddenSegments = function(oDialog, sType) {
		const firstDiv = oDialog.getDomRef().getElementsByTagName("footer")[0].getElementsByTagName("div");
		const newNode = document.createElement("p");
		newNode.style.color = '#a3a4a6';
		newNode.style.fontSize = '16px';
		newNode.style.marginLeft = '10px';
		newNode.style.textShadow = 'none';
		newNode.style.fontWeight = 'bold';
		const textNode = document.createTextNode(this.getModel("i18n").getResourceBundle().getText(sType === "RiskTotalOverview" ? "riskReportTile1DialogHelperText" :
			"riskReportDialogHelpingText"));
		newNode.appendChild(textNode);
		firstDiv[0].prepend(newNode);
	};

	Reports.prototype._openDialog = function(mParameters) {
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
		this.getView().getController()._oDialog = this._oDialog;
		return this._oDialog;
	};

	Reports.prototype.onPressFilters = function(oEvent) {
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
		this._oFilterDialog.setModel(this.getModel("riskLiveReportModel"), "viewModel");
		this._oFilterDialog.addStyleClass("sapUiSizeCompact");
		DashboardFilterHandler.setView(this.getView());
		let sIdPrefix = this.getId() + "--riskLiveReports--";
		let aFilterProp, sActiveFilterDialogType, aExistingFilters;
		let sActiveFilter = oEvent.sFilterButtonId ? sIdPrefix + oEvent.sFilterButtonId : oEvent.getSource().getId();
		switch (sActiveFilter) {
			case sIdPrefix + "idGlobalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "vh",
					sModelPath: "RiskCategoryVHSet",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: true,
					afilters: [new Filter("Level", FilterOperator.EQ, "0")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskFactors"),
					sFilterKey: "RiskFactorTypeID",
					sBEPropertyKey: "RiskFactorTypeID",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idGlobalFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aGlobalFilters");
				break;
			case sIdPrefix + "idRiskTotalOverviewFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskTotalOverviewFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskTotalOverviewFilters");
				break;
			case sIdPrefix + "idRiskCategoryFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "vh",
					sModelPath: "RiskCategoryVHSet",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: true,
					afilters: [new Filter("Level", FilterOperator.EQ, "0")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskFactors"),
					sFilterKey: "RiskFactorTypeID",
					bMultieSelect: true,
					sBEPropertyKey: "RiskFactorTypeID"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalReputationImpact"),
					sFilterKey: "ReputationalEffect",
					sBEPropertyKey: "ReputationalEffect",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportReputationalEffects",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: true,
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskCategoryFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskCategoryFilters");
				break;
			case sIdPrefix + "idRiskActionFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "vh",
					sModelPath: "RiskCategoryVHSet",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: true,
					afilters: [new Filter("Level", FilterOperator.EQ, "0")]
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
					sModelPath: "aRiskLiveReportTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: true,
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskActionFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskActionFilters");
				break;
			case sIdPrefix + "idRiskSSUFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportSSURiskCategory",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskFactors"),
					sFilterKey: "RiskFactorTypeID",
					bMultieSelect: true,
					sBEPropertyKey: "RiskFactorTypeID"
				}, {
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
					sFilterName: oi18nModel.getResourceBundle().getText("riskSafetyMarkerLabelText"),
					sFilterKey: "MarkerID",
					sBEPropertyKey: "MarkerID",
					sModelName: "vh",
					sModelPath: "MarkerVHSet",
					sFilterItemKeyProp: "MarkerID",
					sFilterItemTextProp: "MarkerName",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: true,
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskSSUFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskSSUFilters");
				break;
			case sIdPrefix + "idRiskBIFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportBIRiskCategory",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: false,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskFactors"),
					sFilterKey: "RiskFactorTypeID",
					bMultieSelect: true,
					sBEPropertyKey: "RiskFactorTypeID"
				}, {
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
					sFilterName: oi18nModel.getResourceBundle().getText("riskSafetyMarkerLabelText"),
					sFilterKey: "MarkerID",
					sBEPropertyKey: "MarkerID",
					sModelName: "vh",
					sModelPath: "MarkerVHSet",
					sFilterItemKeyProp: "MarkerID",
					sFilterItemTextProp: "MarkerName",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: true,
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskBIFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskBIFilters");
				break;
			case sIdPrefix + "idRiskTrendFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "vh",
					sModelPath: "RiskCategoryVHSet",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: true,
					afilters: [new Filter("Level", FilterOperator.EQ, "0")]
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
					sModelPath: "aRiskLiveReportTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: true,
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskTrendFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskTrendFilters");
				break;
			case sIdPrefix + "idRiskFactorFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "vh",
					sModelPath: "RiskCategoryVHSet",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: true,
					afilters: [new Filter("Level", FilterOperator.EQ, "0")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskFactors"),
					sFilterKey: "RiskFactorTypeID",
					bMultieSelect: true,
					sBEPropertyKey: "RiskFactorTypeID"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: true,
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskFactorFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskFactorFilters");
				break;
			case sIdPrefix + "idRiskIssueActionFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: true,
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskIssueActionFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskIssueActionStatusFilters");
				break;
			case sIdPrefix + "idRiskStatusFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalRiskCategory"),
					sFilterKey: "RiskCategoryID",
					sBEPropertyKey: "RiskCategoryID",
					sModelName: "vh",
					sModelPath: "RiskCategoryVHSet",
					sFilterItemKeyProp: "RiskCategoryID",
					sFilterItemTextProp: "RiskCategory",
					bMultieSelect: true,
					afilters: [new Filter("Level", FilterOperator.EQ, "0")]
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
					sModelPath: "aRiskLiveReportTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: true,
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskStatusFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskStatusFilters");
				break;
			case sIdPrefix + "idRiskIssueTrendFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: true,
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskIssueTrendFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskIssueTrendFilters");
				break;
			case sIdPrefix + "idRiskIssueStatusFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalTrend"),
					sFilterKey: "TrendID",
					sBEPropertyKey: "TrendID",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportTrends",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "Notification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aRiskLiveReportNotifications",
					sFilterItemKeyProp: true,
					sFilterItemTextProp: "text",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idRiskIssueStatusFilter";
				aExistingFilters = this.getModel("riskLiveReportModel").getProperty("/aRiskIssueStatusFilters");
				break;
			default:
				break;
		}
		this.getModel("riskLiveReportModel").setProperty("/sActiveFilterDialogType", sActiveFilterDialogType);
		DashboardFilterHandler.generateFilters({
			filterProps: aFilterProp,
			existingFilters: aExistingFilters,
			filterDialogControl: this._oFilterDialog,

		});
		this._oFilterDialog.open();
	};

	Reports.prototype.handleConfirmFilters = function(oEvent) {
		let oBundle = this.getModel("i18n").getResourceBundle();
		let oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems);
		let sActiveFilterDialogType = this.getModel("riskLiveReportModel").getProperty("/sActiveFilterDialogType");
		switch (sActiveFilterDialogType) {
			case "idGlobalFilter":
				jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
					oRequestHandle.abort();
				});
				this.mRequestHandles = {};
				this.getModel("riskLiveReportModel").setProperty("/aGlobalFilters", oFilterSelected);
				this.sGlobalFilterString = oEvent.getParameter("filterString") === "" ? oBundle.getText("globalFilters") : oEvent.getParameter("filterString");
				this._oGlobalFilterButton.setTooltip(this.sGlobalFilterString);
				this._oGlobalFilterButton.removeStyleClass(oFilterSelected.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
				this._oGlobalFilterButton.addStyleClass(oFilterSelected.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

				DashboardFilterHandler.setIndividualTileFiltersFromAppliedGlobalFilters({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfGlobal({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps
				});
				DashboardFilterHandler.setFilterStringForIndividualTiles({
					oEvent: oEvent,
					sGlobalFilterString: this.sGlobalFilterString,
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps
				});
				for (let index = 0; index < this.oAllTileProps.length; index++) {
					if (this.getModel("riskLiveReportModel").getProperty("/" + this.oAllTileProps[index].bVisibleProp) === "1") {
						this.oAllTileProps[index].loadData();
					}
				}
				break;
			case "idRiskTotalOverviewFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskTotalOverviewFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskTotalOverviewTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskTotalOverviewFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskTotalOverviewFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskTotalOverviewTile.setBusy(true);
				this._getDataForRiskTotalOverviewTile().then(function(oData) {
					this._oRiskTotalOverviewTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskTotalOverviewTile,
						oGraph: this._oRiskTotalOverviewGraph,
						sType: "RiskTotalOverview",
						sTitle: oBundle.getText("liveRiskTotalOverviewTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskTotalOverviewTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskTotalOverviewTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskTotalOverviewTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskTotalOverview",
								sTitle: oBundle.getText("liveRiskTotalOverviewTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskTotalOverviewTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
						setTimeout(function() {
							this._getHelperTextForHiddenSegments(this._oDialog, "RiskTotalOverview");
						}.bind(this), 1);
					}
				}.bind(this));
				break;
			case "idRiskCategoryFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskCategoryFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskCategoryTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskCategoryFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskCategoryFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskCategoryTile.setBusy(true);
				this._getDataForRiskCategoryTile().then(function(oData) {
					this._oRiskCategoryTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskCategoryTile,
						oGraph: this._oRiskCategoryGraph,
						sType: "RiskCategory",
						sTitle: oBundle.getText("liveRiskCategoryTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskCategoryTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskCategoryTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskCategoryTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskCategory",
								sTitle: oBundle.getText("liveRiskCategoryTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskCategoryTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
						setTimeout(function() {
							this._getHelperTextForHiddenSegments(this._oDialog, "RiskCategory");
						}.bind(this), 1);
					}
				}.bind(this));
				break;
			case "idRiskActionFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskActionFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskActionTileFilterTooltip", oEvent.getParameter("filterString"));
				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskActionFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskActionFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskActionTile.setBusy(true);
				this._getDataForRiskActionTile().then(function(oData) {
					this._oRiskActionTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskActionTile,
						oGraph: this._oRiskActionGraph,
						sType: "RiskAction",
						sTitle: oBundle.getText("liveRiskActionTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskActionTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskActionTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskActionTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskAction",
								sTitle: oBundle.getText("liveRiskActionTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskActionTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idRiskSSUFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskSSUFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskSSUTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskSSUFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskSSUFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskSSUTile.setBusy(true);
				this._getDataForRiskSSUTile().then(function(oData) {
					this._oRiskSSUTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskSSUTile,
						oGraph: this._oRiskSSUGraph,
						sType: "RiskSSU",
						sTitle: oBundle.getText("liveSSURiskTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskSSUTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idSSURiskTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskSSUTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskSSU",
								sTitle: oBundle.getText("liveSSURiskTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskSSUTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idRiskBIFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskBIFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskBITileFilterTooltip", oEvent.getParameter("filterString"));
				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskBIFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskBIFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskBITile.setBusy(true);
				this._getDataForRiskBITile().then(function(oData) {
					this._oRiskBITile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskBITile,
						oGraph: this._oRiskBIGraph,
						sType: "RiskBI",
						sTitle: oBundle.getText("liveBIRiskTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskBITileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idBIRiskTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskBITileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskBI",
								sTitle: oBundle.getText("liveBIURiskTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskBITileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idRiskTrendFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskTrendFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskTrendTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskTrendFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskTrendFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskTrendTile.setBusy(true);
				this._getDataForRiskTrendTile().then(function(oData) {
					this._oRiskTrendTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskTrendTile,
						oGraph: this._oRiskTrendGraph,
						sType: "RiskTrend",
						sTitle: oBundle.getText("liveRiskTrendTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskTrendTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskTrendTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskTrendTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskTrend",
								sTitle: oBundle.getText("liveRiskTrendTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskTrendTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idRiskFactorFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskFactorFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskFactorTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskFactorFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskFactorFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskFactorTile.setBusy(true);
				this._getDataForRiskFactorTile().then(function(oData) {
					this._oRiskFactorTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskFactorTile,
						oGraph: this._oRiskFactorGraph,
						sType: "RiskFactor",
						sTitle: oBundle.getText("liveRiskFactorsTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskFactorTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskFactorTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskFactorTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskFactor",
								sTitle: oBundle.getText("liveRiskFactorsTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskFactorTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
						setTimeout(function() {
							this._getHelperTextForHiddenSegments(this._oDialog, "RiskFactor");
						}.bind(this), 1);
					}
				}.bind(this));
				break;
			case "idRiskIssueActionFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskIssueActionStatusFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskIssueActionStatusTileFilterTooltip", oEvent.getParameter("filterString"));
				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskIssueActionStatusFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskIssueActionStatusFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskIssueTile.setBusy(true);
				this._getDataForRiskIssueActionTile().then(function(oData) {
					this._oRiskIssueTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskIssueTile,
						oGraph: this._oRiskIssueGraph,
						sType: "RiskIssueActionStatus",
						sTitle: oBundle.getText("liveRiskIssueActionStatusTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskIssueActionStatusTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskIssueActionStatus",
								sTitle: oBundle.getText("liveRiskIssueActionStatusTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idRiskStatusFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskStatusFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskStatusTileFilterTooltip", oEvent.getParameter("filterString"));
				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskStatusFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskStatusFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskStatusTile.setBusy(true);
				this._getDataForRiskStatusTile().then(function(oData) {
					this._oRiskStatusTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskStatusTile,
						oGraph: this._oRiskStatusGraph,
						sType: "RiskStatus",
						sTitle: oBundle.getText("liveRiskStatusTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskStatusTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskStatusTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskStatusTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskStatus",
								sTitle: oBundle.getText("liveRiskStatusTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskStatusTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idRiskIssueTrendFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskIssueTrendFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskIssueTrendTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskIssueTrendFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskIssueTrendFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskIssueTrendTile.setBusy(true);
				this._getDataForRiskIssueTrendTile().then(function(oData) {
					this._oRiskIssueTrendTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskIssueTrendTile,
						oGraph: this._oRiskIssueTrendGraph,
						sType: "RiskIssueTrend",
						sTitle: oBundle.getText("liveRiskIssueTrendTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTrendTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskIssueTrendTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTrendTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskIssueTrend",
								sTitle: oBundle.getText("liveRiskIssueTrendTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTrendTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idRiskIssueStatusFilter":
				this.getModel("riskLiveReportModel").setProperty("/aRiskIssueStatusFilters", oFilterSelected);
				this.getModel("riskLiveReportModel").setProperty("/sRiskIssueStatusTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("riskLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("riskLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRiskIssueStatusFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRiskIssueStatusFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRiskIssueStatusTile.setBusy(true);
				this._getDataForRiskIssueStatusTile().then(function(oData) {
					this._oRiskIssueStatusTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oRiskIssueStatusTile,
						oGraph: this._oRiskIssueStatusGraph,
						sType: "RiskIssueStatus",
						sTitle: oBundle.getText("liveRiskIssueStatusTileTitle"),
						aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueStatusTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRiskIssueStatusTile",
							aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueStatusTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "RiskIssueStatus",
								sTitle: oBundle.getText("liveRiskIssueStatusTileTitle"),
								aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueStatusTileData"),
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
	};

	Reports.prototype.handleDialogFilterButtonProps = function(mParams) {
		if (this._oDialog) {
			this._oDialog.setBusy(true);
			this._oDialog.setBusyIndicatorDelay(0);
			this._oDialog.getCustomHeader().getContentRight()[0].setTooltip(mParams.sTooltip);
			this._oDialog.getCustomHeader().getContentRight()[0].removeStyleClass(this.getModel("riskLiveReportModel").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconColorProp) === "0" ? "misTileFilterApplied" : "misChartViewExpandButton");
			this._oDialog.getCustomHeader().getContentRight()[0].addStyleClass(this.getModel("riskLiveReportModel").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconColorProp) === "1" ? "misTileFilterApplied" : "misChartViewExpandButton");
			this._oDialog.getCustomHeader().getContentRight()[0].setIcon(this.getModel("riskLiveReportModel").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconProp) === "0" ? "sap-icon://filter" : "sap-icon://add-filter");
		}
	};

	Reports.prototype.onGraphTilePress = function(oEvent) {
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sIdPrefix = this.getId() + "--riskLiveReports--";
		let oData, oDialog;
		switch (oEvent.getSource().getParent().getParent().getParent().getParent().getParent().getId()) {
			case sIdPrefix + "idRiskTotalOverviewTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskTotalOverviewFilter",
					sTileId: "idRiskTotalOverviewTile",
					sTitle: oBundle.getText("liveRiskTotalOverviewTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskTotalOverviewFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskTotalOverviewFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskTotalOverviewTileFilterTooltip"),
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskTotalOverviewTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskTotalOverviewTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskTotalOverview",
						sTitle: oBundle.getText("liveRiskTotalOverviewTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				setTimeout(function() {
					this._getHelperTextForHiddenSegments(this._oDialog, "RiskTotalOverview");
				}.bind(this), 1);
				break;
			case sIdPrefix + "idRiskCategoryTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskCategoryFilter",
					sTileId: "idRiskCategoryTile",
					sTitle: oBundle.getText("liveRiskCategoryTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskCategoryFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskCategoryFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskCategoryTileFilterTooltip"),
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskCategoryTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskCategoryTile",
					aData: oData
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskCategory",
						sTitle: oBundle.getText("liveRiskCategoryTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				setTimeout(function() {
					this._getHelperTextForHiddenSegments(this._oDialog, "RiskCategory");
				}.bind(this), 1);
				break;
			case sIdPrefix + "idRiskActionTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskActionFilter",
					sTileId: "idRiskActionTile",
					sTitle: oBundle.getText("liveRiskActionTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskActionFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskActionFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskActionTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskActionTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskActionTile",
					aData: oData
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskAction",
						sTitle: oBundle.getText("liveRiskActionTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idSSURiskTile":
				oDialog = this._openDialog({
					sType: "RiskSSU",
					sFilterButtonId: "idRiskSSUFilter",
					sTileId: "idSSURiskTile",
					sTitle: oBundle.getText("liveSSURiskTileTitle"),
					oModel: this.getModel(),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskSSUFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskSSUFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskSSUTileFilterTooltip"),
					bDialogMode: true
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskSSUTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idSSURiskTile",
					aData: oData
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskSSU",
						sTitle: oBundle.getText("liveSSURiskTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idBIRiskTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskBIFilter",
					sTileId: "idBIRiskTile",
					sTitle: oBundle.getText("liveBIRiskTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskBIFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskBIFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskBITileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskBITileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idBIRiskTile",
					aData: oData
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskBI",
						sTitle: oBundle.getText("liveBIURiskTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idRiskTrendTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskTrendFilter",
					sTileId: "idRiskTrendTile",
					sTitle: oBundle.getText("liveRiskTrendTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskTrendFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskTrendFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskTrendTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskTrendTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskTrendTile",
					aData: oData
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskTrend",
						sTitle: oBundle.getText("liveRiskTrendTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idRiskFactorTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskFactorFilter",
					sTileId: "idRiskFactorTile",
					sTitle: oBundle.getText("liveRiskFactorsTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskFactorFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskFactorFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskFactorTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskFactorTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskFactorTile",
					aData: oData
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskFactor",
						sTitle: oBundle.getText("liveRiskFactorsTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				setTimeout(function() {
					this._getHelperTextForHiddenSegments(this._oDialog, "RiskFactor");
				}.bind(this), 1);
				break;
			case sIdPrefix + "idRiskIssueActionStatusTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskIssueActionFilter",
					sTileId: "idRiskIssueActionStatusTile",
					sTitle: oBundle.getText("liveRiskIssueActionStatusTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueActionStatusFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueActionStatusFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskIssueActionStatusTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskIssueTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskIssueActionStatusTile",
					aData: oData
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskIssueActionStatus",
						sTitle: oBundle.getText("liveRiskIssueActionStatusTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idRiskStatusTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskStatusFilter",
					sTileId: "idRiskStatusTile",
					sTitle: oBundle.getText("liveRiskStatusTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskStatusFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskStatusFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskStatusTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskStatusTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskStatusTile",
					aData: oData
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskStatus",
						sTitle: oBundle.getText("liveRiskStatusTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idRiskIssueTrendTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskIssueTrendFilter",
					sTileId: "idRiskIssueTrendTile",
					sTitle: oBundle.getText("liveRiskIssueTrendTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueTrendFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueTrendFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskIssueTrendTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskIssueTrendTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskIssueTrendTile",
					aData: oData
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskIssueTrend",
						sTitle: oBundle.getText("liveRiskIssueTrendTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idRiskIssueStatusTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskIssueStatusFilter",
					sTileId: "idRiskIssueStatusTile",
					sTitle: oBundle.getText("liveRiskIssueStatusTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueStatusFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueStatusFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskIssueStatusTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("riskLiveReportModel").getProperty("/riskIssueStatusTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRiskIssueStatusTile",
					aData: oData
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "RiskIssueStatus",
						sTitle: oBundle.getText("liveRiskIssueStatusTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			default:
				break;
		}
	};

	Reports.prototype.onPressExcludeSharing = function(oEvent) {
		this.getModel("riskLiveReportModel").setProperty("/bExcludeSharingBtnPressed", oEvent.getSource().getPressed());
		this._refreshOverview();

	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	Reports.prototype._generateAllFilters = function(filterItems) {
		let aModifiedFilters = [];
		if (filterItems.length > 0) {
			filterItems.forEach(function(innerItem) {
				switch (innerItem.getCustomData()[0].getKey()) {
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
					case "TrendID":
					case "RiskType":
					case "MarkerID":
					case "RiskCategoryID":
					case "ReputationalEffect":
					case "Classification":
					case "StatusID":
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
	};

	Reports.prototype._loadGraphicalData = function() {
		jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
			oRequestHandle.abort();
		});
		this.mRequestHandles = {};
		let oBundle = this.getModel("i18n").getResourceBundle();
		this.commonFilters = {
			"InclSublevels": this.getModel("riskLiveReportModel").getProperty("/bSubLevelBtnPressed"),
			"Shared": this.getModel("riskLiveReportModel").getProperty("/bExcludeSharingBtnPressed") ? false : [true, false]
		};
		this.sGlobalFilterString = oBundle.getText("globalFilters");


		let iQueryPos = location.hash.indexOf("?");
		if (iQueryPos > -1) {
			let sState = URI.parseQuery(location.hash.substr(iQueryPos)).l;
			if (sState) {
				let mState = DashboardLinkUtil.bindFromHashURL(sState, {
					sGlobalFilterString: "",
					sRiskTotalOverviewTileFilterTooltip: "",
					sRiskCategoryTileFilterTooltip: "",
					sRiskActionTileFilterTooltip: "",
					sRiskSSUTileFilterTooltip: "",
					sRiskBITileFilterTooltip: "",
					sRiskTrendTileFilterTooltip: "",
					sRiskFactorTileFilterTooltip: "",
					sRiskIssueActionStatusTileFilterTooltip: "",
					sRiskStatusTileFilterTooltip: "",
					sRiskIssueTrendTileFilterTooltip: "",
					sRiskIssueStatusTileFilterTooltip: "",
					liveReportViewFilters: [],
					aGlobalFilters: [],

					aRiskTotalOverviewFilters: [],
					bRiskTotalOverviewFilterApplied: "",
					bRiskTotalOverviewFilterIconChanged: "",
					bRiskTotalOverviewTileVisible: "",

					aRiskCategoryFilters: [],
					bRiskCategoryFilterApplied: "",
					bRiskCategoryFilterIconChanged: "",
					bRiskCategoryTileVisible: "",

					aRiskActionFilters: [],
					bRiskActionFilterApplied: "",
					bRiskActionFilterIconChanged: "",
					bRiskActionTileVisible: "",

					aRiskSSUFilters: [],
					bRiskSSUFilterApplied: "",
					bRiskSSUFilterIconChanged: "",
					bRiskSSUTileVisible: "",

					aRiskBIFilters: [],
					bRiskBIFilterApplied: "",
					bRiskBIFilterIconChanged: "",
					bRiskBITileVisible: "",

					aRiskTrendFilters: [],
					bRiskTrendFilterApplied: "",
					bRiskTrendFilterIconChanged: "",
					bRiskTrendTileVisible: "",

					aRiskFactorFilters: [],
					bRiskFactorFilterApplied: "",
					bRiskFactorFilterIconChanged: "",
					bRiskFactorTileVisible: "",

					aRiskIssueActionStatusFilters: [],
					bRiskIssueActionStatusFilterApplied: "",
					bRiskIssueActionStatusFilterIconChanged: "",
					bRiskIssueActionStatusTileVisible: "",

					aRiskStatusFilters: [],
					bRiskStatusFilterApplied: "",
					bRiskStatusFilterIconChanged: "",
					bRiskStatusTileVisible: "",

					aRiskIssueTrendFilters: [],
					bRiskIssueTrendFilterApplied: "",
					bRiskIssueTrendFilterIconChanged: "",
					bRiskIssueTrendTileVisible: "",

					aRiskIssueStatusFilters: [],
					bRiskIssueStatusFilterApplied: "",
					bRiskIssueStatusFilterIconChanged: "",
					bRiskIssueStatusTileVisible: ""
				});
				this._getFilterFromHashCode(mState);
				this._oGlobalFilterButton.setTooltip(mState.filterString);
				if (!sap.ui.getCore().getConfiguration().getDebug() && this.oRouter) {
					this.oRouter.removeHashPart("l");
				}
				let aAction = location.href.match(/action=showGraph([^&]*)/);
				if (aAction) {
					this._openGraphInDialog(aAction[1]);
					if (!sap.ui.getCore().getConfiguration().getDebug()) {
						this.oRouter.removeHashPart("action");
					}
				}
			} else {
				this._loadRiskTotalOverviewTileGraph();
				this._loadRiskCategoryTileGraph();
				this._loadRiskActionTileGraph();
				this._loadRiskSSUTileGraph();
				this._loadRiskBITileGraph();
				this._loadRiskTrendTileGraph();
				this._loadRiskFactorTileGraph();
				this._loadRiskIssueActionStatusTileGraph();
				this._loadRiskStatusTileGraph();
				this._loadRiskIssueTrendTileGraph();
				this._loadRiskIssueStatusTileGraph();
			}
		}
	};

	Reports.prototype._getDataForRiskCategoryTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"RiskFactorTypeID": [],
					"ReputationalEffect": [],
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskCategoryFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskCategoryFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new Filter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='R',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='RRC')", {
					filters: commonFilters.concat(appliedTileFilters),
					batchGroupId: "RiskLiveReportRiskCategoryGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								iCount = iCount + innerChild.Count;
								let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");

								child[sName] = innerChild.Count;
								child[sName + "ID"] = innerChild.ID;
							});
						});

						this.getModel("riskLiveReportModel").setProperty("/alegendData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);

						this.getModel("riskLiveReportModel").setProperty("/riskCategoryTileData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskCategoryTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadRiskTotalOverviewTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskTotalOverviewTile.setBusy(true);
		this._getDataForRiskTotalOverviewTile().then(function(oData) {
			this._oRiskTotalOverviewTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskTotalOverviewTile,
				oGraph: this._oRiskTotalOverviewGraph,
				sType: "RiskTotalOverview",
				sTitle: oBundle.getText("liveRiskTotalOverviewTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskTotalOverviewTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	Reports.prototype._getDataForRiskTotalOverviewTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskTotalOverviewFilters")));
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='R',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='RTOT')", {
					filters: commonFilters.concat(appliedTileFilters),
					batchGroupId: "RiskLiveReportRiskTotalOverviewGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								iCount = iCount + innerChild.Count;
								let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");

								child[sName] = innerChild.Count;
								child[sName + "ID"] = innerChild.ID;
							});
						});
						this.getModel("riskLiveReportModel").setProperty("/riskTotalOverviewTileData", iCount === 0 ? [] : oData
							.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskTotalOverviewTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};



	Reports.prototype._loadRiskCategoryTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskCategoryTile.setBusy(true);
		this._getDataForRiskCategoryTile().then(function(oData) {
			this._oRiskCategoryTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskCategoryTile,
				oGraph: this._oRiskCategoryGraph,
				sType: "RiskCategory",
				sTitle: oBundle.getText("liveRiskCategoryTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskCategoryTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	Reports.prototype._getDataForRiskActionTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"RiskFactorTypeID": [],
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskActionFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskActionFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new Filter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='R',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='RAS')", {
					filters: commonFilters.concat(appliedTileFilters),
					batchGroupId: "RiskLiveReportRiskActionGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								if (innerChild.ID === "ISWITHOUTACTION" || innerChild.ID === "ISWITHOVERDUEACTION" || innerChild.ID ===
									"ISWITHOUTOVERDUEACTION") {
									iCount = iCount + innerChild.Count;
									child[innerChild.Name] = innerChild.Count;
								}

							});
						});
						this.getModel("riskLiveReportModel").setProperty("/riskActionTileData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskActionTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadRiskActionTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskActionTile.setBusy(true);
		this._getDataForRiskActionTile().then(function(oData) {
			this._oRiskActionTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskActionTile,
				oGraph: this._oRiskActionGraph,
				sType: "RiskAction",
				sTitle: oBundle.getText("liveRiskActionTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskActionTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	Reports.prototype._getDataForRiskSSUTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let aAdditionalMarkerFilter = this._calculateFilter({
				"MarkerID": [],
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskSSUFilters")).MarkerID.length > 0 ? [new Filter("RiskCategoryMarker", FilterOperator
				.EQ, true)] : [];
			if (this.getModel("riskLiveReportModel").getProperty("/bRiskSSUTileRiskTypeDefaultFilterApplied")) {
				let newFilterArray = [];
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: 'A',
					text: "Asset/Unit Risk",
					customData: new sap.ui.core.CustomData({
						key: "RiskType",
						writeToDom: true
					})
				}));
				this.getModel("riskLiveReportModel").setProperty("/aRiskSSUFilters", newFilterArray);

				this.getModel("riskLiveReportModel").setProperty("/bRiskSSUFilterIconChanged", "1");
				this.getModel("riskLiveReportModel").setProperty("/bRiskSSUFilterApplied", "1");
				this.getModel("riskLiveReportModel").setProperty("/sRiskSSUTileFilterTooltip", "Filtered by: Risk Type (Asset / Unit Risk)");
			}
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"RiskFactorTypeID": [],
					"MarkerID": [],
					"RiskType": [],
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskSSUFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskSSUFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new Filter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='R',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='SSURTM')", {
					filters: commonFilters.concat(appliedTileFilters).concat(aAdditionalMarkerFilter),
					batchGroupId: "RiskLiveReportRiskSSUGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								if (innerChild.ShortName === "Yellow") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "1";
								} else if (innerChild.ShortName === "Orange") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "2";
								} else if (innerChild.ShortName === "Red") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "3";
								}

							});
						});
						this.getModel("riskLiveReportModel").setProperty("/bRiskSSUTileRiskTypeDefaultFilterApplied", false);
						this.getModel("riskLiveReportModel").setProperty("/riskSSUTileData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskSSUTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadRiskSSUTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskSSUTile.setBusy(true);
		this._getDataForRiskSSUTile().then(function(oData) {
			this._oRiskSSUTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskSSUTile,
				oGraph: this._oRiskSSUGraph,
				sType: "RiskSSU",
				sTitle: oBundle.getText("liveSSURiskTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskSSUTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	Reports.prototype._getDataForRiskBITile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let aAdditionalMarkerFilter = this._calculateFilter({
				"MarkerID": [],
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskBIFilters")).MarkerID.length > 0 ? [new Filter("RiskCategoryMarker", FilterOperator
				.EQ, true)] : [];
			if (this.getModel("riskLiveReportModel").getProperty("/bRiskBITileRiskTypeDefaultFilterApplied")) {
				let newFilterArray = [];
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: 'A',
					text: "Asset/Unit Risk",
					customData: new sap.ui.core.CustomData({
						key: "RiskType",
						writeToDom: true
					})
				}));
				this.getModel("riskLiveReportModel").setProperty("/aRiskBIFilters", newFilterArray);

				this.getModel("riskLiveReportModel").setProperty("/bRiskBIFilterIconChanged", "1");
				this.getModel("riskLiveReportModel").setProperty("/bRiskBIFilterApplied", "1");
				this.getModel("riskLiveReportModel").setProperty("/sRiskBITileFilterTooltip", "Filtered by: Risk Type (Asset / Unit Risk)");
			}
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"RiskFactorTypeID": [],
					"MarkerID": [],
					"RiskType": [],
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskBIFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskBIFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new Filter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='R',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='BIRTM')", {
					filters: commonFilters.concat(appliedTileFilters).concat(aAdditionalMarkerFilter),
					batchGroupId: "RiskLiveReportRiskBIGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								if (innerChild.ShortName === "Yellow") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "1";
								} else if (innerChild.ShortName === "Orange") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "2";
								} else if (innerChild.ShortName === "Red") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "3";
								}

							});
						});
						this.getModel("riskLiveReportModel").setProperty("/bRiskBITileRiskTypeDefaultFilterApplied", false);
						this.getModel("riskLiveReportModel").setProperty("/riskBITileData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskBITileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadRiskBITileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskBITile.setBusy(true);
		this._getDataForRiskBITile().then(function(oData) {
			this._oRiskBITile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskBITile,
				oGraph: this._oRiskBIGraph,
				sType: "RiskBI",
				sTitle: oBundle.getText("liveBIRiskTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskBITileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});

		}.bind(this));
	};

	Reports.prototype._getDataForRiskTrendTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"RiskFactorTypeID": [],
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskTrendFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskTrendFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new Filter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='R',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='RT')", {
					filters: commonFilters.concat(appliedTileFilters),
					batchGroupId: "RiskLiveReportRiskTrendGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								if (innerChild.ShortName === "Missing") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = " ";
								} else if (innerChild.ShortName === "Neutral") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "1";
								} else if (innerChild.ShortName === "Better") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "2";
								} else if (innerChild.ShortName === "Worse") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "3";
								}

							});
						});
						this.getModel("riskLiveReportModel").setProperty("/riskTrendTileData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskTrendTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadRiskTrendTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskTrendTile.setBusy(true);
		this._getDataForRiskTrendTile().then(function(oData) {
			this._oRiskTrendTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskTrendTile,
				oGraph: this._oRiskTrendGraph,
				sType: "RiskTrend",
				sTitle: oBundle.getText("liveRiskTrendTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskTrendTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	Reports.prototype._getDataForRiskFactorTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"RiskFactorTypeID": [],
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskFactorFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskFactorFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new Filter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='R',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='RRF')", {
					filters: commonFilters.concat(appliedTileFilters),
					batchGroupId: "RiskLiveReportRiskGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								iCount = iCount + innerChild.Count;
								let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");

								child[sName] = innerChild.Count;
								child[sName + "ID"] = innerChild.ID;
							});
						});
						this.getModel("riskLiveReportModel").setProperty("/riskFactorTileData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskFactorTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadRiskFactorTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskFactorTile.setBusy(true);
		this._getDataForRiskFactorTile().then(function(oData) {
			this._oRiskFactorTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskFactorTile,
				oGraph: this._oRiskFactorGraph,
				sType: "RiskFactor",
				sTitle: oBundle.getText("liveRiskFactorsTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskFactorTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	Reports.prototype._getDataForRiskIssueActionTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueActionStatusFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueActionStatusFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new Filter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='RI',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='RIAS')", {
					filters: commonFilters.concat(appliedTileFilters),
					batchGroupId: "RiskLiveReportRiskIssueActionGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								if (innerChild.ID === "ISWITHOUTACTION" || innerChild.ID === "ISWITHOVERDUEACTION" || innerChild.ID ===
									"ISWITHOUTOVERDUEACTION") {
									iCount = iCount + innerChild.Count;
									child[innerChild.Name] = innerChild.Count;
								}

							});
						});
						this.getModel("riskLiveReportModel").setProperty("/riskIssueTileData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskIssueActionStatusTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadRiskIssueActionStatusTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskIssueTile.setBusy(true);
		this._getDataForRiskIssueActionTile().then(function(oData) {
			this._oRiskIssueTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskIssueTile,
				oGraph: this._oRiskIssueGraph,
				sType: "RiskIssueActionStatus",
				sTitle: oBundle.getText("liveRiskIssueActionStatusTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	Reports.prototype._getDataForRiskStatusTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"RiskFactorTypeID": [],
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskStatusFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskStatusFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new Filter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='R',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='" + constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_STATUS + "')", {
					filters: commonFilters.concat(appliedTileFilters),
					batchGroupId: "RiskLiveReportRiskStatusGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								iCount = iCount + innerChild.Count;
								let sName = innerChild.ShortName;

								child[sName] = innerChild.Count;
								child[sName + "ID"] = innerChild.ID;

							});
						});
						this.getModel("riskLiveReportModel").setProperty("/riskStatusTileData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskStatusTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadRiskStatusTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskStatusTile.setBusy(true);
		this._getDataForRiskStatusTile().then(function(oData) {
			this._oRiskStatusTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskStatusTile,
				oGraph: this._oRiskStatusGraph,
				sType: "RiskStatus",
				sTitle: oBundle.getText("liveRiskStatusTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskStatusTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	Reports.prototype._getDataForRiskIssueTrendTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueTrendFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueTrendFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new Filter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='RI',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='" + constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_TREND + "')", {
					filters: commonFilters.concat(appliedTileFilters),
					batchGroupId: "RiskLiveReportRiskIssueTrendGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								if (innerChild.ShortName === "Missing") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = " ";
								} else if (innerChild.ShortName === "Neutral") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "1";
								} else if (innerChild.ShortName === "Better") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "2";
								} else if (innerChild.ShortName === "Worse") {
									iCount = iCount + innerChild.Count;
									child[innerChild.ShortName] = innerChild.Count;
									child[innerChild.ShortName + "ID"] = "3";
								}

							});
						});
						this.getModel("riskLiveReportModel").setProperty("/riskIssueTrendTileData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskIssueTrendTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadRiskIssueTrendTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskIssueTrendTile.setBusy(true);
		this._getDataForRiskIssueTrendTile().then(function(oData) {
			this._oRiskIssueTrendTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskIssueTrendTile,
				oGraph: this._oRiskIssueTrendGraph,
				sType: "RiskIssueTrend",
				sTitle: oBundle.getText("liveRiskIssueTrendTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTrendTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	Reports.prototype._getDataForRiskIssueStatusTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"TrendID": [],
					"StatusID": [],
					"ChangedAt": ""
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueStatusFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueStatusFilters"));
			let aModifiedAppliedNotificationFilter = [];
			Object.keys(aAppliedNotificationFilters).forEach(function(key) {
				if (aAppliedNotificationFilters[key] !== "") {
					aModifiedAppliedNotificationFilter.push(new Filter(key, FilterOperator.EQ, aAppliedNotificationFilters[key]));
				}

			});
			if (aModifiedAppliedNotificationFilter.length > 0) {
				appliedTileFilters.push(new Filter({
					filters: aModifiedAppliedNotificationFilter,
					and: false
				}));
			}
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveReportSet(ObjectType='RI',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() +
				"',ChartType='" + constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_STATUS + "')", {
					filters: commonFilters.concat(appliedTileFilters),
					batchGroupId: "RiskLiveReportRiskIssueStatusGraph",
					urlParameters: {
						"$expand": "OrgunitYAxisLiveReport/Y_Axis"
					},
					success: function(oData) {
						let iCount = 0;
						oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
							child.Y_Axis.results.forEach(function(innerChild) {
								iCount = iCount + innerChild.Count;
								let sName = innerChild.ShortName;

								child[sName] = innerChild.Count;
								child[sName + "ID"] = innerChild.ID;

							});
						});
						this.getModel("riskLiveReportModel").setProperty("/riskIssueStatusTileData", iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
						this.getModel("riskLiveReportModel").setProperty("/bRiskIssueStatusTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadRiskIssueStatusTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRiskIssueStatusTile.setBusy(true);
		this._getDataForRiskIssueStatusTile().then(function(oData) {
			this._oRiskIssueStatusTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oRiskIssueStatusTile,
				oGraph: this._oRiskIssueStatusGraph,
				sType: "RiskIssueStatus",
				sTitle: oBundle.getText("liveRiskIssueStatusTileTitle"),
				aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueStatusTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	Reports.prototype._renderIndividualTileIncludingGraph = function(mParams) {
		if (mParams.aData && mParams.aData.results && mParams.aData.results.length > 0) {
			if (mParams.aData.results.length > 15) {
				mParams.oTile.addStyleClass("misAssActivityTile");
				mParams.oGraph.setWidth("36rem");
			} else {
				mParams.oTile.removeStyleClass("misAssActivityTile");
				mParams.oGraph.setWidth("18rem");
			}
			ChartSettings.setStackedColumnChartProperties({
				sType: mParams.sType,
				sTitle: mParams.sTitle,
				aData: mParams.aData,
				oControl: mParams.oGraph,
				oModel: mParams.oModel,
				bDialogMode: mParams.bDialogMode
			});
		} else {
			mParams.oTile.removeStyleClass("misAssActivityTile");
			mParams.oGraph.setWidth("18rem");
		}
	};

	Reports.prototype._loadMainTemplate = function() {
		if (!this._pMainTemplateLoaded) {
			this._pMainTemplateLoaded = RequestUtil.loadXMLFragment(
				"mis.features.dashboards.Risks.ReportTemplate", this, this.getId() + "--riskLiveReports"
			).then(function(oTemplate) {
				this.setAggregation("template", oTemplate);
				this._initializeControlsByID();
			}.bind(this));
		}
		return this._pMainTemplateLoaded;
	};

	Reports.prototype._initializeControlsByID = function() {
		let sIdPrefix = this.getId() + "--riskLiveReports--";
		let oCore = sap.ui.getCore();
		// initialize charts
		this._oRiskTotalOverviewGraph = oCore.byId(sIdPrefix + "idRiskTotalOverviewChart");
		this._oRiskCategoryGraph = oCore.byId(sIdPrefix + "idRiskCategoryChart");
		this._oRiskActionGraph = oCore.byId(sIdPrefix + "idRiskActionChart");
		this._oRiskSSUGraph = oCore.byId(sIdPrefix + "idRiskSSUChart");
		this._oRiskBIGraph = oCore.byId(sIdPrefix + "idRiskBIChart");
		this._oRiskTrendGraph = oCore.byId(sIdPrefix + "idRiskTrendChart");
		this._oRiskFactorGraph = oCore.byId(sIdPrefix + "idRiskFactorChart");
		this._oRiskIssueGraph = oCore.byId(sIdPrefix + "idRiskIssueActionStatusChart");
		this._oRiskStatusGraph = oCore.byId(sIdPrefix + "idRiskStatusChart");
		this._oRiskIssueTrendGraph = oCore.byId(sIdPrefix + "idRiskIssueTrendChart");
		this._oRiskIssueStatusGraph = oCore.byId(sIdPrefix + "idRiskIssueStatusChart");
		// initialize chart tiles
		this._oRiskTotalOverviewTile = oCore.byId(sIdPrefix + "idRiskTotalOverviewTile");
		this._oRiskCategoryTile = oCore.byId(sIdPrefix + "idRiskCategoryTile");
		this._oRiskActionTile = oCore.byId(sIdPrefix + "idRiskActionTile");
		this._oRiskSSUTile = oCore.byId(sIdPrefix + "idSSURiskTile");
		this._oRiskBITile = oCore.byId(sIdPrefix + "idBIRiskTile");
		this._oRiskTrendTile = oCore.byId(sIdPrefix + "idRiskTrendTile");
		this._oRiskFactorTile = oCore.byId(sIdPrefix + "idRiskFactorTile");
		this._oRiskIssueTile = oCore.byId(sIdPrefix + "idRiskIssueActionStatusTile");
		this._oRiskStatusTile = oCore.byId(sIdPrefix + "idRiskStatusTile");
		this._oRiskIssueTrendTile = oCore.byId(sIdPrefix + "idRiskIssueTrendTile");
		this._oRiskIssueStatusTile = oCore.byId(sIdPrefix + "idRiskIssueStatusTile");

		// initialize global filter icon
		this._oGlobalFilterButton = oCore.byId(sIdPrefix + "idGlobalFilter");

		// initialize tile filters object

	};

	Reports.prototype._getFilterFromHashCode = function(mState) {
		this.getModel("riskLiveReportModel").setProperty("/bRiskSSUTileRiskTypeDefaultFilterApplied", false);
		this.getModel("riskLiveReportModel").setProperty("/bRiskBITileRiskTypeDefaultFilterApplied", false);
		let sharedFilters = mState.liveReportViewFilters.filter(filter => filter.sPath === "Shared");
		this.commonFilters = {
			"InclSublevels": mState.liveReportViewFilters.find(item => item.sPath === "InclSublevels").oValue1,
			"Shared": sharedFilters.length === 1 ? false : [true, false]
		};
		this.getModel("riskLiveReportModel").setProperty("/bExcludeSharingBtnPressed", sharedFilters.length === 1 ? true : false);
		let newGlobalFilterArray = this._generateFiltersFromHash(mState.aGlobalFilters),
			newRiskTotalOverviewFilterArray = this._generateFiltersFromHash(mState.aRiskTotalOverviewFilters),
			newRiskCategoryFilterArray = this._generateFiltersFromHash(mState.aRiskCategoryFilters),
			newRiskActionFilterArray = this._generateFiltersFromHash(mState.aRiskActionFilters),
			newRiskSSUFilterArray = this._generateFiltersFromHash(mState.aRiskSSUFilters),
			newRiskBIFilterArray = this._generateFiltersFromHash(mState.aRiskBIFilters),
			newRiskTrendFilterArray = this._generateFiltersFromHash(mState.aRiskTrendFilters),
			newRiskFactorFilterArray = this._generateFiltersFromHash(mState.aRiskFactorFilters),
			newRiskIssueFilterArray = this._generateFiltersFromHash(mState.aRiskIssueActionStatusFilters),
			newRiskStatusFilterArray = this._generateFiltersFromHash(mState.aRiskStatusFilters),
			newRiskIssueTrendFilterArray = this._generateFiltersFromHash(mState.aRiskIssueTrendFilters),
			newRiskIssueStatusFilterArray = this._generateFiltersFromHash(mState.aRiskIssueStatusFilters);

		this.getModel("riskLiveReportModel").setProperty("/aGlobalFilters", newGlobalFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskTotalOverviewFilters", newRiskTotalOverviewFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskCategoryFilters", newRiskCategoryFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskActionFilters", newRiskActionFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskSSUFilters", newRiskSSUFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskBIFilters", newRiskBIFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskTrendFilters", newRiskTrendFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskFactorFilters", newRiskFactorFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskIssueActionStatusFilters", newRiskIssueFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskStatusFilters", newRiskStatusFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskIssueTrendFilters", newRiskIssueTrendFilterArray);
		this.getModel("riskLiveReportModel").setProperty("/aRiskIssueStatusFilters", newRiskIssueStatusFilterArray);

		this._oGlobalFilterButton.removeStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
		this._oGlobalFilterButton.addStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

		this.getModel("riskLiveReportModel").setProperty("/bRiskTotalOverviewFilterApplied", mState.bRiskTotalOverviewFilterApplied);
		this.getModel("riskLiveReportModel").setProperty("/bRiskCategoryFilterApplied", mState.bRiskCategoryFilterApplied);
		this.getModel("riskLiveReportModel").setProperty("/bRiskActionFilterApplied", mState.bRiskActionFilterApplied);
		this.getModel("riskLiveReportModel").setProperty("/bRiskSSUFilterApplied", mState.bRiskSSUFilterApplied);
		this.getModel("riskLiveReportModel").setProperty("/bRiskBIFilterApplied", mState.bRiskBIFilterApplied);
		this.getModel("riskLiveReportModel").setProperty("/bRiskTrendFilterApplied", mState.bRiskTrendFilterApplied);
		this.getModel("riskLiveReportModel").setProperty("/bRiskFactorFilterApplied", mState.bRiskFactorFilterApplied);
		this.getModel("riskLiveReportModel").setProperty("/bRiskIssueActionStatusFilterApplied", mState.bRiskIssueActionStatusFilterApplied);
		this.getModel("riskLiveReportModel").setProperty("/bRiskStatusFilterApplied", mState.bRiskStatusFilterApplied);
		this.getModel("riskLiveReportModel").setProperty("/bRiskIssueTrendFilterApplied", mState.bRiskIssueTrendFilterApplied);
		this.getModel("riskLiveReportModel").setProperty("/bRiskIssueStatusFilterApplied", mState.bRiskIssueStatusFilterApplied);

		this.getModel("riskLiveReportModel").setProperty("/bRiskTotalOverviewFilterIconChanged", mState.bRiskTotalOverviewFilterIconChanged);
		this.getModel("riskLiveReportModel").setProperty("/bRiskCategoryFilterIconChanged", mState.bRiskCategoryFilterIconChanged);
		this.getModel("riskLiveReportModel").setProperty("/bRiskActionFilterIconChanged", mState.bRiskActionFilterIconChanged);
		this.getModel("riskLiveReportModel").setProperty("/bRiskSSUFilterIconChanged", mState.bRiskSSUFilterIconChanged);
		this.getModel("riskLiveReportModel").setProperty("/bRiskBIFilterIconChanged", mState.bRiskBIFilterIconChanged);
		this.getModel("riskLiveReportModel").setProperty("/bRiskTrendFilterIconChanged", mState.bRiskTrendFilterIconChanged);
		this.getModel("riskLiveReportModel").setProperty("/bRiskFactorFilterIconChanged", mState.bRiskFactorFilterIconChanged);
		this.getModel("riskLiveReportModel").setProperty("/bRiskIssueActionStatusFilterIconChanged", mState.bRiskIssueActionStatusFilterIconChanged);
		this.getModel("riskLiveReportModel").setProperty("/bRiskStatusFilterIconChanged", mState.bRiskStatusFilterIconChanged);
		this.getModel("riskLiveReportModel").setProperty("/bRiskIssueTrendFilterIconChanged", mState.bRiskIssueTrendFilterIconChanged);
		this.getModel("riskLiveReportModel").setProperty("/bRiskIssueStatusFilterIconChanged", mState.bRiskIssueStatusFilterIconChanged);

		this.getModel("riskLiveReportModel").setProperty("/bRiskTotalOverviewTileVisible", mState.bRiskTotalOverviewTileVisible);
		this.getModel("riskLiveReportModel").setProperty("/bRiskCategoryTileVisible", mState.bRiskCategoryTileVisible);
		this.getModel("riskLiveReportModel").setProperty("/bRiskActionTileVisible", mState.bRiskActionTileVisible);
		this.getModel("riskLiveReportModel").setProperty("/bRiskSSUTileVisible", mState.bRiskSSUTileVisible);
		this.getModel("riskLiveReportModel").setProperty("/bRiskBITileVisible", mState.bRiskBITileVisible);
		this.getModel("riskLiveReportModel").setProperty("/bRiskTrendTileVisible", mState.bRiskTrendTileVisible);
		this.getModel("riskLiveReportModel").setProperty("/bRiskFactorTileVisible", mState.bRiskFactorTileVisible);
		this.getModel("riskLiveReportModel").setProperty("/bRiskIssueActionStatusTileVisible", mState.bRiskIssueActionStatusTileVisible);
		this.getModel("riskLiveReportModel").setProperty("/bRiskStatusTileVisible", mState.bRiskStatusTileVisible);
		this.getModel("riskLiveReportModel").setProperty("/bRiskIssueTrendTileVisible", mState.bRiskIssueTrendTileVisible);
		this.getModel("riskLiveReportModel").setProperty("/bRiskIssueStatusTileVisible", mState.bRiskIssueStatusTileVisible);

		this.getModel("riskLiveReportModel").setProperty("/sRiskTotalOverviewTileFilterTooltip", mState.sRiskTotalOverviewTileFilterTooltip);
		this.getModel("riskLiveReportModel").setProperty("/sRiskCategoryTileFilterTooltip", mState.sRiskCategoryTileFilterTooltip);
		this.getModel("riskLiveReportModel").setProperty("/sRiskActionTileFilterTooltip", mState.sRiskActionTileFilterTooltip);
		this.getModel("riskLiveReportModel").setProperty("/sRiskSSUTileFilterTooltip", mState.sRiskSSUTileFilterTooltip);
		this.getModel("riskLiveReportModel").setProperty("/sRiskBITileFilterTooltip", mState.sRiskBITileFilterTooltip);
		this.getModel("riskLiveReportModel").setProperty("/sRiskTrendTileFilterTooltip", mState.sRiskTrendTileFilterTooltip);
		this.getModel("riskLiveReportModel").setProperty("/sRiskFactorTileFilterTooltip", mState.sRiskFactorTileFilterTooltip);
		this.getModel("riskLiveReportModel").setProperty("/sRiskIssueActionStatusTileFilterTooltip", mState.sRiskIssueActionStatusTileFilterTooltip);
		this.getModel("riskLiveReportModel").setProperty("/sRiskStatusTileFilterTooltip", mState.sRiskStatusTileFilterTooltip);
		this.getModel("riskLiveReportModel").setProperty("/sRiskIssueTrendTileFilterTooltip", mState.sRiskIssueTrendTileFilterTooltip);
		this.getModel("riskLiveReportModel").setProperty("/sRiskIssueStatusTileFilterTooltip", mState.sRiskIssueStatusTileFilterTooltip);


		for (let index = 0; index < this.oAllTileProps.length; index++) {
			if (this.getModel("riskLiveReportModel").getProperty("/" + this.oAllTileProps[index].bVisibleProp) === "1") {
				this.oAllTileProps[index].loadData();
			}
		}
	};

	Reports.prototype._generateFiltersFromHash = function(filters) {
		let newFilterArray = [];
		filters.forEach(function(filters) {
			if (filters.sPath === "RiskFactorTypeID") {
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
	};

	Reports.prototype._openGraphInDialog = function(graphType) {
		let oBundle = this.getModel("i18n").getResourceBundle(),
			oDialog;
		switch (graphType) {
			case "riskTotalOverview":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskTotalOverviewFilter",
					sTileId: "idRiskTotalOverviewTile",
					sTitle: oBundle.getText("liveRiskTotalOverviewTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskTotalOverviewFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskTotalOverviewFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskTotalOverviewTileFilterTooltip")
				});
				this._oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskTotalOverviewTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idRiskTotalOverviewTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskTotalOverviewTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskTotalOverview",
							sTitle: oBundle.getText("liveRiskTotalOverviewTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskTotalOverviewTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
					setTimeout(function() {
						this._getHelperTextForHiddenSegments(this._oDialog, "RiskTotalOverview");
					}.bind(this), 1);
				}.bind(this));
				break;
			case "riskCategory":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskCategoryFilter",
					sTileId: "idRiskCategoryTile",
					sTitle: oBundle.getText("liveRiskCategoryTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskCategoryFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskCategoryFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskCategoryTileFilterTooltip")
				});
				this._oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskCategoryTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idRiskCategoryTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskCategoryTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskCategory",
							sTitle: oBundle.getText("liveRiskCategoryTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskCategoryTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
					setTimeout(function() {
						this._getHelperTextForHiddenSegments(this._oDialog, "RiskCategory");
					}.bind(this), 1);
				}.bind(this));
				break;
			case "riskAction":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskActionFilter",
					sTileId: "idRiskActionTile",
					sTitle: oBundle.getText("liveRiskActionTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskActionFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskActionFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskActionTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskActionTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idRiskActionTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskActionTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskAction",
							sTitle: oBundle.getText("liveRiskActionTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskActionTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "riskSSU":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskSSUFilter",
					sTileId: "idSSURiskTile",
					sTitle: oBundle.getText("liveSSURiskTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskSSUFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskSSUFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskSSUTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskSSUTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idSSURiskTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskSSUTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskSSU",
							sTitle: oBundle.getText("liveSSURiskTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskSSUTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
				}.bind(this));
				break;
			case "riskBI":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskBIFilter",
					sTileId: "idBIRiskTile",
					sTitle: oBundle.getText("liveBIRiskTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskBIFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskBIFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskBITileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskBITile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idBIRiskTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskBITileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskBI",
							sTitle: oBundle.getText("liveBIURiskTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskBITileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "riskTrend":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskTrendFilter",
					sTileId: "idRiskTrendTile",
					sTitle: oBundle.getText("liveRiskTrendTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskTrendFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskTrendFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskTrendTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskTrendTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idRiskTrendTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskTrendTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskTrend",
							sTitle: oBundle.getText("liveRiskTrendTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskTrendTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
				}.bind(this));
				break;
			case "riskFactor":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskFactorFilter",
					sTileId: "idRiskFactorTile",
					sTitle: oBundle.getText("liveRiskFactorsTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskFactorFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskFactorFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskFactorTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskFactorTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idRiskFactorTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskFactorTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskFactor",
							sTitle: oBundle.getText("liveRiskFactorsTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskFactorTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
					setTimeout(function() {
						this._getHelperTextForHiddenSegments(this._oDialog, "RiskFactor");
					}.bind(this), 1);
				}.bind(this));
				break;
			case "riskIssueActionStatus":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskIssueActionFilter",
					sTileId: "idRiskIssueActionStatusTile",
					sTitle: oBundle.getText("liveRiskIssueActionStatusTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueActionStatusFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueActionStatusFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskIssueActionStatusTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskIssueActionTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idRiskIssueActionStatusTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskIssueActionStatus",
							sTitle: oBundle.getText("liveRiskIssueActionStatusTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "riskStatus":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskStatusFilter",
					sTileId: "idRiskStatusTile",
					sTitle: oBundle.getText("liveRiskStatusTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskStatusFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskStatusFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskStatusTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskStatusTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idRiskStatusTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskStatusTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskStatus",
							sTitle: oBundle.getText("liveRiskStatusTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskStatusTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "riskIssueTrend":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskIssueTrendFilter",
					sTileId: "idRiskIssueTrendTile",
					sTitle: oBundle.getText("liveRiskIssueTrendTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueTrendFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueTrendFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskIssueTrendTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskIssueTrendTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idRiskIssueTrendTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTrendTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskIssueTrend",
							sTitle: oBundle.getText("liveRiskIssueTrendTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueTrendTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
				}.bind(this));
				break;
			case "riskIssueStatus":
				oDialog = this._openDialog({
					sFilterButtonId: "idRiskIssueStatusFilter",
					sTileId: "idRiskIssueStatusTile",
					sTitle: oBundle.getText("liveRiskIssueStatusTileTitle"),
					bFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueStatusFilterApplied"),
					bFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueStatusFilterIconChanged"),
					sFilterString: this.getModel("riskLiveReportModel").getProperty("/sRiskIssueStatusTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRiskIssueStatusTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idRiskIssueStatusTile",
						aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueStatusTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "RiskIssueStatus",
							sTitle: oBundle.getText("liveRiskIssueStatusTileTitle"),
							aData: this.getModel("riskLiveReportModel").getProperty("/riskIssueStatusTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
				}.bind(this));
				break;
			default:
				break;
		}
	};

	Reports.prototype.onPressTileGetLink = function(oEvent) {
		let oActionStatus = oEvent.getParameter("actionStatus");
		let sDialogTitle = oEvent.getSource().getParent().getCustomHeader().getContentMiddle()[0].getText();
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sType;
		switch (sDialogTitle) {
			case oBundle.getText("liveRiskTotalOverviewTileTitle"):
				sType = "riskTotalOverview";
				break;
			case oBundle.getText("liveRiskCategoryTileTitle"):
				sType = "riskCategory";
				break;
			case oBundle.getText("liveRiskActionTileTitle"):
				sType = "riskAction";
				break;
			case oBundle.getText("liveSSURiskTileTitle"):
				sType = "riskSSU";
				break;
			case oBundle.getText("liveBIRiskTileTitle"):
				sType = "riskBI";
				break;
			case oBundle.getText("liveRiskTrendTileTitle"):
				sType = "riskTrend";
				break;
			case oBundle.getText("liveRiskFactorsTileTitle"):
				sType = "riskFactor";
				break;
			case oBundle.getText("liveRiskIssueActionStatusTileTitle"):
				sType = "riskIssueActionStatus";
				break;
			case oBundle.getText("liveRiskStatusTileTitle"):
				sType = "riskStatus";
				break;
			case oBundle.getText("liveRiskIssueTrendTileTitle"):
				sType = "riskIssueTrend";
				break;
			case oBundle.getText("liveRiskIssueStatusTileTitle"):
				sType = "riskIssueStatus";
				break;

			default:
				break;
		}
		DashboardLinkUtil.copyLink(
			this._getFiltersForGetLink(sDialogTitle),
			/* fnSuccess: */
			oActionStatus.reportSuccess.bind(oActionStatus),
			/* fnFailure: */
			oActionStatus.reset.bind(oActionStatus),
			/* mHashValues */
			{
				"action": "showGraph" + sType
			}
		);
	};

	Reports.prototype.onPressGlobalGetLink = function(oEvent) {
		let oActionStatus = oEvent.getParameter("actionStatus");
		DashboardLinkUtil.setRouter(this.oRouter);
		let fnSuccess = oActionStatus.reportSuccess.bind(oActionStatus);
		let fnFailure = function() {
			oActionStatus.reset();
			DashboardLinkUtil.showLink(this._getFiltersForGetLink());
		};

		DashboardLinkUtil.copyLink(this._getFiltersForGetLink(), fnSuccess, fnFailure);
	};

	Reports.prototype._calculateFilter = function(oAdditionalFilter, oTileFilter) {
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

					if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsWithOverdueAction" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
					}

					if (filter.getCustomData()[0].getKey() === "NotificationProperties/IsWithoutOverdueAction" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getProperty("key") === filter.getProperty("key");
					}

				});
			}
		}

		return oAdditionalFilter;
	};

	Reports.prototype.createFilters = function(oFilterProperty) {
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
						if (key === "ChangedAt") {
							oFilters.push(new Filter(key, FilterOperator.LE, value));
						} else {
							oFilters.push(new Filter(key, FilterOperator.EQ, value));
						}
					}
				}
			});
		}
		return oFilters;
	};

	Reports.prototype._getFiltersForGetLink = function() {
		let oFilters = {
			sGlobalFilterString: this.sGlobalFilterString,
			sRiskTotalOverviewTileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskTotalOverviewTileFilterTooltip"),
			sRiskCategoryTileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskCategoryTileFilterTooltip"),
			sRiskActionTileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskActionTileFilterTooltip"),
			sRiskSSUTileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskSSUTileFilterTooltip"),
			sRiskBITileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskBITileFilterTooltip"),
			sRiskTrendTileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskTrendTileFilterTooltip"),
			sRiskFactorTileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskFactorTileFilterTooltip"),
			sRiskIssueActionStatusTileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskIssueActionStatusTileFilterTooltip"),
			sRiskStatusTileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskStatusTileFilterTooltip"),
			sRiskIssueTrendTileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskIssueTrendTileFilterTooltip"),
			sRiskIssueStatusTileFilterTooltip: this.getModel("riskLiveReportModel").getProperty("/sRiskIssueStatusTileFilterTooltip"),
			liveReportViewFilters: this.createFilters(this.commonFilters),
			aGlobalFilters: this.createFilters(this._calculateFilter({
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
			}, this.getModel("riskLiveReportModel").getProperty("/aGlobalFilters"))),


			aRiskTotalOverviewFilters: this.createFilters(this._calculateFilter({
				"ChangedAt": "",
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskTotalOverviewFilters"))),
			bRiskTotalOverviewFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskTotalOverviewFilterApplied"),
			bRiskTotalOverviewFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskTotalOverviewFilterIconChanged"),
			bRiskTotalOverviewTileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskTotalOverviewTileVisible"),

			aRiskCategoryFilters: this.createFilters(this._calculateFilter({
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
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskCategoryFilters"))),
			bRiskCategoryFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskCategoryFilterApplied"),
			bRiskCategoryFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskCategoryFilterIconChanged"),
			bRiskCategoryTileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskCategoryTileVisible"),

			aRiskActionFilters: this.createFilters(this._calculateFilter({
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
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskActionFilters"))),
			bRiskActionFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskActionFilterApplied"),
			bRiskActionFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskActionFilterIconChanged"),
			bRiskActionTileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskActionTileVisible"),

			aRiskSSUFilters: this.createFilters(this._calculateFilter({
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
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskSSUFilters"))),
			bRiskSSUFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskSSUFilterApplied"),
			bRiskSSUFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskSSUFilterIconChanged"),
			bRiskSSUTileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskSSUTileVisible"),

			aRiskBIFilters: this.createFilters(this._calculateFilter({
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
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskBIFilters"))),
			bRiskBIFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskBIFilterApplied"),
			bRiskBIFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskBIFilterIconChanged"),
			bRiskBITileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskBITileVisible"),

			aRiskTrendFilters: this.createFilters(this._calculateFilter({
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
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskTrendFilters"))),
			bRiskTrendFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskTrendFilterApplied"),
			bRiskTrendFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskTrendFilterIconChanged"),
			bRiskTrendTileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskTrendTileVisible"),

			aRiskFactorFilters: this.createFilters(this._calculateFilter({
				"RiskCategoryID": [],
				"RiskFactorTypeID": [],
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": "",
				"ChangedAt": "",
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskFactorFilters"))),
			bRiskFactorFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskFactorFilterApplied"),
			bRiskFactorFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskFactorFilterIconChanged"),
			bRiskFactorTileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskFactorTileVisible"),

			aRiskIssueActionStatusFilters: this.createFilters(this._calculateFilter({
				"TrendID": [],
				"StatusID": [],
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": "",
				"ChangedAt": "",
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueActionStatusFilters"))),
			bRiskIssueActionStatusFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueActionStatusFilterApplied"),
			bRiskIssueActionStatusFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueActionStatusFilterIconChanged"),
			bRiskIssueActionStatusTileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueActionStatusTileVisible"),

			aRiskStatusFilters: this.createFilters(this._calculateFilter({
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
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskStatusFilters"))),
			bRiskStatusFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskStatusFilterApplied"),
			bRiskStatusFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskStatusFilterIconChanged"),
			bRiskStatusTileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskStatusTileVisible"),

			aRiskIssueTrendFilters: this.createFilters(this._calculateFilter({
				"TrendID": [],
				"StatusID": [],
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": "",
				"ChangedAt": "",
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueTrendFilters"))),
			bRiskIssueTrendFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueTrendFilterApplied"),
			bRiskIssueTrendFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueTrendFilterIconChanged"),
			bRiskIssueTrendTileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueTrendTileVisible"),

			aRiskIssueStatusFilters: this.createFilters(this._calculateFilter({
				"StatusID": [],
				"TrendID": [],
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": "",
				"ChangedAt": "",
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueStatusFilters"))),
			bRiskIssueStatusFilterApplied: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueStatusFilterApplied"),
			bRiskIssueStatusFilterIconChanged: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueStatusFilterIconChanged"),
			bRiskIssueStatusTileVisible: this.getModel("riskLiveReportModel").getProperty("/bRiskIssueStatusTileVisible"),

		};
		return oFilters;
	};



	Reports.prototype.onRiskCategoryDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sRiskCategoryID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sRiskCategoryID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureNameWithoutSpecialCraracters + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let aRiskCategoryIDFilter = this.createFilters({
			"RiskCategoryID": [sRiskCategoryID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
			"dialogTitle": "Risks (Risk categories) - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": "RRC",
			"filters": commonFilters.concat(aRiskCategoryIDFilter).concat(this.createFilters(this
				._calculateFilter({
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
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskCategoryFilters")))),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onRiskActionDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let commonFilters = this.createFilters(this.commonFilters);
		let aNotificationFilter;
		if (sMeasureName === "With Overdue Action") {
			aNotificationFilter = {
				"NotificationProperties/IsWithOverdueAction": true
			};
		} else if (sMeasureName === "Without Action") {
			let oWithoutActionFilterObj = this._calculateFilter({
				"NotificationProperties/IsWithoutAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskActionFilters"));
			aNotificationFilter = {
				"NotificationProperties/IsWithOverdueAction": false,
				"NotificationProperties/IsWithoutOverdueAction": false
			};
			if (oWithoutActionFilterObj["NotificationProperties/IsWithoutAction"] === true && oWithoutActionFilterObj["NotificationProperties/IsWithoutAction"] !==
				'') {
				aNotificationFilter = Object.assign(aNotificationFilter, oWithoutActionFilterObj);
			}
		} else if (sMeasureName === "Without Overdue Action") {
			aNotificationFilter = {
				"NotificationProperties/IsWithoutOverdueAction": true
			};
		}
		let oOtherNotificationFilters = this._calculateFilter({
			"NotificationProperties/IsNew": "",
			"NotificationProperties/IsChanged": "",
			"NotificationProperties/IsOnGoing": "",
		}, this.getModel("riskLiveReportModel").getProperty("/aRiskActionFilters"));
		let oAllNofiFilters = this.createFilters(Object.assign(oOtherNotificationFilters, aNotificationFilter));
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
			"dialogTitle": "Risks (Action status) - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": "RAS",
			"filters": commonFilters.concat(this.createFilters(this._calculateFilter({
				"RiskCategoryID": [],
				"RiskFactorTypeID": [],
				"TrendID": [],
				"StatusID": [],
				"ChangedAt": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskActionFilters")))).concat(oAllNofiFilters),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onRiskSSUDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sMarkerID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sMarkerID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let aMarkerIDFilter = this.createFilters({
			"MarkerID": [sMarkerID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
			"dialogTitle": "SSU Risks (Tolerance Marker) - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": "SSURTM",
			"filters": commonFilters.concat(aMarkerIDFilter).concat(this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"RiskFactorTypeID": [],
					"RiskType": [],
					"TrendID": [],
					"StatusID": [],
					"NotificationProperties/IsNew": "",
					"NotificationProperties/IsChanged": "",
					"NotificationProperties/IsWithoutAction": "",
					"NotificationProperties/IsOnGoing": "",
					"NotificationProperties/IsWithOverdueAction": "",
					"NotificationProperties/IsWithoutOverdueAction": "",
					"ChangedAt": "",
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskSSUFilters")))).concat([new Filter("RiskCategoryMarker", FilterOperator.EQ, true)]),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onRiskBIDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sMarkerID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sMarkerID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let aMarkerIDFilter = this.createFilters({
			"MarkerID": [sMarkerID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
			"dialogTitle": "BI Risks (Tolerance Marker) - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": "BIRTM",
			"filters": commonFilters.concat(aMarkerIDFilter).concat(this.createFilters(this
				._calculateFilter({
					"RiskFactorTypeID": [],
					"RiskType": [],
					"TrendID": [],
					"StatusID": [],
					"NotificationProperties/IsNew": "",
					"NotificationProperties/IsChanged": "",
					"NotificationProperties/IsWithoutAction": "",
					"NotificationProperties/IsOnGoing": "",
					"NotificationProperties/IsWithOverdueAction": "",
					"NotificationProperties/IsWithoutOverdueAction": "",
					"ChangedAt": "",
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskBIFilters")))).concat([new Filter("RiskCategoryMarker", FilterOperator.EQ, true)]),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onRiskTrendDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sTrendID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sTrendID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let aRiskTrendIDFilter = this.createFilters({
			"TrendID": [sTrendID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
			"dialogTitle": "Risks (trends) - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": "RT",
			"filters": commonFilters.concat(aRiskTrendIDFilter).concat(this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"RiskFactorTypeID": [],
					"StatusID": [],
					"NotificationProperties/IsNew": "",
					"NotificationProperties/IsChanged": "",
					"NotificationProperties/IsWithoutAction": "",
					"NotificationProperties/IsOnGoing": "",
					"NotificationProperties/IsWithOverdueAction": "",
					"NotificationProperties/IsWithoutOverdueAction": "",
					"ChangedAt": "",
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskTrendFilters")))),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onRiskFactorDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sRiskFactorID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sRiskFactorID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureNameWithoutSpecialCraracters + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let aRiskFactorIDFilter = this.createFilters({
			"RiskFactorTypeID": [sRiskFactorID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
			"dialogTitle": "Risks (Risk Factors) - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": "RRF",
			"filters": commonFilters.concat(aRiskFactorIDFilter).concat(this.createFilters(this
				._calculateFilter({
					"RiskCategoryID": [],
					"NotificationProperties/IsNew": "",
					"NotificationProperties/IsChanged": "",
					"NotificationProperties/IsWithoutAction": "",
					"NotificationProperties/IsOnGoing": "",
					"NotificationProperties/IsWithOverdueAction": "",
					"NotificationProperties/IsWithoutOverdueAction": "",
					"ChangedAt": "",
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskFactorFilters")))),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onRiskIssueActionStatusDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let commonFilters = this.createFilters(this.commonFilters);
		let aNotificationFilter;
		if (sMeasureName === "With Overdue Action") {
			aNotificationFilter = {
				"NotificationProperties/IsWithOverdueAction": true
			};
		} else if (sMeasureName === "Without Action") {
			let oWithoutActionFilterObj = this._calculateFilter({
				"NotificationProperties/IsWithoutAction": ""
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueActionStatusFilters"));
			aNotificationFilter = {
				"NotificationProperties/IsWithOverdueAction": false,
				"NotificationProperties/IsWithoutOverdueAction": false
			};
			if (oWithoutActionFilterObj["NotificationProperties/IsWithoutAction"] === true && oWithoutActionFilterObj["NotificationProperties/IsWithoutAction"] !==
				'') {
				aNotificationFilter = Object.assign(aNotificationFilter, oWithoutActionFilterObj);
			}
		} else if (sMeasureName === "Without Overdue Action") {
			aNotificationFilter = {
				"NotificationProperties/IsWithoutOverdueAction": true
			};
		}
		let oOtherNotificationFilters = this._calculateFilter({
			"NotificationProperties/IsNew": "",
			"NotificationProperties/IsChanged": "",
			"NotificationProperties/IsOnGoing": "",
		}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueActionStatusFilters"));
		let oAllNofiFilters = this.createFilters(Object.assign(oOtherNotificationFilters, aNotificationFilter));
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.RISKISSUE,
			"dialogTitle": "Risk Issues - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": "RIAS",
			"filters": commonFilters.concat(this.createFilters(this._calculateFilter({
				"TrendID": [],
				"StatusID": [],
				"ChangedAt": "",
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueActionStatusFilters")))).concat(oAllNofiFilters),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onRiskStatusDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sRiskStatusID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sRiskStatusID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let i18nModel = this.getModel("i18n");
		let aRiskStatusIDFilter = this.createFilters({
			"StatusID": [sRiskStatusID],
		});

		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.RISK,
			"dialogTitle": "Risks Status - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_STATUS,
			"filters": commonFilters.concat(this.createFilters(this._calculateFilter({
				"RiskCategoryID": [],
				"RiskFactorTypeID": [],
				"TrendID": [],
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"NotificationProperties/IsOnGoing": "",
				"NotificationProperties/IsWithOverdueAction": "",
				"NotificationProperties/IsWithoutOverdueAction": "",
				"ChangedAt": "",
			}, this.getModel("riskLiveReportModel").getProperty("/aRiskStatusFilters")))).concat(aRiskStatusIDFilter),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onRiskIssueTrendDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sTrendID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sTrendID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let aRiskIssueTrendIDFilter = this.createFilters({
			"TrendID": [sTrendID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.RISKISSUE,
			"dialogTitle": "Risk Issues (Trends) - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_TREND,
			"filters": commonFilters.concat(aRiskIssueTrendIDFilter).concat(this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"NotificationProperties/IsNew": "",
					"NotificationProperties/IsChanged": "",
					"NotificationProperties/IsWithoutAction": "",
					"NotificationProperties/IsOnGoing": "",
					"NotificationProperties/IsWithOverdueAction": "",
					"NotificationProperties/IsWithoutOverdueAction": "",
					"ChangedAt": "",
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueTrendFilters")))),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onRiskIssueStatusDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sStatusID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sStatusID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureName + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let aRiskIssueStatusIDFilter = this.createFilters({
			"StatusID": [sStatusID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.RISKISSUE,
			"dialogTitle": "Risk Issues (Status) - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": constants.RISK_LIVE_REPORT_CHART_TYPES.RISK_ISSUES_STATUS,
			"filters": commonFilters.concat(aRiskIssueStatusIDFilter).concat(this.createFilters(this
				._calculateFilter({
					"TrendID": [],
					"NotificationProperties/IsNew": "",
					"NotificationProperties/IsChanged": "",
					"NotificationProperties/IsWithoutAction": "",
					"NotificationProperties/IsOnGoing": "",
					"NotificationProperties/IsWithOverdueAction": "",
					"NotificationProperties/IsWithoutOverdueAction": "",
					"ChangedAt": "",
				}, this.getModel("riskLiveReportModel").getProperty("/aRiskIssueStatusFilters")))),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype._onChartViewSublevel = function(mParameters) {
		ChartSublevel.createController(this.getView(), this.getOwnerComponent()
			.getContentDensityClass(), mParameters).then(function(oController) {
			oController.initialize(this.getView(),
				mParameters);
			return oController.showDialog();
		}.bind(this));
	};

	return Reports;

});