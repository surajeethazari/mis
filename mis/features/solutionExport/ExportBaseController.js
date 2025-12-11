sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"mis/common/constants/constants",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/json/JSONModel",
	"mis/common/controls/ExportReport",
	"mis/common/textObject/formatter",
	"mis/features/app/AppUtil"
], function(Controller, constants, Filter, FilterOperator, JSONModel, ExportReport, textObjectsFormatter, AppUtil) {
	"use strict";

	let mChartType = {
		"risk": "P",
		"ssu": "M",
		"bi": "B",
		"issue": "R",
		"trm": "T",
		"rrm": "O"
	};

	return Controller.extend("mis.features.solutionExport.ExportBaseController", {

		_pWhenReady: null,

		_formatter: textObjectsFormatter,

		onInit: function() {
			this.getView().setBusyIndicatorDelay(0);

			// get the state model from the core since the model is not propagated yet
			// let mUrlParams = URI.parseQuery(location.search);
			// TODO: Add support for multiple exports without filling up local storage
			// let sExportID = mUrlParams["mis-exportID"];
			// this.mExportData = sap.ui.getCore().getModel("state").getProperty("/exports/" + sExportID);
			this.mExportData = sap.ui.getCore().getModel("state").getProperty("/exports/data");

			this._sPeriodID = this.mExportData.periodID;
			this._sMISSolutionID = this.mExportData.solutionID;
			this._sOrgID = this.mExportData.orgUnitID;
			this._sTextObjectID = this.mExportData.textObjectID;

			this._oAppUtil = new AppUtil();
		},

		getModel: function(sName) {
			return this.getView().getModel(sName);
		},

		_bindRiskDiagram: function(mOptions, sChartType, sPeriodID) {
			let oDiagram = this.byId(mOptions.sControlID);
			let oAggregationinfo = oDiagram.getMetadata().getAggregation(mOptions.sDiagramAggregation);
			let oDiagramTemplate = oDiagram[oAggregationinfo._sGetter]()[0];
			oDiagram[oAggregationinfo._sRemoveMutator](oDiagramTemplate);
			let sChartOptionMap = "";

			switch (mOptions.sControlID) {
				case "riskMapChart":
					sChartOptionMap = "1";
					break;
				case "riskMapChartNonMon":
					sChartOptionMap = "3";
					break;
				case "riskMapChartMonetary":
					sChartOptionMap = "2";
					break;
			}

			//TODO is this needed?
			//this.getView().addStyleClass("moderisk");


			let sChartOptionsPath = "/ChartOptionSet(MISSolutionID='" + mOptions.sMISSolutionID +
				"',OrgID='" + mOptions.sOrgID +
				"',ChartType='" + sChartType + "',PeriodID='" + sPeriodID + "',ChartOptionMap='" + sChartOptionMap + "')";

			oDiagram.bindElement(sChartOptionsPath);
			let oMapOptions = this.byId("mapOptions");
			if (oMapOptions) {
				oMapOptions.bindElement(sChartOptionsPath);
			}

			// Bind default currency for org unit
			oDiagram.setModel(oDiagram.getModel(), "orgUnitOptions");
			oDiagram.bindElement({
				path: "/OrgUnitOptionsSet(MISSolutionID='" + mOptions.sMISSolutionID + "',OrgID='" + mOptions
					.sOrgID + "')",
				model: "orgUnitOptions"
			});

			let aFilters = [];

			if (mOptions.oFilter !== undefined) {
				aFilters = mOptions.sRiskCategoryMonetary !== undefined ? (mOptions.oFilter || []).concat(new Filter("RiskCategoryMonetary",
					FilterOperator.EQ, mOptions.sRiskCategoryMonetary)) : mOptions.oFilter;
			} else if (mOptions.sRiskCategoryMonetary !== undefined) {
				aFilters = [
					new Filter("OrgID", FilterOperator.EQ, mOptions.sOrgID),
					new Filter("MISSolutionID", FilterOperator.EQ, mOptions.sMISSolutionID),
					new Filter("PeriodID", FilterOperator.EQ, mOptions.sPeriodID),
					new Filter("RiskCategoryMonetary", FilterOperator.EQ, mOptions.sRiskCategoryMonetary)
				];
			} else if (mOptions.oFilter === undefined) {
				aFilters = [
					new Filter("OrgID", FilterOperator.EQ, mOptions.sOrgID),
					new Filter("MISSolutionID", FilterOperator.EQ, mOptions.sMISSolutionID),
					new Filter("PeriodID", FilterOperator.EQ, mOptions.sPeriodID)
				];
			}

			let mBindingInfo = {
				length: 99999999, // big number :)
				filters: aFilters
			};


			let aChartFilters = mOptions.chartFilters ? aFilters.concat(mOptions.chartFilters) : aFilters;
			oDiagram.bindAggregation(mOptions.sDiagramAggregation, jQuery.extend({}, mBindingInfo, {
				path: mOptions.path,
				template: oDiagramTemplate,
				filters: aChartFilters,
				parameters: {
					"expand": mOptions.expand || ""
				}
			}));
		},

		bindRiskResponseMatrixChart: function(mOptions) {
			this._bindRiskDiagram(mOptions, mChartType.rrm, mOptions.sPeriodID);
		},

		bindRiskIssueRadarChart: function(mOptions) {
			this._bindRiskDiagram(mOptions, mChartType.issue, mOptions.sPeriodID);
		},


		bindRiskMap: function(mOptions) {
			this._bindRiskDiagram(mOptions, mChartType.risk, mOptions.sPeriodID, mOptions.sRiskCategoryMonetary);
		},

		//chartID, chartType,
		bindRiskSSUChart: function(mOptions) {
			this._bindRiskDiagram(mOptions, mChartType.ssu, mOptions.sPeriodID);
		},

		bindRiskBIChart: function(mOptions) {
			this._bindRiskDiagram(mOptions, mChartType.bi, mOptions.sPeriodID);
		},

		bindRiskTrmChart: function(mOptions) {
			this._bindRiskDiagram(mOptions, mChartType.trm, mOptions.sPeriodID);
		},

		fetchMISSolutions: function(sGroupID) {
			let oOdataModel = this.getView().getModel();
			let oOverviewSettingsModel = new JSONModel();
			this.getView().setModel(oOverviewSettingsModel, "overviewSettings");

			this._oAppUtil._readMISSolutions(oOdataModel, function(mSolutions) {
				oOverviewSettingsModel.setProperty("/solutions", mSolutions);
			}, sGroupID);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// ///  Formatter
		// /////////////////////////////////////////////////////////////////////////////

		//TODO do not use external reference here, only published manually or automatic should be used
		//depending on the sGeneratingMethod select either the ExternalReferenceURL or the URL that was genereated
		//in the backend for WAD or DS reports.
		urlSelectorFormatter: function(sGeneratingMethod, sResultUrl, sExternalReferenceURL) {
			if (sGeneratingMethod === "3") { // ExternalReferenceURL
				return sExternalReferenceURL;
			}

			return sResultUrl;
		},


		completionRateFormatter: function(sCompletionRate) {
			return parseInt(sCompletionRate, 10);
		},

		nameListFormatter: function(aNames) {
			if (!aNames || aNames.length <= 0) {
				return "";
			}

			let aFullNames = aNames.map(function(oResp) {
				return "" + oResp.FirstName + " " + oResp.LastName;
			});
			return aFullNames.join(", ");
		},

		orgUnitShortNameListFormatter: function(aValues) {
			return this.listFormatter(aValues, "OrgNameShort");
		},

		shortNameListFormatter: function(aValues) {
			return this.listFormatter(aValues, "ShortName");
		},

		plantShortNameListFormatter: function(aValues) {
			return this.listFormatter(aValues, "Plant");
		},

		plantDescShortNameListFormatter: function(aValues) {
			return this.listFormatter(aValues, "Txtmd");
		},

		extAssuranceProvidershortNameListFormatter: function(aValues) {
			return this.listFormatter(aValues, "ExtAssuranceProvider");
		},

		performanceListFormatter: function(aValues) {
			let performanceText = "";
			for (let i = 0; i < aValues.length; i++) {
				performanceText = performanceText + aValues[i]["PerfStandardID"] + "-" + aValues[i]["PerfStandard"];
				if (i !== aValues.length - 1) {
					performanceText = performanceText + ", ";
				}
			}
			return performanceText;
		},

		listFormatter: function(aValues, sProperty) {
			if (!aValues || aValues <= 0) {
				return "";
			}

			return aValues
				.map((oValue) => oValue[sProperty])
				.join(", ");
		},

		relatedActionsVisibleFormatter: function(aRelatedActions) {
			if (!aRelatedActions || aRelatedActions.length <= 0) {
				return false;
			}
			return true;
		},

		attachmentsVisibleFormatter: function(aAttachments) {
			if (!aAttachments || aAttachments.length <= 0) {
				return false;
			}
			return true;
		},

		formatterSharedTextObjectIndicator: function(sOrgUnitID, sOrgName, sSharedOrgID) {
			//INFO sharedOrgID is only used so that we have one element in the binding that always changes
			//INFO and triggers an update of the binding
			return this._formatter.sharedText(this._sOrgID, sOrgUnitID, sOrgName);
		},


		formatterSharedTextObjectIndicatorVisible: function(sOrgUnitID, sOrgName, sSharedOrgID) {
			return this._formatter.sharedText(this._sOrgID, sOrgUnitID, sOrgName) !== null;
		},

		formatterIndicatorTypeClass: function(sIndicatorUrlType) {
			switch (sIndicatorUrlType) {
				case "WAD":
					return "resultTypeAutomatic";

				case "EXCEL":
					return "resultTypeManualExcel";

				case "IMG":
					return "resultTypeManualImage";

				default:
					return "resultTypeDefault";
			}
		},

		formatterSanitizeHTML: function(htmlString) {
			// Create new Element from the string and remove all elements matching the selectors list
			let aSelectors = ["script", "object", "embed", "link"];
			let oContainer = document.createElement("div");

			/* eslint-disable sap-no-inner-html-write, sap-no-inner-html-access */
			oContainer.innerHTML = htmlString;
			/* eslint-enable sap-no-inner-html-write */

			aSelectors.forEach(function(sSelector) {
				let oCollection = oContainer.querySelectorAll(sSelector);
				for (let i = 0; i < oCollection.length; ++i) {
					if (oCollection[i] && oCollection[i].parentNode) {
						oCollection[i].parentNode.removeChild(oCollection[i]);
					}
				}
			});

			let regex = /<\/?[^>]+>/gi;
			// Test the string against the regex to idetify wheather the string has any html tag
			return regex.test(oContainer.innerHTML) ? oContainer.innerHTML : "<div>" + oContainer.innerHTML + "</div>";
			/* eslint-disable sap-no-inner-html-access */
		},

		formatterSanitizeACRHTML: function(htmlString) {
			// Create new Element from the string and remove all elements matching the selectors list
			let aSelectors = ["script", "object", "embed", "link"];
			let oContainer = document.createElement("div");

			/* eslint-disable sap-no-inner-html-write, sap-no-inner-html-access */
			oContainer.innerHTML = htmlString;
			/* eslint-enable sap-no-inner-html-write */

			aSelectors.forEach(function(sSelector) {
				let oCollection = oContainer.querySelectorAll(sSelector);
				for (let i = 0; i < oCollection.length; ++i) {
					if (oCollection[i] && oCollection[i].parentNode) {
						oCollection[i].parentNode.removeChild(oCollection[i]);
					}
				}
			});

			let regex = /<\/?[^>]+>/gi;
			// Test the string against the regex to idetify wheather the string has any html tag
			return oContainer.innerHTML; //regex.test(oContainer.innerHTML) ? oContainer.innerHTML : "<div>" + oContainer.innerHTML + "</div>";
			/* eslint-disable sap-no-inner-html-access */
		}

	});
}, true);