sap.ui.define([
	"./library",
	"./StandardCard",
	"./utils/Utils",
	"sap/m/List",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function(
	library, StandardCard, Utils, List, Filter, FilterOperator
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////



	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	let ListCard = StandardCard.extend("mis.common.controls.cards.ListCard", {
		metadata: {
			aggregations: {
				_list: {
					type: "sap.m.List",
					multiple: false
				}
			}
		},
		renderer: "mis.common.controls.cards.CardRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ListCard.prototype.init = function() {
		StandardCard.prototype.init.apply(this, arguments);

		this.addCardOption("width/height", {
			title: "Size",
			values: ["2/2"]
		});

		this._oList = new List();
		this.setAggregation("_list", this._oList);
		this.addContent(this._oList);

		this.addStyleClass("misListCard");
		this._oList.addStyleClass("misListCardList");
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getListItem
	 */
	ListCard.prototype.getListItem = function() {
		throw new Error("[ListCard] getListItem not implemented in child class");
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getBindingPath
	 * @param {map} mConfiguration the configuration to get the binding path from
	 */
	ListCard.prototype.getBindingPath = function(mConfiguration) {
		throw new Error("[ListCard] getBindingPath not implemented in child class");
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getFilters
	 * @returns {array} should return the filters
	 */
	ListCard.prototype.getFilters = function() {
		return [];
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getSorters
	 * @returns {array} should return the sorters
	 */
	ListCard.prototype.getSorters = function() {
		return [];
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	ListCard.prototype.onConfigurationChange = function() {
		let mConfiguration = this.getConfiguration();
		if (!this._oList || !mConfiguration) {
			return;
		}
		this.setBusy(true);


		this._oList.bindAggregation("items", {
			path: this.getBindingPath(mConfiguration),
			length: 4,
			filters: [
				new Filter("MISSolutionID", FilterOperator.EQ, mConfiguration.MISSolutionID),
				new Filter("PeriodID", FilterOperator.EQ, mConfiguration.PeriodID),
				new Filter("OrgID", FilterOperator.EQ, mConfiguration.OrgID)
			].concat(this.getFilters()),
			template: this.getListItem()
		});

		Utils.bindingGotData(this._oList, "items").then(
			this.setBusy.bind(this, false, undefined)
		);
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return ListCard;

});