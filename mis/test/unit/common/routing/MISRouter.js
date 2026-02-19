sap.ui.define([
	"mis/common/routing/MISRouter",
	"mis/common/routing/RoutingState",
	"sap/ui/base/ManagedObject",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(MISRouter, RoutingState, ManagedObject) {
	"use strict";

	QUnit.module("MISRouter", {

		beforeEach: function() {

			//TODO read the manifest.json here and extract the information
			let oRoutingConfig = {
				"routerClass": "mis.common.routing.MISRouter",
				"viewType": "XML",
				"viewPath": "mis.features",
				"controlId": "app",
				"controlAggregation": "pages",
				"bypassed": {
					"target": [
						"notFound"
					]
				},
				"async": true
			};

			let aRoutes = [{
				"pattern": "",
				"name": "emptyStart",
				"target": []
			}, {
				"pattern": "{solutionId}/newrisk/{orgUnitId}/{periodId}/:?query:",
				"name": "newRisk",
				"target": [
					"riskDetail"
				]
			}, {
				"pattern": "{solutionId}/risk/{riskId}/:periodId:",
				"name": "risk",
				"target": [
					"riskDetail"
				]
			}, {
				"pattern": "WR/newweeklyreport/{orgUnitId}/{periodId}/:?query:",
				"name": "wrNewWeeklyReport",
				"target": [
					"weeklyReportDetail"
				]
			}, {
				"pattern": "WR/weeklyreport/{weeklyReportId}/:periodId:",
				"name": "wrWeeklyReport",
				"target": [
					"weeklyReportDetail"
				]
			}, {
				"pattern": "{solutionId}/newriskissue/{orgUnitId}/{periodId}",
				"name": "newRiskIssue",
				"target": [
					"riskIssueDetail"
				]
			}, {
				"pattern": "{solutionId}/riskissue/{riskIssueId}/:periodId:",
				"name": "riskIssue",
				"target": [
					"riskIssueDetail"
				]
			}, {
				"pattern": "{solutionId}/newaction/{orgUnitId}/{periodId}",
				"name": "newAction",
				"target": [
					"actionDetail"
				]
			}, {
				"pattern": "{solutionId}/action/{actionID}/:periodId:",
				"name": "action",
				"target": [
					"actionDetail"
				]
			}, {
				"pattern": "{solutionId}/newmeeting/{orgUnitId}/{periodId}/:?query:",
				"name": "newMeeting",
				"target": [
					"meetingDetail"
				]
			}, {
				"pattern": "{solutionId}/meeting/{meetingId}/:periodId::?query:",
				"name": "meeting",
				"target": [
					"meetingDetail"
				]
			}, {
				"pattern": "{solutionId}/newstrategicObjective/{orgUnitId}/{periodId}",
				"name": "newStrategicObjective",
				"target": [
					"strategicObjectiveDetail"
				]
			}, {
				"pattern": "{solutionId}/strategicObjective/{strategicObjectiveID}/:periodId:",
				"name": "strategicObjective",
				"target": [
					"strategicObjectiveDetail"
				]
			}, {
				"pattern": "{solutionId}/newIndicatorVariantSetup/{orgUnitId}/{periodId}/:?query:",
				"name": "newIndicatorVariantSetup",
				"target": [
					"indicatorVariantSetup"
				]
			}, {
				"pattern": "{solutionId}/indicatorVariantSetup/{indicatorVariantID}/:periodId:",
				"name": "indicatorVariantSetup",
				"target": [
					"indicatorVariantSetup"
				]
			}, {
				"pattern": "{solutionId}/periodIndicatorVariantSetup/{periodIndicatorVariantID}/:periodId:",
				"name": "periodIndicatorVariantSetup",
				"target": [
					"periodIndicatorVariantSetup"
				]
			}, {
				"pattern": "{solutionId}/indicatorVariantDetail/{indicatorVariantID}/:periodId:",
				"name": "indicatorVariantDetail",
				"target": [
					"indicatorVariantDetail"
				]
			}, {
				"pattern": "{solutionId}/periodIndicatorVariantDetail/{periodIndicatorVariantID}/:periodId:",
				"name": "periodIndicatorVariantDetail",
				"target": [
					"periodIndicatorVariantDetail"
				]
			}, {
				"pattern": "A2A/:orgUnitId:/:periodId:/:?query:",
				"name": "a2aMain",
				"target": [
					"a2aMain"
				]
			}, {
				"pattern": "WR/:orgUnitId:/:periodId:/:?query:",
				"name": "wrMain",
				"target": [
					"wrMain"
				]
			}, {
				"pattern": "PR/:orgUnitId:/:periodId:/:?query:",
				"name": "prMain",
				"target": [
					"prMain"
				]
			}, {
				"pattern": "Definitions",
				"name": "definitionsMain",
				"target": [
					"definitionsMain"
				]
			}, {
				"pattern": "ReportDefinition/{reportDefinitionId}",
				"name": "reportDefinition",
				"target": [
					"reportDefinition"
				]
			}, {
				"pattern": "ReportTemplate/{reportTemplateId}",
				"name": "reportTemplate",
				"target": [
					"reportTemplate"
				]
			}, {
				"pattern": "Setup/ReportTemplates",
				"name": "setupReportTemplates",
				"target": [
					"setupReportTemplates"
				]
			}, {
				"pattern": "Setup/IndicatorsAndMonitoringReports",
				"name": "setupIndicators",
				"target": [
					"setupIndicators"
				]
			}, {
				"pattern": "Setup/AccessObjects",
				"name": "setupAccessObjects",
				"target": [
					"setupAccessObjects"
				]
			}, {
				"pattern": "Setup/AccessRoles",
				"name": "setupAccessRoles",
				"target": [
					"setupAccessRoles"
				]
			}, {
				"pattern": "Setup/ReportVariables",
				"name": "setupVariables",
				"target": [
					"setupVariables"
				]
			}, {
				"pattern": "Explorer/AmbitionStatement",
				"name": "explorerAmbitionStatement",
				"target": [
					"explorerAmbitionStatement"
				]
			}, {
				"pattern": "Explorer/StrategicObjectives",
				"name": "explorerStrategicObjectives",
				"target": [
					"explorerStrategicObjectives"
				]
			}, {
				"pattern": "Explorer/Actions",
				"name": "explorerActions",
				"target": [
					"explorerActions"
				]
			}, {
				"pattern": "Explorer/Meetings/:?query:",
				"name": "explorerMeetings",
				"target": [
					"explorerMeetings"
				]
			}, {
				"pattern": "Explorer/Tasks",
				"name": "explorerTasks",
				"target": [
					"explorerTasks"
				]
			}, {
				"pattern": "Explorer/Risks",
				"name": "explorerRisks",
				"target": [
					"explorerRisks"
				]
			}, {
				"pattern": "Explorer/RiskIssues",
				"name": "explorerRiskIssues",
				"target": [
					"explorerRiskIssues"
				]
			}, {
				"pattern": "Explorer/IndicatorsAndMonitoringReports",
				"name": "explorerIndicators",
				"target": [
					"explorerIndicators"
				]
			}, {
				"pattern": "Explorer/AssuranceActions",
				"name": "explorerAssuranceActions",
				"target": [
					"explorerAssuranceActions"
				]
			}, {
				"pattern": "MyArea/:?query:",
				"name": "myArea",
				"target": [
					"myArea"
				]
			}, {
				"pattern": "{solutionId}/activity/{activityId}/:periodId::?query:",
				"name": "activity",
				"target": [
					"activityDetail"
				]
			}, {
				"pattern": "{solutionId}/newactivity/{orgUnitId}/{periodId}/:?query:",
				"name": "newActivity",
				"target": [
					"activityDetail"
				]
			}, {
				"pattern": "Explorer/Activity/:?query:",
				"name": "explorerActivities",
				"target": [
					"explorerActivities"
				]
			}, {
				"pattern": "{solutionId}/finding/{findingId}/:periodId::?query:",
				"name": "finding",
				"target": [
					"findingDetail"
				]
			}, {
				"pattern": "{solutionId}/newfinding/{orgUnitId}/{periodId}/:?query:",
				"name": "newFinding",
				"target": [
					"findingDetail"
				]
			}, {
				"pattern": "Explorer/Finding/:?query:",
				"name": "explorerFindings",
				"target": [
					"explorerFindings"
				]
			}, {
				"pattern": "Products/{objectId}",
				"name": "object",
				"target": [
					"object"
				]
			}, {
				"pattern": "errorNotAuthorized",
				"name": "errorNotAuthorized",
				"target": [
					"notAuthorized"
				]
			}, {
				"pattern": "errorNotFound",
				"name": "errorNotFound",
				"target": [
					"notFound"
				]
			}];

			let oTargets = {
				"weeklyReportDetail": {
					"viewName": "weeklyReports.WeeklyReportDetail"
				},
				"riskDetail": {
					"viewName": "risk.RiskDetail"
				},
				"riskIssueDetail": {
					"viewName": "riskIssue.RiskIssueDetail"
				},
				"actionDetail": {
					"viewName": "action.ActionDetail"
				},
				"meetingDetail": {
					"viewName": "meeting.MeetingDetail"
				},
				"strategicObjectiveDetail": {
					"viewName": "strategicObjective.StrategicObjectiveDetail"
				},
				"indicatorVariantSetup": {
					"viewName": "indicatorVariant.IndicatorVariantSetup"
				},
				"periodIndicatorVariantSetup": {
					"viewName": "indicatorVariant.PeriodIndicatorVariantSetup"
				},
				"a2aMain": {
					"viewName": "a2a.main.A2AMain"
				},
				"wrMain": {
					"viewName": "weeklyReports.WeeklyReportsMain"
				},
				"prMain": {
					"viewName": "partnerReports.PartnerReportsMain"
				},
				"definitionsMain": {
					"viewName": "definitions.DefinitionsMain"
				},
				"reportDefinition": {
					"viewName": "reportDefinition.ReportDefinitionDetail"
				},
				"reportTemplate": {
					"viewName": "reportTemplate.ReportTemplateDetail"
				},
				"setupReportTemplates": {
					"viewName": "setup.main.ReportTemplates"
				},
				"setupIndicators": {
					"viewName": "setup.main.Indicators"
				},
				"setupAccessRoles": {
					"viewName": "setup.main.AccessRoles"
				},
				"setupAccessObjects": {
					"viewName": "setup.main.AccessObjects"
				},
				"setupVariables": {
					"viewName": "setup.main.Variables"
				},
				"explorerAmbitionStatement": {
					"viewName": "explorer.main.AmbitionStatement"
				},
				"explorerStrategicObjectives": {
					"viewName": "explorer.main.StrategicObjectives"
				},
				"explorerActions": {
					"viewName": "explorer.main.Actions"
				},
				"explorerMeetings": {
					"viewName": "explorer.main.Meetings"
				},
				"explorerTasks": {
					"viewName": "explorer.main.Tasks"
				},
				"explorerRisks": {
					"viewName": "explorer.main.Risks"
				},
				"explorerRiskIssues": {
					"viewName": "explorer.main.RiskIssues"
				},
				"explorerIndicators": {
					"viewName": "explorer.main.Indicators"
				},
				"explorerAssuranceActions": {
					"viewName": "explorer.main.AssuranceActions"
				},
				"myArea": {
					"viewName": "myArea.MyArea"
				},
				"worklist": {
					"viewName": "Worklist",
					"viewId": "worklist"
				},
				"object": {
					"viewName": "Object",
					"viewId": "object"
				},
				"objectNotFound": {
					"viewName": "ObjectNotFound",
					"viewId": "objectNotFound"
				},
				"notFound": {
					"viewName": "errorPages.NotFound",
					"viewId": "notFound"
				},
				"notAuthorized": {
					"viewName": "errorPages.NotAuthorized",
					"viewId": "notAuthorized"
				}
			};

			const oContext = {
				isA: function() {
					return true;
				},
				runAsOwner: function(fn) {
					return fn();
				}
			};

			this._oRouter = MISRouter.getInstance();
			if (!this._oRouter) {
				this._oRouter = new MISRouter(aRoutes, oRoutingConfig, oContext, oTargets);
				this._oRouter.initialize();
			}
		},

		afterEach: function() {
			this._oRouter = null;
		}
	});

	QUnit.test("Should get instance", function(assert) {
		// Assert
		assert.ok(this._oRouter,
			"Instance was created");
	});

	QUnit.test("Should construct href url for A2A", function(assert) {
		let sPeriod = "myPeriod",
			sMyOrgUnit = "myOrgUnit",
			sExpectedPath = "#/A2A/" + sMyOrgUnit + "/" + sPeriod;

		// Act
		this._oRouter.setPeriod(sPeriod);
		let sPath = this._oRouter.urlForA2AOrgUnit(sMyOrgUnit);

		// Assert
		assert.strictEqual(sPath, sExpectedPath,
			"correct path was constructed");
	});


	QUnit.test("Should set arguments from mis solution nav event correctly", function(assert) {
		let sMySolution = "A2A";
		let sMyStartupOrgUnit = "1234";

		let oEventArgs = {
			arguments: {
				periodId: "myPeriod",
				orgUnitId: "myOrgUnit"
			}
		};

		// Act
		this._oRouter._setMisSolutionArgs(sMySolution, sMyStartupOrgUnit, oEventArgs);

		// Assert
		assert.strictEqual(RoutingState.solution(), sMySolution, "solution set correctly");
		assert.strictEqual(RoutingState.period(), oEventArgs.arguments.periodId, "period set correctly");
		assert.strictEqual(RoutingState.orgUnitID(), oEventArgs.arguments.orgUnitId, "orgUnitId set correctly");
	});

	QUnit.test("Should get Href for A2A start org unitId", function(assert) {
		let sMyOrgUnit = "myOrgUnit",
			sExpectedPath = "#/A2A/" + sMyOrgUnit + "/CURRENT";

		RoutingState.solution("A2A");
		RoutingState.defaultOrgUnitID(sMyOrgUnit);

		// Act
		let sPath = this._oRouter.getHrefForA2AStartOrgUnit();

		// Assert
		assert.strictEqual(sPath, sExpectedPath, "correct path was constructed");
	});

});