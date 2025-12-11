(function() {
	"use strict";

	function loadJson(sPath) {
		return new Promise(function(fnResolve, fnReject) {
			jQuery.ajax({
				url: sPath,
				dataType: "json",
				success: fnResolve,
				error: fnReject
			});
		});
	}

	function setModels(oView, pManifest) {
		sap.ui.require([
			"sap/ui/model/odata/v2/ODataModel", "sap/ui/model/resource/ResourceModel"
		], function(ODataModel, ResourceModel) {
			pManifest.then(function(mManifest) {
				let mModels = {};
				for (let sKey in mManifest["sap.ui5"].models) {
					let oModel;

					let sDataSource = mManifest["sap.ui5"].models[sKey].dataSource;
					if (sDataSource && mManifest["sap.app"].dataSources[sDataSource].type === "OData") {
						mManifest["sap.ui5"].models[sKey].settings.useBatch = !sap.ui.getCore().getConfiguration()
							.getDebug();
						oModel = new ODataModel(
							mManifest["sap.app"].dataSources[sDataSource].uri,
							mManifest["sap.ui5"].models[sKey].settings
						);
					} else if (mManifest["sap.ui5"].models[sKey].type === "sap.ui.model.resource.ResourceModel") {
						oModel = new ResourceModel(mManifest["sap.ui5"].models[sKey].settings);
					}

					if (oModel) {
						mModels[sKey === "" ? undefined : sKey] = oModel;
					}
				}

				for (let sName in mModels) {
					// Warkaround undefined being a string in the model map
					if (sName === "undefined") {
						sName = undefined;
					}
					oView.setModel(mModels[sName], sName);
				}
			});
		});
	}

	function provideUserContext(oView) {
		sap.ui.require([
			"mis/features/app/AppUtil",
			"mis/common/models/ReadOnlyModel"
		], function(
			AppUtil, ReadOnlyModel
		) {
			new Promise(function(fnResolve) {
				new AppUtil()._readUserContext(oView.getModel(), fnResolve, undefined);
			}).then(function(oUserContext) {
				let oUserContextModel = new ReadOnlyModel();
				oUserContextModel.setData(oUserContext);
				oView.setModel(oUserContextModel, "userContext");
			});

		});
	}

	sap.ui.getCore().attachInit(function() {
		// Force the locale settings to behave in the following way:
		//  - The language is forced to english
		//  - The FormatLocale, as used when displaying dates, is set to the browser locale
		let sLanguage = sap.ui.getCore().getConfiguration().getLanguage();
		sap.ui.getCore().getConfiguration().setLanguage("en");
		sap.ui.getCore().getConfiguration().setFormatLocale(sLanguage);

		let pLoadManifest = loadJson(sap.ui.resource("mis", "manifest.json"));

		let mParams = URI.parseQuery(location.search);
		let sVersion = mParams["v"] ? parseInt(mParams["v"], 10) : 1;
		let sViewName = "mis.features.mobile.mymis.v" + sVersion + ".views.Main";



		let oView = sap.ui.xmlview({
			viewName: sViewName,
			async: true
		});
		setModels(oView, pLoadManifest);
		pLoadManifest.then(provideUserContext.bind(null, oView));

		oView.addStyleClass("misMyMIS");
		oView.placeAt("content");
	});

})();