(function() {
	"use strict";

	let mModes = {
		"A2A": "mis.features.solutionExport.ExportA2A",
		"PR": "mis.features.solutionExport.ExportPR",
		"WR": "mis.features.solutionExport.ExportWR"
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
					let oModel;

					//TODO odatamodel is initiated twice because of the "nomessages" model in the manifest

					let sDataSource = mManifest["sap.ui5"].models[sKey].dataSource;
					if (sDataSource && mManifest["sap.app"].dataSources[sDataSource].type === "OData") {
						mManifest["sap.ui5"].models[sKey].settings.useBatch = !sap.ui.getCore().getConfiguration()
							.getDebug();
						oModel = new ODataModel(
							mManifest["sap.app"].dataSources[sDataSource].uri,
							mManifest["sap.ui5"].models[sKey].settings
						);
						//TODO ugly fix
						if (sKey !== "nomessages") {
							oModel.attachMetadataLoaded(function() {
								//TODO what would be another event to use?
								oView.getController().readyToFetch();
							});
						}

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


	sap.ui.getCore().attachInit(function() {
		sap.ui.require(["mis/common/models/LocalStorageModel", "mis/common/util/Icons", "sap/ui/dom/includeStylesheet"], function(LocalStorageModel, Icons,
			includeStylesheet) {
			// Force the locale settings to behave in the following way:
			//  - The language is forced to english
			//  - The FormatLocale, as used when displaying dates, is set to the browser locale
			let sLanguage = sap.ui.getCore().getConfiguration().getLanguage();
			sap.ui.getCore().getConfiguration().setLanguage("en");
			sap.ui.getCore().getConfiguration().setFormatLocale(sLanguage);

			Icons.initializeIcons();

			// load custom CSS for current theme
			let sCurrentTheme = sap.ui.getCore().getConfiguration().getTheme();
			let sCustomStylePath = sap.ui.require.toUrl("mis") + "/css/" + sCurrentTheme + "/style.css";
			includeStylesheet(sCustomStylePath);

			let oStateModel = new LocalStorageModel("mis-state", {
				meeting: {
					ID: false,
					path: ""
				},
				exports: {
					// TODO: Add support for multiple exports without filling up local storage
					// data: mExportData
				}
			});
			sap.ui.getCore().setModel(oStateModel, "state");

			// let mParams = URI.parseQuery(location.search);
			// let sExportID = mParams["mis-exportID"];
			// TODO: remove this solutionID to mode stuff and replace by mode field
			let sSolutionID = oStateModel.getProperty("/exports/data/solutionID") || "A2A";
			let sViewName = mModes[sSolutionID];

			let sMode = oStateModel.getProperty("/exports/data/mode");
			let sSelectedTab = oStateModel.getProperty("/exports/data/selectedTab");

			switch (sMode) {
				case "meeting":
					sViewName = "mis.features.solutionExport.ExportMeeting" + sSolutionID;
					break;
				case "Risks":
				case "RiskActions":
				case "RiskAssurance":
					sViewName = "mis.features.solutionExport.HTMLExport.RiskHtml";
					break;
				case "RiskIssues":
				case "RiskIssueActions":
				case "RiskIssueAssurance":
					sViewName = "mis.features.solutionExport.HTMLExport.RiskIssueHtml";
					break;
				case "RiskResponse":
					let sViewTab = oStateModel.getProperty("/exports/data/selectedViewTab");
					if (sViewTab === "R") {
						sViewName = "mis.features.solutionExport.HTMLExport.RiskHtml";
					} else if (sViewTab === "RI") {
						sViewName = "mis.features.solutionExport.HTMLExport.RiskIssueHtml";
					} else {
						sViewName = "mis.features.solutionExport.HTMLExport.RiskResponseMatrixHtml";
					}
					break;
				case "Activities":
				case "Findings":
				case "Relations":
					sViewName = "mis.features.solutionExport.HTMLExport.AssuranceHtml";
					break;
				case "Actions":
					if (sSelectedTab === "Assurance") {
						sViewName = "mis.features.solutionExport.HTMLExport.AssuranceHtml";
					} else {
						sViewName = "mis.features.solutionExport.HTMLExport.ActionsHtml";
					}
					break;
				case "Perspectives":
					sViewName = "mis.features.solutionExport.HTMLExport.OverviewHtml";
					break;
				case "StrategicPillars":
					sViewName = "mis.features.solutionExport.HTMLExport.StrategicPillarHtml";
					break;
				case "TaskRiskActions":
				case "TaskRiskManagement":
					sViewName = "mis.features.solutionExport.HTMLExport.TRMRiskHtml";
					break;

			}
			/*if (sMode === "meeting") {
				sViewName = "mis.features.solutionExport.ExportMeeting" + sSolutionID;
			} else if (sMode === "Risks" || sMode === "RiskActions" || sMode === "RiskAssurance" || sMode === "RiskResponse") {
				sViewName = "mis.features.solutionExport.HTMLExport.RiskHtml";
			} else if (sMode === "RiskIssues" || sMode === "RiskIssueActions" || sMode === "RiskIssueAssurance" || sMode === "RiskIssueResponse") {
				sViewName = "mis.features.solutionExport.HTMLExport.RiskIssueHtml";
			} else if (sMode === "Findings") {
				sViewName = "mis.features.solutionExport.HTMLExport.AssuranceHtml";
			}*/

			if (!sViewName) {
				throw new Error("Invalid Export Mode");
			}

			let oView = sap.ui.view({
				viewName: sViewName,
				type: sap.ui.core.mvc.ViewType.XML
			});

			setModels(oView, loadJson(sap.ui.resource("mis", "manifest.json")));



			oView.addStyleClass("misExport");
			oView.addStyleClass("sapUiSizeCompact"); // TODO: Should this change on the iPad?
			oView.placeAt("content");
		});
	});

})();