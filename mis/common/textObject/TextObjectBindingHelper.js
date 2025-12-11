sap.ui.define([
	"sap/ui/base/Object",
	"sap/ui/core/Item",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/Link",
	"sap/m/Token",
	"sap/base/Log",
	"mis/common/constants/constants",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/util/MISDevice"
], function(UI5Object, CoreItem, Filter, FilterOperator, Link, Token, Log, constants, ValueHelps, MISDevice) {
	"use strict";

	/*
		this class handles binding the views controls of a TextObject
	 */
	return UI5Object.extend("mis.common.textObject.TextObjectBindingHelper", {

		bindPerspectiveSelect: function(oSelectCtrl, sMISSolutionID, sPeriodID, bUseShortPerspective) {
			let oTemplate = new CoreItem({
				key: "{vh>PerspectiveID}",
				text: bUseShortPerspective ? "{vh>PerspectiveShort}" : "{vh>Perspective}"
			});

			let aFilters = [];
			aFilters.push(new Filter("MISSolution", FilterOperator.EQ, sMISSolutionID));
			aFilters.push(new Filter("PeriodID", FilterOperator.EQ, sPeriodID));
			oSelectCtrl.bindAggregation("items", {
				path: "vh>/PerspectiveVHSet",
				template: oTemplate,
				filters: aFilters
			});
		},

		bindStrategicPillarSelect: function(oSelectCtrl, sMISSolutionID, sPeriodID, bUseShortStrategicPillar) {
			let oTemplate = new CoreItem({
				key: "{vh>StrategicPillarID}",
				text: bUseShortStrategicPillar ? "{vh>StrategicPillarShort}" : "{vh>StrategicPillar}"
			});

			let aFilters = [];
			aFilters.push(new Filter("MISSolutionID", FilterOperator.EQ, sMISSolutionID));
			//aFilters.push(new Filter("PeriodID", FilterOperator.EQ, sPeriodID));
			oSelectCtrl.bindAggregation("items", {
				path: "vh>/StrategicPillarVHSet",
				template: oTemplate,
				filters: aFilters
			});
		},

		bindBreadcrumbs: function(oBreadcrumbs, sMISSolutionID, sOrgUnitID, sPeriodID, fnOnBreadcrumbSelected) {
			let oTemplate = new Link({
				text: "{Description}",
				press: fnOnBreadcrumbSelected
			});

			oBreadcrumbs.bindAggregation("links", {
				path: this._getBreadcrumbsPath(sMISSolutionID, sOrgUnitID, sPeriodID),
				template: oTemplate
			});
		},

		getSolutionPath: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				return "/A2ASet(OrgID='" + sOrgUnitID + "',PeriodID='" + sPeriodID + "')";
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				return "/PRSet(OrgID='" + sOrgUnitID + "',PeriodID='" + sPeriodID + "')";
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.WR) {
				return "/WRSet(OrgID='" + sOrgUnitID + "',PeriodID='" + sPeriodID + "')";
			}
			Log.error("Current solution could not be matched to a path", "", "TextObjectDetailController");
			return "";
		},

		_getBreadcrumbsPath: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			return this.getSolutionPath(sMISSolutionID, sOrgUnitID, sPeriodID) + "/Breadcrumbs";
		},

		executeRefreshCommandsAfterViewBinding: function(oTextObjectUtil, oODataModel, oViewModel, sTextObjectPath, mSupport) {
			let aRefreshCommands = [];
			if (mSupport.sharingToOtherOrgUnit) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand("Shares"));
			}
			if (mSupport.versions) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand("Versions"));
			}
			if (mSupport.attachments) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand("Attachments"));
			}
			if (mSupport.externalLinks) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand("Links"));
			}
			if (mSupport.relatedActions) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand(constants.TEXT_OBJECT_TYPES.ACTION));
			}
			if (mSupport.relatedRisks) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand(constants.TEXT_OBJECT_TYPES.RISK));
				aRefreshCommands.push(oTextObjectUtil.getCountCommand(constants.TEXT_OBJECT_TYPES.RISKISSUE));
				aRefreshCommands.push(oTextObjectUtil.getCountCommand(constants.TEXT_OBJECT_TYPES.TRMRISK));
			}
			if (mSupport.relatedIndicators) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand(constants.TEXT_OBJECT_TYPES.INDICATOR));
			}
			if (mSupport.relatedStrategicObjectives) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand(constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE));
			}
			if (mSupport.comments) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand("Comments"));
			}
			if (mSupport.relatedActivities) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand(constants.TEXT_OBJECT_TYPES.ACTIVITY));
			}
			if (mSupport.relatedFindings) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand(constants.TEXT_OBJECT_TYPES.FINDING));
			}
			if (mSupport.relatedMeeting) {
				aRefreshCommands.push(oTextObjectUtil.getCountCommand(constants.TEXT_OBJECT_TYPES.MEETING));
			}


			oTextObjectUtil.executeRefreshCommands(oODataModel, oViewModel, aRefreshCommands, sTextObjectPath);
		},

		showResponsiblePersonValueHelp: function(oModel, oContext) {
			let oValueHelps = new ValueHelps(oModel);

			let aCurrentTokens = [];
			if (oContext.getProperty("PersonResp")) {
				aCurrentTokens.push(new Token({
					key: oContext.getProperty("PersonResp"),
					text: oContext.getProperty("PersonResponsible/FirstName") + " " + oContext.getProperty(
						"PersonResponsible/LastName")
				}));
			}

			oValueHelps.openUserValueHelp(MISDevice
				.getContentDensityClass(), //TODO: Pass the density from outer world?
				function(oUser) {
					if (!oUser) {
						return;
					}
					oModel.setProperty("PersonResponsible/FirstName", oUser.FirstName, oContext);
					oModel.setProperty("PersonResponsible/LastName", oUser.LastName, oContext);
					oModel.setProperty("PersonResp", oUser.UserID, oContext);
				},
				/* onCancel */
				undefined,
				aCurrentTokens
			);
		}


	});

});