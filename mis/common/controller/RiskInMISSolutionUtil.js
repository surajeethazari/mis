sap.ui.define(["jquery.sap.global",
		"mis/common/util/BaseDelegateHandler",
		"sap/ui/model/Filter",
		"sap/ui/model/FilterOperator",
		"mis/common/constants/constants",
		"mis/features/riskChartDialog/RiskMapChartDialog.controller",
		"mis/features/riskChartDialog/RiskSSUChartDialog.controller",
		"mis/features/riskChartDialog/RiskBIChartDialog.controller",
		"mis/features/riskChartDialog/RiskTRMChartDialog.controller",
		"mis/features/riskChartDialog/RiskResponseMatrixChartDialog.controller"
	],
	function(jQuery, Object, ModelFilter, ModelFilterOperator, constants, RiskMapChartDialog, RiskSSUChartDialog, RiskBIChartDialog, RiskTRMChartDialog,
		RiskResponseMatrixChartDialog) {
		"use strict";

		async function fnGotData(oBinding) {
			if (!oBinding) {
				return;
			}

			await new Promise(fnResolve => {
				setTimeout(fnResolve, 3000);
				oBinding.attachEventOnce("dataReceived", fnResolve);
			});
		}


		let RiskInSolutionUtil = Object.extend("mis.common.util.BaseDelegateHandler", {

			constructor: function() {
				Object.apply(this, arguments);

			},

			_oRisksTable: null,
			_oRiskActionsTable: null,
			_oRiskAssuTable: null,
			_oTRMTable: null,
			_oTRMActionsTable: null,
			_oRiskResponseTable: null,

			_oRiskMapChart: null,
			_oRiskTRMChart: null,
			_oRiskResponseMatrixChart: null,
			_oRiskSSUChart: null,
			_oRiskActionsMapChart: null,
			_oRiskMonetaryChart: null,
			_oRiskNonMonetaryChart: null,

			_oRiskActionsMonChart: null,
			_oRiskActionsNonMonChart: null,

			_oRiskAssuMapChart: null,
			_oRiskAssuSSUChart: null,
			_oRiskAssuBIChart: null,
			_oRiskAssuMonChart: null,
			_oRiskAssuNonMonChart: null,

			_oRiskResponseMapChart: null,
			_oRiskResponseSSUChart: null,
			_oRiskResponseBIChart: null,
			_oRiskResponseMonetaryChart: null,
			_oRiskResponseNonMonetaryChart: null

		});


		// //////////////////////////////////////////////////////
		// /// Public functions
		// //////////////////////////////////////////////////////

		RiskInSolutionUtil.prototype.getDelegateFunctions = function() {
			return ["byId", "_bindTextObjectTable", "_unbindTextObjectTable", "getView", "getOwnerComponent", "getModel"];
		};

		RiskInSolutionUtil.prototype.onRiskActivityDataUpdate = function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartFilter = aAdditionalFilters;
			let oMonChart = this._oRiskAssuMonChart,
				oNonMonChart = this._oRiskAssuNonMonChart,
				oSSUChart = this._oRiskAssuSSUChart,
				oBIChart = this._oRiskAssuBIChart,
				oBIChartTemplate = this._oRiskAssuBIChartTemplate;
			if (this._oControllerDelegate.getModel("viewModel").getProperty("/RiskMapSetting") === "2") {
				if (oEvent.getSource().getId().toLowerCase().includes(constants.ASSURANCE.ASSURANCE_VALUE)) {
					oMonChart = this._oRiskAssuMonChart;
					oNonMonChart = this._oRiskAssuNonMonChart;
					oSSUChart = this._oRiskAssuSSUChart;
					oBIChart = this._oRiskAssuBIChart;
					oBIChartTemplate = this._oRiskAssuBIChartTemplate;
				}
				this.bindMapChart(oMonChart, this._oRiskAssuMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : [], true);
				this.bindMapChart(oNonMonChart, this._oRiskAssuMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : [], false);
			} else {
				this.bindMapChart(this._oRiskAssuMapChart, this._oRiskAssuMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			}
			this.bindSSUChart(oSSUChart, this._oRiskAssuSSUChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			if (oBIChart) {
				this.bindBIChart(oBIChart, oBIChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			}
		};

		RiskInSolutionUtil.prototype.onRiskActionDataUpdate = function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartFilter = aAdditionalFilters;
			let oMonChart = this._oRiskActionsMonChart,
				oNonMonChart = this._oRiskActionsNonMonChart,
				oSSUChart = this._oRiskActionsSSUChart,
				oBIChart = this._oRiskActionsBIChart,
				oBIChartTemplate = this._oRiskActionsBIChartTemplate;
			if (this._oControllerDelegate.getModel("viewModel").getProperty("/RiskMapSetting") === "2") {
				if (oEvent.getSource().getId().toLowerCase().includes(constants.ASSURANCE.ASSURANCE_VALUE)) {
					oMonChart = this._oRiskAssuMonChart;
					oNonMonChart = this._oRiskAssuNonMonChart;
					oSSUChart = this._oRiskAssuSSUChart;
					oBIChart = this._oRiskAssuSSUChart;
					oBIChartTemplate = this._oRiskAssuBIChartTemplate;
				}
				this.bindMapChart(oMonChart, this._oRiskActionsMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : [], true);
				this.bindMapChart(oNonMonChart, this._oRiskActionsMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : [], false);
			} else {
				this.bindMapChart(this._oRiskActionsMapChart, this._oRiskActionsMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			}
			this.bindSSUChart(oSSUChart, this._oRiskActionsSSUChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			if (oBIChart) {
				this.bindBIChart(oBIChart, oBIChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			}
		};

		RiskInSolutionUtil.prototype.onTRMDataUpdate = function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartFilter = aAdditionalFilters;
			this.bindTRMChart(this._oRiskTRMChart, this._oRiskTRMChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
		};

		RiskInSolutionUtil.prototype.onTrmActionDataUpdate = function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartFilter = aAdditionalFilters;
			this.bindTRMChart(this._oRiskTRMActionChart, this._oRiskTRMChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
		};

		RiskInSolutionUtil.prototype.onRiskDataUpdate = function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartFilter = aAdditionalFilters;
			let oMonChart = this._oRiskMonetaryChart,
				oNonMonChart = this._oRiskNonMonetaryChart,
				oSSUChart = this._oRiskSSUChart,
				oBIChart = this._oRiskBIChart,
				oBIChartTemplate = this._oRiskBIChartTemplate;
			if (this._oControllerDelegate.getModel("viewModel").getProperty("/RiskMapSetting") === "2") {
				if (oEvent.getSource().getId().toLowerCase().includes(constants.ASSURANCE.ASSURANCE_VALUE)) {
					oMonChart = this._oRiskAssuMonChart;
					oNonMonChart = this._oRiskAssuNonMonChart;
					oSSUChart = this._oRiskAssuSSUChart;
					oBIChart = this._oRiskAssuSSUChart;
					oBIChartTemplate = this._oRiskAssuBIChartTemplate;
				}
				this.bindMapChart(oMonChart, this._oRiskMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : [], true);
				this.bindMapChart(oNonMonChart, this._oRiskMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : [], false);
			} else {
				this.bindMapChart(this._oRiskMapChart, this._oRiskMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			}
			this.bindSSUChart(oSSUChart, this._oRiskSSUChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			if (oBIChart) {
				this.bindBIChart(oBIChart, oBIChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			}
		};

		RiskInSolutionUtil.prototype.onRiskResponseDataUpdate = function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartFilter = aAdditionalFilters;
			let oMonChart = this._oRiskResponseMonetaryChart,
				oNonMonChart = this._oRiskResponseNonMonetaryChart,
				oSSUChart = this._oRiskResponseSSUChart,
				oBIChart = this._oRiskResponseBIChart,
				oBIChartTemplate = this._oRiskResponseBIChartTemplate;
			if (this._oControllerDelegate.getModel("viewModel").getProperty("/RiskMapSetting") === "2") {
				if (oEvent.getSource().getId().toLowerCase().includes(constants.ASSURANCE.ASSURANCE_VALUE)) {
					oMonChart = this._oRiskAssuMonChart;
					oNonMonChart = this._oRiskAssuNonMonChart;
					oSSUChart = this._oRiskAssuSSUChart;
					oBIChart = this._oRiskAssuSSUChart;
					oBIChartTemplate = this._oRiskAssuBIChartTemplate;
				}
				this.bindMapChart(oMonChart, this._oRiskResponseMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : [], true);
				this.bindMapChart(oNonMonChart, this._oRiskResponseMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : [], false);

			} else {
				this.bindMapChart(this._oRiskResponseMapChart, this._oRiskResponseMapChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);

			}

			this.bindSSUChart(oSSUChart, this._oRiskResponseSSUChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			if (oBIChart) {
				this.bindBIChart(oBIChart, oBIChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);
			}
		};

		// /////////////////////////////////////////////////////////////////////////////
		// /// Show on Chart logic
		// /////////////////////////////////////////////////////////////////////////////

		RiskInSolutionUtil.prototype._createdChartOneEntries = {};

		RiskInSolutionUtil.prototype.newChartOne = function(oEvent, sOrgUnitID) {
			let oSource = oEvent.getSource();
			let oContext = oSource.getBindingContext();
			let bSelected = oSource.getSelected();

			if (!this._createdChartOneEntries[oContext.getPath()]) {
				let oModel = this._oControllerDelegate.getModel();

				let sCreatePath = oContext.getPath() + "/ShowOnPlotChart";

				let oNewContext = oModel.createEntry(sCreatePath);

				oModel.setProperty("OrgID", sOrgUnitID, oNewContext);
				oModel.setProperty("Show", bSelected, oNewContext);

				oSource.setBindingContext(oNewContext);
				oSource.bindProperty("selected", {
					path: "Show",
					mode: "TwoWay"
				});

				// If this is already a newly created entry, do not create another one.
				this._createdChartOneEntries[oNewContext.getPath()] = true;
			}
		};

		RiskInSolutionUtil.prototype._createdChartTwoEntries = {};

		RiskInSolutionUtil.prototype.newChartTwo = function(oEvent, sOrgUnitID) {
			let oSource = oEvent.getSource();
			let oContext = oSource.getBindingContext();
			let bSelected = oSource.getSelected();

			if (!this._createdChartTwoEntries[oContext.getPath()]) {
				let oModel = this._oControllerDelegate.getModel();

				let sCreatePath = oContext.getPath() + "/ShowOnMatrixChart";

				let oNewContext = oModel.createEntry(sCreatePath);

				oModel.setProperty("OrgID", sOrgUnitID, oNewContext);
				oModel.setProperty("Show", bSelected, oNewContext);

				oSource.setBindingContext(oNewContext);
				oSource.bindProperty("selected", {
					path: "Show",
					mode: "TwoWay"
				});

				// If this is already a newly created entry, do not create another one.
				this._createdChartTwoEntries[oNewContext.getPath()] = true;
			}
		};


		// /////////////////////////////////////////////////////////////////////////////
		// /// Export and Dialog Mode
		// /////////////////////////////////////////////////////////////////////////////

		RiskInSolutionUtil.prototype.openExport = function(sMISSolutionID, sOrgUnitID, sPeriodID, sMode, sFilterStateString, sOriginTab,
			sShareType, bRiskMonetary) {
			let sUrl = "export.html" +
				"?mis-mode=" + sMode +
				"&mis-solution=" + sMISSolutionID +
				"&mis-period=" + sPeriodID +
				"&mis-orgid=" + sOrgUnitID +
				"&mis-origin=" + sOriginTab;
			if (sFilterStateString) {
				sUrl += "&l=" + sFilterStateString;
			}
			if (sShareType) {
				sUrl += "&mis-share=" + sShareType;
			}
			if (bRiskMonetary || bRiskMonetary !== undefined) {
				sUrl += "&mis-monetary=" + bRiskMonetary;
			}
			window.open(sUrl, "_blank");
		};

		RiskInSolutionUtil.prototype.showRiskMapChartInDialog = function(sMISSolutionID, sChartID) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && sChartID === this._oRiskMonetaryChart.getId()) {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskMonetaryChart, this._aChartFilter, "2");
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && sChartID === this._oRiskNonMonetaryChart.getId()) {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskNonMonetaryChart, this._aChartFilter, "3");
			} else {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskMapChart, this._aChartFilter, "1");
			}
		};

		RiskInSolutionUtil.prototype.showRiskActionsMapChartInDialog = function(sMISSolutionID, sChartID) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && sChartID === this._oRiskActionsMonChart.getId()) {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskActionsMonChart, this._aChartFilter, "2");
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && sChartID === this._oRiskActionsNonMonChart.getId()) {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskActionsNonMonChart, this._aChartFilter, "3");
			} else {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskActionsMapChart, this._aChartFilter, "1");
			}

		};

		RiskInSolutionUtil.prototype.showRiskAssuMapChartInDialog = function(sMISSolutionID, sChartID) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && sChartID === this._oRiskAssuMapChart.getId()) {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskAssuMapChart, null, "1");
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && sChartID === this._oRiskAssuMonChart.getId()) {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskAssuMonChart, null, "2");
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskAssuNonMonChart, null, "3");
			} else {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskAssuMapChart, null, "1");
			}

		};

		RiskInSolutionUtil.prototype.showRiskResponseMapChartInDialog = function(sMISSolutionID, sChartID) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && sChartID === this._oRiskResponseMapChart.getId()) {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskResponseMapChart, null, "1");
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && sChartID === this._oRiskResponseMonetaryChart.getId()) {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskResponseMonetaryChart, null, "2");
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskResponseNonMonetaryChart, null, "3");
			} else {
				this._showRiskMapChartInDialog(sMISSolutionID, this._oRiskResponseMapChart, null, "1");
			}

		};

		RiskInSolutionUtil.prototype.showRiskAssuSSUChartInDialog = function(sMISSolutionID) {
			this._showRiskSSUChartInDialog(sMISSolutionID, this._oRiskAssuSSUChart, this._aChartFilter);
		};

		RiskInSolutionUtil.prototype.showRiskResponseSSUChartInDialog = function(sMISSolutionID) {
			this._showRiskSSUChartInDialog(sMISSolutionID, this._oRiskResponseSSUChart, this._aChartFilter);
		};

		RiskInSolutionUtil.prototype.showRiskResponseBIChartInDialog = function(sMISSolutionID) {
			this._showRiskBIChartInDialog(sMISSolutionID, this._oRiskResponseBIChart, this._aChartFilter);
		};

		RiskInSolutionUtil.prototype.showRiskAssuBIChartInDialog = function(sMISSolutionID) {
			this._showRiskBIChartInDialog(sMISSolutionID, this._oRiskAssuBIChart, this._aChartFilter);
		};

		RiskInSolutionUtil.prototype.showTRMChartInDialog = function(sMISSolutionID) {
			this._showTRMChartInDialog(sMISSolutionID, this._oRiskTRMChart, this._aChartFilter);
		};

		RiskInSolutionUtil.prototype.showTRMActionChartInDialog = function(sMISSolutionID) {
			this._showTRMActionChartInDialog(sMISSolutionID, this._oRiskTRMActionChart, this._aChartFilter);
		};

		RiskInSolutionUtil.prototype.showRiskResponseMatrixChartInDialog = function(sMISSolutionID, sOrgID, sPeriodID) {
			this._showRiskResponseMatrixChartInDialog(sMISSolutionID, sOrgID, sPeriodID, this._oRiskResponseMatrixChart, this._aChartFilter);
		};

		RiskInSolutionUtil.prototype.showRiskSSUChartInDialog = function(sMISSolutionID) {
			this._showRiskSSUChartInDialog(sMISSolutionID, this._oRiskSSUChart, this._aChartFilter);
		};

		RiskInSolutionUtil.prototype.showRiskBIChartInDialog = function(sMISSolutionID) {
			this._showRiskBIChartInDialog(sMISSolutionID, this._oRiskBIChart, this._aChartFilter);
		};

		RiskInSolutionUtil.prototype.showRiskActionsSSUChartInDialog = function(sMISSolutionID) {
			this._showRiskSSUChartInDialog(sMISSolutionID, this._oRiskActionsSSUChart, null);
		};

		RiskInSolutionUtil.prototype.showRiskActionsBIChartInDialog = function(sMISSolutionID) {
			this._showRiskBIChartInDialog(sMISSolutionID, this._oRiskActionsBIChart, null);
		};


		RiskInSolutionUtil.prototype._showRiskMapChartInDialog = function(sMISSolutionID, oChart, aAdditionalFilters, sChartOptionMap) {

			let oDialogController = RiskMapChartDialog.createRiskMapChartController(this._oControllerDelegate.getView(),
				this._oControllerDelegate.getOwnerComponent().getContentDensityClass(),
				function() {
					//on dialog close
				});
			let oContext = oChart.getBindingContext() ? oChart.getBindingContext() : oDialogController.oView.getBindingContext();
			let sPeriodID = oContext.getProperty("PeriodID");
			let sOrgID = oContext.getProperty("OrgID");
			let bEditRiskChartAllowed = oContext.getProperty("ChangeProperties/AuthEditRisks");
			oDialogController.enableChartOptions(bEditRiskChartAllowed);


			oDialogController.loadRisks(oChart, sMISSolutionID, sOrgID, sPeriodID, aAdditionalFilters, this._oControllerDelegate
				.getCurrentRiskTable(), sChartOptionMap);
			oDialogController.showMapChartDialog();
		};

		RiskInSolutionUtil.prototype._showTRMActionChartInDialog = function(sMISSolutionID, oChart, aAdditionalFilters) {

			let oDialogController = RiskTRMChartDialog.createRiskTRMChartController(this._oControllerDelegate.getView(),
				this._oControllerDelegate.getOwnerComponent().getContentDensityClass(),
				function() {
					//on dialog close
				});
			let oContext = oChart.getBindingContext() ? oChart.getBindingContext() : oDialogController.oView.getBindingContext();
			let sPeriodID = oContext.getProperty("PeriodID");
			let sOrgID = oChart.getBindingContext().getProperty("OrgID");
			oDialogController.loadTRMRisks(oChart, sMISSolutionID, sOrgID, sPeriodID, aAdditionalFilters, this._oControllerDelegate
				.getCurrentTrmTable());
			oDialogController.showTRMChartDialog();
		};

		RiskInSolutionUtil.prototype._showTRMChartInDialog = function(sMISSolutionID, oChart, aAdditionalFilters) {
			let sPeriodID = oChart.getBindingContext().getProperty("PeriodID");
			let sOrgID = oChart.getBindingContext().getProperty("OrgID");
			let oDialogController = RiskTRMChartDialog.createRiskTRMChartController(this._oControllerDelegate.getView(),
				this._oControllerDelegate.getOwnerComponent().getContentDensityClass(),
				function() {
					//on dialog close
				});
			oDialogController.loadTRMRisks(oChart, sMISSolutionID, sOrgID, sPeriodID, aAdditionalFilters, this._oTRMTable);
			oDialogController.showTRMChartDialog();
		};

		RiskInSolutionUtil.prototype._showRiskSSUChartInDialog = function(sMISSolutionID, oChart, aAdditionalFilters) {
			let sPeriodID = oChart.getBindingContext().getProperty("PeriodID");
			let sOrgID = oChart.getBindingContext().getProperty("OrgID");
			let oDialogController = RiskSSUChartDialog.createRiskSSUChartController(this._oControllerDelegate.getView(),
				this._oControllerDelegate.getOwnerComponent().getContentDensityClass(),
				function() {
					//on dialog close
				});
			oDialogController.loadRisks(oChart, sMISSolutionID, sOrgID, sPeriodID, aAdditionalFilters, this._oControllerDelegate
				.getCurrentRiskTable());
			oDialogController.showSSUChartDialog();
		};

		RiskInSolutionUtil.prototype._showRiskBIChartInDialog = function(sMISSolutionID, oChart, aAdditionalFilters) {
			let sPeriodID = oChart.getBindingContext().getProperty("PeriodID");
			let sOrgID = oChart.getBindingContext().getProperty("OrgID");
			let oDialogController = RiskBIChartDialog.createRiskBIChartController(this._oControllerDelegate.getView(),
				this._oControllerDelegate.getOwnerComponent().getContentDensityClass(),
				function() {
					//on dialog close
				});
			oDialogController.loadRisks(oChart, sMISSolutionID, sOrgID, sPeriodID, aAdditionalFilters, this._oControllerDelegate
				.getCurrentRiskTable());
			oDialogController.showBIChartDialog();
		};

		RiskInSolutionUtil.prototype._showRiskResponseMatrixChartInDialog = function(sMISSolutionID, sOrgID, sPeriodID, oChart, aAdditionalFilters) {
			let oDialogController = RiskResponseMatrixChartDialog.createRiskResponseMatrixChartController(this._oControllerDelegate.getView(),
				this._oControllerDelegate.getOwnerComponent().getContentDensityClass(),
				function() {
					if (this._oControllerDelegate._oViewModel.getProperty("/bRefreshParentRiskResponseChart")) {
						this._oControllerDelegate._oViewModel.setProperty("/bRefreshParentRiskResponseChart", false);
						this._oRiskResponseMatrixChart.bindElement(
							"/ChartOptionSet(MISSolutionID='" + sMISSolutionID + "',OrgID='" + sOrgID +
							"',PeriodID='" + sPeriodID + "',ChartType='" + constants.CHART_OPTIONS.RRM + "'," + "ChartOptionMap='')"
						);
						this.bindRRMChart(this._oRiskResponseMatrixChart, this._oRiskResponseMatrixChartTemplate, this._aChartFilter);
					}
				}.bind(this));
			// let bEditRiskChartAllowed = oContext.getProperty("ChangeProperties/AuthEditRisks");
			oDialogController.enableChartOptions(true);
			oDialogController.loadRiskResponseList(oChart, sMISSolutionID, sOrgID, sPeriodID, aAdditionalFilters, this._oRiskResponseMatrixTable);
			oDialogController.showRiskResponseMatrixChartDialog();

		};


		// /////////////////////////////////////////////////////////////////////////////
		// /// Binding of Tables and Charts
		// /////////////////////////////////////////////////////////////////////////////


		RiskInSolutionUtil.prototype.unbind = function() {
			this._oControllerDelegate._unbindTextObjectTable(this._oRisksTable);
			if (this._oTRMTable) {
				this._oControllerDelegate._unbindTextObjectTable(this._oTRMTable);
			}
			this._oControllerDelegate._unbindTextObjectTable(this._oRiskActionsTable);
			if (this._oRiskAssuTable) {
				this._oControllerDelegate._unbindTextObjectTable(this._oRiskAssuTable);
			}
			this._oRiskMapChart.unbindElement();
			this._oRiskMapChart.unbindAggregation("items");
			this._oRiskSSUChart.unbindElement();
			this._oRiskSSUChart.unbindAggregation("SSUitems");
			/*if (this._oRiskTRMActionChart) {
				this._oRiskTRMActionChart.unbindElement();
				this._oRiskTRMActionChart.unbindAggregation("TRMitems");
			}*/
			if (this._oRiskBIChart) {
				this._oRiskBIChart.unbindElement();
				this._oRiskBIChart.unbindAggregation("SSUitems");
			}
		};


		RiskInSolutionUtil.prototype.initializeRiskControls = function() {
			this._oRisksTable = this._oControllerDelegate.byId("risksTable");
			this._oTRMTable = this._oControllerDelegate.byId("trmTable");
			this._oRiskResponseMatrixTable = this._oControllerDelegate.byId("riskResponseMatrixTable");
			this._oRiskActionsTable = this._oControllerDelegate.byId("riskActionsTable");
			this._oTRMActionsTable = this._oControllerDelegate.byId("taskRiskActionsTable");

			this._oRiskSSUChart = this._oControllerDelegate.byId("riskSSUChart");
			this._oRiskSSUChartTemplate = this._oRiskSSUChart.getSSUitems()[0];
			this._oRiskSSUChart.removeSSUitem(this._oRiskSSUChartTemplate);

			this._oRiskMapChart = this._oControllerDelegate.byId("riskMapChart");
			this._oRiskMapChartTemplate = this._oRiskMapChart.getItems()[0];
			this._oRiskMapChart.removeItem(this._oRiskMapChartTemplate);

			this._oRiskMonetaryChart = this._oControllerDelegate.byId("riskMapChartMonetary");
			this._oRiskNonMonetaryChart = this._oControllerDelegate.byId("riskMapChartNonMon");

			//this._oRiskTRMChartTemplate = this._oRiskTRMChart.getTRMitems()[0];
			//this._oRiskMonetaryChart.removeItem(this._oRiskMapChartTemplate);
			//this._oRiskNonMonetaryChart.removeItem(this._oRiskMapChartTemplate);

			this._oRiskBIChart = this._oControllerDelegate.byId("riskBIChart");
			if (this._oRiskBIChart) {
				this._oRiskBIChartTemplate = this._oRiskBIChart.getSSUitems()[0];
				this._oRiskBIChart.removeSSUitem(this._oRiskBIChartTemplate);
			}

			this._oRiskTRMChart = this._oControllerDelegate.byId("riskTRMChart");
			if (this._oRiskTRMChart) {
				this._oRiskTRMChartTemplate = this._oRiskTRMChart.getTRMitems()[0];
				this._oRiskTRMChart.removeTRMitem(this._oRiskTRMChartTemplate);
			}

			this._oRiskTRMActionChart = this._oControllerDelegate.byId("riskActionTRMChart");
			//this._oRiskTRMActionChartTemplate = this._oRiskTRMActionChart.getTRMitems()[0];
			//this._oRiskTRMActionChart.removeTRMitem(this._oRiskTRMActionChartTemplate);

			this._oRiskResponseMatrixChart = this._oControllerDelegate.byId("riskResponseMatrixChart");
			if (this._oRiskResponseMatrixChart) {
				this._oRiskResponseMatrixChartTemplate = this._oRiskResponseMatrixChart.getItems()[0];
				this._oRiskResponseMatrixChart.removeItem(this._oRiskResponseMatrixChartTemplate);
			}

			//riskAction charts
			this._oRiskActionsMapChart = this._oControllerDelegate.byId("riskActionsMapChart");
			this._oRiskActionsMapChartTemplate = this._oRiskActionsMapChart.getItems()[0];
			this._oRiskActionsMapChart.removeItem(this._oRiskActionsMapChartTemplate);

			this._oRiskActionsSSUChart = this._oControllerDelegate.byId("riskActionsSSUChart");
			this._oRiskActionsSSUChartTemplate = this._oRiskActionsSSUChart.getSSUitems()[0];
			this._oRiskActionsSSUChart.removeSSUitem(this._oRiskActionsSSUChartTemplate);

			this._oRiskActionsBIChart = this._oControllerDelegate.byId("riskActionsBIChart");
			if (this._oRiskActionsBIChart) {
				this._oRiskActionsBIChartTemplate = this._oRiskActionsBIChart.getSSUitems()[0];
				this._oRiskActionsBIChart.removeSSUitem(this._oRiskActionsBIChartTemplate);
			}
			this._oRiskActionsMonChart = this._oControllerDelegate.byId("riskActionsMonChart");
			if (this._oRiskActionsMonChart) {
				this._oRiskActionsMonChartTemplate = this._oRiskActionsMonChart.getItems()[0];
				this._oRiskActionsMonChart.removeItem(this._oRiskActionsMonChartTemplate);
			}

			this._oRiskActionsNonMonChart = this._oControllerDelegate.byId("riskActionsNonMonChart");
			if (this._oRiskActionsNonMonChart) {
				this._oRiskActionsNonMonChartTemplate = this._oRiskActionsNonMonChart.getItems()[0];
				this._oRiskActionsNonMonChart.removeItem(this._oRiskActionsNonMonChartTemplate);
			}

			//riskAssurance charts
			this._oRiskAssuTable = this._oControllerDelegate.byId("riskAssuranceTable");
			if (this._oRiskAssuTable) {
				this._oRiskAssuMonChart = this._oControllerDelegate.byId("riskAssuMonChart");
				this._oRiskAssuMonChartTemplate = this._oRiskAssuMonChart.getItems()[0];
				this._oRiskAssuMonChart.removeItem(this._oRiskAssuMonChartTemplate);

				this._oRiskAssuNonMonChart = this._oControllerDelegate.byId("riskAssuNonMonChart");
				this._oRiskAssuNonMonChartTemplate = this._oRiskAssuNonMonChart.getItems()[0];
				this._oRiskAssuNonMonChart.removeItem(this._oRiskAssuNonMonChartTemplate);

				this._oRiskAssuMapChart = this._oControllerDelegate.byId("riskAssuranceMapChart");
				this._oRiskAssuMapChartTemplate = this._oRiskAssuMapChart.getItems()[0];
				this._oRiskAssuMapChart.removeItem(this._oRiskAssuMapChartTemplate);

				this._oRiskAssuSSUChart = this._oControllerDelegate.byId("riskAssuSSUChart");
				this._oRiskAssuSSUChartTemplate = this._oRiskAssuSSUChart.getSSUitems()[0];
				this._oRiskAssuSSUChart.removeSSUitem(this._oRiskAssuSSUChartTemplate);

				this._oRiskAssuBIChart = this._oControllerDelegate.byId("riskAssuBIChart");
				this._oRiskAssuBIChartTemplate = this._oRiskAssuBIChart.getSSUitems()[0];
				this._oRiskAssuBIChart.removeSSUitem(this._oRiskAssuBIChartTemplate);
			}

			// this._oRiskMapChart.setBusyIndicatorDelay(0);
			// this._oRiskSSUChart.setBusyIndicatorDelay(0);
			//this._oRiskMonetaryChart.setBusyIndicatorDelay(0);
			//this._oRiskNonMonetaryChart.setBusyIndicatorDelay(0);

			//Risk Response charts
			this._oRiskResponseTable = this._oControllerDelegate.byId("riskResponseTable");
			if (this._oRiskResponseTable) {
				this._oRiskResponseMapChart = this._oControllerDelegate.byId("riskResponseMapChart");
				this._oRiskResponseMapChartTemplate = this._oRiskResponseMapChart.getItems()[0];
				this._oRiskResponseMapChart.removeItem(this._oRiskResponseMapChartTemplate);

				this._oRiskResponseNonMonetaryChart = this._oControllerDelegate.byId("riskResponseMapChartNonMon");
				this._oRiskResponseNonMonetaryChartTemplate = this._oRiskResponseNonMonetaryChart.getItems()[0];
				this._oRiskResponseNonMonetaryChart.removeItem(this._oRiskResponseNonMonetaryChartTemplate);

				this._oRiskResponseMonetaryChart = this._oControllerDelegate.byId("riskResponseMapChartMonetary");
				this._oRiskResponseMonetaryChartTemplate = this._oRiskResponseMonetaryChart.getItems()[0];
				this._oRiskResponseMonetaryChart.removeItem(this._oRiskResponseMonetaryChartTemplate);

				this._oRiskResponseSSUChart = this._oControllerDelegate.byId("riskResponseSSUChart");
				this._oRiskResponseSSUChartTemplate = this._oRiskResponseSSUChart.getSSUitems()[0];
				this._oRiskResponseSSUChart.removeSSUitem(this._oRiskResponseSSUChartTemplate);

				this._oRiskResponseBIChart = this._oControllerDelegate.byId("riskResponseBIChart");
				this._oRiskResponseBIChartTemplate = this._oRiskResponseBIChart.getSSUitems()[0];
				this._oRiskResponseBIChart.removeSSUitem(this._oRiskResponseBIChartTemplate);
			}
		};

		RiskInSolutionUtil.prototype._bindRiskResponseMapData = function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && this._oControllerDelegate.getModel("viewModel").getProperty("/RiskMapSetting") === "2") {
				this._oRiskResponseMonetaryChart.bindAggregation("items", {
					length: 99999,
					template: this._oRiskResponseMonetaryChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnPlotChartFlag", ModelFilterOperator.EQ, true),
						new ModelFilter("RiskCategoryMonetary", ModelFilterOperator.EQ, true),
						new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-map-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart,RelatedActions,RelatedActions/ObjLinkToAction,AccessCount"
					}
				});

				this._oRiskResponseNonMonetaryChart.bindAggregation("items", {
					length: 99999,
					template: this._oRiskResponseNonMonetaryChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnPlotChartFlag", ModelFilterOperator.EQ, true),
						new ModelFilter("RiskCategoryMonetary", ModelFilterOperator.EQ, false),
						new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-map-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart,RelatedActions,RelatedActions/ObjLinkToAction,AccessCount"
					}
				});
				this._oRiskResponseNonMonetaryChart.bindElement("/ChartOptionSet(MISSolutionID='" +
					sMISSolutionID + "',OrgID='" + sOrgUnitID +
					"',PeriodID='',ChartType='" +
					constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='3')");
				this._oRiskResponseMonetaryChart.bindElement("/ChartOptionSet(MISSolutionID='" +
					sMISSolutionID + "',OrgID='" + sOrgUnitID +
					"',PeriodID='',ChartType='" +
					constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='2')");
			} else {
				this._oRiskResponseMapChart.bindAggregation("items", {
					length: 99999,
					template: this._oRiskResponseMapChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnPlotChartFlag", ModelFilterOperator.EQ, true)
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-map-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart,RelatedActions,RelatedActions/ObjLinkToAction,AccessCount"
					}
				});
				this._oRiskResponseMapChart.bindElement("/ChartOptionSet(MISSolutionID='" + sMISSolutionID + "',OrgID='" + sOrgUnitID +
					"',PeriodID='',ChartType='" +
					constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='1')");
			}
		};

		RiskInSolutionUtil.prototype.bindRiskResponseControls = async function(sMISSolutionID, sOrgUnitID, sPeriodID, sExpands) {
			this._oRiskResponseMapChart.setBusy(true);
			this._oRiskResponseSSUChart.setBusy(true);
			if (this._oRiskResponseBIChart) {
				this._oRiskResponseBIChart.setBusy(true);
			}
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				this._oRiskResponseMonetaryChart.setBusy(true);
				this._oRiskResponseNonMonetaryChart.setBusy(true);
			}

			this._oControllerDelegate._bindTextObjectTable(this._oRiskResponseTable, {
				path: "/RiskSet",
				solutionID: sMISSolutionID,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: sExpands,
				columnConfig: [],
				viewName: "mis.features.a2a.risk.RiskResponse",
				additionalFilters: [
					new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
				]
			}).then(function() {
				this._bindRiskResponseMapData(sMISSolutionID, sOrgUnitID, sPeriodID);

				this.bindSSUChart(this._oRiskResponseSSUChart, this._oRiskResponseSSUChartTemplate, this._aChartFilter);
				if (this._oRiskResponseBIChart) {
					this.bindBIChart(this._oRiskResponseBIChart, this._oRiskResponseBIChartTemplate, this._aChartFilter);
				}
			}.bind(this));


			await fnGotData(this._oRiskResponseTable.getBinding("rows"));
		};

		RiskInSolutionUtil.prototype.bindMapChart = function(oChart, oChartTemplate, aAdditionalFilters, sRiskSetting) {
			this._bindChart(
				oChart,
				oChartTemplate,
				aAdditionalFilters,
				"items",
				"bg-map-chart",
				"ShowOnPlotChartFlag",
				sRiskSetting
			);
		};

		RiskInSolutionUtil.prototype.bindTRMChart = function(oChart, oRiskTRMChartItem, aAdditionalFilters) {
			oChart.setBusy(true);
			let oTable = this._oTRMTable;
			if (oChart.getId().toLowerCase().includes(constants.TRM.TRM_ACTION)) {
				oTable = this._oTRMActionsTable;
			}
			let mBindingInfo = jQuery.extend({}, oTable.getRowBindingInfo("items"));
			let trmChartFilters = [];
			let additionalFiltersWithoutChart = [];
			let addFilter = aAdditionalFilters ? aAdditionalFilters : [];
			addFilter.forEach(filters => {
				switch (filters.sPath) {
					case "ShowOnMatrixChartFlag":
						trmChartFilters.push(filters);
					default:
						break;
				}
				if (filters.sPath !== "ShowOnMatrixChartFlag") {
					additionalFiltersWithoutChart.push(filters);
				}
			});

			mBindingInfo.filters = (mBindingInfo.filters || []).slice(0).concat(
				trmChartFilters.length > 0 ? trmChartFilters : [new ModelFilter("ShowOnMatrixChartFlag", ModelFilterOperator.EQ, true)]
			).concat(additionalFiltersWithoutChart || []);
			oChart.bindAggregation("TRMitems", {
				length: 99999,
				template: oRiskTRMChartItem,
				path: "/RiskTrmSet",
				filters: mBindingInfo.filters,
				parameters: {
					batchGroupId: "bg-trm-chart",
					expand: "ShowOnMatrixChart,RiskManagers,RiskOwner,RelatedActions,RelatedActions/ObjLinkToAction,AccessCount"
				}
			});

			fnGotData(oChart.getBinding("TRMitems")).then(oChart.setBusy.bind(oChart, false, undefined));
		};

		RiskInSolutionUtil.prototype.bindRRMChart = function(oChart, oChartItem, aAdditionalFilters) {
			oChart.setBusy(true);
			let oTable = this._oRiskResponseMatrixTable;
			let mBindingInfo = jQuery.extend({}, oTable.getRowBindingInfo("items"));
			let rrmChartFilters = [];
			let additionalFiltersWithoutChart = [];
			let addFilter = aAdditionalFilters ? aAdditionalFilters : [];
			addFilter.forEach(filters => {
				switch (filters.sPath) {
					case "ShowOnRiskResponseMatrixChartFlag":
						rrmChartFilters.push(filters);
					default:
						break;
				}
				if (filters.sPath !== "ShowOnRiskResponseMatrixChartFlag") {
					additionalFiltersWithoutChart.push(filters);
				}
			});

			mBindingInfo.filters = (mBindingInfo.filters || []).slice(0).concat(
				rrmChartFilters.length > 0 ? rrmChartFilters : [new ModelFilter("ShowOnRiskResponseMatrixChartFlag", ModelFilterOperator.EQ, true)]
			).concat(additionalFiltersWithoutChart || []);
			oChart.bindAggregation("items", {
				length: 99999,
				template: oChartItem,
				path: "/RiskResponseMatrixSet",
				filters: mBindingInfo.filters,
				parameters: {
					batchGroupId: "bg-rrm-chart",
					expand: "ShowOnRiskResponseMatrixChart,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActivities/ObjLinkToActivity,AccessCount"
				}
			});
			oChart.getBinding("items").detachDataReceived(this.onRRMChartDataReceived);
			oChart.getBinding("items").attachDataReceived(this.onRRMChartDataReceived.bind(this));
		};

		RiskInSolutionUtil.prototype.onRRMChartDataReceived = function(oData) {
			this._oRiskResponseMatrixChart.setBusy(false);
		};

		//TODO move to some helper, exact same code as on A2AMainController
		RiskInSolutionUtil.prototype.bindSSUChart = function(oChart, oChartTemplate, aAdditionalFilters) {
			this._bindChart(
				oChart,
				oChartTemplate,
				aAdditionalFilters,
				"SSUitems",
				"bg-ssu-chart",
				"ShowOnMatrixChartFlag"
			);
		};

		RiskInSolutionUtil.prototype.bindBIChart = function(oChart, oChartTemplate, aAdditionalFilters) {
			this._bindChart(
				oChart,
				oChartTemplate,
				aAdditionalFilters,
				"SSUitems",
				"bg-bi-chart",
				"ShowOnBIMatrixChartFlag"
			);
		};

		RiskInSolutionUtil.prototype.bindTRMControls = async function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			let oBindingInfo = this._oTRMTable.getBindingInfo("items");
			if (oBindingInfo && !this._oTRMTable.getEditMode()) {
				this._oTRMTable.setShowRefreshButton(true);
				return;
			}
			this._oTRMTable.setShowRefreshButton(false);

			this._oControllerDelegate._bindTextObjectTable(this._oTRMTable, {
					path: "/RiskTrmSet",
					solutionID: sMISSolutionID,
					orgUnitID: sOrgUnitID,
					periodID: sPeriodID,
					expand: this._oControllerDelegate._getExpandsForTRMTable(),
					columnConfig: this._oControllerDelegate._columnConfigForTRMTable(),
					viewName: "mis.features.a2a.trm.TaskRiskMangement"
				})
				.then(function() {
					if (this._oRiskTRMChart) {
						this._oRiskTRMChart.setBusy(true);
						this.bindTRMChart(this._oRiskTRMChart, this._oRiskTRMChartTemplate, this._aChartFilter);
					}
				}.bind(this));
			await fnGotData(this._oRisksTable.getBinding("items"));
		};


		RiskInSolutionUtil.prototype.bindTRMActionControls = async function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			let oBindingInfo = this._oTRMActionsTable.getBindingInfo("items");
			if (oBindingInfo && !this._oTRMActionsTable.getEditMode()) {
				this._oTRMActionsTable.setShowRefreshButton(true);
				return;
			}
			this._oTRMActionsTable.setShowRefreshButton(false);

			this._oControllerDelegate._bindTextObjectTable(this._oTRMActionsTable, {
					path: "/RiskTrmSet",
					solutionID: sMISSolutionID,
					orgUnitID: sOrgUnitID,
					periodID: sPeriodID,
					expand: this._oControllerDelegate._getExpandsForTRMTable(),
					columnConfig: this._oControllerDelegate._columnConfigForTRMActionsTable(),
					viewName: "mis.features.a2a.trm.TaskRiskActions"
				})
				.then(function() {
					if (this._oTRMActionsTable) {
						this._oRiskTRMActionChart.setBusy(true);
						this.bindTRMChart(this._oRiskTRMActionChart, this._oRiskTRMChartTemplate, this._aChartFilter);
					}
				}.bind(this));
			await fnGotData(this._oTRMActionsTable.getBinding("items"));
		};

		RiskInSolutionUtil.prototype.bindRiskResponseMatrixControls = function(sMISSolutionID, sOrgUnitID, sPeriodID, sExpands) {
			// let oBindingInfo = this._oRiskResponseMatrixTable.getBindingInfo("items");
			// if (oBindingInfo && !this._oRiskResponseMatrixTable.getEditMode()) {
			// 	this._oRiskResponseMatrixTable.setShowRefreshButton(true);
			// 	this._oRiskResponseMatrixChart.setBusy(false);
			// 	return;
			// }
			this._oRiskResponseMatrixTable.setShowRefreshButton(false);
			this._oRiskResponseMatrixChart.setBusy(true);

			this._oControllerDelegate._bindTextObjectTable(this._oRiskResponseMatrixTable, {
				path: "/RiskResponseMatrixSet",
				solutionID: sMISSolutionID,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: sExpands,
				columnConfig: this._oControllerDelegate._columnConfigForRiskTable(),
				viewName: "mis.features.a2a.riskResponse.RiskResponseMatrixTable"

			}).then(function() {
				this._oRiskResponseMatrixChart.bindElement(
					"/ChartOptionSet(MISSolutionID='" + sMISSolutionID + "',OrgID='" + sOrgUnitID +
					"',PeriodID='" + sPeriodID + "',ChartType='" + constants.CHART_OPTIONS.RRM + "'," + "ChartOptionMap='')"
				);
				this.bindRRMChart(this._oRiskResponseMatrixChart, this._oRiskResponseMatrixChartTemplate, this._aChartFilter);

			}.bind(this));

		};

		RiskInSolutionUtil.prototype.onRiskResponseMatrixDataUpdate = function(oEvent) {
			let aAdditionalFilters = oEvent.getParameter("filters");
			this._aChartFilter = aAdditionalFilters;
			this.bindRRMChart(this._oRiskResponseMatrixChart, this._oRiskResponseMatrixChartTemplate, aAdditionalFilters ? aAdditionalFilters : []);

		};

		//TODO move to some helper, exact same code as on A2AMainController (SOLUTION CHANGED)
		RiskInSolutionUtil.prototype.bindRiskControls = async function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			let oBindingInfo = this._oRisksTable.getBindingInfo("items");
			if (oBindingInfo && !this._oRisksTable.getEditMode()) {
				this._oRisksTable.setShowRefreshButton(true);
				this._oRiskMapChart.setBusy(false);
				this._oRiskSSUChart.setBusy(false);
				if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
					if (this._oRiskMonetaryChart) {
						this._oRiskMonetaryChart.setBusy(false);
					}
					if (this._oRiskNonMonetaryChart) {
						this._oRiskNonMonetaryChart.setBusy(false);
					}
				}
				return;
			}
			this._oRisksTable.setShowRefreshButton(false);

			this._oRiskMapChart.setBusy(true);
			this._oRiskSSUChart.setBusy(true);
			if (this._oRiskBIChart) {
				this._oRiskBIChart.setBusy(true);
			}
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				this._oRiskMonetaryChart.setBusy(true);
				this._oRiskNonMonetaryChart.setBusy(true);
			}

			this._oControllerDelegate._bindTextObjectTable(this._oRisksTable, {
				path: "/RiskSet",
				solutionID: sMISSolutionID,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._oControllerDelegate._getExpandsForRiskTable(),
				columnConfig: this._oControllerDelegate._columnConfigForRiskTable(),
				viewName: "mis.features.a2a.risk.Risk"

			}).then(function() {
				if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && this._oControllerDelegate.getModel("viewModel").getProperty("/RiskMapSetting") === "2") {
					this._oRiskMonetaryChart.bindElement(
						"/ChartOptionSet(MISSolutionID='" + sMISSolutionID + "',OrgID='" + sOrgUnitID +
						"',PeriodID='',ChartType='" + constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='2')"
					);
					this._oRiskNonMonetaryChart.bindElement(
						"/ChartOptionSet(MISSolutionID='" + sMISSolutionID + "',OrgID='" + sOrgUnitID +
						"',PeriodID='',ChartType='" + constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='3')"
					);
					this.bindMapChart(this._oRiskMonetaryChart, this._oRiskMapChartTemplate, this._aChartFilter, true);
					this.bindMapChart(this._oRiskNonMonetaryChart, this._oRiskMapChartTemplate, this._aChartFilter, false);
				} else {
					this._oRiskMapChart.bindElement(
						"/ChartOptionSet(MISSolutionID='" + sMISSolutionID + "',OrgID='" + sOrgUnitID +
						"',PeriodID='',ChartType='" + constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='1')"
					);
					this.bindMapChart(this._oRiskMapChart, this._oRiskMapChartTemplate, this._aChartFilter);
				}

				this.bindSSUChart(this._oRiskSSUChart, this._oRiskSSUChartTemplate, this._aChartFilter);
				if (this._oRiskBIChart) {
					this.bindBIChart(this._oRiskBIChart, this._oRiskBIChartTemplate, this._aChartFilter);
				}
			}.bind(this));


			await fnGotData(this._oRisksTable.getBinding("items"));
		};

		RiskInSolutionUtil.prototype.bindRiskAssuranceControls = async function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			let oBindingInfo = this._oRiskAssuTable.getBindingInfo("items");
			if (oBindingInfo && !this._oRiskAssuTable.getEditMode()) {
				this._oRiskAssuTable.setShowRefreshButton(true);
				this._oRiskAssuMapChart.setBusy(false);
				if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
					if (this._oRiskAssuMonChart) {
						this._oRiskAssuMonChart.setBusy(false);
					}
					if (this._oRiskAssuNonMonChart) {
						this._oRiskAssuNonMonChart.setBusy(false);
					}
				}
				this._oRiskAssuSSUChart.setBusy(false);
				this._oRiskAssuBIChart.setBusy(false);
				return;
			}
			this._oRiskAssuTable.setShowRefreshButton(false);

			this._oRiskAssuMapChart.setBusy(true);
			this._oRiskAssuSSUChart.setBusy(true);
			this._oRiskAssuBIChart.setBusy(true);
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				this._oRiskAssuMonChart.setBusy(true);
				this._oRiskAssuNonMonChart.setBusy(true);
			}

			let oViewName = "mis.features.a2a.risk.RiskAssurance";

			this._oControllerDelegate._bindTextObjectTable(this._oRiskAssuTable, {
				path: "/RiskSet",
				solutionID: sMISSolutionID,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._oControllerDelegate._getExpandsForRiskAssuTable(),
				columnConfig: this._oControllerDelegate._columnConfigForRiskAssuranceTable(),
				viewName: oViewName,
				additionalFilters: [
					new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
				]
			}).then(function() {
				this._bindRiskAssuMapData(sMISSolutionID, sOrgUnitID, sPeriodID);
				//bind the ssu chart to the risks only, no options				
				this._oRiskAssuSSUChart.bindAggregation("SSUitems", {
					length: 99999,
					template: this._oRiskAssuSSUChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnMatrixChartFlag", ModelFilterOperator.EQ, true),
						new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-ssu-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart,RelatedActivities,RelatedActivities/ObjLinkToActivity"
					}
				});
				this._oRiskAssuSSUChart.setBusy(false);

				//bind the bi chart to the risks only, no options
				this._oRiskAssuBIChart.bindAggregation("SSUitems", {
					length: 99999,
					template: this._oRiskAssuBIChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnBIMatrixChartFlag", ModelFilterOperator.EQ, true),
						new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-ssu-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart,RelatedActivities,RelatedActivities/ObjLinkToActivity"
					}
				});
				this._oRiskAssuBIChart.setBusy(false);
			}.bind(this));

			await fnGotData(this._oRiskAssuTable.getBinding("items"));

		};

		RiskInSolutionUtil.prototype._bindRiskAssuMapData = function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && this._oControllerDelegate.getModel("viewModel").getProperty("/RiskMapSetting") === "2") {
				this._oRiskAssuMonChart.bindAggregation("items", {
					length: 99999,
					template: this._oRiskAssuMonChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnPlotChartFlag", ModelFilterOperator.EQ, true),
						new ModelFilter("RiskCategoryMonetary", ModelFilterOperator.EQ, true),
						new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-map-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart,RelatedActivities,RelatedActivities/ObjLinkToActivity"
					}
				});

				this._oRiskAssuNonMonChart.bindAggregation("items", {
					length: 99999,
					template: this._oRiskAssuNonMonChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnPlotChartFlag", ModelFilterOperator.EQ, true),
						new ModelFilter("RiskCategoryMonetary", ModelFilterOperator.EQ, false),
						new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-map-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart,RelatedActivities,RelatedActivities/ObjLinkToActivity"
					}
				});
				this._oRiskAssuNonMonChart.bindElement("/ChartOptionSet(MISSolutionID='" +
					sMISSolutionID + "',OrgID='" + sOrgUnitID +
					"',PeriodID='',ChartType='" +
					constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='3')");
				this._oRiskAssuMonChart.bindElement("/ChartOptionSet(MISSolutionID='" +
					sMISSolutionID + "',OrgID='" + sOrgUnitID +
					"',PeriodID='',ChartType='" +
					constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='2')");
			} else {
				this._oRiskAssuMapChart.bindAggregation("items", {
					length: 99999,
					template: this._oRiskAssuMapChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnPlotChartFlag", ModelFilterOperator.EQ, true),
						new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-map-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart,RelatedActivities,RelatedActivities/ObjLinkToActivity"
					}
				});
				this._oRiskAssuMapChart.bindElement("/ChartOptionSet(MISSolutionID='" + sMISSolutionID + "',OrgID='" + sOrgUnitID +
					"',PeriodID='',ChartType='" +
					constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='1')");
			}
		};

		RiskInSolutionUtil.prototype.bindRiskActionsControls = async function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			let oBindingInfo = this._oRiskActionsTable.getBindingInfo("items");
			if (oBindingInfo && !this._oRiskActionsTable.getEditMode()) {
				this._oRiskActionsTable.setShowRefreshButton(true);
				this._oRiskMapChart.setBusy(false);
				if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
					if (this._oRiskMonetaryChart) {
						this._oRiskMonetaryChart.setBusy(false);
					}
					if (this._oRiskNonMonetaryChart) {
						this._oRiskNonMonetaryChart.setBusy(false);
					}
				}
				this._oRiskSSUChart.setBusy(false);
				return;
			}
			this._oRiskActionsTable.setShowRefreshButton(false);

			this._oRiskMapChart.setBusy(true);
			this._oRiskSSUChart.setBusy(true);
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				this._oRiskMonetaryChart.setBusy(true);
				this._oRiskNonMonetaryChart.setBusy(true);
			}
			let oViewName = "mis.features.a2a.risk.RiskAction";
			if (sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				oViewName = "mis.features.pr.risk.RiskAction";
			}
			this._oControllerDelegate._bindTextObjectTable(this._oRiskActionsTable, {
				path: "/RiskSet",
				solutionID: sMISSolutionID,
				orgUnitID: sOrgUnitID,
				periodID: sPeriodID,
				expand: this._oControllerDelegate._getExpandsForRiskTable(),
				columnConfig: this._oControllerDelegate._columnConfigForRiskActionTable(),
				viewName: oViewName
			}).then(function() {
				this._bindRiskActionMapData(sMISSolutionID, sOrgUnitID, sPeriodID);
				//bind the ssu chart to the risks only, no options
				this._oRiskActionsSSUChart.bindAggregation("SSUitems", {
					length: 99999,
					template: this._oRiskActionsSSUChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnMatrixChartFlag", ModelFilterOperator.EQ, true)
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-ssu-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart"
					}
				});

				this._oRiskActionsBIChart.bindAggregation("SSUitems", {
					length: 99999,
					template: this._oRiskActionsBIChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnBIMatrixChartFlag", ModelFilterOperator.EQ, true)
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-bi-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart"
					}
				});
			}.bind(this));

			await fnGotData(this._oRiskActionsTable.getBinding("items"));

		};

		RiskInSolutionUtil.prototype._bindRiskActionMapData = function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A && this._oControllerDelegate.getModel("viewModel").getProperty("/RiskMapSetting") === "2") {
				this._oRiskActionsMonChart.bindAggregation("items", {
					length: 99999,
					template: this._oRiskActionsMonChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnPlotChartFlag", ModelFilterOperator.EQ, true),
						new ModelFilter("RiskCategoryMonetary", ModelFilterOperator.EQ, true)
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-map-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart"
					}
				});
				this._oRiskActionsNonMonChart.bindAggregation("items", {
					length: 99999,
					template: this._oRiskActionsNonMonChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnPlotChartFlag", ModelFilterOperator.EQ, true),
						new ModelFilter("RiskCategoryMonetary", ModelFilterOperator.EQ, false)
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-map-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart"
					}
				});
				this._oRiskActionsNonMonChart.bindElement("/ChartOptionSet(MISSolutionID='" +
					sMISSolutionID + "',OrgID='" + sOrgUnitID +
					"',PeriodID='',ChartType='" +
					constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='3')");
				this._oRiskActionsMonChart.bindElement("/ChartOptionSet(MISSolutionID='" +
					sMISSolutionID + "',OrgID='" + sOrgUnitID +
					"',PeriodID='',ChartType='" +
					constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='2')");
			} else {
				this._oRiskActionsMapChart.bindElement("/ChartOptionSet(MISSolutionID='" + sMISSolutionID + "',OrgID='" + sOrgUnitID +
					"',PeriodID='',ChartType='" +
					constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='1')");
				this._oRiskActionsMapChart.bindAggregation("items", {
					length: 99999,
					template: this._oRiskActionsMapChartTemplate,
					path: "/RiskSet",
					filters: [
						new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID),
						new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID),
						new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID),
						new ModelFilter("ShowOnPlotChartFlag", ModelFilterOperator.EQ, true)
					].concat(this._aChartFilter || []),
					parameters: {
						batchGroupId: "bg-map-chart",
						expand: "ShowOnPlotChart,ShowOnMatrixChart"
					}
				});
			}
		};



		// //////////////////////////////////////////////////////
		// /// Private functions
		// //////////////////////////////////////////////////////

		RiskInSolutionUtil.prototype._bindChart = function(oChart, oRiskChartItem, aAdditionalFilters, sAggregationName, sBatchGroupId,
			sFilterName1, sRiskSetting) {
			// Synchronize the binding with the Risk table
			oChart.setBusy(true);
			let oTable = this._oRisksTable;
			let mBindingInfo = jQuery.extend({}, oTable.getRowBindingInfo("items"));
			if (oChart.getId().toLowerCase().includes(constants.ASSURANCE.ASSURANCE_VALUE)) {
				oTable = this._oRiskAssuTable;
				mBindingInfo = jQuery.extend({}, oTable.getRowBindingInfo("items"));
			} else if (oChart.getId().toLowerCase().includes(constants.RISK.RISK_ACTION)) {
				oTable = this._oRiskActionsTable;
				mBindingInfo = jQuery.extend({}, oTable.getRowBindingInfo("items"));
			} else if (oChart.getId().toLowerCase().includes(constants.RISK.RISK_RESPONSE)) {
				mBindingInfo = {
					path: "/RiskSet",
					parameters: {
						columnConfig: [],
						viewName: "mis.features.a2a.risk.RiskResponse"
					},
					filters: this._oControllerDelegate.getDefaultFilters({
						solutionID: this._oControllerDelegate._sMISSolutionID,
						orgUnitID: this._oControllerDelegate._sOrgUnitID,
						periodID: this._oControllerDelegate._sPeriodID
					}).concat([new ModelFilter("OriginArea", ModelFilterOperator.EQ, "RACVT")])
				};
			}

			mBindingInfo.template = oRiskChartItem;
			mBindingInfo.length = 99999; // big number :)
			if (!mBindingInfo.parameters) {
				mBindingInfo.parameters = {};
			}
			let plotChartFilters = [];
			let ssuChartFilters = [];
			let biChartFilters = [];
			let sRiskFilter = null;
			let additionalFiltersWithoutChart = [];
			let addFilter = aAdditionalFilters ? aAdditionalFilters : [];
			addFilter.forEach(filters => {
				switch (filters.sPath) {
					case "ShowOnPlotChartFlag":
						plotChartFilters.push(filters);
						break;
					case "ShowOnMatrixChartFlag":
						ssuChartFilters.push(filters);
						break;
					case "ShowOnBIMatrixChartFlag":
						biChartFilters.push(filters);
						break;
					default:
						break;
				}
				if (filters.sPath !== "ShowOnMatrixChartFlag" &&
					filters.sPath !== "ShowOnBIMatrixChartFlag" &&
					filters.sPath !== "ShowOnPlotChartFlag") {
					additionalFiltersWithoutChart.push(filters);
				}
			});
			if (sRiskSetting !== undefined) {
				sRiskFilter = "RiskCategoryMonetary";
				mBindingInfo.filters = (mBindingInfo.filters || []).slice(0).concat(
					plotChartFilters.length > 0 ? plotChartFilters : [new ModelFilter(sFilterName1, ModelFilterOperator.EQ, true)],
					[new ModelFilter(sRiskFilter, ModelFilterOperator.EQ, sRiskSetting)]
				).concat(additionalFiltersWithoutChart || []);
			} else {
				if (sFilterName1 === "ShowOnMatrixChartFlag") {
					mBindingInfo.filters = (mBindingInfo.filters || []).slice(0).concat(
						ssuChartFilters.length > 0 ? ssuChartFilters : [new ModelFilter(sFilterName1, ModelFilterOperator.EQ, true)]
					).concat(additionalFiltersWithoutChart || []);
				} else if (sFilterName1 === "ShowOnBIMatrixChartFlag") {
					mBindingInfo.filters = (mBindingInfo.filters || []).slice(0).concat(
						biChartFilters.length > 0 ? biChartFilters : [new ModelFilter(sFilterName1, ModelFilterOperator.EQ, true)]
					).concat(additionalFiltersWithoutChart || []);
				} else {
					mBindingInfo.filters = (mBindingInfo.filters || []).slice(0).concat(
						plotChartFilters.length > 0 ? plotChartFilters : [new ModelFilter(sFilterName1, ModelFilterOperator.EQ, true)]
					).concat(additionalFiltersWithoutChart || []);
				}
			}
			mBindingInfo.parameters.expand = this._oControllerDelegate.getModel("viewModel").getProperty("/bRiskResponseClosedObjects") ?
				"ShowOnPlotChart,ShowOnMatrixChart,RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsIncludingClosed/ObjLinkToAction/PersonResponsibles,AccessCount,RiskOwner,RiskManagers" :
				this._oControllerDelegate._getExpandsForRiskCharts();
			mBindingInfo.parameters.batchGroupId = sBatchGroupId;
			//bind the map chart to risks and chartOptions

			if (sAggregationName === "items" || sAggregationName === "SSUitems") {
				oChart.bindAggregation(sAggregationName, {
					length: 99999,
					template: oRiskChartItem,
					path: "/RiskSet",
					filters: mBindingInfo.filters,
					parameters: {
						batchGroupId: sBatchGroupId,
						expand: this._oControllerDelegate.getModel("viewModel").getProperty("/bRiskResponseClosedObjects") && oChart.getId().toLowerCase().includes(
								constants.RISK.RISK_RESPONSE) ?
							"ShowOnPlotChart,ShowOnMatrixChart,RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsIncludingClosed/ObjLinkToAction/PersonResponsibles,AccessCount,RiskOwner,RiskManagers" :
							"ShowOnPlotChart,ShowOnMatrixChart,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,RiskOwner,RiskManagers"
					}
				});
			} else {
				oChart.bindAggregation(sAggregationName, mBindingInfo);
			}
			if (sAggregationName === "items") {
				let oChartParam = {
					"MISSolutionID": "",
					"OrgID": ""
				};
				for (let i in mBindingInfo.filters) {
					for (let j in oChartParam) {
						if (mBindingInfo.filters[i].sPath === j) {
							oChartParam[j] = mBindingInfo.filters[i].oValue1;
						}
					}
				}
				let sChartOption = sRiskFilter === null ? "1" : sRiskFilter ? "2" : "3";
				let sPath = "/ChartOptionSet(MISSolutionID='" +
					oChartParam.MISSolutionID + "',OrgID='" + oChartParam.OrgID +
					"',PeriodID='',ChartType='" +
					constants.CHART_OPTIONS.PLOT + "'," + "ChartOptionMap='" + sChartOption + "')";
				oChart.bindElement({
					path: sPath,
					model: this._oControllerDelegate.getModel()
				});
			}
			fnGotData(oChart.getBinding(sAggregationName)).then(oChart.setBusy.bind(oChart, false, undefined));
		};



		return RiskInSolutionUtil;

	}, /* bExport= */ true);