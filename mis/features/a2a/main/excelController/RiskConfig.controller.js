sap.ui.define([
	"sap/ui/export/library"

], function(exportLibrary) {
	"use strict";

	let riskConfig = {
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
				label: i18Model.getText("generalRiskCategory"),
				type: EdmType.String,
				property: "RiskCategory",
				width: 20
			});
			if (oSource === "A2A Specific") {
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
			}
			aCols.push({
				label: i18Model.getText("riskTypeExcelTitle"),
				type: EdmType.String,
				property: "RiskTypeName",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("generalReferenceValueDescription"),
				type: EdmType.String,
				property: "ReferenceValue",
				width: 20
			});
			if (oSource === "A2A Specific") {
				aCols.push({
					label: i18Model.getText("generalRiskFactors"),
					type: EdmType.String,
					property: "RiskFactorTypes",
					width: 25
				});
			}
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
			if (oSource === "A2A Specific") {
				aCols.push({
					label: i18Model.getText("riskImpactUpsideImpactFullShare"),
					type: EdmType.String,
					property: "UpsideImpactTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactDownsideImpactFullShare"),
					type: EdmType.String,
					property: "DownsideImpactTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyFullShare"),
					type: EdmType.String,
					property: "Currency",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactUpsideImpactEquinorShare"),
					type: EdmType.String,
					property: "UpsideImpact",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactDownsideImpactEquinorShare"),
					type: EdmType.String,
					property: "DownsideImpact",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyEquinorShare"),
					type: EdmType.String,
					property: "USDText",
					width: 20
				});
			} else {
				aCols.push({
					label: i18Model.getText("riskImpactUpsideViewSettingsItemLabel"),
					type: EdmType.String,
					property: "UpsideImpactTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactDownsideViewSettingsItemLabel"),
					type: EdmType.String,
					property: "DownsideImpactTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrency"),
					type: EdmType.String,
					property: "Currency",
					width: 20
				});
			}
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
			if (oSource === "A2A Specific") {
				aCols.push({
					label: i18Model.getText("riskFigureUpsideViewSettingsItemLabelFullShare"),
					type: EdmType.String,
					property: "UpsideFigureTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskFigureDownsideViewSettingsItemLabelFullShare"),
					type: EdmType.String,
					property: "DownsideFigureTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyFullShare"),
					type: EdmType.String,
					property: "Currency",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskFigureUpsideViewSettingsItemLabelEquinorShare"),
					type: EdmType.String,
					property: "UpsideFigure",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskFigureDownsideViewSettingsItemLabelEquinorShare"),
					type: EdmType.String,
					property: "DownsideFigure",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyEquinorShare"),
					type: EdmType.String,
					property: "USDText",
					width: 20
				});
			} else {
				aCols.push({
					label: i18Model.getText("riskFigureUpsideViewSettingsItemLabel"),
					type: EdmType.String,
					property: "UpsideFigureTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskFigureDownsideViewSettingsItemLabel"),
					type: EdmType.String,
					property: "DownsideFigureTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrency"),
					type: EdmType.String,
					property: "Currency",
					width: 20
				});
			}
			aCols.push({
				label: i18Model.getText("generalTrend"),
				type: EdmType.String,
				property: "Trend",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalStatus"),
				type: EdmType.String,
				property: "StatusText",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("riskBackgroundKnowledgeLabelTooltip"),
				type: EdmType.String,
				property: "BackgroundKnowledge",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalReputationImpact"),
				type: EdmType.String,
				property: "ReputationalEffect",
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
			if (oSource === "A2A Specific") {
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
			}
			aCols.push({
				label: i18Model.getText("generalTag"),
				type: EdmType.String,
				property: "Grouping",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("riskSafetyMarkerLabelText"),
				type: EdmType.String,
				property: "MarkerName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDescription"),
				type: EdmType.String,
				property: "Description",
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
			if (oSource === "A2A Specific") {
				aCols.push({
					label: i18Model.getText("generalInternalInformation"),
					type: EdmType.String,
					property: "InternalInformation",
					width: 20
				});
			}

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
	return riskConfig;

});