sap.ui.define([
	"mis/features/export/ExportBaseController", "mis/common/constants/constants", "sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function(ExportBaseController, constants, Filter, FilterOperator) {
	"use strict";

	return ExportBaseController.extend("mis.features.export.ExportRiskIssue", {

		diagramAggregation: "bubbles",

		onInit: function() {
			ExportBaseController.prototype.onInit.apply(this);

			this.bindExport({
				path: "/RiskIssueSet",
				actionPath: "/ActionSet",
				expand: "RiskOwner,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount",
				actionExpand: "PersonResponsible,RelatedRiskIssues,RelatedRiskIssues/ObjLinkToRiskIssue",
				tableFilters: [new Filter("ShowOnRadarChartFlag", FilterOperator.EQ, true)],
				actionFilters: [new Filter("RiskIssueFilter/ShowOnRadarChartFlag", FilterOperator.EQ, true),
					new Filter("OriginArea",
						FilterOperator.EQ, "ARISKI")
				],
				assuranceExpand: "RelatedActivities,RelatedActivities/ObjLinkToActivity,ShowOnRadarChart,AccessCount",
				assuranceFilter: [new Filter("ShowOnRadarChartFlag", FilterOperator.EQ, true), new Filter(
					"OriginArea", FilterOperator.EQ,
					"RACVT")],
			});
		}

	});
}, true);