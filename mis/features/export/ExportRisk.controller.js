sap.ui.define([
	"mis/features/export/ExportBaseController", "mis/common/constants/constants", "sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/textObject/formatter"
], function(ExportBaseController, constants, Filter, FilterOperator, formatter) {
	"use strict";

	return ExportBaseController.extend("mis.features.export.ExportRisk", {

		diagramAggregation: "items",
		_formatter: formatter,

		onInit: function() {
			ExportBaseController.prototype.onInit.apply(this);

			this.bindExport({
				path: "/RiskSet",
				expand: "RiskOwner,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,AccessCount,RiskFactorTypes",
				actionPath: "/ActionSet",
				actionExpand: "PersonResponsible,RelatedRisks,RelatedRisks/ObjLinkToRisk",
				tableFilters: [new Filter("ShowOnPlotChartFlag", FilterOperator.EQ, true)],
				actionFilters: [new Filter("RiskFilter/ShowOnRiskChart", FilterOperator.EQ, true), new Filter(
					"OriginArea", FilterOperator.EQ,
					"ARISK")],
				assuranceExpand: "RelatedActivities,RelatedActivities/ObjLinkToActivity",
				assuranceFilter: [new Filter("ShowOnPlotChartFlag", FilterOperator.EQ, true), new Filter(
					"OriginArea", FilterOperator.EQ,
					"RACVT")],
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