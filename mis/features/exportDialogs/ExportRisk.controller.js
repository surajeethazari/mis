sap.ui.define([
	"mis/features/exportDialogs/ExportDialogController",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants"
], function(ExportDialogController, Filter, FilterOperator, constants) {
	"use strict";

	let ExportRisk = ExportDialogController.extend("mis.features.exportDialogs.ExportRisk", {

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


			this._oViewModel.setProperty("/bIncludeRiskMap", false);
			this._oViewModel.setProperty("/bIncludeRiskSSU", false);
			this._oViewModel.setProperty("/bIncludeRiskBI", false);
			this._oViewModel.setProperty("/bIncludeRiskIssueRadar", false);
			this._oViewModel.setProperty("/bIncludeRiskResponseMatrix", false);
			this._oViewModel.setProperty("/bIncludeTRMRiskMatrix", false);
			this._oViewModel.setProperty("/sMISSolutionID", "");
			this._oViewModel.setProperty("/bShowSelectFooterButtons", false);
			this._oViewModel.setProperty("/bReadyToExport", true);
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
		loadRisk: function(sMISSolutionID, sOrgUnitID, sPeriodID, sTextObjectID, sRiskMapSetting, sEquinorShare, sSelectedTab, sSelectedSubTab, sVeiwTabKey,
			oContext,
			bClosedObjects) {
			this._sOrgUnitID = sOrgUnitID;
			this._sPeriodID = sPeriodID;
			this._sMISSolutionID = sMISSolutionID;
			this._sRiskMapSetting = sRiskMapSetting;
			this.sEquinorShare = sEquinorShare;
			this.sSelectedTab = sSelectedTab;
			this.sSelectedSubTab = sSelectedSubTab;
			this.sVeiwTabKey = sVeiwTabKey;
			this.oBindingContext = oContext;
			this.bClosedObjects = bClosedObjects;

			this._oViewModel.setProperty("/sMISSolutionID", this._sMISSolutionID);
			this._oViewModel.setProperty("/sSelectedSubTab", this.sSelectedSubTab);
			this._oViewModel.setProperty("/sVeiwTabKey", this.sVeiwTabKey);
			if (this._sMISSolutionID !== "A2A") {
				this._oDialog.setContentHeight("320px");
			}
			if (this.sSelectedSubTab.includes("RiskResponse")) {
				if (this.sVeiwTabKey === "R") {
					this._oViewModel.setProperty("/bIncludeRiskMap", true);
					this._oViewModel.setProperty("/bIncludeRiskSSU", true);
					this._oViewModel.setProperty("/bIncludeRiskBI", true);
				} else if (this.sVeiwTabKey === "RI") {
					this._oViewModel.setProperty("/bIncludeRiskIssueRadar", true);
				} else {
					this._oViewModel.setProperty("/bIncludeRiskResponseMatrix", true);
				}
			} else {
				switch (this.sSelectedSubTab) {
					case "Risks":
					case "RiskActions":
					case "RiskAssurance":
						this._oViewModel.setProperty("/bIncludeRiskMap", true);
						this._oViewModel.setProperty("/bIncludeRiskSSU", true);
						this._oViewModel.setProperty("/bIncludeRiskBI", true);
						this._oViewModel.setProperty("/bIncludeRiskIssueRadar", false);
						this._oViewModel.setProperty("/bIncludeTRMRiskMatrix", false);
						break;
					case "RiskIssues":
					case "RiskIssueActions":
					case "RiskIssueAssurance":
						this._oViewModel.setProperty("/bIncludeRiskIssueRadar", true);
						this._oViewModel.setProperty("/bIncludeRiskMap", false);
						this._oViewModel.setProperty("/bIncludeRiskSSU", false);
						this._oViewModel.setProperty("/bIncludeRiskBI", false);
						this._oViewModel.setProperty("/bIncludeTRMRiskMatrix", false);

						break;
					case "TaskRiskManagement":
					case "TaskRiskActions":
						this._oViewModel.setProperty("/bIncludeTRMRiskMatrix", true);
						this._oViewModel.setProperty("/bIncludeRiskIssueRadar", false);
						this._oViewModel.setProperty("/bIncludeRiskMap", false);
						this._oViewModel.setProperty("/bIncludeRiskSSU", false);
						this._oViewModel.setProperty("/bIncludeRiskBI", false);
						break;

				}
				/*this._oViewModel.setProperty("/bIncludeRiskMap", (this.sSelectedTab === "Risks" && this.sSelectedSubTab.includes("Issue")) ? true :
					false);
				this._oViewModel.setProperty("/bIncludeRiskSSU", (this.sSelectedTab.includes("Risks") && this.sSelectedSubTab.includes("Issue")) ? true :
					false);
				this._oViewModel.setProperty("/bIncludeRiskBI", (this.sSelectedTab.includes("Risks") && this.sSelectedSubTab.includes("Issue")) ? true : false);
				this._oViewModel.setProperty("/bIncludeRiskIssueRadar", this.sSelectedSubTab.includes("Issue") ? true : false);
				this._oViewModel.setProperty("/bIncludeRiskResponseMatrix", false);
				this._oViewModel.setProperty("/bIncludeTRMRiskMatrix", this.sSelectedSubTab.includes("Task") ? true : false);*/
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_getDialogContentHeight: function() {
			return "200px";
		},

		_getDialogContentWidth: function() {
			return "300px";
		},

		_getTitle: function(oResourceModel) {
			return oResourceModel.getResourceBundle().getText("appExportHTMLDialogTitle");
		},


		_onExportPressed: function() {

			let aFilter = (this.oBindingContext.binding.aFilters || []).concat(this.oBindingContext.binding.aApplicationFilters);
			let oPrintCriteria = {
				IncludeRiskMap: this._oViewModel.getProperty("/bIncludeRiskMap"),
				IncludeRiskSSU: this._oViewModel.getProperty("/bIncludeRiskSSU"),
				IncludeRiskBI: this._oViewModel.getProperty("/bIncludeRiskBI"),
				IncludeRiskIssueRadar: this._oViewModel.getProperty("/bIncludeRiskIssueRadar"),
				IncludeRiskResponseMatrix: this._oViewModel.getProperty("/bIncludeRiskResponseMatrix"),
				IncludeTRMRiskMatrix: this._oViewModel.getProperty("/bIncludeTRMRiskMatrix")
			};

			let mExportData = {
				date: Date.now(), // SO we can clean up if needed
				solutionID: this._sMISSolutionID,
				periodID: this._sPeriodID,
				orgUnitID: this._sOrgUnitID,
				textObjectID: this._sTextObjectID,
				printCriteria: oPrintCriteria,
				textObjectIDs: null,
				mode: this.sSelectedSubTab,
				riskMapSetting: this._sRiskMapSetting,
				equinorShare: this.sEquinorShare,
				selectedTab: this.sSelectedSubTab,
				selectedSubTab: this.sSelectedSubTab,
				selectedViewTab: this.sVeiwTabKey,
				riskResponseClosed: this.bClosedObjects,
				sorter: this.oBindingContext.binding.aSorters,
				expand: this.oBindingContext.parameters.expand,
				filters: aFilter
			};
			// TODO: Add support for multiple exports without filling up local storage
			// this.getModel("state").setProperty("/exports/" + sExportID, mExportData);
			this.getModel("state").setProperty("/exports/data", mExportData);
			this._oDialog.close();

			let sUrl = "solutionExport.html";
			// TODO: Add support for multiple exports without filling up local storage
			// sUrl += "?mis-exportID=" + sExportID;
			window.open(sUrl, "_blank");

		},

		_formatRiskMapVisibility: function(sSubTab, sVeiwTab) {
			if (sSubTab === "RiskActions" || sSubTab === "Risks" || sSubTab === "RiskAssurance") {
				return true;
			} else if (sSubTab === "RiskResponse" && sVeiwTab === "R") {
				return true;
			} else {
				return false;
			}
		},

		_formatRiskIssueMapVisibility: function(sSubTab, sVeiwTab) {
			if (sSubTab === "RiskIssueActions" || sSubTab === "RiskIssues" || sSubTab === "RiskIssueAssurance") {
				return true;
			} else if (sSubTab === "RiskResponse" && sVeiwTab === "RI") {
				return true;
			} else {
				return false;
			}
		},

		_formatRiskResponseMatrixMapVisibility: function(sSubTab, sVeiwTab) {
			if (sSubTab === "RiskResponse" && sVeiwTab === "RRM") {
				return true;
			} else {
				return false;
			}
		},

		_formatTRMRiskMatrixVisibility: function(sSubTab, sVeiwTab) {
			if (sSubTab === "TaskRiskManagement" || sSubTab === "TaskRiskActions") {
				return true;
			} else {
				return false;
			}
		}

	});

	ExportRisk.createController = function(oResourceModel, oCallerView, sDensityStyleClass, sRiskMapSetting, fnAfterPopoverClose) {
		let oController = ExportDialogController.createController(
			oResourceModel,
			"mis.features.exportDialogs.ExportRisk",
			oCallerView,
			sDensityStyleClass,
			sRiskMapSetting,
			fnAfterPopoverClose);
		// Add an specific meeting dialog class to the dialog
		oCallerView.getDependents()[0].addStyleClass("misExportMeetingDialog");
		return oController;
	};

	return ExportRisk;

});