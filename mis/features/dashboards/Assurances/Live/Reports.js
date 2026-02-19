sap.ui.define([
	"sap/ui/core/Control",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Sorter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/controls/utils/RequestUtil",
	"mis/common/models/EmptyModel",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants",
	"sap/viz/ui5/format/ChartFormatter",
	"sap/viz/ui5/api/env/Format",
	"mis/features/dashboards/dynamicEngine/chartSettings/AssuranceLiveChartSettings",
	"mis/common/models/ODataHelper",
	"sap/m/Button",
	"mis/common/controls/ActionButton",
	"sap/m/Dialog",
	"sap/m/MessageToast",
	"sap/base/strings/formatMessage",
	"mis/common/dashboard/DashboardLinkUtil",
	"mis/features/dashboards/dynamicEngine/chartSublevel/AssuranceLiveChartSublevel.controller",
	"mis/common/controls/LevelListItem",
	"sap/m/DatePicker",
	"sap/base/util/uid",
	"mis/common/util/DashboardFilterHandler",
	"mis/common/util/DashboardTileSettings",
	"mis/common/controls/QuickEditViewSettingsDialog"
], function(
	Control, JSONModel, Sorter, Filter, FilterOperator, RequestUtil, EmptyModel,
	formatter, constants, ChartFormatter,
	Format, ChartSettings, ODataHelper, Button, ActionButton, Dialog, MessageToast, formatMessage,
	DashboardLinkUtil, ChartSublevel, LevelListItem, DatePicker, uid, DashboardFilterHandler, DashboardTileSettings, QuickEditViewSettingsDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Reports = Control.extend("mis.features.overview.LiveReports", {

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
				oRm.addClass("misAssuranceLiveReports");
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
		this._formatter = formatter;
		this.aGlobalFilterProps = ["Classification", "RiskCategory", "ActivityType", "ChangedAt"];

		this.setModel(new JSONModel({
			sAssuranceActivityTotalCountTileFilterTooltip: "",
			sAssuranceActivityTileFilterTooltip: "",
			sAssuranceFindingTotalCountTileFilterTooltip: "",
			sOpenFindingTileFilterTooltip: "",
			sFindingWithoutActionInternalTileFilterTooltip: "",
			sFindingWithoutActionExternalTileFilterTooltip: "",
			sNewFindingTileFilterTooltip: "",
			sClosedFindingTileFilterTooltip: "",
			sAssuranceActionTotalCountTileFilterTooltip: "",
			sFindingOverdueActionInternalTileFilterTooltip: "",
			sFindingOverdueActionExternalTileFilterTooltip: "",
			sFindingOpenActionTileFilterTooltip: "",
			sFindingClosedActionTileFilterTooltip: "",
			sAssuranceFindingClosureTileFilterTooltip: "",
			bRefreshable: false,
			bSubLevelBtnPressed: true,
			bGlobalFilterBtnPressed: false,
			bExcludeSharingBtnPressed: false,
			aGlobalFilters: [],

			aAssuranceActivityTotalCountFilters: [],
			bAssuranceActivityTotalCountFilterApplied: "0",
			bAssuranceActivityTotalCountFilterIconChanged: "0",
			bAssuranceActivityTotalCountTileVisible: "1",

			aAssuranceActivityFilters: [],
			bAssuranceActivityFilterApplied: "0",
			bAssuranceActivityFilterIconChanged: "0",
			bAssuranceActivityTileVisible: "1",

			aAssuranceFindingTotalCountFilters: [],
			bAssuranceFindingTotalCountFilterApplied: "0",
			bAssuranceFindingTotalCountFilterIconChanged: "0",
			bAssuranceFindingTotalCountTileVisible: "1",

			aOpenFindingFilters: [],
			bOpenFindingFilterApplied: "0",
			bOpenFindingFilterIconChanged: "0",
			bOpenFindingTileVisible: "1",

			aFindingWithoutActionInternalFilters: [],
			bFindingWithoutActionInternalFilterApplied: "0",
			bFindingWithoutActionInternalFilterIconChanged: "0",
			bFindingWithoutActionInternalTileVisible: "1",

			aFindingWithoutActionExternalFilters: [],
			bFindingWithoutActionExternalFilterApplied: "0",
			bFindingWithoutActionExternalFilterIconChanged: "0",
			bFindingWithoutActionExternalTileVisible: "1",

			aNewFindingFilters: [],
			bNewFindingFilterApplied: "0",
			bNewFindingFilterIconChanged: "0",
			bNewFindingTileVisible: "1",

			aClosedFindingFilters: [],
			bClosedFindingFilterApplied: "0",
			bClosedFindingFilterIconChanged: "0",
			bClosedFindingTileVisible: "1",

			aAssuranceActionTotalCountFilters: [],
			bAssuranceActionTotalCountFilterApplied: "0",
			bAssuranceActionTotalCountFilterIconChanged: "0",
			bAssuranceActionTotalCountTileVisible: "1",

			aFindingOverdueActionInternalFilters: [],
			bFindingOverdueActionInternalFilterApplied: "0",
			bFindingOverdueActionInternalFilterIconChanged: "0",
			bFindingOverdueActionInternalTileVisible: "1",

			aFindingOverdueActionExternalFilters: [],
			bFindingOverdueActionExternalFilterApplied: "0",
			bFindingOverdueActionExternalFilterIconChanged: "0",
			bFindingOverdueActionExternalTileVisible: "1",

			aFindingOpenActionFilters: [],
			bFindingOpenActionFilterApplied: "0",
			bFindingOpenActionFilterIconChanged: "0",
			bFindingOpenActionTileVisible: "1",

			aFindingClosedActionFilters: [],
			bFindingClosedActionFilterApplied: "0",
			bFindingClosedActionFilterIconChanged: "0",
			bFindingClosedActionTileVisible: "1",

			aAssuranceFindingClosureFilters: [],
			bAssuranceFindingClosureFilterApplied: "0",
			bAssuranceFindingClosureFilterIconChanged: "0",
			bAssuranceFindingClosureTileVisible: "1",
		}), "assuranceLiveReportModel");
		this._loadMainTemplate();
	};

	Reports.prototype.onAfterRendering = function() {
		let oi18nModel = this.getModel("i18n");
		let aInternalActivityType = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.INTERNAL_LIVE_AUDIT),
			aExternalActivityType = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.EXTERNAL_AUDIT),
			aAllActivityType = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.ALL);
		this.getModel("assuranceLiveReportModel").setProperty("/aInternalActivityType", aInternalActivityType);
		this.getModel("assuranceLiveReportModel").setProperty("/aExternalActivityType", aExternalActivityType);
		this.getModel("assuranceLiveReportModel").setProperty("/aAllActivityType", aAllActivityType);

		this.getModel("assuranceLiveReportModel").setProperty("/aFunctionAreas", this.getModel("functionAreaModel").getData());
		let aInternalActivityTypeIntegers = aInternalActivityType.map(o => o.ActivityTypeID);
		let aExternalActivityTypeIntegers = aExternalActivityType.map(o => o.ActivityTypeID);

		this.oAllTileProps = DashboardTileSettings.getTileSettingsForAssuranceLiveReport({
			oThat: this,
			aInternalActivityTypeIntegers: aInternalActivityTypeIntegers,
			aExternalActivityTypeIntegers: aExternalActivityTypeIntegers
		});

		this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceNotifications", [{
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

		this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceFindingStatus", [{
			key: "1",
			text: "Wait"
		}, {
			key: "2",
			text: "Started"
		}]);
		if (this.getModel("periodsModel")) {
			this.getModel("periodsModel")._changeDisplayedPeriods(constants.TEXT_OBJECT_TYPES.ASSURANCE_LIVE_REPORTS,
				this.getModel("periodsModel").getProperty("/sSelectedPeriod"));
		}
	};

	Reports.prototype._refreshOverview = function(oEvent) {
		this._loadMainTemplate().then(function() {
			this.setRefreshable(false);
			this._loadGraphicalData();
		}.bind(this));
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	Reports.prototype.setVisible = function(bVisible) {
		this._bVisible = bVisible;
		return this.setProperty("visible", bVisible && this.getActive());
	};

	Reports.prototype.setRefreshable = function(bRefreshable) {
		this._loadMainTemplate().then(function() {
			this.getModel("assuranceLiveReportModel").setProperty("/bRefreshable", !!bRefreshable);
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
		if (mParameters.sTileId === "idAssuranceActivityTotalCountTile" || mParameters.sTileId === "idAssuranceFindingTotalCountTile" || mParameters.sTileId ===
			"idAssuranceActionTotalCountTile") {
			oList.bindItems("legendItems>/results/0/OrgUnit/results", new sap.m.StandardListItem({
				type: "Active",
				title: "{legendItems>OrgNameShort}",
				tooltip: "{legendItems>OrgFullPath}",
				press: function(oEvent) {
					let oBindingContext = oEvent.getSource().getBindingContext("legendItems");
					sap.m.URLHelper.redirect("#/A2A/" + oBindingContext.getProperty("OrgID") + "/CURRENT?tab=Assurance&subTab=LiveReports", true);
				}.bind(this)
			}));
		} else {
			oList.bindItems("legendItems>/results", new sap.m.StandardListItem({
				type: "Active",
				title: "{legendItems>OrgShort}",
				tooltip: "{legendItems>OrgFullPath}",
				press: function(oEvent) {
					let oBindingContext = oEvent.getSource().getBindingContext("legendItems");
					sap.m.URLHelper.redirect("#/A2A/" + oBindingContext.getProperty("OrgID") + "/CURRENT?tab=Assurance&subTab=LiveReports", true);
				}.bind(this)
			}));
		}
		oList.setModel(new JSONModel(mParameters.aData), "legendItems");
		let oContent;
		if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
			let oInnerControl;
			switch (mParameters.sTileId) {
				case "idAssuranceActivityTotalCountTile":
					oInnerControl = this._oAssuranceActivityTotalCountGraph.clone();
					break;
				case "idAssuranceActivityTile":
					oInnerControl = this._oAssuranceActivityGraph.clone();
					break;
				case "idAssuranceFindingTotalCountTile":
					oInnerControl = this._oAssuranceFindingTotalCountGraph.clone();
					break;
				case "idOpenFindingTile":
					oInnerControl = this._oOpenFindingGraph.clone();
					break;
				case "idFindingWithoutActionInternalTile":
					oInnerControl = this._oFindingWithoutActionInternalGraph.clone();
					break;
				case "idFindingWithoutActionExternalTile":
					oInnerControl = this._oFindingWithoutActionExternalGraph.clone();
					break;
				case "idNewFindingTile":
					oInnerControl = this._oNewFindingGraph.clone();
					break;
				case "idClosedFindingTile":
					oInnerControl = this._oClosedFindingGraph.clone();
					break;
				case "idAssuranceActionTotalCountTile":
					oInnerControl = this._oAssuranceActionTotalCountGraph.clone();
					break;
				case "idFindingOverdueActionInternalTile":
					oInnerControl = this._oFindingOverdueActionInternalGraph.clone();
					break;
				case "idFindingOverdueActionExternalTile":
					oInnerControl = this._oFindingOverdueActionExternalGraph.clone();
					break;
				case "idFindingOpenActionTile":
					oInnerControl = this._oFindingOpenActionGraph.clone();
					break;
				case "idFindingClosedActionTile":
					oInnerControl = this._oFindingClosedActionGraph.clone();
					break;
				case "idAssuranceFindingClosureTile":
					oInnerControl = this._oAssuranceFindingClosureGraph.clone();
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

	Reports.prototype.onPressTileGetLink = function(oEvent) {
		let oActionStatus = oEvent.getParameter("actionStatus");
		let sDialogTitle = oEvent.getSource().getParent().getCustomHeader().getContentMiddle()[0].getText();
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sType;
		switch (sDialogTitle) {
			case oBundle.getText("assuranceActivityTotalCountTileTitle"):
				sType = "assuranceActivityTotalCount";
				break;
			case oBundle.getText("assuranceActivityStatusTileTitle"):
				sType = "assuranceActivity";
				break;
			case oBundle.getText("assuranceFindingTotalCountTileTitle"):
				sType = "assuranceFindingTotalCount";
				break;
			case oBundle.getText("assuranceOpenFindingTileTitle"):
				sType = "openFinding";
				break;
			case oBundle.getText("findingWAInternalActivitiesTileTitle"):
				sType = "findingWithoutActionInternal";
				break;
			case oBundle.getText("findingWAExternalActivitiesTileTitle"):
				sType = "findingWithoutActionExternal";
				break;
			case oBundle.getText("newFindingsTileTitle"):
				sType = "newFinding";
				break;
			case oBundle.getText("closedFindingsTileTitle"):
				sType = "closedFinding";
				break;
			case oBundle.getText("assuranceActionTotalCountTileTitle"):
				sType = "assuranceActionTotalCount";
				break;
			case oBundle.getText("overdueActionFindingsInternalTileTitle"):
				sType = "findingOverdueActionInternal";
				break;
			case oBundle.getText("overdueActionFindingsExternalTileTitle"):
				sType = "findingOverdueActionExternal";
				break;
			case oBundle.getText("openActionsFromFindingsTileTitle"):
				sType = "findingOpenAction";
				break;
			case oBundle.getText("closedActionsFromFindingsTileTitle"):
				sType = "findingClosedAction";
				break;
			case oBundle.getText("AssuranceActivityAndFindingsClosureTileTitle"):
				sType = "assuranceFindingClosure";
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

	Reports.prototype.onPressRefresh = function(oEvent) {
		this._refreshOverview();
	};


	Reports.prototype.onGraphTilePress = function(oEvent) {
		let oBundle = this.getModel("i18n").getResourceBundle(),
			oDialog;
		let sIdPrefix = this.getId() + "--LiveReports--";
		let oData;
		switch (oEvent.getSource().getParent().getParent().getParent().getParent().getParent().getId()) {
			case sIdPrefix + "idAssuranceActivityTotalCountTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceActivityTotalCountFilter",
					sTileId: "idAssuranceActivityTotalCountTile",
					sTitle: oBundle.getText("assuranceActivityTotalCountTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityTotalCountFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityTotalCountFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceActivityTotalCountTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTotalCountTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idAssuranceActivityTotalCountTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
						sType: "AssuranceActivityTotalCount",
						sTitle: oBundle.getText("assuranceActivityTotalCountTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idAssuranceActivityTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceActivityFilter",
					sTileId: "idAssuranceActivityTile",
					sTitle: oBundle.getText("assuranceActivityStatusTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceActivityTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idAssuranceActivityTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
						sType: "AssuranceActivity",
						sTitle: oBundle.getText("assuranceActivityStatusTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idAssuranceFindingTotalCountTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceFindingTotalCountFilter",
					sTileId: "idAssuranceFindingTotalCountTile",
					sTitle: oBundle.getText("assuranceFindingTotalCountTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingTotalCountFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingTotalCountFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceFindingTotalCountTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/assuranceFindingTotalCountTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idAssuranceFindingTotalCountTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "AssuranceFindingTotalCount",
						sTitle: oBundle.getText("assuranceFindingTotalCountTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idOpenFindingTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOpenFindingFilter",
					sTileId: "idOpenFindingTile",
					sTitle: oBundle.getText("assuranceOpenFindingTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bOpenFindingFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bOpenFindingFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sOpenFindingTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/openFindingTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOpenFindingTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "OpenFinding",
						sTitle: oBundle.getText("assuranceOpenFindingTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idFindingWithoutActionInternalTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingWithoutActionInternalFilter",
					sTileId: "idFindingWithoutActionInternalTile",
					sTitle: oBundle.getText("findingWAInternalActivitiesTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionInternalFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionInternalFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingWithoutActionInternalTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionInternalTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idFindingWithoutActionInternalTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "FindingWithoutActionInternal",
						sTitle: oBundle.getText("findingWAInternalActivitiesTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idFindingWithoutActionExternalTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingWithoutActionExternalFilter",
					sTileId: "idFindingWithoutActionExternalTile",
					sTitle: oBundle.getText("findingWAExternalActivitiesTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionExternalFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionExternalFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingWithoutActionExternalTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionExternalTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idFindingWithoutActionExternalTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "FindingWithoutActionExternal",
						sTitle: oBundle.getText("findingWAExternalActivitiesTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idNewFindingTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idNewFindingFilter",
					sTileId: "idNewFindingTile",
					sTitle: oBundle.getText("newFindingsTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bNewFindingFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bNewFindingFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sNewFindingTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/newFindingTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idNewFindingTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "NewFinding",
						sTitle: oBundle.getText("newFindingsTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idClosedFindingTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idClosedFindingFilter",
					sTileId: "idClosedFindingTile",
					sTitle: oBundle.getText("closedFindingsTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bClosedFindingFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bClosedFindingFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sClosedFindingTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/closedFindingTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idClosedFindingTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "ClosedFinding",
						sTitle: oBundle.getText("closedFindingsTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idAssuranceActionTotalCountTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceActionTotalCountFilter",
					sTileId: "idAssuranceActionTotalCountTile",
					sTitle: oBundle.getText("assuranceActionTotalCountTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActionTotalCountFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActionTotalCountFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceActionTotalCountTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/assuranceActionTotalCountTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idAssuranceActionTotalCountTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "AssuranceActionTotalCount",
						sTitle: oBundle.getText("assuranceActionTotalCountTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idFindingOverdueActionInternalTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingOverdueActionInternalFilter",
					sTileId: "idFindingOverdueActionInternalTile",
					sTitle: oBundle.getText("overdueActionFindingsInternalTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionInternalFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionInternalFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingOverdueActionInternalTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionInternalTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idFindingOverdueActionInternalTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "FindingOverdueActionInternal",
						sTitle: oBundle.getText("overdueActionFindingsInternalTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idFindingOverdueActionExternalTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingOverdueActionExternalFilter",
					sTileId: "idFindingOverdueActionExternalTile",
					sTitle: oBundle.getText("overdueActionFindingsExternalTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionExternalFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionExternalFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingOverdueActionExternalTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionExternalTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idFindingOverdueActionExternalTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "FindingOverdueActionExternal",
						sTitle: oBundle.getText("overdueActionFindingsExternalTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idFindingOpenActionTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingOpenActionFilter",
					sTileId: "idFindingOpenActionTile",
					sTitle: oBundle.getText("openActionsFromFindingsTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOpenActionFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOpenActionFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingOpenActionTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/findingOpenActionTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idFindingOpenActionTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "FindingOpenAction",
						sTitle: oBundle.getText("openActionsFromFindingsTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idFindingClosedActionTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingClosedActionFilter",
					sTileId: "idFindingClosedActionTile",
					sTitle: oBundle.getText("closedActionsFromFindingsTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingClosedActionFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingClosedActionFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingClosedActionTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/findingClosedActionTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idFindingClosedActionTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
						sType: "FindingClosedAction",
						sTitle: oBundle.getText("closedActionsFromFindingsTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idAssuranceFindingClosureTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceFindingClosureFilter",
					sTileId: "idAssuranceFindingClosureTile",
					sTitle: oBundle.getText("AssuranceActivityAndFindingsClosureTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingClosureFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingClosureFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceFindingClosureTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("assuranceLiveReportModel").getProperty("/AssuranceFindingClosureTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idAssuranceFindingClosureTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
						sType: "AssuranceFindingClosure",
						sTitle: oBundle.getText("AssuranceActivityAndFindingsClosureTileTitle"),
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
		this._oFilterDialog.setModel(this.getModel("assuranceLiveReportModel"), "viewModel");
		this._oFilterDialog.addStyleClass("sapUiSizeCompact");
		DashboardFilterHandler.setView(this.getView());
		let sIdPrefix = this.getId() + "--LiveReports--";
		let aFilterProp, sActiveFilterDialogType, aExistingFilters;
		let sActiveFilter = oEvent.sFilterButtonId ? sIdPrefix + oEvent.sFilterButtonId : oEvent.getSource().getId();
		switch (sActiveFilter) {
			case sIdPrefix + "idGlobalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "Classification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "RiskCategory",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityType",
					sModelName: "viewModel",
					sModelPath: "aAllActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idGlobalFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aGlobalFilters");
				break;
			case sIdPrefix + "idAssuranceActivityTotalCountFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("actionStatus"),
					sFilterKey: "ActivityStatus",
					sBEPropertyKey: "Status/ID",
					sModelName: "vh",
					sModelPath: "StatusAdvancedVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "StatusText",
					bMultieSelect: true,
					afilters: [new Filter("ObjectName", FilterOperator.EQ, "Activity")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FilterRiskCategoryID",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityType/ID",
					sModelName: "viewModel",
					sModelPath: "aAllActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityFunctionArea"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "ActivityFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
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
				sActiveFilterDialogType = "idAssuranceActivityTotalCountFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActivityTotalCountFilters");
				break;
			case sIdPrefix + "idAssuranceActivityFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("actionStatus"),
					sFilterKey: "ActivityStatus",
					sBEPropertyKey: "Status/ID",
					sModelName: "vh",
					sModelPath: "StatusAdvancedVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "StatusText",
					bMultieSelect: true,
					afilters: [new Filter("ObjectName", FilterOperator.EQ, "Activity")]
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FilterRiskCategoryID",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityType/ID",
					sModelName: "viewModel",
					sModelPath: "aAllActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityFunctionArea"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "ActivityFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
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
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActivityFilters");
				break;
			case sIdPrefix + "idAssuranceFindingTotalCountFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "AssuranceClassification/Classification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FilterRiskCategoryID",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityInfo/ActivityTypeIDFilter",
					sModelName: "viewModel",
					sModelPath: "aAllActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idAssuranceFindingTotalCountFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceFindingTotalCountFilters");
				break;
			case sIdPrefix + "idOpenFindingFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "AssuranceClassification/Classification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FilterRiskCategoryID",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityInfo/ActivityTypeIDFilter",
					sModelName: "viewModel",
					sModelPath: "aAllActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idOpenFindingFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aOpenFindingFilters");
				break;
			case sIdPrefix + "idFindingWithoutActionInternalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "AssuranceClassification/Classification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FilterRiskCategoryID",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityInfo/ActivityTypeIDFilter",
					sModelName: "viewModel",
					sModelPath: "aInternalActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idFindingWithoutActionInternalFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aFindingWithoutActionInternalFilters");
				break;
			case sIdPrefix + "idFindingWithoutActionExternalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "AssuranceClassification/Classification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FilterRiskCategoryID",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityInfo/ActivityTypeIDFilter",
					sModelName: "viewModel",
					sModelPath: "aExternalActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idFindingWithoutActionExternalFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aFindingWithoutActionExternalFilters");
				break;
			case sIdPrefix + "idNewFindingFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "AssuranceClassification/Classification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FilterRiskCategoryID",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityInfo/ActivityTypeIDFilter",
					sModelName: "viewModel",
					sModelPath: "aAllActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idNewFindingFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aNewFindingFilters");
				break;
			case sIdPrefix + "idClosedFindingFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "AssuranceClassification/Classification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FilterRiskCategoryID",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityInfo/ActivityTypeIDFilter",
					sModelName: "viewModel",
					sModelPath: "aAllActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idClosedFindingFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aClosedFindingFilters");
				break;
			case sIdPrefix + "idAssuranceActionTotalCountFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "Status/ID",
					sModelName: "viewModel",
					sModelPath: "aAssuranceFindingStatus",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "FindingFilter/FindingClassification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FindingFilter/FindingRiskCategory",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityFilter/ActivityType/ID",
					sModelName: "viewModel",
					sModelPath: "aAllActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idAssuranceActionTotalCountFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActionTotalCountFilters");
				break;
			case sIdPrefix + "idFindingOverdueActionInternalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "Status/ID",
					sModelName: "viewModel",
					sModelPath: "aAssuranceFindingStatus",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "FindingFilter/FindingClassification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FindingFilter/FindingRiskCategory",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityFilter/ActivityType/ID",
					sModelName: "viewModel",
					sModelPath: "aInternalActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idFindingOverdueActionInternalFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aFindingOverdueActionInternalFilters");
				break;
			case sIdPrefix + "idFindingOverdueActionExternalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "Status/ID",
					sModelName: "viewModel",
					sModelPath: "aAssuranceFindingStatus",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "FindingFilter/FindingClassification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FindingFilter/FindingRiskCategory",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityFilter/ActivityType/ID",
					sModelName: "viewModel",
					sModelPath: "aExternalActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idFindingOverdueActionExternalFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aFindingOverdueActionExternalFilters");
				break;
			case sIdPrefix + "idFindingOpenActionFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "FindingStatus",
					sBEPropertyKey: "Status/ID",
					sModelName: "viewModel",
					sModelPath: "aAssuranceFindingStatus",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalNotifications"),
					sFilterKey: "AssuranceNotification",
					sBEPropertyKey: "Notification",
					sModelName: "viewModel",
					sModelPath: "aAssuranceNotifications",
					sFilterItemKeyProp: "key",
					sFilterItemTextProp: "text",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "FindingFilter/FindingClassification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FindingFilter/FindingRiskCategory",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityFilter/ActivityType/ID",
					sModelName: "viewModel",
					sModelPath: "aAllActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idFindingOpenActionFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aFindingOpenActionFilters");
				break;
			case sIdPrefix + "idFindingClosedActionFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceClassification"),
					sFilterKey: "Classification",
					sBEPropertyKey: "FindingFilter/FindingClassification",
					sModelName: "vh",
					sModelPath: "AssuranceClassificationVHSet",
					sFilterItemKeyProp: "Classification",
					sFilterItemTextProp: "Classification",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					sBEPropertyKey: "FindingFilter/FindingRiskCategory",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityFilter/ActivityType/ID",
					sModelName: "viewModel",
					sModelPath: "aAllActivityType",
					sFilterItemKeyProp: "ActivityTypeID",
					sFilterItemTextProp: "ActivityType",
					bMultieSelect: true
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
					sFilterKey: "FunctionAreaLevelList",
					sBEPropertyKey: "FindingFilterFunctionAreaID",
					bMultieSelect: true,
					sModelName: "viewModel",
					sModelPath: "aFunctionAreas"
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultieSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idFindingClosedActionFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aFindingClosedActionFilters");
				break;
			case sIdPrefix + "idAssuranceFindingClosureFilter":
				aFilterProp = [{
						sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
						sFilterKey: "RiskCategoryLevelList",
						sBEPropertyKey: "FilterRiskCategoryID",
						bMultieSelect: true
					}, {
						sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
						sFilterKey: "ActivityType",
						sBEPropertyKey: "ActivityInfo/ActivityTypeIDFilter",
						sModelName: "viewModel",
						sModelPath: "aAllActivityType",
						sFilterItemKeyProp: "ActivityTypeID",
						sFilterItemTextProp: "ActivityType",
						bMultieSelect: true
					},
					{
						sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityFunctionArea"),
						sFilterKey: "FunctionAreaLevelList",
						sBEPropertyKey: "ActivityFilterFunctionAreaID",
						bMultieSelect: true,
						sModelName: "viewModel",
						sModelPath: "aFunctionAreas"
					}, {
						sFilterName: oi18nModel.getResourceBundle().getText("assuranceActionsFunctionAreaTitle"),
						sFilterKey: "FunctionAreaLevelList",
						sBEPropertyKey: "FindingFilterFunctionAreaID",
						bMultieSelect: true,
						sModelName: "viewModel",
						sModelPath: "aFunctionAreas"
					}, {
						sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
						sFilterKey: "ChangedAt",
						bMultieSelect: false,
						sBEPropertyKey: "ChangedAt"
					}
				];
				sActiveFilterDialogType = "idAssuranceFindingClosureFilter";
				aExistingFilters = this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceFindingClosureFilters");
				break;

			default:
				break;
		}
		this.getModel("assuranceLiveReportModel").setProperty("/sActiveFilterDialogType", sActiveFilterDialogType);
		DashboardFilterHandler.generateFilters({
			filterProps: aFilterProp,
			existingFilters: aExistingFilters,
			filterDialogControl: this._oFilterDialog,

		});
		this._oFilterDialog.open();
	};

	Reports.prototype.handleConfirmFilters = function(oEvent) {
		let oBundle = this.getModel("i18n").getResourceBundle();
		let oFilterSelected;
		let sActiveFilterDialogType = this.getModel("assuranceLiveReportModel").getProperty("/sActiveFilterDialogType");
		switch (sActiveFilterDialogType) {
			case "idGlobalFilter":
				jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
					oRequestHandle.abort();
				});
				this.mRequestHandles = {};
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aGlobalFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aGlobalFilters", oFilterSelected);
				this.sGlobalFilterString = oEvent.getParameter("filterString") === "" ? oBundle.getText("globalFilters") : oEvent.getParameter("filterString");
				this._oGlobalFilterButton.setTooltip(this.sGlobalFilterString);
				this._oGlobalFilterButton.removeStyleClass(oFilterSelected.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
				this._oGlobalFilterButton.addStyleClass(oFilterSelected.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

				DashboardFilterHandler.setIndividualTileFiltersFromAppliedGlobalFilters({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfGlobal({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps
				});
				DashboardFilterHandler.setFilterStringForIndividualTiles({
					oEvent: oEvent,
					sGlobalFilterString: this.sGlobalFilterString,
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps
				});
				for (let index = 0; index < this.oAllTileProps.length; index++) {
					if (this.getModel("assuranceLiveReportModel").getProperty("/" + this.oAllTileProps[index].bVisibleProp) === "1") {
						this.oAllTileProps[index].loadData();
					}
				}
				break;
			case "idAssuranceActivityTotalCountFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aAssuranceActivityTotalCountFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceActivityTotalCountFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sAssuranceActivityTotalCountTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aAssuranceActivityTotalCountFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aAssuranceActivityTotalCountFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oAssuranceActivityTotalCountTile.setBusy(true);
				this._getDataForAssuranceActivityTotalCountTile().then(function(oData) {
					this._oAssuranceActivityTotalCountTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oAssuranceActivityTotalCountTile.addStyleClass("misAssActivityTile");
							this._oAssuranceActivityTotalCountGraph.setWidth("36rem");
						} else {
							this._oAssuranceActivityTotalCountTile.removeStyleClass("misAssActivityTile");
							this._oAssuranceActivityTotalCountGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
							sType: "AssuranceActivityTotalCount",
							sTitle: oBundle.getText("assuranceActivityTotalCountTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTotalCountTileData"),
							oControl: this._oAssuranceActivityTotalCountGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oAssuranceActivityTotalCountTile.removeStyleClass("misAssActivityTile");
						this._oAssuranceActivityTotalCountGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idAssuranceActivityTotalCountTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTotalCountTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
								sType: "AssuranceActivityTotalCount",
								sTitle: oBundle.getText("assuranceActivityTotalCountTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTotalCountTileData"),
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
				this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceActivityFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sAssuranceActivityTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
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
						if (oData.results.length > 15) {
							this._oAssuranceActivityTile.addStyleClass("misAssActivityTile");
							this._oAssuranceActivityGraph.setWidth("36rem");
						} else {
							this._oAssuranceActivityTile.removeStyleClass("misAssActivityTile");
							this._oAssuranceActivityGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
							sType: "AssuranceActivity",
							sTitle: oBundle.getText("assuranceActivityStatusTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTileData"),
							oControl: this._oAssuranceActivityGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oAssuranceActivityTile.removeStyleClass("misAssActivityTile");
						this._oAssuranceActivityGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idAssuranceActivityTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
								sType: "AssuranceActivity",
								sTitle: oBundle.getText("assuranceActivityStatusTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idAssuranceFindingTotalCountFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aAssuranceFindingTotalCountFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceFindingTotalCountFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sAssuranceFindingTotalCountTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aAssuranceFindingTotalCountFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aAssuranceFindingTotalCountFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oAssuranceFindingTotalCountTile.setBusy(true);
				this._getDataForAssuranceFindingTotalCountTile().then(function(oData) {
					this._oAssuranceFindingTotalCountTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oAssuranceFindingTotalCountTile.addStyleClass("misAssActivityTile");
							this._oAssuranceFindingTotalCountGraph.setWidth("36rem");
						} else {
							this._oAssuranceFindingTotalCountTile.removeStyleClass("misAssActivityTile");
							this._oAssuranceFindingTotalCountGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "AssuranceFindingTotalCount",
							sTitle: oBundle.getText("assuranceFindingTotalCountTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceFindingTotalCountTileData"),
							oControl: this._oAssuranceFindingTotalCountGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oAssuranceFindingTotalCountTile.removeStyleClass("misAssActivityTile");
						this._oAssuranceFindingTotalCountGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idAssuranceFindingTotalCountTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceFindingTotalCountTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "AssuranceFindingTotalCount",
								sTitle: oBundle.getText("assuranceFindingTotalCountStatusTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceFindingTotalCountTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idOpenFindingFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOpenFindingFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aOpenFindingFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sOpenFindingTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aOpenFindingFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aOpenFindingFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oOpenFindingTile.setBusy(true);
				this._getDataForOpenFindingTile().then(function(oData) {
					this._oOpenFindingTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oOpenFindingTile.addStyleClass("misAssActivityTile");
							this._oOpenFindingGraph.setWidth("36rem");
						} else {
							this._oOpenFindingTile.removeStyleClass("misAssActivityTile");
							this._oOpenFindingGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "OpenFinding",
							sTitle: oBundle.getText("assuranceOpenFindingTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/openFindingTileData"),
							oControl: this._oOpenFindingGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oOpenFindingTile.removeStyleClass("misAssActivityTile");
						this._oOpenFindingGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idOpenFindingTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/openFindingTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "OpenFinding",
								sTitle: oBundle.getText("assuranceOpenFindingTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/openFindingTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idFindingWithoutActionInternalFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aFindingWithoutActionInternalFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aFindingWithoutActionInternalFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sFindingWithoutActionInternalTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aFindingWithoutActionInternalFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aFindingWithoutActionInternalFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oFindingWithoutActionInternalTile.setBusy(true);
				this._getDataForFindingWithoutActionInternalTile().then(function(oData) {
					this._oFindingWithoutActionInternalTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oFindingWithoutActionInternalTile.addStyleClass("misAssActivityTile");
							this._oFindingWithoutActionInternalGraph.setWidth("36rem");
						} else {
							this._oFindingWithoutActionInternalTile.removeStyleClass("misAssActivityTile");
							this._oFindingWithoutActionInternalGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingWithoutActionInternal",
							sTitle: oBundle.getText("findingWAInternalActivitiesTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionInternalTileData"),
							oControl: this._oFindingWithoutActionInternalGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oFindingWithoutActionInternalTile.removeStyleClass("misAssActivityTile");
						this._oFindingWithoutActionInternalGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idFindingWithoutActionInternalTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionInternalTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "FindingWithoutActionInternal",
								sTitle: oBundle.getText("findingWAInternalActivitiesTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionInternalTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idFindingWithoutActionExternalFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aFindingWithoutActionExternalFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aFindingWithoutActionExternalFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sFindingWithoutActionExternalTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aFindingWithoutActionExternalFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aFindingWithoutActionExternalFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oFindingWithoutActionExternalTile.setBusy(true);
				this._getDataForFindingWithoutActionExternalTile().then(function(oData) {
					this._oFindingWithoutActionExternalTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oFindingWithoutActionExternalTile.addStyleClass("misAssActivityTile");
							this._oFindingWithoutActionExternalGraph.setWidth("36rem");
						} else {
							this._oFindingWithoutActionExternalTile.removeStyleClass("misAssActivityTile");
							this._oFindingWithoutActionExternalGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingWithoutActionExternal",
							sTitle: oBundle.getText("findingWAExternalActivitiesTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionExternalTileData"),
							oControl: this._oFindingWithoutActionExternalGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oFindingWithoutActionExternalTile.removeStyleClass("misAssActivityTile");
						this._oFindingWithoutActionExternalGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idFindingWithoutActionExternalTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionExternalTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "FindingWithoutActionExternal",
								sTitle: oBundle.getText("findingWAExternalActivitiesTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionExternalTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idNewFindingFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aNewFindingFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aNewFindingFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sNewFindingTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aNewFindingFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aNewFindingFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oNewFindingTile.setBusy(true);
				this._getDataForNewFindingTile().then(function(oData) {
					this._oNewFindingTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oNewFindingTile.addStyleClass("misAssActivityTile");
							this._oNewFindingGraph.setWidth("36rem");
						} else {
							this._oNewFindingTile.removeStyleClass("misAssActivityTile");
							this._oNewFindingGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "NewFinding",
							sTitle: oBundle.getText("newFindingsTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/newFindingTileData"),
							oControl: this._oNewFindingGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oNewFindingTile.removeStyleClass("misAssActivityTile");
						this._oNewFindingGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idNewFindingTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/newFindingTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "NewFinding",
								sTitle: oBundle.getText("newFindingsTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/newFindingTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idClosedFindingFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aClosedFindingFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aClosedFindingFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sClosedFindingTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aClosedFindingFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aClosedFindingFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oClosedFindingTile.setBusy(true);
				this._getDataForClosedFindingTile().then(function(oData) {
					this._oClosedFindingTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oClosedFindingTile.addStyleClass("misAssActivityTile");
							this._oClosedFindingGraph.setWidth("36rem");
						} else {
							this._oClosedFindingTile.removeStyleClass("misAssActivityTile");
							this._oClosedFindingGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "ClosedFinding",
							sTitle: oBundle.getText("closedFindingsTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/closedFindingTileData"),
							oControl: this._oClosedFindingGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oClosedFindingTile.removeStyleClass("misAssActivityTile");
						this._oClosedFindingGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idClosedFindingTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/closedFindingTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "ClosedFinding",
								sTitle: oBundle.getText("closedFindingsTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/closedFindingTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idAssuranceActionTotalCountFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aAssuranceActionTotalCountFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceActionTotalCountFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sAssuranceActionTotalCountTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aAssuranceActionTotalCountFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aAssuranceActionTotalCountFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oAssuranceActionTotalCountTile.setBusy(true);
				this._getDataForAssuranceActionTotalCountTile().then(function(oData) {
					this._oAssuranceActionTotalCountTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oAssuranceActionTotalCountTile.addStyleClass("misAssActivityTile");
							this._oAssuranceActionTotalCountGraph.setWidth("36rem");
						} else {
							this._oAssuranceActionTotalCountTile.removeStyleClass("misAssActivityTile");
							this._oAssuranceActionTotalCountGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "AssuranceActionTotalCount",
							sTitle: oBundle.getText("assuranceActionTotalCountTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActionTotalCountTileData"),
							oControl: this._oAssuranceActionTotalCountGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oAssuranceActionTotalCountTile.removeStyleClass("misAssActivityTile");
						this._oAssuranceActionTotalCountGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idAssuranceActionTotalCountTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActionTotalCountTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "AssuranceActionTotalCount",
								sTitle: oBundle.getText("assuranceActionTotalCountStatusTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActionTotalCountTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idFindingOverdueActionInternalFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aFindingOverdueActionInternalFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aFindingOverdueActionInternalFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sFindingOverdueActionInternalTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aFindingOverdueActionInternalFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aFindingOverdueActionInternalFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oFindingOverdueActionInternalTile.setBusy(true);
				this._getDataForFindingOverdueActionInternalTile().then(function(oData) {
					this._oFindingOverdueActionInternalTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oFindingOverdueActionInternalTile.addStyleClass("misAssActivityTile");
							this._oFindingOverdueActionInternalGraph.setWidth("36rem");
						} else {
							this._oFindingOverdueActionInternalTile.removeStyleClass("misAssActivityTile");
							this._oFindingOverdueActionInternalGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingOverdueActionInternal",
							sTitle: oBundle.getText("overdueActionFindingsInternalTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionInternalTileData"),
							oControl: this._oFindingOverdueActionInternalGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oFindingOverdueActionInternalTile.removeStyleClass("misAssActivityTile");
						this._oFindingOverdueActionInternalGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idFindingOverdueActionInternalTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionInternalTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "FindingOverdueActionInternal",
								sTitle: oBundle.getText("overdueActionFindingsInternalTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionInternalTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idFindingOverdueActionExternalFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aFindingOverdueActionExternalFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aFindingOverdueActionExternalFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sFindingOverdueActionExternalTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aFindingOverdueActionExternalFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aFindingOverdueActionExternalFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oFindingOverdueActionExternalTile.setBusy(true);
				this._getDataForFindingOverdueActionExternalTile().then(function(oData) {
					this._oFindingOverdueActionExternalTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oFindingOverdueActionExternalTile.addStyleClass("misAssActivityTile");
							this._oFindingOverdueActionExternalGraph.setWidth("36rem");
						} else {
							this._oFindingOverdueActionExternalTile.removeStyleClass("misAssActivityTile");
							this._oFindingOverdueActionExternalGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingOverdueActionExternal",
							sTitle: oBundle.getText("overdueActionFindingsExternalTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionExternalTileData"),
							oControl: this._oFindingOverdueActionExternalGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oFindingOverdueActionExternalTile.removeStyleClass("misAssActivityTile");
						this._oFindingOverdueActionExternalGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idFindingOverdueActionExternalTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionExternalTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "FindingOverdueActionExternal",
								sTitle: oBundle.getText("overdueActionFindingsExternalTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionExternalTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idFindingOpenActionFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aFindingOpenActionFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aFindingOpenActionFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sFindingOpenActionTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aFindingOpenActionFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aFindingOpenActionFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oFindingOpenActionTile.setBusy(true);
				this._getDataForFindingOpenActionTile().then(function(oData) {
					this._oFindingOpenActionTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oFindingOpenActionTile.addStyleClass("misAssActivityTile");
							this._oFindingOpenActionGraph.setWidth("36rem");
						} else {
							this._oFindingOpenActionTile.removeStyleClass("misAssActivityTile");
							this._oFindingOpenActionGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingOpenAction",
							sTitle: oBundle.getText("openActionsFromFindingsTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOpenActionTileData"),
							oControl: this._oFindingOpenActionGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oFindingOpenActionTile.removeStyleClass("misAssActivityTile");
						this._oFindingOpenActionGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idFindingOpenActionTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOpenActionTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "FindingOpenAction",
								sTitle: oBundle.getText("openActionsFromFindingsTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOpenActionTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idFindingClosedActionFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aFindingClosedActionFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aFindingClosedActionFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sFindingClosedActionTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aFindingClosedActionFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aFindingClosedActionFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oFindingClosedActionTile.setBusy(true);
				this._getDataForFindingClosedActionTile().then(function(oData) {
					this._oFindingClosedActionTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oFindingClosedActionTile.addStyleClass("misAssActivityTile");
							this._oFindingClosedActionGraph.setWidth("36rem");
						} else {
							this._oFindingClosedActionTile.removeStyleClass("misAssActivityTile");
							this._oFindingClosedActionGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingClosedAction",
							sTitle: oBundle.getText("closedActionsFromFindingsTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingClosedActionTileData"),
							oControl: this._oFindingClosedActionGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oFindingClosedActionTile.removeStyleClass("misAssActivityTile");
						this._oFindingClosedActionGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idFindingClosedActionTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingClosedActionTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
								sType: "FindingClosedAction",
								sTitle: oBundle.getText("closedActionsFromFindingsTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/findingClosedActionTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
					}
				}.bind(this));
				break;
			case "idAssuranceFindingClosureFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aAssuranceFindingClosureFilters");
				this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceFindingClosureFilters", oFilterSelected);
				this.getModel("assuranceLiveReportModel").setProperty("/sAssuranceFindingClosureTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("assuranceLiveReportModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("assuranceLiveReportModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aAssuranceFindingClosureFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aAssuranceFindingClosureFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oAssuranceFindingClosureTile.setBusy(true);
				this._getDataForAssuranceFindingClosureTile().then(function(oData) {
					this._oAssuranceFindingClosureTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oAssuranceFindingClosureTile.addStyleClass("misAssActivityTile");
							this._oAssuranceFindingClosureGraph.setWidth("36rem");
						} else {
							this._oAssuranceFindingClosureTile.removeStyleClass("misAssActivityTile");
							this._oAssuranceFindingClosureGraph.setWidth("18rem");
						}
						ChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
							sType: "AssuranceFindingClosure",
							sTitle: oBundle.getText("AssuranceActivityAndFindingsClosureTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/AssuranceFindingClosureTileData"),
							oControl: this._oAssuranceFindingClosureGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oAssuranceFindingClosureTile.removeStyleClass("misAssActivityTile");
						this._oAssuranceFindingClosureGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idAssuranceFindingClosureTile",
							aData: this.getModel("assuranceLiveReportModel").getProperty("/AssuranceFindingClosureTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
								sType: "AssuranceFindingClosure",
								sTitle: oBundle.getText("AssuranceActivityAndFindingsClosureTileTitle"),
								aData: this.getModel("assuranceLiveReportModel").getProperty("/AssuranceFindingClosureTileData"),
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
			this._oDialog.getCustomHeader().getContentRight()[0].removeStyleClass(this.getModel("assuranceLiveReportModel").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconColorProp) === "0" ? "misTileFilterApplied" : "misChartViewExpandButton");
			this._oDialog.getCustomHeader().getContentRight()[0].addStyleClass(this.getModel("assuranceLiveReportModel").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconColorProp) === "1" ? "misTileFilterApplied" : "misChartViewExpandButton");
			this._oDialog.getCustomHeader().getContentRight()[0].setIcon(this.getModel("assuranceLiveReportModel").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconProp) === "0" ? "sap-icon://filter" : "sap-icon://add-filter");
		}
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

	Reports.prototype._calculateFilter = function(oAdditionalFilter, oTileFilter) {
		if (oTileFilter) {
			for (let i in oAdditionalFilter) {
				if (i === "Status/ID") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "Status/ID").map(filterItem => filterItem.getProperty("key")
						.toString());
				}
				if (i === "Status") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "Status").map(filterItem => filterItem.getProperty("key")
						.toString());
				}
				if (i === "WithoutFinding") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "WithoutFinding").map(filterItem => filterItem.getProperty(
							"key")
						.toString());
				}
				if (i === "ChangedAt") {
					let oChangedAtFilter = oTileFilter.find(item => item.getCustomData()[0].getKey() === "ChangedAt");
					oAdditionalFilter[i] = oChangedAtFilter ? oChangedAtFilter.getProperty("key").toString() : "";
				} else if (i === "AssuranceClassification/Classification") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "AssuranceClassification/Classification").map(filterItem =>
						filterItem.getProperty("key")
						.toString());

				} else if (i === "FindingFilter/FindingClassification") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "FindingFilter/FindingClassification").map(filterItem =>
						filterItem.getProperty("key")
						.toString());
				} else if (i === "Classification") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "Classification").map(filterItem => filterItem.getProperty(
							"key")
						.toString());
				} else if (i === "FilterRiskCategoryID") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "FilterRiskCategoryID").map(filterItem => "(" + filterItem
						.getProperty("key").toString() + "." + filterItem.getProperty("text").toString() + ")");
				} else if (i === "FindingFilter/FindingRiskCategory") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "FindingFilter/FindingRiskCategory").map(filterItem =>
						"(" + filterItem.getProperty("key").toString() + "." + filterItem.getProperty("text").toString() + ")");
				} else if (i === "RiskCategory") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "RiskCategory").map(filterItem => "(" + filterItem
						.getProperty("key").toString() + "." + filterItem.getProperty("text").toString() + ")");
				} else if (i === "ActivityInfo/ActivityTypeIDFilter") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "ActivityInfo/ActivityTypeIDFilter").map(filterItem =>
						filterItem.getProperty("key")
						.toString());
				} else if (i === "ActivityFilter/ActivityType/ID") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "ActivityFilter/ActivityType/ID").map(filterItem =>
						filterItem.getProperty("key"));
				} else if (i === "ActivityType/ID") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "ActivityType/ID").map(filterItem => filterItem
						.getProperty(
							"key")
						.toString());
				} else if (i === "ActivityType") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "ActivityType").map(filterItem => filterItem
						.getProperty(
							"key")
						.toString());
				} else if (i === "ActivityFilterFunctionAreaID") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "ActivityFilterFunctionAreaID").map(filterItem => filterItem
						.getProperty(
							"text")
						.toString());
				} else if (i === "FindingFilterFunctionAreaID") {
					oAdditionalFilter[i] = oTileFilter.filter(item => item.getCustomData()[0].getKey() === "FindingFilterFunctionAreaID").map(filterItem => filterItem
						.getProperty(
							"text")
						.toString());
				} else if (i.includes("Notification")) {
					let oNotificationFilter = oTileFilter.find(item => item.getCustomData()[0].getKey() === i);
					oAdditionalFilter[i] = oNotificationFilter ? oNotificationFilter.getProperty("key").toString() : "";
				}
			}
		};
		return oAdditionalFilter;
	};

	Reports.prototype.onPressExcludeSharing = function(oEvent) {
		this.getModel("assuranceLiveReportModel").setProperty("/bExcludeSharingBtnPressed", oEvent.getSource().getPressed());
		this._refreshOverview();

	};

	Reports.prototype._getDataForAssuranceActivityTotalCountTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let appliedTileFilters = this.createFilters(this._calculateFilter({
				"Status/ID": [],
				"FilterRiskCategoryID": [],
				"ActivityType/ID": [],
				"ActivityFilterFunctionAreaID": [],
				"WithoutFinding": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActivityTotalCountFilters")));
			let commonFilters = this.createFilters(this.commonFilters);
			let oTileSpecificConstantFilters = this.createFilters({
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTIVITY_TOTAL_COUNT
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read("/A2ALiveAssuranceReportSet(ObjectType='AC',MISSolutionID='A2A',PeriodID='" + this.sPeriodID +
				"',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(oTileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportActivityTotal",
					urlParameters: {
						"$expand": "StatusLiveAssuranceReport/Status,StatusLiveAssuranceReport/OrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.StatusLiveAssuranceReport.results.length > 0) {
							oData.StatusLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Status.results.forEach(function(innerChild) {
									child[innerChild.A2AStatusName] = innerChild.A2AStatusCount;
								});
								if (child.TileType === constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTIVITY_TOTAL_COUNT) {
									child.TileTitle = oBundle.getText("assuranceActivityStatusTileTitle").replace(/[\d.]/g, '');
								}
							}.bind(this));
						}
						this.getModel("assuranceLiveReportModel").setProperty("/assuranceActivityTotalCountTileData", iCount === 0 ? [] : oData
							.StatusLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActivityTotalCountTileHasData", !(iCount === 0));

						fnResolve(iCount === 0 ? [] : oData.StatusLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadAssuranceActivityTotalCountTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oAssuranceActivityTotalCountTile.setBusy(true);
		this._getDataForAssuranceActivityTotalCountTile().then(function(oData) {
			this._oAssuranceActivityTotalCountTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oAssuranceActivityTotalCountTile.addStyleClass("misAssActivityTile");
					this._oAssuranceActivityTotalCountGraph.setWidth("36rem");
				} else {
					this._oAssuranceActivityTotalCountTile.removeStyleClass("misAssActivityTile");
					this._oAssuranceActivityTotalCountGraph.setWidth("18rem");
				}
				ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
					sType: "AssuranceActivityTotalCount",
					sTitle: oBundle.getText("assuranceActivityTotalCountTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTotalCountTileData"),
					oControl: this._oAssuranceActivityTotalCountGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oAssuranceActivityTotalCountTile.removeStyleClass("misAssActivityTile");
				this._oAssuranceActivityTotalCountGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForAssuranceActivityTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let appliedTileFilters = this.createFilters(this._calculateFilter({
				"Status/ID": [],
				"FilterRiskCategoryID": [],
				"ActivityType/ID": [],
				"ActivityFilterFunctionAreaID": [],
				"WithoutFinding": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActivityFilters")));
			let commonFilters = this.createFilters(this.commonFilters);
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read("/A2ALiveAssuranceReportSet(ObjectType='AC',MISSolutionID='A2A',PeriodID='" + this.sPeriodID +
				"',OrgID='" + this
				.getOrgUnitID() + "')", {
					filters: commonFilters.concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportActivityStatus",
					urlParameters: {
						"$expand": "StatusLiveAssuranceReport/Status"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.StatusLiveAssuranceReport.results.length > 0) {
							oData.StatusLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Status.results.forEach(function(innerChild) {
									child[innerChild.A2AStatusName] = innerChild.A2AStatusCount;
								});
							}.bind(this));
						}
						this.getModel("assuranceLiveReportModel").setProperty("/assuranceActivityTileData", iCount === 0 ? [] : oData
							.StatusLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActivityTileHasData", !(iCount === 0));

						fnResolve(iCount === 0 ? [] : oData.StatusLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadAssuranceActivityTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oAssuranceActivityTile.setBusy(true);
		this._getDataForAssuranceActivityTile().then(function(oData) {
			this._oAssuranceActivityTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oAssuranceActivityTile.addStyleClass("misAssActivityTile");
					this._oAssuranceActivityGraph.setWidth("36rem");
				} else {
					this._oAssuranceActivityTile.removeStyleClass("misAssActivityTile");
					this._oAssuranceActivityGraph.setWidth("18rem");
				}
				ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
					sType: "AssuranceActivity",
					sTitle: oBundle.getText("assuranceActivityStatusTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTileData"),
					oControl: this._oAssuranceActivityGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oAssuranceActivityTile.removeStyleClass("misAssActivityTile");
				this._oAssuranceActivityGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForAssuranceFindingTotalCountTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let appliedTileFilters = this.createFilters(this._calculateFilter({
				"AssuranceClassification/Classification": [],
				"FilterRiskCategoryID": [],
				"ActivityInfo/ActivityTypeIDFilter": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceFindingTotalCountFilters")));
			let commonFilters = this.createFilters(this.commonFilters);
			let oTileSpecificConstantFilters = this.createFilters({
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_FINDING_TOTAL_COUNT
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read("/A2ALiveAssuranceReportSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='" + this.sPeriodID +
				"',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(oTileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportFindingTotal",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification,ClassificatLiveAssuranceReport/OrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName;
									child[classificationType] = innerChild.ClassificationCount;
									switch (child.TileType) {
										case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OPEN_FINDING:
											child.TileTitle = oBundle.getText("assuranceOpenFindingAxisTitle");
											break;
										case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_INTERNAL:
											child.TileTitle = oBundle.getText("findingWAInternalActivitiesAxisTitle");
											break;
										case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_EXTERNAL:
											child.TileTitle = oBundle.getText("findingWAExternalActivitiesAxisTitle");
											break;
										case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS:
											child.TileTitle = oBundle.getText("newFindingsAxisTitle");
											break;
										case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.CLOSED_FINDINGS:
											child.TileTitle = oBundle.getText("closedFindingsAxisTitle");
											break;
										default:
											break;
									}
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/assuranceFindingTotalCountTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceFindingTotalCountTileHasData", !(iCount === 0));

						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadAssuranceFindingTotalCountTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oAssuranceFindingTotalCountTile.setBusy(true);
		this._getDataForAssuranceFindingTotalCountTile().then(function(oData) {
			this._oAssuranceFindingTotalCountTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oAssuranceFindingTotalCountTile.addStyleClass("misAssActivityTile");
					this._oAssuranceFindingTotalCountGraph.setWidth("36rem");
				} else {
					this._oAssuranceFindingTotalCountTile.removeStyleClass("misAssActivityTile");
					this._oAssuranceFindingTotalCountGraph.setWidth("18rem");
				}
				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "AssuranceFindingTotalCount",
					sTitle: oBundle.getText("assuranceFindingTotalCountTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceFindingTotalCountTileData"),
					oControl: this._oAssuranceFindingTotalCountGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oAssuranceFindingTotalCountTile.removeStyleClass("misAssActivityTile");
				this._oAssuranceFindingTotalCountGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOpenFindingTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"AssuranceClassification/Classification": [],
					"FilterRiskCategoryID": [],
					"ActivityInfo/ActivityTypeIDFilter": [],
					"FindingFilterFunctionAreaID": [],
					"ChangedAt": ""
				}, this.getModel("assuranceLiveReportModel").getProperty("/aOpenFindingFilters")));
			let tileSpecificConstantFilters = this.createFilters({
				"Status/ID": ["WAIT", "STARTED"]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveAssuranceReportSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(tileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportOpenFinding",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName.charAt(0).toUpperCase() + innerChild
										.ClassificationName.slice(1).toLowerCase();
									child[classificationType] = innerChild.ClassificationCount;
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/openFindingTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bOpenFindingTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadOpenFindingTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oOpenFindingTile.setBusy(true);
		this._getDataForOpenFindingTile().then(function(oData) {
			this._oOpenFindingTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oOpenFindingTile.addStyleClass("misAssActivityTile");
					this._oOpenFindingGraph.setWidth("36rem");
				} else {
					this._oOpenFindingTile.removeStyleClass("misAssActivityTile");
					this._oOpenFindingGraph.setWidth("18rem");
				}
				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "OpenFinding",
					sTitle: oBundle.getText("assuranceOpenFindingTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/openFindingTileData"),
					oControl: this._oOpenFindingGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oOpenFindingTile.removeStyleClass("misAssActivityTile");
				this._oOpenFindingGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForFindingWithoutActionInternalTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"AssuranceClassification/Classification": [],
					"FilterRiskCategoryID": [],
					"ActivityInfo/ActivityTypeIDFilter": [],
					"FindingFilterFunctionAreaID": [],
					"ChangedAt": ""
				}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingWithoutActionInternalFilters")));

			let tileSpecificConstantFilters = this.createFilters({
				"Status/ID": ["WAIT", "STARTED"],
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_INTERNAL,
				"NotificationProperties/IsWithoutAction": "true"
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveAssuranceReportSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(tileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportFindingWithoutActionInternal",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName.charAt(0).toUpperCase() + innerChild
										.ClassificationName.slice(1).toLowerCase();
									child[classificationType] = innerChild.ClassificationCount;
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/findingWithoutActionInternalTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bFindingWithoutActionInternalTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadFindingWithoutActionInternalTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oFindingWithoutActionInternalTile.setBusy(true);
		this._getDataForFindingWithoutActionInternalTile().then(function(oData) {
			this._oFindingWithoutActionInternalTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oFindingWithoutActionInternalTile.addStyleClass("misAssActivityTile");
					this._oFindingWithoutActionInternalGraph.setWidth("36rem");
				} else {
					this._oFindingWithoutActionInternalTile.removeStyleClass("misAssActivityTile");
					this._oFindingWithoutActionInternalGraph.setWidth("18rem");
				}

				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "FindingWithoutActionInternal",
					sTitle: oBundle.getText("findingWAInternalActivitiesTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionInternalTileData"),
					oControl: this._oFindingWithoutActionInternalGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oFindingWithoutActionInternalTile.removeStyleClass("misAssActivityTile");
				this._oFindingWithoutActionInternalGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForFindingWithoutActionExternalTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"AssuranceClassification/Classification": [],
					"FilterRiskCategoryID": [],
					"ActivityInfo/ActivityTypeIDFilter": [],
					"FindingFilterFunctionAreaID": [],
					"ChangedAt": ""
				}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingWithoutActionExternalFilters")));

			let tileSpecificConstantFilters = this.createFilters({
				"Status/ID": ["WAIT", "STARTED"],
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_EXTERNAL,
				"NotificationProperties/IsWithoutAction": "true"
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveAssuranceReportSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(tileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportFindingWithoutActionExternal",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName.charAt(0).toUpperCase() + innerChild
										.ClassificationName.slice(1).toLowerCase();
									child[classificationType] = innerChild.ClassificationCount;
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/findingWithoutActionExternalTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bFindingWithoutActionExternalTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadFindingWithoutActionExternalTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oFindingWithoutActionExternalTile.setBusy(true);
		this._getDataForFindingWithoutActionExternalTile().then(function(oData) {
			this._oFindingWithoutActionExternalTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oFindingWithoutActionExternalTile.addStyleClass("misAssActivityTile");
					this._oFindingWithoutActionExternalGraph.setWidth("36rem");
				} else {
					this._oFindingWithoutActionExternalTile.removeStyleClass("misAssActivityTile");
					this._oFindingWithoutActionExternalGraph.setWidth("18rem");
				}

				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "FindingWithoutActionExternal",
					sTitle: oBundle.getText("findingWAExternalActivitiesTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionExternalTileData"),
					oControl: this._oFindingWithoutActionExternalGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oFindingWithoutActionExternalTile.removeStyleClass("misAssActivityTile");
				this._oFindingWithoutActionExternalGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForNewFindingTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"AssuranceClassification/Classification": [],
					"FilterRiskCategoryID": [],
					"ActivityInfo/ActivityTypeIDFilter": [],
					"FindingFilterFunctionAreaID": [],
					"ChangedAt": ""
				}, this.getModel("assuranceLiveReportModel").getProperty("/aNewFindingFilters")));

			let tileSpecificConstantFilters = this.createFilters({
				"Status/ID": ["WAIT", "STARTED"],
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS,
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveAssuranceReportSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(tileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportNewFinding",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName.charAt(0).toUpperCase() + innerChild
										.ClassificationName.slice(1).toLowerCase();
									child[classificationType] = innerChild.ClassificationCount;
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/newFindingTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bNewFindingTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadNewFindingTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oNewFindingTile.setBusy(true);
		this._getDataForNewFindingTile().then(function(oData) {
			this._oNewFindingTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oNewFindingTile.addStyleClass("misAssActivityTile");
					this._oNewFindingGraph.setWidth("36rem");
				} else {
					this._oNewFindingTile.removeStyleClass("misAssActivityTile");
					this._oNewFindingGraph.setWidth("18rem");
				}

				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "NewFinding",
					sTitle: oBundle.getText("newFindingsTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/newFindingTileData"),
					oControl: this._oNewFindingGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oNewFindingTile.removeStyleClass("misAssActivityTile");
				this._oNewFindingGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForClosedFindingTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"AssuranceClassification/Classification": [],
					"FilterRiskCategoryID": [],
					"ActivityInfo/ActivityTypeIDFilter": [],
					"FindingFilterFunctionAreaID": [],
					"ChangedAt": ""
				}, this.getModel("assuranceLiveReportModel").getProperty("/aClosedFindingFilters")));

			let tileSpecificConstantFilters = this.createFilters({
				"Status/ID": ["CLOSED"]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveAssuranceReportSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this
				.getOrgUnitID() + "')", {
					filters: commonFilters.concat(tileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportClosedFinding",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName.charAt(0).toUpperCase() + innerChild
										.ClassificationName.slice(1).toLowerCase();
									child[classificationType] = innerChild.ClassificationCount;
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/closedFindingTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bClosedFindingTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadClosedFindingTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oClosedFindingTile.setBusy(true);
		this._getDataForClosedFindingTile().then(function(oData) {
			this._oClosedFindingTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oClosedFindingTile.addStyleClass("misAssActivityTile");
					this._oClosedFindingGraph.setWidth("36rem");
				} else {
					this._oClosedFindingTile.removeStyleClass("misAssActivityTile");
					this._oClosedFindingGraph.setWidth("18rem");
				}
				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "ClosedFinding",
					sTitle: oBundle.getText("closedFindingsTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/closedFindingTileData"),
					oControl: this._oClosedFindingGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oClosedFindingTile.removeStyleClass("misAssActivityTile");
				this._oClosedFindingGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForAssuranceActionTotalCountTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let appliedTileFilters = this.createFilters(this._calculateFilter({
				"Status/ID": [],
				"FindingFilter/FindingClassification": [],
				"FindingFilter/FindingRiskCategory": [],
				"ActivityFilter/ActivityType/ID": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActionTotalCountFilters")));
			let commonFilters = this.createFilters(this.commonFilters);
			let oTileSpecificConstantFilters = this.createFilters({
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTION_TOTAL_COUNT
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read("/A2ALiveAssuranceReportSet(ObjectType='A',MISSolutionID='A2A',PeriodID='" + this.sPeriodID +
				"',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(oTileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportActionTotal",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification,ClassificatLiveAssuranceReport/OrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName;
									child[classificationType] = innerChild.ClassificationCount;
									switch (child.TileType) {
										case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_INTERNAL:
											child.TileTitle = oBundle.getText("overdueActionFindingsInternalAxisTitle");
											break;
										case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_EXTERNAL:
											child.TileTitle = oBundle.getText("overdueActionFindingsExternalAxisTitle");
											break;
										case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OPEN_ACTIONS_FINDINGS:
											child.TileTitle = oBundle.getText("openActionsFromFindingsAxisTitle");
											break;
										case constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTION_TOTAL_COUNT:
											child.TileTitle = oBundle.getText("closedActionsFromFindingsAxisTitle");
											break;
										default:
											break;
									}
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/assuranceActionTotalCountTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActionTotalCountTileHasData", !(iCount === 0));

						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadAssuranceActionTotalCountTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oAssuranceActionTotalCountTile.setBusy(true);
		this._getDataForAssuranceActionTotalCountTile().then(function(oData) {
			this._oAssuranceActionTotalCountTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oAssuranceActionTotalCountTile.addStyleClass("misAssActivityTile");
					this._oAssuranceActionTotalCountGraph.setWidth("36rem");
				} else {
					this._oAssuranceActionTotalCountTile.removeStyleClass("misAssActivityTile");
					this._oAssuranceActionTotalCountGraph.setWidth("18rem");
				}
				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "AssuranceActionTotalCount",
					sTitle: oBundle.getText("assuranceActionTotalCountTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActionTotalCountTileData"),
					oControl: this._oAssuranceActionTotalCountGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oAssuranceActionTotalCountTile.removeStyleClass("misAssActivityTile");
				this._oAssuranceActionTotalCountGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForFindingOverdueActionInternalTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"Status/ID": [],
					"FindingFilter/FindingClassification": [],
					"FindingFilter/FindingRiskCategory": [],
					"ActivityFilter/ActivityType/ID": [],
					"FindingFilterFunctionAreaID": [],
					"ChangedAt": ""
				}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingOverdueActionInternalFilters")));

			let tileSpecificConstantFilters = this.createFilters({
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_INTERNAL,
				"NotificationProperties/IsOverdue": "true"
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveAssuranceReportSet(ObjectType='A',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(tileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportFindingOverdueActionInternal",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName.charAt(0).toUpperCase() + innerChild
										.ClassificationName.slice(1).toLowerCase();
									child[classificationType] = innerChild.ClassificationCount;
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/findingOverdueActionInternalTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bFindingOverdueActionInternalTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadFindingOverdueActionInternalTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oFindingOverdueActionInternalTile.setBusy(true);
		this._getDataForFindingOverdueActionInternalTile().then(function(oData) {
			this._oFindingOverdueActionInternalTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oFindingOverdueActionInternalTile.addStyleClass("misAssActivityTile");
					this._oFindingOverdueActionInternalGraph.setWidth("36rem");
				} else {
					this._oFindingOverdueActionInternalTile.removeStyleClass("misAssActivityTile");
					this._oFindingOverdueActionInternalGraph.setWidth("18rem");
				}
				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "FindingOverdueActionInternal",
					sTitle: oBundle.getText("overdueActionFindingsInternalTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionInternalTileData"),
					oControl: this._oFindingOverdueActionInternalGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oFindingOverdueActionInternalTile.removeStyleClass("misAssActivityTile");
				this._oFindingOverdueActionInternalGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForFindingOverdueActionExternalTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"Status/ID": [],
					"FindingFilter/FindingClassification": [],
					"FindingFilter/FindingRiskCategory": [],
					"ActivityFilter/ActivityType/ID": [],
					"FindingFilterFunctionAreaID": [],
					"ChangedAt": ""
				}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingOverdueActionExternalFilters")));

			let tileSpecificConstantFilters = this.createFilters({
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_EXTERNAL,
				"NotificationProperties/IsOverdue": "true"
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveAssuranceReportSet(ObjectType='A',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(tileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportFindingOverdueActionExternal",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName.charAt(0).toUpperCase() + innerChild
										.ClassificationName.slice(1).toLowerCase();
									child[classificationType] = innerChild.ClassificationCount;
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/findingOverdueActionExternalTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bFindingOverdueActionExternalTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadFindingOverdueActionExternalTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oFindingOverdueActionExternalTile.setBusy(true);
		this._getDataForFindingOverdueActionExternalTile().then(function(oData) {
			this._oFindingOverdueActionExternalTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oFindingOverdueActionExternalTile.addStyleClass("misAssActivityTile");
					this._oFindingOverdueActionExternalGraph.setWidth("36rem");
				} else {
					this._oFindingOverdueActionExternalTile.removeStyleClass("misAssActivityTile");
					this._oFindingOverdueActionExternalGraph.setWidth("18rem");
				}
				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "FindingOverdueActionExternal",
					sTitle: oBundle.getText("overdueActionFindingsExternalTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionExternalTileData"),
					oControl: this._oFindingOverdueActionExternalGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oFindingOverdueActionExternalTile.removeStyleClass("misAssActivityTile");
				this._oFindingOverdueActionExternalGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForFindingOpenActionTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"Status/ID": [],
					"FindingFilter/FindingClassification": [],
					"FindingFilter/FindingRiskCategory": [],
					"ActivityFilter/ActivityType/ID": [],
					"FindingFilterFunctionAreaID": [],
					"ChangedAt": ""
				}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingOpenActionFilters")));
			let aAppliedNotificationFilters = this._calculateFilter({
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsSoon": "",
				"NotificationProperties/IsToday": "",
				"NotificationProperties/IsOvrdue": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
			}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingOpenActionFilters"));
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
			let tileSpecificConstantFilters = this.createFilters({
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OPEN_ACTIONS_FINDINGS
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveAssuranceReportSet(ObjectType='A',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(tileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportFindingOpenAction",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName.charAt(0).toUpperCase() + innerChild
										.ClassificationName.slice(1).toLowerCase();
									child[classificationType] = innerChild.ClassificationCount;
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/findingOpenActionTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bFindingOpenActionTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadFindingOpenActionTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oFindingOpenActionTile.setBusy(true);
		this._getDataForFindingOpenActionTile().then(function(oData) {
			this._oFindingOpenActionTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oFindingOpenActionTile.addStyleClass("misAssActivityTile");
					this._oFindingOpenActionGraph.setWidth("36rem");
				} else {
					this._oFindingOpenActionTile.removeStyleClass("misAssActivityTile");
					this._oFindingOpenActionGraph.setWidth("18rem");
				}
				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "FindingOpenAction",
					sTitle: oBundle.getText("openActionsFromFindingsTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOpenActionTileData"),
					oControl: this._oFindingOpenActionGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oFindingOpenActionTile.removeStyleClass("misAssActivityTile");
				this._oFindingOpenActionGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForFindingClosedActionTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"FindingFilter/FindingClassification": [],
					"FindingFilter/FindingRiskCategory": [],
					"ActivityFilter/ActivityType/ID": [],
					"FindingFilterFunctionAreaID": [],
					"ChangedAt": ""
				}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingClosedActionFilters")));

			let tileSpecificConstantFilters = this.createFilters({
				"Status/ID": [constants.ACTION_STATUS.CLOSED]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveAssuranceReportSet(ObjectType='A',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(tileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportFindingClosedAction",
					urlParameters: {
						"$expand": "ClassificatLiveAssuranceReport/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.ClassificatLiveAssuranceReport.results.length > 0) {
							oData.ClassificatLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.Classification.results.forEach(function(innerChild) {
									let classificationType = innerChild.ClassificationName.charAt(0).toUpperCase() + innerChild
										.ClassificationName.slice(1).toLowerCase();
									child[classificationType] = innerChild.ClassificationCount;
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/findingClosedActionTileData", iCount === 0 ? [] : oData
							.ClassificatLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bFindingClosedActionTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.ClassificatLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadFindingClosedActionTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oFindingClosedActionTile.setBusy(true);
		this._getDataForFindingClosedActionTile().then(function(oData) {
			this._oFindingClosedActionTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oFindingClosedActionTile.addStyleClass("misAssActivityTile");
					this._oFindingClosedActionGraph.setWidth("36rem");
				} else {
					this._oFindingClosedActionTile.removeStyleClass("misAssActivityTile");
					this._oFindingClosedActionGraph.setWidth("18rem");
				}

				ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
					sType: "FindingClosedAction",
					sTitle: oBundle.getText("closedActionsFromFindingsTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/findingClosedActionTileData"),
					oControl: this._oFindingClosedActionGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oFindingClosedActionTile.removeStyleClass("misAssActivityTile");
				this._oFindingClosedActionGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForAssuranceFindingClosureTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"FilterRiskCategoryID": [],
					"ActivityInfo/ActivityTypeIDFilter": [],
					"ActivityFilterFunctionAreaID": [],
					"FindingFilterFunctionAreaID": [],
					"ChangedAt": ""
				}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceFindingClosureFilters")));

			let tileSpecificConstantFilters = this.createFilters({
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTIVITY_AND_FINDING_CLOSURE,
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ALiveAssuranceReportSet(ObjectType='AC',MISSolutionID='A2A',PeriodID='" + this.sPeriodID + "',OrgID='" + this.getOrgUnitID() + "')", {
					filters: commonFilters.concat(tileSpecificConstantFilters).concat(appliedTileFilters),
					batchGroupId: "assuranceLiveReportAssuranceFindingClosure",
					urlParameters: {
						"$expand": "AssuClosureLiveAssuranceReport/AssuranceClosure"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.AssuClosureLiveAssuranceReport.results.length > 0) {
							oData.AssuClosureLiveAssuranceReport.results.forEach(function(child) {
								iCount = iCount + child.TotalCount;
								child.AssuranceClosure.results.forEach(function(innerChild) {
									let sName = innerChild.Name === "Activity" ? "Assurance Activities ready for closure" :
										"Assurance Findings ready for closure";
									child[sName] = innerChild.Count;
								});
							});
						}
						this.getModel("assuranceLiveReportModel").setProperty("/AssuranceFindingClosureTileData", iCount === 0 ? [] : oData
							.AssuClosureLiveAssuranceReport);
						this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceFindingClosureTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.AssuClosureLiveAssuranceReport);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	Reports.prototype._loadAssuranceFindingClosureTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oAssuranceFindingClosureTile.setBusy(true);
		this._getDataForAssuranceFindingClosureTile().then(function(oData) {
			this._oAssuranceFindingClosureTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oAssuranceFindingClosureTile.addStyleClass("misAssActivityTile");
					this._oAssuranceFindingClosureGraph.setWidth("36rem");
				} else {
					this._oAssuranceFindingClosureTile.removeStyleClass("misAssActivityTile");
					this._oAssuranceFindingClosureGraph.setWidth("18rem");
				}

				ChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
					sType: "AssuranceFindingClosure",
					sTitle: oBundle.getText("AssuranceActivityAndFindingsClosureTileTitle"),
					aData: this.getModel("assuranceLiveReportModel").getProperty("/AssuranceFindingClosureTileData"),
					oControl: this._oAssuranceFindingClosureGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oAssuranceFindingClosureTile.removeStyleClass("misAssActivityTile");
				this._oAssuranceFindingClosureGraph.setWidth("18rem");
			}
		}.bind(this));
	};


	Reports.prototype.onPressExcludeSharing = function(oEvent) {
		this.getModel("assuranceLiveReportModel").setProperty("/bExcludeSharingBtnPressed", oEvent.getSource().getPressed());
		this._refreshOverview();

	};



	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	Reports.prototype._generateAllFilters = function(filterItems, sExistingFilterProp) {
		let aModifiedFilters = [];
		if (filterItems.length > 0) {
			filterItems.forEach(function(innerItem) {
				/* eslint-disable no-duplicate-case */
				switch (innerItem.getCustomData()[0].getKey()) {
					case "RiskCategory":
					case "FilterRiskCategoryID":
					case "FindingFilter/FindingRiskCategory":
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
							let oRiskCatFilters = this.getModel("assuranceLiveReportModel").getProperty("/" + sExistingFilterProp).filter(item => item
								.getCustomData()[0].getKey() === innerItem.getCustomData()[0].getKey());
							oRiskCatFilters.forEach(function(filter) {
								aModifiedFilters.push(filter);
							}.bind(this));
						}
						break;
					case "FindingFilterFunctionAreaID":
					case "ActivityFilterFunctionAreaID":
						let aFASelectedItems = innerItem.getCustomControl().getSelectedItems();
						if (innerItem.getCustomControl()._eventHandledByControl) {
							aFASelectedItems.forEach(function(oLevelListItem) {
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
							let oFAFilters = this.getModel("assuranceLiveReportModel").getProperty("/" + sExistingFilterProp).filter(item => item
								.getCustomData()[0].getKey() === innerItem.getCustomData()[0].getKey());
							oFAFilters.forEach(function(filter) {
								aModifiedFilters.push(filter);
							}.bind(this));
						}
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
					case "Status":
					case "WithoutFinding":
					case "ActivityType":
					case "RiskCategory":
					case "Classification":
					case "Status/ID":
					case "ActivityType/ID":
					case "AssuranceClassification/Classification":
					case "FilterRiskCategoryID":
					case "ActivityInfo/ActivityTypeIDFilter":
					case "FindingFilter/FindingClassification":
					case "FindingFilter/FindingRiskCategory":
					case "ActivityFilter/ActivityType/ID":
					case "NotificationProperties/IsNew":
					case "NotificationProperties/IsSoon":
					case "NotificationProperties/IsToday":
					case "NotificationProperties/IsOvrdue":
					case "NotificationProperties/IsChanged":
					case "NotificationProperties/IsWithoutAction":
						aModifiedFilters.push(innerItem);
						break;
					default:
						break;
				}
				/* eslint-enable no-duplicate-case */
			}.bind(this));
		}
		return aModifiedFilters;
	};

	Reports.prototype._getFiltersForGetLink = function() {
		let oFilters = {
			sGlobalFilterString: this.sGlobalFilterString,
			sAssuranceActivityTotalCountTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceActivityTotalCountTileFilterTooltip"),
			sAssuranceActivityTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceActivityTileFilterTooltip"),
			sAssuranceFindingTotalCountTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceFindingTotalCountTileFilterTooltip"),
			sOpenFindingTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty("/sOpenFindingTileFilterTooltip"),
			sFindingWithoutActionInternalTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty(
				"/sFindingWithoutActionInternalTileFilterTooltip"),
			sFindingWithoutActionExternalTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty(
				"/sFindingWithoutActionExternalTileFilterTooltip"),
			sNewFindingTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty("/sNewFindingTileFilterTooltip"),
			sClosedFindingTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty("/sClosedFindingTileFilterTooltip"),
			sAssuranceActionTotalCountTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceActionTotalCountTileFilterTooltip"),
			sFindingOverdueActionInternalTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty(
				"/sFindingOverdueActionInternalTileFilterTooltip"),
			sFindingOverdueActionExternalTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty(
				"/sFindingOverdueActionExternalTileFilterTooltip"),
			sFindingOpenActionTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty("/sFindingOpenActionTileFilterTooltip"),
			sFindingClosedActionTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty("/sFindingClosedActionTileFilterTooltip"),
			AssuranceFindingClosureTileFilterTooltip: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceFindingClosureTileFilterTooltip"),
			liveReportViewFilters: this.createFilters(this.commonFilters),
			aGlobalFilters: this.createFilters(this._calculateFilter({
				"Classification": [],
				"RiskCategory": [],
				"ActivityType": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aGlobalFilters"))),

			aAssuranceActivityTotalCountFilters: this.createFilters(this._calculateFilter({
				"Status/ID": [],
				"FilterRiskCategoryID": [],
				"ActivityType/ID": [],
				"ActivityFilterFunctionAreaID": [],
				"WithoutFinding": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActivityTotalCountFilters"))),
			bAssuranceActivityTotalCountFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityTotalCountFilterApplied"),
			bAssuranceActivityTotalCountFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityTotalCountFilterIconChanged"),
			bAssuranceActivityTotalCountTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityTotalCountTileVisible"),

			aAssuranceActivityFilters: this.createFilters(this._calculateFilter({
				"Status/ID": [],
				"FilterRiskCategoryID": [],
				"ActivityType/ID": [],
				"ActivityFilterFunctionAreaID": [],
				"WithoutFinding": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActivityFilters"))),
			bAssuranceActivityFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityFilterApplied"),
			bAssuranceActivityFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityFilterIconChanged"),
			bAssuranceActivityTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityTileVisible"),

			aAssuranceFindingTotalCountFilters: this.createFilters(this._calculateFilter({
				"AssuranceClassification/Classification": [],
				"FilterRiskCategoryID": [],
				"ActivityInfo/ActivityTypeIDFilter": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceFindingTotalCountFilters"))),
			bAssuranceFindingTotalCountFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingTotalCountFilterApplied"),
			bAssuranceFindingTotalCountFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingTotalCountFilterIconChanged"),
			bAssuranceFindingTotalCountTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingTotalCountTileVisible"),

			aOpenFindingFilters: this.createFilters(this._calculateFilter({
				"AssuranceClassification/Classification": [],
				"FilterRiskCategoryID": [],
				"ActivityInfo/ActivityTypeIDFilter": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aOpenFindingFilters"))),
			bOpenFindingFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bOpenFindingFilterApplied"),
			bOpenFindingFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bOpenFindingFilterIconChanged"),
			bOpenFindingTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bOpenFindingTileVisible"),

			aFindingWithoutActionInternalFilters: this.createFilters(this._calculateFilter({
				"AssuranceClassification/Classification": [],
				"FilterRiskCategoryID": [],
				"ActivityInfo/ActivityTypeIDFilter": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingWithoutActionInternalFilters"))),
			bFindingWithoutActionInternalFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionInternalFilterApplied"),
			bFindingWithoutActionInternalFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty(
				"/bFindingWithoutActionInternalFilterIconChanged"),
			bFindingWithoutActionInternalTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionInternalTileVisible"),

			aFindingWithoutActionExternalFilters: this.createFilters(this._calculateFilter({
				"AssuranceClassification/Classification": [],
				"FilterRiskCategoryID": [],
				"ActivityInfo/ActivityTypeIDFilter": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingWithoutActionExternalFilters"))),
			bFindingWithoutActionExternalFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionExternalFilterApplied"),
			bFindingWithoutActionExternalFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty(
				"/bFindingWithoutActionExternalFilterIconChanged"),
			bFindingWithoutActionExternalTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionExternalTileVisible"),

			aNewFindingFilters: this.createFilters(this._calculateFilter({
				"AssuranceClassification/Classification": [],
				"FilterRiskCategoryID": [],
				"ActivityInfo/ActivityTypeIDFilter": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aNewFindingFilters"))),
			bNewFindingFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bNewFindingFilterApplied"),
			bNewFindingFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bNewFindingFilterIconChanged"),
			bNewFindingTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bNewFindingTileVisible"),

			aClosedFindingFilters: this.createFilters(this._calculateFilter({
				"AssuranceClassification/Classification": [],
				"FilterRiskCategoryID": [],
				"ActivityInfo/ActivityTypeIDFilter": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aClosedFindingFilters"))),
			bClosedFindingFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bClosedFindingFilterApplied"),
			bClosedFindingFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bClosedFindingFilterIconChanged"),
			bClosedFindingTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bClosedFindingTileVisible"),

			aAssuranceActionTotalCountFilters: this.createFilters(this._calculateFilter({
				"Status/ID": [],
				"FindingFilter/FindingClassification": [],
				"FindingFilter/FindingRiskCategory": [],
				"ActivityFilter/ActivityType/ID": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActionTotalCountFilters"))),
			bAssuranceActionTotalCountFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActionTotalCountFilterApplied"),
			bAssuranceActionTotalCountFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActionTotalCountFilterIconChanged"),
			bAssuranceActionTotalCountTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActionTotalCountTileVisible"),

			aFindingOverdueActionInternalFilters: this.createFilters(this._calculateFilter({
				"Status/ID": [],
				"FindingFilter/FindingClassification": [],
				"FindingFilter/FindingRiskCategory": [],
				"ActivityFilter/ActivityType/ID": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingOverdueActionInternalFilters"))),
			bFindingOverdueActionInternalFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionInternalFilterApplied"),
			bFindingOverdueActionInternalFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty(
				"/bFindingOverdueActionInternalFilterIconChanged"),
			bFindingOverdueActionInternalTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionInternalTileVisible"),

			aFindingOverdueActionExternalFilters: this.createFilters(this._calculateFilter({
				"Status/ID": [],
				"FindingFilter/FindingClassification": [],
				"FindingFilter/FindingRiskCategory": [],
				"ActivityFilter/ActivityType/ID": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingOverdueActionExternalFilters"))),
			bFindingOverdueActionExternalFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionExternalFilterApplied"),
			bFindingOverdueActionExternalFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty(
				"/bFindingOverdueActionExternalFilterIconChanged"),
			bFindingOverdueActionExternalTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionExternalTileVisible"),

			aFindingOpenActionFilters: this.createFilters(this._calculateFilter({
				"Status/ID": [],
				"FindingFilter/FindingClassification": [],
				"FindingFilter/FindingRiskCategory": [],
				"ActivityFilter/ActivityType/ID": [],
				"NotificationProperties/IsNew": "",
				"NotificationProperties/IsSoon": "",
				"NotificationProperties/IsToday": "",
				"NotificationProperties/IsOvrdue": "",
				"NotificationProperties/IsChanged": "",
				"NotificationProperties/IsWithoutAction": "",
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingOpenActionFilters"))),
			bFindingOpenActionFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOpenActionFilterApplied"),
			bFindingOpenActionFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOpenActionFilterIconChanged"),
			bFindingOpenActionTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOpenActionTileVisible"),

			aFindingClosedActionFilters: this.createFilters(this._calculateFilter({
				"FindingFilter/FindingClassification": [],
				"FindingFilter/FindingRiskCategory": [],
				"ActivityFilter/ActivityType/ID": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingClosedActionFilters"))),
			bFindingClosedActionFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingClosedActionFilterApplied"),
			bFindingClosedActionFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingClosedActionFilterIconChanged"),
			bFindingClosedActionTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bFindingClosedActionTileVisible"),

			aAssuranceFindingClosureFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityInfo/ActivityTypeIDFilter": [],
				"ActivityFilterFunctionAreaID": [],
				"FindingFilterFunctionAreaID": [],
				"ChangedAt": ""
			}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceFindingClosureFilters"))),
			bAssuranceFindingClosureFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingClosureFilterApplied"),
			bAssuranceFindingClosureFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingClosureFilterIconChanged"),
			bAssuranceFindingClosureTileVisible: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingClosureTileVisible")

		};
		return oFilters;
	};

	Reports.prototype._openGraphInDialog = function(graphType) {
		let oBundle = this.getModel("i18n").getResourceBundle(),
			oDialog;
		switch (graphType) {
			case "assuranceActivityTotalCount":
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceActivityTotalCountFilter",
					sTileId: "idAssuranceActivityTotalCountTile",
					sTitle: oBundle.getText("assuranceActivityTotalCountTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityTotalCountFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityTotalCountFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceActivityTotalCountTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForAssuranceActivityTotalCountTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idAssuranceActivityTotalCountTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTotalCountTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
							sType: "AssuranceActivityTotalCount",
							sTitle: oBundle.getText("assuranceActivityTotalCountTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTotalCountTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}

				}.bind(this));
				break;
			case "assuranceActivity":
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceActivityFilter",
					sTileId: "idAssuranceActivityTile",
					sTitle: oBundle.getText("assuranceActivityStatusTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActivityFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceActivityTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForAssuranceActivityTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idAssuranceActivityTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForAssuranceActivityGraph({
							sType: "AssuranceActivity",
							sTitle: oBundle.getText("assuranceActivityStatusTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActivityTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}

				}.bind(this));
				break;
			case "assuranceFindingTotalCount":
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceFindingTotalCountFilter",
					sTileId: "idAssuranceFindingTotalCountTile",
					sTitle: oBundle.getText("assuranceFindingTotalCountTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingTotalCountFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingTotalCountFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceFindingTotalCountTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForAssuranceFindingTotalCountTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idAssuranceFindingTotalCountTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceFindingTotalCountTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "AssuranceFindingTotalCount",
							sTitle: oBundle.getText("assuranceFindingTotalCountTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceFindingTotalCountTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}

				}.bind(this));
				break;
			case "openFinding":
				oDialog = this._openDialog({
					sFilterButtonId: "idOpenFindingFilter",
					sTileId: "idOpenFindingTile",
					sTitle: oBundle.getText("assuranceOpenFindingTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bOpenFindingFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bOpenFindingFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sOpenFindingTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOpenFindingTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOpenFindingTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/openFindingTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "OpenFinding",
							sTitle: oBundle.getText("assuranceOpenFindingTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/openFindingTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}

				}.bind(this));
				break;
			case "findingWithoutActionInternal":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingWithoutActionInternalFilter",
					sTileId: "idFindingWithoutActionInternalTile",
					sTitle: oBundle.getText("findingWAInternalActivitiesTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionInternalFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionInternalFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingWithoutActionInternalTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForFindingWithoutActionInternalTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idFindingWithoutActionInternalTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionInternalTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingWithoutActionInternal",
							sTitle: oBundle.getText("findingWAInternalActivitiesTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionInternalTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "findingWithoutActionExternal":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingWithoutActionExternalFilter",
					sTileId: "idFindingWithoutActionExternalTile",
					sTitle: oBundle.getText("findingWAExternalActivitiesTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionExternalFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingWithoutActionExternalFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingWithoutActionExternalTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForFindingWithoutActionExternalTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idFindingWithoutActionExternalTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionExternalTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingWithoutActionExternal",
							sTitle: oBundle.getText("findingWAExternalActivitiesTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingWithoutActionExternalTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "newFinding":
				oDialog = this._openDialog({
					sFilterButtonId: "idNewFindingFilter",
					sTileId: "idNewFindingTile",
					sTitle: oBundle.getText("newFindingsTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bNewFindingFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bNewFindingFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sNewFindingTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForNewFindingTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idNewFindingTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/newFindingTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "NewFinding",
							sTitle: oBundle.getText("newFindingsTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/newFindingTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "closedFinding":
				oDialog = this._openDialog({
					sFilterButtonId: "idClosedFindingFilter",
					sTileId: "idClosedFindingTile",
					sTitle: oBundle.getText("closedFindingsTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bClosedFindingFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bClosedFindingFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sClosedFindingTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForClosedFindingTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idClosedFindingTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/closedFindingTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "ClosedFinding",
							sTitle: oBundle.getText("closedFindingsTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/closedFindingTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "assuranceActionTotalCount":
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceActionTotalCountFilter",
					sTileId: "idAssuranceActionTotalCountTile",
					sTitle: oBundle.getText("assuranceActionTotalCountTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActionTotalCountFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceActionTotalCountFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceActionTotalCountTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForAssuranceActionTotalCountTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idAssuranceActionTotalCountTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActionTotalCountTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "AssuranceActionTotalCount",
							sTitle: oBundle.getText("assuranceActionTotalCountTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/assuranceActionTotalCountTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}

				}.bind(this));
				break;
			case "findingOverdueActionInternal":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingOverdueActionInternalFilter",
					sTileId: "idFindingOverdueActionInternalTile",
					sTitle: oBundle.getText("overdueActionFindingsInternalTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionInternalFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionInternalFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingOverdueActionInternalTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForFindingOverdueActionInternalTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idFindingOverdueActionInternalTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionInternalTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingOverdueActionInternal",
							sTitle: oBundle.getText("overdueActionFindingsInternalTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionInternalTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "findingOverdueActionExternal":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingOverdueActionExternalFilter",
					sTileId: "idFindingOverdueActionExternalTile",
					sTitle: oBundle.getText("overdueActionFindingsExternalTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionExternalFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOverdueActionExternalFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingOverdueActionExternalTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForFindingOverdueActionExternalTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idFindingOverdueActionExternalTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionExternalTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingOverdueActionExternal",
							sTitle: oBundle.getText("overdueActionFindingsExternalTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOverdueActionExternalTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "findingOpenAction":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingOpenActionFilter",
					sTileId: "idFindingOpenActionTile",
					sTitle: oBundle.getText("openActionsFromFindingsTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOpenActionFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingOpenActionFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingOpenActionTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForFindingOpenActionTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idFindingOpenActionTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOpenActionTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingOpenAction",
							sTitle: oBundle.getText("openActionsFromFindingsTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingOpenActionTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "findingClosedAction":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingClosedActionFilter",
					sTileId: "idFindingClosedActionTile",
					sTitle: oBundle.getText("closedActionsFromFindingsTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bFindingClosedActionFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bFindingClosedActionFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sFindingClosedActionTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForFindingClosedActionTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idFindingClosedActionTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/findingClosedActionTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForClassificationTypeGraph({
							sType: "FindingClosedAction",
							sTitle: oBundle.getText("closedActionsFromFindingsTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/findingClosedActionTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "assuranceFindingClosure":
				oDialog = this._openDialog({
					sFilterButtonId: "idAssuranceFindingClosureFilter",
					sTileId: "idAssuranceFindingClosureTile",
					sTitle: oBundle.getText("AssuranceActivityAndFindingsClosureTileTitle"),
					bFilterApplied: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingClosureFilterApplied"),
					bFilterIconChanged: this.getModel("assuranceLiveReportModel").getProperty("/bAssuranceFindingClosureFilterIconChanged"),
					sFilterString: this.getModel("assuranceLiveReportModel").getProperty("/sAssuranceFindingClosureTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForAssuranceFindingClosureTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idAssuranceFindingClosureTile",
						aData: this.getModel("assuranceLiveReportModel").getProperty("/AssuranceFindingClosureTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setVizChartPropertiesForAssuranceClosureGraph({
							sType: "AssuranceFindingClosure",
							sTitle: oBundle.getText("AssuranceActivityAndFindingsClosureTileTitle"),
							aData: this.getModel("assuranceLiveReportModel").getProperty("/AssuranceFindingClosureTileData"),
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

	Reports.prototype._generateFiltersFromHash = function(filters) {
		let newFilterArray = [];
		filters.forEach(function(filters) {
			if (filters.sPath === "FilterRiskCategoryID" || filters.sPath === "FindingFilter/FindingRiskCategory" || filters.sPath === "RiskCategory") {
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: filters.oValue1.split("(")[1].split(".")[0],
					text: filters.oValue1.split("(")[1].split(".")[1].split(")")[0],
					customData: new sap.ui.core.CustomData({
						key: filters.sPath,
						writeToDom: true
					})
				}));
			} else if (filters.sPath === "ActivityFilterFunctionAreaID" || filters.sPath === "FindingFilterFunctionAreaID") {
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: "",
					text: filters.oValue1,
					customData: new sap.ui.core.CustomData({
						key: filters.sPath,
						writeToDom: true
					})
				}));
			} else if (filters.sPath === "ChangedAt") {
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: filters.oValue1,
					text: filters.oValue2,
					customData: new sap.ui.core.CustomData({
						key: filters.sPath,
						writeToDom: true
					})
				}));
			} else if (filters.sPath.includes("Notification")) {
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: true,
					text: filters.sPath,
					customData: new sap.ui.core.CustomData({
						key: filters.sPath,
						writeToDom: true
					})
				}));
			} else if (filters.sPath === "ActivityFilter/ActivityType/ID" || filters.sPath === "ActivityType/ID" || filters.sPath ===
				"ActivityInfo/ActivityTypeIDFilter") {
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: Number(filters.oValue1.replace(/'/g, '')),
					customData: new sap.ui.core.CustomData({
						key: filters.sPath,
						writeToDom: true
					})
				}));
			} else {
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: filters.oValue1,
					customData: new sap.ui.core.CustomData({
						key: filters.sPath,
						writeToDom: true
					})
				}));
			}

		});
		return newFilterArray;
	};

	Reports.prototype._getFilterFromHashCode = function(mState) {
		let sharedFilters = mState.liveReportViewFilters.filter(filter => filter.sPath === "Shared");
		this.commonFilters = {
			"InclSublevels": mState.liveReportViewFilters.find(item => item.sPath === "InclSublevels").oValue1,
			"Shared": sharedFilters.length === 1 ? false : [true, false]
		};
		this.getModel("assuranceLiveReportModel").setProperty("/bExcludeSharingBtnPressed", sharedFilters.length === 1 ? true : false);
		let newGlobalFilterArray = this._generateFiltersFromHash(mState.aGlobalFilters),
			newAssuranceActivityTotalCountFilterArray = this._generateFiltersFromHash(mState.aAssuranceActivityTotalCountFilters),
			newAssuranceActivityFilterArray = this._generateFiltersFromHash(mState.aAssuranceActivityFilters),
			newAssuranceFindingTotalCountFilterArray = this._generateFiltersFromHash(mState.aAssuranceFindingTotalCountFilters),
			newOpenFindingFilterArray = this._generateFiltersFromHash(mState.aOpenFindingFilters),
			newFindingWithoutActionInternalFilterArray = this._generateFiltersFromHash(mState.aFindingWithoutActionInternalFilters),
			newFindingWithoutActionExternalFilterArray = this._generateFiltersFromHash(mState.aFindingWithoutActionExternalFilters),
			newNewFindingFilterArray = this._generateFiltersFromHash(mState.aNewFindingFilters),
			newClosedFindingFilterArray = this._generateFiltersFromHash(mState.aClosedFindingFilters),
			newAssuranceActionTotalCountFilterArray = this._generateFiltersFromHash(mState.aAssuranceActionTotalCountFilters),
			newFindingOverdueActionInternalFilterArray = this._generateFiltersFromHash(mState.aFindingOverdueActionInternalFilters),
			newFindingOverdueActionExternalFilterArray = this._generateFiltersFromHash(mState.aFindingOverdueActionExternalFilters),
			newFindingOpenActionFilterArray = this._generateFiltersFromHash(mState.aFindingOpenActionFilters),
			newFindingClosedActionFilterArray = this._generateFiltersFromHash(mState.aFindingClosedActionFilters),
			newAssuranceFindingClosureFilterArray = this._generateFiltersFromHash(mState.aAssuranceFindingClosureFilters);

		this.getModel("assuranceLiveReportModel").setProperty("/aGlobalFilters", newGlobalFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceActivityTotalCountFilters", newAssuranceActivityTotalCountFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceActivityFilters", newAssuranceActivityFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceFindingTotalCountFilters", newAssuranceFindingTotalCountFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aOpenFindingFilters", newOpenFindingFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aFindingWithoutActionInternalFilters", newFindingWithoutActionInternalFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aFindingWithoutActionExternalFilters", newFindingWithoutActionExternalFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aNewFindingFilters", newNewFindingFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aClosedFindingFilters", newClosedFindingFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceActionTotalCountFilters", newAssuranceActionTotalCountFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aFindingOverdueActionInternalFilters", newFindingOverdueActionInternalFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aFindingOverdueActionExternalFilters", newFindingOverdueActionExternalFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aFindingOpenActionFilters", newFindingOpenActionFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aFindingClosedActionFilters", newFindingClosedActionFilterArray);
		this.getModel("assuranceLiveReportModel").setProperty("/aAssuranceFindingClosureFilters", newAssuranceFindingClosureFilterArray);

		this._oGlobalFilterButton.removeStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
		this._oGlobalFilterButton.addStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActivityTotalCountFilterApplied", mState.bAssuranceActivityTotalCountFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActivityFilterApplied", mState.bAssuranceActivityFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceFindingTotalCountFilterApplied", mState.bAssuranceFindingTotalCountFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bOpenFindingFilterApplied", mState.bOpenFindingFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingWithoutActionInternalFilterApplied", mState.bFindingWithoutActionInternalFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingWithoutActionExternalFilterApplied", mState.bFindingWithoutActionExternalFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bNewFindingFilterApplied", mState.bNewFindingFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bClosedFindingFilterApplied", mState.bClosedFindingFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActionTotalCountFilterApplied", mState.bAssuranceActionTotalCountFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingOverdueActionInternalFilterApplied", mState.bFindingOverdueActionInternalFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingOverdueActionExternalFilterApplied", mState.bFindingOverdueActionExternalFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingOpenActionFilterApplied", mState.bFindingOpenActionFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingClosedActionFilterApplied", mState.bFindingClosedActionFilterApplied);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceFindingClosureFilterApplied", mState.bAssuranceFindingClosureFilterApplied);

		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActivityTotalCountFilterIconChanged", mState.bAssuranceActivityTotalCountFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActivityFilterIconChanged", mState.bAssuranceActivityFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceFindingTotalCountFilterIconChanged", mState.bAssuranceFindingTotalCountFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bOpenFindingFilterIconChanged", mState.bOpenFindingFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingWithoutActionInternalFilterIconChanged", mState.bFindingWithoutActionInternalFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingWithoutActionExternalFilterIconChanged", mState.bFindingWithoutActionExternalFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bNewFindingFilterIconChanged", mState.bNewFindingFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bClosedFindingFilterIconChanged", mState.bClosedFindingFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActionTotalCountFilterIconChanged", mState.bAssuranceActionTotalCountFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingOverdueActionInternalFilterIconChanged", mState.bFindingOverdueActionInternalFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingOverdueActionExternalFilterIconChanged", mState.bFindingOverdueActionExternalFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingOpenActionFilterIconChanged", mState.bFindingOpenActionFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingClosedActionFilterIconChanged", mState.bFindingClosedActionFilterIconChanged);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceFindingClosureFilterIconChanged", mState.bAssuranceFindingClosureFilterIconChanged);

		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActivityTotalCountTileVisible", mState.bAssuranceActivityTotalCountTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActivityTileVisible", mState.bAssuranceActivityTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceFindingTotalCountTileVisible", mState.bAssuranceFindingTotalCountTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bOpenFindingTileVisible", mState.bOpenFindingTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingWithoutActionInternalTileVisible", mState.bFindingWithoutActionInternalTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingWithoutActionExternalTileVisible", mState.bFindingWithoutActionExternalTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bNewFindingTileVisible", mState.bNewFindingTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bClosedFindingTileVisible", mState.bClosedFindingTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceActionTotalCountTileVisible", mState.bAssuranceActionTotalCountTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingOverdueActionInternalTileVisible", mState.bFindingOverdueActionInternalTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingOverdueActionExternalTileVisible", mState.bFindingOverdueActionExternalTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingOpenActionTileVisible", mState.bFindingOpenActionTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bFindingClosedActionTileVisible", mState.bFindingClosedActionTileVisible);
		this.getModel("assuranceLiveReportModel").setProperty("/bAssuranceFindingClosureTileVisible", mState.bAssuranceFindingClosureTileVisible);

		this.getModel("assuranceLiveReportModel").setProperty("/sAssuranceActivityTotalCountTileFilterTooltip", mState.sAssuranceActivityTotalCountTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sAssuranceActivityTileFilterTooltip", mState.sAssuranceActivityTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sAssuranceFindingTotalCountTileFilterTooltip", mState.sAssuranceFindingTotalCountTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sOpenFindingTileFilterTooltip", mState.sOpenFindingTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sFindingWithoutActionInternalTileFilterTooltip", mState.sFindingWithoutActionInternalTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sFindingWithoutActionExternalTileFilterTooltip", mState.sFindingWithoutActionExternalTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sNewFindingTileFilterTooltip", mState.sNewFindingTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sClosedFindingTileFilterTooltip", mState.sClosedFindingTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sAssuranceActionTotalCountTileFilterTooltip", mState.sAssuranceActionTotalCountTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sFindingOverdueActionInternalTileFilterTooltip", mState.sFindingOverdueActionInternalTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sFindingOverdueActionExternalTileFilterTooltip", mState.sFindingOverdueActionExternalTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sFindingOpenActionTileFilterTooltip", mState.sFindingOpenActionTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sFindingClosedActionTileFilterTooltip", mState.sFindingClosedActionTileFilterTooltip);
		this.getModel("assuranceLiveReportModel").setProperty("/sAssuranceFindingClosureTileFilterTooltip", mState.sAssuranceFindingClosureTileFilterTooltip);

		for (let index = 0; index < this.oAllTileProps.length; index++) {
			if (this.getModel("assuranceLiveReportModel").getProperty("/" + this.oAllTileProps[index].bVisibleProp) === "1") {
				this.oAllTileProps[index].loadData();
			}
		}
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

	Reports.prototype.onAssuranceActivityTotalCountDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = this.sOrgUnitID;
		let oFilters = this._calculateFilter({
			"FilterRiskCategoryID": [],
			"ActivityType/ID": [],
			"ActivityFilterFunctionAreaID": [],
			"WithoutFinding": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActivityTotalCountFilters"));
		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
			"dialogTitle": oBundle.getText("assuranceActivityTotalCountTileTitle").replace(/[\d.]/g, '') + " - " + sMeasureName.charAt(0).toUpperCase() +
				sMeasureName.slice(1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"Status/ID": sMeasureName
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onAssuranceActivityDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().find(item => item.OrgShort === oEvent.getParameters().data[0]
				.data["Org Unit"])
			.OrgID;
		let oFilters = this._calculateFilter({
			"FilterRiskCategoryID": [],
			"ActivityType/ID": [],
			"ActivityFilterFunctionAreaID": [],
			"WithoutFinding": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActivityFilters"));
		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.ACTIVITY,
			"dialogTitle": "Assurance Activities - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"Status/ID": sMeasureName
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onAssuranceFindingTotalCountDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"].split(" ")[0];
		let orgUnit = this.sOrgUnitID;
		let aActvityTypes;
		let oFilters = this._calculateFilter({
			"FilterRiskCategoryID": [],
			"ActivityInfo/ActivityTypeIDFilter": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceFindingTotalCountFilters"));

		if (oEvent.getParameters().data[0].data["Tile"] === oBundle.getText("assuranceOpenFindingAxisTitle")) {
			oFilters["Status/ID"] = ["WAIT", "STARTED"];
		} else if (oEvent.getParameters().data[0].data["Tile"] === oBundle.getText("findingsWithoutActionInternalAxisTitle")) {
			aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
				.INTERNAL_LIVE_AUDIT);
			if (oFilters['ActivityInfo/ActivityTypeIDFilter'].length === 0) {
				aActvityTypes.forEach(function(key) {
					oFilters['ActivityInfo/ActivityTypeIDFilter'].push(key.ActivityTypeID.toString());
				});
			} else {
				oFilters['ActivityInfo/ActivityTypeIDFilter'].forEach(function(oActivityFilterItem, index) {
					let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === oActivityFilterItem);
					if (aActivityTypesList.length === 0) {
						oFilters['ActivityInfo/ActivityTypeIDFilter'].splice(index, 1);
					}
				});
			}
			oFilters["NotificationProperties/IsWithoutAction"] = true;
			oFilters["Status/ID"] = ["WAIT", "STARTED"];
			oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_INTERNAL;
		} else if (oEvent.getParameters().data[0].data["Tile"] === oBundle.getText("findingsWithoutActionExternalAxisTitle")) {
			aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
				.EXTERNAL_AUDIT);
			if (oFilters['ActivityInfo/ActivityTypeIDFilter'].length === 0) {
				aActvityTypes.forEach(function(key) {
					oFilters['ActivityInfo/ActivityTypeIDFilter'].push(key.ActivityTypeID.toString());
				});
			} else {
				oFilters['ActivityInfo/ActivityTypeIDFilter'].forEach(function(oActivityFilterItem, index) {
					let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === oActivityFilterItem);
					if (aActivityTypesList.length === 0) {
						oFilters['ActivityInfo/ActivityTypeIDFilter'].splice(index, 1);
					}
				});
			}
			oFilters["NotificationProperties/IsWithoutAction"] = true;
			oFilters["Status/ID"] = ["WAIT", "STARTED"];
			oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_EXTERNAL;
		} else if (oEvent.getParameters().data[0].data["Tile"] === oBundle.getText("newFindingsAxisTitle")) {
			oFilters["Status/ID"] = ["WAIT", "STARTED"];
			oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS;
		} else if (oEvent.getParameters().data[0].data["Tile"] === oBundle.getText("closedFindingsAxisTitle")) {
			oFilters["Status/ID"] = ["CLOSED"];
		}

		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
			"dialogTitle": oBundle.getText("assuranceFindingTotalCountTileTitle").replace(/[\d.]/g, '') + " - " + sMeasureName.charAt(0).toUpperCase() +
				sMeasureName.slice(1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"AssuranceClassification/Classification": sMeasureName
			}),
			"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_FINDING_TOTAL_COUNT,
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		if (oEvent.getParameters().data[0].data["Tile"] === oBundle.getText("newFindingsAxisTitle")) {
			let oCurrentDate = new Date();
			let oStartDateValue = new Date(oCurrentDate.getFullYear(), oCurrentDate.getMonth(), 1);
			let oEndDateValue = new Date(oCurrentDate.getFullYear(), oCurrentDate.getMonth() + 1, 0);
			mParameters.StartDate = [oStartDateValue, oEndDateValue];
		}
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onOpenFindingDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let oFilters = this._calculateFilter({
			"FilterRiskCategoryID": [],
			"ActivityInfo/ActivityTypeIDFilter": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aOpenFindingFilters"));

		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
			"dialogTitle": "Open Findings - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"Status/ID": ["WAIT", "STARTED"],
				"AssuranceClassification/Classification": sMeasureName
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onFindingWithoutActionInternalDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let oFilters = this._calculateFilter({
			"FilterRiskCategoryID": [],
			"ActivityInfo/ActivityTypeIDFilter": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingWithoutActionInternalFilters"));

		let aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
			.INTERNAL_LIVE_AUDIT);
		if (oFilters['ActivityInfo/ActivityTypeIDFilter'].length === 0) {
			aActvityTypes.forEach(function(key) {
				oFilters['ActivityInfo/ActivityTypeIDFilter'].push(key.ActivityTypeID.toString());
			});
		} else {
			oFilters['ActivityInfo/ActivityTypeIDFilter'].forEach(function(oActivityFilterItem, index) {
				let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === oActivityFilterItem);
				if (aActivityTypesList.length === 0) {
					oFilters['ActivityInfo/ActivityTypeIDFilter'].splice(index, 1);
				}
			});
		}
		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
			"dialogTitle": "Findings without actions Internal activities - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"Status/ID": ["WAIT", "STARTED"],
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_INTERNAL,
				"NotificationProperties/IsWithoutAction": "true",
				"AssuranceClassification/Classification": sMeasureName
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onFindingWithoutActionExternalDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let oFilters = this._calculateFilter({
			"FilterRiskCategoryID": [],
			"ActivityInfo/ActivityTypeIDFilter": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingWithoutActionExternalFilters"));

		let aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
			.EXTERNAL_AUDIT);
		if (oFilters['ActivityInfo/ActivityTypeIDFilter'].length === 0) {
			aActvityTypes.forEach(function(key) {
				oFilters['ActivityInfo/ActivityTypeIDFilter'].push(key.ActivityTypeID.toString());
			});
		} else {
			oFilters['ActivityInfo/ActivityTypeIDFilter'].forEach(function(oActivityFilterItem, index) {
				let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === oActivityFilterItem);
				if (aActivityTypesList.length === 0) {
					oFilters['ActivityInfo/ActivityTypeIDFilter'].splice(index, 1);
				}
			});
		}
		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
			"dialogTitle": "Findings without actions External activities - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"Status/ID": ["WAIT", "STARTED"],
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.FINDINGS_WITHOUT_ACTION_EXTERNAL,
				"NotificationProperties/IsWithoutAction": "true",
				"AssuranceClassification/Classification": sMeasureName
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);

	};

	Reports.prototype.onNewFindingDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let oCurrentDate = new Date();
		let oStartDateValue = new Date(oCurrentDate.getFullYear(), oCurrentDate.getMonth(), 1);
		let oEndDateValue = new Date(oCurrentDate.getFullYear(), oCurrentDate.getMonth() + 1, 0);
		let oFilters = this._calculateFilter({
			"FilterRiskCategoryID": [],
			"ActivityInfo/ActivityTypeIDFilter": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aNewFindingFilters"));

		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
			"dialogTitle": "New Findings - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"Status/ID": ["WAIT", "STARTED"],
				"AssuranceClassification/Classification": sMeasureName,
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.NEW_FINDINGS
			}),
			"StartDate": [oStartDateValue, oEndDateValue],
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onClosedFindingDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let oFilters = this._calculateFilter({
			"FilterRiskCategoryID": [],
			"ActivityInfo/ActivityTypeIDFilter": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aClosedFindingFilters"));

		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.FINDING,
			"dialogTitle": "Closed Findings - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"Status/ID": ["CLOSED"],
				"AssuranceClassification/Classification": sMeasureName
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onAssuranceActionTotalCountDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"].split(" ")[2];
		let orgUnit = this.sOrgUnitID;
		let aActvityTypes;

		let oFilters = this._calculateFilter({
			"Status/ID": [],
			"FindingFilter/FindingRiskCategory": [],
			"ActivityFilter/ActivityType/ID": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceActionTotalCountFilters"));

		if (oEvent.getParameters().data[0].data["Tile"] === oBundle.getText("overdueActionFindingsInternalAxisTitle")) {
			oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_INTERNAL;
			oFilters["NotificationProperties/IsOverdue"] = "true";
			let aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
				.INTERNAL_LIVE_AUDIT);
			if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
				aActvityTypes.forEach(function(key) {
					oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
				});
			} else {
				oFilters['ActivityFilter/ActivityType/ID'].forEach(function(oActivityFilterItem, index) {
					let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === Number(oActivityFilterItem.replace(/'/g,
							''))
						.toString());
					if (aActivityTypesList.length === 0) {
						oFilters['ActivityFilter/ActivityType/ID'].splice(index, 1);
					}
				});
			}
			if (oFilters['Status/ID'].length === 0) {
				oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
				oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
			}
		} else if (oEvent.getParameters().data[0].data["Tile"] === oBundle.getText("overdueActionFindingsExternalAxisTitle")) {
			oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_EXTERNAL;
			oFilters["NotificationProperties/IsOverdue"] = "true";
			aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
				.EXTERNAL_AUDIT);
			if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
				aActvityTypes.forEach(function(key) {
					oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
				});
			} else {
				oFilters['ActivityFilter/ActivityType/ID'].forEach(function(oActivityFilterItem, index) {
					let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === Number(oActivityFilterItem.replace(/'/g,
							''))
						.toString());
					if (aActivityTypesList.length === 0) {
						oFilters['ActivityFilter/ActivityType/ID'].splice(index, 1);
					}
				});
			}
			if (oFilters['Status/ID'].length === 0) {
				oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
				oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
			}
		} else if (oEvent.getParameters().data[0].data["Tile"] === oBundle.getText("openActionsFromFindingsAxisTitle")) {
			oFilters["TileType"] = constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OPEN_ACTIONS_FINDINGS;
			if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
				aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
					.ALL);
				aActvityTypes.forEach(function(key) {
					oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
				});
			}
			if (oFilters['Status/ID'].length === 0) {
				oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
				oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
			}
		} else if (oEvent.getParameters().data[0].data["Tile"] === oBundle.getText("closedActionsFromFindingsAxisMeasureName")) {
			if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
				aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
					.ALL);
				aActvityTypes.forEach(function(key) {
					oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
				});
			}
			if (oFilters['Status/ID'].length === 0) {
				oFilters['Status/ID'].push(constants.ACTION_STATUS.DONE);
			}
		}


		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
			"dialogTitle": oBundle.getText("assuranceActionTotalCountTileTitle").replace(/[\d.]/g, '') + " - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName
				.slice(1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"FindingFilter/FindingClassification": sMeasureName
			}),
			"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTION_TOTAL_COUNT,
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onFindingOverdueActionInternalDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let oFilters = this._calculateFilter({
			"Status/ID": [],
			"ActivityFilter/ActivityType/ID": [],
			"FindingFilter/FindingRiskCategory": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingOverdueActionInternalFilters"));

		let aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
			.INTERNAL_LIVE_AUDIT);
		if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
			aActvityTypes.forEach(function(key) {
				oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
			});
		} else {
			oFilters['ActivityFilter/ActivityType/ID'].forEach(function(oActivityFilterItem, index) {
				let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === Number(oActivityFilterItem.replace(/'/g, ''))
					.toString());
				if (aActivityTypesList.length === 0) {
					oFilters['ActivityFilter/ActivityType/ID'].splice(index, 1);
				}
			});
		}
		if (oFilters['Status/ID'].length === 0) {
			oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
			oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
		}
		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
			"dialogTitle": "Overdue Actions from Findings - Internal Activities - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(
				1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_INTERNAL,
				"NotificationProperties/IsOverdue": "true",
				"FindingFilter/FindingClassification": sMeasureName
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onFindingOverdueActionExternalDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let oFilters = this._calculateFilter({
			"Status/ID": [],
			"ActivityFilter/ActivityType/ID": [],
			"FindingFilter/FindingRiskCategory": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingOverdueActionExternalFilters"));

		let aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
			.EXTERNAL_AUDIT);
		if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
			aActvityTypes.forEach(function(key) {
				oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
			});
		} else {
			oFilters['ActivityFilter/ActivityType/ID'].forEach(function(oActivityFilterItem, index) {
				let aActivityTypesList = aActvityTypes.filter((activityType) => activityType.ActivityTypeID === Number(oActivityFilterItem.replace(/'/g, ''))
					.toString());
				if (aActivityTypesList.length === 0) {
					oFilters['ActivityFilter/ActivityType/ID'].splice(index, 1);
				}
			});
		}
		if (oFilters['Status/ID'].length === 0) {
			oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
			oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
		}
		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
			"dialogTitle": "Overdue Actions from Findings - External Activities - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(
				1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OVERDUE_ACTION_FINDINGS_EXTERNAL,
				"NotificationProperties/IsOverdue": "true",
				"FindingFilter/FindingClassification": sMeasureName
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onFindingOpenActionDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let oFilters = this._calculateFilter({
			"Status/ID": [],
			"ActivityFilter/ActivityType/ID": [],
			"FindingFilter/FindingRiskCategory": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingOpenActionFilters"));

		if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
			let aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
				.ALL);
			aActvityTypes.forEach(function(key) {
				oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
			});
		}
		if (oFilters['Status/ID'].length === 0) {
			oFilters['Status/ID'].push(constants.ACTION_STATUS.DRAFT);
			oFilters['Status/ID'].push(constants.ACTION_STATUS.STARTED);
		}
		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
			"dialogTitle": "Open Actions from Findings - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(
				1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.OPEN_ACTIONS_FINDINGS,
				"FindingFilter/FindingClassification": sMeasureName
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onFindingClosedActionDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let oFilters = this._calculateFilter({
			"Status/ID": [],
			"ActivityFilter/ActivityType/ID": [],
			"FindingFilter/FindingRiskCategory": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aFindingClosedActionFilters"));

		if (oFilters['ActivityFilter/ActivityType/ID'].length === 0) {
			let aActvityTypes = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES
				.ALL);
			aActvityTypes.forEach(function(key) {
				oFilters['ActivityFilter/ActivityType/ID'].push("'" + key.ActivityTypeID.toString() + "'");
			});
		}
		if (oFilters['Status/ID'].length === 0) {
			oFilters['Status/ID'].push(constants.ACTION_STATUS.CLOSED);
		}
		let mParameters = {
			"textObject": constants.TEXT_OBJECT_TYPES.ACTION,
			"dialogTitle": "Closed Actions from Findings - " + sMeasureName.charAt(0).toUpperCase() + sMeasureName.slice(
				1).toLowerCase(),
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"FindingFilter/FindingClassification": sMeasureName
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	Reports.prototype.onAssuranceFindingClosureDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let oFilters = this._calculateFilter({
			"FilterRiskCategoryID": [],
			"ActivityInfo/ActivityTypeIDFilter": [],
			"ActivityFilterFunctionAreaID": [],
			"FindingFilterFunctionAreaID": [],
			"ChangedAt": ""
		}, this.getModel("assuranceLiveReportModel").getProperty("/aAssuranceFindingClosureFilters"));

		let mParameters = {
			"textObject": sMeasureName.indexOf("Activities") >= 0 ? constants.TEXT_OBJECT_TYPES.ACTIVITY : constants.TEXT_OBJECT_TYPES.FINDING,
			"dialogTitle": sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"filters": Object.assign({}, oFilters, this.commonFilters, {
				"Status/ID": sMeasureName.indexOf("Activities") >= 0 ? "SUBMITTED" : "STARTED",
				"TileType": constants.ASSURANCE_LIVE_REPORTS_TILE_TYPES.ASSURANCE_ACTIVITY_AND_FINDING_CLOSURE,
				"ObjectClosure": sMeasureName.indexOf("Activities") >= 0 ? "ACTIVITY" : "FINDING",
			}, sMeasureName.indexOf("Activities") >= 0 ? {
				"RelatedFindingCompleted": true
			} : {
				"RelatedActionCompleted": true
			}),
			"expands": "ChartOrgHieLiveAssuranceReport"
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

	Reports.prototype._loadGraphicalData = function() {
		jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
			oRequestHandle.abort();
		});
		this.mRequestHandles = {};
		let oBundle = this.getModel("i18n").getResourceBundle();
		this.commonFilters = {
			"InclSublevels": this.getModel("assuranceLiveReportModel").getProperty("/bSubLevelBtnPressed"),
			"Shared": this.getModel("assuranceLiveReportModel").getProperty("/bExcludeSharingBtnPressed") ? false : [true, false]
		};
		this.filterString = oBundle.getText("globalFilters");
		let iQueryPos = location.hash.indexOf("?");
		if (iQueryPos > -1) {
			let sState = URI.parseQuery(location.hash.substr(iQueryPos)).l;
			if (sState) {
				let mState = DashboardLinkUtil.bindFromHashURL(sState, {
					sGlobalFilterString: "",
					sAssuranceActivityTotalCountTileFilterTooltip: "",
					sAssuranceActivityTileFilterTooltip: "",
					sAssuranceFindingTotalCountTileFilterTooltip: "",
					sOpenFindingTileFilterTooltip: "",
					sFindingWithoutActionInternalTileFilterTooltip: "",
					sFindingWithoutActionExternalTileFilterTooltip: "",
					sNewFindingTileFilterTooltip: "",
					sClosedFindingTileFilterTooltip: "",
					sAssuranceActionTotalCountTileFilterTooltip: "",
					sFindingOverdueActionInternalTileFilterTooltip: "",
					sFindingOverdueActionExternalTileFilterTooltip: "",
					sFindingOpenActionTileFilterTooltip: "",
					sFindingClosedActionTileFilterTooltip: "",
					sAssuranceFindingClosureTileFilterTooltip: "",
					liveReportViewFilters: [],
					aGlobalFilters: [],

					aAssuranceActivityTotalCountFilters: [],
					bAssuranceActivityTotalCountFilterApplied: "",
					bAssuranceActivityTotalCountFilterIconChanged: "",
					bAssuranceActivityTotalCountTileVisible: "",

					aAssuranceActivityFilters: [],
					bAssuranceActivityFilterApplied: "",
					bAssuranceActivityFilterIconChanged: "",
					bAssuranceActivityTileVisible: "",

					aAssuranceFindingTotalCountFilters: [],
					bAssuranceFindingTotalCountFilterApplied: "",
					bAssuranceFindingTotalCountFilterIconChanged: "",
					bAssuranceFindingTotalCountTileVisible: "",

					aOpenFindingFilters: [],
					bOpenFindingFilterApplied: "",
					bOpenFindingFilterIconChanged: "",
					bOpenFindingTileVisible: "",

					aFindingWithoutActionInternalFilters: [],
					bFindingWithoutActionInternalFilterApplied: "",
					bFindingWithoutActionInternalFilterIconChanged: "",
					bFindingWithoutActionInternalTileVisible: "",

					aFindingWithoutActionExternalFilters: [],
					bFindingWithoutActionExternalFilterApplied: "",
					bFindingWithoutActionExternalFilterIconChanged: "",
					bFindingWithoutActionExternalTileVisible: "",

					aNewFindingFilters: [],
					bNewFindingFilterApplied: "",
					bNewFindingFilterIconChanged: "",
					bNewFindingTileVisible: "",

					aClosedFindingFilters: [],
					bClosedFindingFilterApplied: "",
					bClosedFindingFilterIconChanged: "",
					bClosedFindingTileVisible: "",

					aAssuranceActionTotalCountFilters: [],
					bAssuranceActionTotalCountFilterApplied: "",
					bAssuranceActionTotalCountFilterIconChanged: "",
					bAssuranceActionTotalCountTileVisible: "",

					aFindingOverdueActionInternalFilters: [],
					bFindingOverdueActionInternalFilterApplied: "",
					bFindingOverdueActionInternalFilterIconChanged: "",
					bFindingOverdueActionInternalTileVisible: "",

					aFindingOverdueActionExternalFilters: [],
					bFindingOverdueActionExternalFilterApplied: "",
					bFindingOverdueActionExternalFilterIconChanged: "",
					bFindingOverdueActionExternalTileVisible: "",

					aFindingOpenActionFilters: [],
					bFindingOpenActionFilterApplied: "",
					bFindingOpenActionFilterIconChanged: "",
					bFindingOpenActionTileVisible: "",

					aFindingClosedActionFilters: [],
					bFindingClosedActionFilterApplied: "",
					bFindingClosedActionFilterIconChanged: "",
					bFindingClosedActionTileVisible: "",

					aAssuranceFindingClosureFilters: [],
					bAssuranceFindingClosureFilterApplied: "",
					bAssuranceFindingClosureFilterIconChanged: "",
					bAssuranceFindingClosureTileVisible: ""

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
				this._loadAssuranceActivityTotalCountTileGraph();
				this._loadAssuranceActivityTileGraph();
				this._loadAssuranceFindingTotalCountTileGraph();
				this._loadOpenFindingTileGraph();
				this._loadFindingWithoutActionInternalTileGraph();
				this._loadFindingWithoutActionExternalTileGraph();
				this._loadNewFindingTileGraph();
				this._loadClosedFindingTileGraph();
				this._loadAssuranceActionTotalCountTileGraph();
				this._loadFindingOverdueActionInternalTileGraph();
				this._loadFindingOverdueActionExternalTileGraph();
				this._loadFindingOpenActionTileGraph();
				this._loadFindingClosedActionTileGraph();
				this._loadAssuranceFindingClosureTileGraph();
			}
		}
	};

	Reports.prototype._loadMainTemplate = function() {
		if (!this._pMainTemplateLoaded) {
			this._pMainTemplateLoaded = RequestUtil.loadXMLFragment(
				"mis.features.dashboards.Assurances.Live.ReportTemplate", this, this.getId() + "--LiveReports"
			).then(function(oTemplate) {
				this.setAggregation("template", oTemplate);
				this._initializeControlsByID();
			}.bind(this));
		}
		return this._pMainTemplateLoaded;
	};

	Reports.prototype._initializeControlsByID = function() {
		let sIdPrefix = this.getId() + "--LiveReports--";
		let oCore = sap.ui.getCore();
		// initialize charts
		this._oAssuranceActivityTotalCountGraph = oCore.byId(sIdPrefix + "idAssuranceActivityTotalCountChart");
		this._oAssuranceActivityGraph = oCore.byId(sIdPrefix + "idAssuranceActivityChart");
		this._oAssuranceFindingTotalCountGraph = oCore.byId(sIdPrefix + "idAssuranceFindingTotalCountChart");
		this._oOpenFindingGraph = oCore.byId(sIdPrefix + "idOpenFindingChart");
		this._oFindingWithoutActionInternalGraph = oCore.byId(sIdPrefix + "idFindingWithoutActionInternalChart");
		this._oFindingWithoutActionExternalGraph = oCore.byId(sIdPrefix + "idFindingWithoutActionExternalChart");
		this._oNewFindingGraph = oCore.byId(sIdPrefix + "idNewFindingChart");
		this._oClosedFindingGraph = oCore.byId(sIdPrefix + "idClosedFindingChart");
		this._oAssuranceActionTotalCountGraph = oCore.byId(sIdPrefix + "idAssuranceActionTotalCountChart");
		this._oFindingOverdueActionInternalGraph = oCore.byId(sIdPrefix + "idFindingOverdueActionInternalChart");
		this._oFindingOverdueActionExternalGraph = oCore.byId(sIdPrefix + "idFindingOverdueActionExternalChart");
		this._oFindingOpenActionGraph = oCore.byId(sIdPrefix + "idFindingOpenActionChart");
		this._oFindingClosedActionGraph = oCore.byId(sIdPrefix + "idFindingClosedActionChart");
		this._oAssuranceFindingClosureGraph = oCore.byId(sIdPrefix + "idAssuranceFindingClosureChart");
		// initialize chart tiles
		this._oAssuranceActivityTotalCountTile = oCore.byId(sIdPrefix + "idAssuranceActivityTotalCountTile");
		this._oAssuranceActivityTile = oCore.byId(sIdPrefix + "idAssuranceActivityTile");
		this._oAssuranceFindingTotalCountTile = oCore.byId(sIdPrefix + "idAssuranceFindingTotalCountTile");
		this._oOpenFindingTile = oCore.byId(sIdPrefix + "idOpenFindingTile");
		this._oFindingWithoutActionInternalTile = oCore.byId(sIdPrefix + "idFindingWithoutActionInternalTile");
		this._oFindingWithoutActionExternalTile = oCore.byId(sIdPrefix + "idFindingWithoutActionExternalTile");
		this._oNewFindingTile = oCore.byId(sIdPrefix + "idNewFindingTile");
		this._oClosedFindingTile = oCore.byId(sIdPrefix + "idClosedFindingTile");
		this._oAssuranceActionTotalCountTile = oCore.byId(sIdPrefix + "idAssuranceActionTotalCountTile");
		this._oFindingOverdueActionInternalTile = oCore.byId(sIdPrefix + "idFindingOverdueActionInternalTile");
		this._oFindingOverdueActionExternalTile = oCore.byId(sIdPrefix + "idFindingOverdueActionExternalTile");
		this._oFindingOpenActionTile = oCore.byId(sIdPrefix + "idFindingOpenActionTile");
		this._oFindingClosedActionTile = oCore.byId(sIdPrefix + "idFindingClosedActionTile");
		this._oAssuranceFindingClosureTile = oCore.byId(sIdPrefix + "idAssuranceFindingClosureTile");
		// initialize global filter icon
		this._oGlobalFilterButton = oCore.byId(sIdPrefix + "idGlobalFilter");

		// initialize tile filters object

	};

	return Reports;

});