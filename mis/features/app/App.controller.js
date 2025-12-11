sap.ui.define([
	"mis/common/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/Item",
	"sap/m/Popover",
	"sap/m/Button",
	"sap/base/Log",
	"sap/m/MessageBox",
	"sap/base/util/UriParameters",
	"mis/common/constants/constants",
	"mis/features/app/AppUtil",
	"mis/common/routing/MISRouter",
	"mis/common/popovers/Popovers",
	"mis/common/table/TableLinkUtil",
	"mis/common/dashboard/DashboardLinkUtil",
	"mis/common/util/MISDevice",
	"sap/ui/core/mvc/ViewType",
	"mis/common/routing/RoutingState",
], function(
	BaseController, JSONModel, CoreItemControl, Popover, Button, Log, MessageBox, UriParameters, constants, AppUtil, MISRouter,
	Popovers, TableLinkUtil, DashboardLinkUtil, MISDevice, ViewType, RoutingState
) {
	"use strict";

	return BaseController.extend("mis.features.app.App", {

		//local view model just for app.view.xml
		_oViewModel: null,

		//instance of the model for this controller
		//ued for communication with the odata service
		_oAppUtil: null,

		/**
		 * init function called once when the view is instantiated
		 */
		onInit: function() {
			this._oAppUtil = new AppUtil();

			this._oViewModel = new JSONModel({
				busy: true,
				delay: 0,
				OrgUnitID: null,
				MISSolutionID: null
			});
			this.setModel(this._oViewModel, "viewModel");

			let oOwnerComponent = this.getOwnerComponent();
			if (!oOwnerComponent) {
				//save
				Log.error("OwnerComponent not accessible", "", "App.controller");
				return;
			}

			// apply content density mode to root view
			this.getView().addStyleClass(MISDevice.getContentDensityClass());

			this._attachRouteHandler(this.getRouter());

			this._oNavigation = this.getView().byId("appNavigation");

			//at start of the app read the periods and MISsolutions with their startOrgUnits
			//unlock the screen
			this._readInitialData(this._oAppUtil, oOwnerComponent.getModel(), oOwnerComponent.getModel("nomessages"),
				this.getRouter());
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// OData communication
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * trigger the batch request that reads the initial data needed BEFORE the start of the application.
		 * the router is initialized after the initial data was read.
		 * @param  {object} oAppUtil    instance of the util class doing the odata communication
		 * @param  {object} oODataModel instance of the odata model
		 * @param  {object} oNoMessagesModel the message model
		 * @param  {object} oRouter     instance of the MIS router
		 */
		_readInitialData: function(oAppUtil, oODataModel, oNoMessagesModel, oRouter) {
			let that = this;

			let fnSetAppNotBusy = function() {
				that._oViewModel.setProperty("/busy", false);
			};

			//TODO this could be moved to component js because since periods was moved
			//is has nothing to do with app controller
			oAppUtil._readInitialData(
				oODataModel,
				function fnSolutionDataReceived(mSolutions) {
					oRouter.setStartOrgUnitIDs(
						mSolutions[constants.MIS_SOLUTIONS.A2A].startOrgUnit,
						mSolutions[constants.MIS_SOLUTIONS.WR].startOrgUnit,
						mSolutions[constants.MIS_SOLUTIONS.PR].startOrgUnit
					);

					let oOverviewSettingsModel = that.getOwnerComponent().getModel("overviewSettings");
					oOverviewSettingsModel.setProperty("/solutions", mSolutions);
				},
				function fnPeriodsReceived(sMISSolutionID, aPeriods, sObjectType) {
					let oPeriodsModel = that.getOwnerComponent().getModel("periodsModel");
					oPeriodsModel.setPeriodsForMISSolution(sMISSolutionID, aPeriods, sObjectType);
				},
				function fnTextObjectRulesReceived(oData) {
					let oModel = that.getOwnerComponent().getModel("textObjectRules");
					oModel.setData(oData);
				},
				function fnTextIDsForWRModelReceived(oData) {
					let oModel = that.getOwnerComponent().getModel("textIDsForWR");
					oModel.setData(oData);
				},
				function fnGeneralSettingsReceived(oData) {
					let oSettingsModel = that.getOwnerComponent().getModel("settings");
					oSettingsModel.setData(oData);
				},
				function fnUserContextReceived(oData) {
					let oUserContextModel = that.getOwnerComponent().getModel("userContext");
					oUserContextModel.setData(oData);
				},
				function fnSystemMessagesReceived(oData) {
					let oSystemMessagesModel = that.getOwnerComponent().getModel("systemMessages");
					oSystemMessagesModel.setData(oData);
					that._showSystemMessages();
				},
				function fnAccessRulesReceived(aRules) {
					let mRulesByObjectType = {};
					aRules.forEach(function(mRestriction) {
						mRulesByObjectType[mRestriction.ObjectType] = mRestriction;
					});

					let oModel = that.getOwnerComponent().getModel("rules");
					oModel.setProperty("/AccessRestrictionRules", mRulesByObjectType);
				},
				function fnActivityTypeReceived(oData) {
					let oUserContextModel = that.getOwnerComponent().getModel("assuranceReportActivityTypeModel");
					oUserContextModel.setData(oData);
				},
				function fnFunctionAreaReceived(oData) {
					let oUserContextModel = that.getOwnerComponent().getModel("functionAreaModel");
					oUserContextModel.setData(oData);
				},
				function onSuccess() { //all calls finished
					var oUriParameters = new UriParameters(window.location.href);
					if (oUriParameters.get("mis-debug") || sap.ui.getCore().getConfiguration()
						.getDebug()) {
						// Load Debugging Helper for mis project
						sap.ui.require(["mis/common/debug/MisDebugTools"], function(MisDebugTools) {
							const oDebugTool = new MisDebugTools();
							oDebugTool.addODataModel(oODataModel);
							oDebugTool.addODataModel(oNoMessagesModel);
							oDebugTool.register();
						});
					}


					// oODataModel.setUseBatch(false);
					//oODataModel.setDefaultCountMode(sap.ui.model.odata.CountMode.Inline);

					//Abort Conditions
					let oUserContextModel = that.getOwnerComponent().getModel("userContext");
					let oBundle = that.getModel("i18n").getResourceBundle();
					let bIsUserInactive = oUserContextModel.getProperty("/UserInactive");
					if (bIsUserInactive === true) {
						//the user has been deactivated in the backend, show errormessage and quit
						fnSetAppNotBusy();
						that.showErrorMessage(oBundle.getText("appUserInactiveProblemMessage"));
						return;
					}
					//now we have all startup information for the app
					// -> activate router navigation and receive the first route matched
					oRouter.initialize();

					// Make the Router known to the TableLinkUtil, so it can replace the has when using table state links
					TableLinkUtil.setRouter(oRouter);
					// Make the Router known to the DashboardLinkUtil, so it can replace the has when using table state links
					DashboardLinkUtil.setRouter(oRouter);

					//unlock the app from busy state
					fnSetAppNotBusy();

				},
				function onError() {
					//TODO the initial call failed, what do we do here?
				}
			);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////


		_setSolutionDependentEnablement: function(bEnabled) {
			this.byId("orgHierarchyNavigationListItem").setEnabled(bEnabled);
			this.byId("favoritesNavigationListItem").setEnabled(bEnabled);
		},

		_showSystemMessages: function() {
			let oSystemMessageModel = this.getOwnerComponent().getModel("systemMessages");
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oData = oSystemMessageModel.getData();
			let i = 0;
			let sMessageText = "";

			if ((oData.results instanceof Array) && (oData.results.length !== 0)) {
				for (i = 0; i < oData.results.length; i++) {
					sMessageText += oData.results[i].MessageText + "\n\n";
				}
				MessageBox.show(sMessageText, {
					icon: MessageBox.Icon.WARNING,
					styleClass: MISDevice.getContentDensityClass(),
					title: oBundle.getText("appSystemMessagesMessageBoxTitle"),
					actions: [MessageBox.Action.CLOSE]
				});
			}
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Routing Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * attach to router event to get notified when
		 * a navigation was triggerd or the app was started without hash
		 * @param  {mis.common.routing.MISRouter} oRouter	our custom router implementation
		 */
		_attachRouteHandler: function(oRouter) {
			oRouter.attachEvent(MISRouter.EVENT_NAMES.NAVIGATION_DATA_AVAILABLE, function(oEvent) {
				let oParameters = oEvent.getParameters();

				let oOrgHierarchyModel = this.getOwnerComponent().getModel("orgHierarchy");
				oOrgHierarchyModel.initData(oParameters.solutionID, oParameters.periodID);

				this._oViewModel.setProperty("/MISSolutionID", oParameters.solutionID);
				this._oViewModel.setProperty("/OrgUnitID", oParameters.orgUnitID);
				this._oViewModel.setProperty("/PeriodID", oParameters.periodID);

			}.bind(this), this);

			const mTargets = {
				[MISRouter.EVENT_NAMES.NAVIGATED_TO_MY_AREA]: {
					allowOrgUnitSelection: false,
					target: constants.ROUTING_ROUTE_NAMES.MY_AREA
				},

				[MISRouter.EVENT_NAMES.NAVIGATED_TO_DEFINITIONS]: {
					allowOrgUnitSelection: false,
					target: constants.ROUTING_ROUTE_NAMES.DEFINITIONS_MAIN
				},
				[MISRouter.EVENT_NAMES.NAVIGATED_TO_REPORTDEFINITION]: {
					allowOrgUnitSelection: false,
					target: constants.ROUTING_ROUTE_NAMES.REPORT_DEFINITION
				},
				[MISRouter.EVENT_NAMES.NAVIGATED_TO_REPORTTEMPLATE]: {
					allowOrgUnitSelection: false,
					target: constants.ROUTING_ROUTE_NAMES.REPORT_TEMPLATE
				},
				[MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP]: {
					allowOrgUnitSelection: false,
					target: "setup"
				},
				[MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER]: {
					allowOrgUnitSelection: false,
					target: "explore"
				},

				[MISRouter.EVENT_NAMES.NAVIGATED_TO_A2A_MAIN]: {
					allowOrgUnitSelection: true,
					target: constants.ROUTING_ROUTE_NAMES.A2A_MAIN
				},
				[MISRouter.EVENT_NAMES.NAVIGATED_TO_A2A]: {
					allowOrgUnitSelection: true,
					target: constants.ROUTING_ROUTE_NAMES.A2A_MAIN
				},
				[MISRouter.EVENT_NAMES.NAVIGATED_TO_PR]: {
					allowOrgUnitSelection: true,
					target: constants.ROUTING_ROUTE_NAMES.PR_MAIN
				},
				[MISRouter.EVENT_NAMES.NAVIGATED_TO_WR]: {
					allowOrgUnitSelection: true,
					target: constants.ROUTING_ROUTE_NAMES.WR_MAIN
				},
				[MISRouter.EVENT_NAMES.NAVIGATED_TO_HOME]: {
					allowOrgUnitSelection: true,
					target: constants.ROUTING_ROUTE_NAMES.A2A_MAIN
				},
			};

			Object.entries(mTargets).forEach(aEntry => {
				const [sEventName, mNavigationData] = aEntry;
				oRouter.attachEvent(sEventName, (oEvent) => {
					this._setSolutionDependentEnablement(mNavigationData.allowOrgUnitSelection);
					this._oNavigation.setActiveTarget(mNavigationData.target);
				});
			});

		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onNavigation: function(oEvent) {
			const sTarget = oEvent.getParameter("target");
			if (!sTarget) {
				return;
			}
			this.getRouter().navTo(sTarget);
			this._oNavigation.setExpanded(false);
		},

		onPressNavigateToHome: function(oEvent) {
			const mRoutingState = RoutingState.process(constants.ROUTING_ROUTE_NAMES.A2A_MAIN, {});
			mRoutingState.options.query = {
				tab: constants.ROUTING_ROUTE_NAMES.HOME
			};
			this.getRouter().navTo(constants.ROUTING_ROUTE_NAMES.A2A_MAIN, mRoutingState.options, true);
		},

		/**
		 * Event handler when my help was selected.
		 * @param {object} oEvent the called event
		 */
		onShowHelp: function(oEvent) {
			let oDocumentLink = oEvent.getSource().getBindingContext().getObject();
			let oWindow = window.open(oDocumentLink.Link, "_blank");
			oWindow.focus();
		},

		onOrgUnitSelected: function(oEvent) {
			this.getRouter().navToOrgUnit({
				OrgUnitID: oEvent.getParameter("orgUnit"),
				keepHashQuery: true
			});
			this._oNavigation.setExpanded(false);
		},

		/**
		 * the user selected a favorite from the fav list.
		 * @param  {string} sOrgUnitID org unit ID of the selected favorite
		 */
		onFavSelected: function(oEvent) {
			this.getRouter().navToOrgUnit({
				OrgUnitID: oEvent.getParameter("orgUnit"),
				keepHashQuery: true
			});
			this._oNavigation.setExpanded(false);
		},

		/**
		 * Event handler when system messages was selected.
		 * @param {object} oEvent the called event (unused)
		 */
		onShowSystemMessages: function(oEvent) {
			this._showSystemMessages();
		},

		onMeetingItemPress: function(oEvent) {
			let oButton = oEvent.getSource();
			let sMeetingPath = this.getModel("state").getProperty("/meeting/path");
			let iStartTimeStamp = this.getModel("state").getProperty("/meeting/iStartTimeStamp");

			this._getPopovers().showMeeting(
				oButton,
				sMeetingPath,
				iStartTimeStamp
			);
		},

		_getPopovers: function() {
			if (!this._oPopovers) {
				this._oPopovers = new Popovers(this.getOwnerComponent(), this.getModel(), this.getView());
			}
			return this._oPopovers;
		}

	});

});