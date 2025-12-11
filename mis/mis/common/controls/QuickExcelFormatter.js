sap.ui.define([
	"mis/common/textObject/formatter",
	"mis/common/util/RelatedActivityFormatter"
], function(_formatter, relatedActivityFormatter) {
	"use strict";

	let quickExcelFormatter = {

		formatProperties: function(oExportModel, oViewName, oModel) {
			let oData = oExportModel.getData();
			let bAuthTitleOnly = true;
			if (oViewName === "mis.features.explorer.main.Risks" || oViewName === "mis.features.a2a.risk.Risk" || oViewName ===
				"mis.features.a2a.riskIssue.RiskAction") {
				oExportModel.exportName = "exportRisks";
				for (let i = 0; i < oData.length; i++) {
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Organization Name
					oData[i].exportOrganizationalUnit = bAuthTitleOnly ? "" : _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//RiskID
					oData[i].RiskID = bAuthTitleOnly ? "" : oData[i].RiskID;
					//General ID
					oData[i].exportSubject = _formatter._formatterSharedOrgForExcel(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//Notification Properties
					oData[i].NotificationProperties = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationProperties);
					//RiskCategory
					oData[i].RiskCategory = bAuthTitleOnly ? "" : oData[i].RiskCategory;
					//Risk Owner
					oData[i].RiskOwner = oData[i].RiskOwner.FullName;
					//Risk Managers
					oData[i].RiskManagers = _formatter.multiplePeople(oModel, oData[i].RiskManagers.results);
					//RiskTypeName
					oData[i].RiskTypeName = bAuthTitleOnly ? "" : oData[i].RiskTypeName;
					//ReferenceValue
					oData[i].ReferenceValue = bAuthTitleOnly ? "" : oData[i].ReferenceValue;
					//RiskFactors
					oData[i].RiskFactors = bAuthTitleOnly ? "" : oData[i].RiskFactors;
					//ImpactDescription
					oData[i].ImpactDescription = bAuthTitleOnly ? "" : oData[i].ImpactDescription;
					//UpsideImpactTotal
					oData[i].UpsideImpactTotal = bAuthTitleOnly ? "" : _formatter.formatterImpact(oData[i].UpsideImpactTotal);
					//DownsideImpactTotal
					oData[i].DownsideImpactTotal = bAuthTitleOnly ? "" : _formatter.formatterImpact(oData[i].DownsideImpactTotal);
					//Currency
					oData[i].Currency = bAuthTitleOnly ? "" : oData[i].Currency;
					//UpsideImpact
					oData[i].UpsideImpact = bAuthTitleOnly ? "" : _formatter.formatterImpact(oData[i].UpsideImpact);
					//DownsideImpact
					oData[i].DownsideImpact = bAuthTitleOnly ? "" : _formatter.formatterImpact(oData[i].DownsideImpact);
					//UpsideProbability
					oData[i].UpsideProbability = bAuthTitleOnly ? "" : _formatter.formatterPercToDec(oData[i].UpsideProbability);
					//DownsideProbability
					oData[i].DownsideProbability = bAuthTitleOnly ? "" : _formatter.formatterPercToDec(oData[i].DownsideProbability);
					//riskFigureUpsideTotol
					oData[i].UpsideFigureTotal = bAuthTitleOnly ? "" : _formatter.formatterFigure(oData[i].RiskCategoryMonetary, oData[i]
						.UpsideFigureTotal);
					//riskFigureDownsideTotal
					oData[i].DownsideFigureTotal = bAuthTitleOnly ? "" : _formatter.formatterFigure(oData[i].RiskCategoryMonetary, oData[i]
						.DownsideFigureTotal);
					//riskFigureUpside
					oData[i].UpsideFigure = bAuthTitleOnly ? "" : _formatter.formatterFigure(oData[i].RiskCategoryMonetary, oData[i]
						.UpsideFigure);
					//riskFigureDownside
					oData[i].DownsideFigure = bAuthTitleOnly ? "" : _formatter.formatterFigure(oData[i].RiskCategoryMonetary, oData[i]
						.DownsideFigure);
					//Trend
					oData[i].Trend = bAuthTitleOnly ? "" : oData[i].Trend;
					//Status
					oData[i].StatusText = bAuthTitleOnly ? "" : oData[i].StatusText;
					//BackgroundKnowledge
					oData[i].BackgroundKnowledge = bAuthTitleOnly ? "" : oData[i].BackgroundKnowledge;
					//ReputationImpact
					oData[i].ReputationalEffect = bAuthTitleOnly ? "" : _formatter.booleanToText(oData[i].ReputationalEffect);
					//USD text
					oData[i].USDText = bAuthTitleOnly ? "" : "USD";
					//StartDate Date
					oData[i].StartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].StartDate);
					//End Date
					oData[i].EndDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].EndDate);
					//General Tag
					oData[i].Grouping = bAuthTitleOnly ? "" : oData[i].Grouping;
					//MarkerName
					oData[i].MarkerName = bAuthTitleOnly ? "" : oData[i].MarkerName;
					//Description
					oData[i].Description = bAuthTitleOnly ? "" : oData[i].Description;
					//MainContributors
					oData[i].MainContributors = bAuthTitleOnly ? "" : oData[i].MainContributors;
					//ProbabilityDescription
					oData[i].ProbabilityDescription = bAuthTitleOnly ? "" : oData[i].ProbabilityDescription;
					//InternalInformation
					oData[i].InternalInformation = bAuthTitleOnly ? "" : oData[i].InternalInformation;
					//Comments
					oData[i].Comments = bAuthTitleOnly ? "" : oData[i].Comments;
					//SecurityClassification
					oData[i].SecurityClassification = bAuthTitleOnly ? "" : oData[i].SecurityClassification;
					//LastChanged Date
					oData[i].ChangedAt = bAuthTitleOnly ? "" : _formatter.showFirstFilledDateTime(oData[i].ChangedAtSubVersion, oData[i].ChangedAt);
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;
					//RiskFactorTypes
					oData[i].RiskFactorTypes = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "FactorType", oData[i].RiskFactorTypes.results);

					let oRelatedActivity = oData[i].RelatedActivities;
					if (oRelatedActivity.results) {
						let sText = "";
						for (let j = 0; j < oRelatedActivity.results.length; ++j) {
							sText += oRelatedActivity.results[j].ObjLinkToActivity.Subject;
							if (j < oRelatedActivity.results.length - 1) {
								sText += ";";
							}
						}
						oData[i].ExportActivity = sText;
					}

				}
			} else if (oViewName === "mis.features.explorer.main.RiskIssues" || oViewName === "mis.features.a2a.riskissue.RiskIssues" || oViewName ===
				"mis.features.a2a.riskIssue.RiskAction") {
				oExportModel.exportName = "export_RiskIssue";
				for (let i = 0; i < oData.length; i++) {
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Organization Name
					oData[i].exportOrganizationalUnit = bAuthTitleOnly ? "" : _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//RiskID
					oData[i].RiskID = bAuthTitleOnly ? "" : oData[i].RiskID;
					//Org Name Short
					oData[i].OrgNameShort = bAuthTitleOnly ? "" : oData[i].OrgNameShort;
					//Notification Properties
					oData[i].NotificationProperties = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationProperties);
					//General ID
					oData[i].exportSubject = _formatter._formatterSharedOrgForExcel(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//Risk Issue Category 1 
					oData[i].RiskIssueCategory1 = bAuthTitleOnly ? "" : oData[i].RiskIssueCategory1;
					//Risk Issue Category 2
					oData[i].RiskIssueCategory2 = bAuthTitleOnly ? "" : oData[i].RiskIssueCategory2;
					//Risk Owner
					oData[i].RiskOwner = oData[i].RiskOwner.FullName;
					//Risk Managers
					oData[i].RiskManagers = _formatter.multiplePeople(oModel, oData[i].RiskManagers.results);
					//Trend
					oData[i].Trend = bAuthTitleOnly ? "" : oData[i].Trend;
					//Status
					oData[i].Status = bAuthTitleOnly ? "" : oData[i].Status;
					//Description
					oData[i].exportDescription = bAuthTitleOnly ? "" : _formatter.formatterRichtextToExportString(oData[i].Description);
					//Importance
					oData[i].Importance = bAuthTitleOnly ? "" : oData[i].Importance;
					//StartDate Date
					oData[i].StartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].StartDate);
					//End Date
					oData[i].EndDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].EndDate);
					//General Tag
					oData[i].Grouping = bAuthTitleOnly ? "" : oData[i].Grouping;
					//Perspective
					oData[i].Perspective = bAuthTitleOnly ? "" : oData[i].Perspective;
					//LastChanged Date
					oData[i].ChangedAt = bAuthTitleOnly ? "" : _formatter.showFirstFilledDateTime(oData[i].ChangedAt);
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;
					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;

					let oRelatedActivity = oData[i].RelatedActivities;
					if (oRelatedActivity.results) {
						let sText = "";
						for (let j = 0; j < oRelatedActivity.results.length; ++j) {
							sText += oRelatedActivity.results[j].ObjLinkToActivity.Subject;
							if (j < oRelatedActivity.results.length - 1) {
								sText += ";";
							}
						}
						oData[i].ExportActivity = sText;
					}

				}

			} else if (oViewName === "mis.features.a2a.trm.TaskRiskMangement" || oViewName === "mis.features.explorer.main.TaskRisks") {
				oExportModel.exportName = "export_Trm";
				for (let i = 0; i < oData.length; i++) {
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Organization Name
					oData[i].exportOrganizationalUnit = bAuthTitleOnly ? "" : _formatter.formatterOrgName(oData[i].SharedOrgname, oData[i]
						.OrgName);
					//RiskID
					oData[i].RiskID = bAuthTitleOnly ? "" : oData[i].RiskID;
					//General ID
					oData[i].exportSubject = _formatter._formatterSharedOrgForExcel(oData[i].SharedOrgname, oData[i]
						.OrgName);
					//RiskID
					oData[i].RiskTrmID = bAuthTitleOnly ? "" : oData[i].RiskTrmID;
					//Notification Properties
					oData[i].NotificationProperties = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationProperties);
					//Risk Owner
					oData[i].RiskOwner = oData[i].RiskOwner.FullName;
					//Risk Managers
					oData[i].TaskRiskManagers = _formatter.multiplePeople(oModel, oData[i].RiskManagers.results);
					//RiskFactorTypes
					oData[i].RiskFactorTypes = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "FactorType", oData[i].RiskFactorTypes.results);
					//RiskFactors
					oData[i].RiskFactors = bAuthTitleOnly ? "" : oData[i].RiskFactors;
					//ImpactDescription
					oData[i].ImpactDescription = bAuthTitleOnly ? "" : oData[i].ImpactDescription;
					//UpsideImpactTotal
					oData[i].UpsideImpact = bAuthTitleOnly ? "" : _formatter._formatterTRMImpact(oData[i].UpsideImpact);
					//DownsideImpactTotal
					oData[i].DownsideImpact = bAuthTitleOnly ? "" : _formatter._formatterTRMDownImpact(oData[i].DownsideImpact);
					//UpsideProbability
					oData[i].UpsideProbability = bAuthTitleOnly ? "" : _formatter.formatterPercToInt(oData[i].UpsideProbability);
					//DownsideProbability
					oData[i].DownsideProbability = bAuthTitleOnly ? "" : _formatter.formatterPercToInt(oData[i].DownsideProbability);
					//Trend
					oData[i].Trend = bAuthTitleOnly ? "" : oData[i].TrendText;
					//Status
					oData[i].Status = bAuthTitleOnly ? "" : oData[i].Status;
					//BackgroundKnowledge
					oData[i].BackgroundKnowledge = bAuthTitleOnly ? "" : oData[i].BackgroundKnowledge;
					//StartDate Date
					oData[i].StartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].StartDate);
					//End Date
					oData[i].EndDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].EndDate);
					//General Tag
					oData[i].Grouping = bAuthTitleOnly ? "" : oData[i].Grouping;
					//Description
					oData[i].Description = bAuthTitleOnly ? "" : oData[i].Description;
					//Description
					oData[i].Delivery = bAuthTitleOnly ? "" : oData[i].Delivery;
					//MainContributors
					oData[i].MainContributors = bAuthTitleOnly ? "" : oData[i].MainContributors;
					//ProbabilityDescription
					oData[i].ProbabilityDescription = bAuthTitleOnly ? "" : oData[i].ProbabilityDescription;
					//Comments
					oData[i].Comments = bAuthTitleOnly ? "" : oData[i].Comments;
					//SecurityClassification
					oData[i].SecurityClassification = bAuthTitleOnly ? "" : oData[i].SecurityClassification;
					//LastChanged Date
					oData[i].ChangedAt = bAuthTitleOnly ? "" : _formatter.showFirstFilledDateTime(oData[i].ChangedAtSubVersion, oData[i].ChangedAt);
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;

				}
			} else if (oViewName === "mis.features.explorer.main.Actions" || oViewName === "mis.features.a2a.Actions" || oViewName ===
				"mis.features.partnerReports.Actions") {
				oExportModel.exportName = "export_Actions";
				for (let i = 0; i < oData.length; i++) {
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Organization Name
					oData[i].exportOrganizationalUnit = _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//Notification Properties
					oData[i].NotificationProperties = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationProperties);
					//General ID
					oData[i].exportTitle = _formatter._formatterSharedOrgForExcel(oData[i].SharedOrgName, oData[i].OrgName);
					//Export First Name
					oData[i].exportPersonResponsible = bAuthTitleOnly ? "" : _formatter.multiplePeople(oModel, oData[i].PersonResponsibles.results);

					//Due Date
					oData[i].DueDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].DueDate);
					//Initial Due Date
					oData[i].InitialDueDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].InitialDueDate);
					//StartDate Date
					oData[i].StartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].StartDate);
					//End Date
					oData[i].EndDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].EndDate);
					//Completion Rate
					oData[i].exportCompletionRate = bAuthTitleOnly ? "" : _formatter.formatterPercToDec(oData[i].CompletionRate);
					//Description
					oData[i].exportDescription = bAuthTitleOnly ? "" : _formatter.formatterRichtextToExportString(oData[i].Description);

					oData[i].Outcome = bAuthTitleOnly ? "" : oData[i].Outcome;
					oData[i].Priority = bAuthTitleOnly ? "" : oData[i].Priority;
					oData[i].Grouping = bAuthTitleOnly ? "" : oData[i].Grouping;
					oData[i].Status = bAuthTitleOnly ? "" : oData[i].Status;
					oData[i].PurposeDesiredOutcome = bAuthTitleOnly ? "" : oData[i].PurposeDesiredOutcome;
					oData[i].DescribeAction = bAuthTitleOnly ? "" : oData[i].DescribeAction;
					oData[i].Comments = bAuthTitleOnly ? "" : oData[i].Comments;

					//LastChanged Date
					oData[i].ChangedAt = bAuthTitleOnly ? "" : _formatter.showFirstFilledDateTime(oData[i].ChangedAtSubVersion, oData[i]
						.ChangedAt);
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;
					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;
				}

			} else if (oViewName === "mis.features.explorer.main.AmbitionStatement") {
				oExportModel.exportName = "export_AmbitionStatement";
				for (let i = 0; i < oData.length; i++) {
					// Organization Name
					oData[i].exportOrganizationalUnit = _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//AccessCounter
					oData[i].exportAccessCounter = oData[i].AccessCount.AccessCounter;
				}

			} else if (oViewName === "mis.features.explorer.main.Meetings" || oViewName === "mis.features.a2a.Meetings" || oViewName ===
				"mis.features.partnerReports.Meetings") {
				oExportModel.exportName = "export_Meetings";
				for (let i = 0; i < oData.length; i++) {
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Organization Name
					oData[i].exportOrganizationalUnit = _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//Notification Properties
					oData[i].NotificationProperties = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationProperties);
					//General ID
					oData[i].exportTitle = _formatter._formatterSharedOrgForExcel(oData[i].SharedOrgName, oData[i].OrgName);
					//StartDate Date
					oData[i].StartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].StartDate);
					//Organizer
					oData[i].Organizers = bAuthTitleOnly ? "" : _formatter.multiplePeople(oModel, oData[i].Organizers.results);
					//Owner
					oData[i].exportOwner = bAuthTitleOnly ? "" : oData[i].Owner.FirstName + " " + oData[i].Owner.LastName;
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;
					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;
				}

			} else if (oViewName === "mis.features.explorer.main.StrategicObjectives") {
				oExportModel.exportName = "export_StrategicObjectives";
				for (let i = 0; i < oData.length; i++) {
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Title Only Display Authorization
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Organization Name
					oData[i].exportOrganizationalUnit = _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//Notification Properties
					oData[i].NotificationProperties = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationProperties);
					//StartDate Date
					oData[i].StartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].StartDate);
					//End Date
					oData[i].EndDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].EndDate);
					//Description
					oData[i].exportDescription = _formatter.formatterRichtextToExportString(oData[i].Description);
					//LastChanged Date
					oData[i].ChangedAt = bAuthTitleOnly ? "" : _formatter.showFirstFilledDateTime(oData[i].ChangedAtSubVersion, oData[i]
						.ChangedAt);
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;
					oData[i].SecurityClassification = bAuthTitleOnly ? "" : oData[i].SecurityClassification;
					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;
				}

			} else if (oViewName === "mis.features.explorer.main.Tasks") {
				oExportModel.exportName = "export_Tasks";
				for (let i = 0; i < oData.length; i++) {
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Organization Name
					oData[i].exportOrganizationalUnit = _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//Notification Properties
					oData[i].NotificationProperties = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationPropertiesTask);
					//TaskResponsibles
					oData[i].TaskResponsibles = bAuthTitleOnly ? "" : _formatter.multiplePeople(oModel, oData[i].TaskResponsibles.results);
					//Action Responsible
					oData[i].exportPersonResponsible = bAuthTitleOnly ? "" : _formatter.multiplePeople(oModel, oData[i].ActionResponsibles.results);
					//StartDate Date
					oData[i].DueDateTask = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].DueDateTask);
					//General ID
					oData[i].exportTitle = bAuthTitleOnly ? "" : _formatter._formatterSharedOrgForExcel(oData[i].SharedOrgName, oData[i].OrgName);
					//Due Date
					oData[i].exportActionInfoDueDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].ActionInfo.DueDate);
					//Start Date
					oData[i].exportActionInfoStartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].ActionInfo.StartDate);
					//End Date
					oData[i].exportActionInfoEndDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].ActionInfo.EndDate);
					//Completion Rate
					oData[i].exportActionInfoCompletionRate = bAuthTitleOnly ? "" : _formatter.formatterPercToDec(oData[i].ActionInfo.CompletionRate);
					//Outcome
					oData[i].exportActionInfoOutcome = bAuthTitleOnly ? "" : oData[i].ActionInfo.OutCome;
					//Priority
					oData[i].exportActionInfoPriority = bAuthTitleOnly ? "" : oData[i].ActionInfo.Priority;
					//Grouping
					oData[i].exportActionInfoGrouping = bAuthTitleOnly ? "" : oData[i].ActionInfo.Grouping;
					//Ststus
					oData[i].exportActionInfoStatus = bAuthTitleOnly ? "" : oData[i].ActionInfo.Status;
					//Description
					oData[i].exportActionInfoDescription = bAuthTitleOnly ? "" : _formatter.formatterRichtextToExportString(oData[i].ActionInfo.Description);
					//Access Counter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].ActionInfo.AccessCounter;
					//Changed At
					oData[i].exportActionInfoChangedAt = bAuthTitleOnly ? "" : (_formatter.dateTimeformatExcel(oData[i].ActionInfo.ChangedAt) + " by " + oData[i]
						.ActionInfo.ChangedByFirstName + " " + oData[i].ActionInfo.ChangedbyLastName);
					//Security Classification
					oData[i].exportActionSecurityClassification = bAuthTitleOnly ? "" : oData[i].ActionInfo.SecurityClassification;
					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;

					oData[i].Subject = bAuthTitleOnly ? "" : oData[i].Subject;
					oData[i].Status = bAuthTitleOnly ? "" : oData[i].Status;
					oData[i].Outcome = bAuthTitleOnly ? "" : oData[i].Outcome;
				}
			} else if (oViewName === "mis.features.explorer.main.Indicators") {
				oExportModel.exportName = "export_Indicators";
				for (let i = 0; i < oData.length; i++) {
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Organization Name
					oData[i].exportOrganizationalUnit = _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//Notification Properties
					oData[i].NotificationProperties = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationProperties);
					//General Subject
					oData[i].exportSubject = _formatter._formatterSharedOrgForExcel(oData[i].SharedOrgName, oData[i]
						.OrgName);
					oData[i].ReportDefinition = bAuthTitleOnly ? "" : oData[i].ReportDefinition;
					oData[i].DefinitionOwner = bAuthTitleOnly ? "" : oData[i].DefinitionOwner;
					oData[i].PeriodName = bAuthTitleOnly ? "" : oData[i].PeriodName;
					oData[i].LastPublishedBy = bAuthTitleOnly ? "" : oData[i].LastPublishedBy;
					oData[i].PublishingMessage = bAuthTitleOnly ? "" : oData[i].PublishingMessage;

					// Generating Method
					oData[i].GeneratingMethod = bAuthTitleOnly ? "" : _formatter.formatterGeneratingMethod(oData[i].GeneratingMethod);
					// Report Technology 
					oData[i].ReportTechName = bAuthTitleOnly ? "" : _formatter.formatterTechnologyName(oData[i].ReportTechIDMain);
					oData[i].ReportTechNameDD = bAuthTitleOnly ? "" : _formatter.formatterTechnologyName(oData[i].ReportTechIDDrilldown);
					oData[i].ReportTechNameTF = bAuthTitleOnly ? "" : _formatter.formatterTechnologyName(oData[i].ReportTechIDTargetForecast);
					// Outcome & Trend
					oData[i].Outcome = bAuthTitleOnly ? "" : _formatter.formatterOutcomeTrend(oData[i].PublishingMode, oData[i].OutcomeTrendSetting, oData[i]
						.Outcome);
					oData[i].Trend = bAuthTitleOnly ? "" : _formatter.formatterOutcomeTrend(oData[i].PublishingMode, oData[i].OutcomeTrendSetting, oData[i].Trend);
					// Indicator Values
					oData[i].Actual = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].Actual);
					oData[i].ActualYtd = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].ActualYtd);
					oData[i].Average12m = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].Average12m);
					oData[i].Forecast = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].Forecast);
					oData[i].Target = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].Target);
					oData[i].IVTarget = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].IVTarget);
					// Publishing Date
					if (oData[i].PublishingStatusID !== "1") {
						oData[i].PublishDate = bAuthTitleOnly ? "" : "Not Published";
					} else {
						oData[i].PublishDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].PublishingDate);
					}
					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;
					oData[i].SecurityClassification = bAuthTitleOnly ? "" : oData[i].SecurityClassification;
				}
			} else if (oViewName === "mis.features.explorer.main.Activities" || oViewName === "mis.features.a2a.assurance.Activities") {
				oExportModel.exportName = "export_AssuranceActivities";
				for (let i = 0; i < oData.length; i++) {
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Organization Name
					oData[i].exportOrganizationalUnit = _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//Notification Properties
					oData[i].NotificationProperties = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationProperties);
					// Assurance Title 
					oData[i].exportSubject = _formatter.formatterSharedTextObject(oData[i]);
					// Assurance Owner
					oData[i].AssuranceOwner = bAuthTitleOnly ? "" : oData[i].PersonOwner.FullName;
					// Assurance Responsible
					oData[i].AssuranceResponsible = bAuthTitleOnly ? "" : oData[i].PersonResponsible.FirstName + " " + oData[i].PersonResponsible.LastName;
					// Assurance Contributors
					oData[i].AssuranceContributors = bAuthTitleOnly ? "" : _formatter.multiplePeople(oModel, oData[i].Contributors.results);
					// Activity Rating
					oData[i].ActivityRating = bAuthTitleOnly ? "" : oData[i].ActivityRating.Rating;
					// Activity Status
					oData[i].ActivityStatus = bAuthTitleOnly ? "" : oData[i].Status.Text;
					// Type
					oData[i].Type = bAuthTitleOnly ? "" : oData[i].ActivityType.Text;
					// Process Area
					oData[i].ProcessArea = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "ProcessArea", oData[i].ProcessAreas.results);
					// Function Area
					oData[i].FunctionArea = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "FunctionArea", oData[i].FunctionAreas.results);
					// Function Area Short
					oData[i].FunctionAreaShort = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "ShortName", oData[i].FunctionAreas.results);
					//Risk Category
					oData[i].RiskCategory = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "RiskCategory", oData[i].RiskCategories.results);
					//Plant
					oData[i].Txtmd = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "Txtmd", oData[i].ActivityPlantID.results);
					// Company
					oData[i].Company = bAuthTitleOnly ? "" : oData[i].Company;
					// AssuranceProvider
					oData[i].AssuranceProvider = bAuthTitleOnly ? "" : oData[i].AssuranceProvider;
					// External AssuranceProvider
					oData[i].ExtAssuranceProvider = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "ExtAssuranceProvider", oData[i]
						.ExternalAssuranceProviders.results);
					// Audited Org Unit
					oData[i].OrgUnitsAudited = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "OrgNameShort", oData[i].OrgUnits.results);
					//Org Unit reported
					oData[i].OrgUnitsReported = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "OrgNameShort", oData[i].OrgUnitsReported.results);
					// Dates
					oData[i].StartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].StartDate);
					oData[i].ActualStartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].ActualStartDate);
					oData[i].EndDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].EndDate);
					oData[i].DueDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].DueDate);
					// Description
					oData[i].Description = bAuthTitleOnly ? "" : oData[i].Description;
					// ExecutiveSummary
					oData[i].ExecutiveSummary = bAuthTitleOnly ? "" : oData[i].ExecutiveSummary;
					// Learning
					oData[i].Learning = bAuthTitleOnly ? "" : oData[i].Learning;
					//CAI Learning
					oData[i].COALearning = bAuthTitleOnly ? "" : oData[i].COALearning;
					// Grouping
					oData[i].Grouping = bAuthTitleOnly ? "" : oData[i].Grouping;
					// ChangedAt
					oData[i].ChangedAt = bAuthTitleOnly ? "" : oData[i].ChangedAt;
					// SecurityClassification
					oData[i].SecurityClassification = bAuthTitleOnly ? "" : oData[i].SecurityClassification;
					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;
					//LastChanged Date
					oData[i].ChangedAt = _formatter.showFirstFilledDateTime(oData[i].ChangedAtSubVersion, oData[i]
						.ChangedAt);

					let oRelatedRisks = oData[i].RelatedRisks;
					if (oRelatedRisks.results) {
						let sText = "";
						for (let j = 0; j < oRelatedRisks.results.length; ++j) {
							sText += oRelatedRisks.results[j].ObjLinkToRisk.Subject;
							if (j < oRelatedRisks.results.length - 1) {
								sText += ";";
							}
						}
						oData[i].ExportRisk = sText;
					}
				}
			} else if (oViewName === "mis.features.explorer.main.Findings" || oViewName === "mis.features.a2a.assurance.Findings") {
				oExportModel.exportName = "export_AssuranceFindings";
				for (let i = 0; i < oData.length; i++) {
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Organization Name
					oData[i].exportOrganizationalUnit = _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i]
						.OrgName);
					//Notification Properties
					oData[i].NotificationProperties = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationProperties);
					// Assurance Title 
					oData[i].exportSubject = bAuthTitleOnly ? "" : _formatter.formatterSharedTextObject(oData[i]);
					// Assurance Responsible
					oData[i].AssuranceResponsible = bAuthTitleOnly ? "" : _formatter.multiplePeople(oModel, oData[i].PersonResponsibles.results);
					// Findings Classification
					oData[i].Classification = bAuthTitleOnly ? "" : oData[i].AssuranceClassification.Classification;
					// Findings Status
					oData[i].FindingStatus = bAuthTitleOnly ? "" : oData[i].Status.Text;
					// Plant ID
					oData[i].PlantID = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "PlantID", oData[i].RelatedPlantID.results);
					// Plant Desciprtion
					oData[i].PlantDesc = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "PlantDesc", oData[i].RelatedPlantID.results);
					// Process Area
					oData[i].ProcessArea = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "ProcessArea", oData[i].ProcessAreas.results);
					// Function Area
					oData[i].FunctionArea = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "FunctionArea", oData[i].FunctionAreas.results);
					// Function Area Short
					oData[i].FunctionAreaShort = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "ShortName", oData[i].FunctionAreas.results);
					//Risk Category
					oData[i].RiskCategory = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "RiskCategory", oData[i].RiskCategories.results);
					// Performance Standard ID
					oData[i].PSid = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "PerfStandardID", oData[i].PerformanceStandard.results);
					// Performance Standard 
					oData[i].PSText = bAuthTitleOnly ? "" : _formatter.multipleObjects(oModel, "PerfStandard", oData[i].PerformanceStandard.results);
					// Dates
					oData[i].StartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].StartDate);
					oData[i].ActualStartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].ActualStartDate);
					oData[i].EndDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].EndDate);
					//Condition
					oData[i].Condition = bAuthTitleOnly ? "" : oData[i].Condition;
					//Criteria
					oData[i].Criteria = bAuthTitleOnly ? "" : oData[i].Criteria;
					//Consequence
					oData[i].Consequence = bAuthTitleOnly ? "" : oData[i].Consequence;
					//Cause
					oData[i].Cause = bAuthTitleOnly ? "" : oData[i].Cause;
					//Recommendation
					oData[i].Recommendations = bAuthTitleOnly ? "" : oData[i].Recommendations;
					//Closing Criteria
					oData[i].ClosingCriteria = bAuthTitleOnly ? "" : oData[i].ClosingCriteria;
					//Learnings
					oData[i].Learnings = bAuthTitleOnly ? "" : oData[i].Learnings;
					//Grouping
					oData[i].Grouping = bAuthTitleOnly ? "" : oData[i].Grouping;
					//LastChanged Date
					oData[i].ChangedAt = bAuthTitleOnly ? "" : _formatter.showFirstFilledDateTime(oData[i].ChangedAtSubVersion, oData[i]
						.ChangedAt);
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;

					/* Related Activity */
					oData[i].ActivityOwner = bAuthTitleOnly ? "" : oData[i].ActivityInfo.OwnerName;
					oData[i].ActivityID = bAuthTitleOnly ? "" : relatedActivityFormatter.id(oData[i].RelatedActivities.results, true);
					oData[i].ActivityOrg = bAuthTitleOnly ? "" : relatedActivityFormatter.orgUnit(oData[i].RelatedActivities.results, true);
					oData[i].ActivityTitle = bAuthTitleOnly ? "" : relatedActivityFormatter.title(oData[i].RelatedActivities.results, true);
					oData[i].ActivityType = bAuthTitleOnly ? "" : relatedActivityFormatter.type(oData[i].RelatedActivities.results, true);
					oData[i].ActivityStatus = bAuthTitleOnly ? "" : relatedActivityFormatter.status(oData[i].RelatedActivities.results, true);
					oData[i].ActivityRating = bAuthTitleOnly ? "" : relatedActivityFormatter.rating(oData[i].RelatedActivities.results, true);
					oData[i].ActivityProcessArea = bAuthTitleOnly ? "" : relatedActivityFormatter.processAreas(oData[i].RelatedActivities.results, true, oModel);
					oData[i].ActivityFunctionArea = bAuthTitleOnly ? "" : relatedActivityFormatter.functionAreas(oData[i].RelatedActivities.results, true, oModel);
					oData[i].ActivityFunctionAreaShort = bAuthTitleOnly ? "" : relatedActivityFormatter.functionAreasShort(oData[i].RelatedActivities.results, true,
						oModel);
					oData[i].ActivityRiskCategory = bAuthTitleOnly ? "" : relatedActivityFormatter.rikCategories(oData[i].RelatedActivities.results, true, oModel);
					oData[i].ActivityCompany = bAuthTitleOnly ? "" : relatedActivityFormatter.company(oData[i].RelatedActivities.results, true);
					oData[i].ActivityExtProvider = bAuthTitleOnly ? "" : relatedActivityFormatter.externalAsuranceProvider(oData[i].RelatedActivities.results,
						true);
					oData[i].ActivityAssuranceProvider = bAuthTitleOnly ? "" : relatedActivityFormatter.asuranceProvider(oData[i].RelatedActivities.results, true);
					oData[i].ActivityOrgUnitAudit = bAuthTitleOnly ? "" : relatedActivityFormatter.orgunits(oData[i].RelatedActivities.results, true);
					oData[i].ActivityOrgUnitReported = bAuthTitleOnly ? "" : relatedActivityFormatter.orgUnitsReported(oData[i].RelatedActivities.results, true);
					oData[i].ActivityDescription = bAuthTitleOnly ? "" : relatedActivityFormatter.description(oData[i].RelatedActivities.results, true);
					oData[i].ActivityExecutiveSummary = bAuthTitleOnly ? "" : relatedActivityFormatter.executiveSummary(oData[i].RelatedActivities.results, true);
					//CAILearnings
					oData[i].ActivityCAILearning = bAuthTitleOnly ? "" : relatedActivityFormatter.caiLearning(oData[i].RelatedActivities.results, true);;
					oData[i].ActivityLearning = bAuthTitleOnly ? "" : relatedActivityFormatter.learning(oData[i].RelatedActivities.results, true);


					//SecurityClassification
					oData[i].SecurityClassification = bAuthTitleOnly ? "" : oData[i].SecurityClassification;
					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;

				}
			} else if (oViewName === "mis.features.a2a.risk.RiskAction" || oViewName === "mis.features.a2a.risk.RiskAssurance" || oViewName ===
				"mis.features.a2a.riskIssue.RiskActions" || oViewName === "mis.features.a2a.riskIssue.RiskAssurance" || oViewName ===
				"mis.features.a2a.trm.TaskRiskActions" || oViewName === "mis.features.pr.risk.RiskAction") {
				for (let i = 0; i < oData.length; i++) {
					// Person Responsible
					oData[i].exportPersonResponsible = _formatter.multiplePeople(oModel, oData[i].PersonResponsibles.results);
					// Due date
					oData[i].DueDate = _formatter.dateTimeformatExcel(oData[i].DueDate);
				}
			}
		}
	};

	return quickExcelFormatter;

});