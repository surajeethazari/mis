sap.ui.define([
	"mis/common/controller/MISSolutionController",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/common/popovers/Popovers",
	"mis/features/favOrgHierarchy/FavoritesUtil",
	"mis/features/exportDialogs/ExportWR.controller",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/base/Log",
	"mis/features/indicatorVariant/IndicatorWizard.controller"
], function(
	MISSolutionController, JSONModel, MISRouter, constants, Popovers, FavoritesUtil, ExportWR, ModelFilter,
	ModelFilterOperator, Log, IndicatorWizard
) {
	"use strict";

	return MISSolutionController.extend("mis.features.weeklyReports.WeeklyReportsMain", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oFavUtil: null,

		_oWeeklyReportsSentTable: null,
		_oWrColumnListItem: null,
		_oWeeklyReportsReceivedTable: null,
		_oWeeklyIndicatorsTable: null,

		_sExpandsSent: "PersonResponsible,Texts,Shares", //texts are needed here because if we navigate into the object we could get an
		_sExpandReceived: "PersonResponsible,Texts,Shares",

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			if (MISSolutionController.prototype.onInit) {
				MISSolutionController.prototype.onInit.apply(this, arguments);
			}
			this._setMISSolution(constants.MIS_SOLUTIONS.WR);
			this._oFavUtil = new FavoritesUtil();
			this._oWeeklyReportsSentTable = this.byId("weeklyReportsSentTable");
			this._oWrColumnListItem = this.byId("wrSentColumnListItem");
			this._oWeeklyReportsReceivedTable = this.byId("weeklyReportsReceivedTable");
			this._oWeeklyIndicatorsTable = this.byId("indicatorsTable");
			this._oIndicatorColumnListItem = this.byId("indicatorColumnListItem");
			this._oMainScrollContainer = this.byId("mainScrollContainer");

			let oOwnerComponent = this.getOwnerComponent();
			if (!oOwnerComponent) {
				//save
				Log.error("OwnerComponent not accessible", "", "WeeklyReportsMain.controller");
				return;
			}

			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_WR_MAIN,
				this._onNavigatedToWR, this);
		},


		onAfterHide: function() {
			if (MISSolutionController.prototype.onAfterHide) {
				MISSolutionController.prototype.onAfterHide.apply(this, arguments);
			}

			this._oWeeklyReportsReceivedTable.unbindItems();
		},

		/**
		 * Gets called on when the browser was navigated to WR solution.
		 * Bind the view to the given period and orgUnitID.
		 * @param  {object} oEvent event params
		 */
		_onNavigatedToWR: function(oEvent) {
			let aSelectedItems = this._oWeeklyReportsReceivedTable.getSelectedItems();
			this._oViewModel.setProperty("/compileReportEnabled", (aSelectedItems.length > 0));

			this._navigatedToMISSolution(oEvent.getParameters(), function(sOrgUnitID, sPeriodID, bOrgOrPeriodChanged) {
				//this is only called when the orgID or periodID changed
				let sParamOrgUnitID = oEvent.getParameters().orgUnitID;
				let sParamPeriodID = oEvent.getParameters().periodID;



				if (bOrgOrPeriodChanged || this._mAuth === null) {
					//reset cached authentication
					this._mAuth = null;

					//org unit or period changed -> read auth first
					this._bindScoreCard(sOrgUnitID, sPeriodID).then(function(mAuth) {
						//cache the authentication after first read
						this._mAuth = mAuth;
						this._bindTables(sOrgUnitID, sPeriodID, sParamOrgUnitID, sParamPeriodID);
					}.bind(this));
				} else {
					this._bindTables(sOrgUnitID, sPeriodID, sParamOrgUnitID, sParamPeriodID);
				}


			}.bind(this));
		},

		_bindTables: function(sOrgUnitID, sPeriodID, sParamOrgUnitID, sParamPeriodID) {
			this._bindTable(this._oWeeklyReportsSentTable,
				constants.MIS_SOLUTIONS.WR,
				sOrgUnitID,
				sPeriodID,
				"/WeeklyReportSet",
				this._sExpandsSent,
				//inconsistent state if someone else changed the WR
				false,
				this._oWrColumnListItem
			);

			this._bindTable(this._oWeeklyReportsReceivedTable,
				constants.MIS_SOLUTIONS.WR,
				sParamOrgUnitID,
				sParamPeriodID,
				"/WeeklyReportSet",
				this._sExpandReceived,
				true,
				this._oWrColumnListItem
			);

			if (sPeriodID === constants.PERIODS.FUTURE_ID) {
				this._bindIndicatorsTable(this._oWeeklyIndicatorsTable,
					constants.MIS_SOLUTIONS.WR,
					sOrgUnitID,
					sPeriodID,
					"/IndicatorVariantSet",
					this._oIndicatorColumnListItem);
			} else {
				this._bindIndicatorsTable(this._oWeeklyIndicatorsTable,
					constants.MIS_SOLUTIONS.WR,
					sOrgUnitID,
					sPeriodID,
					"/IndicatorPeriodVariantSet",
					this._oIndicatorColumnListItem);
			}
		},

		/**
		 * bind the view to the WR set depending on OrgID and Period
		 * @param  {string} sOrgUnitID id of the WR org unit to bind the view to
		 * @param  {string} sPeriodID  id of the WR period to bind the view to
		 * @return {Promise} returns successful when the binding was completed
		 */
		_bindScoreCard: function(sOrgUnitID, sPeriodID) {
			let sBindingPath = "/WRSet(OrgID='" + sOrgUnitID + "',PeriodID='" + sPeriodID + "')";
			let oView = this.getView();
			oView.setBusy(true);

			return new Promise(function(fnResolve, fnReject) {
				oView.getModel().invalidateEntry(
					sBindingPath); //make sure the data is always fetched from server, D-26667
				oView.bindElement({
					path: sBindingPath,
					parameters: {
						expand: "Breadcrumbs,SingleFavorite,AccessCount"
					},
					events: {
						dataReceived: function(oEvent) {
							oView.setBusy(false);
							let mData = oEvent.getParameter("data");
							if (mData && mData.ChangeProperties) {
								// We have some data we can work with
								fnResolve(mData.ChangeProperties);
							}
							// No need to reject - message from backend will cause navigation to error page
						}
					}
				});
			});
		},


		_bindTable: function(oTable, sMISSolutionID, sOrgUnitID, sPeriodID, sPath, sExpands, bSharedObjects, oTemplate) {
			let aFilters = [];
			aFilters.push(new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID));
			aFilters.push(new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID));
			aFilters.push(new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID));
			aFilters.push(new ModelFilter("Shared", ModelFilterOperator.EQ, bSharedObjects));

			oTable.bindItems({
				path: sPath,
				filters: aFilters,
				template: oTemplate,
				parameters: {
					expand: sExpands
				}
			});
		},

		_bindIndicatorsTable: function(oTable, sMISSolutionID, sOrgUnitID, sPeriodID, sPath, oTemplate) {
			let aFilters = [];
			aFilters.push(new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, sMISSolutionID));
			aFilters.push(new ModelFilter("PeriodID", ModelFilterOperator.EQ, sPeriodID));
			aFilters.push(new ModelFilter("OrgID", ModelFilterOperator.EQ, sOrgUnitID));

			oTable.bindItems({
				path: sPath,
				filters: aFilters,
				template: oTemplate
			});
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onExport: function() {
			let sServiceUrl = this.getOwnerComponent().getServicePathFromManifest();
			let oExportDialog = ExportWR.createController(this.getModel("i18n"), this.getView(), this
				.getOwnerComponent().getContentDensityClass(),
				sServiceUrl,
				function() {
					//on dialog close
				});

			oExportDialog.showDialog();
			oExportDialog.loadTextObjects(constants.MIS_SOLUTIONS.WR, this._sOrgUnitID, this._sPeriodID);
		},

		onWRPressed: function(oEvent) {
			let oWeeklyReport = oEvent.getSource().getBindingContext().getObject();
			this.getRouter().navToWRWeeklyReport(oWeeklyReport.ID, false, oWeeklyReport.PeriodID);
		},

		onCreateNewWeeklyReportInDialog: function() {
			this.getOwnerComponent().getTextObjectDialogHelper().createWeeklyReport("WR", this._sOrgUnitID, this
				._sPeriodID);
		},

		onCreateNewWeeklyReport: function() {
			this.getRouter().navToWRNewWeeklyReport();
		},

		onReceivedTableRowSelectionChange: function(oEvent) {
			let aSelectedItems = oEvent.getSource().getSelectedItems();
			this._oViewModel.setProperty("/compileReportEnabled", (aSelectedItems.length > 0));
		},

		onCompileReport: function() {
			let aTextObjectsIDs = [];
			let aSelectedItems = this._oWeeklyReportsReceivedTable.getSelectedItems();
			for (let i = 0; i < aSelectedItems.length; i++) {
				let oWeeklyReport = aSelectedItems[i].getBindingContext().getObject();
				aTextObjectsIDs.push({
					sPeriodID: oWeeklyReport.PeriodID,
					sTextObjectID: oWeeklyReport.ID
				});
			}

			this.getRouter().navToMergeWeeklyReports(aTextObjectsIDs);
		},

		onCreateNewIndicator: function() {
			let oIndicatorWizard = IndicatorWizard.createController({
					undefined: this.getModel(),
					vh: this.getModel("vh"),
					i18n: this.getModel("i18n"),
					textObjectRules: this.getModel("textObjectRules"),
					message: this.getModel("message"),
					userContext: this.getModel("userContext"),
					periodsModel: this.getModel("periodsModel"),
					rules: this.getModel("rules")
				},
				function(bCreateSuccessful) {
					if (bCreateSuccessful === true) {
						this._oWeeklyIndicatorsTable.getBinding("items").refresh(true);
					}
				}.bind(this)
			);
			let oBundle = this.getModel("i18n").getResourceBundle();
			oIndicatorWizard.setDataReference(constants.MIS_SOLUTIONS.WR, this._sOrgUnitID, this._sPeriodID, this
				._getOrgUnitName());
			oIndicatorWizard.setCheckObjectVisibilityAfterCreate(true);
			oIndicatorWizard.setRouter(this.getRouter());
			oIndicatorWizard.setTitle(oBundle.getText("indicatorNewIndicatorTitle"));
			oIndicatorWizard.setDefaultTitle(oBundle.getText("indicatorNewIRIndicatorWizardDefaultTitle"));
			oIndicatorWizard.showDialog();
		},

		onSharedPressed: function(oEvent) {
			let oSource = oEvent.getSource();
			let oContext = oSource.getBindingContext();
			let sPath = oContext.getPath();
			let bAuthEdit = oContext.getProperty("ChangeProperties/AuthEdit");
			let bCanEdit = oContext.getProperty("ChangeProperties/CanEdit");

			this._getPopovers().showShares(oSource, sPath + "/Shares", bCanEdit, bAuthEdit,
				function onOrgUnitSelected(sOrgUnitID) {
					this.getRouter().navToOrgUnit({
						OrgUnitID: sOrgUnitID
					});
				}.bind(this),
				function onAfterCountChange() {
					oContext.getModel().read(oContext.getPath(), {
						urlParameters: {
							"$expand": this._sExpandsSent
						}
					});
				}.bind(this)
			);
		},

		_getPopovers: function() {
			if (!this._oPopovers) {
				this._oPopovers = new Popovers(this.getOwnerComponent(), this.getModel(), this.getView());
			}
			return this._oPopovers;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterUrlForWeeklyReport: function(sTextObjectID) {
			return this.getRouter().urlForWeeklyReport(sTextObjectID);
		},

		_formatterUrlForWROrgUnit: function(sOrgUnitID) {
			return this.getRouter().urlForWROrgUnit(sOrgUnitID);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overwritte methods
		// /////////////////////////////////////////////////////////////////////////////

		getMessagePaths: function() {
			return MISSolutionController.prototype.getMessagePaths.apply(this).concat([
				"/IndicatorSet", "/WeeklyReportSet"
			]);
		}

	});
});