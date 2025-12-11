sap.ui.define([
	"./library",
	"./StandardCard",
	"./utils/Utils",
	"sap/m/Label",
	"sap/m/Text",
	"sap/m/Dialog",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"mis/common/controls/Container",
	"mis/features/riskChartDialog/RiskMapChartDialog.controller",
	"mis/features/riskChartDialog/RiskSSUChartDialog.controller"
], function(
	library, StandardCard, Utils, Label, Text, Dialog, Filter, FilterOperator,
	constants, Container, RiskMapChartDialog, RiskSSUChartDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////



	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @extends mis.common.controls.cards.StandardCard
	 * @name mis.common.controls.cards.RiskChartCard
	 */
	let RiskChartCard = StandardCard.extend("mis.common.controls.cards.RiskChartCard", {
		renderer: "mis.common.controls.cards.CardRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	RiskChartCard.prototype.init = function() {
		this.addStyleClass("misRiskChartCard");
		this.setBusy(true);
		StandardCard.prototype.init.apply(this, arguments);
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////// RiskChartCard "API" //////////////////////////////////////////


	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getItemAggregationName
	 * @returns {string} the items aggregation name
	 */
	RiskChartCard.prototype.getItemAggregationName = function() {
		return "items";
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getItemBiningInfo
	 * @returns {string} the path the card is bind to
	 */
	RiskChartCard.prototype.getItemBiningInfo = function() {
		return {
			path: "/RiskSet"
		};
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getChartType
	 */
	RiskChartCard.prototype.getChartType = function() {
		throw new Error("[RiskChartCard] getChartType must be overwritten in sub-class");
	};


	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#setChartItem
	 * @param {object} oChartItem the chart item to set to this card
	 */
	RiskChartCard.prototype.setChartItem = function(oChartItem) {
		this._oChartItem = oChartItem;
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#setChart
	 * @param {object} oChart the chart to set to this card
	 */
	RiskChartCard.prototype.setChart = function(oChart) {
		this._oChart = oChart;
		this.removeAllContent();
		this.addContent(oChart);
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	RiskChartCard.prototype.onConfigurationChange = function() {
		let mConfiguration = this.getConfiguration();
		if (!this._oChart || !mConfiguration) {
			return;
		}

		this._oChart.bindElement("/ChartOptionSet(" +
			"MISSolutionID='" + mConfiguration.MISSolutionID + "'," +
			"OrgID='" + mConfiguration.OrgID + "'," +
			"ChartType='" + this.getChartType() + "'," +
			"PeriodID='" + mConfiguration.PeriodID + "'" +
			")");

		let sAggregationName = this.getItemAggregationName();
		let mBindingInfo = this.getItemBiningInfo();
		mBindingInfo.length = 999;
		mBindingInfo.filters = [
			new Filter("MISSolutionID", FilterOperator.EQ, mConfiguration.MISSolutionID),
			new Filter("PeriodID", FilterOperator.EQ, mConfiguration.PeriodID),
			new Filter("OrgID", FilterOperator.EQ, mConfiguration.OrgID)
		];
		mBindingInfo.template = this._oChartItem;

		this.setBusy(true);
		this._oChart.bindAggregation(sAggregationName, mBindingInfo);

		Utils.bindingGotData(this._oChart, sAggregationName).then(this.setBusy.bind(this, false, undefined)).then(function() {
			// Workaround for SSU Chart and Risk Radar
			// TODO: Investigate Charts and why they sometimes do not update/render correctly
			let sType = this.getChartType();
			if (sType === constants.CHART_OPTIONS.MATRIX || sType === constants.CHART_OPTIONS.RADAR) {
				/* eslint-disable sap-timeout-usage */
				setTimeout(this._oChart.invalidate.bind(this._oChart), 250);
				/* eslint-enable sap-timeout-usage */
			}

		}.bind(this));
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return RiskChartCard;

});