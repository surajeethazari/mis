sap.ui.define([
	"sap/ui/model/ClientModel",
	"sap/ui/model/json/JSONPropertyBinding"
], function(ClientModel, JSONPropertyBinding) {
	"use strict";

	return ClientModel.extend("mis.common.models.ImageModel", {

		sModulePath: "",
		sCurrentTheme: "",

		constructor: function(sModuleName) {
			ClientModel.prototype.constructor.apply(this, arguments);
			this.sModulePath = sap.ui.require.toUrl(sModuleName);
			this.sCurrentTheme = sap.ui.getCore().getConfiguration().getTheme();
			this.setSizeLimit(99999999);
		},

		loadData: function(oData) {},

		getProperty: function(sPath, oContext) {
			let sImagePath = sPath.replace("$$THEME$$", this.sCurrentTheme);
			return this.sModulePath + sImagePath;
		},

		bindProperty: function(sPath, oContext, mParameters) {
			let oBinding = new JSONPropertyBinding(this, sPath, oContext, mParameters);
			return oBinding;
		}

	});

});