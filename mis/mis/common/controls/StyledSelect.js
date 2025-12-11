sap.ui.define(["./library", "sap/ui/core/Control", "sap/m/Select"], function(library, Control, Select) {
	"use strict";

	let StyledSelect = Select.extend("mis.common.controls.StyledSelect", {
		renderer: {}
	});

	StyledSelect.prototype.init = function() {
		if (Select.prototype.init) {
			Select.prototype.init.apply(this, arguments);
		}
		this.addStyleClass("styledSelect");
	};

	StyledSelect.prototype._decoratePopover = function(oPopover) {
		if (Select.prototype._decoratePopover) {
			Select.prototype._decoratePopover.apply(this, arguments);
		}
		if (oPopover instanceof Control) { //Make sure it is at least a control (in case the API changes)
			oPopover.addStyleClass("styledSelectPopover");
		}
	};

	StyledSelect.prototype._onBeforeRenderingPopover = function() {
		if (Select.prototype._onBeforeRenderingPopover) {
			Select.prototype._onBeforeRenderingPopover.apply(this, arguments);
		}

		let oPopover = this.getPicker();
		let sWidth = (this.$().outerWidth() - 2) + "px"; //Remove 2px because of styled border
		if (oPopover) {
			oPopover.setContentMinWidth(sWidth);
		}
	};

	return StyledSelect;
});