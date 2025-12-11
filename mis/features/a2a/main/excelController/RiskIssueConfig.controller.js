sap.ui.define([
	"sap/ui/export/library"

], function(exportLibrary) {
	"use strict";

	let riskIssueConfig = {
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
				label: i18Model.getText("riskIssueRiskIssueIdLabel"),
				type: EdmType.String,
				property: "RiskID",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("generalNotifications"),
				type: EdmType.String,
				property: "NotificationProperties",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTitle"),
				type: EdmType.String,
				property: ["exportSubject", "Subject"],
				template: "{0} {1}",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalRiskIssueCategoryI"),
				type: EdmType.String,
				property: "RiskIssueCategory1",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalRiskIssueCategoryII"),
				type: EdmType.String,
				property: "RiskIssueCategory2",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalRiskOwner"),
				type: EdmType.String,
				property: "RiskOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalRiskManager"),
				type: EdmType.String,
				property: "RiskManagers",
				width: 25
			});
			aCols.push({
				label: i18Model.getText("generalTrend"),
				type: EdmType.String,
				property: "Trend",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalStatus"),
				type: EdmType.String,
				property: "Status",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("generalDescription"),
				type: EdmType.String,
				property: "exportDescription",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalImportance"),
				type: EdmType.String,
				property: "Importance",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalStartDate"),
				type: EdmType.String,
				property: "StartDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalEndDate"),
				type: EdmType.String,
				property: "EndDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTag"),
				type: EdmType.String,
				property: "Grouping",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalPerspective"),
				type: EdmType.String,
				property: "Perspective",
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
	return riskIssueConfig;

});