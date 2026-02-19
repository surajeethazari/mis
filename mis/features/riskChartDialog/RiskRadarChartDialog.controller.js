sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/m/Button",
	"mis/common/controls/ActionButton",
	"mis/features/riskChartDialog/RiskChartDialogBaseController",
	"sap/m/Dialog",
	"mis/common/util/MISDevice",
	"sap/m/MessageToast",
	"mis/common/constants/constants",
	"sap/base/Log"
], function(
	JSONModel, Button, ActionButton, RiskChartDialogBaseController, Dialog, MISDevice, MessageToast, constants, Log) {
	"use strict";

	let RiskChartDialog = RiskChartDialogBaseController.extend("mis.features.riskChartDialog.RiskChartDialog", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_oDialog: null,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////


		showRadarChartDialog: function() {
			this._oViewModel.setProperty("/bEnableOptionsButton", this._oViewModel.getProperty("/bCanEdit"));
			this._oViewModel.setProperty("/bEnableEditButton", this._oViewModel.getProperty("/bCanEdit"));
			this._oViewModel.setProperty("/bShowOptionsButton", this._oViewModel.getProperty("/bAuthEdit"));
			this._oViewModel.setProperty("/bShowEditButton", this._oViewModel.getProperty("/bAuthEdit"));

			this._oDialog.open();
		},


		enableEditMode: function(bAuthEdit, bCanEdit) {
			this._oViewModel.setProperty("/bAuthEdit", bAuthEdit);
			this._oViewModel.setProperty("/bCanEdit", bCanEdit);
		},

		loadRiskIssues: function(oSmallChart, sMISSolutionID, sOrgUnitID, sPeriodID, aChartFilter, oTable) {
			this._sOptionsPath = "/ChartOptionSet(" +
				"MISSolutionID='" + sMISSolutionID + "'," +
				"OrgID='" + sOrgUnitID + "'," +
				"ChartType='" + constants.CHART_OPTIONS.RADAR + "'," +
				"PeriodID='" + sPeriodID + "',ChartOptionMap=''" +
				")";

			this._sOrgUnitID = sOrgUnitID;
			this._sMISSolutionID = sMISSolutionID;
			this._sPeriodID = sPeriodID;
			this._oTable = oTable;

			let oRiskRadarChart = this.byId("riskRadarChart");
			this._oRiskRadarChart = oRiskRadarChart;
			oRiskRadarChart.unbindAggregation("bubbles");

			let oRiskRadarChartTemplate = oRiskRadarChart.getBubbles()[0];

			oRiskRadarChart.removeBubble(oRiskRadarChartTemplate);

			let mBindingInfo = oSmallChart.getBindingInfo("bubbles");
			mBindingInfo.template = oRiskRadarChartTemplate;
			mBindingInfo.length = 99999; // big number :)
			if (aChartFilter) {
				mBindingInfo.filters = mBindingInfo.filters.concat(aChartFilter);
			}

			oRiskRadarChart.bindAggregation("bubbles", mBindingInfo);

			oRiskRadarChart.bindElement({
				path: this._sOptionsPath,
				events: {
					dataReceived: function(oEvent) {
						oRiskRadarChart.rerender(); // So ChartOptions will be displayed immediately
					}
				}
			});
		},

		onSectorSelect: function(oEvent) {
			let sKey = oEvent.getSource().getSelectedKey();

			switch (sKey) {
				case "":
					this.getModel("optionModel").setProperty("/Sectors", "");
					break;

				case "2":
					this.getModel("optionModel").setProperty("/Sectors", "2");
					break;

				case "3":
					this.getModel("optionModel").setProperty("/Sectors", "3");
					break;

				case "4":
					this.getModel("optionModel").setProperty("/Sectors", "4");
					break;

				default:
					break;
			}


		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_initializeDialog: function(oView, oCallerView, fnAfterDialogClose) {
			let that = this;
			let oBundle = oCallerView.getModel("i18n").getResourceBundle();
			this._oCallerView = oCallerView;
			this._oBubbleModel = oCallerView.getModel();
			this._oDialog = new Dialog({
				busyIndicatorDelay: 0,
				content: oView,
				verticalScrolling: false,
				contentHeight: "100%",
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
					text: oBundle.getText("appChartOptionsRiskChartDialgButtonText"),
					visible: {
						parts: ["ChangeProperties/AuthEditRisks", "ChangeProperties/CanEditRisks", "viewModel>/bShowEditButton",
							"device>/misMobile"
						],
						formatter: (a, c, s, m) => a && c && s && !m
					},
					enabled: "{viewModel>/bEnableOptionsButton}",
					press: function() {
						that._onOptionsPressed();
					}
				}), new Button({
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
				}), new Button({
					text: oBundle.getText("generalSaveButtonText"),
					visible: "{viewModel>/bShowSaveButton}",
					press: function() {
						if (that.getView().byId("riskRadarChartContainer").getCurrentPage()
							.getId() === that._oRiskRadarChart.getId()) {
							that._onSavePressed(that._oRiskRadarChart);
						} else {
							that._onSaveOptionsPressed();
						}
					}

				}), new ActionButton({
					text: oBundle.getText("generalGetLink"),
					tooltip: oBundle.getText("generalGetLink"),
					icon: "sap-icon://chain-link",
					visible: "{viewModel>/bShowGetLinkButton}",
					press: this.onGetLinkPressed.bind(this, "Radar")

				}), new Button({
					text: oBundle.getText("generalCloseButtonText"),
					visible: "{viewModel>/bShowCloseButton}",
					press: function() {
						that._oDialog.close();
					}

				}), new Button({
					text: oBundle.getText("generalCancelButtonText"),
					visible: "{viewModel>/bShowCancelButton}",
					press: function() {
						that._onCancelPressed();
					}
				})]
			});

			this._oViewModel = oCallerView.getModel("viewModel");
			this._oViewModel.setProperty("/bAuthEdit", true);
			this._oViewModel.setProperty("/bCanEdit", true);
			this._oViewModel.setProperty("/bEnableOptionsButton", true);
			//this._oViewModel.setProperty("/bShowOptionsButton", true);
			this._oViewModel.setProperty("/bEnableEditButton", true);
			//this._oViewModel.setProperty("/bShowEditButton", true);
			this._oViewModel.setProperty("/bShowSaveButton", false);
			this._oViewModel.setProperty("/bShowCancelButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
			this._oViewModel.setProperty("/sMISSolution", oCallerView.getController().getMISSolutionID());

			this._oDialog.setModel(this._oViewModel, "viewModel");
			this._oDialog.addStyleClass("misChartDialog");
			this._oDialog.addStyleClass("sapUiContentPadding");
			this._oDialog.addStyleClass(MISDevice.getContentDensityClass());

			oCallerView.addDependent(this._oDialog);
			oCallerView.getController()._oDialog = this._oDialog;
			let navCon = this.getView().byId("riskRadarChartContainer");
			navCon.attachAfterNavigate(this._onAfterNavigate.bind(this));
		},

		_onOptionsPressed: function() {
			this._oOptionModel = new JSONModel({
				ScaleID: this._oRiskRadarChart.getScaleID(),
				Sectors: this._oRiskRadarChart.getSectors(),
				SectorName1: this._oRiskRadarChart.getSectorName1(),
				SectorName2: this._oRiskRadarChart.getSectorName2(),
				SectorName3: this._oRiskRadarChart.getSectorName3(),
				SectorName4: this._oRiskRadarChart.getSectorName4()
				//add sector logic also
			});

			this.setModel(this._oOptionModel, "optionModel");

			let navCon = this.getView().byId("riskRadarChartContainer");
			navCon.to(this.getView().byId("riskRadarChartOptions"), "slide");
		},

		_onEditPressed: function() {
			this._oViewModel.setProperty("/bShowOptionsButton", false);
			this._oViewModel.setProperty("/bShowSaveButton", true);
			this._oViewModel.setProperty("/bShowEditButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", false);
			this._oViewModel.setProperty("/bShowGetLinkButton", false);
			this._oViewModel.setProperty("/bShowCancelButton", true);

			let oRiskRadarChart = this.byId("riskRadarChart");
			oRiskRadarChart.getAggregation("buttons")[0].setProperty("EditMode", "Yes");
		},

		_onCancelPressed: function() {
			let oRiskRadarChart = this.byId("riskRadarChart");

			if (oRiskRadarChart.getAggregation("buttons")[0].getProperty("EditMode") === "Yes") {
				this._oViewModel.setProperty("/bShowOptionsButton", this._oViewModel.getProperty("/bAuthEdit"));
				this._oViewModel.setProperty("/bShowEditButton", this._oViewModel.getProperty("/bAuthEdit"));
				this._oViewModel.setProperty("/bShowSaveButton", false);
				this._oViewModel.setProperty("/bShowCloseButton", true);
				this._oViewModel.setProperty("/bShowGetLinkButton", true);
				this._oViewModel.setProperty("/bShowCancelButton", false);

				oRiskRadarChart.getAggregation("buttons")[0].setProperty("EditMode", "No");

				this._oBubbleModel.resetChanges();
			} else {
				let navCon = this.getView().byId("riskRadarChartContainer");
				navCon.to(oRiskRadarChart, "slide");
			}
		},

		_onSavePressed: function(oChart) {
			this._oBubbleModel.submitChanges({

				success: function(oBatchResponse) {
					try {
						let aChangeResponses = oBatchResponse.__batchResponses[0].__changeResponses;
						for (let i = 0; i < aChangeResponses.length; i++) {
							if (aChangeResponses[i].statusCode !== "201" && aChangeResponses[i]
								.statusCode !== "204") {
								return false;
							}
						}

						let mBindingInfo = oChart.getBindingInfo("bubbles");
						oChart.bindAggregation("bubbles", mBindingInfo);

					} catch (e) {}
				},
				error: function() {

				}
			});
			this._oViewModel.setProperty("/bShowOptionsButton", true);
			this._oViewModel.setProperty("/bShowSaveButton", false);
			this._oViewModel.setProperty("/bShowEditButton", this._oViewModel.getProperty("/bAuthEdit"));
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bShowCancelButton", false);
			let oRiskRadarChart = this.byId("riskRadarChart");
			oRiskRadarChart.getAggregation("buttons")[0].setProperty("EditMode", "No");
			return true;
		},

		_onBackPressed: function() {
			let navCon = this.getView().byId("riskRadarChartContainer");
			navCon.to(this.getView().byId("riskRadarChart"), "slide");
		},

		_onSaveOptionsPressed: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();

			if (this._isValid() === false) {
				this.showErrorMessage(oBundle.getText("generalMandatoryFieldEmpty", "Title"));
				return;
			}

			let oOptions = this._oOptionModel.getData();
			this._oDialog.setBusy(true);
			this.getModel().update(this._sOptionsPath, oOptions, {
				success: function(oData) {
					this._oDialog.setBusy(false);
					this.showSuccessSaveMessage();
					this._onBackPressed();
				}.bind(this),
				error: function(oError) {
					this._oDialog.setBusy(false);
					MessageToast.show(oBundle.getText("errorMessageErrorOccurredMessageToast"));
				}.bind(this)
			});
		},

		_isValid: function() {

			let sSector = this.getModel("optionModel").getProperty("/Sectors");
			let sSectorName1 = this.getModel("optionModel").getProperty("/SectorName1");
			let sSectorName2 = this.getModel("optionModel").getProperty("/SectorName2");
			let sSectorName3 = this.getModel("optionModel").getProperty("/SectorName3");
			let sSectorName4 = this.getModel("optionModel").getProperty("/SectorName4");

			switch (sSector) {
				case "2":
					this.getModel("optionModel").setProperty("/SectorName3", "");
					this.getModel("optionModel").setProperty("/SectorName4", "");
					if (sSectorName1.length === 0 || sSectorName2.length === 0) {
						return false;
					}
					break;

				case "3":
					this.getModel("optionModel").setProperty("/SectorName4", "");
					if (sSectorName1.length === 0 || sSectorName2.length === 0 || sSectorName3.length === 0) {
						return false;
					}
					break;

				case "4":
					if (sSectorName1.length === 0 || sSectorName2.length === 0 || sSectorName3.length === 0 || sSectorName4.length === 0) {
						return false;
					}
					break;

				case "":
					this.getModel("optionModel").setProperty("/SectorName1", "");
					this.getModel("optionModel").setProperty("/SectorName2", "");
					this.getModel("optionModel").setProperty("/SectorName3", "");
					this.getModel("optionModel").setProperty("/SectorName4", "");
					return true;
					break;

				default:
					return true;
					break;
			}

		},

		_onAfterNavigate: function(oEvent) {
			let bIsChartActive = oEvent.getParameter("toId") === this._oRiskRadarChart.getId();
			if (bIsChartActive) {
				this._oRiskRadarChart.getElementBinding().refresh(true);
			}

			this._oViewModel.setProperty("/bShowEditButton", bIsChartActive && this._oViewModel.getProperty(
				"/bAuthEdit"));
			this._oViewModel.setProperty("/bShowCancelButton", !bIsChartActive);
			this._oViewModel.setProperty("/bShowOptionsButton", bIsChartActive);
			this._oViewModel.setProperty("/bShowSaveButton", !bIsChartActive);
			this._oViewModel.setProperty("/bShowCloseButton", bIsChartActive);
			this._oViewModel.setProperty("/bShowGetLinkButton", bIsChartActive);
		}
	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////


	RiskChartDialog.createRiskRadarChartController = function(oCallerView, sDensityStyleClass, fnAfterDialogClose) {
		let oController = RiskChartDialogBaseController.createController(
			"mis.features.riskChartDialog.RiskRadarChartDialog",
			oCallerView,
			sDensityStyleClass,
			fnAfterDialogClose);
		return oController;
	};

	return RiskChartDialog;
});