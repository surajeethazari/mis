sap.ui.define([
	"sap/ui/core/ValueState",
	"sap/ui/model/type/DateTime",
	"sap/ui/model/type/Date",
	"sap/base/Log",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants"
], function(ValueState, DateTime, Dates, Log, MISRouter, constants) {
	"use strict";

	const oMisDisplayDateTime = new DateTime({
		style: "short"
	});
	const oMisDisplayDate = new Dates({
		UTC: true,
		style: "short"
	});

	let formatter = {

		///////////////////////////////////////// Basic Formatter /////////////////////////////////////////

		/**
		 * Checks if all given arguements are "truthy" and returns true in that case.
		 * Useful for setting properties like visible which switch to true if null/undefined is set.
		 *
		 * @returns {bool} true if all arguments evaluate to true
		 */
		and: function() {
			const len = arguments.length;
			for (let i = 0; i < len; ++i) {
				if (!arguments[i]) {
					return false;
				}
			}
			return true;
		},

		falsy: function(vValue) {
			return !vValue;
		},

		truthy: function(vValue) {
			return !!vValue;
		},

		notificationsPlaintext: function(mNotificationProperties) {
			if (!mNotificationProperties) {
				return "";
			}

			const aNotifications = [];
			if (mNotificationProperties.IsNew) {
				aNotifications.push("New");
			}
			if (mNotificationProperties.IsSoon) {
				aNotifications.push("Soon");
			}
			if (mNotificationProperties.IsToday) {
				aNotifications.push("Today");
			}
			if (mNotificationProperties.IsOverdue) {
				aNotifications.push("Overdue");
			}
			if (mNotificationProperties.IsChanged) {
				aNotifications.push("Changed");
			}
			if (mNotificationProperties.IsWithoutAction) {
				aNotifications.push("No related actions");
			}
			if (mNotificationProperties.IsOnGoing) {
				aNotifications.push("No notification");
			}
			if (mNotificationProperties.IsWithOverdueAction) {
				aNotifications.push("Overdue");
			}
			if (mNotificationProperties.IsWithoutOverdueAction) {
				aNotifications.push("Without overdue");
			}


			return aNotifications.join(", ");
		},

		notificationsAndPublishedPlaintext: function(mNotificationProperties, bPublished) {
			let sNotifications = formatter.notificationsPlaintext(mNotificationProperties);
			if (bPublished) {
				if (sNotifications.length > 0) {
					sNotifications += ", ";
				}
				sNotifications += "Published";
			}
			return sNotifications;
		},

		showFirstFilledDateTime: function() {
			for (let i = 0; i < arguments.length; i++) {
				if (arguments[i]) {
					return oMisDisplayDateTime.formatValue(arguments[i], "string");
				}
			}
			return "";
		},

		/**
		 * check if the text object has a different OrgID as the OrgUnit we currently display.
		 * this is an indicator that this is a shared text object.
		 *
		 * @param  {string} sCurrentOrgId Org unit id that is currently displayed
		 * @param  {string} sOriginalOrgId Org unit id of the text object
		 * @param  {string} sOriginalOrgName Org unit name of the text object
		 * @returns {string} sOriginalOrgName if sCurrentOrgId !== sOriginalOrgId else null (after preCheck)
		 */
		sharedText: function(sCurrentOrgId, sOriginalOrgId, sOriginalOrgName) {
			if (!sOriginalOrgId || sOriginalOrgId.length <= 0 || !sCurrentOrgId || sCurrentOrgId.length <= 0) {
				return null;
			}

			if (sCurrentOrgId !== sOriginalOrgId) {
				return sOriginalOrgName + "  "; //1 non-breaking space and 1 breaking space
			}

			return null;
		},

		/**
		 * check if the text object has a different OrgID as the OrgUnit we currently display.
		 * this is an indicator that this is a shared text object.
		 *
		 * @param  {string} sCurrentOrgId Org unit id that is currently displayed
		 * @param  {string} sOriginalOrgId Org unit id of the text object
		 * @param  {string} sOriginalOrgName Org unit name of the text object
		 * @returns {string} sOriginalOrgName in brackets if sCurrentOrgId !== sOriginalOrgId else null (after preCheck)
		 */
		sharedTextBrackets: function(sCurrentOrgId, sOriginalOrgId, sOriginalOrgName) {
			if (!sOriginalOrgId || sOriginalOrgId.length <= 0 || !sCurrentOrgId || sCurrentOrgId.length <= 0) {
				return null;
			}

			if (sCurrentOrgId !== sOriginalOrgId) {
				return "[" + sOriginalOrgName + "] ";
			}

			return null;
		},

		/**
		 * Formats a given restriction level to the corresponding text.
		 *
		 * @param {string} sRestrictionLevel The restriction level
		 * @return {string} The corresponding text of a restriction level.
		 */
		restrictionLevelToSimpleText: function(sRestrictionLevel) {
			if (sRestrictionLevel === undefined) {
				return "";
			}
			//TODO: Use i18n
			if (sRestrictionLevel === "0") {
				return "Internal";
			} else if (sRestrictionLevel === "1") {
				return "Restricted Level 1";
			} else if (sRestrictionLevel === "2") {
				return "Restricted Level 2";
			} else if (sRestrictionLevel === "3") {
				return "Restricted Level 3";
			}
			return "Restricted";
		},

		/**
		 * Formats the completion rate by removing leading zeros.
		 *
		 * @param {string} sCompletionRate The completion rate.
		 * @returns {int} The parsed integer value
		 */
		completionRate: function(sCompletionRate) {
			if (sCompletionRate === "") {
				return parseInt("000", 10);
			} else {
				return parseInt(sCompletionRate, 10);
			}
		},

		/**
		 * Formats a boolean value to a text..
		 *
		 * @param {boolean} bBoolean The boolean value.
		 * @returns {string} The text for a boolean value.
		 */
		booleanToText: function(bBoolean) {
			if (bBoolean) {
				return "Yes";
			}
			return "No";
		},

		/**
		 * Calculates the sum generically by a generic number of arguments.
		 * @returns {int} the sum of all arguments
		 */
		calculateSum: function() {
			let iSum = 0;

			for (let i = 0, n = arguments.length; i < n; i++) {
				let iNumber = parseInt(arguments[i], 10);
				if (!isNaN(iNumber)) {
					iSum += iNumber;
				}
			}

			return iSum;
		},

		/**
		 * Tests if the position is defined and reasonable
		 * @param {int} iPosition the position to test
		 * @returns {int} the position if defined
		 */
		position: function(iPosition) {
			if (iPosition && iPosition > 0) {
				return iPosition;
			}
			return " ";
		},

		dateTimeToDate: function(oDateTime) {
			try {
				return new Date(oDateTime.getFullYear(), oDateTime.getMonth(), oDateTime.getDate());
			} catch (e) {
				return null;
			}
		},

		formatterPublishedActionURL: function(sID, sMISSolutionID, bPublished) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.PR && bPublished) {
				return "";
			}
			return MISRouter.getInstance().urlForAction(sID);
		},

		/**
		 * We could not change the ID string from the back-end, so we have to change it on the fly...
		 * @param {string} sTechnologyID the technology id string
		 * @returns {string} a short name if it is defined to the given id, else the id itself
		 */
		reportTechnologyID: function(sTechnologyID) {
			if (constants.TECHNOLOGYID_TO_SHORTNAME[sTechnologyID]) {
				return constants.TECHNOLOGYID_TO_SHORTNAME[sTechnologyID];
			} else {
				return sTechnologyID;
			}
		},

		syntaxFormat: function(sSyntax) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			switch (sSyntax) {

				case "1":
					return oBundle.getText("reportTechnologySACRadio1");
					break;
				case "2":
					return oBundle.getText("reportTechnologySACRadio2");;
					break;
				case "3":
					return oBundle.getText("reportTechnologySACRadio3");;
					break;
				default:
					return "";
					break;

			}
		},

		/// //////////////////////////////
		/// Formatters for Action Table
		/// //////////////////////////////

		_formatterPercent2ValueState: function(sPercent) {
			let iPercent = parseInt(sPercent, 10);
			if (iPercent < 25) {
				return ValueState.Error;
			} else if (iPercent < 50) {
				return ValueState.Error;
			} else if (iPercent < 75) {
				return ValueState.None;
			} else {
				return ValueState.Success;
			}
		},

		/// //////////////////////////////
		/// Formatter Orgname
		/// //////////////////////////////
		formatterOrgName: function(sSharedOrgName, sOrgName) {
			return sSharedOrgName ? sSharedOrgName : sOrgName;
		},

		/**
		 * Returns the third argument if the first two arguments do not match.
		 * Example Arguments: OrgId, SharedOrgID, OrgUnit --> SHows the OrgUnit only if the item was shared.
		 * @param {string} sOne - First value
		 * @param {string} sTwo - Second value, which will be compared to the first value
		 * @param {string} sValue - The Value which should be returned if the two values differ
		 * @returns {string} Either "" or the sValue argument if the first two arguments differ
		 */
		formatterShowIfDifferent: function(sOne, sTwo, sValue) {
			return sOne === sTwo ? "" : sValue;
		},

		/**
		 * Returns a shared indicator prefix string if the given TextObject has been shared from another OrgUnit
		 * @param {map} mTextObject - Object representation of the TextObject
		 * @returns {string} Either "" if not shared or "[XYZ] " if shared with XYZ being the originating OrgUnit-name
		 */
		formatterSharedTextObject: function(mTextObject) {
			if (mTextObject && mTextObject.OrgID !== mTextObject.SharedOrgID) {
				return "[" + mTextObject.OrgName + "] ";
			}

			return "";
		},

		/// //////////////////////////////
		/// Formatter MISSolutionID
		/// //////////////////////////////
		formatterMISSolutionAlias: function(sSolutionID) {
			return sSolutionID === constants.MIS_SOLUTIONS.A2A ? "AtA" : sSolutionID;
		},

		formatterMISSolutionID: function(sSolutionID) {
			let sDescription = constants.MIS_SOLUTIONS_DESCRIPTIONS[sSolutionID];
			if (sDescription) {
				return sDescription;
			}
			return sSolutionID;
		},

		/// //////////////////////////////
		/// Formatter Clean up richtext for export
		/// //////////////////////////////

		/**
		 * remove newlines from html text for csv export.
		 * @param  {String} sText text that was created by the richtext editor
		 * @return {string}       text without newlines
		 */
		formatterRichtextToExportString: function(sText) {
			if (sText === null || sText === undefined || sText.length <= 0) {
				return "";
			}

			/* eslint-disable sap-no-element-creation, sap-no-inner-html-write, sap-no-inner-html-access */
			let div = document.createElement("div");
			div.innerHTML = sText;
			/* eslint-enable sap-no-element-creation, sap-no-inner-html-write, sap-no-inner-html-access */
			let sRes = div.textContent || div.innerText || "";
			// sRes = sRes.replace(/(\r\n|\n|\r)/gm, "");

			return sRes;
		},

		/**
		 * replace newlines with spaces for csv export.
		 * @param  {String} sText text that was created by the richtext editor
		 * @return {string}       text without newlines
		 */
		formatterTextAreaToExportString: function(sText) {
			if (sText === null || sText === undefined || sText.length <= 0) {
				return "";
			}

			let sRes = sText.replace(/(\r\n|\n|\r)/gm, " ");
			return sRes;
		},

		/// //////////////////////////////
		/// Formatters to show Percentage as decimals
		/// //////////////////////////////

		formatterPercToDec: function(nPerc) {
			let nResult = "";
			if (nPerc) {
				nResult = parseFloat(nPerc);
				if (nResult < 0) {
					nResult = "";
				} else {
					let oFloatNumberFormat = sap.ui.core.format.NumberFormat.getFloatInstance({
						minIntegerDigits: 1,
						minFractionDigits: 0,
						maxFractionDigits: 4
					});
					nResult = oFloatNumberFormat.format(nResult);
				}
			}
			return nResult;
		},
		/// //////////////////////////////
		/// Formatters to show Percentage as integer
		/// //////////////////////////////

		formatterPercToInt: function(nPerc) {
			let nResult = "";
			if (nPerc) {
				nResult = parseFloat(nPerc);
				if (nResult < 0) {
					nResult = "";
				} else {
					// Parse the percentage string into a float
					var fPercentage = parseFloat(nResult);

					// Convert the percentage to an integer
					nResult = Math.round(fPercentage);
				}
				return nResult;
			}
		},

		/// ////////////////////////////////////////////////////////////////////////////
		/// Formatters for Indicators and Meetings
		/// //////////////////////////////////////

		formatterOutcomeTrend: function(sPublishMode, sOutcomeTrendSetting, sDesc) {
			if (sOutcomeTrendSetting === constants.OUTCOME_TRENDS_SETTINGS.NONE) {
				return "";
			}
			if (sPublishMode === "1") {
				return "Live";
			}
			return sDesc;
		},

		formatterOutcomeIndicatorExport: function(LastPublishedIndicator) {
			if (LastPublishedIndicator.PublishingStatusID !== "1") {
				return "Not Published";
			} else {
				return LastPublishedIndicator.Outcome;
			}
		},

		formatterTrendIndicatorExport: function(LastPublishedIndicator) {
			if (LastPublishedIndicator.PublishingStatusID !== "1") {
				return "Not Published";
			} else {
				return LastPublishedIndicator.Trend;
			}
		},
		/// ////////////////////////////////////////////////////////////////////////////

		/// Formatters for Indicator Report Type

		formatterReportType: function(sInput) {
			let sDescription = constants.REPORT_TYPES_DESCRIPTIONS[sInput];
			if (sDescription) {
				return sDescription;
			}
			return sInput;
		},

		/// Formatters for Generating Methods

		formatterGeneratingMethod: function(sInput) {
			let sDescription = constants.GENERATING_METHODS_DESCRIPTIONS[sInput];
			if (sDescription) {
				return sDescription;
			}
			return sInput;

		},

		formatterFigure: function(bMonetary, sFigure) {
			if (!bMonetary) {
				return "";
			} else {
				return formatter.formatterImpact(sFigure);
			}
		},

		formatterInitialTab: function(bMainInitialTab, bDrilldownInitialTab, bTargetForecastInitialTab) {
			if (bMainInitialTab === true) {
				return "Indicator";
			}
			if (bDrilldownInitialTab === true) {
				return "Drilldown";
			}
			if (bTargetForecastInitialTab === true) {
				return "Target and Forecast";
			}
			return "Indicator";
		},

		formatterNotificationForFinding: function(sNoRelatedAction) {
			if (sNoRelatedAction) {
				return "No Related Action";
			}
			return "";
		},

		formatterTechnologyName: function(sTechnology) {
			return constants.REPORT_TECHNOLOGY[sTechnology] ? constants.REPORT_TECHNOLOGY[sTechnology] : sTechnology;
		},
		/// ///////////////////////////////////////////////////////////
		/// Formatters to show decimals and
		/// return empty string if value < 0 - only required for Excel Export
		/// ///////////////////////////////////////////////////////////

		formatterImpact: function(nImpact) {
			let nResult = 0;
			if (nImpact) {
				nResult = parseFloat(nImpact);
				if (nResult <= 0) {
					nResult = "";
				} else {
					let oFloatNumberFormat = sap.ui.core.format.NumberFormat.getFloatInstance({
						minIntegerDigits: 1,
						minFractionDigits: 0,
						maxFractionDigits: 1
					});
					nResult = oFloatNumberFormat.format(nResult);
				}
			}
			return nResult;
		},

		/// ///////////////////////////////////////////////////////////
		/// Formatters for indicators and monitoring reports to show decimals
		/// ///////////////////////////////////////////////////////////

		formatterIndicatorValues: function(nImpact) {
			let nResult;
			if (nImpact) {
				nResult = parseFloat(nImpact);
				let oFloatNumberFormat = sap.ui.core.format.NumberFormat.getFloatInstance({
					minIntegerDigits: 1,
					minFractionDigits: 0,
					maxFractionDigits: 2
				});
				nResult = oFloatNumberFormat.format(nResult);
			}
			return nResult;
		},


		/// ////////////////////////////////////////////////////////////
		/// Formatters for Report Definitions and Templates
		/// ////////////////////////////////////////////////////////////

		formatterAllowedMISSolutions: function(bA2AAllowed, bPRAllowed, bWRAllowed) {
			let aParts = [];

			if (bA2AAllowed) {
				aParts.push("AtA");
			}
			if (bPRAllowed) {
				aParts.push("PR");
			}
			if (bWRAllowed) {
				aParts.push("WR");
			}

			return aParts.join(", ");
		},

		formatterAllowedReportTypes: function(bKeyPerformanceIndicatorAllowed, bMonitoringReportAllowed) {
			let aParts = [];

			if (bKeyPerformanceIndicatorAllowed) {
				aParts.push("KPI");
			}
			if (bMonitoringReportAllowed) {
				aParts.push("MR");
			}

			return aParts.join(", ");
		},

		formatterAllowedGeneratingMethod: function(bManualReportAllowed, bExternalReferenceAllowed) {
			let aParts = ["Automatic"];

			if (bManualReportAllowed) {
				aParts.push("Manual");
			}
			if (bExternalReferenceAllowed) {
				aParts.push("External Reference");
			}

			return aParts.join(", ");
		},

		formatterTemplateTypes: function(bTemplateForKPIMonitoringReport, bTemplateForDrilldown,
			bTemplateForTargetAndForecast) {
			let aParts = [];

			if (bTemplateForKPIMonitoringReport) {
				aParts.push("IND");
			}
			if (bTemplateForDrilldown) {
				aParts.push("DD");
			}
			if (bTemplateForTargetAndForecast) {
				aParts.push("T&F");
			}

			return aParts.join(", ");
		},

		/**
		 * Concatenates the entries into a single string
		 *
		 * @param {sap.ui.model.odata.v2.ODataModel} oModel - The ODataModel used to resolve paths
		 * @param {string} sPropertyname - The name of the property containing the text that should be returned
		 * @param {string[]|map[]} aEntries - An array of objects containing the entity data or strings being the path to the entity
		 * @returns {string} Comma separated list of entries
		 */
		formatterMultipleEntries: function(oModel, sPropertyname, aEntries) {
			if (!aEntries) {
				return "";
			}

			return aEntries.map(function(vEntry) {
				if (typeof vEntry === "string") {
					// ODataModel gives us the path while JSONModel gives us the object
					vEntry = oModel.getProperty("/" + vEntry);
				}
				return vEntry[sPropertyname];
			}).join(", ");
		},

		formatterMultiplePerspectives: function(aPerspectives) {
			return formatter.formatterMultipleEntries(this.getModel(), "Perspective", aPerspectives);
		},

		formatterMultipleStrategicPillars: function(aStrategicPillars) {
			return formatter.formatterMultipleEntries(this.getModel(), "StrategicPillar", aStrategicPillars);
		},

		formatterMultipleRiskCategories: function(aRiskCategories) {
			return formatter.formatterMultipleEntries(this.getModel(), "ShortName", aRiskCategories);
		},

		formatterAllowedPublishing: function(bPublishingModelLive, bPublishingModelPublished) {
			let aParts = [];

			if (bPublishingModelLive) {
				aParts.push("Live");
			}
			if (bPublishingModelPublished) {
				aParts.push("Published");
			}

			return aParts.join(", ");
		},

		formatterUpsideX: function(oMatrixChart) {
			if (oMatrixChart !== undefined || oMatrixChart !== null) {
				let iUpsideX = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideX");
				return iUpsideX;
			} else {
				return "";
			}
		},

		formatterUpsideY: function(oMatrixChart) {
			if (oMatrixChart !== undefined || oMatrixChart !== null) {
				let iUpsideY = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideY");
				return iUpsideY;
			} else {
				return "";
			}
		},

		formatterDownsideX: function(oMatrixChart) {
			if (oMatrixChart !== undefined || oMatrixChart !== null) {
				let iDownsideX = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/DownsideX");
				return iDownsideX;
			} else {
				return "";
			}
		},

		formatterDownsideY: function(oMatrixChart) {
			if (oMatrixChart !== undefined || oMatrixChart !== null) {
				let iDownsideY = this.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/DownsideY");
				return iDownsideY;
			} else {
				return "";
			}
		},

		/// //////////////////////////////
		/// Formatters for Meetings
		/// //////////////////////////////

		multiplePeople: function(oModel, aPerson) {
			return this.multipleObjects(oModel, "FullName", aPerson);
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		urlForMeeting: function(sID, sPeriodID, sMISSolutionID) {
			return MISRouter.getInstance().urlForMeetingInMISSolution(sID, sMISSolutionID, sPeriodID);
		},

		assuranceListTypeToText: function(sListType) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			switch (sListType) {
				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					return oBundle.getText("assuranceActivitiesTitle");
				case constants.TEXT_OBJECT_TYPES.FINDING:
					return oBundle.getText("assuranceFindingsTitle");
				case constants.TEXT_OBJECT_TYPES.ACTION:
					return oBundle.getText("assuranceActionsTitle");
				default:
					Log.error("[Formatter/assuranceListTypeToText] Unknown List Type: " + sListType);
					return sListType;

			}
		},

		assuranceListExportTitle: function(iTocNumber, sListType, sOrgName) {
			return `${iTocNumber} ${formatter.assuranceListTypeToText.call(this, sListType)} - ${sOrgName}`;
		},

		multipleObjects: function(oModel, sPropertyName, aObjects) {
			if (Array.isArray(aObjects)) {
				return aObjects.map(function(vPerson) {
					if (typeof vPerson === "string" && oModel) {
						// ODataModel gives us the path while JSONModel gives us the object
						vPerson = oModel.getProperty("/" + vPerson);
					}
					return vPerson[sPropertyName];
				}).join(", ");
			} else {
				return "";
			}
		},

		relatedActivitiesOrgNameAssuranceList: function(aRelatedActivities) {
			aRelatedActivities = aRelatedActivities.map((oRelatedActivity) => oRelatedActivity.ObjLinkToActivity);
			return formatter.multipleObjects(this.getModel(), "OrgNameShort", aRelatedActivities);
		},

		relatedActivitiesSubjectAssuranceList: function(aRelatedActivities) {
			aRelatedActivities = aRelatedActivities.map((oRelatedActivity) => oRelatedActivity.ObjLinkToActivity);
			return formatter.multipleObjects(this.getModel(), "Subject", aRelatedActivities);
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// SecurityClassification
		// /////////////////////////////////////////////////////////////////////////////

		securityClassificationToFullText: function(oI18NModel, sSecurityClassificationID) {
			if (sSecurityClassificationID === "0") {
				return oI18NModel.getResourceBundle().getText("accessRestrictionInternalRadioButtonLabel");
			} else if (sSecurityClassificationID === "1") {
				return oI18NModel.getResourceBundle().getText("generalSecurityClassificationLongTextLevel1");
			} else if (sSecurityClassificationID === "2") {
				return oI18NModel.getResourceBundle().getText("generalSecurityClassificationLongTextLevel2");
			} else if (sSecurityClassificationID === "3") {
				return oI18NModel.getResourceBundle().getText("generalSecurityClassificationLongTextLevel3");
			}

			return "";
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Risk & Risk Issue
		// /////////////////////////////////////////////////////////////////////////////

		dateTimeformatExcel: function(oFullDate) {

			if (oFullDate) {
				return oMisDisplayDate.formatValue(oFullDate, "string");
			}
			return "";
		},

		riskTrendIDToText: function(sTrendID) {
			sTrendID = sTrendID === "" ? "0" : sTrendID;
			if (constants.RISK_TREND_TEXT[sTrendID]) {
				return constants.RISK_TREND_TEXT[sTrendID];
			} else {
				return null;
			}
		},

		riskTrendIDToIcon: function(sTrendID) {
			if (constants.RISK_TREND[sTrendID]) {
				return constants.RISK_TREND[sTrendID];
			} else {
				return null;
			}
		},

		riskTrendIDToIconColor: function(sTrendID) {
			if (constants.RISK_TREND_COLOR[sTrendID]) {
				return constants.RISK_TREND_COLOR[sTrendID];
			} else {
				return null;
			}
		},

		chartTypeToText: function(sChartType, sSubChartType) {
			// TODO: Find solution to have i18n model available in the formatters
			switch (sChartType) {
				case constants.CHART_OPTIONS.PLOT:
					return "Risk Map";

				case constants.CHART_OPTIONS.MATRIX:
					return sSubChartType === "SSU" ? "SSU Risk Matrix" : "BI Risk Matrix";

				case constants.CHART_OPTIONS.RADAR:
					return "Risk Issue Radar";

				case constants.CHART_OPTIONS.TRM:
					return "TRM Matrix";

				case constants.CHART_OPTIONS.RRM:
					return "Risk Response Matrix";
				default:
					Log.error("[Formatter/chartTypeToText] Unknown Chart Type: " + sChartType);
					return sChartType;
			}
		},

		urlForRisk: function(sID, sMISSolutionID, sPeriodID) {
			return MISRouter.getInstance().urlForRiskInMISSolution(
				sID,
				sMISSolutionID || constants.MIS_SOLUTIONS.A2A,
				sPeriodID || constants.PERIODS.CURRENT_ID
			);
		},

		riskTypeToText: function(sRiskType) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			if (sRiskType === constants.RISK_TYPE.ASSET_UNIT) {
				return oBundle.getText("riskTypeAssetUnitText");
			} else if (sRiskType === constants.RISK_TYPE.PORTFOLIO) {
				return oBundle.getText("riskTypePortfolioText");
			} else {
				return "";
			}
		},

		_formatterAggregatedRiskIDs: function(aObjectLinkPaths, oViewName) {
			if (aObjectLinkPaths) {
				let aValues = [];
				if (oViewName === "mis.features.a2a.risk.RiskAction") {
					aValues = aObjectLinkPaths.results.map(mObject => mObject.ObjLinkToRisk.RiskID).join(",");
				} else if (oViewName === "mis.features.a2a.riskIssue.RiskAction") {
					aValues = aObjectLinkPaths.results.map(mObject => mObject.ObjLinkToRiskIssue.RiskID).join(",");
				}
				return aValues;
			}
			return "";

		},

		_formatterAggregatedRiskTitles: function(aObjectLinkPaths, orgUnitID, oViewName) {
			let sOrgUnitId = orgUnitID;
			let aValues = aObjectLinkPaths.results.map(function(mObject) {
				if (oViewName === "mis.features.a2a.risk.RiskAction") {
					let sCalculatedOrgName = this.sharedTextBrackets(sOrgUnitId, mObject.ObjLinkToRisk.OrgID,
						mObject.ObjLinkToRisk.OrgName);
					return (sCalculatedOrgName !== null ? sCalculatedOrgName : "") + mObject.ObjLinkToRisk.Subject;
				} else if (oViewName === "mis.features.a2a.riskIssue.RiskAction") {
					let sCalculatedOrgName = this.sharedTextBrackets(sOrgUnitId, mObject.ObjLinkToRiskIssue.OrgID,
						mObject.ObjLinkToRiskIssue.OrgName);
					return (sCalculatedOrgName !== null ? sCalculatedOrgName : "") + mObject.ObjLinkToRiskIssue.Subject;
				}

			}.bind(this));

			return aValues.join(",");
		},

		_formatterAggregatedRiskOrgUnits: function(aObjectLinkPaths, orgUnitID, oViewName) {
			let sOrgUnitId = orgUnitID;
			if (aObjectLinkPaths) {
				let aRiskIDs = aObjectLinkPaths.results.map(function(mObject) {
					if (oViewName === "mis.features.a2a.risk.RiskAction") {
						let sCalculatedOrgName = this.sharedText(sOrgUnitId, mObject.ObjLinkToRisk.OrgID, mObject.ObjLinkToRisk.OrgName);
						if (!sCalculatedOrgName) {
							return mObject.ObjLinkToRisk.OrgName; //Use original org unit name, if not shared
						}
						return sCalculatedOrgName.trim();
					} else if (oViewName === "mis.features.a2a.riskIssue.RiskAction") {
						let sCalculatedOrgName = this.sharedText(sOrgUnitId, mObject.ObjLinkToRiskIssue.OrgID, mObject.ObjLinkToRiskIssue.OrgName);
						if (!sCalculatedOrgName) {
							return mObject.ObjLinkToRiskIssue.OrgName; //Use original org unit name, if not shared
						}
						return sCalculatedOrgName.trim();
					}
				}.bind(this));
				return aRiskIDs.join(",");
			}
			return "";
		},

		riskFactorTypeToText: function(oModel, aRiskFactorType) {
			return this.multipleObjects(oModel, "FactorType", aRiskFactorType);
		},


		/// Assurance specific

		relatedActivityOrgName: function(aRelatedActivities) {
			if (!aRelatedActivities) {
				return "";
			}
			const oModel = this.getModel();
			return aRelatedActivities.map(sPath => oModel.getProperty("/" + sPath + "/ObjLinkToActivity/OrgName")).join(", ");
		},

		relatedActivitySubject: function(aRelatedActivities) {
			if (!aRelatedActivities) {
				return "";
			}
			const oModel = this.getModel();
			return aRelatedActivities.map(sPath => oModel.getProperty("/" + sPath + "/ObjLinkToActivity/Subject")).join(", ");
		},

		// Related Object

		showRemoveRelatedFinding: function(sOrigin, bCanRemoveRelated, mObjLinkToFinding) {
			// use specific properties depending on what is the origin textObject
			if (sOrigin === constants.LINKING_ORIGIN_AREAS.ACTION) {
				return bCanRemoveRelated && mObjLinkToFinding.ChangeProperties.CanDeleteRelatedAction;
			}
			return bCanRemoveRelated;
		},

		_formatterSharedOrgForExcel: function(sSharedOrgName, sOrgName) {
			if (sSharedOrgName !== sOrgName) {
				return "[" + sOrgName + "] ";
			}
			return "";
		},

		_formatterTRMImpact: function(sValue) {
			if (sValue && sValue != "") {
				return ["", "Low", "Medium", "High"][parseInt(sValue)];
			}
		},

		_formatterTRMDownImpact: function(sValue) {
			if (sValue) {
				return ["", "Very Low", "Low", "Medium", "High", "Very High"][parseInt(sValue)];
			}
		},

	};

	return formatter;

});