sap.ui.define([
	"../library",
	"../RiskChartCard",
	"../utils/Utils",
	"mis/common/controls/RiskMapChart",
	"mis/common/controls/RiskMapChartItem",
	"sap/m/Label",
	"sap/m/Text",
	"sap/m/Dialog",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"mis/features/riskChartDialog/RiskMapChartDialog.controller"
], function(
	library, RiskChartCard, Utils, RiskMapChart, RiskMapChartItem, Label, Text, Dialog, Filter,
	FilterOperator, constants, RiskMapChartDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.lib.ActionRingChartCard
	 * @public
	 */
	let RiskMapCard = RiskChartCard.extend("mis.common.controls.cards.lib.RiskMapCard", {
		renderer: "mis.common.controls.cards.CardRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RiskMapCard.prototype.getChartType = function() {
		return constants.CHART_OPTIONS.PLOT;
	};


	RiskMapCard.prototype.createContent = function() {
		this.addStyleClass("misRiskMapCard");
		this.setTooltip("Risk Map");
		this.setTitle("Risk Map");

		this.setChart(new RiskMapChart({
			monetaryDimension: "{MonetaryDimension}",
			probabilityAxisScale: "{ProbabilityAxisScale}",
			bubbleSize: 2,
			showYAxis: false,
			showYAxis2: false,
			showUpsideDownsideLink: false,
			disableAnimations: true
		}));

		this.setChartItem(new RiskMapChartItem({
			RiskID: "{RiskID}",
			UpsideProbability: "{UpsideProbability}",
			RiskCategoryMarker: "{RiskCategoryMarker}",
			DownsideProbability: "{DownsideProbability}",
			BackgroundKnowledge: "{BackgroundKnowledge}",
			BackgroundKnowledgeID: "{BackgroundKnowledgeID}",
			UpsideImpact: "{UpsideImpact}",
			DownsideImpact: "{DownsideImpact}",
			UpsideFigure: "{UpsideFigure}",
			DownsideFigure: "{DownsideFigure}",
			RiskCategoryMonetary: "{RiskCategoryMonetary}",
			RiskCategoryIntegrity: "{RiskCategoryIntegrity}",
			RiskCategorySSU: "{RiskCategorySSU}",
			ReputationalEffect: "{ReputationalEffect}",
			ShowOnPlotChart: "{ShowOnPlotChartFlag}",
			ShowOnSSUChart: "{ShowOnMatrixChartFlag}",
			MarkerColor: "{MarkerColor}",
			Subject: "{Subject}",
			RelatedActions: "{= ${RelatedActions} === undefined ? 0 : ${RelatedActions}.length }"
		}));
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	RiskMapCard.prototype.onclick = function(oEvent) {
		if (this.getMode() === library.constants.Mode.Edit) {
			oEvent.preventDefault();
			oEvent.stopPropagation();
			oEvent.stopImmediatePropagation();
			return;
		}

		let mConfiguration = this.getConfiguration();

		let oView = Utils.findView(this);
		let oDialogController = RiskMapChartDialog.createRiskMapChartController(oView,
			oView.getController().getOwnerComponent().getContentDensityClass(),
			function() {
				//on dialog close
			});

		let bEditRiskChartAllowed = this._oChart.getBindingContext().getProperty("ChangeProperties/AuthEditRisks");
		oDialogController.enableChartOptions(bEditRiskChartAllowed);
		oDialogController.loadRisks(this._oChart, mConfiguration.MISSolutionID, mConfiguration.OrgID, mConfiguration.PeriodID,
			[]);
		oDialogController.showMapChartDialog();
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return RiskMapCard;

});