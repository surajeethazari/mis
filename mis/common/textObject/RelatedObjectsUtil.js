sap.ui.define(["mis/common/constants/constants"], function(constants) {
	"use strict";


	let RelatedObjectsUtil = {};

	RelatedObjectsUtil.getRelationPaths = function(sObjectType, sPeriodID) {
		let mPaths = {};

		if (sObjectType === constants.TEXT_OBJECT_TYPES.INDICATOR && sPeriodID !== constants.PERIODS.FUTURE_ID) {
			/* eslint-disable no-param-reassign */
			sObjectType = constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR;
			/* eslint-enable no-param-reassign */
		}

		switch (sObjectType) {
			case constants.TEXT_OBJECT_TYPES.ACTION:
				mPaths.relatedProperty = "RelatedActions";
				mPaths.relatedLinkProperty = "ObjLinkToAction";
				mPaths.expand = "RelatedActions,RelatedActions/ObjLinkToAction";
				break;

			case constants.TEXT_OBJECT_TYPES.RISK:
				mPaths.relatedProperty = "RelatedRisks";
				mPaths.relatedLinkProperty = "ObjLinkToRisk";
				mPaths.expand = "RelatedRisks,RelatedRisks/ObjLinkToRisk";
				break;

			case constants.TEXT_OBJECT_TYPES.TRMRISK:
				mPaths.relatedProperty = "RelatedRiskTrm";
				mPaths.relatedLinkProperty = "ObjLinkToRiskTrm";
				mPaths.expand = "RelatedRiskTrm,RelatedRiskTrm/ObjLinkToRiskTrm";
				break;

			case constants.TEXT_OBJECT_TYPES.RISKISSUE:
				mPaths.relatedProperty = "RelatedRiskIssues";
				mPaths.relatedLinkProperty = "ObjLinkToRiskIssue";
				mPaths.expand = "RelatedRiskIssues,RelatedRiskIssues/ObjLinkToRiskIssue";
				break;

			case constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE:
				mPaths.relatedProperty = "RelatedStrategicObjectives";
				mPaths.relatedLinkProperty = "ObjLinkToStratObj";
				mPaths.expand = "RelatedStrategicObjectives,RelatedStrategicObjectives/ObjLinkToStratObj";
				break;

			case constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR:
				mPaths.relatedProperty = "RelatedIndicators";
				mPaths.relatedLinkProperty = "ObjLinkToIndPerVar";
				mPaths.expand = "RelatedIndicators,RelatedIndicators/ObjLinkToIndPerVar";
				break;

			case constants.TEXT_OBJECT_TYPES.INDICATOR:
				mPaths.relatedProperty = "RelatedIndicators";
				mPaths.relatedLinkProperty = "ObjLinkToIndicator";
				mPaths.expand = "RelatedIndicators,RelatedIndicators/ObjLinkToIndicator";
				break;

			case constants.TEXT_OBJECT_TYPES.ACTIVITY:
				mPaths.relatedProperty = "RelatedActivities";
				mPaths.relatedLinkProperty = "ObjLinkToActivity";
				mPaths.expand = "RelatedActivities,RelatedActivities/ObjLinkToActivity";
				break;

			case constants.TEXT_OBJECT_TYPES.FINDING:
				mPaths.relatedProperty = "RelatedFindings";
				mPaths.relatedLinkProperty = "ObjLinkToFinding";
				mPaths.expand = "RelatedFindings,RelatedFindings/ObjLinkToFinding";
				break;

			case constants.TEXT_OBJECT_TYPES.CHART:
				mPaths.relatedProperty = "Charts";
				mPaths.relatedLinkProperty = "";
				mPaths.expand = "";
				break;

			case constants.TEXT_OBJECT_TYPES.LISTS:
				mPaths.relatedProperty = "AssuranceLists";
				mPaths.relatedLinkProperty = "";
				mPaths.expand = "";
				break;

			case constants.TEXT_OBJECT_TYPES.MEETING:
				mPaths.relatedProperty = "RelatedMeetings";
				mPaths.relatedLinkProperty = "ObjLinkToMeeting";
				mPaths.expand = "RelatedMeetings,RelatedMeetings/ObjLinkToMeeting";
				break;

			case constants.TEXT_OBJECT_TYPES.TASK:
				mPaths.relatedProperty = "";
				mPaths.relatedLinkProperty = "";
				mPaths.expand = "Tasks,Tasks/Responsibles,Tasks/Links";
				break;

			default:
				throw new Error("Unknown Object Type");
		}

		return mPaths;
	};

	RelatedObjectsUtil.createRelations = function(oModel, sTextObjectPath, mObjects, fnCallback) {


		let aTypes = Object.keys(mObjects);
		for (let i = 0; i < aTypes.length; ++i) {
			let sType = aTypes[i];

			let sCreatePath = sTextObjectPath + "/" + RelatedObjectsUtil.getRelationPaths(sType).relatedProperty;
			if (sType === constants.TEXT_OBJECT_TYPES.CHART) {
				mObjects[aTypes[i]].forEach(RelatedObjectsUtil._createChartRelation.bind(null, oModel, sCreatePath));
			} else if (sType === constants.TEXT_OBJECT_TYPES.LISTS) {
				mObjects[aTypes[i]].forEach(RelatedObjectsUtil._createAssuranceListRelation.bind(null, oModel, sCreatePath));
			} else {
				let sIdProperty = sType === constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR ? "IndVarID" : "ID";
				mObjects[aTypes[i]].forEach(RelatedObjectsUtil._createRelation.bind(null, oModel, sCreatePath, sIdProperty));
			}
		}

		oModel.submitChanges({
			groupId: "relations",
			success: fnCallback
		});

	};

	RelatedObjectsUtil._createRelation = function(oModel, sRelationPath, sIdProperty, mTextObject) {
		let oLinkData = {
			"ObjIDTo": mTextObject[sIdProperty],
			"MISSolutionIDTo": mTextObject.MISSolutionID
		};
		oModel.create(sRelationPath, oLinkData, {
			groupId: "relations"
		});
	};

	RelatedObjectsUtil._createAssuranceListRelation = function(oModel, sRelationPath, mTextObject) {
		let oLinkData = {
			"OrgID": mTextObject.OrgID,
			"ObjectMISSolutionID": mTextObject.MISSolutionID,
			"ListType": mTextObject.ListType
		};
		oModel.create(sRelationPath, oLinkData, {
			groupId: "relations"
		});
	};

	RelatedObjectsUtil._createChartRelation = function(oModel, sRelationPath, mTextObject) {
		let oLinkData = {
			"OrgID": mTextObject.OrgID,
			"ObjectMISSolutionID": mTextObject.MISSolutionID,
			"ChartType": mTextObject.ChartType === constants.CHART_OPTIONS.BI ? constants.CHART_OPTIONS.MATRIX : mTextObject.ChartType
		};
		if (mTextObject.SubChartType && mTextObject.SubChartType !== "") {
			oLinkData.SubChartType = mTextObject.SubChartType;
		}
		oModel.create(sRelationPath, oLinkData, {
			groupId: "relations"
		});
	};

	return RelatedObjectsUtil;

}, true);