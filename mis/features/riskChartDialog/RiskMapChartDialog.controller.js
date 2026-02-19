sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/MessageToast",
	"mis/common/controls/ActionButton",
	"mis/common/constants/constants",
	"mis/common/util/MISDevice",
	"mis/features/riskChartDialog/RiskChartDialogBaseController"
], function(
	JSONModel, Button, Dialog, MessageToast, ActionButton, constants,
	MISDevice, RiskChartDialogBaseController
) {
	"use strict";

	let RiskMapChartDialog = RiskChartDialogBaseController.extend("mis.features.riskChartDialog.RiskMapChartDialog", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_oDialog: null,


		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		/*
		 * set the chart options to editable or read only.
		 */
		enableChartOptions: function(bEditChartOptionsAllowed) {
			this._oViewModel.setProperty("/bEditChartOptionsAllowed", bEditChartOptionsAllowed);
		},

		showMapChartDialog: function() {
			this._oViewModel.setProperty("/bShowOptionsButton", true);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oViewModel.setProperty("/bEditMode", false);

			this._oDialog.open();
		},


		loadRisks: function(oSmallChart, sMISSolutionID, sOrgUnitID, sPeriodID, aChartFilter, oTable, sChartOptionMap) {
			this._oModel = this.getModel();
			//let oRiskMapChart = {};
			let sPath = "/ChartOptionSet(" +
				"MISSolutionID='" + sMISSolutionID + "'," +
				"OrgID='" + sOrgUnitID + "'," +
				"PeriodID='" + constants.PERIODS.CURRENT_ID + "'," +
				"ChartType='" + constants.CHART_OPTIONS.PLOT + "'" + "," +
				"ChartOptionMap='" + sChartOptionMap + "')";

			this._oViewModel.setProperty("/sRiskChartMap", sChartOptionMap);
			this._sOptionsPath = sPath;
			this._sOrgUnitID = sOrgUnitID;
			this._sMISSolutionID = sMISSolutionID;
			this._sPeriodID = sPeriodID;
			this._oTable = oTable;

			const oRiskMapChart = this.byId("riskMapChart");
			this._oRiskMapChart = oRiskMapChart;
			let oRiskMapChartTemplate = oRiskMapChart.getItems()[0];
			oRiskMapChart.removeItem(oRiskMapChartTemplate);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oRiskMapChart.attachRiskMoved(oEvent => {
				const mOffset = oEvent.getParameter("offset");
				const sRiskPathURI = oEvent.getParameter("contextData").__metadata.uri;
				const sRiskPath = sRiskPathURI.substring(sRiskPathURI.indexOf("/RiskSet"));
				const sShowOnChartPath = "/" + this._oModel.getProperty(sRiskPath + "/ShowOnPlotChart")[0];

				if (oEvent.getParameter("downside")) {
					this._oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/DownsideX", mOffset.x);
					this._oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/DownsideY", mOffset.y);
				} else {
					this._oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/UpsideX", mOffset.x);
					this._oModel.setProperty(sShowOnChartPath + "/RiskMapOffset/UpsideY", mOffset.y);
				}
			});

			let mBindingInfo = oSmallChart.getBindingInfo("items");
			mBindingInfo.template = oRiskMapChartTemplate;
			mBindingInfo.length = 99999; // big number :)

			oRiskMapChart.bindAggregation("items", mBindingInfo);
			oRiskMapChart.bindElement({
				path: sPath,
				events: {
					change: function(oEvent) {
						let oContextBinding = oEvent.getSource();
						oContextBinding.refresh(false);
					}.bind(this)
				}
			});
			oRiskMapChart.getLegendItems().forEach(oItem => {
				if ((oItem.getProperty("icon") === "white" || oItem.getProperty("icon") === "marker") && sChartOptionMap === "3") {
					oItem.destroy();
				} else if (oItem.getProperty("icon") === "marker" && sChartOptionMap === "1") {
					oItem.destroy();
				} else if ((oItem.getProperty("icon") === "blue" || oItem.getProperty("icon") === "purple" || oItem.getProperty("icon") === "marker1" ||
						oItem.getProperty("icon") === "marker2") &&
					sChartOptionMap === "2")
					oItem.destroy();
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
					const sRiskOptionMap = oViewModel.getProperty("/sRiskChartMap");
					let oChart = {};
					if (sRiskOptionMap === '2')
						oChart = oSource.getParent().getParent().byId("riskMapChartMonetary");
					else if (sRiskOptionMap === '3')
						oChart = oSource.getParent().getParent().byId("riskMapChartNonMon");
					else
						oChart = oSource.getParent().getParent().byId("riskMapChart");

					const bEditMode = oViewModel.getProperty("/bEditMode");
					oViewModel.setProperty("/bEditMode", !bEditMode);
					oViewModel.setProperty("/bShowOptionsButton", bEditMode);
					oViewModel.setProperty("/bShowGetLinkButton", bEditMode);
					oViewModel.setProperty("/bShowCloseButton", bEditMode);

					if (bEditMode) {
						// Switch from edit mode --> Save
						oModel.submitChanges({
							groupId: "riskMapOffset",
							success: () => {
								oChart.getBinding("items").refresh();
							}
						});
					} else {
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

					const oSource = oEvent.getSource();
					const sRiskOptionMap = oViewModel.getProperty("/sRiskChartMap");
					let oChart = {};
					if (sRiskOptionMap === '2')
						oChart = oSource.getParent().getParent().byId("riskMapChartMonetary");
					else if (sRiskOptionMap === '3')
						oChart = oSource.getParent().getParent().byId("riskMapChartNonMon");
					else
						oChart = oSource.getParent().getParent().byId("riskMapChart");

					oChart.getItems()
						.map(oBubble => oBubble.getBindingContext().getProperty("__metadata/uri"))
						.forEach(sRiskPathURI => {
							const sRiskPath = sRiskPathURI.substring(sRiskPathURI.indexOf("/RiskSet"));
							const sRelativePath = sRiskPath + "/ShowOnPlotChart";
							const sShowOnChartPath = "/" + this._oModel.getProperty(sRelativePath)[0];
							this._oModel.update(sShowOnChartPath, mZeroOffset, {
								groupId: "riskMapOffset"
							});
						});

					oModel.submitChanges({
						groupId: "riskMapOffset",
						success: () => {
							oChart.getBinding("items").refresh();
						}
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
						press: function(oEvent) {
							that.onGetLinkPressed(that._oViewModel.getProperty("/sRiskChartMap"), oEvent);
						}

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
			this._oViewModel.setProperty("/iBubbleSize", 1);
			this._oViewModel.setProperty("/bShowIsoLineOptions", false);
			this._oViewModel.setProperty("/iIsoLineSteps", "25");
			this._oViewModel.setProperty("/sMISSolution", oCallerView.getController().getMISSolutionID());
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
			this._oDialog.addStyleClass("misChartDialog");
			this._oDialog.addStyleClass("sapUiContentPadding");
			this._oDialog.addStyleClass(MISDevice
				.getContentDensityClass());
			oCallerView.addDependent(this._oDialog);
			oCallerView.getController()._oDialog = this._oDialog;

			/*
			// TODO: Remove and change the XML as well. Only for Demo purposes. The options to change ISOLine smoothness are not officially part of the product, so they will only be shown for me.
			let aUsersThatCanSeeISOLineOptions = ["890883", "890884"];
			this._oViewModel.setProperty(
				"/bShowIsoLineOptions",
				aUsersThatCanSeeISOLineOptions.indexOf(this.getModel("userContext").getProperty("/UserID")) > -1
			);
			*/
		},

		_onOptionsPressed: function(evt) {
			this._oOptionModel = new JSONModel({
				MonetaryDimension: this._oRiskMapChart.getMonetaryDimension(),
				ProbabilityAxisScale: this._oRiskMapChart.getProbabilityAxisScale(),
				ShowImpYAxis: this._oRiskMapChart.getShowYAxis2(),
				ShowMonYAxis: this._oRiskMapChart.getShowYAxis(),
				ShowSepUpDown: this._oRiskMapChart.getShowUpsideDownsideLink(),
				BubbleSize: this._oRiskMapChart.getBubbleSize()
			});

			this.setModel(this._oOptionModel, "optionModel");
			//xy.oOption.BubbleSize
			let navCon = this.getView().byId("riskMapChartContainer");
			navCon.to(this.getView().byId("riskDialogOptions"), "slide");

			this._oViewModel.setProperty("/bShowCancelButton", true);
			this._oViewModel.setProperty("/bShowCloseButton", false);
			this._oViewModel.setProperty("/bShowSaveButton", true);
			this._oViewModel.setProperty("/bShowOptionsButton", false);
			this._oViewModel.setProperty("/bShowEditButton", false);
			this._oViewModel.setProperty("/bShowGetLinkButton", false);
		},

		_onCancelPressed: function() {
			let navCon = this.getView().byId("riskMapChartContainer");
			let sRiskOptionMap = this._oViewModel.getProperty("/sRiskChartMap");
			//if (sRiskOptionMap === '1')
			navCon.to(this.getView().byId("riskMapChart"), "slide");
			/*else if (sRiskOptionMap == '2')
				navCon.to(this.getView().byId("riskMapChartMonetary"), "slide");
			else
				navCon.to(this.getView().byId("riskMapChartNonMon"), "slide");*/

			this._oViewModel.setProperty("/bShowOptionsButton", true);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oViewModel.setProperty("/bShowSaveButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bShowCancelButton", false);
			this._oViewModel.setProperty("/bShowGetLinkButton", true);

		},
		_onBackPressed: function() {
			let navCon = this.getView().byId("riskMapChartContainer");
			let sRiskOptionMap = this._oViewModel.getProperty("/sRiskChartMap");
			//if (sRiskOptionMap === '1')
			navCon.to(this.getView().byId("riskMapChart"), "slide");
			/*else if (sRiskOptionMap == '2')
				navCon.to(this.getView().byId("riskMapChartMonetary"), "slide");
			else
				navCon.to(this.getView().byId("riskMapChartNonMon"), "slide");*/

			this._oViewModel.setProperty("/bShowOptionsButton", true);
			this._oViewModel.setProperty("/bShowEditButton", !MISDevice.isMobile());
			this._oViewModel.setProperty("/bShowSaveButton", false);
			this._oViewModel.setProperty("/bShowCloseButton", true);
			this._oViewModel.setProperty("/bShowCancelButton", false);
			this._oViewModel.setProperty("/bShowGetLinkButton", true);
		},

		_onSavePressed: function() {
			let oOptions = this._oOptionModel.getData();
			let oBundle = this.getModel("i18n").getResourceBundle();
			this._oDialog.setBusy(true);
			let oModel = this._oModel;
			this._oModel.update(this._sOptionsPath, oOptions, {
				refreshAfterChange: false,
				success: function(oData) {
					this._oModel.read(this._sOptionsPath);
					this._oDialog.setBusy(false);
					this.showSuccessSaveMessage();
					this._onBackPressed();
				}.bind(this),
				error: function(oError) {
					this._oDialog.setBusy(false);
					MessageToast.show(oBundle.getText("errorMessageErrorOccurredMessageToast"));
				}.bind(this)
			});

			this._oViewModel.setProperty("/bShowCancelButton", false);
		}

	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	RiskMapChartDialog.createRiskMapChartController = function(oCallerView, sDensityStyleClass, fnAfterDialogClose) {
		let oController = RiskChartDialogBaseController.createController(
			"mis.features.riskChartDialog.RiskMapChartDialog",
			oCallerView,
			sDensityStyleClass,
			fnAfterDialogClose);
		return oController;
	};


	return RiskMapChartDialog;
});