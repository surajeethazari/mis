sap.ui.define([
	"../library", "./StandardNavigationItem"
], function(
	library, StandardNavigationItem
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const AdvancedNavigationItem = StandardNavigationItem.extend("mis.common.controls.navigation.AdvancedNavigationItem", {

		metadata: {
			properties: {
				menuWidth: {
					type: "string",
					defaultValue: null
				}
			},
			aggregations: {
				expand: {
					type: "sap.ui.core.Control",
					multiple: true
				}
			},
			defaultAggregation: "expand"
		},

		renderer: "mis.common.controls.navigation.NavigationItemRenderer"

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	AdvancedNavigationItem.prototype.init = function() {
		StandardNavigationItem.prototype.init.apply(this, arguments);
		this.addStyleClass("misAdvancedNavigationItem");
		this.setNoNavigation(true);
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	AdvancedNavigationItem.prototype.addExpand = function(oItem) {
		this.addStyleClass("misHasChildren");
		return this.addAggregation("expand", oItem);
	};

	AdvancedNavigationItem.prototype.insertExpand = function(oItem, iIndex) {
		this.addStyleClass("misHasChildren");
		return this.addAggregation("expand", oItem, iIndex);
	};

	AdvancedNavigationItem.prototype.removeExpand = function(oItem) {
		this.removeAggregation("expand", oItem);
		if (this.getAggregation("expand").length === 0) {
			this.removeStyleClass("misHasChildren");
		}
		return this;
	};

	AdvancedNavigationItem.prototype.removeAllExpand = function() {
		this.removeStyleClass("misHasChildren");
		return this.removeAllAggregation("expand");
	};

	AdvancedNavigationItem.prototype.destroyExpand = function() {
		this.removeStyleClass("misHasChildren");
		return this.destroyAggregation("expand");
	};

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return AdvancedNavigationItem;

});