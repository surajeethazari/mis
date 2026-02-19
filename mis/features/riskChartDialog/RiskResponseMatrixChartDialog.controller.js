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
	"mis/common/constants/constants",
], function(
	JSONModel, Button, ActionButton, RiskChartDialogBaseController, MessageToast, textObjectsFormatter, Dialog, MISDevice, each, Filter, FilterOperator, constants) {
	"use strict";

	let RiskResponseMatrixChartDialog = RiskChartDialogBaseController.extend("mis.features.riskChartDialog.RiskResponseMatrixChartDialog", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_oDialog: null,


		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		enableChartOptions: function(bEditChartOptionsAllowed) {
			this._oViewModel.setProperty("/bEditChartOptionsAllowed", bEditChartOptionsAllowed);
		},

		showRiskResponseMatrixChartDialog: function() {
			this._oViewModel.setProperty("/bShowOptionsButton", true);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oViewModel.setProperty("/bEditMode", false);
			this._oDialog.open();
		},


		loadRiskResponseList: function(oSmallChart, sMISSolutionID, sOrgUnitID, sPeriodID, aChartFilter, oTable) {
			let sPath = "/ChartOptionSet(" +
				"MISSolutionID='" + sMISSolutionID + "'," +
				"OrgID='" + sOrgUnitID + "'," +
				"PeriodID='" + sPeriodID + "'," +
				"ChartType='" + constants.CHART_OPTIONS.RRM + "'" + "," +
				"ChartOptionMap='')";
			this.oParentChart = oSmallChart;
			this._oModel = this.getModel();
			this._sOptionsPath = sPath;
			this._sOrgUnitID = sOrgUnitID;
			this._sMISSolutionID = sMISSolutionID;
			this._sPeriodID = sPeriodID;
			this._oTable = oTable;
			this.aBatchRequests = [];
			let oRiskResponseMatrixChart = this.byId("riskResponseMatrixChart");
			this._oRiskResponseMatrixChart = oRiskResponseMatrixChart;
			let oRiskResponseMatrixChartTemplate = oRiskResponseMatrixChart.getItems()[0];
			oRiskResponseMatrixChart.removeItem(oRiskResponseMatrixChartTemplate);
			let mBindingInfo = oSmallChart.getBindingInfo("items") || {};
			mBindingInfo.template = oRiskResponseMatrixChartTemplate;
			mBindingInfo.length = 99999; // big number :)

			oRiskResponseMatrixChart.bindAggregation("items", mBindingInfo);
			oRiskResponseMatrixChart.bindElement({
				path: sPath,
				events: {
					change: function(oEvent) {
						let oContextBinding = oEvent.getSource();
						oContextBinding.refresh(false);
					}.bind(this)
				}
			});
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oRiskResponseMatrixChart.attachRiskMoved(oEvent => {
				const mOffset = oEvent.getParameter("offset");
				const sRiskPathURI = oEvent.getParameter("contextData").__metadata.uri;
				const sRiskPath = sRiskPathURI.substring(sRiskPathURI.indexOf("/RiskResponseMatrixSet"));
				const sShowOnChartPath = "/" + this._oModel.getProperty(sRiskPath + "/ShowOnRiskResponseMatrixChart")[0];

				this._oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/UpsideX", mOffset.x);
				this._oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/UpsideY", mOffset.y);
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

			const oEditModeButton = new Button({
				visible: {
					parts: ["ChangeProperties/AuthEditRisks", "ChangeProperties/CanEditRisks", "viewModel>/bShowEditButton", "device>/misMobile"],
					formatter: (a, c, s, m) => a && c && s && !m
				},
				text: {
					path: "viewModel>/bEditMode",
					formatter: bEditMode => {
						return bEditMode ? "Save" : "Edit";
					}
				},
				press: oEvent => {
					const oSource = oEvent.getSource();
					const oViewModel = oSource.getModel("viewModel");
					let oChart = oSource.getParent().getParent().byId("riskResponseMatrixChart");
					this._oDialog.setBusy(true);
					const bEditMode = oViewModel.getProperty("/bEditMode");
					oViewModel.setProperty("/bEditMode", !bEditMode);
					oViewModel.setProperty("/bShowOptionsButton", bEditMode);
					oViewModel.setProperty("/bShowGetLinkButton", bEditMode);
					oViewModel.setProperty("/bShowCloseButton", bEditMode);

					if (bEditMode) {
						// Switch from edit mode --> Save
						oModel.submitChanges({
							groupId: "riskMapOffset",
							success: function() {
								oChart.getBinding("items").refresh();
								oChart.getBinding("items").detachDataReceived(this.onRRMChartDataReceived);
								oChart.getBinding("items").attachDataReceived(this.onRRMChartDataReceived.bind(this));
								this._oViewModel.setProperty("/bRefreshParentRiskResponseChart", true);
							}.bind(this)
						});
					} else {
						this._oDialog.setBusy(false);
						oModel.resetChanges();
					}
				}
			});
			oEditModeButton.addStyleClass("misEditModeButton");

			const oCancelEditButton = new Button({
				visible: "{viewModel>/bEditMode}",
				text: "{i18n>generalCancelButtonText}",
				press: oEvent => {
					const oViewModel = oEvent.getSource().getModel("viewModel");
					oViewModel.setProperty("/bEditMode", false);
					oViewModel.setProperty("/bShowOptionsButton", true);
					oViewModel.setProperty("/bShowGetLinkButton", true);
					oViewModel.setProperty("/bShowCloseButton", true);
					oModel.resetChanges();
				}
			});
			oCancelEditButton.addStyleClass("misEditModeButton");

			const oResetAllButton = new Button({
				visible: "{viewModel>/bEditMode}",
				text: "{i18n>riskMapChartResetAllBubbleOffsetsButton}",
				press: oEvent => {
					const oSource = oEvent.getSource();
					let oChart = oSource.getParent().getParent().byId("riskResponseMatrixChart");
					this._oDialog.setBusy(true);
					const oViewModel = oEvent.getSource().getModel("viewModel");

					oViewModel.setProperty("/bEditMode", false);
					oViewModel.setProperty("/bShowOptionsButton", true);
					oViewModel.setProperty("/bShowGetLinkButton", true);
					oViewModel.setProperty("/bShowCloseButton", true);

					const mZeroOffset = {
						RiskMapOffset: {
							DownsideX: 0,
							DownsideY: 0,
							UpsideX: 0,
							UpsideY: 0
						}
					};
					oChart.getItems()
						.map(oBubble => oBubble.getBindingContext().getProperty("__metadata/uri"))
						.forEach(sRiskPathURI => {
							const sRiskPath = sRiskPathURI.substring(sRiskPathURI.indexOf("/RiskResponseMatrixSet"));
							const sRelativePath = sRiskPath + "/ShowOnRiskResponseMatrixChart";
							const sShowOnChartPath = "/" + this._oModel.getProperty(sRelativePath)[0];
							this._oModel.update(sShowOnChartPath, mZeroOffset, {
								groupId: "riskMapOffset"
							});
						});

					oModel.submitChanges({
						groupId: "riskMapOffset",
						success: function() {
							oChart.getBinding("items").refresh();
							oChart.getBinding("items").detachDataReceived(this.onRRMChartDataReceived);
							oChart.getBinding("items").attachDataReceived(this.onRRMChartDataReceived.bind(this));
							this._oViewModel.setProperty("/bRefreshParentRiskResponseChart", true);
						}.bind(this)
					});
				}
			});
			oResetAllButton.addStyleClass("misEditModeButton");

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
				buttons: [oEditModeButton, oResetAllButton, new Button({
						text: oBundle.getText("appSaveButtonText"),
						visible: "{viewModel>/bShowSaveButton}",
						enabled: "{viewModel>/bEditChartOptionsAllowed}",
						press: function() {
							that._onSavePressed();
						}
					}),
					new Button({
						text: oBundle.getText("appChartOptionsRiskChartDialgButtonText"),
						visible: {
							parts: ["ChangeProperties/AuthEditRisks", "ChangeProperties/CanEditRisks", "viewModel>/bShowOptionsButton"],
							formatter: (a, c, s, m) => a && c && s
						},
						press: function() {
							that._onOptionsPressed();
						}
					}), new ActionButton({
						text: oBundle.getText("generalGetLink"),
						tooltip: oBundle.getText("generalGetLink"),
						icon: "sap-icon://chain-link",
						visible: "{viewModel>/bShowGetLinkButton}",
						press: this.onGetLinkPressed.bind(this, "RRM")

					}), new Button({
						text: oBundle.getText("generalCloseButtonText"),
						visible: "{viewModel>/bShowCloseButton}",
						press: function() {
							that._oDialog.close();
						}
					}),
					oCancelEditButton,
					new Button({
						text: oBundle.getText("generalCancelButtonText"),
						visible: "{viewModel>/bShowCancelButton}",
						press: function() {
							that._onCancelPressed();
						}
					})
				]
			});

			this._oViewModel = oCallerView.getModel("viewModel");

			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oViewModel.setProperty("/bShowOptionsButton", true);
			this._oViewModel.setProperty("/bShowSaveButton", false);
			this._oViewModel.setProperty("/bShowCancelButton", false);
			this._oViewModel.setProperty("/bShowBackButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bEditChartOptionsAllowed", false);
			this._oViewModel.setProperty("/sMISSolution", oCallerView.getController().getMISSolutionID());
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
			this._oDialog.addStyleClass("misChartDialog");
			this._oDialog.addStyleClass("sapUiContentPadding");
			this._oDialog.addStyleClass(MISDevice
				.getContentDensityClass());
			oCallerView.addDependent(this._oDialog);
			oCallerView.getController()._oDialog = this._oDialog;
		},

		onRRMChartDataReceived: function() {
			this._oDialog.setBusy(false);
		},

		_onCancelPressed: function() {
			let navCon = this.getView().byId("riskResponseMatrixChartContainer");
			navCon.to(this.getView().byId("riskResponseMatrixChart"), "slide");

			this._oViewModel.setProperty("/bShowOptionsButton", true);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oViewModel.setProperty("/bShowSaveButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bShowCancelButton", false);
			this._oViewModel.setProperty("/bShowGetLinkButton", true);

		},

		_onOptionsPressed: function(evt) {
			this._oOptionModel = new JSONModel({
				BubbleSize: this._oRiskResponseMatrixChart.getBubbleSize(),
				BubbleColor: this._oRiskResponseMatrixChart.getBubbleColor()
			});
			this.setModel(this._oOptionModel, "optionModel");

			let navCon = this.getView().byId("riskResponseMatrixChartContainer");
			navCon.to(this.getView().byId("riskResponseMatrixDialogOptions"), "slide");

			this._oViewModel.setProperty("/bShowCancelButton", true);
			this._oViewModel.setProperty("/bShowCloseButton", false);
			this._oViewModel.setProperty("/bShowSaveButton", true);
			this._oViewModel.setProperty("/bShowOptionsButton", false);
			this._oViewModel.setProperty("/bShowEditButton", false);
			this._oViewModel.setProperty("/bShowGetLinkButton", false);
		},

		_onBackPressed: function() {
			let navCon = this.getView().byId("riskResponseMatrixChartContainer");
			navCon.to(this.getView().byId("riskResponseMatrixChart"), "slide");

			this._oViewModel.setProperty("/bShowOptionsButton", true);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oViewModel.setProperty("/bShowSaveButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bShowCancelButton", false);
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
		},

		_onSavePressed: function() {
			let oOptions = {
				BubbleSize: this._oOptionModel.getProperty("/BubbleSize"),
				ShowColor: this._oOptionModel.getProperty("/BubbleColor")
			};
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oDialog.setBusy(true);
			this._oModel.update(this._sOptionsPath, oOptions, {
				refreshAfterChange: false,
				success: function(oData) {
					this._oModel.read(this._sOptionsPath);
					this._oRiskResponseMatrixChart.getBinding("items").refresh(true);
					this._oRiskResponseMatrixChart.getBinding("items").detachDataReceived(this.onRRMChartDataReceived);
					this._oRiskResponseMatrixChart.getBinding("items").attachDataReceived(this.onRRMChartDataReceived.bind(this));
					this._oViewModel.setProperty("/bRefreshParentRiskResponseChart", true);
					this.showSuccessSaveMessage();
					this._onBackPressed();
				}.bind(this),
				error: function(oError) {
					this._oDialog.setBusy(false);
					MessageToast.show(oBundle.getText("errorMessageErrorOccurredMessageToast"));
				}.bind(this)
			});
			this._oViewModel.setProperty("/bShowCancelButton", false);
		},

		_filterRiskResponseRelatedData: function(oData, oModel) {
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
			return oData;
		},


	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	RiskResponseMatrixChartDialog.createRiskResponseMatrixChartController = function(oCallerView, sDensityStyleClass, fnAfterDialogClose) {
		let oController = RiskChartDialogBaseController.createController(
			"mis.features.riskChartDialog.RiskResponseMatrixChartDialog",
			oCallerView,
			sDensityStyleClass,
			fnAfterDialogClose);
		return oController;
	};

	return RiskResponseMatrixChartDialog;
});