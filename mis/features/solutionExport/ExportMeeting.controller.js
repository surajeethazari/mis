sap.ui.define([
	"mis/features/solutionExport/ExportBaseController",
	"mis/common/constants/constants",
	"mis/common/types/RiskNumber",
	"mis/common/models/ODataHelper",
	"mis/features/meeting/MeetingHelper",
	"sap/ui/model/Sorter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/base/Log",
	"sap/ui/model/json/JSONModel",
	"mis/common/textObject/formatter"
], function(ExportBaseController, constants, RiskNumber, ODataHelper, MeetingHelper, Sorter, Filter, FilterOperator, Log, JSONModel, formatter) {
	"use strict";

	return ExportBaseController.extend("mis.features.solutionExport.ExportMeeting", {

		diagramAggregation: "items",

		_formatters: formatter,

		onInit: function() {
			ExportBaseController.prototype.onInit.apply(this);

			this._aTextObjectIds = this.mExportData.textObjectIDs || [];
			this._oPrintCriterias = this.mExportData.printCriteria || {};

			this._oViewModel = new JSONModel({
				aMeetings: [], //the meeting we are all here for

				oMeeting: {},

				sPeriod: "",
				sPeriodId: this._sPeriodID,
				sCurrentSolution: this._sMISSolutionID,
				dateNow: new Date(),

				oPrintCriterias: this._oPrintCriterias,

				bIsPIVMode: undefined,
				sRiskMapSetting: this.mExportData.riskMapSetting,
				sEquinorShare: this.mExportData.equinorShare
			});


			// let oPrintCriteria = {
			// 	IncludeDescription4Action: this._oViewModel.getProperty("/bIncludeDescription4Action"), ok
			// 	IncludeTasks4Action: this._oViewModel.getProperty("/bIncludeTasks4Action"), ok
			// 	IncludeCommentDescription4AgendaTopics: this._oViewModel.getProperty("/bIncludeCommentDescription4AgendaTopics"), ok
			// 	IncludeComment4Indicators: this._oViewModel.getProperty("/bIncludeComment4Indicators"), todo
			// 	IncludeDescription4IndicatorComment: this._oViewModel.getProperty("/bIncludeDescription4IndicatorComment")
			// };

			this.getView().setModel(this._oViewModel, "viewModel");
		},

		readyToFetch: function() {
			let oView = this.getView();
			let oModel = oView.getModel();
			let sGroupID = "exportMeetingGroup";
			let aDeferredGroups = oModel.getDeferredGroups();
			aDeferredGroups.push(sGroupID);
			oModel.setDeferredGroups(aDeferredGroups);

			this.fetchPeriod("/sPeriod", sGroupID);

			let sExpands = "Owner,Organizers,Topics," + "RelatedActions," + "RelatedActions/ObjLinkToAction/PersonResponsibles," +
				"RelatedActions/ObjLinkToAction," + "RelatedActions/ObjLinkToAction/Tasks," + "RelatedActions/ObjLinkToAction/Tasks/Responsibles," +
				"Topics/RelatedRisks,Topics/RelatedRisks/ObjLinkToRisk,Topics/RelatedRisks/ObjLinkToRisk/RiskFactorTypes," +
				"Topics/RelatedRiskIssues,Topics/RelatedRiskIssues/ObjLinkToRiskIssue," +
				"Topics/RelatedRiskTrm,Topics/RelatedRiskTrm/ObjLinkToRiskTrm," +
				"Topics/RelatedActions," +
				"Topics/RelatedActions,Topics/RelatedActions/ObjLinkToAction,Topics/RelatedActions/ObjLinkToAction/Tasks,Topics/RelatedActions/ObjLinkToAction/PersonResponsibles,Topics/RelatedActions/ObjLinkToAction/Tasks/Responsibles," +
				"Topics/RelatedStrategicObjectives,Topics/RelatedStrategicObjectives/ObjLinkToStratObj," +
				"Topics/RelatedActivities/ObjLinkToActivity,Topics/RelatedActivities/ObjLinkToActivity/PersonResponsible,Topics/RelatedActivities/ObjLinkToActivity/PersonOwner,Topics/RelatedActivities/ObjLinkToActivity/ProcessAreas,Topics/RelatedActivities/ObjLinkToActivity/FunctionAreas," +
				"Topics/RelatedActivities/ObjLinkToActivity/RiskCategories,Topics/RelatedActivities/ObjLinkToActivity/ExternalAssuranceProviders,Topics/RelatedActivities/ObjLinkToActivity/Contributors," +
				"Topics/RelatedActivities/ObjLinkToActivity/RelatedFindings/ObjLinkToFinding,Topics/RelatedActivities/ObjLinkToActivity/RelatedFindings/ObjLinkToFinding/PersonResponsibles,Topics/RelatedActivities/ObjLinkToActivity/OrgUnits," +
				"Topics/RelatedFindings/ObjLinkToFinding,Topics/RelatedFindings/ObjLinkToFinding/PersonResponsibles,Topics/RelatedFindings/ObjLinkToFinding/ProcessAreas,Topics/RelatedFindings/ObjLinkToFinding/FunctionAreas,Topics/RelatedFindings/ObjLinkToFinding/RiskCategories," +
				"Topics/RelatedFindings/ObjLinkToFinding/PerformanceStandard,Topics/RelatedFindings/ObjLinkToFinding/RelatedActions/ObjLinkToAction,Topics/RelatedFindings/ObjLinkToFinding/RelatedActions/ObjLinkToAction/PersonResponsibles," +
				"Topics/AssuranceLists," +
				"Topics/Attachments," +
				"Topics/Links," +
				"Topics/Comments," +
				"Topics/OrgUnits," +
				"Topics/Responsibles";

			if (this._oPrintCriterias.IncludeCharts4AgendaTopics) {
				sExpands += ",Topics/Charts";
			}

			if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
				sExpands += ",Topics/RelatedIndicators,Topics/RelatedIndicators/ObjLinkToIndicator";
			} else {
				sExpands +=
					",Topics/RelatedIndicators/ObjLinkToIndPerVar,Topics/RelatedIndicators/ObjLinkToIndPerVar/Comments";
			}

			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				this.fetchMISSolutions(sGroupID);
			}


			this.fetchTextObjects({
				aTextObjectIDs: [{
					ID: this._sTextObjectID,
					ObjectType: constants.TEXT_OBJECT_TYPES.MEETING
				}],
				sGroupID: sGroupID,
				sObjectType: constants.TEXT_OBJECT_TYPES.MEETING,
				sExpands: sExpands,
				sViewModelPath: "/aMeetings",
				sODataSet: "/MeetingSet",
				sSharedOrgID: this._sOrgID
			});

			oView.setBusy(true);
			//submit all fetches in one batch request
			oModel.submitChanges({
				groupId: sGroupID,
				success: async function(oData) {
					await this.postFetchWorkOnTextObjects();

					let oTopicsTable = this.byId("topicsTable");
					let mBindingInfo = {
						path: "viewModel>/oMeeting/Topics"
					};
					oTopicsTable.bindItems(mBindingInfo);

					this.whenAllLoaded(oModel).then(oView.setBusy.bind(oView, false, undefined));
				}.bind(this),
				error: function() {
					//TODO what to do in error case?
				}
			});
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

		getAssuranceListObjectType: function(sType) {
			switch (sType) {
				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					return "Activity";
				case constants.TEXT_OBJECT_TYPES.FINDING:
					return "Finding";
				case constants.TEXT_OBJECT_TYPES.ACTION:
					return "Action";
				default:
					Log.error(`List Type Not Found ${sType}`);
			}
		},

		makeActivityFetchObject: function() {
			return {
				sODataSet: "/ActivitySet",
				sTextObject: constants.TEXT_OBJECT_TYPES.ACTIVITY,
				bThisUnitOnly: false,
				sExpands: "RiskCategories,PersonResponsible,PersonOwner,RelatedFindings,RelatedRisks,ExternalAssuranceProviders,RelatedRiskIssues,RelatedRiskTrm",
				sOrgIDProperty: "OrgID"
			};
		},

		makeActionFetchObject: function() {
			return {
				sODataSet: "/ActionSet",
				sTextObject: constants.TEXT_OBJECT_TYPES.ACTION,
				bThisUnitOnly: this._oPrintCriterias.ActionFromFindingOrgUnitOnly,
				sExpands: "PersonResponsible,RelatedFindings,RelatedFindings/ObjLinkToFinding",
				sOrgIDProperty: "AffectedOrgID"
			};
		},

		makeFindingFetchObject: function() {
			return {
				sODataSet: "/FindingSet",
				sTextObject: constants.TEXT_OBJECT_TYPES.FINDING,
				bThisUnitOnly: this._oPrintCriterias.FindingListOrgUnitOnly,
				sExpands: "PersonResponsibles,RelatedActivities,RelatedActivities/ObjLinkToActivity",
				sOrgIDProperty: "AffectedOrgID"
			};
		},

		makeAssuranceListFetchParameters: function(oAssuranceList) {
			let oFetchParams;
			switch (oAssuranceList.ListType) {
				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					oFetchParams = this.makeActivityFetchObject();
					break;
				case constants.TEXT_OBJECT_TYPES.ACTION:
					oFetchParams = this.makeActionFetchObject();
					break;
				case constants.TEXT_OBJECT_TYPES.FINDING:
					oFetchParams = this.makeFindingFetchObject();
					break;
			}
			return Object.assign(oFetchParams, {
				sOrgID: oAssuranceList.OrgID,
				sOrgName: oAssuranceList.OrgName,
				sGroupID: this._sGroupID
			});
		},

		/**
		 * @param {object} oMeeting Meeting Object
		 * For each assurance list linked to the Meeting Topic, a request to either /ActivitySet, /FindingSet or /ActionSet needs 
		 * to be triggered. The relationship between meeting topics and assurance list is something like the following:
		 * 
		 * Topic: {
		 * 	AssuranceLists: [
		 * 		{
		 * 			"OrgID": "1234",
		 *			"OrgName": "Example",
		 * 			"ListType": "AC"
		 * 		},
		 * 		...
		 * 	]
		 * 	...
		 * }
		 * 
		 * We can't bind AssuranceLists property becuase it does not contain the A2A results data. 
		 * Since the display of the export is a dynamic list of assurance lists, we have to loop through the assurance lists 
		 * and create a request to each. In the example above, it would be a request to /ActivitySet filtering OrgID 1234. 
		 * The switches `FindingListOrgUnitOnly` and `ActionFromFindingOrgUnitOnly` would determine if the filter of these 
		 * requests should contain `SharedOrgID` also. 
		 * 
		 * `loadAssuranceList` creates one promise for each request and stores all Promises in AssuranceListResults property. 
		 *  This is done like this for two reasons:
		 * 	1) All requests are sent together and waited together
		 * 	2) The context of what list belongs to which topic is kept
		 */
		loadAssuranceList: async function(oMeeting) {
			for (const oTopic of oMeeting.Topics) {
				oTopic.AssuranceListResults = oTopic.AssuranceLists.map((oAssuranceList) => {
					return this.fetchTextObjectListByOrgUnit(this.makeAssuranceListFetchParameters(oAssuranceList));
				});
			}

			for (const oTopic of oMeeting.Topics) {
				const results = await Promise.all(oTopic.AssuranceListResults);
				const aAssuranceLists = results.map((oResult) => {
					return {
						textObject: oResult.textObject,
						orgId: oResult.orgId,
						orgName: oResult.orgName,
						list: oResult.data.results
					};
				});
				oTopic.AssuranceListResultsComplete = aAssuranceLists;
				oTopic.AssuranceListResults = {
					Activities: aAssuranceLists.filter(oResultList => oResultList.textObject === constants.TEXT_OBJECT_TYPES.ACTIVITY),
					Findings: aAssuranceLists.filter(oResultList => oResultList.textObject === constants.TEXT_OBJECT_TYPES.FINDING),
					Actions: aAssuranceLists.filter(oResultList => oResultList.textObject === constants.TEXT_OBJECT_TYPES.ACTION),
				};
			}

			this._oViewModel.setProperty("/oMeeting", oMeeting);
		},

		postFetchWorkOnTextObjects: async function() {
			//group indicators and monitoring reports by perspective
			// this.groupIndicatorsByPerspective(this._oViewModel.getProperty("/aIndicators"), "/aPerspectiveWithIndicators");
			let aMeetings = this._oViewModel.getProperty("/aMeetings");
			let oMeeting = null;
			if (aMeetings && aMeetings.length > 0) {
				oMeeting = aMeetings[0];
				this._oViewModel.setProperty("/oMeeting", oMeeting);
				this._oViewModel.setProperty("/bIsPIVMode", oMeeting.PeriodID !== constants.PERIODS.FUTURE_ID);
			}

			try {
				if (this._sMISSolutionID === "A2A") {
					await this.loadAssuranceList(oMeeting);
				}
				this._oViewModel.setProperty("/oMeeting", oMeeting);
				this.numberTextObjects("/oMeeting/Topics", 3);
				this.numberRelatedActions();
				this._oViewModel.refresh();
			} catch (error) {
				Log.error("Failed to download assurance lists on export", error.stack);
			}
		},

		numberRelatedActions: function() {
			let aTextObjects = this._oViewModel.getProperty("/oMeeting/RelatedActions");
			if (aTextObjects.length > 0) {
				aTextObjects.TocNumber = "" + 1 + "." + (1);
				let iNextThirdLevel = 1;
				for (let i = 0; i < aTextObjects.length; i++) {
					aTextObjects[i].ObjLinkToAction.TocNumber = aTextObjects.TocNumber + "." + iNextThirdLevel++;
					let oAction = aTextObjects[i].ObjLinkToAction;
					for (let iIndexTasks = 0; iIndexTasks < oAction.Tasks.length; iIndexTasks++) {
						oAction.Tasks[iIndexTasks].TocNumber = aTextObjects[i].ObjLinkToAction.TocNumber + "." + (iIndexTasks + 1);
					}
				}
			}
			this._oViewModel.setProperty("/oMeeting/RelatedActions", aTextObjects);
		},

		/* eslint-disable max-statements, complexity */
		numberTextObjects: function(sViewModelPath, iTopLevelNumber) {
			let aTextObjects = this._oViewModel.getProperty(sViewModelPath);

			//Topics - Level 2
			for (let i = 0; i < aTextObjects.length; i++) {
				let iSecondLevelIncrement = 1;

				aTextObjects[i].TocNumber = "" + iTopLevelNumber + "." + (i + iSecondLevelIncrement);

				let iNextThirdLevel = 1;

				if (aTextObjects[i].Links.length > 0) {
					aTextObjects[i].TocNumberLinks = aTextObjects[i].TocNumber + "." + iNextThirdLevel++;
				}

				if (aTextObjects[i].Attachments.length > 0) {
					aTextObjects[i].TocNumberAttachments = aTextObjects[i].TocNumber + "." + iNextThirdLevel++;
				}

				if (aTextObjects[i].Comments.length > 0) {
					aTextObjects[i].TocNumberComments = aTextObjects[i].TocNumber + "." + iNextThirdLevel++;

					//number the comments
					for (let j = 0; j < aTextObjects[i].Comments.length; j++) {
						let oComment = aTextObjects[i].Comments[j];
						oComment.TocNumber = aTextObjects[i].TocNumberComments + "." + (j + 1);
					}
				}

				//OrgUnits of Topics - Level 3
				if (Array.isArray(aTextObjects[i].OrgUnits)) {
					for (let j = 0; j < aTextObjects[i].OrgUnits.length; j++) {
						let oOrgUnit = aTextObjects[i].OrgUnits[j];

						oOrgUnit.TocNumber = aTextObjects[i].TocNumber + "." + (iNextThirdLevel);
						iNextThirdLevel++;

						oOrgUnit.PrincipleObjectives = [];
						oOrgUnit.AmbitionStatement = "TODO";

						this.fetchScorecardData(oOrgUnit, i, j);
					}
				}

				if (aTextObjects[i].RelatedStrategicObjectives.length > 0) {
					aTextObjects[i].TocNumberStrategicObjectives = aTextObjects[i].TocNumber + "." + iNextThirdLevel++;

					//number the Strategic Objectives
					for (let j = 0; j < aTextObjects[i].RelatedStrategicObjectives.length; j++) {
						let oObj = aTextObjects[i].RelatedStrategicObjectives[j];
						oObj.TocNumber = aTextObjects[i].TocNumberStrategicObjectives + "." + (j + 1);
					}
				}


				if (aTextObjects[i].Charts.length > 0) {
					aTextObjects[i].TocNumberCharts = aTextObjects[i].TocNumber + "." + iNextThirdLevel++;
					//number the risks
					for (let j = 0; j < aTextObjects[i].Charts.length; j++) {
						let oObj = aTextObjects[i].Charts[j];
						oObj.TocNumber = aTextObjects[i].TocNumberCharts + "." + (j + 1);
					}
				}


				if (aTextObjects[i].RelatedRisks.length > 0) {
					aTextObjects[i].TocNumberRisks = aTextObjects[i].TocNumber + "." + iNextThirdLevel++;
					//number the risks
					for (let j = 0; j < aTextObjects[i].RelatedRisks.length; j++) {
						let oObj = aTextObjects[i].RelatedRisks[j];
						oObj.TocNumber = aTextObjects[i].TocNumberRisks + "." + (j + 1);
					}
				}
				if (aTextObjects[i].RelatedRiskIssues.length > 0) {
					aTextObjects[i].TocNumberRiskIsues = aTextObjects[i].TocNumber + "." + iNextThirdLevel++;
					//number the risk issues
					for (let j = 0; j < aTextObjects[i].RelatedRiskIssues.length; j++) {
						let oObj = aTextObjects[i].RelatedRiskIssues[j];
						oObj.TocNumber = aTextObjects[i].TocNumberRiskIsues + "." + (j + 1);
					}
				}
				if (aTextObjects[i].RelatedRiskTrm.length > 0) {
					aTextObjects[i].TocNumberTrmRisks = aTextObjects[i].TocNumber + "." + iNextThirdLevel++;
					//number the task risks
					for (let j = 0; j < aTextObjects[i].RelatedRiskTrm.length; j++) {
						let oObj = aTextObjects[i].RelatedRiskTrm[j];
						oObj.TocNumber = aTextObjects[i].TocNumberTrmRisks + "." + (j + 1);
					}
				}
				if (aTextObjects[i].RelatedActions.length > 0) {
					aTextObjects[i].TocNumberActions = aTextObjects[i].TocNumber + "." + iNextThirdLevel++;
					//number the related actions
					for (let j = 0; j < aTextObjects[i].RelatedActions.length; j++) {
						let oObj = aTextObjects[i].RelatedActions[j];
						oObj.TocNumber = aTextObjects[i].TocNumberActions + "." + (j + 1);

						let oAction = oObj.ObjLinkToAction;
						for (let iIndexTasks = 0; iIndexTasks < oAction.Tasks.length; iIndexTasks++) {
							oAction.Tasks[iIndexTasks].TocNumber = oObj.TocNumber + "." + (iIndexTasks + 1);
						}
					}
				}
				if (aTextObjects[i].RelatedIndicators.length > 0) {
					aTextObjects[i].TocNumberIndicators = aTextObjects[i].TocNumber + "." + iNextThirdLevel++;
					//number the indicators
					for (let j = 0; j < aTextObjects[i].RelatedIndicators.length; j++) {
						let oObj = aTextObjects[i].RelatedIndicators[j];
						oObj.TocNumber = aTextObjects[i].TocNumberIndicators + "." + (j + 1);

						let oPIV = oObj.ObjLinkToIndPerVar;
						// Drilldown and Forecast are never published and will not be exported
						if (
							oPIV.PublishingMode === "2" // Only published indicators
						) {
							oPIV.IndicatorHtmlURL = this.urlSelectorFormatter(
								oPIV.GeneratingMethod, oPIV.ReportResultURL, oPIV.MainExternalReferenceURL
							);
						}

					}
				}

				if (this._sMISSolutionID === "A2A") {
					iNextThirdLevel = this.countRelatedNodes(aTextObjects[i], {
						sTocPropertyName: "TocNumberActivities",
						iNextThirdLevel: iNextThirdLevel,
						sRelatedProperty: "RelatedActivities",
						sObjLinkProperty: "ObjLinkToActivity",
						bHasChild: true,
						sChildRelatedProperty: "RelatedFindings"
					});

					iNextThirdLevel = this.countRelatedNodes(aTextObjects[i], {
						sTocPropertyName: "TocNumberFindings",
						iNextThirdLevel: iNextThirdLevel,
						sRelatedProperty: "RelatedFindings",
						sObjLinkProperty: "ObjLinkToFinding",
						bHasChild: true,
						sChildRelatedProperty: "RelatedActions"
					});

					iNextThirdLevel = this.countRelatedNodes(aTextObjects[i], {
						sTocPropertyName: "TocNumberAssuranceLists",
						iNextThirdLevel: iNextThirdLevel,
						sRelatedProperty: "AssuranceListResultsComplete",
						bHasChild: false,
					});
				}
			}

			this._oViewModel.setProperty(sViewModelPath, aTextObjects);
		},
		/* eslint-enable max-statements, complexity */

		countRelatedNodes: function(oRelatedObject, mParams) {
			if (oRelatedObject[mParams.sRelatedProperty].length <= 0) {
				return mParams.iNextThirdLevel;
			}

			oRelatedObject[mParams.sTocPropertyName] = oRelatedObject.TocNumber + "." + mParams.iNextThirdLevel;
			for (let j = 0; j < oRelatedObject[mParams.sRelatedProperty].length; j++) {
				let oObj = oRelatedObject[mParams.sRelatedProperty][j];
				oObj.TocNumber = oRelatedObject[mParams.sTocPropertyName] + "." + (j + 1);

				if (mParams.bHasChild) {
					let oChild = oObj[mParams.sObjLinkProperty];
					for (let iIndexChild = 0; iIndexChild < oChild[mParams.sChildRelatedProperty].length; iIndexChild++) {
						oChild[mParams.sChildRelatedProperty][iIndexChild].TocNumber = oObj.TocNumber + "." + (iIndexChild + 1);
					}
				}
			}
			return mParams.iNextThirdLevel + 1;
		},

		fetchScorecardData: function(oOrgUnit, i, j) {
			let oModel = this.getView().getModel();
			let oKey = {
				"PeriodID": this._sPeriodID,
				"OrgID": oOrgUnit.OrgID
			};

			/* eslint-disable max-len */
			let sEntitySet = "";
			let sExpands = "Breadcrumbs,SingleFavorite,AccessCount";
			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				sEntitySet = "/A2ASet";
				sExpands += ",PrincipleObjectives/Perspectives/StrategicObjectives," +
					"PrincipleObjectives/Perspectives/RisksRiskIssues," +
					"PrincipleObjectives/Perspectives/Actions," +
					"PrincipleObjectives/Perspectives/Actions/PersonResponsible";
				if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
					sExpands += ",PrincipleObjectives/Perspectives/Indicators";
				} else {
					sExpands += ",PrincipleObjectives/Perspectives/PeriodIndicators";
				}
			} else {
				sEntitySet = "/PRSet";
				sExpands += ",Comments";
			}

			let sPath = oModel.createKey(sEntitySet, oKey);
			let mUrlParameters = {
				"$expand": sExpands
			};

			oModel.read(sPath, {
				urlParameters: mUrlParameters,
				success: function(oData) {

					let mMeeting = jQuery.extend(true, {}, oData);
					mMeeting = ODataHelper.odata2json(oModel, ["__metadata"], mMeeting, 6);

					oOrgUnit.PrincipleObjectives = mMeeting.PrincipleObjectives;
					oOrgUnit.AmbitionStatement = mMeeting.AmbitionStatement;
					this._oViewModel.refresh();

				}.bind(this),
				error: function() {

				}
			});
		},

		/**
		 * @param {string} mParams.sGroupId Request groupId
		 * @param {string} mParams.sExpands $expand properties sent in the URL
		 * @param {string} mParams.sODataSet OData set queried (e.g. /ActivitySet)
		 * @param {string} mParams.sOrgIDProperty Guiding OrgID filter property (e.g. "OrgID" or "AffectedOrgID")
		 * @param {string} mParams.sOrgID OrgID filtered on request - resolved on promise as `orgId`
		 * @param {string} mParams.sOrgName resolved on promise as `orgName`
		 * @param {string} mParams.sTextObject TextObject constant - resvoled on promise as `textObject`
		 * @returns {Promise({data, textObject, orgId, orgName})} Promise of oData read request where `data` holds the list results
		 */
		fetchTextObjectListByOrgUnit: function(mParams) {
			mParams = Object.assign({
				sOrgIDProperty: "OrgID"
			}, mParams);
			let oModel = this.getView().getModel();
			let mUrlParameters = mParams.sExpands ? {
				"$expand": mParams.sExpands
			} : {};

			return new Promise((resolve, reject) => {
				oModel.read(mParams.sODataSet, {
					groupId: mParams.sGroupID,
					urlParameters: mUrlParameters,
					filters: this.makeRequestFilters(mParams),
					sorters: this.makeRequestSorters(mParams),
					success: function(aData) {
						const aObjects = ODataHelper.odata2json(oModel, ["__metadata"], aData, 6);
						resolve({
							data: aObjects,
							textObject: mParams.sTextObject,
							orgId: mParams.sOrgID,
							orgName: mParams.sOrgName,
						});
					}.bind(this),
					error: function(err) {
						reject(err);
					}
				});
			});
		},

		makeRequestSorters: function(mParams) {
			const aSorters = [
				new Sorter("Subject", false)
			];
			return aSorters;
		},

		makeRequestFilters: function(mParams) {
			const aFilters = [
				new Filter(mParams.sOrgIDProperty, FilterOperator.EQ, mParams.sOrgID),
				new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID),
				new Filter("PeriodID", FilterOperator.EQ, this._sPeriodID)
			];
			if (mParams.bThisUnitOnly) {
				aFilters.push(new Filter("SharedOrgID", FilterOperator.EQ, mParams.sOrgID));
			}
			return aFilters;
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
				let oKey = {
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
						if (oData.Topics.results.length > 0) {
							for (let i = 0; i < oData.Topics.results.length; i++) {
								if (oData.Topics.results[i].Charts.results) {
									for (let j = 0; j < oData.Topics.results[i].Charts.results.length; j++) {
										switch (oData.Topics.results[i].Charts.results[j].ChartType) {
											case "P":
												oData.Topics.results[i].Charts.results[j].Order = 0;
												break;
											case "M":
												oData.Topics.results[i].Charts.results[j].Order = oData.Topics.results[i].Charts.results[j]
													.SubChartType === "SSU" ? 1 :
													2;
												break;
											case "R":
												oData.Topics.results[i].Charts.results[j].Order = 3;
												break;
											case "T":
												oData.Topics.results[i].Charts.results[j].Order = 4;
												break;
											default:
												break;
										}
									}
									oData.Topics.results[i].Charts.results.sort(function(a, b) {
										return a.Order - b.Order;
									});
								}
							}
						}
						let aTextobjectsInPath = this._oViewModel.getProperty(mParams.sViewModelPath);

						let mMeeting = jQuery.extend(true, {}, oData);
						mMeeting = ODataHelper.odata2json(oModel, ["__metadata"], mMeeting, 6);

						aTextobjectsInPath.push(mMeeting);

						this._oViewModel.setProperty(mParams.sViewModelPath, aTextobjectsInPath);

					}.bind(this),
					error: function() {
						// this._setViewBusy(false);
					}
				});
			}
		},

		onTopicTableUpdated: function() {
			MeetingHelper.updateTopicTimes(this.byId("topicsTable"), "topicStartTime", this._oViewModel.getProperty(
				"/oMeeting/StartTime"));
		},

		_formatterPurpose: function(sPurposeInt) {
			return {
				"1": "Information",
				"2": "Decision",
				"3": "Discussion"
			} [sPurposeInt];
		},

		_formatterLink: function(sDescription, sLink) {
			return sDescription ? sDescription : sLink;
		},

		_formatterSharedTextObjectIndicator: function(sOrgUnitID, sOrgName, sSharedOrgID) {
			let sSharedText = this._formatter.sharedText(sSharedOrgID, sOrgUnitID, sOrgName);
			if (sSharedText === null) {
				return "";
			}

			sSharedText = sSharedText.trim();

			return "[" + sSharedText + "]";
		},

		_formatterSharedTextObjectVisible: function(sOrgUnitID, sOrgName, sSharedOrgID) {
			let sSharedText = this._formatter.sharedText(sSharedOrgID, sOrgUnitID, sOrgName);
			if (sSharedText === null) {
				return false;
			}

			sSharedText = sSharedText.trim();

			return sSharedText.length > 0;
		},

		formatterPIVOutComeTrendVisible: function(mObject) {
			// Only show for PIV
			if (!mObject || !mObject.__metadata || !mObject.__metadata.type || mObject.__metadata.type.indexOf(
					".IndicatorPeriodVariant") ===
				-1) {
				return false;
			}

			// Do not show empty space in case there are no i<cons
			return (
				mObject.PublishingMode === "1" ||
				mObject.GeneratingMethod === "3" ||
				mObject.PublishingStatusID !== "1" ||
				(mObject.TrendIcon !== "" && mObject.OutcomeIcon !== "")
			);
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getView().getModel(), aPerson);
		},

		/**
		 * @params (aTextObject, ...): n number of text object lists
		 * Returns the sum of the length of all lists. Or single space if all lists are empty
		 */
		_formatterCounter: function() {
			let iCount = 0;
			for (let aList of arguments) {
				iCount += aList.length;
			}
			return (iCount > 0) ? iCount : ' ';
		},

		_formatterRiskAgendaCount: function(aRisks, aRiskIssues, aRiskTrms, aCharts) {
			if (this._oPrintCriterias.IncludeCharts4AgendaTopics) {
				return this._formatterCounter(aRisks, aRiskIssues, aRiskTrms, aCharts);
			} else {
				return this._formatterCounter(aRisks, aRiskIssues, aRiskTrms);
			}
		},

		_formatRiskFactorTypes: function(aRiskFactorType) {
			return this._formatters.riskFactorTypeToText(this.getModel(), aRiskFactorType);
		},

	});
}, true);