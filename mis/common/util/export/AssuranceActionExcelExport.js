/* global saveAs */
/* eslint-disable complexity */
sap.ui.define([
	"mis/common/textObject/formatter",
	"sap/ui/model/Filter", "sap/ui/model/Sorter", "sap/ui/model/type/Date", "sap/ui/model/type/DateTime",
	"sap/ui/export/library",
	"sap/ui/export/Spreadsheet",
	"mis/common/constants/constants",
], function(
	formatter,
	Filter, Sorter, DateType, DateTimeType, exportLibrary, Spreadsheet, constants
) {
	"use strict";

	const aColumnTitles = [
		// Action
		"GUID",
		"Org. Structure",
		"Organizational Unit",
		"Perspective",
		"Strategic Pillars",
		"Notification",
		"Title",
		"Responsible",
		"Due Date",
		"Initial Due Date",
		"Start Date",
		"End Date",
		"Completion",
		"Outcome",
		"Priority",
		"Tag",
		"Status",
		"Purpose & Desired Outcome",
		"Describe Action",
		"Comments",
		"Action Summary",
		"Last Changed",
		"Visits",
		"Security Classification",
		"Display title of object for users who do not have access",
		// Finding
		"Finding GUID",
		"Finding Org. Structure",
		"Finding Organizational Unit",
		"Finding Title",
		"Finding Responsible",
		"Finding Classification",
		"Finding Status",
		"Finding Function Area",
		"Finding Process Area",
		"Finding Risk Category",
		"Finding Performance Standard ID",
		"Finding Performance Standard",
		"Finding Plant",
		"Finding Plant Description",
		"Finding Start Date",
		"Finding End Date",
		"Finding Condition",
		"Finding Criteria",
		"Finding Consequence",
		"Finding Cause",
		"Finding Recommendation",
		"Finding Closing Criteria",
		"Finding Learnings",
		"Finding Tag",
		"Finding Last Change",
		"Finding Visits",
		"Finding Security Classification",
		"Display title of object for users who do not have access",
		// Activity
		"Activity GUID",
		"Activity Org. Structure",
		"Activity Organizational Unit",
		"Activity Notification",
		"Activity Title",
		"Activity Owner",
		"Activity Responsible",
		"Activity Contributor",
		"Activity Status",
		"Activity Type",
		"Activity Rating",
		"Activity Function Area",
		"Activity Process Area",
		"Activity Risk Category",
		"Activity Company",
		"Activity External Assurance Provider",
		"Activity Assurance Provider",
		"Activity Org Unit (In Scope)",
		"Activity Org Unit (Reported)",
		"Activity Start Date",
		"Activity End Date",
		"Activity Due Date For Submit",
		"Activity Description",
		"Activity Executive Summary",
		"Activity CAI Learning",
		"Activity Learnings",
		"Activity Tag",
		"Activity Last Change",
		"Activity Visits",
		"Activity Security Classification",
		"Display title of object for users who do not have access"
	];

	const aColProp = [
		"actionID",
		"actionOrgNameShort",
		"actionOrgNameShared",
		"actionPerspective",
		"actionStrategicPillar",
		"actionNotification",
		"actionExportTitle",
		"actionPersonResponsible",
		"actionDueDate",
		"actionInitialDueDate",
		"actionStartDate",
		"actionEndDate",
		"actionCompletionRate",
		"actionOutcome",
		"actionPriority",
		"actionGrouping",
		"actionStatus",
		"actionPurpose",
		"actionDescribe",
		"actionComments",
		"actionDescription",
		"actionChangedAt",
		"actionAccessCounter",
		"actionSecurityClassification",
		"actionRestrictionOnlyTitleDisplay",
		"findingID",
		"findingOrgNameShort",
		"findingOrgNameShared",
		"findingExportTitle",
		"findingPersonResponsible",
		"findingClassification",
		"findingStatus",
		"findingFunctionArea",
		"findingProcessArea",
		"findingRisksCategory",
		"findingPerformanceStandardID",
		"findingPerformanceStandard",
		"findingPlantID",
		"findingPlantDesc",
		"findingStartDate",
		"findingEndDate",
		"findingCondition",
		"findingCriteria",
		"findingConsequence",
		"findingCause",
		"findingRecommendation",
		"findingClosingCriteria",
		"findingLearnings",
		"findingGrouping",
		"findingChangedAt",
		"findingAccessCounter",
		"findingSecurityClassification",
		"findingRestrictionOnlyTitleDisplay",
		"activityID",
		"activityOrgNameShort",
		"activityOrgNameShared",
		"activityNotification",
		"activityExportTitle",
		"activityOwnerFullName",
		"activityResponsibleFullName",
		"activityContributor",
		"activityStatus",
		"activityType",
		"activityRating",
		"activityFunctionArea",
		"activityProcessArea",
		"activityRiskCategory",
		"activityCompany",
		"activityExternalAssuranceProvider",
		"activityAssuranceProvider",
		"activityOrgUnit",
		"activityOrgUnitReported",
		"activityStartDate",
		"activityEndDate",
		"activityDueDate",
		"activityDescription",
		"activityExecutiveSummary",
		"activityCAILearning",
		"activityLearning",
		"activityGrouping",
		"activityChangedAt",
		"activityAccessCounter",
		"activitySecurityClassification",
		"activityRestrictionOnlyTitleDisplay"
	];


	let sExpand =
		"PersonResponsibles" +
		",AccessCount";


	const oDateTypeShort = new DateType({
		UTC: true,
		style: "short"
	});

	const oDateTimeTypeShort = new DateTimeType({
		UTC: true,
		style: "short"
	});


	const AssuranceActionExcelExport = {

		getData: function(oODataModel, oBindingInfo, aFilter) {
			const aFilters = aFilter ? aFilter : [].concat(
				oBindingInfo.binding.aFilters,
				oBindingInfo.binding.aApplicationFilters
			);
			const aSorters = oBindingInfo.binding.aSorters;

			return new Promise((fnResolve, fnReject) => {
				oODataModel.setSizeLimit(99999999);
				oODataModel.read("/ActionSet", {
					filters: aFilters,
					sorters: aSorters,
					urlParameters: {
						"$expand": sExpand
					},
					success: fnResolve,
					error: fnReject
				});
				oODataModel.setSizeLimit(100);
			});
		},

		formatProperties: function(aOriginalRows) {
			var oODataJSONModel = new sap.ui.model.json.JSONModel();
			let aExportRows = [];

			let mAction = aOriginalRows.results;
			for (let i = 0; i < mAction.length; i++) {
				let aExportRow = [];
				let bAuthOnly = mAction[i].ChangeProperties.AuthOnlyTitleDisplay;

				//ACTION CELLS

				const sChangedAt = mAction[i].ChangedAtSubVersion ? mAction[i].ChangedAtSubVersion : mAction[i].ChangedAt;
				// GUID
				aExportRow.actionID = bAuthOnly ? "" : mAction[i].ID;
				// Org. Structure
				aExportRow.actionOrgNameShort = mAction[i].SharedOrgNameShort;
				// Organizational Unit
				aExportRow.actionOrgNameShared = formatter.formatterOrgName(mAction[i].SharedOrgName, mAction[i].OrgName);
				// Perspective
				aExportRow.actionPerspective = mAction[i].Perspective;
				// Strategic Pillar
				aExportRow.actionStrategicPillar = mAction[i].StrategicPillar;
				// Notification
				aExportRow.actionNotification = bAuthOnly ? "" : formatter.notificationsPlaintext(mAction[i].NotificationProperties);
				// Title
				aExportRow.actionExportTitle = formatter.formatterSharedTextObject(mAction[i]) + mAction[i].Subject;
				// Responsible
				aExportRow.actionPersonResponsible = bAuthOnly ? "" : mAction[i].PersonResponsibles.results.map(mObject => mObject.FullName).join(", ");
				// Due Date
				aExportRow.actionDueDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction[i].DueDate, "string");
				// Initial Due Date
				aExportRow.actionInitialDueDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction[i].InitialDueDate, "string");
				// Start Date
				aExportRow.actionStartDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction[i].StartDate, "string");
				// End Date
				aExportRow.actionEndDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction[i].EndDate, "string");
				// Completion
				aExportRow.actionCompletionRate = bAuthOnly ? "" : formatter.formatterPercToDec(mAction[i].CompletionRate);
				// Outcome
				aExportRow.actionOutcome = bAuthOnly ? "" : mAction[i].Outcome;
				// Priority
				aExportRow.actionPriority = bAuthOnly ? "" : mAction[i].Priority;
				// Tag
				aExportRow.actionGrouping = bAuthOnly ? "" : mAction[i].Grouping;
				// Status
				aExportRow.actionStatus = bAuthOnly ? "" : mAction[i].Status;
				//Purpose & desired outcome
				aExportRow.actionPurpose = bAuthOnly ? "" : formatter.formatterRichtextToExportString(mAction[i].PurposeDesiredOutcome);
				//Describe Action
				aExportRow.actionDescribe = bAuthOnly ? "" : formatter.formatterRichtextToExportString(mAction[i].DescribeAction);
				//Coments
				aExportRow.actionComments = bAuthOnly ? "" : formatter.formatterRichtextToExportString(mAction[i].Comments);
				// Description
				aExportRow.actionDescription = bAuthOnly ? "" : formatter.formatterRichtextToExportString(mAction[i].Description);
				// Last Changed
				aExportRow.actionChangedAt = bAuthOnly ? "" : oDateTimeTypeShort.formatValue(sChangedAt, "string");
				// Visits
				aExportRow.actionAccessCounter = bAuthOnly ? "" : mAction[i].AccessCount.AccessCounter;
				// Security Classification
				aExportRow.actionSecurityClassification = bAuthOnly ? "" : mAction[i].SecurityClassification;
				// Display title of object for users who do not have access
				aExportRow.actionRestrictionOnlyTitleDisplay = bAuthOnly ? "" : (mAction[i].ChangeProperties.RestrictionOnlyTitleDisplay ? "yes" : "no");

				//FINDING CELL

				// Finding GUID
				aExportRow.findingID = bAuthOnly ? "" : mAction[i].ExpandedFinding.ID;
				// Finding Org. Structure
				aExportRow.findingOrgNameShort = mAction[i].ExpandedFinding.SharedOrgnameShort;
				// Finding Organizational Unit
				aExportRow.findingOrgNameShared = formatter.formatterOrgName(mAction[i].ExpandedFinding.SharedOrgName, mAction[i].ExpandedFinding.OrgName);
				// Finding Title
				aExportRow.findingExportTitle = formatter.formatterSharedTextObject(mAction[i].ExpandedFinding) + mAction[i].ExpandedFinding.Subject;
				// Finding Responsible
				aExportRow.findingPersonResponsible = bAuthOnly ? "" : mAction[i].ExpandedFinding.PersonResponsibles;
				// Finding Classification
				aExportRow.findingClassification = bAuthOnly ? "" : mAction[i].ExpandedFinding.Classification;
				// Finding Status
				aExportRow.findingStatus = bAuthOnly ? "" : mAction[i].ExpandedFinding.Status;
				// Finding Process Area
				aExportRow.findingProcessArea = bAuthOnly ? "" : mAction[i].ExpandedFinding.ProcessArea;
				// Finding Function Area
				aExportRow.findingFunctionArea = bAuthOnly ? "" : mAction[i].ExpandedFinding.FunctionArea;
				// Finding Function Area
				aExportRow.findingFunctionAreaShort = bAuthOnly ? "" : mAction[i].ExpandedFinding.FunctionAreaShort;
				// Finding Risk Category
				aExportRow.findingRisksCategory = bAuthOnly ? "" : mAction[i].ExpandedFinding.RiskCategory;
				// Finding Performance Standard ID
				aExportRow.findingPerformanceStandardID = bAuthOnly ? "" : mAction[i].ExpandedFinding.PerformanceStandardID;
				// Finding Performance Standard
				aExportRow.findingPerformanceStandard = bAuthOnly ? "" : mAction[i].ExpandedFinding.PerformanceStandard;
				//finding plant ID
				aExportRow.findingPlantID = bAuthOnly ? "" : mAction[i].ExpandedFinding.PlantID;
				//Finding Plant Desciprtion
				aExportRow.findingPlantDesc = bAuthOnly ? "" : mAction[i].ExpandedFinding.Plant;

				// Finding Start Date
				aExportRow.findingStartDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction[i].ExpandedFinding.StartDate, "string");
				// Finding End Date
				aExportRow.findingEndDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction[i].ExpandedFinding.EndDate, "string");
				// Finding Condition
				aExportRow.findingCondition = bAuthOnly ? "" : mAction[i].ExpandedFinding.Conditioning;
				// Finding Criteria
				aExportRow.findingCriteria = bAuthOnly ? "" : mAction[i].ExpandedFinding.Criteria;
				// Finding Consequence
				aExportRow.findingConsequence = bAuthOnly ? "" : mAction[i].ExpandedFinding.Consequence;
				// Finding Cause
				aExportRow.findingCause = bAuthOnly ? "" : mAction[i].ExpandedFinding.Cause;
				// Finding Recommendation
				aExportRow.findingRecommendation = bAuthOnly ? "" : mAction[i].ExpandedFinding.Recommendations;
				// Finding Closing Criteria
				aExportRow.findingClosingCriteria = bAuthOnly ? "" : mAction[i].ExpandedFinding.ClosingCriteria;
				// Finding Learnings
				aExportRow.findingLearnings = bAuthOnly ? "" : mAction[i].ExpandedFinding.Learnings;
				// Finding Tag
				aExportRow.findingGrouping = bAuthOnly ? "" : mAction[i].ExpandedFinding.Grouping;
				// Finding Last Change
				aExportRow.findingChangedAt = bAuthOnly ? "" : oDateTimeTypeShort.formatValue(mAction[i].ExpandedFinding.ChangedAt, "string");
				// Finding Visits
				aExportRow.findingAccessCounter = bAuthOnly ? "" : mAction[i].ExpandedFinding.AccessCounter;
				// Finding Security Classification
				aExportRow.findingSecurityClassification = bAuthOnly ? "" : mAction[i].ExpandedFinding.SecurityClassification;
				// Display title of object for users who do not have access
				aExportRow.findingRestrictionOnlyTitleDisplay = bAuthOnly ? "" : (mAction[i].ExpandedFinding.RestrictionOnlyTitleDisplay ? "yes" :
					"no");

				//ACTIVITY CELL
				aExportRow.activityID = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.ID;
				// Activity Org. Structure
				aExportRow.activityOrgNameShort = mAction[i].ExpandedFindingActivity.SharedOrgnameShort;
				// Activity Organizational Unit
				aExportRow.activityOrgNameShared = formatter.formatterOrgName(mAction[i].ExpandedFindingActivity.SharedOrgName, mAction[i].ExpandedFindingActivity
					.OrgName);
				// Activity Notification
				aExportRow.activityNotification = bAuthOnly ? "" : formatter.notificationsPlaintext(mAction[i].ExpandedFindingActivity.NotificationProperties);
				// Activity Title
				aExportRow.activityExportTitle = formatter.formatterSharedTextObject(mAction[i].ExpandedFindingActivity) + mAction[i].ExpandedFindingActivity
					.Subject;
				// Activity Owner
				aExportRow.activityOwnerFullName = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.PersonOwner;
				// Activity Responsible
				aExportRow.activityResponsibleFullName = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.PersonRespShortName;
				// Activity Contributor
				aExportRow.activityContributor = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.Contributor;
				// Activity Status
				aExportRow.activityStatus = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.Status;
				// Activity Rating
				aExportRow.activityRating = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.Rating;
				// Activity Type
				aExportRow.activityType = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.TypeText;
				// Activity Process Area
				aExportRow.activityProcessArea = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.ProcessArea;
				// Activity Function Area
				aExportRow.activityFunctionArea = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.FunctionArea;
				// Activity Function Area
				aExportRow.activityFunctionAreaShort = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.FunctionAreaShort;
				// Activity Risk Category
				aExportRow.activityRiskCategory = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.RiskCategory;
				// Activity Company
				aExportRow.activityCompany = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.Company;
				// Activity External Assurance Provider
				aExportRow.activityExternalAssuranceProvider = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.ExtAssuranceProvider;
				// Activity Assurance Provider
				aExportRow.activityAssuranceProvider = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.AssuranceProvider;
				// Activity Org Unit (audited)
				aExportRow.activityOrgUnit = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.OrgUnit;
				// Activity Org Unit (reported)
				aExportRow.activityOrgUnitReported = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.OrgUnitsReported;
				// Activity Start Date
				aExportRow.activityStartDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction[i].ExpandedFindingActivity.StartDate, "string");
				// Activity End Date
				aExportRow.activityEndDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction[i].ExpandedFindingActivity.EndDate, "string");
				// Activity Due Date
				aExportRow.activityDueDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction[i].ExpandedFindingActivity.DueDate, "string");
				// Activity Description
				aExportRow.activityDescription = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.Description;
				// Activity Executive Summary
				aExportRow.activityExecutiveSummary = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.ExecutiveSummary;
				// Activity CAI Learning
				aExportRow.activityCAILearning = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.CoaLearning;
				// Activity Learnings
				aExportRow.activityLearning = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.Learning;
				// Activity Tag
				aExportRow.activityGrouping = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.Grouping;
				// Activity Last Change
				aExportRow.activityChangedAt = bAuthOnly ? "" : oDateTimeTypeShort.formatValue(mAction[i].ExpandedFindingActivity.ChangedAt, "string");
				// Activity Visits
				aExportRow.activityAccessCounter = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.AccessCounter;
				// Activity Security Classification
				aExportRow.activitySecurityClassification = bAuthOnly ? "" : mAction[i].ExpandedFindingActivity.SecurityClassification;
				// Display title of object for users who do not have access
				aExportRow.activityRestrictionOnlyTitleDisplay = bAuthOnly ? "" : (mAction[i].ExpandedFindingActivity.RestrictionOnlyTitleDisplay ?
					"yes" : "no");


				aExportRows.push(aExportRow);

			}
			oODataJSONModel.setData(aExportRows);
			return oODataJSONModel;
		},

		formatPropertiesA2A: function(aOriginalRows) {
			var oODataJSONModel = new sap.ui.model.json.JSONModel();
			let aExportRows = [];
			for (let i = 0; i < aOriginalRows.results.length; i++) {
				let mAction = aOriginalRows.results[i];
				const aFindings = mAction.RelatedFindings.results.map(mLink => mLink.ObjLinkToFinding);
				for (let n = 0; n < aFindings.length; n++) {
					let aExportRow = {};
					// Get Finding
					const mFinding = aFindings[n];
					// Get Finding Activity
					const mActivity = mFinding.RelatedActivities.results.length > 0 ? mFinding.RelatedActivities.results[0].ObjLinkToActivity : undefined;

					let bAuthOnly = mAction.ChangeProperties.AuthOnlyTitleDisplay;

					//ACTION CELLS

					const sChangedAt = mAction.ChangedAtSubVersion ? mAction.ChangedAtSubVersion : mAction.ChangedAt;
					// GUID
					aExportRow.actionID = bAuthOnly ? "" : mAction.ID;
					// Org. Structure
					aExportRow.actionOrgNameShort = mAction.SharedOrgNameShort;
					// Organizational Unit
					aExportRow.actionOrgNameShared = formatter.formatterOrgName(mAction.SharedOrgName, mAction.OrgName);
					// Perspective
					aExportRow.actionPerspective = mAction.Perspective;
					// Strategic Pillar
					aExportRow.actionStrategicPillar = mAction.StrategicPillar;
					// Notification
					aExportRow.actionNotification = bAuthOnly ? "" : formatter.notificationsPlaintext(mAction.NotificationProperties);
					// Title
					aExportRow.actionExportTitle = formatter.formatterSharedTextObject(mAction) + mAction.Subject;
					// Responsible
					aExportRow.actionPersonResponsible = bAuthOnly ? "" : mAction.PersonResponsibles.results.map(mObject => mObject.FullName).join(", ");;
					// Due Date
					aExportRow.actionDueDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.DueDate, "string");
					// Initial Due Date
					aExportRow.actionInitialDueDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.InitialDueDate, "string");
					// Start Date
					aExportRow.actionStartDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.StartDate, "string");
					// End Date
					aExportRow.actionEndDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.EndDate, "string");
					// Completion
					aExportRow.actionCompletionRate = bAuthOnly ? "" : formatter.formatterPercToDec(mAction.CompletionRate);
					// Outcome
					aExportRow.actionOutcome = bAuthOnly ? "" : mAction.Outcome;
					// Priority
					aExportRow.actionPriority = bAuthOnly ? "" : mAction.Priority;
					// Tag
					aExportRow.actionGrouping = bAuthOnly ? "" : mAction.Grouping;
					// Status
					aExportRow.actionStatus = bAuthOnly ? "" : mAction.Status;
					//Purpose & desired outcome
					aExportRow.actionPurpose = bAuthOnly ? "" : formatter.formatterRichtextToExportString(mAction.PurposeDesiredOutcome);
					//Describe Action
					aExportRow.actionDescribe = bAuthOnly ? "" : formatter.formatterRichtextToExportString(mAction.DescribeAction);
					//Coments
					aExportRow.actionComments = bAuthOnly ? "" : formatter.formatterRichtextToExportString(mAction.Comments);
					// Description
					aExportRow.actionDescription = bAuthOnly ? "" : formatter.formatterRichtextToExportString(mAction.Description);
					// Last Changed
					aExportRow.actionChangedAt = bAuthOnly ? "" : oDateTimeTypeShort.formatValue(sChangedAt, "string");
					// Visits
					aExportRow.actionAccessCounter = bAuthOnly ? "" : mAction.AccessCount.AccessCounter;
					// Security Classification
					aExportRow.actionSecurityClassification = bAuthOnly ? "" : mAction.SecurityClassification;
					// Display title of object for users who do not have access
					aExportRow.actionRestrictionOnlyTitleDisplay = bAuthOnly ? "" : (mAction.ChangeProperties.RestrictionOnlyTitleDisplay ? "yes" : "no");

					//FINDING CELL

					// Finding GUID
					aExportRow.findingID = bAuthOnly ? "" : mFinding.ID;
					// Finding Org. Structure
					aExportRow.findingOrgNameShort = mFinding.SharedOrgNameShort;
					// Finding Organizational Unit
					aExportRow.findingOrgNameShared = formatter.formatterOrgName(mFinding.SharedOrgName, mFinding.OrgName);
					// Finding Title
					aExportRow.findingExportTitle = formatter.formatterSharedTextObject(mFinding) + mFinding.Subject;
					// Finding Responsible
					aExportRow.findingPersonResponsible = bAuthOnly ? "" : mFinding.PersonResponsibles.results.map(mObject => mObject.FullName).join(", ");
					// Finding Classification
					aExportRow.findingClassification = bAuthOnly ? "" : mFinding.AssuranceClassification.Classification;
					// Finding Status
					aExportRow.findingStatus = bAuthOnly ? "" : mFinding.Status.Text;
					// Finding Process Area
					aExportRow.findingProcessArea = bAuthOnly ? "" : mFinding.ProcessAreas.results.map(mObject => mObject.ProcessArea).join(", ");
					// Finding Function Area
					aExportRow.findingFunctionArea = bAuthOnly ? "" : mFinding.FunctionAreas.results.map(mObject => mObject.FunctionArea).join(", ");
					// Finding Risk Category
					aExportRow.findingRisksCategory = bAuthOnly ? "" : mFinding.RiskCategories.results.map(mObject => mObject.RiskCategory).join(", ");
					// Finding Performance Standard ID
					aExportRow.findingPerformanceStandardID = bAuthOnly ? "" : mFinding.PerformanceStandard.results.map(mObject => mObject.PerfStandardID).join(
						", ");
					// Finding Performance Standard
					aExportRow.findingPerformanceStandard = bAuthOnly ? "" : mFinding.PerformanceStandard.results.map(mObject => mObject.PerfStandard).join(", ");
					//finding plant ID
					aExportRow.findingPlantID = bAuthOnly ? "" : mFinding.RelatedPlantID.results.map(mObject => mObject.PlantID).join(", ");
					//Finding Plant Desciprtion
					aExportRow.findingPlantDesc = bAuthOnly ? "" : mFinding.RelatedPlantID.results.map(mObject => mObject.PlantDesc).join(", ");

					// Finding Start Date
					aExportRow.findingStartDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mFinding.StartDate, "string");
					// Finding End Date
					aExportRow.findingEndDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mFinding.EndDate, "string");
					// Finding Condition
					aExportRow.findingCondition = bAuthOnly ? "" : mFinding.Condition;
					// Finding Criteria
					aExportRow.findingCriteria = bAuthOnly ? "" : mFinding.Criteria;
					// Finding Consequence
					aExportRow.findingConsequence = bAuthOnly ? "" : mFinding.Consequence;
					// Finding Cause
					aExportRow.findingCause = bAuthOnly ? "" : mFinding.Cause;
					// Finding Recommendation
					aExportRow.findingRecommendation = bAuthOnly ? "" : mFinding.Recommendations;
					// Finding Closing Criteria
					aExportRow.findingClosingCriteria = bAuthOnly ? "" : mFinding.ClosingCriteria;
					// Finding Learnings
					aExportRow.findingLearnings = bAuthOnly ? "" : mFinding.Learnings;
					// Finding Tag
					aExportRow.findingGrouping = bAuthOnly ? "" : mFinding.Grouping;
					// Finding Last Change
					aExportRow.findingChangedAt = bAuthOnly ? "" : oDateTimeTypeShort.formatValue(mFinding.ChangedAt, "string");
					// Finding Visits
					aExportRow.findingAccessCounter = bAuthOnly ? "" : mFinding.AccessCount.AccessCounter;
					// Finding Security Classification
					aExportRow.findingSecurityClassification = bAuthOnly ? "" : mFinding.SecurityClassification;
					// Display title of object for users who do not have access
					aExportRow.findingRestrictionOnlyTitleDisplay = bAuthOnly ? "" : (mFinding.ChangeProperties.RestrictionOnlyTitleDisplay ? "yes" : "no");

					//ACTIVITY CELL

					if (mActivity) {

						aExportRow.activityID = bAuthOnly ? "" : mActivity.ID;
						// Activity Org. Structure
						aExportRow.activityOrgNameShort = mActivity.SharedOrgNameShort;
						// Activity Organizational Unit
						aExportRow.activityOrgNameShared = formatter.formatterOrgName(mActivity.SharedOrgName, mActivity.OrgName);
						// Activity Notification
						aExportRow.activityNotification = bAuthOnly ? "" : formatter.notificationsPlaintext(mActivity.NotificationProperties);
						// Activity Title
						aExportRow.activityExportTitle = formatter.formatterSharedTextObject(mActivity) + mActivity.Subject;
						// Activity Owner
						aExportRow.activityOwnerFullName = bAuthOnly ? "" : mActivity.PersonOwner.FullName;
						// Activity Responsible
						aExportRow.activityResponsibleFullName = bAuthOnly ? "" : mActivity.PersonResponsible.FullName;
						// Activity Contributor
						aExportRow.activityContributor = bAuthOnly ? "" : mActivity.Contributors.results.map(mObject => mObject.FullName).join(", ");
						// Activity Status
						aExportRow.activityStatus = bAuthOnly ? "" : mActivity.Status.Text;
						// Activity Rating
						aExportRow.activityRating = bAuthOnly ? "" : mActivity.ActivityRating.Rating;
						// Activity Type
						aExportRow.activityType = bAuthOnly ? "" : mActivity.ActivityType.Text;
						// Activity Process Area
						aExportRow.activityProcessArea = bAuthOnly ? "" : mActivity.ProcessAreas.results.map(mObject => mObject.ProcessArea).join(", ");
						// Activity Function Area
						aExportRow.activityFunctionArea = bAuthOnly ? "" : mActivity.FunctionAreas.results.map(mObject => mObject.FunctionArea).join(", ");
						// Activity Risk Category
						aExportRow.activityRiskCategory = bAuthOnly ? "" : mActivity.RiskCategories.results.map(mObject => mObject.RiskCategory).join(", ");
						// Activity Company
						aExportRow.activityCompany = bAuthOnly ? "" : mActivity.Company;
						// Activity External Assurance Provider
						aExportRow.activityExternalAssuranceProvider = bAuthOnly ? "" : mActivity.ExternalAssuranceProviders.results.map(mObject => mObject
							.ExtAssuranceProvider).join(", ");
						// Activity Assurance Provider
						aExportRow.activityAssuranceProvider = bAuthOnly ? "" : mActivity.AssuranceProvider;
						// Activity Org Unit (audited)
						aExportRow.activityOrgUnit = bAuthOnly ? "" : mActivity.OrgUnits.results.map(mObject => mObject.OrgNameShort).join(", ");
						// Activity Org Unit (reported)
						aExportRow.activityOrgUnitReported = bAuthOnly ? "" : mActivity.OrgUnitsReported.results.map(mObject => mObject.OrgNameShort).join(", ");
						// Activity Start Date
						aExportRow.activityStartDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mActivity.StartDate, "string");
						// Activity End Date
						aExportRow.activityEndDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mActivity.EndDate, "string");
						// Activity Due Date
						aExportRow.activityDueDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mActivity.DueDate, "string");
						// Activity Description
						aExportRow.activityDescription = bAuthOnly ? "" : mActivity.Description;
						// Activity Executive Summary
						aExportRow.activityExecutiveSummary = bAuthOnly ? "" : mActivity.ExecutiveSummary;
						// Activity CAI Learning
						aExportRow.activityCAILearning = bAuthOnly ? "" : mActivity.COALearning;
						// Activity Learnings
						aExportRow.activityLearning = bAuthOnly ? "" : mActivity.Learning;
						// Activity Tag
						aExportRow.activityGrouping = bAuthOnly ? "" : mActivity.Grouping;
						// Activity Last Change
						aExportRow.activityChangedAt = bAuthOnly ? "" : oDateTimeTypeShort.formatValue(mActivity.ChangedAt, "string");
						// Activity Visits
						aExportRow.activityAccessCounter = bAuthOnly ? "" : mActivity.AccessCount.AccessCounter;
						// Activity Security Classification
						aExportRow.activitySecurityClassification = bAuthOnly ? "" : mActivity.SecurityClassification;
						// Display title of object for users who do not have access
						aExportRow.activityRestrictionOnlyTitleDisplay = bAuthOnly ? "" : (mActivity.ChangeProperties.RestrictionOnlyTitleDisplay ? "yes" : "no");
					}

					aExportRows.push(aExportRow);
				}
			}
			oODataJSONModel.setData(aExportRows);
			return oODataJSONModel;
		},

		createColumnConfig: function(sOrigin) {
			var aCols = [];
			var EdmType = exportLibrary.EdmType;
			for (let i = 0; i < aColProp.length; i++) {
				if (sOrigin !== constants.ORIGIN_AREAS.A2A) {
					if (aColProp[i] === "findingFunctionArea" || aColProp[i] === "activityFunctionArea") {
						aCols.push({
							label: aColProp[i] === "findingFunctionArea" ? "Finding Function Area Abbreviation" : "Activity Function Area Abbreviation",
							type: EdmType.String,
							property: aColProp[i] === "findingFunctionArea" ? "findingFunctionAreaShort" : "activityFunctionAreaShort",
							width: 20
						});
					}
				}
				aCols.push({
					label: aColumnTitles[i],
					type: EdmType.String,
					property: aColProp[i],
					width: 20
				});
			}

			return aCols;
		},

		exportToExcel: async function(sOrigin, oODataModel, oBindingInfo, aFilter) {
			if (sOrigin === constants.ORIGIN_AREAS.A2A) {
				sExpand = "PersonResponsibles" +
					",RelatedFindings" +
					",AccessCount" +

					",RelatedFindings/ObjLinkToFinding" +
					",RelatedFindings/ObjLinkToFinding/AccessCount" +
					",RelatedFindings/ObjLinkToFinding/PersonResponsibles" +
					",RelatedFindings/ObjLinkToFinding/ProcessAreas" +
					",RelatedFindings/ObjLinkToFinding/FunctionAreas" +
					",RelatedFindings/ObjLinkToFinding/RiskCategories" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities" +
					",RelatedFindings/ObjLinkToFinding/PerformanceStandard" +
					",RelatedFindings/ObjLinkToFinding/RelatedPlantID" +

					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/AccessCount" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/Contributors" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/OrgUnits" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/OrgUnitsReported" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/PersonOwner" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/PersonResponsible" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/ProcessAreas" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/FunctionAreas" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/ExternalAssuranceProviders" +
					",RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/RiskCategories";
			}

			const aOriginalRows = await AssuranceActionExcelExport.getData(oODataModel, oBindingInfo, aFilter);
			let oExportModel = sOrigin === constants.ORIGIN_AREAS.MYAREA ? this.formatProperties(aOriginalRows) : this.formatPropertiesA2A(aOriginalRows);
			let aExportPath, oSettings, oSheet;
			let aCols = this.createColumnConfig(sOrigin);
			aExportPath = oExportModel.getProperty("/");
			oSettings = {
				workbook: {
					columns: aCols,
					context: {
						sheetName: "MIS Export"
					}
				},
				dataSource: aExportPath,
				fileName: "export_Assurance_Action"
			};

			oSheet = new Spreadsheet(oSettings);
			oSheet.build()
				.then(function() {});


		}
	};

	return AssuranceActionExcelExport;

});