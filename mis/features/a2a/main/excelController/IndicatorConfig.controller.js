sap.ui.define([
	"sap/ui/export/library"

], function(exportLibrary) {
	"use strict";

	let indicatorConfig = {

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
				label: i18Model.getText("generalNotifications"),
				type: EdmType.String,
				property: "NotificationProperties",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTitle"),
				type: EdmType.String,
				property: ["exportSubject", "SubjectConcatenated"],
				template: "{0} {1}",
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
				label: i18Model.getText("generalReportDefinition"),
				type: EdmType.String,
				property: "ReportDefinition",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDefOwner"),
				type: EdmType.String,
				property: "DefinitionOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorGenerateStep2LabelText"),
				type: EdmType.String,
				property: "GeneratingMethod",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("actionPublishingPeriodFilterItemLabel"),
				type: EdmType.String,
				property: "PeriodName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOutcome") + "(" + i18Model.getText("indicatorLastPublishedLabel") + ")",
				type: EdmType.String,
				property: "Outcome",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTrend") + "(" + i18Model.getText("indicatorLastPublishedLabel") + ")",
				type: EdmType.String,
				property: "Trend",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorActualTextText") + "(" + i18Model.getText("indicatorLastPublishedLabel") + ")",
				type: EdmType.String,
				property: "Actual",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorActualYTDTextText") + "(" + i18Model.getText("indicatorLastPublishedLabel") + ")",
				type: EdmType.String,
				property: "ActualYtd",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorAverageTextText") + "(" + i18Model.getText("indicatorLastPublishedLabel") + ")",
				type: EdmType.String,
				property: "Average12m",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorForecastTextText") + "(" + i18Model.getText("indicatorLastPublishedLabel") + ")",
				type: EdmType.String,
				property: "Forecast",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorTargetTextText") + "(" + i18Model.getText("indicatorLastPublishedLabel") + ")",
				type: EdmType.String,
				property: "Target",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorTargetFutureExportText"),
				type: EdmType.String,
				property: "IVTarget",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalPublishingDate") + "(" + i18Model.getText("indicatorLastPublishedLabel") + ")",
				type: EdmType.String,
				property: "PublishDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalPublishedBy") + "(" + i18Model.getText("indicatorLastPublishedLabel") + ")",
				type: EdmType.String,
				property: "LastPublishedBy",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalObjectCounter"),
				type: EdmType.String,
				property: "exportAccessCounter",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalMessage") + "(" + i18Model.getText("indicatorLastPublishedLabel") + ")",
				type: EdmType.String,
				property: "PublishingMessage",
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
	return indicatorConfig;

});