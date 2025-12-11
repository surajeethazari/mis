sap.ui.define([
	"../library", "../utils/Utils", "../StandardCard", "../charts/ActionRingChart", "../charts/NumberChartItem",
	"sap/ui/model/Filter", "sap/ui/model/FilterOperator"
], function(
	library, Utils, StandardCard, ActionRingChart, NumberChartItem,
	Filter, FilterOperator
) {
	"use strict";

	/////////////////////////////////////////////////// Constants //////////////////////////////////////////////////


	let mActionsBy = { // See also CardOption "criterion" in "init"
		Status: {
			property: "StatusID",
			propertyMap: {
				color: "StatusColor",
				title: "Status"
			}
		},
		Outcome: {
			property: "OutcomeID",
			propertyMap: {
				color: "OutcomeColor",
				title: "Outcome"
			}
		},
		Completion: {
			property: "CompletionRate",
			propertyMap: {},
			values: {
				"000": {
					color: "#ff0000",
					title: "0%"
				},
				"010": {
					color: "#d72b2b",
					title: "10%"
				},
				"025": {
					color: "#ac5656",
					title: "25%"
				},
				"050": {
					color: "#818181",
					title: "50%"
				},
				"075": {
					color: "#56ac56",
					title: "75%"
				},
				"090": {
					color: "#2bd72b",
					title: "90%"
				},
				"100": {
					color: "#00ff00",
					title: "100%"
				}
			}
		}
	};


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	/**
	 * @class
	 * @name mis.common.controls.cards.lib.ActionRingChartCard
	 * @public
	 */
	let ActionRingChartCard = StandardCard.extend("mis.common.controls.cards.lib.ActionRingChartCard", {
		metadata: {
			properties: {
				criterion: {
					type: "string", // Move to library enum
					defaultValue: "Outcome"
				},
				showCountInCenter: {
					type: "boolean",
					defaultValue: true
				}
			},
			aggregations: {
				items: {
					type: "mis.common.controls.cards.BoundItem",
					multiple: true
				}
			}
		},
		renderer: "mis.common.controls.cards.CardRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ActionRingChartCard.prototype.init = function() {
		StandardCard.prototype.init.apply(this, arguments);
		this.addCardOption("criterion", {
			title: "Chart Criterion",
			values: ["Outcome", "Status", "Completion"] // Move to library enum
		});
		this.addCardOption("showCountInCenter", {
			title: "Show Count",
			values: null
		});

	};

	ActionRingChartCard.prototype.createContent = function() {
		this.setTitle("Actions");
		this.setSubtitle("by " + this.getCriterion());
		this.addContent(this._getChart());
	};

	ActionRingChartCard.prototype.onConfigurationChange = function() {
		let mConfiguration = this.getConfiguration();
		if (!this._oChart || !mConfiguration) {
			return;
		}

		let sCriterion = this.getCriterion();
		let mActionTypes = Utils.extendDeep(mActionsBy[sCriterion].values);
		let sActionProperty = mActionsBy[sCriterion].property;

		this.setBusy(true);

		Utils.readOData(this.getModel(), "/ActionSet", {
			filters: [
				new Filter("MISSolutionID", FilterOperator.EQ, mConfiguration.MISSolutionID),
				new Filter("PeriodID", FilterOperator.EQ, mConfiguration.PeriodID),
				new Filter("OrgID", FilterOperator.EQ, mConfiguration.OrgID)
			]
		}).then(function(aData) {
			this._oChart.destroyItems();

			aData.results.forEach(function(mItem) {
				let sDataKey = mItem[sActionProperty];
				if (mActionTypes[sDataKey] === undefined) {
					mActionTypes[sDataKey] = {};
				}
				if (mActionTypes[sDataKey].value === undefined) {
					mActionTypes[sDataKey].value = 0;
				}
				mActionTypes[sDataKey].value++;

				let sColorProperty = mActionsBy[sCriterion].propertyMap.color;
				if (sColorProperty) {
					mActionTypes[sDataKey].color = mItem[sColorProperty];
				}

				let sTitleProperty = mActionsBy[sCriterion].propertyMap.title;
				if (sTitleProperty) {
					mActionTypes[sDataKey].title = mItem[sTitleProperty];
				}
			});

			Object.keys(mActionTypes).map(function(sType) {
				return mActionTypes[sType];
			}).map(function(mData) {
				return new NumberChartItem(mData);
			}).forEach(this._oChart.addItem.bind(this._oChart));

			this.setBusy(false);
		}.bind(this));
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	ActionRingChartCard.prototype.setShowCountInCenter = function(bShow) {
		if (this._oChart) {
			this._oChart.setShowCountInCenter(bShow);
		}
		return this.setProperty("showCountInCenter", bShow, true);
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	ActionRingChartCard.prototype.onclick = function(oEvent) {
		let oRouter = this.getRouter();
		oRouter.navToA2ATab.apply(oRouter, library.constants.MISNavigationTabs["Action"]);
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	ActionRingChartCard.prototype._getChart = function() {
		if (!this._oChart) {
			this._oChart = new ActionRingChart({
				showCountInCenter: this.getShowCountInCenter()
			});
		}
		return this._oChart;
	};

	return ActionRingChartCard;

});