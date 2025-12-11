sap.ui.define(["./library", "sap/m/DatePicker", "mis/common/constants/constants"], function(library, DatePicker, constants) {
	"use strict";

	const iEndOfTimeYear = constants.GENERAL.END_OF_TIME.getFullYear();

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let MISDatePicker = DatePicker.extend("mis.common.controls.DatePicker", {
		renderer: "sap.m.DatePickerRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	MISDatePicker.prototype.init = function() {
		DatePicker.prototype.init.apply(this, arguments);
		this.attachChange(this._changeListener.bind(this));
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	MISDatePicker.prototype.toggleOpen = function(bOpened) {
		if (this.getEnabled()) {
			const oDateValue = this.getDateValue();
			let bReplaceValue = !bOpened && oDateValue && this.getDateValue().getFullYear() === iEndOfTimeYear;

			if (bReplaceValue) {
				this.setDateValue(new Date());
				this._endOfTime = true;

				// This is an ugly hack to be able to set END_OF_TIME again when the user closes the Datepicker without
				// selecting an entry...
				this._createPopup();
				const fnClosed = function() {
					if (this._endOfTime) {
						this._endOfTime = false;
						this.setDateValue(constants.GENERAL.END_OF_TIME);
					}
					this._oPopup.detachAfterClose(fnClosed);
				}.bind(this);
				this._oPopup.attachAfterClose(fnClosed);
			}
		}
		DatePicker.prototype.toggleOpen.apply(this, arguments);
	};

	MISDatePicker.prototype._changeListener = function() {
		this._endOfTime = false;
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return MISDatePicker;

});