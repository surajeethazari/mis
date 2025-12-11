sap.ui.define([
	"mis/common/controller/MISSolutionController",
	"sap/ui/model/json/JSONModel",
	"mis/common/models/TextObjectUtil",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/common/popovers/Popovers",
	"mis/common/controller/RiskInMISSolutionUtil",
	"mis/features/exportDialogs/ExportPR.controller",
	"mis/common/table/TableUtil",
	"mis/features/indicatorVariant/IndicatorWizard.controller",
	"mis/common/models/ErrorHandler",
	"mis/common/types/RiskNumber", //Type has to be loaded so XML can use it.
	"sap/m/Button",
	"sap/base/Log",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/base/strings/formatMessage",
	"mis/common/table/TableLinkUtil",
	"mis/common/util/MISDevice",
	"mis/common/textObject/formatter",
	"mis/features/a2a/main/excelController/mainExport.controller",
	"mis/common/types/Time", // Needed so it is available in the view
	"sap/ui/core/Fragment",
	"sap/m/Popover"
], function(MISSolutionController, JSONModel, TextObjectUtil, MISRouter, constants, Popovers, RiskInMISSolutionUtil, ExportPR,
	TableUtil,
	IndicatorWizard, ErrorHandler, RiskNumber, Button, Log, ModelFilter, ModelFilterOperator, formatMessage, TableLinkUtil, MISDevice, formatter, mainExport,
	TimeType, Fragment, Popover
) {
	"use strict";

	let _aValidTabKeys = ["Overview", "Risks", "Actions", "Meetings"];
	let _aValidRiskTabKeys = ["Risks", "RiskActions"];

	return MISSolutionController.extend("mis.features.partnerReports.PartnerReportsMain", {

		_formatter: formatter,

		_oTextObjectUtil: null,

		//helper for popovers
		_oPopovers: null,

		//helper class for table usage
		_oTableUtil: null,

		_bScoreCardBound: false,

		_oRisksTable: null,
		_oRiskActionsTable: null,

		_oRiskMapChart: null,
		_oRiskSSUChart: null,
		_oRiskActionsMapChart: null,

		_oRiskInMISSolutionUtil: null,

		_oIndicatorsTable: null,
		_oMainScrollContainer: null,

		_oRiskMapChartTemplate: null,
		_oRiskSSUChartTemplate: null,

		onInit: function() {
			if (MISSolutionController.prototype.onInit) {
				MISSolutionController.prototype.onInit.apply(this, arguments);
			}
			this._setMISSolution(constants.MIS_SOLUTIONS.PR);

			this._oActionsTable = this.byId("actionsTable");
			this._oMeetingsTable = this.byId("meetingsTable");
			this._oIndicatorsTable = this.byId("indicatorsTable");

			this._oRisksTable = this.byId("risksTable");
			this._oRiskMapChart = this.byId("riskMapChart");
			this._oRiskSSUChart = this.byId("riskSSUChart");
			this._oRiskMapChartTemplate = this._oRiskMapChart.getItems()[0];
			this._oRiskSSUChartTemplate = this._oRiskSSUChart.getSSUitems()[0];

			this._createdChartOneEntries = {};

			if (!MISDevice.isMobile()) {
				this._insertLockButton(this._oIndicatorsTable);
			}

			let oOwnerComponent = this.getOwnerComponent();
			if (!oOwnerComponent) {
				//save
				Log.error("OwnerComponent not accessible", "", "PartnerReportsMain.controller");
				return;
			}

			this._oTextObjectUtil = new TextObjectUtil();
			this.getView().setBusyIndicatorDelay(0);

			this._oRiskInMISSolutionUtil = new RiskInMISSolutionUtil().setControllerDelegate(this);
			this._oRiskInMISSolutionUtil.initializeRiskControls();

			this._oMainScrollContainer = this.byId("mainScrollContainer");

			this._oViewModel.setProperty("/sSelectedRiskShare", constants.RISK_SHARE.TOTAL_SHARE_ID);

			this.getRouter().attachEvent(
				MISRouter.EVENT_NAMES.NAVIGATED_TO_PR_MAIN, this._onNavigatedToPR, this
			);
		},

		_insertLockButton: function(oTable) {
			let oButton = new Button({
				text: "{= ${Locked} ? 'Unlock' : 'Lock'}",
				press: this.onLockUnlockButton.bind(this),
				visible: "{ChangeProperties/AuthChangeLock}",
				enabled: "{ChangeProperties/CanChangeLock}"
			});
			oTable.getToolbar().insertContent(oButton, 4);
		},

		onAfterRendering: function() {
			this._restoreScrollPosition(this._oMainScrollContainer);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onCreateNewRisk: function() {
			this.getRouter().navToNewRisk(constants.MIS_SOLUTIONS.PR);
		},

		onCreateNewMeeting: function(oEvent) {
			this.getRouter().navToNewMeeting(constants.MIS_SOLUTIONS.PR);
		},

		/**
		 * the user selected another period.
		 * navigate to a2a in the selected period.
		 * special handling for subtab because changing period on subtab did not
		 * refresh the A2ASet binding
		 */
		onPeriodChanged: function() {
			//trigger a navigation to the period in the current MISSolution
			let oRouter = this.getRouter();
			let sSelectedPeriod = this.getModel("periodsModel").getProperty("/sSelectedPeriod");
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			if (sTabKey === "Risks") {
				let sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
				oRouter.navToPeriodAndTab(sSelectedPeriod, sTabKey, sSubTabKey);
			} else {
				oRouter.navToPeriodAndTab(sSelectedPeriod, sTabKey);
			}
		},

		onShowRelatedActionsPopoverForRisk: function(oEvent) {
			this.onShowRelatedActionsPopover(oEvent, "RelatedRisks", this._getExpandsForRiskTable());
		},

		onLockUnlockButton: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oODataModel = this.getModel();
			let oPR = this.getView().getBindingContext().getObject();

			let sSuccessMessage = null;
			if (oPR.Locked === true) {
				sSuccessMessage = oBundle.getText("generalUnlocked");
			} else {
				sSuccessMessage = oBundle.getText("generalLocked");
			}

			this._setViewBusy(true);
			oODataModel.callFunction("/SetPRLock", {
				method: "POST",
				urlParameters: {
					Lock: !oPR.Locked,
					OrgID: this._sOrgUnitID,
					PeriodID: this._sPeriodID
				},
				success: function(oData) {
					this._setViewBusy(false);
					this.showSuccessMessage(sSuccessMessage);
					this.getView().getElementBinding().refresh();
					this._oIndicatorsTable.getRowBinding().refresh(
						true); // Make sure PRLocked Info is correctly set on indicators
				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
					this.showErrorMessage(oErrorDetails.sMessage);
					this.getView().getElementBinding().refresh();
				}.bind(this)
			});
		},

		onExport: function() {
			let oTextObject = this.getView().getBindingContext().getObject();
			let sServiceUrl = this.getOwnerComponent().getServicePathFromManifest();
			let oExportDialog = ExportPR.createController(this.getModel("i18n"), this.getView(), this
				.getOwnerComponent().getContentDensityClass(),
				sServiceUrl,
				function() {
					//on dialog close
				});

			oExportDialog.showDialog();
			oExportDialog.loadTextObjects(constants.MIS_SOLUTIONS.PR, this._sOrgUnitID, this._sPeriodID, oTextObject
				.ChangeProperties);
		},

		onExportRisks: function() {
			let sFilterStateString = TableLinkUtil.serialize(this.byId("risksTable"));
			this._oRiskInMISSolutionUtil.openExport(
				this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, "risk", sFilterStateString, this
				._oNavigationQuery.subTab
			);
		},

		onExportRisksSSU: function() {
			let sFilterStateString = TableLinkUtil.serialize(this.byId("risksTable"));
			this._oRiskInMISSolutionUtil.openExport(
				this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, "ssu", sFilterStateString, this
				._oNavigationQuery.subTab
			);
		},

		onShowRiskMapChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskMapChartInDialog(this._sMISSolutionID);
		},

		onShowRiskActionsMapChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskActionsMapChartInDialog(this._sMISSolutionID);
		},

		onShowRiskSSUChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskSSUChartInDialog(this._sMISSolutionID);
		},

		onShowRiskActionsSSUChartInDialog: function(oEvent) {
			this._oRiskInMISSolutionUtil.showRiskActionsSSUChartInDialog(this._sMISSolutionID);
		},

		onRiskDataUpdate: function(oEvent) {
			this._oRiskInMISSolutionUtil.onRiskDataUpdate(oEvent);
		},

		onNewChartOne: function(oEvent) {
			this._oRiskInMISSolutionUtil.newChartOne(oEvent, this._sOrgUnitID);
		},

		onNewChartTwo: function(oEvent) {
			this._oRiskInMISSolutionUtil.newChartTwo(oEvent, this._sOrgUnitID);
		},

		onShowIndicatorComments: function(oEvent) {
			let oButton = oEvent.getSource();
			let oContext = oButton.getBindingContext();
			let sCreateCommentPath = oContext.getPath() + "/Comments";
			let fnOnAfterCloseDialog = function() {
				oContext.getModel().read(oContext.getPath(), {
					urlParameters: {
						"$expand": "Comments"
					}
				});
				this._oIndicatorsTable.getRowBinding().refresh(true);
			}.bind(this);

			let bAllowEdit = !oContext.getProperty("ChangeProperties/PRLocked") && oContext.getProperty(
				"ChangeProperties/CanEditComment") && oContext.getProperty("ChangeProperties/AuthCommentEdit");
			this._onShowComments(oEvent, sCreateCommentPath, fnOnAfterCloseDialog, false, bAllowEdit);
		},

		onShowComments: function(oEvent) {
			let sCreateCommentPath = this._createScoreCardKey(this._sOrgUnitID, this._sPeriodID) + "/Comments";
			let fnOnAfterCloseDialog = function() {
				let aRefreshCommands = [this._getTextObjectUtil().getCountCommand("Comments")];
				this._getTextObjectUtil().executeRefreshCommands(
					this.getModel(), this._oViewModel, aRefreshCommands, this.getView().getBindingContext()
					.getPath()
				);
			}.bind(this);

			let oContext = this.getView().getBindingContext();

			let bAllowEdit = oContext.getProperty("ChangeProperties/CanEditComments") && !oContext.getProperty(
				"Locked") && oContext.getProperty("ChangeProperties/AuthEditComments");
			let bAuthComment = oContext.getProperty("ChangeProperties/AuthEditComments");
			this._oViewModel.setProperty("/bAuthComment", bAuthComment);
			this._onShowComments(oEvent, sCreateCommentPath, fnOnAfterCloseDialog, true, bAllowEdit);
		},


		/**
		 * Event handler for the comments button.
		 * @param {object} oEvent the event itself
		 * @param {string} sCreateCommentPath the path to create the comment to
		 * @param {function} fnRefresh the refresh function
		 * @param {boolean} bSupportCopy should it support copy
		 * @param {boolean} bAllowEdit should it be editable
		 */
		_onShowComments: function(oEvent, sCreateCommentPath, fnRefresh, bSupportCopy, bAllowEdit) {
			let oButton = oEvent.getSource();
			let oContext = oButton.getBindingContext();
			let sPath = oContext.getPath();
			// let bLocked = this.getView().getBindingContext().getProperty("Locked");
			this._getPopovers().showComments(oButton, sPath + "/Comments", bAllowEdit,
				function onAddComment() {
					this.getOwnerComponent().getTextObjectDialogHelper().createComment(
						sCreateCommentPath,
						this._sMISSolutionID,
						this._sOrgUnitID,
						this._sPeriodID,
						//TODO: Use an event for comment creation instead of dialog close?
						/* onAfterCloseDialog: */
						fnRefresh,
						bSupportCopy
					);
				}.bind(this),
				function onCommentSelected(oComment) {
					let oPromise = this.getOwnerComponent().getTextObjectDialogHelper().showComment(
						this._sMISSolutionID, this._sOrgUnitID, oComment.ID, oComment.PeriodID, null,
						bSupportCopy
					);
					oPromise.then( /* onAfterCloseDialog: */ fnRefresh);
				}.bind(this),
				/* onAfterCountChange: */
				fnRefresh,
				function onAfterPopoverClose() {
					//nothing to do here
				},
				constants.MIS_SOLUTIONS.PR
			);
		},

		/**
		 * the user clicked on one of the 2nd level tabs.
		 * trigger navigation to this tab.
		 */
		onTabSelect: function() {
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			this.getRouter().navToPRTab(sTabKey);
		},

		/**
		 * the user clicked on one of the 3rd level tabs (contained in risks).
		 * trigger navigation to this tab.
		 */
		onSubTabSelect: function() {
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			let sRiskTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
			this.getRouter().navToPRTab(sTabKey, sRiskTabKey);
		},

		onCreateNewAction: function() {
			this.getRouter().navToNewAction(constants.MIS_SOLUTIONS.PR);
		},

		onCreateNewActionInDialog: function() {
			this.getOwnerComponent().getTextObjectDialogHelper().createAction(constants.MIS_SOLUTIONS.PR, this
				._sOrgUnitID, this._sPeriodID);
		},

		onActionItemPress: function(oEvent) {
			const oCtx = oEvent.getSource().getBindingContext();
			if (oCtx.getProperty("Published")) {
				// Ignore published risks
				return;
			}

			this.getRouter().navToAction(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onMeetingItemPress: function(oEvent) {
			const oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToMeeting(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onRiskItemPress: function(oEvent) {
			const oCtx = oEvent.getSource().getBindingContext();
			this.getRouter().navToRisk(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onRiskActionItemPress: function(oEvent) {
			const oCtx = oEvent.getSource().getBindingContext();
			if (oCtx.getProperty("Published")) {
				// Ignore published risks
				return;
			}

			this.getRouter().navToAction(oCtx.getProperty("MISSolutionID"), oCtx.getProperty("ID"), false, oCtx
				.getProperty("PeriodID"));
		},

		onResponsibleValueHelp: function(oEvent) {
			const oModel = this.getOwnerComponent().getModel();
			const oInput = oEvent.getSource();
			this._getTableUtil().showResponsibleValueHelp(oModel, oInput);
		},

		onValueHelpPersonMulti: function(oEvent) {
			const oModel = this.getOwnerComponent().getModel();
			const oInput = oEvent.getSource();
			this._getTableUtil().showMultiResponsibleValueHelp(oModel, oInput);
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
						this._oIndicatorsTable.getBinding("items").refresh(true);
					}
				}.bind(this));
			let oBundle = this.getModel("i18n").getResourceBundle();
			oIndicatorWizard.setDataReference(constants.MIS_SOLUTIONS.PR, this._sOrgUnitID, this._sPeriodID, this
				._getOrgUnitName());
			oIndicatorWizard.setCheckObjectVisibilityAfterCreate(true);
			oIndicatorWizard.setRouter(this.getRouter());
			oIndicatorWizard.setTitle(oBundle.getText("indicatorNewIndicatorTitle"));
			oIndicatorWizard.setDefaultTitle(oBundle.getText("indicatorNewIndicatorReportDefaultTitle"));
			oIndicatorWizard.showDialog();
		},

		onStartMeetingPressed: function(oEvent) {
			this.getOwnerComponent().startMeeting(constants.MIS_SOLUTIONS.PR, oEvent.getSource().getBindingContext()
				.getProperty("ID"));
		},

		/**
		 * This is used to create the correct link containing the table state for the chart dialog's GetLink-Feature
		 * @returns {object} returns the current risk table
		 */
		getCurrentRiskTable: function() {
			switch (this._oViewModel.getProperty("/sSelectedSubTabKey")) {
				case "RiskActions":
					return this.byId("riskActionsTable");

				default:
					return this.byId("risksTable");
			}
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

		_getExpandsForActionTable: function() {
			return "PersonResponsibles,RelatedRisks,ActiveTaskCounter,Tasks,Tasks/Responsibles,Tasks/Links,Attachments,Links,AccessCount";
		},

		/**
		 * Gets called on when the browser was navigated to PR solution.
		 * Bind the view to the given period and orgUnitID.
		 * @param  {object} oEvent event params
		 */
		_onNavigatedToPR: function(oEvent) {
			//remember the last scroll position before a rerender happens
			this._rememberScrollPosition(this._oMainScrollContainer);

			this._oNavigationQuery = oEvent.getParameter("query");

			this._navigatedToMISSolution(oEvent.getParameters(), function(sOrgUnitID, sPeriodID, bOrgOrPeriodChanged) {
				//this is only called when the orgID or periodID changed

				if (bOrgOrPeriodChanged) {
					this._unbindTextObjectTable(this._oIndicatorsTable);
					this._unbindTextObjectTable(this._oActionsTable);
					this._unbindTextObjectTable(this._oMeetingsTable);
					this._oRiskInMISSolutionUtil.unbind();
				}

				if (bOrgOrPeriodChanged || this._mAuth === null) {
					//reset cached authentication
					this._mAuth = null;

					//org unit or period changed -> read auth first
					this._bindScoreCard(sOrgUnitID, sPeriodID).then(function(mAuth) {
						//cache the authentication after first read
						this._mAuth = mAuth;
						this._bindTables(sOrgUnitID, sPeriodID, this._oNavigationQuery);
					}.bind(this));
				} else {
					this._bindTables(sOrgUnitID, sPeriodID, this._oNavigationQuery);
				}
			}.bind(this));
		},

		/* eslint-disable complexity */
		_bindTables: function(sOrgUnitID, sPeriodID, oQuery) {
			this.getRouter().setPeriod(sPeriodID);

			let bTabChanged = this._selectTab(oQuery);
			if (bTabChanged) {
				//a navigation was triggered so wait for the next call to this function
				return;
			}

			if (oQuery.tab === "Actions") {
				let oBindingInfo = this._oActionsTable.getBindingInfo("items");
				if (!oBindingInfo || this._oActionsTable.getEditMode() === true) {
					this._oActionsTable.setShowRefreshButton(false);
					this._oActionsTable.setEditMode(false);

					this._bindTextObjectTable(this._oActionsTable, {
						path: "/ActionSet",
						solutionID: constants.MIS_SOLUTIONS.PR,
						orgUnitID: sOrgUnitID,
						periodID: sPeriodID,
						expand: this._getExpandsForActionTable(),
						columnConfig: mainExport.createColumnConfig("Actions", this.getView().getModel("i18n").getResourceBundle()),
						viewName: "mis.features.partnerReports.Actions"

					});
				} else {
					this._oActionsTable.setShowRefreshButton(true);
				}
			}

			if (oQuery && oQuery.tab === "Meetings") {
				let oBindingInfo = this._oMeetingsTable.getBindingInfo("items");
				if (oBindingInfo && this._oMeetingsTable.getEditMode() === false) {
					this._oMeetingsTable.setShowRefreshButton(true);
					return;
				}
				this._oMeetingsTable.setShowRefreshButton(false);

				this._bindTextObjectTable(this._oMeetingsTable, {
					path: "/MeetingSet",
					solutionID: constants.MIS_SOLUTIONS.PR,
					orgUnitID: sOrgUnitID,
					periodID: sPeriodID,
					expand: this._getExpandsForMeetingTable(),
					columnConfig: mainExport.createColumnConfig("Meetings", this.getView().getModel("i18n").getResourceBundle()),
					viewName: "mis.features.partnerReports.Meetings"
				});
			}

			if (sPeriodID === constants.PERIODS.FUTURE_ID && oQuery && oQuery.tab === "Overview") {
				let oBindingInfo = this._oIndicatorsTable.getBindingInfo("items");
				if (!oBindingInfo || this._oIndicatorsTable.getEditMode() === true) {
					this._oIndicatorsTable.setShowRefreshButton(false);
					this._bindTextObjectTable(this._oIndicatorsTable, {
						path: "/IndicatorVariantSet",
						solutionID: constants.MIS_SOLUTIONS.PR,
						orgUnitID: sOrgUnitID,
						periodID: sPeriodID
					});
				} else {
					this._oIndicatorsTable.setShowRefreshButton(true);
				}
			} else if (oQuery && oQuery.tab === "Overview") {
				let oBindingInfo = this._oIndicatorsTable.getBindingInfo("items");
				if (!oBindingInfo || this._oIndicatorsTable.getEditMode() === true) {
					this._oIndicatorsTable.setShowRefreshButton(false);
					this._bindTextObjectTable(this._oIndicatorsTable, {
						path: "/IndicatorPeriodVariantSet",
						solutionID: constants.MIS_SOLUTIONS.PR,
						orgUnitID: sOrgUnitID,
						periodID: sPeriodID,
						expand: "Comments"
					});
				} else {
					this._oIndicatorsTable.setShowRefreshButton(true);
				}
			}

			//TODO auth for risks and actions? see A2AMainController for reference
			if (oQuery && oQuery.tab === "Risks" && oQuery.subTab === "Risks") {
				this._oRiskInMISSolutionUtil.bindRiskControls(this._sMISSolutionID, sOrgUnitID, sPeriodID);
			}

			if (oQuery && oQuery.tab === "Risks" && oQuery.subTab === "RiskActions") {
				this._oRiskInMISSolutionUtil.bindRiskActionsControls(this._sMISSolutionID, sOrgUnitID, sPeriodID);
			}

			// Open Dialog for ChartDialog's GetLink feature
			let aAction = location.href.match(/action=showChart([^&]*)/);
			if (aAction) {
				this._openChart(aAction[1]);
				this.getRouter().removeHashPart("action");
			}
		},
		/* eslint-enable complexity */

		_openChart: function(sType) {
			/* eslint-disable sap-timeout-usage */
			setTimeout(function() {
				switch (sType) {
					case "Map":
						this.onShowRiskMapChartInDialog();
						break;

					case "SSU":
						this.onShowRiskSSUChartInDialog();
						break;

					case "Radar":
						this.onShowRiskRadarChartInDialog();
						break;
				}
			}.bind(this), 500);
			/* eslint-enable sap-timeout-usage */
		},

		_getExpandsForMeetingTable: function() {
			return "Owner,Organizers,Topics,AccessCount";
		},

		_getExpandsForRiskTable: function() {
			return "RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,ShowOnPlotChart,ShowOnMatrixChart,AccessCount";
		},

		_getExpandsForRiskActionsTable: function() {
			return "PersonResponsibles" +
				",RelatedRisks" +
				",RelatedRisks/ObjLinkToRisk" +
				",AccessCount";
		},

		_getExpandsForRiskCharts: function() {
			return "RelatedActions,RelatedActions/ObjLinkToAction,ShowOnPlotChart,ShowOnMatrixChart,AccessCount";
		},


		//TODO move to some helper, exact same code as on A2AMainController

		/**
		 * bind the view to the PR set depending on OrgID and Period
		 * @param  {string} sOrgUnitID id of the PR org unit to bind the view to
		 * @param  {string} sPeriodID  id of the PR period to bind the view to
		 * @returns {Promise} if it was successfully executed
		 */
		_bindScoreCard: function(sOrgUnitID, sPeriodID) {
			let sBindingPath = this._createScoreCardKey(sOrgUnitID, sPeriodID);
			let oView = this.getView();

			return new Promise(function(fnResolve, fnReject) {
				oView.getModel().invalidateEntry(
					sBindingPath); //make sure the data is always fetched from server, D-26667
				oView.bindElement({
					path: sBindingPath,
					parameters: {
						expand: "Breadcrumbs,SingleFavorite,AccessCount"
					},
					events: {
						change: function() {
							this._bScoreCardBound = true;
							let aRefreshCommands = [this._getTextObjectUtil().getCountCommand("Comments")];
							this._getTextObjectUtil().executeRefreshCommands(this.getModel(), this
								._oViewModel, aRefreshCommands, sBindingPath);
						}.bind(this),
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
			}.bind(this));
		},

		_createScoreCardKey: function(sOrgUnitID, sPeriodID) {
			return this.getModel().createKey("/PRSet", {
				OrgID: sOrgUnitID,
				PeriodID: sPeriodID
			});
		},


		/**
		 * depending on the url parameters from routing either show the requested tab
		 * or select the first tab in case the parameter is not correct
		 * @param  {object} oQuery query object from routing
		 * @returns {boolean} true, if it navigates to the overview
		 */
		_selectTab: function(oQuery) {
			let bReturn = false;
			let sQuery = "";

			//if the optional query contains tab check if the tab
			//is a valid key and if so then show the correct tab
			if (oQuery && _aValidTabKeys.indexOf(oQuery.tab) > -1) {
				this._oViewModel.setProperty("/sSelectedTabKey", oQuery.tab);
				sQuery = "?tab=" + oQuery.tab;

				//set the sub tab if it exists
				if (oQuery.tab === "Risks") {
					if (_aValidRiskTabKeys.indexOf(oQuery.subTab) > -1) {
						this._oViewModel.setProperty("/sSelectedSubTabKey", oQuery.subTab);
						sQuery += "&subTab=" + oQuery.subTab;
					} else {
						this.getRouter().navToPRTab(oQuery.tab, _aValidRiskTabKeys[0]);
						sQuery += "&subTab=" + _aValidRiskTabKeys[0];
						bReturn = true;
					}
				}
			} else {
				//not a valid tab key, trigger navigation to Overview
				this.getRouter().navToPRTab(_aValidTabKeys[0]);
				sQuery += "&subTab=" + _aValidRiskTabKeys[0];
				bReturn = true;
			}

			this._oViewModel.setProperty("/sQuery", sQuery);
			return bReturn;
		},


		//TODO use create methods so that it is overwriteable
		_getTextObjectUtil: function() {
			return this._oTextObjectUtil;
		},

		_getPopovers: function() {
			if (!this._oPopovers) {
				this._oPopovers = new Popovers(this.getOwnerComponent(), this.getModel(), this.getView());
			}
			return this._oPopovers;
		},

		_getTableUtil: function() {
			if (!this._oTableUtil) {
				this._oTableUtil = new TableUtil();
			}
			return this._oTableUtil;
		},

		_formatterLockMessage: function(sLockChangedByFirstName, sLockChangedByLastName, sLockChangedAt) {
			let sFullName = sLockChangedByFirstName + " " + sLockChangedByLastName;
			let oResourceBundle = this.getModel("i18n").getResourceBundle();
			return formatMessage(oResourceBundle.getText("generalOrgUnitLock"), [sFullName, sLockChangedAt]);
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},

		onRiskMapToggled: function(oEvent) {
			const bPressed = oEvent.getParameter("pressed");
			this._updateRiskToggled(oEvent.getSource(), bPressed, "/ShowOnPlotChart", this._oRiskMapChart, this._oRiskMapChartTemplate,
				"items", "bg-map-chart", "ShowOnPlotChartFlag");

		},

		onRiskSSUToggled: function(oEvent) {
			const bPressed = oEvent.getParameter("pressed");
			this._updateRiskToggled(oEvent.getSource(), bPressed, "/ShowOnMatrixChart", this._oRiskSSUChart, this._oRiskSSUChartTemplate,
				"SSUitems", "bg-ssu-chart", "ShowOnMatrixChartFlag");
		},

		_updateRiskToggled: function(oSource, bToggled, sProperty, oChart, oTemplate, sChart, sBatchID, sFlag) {
			let oModel = this.getModel(),
				oThat = this,
				sPath = oModel.getProperty(oSource.getBindingContext().getPath() + sProperty);

			if ((sPath === undefined || sPath.length === 0) && !this._createdChartOneEntries[oSource.getBindingContext() + sProperty]) {
				let sCreatePath = oSource.getBindingContext().getPath() + sProperty;
				oSource.setPressed(bToggled);
				oModel.create(sCreatePath, {
					OrgID: this._sOrgUnitID,
					Show: bToggled
				}, {
					refreshAfterChange: false,
					success: function(oData) {
						oThat._oRiskInMISSolutionUtil._bindChart(oChart, oTemplate, oThat._oRisksTable
							._currentFilters, sChart, sBatchID, sFlag);
						oThat._createdChartOneEntries[oSource.getBindingContext() + sProperty] = "ShowOnChartSet(guid'" + oData.ID + "')";
					},
					error: function() {
						oModel.resetChanges();
					}
				});
			} else {
				sPath = sPath.length !== 0 ? sPath[0] : this._createdChartOneEntries[oSource.getBindingContext() + sProperty];
				oModel.update("/" + sPath, {
					"Show": bToggled
				}, {
					refreshAfterChange: false,
					success: function() {
						oThat._oRiskInMISSolutionUtil._bindChart(oChart, oTemplate, oThat._oRisksTable
							._currentFilters, sChart, sBatchID, sFlag);
					},
					error: function() {
						oModel.resetChanges();
					}
				});
			}
		},

		_columnConfigForRiskTable: function() {
			return mainExport.createColumnConfig("Risk", this.getView().getModel("i18n").getResourceBundle());
		},

		_columnConfigForRiskActionTable: function() {
			return mainExport.createColumnConfig("RiskAction", this.getView().getModel("i18n").getResourceBundle(), this.getView().getModel("i18n")
				.getResourceBundle().getText("exportRiskTableTitle"), false);
		},
		_formatterUrlForIndicator: function(sID, sMISSolutionID, sPeriodID) {
			if (sPeriodID === constants.PERIODS.FUTURE_ID) {
				return this.getRouter().urlForIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			} else {
				return this.getRouter().urlForPeriodIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			}
		},
		_formatterUrlForAction: function(sID, sMISSolutionID, sPeriodID, bPublished) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.PR && bPublished) {
				return "";
			} else {
				return this.getRouter().urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID);
			}
		},
		_formatterUrlForRisk: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForRiskInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		},

		_formatterForActionTables: function(CanEdit, AuthEdit, statusId) {
			return CanEdit && AuthEdit && (statusId === "1" || statusId === "2");
		},

		onShowTasksForActions: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			this._getPopovers().showRelated(constants.TEXT_OBJECT_TYPES.TASK, {
				path: sPath,
				periodID: mTextObject.PeriodID,
				source: oButton,
				authEdit: false,
				canEdit: false,
				showCreateRelated: false,
				canCreateRelated: false,
				showAddRelated: false,
				canAddRelated: false,
				showRemoveRelated: false,
				onNewPressed: null,
				onAfterChange: null,
				onAddPressed: null,
				onAfterClose: false
			});
		},


		onShowRelatedRisksForActions: function(oEvent) {
			return this.onShowRelatedRisks(oEvent, "RelatedRisks", constants.LINKING_ORIGIN_AREAS.ACTION);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overwritte methods
		// /////////////////////////////////////////////////////////////////////////////

		getMessagePaths: function() {
			return MISSolutionController.prototype.getMessagePaths.apply(this).concat([
				"/ActionSet", "/IndicatorSet", "/PRSet"
			]);
		}
	});
});