sap.ui.define([
	"sap/ui/base/Object",
	"mis/common/constants/constants",
	"mis/common/valuehelps/ValueHelps",
	"sap/ui/core/Item",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function(UI5Object, constants, ValueHelps, CoreItem, Filter, FilterOperator) {
	"use strict";

	let IndicatorVariantLogic = UI5Object.extend("mis.features.indicatorVariant.IndicatorVariantLogic", {

		_oSelectedReportDefinition: null,
		_oSelectedStep2ReportTemplate: null, //from Step2
		_oSelectedStep3ReportTemplate: null, //from Step3
		_oSelectedStep4ReportTemplate: null, //from Step4

		_bModeCreateIV: false,
		_bModeEditIV: false,
		_bModeEditPIV: false,
		_bDisplayMode: false,

		_sForcedReportType: null,

		_sMISSolutionID: null, // the MIS solution the screen is in (A2A, PR or WR)

		_fnCalculationFinishedCallback: null,

		getSelectedReportDefinition: function() {
			return this._oSelectedReportDefinition;
		},

		resetReportDefAndTemplates: function() {
			this._oSelectedReportDefinition = null;
			this._oSelectedStep2ReportTemplate = null; //from Step2
			this._oSelectedStep3ReportTemplate = null; //from Step3
			this._oSelectedStep4ReportTemplate = null; //from Step4
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Methods
		// /////////////////////////////////////////////////////////////////////////////

		//same function can be used for template and definition because
		//the properties are named the same "A2AAllowed", ...
		_isRepDefOrRepTemplAllowed: function(sMISSolutionID, oRepTemplateOrDefinition) {
			switch (sMISSolutionID) {
				case constants.MIS_SOLUTIONS.A2A:
					return oRepTemplateOrDefinition.A2AAllowed;
				case constants.MIS_SOLUTIONS.PR:
					return oRepTemplateOrDefinition.PRAllowed;
				case constants.MIS_SOLUTIONS.WR:
					return oRepTemplateOrDefinition.WRAllowed;
				default:
					return false;
			}
		},

		isMISSolutionAllowedInReportDefinition: function(sMISSolutionID) {
			if (!this._oSelectedReportDefinition) {
				return false;
			}

			return this._isRepDefOrRepTemplAllowed(sMISSolutionID, this._oSelectedReportDefinition);
		},

		isMISSolutionAllowedInReportTemplates: function(sMISSolutionID) {
			if (this._oSelectedStep2ReportTemplate &&
				this._isRepDefOrRepTemplAllowed(sMISSolutionID, this._oSelectedStep2ReportTemplate) === false) {
				return false;
			}
			if (this._oSelectedStep3ReportTemplate &&
				this._isRepDefOrRepTemplAllowed(sMISSolutionID, this._oSelectedStep3ReportTemplate) === false) {
				return false;
			}
			if (this._oSelectedStep4ReportTemplate &&
				this._isRepDefOrRepTemplAllowed(sMISSolutionID, this._oSelectedStep4ReportTemplate) === false) {
				return false;
			}

			return true;
		},

		setCalculationFinishedCallback: function(fnCallback) {
			this._fnCalculationFinishedCallback = fnCallback;
		},

		/*
			tell the logic that we are in Create/Wizard mode.
		 */
		setCreateIvMode: function(oViewModel) {
			this._bModeCreateIV = true;
			this._bModeEditIV = false;
			this._bModeEditPIV = false;
			oViewModel.setProperty("/bCopyMode", true);
		},

		/*
			tell the logic that we are editing an IV.
		 */
		setEditIvMode: function() {
			this._bModeCreateIV = false;
			this._bModeEditIV = true;
			this._bModeEditPIV = false;
		},

		/*
			tell the logic that we are editing a PIV.
		 */
		setEditPivMode: function() {
			this._bModeCreateIV = false;
			this._bModeEditIV = false;
			this._bModeEditPIV = true;
		},

		/*
			tell the logic to only calculate the visibility's and not change the data itself.
			used for display mode of PIV and IV
		 */
		setDisplayMode: function(oViewModel, bDisplayMode) {
			this._bDisplayMode = bDisplayMode;
			if (oViewModel && bDisplayMode === true) {
				//in display mode we do not show the same elements as in create mode
				oViewModel.setProperty("/bCreateMode", false);
				oViewModel.setProperty("/bNewMode", false);
				oViewModel.setProperty("/bCopyMode", false);
			}
		},

		/*
			tell the logic to force report type to KPI.
			used for wizard when launched from KPI list.
		 */
		setReportTypeKPI: function() {
			this._sForcedReportType = IndicatorVariantLogic.REPORT_DEFINITION_TYPES.KEY_PERFORMANCE_INDICATOR;
		},

		/*
			tell the logic to force report type to MonitoringReport.
			used for wizard when launched from Monitoring Report list.
		 */
		setReportTypeMR: function() {
			this._sForcedReportType = IndicatorVariantLogic.REPORT_DEFINITION_TYPES.MONITORING_REPORT;
		},

		/*
			tell the logic that the solution is a specific one.
			used to disable the perspective selection if we are in weekly reports mode
		 */
		setMISSolutionID: function(sMISSolutionID) {
			this._sMISSolutionID = sMISSolutionID;
		},

		/* eslint-disable max-statements*/
		/*
			set the initial variables to the viewmodel that are used
			to manage visibility and enablement on the different steps
		 */
		fillInitialViewModelFields: function(oViewModel, bCreateMode) {
			oViewModel.setProperty("/bPIVMode", false);
			oViewModel.setProperty("/bCreateMode", bCreateMode);
			oViewModel.setProperty("/bNewMode", bCreateMode);
			oViewModel.setProperty("/bCopyMode", false);

			oViewModel.setProperty("/bStep1LastChangeVisible", false);

			oViewModel.setProperty("/bPublishingModeRadioButtonGroupEnabled",
				false); //depends on the selected report template in step 2
			oViewModel.setProperty("/bOutcomeTrendRadioButtonGroupEnabled", false);
			oViewModel.setProperty("/bWizNextStepEnabled",
				false); //enable or disable the "step" button inside the dialog
			oViewModel.setProperty("/bPerspectiveSelectVisible", false); //show the perspective selection in step 1
			oViewModel.setProperty("/bPerspectiveSelectEnabled", false); //enable the perspective selection in step 1
			oViewModel.setProperty("/bStrategicPillarSelectVisible", false); //show the strategic pillar selection in step 1
			oViewModel.setProperty("/bStrategicPillarSelectEnabled", false); //enable the strategic pillar selection in step 1
			oViewModel.setProperty("/bReportTypeRadioButtonGroupEnabled",
				false); //depending on report definition the radio buttons can be disabled
			oViewModel.setProperty("/bReportTemplateVisible", false);
			oViewModel.setProperty("/bPublishingModeVisible", false);
			oViewModel.setProperty("/bOutcomeTrendRadioButtonGroupVisible", false);
			oViewModel.setProperty("/bManualSettingOfOutcomeAndTrendEnabled", false);
			oViewModel.setProperty("/bAutomaticSettingOfOutcomeAndTrendEnabled", false);
			oViewModel.setProperty("/bDisplayInIndicatorListViewVisible", false);
			oViewModel.setProperty("/bDisableDefaultPublishingGroupVisible", false);
			oViewModel.setProperty("/bExtraPublishingGroupVisible", false);


			//these fields contain the binding which is set to the variable table of the templates
			oViewModel.setProperty("/sStep2TemplateVariablePath", "");
			oViewModel.setProperty("/sStep2TemplateVariableReportID", "");
			oViewModel.setProperty("/sStep2TemplateVariableReportTechnologyID", "");

			oViewModel.setProperty("/bStep2DSInvokeByVisible", false);
			oViewModel.setProperty("/bStep2DSBookmarkVisible", false);
			oViewModel.setProperty("/bStep2VariablesVisible", false);
			oViewModel.setProperty("/bStep2ExternalReferenceURLVisible", false);
			oViewModel.setProperty("/bStep2GeneratingMethodManualEnabled", false);
			oViewModel.setProperty("/bStep2GeneratingMethodExternalReferenceEnabled", false);
			oViewModel.setProperty("/bStep2DisplayModeSCAVisible", false);


			oViewModel.setProperty("/sStep3TemplateVariablePath", "");
			oViewModel.setProperty("/sStep3TemplateVariableReportID", "");
			oViewModel.setProperty("/sStep3TemplateVariableReportTechnologyID", "");


			oViewModel.setProperty("/bStep3DisplayDrilldownEnabled", false);
			oViewModel.setProperty("/bStep3NoDrillDownTemplateAvailableVisible", false);
			oViewModel.setProperty("/bStep3DSInvokeByVisible", false);
			oViewModel.setProperty("/bStep3DSBookmarkVisible", false);
			oViewModel.setProperty("/bStep3GeneratingMethodManualEnabled", false); //always false
			oViewModel.setProperty("/bStep3ExternalReferenceURLVisible", false);
			oViewModel.setProperty("/bStep3ReportTemplateVisible", false);
			oViewModel.setProperty("/bStep3VariablesVisible", false);
			oViewModel.setProperty("/bStep3GeneratingMethodExternalReferenceEnabled", false);

			oViewModel.setProperty("/sStep4TemplateVariablePath", "");
			oViewModel.setProperty("/sStep4TemplateVariableReportID", "");
			oViewModel.setProperty("/sStep4TemplateVariableReportTechnologyID", "");

			oViewModel.setProperty("/bStep4DisplayForecastEnabled", false);
			oViewModel.setProperty("/bStep4NoDrillDownTemplateAvailableVisible", false);
			oViewModel.setProperty("/bStep4DSInvokeByVisible", false);
			oViewModel.setProperty("/bStep4DSBookmarkVisible", false);
			oViewModel.setProperty("/bStep4GeneratingMethodManualEnabled", false); //always false
			oViewModel.setProperty("/bStep4ExternalReferenceURLVisible", false);
			oViewModel.setProperty("/bStep4ReportTemplateVisible", false);
			oViewModel.setProperty("/bStep4VariablesVisible", false);
			oViewModel.setProperty("/bStep4GeneratingMethodExternalReferenceEnabled", false);


			oViewModel.setProperty("/bStep1OpenReportDefinitionLinkVisible", false);
			oViewModel.setProperty("/bStep2OpenReportLinkVisible", false);
			oViewModel.setProperty("/bStep3OpenReportLinkVisible", false);
			oViewModel.setProperty("/bStep4OpenReportLinkVisible", false);
		},
		/* eslint-enable max-statements*/


		// /////////////////////////////////////////////////////////////////////////////
		// /// Links to open stuff in new window/tab
		// /////////////////////////////////////////////////////////////////////////////

		openReportDefinition: function(oMISRouter, sReportDefinitionID, bNewWindow) {
			if (bNewWindow) {
				let sUrl = oMISRouter.fullUrlForReportDefinition(sReportDefinitionID);
				window.open(sUrl, "_blank");
			} else {
				oMISRouter.navToReportDefinition(sReportDefinitionID);
			}
		},

		openReportTemplate: function(oMISRouter, sReportTemplateID, bNewWindow) {
			if (bNewWindow) {
				let sUrl = oMISRouter.fullUrlForReportTemplate(sReportTemplateID);
				window.open(sUrl, "_blank");
			} else {
				oMISRouter.navToReportTemplate(sReportTemplateID);
			}
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Preselect of fields
		// /////////////////////////////////////////////////////////////////////////////

		resetStep2: function(oModel, oContext, oViewModel) {
			this.resetSelectedReportTemplate(oModel, oContext, oViewModel);
			this.resetStep2ExternalReferenceURL(oModel, oContext, oViewModel);
		},

		resetStep3: function(oModel, oContext, oViewModel) {
			this.resetStep3ReportTemplate(oModel, oContext, oViewModel);
			this.resetStep3Data(oModel, oContext, oViewModel);
			this.resetStep3ExternalReferenceURL(oModel, oContext, oViewModel);

			oModel.setProperty("DisplayDrilldown", undefined, oContext);
		},

		resetStep4: function(oModel, oContext, oViewModel) {
			this.resetStep4ReportTemplate(oModel, oContext, oViewModel);
			this.resetStep4Data(oModel, oContext, oViewModel);
			this.resetStep4ExternalReferenceURL(oModel, oContext, oViewModel);

			oModel.setProperty("DisplayTargetForecast", undefined, oContext);
		},

		resetSelectedReportTemplate: function(oModel, oContext, oViewModel) {
			this._oSelectedStep2ReportTemplate = null;
			oModel.setProperty("ReportTemplateID", undefined, oContext);
			oModel.setProperty("ReportTemplate", undefined, oContext);
			oModel.setProperty("PublishingMode", undefined, oContext);
			oModel.setProperty("MainBookmarkID", undefined, oContext);
			oModel.setProperty("InvokeByMain", undefined, oContext);
			oModel.setProperty("ReportTechIDMain", undefined, oContext);
			oModel.setProperty("ReportIDMain", undefined, oContext);
			oViewModel.setProperty("/sStep2TemplateVariablePath", "");
			oViewModel.setProperty("/sStep2TemplateVariableReportID", "");
			oViewModel.setProperty("/sStep2TemplateVariableReportTechnologyID", "");
		},

		resetStep2ExternalReferenceURL: function(oModel, oContext, oViewModel) {
			oModel.setProperty("MainExternalReferenceURL", undefined, oContext);
		},

		resetStep3ReportTemplate: function(oModel, oContext, oViewModel) {
			this._oSelectedStep3ReportTemplate = null;
			oModel.setProperty("DrilldownTemplateID", undefined, oContext);
			oModel.setProperty("DrilldownTemplate", undefined, oContext);
			oModel.setProperty("EnforceDrilldownPeriodVar", undefined, oContext);
			oModel.setProperty("DrilldownBookmarkID", undefined, oContext);
			oModel.setProperty("InvokeByDrilldown", undefined, oContext);
			oModel.setProperty("ReportTechIDDrilldown", undefined, oContext);
			oModel.setProperty("ReportIDDrilldown", undefined, oContext);
			oViewModel.setProperty("/sStep3TemplateVariablePath", "");
			oViewModel.setProperty("/sStep3TemplateVariableReportID", "");
			oViewModel.setProperty("/sStep3TemplateVariableReportTechnologyID", "");
		},

		resetStep3Data: function(oModel, oContext, oViewModel) {
			oModel.setProperty("DrilldownGeneratingMethod", undefined, oContext);
			oModel.setProperty("DrilldownInitialTab", false, oContext);
		},

		resetStep3ExternalReferenceURL: function(oModel, oContext, oViewModel) {
			oModel.setProperty("DrilldownExternalReferenceURL", undefined, oContext);
		},

		resetStep4ReportTemplate: function(oModel, oContext, oViewModel) {
			this._oSelectedStep4ReportTemplate = null;
			oModel.setProperty("TargetForecastTemplateID", undefined, oContext);
			oModel.setProperty("TargetForecastTemplate", undefined, oContext);
			oModel.setProperty("EnforceTargetForecastPeriodVar", undefined, oContext);
			oModel.setProperty("TargetForecastBookmarkID", undefined, oContext);
			oModel.setProperty("TargetForecastInvokeBy", undefined, oContext);
			oModel.setProperty("ReportTechIDTargetForecast", undefined, oContext);
			oModel.setProperty("ReportIDTargetForecast", undefined, oContext);
			oViewModel.setProperty("/sStep4TemplateVariablePath", "");
			oViewModel.setProperty("/sStep4TemplateVariableReportID", "");
			oViewModel.setProperty("/sStep4TemplateVariableReportTechnologyID", "");
		},

		resetStep4Data: function(oModel, oContext, oViewModel) {
			oModel.setProperty("TargetForecastGeneratingMethod", undefined, oContext);
			oModel.setProperty("TargetForecastInitialTab", false, oContext);
		},

		resetStep4ExternalReferenceURL: function(oModel, oContext, oViewModel) {
			oModel.setProperty("TargetForecastExternalReferenceURL", undefined, oContext);
		},


		_isEditingIncosistentState: function(bIsInconsistet) {
			return bIsInconsistet && (this._bModeEditIV || this._bModeEditPIV);
		},

		_isEditing: function() {
			return this._bModeEditIV || this._bModeEditPIV;
		},


		/*
		 	all calls from calculatePreselection that change data in the context (e.g. setting default values).
			are disabled when the UI is in display only mode because we just want to calculate what fields are visible or not
			and do not want so change data.
		 */
		_changeContextData: function(sPath, vValue, oModel, oContext) {
			if (this._bDisplayMode === true) {
				return;
			}

			oModel.setProperty(sPath, vValue, oContext);
		},

		/* eslint-disable max-statements, complexity*/
		/*
			Preselect of fields depending on multiple inputs (e.g. report definition + report template + checkboxes + radiobuttons)

			the base assumption for this function is that we are in create mode (wizard) because this offers
			the user the most choices.
			for edit and display mode the choices are reduced
		 */
		calculatePreselection: function(oModel, oContext, oViewModel) {
			let sGeneratingMethod, sPublishingMode, sReportType, sInvokeBy, sReportTechID,
				bStep3NoDrillDownTemplateAvailableVisible,
				bStep4NoDrillDownTemplateAvailableVisible;

			let bIsInconsistet = oModel.getProperty("IsNotCrossConsistent", oContext);

			let oRepDef = this._oSelectedReportDefinition;
			let oStep2Templ = this._oSelectedStep2ReportTemplate;
			let oStep3Templ = this._oSelectedStep3ReportTemplate;
			let oStep4Templ = this._oSelectedStep4ReportTemplate;

			if (this._bDisplayMode) {
				//display of IV -> show version link
				oViewModel.setProperty("/bStep1LastChangeVisible", true);
			} else {
				//not displaying version link
				oViewModel.setProperty("/bStep1LastChangeVisible", false);
			}

			//check activation of step 2 & perspective selection
			//depends on selected report definition in step 1
			//once it is active it does not get deactivated anymore
			if (oRepDef) {
				oViewModel.setProperty("/bStep1OpenReportDefinitionLinkVisible", true);

				//activate the NEXT Step button inside the sap.m wiz
				oViewModel.setProperty("/bWizNextStepEnabled", true);

				//activate the PERSPECTIVE, STRATEGIC PILLAR SELECTION for A2A or PR report def
				if (this._sMISSolutionID === constants.MIS_SOLUTIONS.WR) {
					oViewModel.setProperty("/bPerspectiveSelectEnabled", false);
					oViewModel.setProperty("/bPerspectiveSelectVisible", false);

				} else {
					oViewModel.setProperty("/bPerspectiveSelectEnabled", true);
					oViewModel.setProperty("/bPerspectiveSelectVisible", true);
				}

				//activate the Strategic Pillar selection for A2A report definition
				if (this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
					oViewModel.setProperty("/bStrategicPillarSelectEnabled", true);
					oViewModel.setProperty("/bStrategicPillarSelectVisible", true);
				} else {
					oViewModel.setProperty("/bStrategicPillarSelectEnabled", false);
					oViewModel.setProperty("/bStrategicPillarSelectVisible", false);
				}

				if (this._isEditingIncosistentState(bIsInconsistet)) {
					//special handling for editing incosistent state:
					//enable input that depends directly on data from repDef or templates
					oViewModel.setProperty("/bPerspectiveSelectEnabled", true);
				}

			}

			if (oRepDef) {
				if (oRepDef.ExternalReferenceAllowed === true) {
					// oViewModel.setProperty("/bStep3NoDrillDownTemplateAvailableVisible", true);
					// oViewModel.setProperty("/bDisplayForecastEnabled", true);
				}
			}

			//check activation and preselection of REPORT TYPE radiobuttons
			if (oRepDef) {
				//activate the REPORT TYPE radio button group if nothing is predefined
				// oViewModel.setProperty("/bReportTypeRadioButtonGroupEnabled",
				// 	oRepDef.KeyPerformanceIndicatorAllowed &&
				// 	oRepDef.MonitoringReportAllowed);

				if (this._isEditingIncosistentState(bIsInconsistet)) {
					//special handling for editing incosistent state:
					//enable input that depends directly on data from repDef or templates
					oViewModel.setProperty("/bReportTypeRadioButtonGroupEnabled", true);
				} else if (this._sMISSolutionID === constants.MIS_SOLUTIONS.WR || this._sMISSolutionID === constants
					.MIS_SOLUTIONS.PR) {
					//for WR and PR only KPI is allowed, no monitoring reports
					oViewModel.setProperty("/bReportTypeRadioButtonGroupEnabled", false);
				} else if (oRepDef.KeyPerformanceIndicatorAllowed && !oRepDef.MonitoringReportAllowed) {
					oViewModel.setProperty("/bReportTypeRadioButtonGroupEnabled", false);
				} else if (!oRepDef.KeyPerformanceIndicatorAllowed && oRepDef.MonitoringReportAllowed) {
					oViewModel.setProperty("/bReportTypeRadioButtonGroupEnabled", false);
				} else if (this._sForcedReportType === IndicatorVariantLogic.REPORT_DEFINITION_TYPES
					.KEY_PERFORMANCE_INDICATOR ||
					this._sForcedReportType === IndicatorVariantLogic.REPORT_DEFINITION_TYPES.MONITORING_REPORT) {
					//in case we force the wiz to a specific report type (depends on where the wiz was called from)
					//preselect the field and enable the radiobuttongroup
					oViewModel.setProperty("/bReportTypeRadioButtonGroupEnabled", true);
					//reset the Forced type because to prevent a lock on this type
					this._sForcedReportType = null;
				} else {
					oViewModel.setProperty("/bReportTypeRadioButtonGroupEnabled", true);
				}


			}

			//enable or disable the STEP 2 GENERATING METHOD radio buttons depending on the definition
			if (oRepDef) {
				// oViewModel.setProperty("/bGeneratingMethodRadioButtonGroupEnabled",
				// 	oRepDef.ManualReportAllowed || oRepDef.ExternalReferenceAllowed);

				if (this._isEditingIncosistentState(bIsInconsistet)) {
					//special handling for editing incosistent state:
					//enable input that depends directly on data from repDef or templates
					// oViewModel.setProperty("/bGeneratingMethodRadioButtonGroupEnabled", true);
					oViewModel.setProperty("/bStep2GeneratingMethodManualEnabled", true);
					oViewModel.setProperty("/bStep2GeneratingMethodExternalReferenceEnabled", true);
					oViewModel.setProperty("/bStep3GeneratingMethodExternalReferenceEnabled", true);
					oViewModel.setProperty("/bStep4GeneratingMethodExternalReferenceEnabled", true);
				} else {

					oViewModel.setProperty("/bStep2GeneratingMethodManualEnabled", oRepDef.ManualReportAllowed);
					oViewModel.setProperty("/bStep2GeneratingMethodExternalReferenceEnabled", oRepDef
						.ExternalReferenceAllowed);
					oViewModel.setProperty("/bStep3GeneratingMethodExternalReferenceEnabled", oRepDef
						.ExternalReferenceAllowed);
					oViewModel.setProperty("/bStep4GeneratingMethodExternalReferenceEnabled", oRepDef
						.ExternalReferenceAllowed);

					//normal handling, no error state
					if (oRepDef.ManualReportAllowed || oRepDef.ExternalReferenceAllowed) {
						//both choices valid
						// oModel.setProperty("GeneratingMethod", undefined, oContext);
					} else {
						//manual report not allowed so "automatic" is the only option
						// oModel.setProperty("GeneratingMethod", "2", oContext);
						this._changeContextData("GeneratingMethod", "2", oModel, oContext);
					}
				}
			}

			//enable EXTERNAL REFERENCE URL input for GeneratingMethod "External Reference"
			if (oRepDef) {
				sGeneratingMethod = oModel.getProperty("GeneratingMethod", oContext);
				if (sGeneratingMethod === "3") {
					//External Reference -> allow input of URL
					oViewModel.setProperty("/bStep2ExternalReferenceURLVisible", true);
				} else {
					//other generating method -> no input of URL allowed
					oViewModel.setProperty("/bStep2ExternalReferenceURLVisible", false);
				}
			}




			//enable AUTOMATIC setting of outcome and trend radio buttons
			// depending on the selected generating method
			if (oStep2Templ) {
				sGeneratingMethod = oModel.getProperty("GeneratingMethod", oContext);
				if (sGeneratingMethod === "1") {
					//manual report -> no automatic setting of outcome and trend
					oViewModel.setProperty("/bAutomaticSettingOfOutcomeAndTrendEnabled", false);
				} else {
					//not manual report so let the user choose
					oViewModel.setProperty("/bAutomaticSettingOfOutcomeAndTrendEnabled", true);
				}
			}



			//enable of MANUAL setting outcome and trend
			if (oRepDef) {
				//disable first radio button
				oViewModel.setProperty("/bManualSettingOfOutcomeAndTrendEnabled",
					oRepDef.ManualSetOutcomeAndTrendAlllowed);

				if (this._isEditingIncosistentState(bIsInconsistet)) {
					//special handling for editing incosistent state:
					//enable input that depends directly on data from repDef or templates
					oViewModel.setProperty("/bManualSettingOfOutcomeAndTrendEnabled", true);
				}
			}



			//show or hide REPORT TEMPLATE, GENERATING, PUBLISHING GROUP, EXTRA PUBLISHING GROUP
			if (oRepDef) {
				sGeneratingMethod = oModel.getProperty("GeneratingMethod", oContext);
				sPublishingMode = oModel.getProperty("PublishingMode", oContext);

				if (sReportType === "2") {
					//not for monitoring report
					oViewModel.setProperty("/bDisplayInIndicatorListViewVisible", false);
				}

				if (sGeneratingMethod !== "2") {
					//for MANUAL publishing or EXTERNAL REFERENCE hide some fields or not selected yet
					oViewModel.setProperty("/bStep2DSInvokeByVisible", false);
					oViewModel.setProperty("/bStep2bStep2DSBookmarkVisible", false);
					oViewModel.setProperty("/bReportTemplateVisible", false);
					oViewModel.setProperty("/bPublishingModeVisible", false);
					oViewModel.setProperty("/bDisableDefaultPublishingGroupVisible", false);
					oViewModel.setProperty("/bExtraPublishingGroupVisible", false);
					oViewModel.setProperty("/bStep2DisplayModeSCAVisible", false);

					oViewModel.setProperty("/bOutcomeTrendRadioButtonGroupEnabled", true);
					oViewModel.setProperty("/bAutomaticSettingOfOutcomeAndTrendEnabled", false);

					if (sReportType === "1" && sGeneratingMethod === "1") {
						//only visible for automatic, published, kpi
						oViewModel.setProperty("/bDisplayInIndicatorListViewVisible", true);
					} else {
						oViewModel.setProperty("/bDisplayInIndicatorListViewVisible", false);
					}
				} else {
					//do not hide stuff
					// oViewModel.setProperty("/bStep2DSInvokeByVisible", true);
					oViewModel.setProperty("/bReportTemplateVisible", true);
					oViewModel.setProperty("/bPublishingModeVisible", true);
					oViewModel.setProperty("/bDisableDefaultPublishingGroupVisible", true);
					oViewModel.setProperty("/bExtraPublishingGroupVisible", true);
				}
			}


			if (oRepDef && oStep2Templ) {

				if (oStep2Templ.PublishingModeLive && oStep2Templ.PublishingModePublished) {
					//the template allows to select between publishing and live so
					//enable the radio button group
					oViewModel.setProperty("/bPublishingModeRadioButtonGroupEnabled", true);
				}

				if (this._isEditingIncosistentState(bIsInconsistet)) {
					//in error state allow editing of publishing mode
					oViewModel.setProperty("/bPublishingModeRadioButtonGroupEnabled", true);
				}
			}

			//show or hide OUTCOME and TREND radio buttons group
			if (oRepDef) {
				sGeneratingMethod = oModel.getProperty("GeneratingMethod", oContext);
				sPublishingMode = oModel.getProperty("PublishingMode", oContext);
				if (sGeneratingMethod === "1" || (sPublishingMode === "2" && sGeneratingMethod === "2")) {
					//visible if manual publishing OR
					//automatic publishing &&&
					oViewModel.setProperty("/bOutcomeTrendRadioButtonGroupVisible", true);
				} else {
					oViewModel.setProperty("/bOutcomeTrendRadioButtonGroupVisible", false);
				}
			}

			//hide the complete trend radio button group if there is only one choice left
			if (oRepDef && oStep2Templ) {
				let bAutomaticTrendEnabled = oViewModel.getProperty("/bAutomaticSettingOfOutcomeAndTrendEnabled");
				let bManualTrendEnabled = oViewModel.getProperty("/bManualSettingOfOutcomeAndTrendEnabled");
				if (bAutomaticTrendEnabled === false && bManualTrendEnabled === false) {
					oViewModel.setProperty("/bOutcomeTrendRadioButtonGroupEnabled", false);
					// oModel.setProperty("OutcomeTrendSetting", "3", oContext); //No Outcome and Trend
					this._changeContextData("OutcomeTrendSetting", "3", oModel, oContext);
				} else {
					oViewModel.setProperty("/bOutcomeTrendRadioButtonGroupEnabled", true);
				}
			}

			if (oRepDef && oStep2Templ) {
				sReportType = oModel.getProperty("ReportType", oContext);
				sPublishingMode = oModel.getProperty("PublishingMode", oContext);
				//rep type KPI &&


				if (sReportType === "2" || sPublishingMode === "1") {
					//monitoring report OR manual published ->hide
					oViewModel.setProperty("/bDisplayInIndicatorListViewVisible", false);
				} else if (sReportType === "2" && sPublishingMode === "2") {
					//automatic report AND LIVE -> hide
					oViewModel.setProperty("/bDisplayInIndicatorListViewVisible", false);
				} else {
					// -> show
					oViewModel.setProperty("/bDisplayInIndicatorListViewVisible", true);
				}
			}

			//show the DISABLE publishing group checkbox only if PUBLISHED is selected
			//show the EXTRA PUBLISHING group only if PUBLISHED is selected
			if (oRepDef && oStep2Templ) {
				sPublishingMode = oModel.getProperty("PublishingMode", oContext);
				if (sPublishingMode === "2") {
					oViewModel.setProperty("/bDisableDefaultPublishingGroupVisible", true);
					oViewModel.setProperty("/bExtraPublishingGroupVisible", true);
				} else {
					oViewModel.setProperty("/bDisableDefaultPublishingGroupVisible", false);
					oViewModel.setProperty("/bExtraPublishingGroupVisible", false);
				}
			}


			if (oRepDef && oStep2Templ) {
				let sReportTechIDMain = oModel.getProperty("ReportTechIDMain", oContext);
				sGeneratingMethod = oModel.getProperty("GeneratingMethod", oContext);

				//show or hide the step2 InvokeBy RadioButtons for DS reports
				if (sReportTechIDMain === constants.REPORT_TECHNOLOGY_ID.DS && sGeneratingMethod ===
					"2") { // Automatic  DS Report so show InvokeBy selector
					oViewModel.setProperty("/bStep2DSInvokeByVisible", true);
				} else {
					oViewModel.setProperty("/bStep2DSInvokeByVisible", false);
				}

				//Show or hide display mode radiobuttons for SCA reports
				if (sReportTechIDMain === constants.REPORT_TECHNOLOGY_ID.SCA) {
					oViewModel.setProperty("/bStep2DisplayModeSCAVisible", true);
					oModel.setProperty("Syntax", oStep2Templ.Syntax, oContext);
				} else {
					oViewModel.setProperty("/bStep2DisplayModeSCAVisible", false);
				}
			}

			//show or hide the step2 bookmark for DS reports
			if (oRepDef && oStep2Templ) {
				sInvokeBy = oModel.getProperty("InvokeByMain", oContext);

				if (sInvokeBy === "2") { // invoke by bookmark
					oViewModel.setProperty("/bStep2DSBookmarkVisible", true);
				} else {
					oViewModel.setProperty("/bStep2DSBookmarkVisible", false);
					oModel.setProperty("MainBookmarkID", "", oContext); //reset the bookmark ID
				}
			}

			//show or hide the step2 variables controlId
			//show if report template is visible or if we are using a ds report invoked by queries
			if (oRepDef) {
				sInvokeBy = oModel.getProperty("InvokeByMain", oContext);
				sGeneratingMethod = oModel.getProperty("GeneratingMethod", oContext);

				// invoke by query or (generatingMethod is automatic and no bookmark)
				if (sInvokeBy === "1" || (sGeneratingMethod === "2" && sInvokeBy !== "2")) {
					oViewModel.setProperty("/bStep2VariablesVisible", true);
				} else {
					oViewModel.setProperty("/bStep2VariablesVisible", false);
				}
			}


			//disable step 3 if no choice is available
			if (oRepDef) {
				bStep3NoDrillDownTemplateAvailableVisible = oViewModel.getProperty(
					"/bStep3NoDrillDownTemplateAvailableVisible");
				if (oRepDef.ExternalReferenceAllowed === false && bStep3NoDrillDownTemplateAvailableVisible) {
					// no external reference AND no drilldown template
					oViewModel.setProperty("/bStep3DisplayDrilldownEnabled", false);
				} else {
					oViewModel.setProperty("/bStep3DisplayDrilldownEnabled", true);
				}
			}


			//step 3 auto select GeneratingMethod if only one choice is available
			if (oRepDef) {
				let bDisplayDrilldown = oModel.getProperty("DisplayDrilldown", oContext);
				bStep3NoDrillDownTemplateAvailableVisible = oViewModel.getProperty(
					"/bStep3NoDrillDownTemplateAvailableVisible");
				if (bDisplayDrilldown &&
					bStep3NoDrillDownTemplateAvailableVisible && //no reportTemplate -> external ref
					!this._isEditingIncosistentState(bIsInconsistet)) {
					oModel.setProperty("DrilldownGeneratingMethod", "3", oContext);
				} else if (bDisplayDrilldown &&
					oRepDef.ExternalReferenceAllowed === false && //no external ref -> automatic
					!this._isEditingIncosistentState(bIsInconsistet)) {
					oModel.setProperty("DrilldownGeneratingMethod", "2", oContext);
				}
			}

			//show or hide the external reference URL in STEP3
			//show or hide the external report template input in STEP3
			if (oRepDef) {
				let sStep3GeneratingMethod = oModel.getProperty("DrilldownGeneratingMethod", oContext);
				oViewModel.setProperty("/bStep3ExternalReferenceURLVisible", false);
				oViewModel.setProperty("/bStep3ReportTemplateVisible", false);

				if (sStep3GeneratingMethod === "2") { // Automatic
					oViewModel.setProperty("/bStep3ReportTemplateVisible", true);
				}

				if (sStep3GeneratingMethod === "3") { // External Reference
					oViewModel.setProperty("/bStep3ExternalReferenceURLVisible", true);
				}
			}

			//disable step 4 if no choice is available
			if (oRepDef) {
				bStep4NoDrillDownTemplateAvailableVisible = oViewModel.getProperty(
					"/bStep4NoDrillDownTemplateAvailableVisible");
				if (oRepDef.ExternalReferenceAllowed === false && bStep4NoDrillDownTemplateAvailableVisible) {
					// no external reference AND no forecast template
					oViewModel.setProperty("/bStep4DisplayForecastEnabled", false);
				} else {
					oViewModel.setProperty("/bStep4DisplayForecastEnabled", true);
				}
			}

			//step 4 auto select GeneratingMethod if only one choice is available
			if (oRepDef) {
				let bDisplayTargetForecast = oModel.getProperty("DisplayTargetForecast", oContext);
				bStep4NoDrillDownTemplateAvailableVisible = oViewModel.getProperty(
					"/bStep4NoDrillDownTemplateAvailableVisible");
				if (bDisplayTargetForecast &&
					bStep4NoDrillDownTemplateAvailableVisible && //no reportTemplate -> external ref
					!this._isEditingIncosistentState(bIsInconsistet)) {
					oModel.setProperty("TargetForecastGeneratingMethod", "3", oContext);
				} else if (bDisplayTargetForecast &&
					oRepDef.ExternalReferenceAllowed === false && //no external ref -> automatic
					!this._isEditingIncosistentState(bIsInconsistet)) {
					oModel.setProperty("TargetForecastGeneratingMethod", "2", oContext);
				}
			}

			//show or hide the external reference URL in STEP4
			//show or hide the external report template input in STEP4
			if (oRepDef) {
				let sStep4GeneratingMethod = oModel.getProperty("TargetForecastGeneratingMethod", oContext);
				oViewModel.setProperty("/bStep4ExternalReferenceURLVisible", false);
				oViewModel.setProperty("/bStep4ReportTemplateVisible", false);

				if (sStep4GeneratingMethod === "2") { // Automatic
					oViewModel.setProperty("/bStep4ReportTemplateVisible", true);
				}

				if (sStep4GeneratingMethod === "3") { // External Reference
					oViewModel.setProperty("/bStep4ExternalReferenceURLVisible", true);
				}
			}


			//show or hide the step3 InvokeBy RadioButtons for DS reports
			if (oRepDef) {
				sReportTechID = oModel.getProperty("ReportTechIDDrilldown", oContext);

				if (sReportTechID === constants.REPORT_TECHNOLOGY_ID.DS) { // DS Report so show InvokeBy selector
					oViewModel.setProperty("/bStep3DSInvokeByVisible", true);
				} else {
					oViewModel.setProperty("/bStep3DSInvokeByVisible", false);
				}
			}

			//show or hide the step3 BookmarkID for DS reports invoked by bookmark
			if (oRepDef) {
				sInvokeBy = oModel.getProperty("InvokeByDrilldown", oContext);
				oViewModel.setProperty("/bStep3DSBookmarkVisible", false);

				if (oStep3Templ) {
					if (sInvokeBy === "2") { // invoke by bookmark
						oViewModel.setProperty("/bStep3DSBookmarkVisible", true);
						oViewModel.setProperty("/bStep3VariablesVisible", false);
					} else {
						oViewModel.setProperty("/bStep3VariablesVisible", true);
						oModel.setProperty("DrilldownBookmarkID", "", oContext); //reset the bookmark ID
					}
				} else {
					oViewModel.setProperty("/bStep3VariablesVisible", false);
				}
			}


			//show or hide the step4 InvokeBy RadioButtons for DS reports
			if (oRepDef) {
				sReportTechID = oModel.getProperty("ReportTechIDTargetForecast", oContext);

				if (sReportTechID === constants.REPORT_TECHNOLOGY_ID.DS) { // DS Report so show InvokeBy selector
					oViewModel.setProperty("/bStep4DSInvokeByVisible", true);
				} else {
					oViewModel.setProperty("/bStep4DSInvokeByVisible", false);
				}
			}

			//show or hide the step4 BookmarkID for DS reports invoked by bookmark
			if (oRepDef) {
				sInvokeBy = oModel.getProperty("TargetForecastInvokeBy", oContext);
				oViewModel.setProperty("/bStep4DSBookmarkVisible", false);

				if (oStep4Templ) {
					if (sInvokeBy === "2") { // invoke by bookmark
						oViewModel.setProperty("/bStep4DSBookmarkVisible", true);
						oViewModel.setProperty("/bStep4VariablesVisible", false);
					} else {
						oViewModel.setProperty("/bStep4VariablesVisible", true);
						oModel.setProperty("TargetForecastBookmarkID", "", oContext); //reset the bookmark ID
					}
				} else {
					oViewModel.setProperty("/bStep4VariablesVisible", false);
				}
			}

			//visibilites of open links
			if (oStep2Templ) {
				oViewModel.setProperty("/bStep2OpenReportLinkVisible", true);
			} else {
				oViewModel.setProperty("/bStep2OpenReportLinkVisible", false);
			}
			if (oStep3Templ) {
				oViewModel.setProperty("/bStep3OpenReportLinkVisible", true);
			} else {
				oViewModel.setProperty("/bStep3OpenReportLinkVisible", false);
			}
			if (oStep4Templ) {
				oViewModel.setProperty("/bStep4OpenReportLinkVisible", true);
			} else {
				oViewModel.setProperty("/bStep4OpenReportLinkVisible", false);
			}

			if (this._fnCalculationFinishedCallback && typeof(this._fnCalculationFinishedCallback) === "function") {
				this._fnCalculationFinishedCallback();
			}
		},
		/* eslint-enable max-statements, complexity*/

		// /////////////////////////////////////////////////////////////////////////////
		// /// VH Report Definition
		// /////////////////////////////////////////////////////////////////////////////

		onActiveReportDefinitionValueHelp: function(oModel, oContext, oValueHelpModel, oViewModel, sMISSolutionID,
			sReportType, oSelectCtrlPerspective, oSelectCtrlStrategicPillar) {
			return new Promise(function(fullfill, reject) {

				let oValueHelps = new ValueHelps(oModel);
				oValueHelps.openActiveReportDefinitionValueHelp(oValueHelpModel, sMISSolutionID, sReportType,
					function(oReportDefinition) {
						if (!oReportDefinition) {
							reject();
							return;
						}
						this.setReportDefinition(oReportDefinition, oModel, oContext, oViewModel,
							sMISSolutionID, oSelectCtrlPerspective, oSelectCtrlStrategicPillar);
						fullfill(oReportDefinition);
					}.bind(this));

			}.bind(this));
		},

		/*
			set data from a report definition. is called after selection from valuehelp or after fetching report definition to prefill the data.
		 */
		setReportDefinition: function(oReportDefinition, oModel, oContext, oViewModel, sMISSolutionID, oSelectCtrlPerspective, oSelectCtrlStrategicPillar) {
			this._oSelectedReportDefinition = oReportDefinition;
			this._setDataFromSelectedReportDefinition(oModel, oContext, oReportDefinition);

			//reset the perspective and ID when report definition is selected
			oModel.setProperty("Perspective", undefined, oContext);
			oModel.setProperty("PerspectiveID", undefined, oContext);
			this.bindPerspectiveSelectToReportDefinition(oModel, sMISSolutionID, oSelectCtrlPerspective, oReportDefinition);

			//reset the strategic pillar and ID when report definition is selected
			oModel.setProperty("StrategicPillar", undefined, oContext);
			oModel.setProperty("StrategicPillarID", undefined, oContext);
			this.bindStrategicPillarSelectToReportDefinition(oModel, sMISSolutionID, oSelectCtrlStrategicPillar, oReportDefinition);

			//reset data in step 2, 3 and 4
			this.resetStep2(oModel, oContext, oViewModel);
			this.resetStep3(oModel, oContext, oViewModel);
			this.resetStep4(oModel, oContext, oViewModel);

			this.calculatePreselection(oModel, oContext, oViewModel);
		},

		/*
		 * bind the perspective control to the perspectives of the selected report definitoin
		 */
		bindPerspectiveSelectToReportDefinition: function(oModel, sMISSolutionID, oSelectCtrl, oReportDefinition) {
			let sBindingPath = oModel.createKey("/ReportDefinitionSet", oReportDefinition);

			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				sBindingPath += "/A2APerspectives";
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				sBindingPath += "/PRPerspectives";
			} else {
				oSelectCtrl.unbindItems();
				return;
			}

			let oTemplate = new CoreItem({
				key: "{PerspectiveID}",
				text: "{Perspective}"
			});

			oSelectCtrl.bindAggregation("items", {
				path: sBindingPath,
				template: oTemplate
			});
		},

		/*
		 * bind the strategic pillar control to the strategic pillars of the selected report definitoin
		 */
		bindStrategicPillarSelectToReportDefinition: function(oModel, sMISSolutionID, oSelectCtrl, oReportDefinition) {
			let sBindingPath = oModel.createKey("/ReportDefinitionSet", oReportDefinition);

			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				sBindingPath += "/A2AStrategicPillars";
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				sBindingPath += "/PRStrategicPillars";
			} else {
				oSelectCtrl.unbindItems();
				return;
			}

			let oTemplate = new CoreItem({
				key: "{StrategicPillarID}",
				text: "{StrategicPillar}"
			});

			oSelectCtrl.bindAggregation("items", {
				path: sBindingPath,
				template: oTemplate
			});
		},

		_setDataFromSelectedReportDefinition: function(oModel, oContext, oReportDefinition) {
			oModel.setProperty("ReportDefinition", oReportDefinition.Subject, oContext);
			oModel.setProperty("ReportDefinitionID", oReportDefinition.ID, oContext);
			oModel.setProperty("DefinitionOwner", oReportDefinition.Owner, oContext);
			oModel.setProperty("DefinitionOwnerID", oReportDefinition.OwnerID, oContext);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Template counts
		// /////////////////////////////////////////////////////////////////////////////

		_getStartDateForTemplateFilter: function(oModel, oContext, oPeriodsModel, sMISSolutionID) {
			let oStartDate = oModel.getProperty("StartDate", oContext);
			if (this._bModeEditIV) {
				//Start Date of Future Period
				let oFuturePeriod = oPeriodsModel.getFuturePeriod(sMISSolutionID);
				if (oFuturePeriod) {
					oStartDate = oFuturePeriod.StartDate;
				}
			}
			return oStartDate;
		},

		_getEndDateForTemplateFilter: function(oModel, oContext, oPeriodsModel, sMISSolutionID) {
			let oEndDate = oModel.getProperty("EndDate", oContext);
			if (this._bModeEditPIV) {
				//End Date of Indicator
				oEndDate = oModel.getProperty("EndDateIV", oContext);
			}
			return oEndDate;
		},

		fetchTemplatesForReportDef: function(oModel, oContext, oPeriodsModel, oViewModel, sMISSolutionID,
			sReportDefinitionID) {
			return new Promise(function(fullfill, reject) {

				let oStartDate = this._getStartDateForTemplateFilter(oModel, oContext, oPeriodsModel,
					sMISSolutionID);
				let oEndDate = this._getEndDateForTemplateFilter(oModel, oContext, oPeriodsModel,
					sMISSolutionID);

				let aFilters = this._getReportTemplateFilter(sMISSolutionID,
					sReportDefinitionID,
					IndicatorVariantLogic.REPORT_TYPES.DRILLDOWN,
					oStartDate,
					oEndDate);

				let aFilters2 = this._getReportTemplateFilter(sMISSolutionID,
					sReportDefinitionID,
					IndicatorVariantLogic.REPORT_TYPES.FORECAST,
					oStartDate,
					oEndDate);

				let sGroupID = "IndicatorWizFetchRepTemplates";
				let aDeferredGroups = oModel.getDeferredGroups();
				aDeferredGroups.push(sGroupID);
				oModel.setDeferredGroups(aDeferredGroups);
				let sPath = "/ReportTemplateSet";

				oModel.read(sPath, {
					groupId: sGroupID,
					filters: aFilters
				});

				oModel.read(sPath, {
					groupId: sGroupID,
					filters: aFilters2
				});

				oModel.submitChanges({
					groupId: sGroupID,
					success: function(oBatchResponse) {
						let iDrillDownCount = 0;
						let iForecastCount = 0;

						try {
							iDrillDownCount = oBatchResponse.__batchResponses[0].data.results
								.length;
						} catch (e) {
							iDrillDownCount = 0;
						}

						try {
							iForecastCount = oBatchResponse.__batchResponses[1].data.results.length;
						} catch (e) {
							iForecastCount = 0;
						}

						this._enableDisableDrillDownAndForecast(oModel, oContext, oViewModel,
							iDrillDownCount, iForecastCount);
						this.calculatePreselection(oModel, oContext, oViewModel);

						fullfill();
					}.bind(this),
					error: function() {
						//in error case just enable the stuff, maybe the valuehelps still work
						this._enableDisableDrillDownAndForecast(oModel, oContext, oViewModel, 1, 1);
						this.calculatePreselection(oModel, oContext, oViewModel);
						reject();
					}.bind(this)
				});
			}.bind(this));
		},

		_enableDisableDrillDownAndForecast: function(oModel, oContext, oViewModel, iDrillDownCount, iForecastCount) {
			let bDisplayDrilldown = oModel.getProperty("DisplayDrilldown", oContext);
			if (bDisplayDrilldown !== true) {
				oViewModel.setProperty("/bStep3NoDrillDownTemplateAvailableVisible", iDrillDownCount <= 0);
			}

			let bDisplayTargetForecast = oModel.getProperty("DisplayTargetForecast", oContext);
			if (bDisplayTargetForecast !== true) {
				oViewModel.setProperty("/bStep4NoDrillDownTemplateAvailableVisible", iForecastCount <= 0);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initial Open Tab
		// /////////////////////////////////////////////////////////////////////////////

		setInitialOpenTab: function(oModel, oContext, oViewModel, iStepNumber) {
			if (iStepNumber === 2) {
				oModel.setProperty("DrilldownInitialTab", false, oContext);
				oModel.setProperty("TargetForecastInitialTab", false, oContext);
			} else if (iStepNumber === 3) {
				oModel.setProperty("MainInitialTab", false, oContext);
				oModel.setProperty("TargetForecastInitialTab", false, oContext);
			} else if (iStepNumber === 4) {
				oModel.setProperty("MainInitialTab", false, oContext);
				oModel.setProperty("DrilldownInitialTab", false, oContext);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// VH Perspective
		// /////////////////////////////////////////////////////////////////////////////

		onPerspectiveSelected: function(oModel, oContext, oEvent) {
			oModel.setProperty("Perspective", oEvent.getParameter("selectedItem").getText(), oContext);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// VH Strategic Pillar
		// /////////////////////////////////////////////////////////////////////////////

		onStrategicPillarSelected: function(oModel, oContext, oEvent) {
			oModel.setProperty("StrategicPillar", oEvent.getParameter("selectedItem").getText(), oContext);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// VH ReportTemplate
		// /////////////////////////////////////////////////////////////////////////////

		_getReportTemplateFilter: function(sMISSolutionID, sReportDefinitionID, sReportType, oStartDate, oEndDate) {
			let aFilters = [];
			aFilters.push(new Filter("MISSolutionIDFilter", FilterOperator.EQ, sMISSolutionID));
			aFilters.push(new Filter("ReportDefinitionID", FilterOperator.EQ, sReportDefinitionID));
			// Template                     //IV
			aFilters.push(new Filter("EndDate", FilterOperator.GE, oEndDate));
			aFilters.push(new Filter("StartDate", FilterOperator.LE, oStartDate));

			if (sReportType === IndicatorVariantLogic.REPORT_TYPES.KEY_PERFORMANCE_INDICATOR) {
				aFilters.push(new Filter("TemplateForKPIMonitoringReport", FilterOperator.EQ, true));
			} else if (sReportType === IndicatorVariantLogic.REPORT_TYPES.DRILLDOWN) {
				aFilters.push(new Filter("PublishingModeLive", FilterOperator.EQ, true));
				aFilters.push(new Filter("TemplateForDrilldown", FilterOperator.EQ, true));
			} else if (sReportType === IndicatorVariantLogic.REPORT_TYPES.FORECAST) {
				aFilters.push(new Filter("PublishingModeLive", FilterOperator.EQ, true));
				aFilters.push(new Filter("TemplateForTargetAndForecast", FilterOperator.EQ, true));
			}
			return aFilters;
		},

		//sReportType: IndicatorVariantLogic.REPORT_TYPES
		onReportTemplateValueHelp: function(oModel, oContext, oValueHelpModel, oPeriodsModel, sMISSolutionID, sReportType,
			oViewModel) {
			return new Promise(function(fullfill, reject) {

				let oStartDate = this._getStartDateForTemplateFilter(oModel, oContext, oPeriodsModel,
					sMISSolutionID);
				let oEndDate = this._getEndDateForTemplateFilter(oModel, oContext, oPeriodsModel,
					sMISSolutionID);

				if (this._bModeEditIV) {
					//Start Date of Future Period
					let oFuturePeriod = oPeriodsModel.getFuturePeriod(sMISSolutionID);
					if (oFuturePeriod) {
						oStartDate = oFuturePeriod.StartDate;
					}
				} else if (this._bModeEditPIV) {
					//End Date of Indicator
					oEndDate = oModel.getProperty("EndDateIV", oContext);
				}

				//filter needed for date range, solution, definitionID and template type(kpi, forecast, drilldown)
				let sReportDefinitionID = oModel.getProperty("ReportDefinitionID", oContext);

				let aFilters = this._getReportTemplateFilter(sMISSolutionID, sReportDefinitionID, sReportType,
					oStartDate, oEndDate);

				let oValueHelps = new ValueHelps(oModel);
				oValueHelps.openReportTemplateValueHelp(aFilters, function(oReportTemplate) {
					if (!oReportTemplate) {
						reject();
						return;
					}

					this._setDataFromSelectedReportTemplate(oModel, oContext, oReportTemplate,
						sReportType, oViewModel);
					fullfill(oReportTemplate);
				}.bind(this));

			}.bind(this));
		},

		/* eslint-disable max-statements */
		_setDataFromSelectedReportTemplate: function(oModel, oContext, oReportTemplate, sReportType, oViewModel) {
			if (sReportType === IndicatorVariantLogic.REPORT_TYPES.KEY_PERFORMANCE_INDICATOR) {
				//the main report in step 2 (mandatory to be filled)
				this._oSelectedStep2ReportTemplate = oReportTemplate;
				oModel.setProperty("ReportTemplateID", oReportTemplate.ID, oContext);
				oModel.setProperty("ReportTemplate", oReportTemplate.Subject, oContext);
				oModel.setProperty("DefaultPublishingGroup", oReportTemplate.DefaultPublishingGroup, oContext);
				oModel.setProperty("EnforceReportPeriodVar", oReportTemplate.EnforcePeriodVariable, oContext);
				oModel.setProperty("MainBookmarkID", oReportTemplate.BookmarkID, oContext);
				oModel.setProperty("InvokeByMain", "1", oContext); //invoke by query is the default
				oModel.setProperty("ReportTechIDMain", oReportTemplate.ReportTechnologyID, oContext);
				oModel.setProperty("ReportIDMain", oReportTemplate.ReportID, oContext);
				oModel.setProperty("Syntax", oReportTemplate.Syntax, oContext);
				//bind the variable table to the selected report template
				oViewModel.setProperty("/sStep2TemplateVariablePath", oModel.createKey("/ReportTemplateSet",
						oReportTemplate) + "/QueryVariables",
					oContext);
				oViewModel.setProperty("/sStep2TemplateVariableReportID", oReportTemplate.ReportID);
				oViewModel.setProperty("/sStep2TemplateVariableReportTechnologyID", oReportTemplate.ReportTechnologyID);
				this._preselectFromKPIReportTemplate(oModel, oContext, oReportTemplate, oViewModel);
				this.calculatePreselection(oModel, oContext, oViewModel);
			} else if (sReportType === IndicatorVariantLogic.REPORT_TYPES.DRILLDOWN) {
				//the drilldown report in step 3
				this._oSelectedStep3ReportTemplate = oReportTemplate;
				oModel.setProperty("DrilldownTemplateID", oReportTemplate.ID, oContext);
				oModel.setProperty("DrilldownTemplate", oReportTemplate.Subject, oContext);
				oModel.setProperty("EnforceDrilldownPeriodVar", oReportTemplate.EnforcePeriodVariable, oContext);
				oModel.setProperty("DrilldownBookmarkID", oReportTemplate.BookmarkID, oContext);
				oModel.setProperty("InvokeByDrilldown", "1", oContext); //invoke by query is the default
				oModel.setProperty("ReportTechIDDrilldown", oReportTemplate.ReportTechnologyID, oContext);
				oModel.setProperty("ReportIDDrilldown", oReportTemplate.ReportID, oContext);
				oModel.setProperty("DrilldownSyntax", oReportTemplate.Syntax, oContext);
				//bind the variable table to the selected report template
				oViewModel.setProperty("/sStep3TemplateVariablePath", oModel.createKey("/ReportTemplateSet",
						oReportTemplate) + "/QueryVariables",
					oContext);
				oViewModel.setProperty("/sStep3TemplateVariableReportID", oReportTemplate.ReportID);
				oViewModel.setProperty("/sStep3TemplateVariableReportTechnologyID", oReportTemplate.ReportTechnologyID);
				this._preselectFromDRIReportTemplate(oModel, oContext, oReportTemplate, oViewModel);
				this.calculatePreselection(oModel, oContext, oViewModel);
			} else if (sReportType === IndicatorVariantLogic.REPORT_TYPES.FORECAST) {
				//the forecast report in step 4
				this._oSelectedStep4ReportTemplate = oReportTemplate;
				oModel.setProperty("TargetForecastTemplateID", oReportTemplate.ID, oContext);
				oModel.setProperty("TargetForecastTemplate", oReportTemplate.Subject, oContext);
				oModel.setProperty("EnforceTargetForecastPeriodVar", oReportTemplate.EnforcePeriodVariable, oContext);
				oModel.setProperty("TargetForecastBookmarkID", oReportTemplate.BookmarkID, oContext);
				oModel.setProperty("TargetForecastInvokeBy", "1", oContext); //invoke by query is the default
				oModel.setProperty("ReportTechIDTargetForecast", oReportTemplate.ReportTechnologyID, oContext);
				oModel.setProperty("ReportIDTargetForecast", oReportTemplate.ReportID, oContext);
				oModel.setProperty("TargetForecastSyntax", oReportTemplate.Syntax, oContext);
				//bind the variable table to the selected report template
				oViewModel.setProperty("/sStep4TemplateVariablePath", oModel.createKey("/ReportTemplateSet",
						oReportTemplate) + "/QueryVariables",
					oContext);
				oViewModel.setProperty("/sStep4TemplateVariableReportID", oReportTemplate.ReportID);
				oViewModel.setProperty("/sStep4TemplateVariableReportTechnologyID", oReportTemplate.ReportTechnologyID);
				this._preselectFromFORReportTemplate(oModel, oContext, oReportTemplate, oViewModel);
				this.calculatePreselection(oModel, oContext, oViewModel);
			}
		},
		/* eslint-enable max-statements */


		_preselectFromKPIReportTemplate: function(oModel, oContext, oReportTemplate, oViewModel) {
			if (oReportTemplate.PublishingModeLive && !oReportTemplate.PublishingModePublished) {
				oModel.setProperty("PublishingMode", "1", oContext);
				oViewModel.setProperty("/bPublishingModeRadioButtonGroupEnabled", false);
			} else if (!oReportTemplate.PublishingModeLive && oReportTemplate.PublishingModePublished) {
				oModel.setProperty("PublishingMode", "2", oContext);
				oViewModel.setProperty("/bPublishingModeRadioButtonGroupEnabled", false);
			} else {
				// oModel.setProperty("PublishingMode", undefined, oContext);
				oViewModel.setProperty("/bPublishingModeRadioButtonGroupEnabled", true);
			}
		},

		_preselectFromDRIReportTemplate: function(oModel, oContext, oReportTemplate, oViewModel) {

		},

		_preselectFromFORReportTemplate: function(oModel, oContext, oReportTemplate, oViewModel) {

		}

	});

	IndicatorVariantLogic.REPORT_TYPES = {
		KEY_PERFORMANCE_INDICATOR: "KPI",
		DRILLDOWN: "DRI",
		FORECAST: "FOR"
	};

	IndicatorVariantLogic.REPORT_DEFINITION_TYPES = {
		KEY_PERFORMANCE_INDICATOR: "1",
		MONITORING_REPORT: "2"
	};

	return IndicatorVariantLogic;

});