sap.ui.define([
	"mis/features/exportDialogs/ExportDialogController",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants"
], function(ExportDialogController, Filter, FilterOperator, constants) {
	"use strict";

	let ExportMeeting = ExportDialogController.extend("mis.features.exportDialogs.ExportMeeting", {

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

			//TODO: same button or new one? "Download Attachments for all Agenda Topics"
			this._setDownloadAttachmentsButtonVisibility(true);

			this._oViewModel.setProperty("/bIncludeDescription4Action", true);
			this._oViewModel.setProperty("/bIncludeTasks4Action", true);
			this._oViewModel.setProperty("/bIncludeCommentDescription4AgendaTopics", true);
			this._oViewModel.setProperty("/bIncludeComment4Indicators", true);
			this._oViewModel.setProperty("/bIncludeDescription4IndicatorComment", true);
			this._oViewModel.setProperty("/bIncludeCharts4AgendaTopics", true);
			this._oViewModel.setProperty("/bFindingListOrgUnitOnly", true);
			this._oViewModel.setProperty("/bActionFromFindingOrgUnitOnly", true);
			this._oViewModel.setProperty("/sMISSolutionID", "");

			this._oViewModel.setProperty("/bReadyToExport", true);
			this._oViewModel.setProperty("/bShowSelectFooterButtons", false);
		},

		onExit: function() {
			if (ExportDialogController.prototype.onExit) {
				ExportDialogController.prototype.onExit.apply(this, arguments);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Methods
		// /////////////////////////////////////////////////////////////////////////////

		//TODO: we dont really need this function or do we?
		loadMeeting: function(sMISSolutionID, sOrgUnitID, sPeriodID, sTextObjectID, sRiskMapSetting, sEquinorShare) {
			this._sTextObjectID = sTextObjectID;
			this._sOrgUnitID = sOrgUnitID;
			this._sPeriodID = sPeriodID;
			this._sMISSolutionID = sMISSolutionID;
			this._sRiskMapSetting = sRiskMapSetting;
			this.sEquinorShare = sEquinorShare;

			this._oViewModel.setProperty("/sMISSolutionID", this._sMISSolutionID);
			if (this._sMISSolutionID !== "A2A") {
				this._oDialog.setContentHeight("320px");
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_getDialogContentHeight: function() {
			return "400px";
		},

		_getDialogContentWidth: function() {
			return "400px";
		},

		_getTitle: function(oResourceModel) {
			return oResourceModel.getResourceBundle().getText("appExportMeetingDialogTitle");
		},

		_onExportPressed: function() {

			let oPrintCriteria = {
				IncludeDescription4Action: this._oViewModel.getProperty("/bIncludeDescription4Action"),
				IncludeTasks4Action: this._oViewModel.getProperty("/bIncludeTasks4Action"),
				IncludeCommentDescription4AgendaTopics: this._oViewModel.getProperty(
					"/bIncludeCommentDescription4AgendaTopics"),
				IncludeComment4Indicators: this._oViewModel.getProperty("/bIncludeComment4Indicators"),
				IncludeDescription4IndicatorComment: this._oViewModel.getProperty(
					"/bIncludeDescription4IndicatorComment"),
				IncludeCharts4AgendaTopics: this._oViewModel.getProperty("/bIncludeCharts4AgendaTopics"),
				FindingListOrgUnitOnly: this._oViewModel.getProperty("/bFindingListOrgUnitOnly"),
				ActionFromFindingOrgUnitOnly: this._oViewModel.getProperty("/bActionFromFindingOrgUnitOnly")
			};

			let mExportData = {
				date: Date.now(), // SO we can clean up if needed
				solutionID: this._sMISSolutionID,
				periodID: this._sPeriodID,
				orgUnitID: this._sOrgUnitID,
				textObjectID: this._sTextObjectID,
				printCriteria: oPrintCriteria,
				textObjectIDs: null,
				mode: "meeting",
				riskMapSetting: this._sRiskMapSetting,
				equinorShare: this.sEquinorShare
			};
			// TODO: Add support for multiple exports without filling up local storage
			// this.getModel("state").setProperty("/exports/" + sExportID, mExportData);
			this.getModel("state").setProperty("/exports/data", mExportData);

			let sUrl = "solutionExport.html";
			// TODO: Add support for multiple exports without filling up local storage
			// sUrl += "?mis-exportID=" + sExportID;
			window.open(sUrl, "_blank");
		},

		_onDownloadAttachments: function() {
			let oODataModel = this.getModel();
			oODataModel.callFunction("/HasMeetingAttachments", {
				urlParameters: {
					MISSolutionID: this._sMISSolutionID,
					PeriodID: this._sPeriodID,
					ID: this._sTextObjectID
				},
				success: function(oData) {
					if (oData && oData.HasMeetingAttachments && oData.HasMeetingAttachments
						.hasAttachments === true) {
						this.openAttachmentsPackageInWindow(this._sMISSolutionID, this._sTextObjectID, this
							._sPeriodID);
					} else {
						this._showNoAttachmentsAvailableErrorMessage();
					}
				}.bind(this),
				error: function() {
					this._showNoAttachmentsAvailableErrorMessage();
				}.bind(this)
			});
		},

		_showNoAttachmentsAvailableErrorMessage: function() {
			this.showErrorMessage(this.getModel("i18n").getResourceBundle().getText(
				"errorMessageNoAttachmentsAvailable"));
		},

		_getFullAttachmentsPackageUrl: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			let sPath = "/MeetingAttachmentPackageSet(MISSolutionID='" + sMISSolutionID + "',ID=guid'" + sTextObjectID +
				"',PeriodID='" +
				sPeriodID +
				"')/$value";
			return window.location.origin + this._sServiceUrl + sPath;
		},

		openAttachmentsPackageInWindow: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			let sUrl = this._getFullAttachmentsPackageUrl(sMISSolutionID, sTextObjectID, sPeriodID);
			window.open(sUrl, "_blank");
		}

	});

	ExportMeeting.createController = function(oResourceModel, oCallerView, sDensityStyleClass, sServiceUrl, sRiskMapSetting, fnAfterPopoverClose) {
		let oController = ExportDialogController.createController(
			oResourceModel,
			"mis.features.exportDialogs.ExportMeeting",
			oCallerView,
			sDensityStyleClass,
			sServiceUrl,
			sRiskMapSetting,
			fnAfterPopoverClose);
		// Add an specific meeting dialog class to the dialog
		oCallerView.getDependents()[0].addStyleClass("misExportMeetingDialog");
		return oController;
	};

	return ExportMeeting;

});