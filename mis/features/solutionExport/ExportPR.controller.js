sap.ui.define([
	"mis/features/solutionExport/ExportBaseController",
	"mis/common/constants/constants",
	"mis/common/types/RiskNumber",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/json/JSONModel"
], function(ExportBaseController, constants, RiskNumber, Filter, FilterOperator, JSONModel) {
	"use strict";

	return ExportBaseController.extend("mis.features.solutionExport.ExportPR", {

		diagramAggregation: "items",

		onInit: function() {
			ExportBaseController.prototype.onInit.apply(this);

			this._aTextObjectIds = this.mExportData.textObjectIDs || [];
			this._oPrintCriterias = this.mExportData.printCriteria || {};

			this._oViewModel = new JSONModel({
				aComments: [], //array of Comments - directly from service
				aIndicatorVariants: [], //array of IVs - directly from service
				aIndicatorPeriodVariants: [], //array of PIVs - directly from service
				aRisks: [], //array of risks - directly from service
				aActions: [], //array of actions - directly from service

				aIndicators: [], //IVs or PIVs  with reporttype "indicator"
				aPerspectiveWithIndicators: [], // array of IVs or PIVs  with reporttype "indicator" GROUPED BY perspective

				aIndicatorOverview: [], //all indicators if option "IncludeIndicatorOverview" is true

				iCommentsTocNumber: 0,
				iIndicatorsTocNumber: 0,
				iRisksTocNumber: 0,
				iActionsTocNumber: 0,

				bCommentsTocVisible: false,
				bIndicatorsTocVisible: false,
				bRisksTocVisible: false,
				bActionsTocVisible: false,

				oPrintCriterias: this._oPrintCriterias,

				sPeriod: "",
				sCurrentSolution: this._sMISSolutionID,
				dateNow: new Date()
			});

			this.getView().setModel(this._oViewModel, "viewModel");
		},

		readyToFetch: function() {

			if (this._oPrintCriterias.IncludeRiskMap === true) {
				this.bindRiskMap({
					sControlID: "riskMapChart",
					sDiagramAggregation: "items",
					path: "/RiskSet",
					expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
					sMISSolutionID: this._sMISSolutionID,
					sPeriodID: this._sPeriodID,
					sOrgID: this._sOrgID
				});
			}

			if (this._oPrintCriterias.IncludeRiskSSU === true) {
				this.bindRiskSSUChart({
					sControlID: "riskSSUChart",
					sDiagramAggregation: "SSUitems",
					path: "/RiskSet",
					expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
					sMISSolutionID: this._sMISSolutionID,
					sPeriodID: this._sPeriodID,
					sOrgID: this._sOrgID
				});
			}

			let oModel = this.getView().getModel();
			let sGroupID = "exportA2AGroup";
			let aDeferredGroups = oModel.getDeferredGroups();
			aDeferredGroups.push(sGroupID);
			oModel.setDeferredGroups(aDeferredGroups);

			this.fetchPeriod("/sPeriod", sGroupID);


			if (this._oPrintCriterias.IncludeIndicatorOverview === true) {
				this.fetchIndicatorOverview("/aIndicatorOverview", sGroupID);
			}

			this.fetchTextObjects({
				aTextObjectIDs: this._aTextObjectIds,
				sGroupID: sGroupID,
				sObjectType: constants.TEXT_OBJECT_TYPES.COMMENT,
				sExpands: "Attachments",
				sViewModelPath: "/aComments",
				sODataSet: "/CommentSet"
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
				sExpands: "RelatedActions,RelatedActions/ObjLinkToAction",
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

			this.getView().setBusy(true);
			//submit all fetches in one batch request
			oModel.submitChanges({
				groupId: sGroupID,
				success: function(oData) {
					this.postFetchWorkOnTextObjects();

					let oIndicatorsTable = this.byId("indicatorsTable");
					let mBindingInfo = {
						path: "viewModel>/aIndicatorOverview"
					};
					oIndicatorsTable.bindItems(mBindingInfo);

					this.getView().setBusy(false);
				}.bind(this),
				error: function() {
					//TODO what to do in error case?
				}
			});
		},

		fetchIndicatorOverview: function(sViewModelPath, sGroupID) {
			let oModel = this.getView().getModel();
			let oUrlParameters = {

			};

			let sPath = "";
			if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
				sPath = "/IndicatorVariantSet";
			} else {
				sPath = "/IndicatorPeriodVariantSet";
				oUrlParameters = {
					"$expand": "Comments"
				};
			}

			let aFilters = [];
			aFilters.push(new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID));
			aFilters.push(new Filter("PeriodID", FilterOperator.EQ, this._sPeriodID));
			aFilters.push(new Filter("OrgID", FilterOperator.EQ, this._sOrgID));



			oModel.read(sPath, {
				groupId: sGroupID,
				filters: aFilters,
				urlParameters: oUrlParameters,
				success: function(oData) {
					this._oViewModel.setProperty(sViewModelPath, oData.results);
				}.bind(this),
				error: function() {
					// this._setViewBusy(false);
				}
			});
		},


		//TODO move to baseclass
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

		/* eslint-disable no-unused-vars*/
		postFetchWorkOnTextObjects: function() {
			//group indicators and monitoring reports by perspective
			this.groupIndicatorsByPerspective(this._oViewModel.getProperty("/aIndicators"),
				"/aPerspectiveWithIndicators");

			let iTopLevelNumber = 1;

			iTopLevelNumber = this.numberTextObjects("/aComments", "/iCommentsTocNumber", "/bCommentsTocVisible",
				iTopLevelNumber);
			iTopLevelNumber = this.numberTextObjects("/aPerspectiveWithIndicators", "/iIndicatorsTocNumber",
				"/bIndicatorsTocVisible",
				iTopLevelNumber, this._oPrintCriterias.IncludeIndicatorOverview);
			iTopLevelNumber = this.numberTextObjects("/aRisks", "/iRisksTocNumber", "/bRisksTocVisible",
				iTopLevelNumber, this._oPrintCriterias
				.IncludeRiskMap || this._oPrintCriterias.IncludeRiskSSU);
			iTopLevelNumber = this.numberTextObjects("/aActions", "/iActionsTocNumber", "/bActionsTocVisible",
				iTopLevelNumber);

			this._oViewModel.refresh();
		},
		/* eslint-enable no-unused-vars*/

		/* eslint-disable complexity */
		numberTextObjects: function(sViewModelDataPath, sViewModelTocNumberPath, sViewModelTocVisiblePath, iTopLevelNumber,
			bAlwaysDisplay) {
			let aTextObjects = this._oViewModel.getProperty(sViewModelDataPath);
			let oPrintCriterias = this._oPrintCriterias;

			if (aTextObjects.length <= 0 && !bAlwaysDisplay) {
				this._oViewModel.setProperty(sViewModelTocVisiblePath, false);
				return iTopLevelNumber;
			}

			//textObject or Perspective - Level 2
			for (let i = 0; i < aTextObjects.length; i++) {
				let iSecondLevelIncrement = 1;

				//for indicator perspectives we have to start at +1 in case IncludeIndicatorOverview is selected.
				//that will be 2.1 and perspectives have to start at 2.2
				if (sViewModelDataPath === "/aPerspectiveWithIndicators" && oPrintCriterias.IncludeIndicatorOverview ===
					true) {
					iSecondLevelIncrement = 2;
				}

				aTextObjects[i].TocNumber = "" + iTopLevelNumber + "." + (i + iSecondLevelIncrement);

				//Indicators of Perspectives - Level 3
				if (Array.isArray(aTextObjects[i].Indicators)) {
					for (let j = 0; j < aTextObjects[i].Indicators.length; j++) {
						let oIndicator = aTextObjects[i].Indicators[j];
						oIndicator.TocNumber = "" + iTopLevelNumber + "." + (i + iSecondLevelIncrement) + "." + (j + 1);

						//Comments of Indicators - Level4
						if (oIndicator && oIndicator.Comments && Array.isArray(oIndicator.Comments.results)) {
							/* eslint-disable max-depth */
							for (let k = 0; k < oIndicator.Comments.results.length; k++) {
								oIndicator.Comments.results[k].TocNumber = "" + iTopLevelNumber + "." + (i +
									iSecondLevelIncrement) + "." + (j + 1) + "." + (k +
									1);
							}
							/* eslint-enable max-depth */
						}
					}
				}

				//Attachments - Level 3
				// just add a single subchapter like 5.5.1 for all attachments
				if (sViewModelDataPath === "/aComments" /*Comment*/ ) {
					if (aTextObjects[i] && aTextObjects[i].Attachments && Array.isArray(aTextObjects[i].Attachments
							.results) && aTextObjects[i]
						.Attachments.results.length > 0) {
						aTextObjects[i].Attachments.TocNumber = "" + iTopLevelNumber + "." + (i +
							iSecondLevelIncrement) + ".1";
					}
				}

				//ActionTasks - Level 3
				if (aTextObjects[i] && aTextObjects[i].Tasks && Array.isArray(aTextObjects[i].Tasks.results)) {
					for (let j = 0; j < aTextObjects[i].Tasks.results.length; j++) {
						aTextObjects[i].Tasks.results[j].TocNumber = "" + iTopLevelNumber + "." + (i +
							iSecondLevelIncrement) + "." + (j + 1);
					}
				}

				//RiskIssue and Risk Related actions - Level 3
				// just add a single subchapter like 5.5.1 for all relate actions
				if (sViewModelDataPath === "/aRisks" /*Risk*/ ) {
					if (aTextObjects[i] && aTextObjects[i].RelatedActions && Array.isArray(aTextObjects[i]
							.RelatedActions.results) && aTextObjects[i]
						.RelatedActions.results.length > 0) {
						aTextObjects[i].RelatedActions.TocNumber = "" + iTopLevelNumber + "." + (i +
							iSecondLevelIncrement) + ".1";
					}
				}
			}

			this._oViewModel.setProperty(sViewModelDataPath, aTextObjects);
			this._oViewModel.setProperty(sViewModelTocNumberPath, iTopLevelNumber);
			this._oViewModel.setProperty(sViewModelTocVisiblePath, true);

			return iTopLevelNumber + 1;
		},
		/* eslint-enable complexity */

		//TODO move to baseclass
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

		//TODO move to baseclass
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

						if (mParams.bSeparateMonitoringReports === true) {
							if (oData.ReportType === "2") {
								let aMonitoringReports = this._oViewModel.getProperty(
									"/aMonitoringReports");
								aMonitoringReports.push(oData);
								this._oViewModel.setProperty("/aMonitoringReports", aMonitoringReports);
							} else {
								let aIndicators = this._oViewModel.getProperty("/aIndicators");
								aIndicators.push(oData);
								this._oViewModel.setProperty("/aIndicators", aIndicators);
							}
						}

					}.bind(this),
					error: function() {
						// this._setViewBusy(false);
					}
				});
			}
		},

		//// FORMATTER /////
		_formatterMultiplePeople: function(aPerson) {
			if (aPerson && !Array.isArray(aPerson)) {
				return this._formatter.multiplePeople(this.getModel(), aPerson.results);
			} else {
				return this._formatter.multiplePeople(this.getModel(), aPerson);
			}
		},


	});
}, true);