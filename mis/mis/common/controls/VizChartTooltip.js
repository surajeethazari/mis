sap.ui.define([
	"sap/viz/ui5/controls/VizTooltip",
	"sap/viz/ui5/controls/charttooltip/ContentPanel",
	"sap/viz/ui5/controls/charttooltip/TooltipContainer",
	"sap/m/Label",
	'sap/m/Text',
	'sap/m/ObjectNumber',
	'sap/ui/layout/VerticalLayout',
	'sap/ui/layout/HorizontalLayout'
], function(VizTooltip,
	ContentPanel,
	TooltipContainer,
	Label, Text, ObjectNumber, VerticalLayout, HorizontalLayout) {
	"use strict";

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let VizChartTooltip = VizTooltip.extend("mis.common.controls.VizChartTooltip", {
		renderer: TooltipContainer
	});
	ContentPanel.prototype._renderLabels = function(item, rowspace, notFirst) {
		var labelValue;
		if (item.type === 'measure') {
			var label = new Label({
				text: this._dimensionValue
			});
			label.addStyleClass('viz-controls-chartTooltip-label');
			label.addStyleClass('misChartToolTip');
			var colonLabel = new Label({
				text: ":"
			});
			colonLabel.addStyleClass("viz-controls-chartTooltip-separator");
			colonLabel.addStyleClass('misChartToolTip');
			var itemValue = item.value;
			if (itemValue === null) {
				itemValue = this._getNoValueLabel();
			} else if (item.type && item.type === 'measure') {
				labelValue = new ObjectNumber({
					number: itemValue,
					unit: item.unit
				});
				labelValue.addStyleClass('viz-controls-chartTooltip-measure-value');
			}
			var horizontalContent = new HorizontalLayout({
				content: [label, colonLabel, labelValue]
			});

			if (rowspace && notFirst) {
				horizontalContent.addStyleClass("sapUI5TooltipRowSpacing");
			}
			this._oPanel.addContent(horizontalContent);
		} else if (item.type === 'dimension') {
			this._dimensionValue = item.value;
		}
	};




	return VizChartTooltip;

});