sap.ui.define([
	"mis/features/export/ExportBaseController", "mis/common/constants/constants", "sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/textObject/formatter"
], function(ExportBaseController, constants, Filter, FilterOperator, formatter) {
	"use strict";

	return ExportBaseController.extend("mis.features.export.ExportRiskBI", {

		diagramAggregation: "SSUitems",
		_formatter: formatter,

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
				path: "/RiskSet",
				actionPath: "/ActionSet",
				expand: "RiskOwner,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,ShowOnPlotChart,ShowOnMatrixChart,RiskFactorTypes",
				actionExpand: "PersonResponsible,RelatedRisks,RelatedRisks/ObjLinkToRisk",
				tableFilters: [new Filter("ShowOnBIMatrixChartFlag", FilterOperator.EQ, true)],
				actionFilters: [new Filter("RiskFilter/ShowOnSSUChart", FilterOperator.EQ, true), new Filter(
					"OriginArea", FilterOperator.EQ,
					"ARISK")],
				assuranceExpand: "RelatedActivities,RelatedActivities/ObjLinkToActivity",
				assuranceFilter: [new Filter("ShowOnBIMatrixChartFlag", FilterOperator.EQ, true), new Filter(
					"OriginArea", FilterOperator.EQ,
					"RACVT")]
			});
		},

		_formatRiskFactorTypes: function(aRiskFactorType) {
			if (aRiskFactorType && !Array.isArray(aRiskFactorType)) {
				return this._formatter.riskFactorTypeToText(this.getView().getModel(), aRiskFactorType.results);
			} else {
				return this._formatter.riskFactorTypeToText(this.getView().getModel(), aRiskFactorType);
			}
		}

	});
}, true);