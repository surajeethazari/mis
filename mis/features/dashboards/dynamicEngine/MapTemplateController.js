sap.ui.define([
	"mis/features/dashboards/dynamicEngine/constants/DashboardConstants"
], function(DashboardConstants) {
	"use strict";

	// This file is used to get risk maps template before aggregation bindinga allong with additional settings before loads into tile or dialog.

	let MapTemplateController = {

		getTemplate: function(mParameters) {
			let oTemplate;
			switch (mParameters.sDashboardType) {
				case DashboardConstants.DASHBOARD_KEYS.GRAPHS:
					switch (mParameters.sTileType) {
						case DashboardConstants.TILE_KEYS.RM_RISK_COMBINED_MAP:
						case DashboardConstants.TILE_KEYS.RM_RISK_MONETARY_MAP:
						case DashboardConstants.TILE_KEYS.RM_RISK_NON_MONETARY_MAP:
							mParameters.oControl.removeAllLegendItems();
							mParameters.oControl.setShowYAxis(false);
							mParameters.oControl.setShowYAxis2(false);
							mParameters.oControl.destroyAggregation("bubblePopup", true);
							mParameters.oControl.addStyleClass("sapUiMediumMarginTop");
							oTemplate = mParameters.oControl.getItems()[0];
							mParameters.oControl.removeItem(oTemplate);
							return oTemplate;

						case DashboardConstants.TILE_KEYS.RM_RISK_SSU_MATRIX:
						case DashboardConstants.TILE_KEYS.RM_RISK_BI_MATRIX:
							mParameters.oControl.getSSUMode()[0].setProperty("showPopups", false);
							mParameters.oControl.addStyleClass("sapUiMediumMarginTop");
							oTemplate = mParameters.oControl.getSSUitems()[0];
							mParameters.oControl.removeSSUitem(oTemplate);
							return oTemplate;

						case DashboardConstants.TILE_KEYS.RM_RISK_RESPONSE_MATRIX:
							mParameters.oControl.setShowAxis(false);
							mParameters.oControl.addStyleClass("sapUiTinyMarginTop");
							mParameters.oControl.destroyAggregation("bubblePopup", true);
							oTemplate = mParameters.oControl.getItems()[0];
							mParameters.oControl.removeItem(oTemplate);
							return oTemplate;

						case DashboardConstants.TILE_KEYS.RM_RISK_ISSUE_RADAR:
						case DashboardConstants.TILE_KEYS.RM_RISK_ISSUE_RADAR_NEW:
							oTemplate = mParameters.oControl.getBubbles()[0];
							mParameters.oControl.removeBubble(oTemplate);
							return oTemplate;

						case DashboardConstants.TILE_KEYS.RM_TRM_MATRIX:
							mParameters.oControl.addStyleClass("sapUiMediumMarginTop");
							mParameters.oControl.setShowUpsideDownsideLink(false);
							mParameters.oControl.destroyAggregation("bubblePopup", true);
							mParameters.oControl.addStyleClass("sapUiSmallMarginTop");
							oTemplate = mParameters.oControl.getTRMitems()[0];
							mParameters.oControl.removeTRMitem(oTemplate);
							return oTemplate;

						default:
							break;
					}
					break;

				default:
					break;
			}
		}
	};

	return MapTemplateController;
});