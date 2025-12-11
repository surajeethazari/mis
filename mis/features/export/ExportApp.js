(function() {
	"use strict";

	let mModes = {
		"risk": "mis.features.export.ExportRisk",
		"ssu": "mis.features.export.ExportRiskSSU",
		"bi": "mis.features.export.ExportRiskBI",
		"trm": "mis.features.export.ExportRiskTRM",
		"issue": "mis.features.export.ExportRiskIssue",
		"rrm": "mis.features.export.ExportRiskResponseMatrix",
	};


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
					if (!mManifest["sap.ui5"].models.hasOwnProperty(sKey)) {
						continue;
					}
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
					if (!mModels.hasOwnProperty(sName)) {
						continue;
					}
					// Warkaround undefined being a string in the model map
					if (sName === "undefined") {
						sName = undefined;
					}
					oView.setModel(mModels[sName], sName);
				}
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

		let mParams = URI.parseQuery(location.search);
		let sMode = mParams["mis-mode"] ? mParams["mis-mode"] : "risk";

		let sViewName = mModes[sMode];

		if (!sViewName) {
			throw new Error("Invalid Export Mode");
		}

		let oView = sap.ui.view({
			viewName: sViewName,
			type: sap.ui.core.mvc.ViewType.XML
		});

		setModels(oView, loadJson(sap.ui.resource("mis", "manifest.json")));

		oView.addStyleClass("misExport");
		oView.placeAt("content");
	});

})();