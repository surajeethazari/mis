sap.ui.define([
	"sap/ui/export/library"

], function(exportLibrary) {
	"use strict";

	let trimRiskActionConfig = {
		columnConfig: function(i18Model, oViewName, oSource) {
			let aCols = [];
			const EdmType = exportLibrary.EdmType;

			aCols.push({
				label: i18Model.getText("generalRiskId"),
				type: EdmType.String,
				property: "RiskID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("A2ARiskTileTitle"),
				type: EdmType.String,
				property: "Notification",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalRiskTitle"),
				type: EdmType.String,
				property: "Subject",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("trmColumnTrimIdLabel"),
				type: EdmType.String,
				property: "RiskTrmID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalRiskNotificationForAction"),
				type: EdmType.String,
				property: "SubNotification",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("generalActionTitle"),
				type: EdmType.String,
				property: "ActionSubject",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("generalOrganizationalUnitRiskAction"),
				type: EdmType.String,
				property: "OrgName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionResponsible"),
				type: EdmType.String,
				property: "exportPersonResponsible",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionDueDate"),
				type: EdmType.String,
				property: "DueDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionStatus"),
				type: EdmType.String,
				property: "ActionStatus",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionOutcome"),
				type: EdmType.String,
				property: "Outcome",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalRiskActionCompletion"),
				type: EdmType.String,
				property: "Completion",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("generalActionPriority"),
				type: EdmType.String,
				property: "Priority",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionTag"),
				type: EdmType.String,
				property: "Grouping",
				width: 20
			});

			return aCols;
		}

	};
	return trimRiskActionConfig;

});