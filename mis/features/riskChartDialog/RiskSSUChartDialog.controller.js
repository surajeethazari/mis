sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/m/Button",
	"mis/common/controls/ActionButton",
	"mis/features/riskChartDialog/RiskChartDialogBaseController",
	"sap/m/MessageToast",
	"mis/common/textObject/formatter",
	"sap/m/Dialog",
	"mis/common/util/MISDevice"
], function(
	JSONModel, Button, ActionButton, RiskChartDialogBaseController, MessageToast, textObjectsFormatter, Dialog, MISDevice) {
	"use strict";

	let RiskSSUChartDialog = RiskChartDialogBaseController.extend("mis.features.riskChartDialog.RiskSSUChartDialog", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_oDialog: null,


		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////


		showSSUChartDialog: function() {
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oViewModel.setProperty("/bEditMode", false);
			this._oDialog.open();
		},


		loadRisks: function(oSmallChart, sMISSolutionID, sOrgUnitID, sPeriodID, aChartFilter, oTable) {
			this._oModel = this.getModel();
			this._sOrgUnitID = sOrgUnitID;
			this._sMISSolutionID = sMISSolutionID;
			this._sPeriodID = sPeriodID;
			this._oTable = oTable;


			let oRiskSSUChart = this.byId("riskSSUChart");
			this._oRiskSSUChart = oRiskSSUChart;
			oRiskSSUChart.unbindAggregation("SSUitems");
			let oRiskSSUChartTemplate = oRiskSSUChart.getSSUitems()[0];

			let mBindingInfo = oSmallChart.getBindingInfo("SSUitems");
			mBindingInfo.template = oRiskSSUChartTemplate;
			mBindingInfo.length = 99999; // big number :)
			oRiskSSUChart.removeSSUitem(oRiskSSUChartTemplate);
			this._oViewModel.setProperty("/bShowCancelButton", true);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());

			oRiskSSUChart.bindAggregation("SSUitems", mBindingInfo);
			let oBinding = oRiskSSUChart.getBinding("SSUitems");
			this._oRiskSSUChart = oRiskSSUChart;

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

			const oResetAllButton = new Button({
				visible: "{viewModel>/bEditMode}",
				text: "{i18n>riskMapChartResetAllBubbleOffsetsButton}",
				press: oEvent => {
					const oViewModel = oEvent.getSource().getModel("viewModel");
					oViewModel.setProperty("/bShowGetLinkButton", true);
					oViewModel.setProperty("/bShowCloseButton", true);
					oViewModel.setProperty("/bShowEditButton", true);
					oViewModel.setProperty("/bEditMode", false);
					const mZeroOffset = {
						RiskMapOffset: {
							UpsideX: 0,
							UpsideY: 0,
							DownsideX: 0,
							DownsideY: 0
						}
					};

					this._oRiskSSUChart.getSSUitems()
						.map(oBubble => oBubble.getBindingContext().getProperty("__metadata/uri"))
						.forEach(sRiskPathURI => {
							const sRiskPath = sRiskPathURI.substring(sRiskPathURI.indexOf("/RiskSet"));
							const sRelativePath = sRiskPath + "/ShowOnMatrixChart";
							const sShowOnChartPath = "/" + this._oModel.getProperty(sRelativePath)[0];
							this._oModel.update(sShowOnChartPath, mZeroOffset, {
								groupId: "riskMapOffset"
							});
						});

					oModel.submitChanges({
						groupId: "riskMapOffset",
						success: () => {
							this._oRiskSSUChart.getBinding("SSUitems").refresh();
							this._oRiskSSUChart.getAggregation("buttons")[0].setProperty("EditMode", "No");
						}
					});
				}
			});
			oResetAllButton.addStyleClass("misEditModeButton");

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
					oResetAllButton,
					new ActionButton({
						visible: "{viewModel>/bShowGetLinkButton}",
						text: oBundle.getText("generalGetLink"),
						tooltip: oBundle.getText("generalGetLink"),
						icon: "sap-icon://chain-link",
						press: this.onGetLinkPressed.bind(this, "SSU")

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
			let oRiskSSUChart = this.byId("riskSSUChart");

			this._oViewModel.setProperty("/bShowEditButton", this._oViewModel.getProperty("/bAuthEdit"));
			this._oViewModel.setProperty("/bShowSaveButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
			this._oViewModel.setProperty("/bEditMode", false);

			this._oBubbleModel.resetChanges();
			oRiskSSUChart.getAggregation("buttons")[0].setProperty("EditMode", "No");

		},


		_onEditPressed: function() {
			this._oViewModel.setProperty("/bShowEditButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", false);
			this._oViewModel.setProperty("/bShowGetLinkButton", false);
			this._oViewModel.setProperty("/bEditMode", true);

			let oRiskSSUChart = this.byId("riskSSUChart");
			oRiskSSUChart.getAggregation("buttons")[0].setProperty("EditMode", "Yes");
		},
		_onSavePressed: function() {
			let oRiskSSUChart = this.byId("riskSSUChart");
			/**/

			this._oBubbleModel.submitChanges({

				success: function(oBatchResponse) {
					try {
						oRiskSSUChart.getBinding("SSUitems").refresh();
					} catch (e) {}
				},
				error: function() {

				}
			});
			this._oViewModel.setProperty("/bEditMode", false);
			this._oViewModel.setProperty("/bShowEditButton", this._oViewModel.getProperty("/bAuthEdit"));
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
			this._oViewModel.setProperty("/bShowCloseButton", true);

			oRiskSSUChart.getAggregation("buttons")[0].setProperty("EditMode", "No");
			return true;
		},


	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	RiskSSUChartDialog.createRiskSSUChartController = function(oCallerView, sDensityStyleClass, fnAfterDialogClose) {
		let oController = RiskChartDialogBaseController.createController(
			"mis.features.riskChartDialog.RiskSSUChartDialog",
			oCallerView,
			sDensityStyleClass,
			fnAfterDialogClose);
		return oController;
	};

	return RiskSSUChartDialog;
});