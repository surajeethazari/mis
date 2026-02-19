sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/m/Button",
	"mis/common/controls/ActionButton",
	"mis/features/riskChartDialog/RiskChartDialogBaseController",
	"sap/m/MessageToast",
	"mis/common/textObject/formatter",
	"sap/m/Dialog",
	"mis/common/util/MISDevice",
	"sap/base/util/each",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
], function(
	JSONModel, Button, ActionButton, RiskChartDialogBaseController, MessageToast, textObjectsFormatter, Dialog, MISDevice, each, Filter, FilterOperator) {
	"use strict";

	let RiskTRMChartDialog = RiskChartDialogBaseController.extend("mis.features.riskChartDialog.RiskTRMChartDialog", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_oDialog: null,


		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////


		showTRMChartDialog: function() {
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oViewModel.setProperty("/bEditMode", false);
			this._oDialog.open();
		},


		loadTRMRisks: function(oSmallChart, sMISSolutionID, sOrgUnitID, sPeriodID, aChartFilter, oTable) {
			this.a2aTrmChart = oSmallChart;
			this.a2aTrmChartTemplate = oSmallChart.getTRMitems()[0];
			this._oModel = this.getModel();
			this._sOrgUnitID = sOrgUnitID;
			this._sMISSolutionID = sMISSolutionID;
			this._sPeriodID = sPeriodID;
			this._oTable = oTable;
			this.aBatchRequests = [];
			let oRiskTRMChart = this.byId("riskTRMChart");
			this._oRiskTRMChart = oRiskTRMChart;
			let oRiskTRMChartTemplate = oRiskTRMChart.getTRMitems()[0];
			this.oRiskTRMChartTemplate = oRiskTRMChartTemplate;
			oRiskTRMChart.removeTRMitem(oRiskTRMChartTemplate);
			let mBindingInfo = oSmallChart.getBindingInfo("TRMitems");
			mBindingInfo.template = oRiskTRMChartTemplate;
			mBindingInfo.length = 99999; // big number :)
			oRiskTRMChart.bindAggregation("TRMitems", mBindingInfo);
			this._oViewModel.setProperty("/bShowCancelButton", true);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oRiskTRMChart.attachRiskMoved(oEvent => {
				const mOffset = oEvent.getParameter("offset");
				const sTRMPathURI = oEvent.getParameter("contextData").__metadata.uri;
				const sTRMPath = sTRMPathURI.substring(sTRMPathURI.indexOf("/RiskTrmSet"));
				const sShowOnChartPath = "/" + this._oModel.getProperty(sTRMPath + "/ShowOnMatrixChart")[0];
				let oTableItem = this._oTable.getItems().find((item) => (item.getBindingContext().getProperty("ID") === oEvent.getParameter(
					"contextData").ID));
				let oBindingContext = oTableItem.getBindingContext();
				let oChartItem = this._oRiskTRMChart.getAggregation("TRMitems").find((item) => (item.getBindingContext().getProperty("ID") === oEvent
					.getParameter(
						"contextData").ID));

				let impact = oEvent.getParameter("impact");
				let probability = oEvent.getParameter("probability");
				if (oEvent.getParameter("downside")) {
					oChartItem.setOffsetDownY(mOffset.y);
					oChartItem.setDownsideProbability(oEvent.getParameter("probability"));
					oChartItem.setDownsideImpact(oEvent.getParameter("impact"));
					if (!oEvent.getParameter("linkVisible")) {
						oChartItem.setUpsideProbability("-1");
						oChartItem.setUpsideImpact("");
					}
					this._oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/DownsideY", mOffset.y);
					// this._oModel.setProperty("DownsideImpact", impact, oBindingContext);
					// this._oModel.setProperty("DownsideProbability", probability, oBindingContext);
				} else {
					oChartItem.setOffsetUpY(mOffset.y);
					oChartItem.setUpsideProbability(oEvent.getParameter("probability"));
					oChartItem.setUpsideImpact(oEvent.getParameter("impact"));
					if (!oEvent.getParameter("linkVisible")) {
						oChartItem.setDownsideProbability("-1");
						oChartItem.setDownsideImpact("");
					}
					this._oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/UpsideY", mOffset.y);
					// this._oModel.setProperty("UpsideImpact", impact, oBindingContext);
					// this._oModel.setProperty("UpsideProbability", probability, oBindingContext);
				}
			});
		},
		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_initializeDialog: function(oView, oCallerView, fnAfterDialogClose) {
			let that = this;
			let oBundle = oCallerView.getModel("i18n").getResourceBundle();
			this._oCallerView = oCallerView;
			this._oBubbleModel = oCallerView.getModel();
			const oModel = this._oBubbleModel;

			//this._oDialog = new Dialog("testingIDRiskChartDialog", {
			this._oDialog = new Dialog({

				busyIndicatorDelay: 0,
				content: oView,
				verticalScrolling: false,
				contentHeight: "95%",
				contentWidth: "72%",
				showHeader: false,
				// title: "TODO Title?",
				horizontalScrolling: false,
				afterClose: function() {
					that._oDialog.destroy();
					that._oDialog = null;

					if (fnAfterDialogClose && typeof(fnAfterDialogClose) === "function") {
						fnAfterDialogClose();
					}
				},
				buttons: [new Button({
						text: oBundle.getText("generalEditButtonText"),
						visible: {
							parts: ["ChangeProperties/AuthEditRisks", "ChangeProperties/CanEditRisks", "viewModel>/bShowEditButton",
								"device>/misMobile"
							],
							formatter: (a, c, s, m) => a && c && s && !m
						},
						enabled: "{viewModel>/bEnableEditButton}",
						press: function() {
							that._onEditPressed();
						}
					}),
					new Button({
						text: oBundle.getText("generalSaveButtonText"),
						visible: "{viewModel>/bEditMode}",
						press: function() {
							that._onSavePressed();
						}
					}),
					new ActionButton({
						visible: "{viewModel>/bShowGetLinkButton}",
						text: oBundle.getText("generalGetLink"),
						tooltip: oBundle.getText("generalGetLink"),
						icon: "sap-icon://chain-link",
						press: this.onGetLinkPressed.bind(this, "TRM")

					}),
					new Button({
						text: oBundle.getText("generalCloseButtonText"),
						visible: "{viewModel>/bShowCloseButton}",
						press: function() {
							that._oDialog.close();
						}
					}),
					new Button({
						text: oBundle.getText("generalCancelButtonText"),
						visible: "{viewModel>/bEditMode}",
						press: function() {
							that._onCancelPressed();
						}
					})
				]
			});

			this._oViewModel = oCallerView.getModel("viewModel");
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/iBubbleSize", 1);
			this._oViewModel.setProperty("/bShowIsoLineOptions", false);
			this._oViewModel.setProperty("/iIsoLineSteps", "25");
			this._oViewModel.setProperty("/sMISSolution", oCallerView.getController().getMISSolutionID());
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
			this._oViewModel.setProperty("/bEditMode", false);

			this._oDialog.setModel(this._oViewModel, "viewModel");

			this._oDialog.addStyleClass("misChartDialog");
			this._oDialog.addStyleClass("sapUiContentPadding");
			this._oDialog.addStyleClass(MISDevice.getContentDensityClass());
			oCallerView.addDependent(this._oDialog);
			oCallerView.getController()._oDialog = this._oDialog;
		},

		_onCancelPressed: function() {
			let oRiskTRMChart = this.byId("riskTRMChart");

			this._oViewModel.setProperty("/bShowEditButton", this._oViewModel.getProperty("/bAuthEdit"));
			this._oViewModel.setProperty("/bShowSaveButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
			this._oViewModel.setProperty("/bEditMode", false);

			this._oBubbleModel.resetChanges();

		},

		_onEditPressed: function() {
			this._oViewModel.setProperty("/bShowEditButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", false);
			this._oViewModel.setProperty("/bShowGetLinkButton", false);
			this._oViewModel.setProperty("/bEditMode", true);
		},

		_onSavePressed: function() {
			let oRiskTRMChart = this.byId("riskTRMChart");
			this.oPendingChanges = this._oBubbleModel.getPendingChanges();

			each(this.oPendingChanges, function(sKey, oData) {
				if (sKey.indexOf("RiskTrmSet") >= 0) {
					this._oBubbleModel.create("/RiskTrmSet", this._filterTrmRelatedData(this._oBubbleModel.getProperty("/" + sKey),
						this._oBubbleModel), {
						groupId: "trmMatrixOffsetBatch",
						success: function(oData) {
							let mBindingInfo = this.a2aTrmChart.getBindingInfo("TRMitems");
							mBindingInfo.length = 99999; // big number :)

							// Binding Dialog Chart
							oRiskTRMChart.bindAggregation("TRMitems", {
								length: 99999,
								template: this.oRiskTRMChartTemplate,
								path: "/RiskTrmSet",
								filters: mBindingInfo.filters,
								parameters: {
									batchGroupId: "bg-trm-chart",
									expand: "ShowOnMatrixChart,RelatedActions,RelatedActions/ObjLinkToAction,AccessCount"
								}
							});

							// Binding A2A TRM Chart
							this.a2aTrmChart.bindAggregation("TRMitems", {
								length: 99999,
								template: this.oRiskTRMChartTemplate,
								path: "/RiskTrmSet",
								filters: mBindingInfo.filters,
								parameters: {
									batchGroupId: "bg-trm-chart",
									expand: "ShowOnMatrixChart,RelatedActions,RelatedActions/ObjLinkToAction,AccessCount"
								}
							});
						}.bind(this)
					});
				} else {
					this._oBubbleModel.update("/" + sKey, oData, {
						groupId: "trmMatrixOffsetBatch"
					});
				}

			}.bind(this));

			this._oBubbleModel.resetChanges();

			this._oViewModel.setProperty("/bEditMode", false);
			this._oViewModel.setProperty("/bShowEditButton", this._oViewModel.getProperty("/bAuthEdit"));
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
			this._oViewModel.setProperty("/bShowCloseButton", true);

			return true;
		},

		_filterTrmRelatedData: function(oData, oModel) {
			// Remove the expanded data for the following properties otherwise we get an error on save
			[
				"__metadata",
				"AccessCount",
				"Attachments",
				"Breadcrumbs",
				"Links",
				"PersonResponsible",
				"PersonOwner",
				"RelatedActions",
				"RelatedActionsIncludingClosed",
				"RelatedActionsOnlyStarred",
				"RelatedIndicators",
				"RelatedRiskIssues",
				"RelatedRisks",
				"RelatedStrategicObjectives",
				"RelatedPublishedRisks",
				"RelatedActivities",
				"RelatedFindings",
				"Restriction",
				"ScorecardPositions",
				"Shares",
				"Move",
				"ShowOnMatrixChart",
				"ShowOnPlotChart",
				"ShowOnRadarChart",
				"Versions",
				"PerspectivesVH",
				"ActivityType"
			].forEach(function(sProperty) {
				delete oData[sProperty];
			});

			if (oData.RiskOwner && oData.RiskOwner.__ref) {
				if (oModel.getProperty("/" + oData.RiskOwner.__ref).UserID !== "") {
					oData.RiskOwner = {
						UserID: oModel.getProperty("/" + oData.RiskOwner.__ref).UserID
					};
				} else {
					oData.RiskOwner = {};
				}
			}

			if (oData.RiskManagers) {
				let riskManagers = [];
				if (oData.RiskManagers && oData.RiskManagers.length > 0) {
					oData.RiskManagers.forEach(element => {
						riskManagers.push({
							UserID: element.UserID,
						});
					});
				} else {
					if (oData.RiskManagers.__list && oData.RiskManagers.__list.length > 0) {
						oData.RiskManagers.__list.forEach(element => {
							riskManagers.push({
								UserID: oModel.getProperty("/" + element).UserID,
							});
						});
					}
				}
				oData.RiskManagers = riskManagers;
			}

			if (oData.RiskFactorTypes) {
				let riskFactors = [];
				if (oData.RiskFactorTypes && oData.RiskFactorTypes.length > 0) {
					oData.RiskFactorTypes.forEach(element => {
						riskFactors.push(element);
					});
				} else {
					if (oData.RiskFactorTypes.__list && oData.RiskFactorTypes.__list.length > 0) {
						oData.RiskFactorTypes.__list.forEach(element => {
							riskFactors.push(oModel.getProperty("/" + element));
						});
					}
				}
				oData.RiskFactorTypes = riskFactors;
			}
			return oData;
		},


	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	RiskTRMChartDialog.createRiskTRMChartController = function(oCallerView, sDensityStyleClass, fnAfterDialogClose) {
		let oController = RiskChartDialogBaseController.createController(
			"mis.features.riskChartDialog.RiskTRMChartDialog",
			oCallerView,
			sDensityStyleClass,
			fnAfterDialogClose);
		return oController;
	};

	return RiskTRMChartDialog;
});