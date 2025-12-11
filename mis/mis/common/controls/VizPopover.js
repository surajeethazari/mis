sap.ui.define([
	"sap/viz/ui5/controls/Popover",
	"sap/viz/ui5/controls/chartpopover/ChartPopover",
	"sap/viz/ui5/controls/PopoverRenderer"
], function(Popover, ChartPopover, PopoverRenderer) {
	"use strict";

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let VizPopover = Popover.extend("mis.common.controls.VizPopover", {
		renderer: PopoverRenderer
	});


	ChartPopover.prototype._updatePopoverSettings = function(target) {
		var data = this._options.data.val;
		var targetSize = target.getBoundingClientRect(),
			measureValue;
		var parseIntFn = function(number) {
			return parseInt(number);
		};
		var targetData = target.__data__;
		if (data !== undefined) {
			for (var i = 0, len = data.length; i < len; i++) {
				if (data[i].type && (data[i].type.toLowerCase() === "measure")) {
					measureValue = data[i].value;
					break;
				}
			}
		} else if (targetData && targetData.measureNames) {
			measureValue = targetData[targetData.measureNames];
		}

		var dataType = this._options.data.type;
		var isDataTypeLine = dataType && dataType === "line";
		var targetElement, offsetX;
		switch (this.getChartType()) {
			case 'info/bar':
			case 'info/dual_bar':
				if (measureValue < 0) {
					this._oPopover.setPlacement(sap.m.PlacementType.PreferredLeftOrFlip);
				} else {
					this._oPopover.setPlacement(sap.m.PlacementType.PreferredRightOrFlip);
				}
				targetElement = target.firstChild;
				break;
			case 'info/dual_column':
			case 'info/timeseries_column':
				if (measureValue < 0) {
					this._oPopover.setPlacement(sap.m.PlacementType.PreferredBottomOrFlip);
				} else {
					this._oPopover.setPlacement(sap.m.PlacementType.PreferredTopOrFlip);
				}
				targetElement = target.firstChild;
				break;
			case 'info/pie':
			case 'info/donut':
				offsetX = parseIntFn(targetSize.width / 2);
				this._oPopover.setOffsetX(-offsetX);
				this._oPopover.setPlacement(sap.m.PlacementType.PreferredRightOrFlip);
				targetElement = target.firstChild;
				break;
			case 'info/bullet':
				this._oPopover.setPlacement(sap.m.PlacementType.PreferredRightOrFlip);
				targetElement = target;
				break;
			case 'info/vertical_bullet':
			case 'info/timeseries_bullet':
				this._oPopover.setPlacement(sap.m.PlacementType.PreferredTopOrFlip);
				targetElement = target;
				break;
				//Create DIV Element to workaround popover's reference issue.
			case 'info/line':
			case 'info/timeseries_line':
			case 'info/timeseries_scatter':
			case 'info/timeseries_bubble':
			case 'info/dual_line':
			case 'info/bubble':
			case 'info/time_bubble':
			case 'info/scatter':
			case 'info/stacked_bar':
			case 'info/dual_stacked_bar':
			case 'info/100_stacked_bar':
			case 'info/100_dual_stacked_bar':
			case 'info/waterfall':
			case 'info/timeseries_waterfall':
			case 'info/area':
			case 'info/radar':
				this._oPopover.setPlacement(sap.m.PlacementType.VerticalPreferredTop);
				targetElement = target.firstChild;
				break;
			case 'info/column':
			case 'info/stacked_column':
			case 'info/dual_stacked_column':
			case 'info/100_stacked_column':
			case 'info/100_dual_stacked_column':
			case 'info/horizontal_waterfall':
			case 'info/heatmap':
			case 'info/treemap':
			case 'info/timeseries_stacked_column':
			case 'info/timeseries_100_stacked_column':
				this._oPopover.setPlacement(sap.m.PlacementType.HorizontalPreferredRight);
				targetElement = target.firstChild;
				break;
				//Handle Combination chart
			case 'info/combination':
			case 'info/timeseries_combination':
			case 'info/dual_timeseries_combination':
				if (isDataTypeLine) {
					this._oPopover.setPlacement(sap.m.PlacementType.PreferredTopOrFlip);
				} else if (measureValue < 0) {
					this._oPopover.setPlacement(sap.m.PlacementType.PreferredBottomOrFlip);
				} else {
					this._oPopover.setPlacement(sap.m.PlacementType.PreferredTopOrFlip);
				}
				targetElement = target.firstChild;
				break;
			case 'info/dual_combination':
			case 'info/stacked_combination':
			case 'info/dual_stacked_combination':
			case 'info/timeseries_stacked_combination':
				if (isDataTypeLine) {
					this._oPopover.setPlacement(sap.m.PlacementType.VerticalPreferedTop);
				} else {
					this._oPopover.setPlacement(sap.m.PlacementType.HorizontalPreferedRight);
				}
				targetElement = target.firstChild;
				break;
			case 'info/dual_horizontal_combination':
			case 'info/horizontal_stacked_combination':
			case 'info/dual_horizontal_stacked_combination':
				if (isDataTypeLine) {
					this._oPopover.setPlacement(sap.m.PlacementType.HorizontalPreferedRight);
				} else {
					this._oPopover.setPlacement(sap.m.PlacementType.VerticalPreferedTop);
				}
				targetElement = target.firstChild;
				break;
		}
		return targetElement;
	};

	return VizPopover;

});