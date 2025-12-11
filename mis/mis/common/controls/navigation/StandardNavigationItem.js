sap.ui.define([
	"../library", "./NavigationItem", "sap/ui/core/Icon", "sap/m/Text"
], function(
	library, NavigationItem, Icon, Text
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const StandardNavigationItem = NavigationItem.extend("mis.common.controls.navigation.StandardNavigationItem", {

		metadata: {
			properties: {
				icon: {
					type: "string",
					defaultValue: null
				},
				text: {
					type: "string",
					defaultValue: null
				}
			}
		},

		renderer: "mis.common.controls.navigation.NavigationItemRenderer"

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	StandardNavigationItem.prototype.init = function() {
		NavigationItem.prototype.init.apply(this, arguments);
		this.addStyleClass("misStandardNavigationItem");
		this.setContent(new Icon({}));
		this.setContentExpanded(new Text({
			wrapping: false
		}));
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	StandardNavigationItem.prototype.getIcon = function() {
		return this.getContent().getSrc();
	};

	StandardNavigationItem.prototype.setIcon = function(sIcon) {
		this.getContent().setSrc(sIcon);
		return this;
	};

	StandardNavigationItem.prototype.getText = function() {
		return this.getContentExpanded().getText();
	};

	StandardNavigationItem.prototype.setText = function(sText) {
		this.getContentExpanded().setText(sText);
		return this;
	};

	StandardNavigationItem.prototype.setTooltip = function(vTooltip) {
		this.getContent().setTooltip(vTooltip);
		this.getContentExpanded().setTooltip(vTooltip);
		return this.setAggregation("tooltip", vTooltip);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return StandardNavigationItem;

});