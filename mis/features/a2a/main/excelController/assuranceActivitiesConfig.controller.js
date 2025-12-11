sap.ui.define([
	"sap/ui/export/library"

], function(exportLibrary) {
	"use strict";

	let assuranceActivitiesConfig = {
		columnConfig: function(i18Model) {
			var aCols = [];
			var EdmType = exportLibrary.EdmType;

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
				label: i18Model.getText("assuranceOwner"),
				type: EdmType.String,
				property: "AssuranceOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceResponsible"),
				type: EdmType.String,
				property: "AssuranceResponsible",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceContributor"),
				type: EdmType.String,
				property: "AssuranceContributors",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityRating"),
				type: EdmType.String,
				property: "ActivityRating",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceStatus"),
				type: EdmType.String,
				property: "ActivityStatus",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceType"),
				type: EdmType.String,
				property: "Type",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceLearning"),
				type: EdmType.String,
				property: "Learning",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCAILearning"),
				type: EdmType.String,
				property: "COALearning",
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
				label: i18Model.getText("assurancePlantFilterTitle"),
				type: EdmType.String,
				property: "Txtmd",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCompany"),
				type: EdmType.String,
				property: "Company",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceExternalAssuranceProvider"),
				type: EdmType.String,
				property: "ExtAssuranceProvider",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceAssuranceProvider"),
				type: EdmType.String,
				property: "AssuranceProvider",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceOrgUnitInScope"),
				type: EdmType.String,
				property: "OrgUnitsAudited",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceOrgUnitReported"),
				type: EdmType.String,
				property: "OrgUnitsReported",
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
				label: i18Model.getText("assuranceDueDate"),
				type: EdmType.String,
				property: "DueDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assurancePurpose"),
				type: EdmType.String,
				property: "Description",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceExecutiveSummary"),
				type: EdmType.String,
				property: "ExecutiveSummary",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceTag"),
				type: EdmType.String,
				property: "Grouping",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalStrategicPillars"),
				type: EdmType.String,
				property: "StrategicPillar",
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
			return aCols;
		}
	};

	return assuranceActivitiesConfig;

});