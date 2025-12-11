sap.ui.define(["mis/common/models/ODataHelper"], function(ODataHelper) {
	"use strict";

	let MeetingHelper = {

		_timesUpdate: null,
		_iStartTime: null,
		updateTopicTimes: function(oTable, sControlClass, vStartTime) {
			// This is called for every change in the table. Only do the StartTime calculation once.
			clearTimeout(this._timesUpdate);
			/* eslint-disable sap-timeout-usage */
			this._timesUpdate = setTimeout(this._updateTopicTimes.bind(this, oTable, sControlClass, vStartTime), 50);
			/* eslint-enable sap-timeout-usage */
		},

		_updateTopicTimes: function(oTable, sControlClass, vStartTime) {
			let sModelName = oTable.getBindingInfo("items").model;
			let oMeetingContext = oTable.getBindingContext(sModelName);

			if (vStartTime === undefined && oMeetingContext !== null) {
				// StartTime can either be a string "PTxxHxxMxxS" or an object { ms: [number of milliseconds] }
				vStartTime = oMeetingContext.getProperty("StartTime");
			}

			if (!vStartTime) {
				this._iStartTime = 0;
			} else if (typeof vStartTime === "string") {
				this._iStartTime = ODataHelper.time2Ms(vStartTime);
			} else {
				this._iStartTime = vStartTime.ms;
			}

			oTable.getItems().forEach(function(oListItem) {
				// This is a workaround to find the right control via its class - I am not sure there is a better way...
				let oStartTime = jQuery(oListItem.$().find("." + sControlClass)[0]).control(0);
				let oContext = oListItem.getBindingContext(sModelName);

				oStartTime.setText(ODataHelper.ms2Time(this._iStartTime, false));
				this._iStartTime += oContext.getProperty("").Duration * 60 * 1000;
			}.bind(this));
		}

	};


	return MeetingHelper;

});