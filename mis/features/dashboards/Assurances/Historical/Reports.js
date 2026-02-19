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
	"mis/features/dashboards/dynamicEngine/chartSettings/AssuranceHistoricalChartSettings",
	"mis/common/models/ODataHelper",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/MessageToast",
	"sap/base/strings/formatMessage",
	"mis/common/controls/QuickEditViewSettingsDialog",
	"sap/ui/core/CustomData",
	"mis/common/controls/ActionButton",
	"mis/common/controls/LevelList",
	"mis/common/controls/LevelListItem",
	"sap/m/ViewSettingsItem",
	"mis/common/dashboard/DashboardLinkUtil",
	"mis/common/util/DashboardTileSettings",
	"sap/base/util/uid",
	"mis/common/util/DashboardFilterHandler",
], function(
	Control, JSONModel, Sorter, Filter, FilterOperator, RequestUtil, EmptyModel,
	formatter, constants, ChartFormatter,
	Format, ChartSettings, ODataHelper, Button, Dialog, MessageToast, formatMessage,
	QuickEditViewSettingsDialog, CustomData, ActionButton, LevelList, LevelListItem,
	ViewSettingsItem, DashboardLinkUtil, DashboardTileSettings, uid, DashboardFilterHandler
) {
	"use strict";


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Reports = Control.extend("mis.features.dashboards.Assurances.Historical.Reports", {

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

				oRm.write("<div tabindex=\"5\"");
				oRm.writeControlData(oControl);
				oRm.addClass("misAssuranceHistoricalReports");
				oRm.writeClasses();
				oRm.write(">");
				oRm.renderControl(oControl.getAggregation("template"));
				oRm.write("</div>");
			},
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Reports.prototype.init = function() {
		this._formatter = formatter;
		this.aGlobalFilterProps = ["RiskCategory", "ActivityType", "FindingFilterFunctionAreaID"];

		this.setModel(new JSONModel({
			bRefreshable: false,
			bSubLevelBtnPressed: true,

			sOpenFindingTileFilterTooltip: "",
			sRedFindingTileFilterTooltip: "",
			sFindingWithoutActionInternalTileFilterTooltip: "",
			sFindingWithoutActionExternalTileFilterTooltip: "",
			sNewFindingTileFilterTooltip: "",
			sClosedFindingTileFilterTooltip: "",
			sOpenFindingInternalTileFilterTooltip: "",
			sOpenFindingExternalTileFilterTooltip: "",
			sOverdueActionTileFilterTooltip: "",
			sOverdueActionInternalTileFilterTooltip: "",
			sOverdueActionExternalTileFilterTooltip: "",
			sOverdueActionInternalActivityTileFilterTooltip: "",
			sOverdueActionExternalActivityTileFilterTooltip: "",
			sOverdueActionInternalActivityOrgLevelTileFilterTooltip: "",
			sOverdueActionExternalActivityOrgLevelTileFilterTooltip: "",

			aGlobalFilters: [],

			aOpenFindingFilters: [],
			bOpenFindingFilterApplied: "0",
			bOpenFindingFilterIconChanged: "0",
			bOpenFindingTileVisible: "1",

			aRedFindingFilters: [],
			bRedFindingFilterApplied: "0",
			bRedFindingFilterIconChanged: "0",
			bRedFindingTileVisible: "1",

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

			aOpenFindingInternalFilters: [],
			bOpenFindingInternalFilterApplied: "0",
			bOpenFindingInternalFilterIconChanged: "0",
			bOpenFindingInternalTileVisible: "1",

			aOpenFindingExternalFilters: [],
			bOpenFindingExternalFilterApplied: "0",
			bOpenFindingExternalFilterIconChanged: "0",
			bOpenFindingExternalTileVisible: "1",

			aOverdueActionFilters: [],
			bOverdueActionFilterApplied: "0",
			bOverdueActionFilterIconChanged: "0",
			bOverdueActionTileVisible: "1",

			aOverdueActionInternalFilters: [],
			bOverdueActionInternalFilterApplied: "0",
			bOverdueActionInternalFilterIconChanged: "0",
			bOverdueActionInternalTileVisible: "1",

			aOverdueActionExternalFilters: [],
			bOverdueActionExternalFilterApplied: "0",
			bOverdueActionExternalFilterIconChanged: "0",
			bOverdueActionExternalTileVisible: "1",

			aOverdueActionInternalActivityFilters: [],
			bOverdueActionInternalActivityFilterApplied: "0",
			bOverdueActionInternalActivityFilterIconChanged: "0",
			bOverdueActionInternalActivityTileVisible: "1",

			aOverdueActionExternalActivityFilters: [],
			bOverdueActionExternalActivityFilterApplied: "0",
			bOverdueActionExternalActivityFilterIconChanged: "0",
			bOverdueActionExternalActivityTileVisible: "1",

			aOverdueActionInternalActivityOrgLevelFilters: [],
			bOverdueActionInternalActivityOrgLevelFilterApplied: "0",
			bOverdueActionInternalActivityOrgLevelFilterIconChanged: "0",
			bOverdueActionInternalActivityOrgLevelTileVisible: "1",

			aOverdueActionExternalActivityOrgLevelFilters: [],
			bOverdueActionExternalActivityOrgLevelFilterApplied: "0",
			bOverdueActionExternalActivityOrgLevelFilterIconChanged: "0",
			bOverdueActionExternalActivityOrgLevelTileVisible: "1",
		}), "display");
		this._loadMainTemplate();
	};

	Reports.prototype.onAfterRendering = function() {
		let aInternalActivityType = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.INTERNAL_LIVE_AUDIT),
			aExternalActivityType = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.EXTERNAL_AUDIT),
			aAllActivityType = this.getModel("assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.ALL);
		this.getModel("display").setProperty("/aInternalActivityType", aInternalActivityType);
		this.getModel("display").setProperty("/aExternalActivityType", aExternalActivityType);
		this.getModel("display").setProperty("/aAllActivityType", aAllActivityType);


		this.getModel("display").setProperty("/aFunctionAreas", this.getModel("functionAreaModel").getData());
		let aInternalActivityTypeIntegers = aInternalActivityType.map(o => o.ActivityTypeID);
		let aExternalActivityTypeIntegers = aExternalActivityType.map(o => o.ActivityTypeID);
		this.oAllTileProps = DashboardTileSettings.getTileSettingsForAssuranceHistoricalReport({
			oThat: this,
			aInternalActivityTypeIntegers: aInternalActivityTypeIntegers,
			aExternalActivityTypeIntegers: aExternalActivityTypeIntegers
		});
		const currentDate = new Date();
		let monthAr = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
		// Get the current month and year
		let currentMonth = currentDate.getMonth();
		let currentYear = currentDate.getFullYear();

		// Calculate the previous month
		let previousMonth = currentMonth - 1;
		let previousYear = currentYear;

		// If the current month is January, adjust the values for the previous month
		if (previousMonth < 0) {
			previousMonth = 11; // December
			previousYear = currentYear - 1;
		}
		let oResourceBundle = this.getModel("i18n").getResourceBundle();

		this.getModel("display").setProperty("/tileInfoTextForPriviousMonth", formatMessage(
			oResourceBundle.getText("tileInfoTextForPriviousMonth"), [monthAr[previousMonth], previousYear]
		));
		if (this.getModel("periodsModel")) {
			this.getModel("periodsModel")._changeDisplayedPeriods(constants.TEXT_OBJECT_TYPES.ASSURANCE_HISTORICAL_CHARTS,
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

	Reports.prototype.setRouter = function(oRouter) {
		this.oRouter = oRouter;
	};

	Reports.prototype.setVisible = function(bVisible) {
		this._bVisible = bVisible;
		return this.setProperty("visible", bVisible && this.getActive());
	};

	Reports.prototype.setRefreshable = function(bRefreshable) {
		this._loadMainTemplate().then(function() {
			this.getModel("display").setProperty("/bRefreshable", !!bRefreshable);
		}.bind(this));
		return this.setProperty("refreshable", bRefreshable, true);
	};

	Reports.prototype.setOrgUnitID = function(sOrgUnitID) {
		this.sOrgUnitID = sOrgUnitID;
	};

	Reports.prototype.getOrgUnitID = function() {
		return this.sOrgUnitID;
	};

	Reports.prototype.setView = function(oView) {
		this.oView = oView;
	};

	Reports.prototype.getView = function() {
		return this.oView;
	};

	/////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	Reports.prototype.onPressRefresh = function(oEvent) {
		this._refreshOverview();
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	Reports.prototype._loadMainTemplate = function() {
		if (!this._pMainTemplateLoaded) {
			this._pMainTemplateLoaded = RequestUtil.loadXMLFragment(
				"mis.features.dashboards.Assurances.Historical.ReportTemplate", this, this.getId() + "--historicalReports"
			).then(function(oTemplate) {
				this.setAggregation("template", oTemplate);
				this._initializeControlsByID();
			}.bind(this));
		}
		return this._pMainTemplateLoaded;
	};

	Reports.prototype._initializeControlsByID = function() {
		let sIdPrefix = this.getId() + "--historicalReports--";
		let oCore = sap.ui.getCore();
		// initialize charts
		this._oOpenFindingGraph = oCore.byId(sIdPrefix + "idOpenFindingChart");
		this._oRedFindingGraph = oCore.byId(sIdPrefix + "idRedFindingChart");
		this._oFindingWithoutActionInternalGraph = oCore.byId(sIdPrefix + "idFindingWithoutActionInternalChart");
		this._oFindingWithoutActionExternalGraph = oCore.byId(sIdPrefix + "idFindingWithoutActionExternalChart");
		this._oNewFindingGraph = oCore.byId(sIdPrefix + "idNewFindingChart");
		this._oClosedFindingGraph = oCore.byId(sIdPrefix + "idClosedFindingChart");
		this._oOpenFindingInternalGraph = oCore.byId(sIdPrefix + "idOpenFindingInternalChart");
		this._oOpenFindingExternalGraph = oCore.byId(sIdPrefix + "idOpenFindingExternalChart");
		this._oOverdueActionGraph = oCore.byId(sIdPrefix + "idOverdueActionChart");
		this._oOverdueActionInternalGraph = oCore.byId(sIdPrefix + "idOverdueActionInternalChart");
		this._oOverdueActionExternalGraph = oCore.byId(sIdPrefix + "idOverdueActionExternalChart");
		this._oOverdueActionInternalActivityGraph = oCore.byId(sIdPrefix + "idOverdueActionInternalActivityChart");
		this._oOverdueActionExternalActivityGraph = oCore.byId(sIdPrefix + "idOverdueActionExternalActivityChart");
		this._oOverdueActionInternalActivityOrgLevelGraph = oCore.byId(sIdPrefix + "idOverdueActionInternalActivityOrgLevelChart");
		this._oOverdueActionExternalActivityOrgLevelGraph = oCore.byId(sIdPrefix + "idOverdueActionExternalActivityOrgLevelChart");
		// initialize chart tiles
		this._oOpenFindingTile = oCore.byId(sIdPrefix + "idOpenFindingTile");
		this._oRedFindingTile = oCore.byId(sIdPrefix + "idRedFindingTile");
		this._oFindingWithoutActionInternalTile = oCore.byId(sIdPrefix + "idFindingWithoutActionInternalTile");
		this._oFindingWithoutActionExternalTile = oCore.byId(sIdPrefix + "idFindingWithoutActionExternalTile");
		this._oNewFindingTile = oCore.byId(sIdPrefix + "idNewFindingTile");
		this._oClosedFindingTile = oCore.byId(sIdPrefix + "idClosedFindingTile");
		this._oOpenFindingInternalTile = oCore.byId(sIdPrefix + "idOpenFindingInternalTile");
		this._oOpenFindingExternalTile = oCore.byId(sIdPrefix + "idOpenFindingExternalTile");
		this._oOverdueActionTile = oCore.byId(sIdPrefix + "idOverdueActionTile");
		this._oOverdueActionInternalTile = oCore.byId(sIdPrefix + "idOverdueActionInternalTile");
		this._oOverdueActionExternalTile = oCore.byId(sIdPrefix + "idOverdueActionExternalTile");
		this._oOverdueActionInternalActivityTile = oCore.byId(sIdPrefix + "idOverdueActionInternalActivityTile");
		this._oOverdueActionExternalActivityTile = oCore.byId(sIdPrefix + "idOverdueActionExternalActivityTile");
		this._oOverdueActionInternalActivityOrgLevelTile = oCore.byId(sIdPrefix + "idOverdueActionInternalActivityOrgLevelTile");
		this._oOverdueActionExternalActivityOrgLevelTile = oCore.byId(sIdPrefix + "idOverdueActionExternalActivityOrgLevelTile");
		// initialize global filter icon
		this._oGlobalFilterButton = oCore.byId(sIdPrefix + "idGlobalFilter");

	};

	Reports.prototype.onPressSubLevel = function(oEvent) {
		this.getModel("display").setProperty("/bSubLevelBtnPressed", oEvent.getSource().getPressed());
		this._refreshOverview();
	};

	Reports.prototype._loadGraphicalData = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this.commonFilters = {
			"InclSublevels": this.getModel("display").getProperty("/bSubLevelBtnPressed")
		};
		jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
			oRequestHandle.abort();
		});
		this.mRequestHandles = {};
		let aFilters = [];
		aFilters.push(new Filter("MISSolutionID", FilterOperator.EQ, constants.MIS_SOLUTIONS.A2A));
		aFilters.push(new Filter("PeriodID", FilterOperator.EQ, constants.PERIODS.CURRENT_ID));
		this.getModel().read("/OrgUnitSet", {
			filters: aFilters,
			success: function(oData) {
				this.getModel("display").setProperty("/orgData", oData.results);
			}.bind(this)
		});

		this.filterString = oBundle.getText("globalFilters");
		let iQueryPos = location.hash.indexOf("?");
		if (iQueryPos > -1) {
			let sState = URI.parseQuery(location.hash.substr(iQueryPos)).l;
			if (sState) {
				let mState = DashboardLinkUtil.bindFromHashURL(sState, {
					sGlobalFilterString: "",
					sOpenFindingTileFilterTooltip: "",
					sRedFindingTileFilterTooltip: "",
					sFindingWithoutActionInternalTileFilterTooltip: "",
					sFindingWithoutActionExternalTileFilterTooltip: "",
					sNewFindingTileFilterTooltip: "",
					sClosedFindingTileFilterTooltip: "",
					sOpenFindingInternalTileFilterTooltip: "",
					sOpenFindingExternalTileFilterTooltip: "",
					sOverdueActionTileFilterTooltip: "",
					sOverdueActionInternalTileFilterTooltip: "",
					sOverdueActionExternalTileFilterTooltip: "",
					sOverdueActionInternalActivityTileFilterTooltip: "",
					sOverdueActionExternalActivityTileFilterTooltip: "",
					sOverdueActionInternalActivityOrgLevelTileFilterTooltip: "",
					sOverdueActionExternalActivityOrgLevelTileFilterTooltip: "",
					historicalReportViewFilters: [],
					aGlobalFilters: [],

					aOpenFindingFilters: [],
					bOpenFindingFilterApplied: "",
					bOpenFindingFilterIconChanged: "",
					bOpenFindingTileVisible: "",

					aRedFindingFilters: [],
					bRedFindingFilterApplied: "",
					bRedFindingFilterIconChanged: "",
					bRedFindingTileVisible: "",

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

					aOpenFindingInternalFilters: [],
					bOpenFindingInternalFilterApplied: "",
					bOpenFindingInternalFilterIconChanged: "",
					bOpenFindingInternalTileVisible: "",

					aOpenFindingExternalFilters: [],
					bOpenFindingExternalFilterApplied: "",
					bOpenFindingExternalFilterIconChanged: "",
					bOpenFindingExternalTileVisible: "",

					aOverdueActionFilters: [],
					bOverdueActionFilterApplied: "",
					bOverdueActionFilterIconChanged: "",
					bOverdueActionTileVisible: "",

					aOverdueActionInternalFilters: [],
					bOverdueActionInternalFilterApplied: "",
					bOverdueActionInternalFilterIconChanged: "",
					bOverdueActionInternalTileVisible: "",

					aOverdueActionExternalFilters: [],
					bOverdueActionExternalFilterApplied: "",
					bOverdueActionExternalFilterIconChanged: "",
					bOverdueActionExternalTileVisible: "",

					aOverdueActionInternalActivityFilters: [],
					bOverdueActionInternalActivityFilterApplied: "",
					bOverdueActionInternalActivityFilterIconChanged: "",
					bOverdueActionInternalActivityTileVisible: "",

					aOverdueActionExternalActivityFilters: [],
					bOverdueActionExternalActivityFilterApplied: "",
					bOverdueActionExternalActivityFilterIconChanged: "",
					bOverdueActionExternalActivityTileVisible: "",

					aOverdueActionInternalActivityOrgLevelFilters: [],
					bOverdueActionInternalActivityOrgLevelFilterApplied: "",
					bOverdueActionInternalActivityOrgLevelFilterIconChanged: "",
					bOverdueActionInternalActivityOrgLevelTileVisible: "",

					aOverdueActionExternalActivityOrgLevelFilters: [],
					bOverdueActionExternalActivityOrgLevelFilterApplied: "",
					bOverdueActionExternalActivityOrgLevelFilterIconChanged: "",
					bOverdueActionExternalActivityOrgLevelTileVisible: "",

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
				this._loadOpenFindingTileGraph();
				this._loadRedFindingTileGraph();
				this._loadFindingWithoutActionInternalTileGraph();
				this._loadFindingWithoutActionExternalTileGraph();
				this._loadNewFindingTileGraph();
				this._loadClosedFindingTileGraph();
				this._loadOpenFindingInternalTileGraph();
				this._loadOpenFindingExternalTileGraph();
				this._loadOverdueActionTileGraph();
				this._loadOverdueActionInternalTileGraph();
				this._loadOverdueActionExternalTileGraph();
				this._loadOverdueActionInternalActivityTileGraph();
				this._loadOverdueActionExternalActivityTileGraph();
				this._loadOverdueActionInternalActivityOrgLevelTileGraph();
				this._loadOverdueActionExternalActivityOrgLevelTileGraph();
			}
		}
	};

	Reports.prototype.covertDateFormatToString = function(sDate) {
		// Create an array of month names
		const monthNames = [
			'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
			'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
		];
		// Get the month name based on the month number
		return isNaN(Number(sDate)) ? sDate : monthNames[parseInt(sDate.slice(4, 6), 10) - 1] + "-" + sDate.slice(2, 4);
	};

	Reports.prototype.onDataSelect = function(oEvent) {
		let sMeasurement = oEvent.getParameter("data")[0].data.measureNames;
		if (oEvent.getSource().getId().indexOf("idOpenFindingChart") >= 0 ||
			oEvent.getSource().getId().indexOf("idRedFindingChart") >= 0 ||
			oEvent.getSource().getId().indexOf("idFindingWithoutActionInternalChart") >= 0 ||
			oEvent.getSource().getId().indexOf("idFindingWithoutActionExternalChart") >= 0 ||
			oEvent.getSource().getId().indexOf("idClosedFindingChart") >= 0 ||
			oEvent.getSource().getId().indexOf("idNewFindingChart") >= 0 ||
			oEvent.getSource().getId().indexOf("idOverdueActionInternalChart") >= 0 ||
			oEvent.getSource().getId().indexOf("idOverdueActionExternalChart") >= 0 ||
			oEvent.getSource().getId().indexOf("idOverdueActionChart") >= 0) {
			oEvent.getSource().vizSelection(oEvent.getSource().getModel("aTileData").getData(), {
				"clearSelection": true
			});
			let orgExistenncy = this.getModel("display").getProperty("/orgData").find((item) => item.OrgID === sMeasurement);
			if (orgExistenncy) {
				sap.m.URLHelper.redirect("#/A2A/" + sMeasurement + "/CURRENT?tab=Assurance&subTab=HistoricalReports", true);
			} else {
				MessageToast.show("Org Unit " + oEvent.getParameter("data")[0].data.measureNames +
					" does not exist in the current Organizational Structure.");
			}
		}

	};

	Reports.prototype._calculateFilter = function(oAdditionalFilter, oTileFilter) {
		if (oTileFilter) {
			for (let i in oAdditionalFilter) {
				oTileFilter.forEach(function(filter) {
					if (filter.getCustomData()[0].getKey() === "FilterRiskCategoryID" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()].push("(" + filter.getProperty("key").toString() + "." + filter
							.getProperty("text").toString() + ")");
					}
					if (filter.getCustomData()[0].getKey() === "ActivityTypeID" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
					}
					if (filter.getCustomData()[0].getKey() === "ActivityTypeIDInternal" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
					}
					if (filter.getCustomData()[0].getKey() === "ActivityTypeIDExternal" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
					}
					if (filter.getCustomData()[0].getKey() === "FindingFilterFunctionAreaID" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("text").toString());
					}
				});
			}
		};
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
						if (key === "InclStartDate") {
							oFilters.push(new Filter("InclStartDate", FilterOperator.EQ, true));
						} else {
							oFilters.push(new Filter(key, FilterOperator.EQ, value));
						}
					}
				}
			});
		}
		return oFilters;
	};

	Reports.prototype._generateColorPaleteForGraph = function(oData) {
		let colorPalete = [];
		let fixedColorPallete = [
			'#ffa0b4', '#198ca9', '#BBD0FB', '#f6d5a2', '#4BB87C', '#F6DD63', '#F7B9A3', '#d4d6db',
			'#1761F5', '#ff023e', '#D27CFE', '#54E5EA', '#ff7f11',
			'#2ECC71', '#E74C3C', '#3498DB', '#F1C40F', '#9B59B6', '#1ABC9C', '#ECF0F1',
			'#E67E22', '#95A5A6', '#C0392B', '#2980B9', '#16A085', '#F39C12', '#34495E',
			'#8E44AD', '#D35400', '#7F8C8D', '#27AE60', '#E82C0C'
		];
		let uKeyObjArray = [];
		let aCurrentOrgStructures = [];
		oData.results[oData.results.length - 1].SnapshotOrgUnit.results.forEach(function(uKey) {
			if (uKey.OrgID !== "") {
				uKeyObjArray.push({
					OrgColor: uKey.OrgColor,
					OrgShort: uKey.OrgShort,
					OrgID: uKey.OrgID
				});
				aCurrentOrgStructures.push({
					OrgID: uKey.OrgID
				});
			}
		});
		for (let ind = 0; ind < oData.results.length - 1; ind++) {
			oData.results[ind].SnapshotOrgUnit.results.forEach(function(orgLevel) {
				if (orgLevel.OrgShort !== "") {
					let sameOrgIditem = uKeyObjArray.find((item) => item.OrgID === orgLevel.OrgID);
					if (sameOrgIditem === undefined) {
						uKeyObjArray.push({
							OrgColor: orgLevel.OrgColor,
							OrgShort: orgLevel.OrgShort,
							OrgID: orgLevel.OrgID
						});
					}
				}

			});
		}
		const hexPattern = /^#([0-9A-Fa-f]{3}){1,2}$/;
		for (let index = 0; index < uKeyObjArray.length; index++) {
			if (uKeyObjArray[index].OrgColor !== "" && hexPattern.test(uKeyObjArray[index].OrgColor)) {
				if (!colorPalete.includes(uKeyObjArray[index].OrgColor.toLowerCase())) {
					colorPalete.push(uKeyObjArray[index].OrgColor.toLowerCase());
				} else {
					let duplicateOrgUnits = aCurrentOrgStructures.filter(item => item.OrgID === uKeyObjArray[index].OrgID);
					if (uKeyObjArray[index].OrgColor !== "" && duplicateOrgUnits) {
						colorPalete.push(uKeyObjArray[index].OrgColor.toLowerCase());
					} else {
						let randomArray = fixedColorPallete.filter(value => !colorPalete.includes(value));
						if (randomArray.length > 0) {
							// Select a random value from the filtered array
							let randomIndex = Math.floor(Math.random() * randomArray.length);
							let randomValue = randomArray[randomIndex];
							// uKeyObjArray[index].OrgColor = randomValue;
							colorPalete.push(randomValue);
						}
					}

				}

			} else {
				let randomArray = fixedColorPallete.filter(value => !colorPalete.includes(value));
				if (randomArray.length > 0) {
					// Select a random value from the filtered array
					let randomIndex = Math.floor(Math.random() * randomArray.length);
					let randomValue = randomArray[randomIndex];
					// uKeyObjArray[index].OrgColor = randomValue;
					colorPalete.push(randomValue);
				}
			}
		}
		return colorPalete.length === 0 ? fixedColorPallete : colorPalete;
	};


	/////////////////////////////////////////////////// Get Link ///////////////////////////////////////////////////////////////



	//////////////////////////////////////////////// Methods for loading Tile Data //////////////////////////////////////////////////

	// Open finding tile starts 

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
				ChartSettings.setAssuranceTrendChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING,
					sTitle: oBundle.getText("assuranceActivityTileTitle"),
					aData: this.getModel("display").getProperty("/oOpenFindingTileData"),
					oControl: this._oOpenFindingGraph,
					oModel: this.getModel(),
					bDialogMode: false,
					colorPalette: this.aOpenFindingColorPalette
				});
			} else {
				this._oOpenFindingTile.removeStyleClass("misAssActivityTile");
				this._oOpenFindingGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOpenFindingTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aOpenFindingFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.ALL).map(item => item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aOpenFindingFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOpenFindingFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				"StatusID": ["WAIT", "STARTED"]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "OpenFindingGroup",
					urlParameters: {
						"$expand": "SnapshotOverall/SnapshotOrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.SnapshotOverall.results.length > 0) {
							oData.SnapshotOverall.results.forEach(function(child) {
								child.PeriodID = this.covertDateFormatToString(child.PeriodID);
								if (child.SnapshotOrgUnit.results.length === 0) {
									child.SnapshotOrgUnit.results.push({
										OrgColor: "",
										OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS
												.A2A +
												"',PeriodID='" +
												constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty(
													"/sOrgID") +
												"')")
											.OrgNameShort,
										OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
										OrgSpeciCount: 0
									});
								}
								child.SnapshotOrgUnit.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.OrgSpeciCount;
								});

							}.bind(this));
						}
						this.aOpenFindingColorPalette = this._generateColorPaleteForGraph(oData.SnapshotOverall);
						this.getModel("display").setProperty("/oOpenFindingTileData", iCount === 0 ? [] : oData
							.SnapshotOverall);
						this.getModel("display").setProperty("/bOpenFindingTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotOverall);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Open finding tile ends

	// Red finding tile starts

	Reports.prototype._loadRedFindingTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oRedFindingTile.setBusy(true);
		this._getDataForRedFindingTile().then(function(oData) {
			this._oRedFindingTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oRedFindingTile.addStyleClass("misAssActivityTile");
					this._oRedFindingGraph.setWidth("36rem");
				} else {
					this._oRedFindingTile.removeStyleClass("misAssActivityTile");
					this._oRedFindingGraph.setWidth("18rem");
				}
				ChartSettings.setAssuranceTrendChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.RED_FINDING,
					sTitle: oBundle.getText("assuranceRedFindingTitle"),
					aData: this.getModel("display").getProperty("/oRedFindingTileData"),
					oControl: this._oRedFindingGraph,
					oModel: this.getModel(),
					bDialogMode: false,
					colorPalette: this.aRedFindingColorPalette
				});
			} else {
				this._oRedFindingTile.removeStyleClass("misAssActivityTile");
				this._oRedFindingGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForRedFindingTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aRedFindingFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.ALL).map(item => item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aRedFindingFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aRedFindingFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				ClassificationID: "RED",
				"StatusID": ["WAIT", "STARTED"]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "RedFindingGroup",
					urlParameters: {
						"$expand": "SnapshotOverall/SnapshotOrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.SnapshotOverall.results.length > 0) {
							oData.SnapshotOverall.results.forEach(function(child) {
								child.PeriodID = this.covertDateFormatToString(child.PeriodID);
								if (child.SnapshotOrgUnit.results.length === 0) {
									child.SnapshotOrgUnit.results.push({
										OrgColor: "",
										OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS
												.A2A +
												"',PeriodID='" +
												constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty(
													"/sOrgID") +
												"')")
											.OrgNameShort,
										OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
										OrgSpeciCount: 0
									});
								}
								child.SnapshotOrgUnit.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.OrgSpeciCount;
								});

							}.bind(this));
						}
						this.aRedFindingColorPalette = this._generateColorPaleteForGraph(oData.SnapshotOverall);
						this.getModel("display").setProperty("/oRedFindingTileData", iCount === 0 ? [] : oData
							.SnapshotOverall);
						this.getModel("display").setProperty("/bRedFindingTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotOverall);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Red Finding tile ends


	// Findings without Actions Internal tile starts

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
				ChartSettings.setAssuranceTrendChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH,
					sTitle: oBundle.getText("assuranceFindingActionTileTitle"),
					aData: this.getModel("display").getProperty("/oFindingWithoutActionInternalTileData"),
					oControl: this._oFindingWithoutActionInternalGraph,
					oModel: this.getModel(),
					bDialogMode: false,
					colorPalette: this.aFindingWithoutActionInternalColorPalette
				});
			} else {
				this._oFindingWithoutActionInternalTile.removeStyleClass("misAssActivityTile");
				this._oFindingWithoutActionInternalGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForFindingWithoutActionInternalTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aFindingWithoutActionInternalFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.INTERNAL_AUDIT).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aFindingWithoutActionInternalFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aFindingWithoutActionInternalFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				NotificationID: "ISWITHOUTACTION",
				ClassificationID: ["RED", "YELLOW"],
				"StatusID": ["WAIT", "STARTED"]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "FindingWithoutActionInternalGroup",
					urlParameters: {
						"$expand": "SnapshotOverall/SnapshotOrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.SnapshotOverall.results.length > 0) {
							oData.SnapshotOverall.results.forEach(function(child) {
								child.PeriodID = this.covertDateFormatToString(child.PeriodID);
								if (child.SnapshotOrgUnit.results.length === 0) {
									child.SnapshotOrgUnit.results.push({
										OrgColor: "",
										OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS
												.A2A +
												"',PeriodID='" +
												constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty(
													"/sOrgID") +
												"')")
											.OrgNameShort,
										OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
										OrgSpeciCount: 0
									});
								}
								child.SnapshotOrgUnit.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.OrgSpeciCount;
								});

							}.bind(this));
						}
						this.aFindingWithoutActionInternalColorPalette = this._generateColorPaleteForGraph(oData.SnapshotOverall);
						this.getModel("display").setProperty("/oFindingWithoutActionInternalTileData", iCount === 0 ? [] : oData
							.SnapshotOverall);
						this.getModel("display").setProperty("/bFindingWithoutActionInternalTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotOverall);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Finding without Action Internal tile ends

	// Findings without Actions External tile starts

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
				ChartSettings.setAssuranceTrendChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH,
					sTitle: oBundle.getText("assuranceFindingWoActionsExternalTileTitle"),
					aData: this.getModel("display").getProperty("/oFindingWithoutActionExternalTileData"),
					oControl: this._oFindingWithoutActionExternalGraph,
					oModel: this.getModel(),
					bDialogMode: false,
					colorPalette: this.aFindingWithoutActionExternalColorPalette
				});
			} else {
				this._oFindingWithoutActionExternalTile.removeStyleClass("misAssActivityTile");
				this._oFindingWithoutActionExternalGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForFindingWithoutActionExternalTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aFindingWithoutActionExternalFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.EXTERNAL_AUDIT).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aFindingWithoutActionExternalFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aFindingWithoutActionExternalFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				NotificationID: "ISWITHOUTACTION",
				ClassificationID: ["RED", "YELLOW"],
				"StatusID": ["WAIT", "STARTED"]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "FindingWithoutActionExternalGroup",
					urlParameters: {
						"$expand": "SnapshotOverall/SnapshotOrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.SnapshotOverall.results.length > 0) {
							oData.SnapshotOverall.results.forEach(function(child) {
								child.PeriodID = this.covertDateFormatToString(child.PeriodID);
								if (child.SnapshotOrgUnit.results.length === 0) {
									child.SnapshotOrgUnit.results.push({
										OrgColor: "",
										OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS
												.A2A +
												"',PeriodID='" +
												constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty(
													"/sOrgID") +
												"')")
											.OrgNameShort,
										OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
										OrgSpeciCount: 0
									});
								}
								child.SnapshotOrgUnit.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.OrgSpeciCount;
								});

							}.bind(this));
						}
						this.aFindingWithoutActionExternalColorPalette = this._generateColorPaleteForGraph(oData.SnapshotOverall);
						this.getModel("display").setProperty("/oFindingWithoutActionExternalTileData", iCount === 0 ? [] : oData
							.SnapshotOverall);
						this.getModel("display").setProperty("/bFindingWithoutActionExternalTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotOverall);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Finding without Action External tile ends

	//New finding tile starts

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
				ChartSettings.setAssuranceTrendChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.NEW_FINDINGS,
					sTitle: oBundle.getText("assuNewFindingTileTitle"),
					aData: this.getModel("display").getProperty("/oNewFindingTileData"),
					oControl: this._oNewFindingGraph,
					oModel: this.getModel(),
					bDialogMode: false,
					colorPalette: this.aNewFindingColorPalette
				});
			} else {
				this._oNewFindingTile.removeStyleClass("misAssActivityTile");
				this._oNewFindingGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForNewFindingTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aNewFindingFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.ALL).map(item => item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aNewFindingFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aNewFindingFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				"InclStartDate": true,
				"StatusID": ["WAIT", "STARTED"]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "NewFindingGroup",
					urlParameters: {
						"$expand": "SnapshotOverall/SnapshotOrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.SnapshotOverall.results.length > 0) {
							oData.SnapshotOverall.results.forEach(function(child) {
								child.PeriodID = this.covertDateFormatToString(child.PeriodID);
								if (child.SnapshotOrgUnit.results.length === 0) {
									child.SnapshotOrgUnit.results.push({
										OrgColor: "",
										OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS
												.A2A +
												"',PeriodID='" +
												constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty(
													"/sOrgID") +
												"')")
											.OrgNameShort,
										OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
										OrgSpeciCount: 0
									});
								}
								child.SnapshotOrgUnit.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.OrgSpeciCount;
								});

							}.bind(this));
						}
						this.aNewFindingColorPalette = this._generateColorPaleteForGraph(oData.SnapshotOverall);
						this.getModel("display").setProperty("/oNewFindingTileData", iCount === 0 ? [] : oData
							.SnapshotOverall);
						this.getModel("display").setProperty("/bNewFindingTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotOverall);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// New finding tile ends

	// Closed finding tile starts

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
				ChartSettings.setAssuranceTrendChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.CLOSED_FINDINGS,
					sTitle: oBundle.getText("assuClosedFindingTileTitle"),
					aData: this.getModel("display").getProperty("/oClosedFindingTileData"),
					oControl: this._oClosedFindingGraph,
					oModel: this.getModel(),
					bDialogMode: false,
					colorPalette: this.aClosedFindingColorPalette
				});
			} else {
				this._oClosedFindingTile.removeStyleClass("misAssActivityTile");
				this._oClosedFindingGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForClosedFindingTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aClosedFindingFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.ALL).map(item => item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aClosedFindingFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aClosedFindingFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				StatusID: ["CLOSED"]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "ClosedFindingGroup",
					urlParameters: {
						"$expand": "SnapshotOverall/SnapshotOrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.SnapshotOverall.results.length > 0) {
							oData.SnapshotOverall.results.forEach(function(child) {
								child.PeriodID = this.covertDateFormatToString(child.PeriodID);
								if (child.SnapshotOrgUnit.results.length === 0) {
									child.SnapshotOrgUnit.results.push({
										OrgColor: "",
										OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS
												.A2A +
												"',PeriodID='" +
												constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty(
													"/sOrgID") +
												"')")
											.OrgNameShort,
										OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
										OrgSpeciCount: 0
									});
								}
								child.SnapshotOrgUnit.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.OrgSpeciCount;
								});

							}.bind(this));
						}
						this.aClosedFindingColorPalette = this._generateColorPaleteForGraph(oData.SnapshotOverall);
						this.getModel("display").setProperty("/oClosedFindingTileData", iCount === 0 ? [] : oData
							.SnapshotOverall);
						this.getModel("display").setProperty("/bClosedFindingTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotOverall);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Closed finding tile ends

	// Open finding internal tile starts

	Reports.prototype._loadOpenFindingInternalTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oOpenFindingInternalTile.setBusy(true);
		this._getDataForOpenFindingInternalTile().then(function(oData) {
			this._oOpenFindingInternalTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length >= 5) {
					this._oOpenFindingInternalTile.addStyleClass("misAssActivityTile");
					this._oOpenFindingInternalGraph.setWidth("36rem");
				} else {
					this._oOpenFindingInternalTile.removeStyleClass("misAssActivityTile");
					this._oOpenFindingInternalGraph.setWidth("18rem");
				}
				ChartSettings.setAssuranceInternalExternalChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_INTERNAL_AUDIT,
					sTitle: oBundle.getText("assuOpenFindingInternalTileTitle"),
					aData: this.getModel("display").getProperty("/oOpenFindingInternalTileData"),
					oControl: this._oOpenFindingInternalGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oOpenFindingInternalTile.removeStyleClass("misAssActivityTile");
				this._oOpenFindingInternalGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOpenFindingInternalTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aOpenFindingInternalFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.INTERNAL_AUDIT).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aOpenFindingInternalFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOpenFindingInternalFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				StatusID: ["WAIT", "STARTED"]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "OpenFindingInternalGroup",
					urlParameters: {
						"$expand": "SnapshotClassification/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						oData.SnapshotClassification.results.forEach(function(child) {
							child.PeriodID = this.covertDateFormatToString(child.PeriodID);
							if (child.OrgShort !== undefined && child.OrgShort === "") {
								child.OrgShort = this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS.A2A +
										"',PeriodID='" +
										constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty("/sOrgID") + "')")
									.OrgNameShort;
								child.OrgID = this.getModel("viewModel").getProperty("/sOrgID");
								if (child.Classification.results.length === 0) {
									child.Classification.results = ["YELLOW", "GREEN", "RED"].map(function(item) {
										return {
											ClassificationCount: 0,
											ClassificationName: item
										};
									});
								}

							}
							child.Classification.results.forEach(function(innerChild) {
								iCount = iCount + innerChild.ClassificationCount;
							});

						}.bind(this));
						this.getModel("display").setProperty("/oOpenFindingInternalTileData", iCount === 0 ? [] : oData
							.SnapshotClassification);
						this.getModel("display").setProperty("/bOpenFindingInternalTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotClassification);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Open finding internal tile ends

	// Open finding external tile starts

	Reports.prototype._loadOpenFindingExternalTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oOpenFindingExternalTile.setBusy(true);
		this._getDataForOpenFindingExternalTile().then(function(oData) {
			this._oOpenFindingExternalTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length >= 5) {
					this._oOpenFindingExternalTile.addStyleClass("misAssActivityTile");
					this._oOpenFindingExternalGraph.setWidth("36rem");
				} else {
					this._oOpenFindingExternalTile.removeStyleClass("misAssActivityTile");
					this._oOpenFindingExternalGraph.setWidth("18rem");
				}
				ChartSettings.setAssuranceInternalExternalChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_EXTERNAL_AUDIT,
					sTitle: oBundle.getText("assuOpenFindingExternalTileTitle"),
					aData: this.getModel("display").getProperty("/oOpenFindingExternalTileData"),
					oControl: this._oOpenFindingExternalGraph,
					oModel: this.getModel(),
					bDialogMode: false
				});
			} else {
				this._oOpenFindingExternalTile.removeStyleClass("misAssActivityTile");
				this._oOpenFindingExternalGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOpenFindingExternalTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aOpenFindingExternalFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.EXTERNAL_AUDIT).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aOpenFindingExternalFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOpenFindingExternalFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				StatusID: ["WAIT", "STARTED"]
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='FI',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "OpenFindingExternalGroup",
					urlParameters: {
						"$expand": "SnapshotClassification/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						oData.SnapshotClassification.results.forEach(function(child) {
							child.PeriodID = this.covertDateFormatToString(child.PeriodID);
							if (child.OrgShort !== undefined && child.OrgShort === "") {
								child.OrgShort = this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS.A2A +
										"',PeriodID='" +
										constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty("/sOrgID") + "')")
									.OrgNameShort;
								child.OrgID = this.getModel("viewModel").getProperty("/sOrgID");
								if (child.Classification.results.length === 0) {
									child.Classification.results = ["YELLOW", "GREEN", "RED"].map(function(item) {
										return {
											ClassificationCount: 0,
											ClassificationName: item
										};
									});
								}
							}
							child.Classification.results.forEach(function(innerChild) {
								iCount = iCount + innerChild.ClassificationCount;
							});
						}.bind(this));
						this.getModel("display").setProperty("/oOpenFindingExternalTileData", iCount === 0 ? [] : oData
							.SnapshotClassification);
						this.getModel("display").setProperty("/bOpenFindingExternalTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotClassification);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Open finding external tile ends

	// Overdue action tile starts

	Reports.prototype._loadOverdueActionTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oOverdueActionTile.setBusy(true);
		this._getDataForOverdueActionTile().then(function(oData) {
			this._oOverdueActionTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oOverdueActionTile.addStyleClass("misAssActivityTile");
					this._oOverdueActionGraph.setWidth("36rem");
				} else {
					this._oOverdueActionTile.removeStyleClass("misAssActivityTile");
					this._oOverdueActionGraph.setWidth("18rem");
				}
				ChartSettings.setAssuranceTrendChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_RED_YELLOW_GREEN_FINDINGS,
					sTitle: oBundle.getText("assuranceOverdueActionsRYGFindingsTileTitle"),
					aData: this.getModel("display").getProperty("/oOverdueActionTileData"),
					oControl: this._oOverdueActionGraph,
					oModel: this.getModel(),
					bDialogMode: false,
					colorPalette: this.aOverdueActionColorPalette
				});
			} else {
				this._oOverdueActionTile.removeStyleClass("misAssActivityTile");
				this._oOverdueActionGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOverdueActionTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aOverdueActionFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.ALL).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aOverdueActionFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				NotificationID: "ISOVERDUE"
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='A',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "OverdueActionGroup",
					urlParameters: {
						"$expand": "SnapshotOverall/SnapshotOrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.SnapshotOverall.results.length > 0) {
							oData.SnapshotOverall.results.forEach(function(child) {
								child.PeriodID = this.covertDateFormatToString(child.PeriodID);
								if (child.SnapshotOrgUnit.results.length === 0) {
									child.SnapshotOrgUnit.results.push({
										OrgColor: "",
										OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS
												.A2A +
												"',PeriodID='" +
												constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty(
													"/sOrgID") +
												"')")
											.OrgNameShort,
										OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
										OrgSpeciCount: 0
									});
								}
								child.SnapshotOrgUnit.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.OrgSpeciCount;
								});

							}.bind(this));
						}
						this.aOverdueActionColorPalette = this._generateColorPaleteForGraph(oData.SnapshotOverall);
						this.getModel("display").setProperty("/oOverdueActionTileData", iCount === 0 ? [] : oData
							.SnapshotOverall);
						this.getModel("display").setProperty("/bOverdueActionTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotOverall);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Overdue action tile ends

	// Overdue action internal tile starts

	Reports.prototype._loadOverdueActionInternalTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oOverdueActionInternalTile.setBusy(true);
		this._getDataForOverdueActionInternalTile().then(function(oData) {
			this._oOverdueActionInternalTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oOverdueActionInternalTile.addStyleClass("misAssActivityTile");
					this._oOverdueActionInternalGraph.setWidth("36rem");
				} else {
					this._oOverdueActionInternalTile.removeStyleClass("misAssActivityTile");
					this._oOverdueActionInternalGraph.setWidth("18rem");
				}
				ChartSettings.setAssuranceTrendChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL,
					sTitle: oBundle.getText("assuranceOverdueInternalTileTitle"),
					aData: this.getModel("display").getProperty("/oOverdueActionInternalTileData"),
					oControl: this._oOverdueActionInternalGraph,
					oModel: this.getModel(),
					bDialogMode: false,
					colorPalette: this.aOverdueActionInternalColorPalette
				});
			} else {
				this._oOverdueActionInternalTile.removeStyleClass("misAssActivityTile");
				this._oOverdueActionInternalGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOverdueActionInternalTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aOverdueActionInternalFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.INTERNAL_AUDIT).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aOverdueActionInternalFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionInternalFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				ClassificationID: ["RED", "YELLOW"],
				NotificationID: "ISOVERDUE"
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='A',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "OverdueActionInternalGroup",
					urlParameters: {
						"$expand": "SnapshotOverall/SnapshotOrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.SnapshotOverall.results.length > 0) {
							oData.SnapshotOverall.results.forEach(function(child) {
								child.PeriodID = this.covertDateFormatToString(child.PeriodID);
								if (child.SnapshotOrgUnit.results.length === 0) {
									child.SnapshotOrgUnit.results.push({
										OrgColor: "",
										OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS
												.A2A +
												"',PeriodID='" +
												constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty(
													"/sOrgID") +
												"')")
											.OrgNameShort,
										OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
										OrgSpeciCount: 0
									});
								}
								child.SnapshotOrgUnit.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.OrgSpeciCount;
								});

							}.bind(this));
						}
						this.aOverdueActionInternalColorPalette = this._generateColorPaleteForGraph(oData.SnapshotOverall);
						this.getModel("display").setProperty("/oOverdueActionInternalTileData", iCount === 0 ? [] : oData
							.SnapshotOverall);
						this.getModel("display").setProperty("/bOverdueActionInternalTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotOverall);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Overdue action internal tile ends

	// Overdue action external tile starts

	Reports.prototype._loadOverdueActionExternalTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oOverdueActionExternalTile.setBusy(true);
		this._getDataForOverdueActionExternalTile().then(function(oData) {
			this._oOverdueActionExternalTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length > 15) {
					this._oOverdueActionExternalTile.addStyleClass("misAssActivityTile");
					this._oOverdueActionExternalGraph.setWidth("36rem");
				} else {
					this._oOverdueActionExternalTile.removeStyleClass("misAssActivityTile");
					this._oOverdueActionExternalGraph.setWidth("18rem");
				}
				ChartSettings.setAssuranceTrendChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL,
					sTitle: oBundle.getText("assuranceOverdueExternalTileTitle"),
					aData: this.getModel("display").getProperty("/oOverdueActionExternalTileData"),
					oControl: this._oOverdueActionExternalGraph,
					oModel: this.getModel(),
					bDialogMode: false,
					colorPalette: this.aOverdueActionExternalColorPalette
				});
			} else {
				this._oOverdueActionExternalTile.removeStyleClass("misAssActivityTile");
				this._oOverdueActionExternalGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOverdueActionExternalTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aOverdueActionExternalFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.EXTERNAL_AUDIT).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aOverdueActionExternalFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionExternalFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				ClassificationID: ["RED", "YELLOW"],
				NotificationID: "ISOVERDUE"
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='A',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "OverdueActionExternalGroup",
					urlParameters: {
						"$expand": "SnapshotOverall/SnapshotOrgUnit"
					},
					success: function(oData) {
						let iCount = 0;
						if (oData.SnapshotOverall.results.length > 0) {
							oData.SnapshotOverall.results.forEach(function(child) {
								child.PeriodID = this.covertDateFormatToString(child.PeriodID);
								if (child.SnapshotOrgUnit.results.length === 0) {
									child.SnapshotOrgUnit.results.push({
										OrgColor: "",
										OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS
												.A2A +
												"',PeriodID='" +
												constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty(
													"/sOrgID") +
												"')")
											.OrgNameShort,
										OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
										OrgSpeciCount: 0
									});
								}
								child.SnapshotOrgUnit.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.OrgSpeciCount;
								});

							}.bind(this));
						}
						this.aOverdueActionExternalColorPalette = this._generateColorPaleteForGraph(oData.SnapshotOverall);
						this.getModel("display").setProperty("/oOverdueActionExternalTileData", iCount === 0 ? [] : oData
							.SnapshotOverall);
						this.getModel("display").setProperty("/bOverdueActionExternalTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotOverall);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Overdue action external tile ends

	// Overdue action internal activity type tile starts

	Reports.prototype._loadOverdueActionInternalActivityTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oOverdueActionInternalActivityTile.setBusy(true);
		this._getDataForOverdueActionInternalActivityTile().then(function(oData) {
			this._oOverdueActionInternalActivityTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length >= 5) {
					this._oOverdueActionInternalActivityTile.addStyleClass("misAssActivityTile");
					this._oOverdueActionInternalActivityGraph.setWidth("36rem");
				} else {
					this._oOverdueActionInternalActivityTile.removeStyleClass("misAssActivityTile");
					this._oOverdueActionInternalActivityGraph.setWidth("18rem");
				}
				ChartSettings.setAssuranceInternalExternalChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL_AUDIT,
					sTitle: oBundle.getText("assuOverdueActionInternalTileTitle"),
					aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityTileData"),
					oControl: this._oOverdueActionInternalActivityGraph,
					oModel: this.getModel(),
					bDialogMode: false,
				});
			} else {
				this._oOverdueActionInternalActivityTile.removeStyleClass("misAssActivityTile");
				this._oOverdueActionInternalActivityGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOverdueActionInternalActivityTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aOverdueActionInternalActivityFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.INTERNAL_AUDIT).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aOverdueActionInternalActivityFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionInternalActivityFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				NotificationID: "ISOVERDUE"
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='A',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "OverdueActionInternalActivityGroup",
					urlParameters: {
						"$expand": "SnapshotClassification/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						oData.SnapshotClassification.results.forEach(function(child) {
							child.PeriodID = this.covertDateFormatToString(child.PeriodID);
							if (child.OrgShort !== undefined && child.OrgShort === "") {
								child.OrgShort = this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS.A2A +
										"',PeriodID='" +
										constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty("/sOrgID") + "')")
									.OrgNameShort;
								child.OrgID = this.getModel("viewModel").getProperty("/sOrgID");
								if (child.Classification.results.length === 0) {
									child.Classification.results = ["YELLOW", "GREEN", "RED"].map(function(item) {
										return {
											ClassificationCount: 0,
											ClassificationName: item
										};
									});
								}
							}
							child.Classification.results.forEach(function(innerChild) {
								iCount = iCount + innerChild.ClassificationCount;
							});
						}.bind(this));
						this.getModel("display").setProperty("/oOverdueActionInternalActivityTileData", iCount === 0 ? [] : oData
							.SnapshotClassification);
						this.getModel("display").setProperty("/bOverdueActionInternalActivityTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotClassification);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Overdue action internal activity type tile ends

	// Overdue action external activity type tile starts

	Reports.prototype._loadOverdueActionExternalActivityTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oOverdueActionExternalActivityTile.setBusy(true);
		this._getDataForOverdueActionExternalActivityTile().then(function(oData) {
			this._oOverdueActionExternalActivityTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length >= 5) {
					this._oOverdueActionExternalActivityTile.addStyleClass("misAssActivityTile");
					this._oOverdueActionExternalActivityGraph.setWidth("36rem");
				} else {
					this._oOverdueActionExternalActivityTile.removeStyleClass("misAssActivityTile");
					this._oOverdueActionExternalActivityGraph.setWidth("18rem");
				}
				ChartSettings.setAssuranceInternalExternalChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL_AUDIT,
					sTitle: oBundle.getText("assuOverdueActionExternalTileTitle"),
					aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityTileData"),
					oControl: this._oOverdueActionExternalActivityGraph,
					oModel: this.getModel(),
					bDialogMode: false,
				});
			} else {
				this._oOverdueActionExternalActivityTile.removeStyleClass("misAssActivityTile");
				this._oOverdueActionExternalActivityGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOverdueActionExternalActivityTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aOverdueActionExternalActivityFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.EXTERNAL_AUDIT).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aOverdueActionExternalActivityFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionExternalActivityFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				NotificationID: "ISOVERDUE"
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='A',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "OverdueActionExternalActivityGroup",
					urlParameters: {
						"$expand": "SnapshotClassification/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						oData.SnapshotClassification.results.forEach(function(child) {
							child.PeriodID = this.covertDateFormatToString(child.PeriodID);
							if (child.OrgShort !== undefined && child.OrgShort === "") {
								child.OrgShort = this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS.A2A +
										"',PeriodID='" +
										constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty("/sOrgID") + "')")
									.OrgNameShort;
								child.OrgID = this.getModel("viewModel").getProperty("/sOrgID");
								if (child.Classification.results.length === 0) {
									child.Classification.results = ["YELLOW", "GREEN", "RED"].map(function(item) {
										return {
											ClassificationCount: 0,
											ClassificationName: item
										};
									});
								}
							}
							child.Classification.results.forEach(function(innerChild) {
								iCount = iCount + innerChild.ClassificationCount;
							});
						}.bind(this));
						this.getModel("display").setProperty("/oOverdueActionExternalActivityTileData", iCount === 0 ? [] : oData
							.SnapshotClassification);
						this.getModel("display").setProperty("/bOverdueActionExternalActivityTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotClassification);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Overdue action external activity type tile ends

	// Overdue action internal activity org level tile starts

	Reports.prototype._loadOverdueActionInternalActivityOrgLevelTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oOverdueActionInternalActivityOrgLevelTile.setBusy(true);
		this._getDataForOverdueActionInternalActivityOrgLevelTile().then(function(oData) {
			this._oOverdueActionInternalActivityOrgLevelTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length >= 5) {
					this._oOverdueActionInternalActivityOrgLevelTile.addStyleClass("misAssActivityTile");
					this._oOverdueActionInternalActivityOrgLevelGraph.setWidth("36rem");
				} else {
					this._oOverdueActionInternalActivityOrgLevelTile.removeStyleClass("misAssActivityTile");
					this._oOverdueActionInternalActivityOrgLevelGraph.setWidth("18rem");
				}
				ChartSettings.setOverdueActionChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_INTERNAL,
					sTitle: oBundle.getText("assuranceOverdueActionTileTitle"),
					aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityOrgLevelTileData"),
					oControl: this._oOverdueActionInternalActivityOrgLevelGraph,
					oModel: this.getModel(),
					bDialogMode: false,
				});
			} else {
				this._oOverdueActionInternalActivityOrgLevelTile.removeStyleClass("misAssActivityTile");
				this._oOverdueActionInternalActivityOrgLevelGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOverdueActionInternalActivityOrgLevelTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aOverdueActionInternalActivityOrgLevelFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.INTERNAL_AUDIT).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aOverdueActionInternalActivityOrgLevelFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionInternalActivityOrgLevelFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				NotificationID: "ISOVERDUE",
				SnapshotPeriod: 2
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='A',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "OverdueActionInternalActivityOrgLevelGroup",
					urlParameters: {
						"$expand": "SnapshotClassifOrgUnit/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						let aClassifications = ["GREEN", "YELLOW", "RED"].map(function(item) {
							return {
								ClassificationCount: 0,
								ClassificationName: item
							};
						});
						if (oData.SnapshotClassifOrgUnit.results.length === 0) {
							oData.SnapshotClassifOrgUnit.results.push({
								OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS.A2A +
										"',PeriodID='" +
										constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty("/sOrgID") + "')")
									.OrgNameShort,
								OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
								Classification: {
									results: aClassifications
								}
							});
						} else {
							oData.SnapshotClassifOrgUnit.results.forEach(function(child) {
								if (child.OrgShort !== undefined && child.OrgShort === "") {
									child.OrgShort = this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS.A2A +
											"',PeriodID='" +
											constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty("/sOrgID") +
											"')")
										.OrgNameShort;
									child.OrgID = this.getModel("viewModel").getProperty("/sOrgID");
									if (child.Classification.results.length === 0) {
										child.Classification.results = aClassifications;
									}

								}
								child.Classification.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.ClassificationCount;
								});
							}.bind(this));
						}
						this.getModel("display").setProperty("/oOverdueActionInternalActivityOrgLevelTileData", iCount === 0 ? [] : oData
							.SnapshotClassifOrgUnit);
						this.getModel("display").setProperty("/bOverdueActionInternalActivityOrgLevelTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotClassifOrgUnit);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Overdue action internal activity org level tile ends

	// Overdue action external activity org level tile starts

	Reports.prototype._loadOverdueActionExternalActivityOrgLevelTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oOverdueActionExternalActivityOrgLevelTile.setBusy(true);
		this._getDataForOverdueActionExternalActivityOrgLevelTile().then(function(oData) {
			this._oOverdueActionExternalActivityOrgLevelTile.setBusy(oData === null);
			if (oData && oData.results && oData.results.length > 0) {
				if (oData.results.length >= 5) {
					this._oOverdueActionExternalActivityOrgLevelTile.addStyleClass("misAssActivityTile");
					this._oOverdueActionExternalActivityOrgLevelGraph.setWidth("36rem");
				} else {
					this._oOverdueActionExternalActivityOrgLevelTile.removeStyleClass("misAssActivityTile");
					this._oOverdueActionExternalActivityOrgLevelGraph.setWidth("18rem");
				}
				ChartSettings.setOverdueActionChartProperties({
					sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_EXTERNAL,
					sTitle: oBundle.getText("assuranceOAClassExternalTileTitle"),
					aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityOrgLevelTileData"),
					oControl: this._oOverdueActionExternalActivityOrgLevelGraph,
					oModel: this.getModel(),
					bDialogMode: false,
				});
			} else {
				this._oOverdueActionExternalActivityOrgLevelTile.removeStyleClass("misAssActivityTile");
				this._oOverdueActionExternalActivityOrgLevelGraph.setWidth("18rem");
			}
		}.bind(this));
	};

	Reports.prototype._getDataForOverdueActionExternalActivityOrgLevelTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let aCommonFilters = this.createFilters(this.commonFilters);
			let aActivityFiltersFromTileModel = this
				._calculateFilter({
					"ActivityTypeID": [],
				}, this.getModel("display").getProperty("/aOverdueActionExternalActivityOrgLevelFilters"))["ActivityTypeID"];
			let aAppliedTileFilters = this.createFilters(Object.assign(aActivityFiltersFromTileModel.length === 0 ? {
				"ActivityTypeID": this.getModel(
					"assuranceReportActivityTypeModel").getProperty("/" + constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.EXTERNAL_AUDIT).map(item =>
					item
					.ActivityTypeID.toString())
			} : this._calculateFilter({
				"ActivityTypeID": [],
			}, this.getModel("display").getProperty("/aOverdueActionExternalActivityOrgLevelFilters")), this._calculateFilter({
				"FilterRiskCategoryID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionExternalActivityOrgLevelFilters"))));

			let aTileSpecificConstantFilters = this.createFilters({
				NotificationID: "ISOVERDUE",
				SnapshotPeriod: 2
			});
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(
				"/A2ASnapshotSet(ObjectType='A',MISSolutionID='A2A',PeriodID='CURRENT',OrgID='" + this.getOrgUnitID() + "')", {
					filters: aCommonFilters.concat(aTileSpecificConstantFilters).concat(aAppliedTileFilters),
					batchGroupId: "OverdueActionExternalActivityOrgLevelGroup",
					urlParameters: {
						"$expand": "SnapshotClassifOrgUnit/Classification"
					},
					success: function(oData) {
						let iCount = 0;
						let aClassifications = ["GREEN", "YELLOW", "RED"].map(function(item) {
							return {
								ClassificationCount: 0,
								ClassificationName: item
							};
						});
						if (oData.SnapshotClassifOrgUnit.results.length === 0) {
							oData.SnapshotClassifOrgUnit.results.push({
								OrgShort: this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS.A2A +
										"',PeriodID='" +
										constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty("/sOrgID") + "')")
									.OrgNameShort,
								OrgID: this.getModel("viewModel").getProperty("/sOrgID"),
								Classification: {
									results: aClassifications
								}
							});
						} else {
							oData.SnapshotClassifOrgUnit.results.forEach(function(child) {
								if (child.OrgShort !== undefined && child.OrgShort === "") {
									child.OrgShort = this.getModel().getProperty("/OrgUnitSet(MISSolutionID='" + constants.MIS_SOLUTIONS.A2A +
											"',PeriodID='" +
											constants.PERIODS.CURRENT_ID + "',OrgID='" + this.getModel("viewModel").getProperty("/sOrgID") +
											"')")
										.OrgNameShort;
									child.OrgID = this.getModel("viewModel").getProperty("/sOrgID");
									if (child.Classification.results.length === 0) {
										child.Classification.results = aClassifications;
									}
								}
								child.Classification.results.forEach(function(innerChild) {
									iCount = iCount + innerChild.ClassificationCount;
								});
							}.bind(this));
						}
						this.getModel("display").setProperty("/oOverdueActionExternalActivityOrgLevelTileData", iCount === 0 ? [] : oData
							.SnapshotClassifOrgUnit);
						this.getModel("display").setProperty("/bOverdueActionExternalActivityOrgLevelTileHasData", !(iCount === 0));
						fnResolve(iCount === 0 ? [] : oData.SnapshotClassifOrgUnit);
					}.bind(this),
					error: function() {
						fnResolve(null);
					}
				});
		}.bind(this));
	};

	// Overdue action external activity org level tile ends

	// Tile press handler

	Reports.prototype.onGraphTilePress = function(oEvent) {
		let oBundle = this.getModel("i18n").getResourceBundle(),
			oDialog;
		let sIdPrefix = this.getId() + "--historicalReports--";
		let oData;
		switch (oEvent.getSource().getParent().getParent().getParent().getParent().getParent().getId()) {
			case sIdPrefix + "idOpenFindingTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOpenFindingFilter",
					sTileId: "idOpenFindingTile",
					sTitle: oBundle.getText("assuranceActivityTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOpenFindingFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOpenFindingFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOpenFindingTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oOpenFindingTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOpenFindingTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceTrendChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING,
						sTitle: oBundle.getText("assuranceActivityTileTitle"),
						aData: this.getModel("display").getProperty("/oOpenFindingTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
						colorPalette: this.aOpenFindingColorPalette
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idRedFindingTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idRedFindingFilter",
					sTileId: "idRedFindingTile",
					sTitle: oBundle.getText("assuranceRedFindingTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bRedFindingFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bRedFindingFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sRedFindingTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oRedFindingTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idRedFindingTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceTrendChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.RED_FINDING,
						sTitle: oBundle.getText("assuranceRedFindingTitle"),
						aData: this.getModel("display").getProperty("/oRedFindingTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
						colorPalette: this.aRedFindingColorPalette
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idFindingWithoutActionInternalTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingWithoutActionInternalFilter",
					sTileId: "idFindingWithoutActionInternalTile",
					sTitle: oBundle.getText("assuranceFindingActionTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bFindingWithoutActionInternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bFindingWithoutActionInternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sFindingWithoutActionInternalTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oFindingWithoutActionInternalTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idFindingWithoutActionInternalTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceTrendChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH,
						sTitle: oBundle.getText("assuranceFindingActionTileTitle"),
						aData: this.getModel("display").getProperty("/oFindingWithoutActionInternalTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
						colorPalette: this.aFindingWithoutActionInternalColorPalette
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idFindingWithoutActionExternalTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingWithoutActionExternalFilter",
					sTileId: "idFindingWithoutActionExternalTile",
					sTitle: oBundle.getText("assuranceFindingWoActionsExternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bFindingWithoutActionExternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bFindingWithoutActionExternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sFindingWithoutActionExternalTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oFindingWithoutActionExternalTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idFindingWithoutActionExternalTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceTrendChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH,
						sTitle: oBundle.getText("assuranceFindingWoActionsExternalTileTitle"),
						aData: this.getModel("display").getProperty("/oFindingWithoutActionExternalTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
						colorPalette: this.aFindingWithoutActionExternalColorPalette
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idNewFindingTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idNewFindingFilter",
					sTileId: "idNewFindingTile",
					sTitle: oBundle.getText("assuNewFindingTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bNewFindingFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bNewFindingFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sNewFindingTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oNewFindingTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idNewFindingTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceTrendChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.NEW_FINDINGS,
						sTitle: oBundle.getText("assuNewFindingTileTitle"),
						aData: this.getModel("display").getProperty("/oNewFindingTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
						colorPalette: this.aNewFindingColorPalette
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idClosedFindingTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idClosedFindingFilter",
					sTileId: "idClosedFindingTile",
					sTitle: oBundle.getText("assuClosedFindingTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bClosedFindingFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bClosedFindingFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sClosedFindingTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oClosedFindingTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idClosedFindingTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceTrendChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.CLOSED_FINDINGS,
						sTitle: oBundle.getText("assuClosedFindingTileTitle"),
						aData: this.getModel("display").getProperty("/oClosedFindingTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
						colorPalette: this.aClosedFindingColorPalette
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idOpenFindingInternalTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOpenFindingInternalFilter",
					sTileId: "idOpenFindingInternalTile",
					sTitle: oBundle.getText("assuOpenFindingInternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOpenFindingInternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOpenFindingInternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOpenFindingInternalTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oOpenFindingInternalTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOpenFindingInternalTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceInternalExternalChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_INTERNAL_AUDIT,
						sTitle: oBundle.getText("assuOpenFindingInternalTileTitle"),
						aData: this.getModel("display").getProperty("/oOpenFindingInternalTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idOpenFindingExternalTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOpenFindingExternalFilter",
					sTileId: "idOpenFindingExternalTile",
					sTitle: oBundle.getText("assuOpenFindingExternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOpenFindingExternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOpenFindingExternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOpenFindingExternalTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oOpenFindingExternalTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOpenFindingExternalTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceInternalExternalChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_EXTERNAL_AUDIT,
						sTitle: oBundle.getText("assuOpenFindingExternalTileTitle"),
						aData: this.getModel("display").getProperty("/oOpenFindingExternalTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idOverdueActionTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionFilter",
					sTileId: "idOverdueActionTile",
					sTitle: oBundle.getText("assuranceOverdueActionsRYGFindingsTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oOverdueActionTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOverdueActionTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceTrendChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_RED_YELLOW_GREEN_FINDINGS,
						sTitle: oBundle.getText("assuranceOverdueActionsRYGFindingsTileTitle"),
						aData: this.getModel("display").getProperty("/oOverdueActionTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
						colorPalette: this.aOverdueActionColorPalette
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idOverdueActionInternalTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionInternalFilter",
					sTileId: "idOverdueActionInternalTile",
					sTitle: oBundle.getText("assuranceOverdueInternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionInternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionInternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionInternalTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oOverdueActionInternalTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOverdueActionInternalTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceTrendChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL,
						sTitle: oBundle.getText("assuranceOverdueInternalTileTitle"),
						aData: this.getModel("display").getProperty("/oOverdueActionInternalTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
						colorPalette: this.aOverdueActionInternalColorPalette
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idOverdueActionExternalTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionExternalFilter",
					sTileId: "idOverdueActionExternalTile",
					sTitle: oBundle.getText("assuranceOverdueExternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionExternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionExternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionExternalTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oOverdueActionExternalTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOverdueActionExternalTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceTrendChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL,
						sTitle: oBundle.getText("assuranceOverdueExternalTileTitle"),
						aData: this.getModel("display").getProperty("/oOverdueActionExternalTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
						colorPalette: this.aOverdueActionExternalColorPalette
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idOverdueActionInternalActivityTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionInternalActivityFilter",
					sTileId: "idOverdueActionInternalActivityTile",
					sTitle: oBundle.getText("assuOverdueActionInternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionInternalActivityFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionInternalActivityFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionInternalActivityTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oOverdueActionInternalActivityTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOverdueActionInternalActivityTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceInternalExternalChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL_AUDIT,
						sTitle: oBundle.getText("assuOverdueActionInternalTileTitle"),
						aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idOverdueActionExternalActivityTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionExternalActivityFilter",
					sTileId: "idOverdueActionExternalActivityTile",
					sTitle: oBundle.getText("assuOverdueActionExternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionExternalActivityFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionExternalActivityFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionExternalActivityTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oOverdueActionExternalActivityTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOverdueActionExternalActivityTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setAssuranceInternalExternalChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL_AUDIT,
						sTitle: oBundle.getText("assuOverdueActionExternalTileTitle"),
						aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idOverdueActionInternalActivityOrgLevelTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionInternalActivityOrgLevelFilter",
					sTileId: "idOverdueActionInternalActivityOrgLevelTile",
					sTitle: oBundle.getText("assuranceOverdueActionTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionInternalActivityOrgLevelFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionInternalActivityOrgLevelFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionInternalActivityOrgLevelTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oOverdueActionInternalActivityOrgLevelTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOverdueActionInternalActivityOrgLevelTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setOverdueActionChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_INTERNAL,
						sTitle: oBundle.getText("assuranceOverdueActionTileTitle"),
						aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityOrgLevelTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
					});
				}
				oDialog.open();
				break;
			case sIdPrefix + "idOverdueActionExternalActivityOrgLevelTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionExternalActivityOrgLevelFilter",
					sTileId: "idOverdueActionExternalActivityOrgLevelTile",
					sTitle: oBundle.getText("assuranceOAClassExternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionExternalActivityOrgLevelFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionExternalActivityOrgLevelFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionExternalActivityOrgLevelTileFilterTooltip")
				});
				oDialog.removeAllContent();
				oData = this.getModel("display").getProperty("/oOverdueActionExternalActivityOrgLevelTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idOverdueActionExternalActivityOrgLevelTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setOverdueActionChartProperties({
						sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_EXTERNAL,
						sTitle: oBundle.getText("assuranceOAClassExternalTileTitle"),
						aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityOrgLevelTileData"),
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true,
					});
				}
				oDialog.open();
				break;
			default:
				break;
		};
	};

	Reports.prototype.renderDialogContent = function(mParameters) {
		let oContent;
		if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
			let oInnerControl;
			switch (mParameters.sTileId) {
				case "idOpenFindingTile":
					oInnerControl = this._oOpenFindingGraph.clone();
					break;
				case "idRedFindingTile":
					oInnerControl = this._oRedFindingGraph.clone();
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
				case "idOpenFindingInternalTile":
					oInnerControl = this._oOpenFindingInternalGraph.clone();
					break;
				case "idOpenFindingExternalTile":
					oInnerControl = this._oOpenFindingExternalGraph.clone();
					break;
				case "idOverdueActionTile":
					oInnerControl = this._oOverdueActionGraph.clone();
					break;
				case "idOverdueActionInternalTile":
					oInnerControl = this._oOverdueActionInternalGraph.clone();
					break;
				case "idOverdueActionExternalTile":
					oInnerControl = this._oOverdueActionExternalGraph.clone();
					break;
				case "idOverdueActionInternalActivityTile":
					oInnerControl = this._oOverdueActionInternalActivityGraph.clone();
					break;
				case "idOverdueActionExternalActivityTile":
					oInnerControl = this._oOverdueActionExternalActivityGraph.clone();
					break;
				case "idOverdueActionInternalActivityOrgLevelTile":
					oInnerControl = this._oOverdueActionInternalActivityOrgLevelGraph.clone();
					break;
				case "idOverdueActionExternalActivityOrgLevelTile":
					oInnerControl = this._oOverdueActionExternalActivityOrgLevelGraph.clone();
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
		this._oFilterDialog.setModel(this.getModel("display"), "viewModel");
		this._oFilterDialog.addStyleClass("sapUiSizeCompact");
		DashboardFilterHandler.setView(this.getView());
		let sIdPrefix = this.getId() + "--historicalReports--";
		let aFilterProp,
			sActiveFilterDialogType, aExistingFilters;
		let sActiveFilter = oEvent.sFilterButtonId ? sIdPrefix + oEvent.sFilterButtonId : oEvent.getSource().getId();
		switch (sActiveFilter) {
			case sIdPrefix + "idGlobalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idGlobalFilter";
				aExistingFilters = this.getModel("display").getProperty("/aGlobalFilters");
				break;
			case sIdPrefix + "idOpenFindingFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idOpenFindingFilter";
				aExistingFilters = this.getModel("display").getProperty("/aOpenFindingFilters");
				break;
			case sIdPrefix + "idRedFindingFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idRedFindingFilter";
				aExistingFilters = this.getModel("display").getProperty("/aRedFindingFilters");
				break;
			case sIdPrefix + "idFindingWithoutActionInternalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idFindingWithoutActionInternalFilter";
				aExistingFilters = this.getModel("display").getProperty("/aFindingWithoutActionInternalFilters");
				break;
			case sIdPrefix + "idFindingWithoutActionExternalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idFindingWithoutActionExternalFilter";
				aExistingFilters = this.getModel("display").getProperty("/aFindingWithoutActionExternalFilters");
				break;
			case sIdPrefix + "idNewFindingFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idNewFindingFilter";
				aExistingFilters = this.getModel("display").getProperty("/aNewFindingFilters");
				break;
			case sIdPrefix + "idClosedFindingFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idClosedFindingFilter";
				aExistingFilters = this.getModel("display").getProperty("/aClosedFindingFilters");
				break;
			case sIdPrefix + "idOpenFindingInternalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idOpenFindingInternalFilter";
				aExistingFilters = this.getModel("display").getProperty("/aOpenFindingInternalFilters");
				break;
			case sIdPrefix + "idOpenFindingExternalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idOpenFindingExternalFilter";
				aExistingFilters = this.getModel("display").getProperty("/aOpenFindingExternalFilters");
				break;
			case sIdPrefix + "idOverdueActionFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idOverdueActionFilter";
				aExistingFilters = this.getModel("display").getProperty("/aOverdueActionFilters");
				break;
			case sIdPrefix + "idOverdueActionInternalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idOverdueActionInternalFilter";
				aExistingFilters = this.getModel("display").getProperty("/aOverdueActionInternalFilters");
				break;
			case sIdPrefix + "idOverdueActionExternalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idOverdueActionExternalFilter";
				aExistingFilters = this.getModel("display").getProperty("/aOverdueActionExternalFilters");
				break;
			case sIdPrefix + "idOverdueActionInternalActivityFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idOverdueActionInternalActivityFilter";
				aExistingFilters = this.getModel("display").getProperty("/aOverdueActionInternalActivityFilters");
				break;
			case sIdPrefix + "idOverdueActionExternalActivityFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idOverdueActionExternalActivityFilter";
				aExistingFilters = this.getModel("display").getProperty("/aOverdueActionExternalActivityFilters");
				break;
			case sIdPrefix + "idOverdueActionInternalActivityOrgLevelFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idOverdueActionInternalActivityOrgLevelFilter";
				aExistingFilters = this.getModel("display").getProperty("/aOverdueActionInternalActivityOrgLevelFilters");
				break;
			case sIdPrefix + "idOverdueActionExternalActivityOrgLevelFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceRiskCategory"),
					sFilterKey: "RiskCategoryLevelList",
					bMultieSelect: true,
					sBEPropertyKey: "FilterRiskCategoryID",
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("assuranceActivityType"),
					sFilterKey: "ActivityType",
					sBEPropertyKey: "ActivityTypeID",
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
				}];
				sActiveFilterDialogType = "idOverdueActionExternalActivityOrgLevelFilter";
				aExistingFilters = this.getModel("display").getProperty("/aOverdueActionExternalActivityOrgLevelFilters");
				break;
			default:
				break;
		}

		this.getModel("display").setProperty("/sActiveFilterDialogType", sActiveFilterDialogType);
		DashboardFilterHandler.generateFilters({
			filterProps: aFilterProp,
			existingFilters: aExistingFilters,
			filterDialogControl: this._oFilterDialog,

		});
		this._oFilterDialog.open();
	};

	Reports.prototype.handleDialogFilterButtonProps = function(mParams) {
		if (this._oDialog) {
			this._oDialog.setBusy(true);
			this._oDialog.setBusyIndicatorDelay(0);
			this._oDialog.getCustomHeader().getContentRight()[0].setTooltip(mParams.sTooltip);
			this._oDialog.getCustomHeader().getContentRight()[0].removeStyleClass(this.getModel("display").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconColorProp) === "0" ? "misTileFilterApplied" : "misChartViewExpandButton");
			this._oDialog.getCustomHeader().getContentRight()[0].addStyleClass(this.getModel("display").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconColorProp) === "1" ? "misTileFilterApplied" : "misChartViewExpandButton");
			this._oDialog.getCustomHeader().getContentRight()[0].setIcon(this.getModel("display").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconProp) === "0" ? "sap-icon://filter" : "sap-icon://add-filter");
		}
	};

	Reports.prototype._generateAllFilters = function(filterItems, sExistingFilterProp) {
		let aModifiedFilters = [];
		if (filterItems.length > 0) {
			filterItems.forEach(function(innerItem) {
				/* eslint-disable no-duplicate-case */
				switch (innerItem.getCustomData()[0].getKey()) {
					case "FilterRiskCategoryID":
						let aSelectedItems = innerItem.getCustomControl().getSelectedItems();
						if (innerItem.getCustomControl()._eventHandledByControl) {
							aSelectedItems.forEach(function(oLevelListItem) {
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
							let oRiskCatFilters = this.getModel("display").getProperty("/" + sExistingFilterProp).filter(item => item
								.getCustomData()[0].getKey() === innerItem.getCustomData()[0].getKey());
							oRiskCatFilters.forEach(function(filter) {
								aModifiedFilters.push(filter);
							}.bind(this));
						}
						break;
					case "FindingFilterFunctionAreaID":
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
							let oFAFilters = this.getModel("display").getProperty("/" + sExistingFilterProp).filter(item => item
								.getCustomData()[0].getKey() === innerItem.getCustomData()[0].getKey());
							oFAFilters.forEach(function(filter) {
								aModifiedFilters.push(filter);
							}.bind(this));
						}
						break;
					case "ActivityTypeID":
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

	Reports.prototype.handleConfirmFilters = function(oEvent) {
		let oBundle = this.getModel("i18n").getResourceBundle();
		let oFilterSelected;
		let sActiveFilterDialogType = this.getModel("display").getProperty("/sActiveFilterDialogType");
		switch (sActiveFilterDialogType) {
			case "idGlobalFilter":
				jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
					oRequestHandle.abort();
				});
				this.mRequestHandles = {};
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aGlobalFilters");
				this.getModel("display").setProperty("/aGlobalFilters", oFilterSelected);
				this.sGlobalFilterString = oEvent.getParameter("filterString") === "" ? oBundle.getText("globalFilters") : oEvent.getParameter("filterString");
				this._oGlobalFilterButton.setTooltip(this.sGlobalFilterString);
				this._oGlobalFilterButton.removeStyleClass(oFilterSelected.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
				this._oGlobalFilterButton.addStyleClass(oFilterSelected.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

				DashboardFilterHandler.setIndividualTileFiltersFromAppliedGlobalFilters({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfGlobal({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps
				});
				DashboardFilterHandler.setFilterStringForIndividualTiles({
					oEvent: oEvent,
					sGlobalFilterString: this.sGlobalFilterString,
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps
				});
				for (let index = 0; index < this.oAllTileProps.length; index++) {
					if (this.getModel("display").getProperty("/" + this.oAllTileProps[index].bVisibleProp) === "1") {
						this.oAllTileProps[index].loadData();
					}
				}
				break;
			case "idOpenFindingFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOpenFindingFilters");
				this.getModel("display").setProperty("/aOpenFindingFilters", oFilterSelected);
				this.getModel("display").setProperty("/sOpenFindingTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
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
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING,
							sTitle: oBundle.getText("assuranceActivityTileTitle"),
							aData: this.getModel("display").getProperty("/oOpenFindingTileData"),
							oControl: this._oOpenFindingGraph,
							oModel: this.getModel(),
							bDialogMode: false,
							colorPalette: this.aOpenFindingColorPalette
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
							aData: this.getModel("display").getProperty("/oOpenFindingTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceTrendChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING,
								sTitle: oBundle.getText("assuranceActivityTileTitle"),
								aData: this.getModel("display").getProperty("/oOpenFindingTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
								colorPalette: this.aOpenFindingColorPalette
							});
						}
					}
				}.bind(this));
				break;
			case "idRedFindingFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aRedFindingFilters");
				this.getModel("display").setProperty("/aRedFindingFilters", oFilterSelected);
				this.getModel("display").setProperty("/sRedFindingTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aRedFindingFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aRedFindingFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oRedFindingTile.setBusy(true);
				this._getDataForRedFindingTile().then(function(oData) {
					this._oRedFindingTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oRedFindingTile.addStyleClass("misAssActivityTile");
							this._oRedFindingGraph.setWidth("36rem");
						} else {
							this._oRedFindingTile.removeStyleClass("misAssActivityTile");
							this._oRedFindingGraph.setWidth("18rem");
						}
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.RED_FINDING,
							sTitle: oBundle.getText("assuranceRedFindingTitle"),
							aData: this.getModel("display").getProperty("/oRedFindingTileData"),
							oControl: this._oRedFindingGraph,
							oModel: this.getModel(),
							bDialogMode: false,
							colorPalette: this.aRedFindingColorPalette
						});
					} else {
						this._oRedFindingTile.removeStyleClass("misAssActivityTile");
						this._oRedFindingGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idRedFindingTile",
							aData: this.getModel("display").getProperty("/oRedFindingTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceTrendChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.RED_FINDING,
								sTitle: oBundle.getText("assuranceRedFindingTitle"),
								aData: this.getModel("display").getProperty("/oRedFindingTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
								colorPalette: this.aRedFindingColorPalette
							});
						}
					}
				}.bind(this));
				break;
			case "idFindingWithoutActionInternalFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aFindingWithoutActionInternalFilters");
				this.getModel("display").setProperty("/aFindingWithoutActionInternalFilters", oFilterSelected);
				this.getModel("display").setProperty("/sFindingWithoutActionInternalTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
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
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH,
							sTitle: oBundle.getText("assuranceFindingActionTileTitle"),
							aData: this.getModel("display").getProperty("/oFindingWithoutActionInternalTileData"),
							oControl: this._oFindingWithoutActionInternalGraph,
							oModel: this.getModel(),
							bDialogMode: false,
							colorPalette: this.aFindingWithoutActionInternalColorPalette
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
							aData: this.getModel("display").getProperty("/oFindingWithoutActionInternalTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceTrendChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH,
								sTitle: oBundle.getText("assuranceFindingActionTileTitle"),
								aData: this.getModel("display").getProperty("/oFindingWithoutActionInternalTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
								colorPalette: this.aFindingWithoutActionInternalColorPalette
							});
						}
					}
				}.bind(this));
				break;
			case "idFindingWithoutActionExternalFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aFindingWithoutActionExternalFilters");
				this.getModel("display").setProperty("/aFindingWithoutActionExternalFilters", oFilterSelected);
				this.getModel("display").setProperty("/sFindingWithoutActionExternalTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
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
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH,
							sTitle: oBundle.getText("assuranceFindingWoActionsExternalTileTitle"),
							aData: this.getModel("display").getProperty("/oFindingWithoutActionExternalTileData"),
							oControl: this._oFindingWithoutActionExternalGraph,
							oModel: this.getModel(),
							bDialogMode: false,
							colorPalette: this.aFindingWithoutActionExternalColorPalette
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
							aData: this.getModel("display").getProperty("/oFindingWithoutActionExternalTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceTrendChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH,
								sTitle: oBundle.getText("assuranceFindingWoActionsExternalTileTitle"),
								aData: this.getModel("display").getProperty("/oFindingWithoutActionExternalTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
								colorPalette: this.aFindingWithoutActionExternalColorPalette
							});
						}
					}
				}.bind(this));
				break;
			case "idNewFindingFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aNewFindingFilters");
				this.getModel("display").setProperty("/aNewFindingFilters", oFilterSelected);
				this.getModel("display").setProperty("/sNewFindingTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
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
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.NEW_FINDINGS,
							sTitle: oBundle.getText("assuNewFindingTileTitle"),
							aData: this.getModel("display").getProperty("/oNewFindingTileData"),
							oControl: this._oNewFindingGraph,
							oModel: this.getModel(),
							bDialogMode: false,
							colorPalette: this.aNewFindingColorPalette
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
							aData: this.getModel("display").getProperty("/oNewFindingTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceTrendChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.NEW_FINDINGS,
								sTitle: oBundle.getText("assuNewFindingTileTitle"),
								aData: this.getModel("display").getProperty("/oNewFindingTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
								colorPalette: this.aNewFindingColorPalette
							});
						}
					}
				}.bind(this));
				break;
			case "idClosedFindingFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aClosedFindingFilters");
				this.getModel("display").setProperty("/aClosedFindingFilters", oFilterSelected);
				this.getModel("display").setProperty("/sClosedFindingTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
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
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.CLOSED_FINDINGS,
							sTitle: oBundle.getText("assuClosedFindingTileTitle"),
							aData: this.getModel("display").getProperty("/oClosedFindingTileData"),
							oControl: this._oClosedFindingGraph,
							oModel: this.getModel(),
							bDialogMode: false,
							colorPalette: this.aClosedFindingColorPalette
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
							aData: this.getModel("display").getProperty("/oClosedFindingTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceTrendChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.CLOSED_FINDINGS,
								sTitle: oBundle.getText("assuClosedFindingTileTitle"),
								aData: this.getModel("display").getProperty("/oClosedFindingTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
								colorPalette: this.aClosedFindingColorPalette
							});
						}
					}
				}.bind(this));
				break;
			case "idOpenFindingInternalFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOpenFindingInternalFilters");
				this.getModel("display").setProperty("/aOpenFindingInternalFilters", oFilterSelected);
				this.getModel("display").setProperty("/sOpenFindingInternalTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aOpenFindingInternalFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aOpenFindingInternalFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oOpenFindingInternalTile.setBusy(true);
				this._getDataForOpenFindingInternalTile().then(function(oData) {
					this._oOpenFindingInternalTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length >= 5) {
							this._oOpenFindingInternalTile.addStyleClass("misAssActivityTile");
							this._oOpenFindingInternalGraph.setWidth("36rem");
						} else {
							this._oOpenFindingInternalTile.removeStyleClass("misAssActivityTile");
							this._oOpenFindingInternalGraph.setWidth("18rem");
						}
						ChartSettings.setAssuranceInternalExternalChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_INTERNAL_AUDIT,
							sTitle: oBundle.getText("assuOpenFindingInternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOpenFindingInternalTileData"),
							oControl: this._oOpenFindingInternalGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oOpenFindingInternalTile.removeStyleClass("misAssActivityTile");
						this._oOpenFindingInternalGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idOpenFindingInternalTile",
							aData: this.getModel("display").getProperty("/oOpenFindingInternalTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceInternalExternalChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_INTERNAL_AUDIT,
								sTitle: oBundle.getText("assuOpenFindingInternalTileTitle"),
								aData: this.getModel("display").getProperty("/oOpenFindingInternalTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
							});
						}
					}
				}.bind(this));
				break;
			case "idOpenFindingExternalFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOpenFindingExternalFilters");
				this.getModel("display").setProperty("/aOpenFindingExternalFilters", oFilterSelected);
				this.getModel("display").setProperty("/sOpenFindingExternalTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aOpenFindingExternalFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aOpenFindingExternalFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oOpenFindingExternalTile.setBusy(true);
				this._getDataForOpenFindingExternalTile().then(function(oData) {
					this._oOpenFindingExternalTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length >= 5) {
							this._oOpenFindingExternalTile.addStyleClass("misAssActivityTile");
							this._oOpenFindingExternalGraph.setWidth("36rem");
						} else {
							this._oOpenFindingExternalTile.removeStyleClass("misAssActivityTile");
							this._oOpenFindingExternalGraph.setWidth("18rem");
						}
						ChartSettings.setAssuranceInternalExternalChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_EXTERNAL_AUDIT,
							sTitle: oBundle.getText("assuOpenFindingExternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOpenFindingExternalTileData"),
							oControl: this._oOpenFindingExternalGraph,
							oModel: this.getModel(),
							bDialogMode: false
						});
					} else {
						this._oOpenFindingExternalTile.removeStyleClass("misAssActivityTile");
						this._oOpenFindingExternalGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idOpenFindingExternalTile",
							aData: this.getModel("display").getProperty("/oOpenFindingExternalTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceInternalExternalChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_EXTERNAL_AUDIT,
								sTitle: oBundle.getText("assuOpenFindingExternalTileTitle"),
								aData: this.getModel("display").getProperty("/oOpenFindingExternalTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
							});
						}
					}
				}.bind(this));
				break;
			case "idOverdueActionFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOverdueActionFilters");
				this.getModel("display").setProperty("/aOverdueActionFilters", oFilterSelected);
				this.getModel("display").setProperty("/sOverdueActionTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aOverdueActionFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aOverdueActionFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oOverdueActionTile.setBusy(true);
				this._getDataForOverdueActionTile().then(function(oData) {
					this._oOverdueActionTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oOverdueActionTile.addStyleClass("misAssActivityTile");
							this._oOverdueActionGraph.setWidth("36rem");
						} else {
							this._oOverdueActionTile.removeStyleClass("misAssActivityTile");
							this._oOverdueActionGraph.setWidth("18rem");
						}
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_RED_YELLOW_GREEN_FINDINGS,
							sTitle: oBundle.getText("assuranceOverdueActionsRYGFindingsTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionTileData"),
							oControl: this._oOverdueActionGraph,
							oModel: this.getModel(),
							bDialogMode: false,
							colorPalette: this.aOverdueActionColorPalette
						});
					} else {
						this._oOverdueActionTile.removeStyleClass("misAssActivityTile");
						this._oOverdueActionGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idOverdueActionTile",
							aData: this.getModel("display").getProperty("/oOverdueActionTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceTrendChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_RED_YELLOW_GREEN_FINDINGS,
								sTitle: oBundle.getText("assuranceOverdueActionsRYGFindingsTileTitle"),
								aData: this.getModel("display").getProperty("/oOverdueActionTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
								colorPalette: this.aOverdueActionColorPalette
							});
						}
					}
				}.bind(this));
				break;
			case "idOverdueActionInternalFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOverdueActionInternalFilters");
				this.getModel("display").setProperty("/aOverdueActionInternalFilters", oFilterSelected);
				this.getModel("display").setProperty("/sOverdueActionInternalTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aOverdueActionInternalFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aOverdueActionInternalFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oOverdueActionInternalTile.setBusy(true);
				this._getDataForOverdueActionInternalTile().then(function(oData) {
					this._oOverdueActionInternalTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oOverdueActionInternalTile.addStyleClass("misAssActivityTile");
							this._oOverdueActionInternalGraph.setWidth("36rem");
						} else {
							this._oOverdueActionInternalTile.removeStyleClass("misAssActivityTile");
							this._oOverdueActionInternalGraph.setWidth("18rem");
						}
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL,
							sTitle: oBundle.getText("assuranceOverdueInternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionInternalTileData"),
							oControl: this._oOverdueActionInternalGraph,
							oModel: this.getModel(),
							bDialogMode: false,
							colorPalette: this.aOverdueActionInternalColorPalette
						});
					} else {
						this._oOverdueActionInternalTile.removeStyleClass("misAssActivityTile");
						this._oOverdueActionInternalGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idOverdueActionInternalTile",
							aData: this.getModel("display").getProperty("/oOverdueActionInternalTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceTrendChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL,
								sTitle: oBundle.getText("assuranceOverdueInternalTileTitle"),
								aData: this.getModel("display").getProperty("/oOverdueActionInternalTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
								colorPalette: this.aOverdueActionInternalColorPalette
							});
						}
					}
				}.bind(this));
				break;
			case "idOverdueActionExternalFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOverdueActionExternalFilters");
				this.getModel("display").setProperty("/aOverdueActionExternalFilters", oFilterSelected);
				this.getModel("display").setProperty("/sOverdueActionExternalTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aOverdueActionExternalFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aOverdueActionExternalFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oOverdueActionExternalTile.setBusy(true);
				this._getDataForOverdueActionExternalTile().then(function(oData) {
					this._oOverdueActionExternalTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length > 15) {
							this._oOverdueActionExternalTile.addStyleClass("misAssActivityTile");
							this._oOverdueActionExternalGraph.setWidth("36rem");
						} else {
							this._oOverdueActionExternalTile.removeStyleClass("misAssActivityTile");
							this._oOverdueActionExternalGraph.setWidth("18rem");
						}
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL,
							sTitle: oBundle.getText("assuranceOverdueExternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionExternalTileData"),
							oControl: this._oOverdueActionExternalGraph,
							oModel: this.getModel(),
							bDialogMode: false,
							colorPalette: this.aOverdueActionExternalColorPalette
						});
					} else {
						this._oOverdueActionExternalTile.removeStyleClass("misAssActivityTile");
						this._oOverdueActionExternalGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idOverdueActionExternalTile",
							aData: this.getModel("display").getProperty("/oOverdueActionExternalTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceTrendChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL,
								sTitle: oBundle.getText("assuranceOverdueExternalTileTitle"),
								aData: this.getModel("display").getProperty("/oOverdueActionExternalTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
								colorPalette: this.aOverdueActionExternalColorPalette
							});
						}
					}
				}.bind(this));
				break;
			case "idOverdueActionInternalActivityFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOverdueActionInternalActivityFilters");
				this.getModel("display").setProperty("/aOverdueActionInternalActivityFilters", oFilterSelected);
				this.getModel("display").setProperty("/sOverdueActionInternalActivityTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aOverdueActionInternalActivityFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aOverdueActionInternalActivityFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oOverdueActionInternalActivityTile.setBusy(true);
				this._getDataForOverdueActionInternalActivityTile().then(function(oData) {
					this._oOverdueActionInternalActivityTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length >= 5) {
							this._oOverdueActionInternalActivityTile.addStyleClass("misAssActivityTile");
							this._oOverdueActionInternalActivityGraph.setWidth("36rem");
						} else {
							this._oOverdueActionInternalActivityTile.removeStyleClass("misAssActivityTile");
							this._oOverdueActionInternalActivityGraph.setWidth("18rem");
						}
						ChartSettings.setAssuranceInternalExternalChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL_AUDIT,
							sTitle: oBundle.getText("assuOverdueActionInternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityTileData"),
							oControl: this._oOverdueActionInternalActivityGraph,
							oModel: this.getModel(),
							bDialogMode: false,
						});
					} else {
						this._oOverdueActionInternalActivityTile.removeStyleClass("misAssActivityTile");
						this._oOverdueActionInternalActivityGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idOverdueActionInternalActivityTile",
							aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceInternalExternalChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL_AUDIT,
								sTitle: oBundle.getText("assuOverdueActionInternalTileTitle"),
								aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
							});
						}
					}
				}.bind(this));
				break;
			case "idOverdueActionExternalActivityFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOverdueActionExternalActivityFilters");
				this.getModel("display").setProperty("/aOverdueActionExternalActivityFilters", oFilterSelected);
				this.getModel("display").setProperty("/sOverdueActionExternalActivityTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aOverdueActionExternalActivityFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aOverdueActionExternalActivityFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oOverdueActionExternalActivityTile.setBusy(true);
				this._getDataForOverdueActionExternalActivityTile().then(function(oData) {
					this._oOverdueActionExternalActivityTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length >= 5) {
							this._oOverdueActionExternalActivityTile.addStyleClass("misAssActivityTile");
							this._oOverdueActionExternalActivityGraph.setWidth("36rem");
						} else {
							this._oOverdueActionExternalActivityTile.removeStyleClass("misAssActivityTile");
							this._oOverdueActionExternalActivityGraph.setWidth("18rem");
						}
						ChartSettings.setAssuranceInternalExternalChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL_AUDIT,
							sTitle: oBundle.getText("assuOverdueActionExternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityTileData"),
							oControl: this._oOverdueActionExternalActivityGraph,
							oModel: this.getModel(),
							bDialogMode: false,
						});
					} else {
						this._oOverdueActionExternalActivityTile.removeStyleClass("misAssActivityTile");
						this._oOverdueActionExternalActivityGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idOverdueActionExternalActivityTile",
							aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setAssuranceInternalExternalChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL_AUDIT,
								sTitle: oBundle.getText("assuOverdueActionExternalTileTitle"),
								aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
							});
						}
					}
				}.bind(this));
				break;
			case "idOverdueActionInternalActivityOrgLevelFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOverdueActionInternalActivityOrgLevelFilters");
				this.getModel("display").setProperty("/aOverdueActionInternalActivityOrgLevelFilters", oFilterSelected);
				this.getModel("display").setProperty("/sOverdueActionInternalActivityOrgLevelTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aOverdueActionInternalActivityOrgLevelFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aOverdueActionInternalActivityOrgLevelFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oOverdueActionInternalActivityOrgLevelTile.setBusy(true);
				this._getDataForOverdueActionInternalActivityOrgLevelTile().then(function(oData) {
					this._oOverdueActionInternalActivityOrgLevelTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length >= 5) {
							this._oOverdueActionInternalActivityOrgLevelTile.addStyleClass("misAssActivityTile");
							this._oOverdueActionInternalActivityOrgLevelGraph.setWidth("36rem");
						} else {
							this._oOverdueActionInternalActivityOrgLevelTile.removeStyleClass("misAssActivityTile");
							this._oOverdueActionInternalActivityOrgLevelGraph.setWidth("18rem");
						}
						ChartSettings.setOverdueActionChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_INTERNAL,
							sTitle: oBundle.getText("assuranceOverdueActionTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityOrgLevelTileData"),
							oControl: this._oOverdueActionInternalActivityOrgLevelGraph,
							oModel: this.getModel(),
							bDialogMode: false,
						});
					} else {
						this._oOverdueActionInternalActivityOrgLevelTile.removeStyleClass("misAssActivityTile");
						this._oOverdueActionInternalActivityOrgLevelGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idOverdueActionInternalActivityOrgLevelTile",
							aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityOrgLevelTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setOverdueActionChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_INTERNAL,
								sTitle: oBundle.getText("assuranceOverdueActionTileTitle"),
								aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityOrgLevelTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
							});
						}
					}
				}.bind(this));
				break;
			case "idOverdueActionExternalActivityOrgLevelFilter":
				oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems, "aOverdueActionExternalActivityOrgLevelFilters");
				this.getModel("display").setProperty("/aOverdueActionExternalActivityOrgLevelFilters", oFilterSelected);
				this.getModel("display").setProperty("/sOverdueActionExternalActivityOrgLevelTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("display"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("display"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aOverdueActionExternalActivityOrgLevelFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aOverdueActionExternalActivityOrgLevelFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oOverdueActionExternalActivityOrgLevelTile.setBusy(true);
				this._getDataForOverdueActionExternalActivityOrgLevelTile().then(function(oData) {
					this._oOverdueActionExternalActivityOrgLevelTile.setBusy(oData === null);
					if (oData && oData.results && oData.results.length > 0) {
						if (oData.results.length >= 5) {
							this._oOverdueActionExternalActivityOrgLevelTile.addStyleClass("misAssActivityTile");
							this._oOverdueActionExternalActivityOrgLevelGraph.setWidth("36rem");
						} else {
							this._oOverdueActionExternalActivityOrgLevelTile.removeStyleClass("misAssActivityTile");
							this._oOverdueActionExternalActivityOrgLevelGraph.setWidth("18rem");
						}
						ChartSettings.setOverdueActionChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_EXTERNAL,
							sTitle: oBundle.getText("assuranceOAClassExternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityOrgLevelTileData"),
							oControl: this._oOverdueActionExternalActivityOrgLevelGraph,
							oModel: this.getModel(),
							bDialogMode: false,
						});
					} else {
						this._oOverdueActionExternalActivityOrgLevelTile.removeStyleClass("misAssActivityTile");
						this._oOverdueActionExternalActivityOrgLevelGraph.setWidth("18rem");
					}
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idOverdueActionExternalActivityOrgLevelTile",
							aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityOrgLevelTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setOverdueActionChartProperties({
								sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_EXTERNAL,
								sTitle: oBundle.getText("assuranceOAClassExternalTileTitle"),
								aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityOrgLevelTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true,
							});
						}
					}
				}.bind(this));
				break;
			default:
				break;
		}
	};

	///////////////////////////////////////////////////////////////////////////////////////////////////////////
	// Get Link Portion
	///////////////////////////////////////////////////////////////////////////////////////////////////////////

	Reports.prototype.onPressTileGetLink = function(oEvent) {
		let oActionStatus = oEvent.getParameter("actionStatus");
		let sDialogTitle = oEvent.getSource().getParent().getCustomHeader().getContentMiddle()[0].getText();
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sType;
		switch (sDialogTitle) {
			case oBundle.getText("assuranceActivityTileTitle"):
				sType = "openFinding";
				break;
			case oBundle.getText("assuranceRedFindingTitle"):
				sType = "redFinding";
				break;
			case oBundle.getText("assuranceFindingActionTileTitle"):
				sType = "findingWithoutActionInternal";
				break;
			case oBundle.getText("assuranceFindingWoActionsExternalTileTitle"):
				sType = "findingWithoutActionExternal";
				break;
			case oBundle.getText("assuNewFindingTileTitle"):
				sType = "newFinding";
				break;
			case oBundle.getText("assuClosedFindingTileTitle"):
				sType = "closedFinding";
				break;
			case oBundle.getText("assuOpenFindingInternalTileTitle"):
				sType = "openFindingInternal";
				break;
			case oBundle.getText("assuOpenFindingExternalTileTitle"):
				sType = "openFindingExternal";
				break;
			case oBundle.getText("assuranceOverdueActionsRYGFindingsTileTitle"):
				sType = "overdueAction";
				break;
			case oBundle.getText("assuranceOverdueInternalTileTitle"):
				sType = "overdueActionInternal";
				break;
			case oBundle.getText("assuranceOverdueExternalTileTitle"):
				sType = "overdueActionExternal";
				break;
			case oBundle.getText("assuOverdueActionInternalTileTitle"):
				sType = "overdueActionInternalActivity";
				break;
			case oBundle.getText("assuOverdueActionExternalTileTitle"):
				sType = "overdueActionExternalActivity";
				break;
			case oBundle.getText("assuranceOverdueActionTileTitle"):
				sType = "overdueActionInternalActivityOrgLevel";
				break;
			case oBundle.getText("assuranceOAClassExternalTileTitle"):
				sType = "overdueActionExternalActivityOrgLevel";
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

	Reports.prototype._getFiltersForGetLink = function() {
		let oFilters = {
			sGlobalFilterString: this.sGlobalFilterString,
			sOpenFindingTileFilterTooltip: this.getModel("display").getProperty("/sOpenFindingTileFilterTooltip"),
			sRedFindingTileFilterTooltip: this.getModel("display").getProperty("/sRedFindingTileFilterTooltip"),
			sFindingWithoutActionInternalTileFilterTooltip: this.getModel("display").getProperty("/sFindingWithoutActionInternalTileFilterTooltip"),
			sFindingWithoutActionExternalTileFilterTooltip: this.getModel("display").getProperty("/sFindingWithoutActionExternalTileFilterTooltip"),
			sNewFindingTileFilterTooltip: this.getModel("display").getProperty("/sNewFindingTileFilterTooltip"),
			sClosedFindingTileFilterTooltip: this.getModel("display").getProperty("/sClosedFindingTileFilterTooltip"),
			sOpenFindingInternalTileFilterTooltip: this.getModel("display").getProperty("/sOpenFindingInternalTileFilterTooltip"),
			sOpenFindingExternalTileFilterTooltip: this.getModel("display").getProperty("/sOpenFindingExternalTileFilterTooltip"),
			sOverdueActionTileFilterTooltip: this.getModel("display").getProperty("/sOverdueActionTileFilterTooltip"),
			sOverdueActionInternalTileFilterTooltip: this.getModel("display").getProperty("/sOverdueActionInternalTileFilterTooltip"),
			sOverdueActionExternalTileFilterTooltip: this.getModel("display").getProperty("/sOverdueActionExternalTileFilterTooltip"),
			sOverdueActionInternalActivityTileFilterTooltip: this.getModel("display").getProperty("/sOverdueActionInternalActivityTileFilterTooltip"),
			sOverdueActionExternalActivityTileFilterTooltip: this.getModel("display").getProperty("/sOverdueActionExternalActivityTileFilterTooltip"),
			sOverdueActionInternalActivityOrgLevelTileFilterTooltip: this.getModel("display").getProperty(
				"/sOverdueActionInternalActivityOrgLevelTileFilterTooltip"),
			sOverdueActionExternalActivityOrgLevelTileFilterTooltip: this.getModel("display").getProperty(
				"/sOverdueActionExternalActivityOrgLevelTileFilterTooltip"),
			historicalReportViewFilters: this.createFilters(this.commonFilters),
			aGlobalFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aGlobalFilters"))),

			aOpenFindingFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOpenFindingFilters"))),
			bOpenFindingFilterApplied: this.getModel("display").getProperty("/bOpenFindingFilterApplied"),
			bOpenFindingFilterIconChanged: this.getModel("display").getProperty("/bOpenFindingFilterIconChanged"),
			bOpenFindingTileVisible: this.getModel("display").getProperty("/bOpenFindingTileVisible"),

			aRedFindingFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aRedFindingFilters"))),
			bRedFindingFilterApplied: this.getModel("display").getProperty("/bRedFindingFilterApplied"),
			bRedFindingFilterIconChanged: this.getModel("display").getProperty("/bRedFindingFilterIconChanged"),
			bRedFindingTileVisible: this.getModel("display").getProperty("/bRedFindingTileVisible"),

			aFindingWithoutActionInternalFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aFindingWithoutActionInternalFilters"))),
			bFindingWithoutActionInternalFilterApplied: this.getModel("display").getProperty("/bFindingWithoutActionInternalFilterApplied"),
			bFindingWithoutActionInternalFilterIconChanged: this.getModel("display").getProperty("/bFindingWithoutActionInternalFilterIconChanged"),
			bFindingWithoutActionInternalTileVisible: this.getModel("display").getProperty("/bFindingWithoutActionInternalTileVisible"),

			aFindingWithoutActionExternalFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aFindingWithoutActionExternalFilters"))),
			bFindingWithoutActionExternalFilterApplied: this.getModel("display").getProperty("/bFindingWithoutActionExternalFilterApplied"),
			bFindingWithoutActionExternalFilterIconChanged: this.getModel("display").getProperty("/bFindingWithoutActionExternalFilterIconChanged"),
			bFindingWithoutActionExternalTileVisible: this.getModel("display").getProperty("/bFindingWithoutActionExternalTileVisible"),

			aNewFindingFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aNewFindingFilters"))),
			bNewFindingFilterApplied: this.getModel("display").getProperty("/bNewFindingFilterApplied"),
			bNewFindingFilterIconChanged: this.getModel("display").getProperty("/bNewFindingFilterIconChanged"),
			bNewFindingTileVisible: this.getModel("display").getProperty("/bNewFindingTileVisible"),

			aClosedFindingFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aClosedFindingFilters"))),
			bClosedFindingFilterApplied: this.getModel("display").getProperty("/bClosedFindingFilterApplied"),
			bClosedFindingFilterIconChanged: this.getModel("display").getProperty("/bClosedFindingFilterIconChanged"),
			bClosedFindingTileVisible: this.getModel("display").getProperty("/bClosedFindingTileVisible"),

			aOpenFindingInternalFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOpenFindingInternalFilters"))),
			bOpenFindingInternalFilterApplied: this.getModel("display").getProperty("/bOpenFindingInternalFilterApplied"),
			bOpenFindingInternalFilterIconChanged: this.getModel("display").getProperty("/bOpenFindingInternalFilterIconChanged"),
			bOpenFindingInternalTileVisible: this.getModel("display").getProperty("/bOpenFindingInternalTileVisible"),

			aOpenFindingExternalFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOpenFindingExternalFilters"))),
			bOpenFindingExternalFilterApplied: this.getModel("display").getProperty("/bOpenFindingExternalFilterApplied"),
			bOpenFindingExternalFilterIconChanged: this.getModel("display").getProperty("/bOpenFindingExternalFilterIconChanged"),
			bOpenFindingExternalTileVisible: this.getModel("display").getProperty("/bOpenFindingExternalTileVisible"),

			aOverdueActionFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionFilters"))),
			bOverdueActionFilterApplied: this.getModel("display").getProperty("/bOverdueActionFilterApplied"),
			bOverdueActionFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionFilterIconChanged"),
			bOverdueActionTileVisible: this.getModel("display").getProperty("/bOverdueActionTileVisible"),

			aOverdueActionInternalFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionInternalFilters"))),
			bOverdueActionInternalFilterApplied: this.getModel("display").getProperty("/bOverdueActionInternalFilterApplied"),
			bOverdueActionInternalFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionInternalFilterIconChanged"),
			bOverdueActionInternalTileVisible: this.getModel("display").getProperty("/bOverdueActionInternalTileVisible"),

			aOverdueActionExternalFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionExternalFilters"))),
			bOverdueActionExternalFilterApplied: this.getModel("display").getProperty("/bOverdueActionExternalFilterApplied"),
			bOverdueActionExternalFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionExternalFilterIconChanged"),
			bOverdueActionExternalTileVisible: this.getModel("display").getProperty("/bOverdueActionExternalTileVisible"),

			aOverdueActionInternalActivityFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionInternalActivityFilters"))),
			bOverdueActionInternalActivityFilterApplied: this.getModel("display").getProperty("/bOverdueActionInternalActivityFilterApplied"),
			bOverdueActionInternalActivityFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionInternalActivityFilterIconChanged"),
			bOverdueActionInternalActivityTileVisible: this.getModel("display").getProperty("/bOverdueActionInternalActivityTileVisible"),

			aOverdueActionExternalActivityFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionExternalActivityFilters"))),
			bOverdueActionExternalActivityFilterApplied: this.getModel("display").getProperty("/bOverdueActionExternalActivityFilterApplied"),
			bOverdueActionExternalActivityFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionExternalActivityFilterIconChanged"),
			bOverdueActionExternalActivityTileVisible: this.getModel("display").getProperty("/bOverdueActionExternalActivityTileVisible"),

			aOverdueActionInternalActivityOrgLevelFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionInternalActivityOrgLevelFilters"))),
			bOverdueActionInternalActivityOrgLevelFilterApplied: this.getModel("display").getProperty(
				"/bOverdueActionInternalActivityOrgLevelFilterApplied"),
			bOverdueActionInternalActivityOrgLevelFilterIconChanged: this.getModel("display").getProperty(
				"/bOverdueActionInternalActivityOrgLevelFilterIconChanged"),
			bOverdueActionInternalActivityOrgLevelTileVisible: this.getModel("display").getProperty("/bOverdueActionInternalActivityOrgLevelTileVisible"),

			aOverdueActionExternalActivityOrgLevelFilters: this.createFilters(this._calculateFilter({
				"FilterRiskCategoryID": [],
				"ActivityTypeID": [],
				"FindingFilterFunctionAreaID": []
			}, this.getModel("display").getProperty("/aOverdueActionExternalActivityOrgLevelFilters"))),
			bOverdueActionExternalActivityOrgLevelFilterApplied: this.getModel("display").getProperty(
				"/bOverdueActionExternalActivityOrgLevelFilterApplied"),
			bOverdueActionExternalActivityOrgLevelFilterIconChanged: this.getModel("display").getProperty(
				"/bOverdueActionExternalActivityOrgLevelFilterIconChanged"),
			bOverdueActionExternalActivityOrgLevelTileVisible: this.getModel("display").getProperty("/bOverdueActionExternalActivityOrgLevelTileVisible"),

		};
		return oFilters;
	};

	Reports.prototype._generateFiltersFromHash = function(filters) {
		let newFilterArray = [];
		filters.forEach(function(filters) {
			if (filters.sPath === "FilterRiskCategoryID" || filters.sPath === "RiskCategory") {
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: filters.oValue1.split("(")[1].split(".")[0],
					text: filters.oValue1.split("(")[1].split(".")[1].split(")")[0],
					customData: new sap.ui.core.CustomData({
						key: filters.sPath,
						writeToDom: true
					})
				}));
			} else if (filters.sPath === "FindingFilterFunctionAreaID") {
				newFilterArray.push(new sap.m.ViewSettingsItem({
					key: "",
					text: filters.oValue1,
					customData: new sap.ui.core.CustomData({
						key: filters.sPath,
						writeToDom: true
					})
				}));
			} else if (filters.sPath === "ActivityTypeID" || filters.sPath === "ActivityType") {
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
		this.commonFilters = {
			"InclSublevels": mState.historicalReportViewFilters.find(item => item.sPath === "InclSublevels").oValue1
		};
		let newGlobalFilterArray = this._generateFiltersFromHash(mState.aGlobalFilters),
			newOpenFindingFilterArray = this._generateFiltersFromHash(mState.aOpenFindingFilters),
			newRedFindingFilterArray = this._generateFiltersFromHash(mState.aRedFindingFilters),
			newFindingWithoutActionInternalFilterArray = this._generateFiltersFromHash(mState.aFindingWithoutActionInternalFilters),
			newFindingWithoutActionExternalFilterArray = this._generateFiltersFromHash(mState.aFindingWithoutActionExternalFilters),
			newNewFindingFilterArray = this._generateFiltersFromHash(mState.aNewFindingFilters),
			newClosedFindingFilterArray = this._generateFiltersFromHash(mState.aClosedFindingFilters),
			newOpenFindingInternalFilterArray = this._generateFiltersFromHash(mState.aOpenFindingInternalFilters),
			newOpenFindingExternalFilterArray = this._generateFiltersFromHash(mState.aOpenFindingExternalFilters),
			newOverdueActionFilterArray = this._generateFiltersFromHash(mState.aOverdueActionFilters),
			newOverdueActionInternalFilterArray = this._generateFiltersFromHash(mState.aOverdueActionInternalFilters),
			newOverdueActionExternalFilterArray = this._generateFiltersFromHash(mState.aOverdueActionExternalFilters),
			newOverdueActionInternalActivityFilterArray = this._generateFiltersFromHash(mState.aOverdueActionInternalActivityFilters),
			newOverdueActionExternalActivityFilterArray = this._generateFiltersFromHash(mState.aOverdueActionExternalActivityFilters),
			newOverdueActionInternalActivityOrgLevelFilterArray = this._generateFiltersFromHash(mState.aOverdueActionInternalActivityOrgLevelFilters),
			newOverdueActionExternalActivityOrgLevelFilterArray = this._generateFiltersFromHash(mState.aOverdueActionExternalActivityOrgLevelFilters);

		this.getModel("display").setProperty("/aGlobalFilters", newGlobalFilterArray);
		this.getModel("display").setProperty("/aOpenFindingFilters", newOpenFindingFilterArray);
		this.getModel("display").setProperty("/aRedFindingFilters", newRedFindingFilterArray);
		this.getModel("display").setProperty("/aFindingWithoutActionInternalFilters", newFindingWithoutActionInternalFilterArray);
		this.getModel("display").setProperty("/aFindingWithoutActionExternalFilters", newFindingWithoutActionExternalFilterArray);
		this.getModel("display").setProperty("/aNewFindingFilters", newNewFindingFilterArray);
		this.getModel("display").setProperty("/aClosedFindingFilters", newClosedFindingFilterArray);
		this.getModel("display").setProperty("/aOpenFindingInternalFilters", newOpenFindingInternalFilterArray);
		this.getModel("display").setProperty("/aOpenFindingExternalFilters", newOpenFindingExternalFilterArray);
		this.getModel("display").setProperty("/aOverdueActionFilters", newOverdueActionFilterArray);
		this.getModel("display").setProperty("/aOverdueActionInternalFilters", newOverdueActionInternalFilterArray);
		this.getModel("display").setProperty("/aOverdueActionExternalFilters", newOverdueActionExternalFilterArray);
		this.getModel("display").setProperty("/aOverdueActionInternalActivityFilters", newOverdueActionInternalActivityFilterArray);
		this.getModel("display").setProperty("/aOverdueActionExternalActivityFilters", newOverdueActionExternalActivityFilterArray);
		this.getModel("display").setProperty("/aOverdueActionInternalActivityOrgLevelFilters", newOverdueActionInternalActivityOrgLevelFilterArray);
		this.getModel("display").setProperty("/aOverdueActionExternalActivityOrgLevelFilters", newOverdueActionExternalActivityOrgLevelFilterArray);



		this._oGlobalFilterButton.removeStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
		this._oGlobalFilterButton.addStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

		this.getModel("display").setProperty("/bOpenFindingFilterApplied", mState.bOpenFindingFilterApplied);
		this.getModel("display").setProperty("/bRedFindingFilterApplied", mState.bRedFindingFilterApplied);
		this.getModel("display").setProperty("/bFindingWithoutActionInternalFilterApplied", mState.bFindingWithoutActionInternalFilterApplied);
		this.getModel("display").setProperty("/bFindingWithoutActionExternalFilterApplied", mState.bFindingWithoutActionExternalFilterApplied);
		this.getModel("display").setProperty("/bNewFindingFilterApplied", mState.bNewFindingFilterApplied);
		this.getModel("display").setProperty("/bClosedFindingFilterApplied", mState.bClosedFindingFilterApplied);
		this.getModel("display").setProperty("/bOpenFindingInternalFilterApplied", mState.bOpenFindingInternalFilterApplied);
		this.getModel("display").setProperty("/bOpenFindingExternalFilterApplied", mState.bOpenFindingExternalFilterApplied);
		this.getModel("display").setProperty("/bOverdueActionFilterApplied", mState.bOverdueActionFilterApplied);
		this.getModel("display").setProperty("/bOverdueActionInternalFilterApplied", mState.bOverdueActionInternalFilterApplied);
		this.getModel("display").setProperty("/bOverdueActionExternalFilterApplied", mState.bOverdueActionExternalFilterApplied);
		this.getModel("display").setProperty("/bOverdueActionInternalActivityFilterApplied", mState.bOverdueActionInternalActivityFilterApplied);
		this.getModel("display").setProperty("/bOverdueActionExternalActivityFilterApplied", mState.bOverdueActionExternalActivityFilterApplied);
		this.getModel("display").setProperty("/bOverdueActionInternalActivityOrgLevelFilterApplied", mState
			.bOverdueActionInternalActivityOrgLevelFilterApplied);
		this.getModel("display").setProperty("/bOverdueActionExternalActivityOrgLevelFilterApplied", mState
			.bOverdueActionExternalActivityOrgLevelFilterApplied);

		this.getModel("display").setProperty("/bOpenFindingFilterIconChanged", mState.bOpenFindingFilterIconChanged);
		this.getModel("display").setProperty("/bRedFindingFilterIconChanged", mState.bRedFindingFilterIconChanged);
		this.getModel("display").setProperty("/bFindingWithoutActionInternalFilterIconChanged", mState.bFindingWithoutActionInternalFilterIconChanged);
		this.getModel("display").setProperty("/bFindingWithoutActionExternalFilterIconChanged", mState.bFindingWithoutActionExternalFilterIconChanged);
		this.getModel("display").setProperty("/bNewFindingFilterIconChanged", mState.bNewFindingFilterIconChanged);
		this.getModel("display").setProperty("/bClosedFindingFilterIconChanged", mState.bClosedFindingFilterIconChanged);
		this.getModel("display").setProperty("/bOpenFindingInternalFilterIconChanged", mState.bOpenFindingInternalFilterIconChanged);
		this.getModel("display").setProperty("/bOpenFindingExternalFilterIconChanged", mState.bOpenFindingExternalFilterIconChanged);
		this.getModel("display").setProperty("/bOverdueActionFilterIconChanged", mState.bOverdueActionFilterIconChanged);
		this.getModel("display").setProperty("/bOverdueActionInternalFilterIconChanged", mState.bOverdueActionInternalFilterIconChanged);
		this.getModel("display").setProperty("/bOverdueActionExternalFilterIconChanged", mState.bOverdueActionExternalFilterIconChanged);
		this.getModel("display").setProperty("/bOverdueActionInternalActivityFilterIconChanged", mState.bOverdueActionInternalActivityFilterIconChanged);
		this.getModel("display").setProperty("/bOverdueActionExternalActivityFilterIconChanged", mState.bOverdueActionExternalActivityFilterIconChanged);
		this.getModel("display").setProperty("/bOverdueActionInternalActivityOrgLevelFilterIconChanged", mState
			.bOverdueActionInternalActivityOrgLevelFilterIconChanged);
		this.getModel("display").setProperty("/bOverdueActionExternalActivityOrgLevelFilterIconChanged", mState
			.bOverdueActionExternalActivityOrgLevelFilterIconChanged);

		this.getModel("display").setProperty("/bOpenFindingTileVisible", mState.bOpenFindingTileVisible);
		this.getModel("display").setProperty("/bRedFindingTileVisible", mState.bRedFindingTileVisible);
		this.getModel("display").setProperty("/bFindingWithoutActionInternalTileVisible", mState.bFindingWithoutActionInternalTileVisible);
		this.getModel("display").setProperty("/bFindingWithoutActionExternalTileVisible", mState.bFindingWithoutActionExternalTileVisible);
		this.getModel("display").setProperty("/bNewFindingTileVisible", mState.bNewFindingTileVisible);
		this.getModel("display").setProperty("/bClosedFindingTileVisible", mState.bClosedFindingTileVisible);
		this.getModel("display").setProperty("/bOpenFindingInternalTileVisible", mState.bOpenFindingInternalTileVisible);
		this.getModel("display").setProperty("/bOpenFindingExternalTileVisible", mState.bOpenFindingExternalTileVisible);
		this.getModel("display").setProperty("/bOverdueActionTileVisible", mState.bOverdueActionTileVisible);
		this.getModel("display").setProperty("/bOverdueActionInternalTileVisible", mState.bOverdueActionInternalTileVisible);
		this.getModel("display").setProperty("/bOverdueActionExternalTileVisible", mState.bOverdueActionExternalTileVisible);
		this.getModel("display").setProperty("/bOverdueActionInternalActivityTileVisible", mState.bOverdueActionInternalActivityTileVisible);
		this.getModel("display").setProperty("/bOverdueActionExternalActivityTileVisible", mState.bOverdueActionExternalActivityTileVisible);
		this.getModel("display").setProperty("/bOverdueActionInternalActivityOrgLevelTileVisible", mState.bOverdueActionInternalActivityOrgLevelTileVisible);
		this.getModel("display").setProperty("/bOverdueActionExternalActivityOrgLevelTileVisible", mState.bOverdueActionExternalActivityOrgLevelTileVisible);

		this.getModel("display").setProperty("/sOpenFindingTileFilterTooltip", mState.sOpenFindingTileFilterTooltip);
		this.getModel("display").setProperty("/sRedFindingTileFilterTooltip", mState.sRedFindingTileFilterTooltip);
		this.getModel("display").setProperty("/sFindingWithoutActionInternalTileFilterTooltip", mState.sFindingWithoutActionInternalTileFilterTooltip);
		this.getModel("display").setProperty("/sFindingWithoutActionExternalTileFilterTooltip", mState.sFindingWithoutActionExternalTileFilterTooltip);
		this.getModel("display").setProperty("/sNewFindingTileFilterTooltip", mState.sNewFindingTileFilterTooltip);
		this.getModel("display").setProperty("/sClosedFindingTileFilterTooltip", mState.sClosedFindingTileFilterTooltip);
		this.getModel("display").setProperty("/sOpenFindingInternalTileFilterTooltip", mState.sOpenFindingInternalTileFilterTooltip);
		this.getModel("display").setProperty("/sOpenFindingExternalTileFilterTooltip", mState.sOpenFindingExternalTileFilterTooltip);
		this.getModel("display").setProperty("/sOverdueActionTileFilterTooltip", mState.sOverdueActionTileFilterTooltip);
		this.getModel("display").setProperty("/sOverdueActionInternalTileFilterTooltip", mState.sOverdueActionInternalTileFilterTooltip);
		this.getModel("display").setProperty("/sOverdueActionExternalTileFilterTooltip", mState.sOverdueActionExternalTileFilterTooltip);
		this.getModel("display").setProperty("/sOverdueActionInternalActivityTileFilterTooltip", mState.sOverdueActionInternalActivityTileFilterTooltip);
		this.getModel("display").setProperty("/sOverdueActionExternalActivityTileFilterTooltip", mState.sOverdueActionExternalActivityTileFilterTooltip);
		this.getModel("display").setProperty("/sOverdueActionInternalActivityOrgLevelTileFilterTooltip", mState
			.sOverdueActionInternalActivityOrgLevelTileFilterTooltip);
		this.getModel("display").setProperty("/sOverdueActionExternalActivityOrgLevelTileFilterTooltip", mState
			.sOverdueActionExternalActivityOrgLevelTileFilterTooltip);


		for (let index = 0; index < this.oAllTileProps.length; index++) {
			if (this.getModel("display").getProperty("/" + this.oAllTileProps[index].bVisibleProp) === "1") {
				this.oAllTileProps[index].loadData();
			}
		}
	};

	Reports.prototype._openGraphInDialog = function(graphType) {
		let oBundle = this.getModel("i18n").getResourceBundle(),
			oDialog;
		switch (graphType) {
			case "openFinding":
				oDialog = this._openDialog({
					sFilterButtonId: "idOpenFindingFilter",
					sTileId: "idOpenFindingTile",
					sTitle: oBundle.getText("assuranceActivityTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOpenFindingFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOpenFindingFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOpenFindingTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOpenFindingTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOpenFindingTile",
						aData: this.getModel("display").getProperty("/oOpenFindingTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING,
							sTitle: oBundle.getText("assuranceActivityTileTitle"),
							aData: this.getModel("display").getProperty("/oOpenFindingTileData"),
							oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
							colorPalette: this.aOpenFindingColorPalette
						});
					}

				}.bind(this));
				break;
			case "redFinding":
				oDialog = this._openDialog({
					sFilterButtonId: "idRedFindingFilter",
					sTileId: "idRedFindingTile",
					sTitle: oBundle.getText("assuranceRedFindingTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bRedFindingFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bRedFindingFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sRedFindingTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForRedFindingTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idRedFindingTile",
						aData: this.getModel("display").getProperty("/oRedFindingTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.RED_FINDING,
							sTitle: oBundle.getText("assuranceRedFindingTitle"),
							aData: this.getModel("display").getProperty("/oRedFindingTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
							colorPalette: this.aRedFindingColorPalette
						});
					}

				}.bind(this));
				break;
			case "findingWithoutActionInternal":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingWithoutActionInternalFilter",
					sTileId: "idFindingWithoutActionInternalTile",
					sTitle: oBundle.getText("assuranceFindingActionTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bFindingWithoutActionInternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bFindingWithoutActionInternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sFindingWithoutActionInternalTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForFindingWithoutActionInternalTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idFindingWithoutActionInternalTile",
						aData: this.getModel("display").getProperty("/oFindingWithoutActionInternalTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH,
							sTitle: oBundle.getText("assuranceFindingActionTileTitle"),
							aData: this.getModel("display").getProperty("/oFindingWithoutActionInternalTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
							colorPalette: this.aFindingWithoutActionInternalColorPalette
						});

					}
				}.bind(this));
				break;
			case "findingWithoutActionExternal":
				oDialog = this._openDialog({
					sFilterButtonId: "idFindingWithoutActionExternalFilter",
					sTileId: "idFindingWithoutActionExternalTile",
					sTitle: oBundle.getText("assuranceFindingWoActionsExternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bFindingWithoutActionExternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bFindingWithoutActionExternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sFindingWithoutActionExternalTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForFindingWithoutActionExternalTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idFindingWithoutActionExternalTile",
						aData: this.getModel("display").getProperty("/oFindingWithoutActionExternalTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_VERF_GRAPH,
							sTitle: oBundle.getText("assuranceFindingWoActionsExternalTileTitle"),
							aData: this.getModel("display").getProperty("/oFindingWithoutActionExternalTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
							colorPalette: this.aFindingWithoutActionExternalColorPalette
						});

					}
				}.bind(this));
				break;
			case "newFinding":
				oDialog = this._openDialog({
					sFilterButtonId: "idNewFindingFilter",
					sTileId: "idNewFindingTile",
					sTitle: oBundle.getText("assuNewFindingTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bNewFindingFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bNewFindingFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sNewFindingTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForNewFindingTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idNewFindingTile",
						aData: this.getModel("display").getProperty("/oNewFindingTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.NEW_FINDINGS,
							sTitle: oBundle.getText("assuNewFindingTileTitle"),
							aData: this.getModel("display").getProperty("/oNewFindingTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
							colorPalette: this.aNewFindingColorPalette
						});

					}
				}.bind(this));
				break;
			case "closedFinding":
				oDialog = this._openDialog({
					sFilterButtonId: "idClosedFindingFilter",
					sTileId: "idClosedFindingTile",
					sTitle: oBundle.getText("assuClosedFindingTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bClosedFindingFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bClosedFindingFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sClosedFindingTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForClosedFindingTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idClosedFindingTile",
						aData: this.getModel("display").getProperty("/oClosedFindingTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.CLOSED_FINDINGS,
							sTitle: oBundle.getText("assuClosedFindingTileTitle"),
							aData: this.getModel("display").getProperty("/oClosedFindingTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
							colorPalette: this.aClosedFindingColorPalette
						});

					}
				}.bind(this));
				break;
			case "openFindingInternal":
				oDialog = this._openDialog({
					sFilterButtonId: "idOpenFindingInternalFilter",
					sTileId: "assuOpenFindingInternalTileTitle",
					sTitle: oBundle.getText("overdueActionFindingsInternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOpenFindingInternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOpenFindingInternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOpenFindingInternalTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOpenFindingInternalTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOpenFindingInternalTile",
						aData: this.getModel("display").getProperty("/oOpenFindingInternalTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceInternalExternalChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_INTERNAL_AUDIT,
							sTitle: oBundle.getText("assuOpenFindingInternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOpenFindingInternalTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "openFindingExternal":
				oDialog = this._openDialog({
					sFilterButtonId: "idOpenFindingExternalFilter",
					sTileId: "idOpenFindingExternalTile",
					sTitle: oBundle.getText("assuOpenFindingExternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOpenFindingExternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOpenFindingExternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOpenFindingExternalTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOpenFindingExternalTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOpenFindingExternalTile",
						aData: this.getModel("display").getProperty("/oOpenFindingExternalTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceInternalExternalChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OPEN_FINDING_EXTERNAL_AUDIT,
							sTitle: oBundle.getText("assuOpenFindingExternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOpenFindingExternalTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});

					}
				}.bind(this));
				break;
			case "overdueAction":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionFilter",
					sTileId: "idOverdueActionTile",
					sTitle: oBundle.getText("assuranceOverdueActionsRYGFindingsTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOverdueActionTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOverdueActionTile",
						aData: this.getModel("display").getProperty("/oOverdueActionTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_RED_YELLOW_GREEN_FINDINGS,
							sTitle: oBundle.getText("assuranceOverdueActionsRYGFindingsTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
							colorPalette: this.aOverdueActionColorPalette
						});

					}
				}.bind(this));
				break;
			case "overdueActionInternal":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionInternalFilter",
					sTileId: "idOverdueActionInternalTile",
					sTitle: oBundle.getText("assuranceOverdueInternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionInternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionInternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionInternalTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOverdueActionInternalTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOverdueActionInternalTile",
						aData: this.getModel("display").getProperty("/oOverdueActionInternalTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL,
							sTitle: oBundle.getText("assuranceOverdueInternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionInternalTileData"),
							oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
							colorPalette: this.aOverdueActionInternalColorPalette
						});

					}
				}.bind(this));
				break;
			case "overdueActionExternal":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionExternalFilter",
					sTileId: "idOverdueActionExternalTile",
					sTitle: oBundle.getText("assuranceOverdueExternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionExternalFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionExternalFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionExternalTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOverdueActionExternalTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOverdueActionExternalTile",
						aData: this.getModel("display").getProperty("/oOverdueActionExternalTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceTrendChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL,
							sTitle: oBundle.getText("assuranceOverdueExternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionExternalTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
							colorPalette: this.aOverdueActionExternalColorPalette
						});

					}
				}.bind(this));
				break;

			case "overdueActionInternalActivity":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionInternalActivityFilter",
					sTileId: "idOverdueActionInternalActivityTile",
					sTitle: oBundle.getText("assuOverdueActionInternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionInternalActivityFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionInternalActivityFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionInternalActivityTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOverdueActionInternalActivityTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOverdueActionInternalActivityTile",
						aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceInternalExternalChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_INTERNAL_AUDIT,
							sTitle: oBundle.getText("assuOverdueActionInternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
						});

					}
				}.bind(this));
				break;

			case "overdueActionExternalActivity":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionExternalActivityFilter",
					sTileId: "idOverdueActionExternalActivityTile",
					sTitle: oBundle.getText("assuOverdueActionExternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionExternalActivityFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionExternalActivityFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionExternalActivityTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOverdueActionExternalActivityTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOverdueActionExternalActivityTile",
						aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setAssuranceInternalExternalChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_EXTERNAL_AUDIT,
							sTitle: oBundle.getText("assuOverdueActionExternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
						});

					}
				}.bind(this));
				break;

			case "overdueActionInternalActivityOrgLevel":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionInternalActivityOrgLevelFilter",
					sTileId: "idOverdueActionInternalActivityOrgLevelTile",
					sTitle: oBundle.getText("assuranceOverdueActionTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionInternalActivityOrgLevelFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionInternalActivityOrgLevelFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionInternalActivityOrgLevelTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOverdueActionInternalActivityOrgLevelTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOverdueActionInternalActivityOrgLevelTile",
						aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityOrgLevelTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setOverdueActionChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_INTERNAL,
							sTitle: oBundle.getText("assuranceOverdueActionTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionInternalActivityOrgLevelTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
						});

					}
				}.bind(this));
				break;

			case "overdueActionExternalActivityOrgLevel":
				oDialog = this._openDialog({
					sFilterButtonId: "idOverdueActionExternalActivityOrgLevelFilter",
					sTileId: "idOverdueActionExternalActivityOrgLevelTile",
					sTitle: oBundle.getText("assuranceOAClassExternalTileTitle"),
					bFilterApplied: this.getModel("display").getProperty("/bOverdueActionExternalActivityOrgLevelFilterApplied"),
					bFilterIconChanged: this.getModel("display").getProperty("/bOverdueActionExternalActivityOrgLevelFilterIconChanged"),
					sFilterString: this.getModel("display").getProperty("/sOverdueActionExternalActivityOrgLevelTileFilterTooltip")
				});
				oDialog.setBusy(true);
				oDialog.open();
				this._getDataForOverdueActionExternalActivityOrgLevelTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idOverdueActionExternalActivityOrgLevelTile",
						aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityOrgLevelTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setOverdueActionChartProperties({
							sType: constants.ASSURANCE_REPORTS_CHART_TYPES.OVERDUE_ACTION_CLASSIFICATION_EXTERNAL,
							sTitle: oBundle.getText("assuranceOAClassExternalTileTitle"),
							aData: this.getModel("display").getProperty("/oOverdueActionExternalActivityOrgLevelTileData"),
							oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true,
						});

					}
				}.bind(this));
				break;

			default:
				break;
		}
	};

	return Reports;

});