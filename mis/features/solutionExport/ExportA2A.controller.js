sap.ui.define([
		"mis/features/solutionExport/ExportBaseController",
		"mis/common/constants/constants",
		"mis/common/types/RiskNumber",
		"sap/ui/model/Filter",
		"sap/ui/model/FilterOperator",
		"sap/ui/model/json/JSONModel",
		"mis/common/textObject/formatter"
	], function(ExportBaseController, constants, RiskNumber, Filter, FilterOperator, JSONModel, formatter, AppUtil) {
		"use strict";

		return ExportBaseController.extend("mis.features.solutionExport.ExportA2A", {

			_formatter: formatter,

			diagramAggregation: "items",

			onInit: function() {
				ExportBaseController.prototype.onInit.apply(this);

				this._aTextObjectIds = this.mExportData.textObjectIDs || [];
				this._oPrintCriterias = this.mExportData.printCriteria || {};

				this._oViewModel = new JSONModel({
					oOrgUnit: {
						"Perspectives": {},
						"StrategicPillars": {}
					},
					aStrategicObjectives: [], //1. array of strat obj - directly from service
					aIndicatorVariants: [], //array of IVs - directly from service
					aIndicatorPeriodVariants: [], //array of PIVs - directly from service
					aRisks: [], //4. array of risks - directly from service
					aRiskIssues: [], //5. array of risk issues - directly from service
					aRiskTrm: [], //5. array of risk issues - directly from service
					aActions: [], //6. array of actions - directly from service
					aActivities: [], // 7. array of activities - directly from service
					aFindings: [], // 8. array of findings - directly from service
					aCompAssurance: [], // 9 . array of activities - directly fro service

					aIndicators: [], //IVs or PIVs  with reporttype "indicator"
					aPerspectiveWithIndicators: [], //2. array of IVs or PIVs  with reporttype "indicator" GROUPED BY perspective

					iOverviewTocNumber: 0,
					iStrategicPillarTocNumber: 0,
					iStratObjectivesTocNumber: 0,
					iIndicatorsTocNumber: 0,
					iRisksTocNumber: 0,
					iRiskIssuesTocNumber: 0,
					iRiskTrmTocNumber: 0,
					iActionsTocNumber: 0,
					iActivitiesTocNumber: 0,
					iFindingsTocNumber: 0,
					iCompAssuranceTocNumber: 0,

					bStratObjectivesTocVisible: false,
					bIndicatorsTocVisible: false,
					bRisksTocVisible: false,
					bRiskIssuesTocVisible: false,
					bRiskTrmTocVisible: false,
					bActionsTocVisible: false,
					bActivitiesTocVisible: false,
					bFindingsTocVisible: false,
					bCompAssuranceTocVisible: false,

					oPrintCriterias: this._oPrintCriterias,

					sPeriod: "",
					sPeriodID: "",
					sCurrentSolution: this._sMISSolutionID,
					sRiskSetting: this.mExportData.riskSetting || '',
					dateNow: new Date()
				});

				this.getView().setModel(this._oViewModel, "viewModel");
			},

			readyToFetch: function() {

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
							sRiskCategoryMonetary: false
						});
						this.bindRiskMap({
							sControlID: "riskMapChartMonetary",
							sDiagramAggregation: "items",
							path: "/RiskSet",
							expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
							sMISSolutionID: this._sMISSolutionID,
							sPeriodID: this._sPeriodID,
							sOrgID: this._sOrgID,
							sRiskCategoryMonetary: true
						});
						/*this.byId("riskMapChart").setVisible(false);
						this.byId("riskMapChartNonMon").setVisible(true);
						this.byId("riskMapChartMonetary").setVisible(true);*/
					} else if (this._oViewModel.getProperty("/sRiskSetting") === "1" || this._sMISSolutionID === 'PR') {
						this.bindRiskMap({
							sControlID: "riskMapChart",
							sDiagramAggregation: "items",
							path: "/RiskSet",
							expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
							sMISSolutionID: this._sMISSolutionID,
							sPeriodID: this._sPeriodID,
							sOrgID: this._sOrgID
						});
						//this.byId("riskMapChartNonMon").setVisible(false);
						//this.byId("riskMapChartMonetary").setVisible(false);
					}
				} else {
					this.byId("riskMapChart").setVisible(false);
					this.byId("riskMapChartNonMon").setVisible(false);
					this.byId("riskMapChartMonetary").setVisible(false);
				}

				if (this._oPrintCriterias.IncludeRiskSSU === true) {
					this.bindRiskSSUChart({
						sControlID: "riskSSUChart",
						sDiagramAggregation: "SSUitems",
						path: "/RiskSet",
						expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnMatrixChart",
						sMISSolutionID: this._sMISSolutionID,
						sPeriodID: this._sPeriodID,
						sOrgID: this._sOrgID
					});
				} else {
					this.byId("riskSSUChart").setVisible(false);
				}

				if (this._oPrintCriterias.IncludeRiskBI === true) {
					this.bindRiskBIChart({
						sControlID: "riskBIChart",
						sDiagramAggregation: "SSUitems",
						path: "/RiskSet",
						expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnMatrixChart",
						sMISSolutionID: this._sMISSolutionID,
						sPeriodID: this._sPeriodID,
						sOrgID: this._sOrgID
					});
				} else {
					this.byId("riskBIChart").setVisible(false);
				}


				if (this._oPrintCriterias.IncludeRiskIssueRadar === true) {
					this.byId("riskIssueRadarChart").setVisible(true);
					this.bindRiskIssueRadarChart({
						sControlID: "riskIssueRadarChart",
						sDiagramAggregation: "bubbles",
						path: "/RiskIssueSet",
						expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
						sMISSolutionID: this._sMISSolutionID,
						sPeriodID: this._sPeriodID,
						sOrgID: this._sOrgID
					});
				} else {
					this.byId("riskIssueRadarChart").setVisible(false);
				}

				// add trm
				if (this._oPrintCriterias.IncludeRiskTrm === true) {
					this.byId("riskTRMChart").setVisible(true);
					this.bindRiskTrmChart({
						sControlID: "riskTRMChart",
						sDiagramAggregation: "TRMitems",
						path: "/RiskTrmSet",
						expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnMatrixChart",
						sMISSolutionID: this._sMISSolutionID,
						sPeriodID: this._sPeriodID,
						sOrgID: this._sOrgID
					});
				} else {
					this.byId("riskTRMChart").setVisible(false);
				}
				let oModel = this.getView().getModel();
				let sGroupID = "exportA2AGroup";
				let aDeferredGroups = oModel.getDeferredGroups();
				aDeferredGroups.push(sGroupID);
				oModel.setDeferredGroups(aDeferredGroups);

				this.fetchMISSolutions(sGroupID);

				this._oViewModel.setProperty("/sPeriodID", this._sPeriodID);
				this.fetchPeriod("/sPeriod", sGroupID);
				let sOverview = "";

				if (this._oViewModel.getProperty("/oPrintCriterias/IncludeOverview")) {
					sOverview = constants.ROUTING_ROUTE_NAMES.PERSPECTIVE;
					this.fetchOrgUnit({
						sMISSolutionID: this._sMISSolutionID,
						sPeriodID: this._sPeriodID,
						sOrgID: this._sOrgID,
						sGroupID: sGroupID,
						sOverview: sOverview
					});
				}

				if (this._oViewModel.getProperty("/oPrintCriterias/IncludeStrategicPillar")) {
					sOverview = constants.ROUTING_ROUTE_NAMES.STRATEGIC_PILLAR;
					this.fetchOrgUnit({
						sMISSolutionID: this._sMISSolutionID,
						sPeriodID: this._sPeriodID,
						sOrgID: this._sOrgID,
						sGroupID: sGroupID,
						sOverview: sOverview
					});
				}

				if (!this._oViewModel.getProperty("/oPrintCriterias/IncludeStrategicPillar") && !this._oViewModel.getProperty("/oPrintCriterias/IncludeOverview")) {

					this.fetchOrgUnit({
						sMISSolutionID: this._sMISSolutionID,
						sPeriodID: this._sPeriodID,
						sOrgID: this._sOrgID,
						sGroupID: sGroupID,
						sOverview: sOverview
					});
				}
				this.fetchTextObjects({
					aTextObjectIDs: this._aTextObjectIds,
					sGroupID: sGroupID,
					sObjectType: constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE,
					sExpands: undefined,
					sViewModelPath: "/aStrategicObjectives",
					sODataSet: "/StrategicObjectiveSet"
				});


				this.fetchTextObjects({
					aTextObjectIDs: this._aTextObjectIds,
					sGroupID: sGroupID,
					sObjectType: constants.TEXT_OBJECT_TYPES.ACTION,
					sExpands: this._oPrintCriterias.IncludeTasks4Action ?
						"PersonResponsibles,Tasks,Tasks/Responsibles" : "PersonResponsibles",
					sViewModelPath: "/aActions",
					sODataSet: "/ActionSet",
					sSharedOrgID: this._sOrgID
				});
				this.fetchTextObjects({
					aTextObjectIDs: this._aTextObjectIds,
					sGroupID: sGroupID,
					sObjectType: constants.TEXT_OBJECT_TYPES.RISK,
					sExpands: "RelatedActions,RelatedActions/ObjLinkToAction,RiskFactorTypes",
					sViewModelPath: "/aRisks",
					sODataSet: "/RiskSet",
					sSharedOrgID: this._sOrgID
				});
				this.fetchTextObjects({
					aTextObjectIDs: this._aTextObjectIds,
					sGroupID: sGroupID,
					sObjectType: constants.TEXT_OBJECT_TYPES.RISKISSUE,
					sExpands: "RelatedActions,RelatedActions/ObjLinkToAction",
					sViewModelPath: "/aRiskIssues",
					sODataSet: "/RiskIssueSet",
					sSharedOrgID: this._sOrgID
				});
				// add trm
				this.fetchTextObjects({
					aTextObjectIDs: this._aTextObjectIds,
					sGroupID: sGroupID,
					sObjectType: constants.TEXT_OBJECT_TYPES.TRMRISK,
					sExpands: "RelatedActions,RelatedActions/ObjLinkToAction",
					sViewModelPath: "/aRiskTrm",
					sODataSet: "/RiskTrmSet",
					sSharedOrgID: this._sOrgID
				});
				this.fetchTextObjects({
					aTextObjectIDs: this._aTextObjectIds,
					sGroupID: sGroupID,
					sObjectType: constants.TEXT_OBJECT_TYPES.INDICATOR,
					sExpands: undefined,
					sViewModelPath: "/aIndicatorVariants",
					sODataSet: "/IndicatorVariantSet",
					sSharedOrgID: this._sOrgID,
					bSeparateMonitoringReports: true
				});
				this.fetchTextObjects({
					aTextObjectIDs: this._aTextObjectIds,
					sGroupID: sGroupID,
					sObjectType: constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR,
					sExpands: (this._oPrintCriterias.IncludeComment4Indicator || this._oPrintCriterias
						.IncludeComment4MonitoringReport) ? "Comments" : undefined,
					sViewModelPath: "/aIndicatorPeriodVariants",
					sODataSet: "/IndicatorPeriodVariantSet",
					sSharedOrgID: this._sOrgID,
					bSeparateMonitoringReports: true
				});

				this.fetchTextObjects({
					aTextObjectIDs: this._aTextObjectIds,
					sGroupID: sGroupID,
					sObjectType: constants.TEXT_OBJECT_TYPES.ACTIVITY,
					sExpands: "PersonResponsible,Contributors,RelatedFindings,RelatedFindings/ObjLinkToFinding/PersonResponsibles,ProcessAreas,FunctionAreas,RiskCategories,ExternalAssuranceProviders,PersonOwner,OrgUnits,OrgUnitsReported,ActivityPlantID",
					sViewModelPath: "/aActivities",
					sODataSet: "/ActivitySet",
					sSharedOrgID: this._sOrgID
				});

				this.fetchTextObjects({
					aTextObjectIDs: this._aTextObjectIds,
					sGroupID: sGroupID,
					sObjectType: constants.TEXT_OBJECT_TYPES.FINDING,
					sExpands: "PersonResponsibles,RelatedActions,RelatedActions/ObjLinkToAction/PersonResponsibles,ProcessAreas,FunctionAreas,RiskCategories,PerformanceStandard",
					sViewModelPath: "/aFindings",
					sODataSet: "/FindingSet",
					sSharedOrgID: this._sOrgID
				});

				this.fetchTextObjects({
					aTextObjectIDs: this._aTextObjectIds,
					sGroupID: sGroupID,
					sObjectType: constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT,
					sExpands: "PersonResponsible,Contributors,RelatedFindings,RelatedFindings/ObjLinkToFinding,RelatedFindings/ObjLinkToFinding/PersonResponsibles," +
						"RelatedFindings/ObjLinkToFinding/ProcessAreas,RelatedFindings/ObjLinkToFinding/FunctionAreas,RelatedFindings/ObjLinkToFinding/RiskCategories," +
						"RelatedFindings/ObjLinkToFinding/RelatedActions/ObjLinkToAction," +
						"RelatedFindings/ObjLinkToFinding/RelatedActions/ObjLinkToAction/PersonResponsibles,RelatedFindings/ObjLinkToFinding/RelatedActions/ObjLinkToAction/Tasks," +
						"RelatedFindings/ObjLinkToFinding/RelatedActions/ObjLinkToAction/Tasks/Responsibles," +
						"RelatedRisks/ObjLinkToRisk,ProcessAreas,FunctionAreas,RiskCategories,ExternalAssuranceProviders,PersonOwner,OrgUnits,OrgUnitsReported,ActivityPlantID",
					sViewModelPath: "/aCompAssurance",
					sODataSet: "/ActivitySet",
					sSharedOrgID: this._sOrgID
				});


				this.getView().setBusy(true);
				//submit all fetches in one batch request
				oModel.submitChanges({
					groupId: sGroupID,
					success: function(oData) {
						this.postFetchWorkOnTextObjects();

						this.getView().setBusy(false);
					}.bind(this),
					error: function() {
						//TODO what to do in error case?
					}
				});
			},

			fetchOrgUnit: function(mParams) {
				let sSet, sExpands;
				switch (mParams.sMISSolutionID) {
					case "A2A":
						sSet = "A2ASet";
						if (mParams.sOverview !== constants.ROUTING_ROUTE_NAMES.STRATEGIC_PILLAR) {
							sExpands =
								"Breadcrumbs,SingleFavorite,AccessCount," +
								"PrincipleObjectives/Perspectives/StrategicObjectives," +
								"PrincipleObjectives/Perspectives/RisksRiskIssues," +
								"PrincipleObjectives/Perspectives/RisksRiskIssues/RelatedActions," +
								"PrincipleObjectives/Perspectives/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
								"PrincipleObjectives/Perspectives/Actions,PrincipleObjectives/Perspectives/Actions/PersonResponsible,";
							if (mParams.sPeriodID === constants.PERIODS.FUTURE_ID) {
								sExpands += "PrincipleObjectives/Perspectives/Indicators";
							} else {
								sExpands += "PrincipleObjectives/Perspectives/PeriodIndicators";
							}
						} else if (mParams.sOverview === constants.ROUTING_ROUTE_NAMES.STRATEGIC_PILLAR) {
							sExpands = "Breadcrumbs,SingleFavorite,AccessCount," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/StrategicObjectives," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/StrategicObjectives," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/StrategicObjectives," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/StrategicObjectives," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/RisksRiskIssues," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/RisksRiskIssues," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/RisksRiskIssues," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/RisksRiskIssues," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/RisksRiskIssues/RelatedActions," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/RisksRiskIssues/RelatedActions," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/RisksRiskIssues/RelatedActions," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/RisksRiskIssues/RelatedActions," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Actions," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Actions," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Actions," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Actions," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Actions/PersonResponsibles," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Actions/PersonResponsibles," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Actions/PersonResponsibles," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Actions/PersonResponsibles," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Activities," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Activities," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Activities," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Activities," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Activities/RelatedFindings," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Activities/RelatedFindings," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Activities/RelatedFindings," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Activities/RelatedFindings," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Activities/RelatedFindings/ObjLinkToFinding," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Activities/RelatedFindings/ObjLinkToFinding," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Activities/RelatedFindings/ObjLinkToFinding," +
								"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Activities/RelatedFindings/ObjLinkToFinding";

							if (mParams.sPeriodID !== constants.PERIODS.FUTURE_ID) {
								sExpands += "," + "PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/PeriodIndicators," +
									"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/PeriodIndicators," +
									"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/PeriodIndicators," +
									"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/PeriodIndicators";
							} else {
								sExpands += "," + "PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Indicators," +
									"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Indicators," +
									"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Indicators," +
									"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Indicators";
							}
						}
						break;

					case "PR":
					case "WR":
					default:
						// Not supported
						return;
				}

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

				let sPath = "/" + sSet + "(OrgID='" + mParams.sOrgID + "',PeriodID='" + mParams.sPeriodID + "')";
				this.getView().getModel().read(sPath, {
					groupId: mParams.sGroupID,
					urlParameters: {
						"$expand": sExpands
					},
					success: function(mData) {
						this._oViewModel.setProperty("/oOrgUnit/" + mParams.sOverview, fnFormatOdata(mData));
					}.bind(this)
				});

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
				//group indicators and monitoring reports by perspective
				this.groupIndicatorsByPerspective(this._oViewModel.getProperty("/aIndicators"),
					"/aPerspectiveWithIndicators");

				let iTopLevelNumber = 1;
				if (this._oPrintCriterias.IncludeOverview) {
					this._oViewModel.setProperty("/iOverviewTocNumber", iTopLevelNumber);
					iTopLevelNumber++;
				}

				if (this._oPrintCriterias.IncludeStrategicPillar) {
					this._oViewModel.setProperty("/iStrategicPillarTocNumber", iTopLevelNumber);
					iTopLevelNumber++;
				}

				iTopLevelNumber = this.numberTextObjects("/aStrategicObjectives", "/iStratObjectivesTocNumber",
					"/bStratObjectivesTocVisible",
					iTopLevelNumber);
				iTopLevelNumber = this.numberTextObjects("/aPerspectiveWithIndicators", "/iIndicatorsTocNumber",
					"/bIndicatorsTocVisible",
					iTopLevelNumber);

				iTopLevelNumber = this.numberTextObjects("/aRisks", "/iRisksTocNumber", "/bRisksTocVisible",
					iTopLevelNumber, this._oPrintCriterias
					.IncludeRiskMap || this._oPrintCriterias.IncludeRiskSSU);
				iTopLevelNumber = this.numberTextObjects("/aRiskIssues", "/iRiskIssuesTocNumber", "/bRiskIssuesTocVisible",
					iTopLevelNumber, this._oPrintCriterias
					.IncludeRiskIssueRadar);
				iTopLevelNumber = this.numberTextObjects("/aRiskTrm", "/iRiskTrmTocNumber", "/bRiskTrmTocVisible",
					iTopLevelNumber, this._oPrintCriterias
					.IncludeRiskTrm);

				iTopLevelNumber = this.numberTextObjects("/aActions", "/iActionsTocNumber", "/bActionsTocVisible",
					iTopLevelNumber);

				iTopLevelNumber = this.numberTextObjects("/aActivities", "/iActivitiesTocNumber", "/bActivitiesTocVisible",
					iTopLevelNumber);

				iTopLevelNumber = this.numberTextObjects("/aFindings", "/iFindingsTocNumber", "/bFindingsTocVisible",
					iTopLevelNumber);

				iTopLevelNumber = this.numberTextObjects("/aCompAssurance", "/iCompAssuranceTocNumber", "/bCompAssuranceTocVisible",
					iTopLevelNumber);

				this._oViewModel.refresh();
			},

			numberTextObjects: function(sViewModelDataPath, sViewModelTocNumberPath, sViewModelTocVisiblePath, iTopLevelNumber,
				bAlwaysDisplay) {
				let aTextObjects = this._oViewModel.getProperty(sViewModelDataPath);

				if (aTextObjects.length <= 0 && !bAlwaysDisplay) {
					this._oViewModel.setProperty(sViewModelTocVisiblePath, false);
					return iTopLevelNumber;
				}

				//textObject or Perspective - Level 2
				for (let i = 0; i < aTextObjects.length; i++) {

					if (sViewModelDataPath === "/aCompAssurance") {
						if (Array.isArray(aTextObjects[i].RelatedFindings.results)) {
							for (let j = 0; j < aTextObjects[i].RelatedFindings.results.length; j++) {
								let oFinding = aTextObjects[i].RelatedFindings.results[j].ObjLinkToFinding;
								oFinding.TocNumber = j + 1;
								if (Array.isArray(oFinding.RelatedActions.results)) {
									for (var k = 0; k < oFinding.RelatedActions.results.length; k++) {
										let oAction = oFinding.RelatedActions.results[k].ObjLinkToAction;
										oAction.TocNumber = k + 1;
										oAction.TofNumber = oFinding.TocNumber;

										if (Array.isArray(oAction.Tasks.results)) {
											for (var h = 0; h < oAction.Tasks.results.length; h++) {
												let oTask = oAction.Tasks.results[h];
												oTask.TocNumber = h + 1;
												oTask.ToaNumber = oAction.TocNumber;
											}
										}
									}
								}
							}
						}
					} else {
						aTextObjects[i].TocNumber = "" + iTopLevelNumber + "." + (i + 1);

						//Indicators of Perspectives - Level 3
						if (Array.isArray(aTextObjects[i].Indicators)) {
							for (let j = 0; j < aTextObjects[i].Indicators.length; j++) {
								let oIndicator = aTextObjects[i].Indicators[j];
								oIndicator.TocNumber = "" + iTopLevelNumber + "." + (i + 1) + "." + (j + 1);

								//Comments of Indicators - Level4
								if (oIndicator && oIndicator.Comments && Array.isArray(oIndicator.Comments.results)) {
									/* eslint-disable max-depth */
									for (let k = 0; k < oIndicator.Comments.results.length; k++) {
										oIndicator.Comments.results[k].TocNumber = "" + iTopLevelNumber + "." + (i + 1) + "." +
											(j + 1) + "." + (k + 1);
									}
									/* eslint-enable max-depth */
								}

							}
						}

						//ActionTasks - Level 3
						if (aTextObjects[i] && aTextObjects[i].Tasks && Array.isArray(aTextObjects[i].Tasks.results)) {
							for (let j = 0; j < aTextObjects[i].Tasks.results.length; j++) {
								aTextObjects[i].Tasks.results[j].TocNumber = "" + iTopLevelNumber + "." + (i + 1) + "." + (j +
									1);
							}
						}

						//Activity Related Finding - Level 3
						if (aTextObjects[i] && aTextObjects[i].RelatedFindings && Array.isArray(aTextObjects[i].RelatedFindings.results)) {
							for (let j = 0; j < aTextObjects[i].RelatedFindings.results.length; j++) {
								aTextObjects[i].RelatedFindings.results[j].ObjLinkToFinding.TocNumber = "" + iTopLevelNumber + "." + (i + 1) + "." + (j +
									1);
							}
						}

						//Finding Related Action - Level 3
						if (aTextObjects[i] && aTextObjects[i].RelatedActions && Array.isArray(aTextObjects[i].RelatedActions.results)) {
							for (let j = 0; j < aTextObjects[i].RelatedActions.results.length; j++) {
								aTextObjects[i].RelatedActions.results[j].ObjLinkToAction.TocNumber = "" + iTopLevelNumber + "." + (i + 1) + "." + (j + 1);
							}
						}

						//RiskIssue and Risk Related actions - Level 3
						// just add a single subchapter like 5.5.1 for all relate actions
						if (sViewModelDataPath === "/aRisks" /*RiskIssue*/ || sViewModelDataPath === "/aRiskIssues" || sViewModelDataPath ===
							"/aRiskTrm" /*Risk*/ ) {
							if (aTextObjects[i] && aTextObjects[i].RelatedActions && Array.isArray(aTextObjects[i]
									.RelatedActions.results) && aTextObjects[i]
								.RelatedActions.results.length > 0) {
								aTextObjects[i].RelatedActions.TocNumber = "" + iTopLevelNumber + "." + (i + 1) + ".1";
							}
						}

					}
				}

				this._oViewModel.setProperty(sViewModelDataPath, aTextObjects);
				this._oViewModel.setProperty(sViewModelTocNumberPath,
					iTopLevelNumber);
				this._oViewModel.setProperty(sViewModelTocVisiblePath, true);

				return iTopLevelNumber + 1;
			},


			/*
			converts an array or indicators into an array of perspective objects. each perspective object ChartOptionSet
			an array of indicators.
			 */
			groupIndicatorsByPerspective: function(aIndicators, sViewModelTargetPath) {
				let oPerspectiveWithIndicators = aIndicators.reduce(function(oRet, oCurrentValue) {
					oRet[oCurrentValue.Perspective] = oRet[oCurrentValue.Perspective] || [];
					oRet[oCurrentValue.Perspective].push(oCurrentValue);
					return oRet;
				}, Object.create(null));

				let aPerspectiveWithIndicators = [];
				for (let sPerspective in oPerspectiveWithIndicators) {
					let oPerspective = {
						Perspective: sPerspective, //name of the perspective
						Indicators: oPerspectiveWithIndicators[
							sPerspective] //array of indicators belonging to this perspective
					};
					aPerspectiveWithIndicators.push(oPerspective);
				}

				this._oViewModel.setProperty(sViewModelTargetPath, aPerspectiveWithIndicators);
			},

			fetchTextObjects: function(mParams) {
				let aTextObjectIDs = mParams.aTextObjectIDs.filter(function(oTextObject) {
					return oTextObject.ObjectType === mParams.sObjectType;
				});

				let oModel = this.getView().getModel();
				let mUrlParameters = mParams.sExpands ? {
					"$expand": mParams.sExpands
				} : {};

				for (let i = 0; i < aTextObjectIDs.length; i++) {
					let oKey = { //TODO does this have to be configurable?
						"MISSolutionID": this._sMISSolutionID,
						"ID": aTextObjectIDs[i].ID,
						"PeriodID": this._sPeriodID
					};

					if (mParams.sSharedOrgID) {
						//some objects need the sharedOrgID
						oKey.SharedOrgID = mParams.sSharedOrgID;
					}

					let sPath = oModel.createKey(mParams.sODataSet, oKey);
					oModel.read(sPath, {
						groupId: mParams.sGroupID,
						urlParameters: mUrlParameters,
						success: function(oData) {
							let aTextobjectsInPath = this._oViewModel.getProperty(mParams.sViewModelPath);
							aTextobjectsInPath.push(oData);

							// Drilldown and Forecast are never published and will not be exported
							if (
								mParams.sObjectType === constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR &&
								(oData.PublishingMode === "2" || oData.PublishingStatus ===
									"Published") // Only published indicators
							) {
								oData.IndicatorHtmlURL = this.urlSelectorFormatter(
									oData.GeneratingMethod, oData.ReportResultURL, oData
									.MainExternalReferenceURL
								);
							}

							this._oViewModel.setProperty(mParams.sViewModelPath, aTextobjectsInPath);

							if (mParams.sObjectType === constants.TEXT_OBJECT_TYPES.INDICATOR ||
								mParams.sObjectType === constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR) {
								let aIndicators = this._oViewModel.getProperty("/aIndicators");
								aIndicators.push(oData);
								this._oViewModel.setProperty("/aIndicators", aIndicators);
							}

						}.bind(this),
						error: function() {
							// this._setViewBusy(false);
						}
					});
				}
			},

			formatterTRMUpsideX: function(oMatrixChart) {
				if (oMatrixChart !== undefined || oMatrixChart !== null) {
					let iUpsideX = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideX");
					return iUpsideX;
				} else {
					return "";
				}
			},

			formatterTRMUpsideY: function(oMatrixChart) {
				if (oMatrixChart !== undefined || oMatrixChart !== null) {
					let iUpsideY = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideY");
					return iUpsideY;
				} else {
					return "";
				}
			},

			formatterTRMDownsideX: function(oMatrixChart) {
				if (oMatrixChart !== undefined || oMatrixChart !== null) {
					let iDownsideX = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/DownsideX");
					return iDownsideX;
				} else {
					return "";
				}
			},

			formatterTRMDownsideY: function(oMatrixChart) {
				if (oMatrixChart !== undefined || oMatrixChart !== null) {
					let iDownsideY = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/DownsideY");
					return iDownsideY;
				} else {
					return "";
				}
			},

			_formatterMultiplePeople: function(aPerson) {
				if (aPerson && !Array.isArray(aPerson)) {
					return this._formatter.multiplePeople(this.getModel(), aPerson.results);
				} else {
					return this._formatter.multiplePeople(this.getModel(), aPerson);
				}
			},

			_formatA2ATitle: function(sTitle, sPeriod) {
				return sTitle + " " + sPeriod;
			},

			_formatRelatedRisksSubject: function(aRelatedRisks) {
				aRelatedRisks = aRelatedRisks.map((aRelatedRisks) => aRelatedRisks.ObjLinkToRisk);
				return this._formatter.multipleObjects(this.getModel(), "Subject", aRelatedRisks);
			},

			_formatPerfStandard: function(aPerfStd) {
				return this._formatter.multipleObjects(this.getModel(), "PerfStandardID", aPerfStd);
			},

			_formatterOrgUnits: function(aOrgUnits) {
				return this._formatter.multipleObjects(this.getModel(), "OrgNameShort", aOrgUnits);
			},

			_formatRiskFactorTypes: function(aRiskFactorType) {
				if (aRiskFactorType && !Array.isArray(aRiskFactorType)) {
					return this._formatter.riskFactorTypeToText(this.getModel(), aRiskFactorType.results);
				} else {
					return this._formatter.riskFactorTypeToText(this.getModel(), aRiskFactorType);
				}
			},
		});
	},
	true);