sap.ui.define([
	"../library", "../utils/Utils", "../utils/MisUtils", "../StandardCard", "sap/suite/ui/microchart/BulletMicroChart",
	"sap/suite/ui/microchart/BulletMicroChartData", "sap/ui/model/Filter", "sap/ui/model/FilterOperator"
], function(
	library, Utils, MisUtils, StandardCard, BulletMicroChart,
	BulletMicroChartData, Filter, FilterOperator
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.lib.ActionRingChartCard
	 * @public
	 */
	let IndicatorMicroChartCard = StandardCard.extend("mis.common.controls.cards.lib.IndicatorMicroChartCard", {
		metadata: {
			properties: {
				IVId: {
					type: "string",
					defaultValue: null
				}
			}
		},
		renderer: "mis.common.controls.cards.CardRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	IndicatorMicroChartCard.prototype.init = function() {
		StandardCard.prototype.init.apply(this, arguments);
		this.addCardOption("width/height", { // Override inherited option
			title: "Size",
			values: ["2/1"]
		});
		this.addCardOption("IVId", {
			title: "Indicator GUID (IV)",
			values: null
		});
		this.addStyleClass("misIndicatorMicroChartCard");
	};

	IndicatorMicroChartCard.prototype.createContent = function() {
		this.setWidth(2);
		this.setHeight(1);
		this.setTitle("Indicator");
		this.setSubtitle("");
		this.addContent(this._getChart());
	};

	IndicatorMicroChartCard.prototype.onConfigurationChange = function() {
		let mConfiguration = this.getConfiguration();
		if (!this._oChart || !mConfiguration) {
			return;
		}

		let mValues = this.getCardValues();
		if (!mValues.IVId) {
			return;
		}

		this.setBusy(true);

		MisUtils.findLatestPIVforIV(
			this.getModel(), mConfiguration.MISSolutionID, mValues.IVId, mConfiguration.PeriodID
		).then(function(mPIVData) {
			this._oChart.bindElement({
				path: "/IndicatorPeriodVariantSet(ID=guid'" + mPIVData.IndicatorPeriodVariantID +
					"',MISSolutionID='" + mPIVData.MISSolutionID +
					"',PeriodID='" + mPIVData.PeriodID + "',SharedOrgID='00000000')"
			});
			return Utils.bindingGotData(this._oChart);
		}.bind(this)).then(
			this.setBusy.bind(this, false, undefined)
		);
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////
	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	IndicatorMicroChartCard.prototype._getChart = function() {
		if (!this._oChart) {
			this._oChart = sap.ui.fragment("mis.common.controls.cards.lib.content.IndicatorMicroChart", "XML", this);
		}
		return this._oChart;
	};

	return IndicatorMicroChartCard;
});