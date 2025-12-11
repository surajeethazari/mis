sap.ui.define([
	"mis/features/indicatorVariant/WizardDialogController",
	"mis/common/constants/constants",
	"mis/common/textObject/TextObjectBindingHelper",
	"sap/ui/model/json/JSONModel",
	"mis/features/indicatorVariant/IndicatorVariantLogic",
	"mis/common/models/ErrorHandler",
	"mis/common/types/RadioButtonGroupIndex",
	"mis/common/models/TextObjectUtil",
	"sap/m/MessageBox",
	"mis/common/textObject/formatter",
	"mis/common/controls/helper/URLFormSubmit",
	"mis/common/util/MISDevice"
], function(WizardDialogController, constants, TextObjectBindingHelper, JSONModel, IndicatorVariantLogic, ErrorHandler,
	RadioButtonGroupIndex, TextObjectUtil, MessageBox, textObjectsFormatter, URLFormSubmit, MISDevice) {
	"use strict";

	let IndicatorWizard = WizardDialogController.extend("mis.features.indicatorVariant.IndicatorWizard", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_bReviewStepIsActive: false,

		_oTextObjectBindingHelper: null,

		_sReportType: undefined,

		_oTextObjectUtil: null,

		_bCreateSuccessful: false, //store if the create if the iv was successful, used as return value of the wizard

		_bObjectVisibilityAfterCreate: false,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			if (WizardDialogController.prototype.onInit) {
				WizardDialogController.prototype.onInit.apply(this, arguments);
			}

			this._oWizard = this.getView().byId("idIndicatorWizard");
			this._oNavContainer = this.getView().byId("wizardNavContainer");
			this._oWizardContentPage = this.getView().byId("wizardContentPage");
			this._rBManualSettingOfOutcomeAndTrendEnabled = this.getView().byId(
				"idRBManualSettingOfOutcomeAndTrendEnabled");
			this._rBAutomaticSettingOfOutcomeAndTrendEnabled = this.getView().byId(
				"idRBAutomaticSettingOfOutcomeAndTrendEnabled");

			//add review page to nav container
			this._oWizardReviewPage = sap.ui.xmlfragment(this.getView().getId(),
				"mis.features.indicatorVariant.IndicatorWizardReviewPage", this);
			this._oNavContainer.addPage(this._oWizardReviewPage);

			this._hookWizardButtons();
			this._oTextObjectUtil = new TextObjectUtil();
			this._oTextObjectBindingHelper = new TextObjectBindingHelper();
			this._oIndicatorVariantLogic = new IndicatorVariantLogic();
			this._oIndicatorVariantLogic.setCreateIvMode(this._oViewModel);
			this._oIndicatorVariantLogic.setDisplayMode(this._oViewModel, false);

			this._oViewModel = new JSONModel({
				bEditable: true,
				bShowSecurityClassification: true,
				sDefaultRestriction: "Internal", // TODO: replace with i18n
				sDefaultRestrictionID: "0",
				bDefaultTitleVisible: false
			});

			this._oIndicatorVariantLogic.setCalculationFinishedCallback(function() {
				//workaround because the radio buttons ignore bindings to "enabled" when they are invisible
				this._rBManualSettingOfOutcomeAndTrendEnabled.setEnabled(this._oViewModel.getProperty(
					"/bManualSettingOfOutcomeAndTrendEnabled"));
				this._rBAutomaticSettingOfOutcomeAndTrendEnabled.setEnabled(this._oViewModel.getProperty(
					"/bAutomaticSettingOfOutcomeAndTrendEnabled"));
			}.bind(this));

			this._oIndicatorVariantLogic.fillInitialViewModelFields(this._oViewModel, true);

			//listen to changes to bWizNextStepEnabled to enable or disable the step2 button in footer
			let oNextStepEnabledBinding = this._oViewModel.bindProperty("/bWizNextStepEnabled");
			oNextStepEnabledBinding.attachChange(function(oEvent) {
				this._adjustWizFooterButtons();
			}.bind(this));

			this.setModel(this._oViewModel, "viewModel");

			this._configureReportVariableControl("idStep2ReportTemplateVariable",
				"idStep2ReportTemplateVariableDisplay");
			this._configureReportVariableControl("idStep3ReportTemplateVariable",
				"idStep3ReportTemplateVariableDisplay");
			this._configureReportVariableControl("idStep4ReportTemplateVariable",
				"idStep4ReportTemplateVariableDisplay");

			this._bCreateSuccessful = false;
		},

		/*
			for the display controls use the same models as the edit controls.
			also unbind the variable path to prevent the display controls fetching of variables
			from report templates
		 */
		_configureReportVariableControl: function(sIDEditControl, sIDDisplayControl) {
			let oRepVarDisplay = this.byId(sIDDisplayControl);
			let oRepVarEdit = this.byId(sIDEditControl);
			oRepVarDisplay.unbindProperty("variablePath");
			oRepVarDisplay.synchronizeWith(oRepVarEdit);
		},

		_hookWizardButtons: function() {
			this._oWizardButtonHelper.adjustButtons(1, false, false);

			this._oWizardButtonHelper.attachEvent("back", function() {
				if (this._bReviewStepIsActive) {
					this.backToWizardContent();
				} else {
					this._oWizard.previousStep();
				}
				this._adjustWizFooterButtons();
			}.bind(this));

			this._oWizardButtonHelper.attachEvent("nextStep", function() {
				this._oWizard.nextStep();
			}.bind(this));

			this._oWizardButtonHelper.attachEvent("switchToReview", function() {
				this.wizardCompletedHandler();
			}.bind(this));

			this._oWizardButtonHelper.attachEvent("cancel", function() {
				this.getModel().resetChanges();
				this._oDialog.close();
			}.bind(this));

			this._oWizardButtonHelper.attachEvent("finish", function() {
				this._createIndicatorVariant();
			}.bind(this));
		},

		onExit: function() {
			if (WizardDialogController.prototype.onExit) {
				WizardDialogController.prototype.onExit.apply(this, arguments);
			}
		},

		_adjustWizFooterButtons: function() {
			this._oWizardButtonHelper.adjustButtons(this._oWizard.getProgress(),
				this._bReviewStepIsActive,
				this._oViewModel.getProperty("/bWizNextStepEnabled"));
		},

		_getTextObjectUtil: function() {
			return this._oTextObjectUtil;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler from sap.m.Wizard
		// /////////////////////////////////////////////////////////////////////////////

		wizardCompletedHandler: function() {
			this._bReviewStepIsActive = true;
			this._oNavContainer.to(this._oWizardReviewPage);
			this._adjustWizFooterButtons();
			ErrorHandler.removeMessagesForContext(this.getView().getBindingContext());
		},

		backToWizardContent: function() {
			this._bReviewStepIsActive = false;
			this._oNavContainer.backToPage(this._oWizardContentPage.getId());
			this._adjustWizFooterButtons();
		},

		wizardStepActivateHandler: function(oEvent) {
			this._adjustWizFooterButtons();
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Events from Review Step
		// /////////////////////////////////////////////////////////////////////////////

		onReviewGoToStep1: function() {
			this._showStepInWizard(0);
		},
		onReviewGoToStep2: function() {
			this._showStepInWizard(1);
		},
		onReviewGoToStep3: function() {
			this._showStepInWizard(2);
		},
		onReviewGoToStep4: function() {
			this._showStepInWizard(3);
		},

		_showStepInWizard: function(iStepNumber) {
			this.backToWizardContent();
			this._oWizard.goToStep(this._oWizard.getSteps()[iStepNumber]);
			this._oWizardButtonHelper.adjustButtons(this._oWizard.getProgress(),
				this._bReviewStepIsActive,
				this._oViewModel.getProperty("/bWizNextStepEnabled"));
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler from Steps
		// /////////////////////////////////////////////////////////////////////////////

		onStartDateChanged: function() {
			let oModel = this.getModel();
			let oContext = this.getView().getBindingContext();

			let sReportDefinitionID = oContext.getProperty("ReportDefinitionID");
			if (!sReportDefinitionID) {
				return;
			}

			this._fetchTemplatesForReportDef(oModel, oContext, sReportDefinitionID);
		},

		onEndDateChanged: function() {
			let oModel = this.getModel();
			let oContext = this.getView().getBindingContext();

			let sReportDefinitionID = oContext.getProperty("ReportDefinitionID");
			if (!sReportDefinitionID) {
				return;
			}

			this._fetchTemplatesForReportDef(oModel, oContext, sReportDefinitionID);
		},

		onTestStep2ReportPressed: function() {
			let oContext = this.getView().getBindingContext();
			this._showReportInNewPage(
				oContext.getProperty("ReportTechIDMain"),
				oContext.getProperty("ReportIDMain"),
				oContext.getProperty("MainBookmarkID"),
				this.byId("idStep2ReportTemplateVariable").getData().QueryVariables,
				oContext.getProperty("Syntax")
			);
		},

		onTestStep3ReportPressed: function() {
			let oContext = this.getView().getBindingContext();
			this._showReportInNewPage(
				oContext.getProperty("ReportTechIDDrilldown"),
				oContext.getProperty("ReportIDDrilldown"),
				oContext.getProperty("DrilldownBookmarkID"),
				this.byId("idStep3ReportTemplateVariable").getData().QueryVariables,
				oContext.getProperty("DrilldownSyntax")
			);
		},

		onTestStep4ReportPressed: function() {
			let oContext = this.getView().getBindingContext();
			this._showReportInNewPage(
				oContext.getProperty("ReportTechIDTargetForecast"),
				oContext.getProperty("ReportIDTargetForecast"),
				oContext.getProperty("TargetForecastBookmarkID"),
				this.byId("idStep4ReportTemplateVariable").getData().QueryVariables,
				oContext.getProperty("TargetForecastSyntax")
			);
		},

		onTestStep2ReportDisplayPressed: function() {
			let oContext = this.getView().getBindingContext();
			this._showReportInNewPage(
				oContext.getProperty("ReportTechIDMain"),
				oContext.getProperty("ReportIDMain"),
				oContext.getProperty("MainBookmarkID"),
				this.byId("idStep2ReportTemplateVariableDisplay").getData().QueryVariables,
				oContext.getProperty("Syntax")
			);
		},

		onTestStep3ReportDisplayPressed: function() {
			let oContext = this.getView().getBindingContext();
			this._showReportInNewPage(
				oContext.getProperty("ReportTechIDDrilldown"),
				oContext.getProperty("ReportIDDrilldown"),
				oContext.getProperty("DrilldownBookmarkID"),
				this.byId("idStep2ReportTemplateVariableDisplay").getData().QueryVariables,
				oContext.getProperty("DrilldownSyntax")
			);
		},

		onTestStep4ReportDisplayPressed: function() {
			let oContext = this.getView().getBindingContext();
			this._showReportInNewPage(
				oContext.getProperty("ReportTechIDTargetForecast"),
				oContext.getProperty("ReportIDTargetForecast"),
				oContext.getProperty("TargetForecastBookmarkID"),
				this.byId("idStep2ReportTemplateVariableDisplay").getData().QueryVariables,
				oContext.getProperty("TargetForecastSyntax")
			);
		},

		_showReportInNewPage: function(sReportTechnologyID, sReportID, sBookmarkID, aQueryVariables, sSyntax) {
			let oModel = this.getModel();
			let oBundle = this.getModel("i18n").getResourceBundle();
			if (!sBookmarkID && (!aQueryVariables || !sReportTechnologyID || !sReportID)) {
				MessageBox.error(oBundle.getText("errorMessageSelectReportTemplateFirstMessageBox"), {
					styleClass: MISDevice.getContentDensityClass()
				});
				return;
			}

			this._setViewBusy(true);
			let oPromise = this._getTextObjectUtil().fetchTestReportURL(oModel, sReportTechnologyID, sReportID,
				aQueryVariables, this._sMISSolutionID, sBookmarkID, this._sPeriodID, sSyntax);
			oPromise.then(function(sUrl) {
				this._setViewBusy(false);
				if (sReportTechnologyID === constants.REPORT_TECHNOLOGY_ID.SCA) {
					sap.m.URLHelper.redirect(sUrl, true);
				} else {
					URLFormSubmit.post("_blank", sUrl, sReportTechnologyID);
				}
			}.bind(this), function(oError) {
				this._setViewBusy(false);
				MessageBox.error(oError.sMessage, {
					styleClass: MISDevice.getContentDensityClass()
				});
			}.bind(this));
		},


		openReportDefinition: function() {
			this._oIndicatorVariantLogic.openReportDefinition(this.getRouter(), this.getView().getBindingContext()
				.getProperty(
					"ReportDefinitionID"), true);
		},

		openReportTemplate: function() {
			this._oIndicatorVariantLogic.openReportTemplate(this.getRouter(), this.getView().getBindingContext()
				.getProperty("ReportTemplateID"),
				true);
		},

		openDrillDownReportTemplate: function() {
			this._oIndicatorVariantLogic.openReportTemplate(this.getRouter(), this.getView().getBindingContext()
				.getProperty(
					"DrilldownTemplateID"), true);
		},

		openForecastReportTemplate: function() {
			this._oIndicatorVariantLogic.openReportTemplate(this.getRouter(), this.getView().getBindingContext()
				.getProperty(
					"TargetForecastTemplateID"), true);
		},

		onReportDefinitionValueHelp: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			let oValueHelpModel = this.getModel("vh");
			let sReportType = this._getReportType();
			let oPromise = this._oIndicatorVariantLogic.onActiveReportDefinitionValueHelp(oModel, oContext,
				oValueHelpModel, this._oViewModel,
				this._sMISSolutionID,
				sReportType,
				this.byId("perspectiveSelect"),
				this.byId("strategicPillarSelect"));

			oPromise.then(function(oReportDefinition) {
				//report definition selected
				this._setViewBusy(true);
				let oPeriodsModel = this.getModel("periodsModel");
				return this._oIndicatorVariantLogic.fetchTemplatesForReportDef(oModel, oContext, oPeriodsModel,
					this._oViewModel, this._sMISSolutionID,
					oReportDefinition.ID);
			}.bind(this)).then(function() {
				//fetching templates succeeded
				this._setViewBusy(false);
			}.bind(this), function() {
				//fetching templates failed
				this._setViewBusy(false);
			}.bind(this));
		},

		onPerspectiveSelected: function(oEvent) {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.onPerspectiveSelected(oModel, oContext, oEvent);
		},

		onStrategicPillarSelected: function(oEvent) {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.onStrategicPillarSelected(oModel, oContext, oEvent);
		},

		onReportTemplateValueHelp: function() {
			this._showReportTemplateValueHelp(IndicatorVariantLogic.REPORT_TYPES.KEY_PERFORMANCE_INDICATOR);
		},

		onReportTemplateDrilldownValueHelp: function() {
			this._showReportTemplateValueHelp(IndicatorVariantLogic.REPORT_TYPES.DRILLDOWN);
		},

		onReportTemplateForecastValueHelp: function() {
			this._showReportTemplateValueHelp(IndicatorVariantLogic.REPORT_TYPES.FORECAST);
		},

		_showReportTemplateValueHelp: function(sReportType) {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			let oValueHelpModel = this.getModel("vh");
			let oPeriodsModel = this.getModel("periodsModel");
			this._oIndicatorVariantLogic.onReportTemplateValueHelp(oModel, oContext, oValueHelpModel, oPeriodsModel,
				this._sMISSolutionID,
				sReportType, this._oViewModel);
		},

		//the user changed the generating method in step2, this can
		//trigger a change in the outcome trend radiobuttons
		onGeneratingMethodSelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.resetSelectedReportTemplate(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.resetStep2ExternalReferenceURL(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},

		//the user changed the generating method in step3, this can
		//trigger a change in the following controls
		onStep3GeneratingMethodSelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.resetStep3ReportTemplate(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.resetStep3ExternalReferenceURL(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},

		//the user changed the generating method in step4, this can
		//trigger a change in the following controls
		onStep4GeneratingMethodSelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.resetStep4ReportTemplate(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.resetStep4ExternalReferenceURL(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},

		onReportTypeSelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},

		onPublishingModeSelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},
		onDisplayModeSelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},

		onReportTemplateDrilldownEnabledSelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.resetStep3ReportTemplate(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.resetStep3Data(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.resetStep3ExternalReferenceURL(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},

		onReportTemplateTargetForecastEnabledSelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.resetStep4ReportTemplate(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.resetStep4Data(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.resetStep4ExternalReferenceURL(oModel, oContext, this._oViewModel);
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},

		// gets called when the initialTab checkbox from step2 was selected
		onInitialTabSelected: function(oEvent) {
			let oCheckBox = oEvent.getSource();
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			let iStep = parseInt(oCheckBox.data().step, 10);

			if (oCheckBox.getSelected() === true) {
				this._oIndicatorVariantLogic.setInitialOpenTab(oModel, oContext, this._oViewModel, iStep);
			}
		},

		openExternalReferenceURL: function(oEvent) {
			let oLink = oEvent.getSource();
			let sLink = oLink.getText();
			let oWindow = window.open(sLink, "_blank");
			oWindow.focus();
		},

		onStep2InvokeBySelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},

		onStep3InvokeBySelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},

		onStep4InvokeBySelected: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			this._oIndicatorVariantLogic.calculatePreselection(oModel, oContext, this._oViewModel);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Methods
		// /////////////////////////////////////////////////////////////////////////////

		setReportTypeKPI: function() {
			this._sReportType = IndicatorVariantLogic.REPORT_DEFINITION_TYPES.KEY_PERFORMANCE_INDICATOR;
			this._oIndicatorVariantLogic.setReportTypeKPI();
		},

		setReportTypeMR: function() {
			this._sReportType = IndicatorVariantLogic.REPORT_DEFINITION_TYPES.MONITORING_REPORT;
			this._oIndicatorVariantLogic.setReportTypeMR();
		},

		setCheckObjectVisibilityAfterCreate: function(bObjectVisibilityAfterCreate) {
			this._bObjectVisibilityAfterCreate = bObjectVisibilityAfterCreate;
		},

		setDataReference: function(sMISSolutionID, sOrgUnitID, sPeriodID, sOrgUnitName, bFromOverview, bFromStrategicPillar) {
			this._sMISSolutionID = sMISSolutionID;
			this._sOrgUnitID = sOrgUnitID;
			this._sPeriodID = sPeriodID;
			this._bFromOverview = bFromOverview;
			this._bFromStrategicPillar = bFromStrategicPillar;

			this._oViewModel.setProperty("/sMISSolution", sMISSolutionID);
			this._oViewModel.setProperty("/sOrgUnitName", sOrgUnitName);

			this._oIndicatorVariantLogic.setMISSolutionID(sMISSolutionID);
		},

		setTitle: function(sTitle) {
			this._oDialog.setTitle(sTitle);
		},

		/*
			set default title for the indicator variant.
			this depends on from where the wizard was initiated
		 */
		setDefaultTitle: function(sTitle) {
			// let oContext = this.getView().getBindingContext();
			// let oModel = this.getModel();
			// oModel.setProperty("Subject", sTitle, oContext);
		},

		/*
			call this after showing the dialog.
			this prefills the report definition and configures the ui accordingly.
		 */
		prefillReportDefinition: function(sReportDefinitionID) {
			let oModel = this.getModel();
			let oContext = this.getView().getBindingContext();
			this._setViewBusy(true);

			//fetch reportDefinition
			let oKey = {
				"ID": sReportDefinitionID
			};
			let sKey = oModel.createKey("/ReportDefinitionSet", oKey);
			oModel.read(sKey, {
				success: function(oData) {
					this._setViewBusy(false);
					//set report definition to indicator variant logic and prefill the fields
					this._oIndicatorVariantLogic.setReportDefinition(oData,
						oModel,
						oContext,
						this._oViewModel,
						this._sMISSolutionID,
						this.byId("perspectiveSelect"),
						this.byId("strategicPillarSelect"));

					this._fetchTemplatesForReportDef(oModel, oContext, oData.ID);

				}.bind(this),
				error: function() {
					this._setViewBusy(false);
					//TODO do something here?
				}
			});
		},

		_fetchTemplatesForReportDef: function(oModel, oContext, sReportDefinitionID) {
			this._setViewBusy(true);
			let oPeriodsModel = this.getModel("periodsModel");
			let oPromise = this._oIndicatorVariantLogic.fetchTemplatesForReportDef(oModel, oContext, oPeriodsModel, this
				._oViewModel, this._sMISSolutionID,
				sReportDefinitionID);

			oPromise.then(function() {
				//fetching templates succeeded
				this._setViewBusy(false);
			}.bind(this), function() {
				//fetching templates failed
				this._setViewBusy(false);
			}.bind(this));
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_getDialogCloseResult: function() {
			//can be overwritten;
			return this._bCreateSuccessful;
		},

		/*
			Depending on how the wizard was launched we filter report definitions based on
			reportyType (kpi or monitoring report)
		 */
		_getReportType: function() {
			return this._sReportType;
		},

		/*
			overwritten from wizardDialog
		 */
		_initializeContext: function() {
			let oModel = this.getModel();
			let oContext = oModel.createEntry("/IndicatorVariantSet", {
				properties: {
					"SharedOrgID": constants.GENERAL.NO_SHARED_ORGID,
					"DisplayTargetForecast": false,
					"DisplayDrilldown": false,
					"StartDate": this._oTextObjectRules.getProperty("/DefaultStartdate"),
					"EndDate": constants.GENERAL.END_OF_TIME
				}
			});
			this.getView().unbindElement();
			this.getView().setBindingContext(oContext);

			let oRulesModel = this.getModel("rules");

			let mDefaultRestrictions = oRulesModel.getProperty("/AccessRestrictionRules/" + constants.TEXT_OBJECT_TYPES
				.INDICATOR);
			this._oViewModel.setProperty("/sDefaultRestrictionID", mDefaultRestrictions.DefaultRestriction);
			this._oViewModel.setProperty("/sDefaultRestriction", this._restrictionLevelToText(mDefaultRestrictions
				.DefaultRestriction));
			this._oViewModel.setProperty("/bDefaultTitleVisible", mDefaultRestrictions.DefaultTitleVisible);
		},

		_getTitle: function(oI18NModel) {
			return oI18NModel.getResourceBundle().getText("appIndicatorWizardTitle");
		},

		_getStepCount: function() {
			return 4;
		},

		_getUsesReviewStep: function() {
			return true;
		},

		_createIndicatorVariant: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			let oNewIndicatorVariant = oModel.getData("", oContext);
			oNewIndicatorVariant = jQuery.extend({}, oNewIndicatorVariant);

			this._setViewBusy(true);

			oNewIndicatorVariant.MISSolutionID = this._sMISSolutionID;
			oNewIndicatorVariant.OrgID = this._sOrgUnitID;
			oNewIndicatorVariant.PeriodID = this._sPeriodID;
			oNewIndicatorVariant.OverviewPosition = this._bFromOverview ? 1 : 9999;
			oNewIndicatorVariant.StrategicPillarsPosition = this._bFromStrategicPillar ? 1 : 9999;

			//Fill in the query variables for every report
			oNewIndicatorVariant.QueryVariables = this._getQueryVariables("idStep2ReportTemplateVariable");
			oNewIndicatorVariant.DrillDownQueryVariables = this._getQueryVariables("idStep3ReportTemplateVariable");
			oNewIndicatorVariant.TargetForecastQueryVariables = this._getQueryVariables(
				"idStep4ReportTemplateVariable");


			//Fill default presentaion mode for SCA
			if (oNewIndicatorVariant.ReportTechIDMain === constants.REPORT_TECHNOLOGY_ID.SCA && !oNewIndicatorVariant.PresentationMode) {
				oNewIndicatorVariant.PresentationMode = "1";
			}
			if (oNewIndicatorVariant.ReportTechIDTargetForecast === constants.REPORT_TECHNOLOGY_ID.SCA && !oNewIndicatorVariant.TargetforecastPresentmode) {
				oNewIndicatorVariant.TargetforecastPresentmode = "1";
			}
			if (oNewIndicatorVariant.ReportTechIDDrilldown === constants.REPORT_TECHNOLOGY_ID.SCA && !oNewIndicatorVariant.DrilldownPresentationmode) {
				oNewIndicatorVariant.DrilldownPresentationmode = "1";
			}
			oModel.create("/IndicatorVariantSet", oNewIndicatorVariant, {
				success: function(oData) {
					if (this._bObjectVisibilityAfterCreate === false) {
						this._closeDialogSuccessful(false);
						return;
					}

					//check if the user will see something in his list
					oModel.callFunction("/IsIVRepresentedInPeriod", {
						method: "GET",
						urlParameters: {
							ID: oData.ID,
							MISSolutionID: this._sMISSolutionID,
							PeriodID: this._sPeriodID
						},
						success: function(oResult) {
							if (oResult && oResult.IsIVRepresentedInPeriod && oResult
								.IsIVRepresentedInPeriod.IsRepresented === true) {
								this._closeDialogSuccessful(false);
							} else {
								this._closeDialogSuccessful(true);
							}
						}.bind(this),
						error: function(oError) {
							this._closeDialogSuccessful(false);
						}.bind(this)
					});

				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					this._bCreateSuccessful = false;
					ErrorHandler.redirectMessages(oModel, oError, oContext.getPath());
				}.bind(this)
			});
		},


		_closeDialogSuccessful: function(bShowNotVisibleMessageBox) {
			this._setViewBusy(false);
			let oBundle = this.getModel("i18n").getResourceBundle();
			if (bShowNotVisibleMessageBox === true) {
				this.showInfoMessage(oBundle.getText("indicatorCreatedButNotVisible"), undefined, oBundle.getText(
					"indicatorCreatedButNotVisibleTitle"));
			} else {
				this.showSuccessMessage(oBundle.getText("appIndicatorWizardSuccessMessage"));
			}
			this._bCreateSuccessful = true;
			this._oDialog.close();
		},


		_getQueryVariables: function(sReportVariablesTableControlID) {
			let oReportVariablesControl = this.getView().byId(sReportVariablesTableControlID);

			let oData = oReportVariablesControl.getData();

			//TODO remove this when control from jens is ready
			let aRepVariables = oData.QueryVariables;
			if (!aRepVariables) {
				return;
			}


			aRepVariables.map(function(oVar) {
				oVar.__metadata = undefined;
				if (!oVar.QueryValues) {
					return;
				}

				oVar.QueryValues.map(function(oValue) {
					oValue.__metadata = undefined;
				});
			});


			return aRepVariables;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterReportDefinitionSelected: function(sReportDefinitionID) {
			if (sReportDefinitionID === null || sReportDefinitionID === undefined || sReportDefinitionID.length <= 0) {
				return false;
			}
			return true;
		},

		_formatterDateTimeToDate: function() {
			return textObjectsFormatter.dateTimeToDate.apply(this, arguments);
		},

		_formatterLowestStartDateTimeToDate: function(sMISSolutionID, oStartdateA2A, oStartdatePR, oStartdateWR) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				return textObjectsFormatter.dateTimeToDate(oStartdateA2A);
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				return textObjectsFormatter.dateTimeToDate(oStartdatePR);
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.WR) {
				return textObjectsFormatter.dateTimeToDate(oStartdateWR);
			}

			return null;
		},

		_restrictionLevelToText: function(iRestrictionLevel) {
			return textObjectsFormatter.restrictionLevelToSimpleText(iRestrictionLevel);
		},

		_restrictionLevelToLongText: function(iRestrictionLevel) {
			let oModel = this.getModel("i18n");
			if (!oModel) {
				return "";
			}

			return textObjectsFormatter.securityClassificationToFullText(oModel, iRestrictionLevel);
		},

		// This is only relevant for the Wizard Dialog and as it is not shows inside the dialog this will only prevent any thrown error
		_formatterGetIVPeriodname: function(bPIVMode, sPeriodNameIV, sPeriodID) {
			return "";
		}

	});

	//TODO add input variables
	IndicatorWizard.createController = function(mModels,
		fnAfterPopoverClose) {
		let oController = WizardDialogController.createController(
			"mis.features.indicatorVariant.IndicatorWizard",
			mModels,
			fnAfterPopoverClose);

		return oController;
	};

	return IndicatorWizard;

});