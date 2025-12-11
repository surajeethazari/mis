sap.ui.define([
	"../library",
	"../RiskChartCard",
	"../utils/Utils",
	"mis/common/controls/RiskSSUChart",
	"mis/common/controls/RiskMapChartItem",
	"mis/common/controls/RiskSSUMode",
	"sap/m/Label",
	"sap/m/Text",
	"sap/m/Dialog",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"mis/features/riskChartDialog/RiskSSUChartDialog.controller"
], function(
	library, RiskChartCard, Utils, RiskSSUChart, RiskMapChartItem, RiskSSUMode, Label, Text, Dialog, Filter, FilterOperator,
	constants, RiskSSUChartDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.lib.ActionRingChartCard
	 * @public
	 */
	let RiskSSUCard = RiskChartCard.extend("mis.common.controls.cards.lib.RiskSSUCard", {
		renderer: "mis.common.controls.cards.CardRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RiskSSUCard.prototype.getItemAggregationName = function() {
		return "SSUitems";
	};

	RiskSSUCard.prototype.getChartType = function() {
		return constants.CHART_OPTIONS.MATRIX;
	};

	RiskSSUCard.prototype.createContent = function() {
		this.addStyleClass("misRiskSSUCard");
		this.setTooltip("SSU Risk Matrix");
		this.setTitle("SSU Risk Matrix");

		this.setChart(new RiskSSUChart({
			width: "100%",
			height: "100%",
			SSUMode: new RiskSSUMode({
				FullDisplay: false
			})
		}));

		this.setChartItem(new RiskMapChartItem({
			RiskID: "{RiskID}",
			UpsideProbability: "{UpsideProbability}",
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
			MarkerColor: "{MarkerColor}"
			// RiskCategoryMarker: "{RiskCategoryMarker}",
			// Subject: "{Subject}",
			// RelatedActions: "{= ${RelatedActions} === undefined ? 0 : ${RelatedActions}.length }"
		}));

		//		this._oChart.addStyleClass("misZoomableChart");

	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	RiskSSUCard.prototype.onclick = function(oEvent) {
		if (this.getMode() === library.constants.Mode.Edit) {
			oEvent.preventDefault();
			oEvent.stopPropagation();
			oEvent.stopImmediatePropagation();
			return;
		}

		let mConfiguration = this.getConfiguration();

		let oView = Utils.findView(this);
		let oDialogController = RiskSSUChartDialog.createRiskSSUChartController(oView,
			oView.getController().getOwnerComponent().getContentDensityClass(),
			function() {
				//on dialog close
			});

		oDialogController.loadRisks(this._oChart, mConfiguration.MISSolutionID, mConfiguration.OrgID, mConfiguration.PeriodID,
			[]);
		oDialogController.showSSUChartDialog();
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return RiskSSUCard;

});