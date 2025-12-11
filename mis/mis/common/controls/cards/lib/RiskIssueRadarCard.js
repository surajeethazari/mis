sap.ui.define([
	"../library",
	"../RiskChartCard",
	"../utils/Utils",
	"mis/common/controls/RiskRadarChart",
	"mis/common/controls/RiskRadarChartItem",
	"mis/common/controls/RiskRadarChartCategories",
	"sap/m/Label",
	"sap/m/Text",
	"sap/m/Dialog",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"mis/features/riskChartDialog/RiskRadarChartDialog.controller"
], function(
	library, RiskChartCard, Utils, RiskRadarChart, RiskRadarChartItem, RiskRadarChartCategories, Label, Text, Dialog, Filter,
	FilterOperator, constants, RiskRadarChartDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.lib.ActionRingChartCard
	 * @public
	 */
	let RiskIssueRadarCard = RiskChartCard.extend("mis.common.controls.cards.lib.RiskIssueRadarCard", {
		renderer: "mis.common.controls.cards.CardRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RiskIssueRadarCard.prototype.getItemAggregationName = function() {
		return "bubbles";
	};

	RiskIssueRadarCard.prototype.getItemBiningInfo = function() {
		return {
			path: "/RiskIssueSet"
		};
	};

	RiskIssueRadarCard.prototype.getChartType = function() {
		return constants.CHART_OPTIONS.RADAR;
	};

	RiskIssueRadarCard.prototype.createContent = function() {
		this.addStyleClass("misRiskIssueRadarCard");
		this.setTooltip("Risk Issue Radar");
		this.setTitle("Risk Issue Radar");


		this.setChart(new RiskRadarChart({
			width: "100%",
			height: "100%",
			categories: {
				path: "/RiskIssueCategoryVHSet",
				template: new RiskRadarChartCategories({
					RiskIssueCategory: "{RiskIssueCategory}",
					Color: "{Color}"
				})
			}
		}));

		this.setChartItem(new RiskRadarChartItem({
			Perspective: "{Perspective}",
			Subject: "{Subject}",
			RiskID: "{RiskID}",
			RiskColor1: "{RiskIssueCategoryColor1}",
			RiskColor2: "{RiskIssueCategoryColor2}",
			RiskIssueCategory1ID: "{RiskIssueCategory1ID}",
			RiskIssueCategory2ID: "{RiskIssueCategory2ID}",
			RiskIssueCategory1: "{RiskIssueCategory1}",
			RiskIssueCategory2: "{RiskIssueCategory2}",
			xy: "{VerticalPlacement}",
			xx: "{HorizontalPlacement}",
			Importance: "{ImportanceID}",
			ShowOnChart: "{ShowOnRadarChartFlag}",
			Description: "{Description}",
			/* eslint-disable sap-no-hardcoded-color */ // Yes. '&#160;' is now a color. Deal with it.
			RelatedActions: "{= ${RelatedActions}.length === 0 ? '&#160;' : ${RelatedActions}.length }",
			/* eslint-enable sap-no-hardcoded-color */
			CanMove: "{= ${ChangeProperties/CanEdit} && ${ChangeProperties/AuthEdit}}"
		}));

		// this._oChart.addStyleClass("misZoomableChart");
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	RiskIssueRadarCard.prototype.onclick = function(oEvent) {
		if (this.getMode() === library.constants.Mode.Edit) {
			oEvent.preventDefault();
			oEvent.stopPropagation();
			oEvent.stopImmediatePropagation();
			return;
		}

		let mConfiguration = this.getConfiguration();

		let oView = Utils.findView(this);
		let oDialogController = RiskRadarChartDialog.createRiskRadarChartController(oView,
			oView.getController().getOwnerComponent().getContentDensityClass(),
			function() {
				//on dialog close
			});

		let oContext = this._oChart.getBindingContext();
		let bEditRiskRadarChartAllowed =
			oContext.getProperty("ChangeProperties/AuthEditRiskIssues") &&
			oContext.getProperty("ChangeProperties/CanEdit");

		oDialogController.enableEditMode(bEditRiskRadarChartAllowed);
		oDialogController.loadRiskIssues(this._oChart, constants.MIS_SOLUTIONS.A2A, mConfiguration.OrgID, mConfiguration
			.PeriodID, []);
		oDialogController.showDialog();
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return RiskIssueRadarCard;

});