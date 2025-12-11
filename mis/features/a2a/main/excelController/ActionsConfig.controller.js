sap.ui.define([
	"sap/ui/export/library",
	"mis/common/constants/constants",

], function(exportLibrary, constants) {
	"use strict";

	let actionsConfig = {
		columnConfig: function(i18Model, sSolutionID) {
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
				label: i18Model.getText("generalPerspective"),
				type: EdmType.String,
				property: "Perspective",
				width: 20
			});
			if (sSolutionID === constants.MIS_SOLUTIONS.A2A) {
				aCols.push({
					label: i18Model.getText("generalStrategicPillars"),
					type: EdmType.String,
					property: "StrategicPillar",
					width: 20
				});
			}
			aCols.push({
				label: i18Model.getText("generalNotifications"),
				type: EdmType.String,
				property: "NotificationProperties",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTitle"),
				type: EdmType.String,
				property: ["exportTitle", "Subject"],
				template: "{0} {1}",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalResponsible"),
				type: EdmType.String,
				property: "exportPersonResponsible",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDueDate"),
				type: EdmType.String,
				property: "DueDate",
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
				label: i18Model.getText("generalCompletion"),
				type: EdmType.String,
				property: "exportCompletionRate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOutcome"),
				type: EdmType.String,
				property: "Outcome",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalPriority"),
				type: EdmType.String,
				property: "Priority",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTag"),
				type: EdmType.String,
				property: "Grouping",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalStatus"),
				type: EdmType.String,
				property: "Status",
				width: 20
			});
			if (sSolutionID === constants.MIS_SOLUTIONS.A2A) {
				aCols.push({
					label: i18Model.getText("actionPurposeAndDesiredOutcome"),
					type: EdmType.String,
					property: "PurposeDesiredOutcome",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("actionDescribeAction"),
					type: EdmType.String,
					property: "DescribeAction",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalComments"),
					type: EdmType.String,
					property: "Comments",
					width: 20
				});
			}
			aCols.push({
				label: i18Model.getText("actionActionSummary"),
				type: EdmType.String,
				property: "exportDescription",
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
				wwidth: 20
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
				width: 15
			});
			return aCols;

		}

	};
	return actionsConfig;

});