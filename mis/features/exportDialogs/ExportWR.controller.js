sap.ui.define([
	"mis/features/exportDialogs/ExportDialogController",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants"
], function(ExportDialogController, Filter, FilterOperator, constants) {
	"use strict";

	let ExportWR = ExportDialogController.extend("mis.features.exportDialogs.ExportWR", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////


		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			if (ExportDialogController.prototype.onInit) {
				ExportDialogController.prototype.onInit.apply(this, arguments);
			}

			this._oWeeklyReportSentTable = this.byId("weeklyReportSentTable");
			this._oWeeklyReportReceivedTable = this.byId("weeklyReportReceivedTable");
			this._oIndicatorTable = this.byId("indicatorTable");

			this._aTableControls = [this._oWeeklyReportSentTable,
				this._oWeeklyReportReceivedTable,
				this._oIndicatorTable
			];

			this._attachBusyStateChanged(this._aTableControls);
			this._setDownloadAttachmentsButtonVisibility(false);
			this._oViewModel.setProperty("/bIncludeComment4Indicator", true);
			this._oViewModel.setProperty("/bIncludeDescription4IndicatorComment", true);
		},

		onExit: function() {
			if (ExportDialogController.prototype.onExit) {
				ExportDialogController.prototype.onExit.apply(this, arguments);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Methods
		// /////////////////////////////////////////////////////////////////////////////

		loadTextObjects: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			this._sOrgUnitID = sOrgUnitID;
			this._sPeriodID = sPeriodID;
			this._sMISSolutionID = sMISSolutionID;

			this._bindTable(this._oWeeklyReportSentTable,
				sMISSolutionID,
				sOrgUnitID,
				sPeriodID,
				"/WeeklyReportSet",
				"",
				"Subject", //default sorting
				"",
				[new Filter("Shared", FilterOperator.EQ, false)]
			);
			this._bindTable(this._oWeeklyReportReceivedTable,
				sMISSolutionID,
				sOrgUnitID,
				sPeriodID,
				"/WeeklyReportSet",
				"",
				"Subject", //default sorting
				"",
				[new Filter("Shared", FilterOperator.EQ, true)]
			);

			let sIndicatorsPath = this._getIndicatorsPathByPeriod(sPeriodID);
			this._bindTable(this._oIndicatorTable,
				sMISSolutionID,
				sOrgUnitID,
				sPeriodID,
				sIndicatorsPath,
				"",
				"Subject" //default sorting
			);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_getTableControls: function() {
			return this._aTableControls;
		},

		_getTitle: function(oResourceModel) {
			return oResourceModel.getResourceBundle().getText("appExportWROverviewDialogTitle");
		},

		_onExportPressed: function() {
			let aWeeklyReportSentIDs = this._getTextObjectRequestItems(this._oWeeklyReportSentTable, constants
				.TEXT_OBJECT_TYPES.WEEKLYREPORT);
			let aWeeklyReportReceivedIDs = this._getTextObjectRequestItems(this._oWeeklyReportReceivedTable, constants
				.TEXT_OBJECT_TYPES.WEEKLYREPORT);
			let aIndicatorIDs = this._getTextObjectRequestItems(this._oIndicatorTable, this._getIndicatorsTypeByPeriod(
				this._sPeriodID));

			let aTextObjectIDs = [];
			aTextObjectIDs = aTextObjectIDs.concat(aWeeklyReportSentIDs, aWeeklyReportReceivedIDs, aIndicatorIDs);

			let oNewPrintHTMLRequest = {
				MISSolutionID: this._sMISSolutionID,
				PeriodID: this._sPeriodID,
				OrgID: this._sOrgUnitID,
				ExportRequestItems: aTextObjectIDs,
				WeeklyReportPrintCriterias: {
					IncludeComment4Indicator: this._oViewModel.getProperty("/bIncludeComment4Indicator"),
					IncludeDescription4IndicatorComment: this._oViewModel.getProperty(
						"/bIncludeDescription4IndicatorComment")
				}
			};

			let oODataModel = this.getModel();
			this._createPrintHTMLRequest(oODataModel, oNewPrintHTMLRequest);
		}

	});

	ExportWR.createController = function(oResourceModel, oCallerView, sDensityStyleClass, sServiceUrl, fnAfterPopoverClose) {
		let oController = ExportDialogController.createController(
			oResourceModel,
			"mis.features.exportDialogs.ExportWR",
			oCallerView,
			sDensityStyleClass,
			sServiceUrl,
			fnAfterPopoverClose);

		return oController;
	};

	return ExportWR;

});