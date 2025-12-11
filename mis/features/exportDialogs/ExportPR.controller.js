sap.ui.define([
	"mis/features/exportDialogs/ExportDialogController",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants"
], function(ExportDialogController, Filter, FilterOperator, constants) {
	"use strict";

	let ExportPR = ExportDialogController.extend("mis.features.exportDialogs.ExportPR", {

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
			this._oCommentTable = this.byId("commentTable");
			this._oActionTable = this.byId("actionTable");
			this._oIndicatorTable = this.byId("indicatorTable");

			this._aTableControls = [this._oCommentTable,
				this._oRisksTable,
				this._oActionTable,
				this._oIndicatorTable
			];

			this._attachBusyStateChanged(this._aTableControls);
			this._setDownloadAttachmentsButtonVisibility(true);
			this._oViewModel.setProperty("/bIncludeDescription4Action", true);
			this._oViewModel.setProperty("/bIncludeTasks4Action", true);
			this._oViewModel.setProperty("/bIncludeComment4Indicator", true);
			this._oViewModel.setProperty("/bIncludeDescription4IndicatorComment", true);
			this._oViewModel.setProperty("/bIncludeDescription4HeaderComment", true);
			this._oViewModel.setProperty("/bIncludeRiskMap", false);
			this._oViewModel.setProperty("/bIncludeRiskSSU", false);
			this._oViewModel.setProperty("/bIncludeIndicatorOverview", true);
		},

		onExit: function() {
			if (ExportDialogController.prototype.onExit) {
				ExportDialogController.prototype.onExit.apply(this, arguments);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Methods
		// /////////////////////////////////////////////////////////////////////////////

		loadTextObjects: function(sMISSolutionID, sOrgUnitID, sPeriodID, oPRChangeProperties) {
			this._sOrgUnitID = sOrgUnitID;
			this._sPeriodID = sPeriodID;
			this._sMISSolutionID = sMISSolutionID;

			this._bindCommentTable(this._oCommentTable, "Comments");
			this._bindTable(this._oActionTable,
				sMISSolutionID,
				sOrgUnitID,
				sPeriodID,
				"/ActionSet", //entitySet
				"", //expands
				"Perspective" //default sorting
			);

			let sIndicatorsPath = this._getIndicatorsPathByPeriod(sPeriodID);
			this._bindTable(this._oIndicatorTable,
				sMISSolutionID,
				sOrgUnitID,
				sPeriodID,
				sIndicatorsPath, //entitySet
				"", //expands
				"Perspective", //default sorting
				[new sap.ui.model.Sorter("SubjectConcatenated")] // additional sorter
			);

			if (oPRChangeProperties && oPRChangeProperties.AuthDispRisks) {
				this._bindTable(this._oRisksTable,
					sMISSolutionID,
					sOrgUnitID,
					sPeriodID,
					"/RiskSet",
					"",
					"Perspective" //default sorting
				);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindCommentTable: function(oCommentTable, sPath) {
			let aSorter = [];
			aSorter.push(new sap.ui.model.Sorter("ChangedAt"));
			oCommentTable.bindRows({
				path: sPath,
				sorter: aSorter
			});
		},

		_getTableControls: function() {
			return this._aTableControls;
		},

		_getTitle: function(oResourceModel) {
			return oResourceModel.getResourceBundle().getText("appExportPROverviewDialogTitle");
		},

		_onExportPressed: function() {
			let aCommentIDs = this._getTextObjectRequestItems(this._oCommentTable, constants.TEXT_OBJECT_TYPES.COMMENT);
			let aRiskIDs = this._getTextObjectRequestItems(this._oRisksTable, constants.TEXT_OBJECT_TYPES.RISK);
			let aActionIDs = this._getTextObjectRequestItems(this._oActionTable, constants.TEXT_OBJECT_TYPES.ACTION);
			let aIndicatorIDs = this._getTextObjectRequestItems(this._oIndicatorTable, this._getIndicatorsTypeByPeriod(
				this._sPeriodID));

			let aTextObjectIDs = [];
			aTextObjectIDs = aTextObjectIDs.concat(aRiskIDs, aActionIDs, aCommentIDs, aIndicatorIDs);

			let oPRPrintCriterias = {
				IncludeDescription4Action: this._oViewModel.getProperty("/bIncludeDescription4Action"),
				IncludeTasks4Action: this._oViewModel.getProperty("/bIncludeTasks4Action"),
				IncludeComment4Indicator: this._oViewModel.getProperty("/bIncludeComment4Indicator"),
				IncludeDescription4IndicatorComment: this._oViewModel.getProperty(
					"/bIncludeDescription4IndicatorComment"),
				IncludeDescription4HeaderComment: this._oViewModel.getProperty(
					"/bIncludeDescription4HeaderComment"),
				IncludeRiskMap: this._oViewModel.getProperty("/bIncludeRiskMap"),
				IncludeRiskSSU: this._oViewModel.getProperty("/bIncludeRiskSSU"),
				IncludeIndicatorOverview: this._oViewModel.getProperty("/bIncludeIndicatorOverview")
			};

			let mExportData = {
				date: Date.now(), // SO we can clean up if needed
				solutionID: constants.MIS_SOLUTIONS.PR,
				periodID: this._sPeriodID,
				orgUnitID: this._sOrgUnitID,
				printCriteria: oPRPrintCriterias,
				textObjectIDs: aTextObjectIDs
			};
			// TODO: Add support for multiple exports without filling up local storage
			// this.getModel("state").setProperty("/exports/" + sExportID, mExportData);
			this.getModel("state").setProperty("/exports/data", mExportData);

			let sUrl = "solutionExport.html";
			// TODO: Add support for multiple exports without filling up local storage
			// sUrl += "?mis-exportID=" + sExportID;
			window.open(sUrl, "_blank");


			let bDebugMode = sap.ui.getCore().getConfiguration().getDebug();
			if (bDebugMode) {
				let oNewPrintHTMLRequest = {
					MISSolutionID: this._sMISSolutionID,
					PeriodID: this._sPeriodID,
					OrgID: this._sOrgUnitID,
					ExportRequestItems: aTextObjectIDs,
					PartnerReportPrintCriterias: {
						IncludeDescription4Action: this._oViewModel.getProperty("/bIncludeDescription4Action"),
						IncludeTasks4Action: this._oViewModel.getProperty("/bIncludeTasks4Action"),
						IncludeComment4Indicator: this._oViewModel.getProperty("/bIncludeComment4Indicator"),
						IncludeDescription4IndicatorComment: this._oViewModel.getProperty(
							"/bIncludeDescription4IndicatorComment"),
						IncludeDescription4HeaderComment: this._oViewModel.getProperty(
							"/bIncludeDescription4HeaderComment")
					}
				};

				let oODataModel = this.getModel();
				this._createPrintHTMLRequest(oODataModel, oNewPrintHTMLRequest);
			}
		},

		_onDownloadAttachments: function() {
			let oODataModel = this.getModel();
			oODataModel.callFunction("/HasScorecardAttachments", {
				urlParameters: {
					MISSolutionID: this._sMISSolutionID,
					PeriodID: this._sPeriodID,
					OrgID: this._sOrgUnitID
				},
				success: function(oData) {
					if (oData && oData.HasScorecardAttachments && oData.HasScorecardAttachments
						.hasAttachments === true) {
						this.openAttachmentsPackageInWindow(this._sMISSolutionID, this._sPeriodID, this
							._sOrgUnitID);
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
		}


	});

	ExportPR.createController = function(oResourceModel, oCallerView, sDensityStyleClass, sServiceUrl, fnAfterPopoverClose) {
		let oController = ExportDialogController.createController(
			oResourceModel,
			"mis.features.exportDialogs.ExportPR",
			oCallerView,
			sDensityStyleClass,
			sServiceUrl,
			fnAfterPopoverClose);

		return oController;
	};

	return ExportPR;

});