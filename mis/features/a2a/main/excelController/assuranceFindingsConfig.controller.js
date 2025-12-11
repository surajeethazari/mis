sap.ui.define([
	"sap/ui/export/library"

], function(exportLibrary) {
	"use strict";

	let assuranceFindingConfig = {
		columnConfig: function(i18Model) {
			let aCols = [];
			const EdmType = exportLibrary.EdmType;

			aCols.push({
				label: i18Model.getText("generalGuid"),
				type: EdmType.String,
				property: "ID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOrgNameShort"),
				type: EdmType.String,
				property: "SharedOrgNameShort",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("generalOrganizationalUnit"),
				type: EdmType.String,
				property: "exportOrganizationalUnit",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalNotifications"),
				type: EdmType.String,
				property: "NotificationProperties",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceTitle"),
				type: EdmType.String,
				property: ["exportSubject", "Subject"],
				template: "{0} {1}",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceResponsible"),
				type: EdmType.String,
				property: "AssuranceResponsible",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceClassification"),
				type: EdmType.String,
				property: "Classification",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceStatus"),
				type: EdmType.String,
				property: "FindingStatus",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assurancePlantFilterTitle"),
				type: EdmType.String,
				property: "PlantID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceFunctionArea"),
				type: EdmType.String,
				property: "FunctionArea",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceProcessArea"),
				type: EdmType.String,
				property: "ProcessArea",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceRiskCategory"),
				type: EdmType.String,
				property: "RiskCategory",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assurancePerformanceStandardId"),
				type: EdmType.String,
				property: "PSid",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assurancePerformanceStandard"),
				type: EdmType.String,
				property: "PSText",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceStartDate"),
				type: EdmType.String,
				property: "StartDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActualStartDate"),
				type: EdmType.String,
				property: "ActualStartDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceEndDate"),
				type: EdmType.String,
				property: "EndDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCondition"),
				type: EdmType.String,
				property: "Condition",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCriteria"),
				type: EdmType.String,
				property: "Criteria",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceConsequence"),
				type: EdmType.String,
				property: "Consequence",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCause"),
				type: EdmType.String,
				property: "Cause",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceRecommendation"),
				type: EdmType.String,
				property: "Recommendations",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceClosingCriteria"),
				type: EdmType.String,
				property: "ClosingCriteria",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceLearnings"),
				type: EdmType.String,
				property: "Learnings",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceTag"),
				type: EdmType.String,
				property: "Grouping",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalSecurityClassification"),
				type: EdmType.String,
				property: "SecurityClassification",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDisplayTitleOnly"),
				type: EdmType.Enumeration,
				property: "exportRestrictTitle",
				valueMap: {
					"true": "yes",
					"false": "no"
				},
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalLastChangedLabelText"),
				type: EdmType.String,
				property: ["ChangedAt", "ChangedByFirstName", "ChangedByLastName"],
				template: "{0} by {1} {2}",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalObjectCounterExport"),
				type: EdmType.String,
				property: "exportAccessCounter",
				width: 20
			});

			// Related Activity Info

			aCols.push({
				label: i18Model.getText("assuranceActivityGuid"),
				type: EdmType.String,
				property: "ActivityID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityOrganizationalUnit"),
				type: EdmType.String,
				property: "ActivityOrg",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityTitle"),
				type: EdmType.String,
				property: "ActivityTitle",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityType"),
				type: EdmType.String,
				property: "ActivityType",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("activityRelationStatus"),
				type: EdmType.String,
				property: "ActivityStatus",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityFunctionArea"),
				type: EdmType.String,
				property: "ActivityFunctionArea",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityProcessArea"),
				type: EdmType.String,
				property: "ActivityProcessArea",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityRiskCategory"),
				type: EdmType.String,
				property: "ActivityRiskCategory",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityCompany"),
				type: EdmType.String,
				property: "ActivityCompany",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityExternalAssuranceProvider"),
				type: EdmType.String,
				property: "ActivityExtProvider",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityAssuranceProvider"),
				type: EdmType.String,
				property: "ActivityAssuranceProvider",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityOrgUnitAudited"),
				type: EdmType.String,
				property: "ActivityOrgUnitAudit",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityOrgUnitReported"),
				type: EdmType.String,
				property: "ActivityOrgUnitReported",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityDescription"),
				type: EdmType.String,
				property: "ActivityDescription",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityExecutiveSummary"),
				type: EdmType.String,
				property: "ActivityExecutiveSummary",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityCAILearning"),
				type: EdmType.String,
				property: "ActivityCAILearning",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityLearning"),
				type: EdmType.String,
				property: "ActivityLearning",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("assuranceActivitySecurityClassification"),
				type: EdmType.String,
				property: "ActivityInfo/SecurityClassification",
				width: 20
			});

			return aCols;
		}
	};
	return assuranceFindingConfig;

});