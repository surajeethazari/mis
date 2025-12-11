sap.ui.define([
	"mis/common/textObject/formatter",
	"mis/common/controller/MISSolutionController"
], function(_formatter, MISSolutionController) {
	"use strict";

	let quickExcelFormatterA2A = {

		formatProperties: function(oExportModel, oViewName, oModel, sOrgName) {
			let oData = oExportModel.getData();
			let bAuthTitleOnly = true;
			if (oViewName === "mis.features.a2a.Indicators") {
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
					oData[i].LastPublishedBy = bAuthTitleOnly ? "" : oData[i].LastPublishedIndicator.LastPublishedBy;
					oData[i].PublishingMessage = bAuthTitleOnly ? "" : oData[i].LastPublishedIndicator.PublishingMessage;

					// Generating Method
					oData[i].GeneratingMethod = bAuthTitleOnly ? "" : _formatter.formatterGeneratingMethod(oData[i].GeneratingMethod);
					// Report Technology 
					oData[i].ReportTechName = bAuthTitleOnly ? "" : _formatter.formatterTechnologyName(oData[i].GeneratingMethod);
					oData[i].ReportTechNameDD = bAuthTitleOnly ? "" : _formatter.formatterTechnologyName(oData[i].DrilldownGeneratingMethod);
					oData[i].ReportTechNameTF = bAuthTitleOnly ? "" : _formatter.formatterTechnologyName(oData[i].TargetForecastGeneratingMethod);
					// Outcome & Trend
					oData[i].Outcome = bAuthTitleOnly ? "" : _formatter.formatterOutcomeIndicatorExport(oData[i].LastPublishedIndicator);
					oData[i].Trend = bAuthTitleOnly ? "" : _formatter.formatterTrendIndicatorExport(oData[i].LastPublishedIndicator);
					// Indicator Values
					oData[i].Actual = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].LastPublishedIndicator.Actual);
					oData[i].ActualYtd = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].LastPublishedIndicator.ActualYtd);
					oData[i].Average12m = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].LastPublishedIndicator.Average12m);
					oData[i].Forecast = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].LastPublishedIndicator.Forecast);
					oData[i].Target = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].LastPublishedIndicator.Target);
					oData[i].IVTarget = bAuthTitleOnly ? "" : _formatter.formatterIndicatorValues(oData[i].IVTarget);
					// Publishing Date
					if (oData[i].LastPublishedIndicator.PublishingStatusID !== "1") {
						oData[i].PublishDate = bAuthTitleOnly ? "" : "Not Published";
					} else {
						oData[i].PublishDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].LastPublishedIndicator
							.PublishingDate);
					}
					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;
					oData[i].SecurityClassification = bAuthTitleOnly ? "" : oData[i].SecurityClassification;
				}
			} else if (oViewName === "mis.features.a2a.risk.RiskAction" || oViewName === "mis.features.a2a.riskIssue.RiskAction" ||
				oViewName === "mis.features.pr.risk.RiskAction") {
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
					//Export Person Responsible list
					oData[i].exportPersonResponsible = bAuthTitleOnly ? "" : _formatter.multiplePeople(oModel, oData[i].PersonResponsibles.results);
					//Due Date
					oData[i].DueDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].DueDate);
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

					//LastChanged Date
					oData[i].ChangedAt = bAuthTitleOnly ? "" : _formatter.showFirstFilledDateTime(oData[i].ChangedAtSubVersion, oData[i]
						.ChangedAt);
					//AccessCounter
					oData[i].exportAccessCounter = bAuthTitleOnly ? "" : oData[i].AccessCount.AccessCounter;

					if (oViewName === "mis.features.a2a.risk.RiskAction") {
						//Risk ID
						oData[i].exportRiskId = bAuthTitleOnly ? "" : _formatter._formatterAggregatedRiskIDs(oData[i].RelatedRisks, oViewName);
						//Risk Title
						oData[i].exportRiskTitle = bAuthTitleOnly ? "" : _formatter._formatterAggregatedRiskTitles(oData[i].RelatedRisks, sOrgName, oViewName);
						//Organizational Unit Risk
						oData[i].exportOrganizationalUnitRisk = bAuthTitleOnly ? "" : _formatter._formatterAggregatedRiskOrgUnits(oData[i].RelatedRisks, sOrgName,
							oViewName);
					} else if (oViewName === "mis.features.pr.risk.RiskAction") {
						// since functionally same as Risk Issue Actions for A2A only Authorization differs
						let tempViewName = "mis.features.a2a.risk.RiskAction";
						//Risk ID
						oData[i].exportRiskId = _formatter._formatterAggregatedRiskIDs(oData[i].RelatedRisks, tempViewName);
						//Risk Title
						oData[i].exportRiskTitle = _formatter._formatterAggregatedRiskTitles(oData[i].RelatedRisks, sOrgName,
							tempViewName);
						//Organizational Unit Risk
						oData[i].exportOrganizationalUnitRisk = bAuthTitleOnly ? "" : _formatter._formatterAggregatedRiskOrgUnits(oData[i].RelatedRisks, sOrgName,
							tempViewName);
					} else if (oViewName === "mis.features.a2a.riskIssue.RiskAction") {
						//Risk ID
						oData[i].exportRiskId = bAuthTitleOnly ? "" : _formatter._formatterAggregatedRiskIDs(oData[i].RelatedRiskIssues, oViewName);
						//Risk Title
						oData[i].exportRiskTitle = bAuthTitleOnly ? "" : _formatter._formatterAggregatedRiskTitles(oData[i].RelatedRiskIssues, sOrgName, oViewName);
						//Organizational Unit Risk
						oData[i].exportOrganizationalUnitRisk = bAuthTitleOnly ? "" : _formatter._formatterAggregatedRiskOrgUnits(oData[i].RelatedRiskIssues,
							sOrgName, oViewName);
					}


					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;
				}
			}
		}
	};

	return quickExcelFormatterA2A;

});