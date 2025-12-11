sap.ui.define([
	"mis/features/export/ExportBaseController", "mis/common/constants/constants", "sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function(ExportBaseController, constants, Filter, FilterOperator) {
	"use strict";

	return ExportBaseController.extend("mis.features.export.ExportRiskTRM", {

		diagramAggregation: "TRMitems",

		onInit: function() {
			ExportBaseController.prototype.onInit.apply(this);

			let oDiagram = this.byId("diagram");

			oDiagram.addEventDelegate({
				onAfterRendering: function() {
					let oSvg = oDiagram.getDomRef().querySelector("svg");
					oSvg.removeAttribute("width");
					oSvg.removeAttribute("height");
				}
			});

			this.bindExport({
				path: "/RiskTrmSet",
				actionPath: "/ActionSet",
				expand: "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnMatrixChart",
				actionExpand: "PersonResponsible,RelatedRisks,RelatedRisks/ObjLinkToRisk,RelatedRiskTrm",
				tableFilters: [new Filter("ShowOnMatrixChartFlag", FilterOperator.EQ, true)],
				actionFilters: [new Filter("RiskFilter/ShowOnSSUChart", FilterOperator.EQ, true), new Filter(
					"OriginArea", FilterOperator.EQ,
					"ARISK")],
				assuranceExpand: "RelatedActivities,RelatedActivities/ObjLinkToActivity",
				assuranceFilter: [new Filter("ShowOnMatrixChartFlag", FilterOperator.EQ, true), new Filter(
					"OriginArea", FilterOperator.EQ,
					"RACVT")]
			});
		}

	});
}, true);