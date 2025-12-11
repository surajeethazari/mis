sap.ui.define([
	"sap/ui/export/library"

], function(exportLibrary) {
	"use strict";

	let trimRiskConfig = {
		columnConfig: function(i18Model, oSource) {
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
				property: "OrgNameShort",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("generalOrganizationalUnit"),
				type: EdmType.String,
				property: "exportOrganizationalUnit",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalRiskId"),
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
				label: i18Model.getText("trmColumnTrimIdLabel"),
				type: EdmType.String,
				property: "RiskTrmID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalRiskFactors"),
				type: EdmType.String,
				property: "RiskFactorTypes",
				width: 25
			});
			aCols.push({
				label: i18Model.getText("generalRiskFactorsDescription"),
				type: EdmType.String,
				property: "RiskFactors",
				width: 25
			});
			aCols.push({
				label: i18Model.getText("generalImpactDescription"),
				type: EdmType.String,
				property: "ImpactDescription",
				width: 45
			});
			aCols.push({
				label: i18Model.getText("trmRiskOwner"),
				type: EdmType.String,
				property: "RiskOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("trmRiskManager"),
				type: EdmType.String,
				property: "TaskRiskManagers",
				width: 45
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
				label: i18Model.getText("riskImpactUpsideViewSettingsItemLabel"),
				type: EdmType.String,
				property: "UpsideImpact",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("riskImpactDownsideViewSettingsItemLabel"),
				type: EdmType.String,
				property: "DownsideImpact",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("riskProbabilityUpsideViewSettingsItemLabel"),
				type: EdmType.String,
				property: "UpsideProbability",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("riskProbabilityDownsideViewSettingsItemLabel"),
				type: EdmType.String,
				property: "DownsideProbability",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("riskBackgroundKnowledgeLabelTooltip"),
				type: EdmType.String,
				property: "BackgroundKnowledge",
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
				label: i18Model.getText("generalTag"),
				type: EdmType.String,
				property: "Grouping",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDescription"),
				type: EdmType.String,
				property: "Description",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTaskDelivery"),
				type: EdmType.String,
				property: "Delivery",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("riskMainContLabelText"),
				type: EdmType.String,
				property: "MainContributors",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("riskProbDescrLabelText"),
				type: EdmType.String,
				property: "ProbabilityDescription",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalComments"),
				type: EdmType.String,
				property: "Comments",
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
				property: "ChangeProperties/RestrictionOnlyTitleDisplay",
				valueMap: {
					"true": "Yes",
					"false": "No"
				},
				width: 20
			});
			return aCols;

		}

	};
	return trimRiskConfig;

});