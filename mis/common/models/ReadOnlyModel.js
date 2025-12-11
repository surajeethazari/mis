sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/BindingMode"
], function(JSONModel, BindingMode) {
	"use strict";

	return JSONModel.extend("mis.common.models.ReadOnlyModel", {

		bIsDataSet: false,

		constructor: function(oData) {
			JSONModel.prototype.constructor.apply(this, arguments);
			JSONModel.prototype.setDefaultBindingMode.apply(this, [BindingMode.OneWay]);

			this.setSizeLimit(99999999);
		},

		setDefaultBindingMode: function(sMode) {
			throw new Error("Model data is not changeable.");
		},

		setData: function(oData, bMerge) {
			//Additional calculations before setting the data can happen here
			if (this.bIsDataSet) {
				throw new Error("Model data is not changeable.");
			} else {
				JSONModel.prototype.setData.apply(this, arguments);
				this.bIsDataSet = true;
			}
		},

		setProperty: function(sPath, oValue, oContext, bAsyncUpdate) {
			throw new Error("Model data is not changeable.");
		}

	});

});