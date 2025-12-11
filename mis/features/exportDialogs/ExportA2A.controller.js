sap.ui.define([
	"mis/features/exportDialogs/ExportDialogController",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants"
], function(ExportDialogController, Filter, FilterOperator, constants) {
	"use strict";

	let ExportA2A = ExportDialogController.extend("mis.features.exportDialogs.ExportA2A", {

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

			this._oRisksTable = this.byId("riskTable");
			this._oRiskIssuesTable = this.byId("riskIssueTable");
			this._oRiskTrmTable = this.byId("riskTrmTable");
			this._oActionsTable = this.byId("actionsTable");
			this._oStrategicObjectivesTable = this.byId("strategicObjectiveTable");
			this._oIndicatorsTable = this.byId("indicatorTable");
			this._oActivityTable = this.byId("activityTable");
			this._oFindingTable = this.byId("findingTable");
			this._oCActivityTable = this.byId("activityCTable");

			this._aTableControls = [this._oRisksTable,
				this._oRiskIssuesTable,
				this._oRiskTrmTable,
				this._oActionsTable,
				this._oStrategicObjectivesTable,
				this._oIndicatorsTable,
				this._oActivityTable,
				this._oFindingTable,
				this._oCActivityTable
			];

			this._attachBusyStateChanged(this._aTableControls);
			this._setDownloadAttachmentsButtonVisibility(false);

			this._oViewModel.setProperty("/bReadyToExport", false);
			this._oViewModel.setProperty("/bIncludeDescription4Action", true);
			this._oViewModel.setProperty("/bIncludeTasks4Action", true);
			this._oViewModel.setProperty("/bIncludeComment4Indicator", true);
			this._oViewModel.setProperty("/bIncludeDescribe4Action", true);
			this._oViewModel.setProperty("/bIncludePurpose4Action", true);
			this._oViewModel.setProperty("/bIncludeDescription4IndicatorComment", true);
			this._oViewModel.setProperty("/bIncludeRiskMap", false);
			this._oViewModel.setProperty("/bIncludeRiskSSU", false);
			this._oViewModel.setProperty("/bIncludeRiskBI", false);
			this._oViewModel.setProperty("/bIncludeRiskTrm", false);
			this._oViewModel.setProperty("/bIncludeRiskIssueRadar", false);
			this._oViewModel.setProperty("/bIncludeOverview", true);
			this._oViewModel.setProperty("/bIncludeStrategicPillar", true);
			this._oViewModel.setProperty("/bIncludeAssuranceComplete", false);
		},

		onExit: function() {
			if (ExportDialogController.prototype.onExit) {
				ExportDialogController.prototype.onExit.apply(this, arguments);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Methods
		// /////////////////////////////////////////////////////////////////////////////

		loadTextObjects: function(sMISSolutionID, sOrgUnitID, sPeriodID, oA2AChangeProperties, sRiskSetting) {
			this._sOrgUnitID = sOrgUnitID;
			this._sPeriodID = sPeriodID;
			this._sMISSolutionID = sMISSolutionID;
			this._sRiskSetting = sRiskSetting;

			this._bindTable(this._oStrategicObjectivesTable,
				sMISSolutionID,
				sOrgUnitID,
				sPeriodID,
				"/StrategicObjectiveSet",
				"",
				"Perspective" //default sorting
			);
			if (oA2AChangeProperties.AuthDispRisks) {
				this._bindTable(this._oRisksTable,
					sMISSolutionID,
					sOrgUnitID,
					sPeriodID,
					"/RiskSet",
					"",
					"Perspective" //default sorting
				);
			}

			if (oA2AChangeProperties.AuthDispRiskIssues) {
				this._bindTable(this._oRiskIssuesTable,
					sMISSolutionID,
					sOrgUnitID,
					sPeriodID,
					"/RiskIssueSet",
					"",
					"Perspective" //default sorting
				);
			}

			if (oA2AChangeProperties.AuthDispRisks) {
				this._bindTable(this._oRiskTrmTable,
					sMISSolutionID,
					sOrgUnitID,
					sPeriodID,
					"/RiskTrmSet",
					"",
					"Perspective" //default sorting
				);
			}

			if (oA2AChangeProperties.AuthDispActions) {
				this._bindTable(this._oActionsTable,
					sMISSolutionID,
					sOrgUnitID,
					sPeriodID,
					"/ActionSet",
					"",
					"Perspective" //default sorting
				);
			}

			if (oA2AChangeProperties.AuthDispIndicators) {
				let sIndicatorsPath = this._getIndicatorsPathByPeriod(sPeriodID);
				this._bindTable(this._oIndicatorsTable,
					sMISSolutionID,
					sOrgUnitID,
					sPeriodID,
					sIndicatorsPath,
					"",
					"PerspectiveID" //default sorting
				);
			}

			this._bindTable(this._oActivityTable,
				sMISSolutionID,
				sOrgUnitID,
				sPeriodID,
				"/ActivitySet",
				"",
				"StrategicPillar");

			this._bindTable(this._oFindingTable,
				sMISSolutionID,
				sOrgUnitID,
				sPeriodID,
				"/FindingSet",
				"",
				"",
				[new sap.ui.model.Sorter("AssuranceClassification/Classification", true),
					new sap.ui.model.Sorter("Status/ID")
				],
				// Workaround: BE did not implement a specific filter for this yet. Since the rule in BE for findings in 
				// activity is the same needed here (Don't show draft of validated) use linking origin area activity filter.
				[new Filter("OriginArea", sap.ui.model.FilterOperator.EQ, constants.LINKING_ORIGIN_AREAS.ACTIVITY)], {
					filterPropertyOrgUnitID: "AffectedOrgID"
				});

			this._bindTable(this._oCActivityTable,
				sMISSolutionID,
				sOrgUnitID,
				sPeriodID,
				"/ActivitySet",
				"",
				"Subject",
				"",
				[new Filter("Status/ID", sap.ui.model.FilterOperator.EQ, "SUBMITTED"),
					new Filter("Status/ID", sap.ui.model.FilterOperator.EQ, "CLOSED")
				]
			);

		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_getTableControls: function() {
			return this._aTableControls;
		},

		_getTitle: function(oResourceModel) {
			return oResourceModel.getResourceBundle().getText("appExportA2ADialogTitle");
		},

		_onExportPressed: function() {
			let aRiskIDs = this._getTextObjectRequestItems(this._oRisksTable, constants.TEXT_OBJECT_TYPES.RISK);
			let aRiskIssueIDs = this._getTextObjectRequestItems(this._oRiskIssuesTable, constants.TEXT_OBJECT_TYPES
				.RISKISSUE);
			let aRiskTrmIDs = this._getTextObjectRequestItems(this._oRiskTrmTable, constants.TEXT_OBJECT_TYPES
				.TRMRISK);
			let aActionIDs = this._getTextObjectRequestItems(this._oActionsTable, constants.TEXT_OBJECT_TYPES.ACTION);
			let aStrategicObjectiveIDs = this._getTextObjectRequestItems(this._oStrategicObjectivesTable, constants
				.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE);
			let aIndicatorIDs = this._getTextObjectRequestItems(this._oIndicatorsTable, this._getIndicatorsTypeByPeriod(
				this._sPeriodID));
			let aActivityIDs = this._getTextObjectRequestItems(this._oActivityTable, constants.TEXT_OBJECT_TYPES.ACTIVITY);
			let aFindingIDs = this._getTextObjectRequestItems(this._oFindingTable, constants.TEXT_OBJECT_TYPES.FINDING);
			let aCActivityIDs = this._getTextObjectRequestItems(this._oCActivityTable, constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT);


			let aTextObjectIDs = [];
			aTextObjectIDs = aTextObjectIDs.concat(aRiskIDs, aRiskIssueIDs, aRiskTrmIDs, aActionIDs, aStrategicObjectiveIDs,
				aIndicatorIDs, aActivityIDs, aFindingIDs, aCActivityIDs);

			let oA2APrintCriteria = {
				IncludeDescription4Action: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty(
					"/bIncludeDescription4Action"),
				IncludeTasks4Action: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty(
					"/bIncludeTasks4Action"),
				IncludeComment4Indicator: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty(
					"/bIncludeComment4Indicator"),
				IncludeDescription4IndicatorComment: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty(
					"/bIncludeDescription4IndicatorComment"),
				IncludeRiskMap: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty("/bIncludeRiskMap"),
				IncludeRiskSSU: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty("/bIncludeRiskSSU"),
				IncludeRiskBI: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty("/bIncludeRiskBI"),
				IncludeRiskIssueRadar: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty(
					"/bIncludeRiskIssueRadar"),
				IncludeRiskTrm: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty("/bIncludeRiskTrm"),
				IncludeOverview: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty("/bIncludeOverview"),
				IncludeStrategicPillar: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty(
					"/bIncludeStrategicPillar"),
				IncludeAssuranceComplete: this._oViewModel.getProperty("/bIncludeAssuranceComplete"),
				IncludePurpose4Action: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty(
					"/bIncludePurpose4Action"),
				IncludeDescribe4Action: this._oViewModel.getProperty("/bIncludeAssuranceComplete") ? false : this._oViewModel.getProperty(
					"/bIncludeDescribe4Action")
			};

			let mExportData = {
				date: Date.now(), // SO we can clean up if needed
				solutionID: constants.MIS_SOLUTIONS.A2A,
				periodID: this._sPeriodID,
				orgUnitID: this._sOrgUnitID,
				printCriteria: oA2APrintCriteria,
				textObjectIDs: aTextObjectIDs,
				riskSetting: this._sRiskSetting
			};
			// TODO: Add support for multiple exports without filling up local storage
			// this.getModel("state").setProperty("/exports/" + sExportID, mExportData);
			this.getModel("state").setProperty("/exports/data", mExportData);

			let sUrl = "solutionExport.html";
			// TODO: Add support for multiple exports without filling up local storage
			// sUrl += "?mis-exportID=" + sExportID;
			window.open(sUrl, "_blank");
		},


		//Clear selection from other tabs if assurance complete report selected

		onRowSelect: function(oEvent) {
			if (oEvent.getSource().getSelectedIndices().length === 0) {
				return;
			}
			let oCActivityTable = this._oCActivityTable;
			this._aTableControls.forEach(function(oObject) {
				if (oObject.getId() !== oCActivityTable.getId()) {
					oObject.clearSelection();
				}
			});

			this._oViewModel.setProperty("/bIncludeDescription4Action", false);
			this._oViewModel.setProperty("/bIncludeTasks4Action", false);
			this._oViewModel.setProperty("/bIncludeComment4Indicator", false);
			this._oViewModel.setProperty("/bIncludeDescription4IndicatorComment", false);
			this._oViewModel.setProperty("/bIncludeRiskMap", false);
			this._oViewModel.setProperty("/bIncludeRiskSSU", false);
			this._oViewModel.setProperty("/bIncludeRiskBI", false);
			this._oViewModel.setProperty("/bIncludeRiskTrm", false);
			this._oViewModel.setProperty("/bIncludeRiskIssueRadar", false);
			this._oViewModel.setProperty("/bIncludeOverview", false);
			this._oViewModel.setProperty("/bIncludeStrategicPillar", false);
			this._oViewModel.setProperty("/bIncludeAssuranceComplete", true);
		},

		onRowSelect1: function(oEvent) {
			if (oEvent.getSource().getSelectedIndices().length === 0) {
				return;
			}
			this._oViewModel.setProperty("/bIncludeAssuranceComplete", false);
			this._oCActivityTable.setSelectedIndex(-1);
		}


	});

	ExportA2A.createController = function(oResourceModel, oCallerView, sDensityStyleClass, sServiceUrl, fnAfterPopoverClose) {
		let oController = ExportDialogController.createController(
			oResourceModel,
			"mis.features.exportDialogs.ExportA2A",
			oCallerView,
			sDensityStyleClass,
			sServiceUrl,
			fnAfterPopoverClose);

		return oController;
	};

	return ExportA2A;

});