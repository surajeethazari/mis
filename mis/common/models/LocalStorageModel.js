/* eslint-disable sap-no-localstorage */
sap.ui.define([
	"sap/ui/model/json/JSONModel", "sap/base/Log"
], function(JSONModel, Log) {
	"use strict";

	return JSONModel.extend("mis.common.models.LocalStorageModel", {

		constructor: function(sStorageId, mData) {
			JSONModel.apply(this, [mData]);
			this.id = sStorageId;
			this._loadFromLocalStorage();
			this.setSizeLimit(99999999);
		},

		setProperty: function() {
			JSONModel.prototype.setProperty.apply(this, arguments);
			this._saveToLocalStorage();
		},

		_loadFromLocalStorage: function() {
			let sLocalValue = window.localStorage.getItem("lsmodel-" + this.id);
			if (sLocalValue) {
				try {
					this.setData(JSON.parse(sLocalValue), /* bMerge: */ true);
				} catch (ex) {
					Log.error("[LocalStorageModel] Cannot restore value from lacal storage: " + ex.message);
				}
			} else {
				this._saveToLocalStorage();
			}
		},

		_saveToLocalStorage: function() {
			window.localStorage.setItem("lsmodel-" + this.id, JSON.stringify(this.getData()));
		}

	});
});
/* eslint-enable sap-no-localstorage */