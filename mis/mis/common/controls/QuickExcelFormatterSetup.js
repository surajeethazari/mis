sap.ui.define([
	"mis/common/textObject/formatter"
], function(_formatter) {
	"use strict";

	let quickExcelFormatterSetup = {

		formatProperties: function(oExportModel, oViewName, oModel) {
			let oData = oExportModel.getData();
			let bAuthTitleOnly = true;
			if (oViewName === "mis.features.setup.main.AccessObjects") {
				oExportModel.exportName = "export_AccessObjects";
				for (let i = 0; i < oData.length; i++) {
					// MIS Solution ID
					oData[i].MISSolID = _formatter.formatterMISSolutionID(oData[i].MISSolutionID);
					// Access Rights
					oData[i].accessRights = oData[i].WriteAccess;
				}
			} else if (oViewName === "mis.features.setup.main.AccessRoles") {
				oExportModel.exportName = "export_AccessRoles";
				for (let i = 0; i < oData.length; i++) {
					// MIS Solution ID
					oData[i].MISSolID = _formatter.formatterMISSolutionID(oData[i].MISSolutionID);
				}
			} else if (oViewName === "mis.features.setup.main.ReportTemplates") {
				oExportModel.exportName = "export_ReportTemplates";
				for (let i = 0; i < oData.length; i++) {
					// MIS Solution ID
					oData[i].MISSolID = _formatter.formatterAllowedMISSolutions(oData[i].ReportDefinitionA2AAllowed, oData[i].ReportDefinitionPRAllowed, oData[i]
						.ReportDefinitionWRAllowed);
					// MIS Solution Template
					oData[i].MISSolTemplates = _formatter.formatterAllowedMISSolutions(oData[i].A2AAllowed, oData[i].PRAllowed, oData[i].WRAllowed);
					// Report Template Type Text
					oData[i].TemplateType = _formatter.formatterTemplateTypes(oData[i].TemplateForKPIMonitoringReport, oData[i].TemplateForDrilldown, oData[i]
						.TemplateForTargetAndForecast);
					// Report Technology ID Text
					oData[i].ReportTechType = _formatter.reportTechnologyID(oData[i].ReportTechnologyID);
					// Publishing Mode
					oData[i].PublishMode = _formatter.formatterAllowedPublishing(oData[i].PublishingModeLive, oData[i].PublishingModePublished);
					// Report Template Period Variable checkbox Text
					oData[i].PeriodVarText = _formatter.booleanToText(oData[i].EnforcePeriodVariable);
					//Start Date
					oData[i].StartDate = _formatter.dateTimeformatExcel(oData[i].StartDate);
					//End Date
					oData[i].EndDate = _formatter.dateTimeformatExcel(oData[i].EndDate);
					//LastChanged Date
					oData[i].ChangedAt = _formatter.showFirstFilledDateTime(oData[i].ChangedAt);
				}
			} else if (oViewName === "mis.features.setup.main.Indicators") {
				oExportModel.exportName = "export_Indicators";
				for (let i = 0; i < oData.length; i++) {
					// Title Only Display Authorization
					bAuthTitleOnly = oData[i].ChangeProperties.AuthOnlyTitleDisplay;
					oData[i].ID = bAuthTitleOnly ? "" : oData[i].ID;
					// Notification Text
					oData[i].NotificationText = bAuthTitleOnly ? "" : _formatter.notificationsPlaintext(oData[i].NotificationProperties);
					// Org Name
					oData[i].OrgNameShared = _formatter.formatterOrgName(oData[i].SharedOrgName, oData[i].OrgName);
					// Title
					oData[i].exportSubject = _formatter._formatterSharedOrgForExcel(oData[i].SharedOrgName, oData[i]
						.OrgName);
					oData[i].DefinitionOwner = bAuthTitleOnly ? "" : oData[i].DefinitionOwner;
					oData[i].ReportDefinition = bAuthTitleOnly ? "" : oData[i].ReportDefinition;
					// Indicator Initial Tab
					oData[i].InitialTab = bAuthTitleOnly ? "" : _formatter.formatterInitialTab(oData[i].MainInitialTab, oData[i].DrilldownInitialTab, oData[i]
						.TargetForecastInitialTab);
					oData[i].AdditionalTemplates = bAuthTitleOnly ? "" : oData[i].AdditionalTemplates;
					// Generating Method
					oData[i].GeneratingMethodKPI = bAuthTitleOnly ? "" : _formatter.formatterGeneratingMethod(oData[i].GeneratingMethod);
					oData[i].GeneratingMethodDD = bAuthTitleOnly ? "" : _formatter.formatterGeneratingMethod(oData[i].DrilldownGeneratingMethod);
					oData[i].GeneratingMethodTF = bAuthTitleOnly ? "" : _formatter.formatterGeneratingMethod(oData[i].TargetForecastGeneratingMethod);

					oData[i].ReportTemplate = bAuthTitleOnly ? "" : oData[i].ReportTemplate;
					oData[i].DrilldownTemplate = bAuthTitleOnly ? "" : oData[i].DrilldownTemplate;
					oData[i].TargetForecastTemplate = bAuthTitleOnly ? "" : oData[i].TargetForecastTemplate;

					// Report Technology 
					oData[i].ReportTechName = bAuthTitleOnly ? "" : _formatter.formatterTechnologyName(oData[i].ReportTechIDMain);
					oData[i].ReportTechNameDD = bAuthTitleOnly ? "" : _formatter.formatterTechnologyName(oData[i].ReportTechIDDrilldown);
					oData[i].ReportTechNameTF = bAuthTitleOnly ? "" : _formatter.formatterTechnologyName(oData[i].ReportTechIDTargetForecast);

					oData[i].ReportIDMain = bAuthTitleOnly ? "" : oData[i].ReportIDMain;
					oData[i].ReportIDDrilldown = bAuthTitleOnly ? "" : oData[i].ReportIDDrilldown;
					oData[i].ReportIDTargetForecast = bAuthTitleOnly ? "" : oData[i].ReportIDTargetForecast;

					oData[i].DefaultPublishingGroup = bAuthTitleOnly ? "" : oData[i].DefaultPublishingGroup;
					oData[i].ExtraPublishingGroup = bAuthTitleOnly ? "" : oData[i].ExtraPublishingGroup;

					//Start Date
					oData[i].StartDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].StartDate);
					//End Date
					oData[i].EndDate = bAuthTitleOnly ? "" : _formatter.dateTimeformatExcel(oData[i].EndDate);
					//LastChanged Date
					oData[i].ChangedAt = bAuthTitleOnly ? "" : _formatter.showFirstFilledDateTime(oData[i].ChangedAt);

					// Default Publish Group 
					oData[i].PublishDisabled = bAuthTitleOnly ? "" : _formatter.booleanToText(oData[i].DisableDefaultPublishingGroup);
					oData[i].PeriodName = bAuthTitleOnly ? "" : oData[i].PeriodName;
					oData[i].PublishingMessage = bAuthTitleOnly ? "" : oData[i].PublishingMessage;
					//Restriction Only Title
					oData[i].exportRestrictTitle = bAuthTitleOnly ? "" : oData[i].ChangeProperties.RestrictionOnlyTitleDisplay;
				}
			} else if (oViewName === "mis.features.definitions.DefinitionsMain") {
				oExportModel.exportName = "export_ReportDefinitions";
				for (let i = 0; i < oData.length; i++) {

					// Allowed Generating Method
					oData[i].GeneratingMethodAllowed = _formatter.formatterAllowedGeneratingMethod(oData[i].ManualReportAllowed, oData[i].ExternalReferenceAllowed);
					// MIS Solution ID
					oData[i].MISSolID = _formatter.formatterAllowedMISSolutions(oData[i].A2AAllowed, oData[i].PRAllowed, oData[i].WRAllowed);
					// Manual Setting of Outcome and Trend
					oData[i].ManualCheck = _formatter.booleanToText(oData[i].ManualSetOutcomeAndTrendAlllowed);
					// Multiple Perspective
					oData[i].MultiplePerspective = _formatter.formatterMultipleEntries(oModel, "Perspective", oData[i].A2APerspectives.results);
					// Multiple Perspective PR
					oData[i].MultiplePerspectivePR = _formatter.formatterMultipleEntries(oModel, "Perspective", oData[i].PRPerspectives.results);
					// Multiple Strategic Pillar
					oData[i].MultipleStrategicPillar = _formatter.formatterMultipleEntries(oModel, "StrategicPillar", oData[i].A2AStrategicPillars.results);
					// Description
					oData[i].ExportDescription = _formatter.formatterRichtextToExportString(oData[i].Description);
					// Outcome Rules and Trends
					oData[i].ExportOutcomeRules = _formatter.formatterRichtextToExportString(oData[i].OutcomeAndTrendRules);
					//LastChanged Date
					oData[i].ChangedAt = _formatter.showFirstFilledDateTime(oData[i].ChangedAt);

				}
			}
		}
	};

	return quickExcelFormatterSetup;

});