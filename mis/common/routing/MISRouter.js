sap.ui.define([
	"sap/m/InstanceManager",
	"sap/m/routing/Router",
	"mis/common/routing/RoutingState",
	"mis/common/constants/constants",
	"sap/ui/core/routing/HashChanger",
	"sap/base/Log"
], function(InstanceManager, Router, RoutingState, constants, HashChanger, Log) {
	"use strict";

	var MISRouter = Router.extend("mis.common.routing.MISRouter", {
		constructor: function(oRoutes, oConfig, oOwner, oTargetsConfig) {
			if (sap.ui.Device.system.phone) {
				for (var sTarget in oTargetsConfig) {
					if (constants.ROUTING_MOBILE_TARGET_NAMES.indexOf(sTarget) > -1) {
						oTargetsConfig[sTarget].viewName += "-mobile";
					}
				}
			}
			if (MISRouter._instance) {
				Log.error("[MISRouter] More than one Router instance created");
			}
			MISRouter._instance = this;

			Router.apply(this, arguments);
		},

		navTo: function(sRouteName, mOptions, bReplace) {
			const mRoutingState = RoutingState.process(sRouteName, mOptions);
			Router.prototype.navTo.apply(this, [mRoutingState.routeName, mRoutingState.options, bReplace]);
			if (mOptions && mOptions.riskMapSetting) {
				this._RiskMapSetting = mOptions.riskMapSetting;
			}

			// Close open dialogs
			if (InstanceManager.hasOpenDialog()) {
				InstanceManager.closeAllDialogs();
			}
		},

		/**
		 * helper function for route matched handler for text objects
		 * @param  {[type]} sMISSolutionID             [description]
		 * @param  {[type]} oQuery                     [description]
		 * @param  {[type]} sTextObjectID              [description]
		 * @param  {[type]} sPeriodID                  [description]
		 * @param  {object} bRiskMapSetting			   setting information from Risk
		 * @param  {[type]} fnNavToTextobject          [description]
		 * @param  {[type]} fnFireNavigateToTextObject [description]
		 * @param  {[type]} fnNavigatedToMISSolution   [description]
		 */
		_textObjectRouteMatchedHandler: function(sMISSolutionID, oQuery, sTextObjectID, sPeriodID, bRiskMapSetting, fnNavToTextobject,
			fnFireNavigateToTextObject, fnNavigatedToMISSolution) {
			RoutingState.solution(sMISSolutionID);

			//if the periodID is not supplied we substitute with the CURRENT period
			RoutingState.period(sPeriodID || constants.PERIODS.CURRENT_ID);

			//if optional parameters were not set then trigger a navigation to the A2A startOrgUnit
			if (sPeriodID === undefined) {
				if (bRiskMapSetting !== undefined) {
					fnNavToTextobject(sTextObjectID, true, RoutingState.period(), bRiskMapSetting);
				} else {
					fnNavToTextobject(sTextObjectID, true, RoutingState.period());
				}
			} else {
				fnNavigatedToMISSolution();
				if (bRiskMapSetting !== undefined) {
					fnFireNavigateToTextObject(sTextObjectID, oQuery, bRiskMapSetting);
					this.firePeriodAvailable(RoutingState.solution(), RoutingState.period(), bRiskMapSetting);
				} else {
					fnFireNavigateToTextObject(sTextObjectID, oQuery);
					this.firePeriodAvailable(RoutingState.solution(), RoutingState.period());
				}
				// this.fireNavigatedToAction(sTextObjectID, oQuery);
				this.firePeriodAvailable(RoutingState.solution(), RoutingState.period(), bRiskMapSetting);
			}
		},

		/**
		 * helper function for NEW text objects route matched handler
		 * @param  {[type]} sMISSolutionID           [description]
		 * @param  {[type]} oArgs                    [description]
		 * @param  {[type]} oQuery                   [description]
		 * @param  {[type]} fnFireNewTextObjectEvent [description]
		 * @param  {[type]} fnFireNavigatedToMISSolution [description]
		 */
		_newTextObjectRouteMatchedHandler: function(sMISSolutionID, oArgs, oQuery, fnFireNewTextObjectEvent,
			fnFireNavigatedToMISSolution) {
			//we know we are in A2A
			RoutingState.solution(sMISSolutionID);
			RoutingState.period(oArgs.periodId);

			fnFireNavigatedToMISSolution();
			fnFireNewTextObjectEvent(oArgs.orgUnitId, oQuery);
			this.firePeriodAvailable(RoutingState.solution(), RoutingState.period());
		},

		/**
		 * hook all routes matched events, store the arguments and
		 * fire the own events defined inside the MISRouter
		 */
		/* eslint-disable max-statements */
		initialize: function() {
			if (Router.prototype.initialize) {
				Router.prototype.initialize.apply(this, arguments);
			}

			//hook handler for all routes, get the parameters from url and fire events.
			//this is done so that we have a single point in the app where we depend on the
			//actual routes. we can also create specific events here that do not corrospond with routes

			this.getRoute(constants.ROUTING_ROUTE_NAMES.EMPTY_START).attachMatched(function(oEvent) {
				this.navToHome();
			}, this);

			/////
			//Risk
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.RISK).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.riskId,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToRisk.bind(this),
					this.fireNavigatedToRisk.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.NEW_RISK).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._newTextObjectRouteMatchedHandler(oArgs.solutionId,
					oArgs,
					oQuery,
					this.fireNavigatedToNewRisk.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);

			/////
			//RiskIssue
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.RISK_ISSUE).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.riskIssueId,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToRiskIssue.bind(this),
					this.fireNavigatedToRiskIssue.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.NEW_RISK_ISSUE).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._newTextObjectRouteMatchedHandler(oArgs.solutionId,
					oArgs,
					oQuery,
					this.fireNavigatedToNewRiskIssue.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);

			/////
			//Task Risk Management
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.TRM).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.riskId,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToTRM.bind(this),
					this.fireNavigatedToTRM.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.NEW_TRM).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._newTextObjectRouteMatchedHandler(oArgs.solutionId,
					oArgs,
					oQuery,
					this.fireNavigatedToNewTRM.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);

			/////
			//Action
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.ACTION).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.actionId,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToAction.bind(this),
					this.fireNavigatedToAction.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.NEW_ACTION).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._newTextObjectRouteMatchedHandler(oArgs.solutionId,
					oArgs,
					oQuery,
					this.fireNavigatedToNewAction.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);

			/////
			//Strategic Objective
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.STRATEGIC_OBJECTIVE).attachMatched(function(oEvent) {
				let oArgs = oEvent.getParameter("arguments");
				let oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.strategicObjectiveId,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToStrategicObjective.bind(this),
					this.fireNavigatedToStrategicObjective.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.NEW_STRATEGIC_OBJECTIVE).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._newTextObjectRouteMatchedHandler(oArgs.solutionId,
					oArgs,
					oQuery,
					this.fireNavigatedToNewStrategicObjective.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);

			/////
			// Meetings
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.MEETING).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.meetingId,
					oArgs.periodId,
					this._RiskMapSetting,
					this.navToMeeting.bind(this),
					this.fireNavigatedToMeeting.bind(this),
					fnFireNavigatedToSolution.bind(this)
				);
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.NEW_MEETING).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._newTextObjectRouteMatchedHandler(oArgs.solutionId,
					oArgs,
					oQuery,
					this.fireNavigatedToNewMeeting.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);


			/////
			// Assurance
			/////

			/// Activity
			this.getRoute(constants.ROUTING_ROUTE_NAMES.ACTIVITY).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.activityId,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToActivity.bind(this),
					this.fireNavigatedToActivity.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.NEW_ACTIVITY).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._newTextObjectRouteMatchedHandler(oArgs.solutionId,
					oArgs,
					oQuery,
					this.fireNavigatedToNewActivity.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);

			/// Finding
			this.getRoute(constants.ROUTING_ROUTE_NAMES.FINDING).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.findingId,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToFinding.bind(this),
					this.fireNavigatedToFinding.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.NEW_FINDING).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = oArgs.solutionId === constants.MIS_SOLUTIONS.A2A ?
					this.fireNavigatedToA2A : this.fireNavigatedToPR;

				this._newTextObjectRouteMatchedHandler(oArgs.solutionId,
					oArgs,
					oQuery,
					this.fireNavigatedToNewFinding.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);


			// /////////////////////////////////////////////////////////////////////////////
			// /// IV & PIV Setup
			// /////////////////////////////////////////////////////////////////////////////

			/////
			//Indicator Variant Setup
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.INDICATOR_VARIANT_SETUP).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = null;
				if (oArgs.solutionId === constants.MIS_SOLUTIONS.A2A) {
					fnFireNavigatedToSolution = this.fireNavigatedToA2A;
				} else if (oArgs.solutionId === constants.MIS_SOLUTIONS.PR) {
					fnFireNavigatedToSolution = this.fireNavigatedToPR;
				} else {
					fnFireNavigatedToSolution = this.fireNavigatedToWR;
				}

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.indicatorVariantID,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToIndicatorVariantSetup.bind(this),
					this.fireNavigatedToIndicatorVariantSetup.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);

			this.getRoute(constants.ROUTING_ROUTE_NAMES.NEW_INDICATOR_VARIANT_SETUP).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = null;
				if (oArgs.solutionId === constants.MIS_SOLUTIONS.A2A) {
					fnFireNavigatedToSolution = this.fireNavigatedToA2A;
				} else if (oArgs.solutionId === constants.MIS_SOLUTIONS.PR) {
					fnFireNavigatedToSolution = this.fireNavigatedToPR;
				} else {
					fnFireNavigatedToSolution = this.fireNavigatedToWR;
				}

				this._newTextObjectRouteMatchedHandler(oArgs.solutionId,
					oArgs,
					oQuery,
					this.fireNavigatedToNewIndicatorVariantSetup.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);

			/////
			//Period Indicator Variant Setup
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.PERIOD_INDICATOR_VARIANT_SETUP).attachMatched(function(
				oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = null;
				if (oArgs.solutionId === constants.MIS_SOLUTIONS.A2A) {
					fnFireNavigatedToSolution = this.fireNavigatedToA2A;
				} else if (oArgs.solutionId === constants.MIS_SOLUTIONS.PR) {
					fnFireNavigatedToSolution = this.fireNavigatedToPR;
				} else {
					fnFireNavigatedToSolution = this.fireNavigatedToWR;
				}

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.periodIndicatorVariantID,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToPeriodIndicatorVariantSetup.bind(this),
					this.fireNavigatedToPeriodIndicatorVariantSetup.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);


			// /////////////////////////////////////////////////////////////////////////////
			// /// IV & PIV Detail
			// /////////////////////////////////////////////////////////////////////////////

			/////
			//Indicator Variant Detail
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.INDICATOR_VARIANT_DETAIL).attachMatched(function(oEvent) {
				let oArgs = oEvent.getParameter("arguments");
				let oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = null;
				if (oArgs.solutionId === constants.MIS_SOLUTIONS.A2A) {
					fnFireNavigatedToSolution = this.fireNavigatedToA2A;
				} else if (oArgs.solutionId === constants.MIS_SOLUTIONS.PR) {
					fnFireNavigatedToSolution = this.fireNavigatedToPR;
				} else {
					fnFireNavigatedToSolution = this.fireNavigatedToWR;
				}

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.indicatorVariantID,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToIndicatorVariantDetail.bind(this),
					this.fireNavigatedToIndicatorVariantDetail.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);

			/////
			//Period Indicator Variant Detail
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.PERIOD_INDICATOR_VARIANT_DETAIL).attachMatched(function(
				oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				let fnFireNavigatedToSolution = null;
				if (oArgs.solutionId === constants.MIS_SOLUTIONS.A2A) {
					fnFireNavigatedToSolution = this.fireNavigatedToA2A;
				} else if (oArgs.solutionId === constants.MIS_SOLUTIONS.PR) {
					fnFireNavigatedToSolution = this.fireNavigatedToPR;
				} else {
					fnFireNavigatedToSolution = this.fireNavigatedToWR;
				}

				this._textObjectRouteMatchedHandler(oArgs.solutionId,
					oQuery,
					oArgs.periodIndicatorVariantID,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToPeriodIndicatorVariantDetail.bind(this),
					this.fireNavigatedToPeriodIndicatorVariantDetail.bind(this),
					fnFireNavigatedToSolution.bind(this));
			}, this);


			/////
			//Weekly Reports in WR MIS Solution
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.WR_WEEKLY_REPORT).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];
				//we know we are in WR
				this._textObjectRouteMatchedHandler(constants.MIS_SOLUTIONS.WR,
					oQuery,
					oArgs.weeklyReportId,
					oArgs.periodId,
					this._sRiskMapSetting,
					this.navToWRWeeklyReport.bind(this),
					this.fireNavigatedToWeeklyReport.bind(this),
					this.fireNavigatedToWR.bind(this));
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.WR_NEW_WEEKLY_REPORT).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				this._newTextObjectRouteMatchedHandler(constants.MIS_SOLUTIONS.WR,
					oArgs,
					oQuery,
					this.fireNavigatedToNewWeeklyReport.bind(this),
					this.fireNavigatedToWR.bind(this));
			}, this);

			//TODO combine handling for A2A, PR and WR because the code smells like copy paste

			/////
			//A2A
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.A2A_MAIN).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];
				this._setMisSolutionArgs(constants.MIS_SOLUTIONS.A2A, RoutingState.DefaultOrgUnit[constants
					.MIS_SOLUTIONS.A2A], oEvent.getParameters());

				this.fireNavigatedToA2A();
				this.fireNavigatedToA2AMain(oQuery);
				this.firePeriodAvailable(RoutingState.solution(), RoutingState.period());
				this.fireNavigationDataAvailable(RoutingState.solution(), oArgs.orgUnitId, oArgs.periodId);
			}, this);

			/////
			//PR
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.PR_MAIN).attachMatched(function(oEvent) {

				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];
				this._setMisSolutionArgs(constants.MIS_SOLUTIONS.PR, RoutingState.DefaultOrgUnit[constants
					.MIS_SOLUTIONS.PR], oEvent.getParameters());
				//if optional parameters were not set then trigger a navigation to the A2A startOrgUnit
				if (oArgs.orgUnitId === undefined || oArgs.periodId === undefined) {
					this.navToPRStartOrgUnit();
				} else {
					//only fire navigated to PR event when all information is there in the URL
					this.fireNavigatedToPR();
					this.fireNavigatedToPRMain(oQuery);
					this.firePeriodAvailable(RoutingState.solution(), RoutingState.period());
					this.fireNavigationDataAvailable(RoutingState.solution(), oArgs.orgUnitId, oArgs.periodId);
				}
			}, this);

			/////
			//WR
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.WR_MAIN).attachMatched(function(oEvent) {

				var oArgs = oEvent.getParameter("arguments");
				this._setMisSolutionArgs(constants.MIS_SOLUTIONS.WR, RoutingState.DefaultOrgUnit[constants
					.MIS_SOLUTIONS.WR], oEvent.getParameters());
				//if optional parameters were not set then trigger a navigation to the A2A startOrgUnit
				if (oArgs.orgUnitId === undefined || oArgs.periodId === undefined) {
					this.navToWRStartOrgUnit();
				} else {
					//only fire navigated to WR event when all information is there in the URL
					this.fireNavigatedToWR();
					this.fireNavigatedToWRMain();
					this.firePeriodAvailable(RoutingState.solution(), RoutingState.period());
					this.fireNavigationDataAvailable(RoutingState.solution(), oArgs.orgUnitId, oArgs.periodId);
				}

			}, this);

			/////
			//MyArea
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.MY_AREA).attachMatched(function(oEvent) {

				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];
				this.fireNavigatedToMyArea(oQuery);
			}, this);

			/////
			//Definitions
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.DEFINITIONS_MAIN).attachMatched(function(oEvent) {

				this.fireNavigatedToDefinitions();
			}, this);

			/////
			//Report Definition
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.REPORT_DEFINITION).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				this.fireNavigatedToReportDefinition(oArgs.reportDefinitionId, oQuery);
			}, this);


			/////
			//Report Template
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.REPORT_TEMPLATE).attachMatched(function(oEvent) {
				var oArgs = oEvent.getParameter("arguments");
				var oQuery = oArgs["?query"];

				this.fireNavigatedToReportTemplate(oArgs.reportTemplateId, oQuery);
			}, this);

			/////
			//Setup
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.SETUP_REPORT_TEMPLATES).attachMatched(function(oEvent) {
				this.fireNavigatedToSetup();
				this.fireNavigatedToSetupReportTemplates();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.SETUP_INDICATORS).attachMatched(function(oEvent) {
				this.fireNavigatedToSetup();
				this.fireNavigatedToSetupIndicators();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.SETUP_ACCESS_ROLES).attachMatched(function(oEvent) {
				this.fireNavigatedToSetup();
				this.fireNavigatedToSetupAccessRoles();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.SETUP_ACCESS_OBJECTS).attachMatched(function(oEvent) {
				this.fireNavigatedToSetup();
				this.fireNavigatedToSetupAccessObjects();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.SETUP_VARIABLES).attachMatched(function(oEvent) {
				this.fireNavigatedToSetup();
				this.fireNavigatedToSetupVariables();
			}, this);



			/////
			//Explorer
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_AMBITION_STATEMENT).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerAmbitionStatement();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_STRATEGIC_OBJECTIVES).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerStrategicObjective();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_ACTIONS).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerActions();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_MEETINGS).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerMeetings();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_TASKS).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerTasks();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_RISKS).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerRisks();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_RISK_ISSUES).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerRiskIssues();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_TASKRISKS).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerTaskRisks();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_INDICATORS).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerIndicators();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_ACTIVITIES).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerActivities();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_FINDINGS).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerFindings();
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.EXPLORER_ASSURANCEACTIONS).attachMatched(function(oEvent) {
				this.fireNavigatedToExplorer();
				this.fireNavigatedToExplorerAssuranceActions();
			}, this);


			/////
			//Error pages
			/////
			this.getRoute(constants.ROUTING_ROUTE_NAMES.ERROR_NOT_AUTHORIZED).attachMatched(function(oEvent) {
				this.fireNavigatedToErrorNotAuthorized(oEvent);
			}, this);
			this.getRoute(constants.ROUTING_ROUTE_NAMES.ERROR_NOT_FOUND).attachMatched(function(oEvent) {
				this.fireNavigatedToErrorNotFound(oEvent);
			}, this);
		},
		/* eslint-enable max-statements */

		// Override parse method to allow skipping of routing events, see removeHashPart() for details
		parse: function(sNewHash, sOldHash) {
			if (this._skipHash === sNewHash) {
				this._skipHash = null;
			} else {
				Router.prototype.parse.apply(this, arguments);
			}
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * set the sStartOrgUnitID from parameter as selectedOrgUnitID and
		 * trigger navigation to the given route by name.
		 * @param {string} sSolutionID ID of the solution to navigate to
		 * @param {string} sRouteName Name of route to navigate to
		 * @param {string} sStartOrgUnitID ID of orgunit to navigate to and to set as selected
		 * @param {string} sPeriodID ID of the period to navigate to. If nothing is given the selected period of the router is used
		 */
		_navigateToStartOrgUnit: function(sSolutionID, sRouteName, sStartOrgUnitID, sPeriodID) {
			const mRoutingState = RoutingState.processStart(sRouteName, sSolutionID, sStartOrgUnitID, sPeriodID);
			this.navTo(mRoutingState.routeName, mRoutingState.options);
		},

		/**
		 * called from routing events. extract the ids from the call and set to member variables.
		 * @param  {string} sMISSolutionID MIS Solution ID from constants.MIS_SOLUTIONS
		 * @param  {string} sStartOrgUnitID the startup id of the selected MIS Solution
		 * @param  {object} oEventArgs     eventArgs from routing event
		 */
		_setMisSolutionArgs: function(sMISSolutionID, sStartOrgUnitID, oEventArgs) {
			RoutingState.solution(sMISSolutionID);
			//if the org unit is not supplied then we substitute with the startOrgUnit
			RoutingState.orgUnitID(oEventArgs.arguments.orgUnitId || sStartOrgUnitID);
			//if the periodID is not supplied we substitute with the CURRENT period
			RoutingState.period(oEventArgs.arguments.periodId || constants.PERIODS.CURRENT_ID);
		},

		/**
		 * @param {string} sSolutionID Optional parameter SolutionID - if non provided RoutingState is used
		 * @return {string} 	name of route from constants.ROUTING_ROUTE_NAMES
		 *                      based on the currently selected MIS solution
		 */
		_getRouteNameForSelectedSolution: function(sSolutionID) {
			let sMISSolutionID = sSolutionID ? sSolutionID : RoutingState.solution();
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				return constants.ROUTING_ROUTE_NAMES.A2A_MAIN;
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				return constants.ROUTING_ROUTE_NAMES.PR_MAIN;
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.WR) {
				return constants.ROUTING_ROUTE_NAMES.WR_MAIN;
			}

			Log.error("Selected solution could not be matched to route", "", "MISRouter");
			return "";
		},

		/**
		 * @return {string}		id of the start orgunit based on the currently selected MIS solution
		 */
		getStartOrgUnitForSelectedSolution: function() {
			return RoutingState.defaultOrgUnitID();
		},

		/**
		 * @param  {string}	sMISSolutionID	id of the MIS solution from constants.MIS_SOLUTIONS
		 * @param  {string} sOrgUnitID		id of an orgUnit
		 * @return {string}					href string that can be used to navigate to the
		 *                                    	given solution and org unit in the current period
		 */
		_getHrefForStartOrgUnit: function(sMISSolutionID, sOrgUnitID) {
			return "#/" + sMISSolutionID + "/" + sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID;
		},

		_urlForTextObject: function(sTextObjectName, sID, bUseCurrentPeriod) {
			if (bUseCurrentPeriod) {
				return "#/" + this.getCurrentMISSolutionID() + "/" + sTextObjectName + "/" + sID + "/" + constants
					.PERIODS.CURRENT_ID;
			} else {
				return "#/" + this.getCurrentMISSolutionID() + "/" + sTextObjectName + "/" + sID + "/" + RoutingState
					.period();
			}
		},

		_urlForTextObjectInSolution: function(sTextObjectName, sID, sSolution, bUseCurrentPeriod) {
			if (bUseCurrentPeriod) {
				return "#/" + sSolution + "/" + sTextObjectName + "/" + sID + "/" + constants.PERIODS.CURRENT_ID;
			} else {
				return "#/" + sSolution + "/" + sTextObjectName + "/" + sID + "/" + RoutingState.period();
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Events
		// /////////////////////////////////////////////////////////////////////////////

		fireNavigatedToWeeklyReport: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_WEEKLY_REPORT, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToNewWeeklyReport: function(sOrgUnitId, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_WEEKLY_REPORT, {
				orgUnitID: sOrgUnitId,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToRisk: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_RISK, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToTRM: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_TRM, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToNewRisk: function(sOrgUnitId, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_RISK, {
				orgUnitID: sOrgUnitId,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToNewTRM: function(sOrgUnitId, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_TRM, {
				orgUnitID: sOrgUnitId,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToRiskIssue: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_RISK_ISSUE, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToNewRiskIssue: function(sOrgUnitId, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_RISK_ISSUE, {
				orgUnitID: sOrgUnitId,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToNewAction: function(sOrgUnitId, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_ACTION, {
				orgUnitID: sOrgUnitId,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToAction: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_ACTION, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToNewStrategicObjective: function(sOrgUnitId, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_STRATEGIC_OBJECTIVE, {
				orgUnitID: sOrgUnitId,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToStrategicObjective: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_STRATEGIC_OBJECTIVE, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToIndicatorVariantSetup: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_INDICATOR_VARIANT_SETUP, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToNewIndicatorVariantSetup: function(sOrgUnitId, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_INDICATOR_VARIANT_SETUP, {
				orgUnitID: sOrgUnitId,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToPeriodIndicatorVariantSetup: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_PERIOD_INDICATOR_VARIANT_SETUP, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToIndicatorVariantDetail: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_INDICATOR_VARIANT_DETAIL, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToPeriodIndicatorVariantDetail: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_PERIOD_INDICATOR_VARIANT_DETAIL, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToNewMeeting: function(sOrgUnitId, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_MEETING, {
				orgUnitID: sOrgUnitId,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToMeeting: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_MEETING, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToNewActivity: function(sOrgUnitId, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_ACTIVITY, {
				orgUnitID: sOrgUnitId,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToActivity: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_ACTIVITY, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToNewFinding: function(sOrgUnitId, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_FINDING, {
				orgUnitID: sOrgUnitId,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToFinding: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_FINDING, {
				ID: sID,
				solutionID: RoutingState.solution(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToMyArea: function(oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_MY_AREA, {
				query: oQuery
			});
		},

		fireNavigatedToA2A: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_A2A, {});
		},

		fireNavigatedToA2AMain: function(oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_A2A_MAIN, {
				solutionID: RoutingState.solution(),
				orgUnitID: RoutingState.orgUnitID(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToWR: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_WR, {});
		},

		fireNavigatedToWRMain: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_WR_MAIN, {
				solutionID: RoutingState.solution(),
				orgUnitID: RoutingState.orgUnitID(),
				periodID: RoutingState.period()
			});
		},

		fireNavigatedToPR: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_PR, {});
		},

		fireNavigatedToPRMain: function(oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_PR_MAIN, {
				solutionID: RoutingState.solution(),
				orgUnitID: RoutingState.orgUnitID(),
				periodID: RoutingState.period(),
				query: oQuery
			});
		},

		fireNavigatedToDefinitions: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_DEFINITIONS, {});
		},

		fireNavigatedToReportDefinition: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_REPORTDEFINITION, {
				ID: sID,
				query: oQuery
			});
		},

		fireNavigatedToReportTemplate: function(sID, oQuery) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_REPORTTEMPLATE, {
				ID: sID,
				query: oQuery
			});
		},

		fireNavigatedToSetup: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP, {});
		},
		fireNavigatedToSetupReportTemplates: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP_REPORT_TEMPLATES, {});
		},
		fireNavigatedToSetupIndicators: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP_INDICATORS, {});
		},
		fireNavigatedToSetupAccessObjects: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP_ACCESS_OBJECTS, {});
		},
		fireNavigatedToSetupAccessRoles: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP_ACCESS_ROLES, {});
		},
		fireNavigatedToSetupVariables: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP_VARIABLES, {});
		},

		fireNavigatedToExplorer: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER, {});
		},

		fireNavigatedToExplorerIndicators: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_INDICATORS, {});
		},


		fireNavigatedToExplorerAmbitionStatement: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_AMBITION_STATEMENTS, {});
		},
		fireNavigatedToExplorerStrategicObjective: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_STRATEGIC_OBJECTIVES, {});
		},
		fireNavigatedToExplorerActions: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_ACTIONS, {});
		},
		fireNavigatedToExplorerMeetings: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_MEETINGS, {});
		},
		fireNavigatedToExplorerTasks: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_TASKS, {});
		},
		fireNavigatedToExplorerRisks: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_RISKS, {});
		},
		fireNavigatedToExplorerRiskIssues: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_RISKISSUES, {});
		},
		fireNavigatedToExplorerTaskRisks: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_TASKRISKS, {});
		},
		fireNavigatedToExplorerActivities: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_ACTIVITIES, {});
		},
		fireNavigatedToExplorerFindings: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_FINDINGS, {});
		},
		fireNavigatedToExplorerAssuranceActions: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_ASSURANCEACTIONS, {});
		},


		fireNavigatedToErrorNotAuthorized: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_ERROR_NOTAUTHORIZED, oEvent.getParameters());
		},

		fireNavigatedToErrorNotFound: function(oEvent) {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_ERROR_NOTFOUND, oEvent.getParameters());
		},

		fireNavigationDataAvailable: function() {
			this.fireEvent(MISRouter.EVENT_NAMES.NAVIGATION_DATA_AVAILABLE, {
				solutionID: RoutingState.solution(),
				orgUnitID: RoutingState.orgUnitID(),
				periodID: RoutingState.period()
			});
		},

		firePeriodAvailable: function(sMISSolutionID, sSelectedPeriodID) {
			this.fireEvent(MISRouter.EVENT_NAMES.PERIOD_AVAILABLE, {
				solutionID: sMISSolutionID,
				periodID: sSelectedPeriodID
			});
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * Removes a query argument part from the hash of the URL.
		 *
		 * @param {string} sName - The part of the URL-Hash that should be removed including its value "x" would remove "&x=abc" from the URL
		 * @returns {void}
		 * @public
		 */
		removeHashPart: function(sName) {
			var oHashChanger = HashChanger.getInstance();
			var rHashPart = new RegExp("[\?\&]{0,1}" + sName + "=[^\&]*");

			var sOldHash = oHashChanger.getHash();
			var sNewHash = sOldHash.replace(rHashPart, "");

			if (sOldHash !== sNewHash) {
				// Skip next hash change event processing
				this._skipHash = sNewHash;

				oHashChanger.replaceHash(sNewHash);
			}
		},

		checkOrgUnitAuthorization: function(oModel, sOrgUnit, sMISSolutionID, sAuthFieldNameToCheck, sSelectedPeriod) {
			// TODO: Add argument containing which authorization flag should be checked
			if (!sSelectedPeriod || sSelectedPeriod === "") {
				sSelectedPeriod = constants.PERIODS.CURRENT_ID;
			}
			return new Promise(function(fnResolve, fnReject) {
				var sPath;

				switch (sMISSolutionID || RoutingState.solution()) {
					case constants.MIS_SOLUTIONS.A2A:
						sPath = "/A2ASet(OrgID='" + sOrgUnit + "',PeriodID='" + sSelectedPeriod + "')";
						break;
					case constants.MIS_SOLUTIONS.PR:
						sPath = "/PRSet(OrgID='" + sOrgUnit + "',PeriodID='" + sSelectedPeriod + "')";
						break;
					case constants.MIS_SOLUTIONS.WR:
						sPath = "/WRSet(OrgID='" + sOrgUnit + "',PeriodID='" + sSelectedPeriod + "')";
						break;
					default:
						fnReject(new Error("Unknown MISSolution for OrgUnit Check: \"" + RoutingState
							.solution() + "\""));
				}

				var fnCheckOrgUnit = function(oData) {
					if (sAuthFieldNameToCheck === null || sAuthFieldNameToCheck === undefined) {
						fnResolve(sOrgUnit);
						return;
					}

					//check a special permisson
					if (oData && oData.d && oData.d.ChangeProperties && oData.d.ChangeProperties[
							sAuthFieldNameToCheck] === true) {
						fnResolve(sOrgUnit);
						return;
					} else {
						var oError = new Error("Missing permission: \"" + sAuthFieldNameToCheck + "\"");
						oError.orgUnitID = sOrgUnit;
						fnReject(oError);
						return;
					}
				};


				// TODO: Exchange when we have the FunctionImport to check OrgUnit auth
				// We cannot use ODataModel.read because it creates Messages that lead to navigation
				jQuery.ajax({
					url: "/sap/opu/odata/NEWMIS/MAIN_SRV" + sPath,
					dataType: "json",
					success: fnCheckOrgUnit,
					error: function(oResponse) {
						var oError = new Error("Error while checking authorization for org unit.");
						oError.orgUnitID = sOrgUnit;
						oError.response = oResponse;
						fnReject(oError);
					}
				});
			}.bind(this));
		},

		/**
		 * activate the navigation events the router fires when special routes are matched.
		 */
		activateNavigationEvents: function() {
			this._bNavigationEventsActivated = true;
		},

		/**
		 * @return {string} name of the route used to start the application
		 */
		getStartRouteName: function() {
			return this._sStartRouteName;
		},

		urlForA2AOrgUnit: function(sOrgUnitID, bUseCurrentPeriod, sQuery) {
			return this.urlForOrgUnit(constants.MIS_SOLUTIONS.A2A, sOrgUnitID, bUseCurrentPeriod, sQuery);
		},

		urlForPROrgUnit: function(sOrgUnitID, bUseCurrentPeriod, sQuery) {
			return this.urlForOrgUnit(constants.MIS_SOLUTIONS.PR, sOrgUnitID, bUseCurrentPeriod, sQuery);
		},

		urlForWROrgUnit: function(sOrgUnitID, bUseCurrentPeriod, sQuery) {
			return this.urlForOrgUnit(constants.MIS_SOLUTIONS.WR, sOrgUnitID, bUseCurrentPeriod, sQuery);
		},

		/**
		 * @param  {string}	sMISSolutionID	id of the MIS solution from constants.MIS_SOLUTIONS
		 * @param  {string} sOrgUnitID		id of an orgUnit
		 * @param  {boolean} bUseCurrentPeriod	if true href will point to fixed CURRENT period otherwise to the selected period
		 * @param  {string} sQuery		    the query string for the url
		 * @return {string}					href string that can be used to navigate to the
		 *                                    	given solution and org unit in the period
		 */
		urlForOrgUnit: function(sMISSolutionID, sOrgUnitID, bUseCurrentPeriod, sQuery) {
			if (bUseCurrentPeriod) {
				return "#/" + sMISSolutionID + "/" + sOrgUnitID + "/" + constants.PERIODS.CURRENT_ID + (sQuery || "");
			} else {
				return "#/" + sMISSolutionID + "/" + sOrgUnitID + "/" + RoutingState.period() + (sQuery || "");
			}
		},

		urlForOrgUnitInMISSolution: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			return "#/" + sMISSolutionID + "/" + sOrgUnitID + "/" + sPeriodID;
		},

		urlForActionInMISSolution: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/" + "action" + "/" + sID + "/" + sPeriodID;
		},

		urlForAction: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("action", sID, bUseCurrentPeriod);
		},

		urlForWeeklyReport: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("weeklyreport", sID, bUseCurrentPeriod);
		},

		urlForWeeklyReportInPeriod: function(sID, sPeriodID) {
			return "#/WR/weeklyreport/" + sID + "/" + sPeriodID;
		},

		urlForRisk: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("risk", sID, bUseCurrentPeriod);
		},

		urlForRiskInMISSolution: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/" + "risk" + "/" + sID + "/" + sPeriodID;
		},

		urlForRiskIssue: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("riskissue", sID, bUseCurrentPeriod);
		},

		urlForRiskTrm: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("trmrisk", sID, bUseCurrentPeriod);
		},

		urlForRiskTrmInMISSolution: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/" + "trmrisk" + "/" + sID + "/" + sPeriodID;
		},

		urlForRiskIssueInMISSolution: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/" + "riskissue" + "/" + sID + "/" + sPeriodID;
		},

		urlForStrategicObjective: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/" + "strategicObjective" + "/" + sID + "/" + sPeriodID;
		},

		urlForActivity: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("activity", sID, bUseCurrentPeriod);
		},

		urlForFinding: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("finding", sID, bUseCurrentPeriod);
		},

		urlForIndicator: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("indicatorVariantSetup", sID, bUseCurrentPeriod);
		},

		urlForPeriodIndicator: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("periodIndicatorVariantSetup", sID, bUseCurrentPeriod);
		},

		urlForIndicatorDetail: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("indicatorVariantDetail", sID, bUseCurrentPeriod);
		},

		urlForPeriodIndicatorDetail: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("periodIndicatorVariantDetail", sID, bUseCurrentPeriod);
		},

		urlForLastPublishedPeriodIndicatorDetail: function(sID, sPeriodID) {
			return "#/" + constants.MIS_SOLUTIONS.A2A + "/" + "periodIndicatorVariantDetail" + "/" + sID + "/" +
				sPeriodID;
		},

		urlForMonitoringReport: function(sID, bUseCurrentPeriod) {
			return this._urlForTextObject("monitoringReport", sID, bUseCurrentPeriod);
		},

		getHrefForA2AStartOrgUnit: function() {
			return this._getHrefForStartOrgUnit(constants.MIS_SOLUTIONS.A2A, RoutingState.DefaultOrgUnit[constants
				.MIS_SOLUTIONS.A2A]);
		},

		getHrefForWRStartOrgUnit: function() {
			return this._getHrefForStartOrgUnit(constants.MIS_SOLUTIONS.WR, RoutingState.DefaultOrgUnit[constants
				.MIS_SOLUTIONS.WR]);
		},

		getHrefForPRStartOrgUnit: function() {
			return this._getHrefForStartOrgUnit(constants.MIS_SOLUTIONS.PR, RoutingState.DefaultOrgUnit[constants
				.MIS_SOLUTIONS.PR]);
		},

		urlForMeeting: function(sID, bUseCurrentPeriod) {
			if (bUseCurrentPeriod) {
				return "#/" + RoutingState.solution() + "/" + "meeting" + "/" + sID + "/" + constants.PERIODS
					.CURRENT_ID;
			} else {
				return "#/" + RoutingState.solution() + "/" + "meeting" + "/" + sID + "/" + RoutingState.period();
			}
		},

		urlForMeetingInMISSolution: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/meeting/" + sID + "/" + sPeriodID;
		},

		urlForActivityInMISSolution: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/activity/" + sID + "/" + sPeriodID;
		},

		urlForFindingInMISSolution: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/finding/" + sID + "/" + sPeriodID;
		},

		urlForReportDefinition: function(sID) {
			return "#/ReportDefinition/" + sID;
		},

		urlForReportTemplate: function(sID) {
			return "#/ReportTemplate/" + sID;
		},

		urlForPeriodIndicatorVariantDetail: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/periodIndicatorVariantDetail/" + sID + "/" + sPeriodID;
		},

		urlForIndicatorVariantDetail: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/indicatorVariantDetail/" + sID + "/" + sPeriodID;
		},

		urlForPeriodIndicatorVariantSetup: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/periodIndicatorVariantSetup/" + sID + "/" + sPeriodID;
		},

		urlForIndicatorVariantSetup: function(sID, sMISSolutionID, sPeriodID) {
			return "#/" + sMISSolutionID + "/indicatorVariantSetup/" + sID + "/" + sPeriodID;
		},

		fullUrlForPeriodIndicatorVariantDetail: function(sID, sMISSolutionID, sPeriodID) {
			var sPath = this.urlForPeriodIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			return window.location.origin + window.location.pathname + sPath;
		},

		fullUrlForIndicatorVariantDetail: function(sID, sMISSolutionID, sPeriodID) {
			var sPath = this.urlForIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			return window.location.origin + window.location.pathname + sPath;
		},

		fullUrlForPeriodIndicatorVariantSetup: function(sID, sMISSolutionID, sPeriodID) {
			var sPath = this.urlForPeriodIndicatorVariantSetup(sID, sMISSolutionID, sPeriodID);
			return window.location.origin + window.location.pathname + sPath;
		},

		fullUrlForIndicatorVariantSetup: function(sID, sMISSolutionID, sPeriodID) {
			var sPath = this.urlForIndicatorVariantSetup(sID, sMISSolutionID, sPeriodID);
			return window.location.origin + window.location.pathname + sPath;
		},


		fullUrlForReportDefinition: function(sReportDefinitionID) {
			var sPath = this.urlForReportDefinition(sReportDefinitionID);
			return window.location.origin + window.location.pathname + sPath;
		},

		fullUrlForReportTemplate: function(sReportTemplateID) {
			var sPath = this.urlForReportTemplate(sReportTemplateID);
			return window.location.origin + window.location.pathname + sPath;
		},

		/**
		 * set the org units used to show the scorecard for when the user switches to the respective MIS solution.
		 * this happens after the first batch request was received and parsed
		 * @param  {string} sOrgUnitIDA2A start org unit for A2A
		 * @param  {string} sOrgUnitIDWR  start org unit for weekly reports
		 * @param  {string} sOrgUnitIDPR  start org unit for partner reports
		 */
		setStartOrgUnitIDs: function(sOrgUnitIDA2A, sOrgUnitIDWR, sOrgUnitIDPR) {
			RoutingState.defaultOrgUnitIDs(sOrgUnitIDA2A, sOrgUnitIDWR, sOrgUnitIDPR);
		},

		/**
		 * set the org unit used to show the scorecard for when the user switches to the respective MIS solution.
		 * this updates the data that was received by the first batch request
		 * @param  {string} sOrgUnitID new start org unit
		 * @param  {string} sMISSolutionID the ID of the MISSolution
		 */
		setStartOrgUnitIDForSolution: function(sOrgUnitID, sMISSolutionID) {
			RoutingState.DefaultOrgUnit[sMISSolutionID] = sOrgUnitID;
		},

		/**
		 * set a periodId as the current periodId used for the next navigation.
		 * @param  {string} sPeriodId id of period
		 */
		setPeriod: function(sPeriodId) {
			RoutingState.period(sPeriodId);
		},

		/**
		 * set all navigation properties to the router and trigger navigationDataAvailable event.
		 * this is used for deep linking support. e.g. when we start with a deep link to an action
		 * then we have to wait for the binding to retrieve the orgID. This is set here and
		 * in return it triggers a refresh of the orgHierarchy and favorite views.
		 * @param  {string} sMISSolutionIDSolution the ID of the MISSolution
		 * @param  {string} sOrgUnitID             the ID of the orgUnit
		 * @param  {string} sPeriodID              the ID of the period
		 */
		setNavigationData: function(sMISSolutionIDSolution, sOrgUnitID, sPeriodID) {
			RoutingState.solution(sMISSolutionIDSolution);
			RoutingState.orgUnitID(sOrgUnitID);
			RoutingState.period(sPeriodID);
			this.fireNavigationDataAvailable(sMISSolutionIDSolution, sOrgUnitID, sPeriodID);
		},

		/**
		 * @return {string} the currently selected MIS solution id
		 */
		getCurrentMISSolutionID: function() {
			return RoutingState.solution();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Navigation Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * nav to the current solution in in the current period in the current
		 */
		navToCurrentOrgUnit: function() {
			this.navTo(this._getRouteNameForSelectedSolution(), {
				periodId: RoutingState.period(),
				orgUnitId: RoutingState.orgUnitID()
			});
		},

		/**
		 * store period as selected period and nav to the current solution
		 * @param {string} sPeriodId id of period
		 * @param {string} sTabKey key of the tab that should be selected. see A2AMainController for possible values.
		 * @param {string} sSubTabKey key of the sub-tab that should be selected. see A2AMainController for possible values.
		 * @param {bool} bReplace If set to <code>true</code>, the hash is replaced, and there will be no entry in the browser history, if set to <code>false</code>, the hash is set and the entry is stored in the browser history.
		 */
		navToPeriodAndTab: function(sPeriodId, sTabKey, sSubTabKey, bReplace) {
			RoutingState.period(sPeriodId);
			var oQuery = {
				tab: sTabKey
			};
			if (sSubTabKey) {
				oQuery.subTab = sSubTabKey;
			}

			this.navTo(this._getRouteNameForSelectedSolution(), {
				periodId: sPeriodId,
				orgUnitId: RoutingState.orgUnitID(),
				query: oQuery
			}, bReplace);
		},

		/**
		 * nav to the start page of MIS.
		 */
		navToStart: function() {
			const mRoutingState = RoutingState.processStart(
				constants.ROUTING_ROUTE_NAMES.EMPTY_START,
				RoutingState.SolutionID || constants.MIS_SOLUTIONS.A2A,
				RoutingState.defaultOrgUnitID(),
				undefined
			);
			this.navTo(mRoutingState.routeName, mRoutingState.options);
		},

		/**
		 * Parses the current URL hash and creates a query object for routing with the same values
		 * @returns {map} The query object with the current values
		 */
		_getCurrentQuery: function() {
			var mQuery = {};
			var iPos = window.location.hash.indexOf("?");
			if (iPos > -1 && iPos < window.location.hash.length - 1) {
				window.location.hash.substring(iPos + 1).split("&").forEach(function(sPart) {
					var aParts = sPart.split("=");
					mQuery[aParts[0]] = aParts[1];
				});
			}

			return mQuery;
		},

		/**
		 * nav to an org unit in the current solution and current period
		 * @param {map} 	mOptions Map with navigation options
		 * @param {string}  mOptions.OrgUnitID id of an org unit
		 * @param {string}  mOptions.SolutionID id of a solution to navigate to
		 * @param {bool}    mOptions.keepHashQuery Whether to keep the current additional has query values when navigating
		 */
		navToOrgUnit: function(mOptions) {
			let mNavOptions = {
				periodId: RoutingState.period(),
				orgUnitId: mOptions.OrgUnitID
			};

			if (mOptions.keepHashQuery) {
				mNavOptions.query = this._getCurrentQuery();
			} else {
				mNavOptions.query = {
					tab: "Home"
				};
			}

			this.navTo(this._getRouteNameForSelectedSolution(mOptions.SolutionID), mNavOptions);
		},

		/**
		 * nav to the start org unit in the current solution and current period
		 * @param  {string} sOrgUnitID id of an org unit
		 */
		navToStartOrgUnit: function() {
			this._navigateToStartOrgUnit(RoutingState.solution(), this._getRouteNameForSelectedSolution(), this
				.getStartOrgUnitForSelectedSolution());
		},

		navToA2ADefaultOrgUnit: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.A2A_MAIN);
		},

		/**
		 * navigate to the start org unit in current period and A2A solution.
		 * does not navigate to a specific tab because that should be the responsibility
		 * of the a2a controller.
		 * @param  {string} sPeriodID id of the period to navigate to
		 */
		navToA2AStartOrgUnit: function(sPeriodID) {
			this._navigateToStartOrgUnit(
				constants.MIS_SOLUTIONS.A2A,
				constants.ROUTING_ROUTE_NAMES.A2A_MAIN,
				RoutingState.DefaultOrgUnit[constants.MIS_SOLUTIONS.A2A],
				sPeriodID
			);
		},

		/**
		 * navigate to the start org unit in current period and PR solution.
		 * @param  {string} sPeriodID id of the period to navigate to
		 */
		navToPRStartOrgUnit: function(sPeriodID) {
			this._navigateToStartOrgUnit(
				constants.MIS_SOLUTIONS.PR,
				constants.ROUTING_ROUTE_NAMES.PR_MAIN,
				RoutingState.DefaultOrgUnit[constants.MIS_SOLUTIONS.PR],
				sPeriodID
			);
		},

		/**
		 * navigate to the start org unit in current period and WR solution.
		 * @param  {string} sPeriodID id of the period to navigate to
		 */
		navToWRStartOrgUnit: function(sPeriodID) {
			this._navigateToStartOrgUnit(
				constants.MIS_SOLUTIONS.WR,
				constants.ROUTING_ROUTE_NAMES.WR_MAIN,
				RoutingState.DefaultOrgUnit[constants.MIS_SOLUTIONS.WR],
				sPeriodID
			);
		},

		/**
		 * navigate to a specific tab on the current A2A orgUnit and period.
		 * should only be triggered from A2AMainController because only there you can
		 * nav to the different tabs.
		 * @param  {string} sTabKey key of the tab that should be selected. see A2AMainController for possible values.
		 * @param  {string} sSubTab key of the sub-tab that should be selected. see A2AMainController for possible values.
		 * @param  {boolean} orgUnitOnly considers orgunit only filter.
		 */
		navToA2ATab: function(mParams) {
			var oQuery = {
				tab: mParams.sTabKey
			};
			if (mParams.sSubTab) {
				oQuery.subTab = mParams.sSubTab;
			}
			if (mParams.sVeiwTab) {
				oQuery.view = mParams.sVeiwTab;
			}
			if (mParams.orgUnitOnly !== undefined) {
				oQuery.orgUnitOnly = mParams.orgUnitOnly;
			}
			if (mParams.closedActionsOnly !== undefined) {
				oQuery.closedActionsOnly = mParams.closedActionsOnly;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.A2A_MAIN, {
				periodId: RoutingState.period(),
				orgUnitId: RoutingState.orgUnitID(),
				query: oQuery
			}, true);
		},

		//TODO same function as navToA2ATab

		/**
		 * navigate to a specific tab on the current PR orgUnit and period.
		 * should only be triggered from PRMainController because only there you can
		 * nav to the different tabs.
		 * @param  {string} sTabKey key of the tab that should be selected. see PRMainController for possible values.
		 * @param  {string} sSubTab key of the sub-tab that should be selected. see PRMainController for possible values.
		 */
		navToPRTab: function(sTabKey, sSubTab) {
			var oQuery = {
				tab: sTabKey
			};
			if (sSubTab) {
				oQuery.subTab = sSubTab;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.PR_MAIN, {
				periodId: RoutingState.period(),
				orgUnitId: RoutingState.orgUnitID(),
				query: oQuery
			}, true);
		},

		/**
		 * navigate to the risk screen in A2A context
		 * @param  {string} sSolutionId id of the solution in current context
		 * @param  {string} sId id of the action text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodId id of the period the
		 * @param  {boolean} bEdit Boolean for navigation to editMode directly
		 */
		navToRisk: function(sSolutionId, sId, bWithoutHistory, sPeriodId, bEdit) {
			// Only add editMode parameter if set to true
			const mQuery = {};
			if (bEdit) {
				mQuery["editMode"] = !!bEdit;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.RISK, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				riskId: sId,
				query: mQuery
			}, bWithoutHistory);
		},

		/**
		 * navigate to the risk screen in A2A context
		 * @param  {string} sSolutionId id of the solution in current context
		 * @param  {string} sId id of the action text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodId id of the period the
		 * @param  {boolean} bEdit Boolean for navigation to editMode directly
		 */
		navToTRM: function(sSolutionId, sId, bWithoutHistory, sPeriodId, bEdit) {
			// Only add editMode parameter if set to true
			const mQuery = {};
			if (bEdit) {
				mQuery["editMode"] = !!bEdit;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.TRM, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				riskId: sId,
				query: mQuery
			}, bWithoutHistory);
		},

		/**
		 * navigate to the risk issue screen
		 * @param  {string} sSolutionId id of the solution
		 * @param  {string} sId id of the action text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodId id of the period the
		 * @param  {boolean} bEdit Boolean for navigation to editMode directly
		 */
		navToRiskIssue: function(sSolutionId, sId, bWithoutHistory, sPeriodId, bEdit) {
			// Only add editMode parameter if set to true
			const mQuery = {};
			if (bEdit) {
				mQuery["editMode"] = !!bEdit;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.RISK_ISSUE, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				riskIssueId: sId,
				query: mQuery
			}, bWithoutHistory);
		},

		/**
		 * navigate to the risk issue screen
		 * @param  {string} sSolutionId id of the solution
		 * @param  {string} sId id of the action text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodId id of the period the
		 * @param  {boolean} bEdit Boolean for navigation to editMode directly
		 */
		navToAction: function(sSolutionId, sId, bWithoutHistory, sPeriodId, bEdit) {
			// Only add editMode parameter if set to true
			const mQuery = {};
			if (bEdit) {
				mQuery["editMode"] = !!bEdit;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.ACTION, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				actionId: sId,
				query: mQuery
			}, bWithoutHistory);
		},

		/**
		 * navigate to the new indicator variant screen and prefill with data from an existing IV
		 * @param  {string} sTargetMISSolutionID the MISSolutionID of the target IV
		 * @param  {string} sOriginMISSolutionID the MISSolutionID of the origin IV
		 * @param  {string} sOrgUnitID org unit to create the copy in
		 * @param  {string} sPeriodID periodID of the origin IV
		 * @param  {string} sTextObjectID ID of the origin IV
		 */
		navToCopyIndicatorVariantSetup: function(sTargetMISSolutionID, sOriginMISSolutionID, sOrgUnitID,
			sPeriodID,
			sTextObjectID) {
			var sRoute = constants.ROUTING_ROUTE_NAMES.A2A_NEW_INDICATOR_VARIANT_SETUP;
			if (sTargetMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				sRoute = constants.ROUTING_ROUTE_NAMES.PR_NEW_INDICATOR_VARIANT_SETUP;
			} else if (sTargetMISSolutionID === constants.MIS_SOLUTIONS.WR) {
				sRoute = constants.ROUTING_ROUTE_NAMES.WR_NEW_INDICATOR_VARIANT_SETUP;
			}

			//TODO always nav to future to create a new IV?
			this.navTo(sRoute, {
				periodId: constants.PERIODS.FUTURE_ID,
				orgUnitId: sOrgUnitID,
				query: {
					copyMISSolutionID: sOriginMISSolutionID,
					copyTextObjectID: sTextObjectID,
					copyPeriodID: sPeriodID
				}
			});
		},

		/**
		 * navigate to an indicator variant detail page.
		 * @param  {string} sSolutionId id of the solution of the current context
		 * @param  {string} sId id of the indicator variant text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodId period of the IV
		 */
		navToIndicatorVariantDetail: function(sSolutionId, sId, bWithoutHistory, sPeriodId) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.INDICATOR_VARIANT_DETAIL, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				indicatorVariantID: sId
			}, bWithoutHistory);
		},

		/**
		 * navigate to an period indicator variant detail page.
		 * @param  {string} sSolutionId id of the solution of the current context
		 * @param  {string} sId id of the indicator variant text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodId period of the IV
		 */
		navToPeriodIndicatorVariantDetail: function(sSolutionId, sId, bWithoutHistory, sPeriodId) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.PERIOD_INDICATOR_VARIANT_DETAIL, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				periodIndicatorVariantID: sId
			}, bWithoutHistory);
		},

		/**
		 * navigate to an period indicator variant detail page. if A2A, PR or WR depends on the currently set mis solution id inside the router.
		 * @param  {string} sMISSolutionID id of the solution of the current context
		 * @param  {string} sID id of the period indicator variant text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodID period of the IV
		 */
		navToPeriodIndicatorVariantDetailInMISSolution: function(sMISSolutionID, sID, bWithoutHistory,
			sPeriodID) {
			var sRoute = null;
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				sRoute = constants.ROUTING_ROUTE_NAMES.A2A_PERIOD_INDICATOR_VARIANT_DETAIL;
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				sRoute = constants.ROUTING_ROUTE_NAMES.PR_PERIOD_INDICATOR_VARIANT_DETAIL;
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.WR) {
				sRoute = constants.ROUTING_ROUTE_NAMES.WR_PERIOD_INDICATOR_VARIANT_DETAIL;
			}

			this.navTo(sRoute, {
				periodId: sPeriodID,
				periodIndicatorVariantID: sID
			}, bWithoutHistory);
		},

		/**
		 * navigate to the weekly report screen in WR context
		 * @param  {string} sID id of the weekly report text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodID id of the period the
		 */
		navToWRWeeklyReport: function(sID, bWithoutHistory, sPeriodID) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.WR_WEEKLY_REPORT, {
				periodId: sPeriodID,
				weeklyReportId: sID
			}, bWithoutHistory);
		},

		/**
		 * navigate to the weekly report detail screen and set it into the "new wr" mode
		 */
		navToWRNewWeeklyReport: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.WR_NEW_WEEKLY_REPORT, {
				periodId: RoutingState.period(),
				orgUnitId: RoutingState.orgUnitID()
			});
		},

		/**
		 * navigate to weekly report detail create mode in CURRENT period.
		 * expects a reference to a single existing WR and gives this to the WRdetail controller
		 * for him to copy over the data.
		 * @param  {array} aTextObjectsToCopy array with objects with sTextObjectID and sPeriodID members
		 */
		navToCopyWeeklyReport: function(aTextObjectsToCopy) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.WR_NEW_WEEKLY_REPORT, {
				periodId: constants.PERIODS.CURRENT_ID,
				orgUnitId: RoutingState.orgUnitID(),
				query: {
					textObjectsToCopy: JSON.stringify(aTextObjectsToCopy),
					copySingleWR: true
				}
			});
		},

		/**
		 * navigate to weekly report detail create mode in the selected period.
		 * expects an array of references to existing weekly reports and gives them to the WRdetail controller
		 * for him to merge the data and prefill the screen.
		 * @param  {array} aTextObjectsToMerge array with objects with sTextObjectID and sPeriodID members
		 */
		navToMergeWeeklyReports: function(aTextObjectsToMerge) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.WR_NEW_WEEKLY_REPORT, {
				periodId: RoutingState.period(),
				orgUnitId: RoutingState.orgUnitID(),
				query: {
					textObjectsToMerge: JSON.stringify(aTextObjectsToMerge),
					mergeWRs: true
				}
			});
		},

		/**
		 * navigate to the risk detail screen and set it into the "new action" mode
		 * @param {string} sSolutionId id of the solution of current context
		 * @param {string} sPeriodId the period id to navigate to
		 * @param {string} sOrgUnitId the org unit id to navigate to
		 * @param {map} [mQuery] additional query options
		 */
		navToNewRisk: function(sSolutionId, sPeriodId, sOrgUnitId, mQuery) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.NEW_RISK, {
				solutionId: sSolutionId || RoutingState.solution(),
				periodId: sPeriodId || RoutingState.period(),
				orgUnitId: sOrgUnitId || RoutingState.orgUnitID(),
				query: mQuery
			});
		},

		/**
		 * navigate to the risk detail screen and set it into the "new action" mode
		 * @param {string} sSolutionId id of the solution of current context
		 * @param {string} sPeriodId the period id to navigate to
		 * @param {string} sOrgUnitId the org unit id to navigate to
		 * @param {map} [mQuery] additional query options
		 */
		navToNewTaskRisk: function(sSolutionId, sPeriodId, sOrgUnitId, mQuery) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.NEW_TRM, {
				solutionId: sSolutionId || RoutingState.solution(),
				periodId: sPeriodId || RoutingState.period(),
				orgUnitId: sOrgUnitId || RoutingState.orgUnitID(),
				query: mQuery
			});
		},

		/**
		 * navigate to the risk issue detail screen and set it into the "new action" mode
		 * @param {string} sSolutionId id of the solution of the current context
		 * @param {string} sPeriodId the period id to navigate to
		 * @param {string} sOrgUnitId the org unit id to navigate to
		 * @param {map} [mQuery] additional query options
		 */
		navToNewRiskIssue: function(sSolutionId, sPeriodId, sOrgUnitId, mQuery) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.NEW_RISK_ISSUE, {
				solutionId: sSolutionId || RoutingState.solution(),
				periodId: sPeriodId || RoutingState.period(),
				orgUnitId: sOrgUnitId || RoutingState.orgUnitID(),
				query: mQuery
			});
		},

		/**
		 * navigate to the action detail screen and set it into the "new action" mode
		 * @param {string} sSolutionId id of the solution of the current context
		 * @param {string} sPeriodId the period id to navigate to
		 * @param {string} sOrgUnitId the org unit id to navigate to
		 * @param {map} [mQuery] additional query options
		 */
		navToNewAction: function(sSolutionId, sPeriodId, sOrgUnitId, mQuery) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.NEW_ACTION, {
				solutionId: sSolutionId || RoutingState.solution(),
				periodId: sPeriodId || RoutingState.period(),
				orgUnitId: sOrgUnitId || RoutingState.orgUnitID(),
				query: mQuery
			});
		},


		/**
		 * navigate to the strategicObjective screen
		 * @param  {string} sSolutionId id of solution context
		 * @param  {string} sId id of the action text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodId id of the period the
		 */
		navToStrategicObjective: function(sSolutionId, sId, bWithoutHistory, sPeriodId) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.STRATEGIC_OBJECTIVE, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				strategicObjectiveId: sId
			}, bWithoutHistory);
		},

		/**
		 * navigate to the strategic objective detail screen and set it into the "new strategic objective" mode
		 * @param  {string} sSolutionId id of solution context
		 * @param {string} sPeriodId the period id to navigate to
		 * @param {string} sOrgUnitId the org unit id to navigate to
		 * @param {map} [mQuery] additional query options
		 */
		navToNewStrategicObjective: function(sSolutionId, sPeriodId, sOrgUnitId, mQuery) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.NEW_STRATEGIC_OBJECTIVE, {
				solutionId: sSolutionId || RoutingState.solution(),
				periodId: sPeriodId || RoutingState.period(),
				orgUnitId: sOrgUnitId || RoutingState.orgUnitID(),
				query: mQuery
			});
		},

		/**
		 * navigate to the indicatorVariantSetup screen
		 * @param  {string} sSolutionId id of solution context
		 * @param  {string} sId id of the action text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodId id of the period the
		 * @param  {boolean} bEdit Boolean for navigation to editMode directly
		 */
		navToIndicatorVariantSetup: function(sSolutionId, sId, bWithoutHistory, sPeriodId, bEdit) {
			// Only add editMode parameter if set to true
			const mQuery = {};
			if (bEdit) {
				mQuery["editMode"] = !!bEdit;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.INDICATOR_VARIANT_SETUP, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				indicatorVariantID: sId,
				query: mQuery
			}, bWithoutHistory);
		},

		/**
		 * navigate to the periodIndicatorVariantSetup screen in A2A context
		 * @param  {string} sSolutionId id of solution context
		 * @param  {string} sId id of the periodIndicatorVariant text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodId id of the period the
		 */
		navToPeriodIndicatorVariantSetup: function(sSolutionId, sId, bWithoutHistory, sPeriodId) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.PERIOD_INDICATOR_VARIANT_SETUP, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				periodIndicatorVariantID: sId
			}, bWithoutHistory);
		},

		/**
		 * navigate to the meeting screen
		 * @param  {string} sSolutionId id of solution context
		 * @param  {string} sId id of the meeting text object
		 * @param  {boolean} bWithoutHistory if true then do not add hash to history
		 * @param  {string} sPeriodId id of the period the
		 * @param  {boolean} bEdit Boolean for navigation to editMode directly
		 * @param  {object} sRiskMapSetting Setting from Risk 
		 */
		navToMeeting: function(sSolutionId, sId, bWithoutHistory, sPeriodId, bEdit, sRiskMapSetting) {
			// Only add editMode parameter if set to true
			const mQuery = {};
			if (bEdit) {
				mQuery["editMode"] = !!bEdit;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.MEETING, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				meetingId: sId,
				query: mQuery,
				riskMapSetting: sRiskMapSetting
			}, bWithoutHistory);
		},

		/**
		 * navigate to the meetings detail screen and set it into the "new action" mode
		 * @param {string} sSolutionId id of the solution of the current context
		 * @param {string} sPeriodId the period id to navigate to
		 * @param {string} sOrgUnitId the org unit id to navigate to
		 * @param {map} [mQuery] additional query options
		 */
		navToNewMeeting: function(sSolutionId, sPeriodId, sOrgUnitId) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.NEW_MEETING, {
				solutionId: sSolutionId || RoutingState.solution(),
				periodId: sPeriodId || RoutingState.period(),
				orgUnitId: sOrgUnitId || RoutingState.orgUnitID()
			});
		},



		///// Assurance

		navToActivity: function(sSolutionId, sId, bWithoutHistory, sPeriodId, bEdit) {
			// Only add editMode parameter if set to true
			const mQuery = {};
			if (bEdit) {
				mQuery["editMode"] = !!bEdit;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.ACTIVITY, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				activityId: sId,
				query: mQuery
			}, bWithoutHistory);
		},

		navToNewActivity: function(sSolutionId, sPeriodId, sOrgUnitId, mQuery) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.NEW_ACTIVITY, {
				solutionId: sSolutionId || RoutingState.solution(),
				periodId: sPeriodId || RoutingState.period(),
				orgUnitId: sOrgUnitId || RoutingState.orgUnitID(),
				query: mQuery
			});
		},

		navToFinding: function(sSolutionId, sId, bWithoutHistory, sPeriodId, bEdit) {
			// Only add editMode parameter if set to true
			const mQuery = {};
			if (bEdit) {
				mQuery["editMode"] = !!bEdit;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.FINDING, {
				solutionId: sSolutionId,
				periodId: sPeriodId,
				findingId: sId,
				query: mQuery
			}, bWithoutHistory);
		},
		navToNewFinding: function(sSolutionId, sPeriodId, sOrgUnitId) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.NEW_FINDING, {
				solutionId: sSolutionId || RoutingState.solution(),
				periodId: sPeriodId || RoutingState.period(),
				orgUnitId: sOrgUnitId || RoutingState.orgUnitID()
			});
		},

		navToExplorerActivity: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_ACTIVITIES);
		},
		navToExplorerFindings: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_FINDINGS);
		},




		navToReportDefinition: function(sID) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.REPORT_DEFINITION, {
				reportDefinitionId: sID
			});
		},

		navToReportTemplate: function(sID) {
			this.navTo(constants.ROUTING_ROUTE_NAMES.REPORT_TEMPLATE, {
				reportTemplateId: sID
			});
		},

		navToDefinitionsMain: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.DEFINITIONS_MAIN);
		},

		navToSetupReportTemplates: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.SETUP_REPORT_TEMPLATES);
		},

		/**
		 * Stay on the perspectives overview and start wizard
		 * @param {string} sOrgUnitId the org unit id to navigate to
		 * @param {map} [mQuery] additional query options
		 */
		navToNewIndicatorFromOverview: function(sSolutionId, sOrgUnitId) {
			const mQuery = {};
			mQuery.tab = "Overview";
			mQuery.subTab = "Perspectives";
			mQuery.newIndicator = true;

			this.navTo(constants.ROUTING_ROUTE_NAMES.A2A_MAIN, {
				solutionId: sSolutionId || RoutingState.solution(),
				periodId: RoutingState.period(),
				orgUnitId: sOrgUnitId || RoutingState.orgUnitID(),
				query: mQuery
			}, true);
		},

		/**
		 * Stay on the strategic pillars overview and start wizard
		 * @param {string} sOrgUnitId the org unit id to navigate to
		 * @param {map} [mQuery] additional query options
		 */
		navToNewIndicatorFromStrategicPillarOverview: function(sSolutionId, sOrgUnitId) {
			const mQuery = {};
			mQuery.tab = "Overview";
			mQuery.subTab = "StrategicPillars";
			mQuery.newIndicator = true;

			this.navTo(constants.ROUTING_ROUTE_NAMES.A2A_MAIN, {
				solutionId: sSolutionId || RoutingState.solution(),
				periodId: RoutingState.period(),
				orgUnitId: sOrgUnitId || RoutingState.orgUnitID(),
				query: mQuery
			}, true);
		},


		navToSetupIndicators: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.SETUP_INDICATORS);
		},

		navToSetupAccessRoles: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.SETUP_ACCESS_ROLES);
		},

		navToSetupAccessObjects: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.SETUP_ACCESS_OBJECTS);
		},

		navToSetupVariables: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.SETUP_VARIABLES);
		},

		navToExplorerAmbitionStatement: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_AMBITION_STATEMENT);
		},

		navToExplorerStrategicObjectives: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_STRATEGIC_OBJECTIVES);
		},

		navToExplorerActions: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_ACTIONS);
		},

		navToExplorerMeetings: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_MEETINGS);
		},

		navToExplorerTasks: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_TASKS);
		},

		navToExplorerRisks: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_RISKS);
		},

		navToExplorerRiskIssues: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_RISK_ISSUES);
		},

		navToExplorerIndicators: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_INDICATORS);
		},

		navToExplorerActivities: function() {
			this.navTo(constants.ROUTING_ROUTE_NAMES.EXPLORER_ACTIVITIES);
		},

		navToMyArea: function() {
			const mRoutingState = RoutingState.processStart(
				constants.ROUTING_ROUTE_NAMES.MY_AREA,
				constants.ROUTING_ROUTE_NAMES.MY_AREA,
				null,
				null,
				null
			);
			this.navTo(mRoutingState.routeName, mRoutingState.options);
		},

		/**
		 * Routing when no # present
		 *  for first time when link is opened
		 */
		navToHome: function() {

			const mRoutingState = RoutingState.process(constants.ROUTING_ROUTE_NAMES.A2A_MAIN, {});
			mRoutingState.options.query = {
				tab: constants.ROUTING_ROUTE_NAMES.HOME
			};
			this.navTo(constants.ROUTING_ROUTE_NAMES.A2A_MAIN, mRoutingState.options, true);
		},

		/**
		 * navigate to MyArea with the possibility to open a specific tab
		 * @param  {string} sTabKey key of the tab that should be selected. see MyAreaController for possible values.
		 * @param {string} sSubtabKey key of the sub-tab that should be selected. see A2AMainController for possible values.
		 */
		navToMyAreaTab: function(sTabKey, sSubtabKey) {
			const mQuery = {
				tab: sTabKey
			};
			if (sSubtabKey) {
				mQuery["subTab"] = sSubtabKey;
			}

			this.navTo(constants.ROUTING_ROUTE_NAMES.MY_AREA, {
				query: mQuery
			}, true);
		},

		/*
			directly show the "notFound" page in the content area. No history entry.
			*/
		showNotFoundPage: function(sMessage) {
			this.getTargets().display("notFound", {
				message: {
					message: sMessage
				}
			});
		},

		showNotAuthorizedPage: function(vMessage) {
			var sMessage = vMessage;
			if (vMessage && vMessage.responseText) {
				// Response Object
				try {
					sMessage = JSON.parse(vMessage.responseText).error.message.value;
				} catch (e) {
					// ignore
				}
			}

			this.navTo(
				constants.ROUTING_ROUTE_NAMES.ERROR_NOT_AUTHORIZED, {
					message: sMessage
				}
			);
		}

	});

	MISRouter.getInstance = function() {
		return MISRouter._instance;
	};

	/**
	 * Names of the navigation events the MISRouter offers.
	 * Can be used to attach event handlers.
	 */
	MISRouter.EVENT_NAMES = {
		NAVIGATED_TO_MY_AREA: "navigatedToMyArea",

		NAVIGATED_TO_A2A: "navigatedToA2A",
		NAVIGATED_TO_A2A_MAIN: "navigatedToA2AMain",

		NAVIGATED_TO_ACTION: "navigatedToAction",
		NAVIGATED_TO_NEW_ACTION: "navigatedToNewAction",

		NAVIGATED_TO_RISK: "navigatedToRisk",
		NAVIGATED_TO_NEW_RISK: "navigatedToNewRisk",
		NAVIGATED_TO_RISK_ISSUE: "navigatedToRiskIssue",
		NAVIGATED_TO_NEW_RISK_ISSUE: "navigatedToNewRiskIssue",

		NAVIGATED_TO_TRM: "navigatedToTRM",
		NAVIGATED_TO_NEW_TRM: "navigatedToNewTRM",

		NAVIGATED_TO_ACTIVITY: "navigatedToActivity",
		NAVIGATED_TO_NEW_ACTIVITY: "navigatedToNewActivity",

		NAVIGATED_TO_FINDING: "navigatedToFinding",
		NAVIGATED_TO_NEW_FINDING: "navigatedToNewFinding",

		NAVIGATED_TO_STRATEGIC_OBJECTIVE: "navigatedToStrategicObjective",
		NAVIGATED_TO_NEW_STRATEGIC_OBJECTIVE: "navigatedToNewStrategicObjective",

		NAVIGATED_TO_INDICATOR_VARIANT_SETUP: "navigatedToIndicatorVariantSetup",
		NAVIGATED_TO_NEW_INDICATOR_VARIANT_SETUP: "navigatedToNewIndicatorVariantSetup",
		NAVIGATED_TO_PERIOD_INDICATOR_VARIANT_SETUP: "navigatedToPeriodIndicatorVariantSetup",

		NAVIGATED_TO_INDICATOR_VARIANT_DETAIL: "navigatedToIndicatorVariantDetail",
		NAVIGATED_TO_PERIOD_INDICATOR_VARIANT_DETAIL: "navigatedToPeriodIndicatorVariantDetail",

		NAVIGATED_TO_WR: "navigatedToWR",
		NAVIGATED_TO_WR_MAIN: "navigatedToWRMain",

		NAVIGATED_TO_WEEKLY_REPORT: "navigatedToWeeklyReport",
		NAVIGATED_TO_NEW_WEEKLY_REPORT: "navigatedToNewWeeklyReport",

		NAVIGATED_TO_PR: "navigatedToPR",
		NAVIGATED_TO_PR_MAIN: "navigatedToPRMain",

		NAVIGATED_TO_DEFINITIONS: "navigatedToDefinitions",
		NAVIGATED_TO_REPORTDEFINITION: "navigatedToReportDefinition",
		NAVIGATED_TO_REPORTTEMPLATE: "navigatedToReportTemplate",

		NAVIGATED_TO_SETUP: "navigatedToSetup",

		NAVIGATED_TO_SETUP_INDICATORS: "navigatedToSetupIndicators",

		NAVIGATED_TO_SETUP_REPORT_TEMPLATES: "navigatedToSetupReportTemplates",

		NAVIGATED_TO_SETUP_VARIABLES: "navigatedToSetupVariables",

		NAVIGATED_TO_SETUP_ACCESS_ROLES: "navigatedToSetupAccessRoles",
		NAVIGATED_TO_SETUP_ACCESS_OBJECTS: "navigatedToSetupAccessObjects",

		NAVIGATED_TO_EXPLORER: "navigatedToExplorer",

		NAVIGATED_TO_EXPLORER_INDICATORS: "navigatedToExplorerIndicators",
		NAVIGATED_TO_EXPLORER_AMBITION_STATEMENTS: "navigatedToExplorerAmbitionsStatements",
		NAVIGATED_TO_EXPLORER_STRATEGIC_OBJECTIVES: "navigatedToExplorerStrategicObjectives",
		NAVIGATED_TO_EXPLORER_ACTIONS: "navigatedToExplorerActions",
		NAVIGATED_TO_EXPLORER_MEETINGS: "navigatedToExplorerMeetings",
		NAVIGATED_TO_EXPLORER_TASKS: "navigatedToExplorerTasks",
		NAVIGATED_TO_EXPLORER_RISKS: "navigatedToExplorerRisks",
		NAVIGATED_TO_EXPLORER_RISKISSUES: "navigatedToExplorerRiskIssues",
		NAVIGATED_TO_EXPLORER_TASKRISKS: "navigatedToExplorerTaskRisks",
		NAVIGATED_TO_EXPLORER_ACTIVITIES: "navigatedToExplorerActivities",
		NAVIGATED_TO_EXPLORER_FINDINGS: "navigatedToExplorerFindings",
		NAVIGATED_TO_EXPLORER_ASSURANCEACTIONS: "navigatedToExplorerAssuranceActions",

		NAVIGATED_TO_MEETING: "navigatedToMeeting",
		NAVIGATED_TO_NEW_MEETING: "navigatedToNewMeeting",

		NAVIGATION_DATA_AVAILABLE: "navigationDataVailable",
		PERIOD_AVAILABLE: "periodAvailable",

		NAVIGATED_TO_ERROR_NOTAUTHORIZED: "navigatedToNotAuthorized",
		NAVIGATED_TO_ERROR_NOTFOUND: "navigatedToNotFound"

	};

	return MISRouter;

});