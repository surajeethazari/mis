sap.ui.define([
	"sap/m/MessageBox", "sap/m/Dialog", "sap/m/Button", "mis/common/util/MISDevice"
], function(MessageBox, Dialog, Button, MISDevice) {
	"use strict";

	const RequestUtil = {
		_cache: {},

		preloadFragment: function(sFragmentName) {
			if (!RequestUtil._cache[sFragmentName]) {
				RequestUtil._cache[sFragmentName] = new Promise(function(fnResolve, fnReject) {
					// TODO: There must be a better way to find the path to the XML file...
					// Fragment.load is available since v1.58 but does a synchronous request m-(
					let sPath = sap.ui.resource(sFragmentName, "");
					// Remove trailing slash
					sPath = sPath.substring(0, sPath.length - 1);

					jQuery.ajax({
						url: sPath + ".fragment.xml",
						dataType: "text",
						success: fnResolve,
						error: fnReject
					});
				});
			}
			return RequestUtil._cache[sFragmentName];
		},

		loadXMLFragment: function(sFragmentName, oController, sId) {
			return RequestUtil.preloadFragment(sFragmentName).then(function(sContent) {
				return sap.ui.fragment({
					id: sId,
					type: "XML",
					fragmentContent: sContent
				}, oController);
			});
		}
	};


	return RequestUtil;
});