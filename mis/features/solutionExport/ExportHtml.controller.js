sap.ui.define([
	"mis/features/solutionExport/ExportBaseController",
	"mis/common/constants/constants",
	"mis/common/types/RiskNumber",
	"mis/common/models/ODataHelper",
	"sap/ui/model/Sorter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/base/Log",
	"sap/ui/model/json/JSONModel",
	"mis/common/textObject/formatter"
], function(ExportBaseController, constants, RiskNumber, ODataHelper, Sorter, Filter, FilterOperator, Log, JSONModel, formatter) {
	"use strict";

	return ExportBaseController.extend("mis.features.solutionExport.ExportHtml", {

		diagramAggregation: "items",

		_formatters: formatter,

		onInit: function() {
			ExportBaseController.prototype.onInit.apply(this);

			//this._aTextObjectIds = this.mExportData.textObjectIDs || [];
			this._oPrintCriterias = this.mExportData.printCriteria || {};

			this._oViewModel = new JSONModel({

				sPeriod: "",
				sPeriodId: this.mExportData.periodID,
				sCurrentSolution: this._sMISSolutionID,
				sOrgUnit: this.mExportData.orgUnitID,
				dateNow: new Date(),

				oPrintCriterias: this._oPrintCriterias,

				bIsPIVMode: undefined,
				sRiskSetting: this.mExportData.riskMapSetting,
				sSelectedRiskShare: this.mExportData.equinorShare,
				sSelectedTab: this.mExportData.selectedTab,
				sSelectedSubTab: this.mExportData.selectedSubTab,
				sSelectedViewTab: this.mExportData.selectedViewTab,
				bRiskResponseClosedObjects: this.mExportData.riskResponseClosed,
				sExpand: this.mExportData.expand,
				oFilter: this.mExportData.filters,
				sSorter: this.mExportData.sorter
			});


			this.getView().setModel(this._oViewModel, "viewModel");
		},

		readyToFetch: function() {
			let oView = this.getView();
			let oModel = oView.getModel();
			let sGroupID = "exportA2AGroup";
			let aDeferredGroups = oModel.getDeferredGroups();
			aDeferredGroups.push(sGroupID);
			oModel.setDeferredGroups(aDeferredGroups);

			//let sSelectedTab = this._oViewModel.getProperty("/sSelectedTab");
			let sSelectedSubTab = this._oViewModel.getProperty("/sSelectedSubTab");
			let sSelectedViewTab = this._oViewModel.getProperty("/sSelectedViewTab");

			this.fetchPeriod("/sPeriod", sGroupID);



			if (this._oPrintCriterias.IncludeRiskMap === true) {
				if (this._oViewModel.getProperty("/sRiskSetting") === "2" && this._sMISSolutionID === 'A2A') {
					this.bindRiskMap({
						sControlID: "riskMapChartNonMon",
						sDiagramAggregation: "items",
						path: "/RiskSet",
						expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
						sMISSolutionID: this._sMISSolutionID,
						sPeriodID: this._sPeriodID,
						sOrgID: this._sOrgID,
						sRiskCategoryMonetary: false,
						oFilter: this._oViewModel.getProperty("/oFilter")
					});
					this.bindRiskMap({
						sControlID: "riskMapChartMonetary",
						sDiagramAggregation: "items",
						path: "/RiskSet",
						expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
						sMISSolutionID: this._sMISSolutionID,
						sPeriodID: this._sPeriodID,
						sOrgID: this._sOrgID,
						sRiskCategoryMonetary: true,
						oFilter: this._oViewModel.getProperty("/oFilter")
					});
					/*this.byId("riskMapChart").setVisible(false);
					this.byId("riskMapChartNonMon").setVisible(true);
					this.byId("riskMapChartMonetary").setVisible(true);*/
				} else if (this._oViewModel.getProperty("/sRiskSetting") === "1") {
					this.bindRiskMap({
						sControlID: "riskMapChart",
						sDiagramAggregation: "items",
						path: "/RiskSet",
						expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
						sMISSolutionID: this._sMISSolutionID,
						sPeriodID: this._sPeriodID,
						sOrgID: this._sOrgID,
						oFilter: this._oViewModel.getProperty("/oFilter")
					});
					//this.byId("riskMapChartNonMon").setVisible(false);
					//this.byId("riskMapChartMonetary").setVisible(false);
				}
			}
			/*else {
				this.byId("riskMapChart").setVisible(false);
				this.byId("riskMapChartNonMon").setVisible(false);
				this.byId("riskMapChartMonetary").setVisible(false);
			}*/

			if (this._oPrintCriterias.IncludeRiskSSU === true) {
				this.bindRiskSSUChart({
					sControlID: "riskSSUChart",
					sDiagramAggregation: "SSUitems",
					path: "/RiskSet",
					expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnMatrixChart",
					sMISSolutionID: this._sMISSolutionID,
					sPeriodID: this._sPeriodID,
					sOrgID: this._sOrgID,
					oFilter: this._oViewModel.getProperty("/oFilter")
				});
			}
			/*else {
				this.byId("riskSSUChart").setVisible(false);
			}*/

			if (this._oPrintCriterias.IncludeRiskBI === true) {
				this.bindRiskBIChart({
					sControlID: "riskBIChart",
					sDiagramAggregation: "SSUitems",
					path: "/RiskSet",
					expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnMatrixChart",
					sMISSolutionID: this._sMISSolutionID,
					sPeriodID: this._sPeriodID,
					sOrgID: this._sOrgID,
					oFilter: this._oViewModel.getProperty("/oFilter")
				});
			}
			/*else {
				this.byId("riskBIChart").setVisible(false);
			}*/

			if (this._oPrintCriterias.IncludeRiskIssueRadar === true) {
				this.byId("riskIssueRadarChart").setVisible(true);
				this.bindRiskIssueRadarChart({
					sControlID: "riskIssueRadarChart",
					sDiagramAggregation: "bubbles",
					path: "/RiskIssueSet",
					expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
					sMISSolutionID: this._sMISSolutionID,
					sPeriodID: this._sPeriodID,
					sOrgID: this._sOrgID,
					oFilter: this._oViewModel.getProperty("/oFilter")
				});
			}
			/*else {
				this.byId("riskIssueRadarChart").setVisible(false);
			}*/

			if (this._oPrintCriterias.IncludeRiskResponseMatrix === true) {
				this.byId("riskResponseMatrixChart").setVisible(true);
				this.bindRiskResponseMatrixChart({
					sControlID: "riskResponseMatrixChart",
					sDiagramAggregation: "items",
					path: "/RiskResponseMatrixSet",
					expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
					sMISSolutionID: this._sMISSolutionID,
					sPeriodID: this._sPeriodID,
					sOrgID: this._sOrgID,
					oFilter: this._oViewModel.getProperty("/oFilter")
				});
			}

			if (this._oPrintCriterias.IncludeTRMRiskMatrix === true) {
				this.byId("riskTRMChart").setVisible(true);
				this.bindRiskTrmChart({
					sControlID: "riskTRMChart",
					sDiagramAggregation: "TRMitems",
					path: "/RiskTrmSet",
					expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnMatrixChart",
					sMISSolutionID: this._sMISSolutionID,
					sPeriodID: this._sPeriodID,
					sOrgID: this._sOrgID,
					oFilter: this._oViewModel.getProperty("/oFilter")
				});
			}

			let sSelectedTable = "",
				sExpand = "",
				sPath = "";

			switch (sSelectedSubTab) {

				case "Risks":
					sPath = "/RiskSet";
					sSelectedTable = "risksHtmlTable";
					this._oViewModel.setProperty("/sTextObject", "");
					sExpand =
						"RiskOwner,RiskManagers,Shares,RelatedActions,RelatedActions/ObjLinkToAction," +
						"RelatedActions/ObjLinkToAction/PersonResponsibles,Shares,ShowOnPlotChart,ShowOnMatrixChart,AccessCount,RiskFactorTypes";
					break;

				case "RiskActions":
					sPath = "/RiskSet";
					sSelectedTable = "riskHtmlActionsTable";
					this._oViewModel.setProperty("/sTextObject", "Action");
					sExpand =
						"RiskOwner,RiskManagers,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles," +
						"ShowOnPlotChart,ShowOnMatrixChart,AccessCount,RiskFactorTypes";
					break;

				case "RiskAssurance":
					sPath = "/RiskSet";
					sSelectedTable = "riskHtmlAssuranceTable";
					this._oViewModel.setProperty("/sTextObject", "Assurance");
					sExpand = "ShowOnPlotChart,ShowOnMatrixChart,RelatedActivities,RelatedActivities/ObjLinkToActivity";
					break;

				case "RiskResponse":
					if (sSelectedViewTab === "R") {
						sPath = "/RiskSet";
						sSelectedTable = "riskResponseHtmlTable";
						this._oViewModel.setProperty("/sTextObject", "Response");
						sExpand = this._oViewModel.getProperty("/bRiskResponseClosedObjects") === true ?
							"RiskOwner,RiskManagers,ShowOnPlotChart,ShowOnMatrixChart,AccessCount,RiskFactorTypes," +
							"RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsIncludingClosed/ObjLinkToAction/PersonResponsibles," +
							"RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner" :
							"RiskOwner,RiskManagers,ShowOnPlotChart,ShowOnMatrixChart,AccessCount,RiskFactorTypes,RelatedActions," +
							"RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner";
					} else if (sSelectedViewTab === "RI") {
						sPath = "/RiskIssueSet";
						sSelectedTable = "riskIssuesResponseHtmlTable";
						this._oViewModel.setProperty("/sTextObject", "Issue Response");
						sExpand = this._oViewModel.getProperty("/bRiskResponseClosedObjects") === true ?
							"RiskOwner,RiskManagers,RelatedActionsIncludingClosed,ShowOnRadarChart,AccessCount," +
							"RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsIncludingClosed/ObjLinkToAction/PersonResponsibles," +
							"RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner" :
							"RiskOwner,RiskManagers,RelatedActions,ShowOnRadarChart," +
							"AccessCount,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,RelatedActivities/ObjLinkToActivity," +
							"RelatedActivities/ObjLinkToActivity/PersonOwner";
					} else {
						sPath = "/RiskResponseMatrixSet";
						sSelectedTable = "riskResponseMatrixHtmlTable";
						this._oViewModel.setProperty("/sTextObject", "Response Matrix");
						sExpand = this._oViewModel.getProperty("/bRiskResponseClosedObjects") === true ?
							"RiskOwner,RiskManagers,ShowOnRiskResponseMatrixChart,AccessCount,RiskFactorTypes," +
							"RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsIncludingClosed/ObjLinkToAction/PersonResponsibles," +
							"RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner" :
							"RiskOwner,RiskManagers,ShowOnRiskResponseMatrixChart,AccessCount,RiskFactorTypes,RelatedActions," +
							"RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/PersonOwner";
					}
					break;

				case "RiskIssues":
					sPath = "/RiskIssueSet";
					sSelectedTable = "riskIssuesHtmlTable";
					this._oViewModel.setProperty("/sTextObject", "");
					sExpand =
						"RiskOwner,RiskManagers,Shares,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,ShowOnRadarChart,AccessCount";
					break;

				case "RiskIssueActions":
					sPath = "/RiskIssueSet";
					sSelectedTable = "riskIssueActionsHtmlTable";
					this._oViewModel.setProperty("/sTextObject", "Action");
					sExpand =
						"RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,ShowOnRadarChart,AccessCount";
					break;

				case "RiskIssueAssurance":
					sPath = "/RiskIssueSet";
					sSelectedTable = "riskIssueAssuHtmlTable";
					this._oViewModel.setProperty("/sTextObject", "Assurance");
					sExpand =
						"RelatedActivities,RelatedActivities/ObjLinkToActivity,ShowOnRadarChart,AccessCount";
					break;

				case "Activities":
					sPath = "/ActivitySet";
					sSelectedTable = "assuranceActivitiesHtmlTable";
					this._oViewModel.setProperty("/sTextObject", "Activities");
					sExpand =
						this._oViewModel.getProperty("/sExpand");
					break;

				case "Findings":
					sPath = "/FindingSet";
					sSelectedTable = "assuranceFindingsHtmlTable";
					this._oViewModel.setProperty("/sTextObject", "Findings");
					sExpand =
						this._oViewModel.getProperty("/sExpand");
					break;

				case "Actions":
					sPath = "/ActionSet";
					sSelectedTable = this._oViewModel.getProperty("/sSelectedTab") === "Assurance" ? "assuranceActionsHtmlTable" : "actionsHtmlTable";
					this._oViewModel.setProperty("/sTextObject", "Actions");
					sExpand =
						this._oViewModel.getProperty("/sExpand");
					break;

				case "Relations":
					sPath = "/ActivitySet";
					sSelectedTable = "assuranceRelationsHtmlTable";
					this._oViewModel.setProperty("/sTextObject", "Relations");
					sExpand =
						this._oViewModel.getProperty("/sExpand");
					break;
				case "TaskRiskActions":
					sPath = "/RiskTrmSet";
					sSelectedTable = "taskRiskActionsHtmlTable";
					this._oViewModel.setProperty("/sTextObject", "Actions");
					sExpand =
						"RiskManagers,RiskOwner,RiskFactorTypes,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,ShowOnMatrixChart";
					break;
				case "TaskRiskManagement":
					sPath = "/RiskTrmSet";
					sSelectedTable = "trmHtmlTable";
					this._oViewModel.setProperty("/sTextObject", "Management");
					sExpand =
						"RiskManagers,RiskOwner,RiskFactorTypes,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,ShowOnMatrixChart";
					break;
			}


			oView.setBusy(true);

			if (sSelectedSubTab !== "Perspectives" && sSelectedSubTab !== "StrategicPillars") {
				//submit all fetches in one batch request
				oModel.submitChanges({
					groupId: sGroupID,
					success: async function() {
						this.fetchTextObjects({
							sODataSet: sPath,
							sExpands: sExpand,
							oFilter: this._oViewModel.getProperty("/oFilter"),
							sSorter: this._oViewModel.getProperty("/sSorter"),
							sGroupID: sGroupID,
							sTableId: sSelectedTable
						});
						await this.postFetchWorkOnTextObjects();
						this.whenAllLoaded(oModel).then(oView.setBusy.bind(oView, false, undefined));
					}.bind(this),
					error: function() {
						oView.setBusy(false);
						//TODO what to do in error case?
					}
				});
			} else {
				this.fetchMISSolutions(sGroupID);
				let fnFormatOdata = function(vData) {
					if (vData && vData.results && Array.isArray(vData.results)) {
						return vData.results.map(fnFormatOdata);
					} else if (vData && typeof vData === "object") {
						Object.keys(vData).forEach(function(sKey) {
							vData[sKey] = fnFormatOdata(vData[sKey]);
						});
					}
					return vData;
				};

				let sPath = "/A2ASet" + "(OrgID='" + this._oViewModel.getProperty("/sOrgUnit") + "',PeriodID='" + this._oViewModel.getProperty(
					"/sPeriodId") + "')";
				this.getView().getModel().read(sPath, {
					urlParameters: {
						"$expand": this._oViewModel.getProperty("/sExpand")
					},
					success: function(mData) {
						this._oViewModel.setProperty("/oOrgUnit", fnFormatOdata(mData));
						oView.setBusy(false);
						//console.log(this._oViewModel.getProperty("/oOrgUnit"));
					}.bind(this),
					error: function() {
						oView.setBusy(false);
						//TODO what to do in error case?
					}
				});

			}
		},

		getDefaultBindingInfo: function(mParams) {
			return {
				path: mParams.sODataSet,
				parameters: {
					expand: mParams.sExpands
				}
			};
		},

		fetchTextObjects: function(mParams) {
			let aSorter = [];
			for (let i = 0; i < mParams.sSorter.length; ++i) {
				aSorter.push(new sap.ui.model.Sorter(mParams.sSorter[i].sPath, mParams.sSorter[i].bDescending ? true : false));
			}

			const mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(mParams));
			mBindingInfo.filters = mParams.oFilter;
			mBindingInfo.length = 99999;
			let oTable = this.byId(mParams.sTableId);
			oTable.bindItems(mBindingInfo);
			oTable.getBinding("items").sort(aSorter);

		},

		fetchPeriod: function(sViewModelPath, sGroupID) {
			let oModel = this.getView().getModel();
			let sPath = "/PeriodVHSet(MISSolutionID='" + this._sMISSolutionID + "',PeriodID='" + this._sPeriodID + "')";
			oModel.read(sPath, {
				groupId: sGroupID,
				success: function(oData) {
					this._oViewModel.setProperty(sViewModelPath, oData.PeriodName);
				}.bind(this),
				error: function() {
					// this._setViewBusy(false);
				}
			});
		},

		postFetchWorkOnTextObjects: function() {


			let sSeq = 0;
			for (let i in this._oPrintCriterias) {
				if (this._oPrintCriterias[i] === true) {
					sSeq++;
					this._oViewModel.setProperty("/oPrintCriterias/" + i + "Seq", sSeq);
				}
			}
			this._oViewModel.setProperty("/oPrintCriterias/RiskListSeq", sSeq + 1);
		},

		whenAllLoaded: function(oModel) {
			return new Promise(function(fnResolve, fnReject) {
				let fnAllLoaded = function() {
					if (!oModel.hasPendingRequests()) {
						fnResolve();
					} else {
						window.setTimeout(fnAllLoaded, 500);
					}
				};
				window.setTimeout(fnAllLoaded, 0);
			});
		},

		_formatterSharedTextObjectIndicator: function(sOrgUnitID, sOrgName, sSharedOrgID) {
			//INFO sharedOrgID is only used so that we have one element in the binding that always changes
			//INFO and triggers an update of the binding
			return this._formatters.sharedText(this._sOrgID, sOrgUnitID, sOrgName);
		},

		_formatRiskFactorTypes: function(aRiskFactorType) {
			return this._formatters.riskFactorTypeToText(this.getModel(), aRiskFactorType);
		},

		_formatTrmRiskManagersTooltip: function(aPerson) {
			if (Array.isArray(aPerson)) {
				return this._formatter.multiplePeople(this.getModel(), aPerson);
			}
		},
		_formatterTRMImpact: function(sValue) {
			if (sValue && sValue != "") {
				return ["", "Low", "Medium", "High"][parseInt(sValue)];
			}
		},

		_formatterTRMDownImpact: function(sValue) {
			if (sValue) {
				return ["", "Very Low", "Low", "Medium", "High", "Very High"][parseInt(sValue)];
			}
		},

		// for risk response
		setEffectivenessIconColor: function(sEffectivenessID) {
			let color = "";
			switch (sEffectivenessID) {
				case "1":
					color = "#4BB87C";
					break;
				case "2":
					color = "#F6DD63";
					break;
				case "3":
					color = "#F79646";
					break;
				case "4":
					color = "#FF1C00";
					break;
			}

			return color || "#f0f8ff";
		}


	});
}, true);