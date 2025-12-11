sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/ui/model/json/JSONModel",
	"sap/m/Popover",
	"sap/m/Button",
	"sap/base/Log",
	"mis/common/constants/constants"
], function(PopoverController, JSONModel, Popover, Button, Log, constants) {
	"use strict";


	let RelatedRisksController = PopoverController.extend("mis.features.objectLinking.RelatedRisks", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////



		_sMISSolutionID: null,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		loadRelatedRisks: function(sMISSolutionID, sRisksPath, sRiskIssuesPath, sChartsPath, sTaskRisksPath) {
			this._sMISSolutionID = sMISSolutionID;
			this._bindList(sRisksPath, sRiskIssuesPath, sChartsPath, sTaskRisksPath);
			this.updatePermission();
			//only show the RiskIssueTab "Risk / RiskIssue" for A2A because on PR RiskIssue does not exist
			this._oViewModel.setProperty("/bShowRiskIssueSelectorButton", sMISSolutionID === constants.MIS_SOLUTIONS
				.A2A);

			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				this._oViewModel.setProperty("/sPopoverTitle", this.getOwnerComponent().getModel("i18n")
					.getResourceBundle().getText(
						"riskRelatedRiskRiskIssuesTitleText"));
			} else {
				this._oViewModel.setProperty("/sPopoverTitle", this.getOwnerComponent().getModel("i18n")
					.getResourceBundle().getText(
						"riskRelatedRisksTitleText"));
			}
		},

		getSelectedType: function() {
			return this._oViewModel.getProperty("/sSelectedType");
		},

		setShowCharts: function(bShowCharts) {
			this._oViewModel.setProperty("/bShowChartsSelectorButton", !!bShowCharts);
		},

		setShowTaskRisks: function(bShowTaskRisks) {
			this._oViewModel.setProperty("/bShowTRMSelectionButton", !!bShowTaskRisks);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overriden Function
		// /////////////////////////////////////////////////////////////////////////////

		getExtraJSONModelProperties: function() {
			// TODO: Are this properties really needed in Published Popover?
			return {
				sSelectedType: constants.TEXT_OBJECT_TYPES.RISK,
				bShowChartsSelectorButton: false,
				bShowTRMSelectionButton: false
			};
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindList: function(sRisksPath, sRiskIssuesPath, sChartsPath, sTaskRiskPath) {
			let oRisksList = this.getView().byId("relatedRisksList");
			oRisksList.unbindAggregation("items");
			let oRiskTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedRisksListItem", this);
			oRisksList.bindAggregation("items", {
				path: sRisksPath,
				template: oRiskTemplate,
				parameters: {
					expand: "ObjLinkToRisk"
				}
			});
			oRisksList.getBinding("items").refresh();

			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				let oRiskIssuesList = this.getView().byId("relatedRiskIssuesList");
				oRiskIssuesList.unbindAggregation("items");
				let oRiskIssueTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedRiskIssuesListItem", this);
				oRiskIssuesList.bindAggregation("items", {
					path: sRiskIssuesPath,
					template: oRiskIssueTemplate,
					parameters: {
						expand: "ObjLinkToRiskIssue"
					}
				});
				oRiskIssuesList.getBinding("items").refresh();
			}

			let bShowTaskRisks = this._oViewModel.getProperty("/bShowTRMSelectionButton");
			if (sTaskRiskPath && bShowTaskRisks) {
				let oTaskRisksList = this.getView().byId("relatedTaskRisksList");
				oTaskRisksList.unbindAggregation("items");
				let oTaskRiskTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedTaskRisksListItem", this);
				oTaskRisksList.bindAggregation("items", {
					path: sTaskRiskPath,
					template: oTaskRiskTemplate,
					parameters: {
						expand: "ObjLinkToRiskTrm"
					}
				});
				oTaskRisksList.getBinding("items").refresh();
			}

			let bShowCharts = this._oViewModel.getProperty("/bShowChartsSelectorButton");
			if (sChartsPath && bShowCharts) {
				let oChartsList = this.getView().byId("relatedChartsList");
				oChartsList.unbindAggregation("items");
				let oChartItemTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedChartsListItem", this);
				oChartsList.bindAggregation("items", {
					path: sChartsPath,
					template: oChartItemTemplate
				});
				oChartsList.getBinding("items").refresh();
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		////////////////////////////////////////////////////////////////////////////////

		onRiskTitlePressed: function(oEvent) {
			let oRisk = oEvent.getSource().getBindingContext().getProperty("ObjLinkToRisk");
			if (this.getOwnerComponent().isMeetingActive()) {
				sap.m.URLHelper.redirect(this.getRouter().urlForRiskInMISSolution(oRisk.ID, oRisk.MISSolutionID, oRisk.PeriodID),
					true);
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showRisk(oRisk.MISSolutionID, oRisk.ID, oRisk
					.PeriodID);
			}
			oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute
		},

		onTaskRiskTitlePressed: function(oEvent) {
			let oTaskRisk = oEvent.getSource().getBindingContext().getProperty("ObjLinkToRiskTrm");
			if (this.getOwnerComponent().isMeetingActive()) {
				sap.m.URLHelper.redirect(this.getRouter().urlForRiskTrmInMISSolution(oTaskRisk.ID, oTaskRisk.MISSolutionID, oTaskRisk.PeriodID),
					true);
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showTaskRisk(oTaskRisk.MISSolutionID, oTaskRisk.ID, oTaskRisk
					.PeriodID);
			}
			oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute
		},

		onRiskIssueTitlePressed: function(oEvent) {
			let oRiskIssue = oEvent.getSource().getBindingContext().getProperty("ObjLinkToRiskIssue");
			if (this.getOwnerComponent().isMeetingActive()) {
				sap.m.URLHelper.redirect(this.getRouter().urlForRiskIssueInMISSolution(oRiskIssue.ID, oRiskIssue.MISSolutionID, oRiskIssue.PeriodID),
					true);
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showRiskIssue(oRiskIssue.MISSolutionID, oRiskIssue
					.ID, oRiskIssue.PeriodID);
			}
			oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute
		},

		onDeletePressed: function(oEvent) {
			let oButton = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oAddButton = this.byId("addRelatedRiskButton");

			//focusing the list did not work, so we focus something
			//else on the popover to prevent the popover from closing
			// when the listitem looses focus
			oAddButton.focus();
			oModel.remove(oButton.getBindingContext().getPath(), {
				success: function() {
					this._fireCountChanged();
				}.bind(this)
			});
		},

		onAddPressed: function(oEvent) {
			this.fireEvent("onAddPressed");
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		formatterA2AIndicatorVisible: function(oObjLinkToRisk) {
			if (!oObjLinkToRisk || this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				return false;
			}

			return this._sMISSolutionID !== oObjLinkToRisk.MISSolutionID;
		},

		formatterPRIndicatorVisible: function(oObjLinkToRisk) {
			if (!oObjLinkToRisk || this._sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				return false;
			}

			return this._sMISSolutionID !== oObjLinkToRisk.MISSolutionID;
		},

		onChartTitlePressed: function(oEvent) {
			let sChartType = oEvent.getSource().getBindingContext().getProperty("ChartType"),
				sObjectMISSolutionID = oEvent.getSource().getBindingContext().getProperty("ObjectMISSolutionID"),
				sOrgUnitID = oEvent.getSource().getBindingContext().getProperty("OrgID"),
				sSubChartType = oEvent.getSource().getBindingContext().getProperty("SubChartType"),
				sLink = "?tab=Risks",
				oRouter = this.getRouter();
			switch (sChartType) {
				case constants.CHART_OPTIONS.PLOT:
					sLink += "&subTab=Risks&action=showChartMap";
					break;

				case constants.CHART_OPTIONS.MATRIX:
					if (sSubChartType === "SSU") {
						sLink += "&subTab=Risks&action=showChartSSU";
					} else {
						sLink += "&subTab=Risks&action=showChartBI";
					}
					break;

				case constants.CHART_OPTIONS.RADAR:
					sLink += "&subTab=RiskIssues&action=showChartRadar";
					break;

				case constants.CHART_OPTIONS.TRM:
					sLink += "&subTab=TaskRiskManagement&action=showChartTRM";
					break;

				case constants.CHART_OPTIONS.RRM:
					sLink += "&subTab=RiskResponse&view=RRM&closedActionsOnly=false&action=showChartRRM";
					break;
				default:
					Log.error("[Formatter/formatterLinkChart] Unknown Chart Type: " + sChartType);
			}
			sap.m.URLHelper.redirect(this.getRouter().urlForOrgUnit(sObjectMISSolutionID, sOrgUnitID, true) + sLink,
				true);
		},

		_formatterUrlForRisk: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForRiskInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		},

		_formatterUrlForRiskIssue: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForRiskIssueInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		},

		_formatterUrlForTaskRisk: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForRiskTrmInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		},

		_formatterTRMImpact: function(sValue) {
			if (sValue && sValue != "") {
				return ["", "Low", "Medium", "High"][parseInt(sValue)];
			}
		},

		_formatterTRMDownImpact: function(sValue) {
			if (sValue) {
				return ["", "Very Low", "Low", "Medium", "High", "Very High"][parseInt(sValue)];
			}
		},

	});

	RelatedRisksController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange, fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedRisks",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedRisksController;
});