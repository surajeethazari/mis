sap.ui.define([
	"mis/common/models/ReadOnlyModel",
	"sap/ui/model/BindingMode"
], function(ReadOnlyModel, BindingMode) {
	"use strict";

	return ReadOnlyModel.extend("mis.common.models.RefreshableReadOnlyModel", {

		bIsDataSet: false,

		constructor: function(oData) {
			ReadOnlyModel.prototype.constructor.apply(this, arguments);

			this._iRefreshTimeout = 0;
			this._iLastRefreshTime = 0;
		},

		setData: function(oData, bMerge) {
			ReadOnlyModel.prototype.setData.apply(this, arguments);
			this._iLastRefreshTime = Date.now();
		},

		setRefreshFunction: function(fnRefresh, iRefreshTimeout) {
			this._fnRefresh = fnRefresh;
			this._iRefreshTimeout = iRefreshTimeout;
		},

		refresh: function() {
			if (this._iLastRefreshTime + this._iRefreshTimeout > Date.now()) {
				return null; //Promise.reject("refreshtimeout");
			}

			let that = this;
			let oPromise = this._fnRefresh();
			oPromise.then(function onFullfilled(oResult) {
				that.bIsDataSet = false;
				that.setData(oResult, false);
				that.updateBindings(false);
			});
			return oPromise;
		}

	});

});