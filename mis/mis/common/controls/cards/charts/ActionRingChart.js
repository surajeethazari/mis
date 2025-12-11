sap.ui.define([
	"../library", "sap/ui/core/Control", "../BoundItem", "../utils/Utils",
	"sap/ui/model/Filter", "sap/ui/model/FilterOperator"
], function(
	library, Control, BoundItem, Utils,
	Filter, FilterOperator
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.chart.ActionRingChart
	 * @public
	 */
	let ActionRingChart = Control.extend("mis.common.controls.cards.chart.ActionRingChart", {
		metadata: {
			properties: {
				showCountInCenter: {
					type: "boolean",
					defaultValue: true
				}
			},
			aggregations: {
				items: {
					type: "mis.common.controls.cards.charts.NumberChartItem",
					multiple: true
				}
			}
		},

		renderer: Utils.divRenderer("mis.common.controls.cards.chart.ActionRingChartRenderer",
			"misChart misActionRingChart")
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ActionRingChart.prototype.init = function() {
		// Control.prototype.init.apply(this, arguments);
		this._togglePopupBound = this._togglePopup;
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	ActionRingChart.prototype.setShowCountInCenter = function(bShow) {
		if (this.getDomRef()) {
			this._refreshArcs();
		}
		return this.setProperty("showCountInCenter", bShow, true);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	ActionRingChart.prototype.onAfterRendering = function() {
		this._initializeDom(this.getDomRef());
		this._refreshArcs();

		this.getDomRef().appendChild(this._oChart.node());
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	ActionRingChart.prototype._togglePopup = function(mData) {
		let oSvg = this.ownerSVGElement || this;
		let oPopup = oSvg.querySelector("g.popup");
		let oText = oSvg.querySelector("g.popup > text");
		if (mData) {
			oPopup.style.opacity = "1";
			oText.textContent = mData.popupText;
		} else if (!oPopup.contains(d3.event.toElement)) {
			oPopup.style.opacity = "0";
			oText.textContent = "";
		}
	};


	ActionRingChart.prototype._initializeDom = function(oDom) {
		if (this._oTitle) {
			// Dom already created...
			return;
		}

		this._oTitle = Utils.createDiv("Actions");
		this._oSubTitle = Utils.createDiv("By status");
		this._oChart = d3.select(oDom).append("svg")
			.style({
				"width": "100%",
				"height": "100%",
				"background": "transparent",
				"font-size": "10px",
				"user-select": "none"
			}).attr({
				"preserveAspectRatio": "xMidYMid",
				"viewBox": "0 0 100 100",
				"stroke-width": "0",
				"stroke": "#696969",
				"fill": "transparent"
			});

		this._oArcs = this._oChart
			.append("g")
			.attr("class", "arcs");

		// Background circle
		let oArc = d3.svg.arc()
			.innerRadius(27)
			.outerRadius(48)
			.startAngle(0)
			.endAngle(2 * Math.PI);
		this._oArcs
			.append("path")
			.attr("class", "bg")
			.attr("d", oArc)
			.attr("fill", "#eeeeee")
			.attr("stroke-width", "0")
			.attr("transform", "translate(50, 50)")
			.on("mouseover", this._togglePopupBound);

		// Action count
		this._oArcs
			.append("text")
			.attr("class", "count")
			.style({
				"stroke-width": "0",
				"fill": "black",
				"font-size": "20px",
				"text-anchor": "middle",
				"dominant-baseline": "central"
			})
			.attr("transform", "translate(50, 50)")
			.text("...");

		// Popup
		this._oPopup = this._oChart
			.append("g")
			.attr("class", "popup")
			.style("opacity", "0");

		this._oPopup
			.append("rect")
			.attr({
				"width": "75",
				"height": "20",
				"fill": "#ffffff",
				"transform": "translate(13.5, 40)"
			});

		this._oPopup
			.append("text")
			.attr({
				"stroke-width": "0",
				"fill": "#000000",
				"font-size": "10px",
				"transform": "translate(51.5, 52)"
			})
			.style({
				"background-color": "#ffffff",
				"text-anchor": "middle",
				"dominant-baseline": "middle"
			});

		this._oChart
			.on("mouseout", this._togglePopupBound);

	};


	ActionRingChart.prototype._refreshArcs = function() {
		let bShowCount = this.getShowCountInCenter();
		let aItems = this.getItems().filter(function(oItem) {
			return oItem.getValue() > 0;
		});

		let fValueSum = aItems.reduce(function(fSum, oItem) {
			let fValue = oItem.getValue();
			return fSum + fValue;
		}, 0);

		let fLastEnd = 0;
		let aData = aItems.map(function(oItem) {
			let fValue = oItem.getValue();
			let fDeltaAngle = (fValue / fValueSum) * 2 * Math.PI;
			let mData = {
				popupText: fValue + " - " + oItem.getTitle(),
				color: oItem.getColor(),
				startAngle: fLastEnd,
				endAngle: fLastEnd + fDeltaAngle + 0.04
			};
			fLastEnd = fLastEnd + fDeltaAngle;
			return mData;
		});


		let fnDrawArc = d3.svg.arc()
			.innerRadius(bShowCount ? 27 : 0)
			.outerRadius(48)
			.startAngle(function(mStatus, i) {
				return mStatus.startAngle;
			})
			.endAngle(function(mStatus, i) {
				return mStatus.endAngle;
			});

		let fnFillArc = function(mStatus) {
			return mStatus.color;
		};

		let oArcs = this._oArcs.selectAll("path.arc").data(aData);
		oArcs.exit().remove();


		// Action count
		this._oChart
			.select("text.count")
			.text(bShowCount ? fValueSum : "");


		oArcs
			.attr("fill", fnFillArc)
			.attr("d", fnDrawArc);

		oArcs.enter()
			.append("path")
			.attr("class", "arc")
			.attr("d", fnDrawArc)
			.attr("fill", fnFillArc)
			.attr("stroke-width", "0")
			.attr("transform", "translate(50, 50)")
			.on("mouseover", this._togglePopupBound);


		//
		// oArcs.enter().append("svg:path")
		// 	.attr("class", "arcs") // assigns a class for easier selecting
		// 	.attr("transform", "translate(50,50)") // sets position--easier than setting x's and y's
		// 	.attr("fill", fnFillArc)
		// 	.attr("d", fnDrawArc);
	};

	return ActionRingChart;

});