sap.ui.define([
	"mis/features/export/ExportBaseController", "mis/common/constants/constants", "sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function(ExportBaseController, constants, Filter, FilterOperator) {
	"use strict";

	return ExportBaseController.extend("mis.features.export.ExportRiskResponseMatrix", {

		diagramAggregation: "items",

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
				path: "/RiskResponseMatrixSet",
				expand: "ShowOnRiskResponseMatrixChart,RiskOwner,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,RiskFactorTypes,RelatedActivities,RelatedActivities/ObjLinkToActivity",
				tableFilters: [new Filter("ShowOnRiskResponseMatrixChartFlag", FilterOperator.EQ, true)]
			});
		}

	});
}, true);