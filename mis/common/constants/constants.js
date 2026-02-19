sap.ui.define([], function() {
	"use strict";

	const CONSTANTS = {

		ASSURANCE_REPORTS_ACTIVITY_TYPES: {
			INTERNAL_AUDIT: "1",
			EXTERNAL_AUDIT: "2",
			ALL_EXCEPT_SELF_ASSESSMENT: "3",
			ALL: "4",
			INTERNAL_LIVE_AUDIT: "5"
		},

		ASSURANCE_REPORTS_CHART_TYPES: {
			OPEN_FINDING: "OP",
			RED_FINDING: "RF",
			OVERDUE_ACTION_INTERNAL: "OAI",
			OVERDUE_ACTION_EXTERNAL: "OAE",
			OPEN_FINDING_VERF_GRAPH: "OFVG",
			FINDING_WITHOUT_ACTION_EXTERNAL: "FWAIA",
			FINDING_WITHOUT_ACTION_INTERNAL: "FWAEA",
			NEW_FINDINGS: "NF",
			CLOSED_FINDINGS: "CF",
			OPEN_FINDING_INTERNAL_AUDIT: "OFIA",
			OPEN_FINDING_EXTERNAL_AUDIT: "OFEA",
			OVERDUE_ACTION_INTERNAL_AUDIT: "OAIA",
			OVERDUE_ACTION_EXTERNAL_AUDIT: "OAEA",
			OVERDUE_ACTION_CLASSIFICATION_INTERNAL: "OACI",
			OVERDUE_ACTION_CLASSIFICATION_EXTERNAL: "OACE",
			ASSURANCE_ACTIVITY_STATUS: "AAS",
			OVERDUE_RED_YELLOW_GREEN_FINDINGS: "ORYGF",
			OVERDUE_ACTION_FINDINGS_INTERNAL: "OAFI",
			OVERDUE_ACTION_FINDINGS_EXTERNAL: "OAFE",
			OPEN_ACTIONS_FROM_FINDINGS: "OAFF",
			CLOSED_ACTIONS_FROM_FINDINGS: "CAFF"
		},

		ASSURANCE_LIVE_REPORTS_TILE_TYPES: {
			FINDINGS_WITHOUT_ACTION_INTERNAL: "FWAIA",
			FINDINGS_WITHOUT_ACTION_EXTERNAL: "FWAEA",
			NEW_FINDINGS: "NEWFI",
			OVERDUE_ACTION_FINDINGS_INTERNAL: "AODIA",
			OVERDUE_ACTION_FINDINGS_EXTERNAL: "AODEA",
			OPEN_ACTIONS_FINDINGS: "AOPEN",
			ASSURANCE_ACTIVITY_TOTAL_COUNT: "ASACT",
			ASSURANCE_FINDING_TOTAL_COUNT: "FIALL",
			ASSURANCE_ACTION_TOTAL_COUNT: "ACALL",
			OPEN_FINDING: "OP",
			CLOSED_FINDINGS: "CF",
			CLOSED_ACTIONS_FROM_FINDINGS: "CAFF",
			ASSURANCE_ACTIVITY_AND_FINDING_CLOSURE: "ASRLC"
		},

		GENERAL: {
			END_OF_TIME: new Date(9999, 11, 31,
				12), // Some date so far in the future it should not be a problem during the life-time of this product...
			NO_SHARED_ORGID: "00000000"
		},


		//constants for period handling
		PERIODS: {
			REPORT_ID: "REPORT", // The newly implemented report period, which used to be CURRENT. CURRENT now points to the actual current month which used to be included in FUTURE.
			CURRENT_ID: "CURRENT", //the id a period will have when it is marked as the current period
			FUTURE_ID: "FUTURE" //the id a period will have when it is marked as the future period
		},


		// The following route names (as defined in the target list in manifest.json) are enabled
		// for mobile, which means there is a special view for mobile available that
		// has the same name as the original view but with "-mobile".
		// Example: "ActionDetail.view.xml" and "ActionDetail-mobile.view.xml"
		ROUTING_MOBILE_TARGET_NAMES: [
			"actionDetail"
		],

		CHART_TYPES: {
			MYACTION: "MYACTION",
			MYASSURACTION: "MYASSURACTION",
			MYRISK: "MYRISK",
			MYRISKISSUE: "MYRISKISSUE",
			MYTASK: "MYTASK"
		},

		CHART_SELECTION_MODE: {
			SINGLE: "SINGLE",
			NONE: "NONE"
		},

		RISK_TRENDS: {
			MISSING: "Missing",
			NEUTRAL: "Neutral",
			BETTER: "Better",
			WORSE: "Worse"
		},

		//name of routes used by the MISRouter (corresponds with routes in manifest.json)
		ROUTING_ROUTE_NAMES: {
			EMPTY_START: "emptyStart",

			CHART_VIEW: "Dashboard",

			A2A_FULL_DASHBOARD: "Full",

			A2A_ATTENTION_DASHBOARD: "Attention",

			PERSPECTIVE: "Perspectives",

			STRATEGIC_PILLAR: "StrategicPillars",

			RISK: "risk",
			NEW_RISK: "newRisk",

			TRM: "trmRisk",
			NEW_TRM: "newTrmRisk",

			RISK_ISSUE: "riskIssue",
			NEW_RISK_ISSUE: "newRiskIssue",

			ACTION: "action",
			NEW_ACTION: "newAction",

			MEETING: "meeting",
			NEW_MEETING: "newMeeting",

			ACTIVITY: "activity",
			NEW_ACTIVITY: "newActivity",

			FINDING: "finding",
			NEW_FINDING: "newFinding",

			STRATEGIC_OBJECTIVE: "strategicObjective",
			NEW_STRATEGIC_OBJECTIVE: "newStrategicObjective",

			INDICATOR_VARIANT_SETUP: "indicatorVariantSetup",
			PERIOD_INDICATOR_VARIANT_SETUP: "periodIndicatorVariantSetup",
			NEW_INDICATOR_VARIANT_SETUP: "newIndicatorVariantSetup",

			INDICATOR_VARIANT_DETAIL: "indicatorVariantDetail",
			PERIOD_INDICATOR_VARIANT_DETAIL: "periodIndicatorVariantDetail",


			A2A_MAIN: "a2aMain",
			PR_MAIN: "prMain",
			WR_MAIN: "wrMain",

			HOME: "Home",

			DEFINITIONS_MAIN: "definitionsMain",
			REPORT_DEFINITION: "reportDefinition",
			REPORT_TEMPLATE: "reportTemplate",

			SETUP_REPORT_TEMPLATES: "setupReportTemplates",
			SETUP_INDICATORS: "setupIndicators",
			SETUP_ACCESS_ROLES: "setupAccessRoles",
			SETUP_ACCESS_OBJECTS: "setupAccessObjects",
			SETUP_VARIABLES: "setupVariables",

			EXPLORER_AMBITION_STATEMENT: "explorerAmbitionStatement",
			EXPLORER_STRATEGIC_OBJECTIVES: "explorerStrategicObjectives",
			EXPLORER_ACTIONS: "explorerActions",
			EXPLORER_MEETINGS: "explorerMeetings",
			EXPLORER_TASKS: "explorerTasks",
			EXPLORER_RISKS: "explorerRisks",
			EXPLORER_RISK_ISSUES: "explorerRiskIssues",
			EXPLORER_TASKRISKS: "explorerTaskRisks",

			EXPLORER_INDICATORS: "explorerIndicators",
			EXPLORER_ACTIVITIES: "explorerActivities",
			EXPLORER_FINDINGS: "explorerFindings",
			EXPLORER_ASSURANCEACTIONS: "explorerAssuranceActions",

			MY_AREA: "myArea",
			MY_AREA_DASHBOARD: "Dashboard",
			MY_AREA_PERSONALIZED_DASHBOARD: "LiveDashboard",
			MY_AREA_ACTION: "Actions",
			MY_AREA_APPROVAL: "Approvals",
			MY_AREA_RISK: "Risks",
			MY_AREA_RISKISSUE: "RiskIssues",
			MY_AREA_TASK_RISK: "TaskRisks",
			MY_AREA_ASSURANCE: "Assurance",
			MY_AREA_ACTIVITY: "Activities",
			MY_AREA_ACTIVITY_SINGLE: "Activity",
			MY_AREA_TASK_SINGLE: "Tasks",
			MY_AREA_FINDING: "Findings",
			MY_AREA_FINDING_SINGLE: "Finding",
			MY_AREA_MEETING: "Meetings",
			MY_AREA_LINK: "Links",
			MY_AREA_ACCESS: "Access",
			MY_AREA_ACCESSROLE: "AccessRoles",
			MY_AREA_ACCESSOBJECT: "AccessObjects",
			MY_AREA_ASSURANCEACTIONS: "AssuranceActions",
			MY_AREA_ASSURANCEACTIVITY: "MYASSURACTIVITY",

			WR_WEEKLY_REPORT: "wrWeeklyReport",
			WR_NEW_WEEKLY_REPORT: "wrNewWeeklyReport",

			ERROR_NOT_AUTHORIZED: "errorNotAuthorized",
			ERROR_NOT_FOUND: "errorNotFound"
		},


		// constants for MIS solution IDs used in OData Service
		MIS_SOLUTIONS: {
			A2A: "A2A",
			PR: "PR",
			WR: "WR"
		},

		// constants for mapping MIS solution IDs and descriptions
		MIS_SOLUTIONS_DESCRIPTIONS: {
			"A2A": "Ambition to Action",
			"PR": "Partner Reports",
			"WR": "Weekly Reports"
		},

		// constants for identifying text objects used in OData Service like "PrintHtmlRequest"
		TEXT_OBJECT_TYPES: {
			ACTION: "A",
			STRATEGIC_OBJECTIVE: "SO",
			RISK: "R",
			RISKISSUE: "RI",
			TRMRISK: "TR",
			RISKRESPONSEMATRIX: "RRM",
			WEEKLYREPORT: "WR",
			COMMENT: "C",
			MEETING: "ME",
			INDICATOR: "IV",
			PERIOD_INDICATOR: "PV",
			REPORT_DEFINITION: "RD",
			CHART: "CH", // Pseudo-Type for use in the Linking Wizard
			REPORT_TEMPLATE: "RT",
			ACTIVITY: "AC",
			FINDING: "FI",
			LISTS: "LI", // Pseudo-Type for use in the Linking Wizard
			ASSURANCE_OBJECT: "AS", // Pseudo-Type for use in the Linking Wizard and export a2a
			CHART_VIEW: "CV",
			TASK: "T",
			ASSURANCE_FOR_CLOSURE: "AsC",
			ASSURANCE_HISTORICAL_CHARTS: "AHC",
			ASSURANCE_LIVE_REPORTS: "ALR",
			LIVE_RISK_REPORT: "LRR"

		},

		// constants for identifying in which context an entityset for a textObject is used.
		// set no originArea when using the entitysets in A2A, PR, or WR context.
		ORIGIN_AREAS: {
			MYAREA: "MYAREA", //the entityset is used inside the my area
			ADMIN: "ADMIN", //the entityset is used in an admin table (where we use the filterbar)
			A2ACHART: "A2ACHART", //the entityset is used inside the chart view of A2A.
			A2A: "A2A",
			EXPORT: "EXPORT",
			ACTION_LIVE_REPORTS: "ActionLive" //the entity set is used in the Action live reports page
		},

		RISK_LIVE_REPORT_CHART_TYPES: {
			RISK_STATUS: "RS",
			RISK_ISSUES_TREND: "RIT",
			RISK_ISSUES_STATUS: "RIS"
		},

		//Constant for action copy field
		ACTION_COMPLETION_RATE: {
			COPY_DEFAULT: "000",
			COPY_OUTCOME: "1",
			COPY_PRIORITY: "5"
		},
		// constants for the different status codes of an action
		ACTION_STATUS: {
			DRAFT: "1",
			STARTED: "2",
			CLOSED: "3",
			CANCELED: "4"
		},

		ACTION_TASK_BUTTON: {
			ALL: "A",
			ACTIONS: "AC",
			TASKS: "T"
		},

		//constants for different chart types in Actions live reports
		ACTION_REPORT_CHART_TYPES: {
			ACTION_DUE_DATE: "ADD",
			ACTION_STATUS: "ASTA",
			ACTION_OUTCOME: "AOUT",
			ACTION_CR: "ACOM",
			ACTION_PRIORITY: "APRI",
		},

		// constants for the different status codes of a report definition
		REPORT_DEFINITION_STATUS: {
			DRAFT: "DR",
			TO_BE_APPROVED: "TA",
			REJECTED: "RJ",
			ACTIVE: "AT",
			RETIRED: "RT"
		},

		// constants for the different Display short names of report technologies
		REPORT_TECHNOLOGY: {
			WAD: "WAD",
			DS: "LD",
			SAC: "SAC"
		},

		// constants for the Report Technology IDs
		REPORT_TECHNOLOGY_ID: {
			DS: "DS",
			SCA: "SAC"
		},

		// constants for the different Report Types in IndicatorVariantSet: KPI or Monitoring Report
		REPORT_TYPES: {
			KPI: "1",
			MONITORING_REPORT: "2"
		},
		REPORT_TYPES_DESCRIPTIONS: {
			1: "KPI",
			2: "MR"
		},
		REPORT_TYPES_LONG_DESCRIPTIONS: {
			1: "Key Performance Indicator",
			2: "Monitoring Report"
		},

		// constants for Generating Methods re Indicators
		GENERATING_METHODS: {
			MANUAL: "1",
			AUTOMATIC: "2",
			EXTERNAL: "3"
		},

		// constants for publishing mode
		PUBLISHING_MODE: {
			LIVE: "1",
			PUBLISH: "2"
		},
		// constants for publishing status
		PUBLISHING_STATUS: {
			PUBLISHED: "1",
			NOTPUBLISHED: "2"
		},
		// constants for indicator Toggle Button
		SELECTED_KEY_INDICATOR: {
			ALL: "A",
			LIVE: "L",
			PUBLISH: "P",
			NONPUB: "NP",
			PERF: "PI",
			MANUAL: "M"
		},

		// constants for Outcome & Trend Settings
		OUTCOME_TRENDS_SETTINGS: {
			AUTOMATIC: "1",
			MANUAL: "2",
			NONE: "3"
		},
		GENERATING_METHODS_DESCRIPTIONS: {
			1: "Manual",
			2: "Automatic",
			3: "External Reference"
		},
		PIV_DIALOG: {
			OUTCOME_AND_TREND: "OaT",
			MANUAL_PUBLISHING: "MP"
		},
		PUBLISH_MIME_TYPES: {
			JPG: "image/jpeg",
			PNG: "image/png",
			XPNG: "image/x-png",
			GIF: "image/gif",
			HTML: "text/html",
			CSS: "text/css",
			XML: "text/xml"
		},
		// constants for Chart Options
		CHART_OPTIONS: {
			PLOT: "P",
			MATRIX: "M",
			RADAR: "R",
			BI: "B",
			TRM: "T",
			RRM: "O"
		},

		// constants for SubChart Options (SSU & BI both are same type of chart)
		CHART_SUBTYPE: {
			SSU: "SSU",
			BI: "BI"
		},

		// Authorization fields in org unit ChangeProperties
		ORGUNIT_AUTH_FIELDS: {
			AUTH_EDIT_RISKS: "AuthEditRisks",
			AUTH_EDIT_RISKISSUES: "AuthEditRiskIssues",
			AUTH_EDIT_TASK_RISKS: "AuthEditTrmRisks",
			AUTH_EDIT_ACTIONS: "AuthEditActions",
			AUTH_EDIT_INDICATORS: "AuthEditIndicators",
			AUTH_EDIT_STRATOBJ: "AuthEditStratObj",
			AUTH_EDIT_AMBITIONSTATEMENT: "AuthEditAmbitionStatement",
			AUTH_EDIT_MEETINGS: "AuthEditMeetings"
		},

		// We could not change the ID string from the back-end, so we have to change it on the fly...
		TECHNOLOGYID_TO_SHORTNAME: {
			WAD: "WAD",
			DS: "LD"
		},

		RISK_TREND: {
			"1": "sap-icon://arrow-right",
			"2": "sap-icon://trend-up",
			"3": "sap-icon://trend-down"
		},

		RISK_TREND_TEXT: {
			"0": "Missing",
			"1": "Neutral",
			"2": "Better",
			"3": "Worse"
		},

		RISK_TREND_COLOR: {
			"1": "#7a7171",
			"2": "#4BB87C",
			"3": "#FF1C00"
		},

		RISK_SHARE: {
			// 100% Share (The full Risk, optionally in foreign currency)
			TOTAL_SHARE_ID: "Total",
			// Equinor Share (The part of the risk Equinor faces, always in USD)
			EQUINOR_SHARE_ID: "Equinor",

			// Default Currency for "Equinor Share" or if none is selected for "100% Share"
			DEFAULT_CURRENCY: "USD"
		},

		RISK_TYPE: {
			DEFAULT_VALUE: "A",
			ASSET_UNIT: "A",
			PORTFOLIO: "P"
		},

		RUNTIME: {
			VALIDATE: true
		},

		ASSURANCE: {
			ASSURANCE_VALUE: "riskassu"
		},

		RISK: {
			RISK_ACTION: "riskactions",
			RISK_ASSURANCE: "riskassurance",
			RISK_RESPONSE: "riskresponse"
		},

		RISK_ISSUE: {
			RISK_ISSUE_ACTION: "riskissueaction",
			RISK_ISSUE_ASSURANCE: "riskissueassurance",
			RISK_ISSUE_RESPONSE: "riskissueresponse"
		},

		TRM: {
			TRM_ACTION: "riskaction"
		},

		CHART_PROPERTY: {
			PROPERTY_NAME: "NotificationName",
			NEW: "New",
			TODAY: "Today",
			SOON: "Soon",
			OVERDUE: "Overdue",
			NONOTIFICATION: "No notification",
			RESPONSIBLE: "Responsible",
			OWNER: "Owner",
			CONTRIBUTER: "Contributor"
		},

		RISKEXPORT_RISKOBJECTYPES: {
			RISK: "R",
			RISKISSUE: "RI",
			TRMRISK: "TR"
		},

		RISKEXPORT_LISTTYPE: {
			ACTION: "1",
			ASSURANCE_ACTIVITIES: "2"
		}


	};

	CONSTANTS.LINKING_ORIGIN_AREAS = {
		ACTION: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.ACTION}`,
		STRATEGIC_OBJECTIVE: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE}`,
		RISK: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.RISK}`,
		RISKISSUE: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.RISKISSUE}`,
		COMMENT: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.COMMENT}`,
		MEETING: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.MEETING}`,
		INDICATOR: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.INDICATOR}`,
		PERIOD_INDICATOR: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.PERIOD_INDICATOR}`,
		REPORT_DEFINITION: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.REPORT_DEFINITION}`,
		REPORT_TEMPLATE: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.REPORT_TEMPLATE}`,
		ACTIVITY: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.ACTIVITY}`,
		FINDING: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.FINDING}`,
		TRM: `LINKING_${CONSTANTS.TEXT_OBJECT_TYPES.TRMRISK}`
	};

	CONSTANTS.EXPORT_HTML_IDENTIFER = {
		ALL: "All",
		COM: "Combined",
		MON: "Monetary",
		NONMON: "Non-Monetary",
		SSU: "SSU",
		BI: "BI",
		RADAR: "Radar",
		RESPONSE: "Response",
		TASKRISK: "TaskRisk"
	};

	return CONSTANTS;
});