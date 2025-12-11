sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants"
], function(Controller, Filter, FilterOperator, formatter, constants) {
	"use strict";

	return Controller.extend("mis.features.mobile.mymis.v1.views.BaseController", {

		_formatter: formatter,

		onInit: function() {
			this._oTable = this.byId("list");
			this._oTableTemplate = this._oTable.getItems()[0];
			this._oTable.removeItem(this._oTableTemplate);

			this.bindTable();
		},

		whenUserAvailable: function() {
			if (!this._pUserAvailable) {
				this._pUserAvailable = new Promise(function(fnResolve, fnReject) {
					let oView = this.getView();
					let oModel = oView.getModel("userContext");
					if (oModel) {
						fnResolve(oModel.getProperty("/UserID"));
					} else {
						oView.attachEvent("modelContextChange", function() {
							oModel = oView.getModel("userContext");
							if (oModel) {
								fnResolve(oModel.getProperty("/UserID"));
							}
						});
					}
				}.bind(this));
			}
			return this._pUserAvailable;
		}

	});
}, true);