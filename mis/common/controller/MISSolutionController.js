sap.ui.define([
	"mis/common/controller/SharedController",
	"mis/common/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"mis/features/favOrgHierarchy/FavoritesUtil",
	"mis/common/table/TableLinkUtil",
	"mis/common/textObject/formatter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/base/Log",
	"sap/ui/core/message/Message",
	"mis/common/controls/MessageLayout",
	"mis/common/constants/constants",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/textObject/RelatedObjectsUtil"
], function(
	SharedController, BaseController, JSONModel, FavoritesUtil, TableLinkUtil, textObjectsFormatter, ModelFilter, ModelFilterOperator,
	Button, Dialog, Log, Message, MessageLayout, constants, ValueHelps, RelatedObjectsUtil
) {
	"use strict";

	/*
       base controller for A2A, PR, WR
	 */
	let MISSolutionController = SharedController.extend("mis.common.controller.MISSolutionController", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_sPeriodID: null,

		_sOrgUnitID: null,

		_oFavUtil: null,

		_formatter: textObjectsFormatter,
		_formatters: textObjectsFormatter,

		//helper for value helps
		_oValueHelps: null,


		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			if (SharedController.prototype.onInit) {
				SharedController.prototype.onInit.apply(this, arguments);
			}
			this.getView().addStyleClass("misSolutionView");
			this._oFavUtil = new FavoritesUtil();

			this._oViewModel = new JSONModel({
				sSelectedTabKey: "",
				bHasHiddenData: false,
				sCurrentSolution: null,
				sQuery: ""
			});
			this.setModel(this._oViewModel, "viewModel");

			if (this.getOwnerComponent()) {
				this.getOwnerComponent().getErrorHandler().setHandlerFunction("/NEWMIS/API_MESSAGES/245", function() {
					Log.info("Hidden data detected!");
					this._oViewModel.setProperty("/bHasHiddenData", true);
				}.bind(this));
			}
		},

		onExit: function() {
			if (SharedController.prototype.onExit) {
				SharedController.prototype.onExit.apply(this, arguments);
			}
			if (this.getOwnerComponent()) {
				this.getOwnerComponent().getErrorHandler().removeHandlerFunction("/NEWMIS/API_MESSAGES/245");
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Stable Scroll Position Functions
		// /////////////////////////////////////////////////////////////////////////////

		_rememberScrollPosition: function(oScrollContainer) {
			this._iLastScrollPosTop = oScrollContainer.getScrollDelegate().getScrollTop();
		},

		_restoreScrollPosition: function(oScrollContainer) {
			//restore the last scroll position
			let iScrollPos = this._iLastScrollPosTop;
			if (iScrollPos && iScrollPos > 0) {
				setTimeout(function() {
					oScrollContainer.scrollTo(0, iScrollPos);
				}, 0);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onIndicatorItemPress: function(oEvent) {
			const oCtx = oEvent.getSource().getBindingContext();
			let sMISSolutionID = oCtx.getProperty("MISSolutionID");
			let sTextObjectID = oCtx.getProperty("ID");
			let sTextObjectPeriodID = oCtx.getProperty("PeriodID");

			if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
				this.getRouter().navToIndicatorVariantDetail(sMISSolutionID, sTextObjectID, false, sTextObjectPeriodID);
			} else {
				this.getRouter().navToPeriodIndicatorVariantDetail(sMISSolutionID, sTextObjectID, false,
					sTextObjectPeriodID);
			}
		},
		onDrillDownOpen: function(oEvent) {

			this.getModel("periodsModel").setProperty("/sOpenDrilldown", true);
			this.onIndicatorItemPress(oEvent);
		},
		onTargetnForecastOpen: function(oEvent) {

			this.getModel("periodsModel").setProperty("/sOpenTargetForecast", true);
			this.onIndicatorItemPress(oEvent);
		},

		/**
		 * the user selected another period.
		 * navigate to a2a in the selected period.
		 */
		onPeriodChanged: function() {
			//trigger a navigation to the period in the current MISSolution
			const oRouter = this.getRouter();
			const sSelectedPeriod = this.getModel("periodsModel").getProperty("/sSelectedPeriod");
			const sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			oRouter.navToPeriodAndTab(sSelectedPeriod, sTabKey);
			this._oViewModel.setProperty("/sQuery", "?tab=" + sTabKey);
		},

		onOrgUnitChanged: function(sOrgUnitID, sPeriodID) {
			// Overwrite in implementation
		},

		onSetUnsetFavorite: function(oEvent) {
			let that = this;
			let oIcon = oEvent.getSource();
			let oFavorite = oIcon.data("favorite");
			let oODataModel = this.getOwnerComponent().getModel();

			if (oFavorite) {
				this._oFavUtil.removeFavorite(oODataModel,
					this.getRouter(),
					this.getMISSolutionID(),
					this._sOrgUnitID,
					this._sPeriodID
				).then(() => {
					//TODO this should not be necessary but somehow without it sometimes
					//after starting the app via deep link and removing a favorite the
					//scorecard is not refreshed
					//used refresh because rebinding did not trigger an odata call in every case (PR)
					that.getView().getElementBinding().refresh();
				});
			} else {
				this._oFavUtil.createFavorite(oODataModel,
					this.getRouter(),
					this.getMISSolutionID(),
					this._sOrgUnitID,
					this._sPeriodID
				).then(() => {
					//TODO this can be optimized to only happen in case the favorite was not set initially
					//used refresh because rebinding did not trigger an odata call in every case (PR)
					that.getView().getElementBinding().refresh();
				});
			}
		},

		onCreateLink: function(oEvent) {
			let oActionStatus = oEvent.getParameter("actionStatus");
			let oTable = oEvent.getSource();
			let fnFailure;
			let fnSuccess = oActionStatus.reportSuccess.bind(oActionStatus);
			fnFailure = function() {
				oActionStatus.reset();
				TableLinkUtil.showLink(oTable);
			};
			TableLinkUtil.copyLink(oTable, fnSuccess, fnFailure);
		},
		onCreateLearningLink: function(oEvent) {

			let openLink = TableLinkUtil.openConfigLink(this._readActivityFilters(), constants.ROUTING_ROUTE_NAMES.ACTIVITY);
			window.open(openLink, "_blank");

		},
		_readActivityFilters: function() {
			let oStartDateValue = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(),
				new Date().getDate()));
			let oEndDateValue = new Date(Date.UTC((new Date().getFullYear()), (new Date().getMonth()) - 12,
				new Date().getDate()));
			let aFilters = [
				new ModelFilter("OriginArea", ModelFilterOperator.EQ, constants.ORIGIN_AREAS.ADMIN),
				new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, this._sMISSolutionID),
				new ModelFilter("OrgID", ModelFilterOperator.EQ, this._sOrgUnitID),
				new ModelFilter("InclSublevels", ModelFilterOperator.EQ, false),
				new ModelFilter("Inactive", ModelFilterOperator.EQ, false),
				new ModelFilter("StartDate", ModelFilterOperator.LE, oEndDateValue),
				new ModelFilter("EndDate", ModelFilterOperator.GE, oStartDateValue),
				new ModelFilter("Status/ID", ModelFilterOperator.EQ, "SUBMITTED"),
				new ModelFilter("Status/ID", ModelFilterOperator.EQ, "CLOSED")
			];
			let filters = {
				controlFilters: [],
				filters: aFilters,
				sorters: [new sap.ui.model.Sorter("SharedOrgNameShort", false), new sap.ui.model.Sorter("SharedOrgName", false), new sap.ui.model.Sorter(
					"Subject", false)]
			};
			return filters;
		},
		// /////////////////////////////////////////////////////////////////////////////
		// /// Protected Methods
		// /////////////////////////////////////////////////////////////////////////////

		_rereadTextObject: function(oModel, sPath, sExpands) {
			return new Promise(function(fnResolve) {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: fnResolve
				});
			});
		},

		_setViewBusy: function(bBusy) {
			this.getView().setBusy(bBusy);
		},

		_getOrgUnitName: function() {
			try {
				return this.getView().getBindingContext().getObject().OrgName;
			} catch (e) {
				// ignore
			}

			return null;
		},

		/**
		 * checks if the orgUnit or periodID was changed from last navigation.
		 * calls the callback with true when there was a change and with false
		 * if there was no change
		 * @param  {object} oParameters      params from navigation
		 * @param  {function} fnUpdateBindings called after check if something was changed or not
		 */
		_navigatedToMISSolution: function(oParameters, fnUpdateBindings) {
			let sOrgUnitID = oParameters.orgUnitID;
			let sPeriodID = oParameters.periodID;

			//protect the scorecard from binding to the same orgUnit and periodID
			//because this triggers a reload of the data.
			if (this._sOrgUnitID !== sOrgUnitID || this._sPeriodID !== sPeriodID) {
				//something changed
				this._oViewModel.setProperty("/bHasHiddenData",
					false); //Unset hidden data hint, as it gets refreshed by the error handler callback.
				fnUpdateBindings(sOrgUnitID, sPeriodID, true);
			} else {
				//nothing changed
				fnUpdateBindings(sOrgUnitID, sPeriodID, false);
			}

			//save the selected periodID and OrgUnitID for subsequent calls
			if (this._sPeriodID !== sPeriodID || this._sOrgUnitID !== sOrgUnitID) {
				this._sPeriodID = sPeriodID;
				this._sOrgUnitID = sOrgUnitID;

				this.onOrgUnitChanged(sOrgUnitID, sPeriodID);
			}
		},

		_setMISSolution: function(sMISSolutionID) {
			this._sMISSolutionID = sMISSolutionID;
			this._oViewModel.setProperty("/sCurrentSolution", this._sMISSolutionID);
		},

		getMISSolutionID: function() {
			return this._sMISSolutionID;
		},

		/**
		 * Returns an array of default filters for the Solution's main tables
		 *
		 * @param {map} mOptions The options for filter creation
		 * @param {string} mOptions.solutionID - The MIS solution ID
		 * @param {string} mOptions.orgUnitID - The organizational unit ID
		 * @param {string} mOptions.periodID - The period ID
		 * @param {string} [mOptions.filterPropertySolutionID="MISSolutionID"] - The filter property used for the solution
		 * @param {string} [mOptions.filterPropertyOrgUnitID="OrgID"] - The filter property used for the organizational unit
		 * @param {string} [mOptions.filterPropertyPeriodID="PeriodID"] - The filter property used for the period
		 * @param {sap.ui.model.Filter[]} [mOptions.additionalFilters=[]] - Manually added filters
		 * @returns {sap.ui.model.Filter[]} The filters for the table
		 */
		getDefaultFilters: function(mOptions) {
			// Set defaults:
			mOptions = Object.assign({
				filterPropertyOrgUnitID: "OrgID",
				filterPropertySolutionID: "MISSolutionID",
				filterPropertyPeriodID: "PeriodID"
			}, mOptions);

			let aFilters = [
				new ModelFilter(mOptions.filterPropertySolutionID, ModelFilterOperator.EQ, mOptions.solutionID || this._sMISSolutionID),
				new ModelFilter(mOptions.filterPropertyOrgUnitID, ModelFilterOperator.EQ, mOptions.orgUnitID || this._sOrgUnitID),
				new ModelFilter(mOptions.filterPropertyPeriodID, ModelFilterOperator.EQ, mOptions.periodID || this._sPeriodID)
			];

			if (mOptions.additionalFilters && mOptions.additionalFilters.length > 0) {
				aFilters = aFilters.concat(mOptions.additionalFilters);
			}

			return aFilters;
		},

		_batchGroupCounter: 0,

		/**
		 * Returns an array of default filters for the Solution's main tables
		 *
		 * @param {mis.common.controls.QuickEditTable} oTable The table to bind
		 * @param {map} mOptions The options for binding the table
		 * @param {string} mOptions.path - The binding path for the table contents
		 * @param {string} mOptions.solutionID - The MIS solution ID
		 * @param {string} mOptions.orgUnitID - The organizational unit ID
		 * @param {string} mOptions.periodID - The period ID
		 * @param {string} [mOptions.filterPropertySolutionID="MISSolutionID"] - The filter property used for the solution
		 * @param {string} [mOptions.filterPropertyOrgUnitID="OrgID"] - The filter property used for the organizational unit
		 * @param {string} [mOptions.filterPropertyPeriodID="PeriodID"] - The filter property used for the period
		 * @param {sap.ui.model.Filter[]} [mOptions.additionalFilters=[]] - Manually added filters
		 * @returns {sap.ui.model.Filter[]} The filters for the table
		 */
		_bindTextObjectTable: function(oTable, mOptions) {
			// Set defaults
			mOptions = Object.assign({
				expand: "",
				separateBatchGroup: true,
				columnConfig: [],
				viewName: "",
				source: "",
				orgUnitID: 0
			}, mOptions);

			// When we leave another table in dedit mode with errors, they are still in the model
			const oModel = this.getModel();
			if (oModel.hasPendingChanges()) {
				oModel.resetChanges();
			}

			const mUrlParameters = {};

			if (mOptions.separateBatchGroups) {
				mUrlParameters.batchGroupId = "autogroup-" + this._batchGroupCounter++;
			}

			if (mOptions.expand) {
				mUrlParameters.expand = mOptions.expand;
			}

			if (mOptions.columnConfig) {
				mUrlParameters.columnConfig = mOptions.columnConfig;
			}

			if (mOptions.viewName) {
				mUrlParameters.viewName = mOptions.viewName;
			}

			if (mOptions.source) {
				mUrlParameters.source = mOptions.source;
			}

			if (mOptions.orgUnitID) {
				mUrlParameters.orgUnitID = mOptions.orgUnitID;
			}

			const mBindingInfo = {
				path: mOptions.path,
				filters: this.getDefaultFilters(mOptions),
				parameters: mUrlParameters
			};

			oTable.setEditMode(false);
			return TableLinkUtil.bindFromUrl(oTable, mBindingInfo);
		},

		_unbindCharts: function(oTile) {
			oTile.setModel(new JSONModel({
				loadingState: true
			}));
		},

		_unbindTextObjectTable: function(oTable) {
			if (oTable.unbindRows /* => instanceof sap.ui.table.Table */ ) {
				oTable.unbindRows();
			} else if (oTable.bindItems /* => instanceof sap.m.Table */ ) {
				oTable.unbindItems();
				if (oTable.setEditMode /* => instanceof mis.common.controls.QuickEditTable */ ) {
					oTable.setEditMode(false);
				}
			} else {
				Log.error("MISSolutionController._unbindTextObjectTable: Unknown Table, cannot unbind!");
			}
		},

		_removeErrorMessagesForQuickEditTable: function(oEvent) {
			let oTable = oEvent.getSource();
			let oModel = oTable.getModel();
			let mChanges = oModel.getPendingChanges();

			//show a message that scroecardposition is valid only on period Level
			//will not be shown for the future period
			if (mChanges && this._sPeriodID !== constants.PERIODS.FUTURE_ID && this._sPeriodID !== constants.PERIODS
				.CURRENT_ID) {
				let aKeys = Object.keys(mChanges);
				let mWarnings = {
					overview: false,
					chart: false
				};

				for (let i = 0; i < aKeys.length; ++i) {
					if (aKeys[i].indexOf("OverviewPosition") === 0 && mChanges[aKeys[i]].Position !== undefined) {
						mWarnings.overview = true;
					}

					if (aKeys[i].indexOf("ShowOnChartSet") === 0 && mChanges[aKeys[i]].Show !== undefined) {
						mWarnings.chart = true;
					}
				}



				if (mWarnings.overview || mWarnings.chart) {
					let oBundle = oTable.getModel("i18n").getResourceBundle();
					let aMessages = [];

					if (mWarnings.overview) {
						aMessages.push(
							oBundle.getText("generalOverViewChanged", oBundle.getText("generalOverviewPosition"))
						);
					}
					if (mWarnings.chart) {
						let sChartText = oTable.getRowBindingInfo().path.indexOf("RiskIssue") > -1 ?
							oBundle.getText("generalOverviewShowOnRiskIssueChart") :
							oBundle.getText("generalOverviewShowOnRiskChart");

						aMessages.push(
							oBundle.getText("generalOverViewChanged", sChartText)
						);
					}

					this.showInfoMessage(aMessages.join("\n"));
				}
			}

			BaseController.prototype._removeErrorMessagesForQuickEditTable.apply(this, arguments);
		},

		onShowRelatedActionsPopover: async function(oEvent, sRelationNavigation, sExpands, sOriginArea) {
			let oButton = oEvent.getSource();
			let oModel = this.getModel();
			let oContext = oButton.getBindingContext();
			let oTextObject = oContext.getObject();
			let sPath = oContext.getPath();
			this._bPRAndPublished = oTextObject.Published && oTextObject.MISSolutionID === constants.MIS_SOLUTIONS.PR;
			this._getPopovers().showRelatedActions(oButton, sPath + "/RelatedActions", oTextObject.ChangeProperties
				.CanEdit, oTextObject.ChangeProperties
				.AuthEdit && !this._bPRAndPublished,
				function onNewPressed() {
					this._getValueHelps().selectOrgUnit(this.getView(), this.getOwnerComponent()
						.getContentDensityClass(), oTextObject.MISSolutionID,
						oTextObject.OrgID,
						oTextObject.PeriodID, false,
						async function onOrgUnitSelected(
							oController,
							oSelectedOrgUnit) {
							oController.closeDialog();

							await this.getOwnerComponent().getTextObjectDialogHelper().createActionWithRelation(
								oTextObject, sRelationNavigation, oSelectedOrgUnit
							);
							this._rereadTextObject(oModel, sPath, sExpands);

						}.bind(this));
				}.bind(this),
				function onAddPressed() {
					let sOrgUnitID = oTextObject.OrgID;
					this._getValueHelps().selectTextObject(this.getView(), oTextObject, this.getOwnerComponent()
						.getContentDensityClass(),
						oTextObject.MISSolutionID,
						sOrgUnitID, oTextObject.PeriodID, false, sOriginArea, constants.TEXT_OBJECT_TYPES.ACTION,
						function onObjectSelected(mSelectedObjects) {
							RelatedObjectsUtil.createRelations(oModel, sPath, mSelectedObjects, function() {
								this._rereadTextObject(oModel, sPath, sExpands);
							}.bind(this));
						}.bind(this)
					);
				}.bind(this),
				function onAfterCountChange() {
					this._rereadTextObject(oModel, sPath, sExpands).then(function() {
						// Evil workaround: Sometimes the counter text does not refresh even though the correct value is known to the model.
						// This forces the binding to reinvoke the formatter on the models internal array of related action IDs
						let oCounterBinding = oButton.getBinding("text");
						if (oCounterBinding) {
							oCounterBinding.refresh(true);
						}
					});
				}.bind(this)
			);
		},


		onShowRelatedRisksForActions: function(oEvent) {
			return this.onShowRelatedRisks(oEvent, this._getExpandsForActionTable(), constants.LINKING_ORIGIN_AREAS.ACTION);
		},

		onShowRelatedRisksForActivities: function(oEvent) {
			return this.onShowRelatedRisks(oEvent, this._getExpandsForActivityTable(), constants.LINKING_ORIGIN_AREAS.ACTIVITY);
		},


		onShowRelatedRisks: function(oEvent, sExpands, sOriginArea) {
			const oButton = oEvent.getSource();
			const sPath = oButton.getBindingContext().getPath();
			const oTextObject = oButton.getBindingContext().getObject();
			const oModel = this.getModel();
			this._getTableUtil().onShowRelatedRisks(this._sMISSolutionID, oModel, this._getPopovers(), oButton, sPath,
				sExpands,
				oTextObject.ChangeProperties.CanEdit,
				oTextObject.ChangeProperties.AuthEdit,
				function onAddPressed(sType) {
					const sOrgUnitID = oTextObject.OrgID;
					this._getValueHelps().selectTextObject(this.getView(), oTextObject, this.getOwnerComponent()
						.getContentDensityClass(),
						oTextObject.MISSolutionID,
						sOrgUnitID, oTextObject.PeriodID, false, sOriginArea, sType,
						function onObjectSelected(mSelectedObjects) {
							RelatedObjectsUtil.createRelations(oModel, sPath, mSelectedObjects, function() {
								this._rereadTextObject(oModel, sPath, sExpands);
							}.bind(this));
						}.bind(this), true
					);
				}.bind(this));
		},

		onShowInformationLink: function() {
			this.getModel().read("/DocumentLinkSet('GUIDELINE')", {
				success: function(oData) {
					setTimeout(() => {
						window.open(oData.Link, '_blank');
					});
				},
				error: function(oError) {}
			});
		},

		onHideChart: function(oEvent) {
			let sTextObject = oEvent.getSource().getId();
			let sProperty = "";
			switch (true) {
				case sTextObject.includes("riskResponseTable"):
					sProperty = "bshowResponseChart";
					break;
				case sTextObject.includes("riskIssuesResponseTable"):
					sProperty = "bshowIssueResponseChart";
					break;
				case sTextObject.includes("riskResponseMatrixTable"):
					sProperty = "bshowRiskResponseMatrixChart";
					break;
				case sTextObject.includes("risksTable"):
					sProperty = "bshowRiskChart";
					break;
				case sTextObject.includes("riskActions"):
					sProperty = "bshowRiskActionsChart";
					break;
				case sTextObject.includes("riskAssurance"):
					sProperty = "bshowAssuranceChart";
					break;
				case sTextObject.includes("riskIssues"):
					sProperty = "bshowRiskIssueChart";
					break;
				case sTextObject.includes("riskIssueActions"):
					sProperty = "bshowRiskIssueActionsChart";
					break;
				case sTextObject.includes("riskIssueAssu"):
					sProperty = "bshowIssueAssChart";
					break;
				case sTextObject.includes("trm"):
					sProperty = "bshowTrmChart";
					break;
				case sTextObject.includes("taskRiskActions"):
					sProperty = "bshowTrmActionChart";
					break;
			}

			if (oEvent.getParameter("pressed")) {
				this._oViewModel.setProperty("/" + sProperty, false);
			} else {
				this._oViewModel.setProperty("/" + sProperty, true);
			}

		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterUrlForOrgUnit: function(sOrgUnitID, sQuery) {
			return this.getRouter().urlForOrgUnit(this.getMISSolutionID(), sOrgUnitID, false, sQuery);
		},

		/**
		 * formatter to return the icon of the "set/unset favorite" icon depending
		 * on the favorite that is set.
		 * @param  {object} oFav the favorite object from A2ASet(...)/SingleFavorite odata
		 * @return {string}      icon from icon font for favorite core:icon
		 */
		formatterFavToIcon: function(oFav) {
			if (oFav) {
				// favorite set
				return "sap-icon://favorite";
			} else {
				// no favorite set
				return "sap-icon://unfavorite";
			}
		},

		/**
		 * formatter to return the custom data of the "set/unset favorite" icon depending
		 * on the favorite that is set (used for styling).
		 * @param  {object} oFav the favorite object from A2ASet(...)/SingleFavorite odata
		 * @return {string}      custom data
		 */
		formatterFavToCustomData: function(oFav) {
			if (oFav) {
				// favorite set
				return "true";
			} else {
				// no favorite set
				return "false";
			}
		},

		/**
		 * formatter to return the tooltip of the "set/unset favorite" icon depending
		 * on the favorite that is set.
		 * @param  {object} oFav the favorite object from A2ASet(...)/SingleFavorite odata
		 * @return {string}      tooltip
		 */
		formatterFavToTooltip: function(oFav) {
			if (oFav) {
				// favorite set
				return "Remove as favorite";
			} else {
				// no favorite set
				return "Set as favorite";
			}
		},

		/**
		 * Shows the indicator for shared objects.
		 *
		 * @param  {string} sOrgUnitID Org unit id of the text object
		 * @param  {string} sOrgName Org unit name of the text object
		 * @param  {string} sSharedOrgID unused
		 * @return {string} formatted string for shared objects
		 */
		_formatterSharedTextObjectIndicator: function(sOrgUnitID, sOrgName, sSharedOrgID) {
			//INFO sharedOrgID is only used so that we have one element in the binding that always changes
			//INFO and triggers an update of the binding
			return this._formatter.sharedText(this._sOrgUnitID, sOrgUnitID, sOrgName);
		},

		_formatterSharedTextObjectVisible: function(sOrgUnitID, sOrgName, sSharedOrgID) {
			//INFO sharedOrgID is only used so that we have one element in the binding that always changes
			//INFO and triggers an update of the binding
			return this._formatter.sharedText(this._sOrgUnitID, sOrgUnitID, sOrgName) !== null;
		},


		/*
		 * INFO: from the mis solution pages we always jumpt to the detail page of the IV or PIV.
		 * from the detail page the user can jump to the setup page
		 */
		_formatterUrlForIndicator: function(sID) {
			if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
				return this.getRouter().urlForIndicatorDetail(sID);
			} else {
				return this.getRouter().urlForPeriodIndicatorDetail(sID);
			}
		},

		_formatterUrlForIndicatorLastPublishedPeriod: function(sID, sPeriodID) {
			let oRouter = this.getRouter();
			if (!oRouter) {
				return "";
			} else {
				return oRouter.urlForLastPublishedPeriodIndicatorDetail(sID, sPeriodID);
			}
		},

		_formatterIndicatorValue: function(sOutcomeID, sValue) {
			if (sOutcomeID === "4") {
				return "";
			} else if (sValue !== "0.00") {
				return "<strong>" + sValue + "</strong>";
			} else {
				return sValue;
			}
		},

		_restrictionLevelToText: function(iRestrictionLevel) {
			return this._formatter.restrictionLevelToSimpleText(iRestrictionLevel);
		},

		_formatterUrlForAction: function(sID) {
			if (!sID) {
				return "";
			}
			return this.getRouter().urlForAction(sID);
		},

		//formatters for risks

		_formatterUrlForRisk: function(sID) {
			return this.getRouter().urlForRisk(sID);
		},

		_formatterRiskNonMonetaryExport: function(vRiskNumber, bIsMonetary) {
			if (!bIsMonetary && parseInt(vRiskNumber, 10) === 0) {
				return "";
			}
			return vRiskNumber;
		},

		_aggregationFormat: function(aObjectLinkPaths, sPathAddition, fnFormatter) {
			if (aObjectLinkPaths) {
				let aValues = aObjectLinkPaths.map(function(sObjectLinkPath) {
					let sValue = this.getModel().getProperty("/" + sObjectLinkPath + sPathAddition);
					if (typeof fnFormatter === "function") {
						return fnFormatter(sValue);
					}
					return sValue;
				}.bind(this));

				return aValues.join("\n");
			}
			return "";
		},

		_formatterAggregatedRiskIDs: function(aObjectLinkPaths) {
			return this._aggregationFormat(aObjectLinkPaths, "/ObjLinkToRisk/RiskID");
		},

		_formatterAggregatedRiskIssueIDs: function(aObjectLinkPaths) {
			return this._aggregationFormat(aObjectLinkPaths, "/ObjLinkToRiskIssue/RiskID");
		},

		_formatterAggregatedRiskTitles: function(aObjectLinkPaths) {
			return this._aggregationFormatTitleWithOrgUnit(aObjectLinkPaths, "/ObjLinkToRisk");
		},

		_formatterAggregatedRiskIssueTitles: function(aObjectLinkPaths) {
			return this._aggregationFormatTitleWithOrgUnit(aObjectLinkPaths, "/ObjLinkToRiskIssue");
		},

		_aggregationFormatTitleWithOrgUnit: function(aObjectLinkPaths, sPathAddition) {
			if (!aObjectLinkPaths) {
				return "";
			}
			let aValues = aObjectLinkPaths.map(function(sObjectLinkPath) {
				let oTextObject = this.getModel().getProperty("/" + sObjectLinkPath + sPathAddition);
				let sCalculatedOrgName = this._formatter.sharedTextBrackets(this._sOrgUnitID, oTextObject.OrgID,
					oTextObject.OrgName);
				return (sCalculatedOrgName !== null ? sCalculatedOrgName : "") + oTextObject.Subject;
			}.bind(this));

			return aValues.join("\n");
		},

		_formatterAggregatedRiskCategories: function(aObjectLinkPaths) {
			return this._aggregationFormat(aObjectLinkPaths, "/ObjLinkToRisk/RiskCategory");
		},

		_formatterAggregatedRiskIssueCategories1: function(aObjectLinkPaths) {
			return this._aggregationFormat(aObjectLinkPaths, "/ObjLinkToRiskIssue/RiskIssueCategory1");
		},

		_formatterAggregatedRiskIssueCategories2: function(aObjectLinkPaths) {
			return this._aggregationFormat(aObjectLinkPaths, "/ObjLinkToRiskIssue/RiskIssueCategory2");
		},

		_formatterAggregatedShowOnRiskChart: function(aObjectLinkPaths) {
			return this._aggregationFormat(aObjectLinkPaths, "/ObjLinkToRisk/ShowOnPlotChartFlag", this._formatter
				.booleanToText);
		},

		_formatterAggregatedShowOnSSUChart: function(aObjectLinkPaths) {
			return this._aggregationFormat(aObjectLinkPaths, "/ObjLinkToRisk/ShowOnMatrixChartFlag", this._formatter
				.booleanToText);
		},

		_formatterAggregatedShowOnRadarChart: function(aObjectLinkPaths) {
			return this._aggregationFormat(aObjectLinkPaths, "/ObjLinkToRiskIssue/ShowOnRadarChartFlag", this._formatter
				.booleanToText);
		},

		_formatterAggregatedRiskOrgUnits: function(aObjectLinkPaths) {
			return this._formatterAggregatedOrgUnits(aObjectLinkPaths, "ObjLinkToRisk");
		},

		_formatterAggregatedRiskIssueOrgUnits: function(aObjectLinkPaths) {
			return this._formatterAggregatedOrgUnits(aObjectLinkPaths, "ObjLinkToRiskIssue");
		},

		_formatterAggregatedOrgUnits: function(aObjectLinkPaths, sObjectLinkObjectPath) {
			if (aObjectLinkPaths) {
				let aRiskIDs = aObjectLinkPaths.map(function(sObjectLinkPath) {
					let sOrgID = this.getModel().getProperty("/" + sObjectLinkPath + "/" +
						sObjectLinkObjectPath + "/OrgID");
					let sOrgName = this.getModel().getProperty("/" + sObjectLinkPath + "/" +
						sObjectLinkObjectPath + "/OrgName");
					let sCalculatedOrgName = this._formatterSharedTextObjectIndicator(sOrgID, sOrgName);

					if (!sCalculatedOrgName) {
						return sOrgName; //Use original org unit name, if not shared
					}

					return sCalculatedOrgName.trim();
				}.bind(this));
				return aRiskIDs.join("\n");
			}
			return "";
		},

		//formatter for the title prefix of the action textObject in RiskActions and RiskIssueActions lists
		_formatterSharedRiskActionText: function(sOriginalOrgId, sOriginalOrgName, bIsShared, sSharedOrgID) {
			if (bIsShared === false) {
				return null;
			}

			if (sSharedOrgID === sOriginalOrgId) {
				return null;
			}

			if (!sOriginalOrgId || sOriginalOrgId.length <= 0 || !this._sOrgUnitID || this._sOrgUnitID.length <= 0) {
				return null;
			}

			if (this._sOrgUnitID !== sOriginalOrgId) {
				return sOriginalOrgName + "  "; //1 non-breaking space and 1 breaking space
			}

			return null;
		}

	});

	return MISSolutionController;

});