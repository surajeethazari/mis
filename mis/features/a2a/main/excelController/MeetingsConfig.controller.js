sap.ui.define([
	"sap/ui/export/library"

], function(exportLibrary) {
	"use strict";

	let actionsConfig = {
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
				property: "SharedOrgNameShort",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOrganizationalUnit"),
				type: EdmType.String,
				property: "exportOrganizationalUnit",
				width: 20
			});
			if (oSource === "A2A Specific") {
				aCols.push({
					label: i18Model.getText("generalNotifications"),
					type: EdmType.String,
					property: "NotificationProperties",
					width: 20
				});
			}
			aCols.push({
				label: i18Model.getText("generalTitle"),
				type: EdmType.String,
				property: ["exportTitle", "Subject"],
				template: "{0} {1}",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDate"),
				type: EdmType.String,
				property: "StartDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOwner"),
				type: EdmType.String,
				property: "exportOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalParticipants"),
				type: EdmType.String,
				property: "Organizers",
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
	return actionsConfig;

});