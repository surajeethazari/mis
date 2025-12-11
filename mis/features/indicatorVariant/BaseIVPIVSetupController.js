sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/features/indicatorVariant/IndicatorVariantLogic",
	"mis/common/types/RadioButtonGroupIndex",
	"mis/common/textObject/TextObjectDelimitDialog",
	"mis/common/models/ErrorHandler",
	"sap/base/Log",
	"mis/common/textObject/formatter"
], function(TextObjectDetailController, JSONModel, MISRouter, constants, IndicatorVariantLogic, RadioButtonGroupIndex,
	TextObjectDelimitDialog, ErrorHandler, Log, textObjectsFormatter) {
	"use strict";

	/*

	 */
	return TextObjectDetailController.extend("mis.features.indicatorVariant.BaseIVPIVSetupController", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * create viewModel and attach MISRouter events.
		 */
		onInit: function() {
			if (TextObjectDetailController.prototype.onInit) {
				TextObjectDetailController.prototype.onInit.apply(this, arguments);
			}

			this._rBManualSettingOfOutcomeAndTrendEnabled = this.getView().byId(
				"idRBManualSettingOfOutcomeAndTrendEnabled");
			this._rBAutomaticSettingOfOutcomeAndTrendEnabled = this.getView().byId(
				"idRBAutomaticSettingOfOutcomeAndTrendEnabled");

			this._oIndicatorVariantLogic = new IndicatorVariantLogic();
			this._oIndicatorVariantLogic.fillInitialViewModelFields(this._oViewModel, false);

			this._oIndicatorVariantLogic.setCalculationFinishedCallback(function() {
				//workaround because the radio buttons ignore bindings to "enabled" when they are invisible
				this._rBManualSettingOfOutcomeAndTrendEnabled.setEnabled(this._oViewModel.getProperty(
					"/bManualSettingOfOutcomeAndTrendEnabled"));
				this._rBAutomaticSettingOfOutcomeAndTrendEnabled.setEnabled(this._oViewModel.getProperty(
					"/bAutomaticSettingOfOutcomeAndTrendEnabled"));
			}.bind(this));
		},

		/**
		 * unhook the MISRouter events
		 */
		onExit: function() {
			if (TextObjectDetailController.prototype.onExit) {
				TextObjectDetailController.prototype.onExit.apply(this, arguments);
			}

		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event handlers
		// /////////////////////////////////////////////////////////////////////////////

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
				this.byId("idStep3ReportTemplateVariableDisplay").getData().QueryVariables,
				oContext.getProperty("DrilldownSyntax")
			);
		},

		onTestStep4ReportDisplayPressed: function() {
			let oContext = this.getView().getBindingContext();
			this._showReportInNewPage(
				oContext.getProperty("ReportTechIDTargetForecast"),
				oContext.getProperty("ReportIDTargetForecast"),
				oContext.getProperty("TargetForecastBookmarkID"),
				this.byId("idStep4ReportTemplateVariableDisplay").getData().QueryVariables,
				oContext.getProperty("TargetForecastSyntax")
			);
		},

		_showReportInNewPage: function(sReportTechnologyID, sReportID, sBookmarkID, aQueryVariables, sSyntax) {
			let bRes = this._openTestReportInNewWindow2(
				this.getModel(),
				this._sMISSolutionID,
				sReportTechnologyID,
				sReportID,
				sBookmarkID,
				aQueryVariables,
				this._sPeriodID,
				sSyntax
			);
			let oBundle = this.getModel("i18n").getResourceBundle();
			if (bRes === false) {
				this.showErrorMessage(oBundle.getText("errorMessageSelectReportTemplateFirstMessageBox"));
			}
		},

		openReportDefinition: function(oEvent) {
			oEvent.preventDefault();
			let bNewWindow = true; // Was: this._oViewModel.getProperty("/bEditable");
			this._oIndicatorVariantLogic.openReportDefinition(this.getRouter(), this.getView().getBindingContext()
				.getProperty(
					"ReportDefinitionID"), bNewWindow);
		},

		formatReportdefinitionLink: function(sReportDefinitionID) {
			if (sReportDefinitionID) {
				return this.getRouter().fullUrlForReportDefinition(sReportDefinitionID);
			}
		},

		openReportTemplate: function(oEvent) {
			oEvent.preventDefault();
			let bNewWindow = true; // this._oViewModel.getProperty("/bEditable");
			this._oIndicatorVariantLogic.openReportTemplate(this.getRouter(), this.getView().getBindingContext()
				.getProperty("ReportTemplateID"),
				bNewWindow);
		},

		formartReportTemplateLink: function(sReportTemplateID) {
			if (sReportTemplateID) {
				return this.getRouter().fullUrlForReportTemplate(sReportTemplateID);
			}
		},

		openDrillDownReportTemplate: function() {
			let bNewWindow = true; // this._oViewModel.getProperty("/bEditable");
			this._oIndicatorVariantLogic.openReportTemplate(this.getRouter(), this.getView().getBindingContext()
				.getProperty(
					"DrilldownTemplateID"),
				bNewWindow);
		},

		openForecastReportTemplate: function() {
			let bNewWindow = true; // this._oViewModel.getProperty("/bEditable");
			this._oIndicatorVariantLogic.openReportTemplate(this.getRouter(), this.getView().getBindingContext()
				.getProperty(
					"TargetForecastTemplateID"),
				bNewWindow);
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

		// gets called when the initialTab checkbox from step2, 3 or 4 was selected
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
		// /// Deep Update IV or PIV
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * override of textObjectDetailController behavior because we need a deep update
		 * @param {object} oODataModel the oDataModel
		 * @param {object} oViewModel the corresponding view model
		 * @param {array} aRefreshCommands an array of refresh commands
		 */
		_saveTextObject: function(oODataModel, oViewModel, aRefreshCommands) {
			// if (this.isValid() === false) {
			// 	Log.error("Save is not possible due to validation errors.");
			// 	return;
			// }
			this._removeErrorMessages(this.getEditContext());

			this._deepUpdateIndicator(oODataModel, oViewModel, aRefreshCommands, false, false);
		},


		/*
			trigger a deep update of the Indicator.
			deep update is via a deep create, the backend will distinguish between update or create automatically.
			deep update is unfortunatly not supported by odata at the moment
		 */
		_deepUpdateIndicator: function(oODataModel, oViewModel, aRefreshCommands, bForceETag, bCreateCopy) {
			let sPath = this.getView().getBindingContext().getPath();
			let oData = this.getView().getBindingContext().getObject();
			oData = jQuery.extend({}, oData);
			let oContext = this.getView().getBindingContext();

			//remove the expanded data otherwise we get an error on save
			oData.__metadata = undefined;
			oData.Attachments = undefined;
			oData.Links = undefined;
			oData.Versions = undefined;
			oData.ChangeProperties = undefined;
			oData.Restriction = undefined;
			oData.AccessCount = undefined;

			//reset the definitions
			oData.ReportDefinitionIn = undefined;
			oData.ReportTemplateIn = undefined;
			oData.ReportTemplateDrilldown = undefined;
			oData.ReportTemplateTarget = undefined;

			//reset expanded stuff from indicatorVariant
			oData.RelatedRiskIssues = undefined;
			oData.RelatedRisks = undefined;
			oData.RelatedActions = undefined;
			oData.RelatedStrategicObjectives = undefined;

			oData.Comments = undefined;
			oData.IndicatorVariantIn = undefined;
			oData.TargetForecastQueryVariables = undefined;
			oData.DrillDownQueryVariables = undefined;
			oData.QueryVariables = undefined;

			oData.RelatedIndicators = undefined;
			oData.Shares = undefined;
			oData.ScorecardPositions = undefined;

			oData.AccessCount = undefined;
			oData.Restriction = undefined;

			// Options to enable/disable display of values has been removed.
			oData.DisplayListAAA = true;
			oData.DisplayListForecast = true;
			oData.DisplayListTarget = true;


			oData.QueryVariables = this._getQueryVariables("idStep2ReportTemplateVariable");
			oData.DrillDownQueryVariables = this._getQueryVariables("idStep3ReportTemplateVariable");
			oData.TargetForecastQueryVariables = this._getQueryVariables("idStep4ReportTemplateVariable");

			//force an overwrite of the existing object
			oData.ForceUpdate = bForceETag;

			oODataModel.setRefreshAfterChange(false);
			this._setViewBusy(true);

			oODataModel.create(this.getTextObjectCreatePath(), oData, {
				success: function(oResponse) {
					this._setViewBusy(false);
					if (bCreateCopy === true) {
						//in case of copy this will trigger a navigation without history to the new object
						this._getSuccessfullCreatedHandler(this._sMISSolutionID)(oResponse);
					} else {
						this.showSuccessSaveMessage();
						this._deepUpdateSuccessfullHandler(oODataModel, oViewModel, aRefreshCommands, sPath,
							oResponse);
						oODataModel.setRefreshAfterChange(true);
						if (this._afterSuccessfullSave && typeof(this._afterSuccessfullSave) ===
							"function") {
							this._afterSuccessfullSave();
						}
					}
				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					this._redirectMessages(oError, oContext.getPath());
					if (oError.statusCode === 412 || oError.statusCode === "412") {
						this._onUpdateETagProblem(oError, oODataModel, oViewModel, aRefreshCommands);
					}
				}.bind(this)
			});
		},

		_getQueryVariables: function(sReportVariablesTableControlID) {
			let oReportVariablesControl = this.getView().byId(sReportVariablesTableControlID);
			if (oReportVariablesControl.getVisible() === false) {
				//do not send variables to the backend in case the user does not see them
				return undefined;
			}

			let oData = oReportVariablesControl.getData();
			return oData.QueryVariables;
		},

		_afterSuccessfullSave: function() {
			//INFO gets overwritten in PIV to do publishing stuff
		},


		/*
		 * the deep update had an etag problem, show the user the etag problem dialog and Trigger
		 * the update with a force if the user wants it.
		 */
		_onUpdateETagProblem: function(oResponseError, oODataModel, oViewModel, aRefreshCommands) {
			let oResourceBundle = this.getModel("i18n").getResourceBundle();
			this._getTextObjectUtil().showETagLockingConfirmation(oResourceBundle, this.getTextObjectTypeName(),
				oResponseError).then(function() {
				//promise fullfilled --> user chooses to save object with force etag overwrite
				this._deepUpdateIndicator(oODataModel, oViewModel, aRefreshCommands, true, false);
			}.bind(this)).catch(function() {
				//user does not want to overwrite so do nothing
			});
		},

		_switchToDisplayWithRefresh: function(oODataModel, oViewModel, aRefreshCommands, sPath) {
			//Trigger a refresh of the object because e.g. the status will be filled from the backend
			//also we have to trigger the viewBoundToTextObject here to reset the bindings for the variables controls
			this.refreshTextObject(false).then(function onSuccess(oModel, oTextObject) {
				//TODO quickfix for broken promises in refreshTextObject
				let oData = null;
				if (this.getView() && this.getView().getBindingContext()) {
					// in case of a closing dialog the bindingContext is no longer there
					oData = this.getView().getBindingContext().getObject();
				}
				this.onViewBoundToTextObject(oODataModel, oData);
				this._switchToDisplayMode(this._isRunningInDialog());
				this._getTextObjectUtil().executeRefreshCommands(oODataModel, oViewModel, aRefreshCommands,
					sPath);
				this.refreshShares();
			}.bind(this));
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////


		/**
		 * switch back to display mode.
		 * remove all changes made to the odataModel.
		 * special handling here: reset the bindings on the variables controls
		 */
		onCancelEdit: function() {
			TextObjectDetailController.prototype.onCancelEdit.apply(this, arguments);

			let oContext = this.getView().getBindingContext();
			let oODataModel = this.getModel();
			let oTextObject = this.getView().getBindingContext().getObject();

			this._prepareBindingsForStep2Variables(oODataModel, oTextObject.ReportTemplateIn);
			this._prepareBindingsForStep3Variables(oODataModel, oTextObject.ReportTemplateDrilldown);
			this._prepareBindingsForStep4Variables(oODataModel, oTextObject.ReportTemplateTarget);

			this._oIndicatorVariantLogic.calculatePreselection(oODataModel, oContext, this._oViewModel);
		},

		/**
		 * check if the object is inconsistent. if so then ask the user if he wants to delimit
		 * the object and call the functino import. if not just switch to the normal edit mode.
		 */
		onEdit: function() {
			let oData = this.getView().getBindingContext().getObject();
			let oModel = this.getModel();

			if (oData.IsNotCrossConsistent !== true) {
				TextObjectDetailController.prototype.onEdit.apply(this, arguments);
				return;
			}

			/* eslint-disable camelcase*/
			let sIV_ID = oData.ID;
			if (oData.IndicatorVariantIn && oData.IndicatorVariantIn.__ref) {
				let oIV = oModel.getProperty("/" + oData.IndicatorVariantIn.__ref);
				if (oIV) {
					sIV_ID = oIV.ID;
				}
			}
			let bDisableEdit = this._checkReportDefRetiredOrSolutionDisallowed();

			let oPromise = TextObjectDelimitDialog.showDelimitDialog(this.getModel("i18n"), bDisableEdit);
			oPromise.then(function(oEndDate) {
				//promise fulfilled --> user chooses to delimit the object
				//TODO get ID of IV in both cases
				this._delimitObject(oModel, sIV_ID, oEndDate, oData.MISSolutionID);
			}.bind(this));
			/* eslint-enable camelcase*/

			oPromise.catch(function(bCancel) {
				if (bCancel === true) {
					return;
				}
				//user does not want to delimit -> normal edit mode
				TextObjectDetailController.prototype.onEdit.apply(this, arguments);
			}.bind(this));
		},

		/**
		 * check the report definition of the IV for unfixable errors.
		 * @returns {boolean} if an unfixable inconsistency was found
		 */
		_checkReportDefRetiredOrSolutionDisallowed: function() {
			let oReportDef = this._oIndicatorVariantLogic.getSelectedReportDefinition();

			if (!oReportDef) {
				return true;
			}

			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A &&
				oReportDef.A2AAllowed === false) {
				return true;
			}
			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.PR &&
				oReportDef.PRAllowed === false) {
				return true;
			}
			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.WR &&
				oReportDef.WRAllowed === false) {
				return true;
			}

			if (oReportDef.Status === constants.REPORT_DEFINITION_STATUS.RETIRED) {
				return true;
			}

			//no unfixable inconsistency found
			return false;
		},

		/**
		 * call odata function import to delimit the indicator with the
		 * date selected from the dialog.
		 * @param  {object} oODataModel       [description]
		 * @param  {string} sTextObjectID     [description]
		 * @param  {date} oEndDate            [description]
		 * @param  {string} sMISSolutionID    [description]
		 */
		_delimitObject: function(oODataModel, sTextObjectID, oEndDate, sMISSolutionID) {
			this._setViewBusy(true);
			let oBundle = this.getModel("i18n").getResourceBundle();
			oODataModel.callFunction("/DelimitIndicatorVariant", {
				method: "POST",
				urlParameters: {
					ID: sTextObjectID,
					EndDate: oEndDate,
					MISSolutionID: sMISSolutionID
				},
				success: function(oData) {
					this._setViewBusy(false);
					this.refreshTextObject(true);
					this.showSuccessMessage(oBundle.getText("successMessageDelimit"));
				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					this.refreshTextObject();
					let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
					this.showErrorMessage(oErrorDetails.sMessage);
				}.bind(this)
			});
		},


		/**
		 * override of method from TextObjectDetailController because
		 * WR has customizable fields and we extract them from the odata model
		 * and set them into the viewModel so that also the switch to editing works.
		 * @param  {object} oODataModel the odata model
		 * @param  {object} oTextObject the text object from the binding change event handler
		 */
		onViewBoundToTextObject: function(oODataModel, oTextObject) {
			if (TextObjectDetailController.prototype.onViewBoundToTextObject) {
				TextObjectDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}
			let oObject = null;

			this._oIndicatorVariantLogic.setMISSolutionID(this._sMISSolutionID);
			this._oIndicatorVariantLogic.resetReportDefAndTemplates();

			if (oTextObject.ReportDefinitionIn && oTextObject.ReportDefinitionIn.__ref) {
				oObject = oODataModel.getProperty("/" + oTextObject.ReportDefinitionIn.__ref);
			} else {
				oObject = oTextObject.ReportDefinitionIn;
			}

			let oPerspectiveControl = this.byId("perspectiveSelect");
			this._oIndicatorVariantLogic.bindPerspectiveSelectToReportDefinition(oODataModel, this._sMISSolutionID,
				oPerspectiveControl,
				oObject);
			this._oIndicatorVariantLogic._oSelectedReportDefinition = oObject;

			let oStrategicPillarControl = this.byId("strategicPillarSelect");
			this._oIndicatorVariantLogic.bindStrategicPillarSelectToReportDefinition(oODataModel, this._sMISSolutionID,
				oStrategicPillarControl,
				oObject);
			this._oIndicatorVariantLogic._oSelectedReportDefinition = oObject;

			this._prepareBindingsForStep2Variables(oODataModel, oTextObject.ReportTemplateIn);
			this._prepareBindingsForStep3Variables(oODataModel, oTextObject.ReportTemplateDrilldown);
			this._prepareBindingsForStep4Variables(oODataModel, oTextObject.ReportTemplateTarget);

			let oContext = this.getView().getBindingContext();
			this._oIndicatorVariantLogic.calculatePreselection(oODataModel, oContext, this._oViewModel);

			this._oViewModel.setProperty("/sTextObjectTypeName", this.getTextObjectTypeName());
			this._oViewModel.setProperty("/sMISSolution", this._sMISSolutionID);
		},


		_prepareBindingsForStep2Variables: function(oODataModel, oReportTemplate, sVariablesBindingPath) {
			if (!oReportTemplate) {
				this._oViewModel.setProperty("/sStep2TemplateVariablePath", "");
				this._oViewModel.setProperty("/sStep2TemplateVariableReportID", "");
				this._oViewModel.setProperty("/sStep2TemplateVariableReportTechnologyID", "");
				return;
			}

			if (typeof oReportTemplate.__ref === "string") {
				oReportTemplate = oODataModel.getProperty("/" + oReportTemplate.__ref);
			}

			this._oIndicatorVariantLogic._oSelectedStep2ReportTemplate = oReportTemplate;

			if (!sVariablesBindingPath) {
				sVariablesBindingPath = this.getView().getElementBinding().getPath() + "/QueryVariables";
			}

			this._oViewModel.setProperty("/sStep2TemplateVariablePath", sVariablesBindingPath);
			this._oViewModel.setProperty("/sStep2TemplateVariableReportID", oReportTemplate.ReportID);
			this._oViewModel.setProperty("/sStep2TemplateVariableReportTechnologyID", oReportTemplate
				.ReportTechnologyID);
		},

		_prepareBindingsForStep3Variables: function(oODataModel, oReportTemplate, sVariablesBindingPath) {
			if (!oReportTemplate) {
				this._oViewModel.setProperty("/sStep3TemplateVariablePath", "");
				this._oViewModel.setProperty("/sStep3TemplateVariableReportID", "");
				this._oViewModel.setProperty("/sStep3TemplateVariableReportTechnologyID", "");
				return;
			}

			if (typeof oReportTemplate.__ref === "string") {
				oReportTemplate = oODataModel.getProperty("/" + oReportTemplate.__ref);
			}

			this._oIndicatorVariantLogic._oSelectedStep3ReportTemplate = oReportTemplate;

			if (!sVariablesBindingPath) {
				sVariablesBindingPath = this.getView().getElementBinding().getPath() + "/DrillDownQueryVariables";
			}

			this._oViewModel.setProperty("/sStep3TemplateVariablePath", sVariablesBindingPath);
			this._oViewModel.setProperty("/sStep3TemplateVariableReportID", oReportTemplate.ReportID);
			this._oViewModel.setProperty("/sStep3TemplateVariableReportTechnologyID", oReportTemplate
				.ReportTechnologyID);
		},

		_prepareBindingsForStep4Variables: function(oODataModel, oReportTemplate, sVariablesBindingPath) {
			if (!oReportTemplate) {
				this._oViewModel.setProperty("/sStep4TemplateVariablePath", "");
				this._oViewModel.setProperty("/sStep4TemplateVariableReportID", "");
				this._oViewModel.setProperty("/sStep4TemplateVariableReportTechnologyID", "");
				return;
			}

			if (typeof oReportTemplate.__ref === "string") {
				oReportTemplate = oODataModel.getProperty("/" + oReportTemplate.__ref);
			}

			this._oIndicatorVariantLogic._oSelectedStep4ReportTemplate = oReportTemplate;

			if (!sVariablesBindingPath) {
				sVariablesBindingPath = this.getView().getElementBinding().getPath() + "/TargetForecastQueryVariables";
			}

			this._oViewModel.setProperty("/sStep4TemplateVariablePath", sVariablesBindingPath);
			this._oViewModel.setProperty("/sStep4TemplateVariableReportID", oReportTemplate.ReportID);
			this._oViewModel.setProperty("/sStep4TemplateVariableReportTechnologyID", oReportTemplate
				.ReportTechnologyID);
		},


		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.INDICATOR;
		},

		/**
		 * @param {string} sSharedOrgID the shared org unit id
		 * @return {string}  the full path to the indicator variant
		 */
		createKeyForTextObject: function(sSharedOrgID) {
			let oKey = {
				"SharedOrgID": sSharedOrgID ? sSharedOrgID : constants.GENERAL.NO_SHARED_ORGID,
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"PeriodID": this._sPeriodID
			};
			return this.getModel().createKey(this.getTextObjectCreatePath(), oKey);
		},

		getSubjectPrefix: function() {
			let oContext = this.getView().getBindingContext();
			return oContext.getProperty("ReportDefinition");
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Feature Supports
		// /////////////////////////////////////////////////////////////////////////////

		supportsPerspectives: function() {
			return false;
		},

		supportsStrategicPillar: function() {
			return true;
		},

		supportsSubjectPrefix: function() {
			return true;
		},

		supportsBreadcrumbs: function() {
			return true;
		},

		supportsSharingToOtherOrgUnit: function() {
			return false; //INFO no sharing on setup screen, this is done on the detail screen
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// button visibility flags override
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * override to hide the period selector in WR detail page
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToEditMode: function(bRunningInDialog) {
			let bEditMode = this._oViewModel.getProperty("/bEditable");
			if (bEditMode === false) {
				//switch from display to edit mode - refreshes the variable table
				this.getView().byId("idStep2ReportTemplateVariableDisplay").resetData();
				this.getView().byId("idStep3ReportTemplateVariableDisplay").resetData();
				this.getView().byId("idStep4ReportTemplateVariableDisplay").resetData();

				this.getView().byId("idStep2ReportTemplateVariable").refreshBinding();
				this.getView().byId("idStep3ReportTemplateVariable").refreshBinding();
				this.getView().byId("idStep4ReportTemplateVariable").refreshBinding();
			}

			if (TextObjectDetailController.prototype._switchToEditMode) {
				TextObjectDetailController.prototype._switchToEditMode.apply(this, arguments);
			}

			//limit access is not supported
			this._oViewModel.setProperty("/bLimitAccessVisible", false);

			//period selector is always disabled for iv or piv
			this._oViewModel.setProperty("/bPeriodSelectorEnabled", false);

			this._oIndicatorVariantLogic.setDisplayMode(this._oViewModel, false);
			let oODataModel = this.getModel();
			let oContext = this.getView().getBindingContext();
			this._oIndicatorVariantLogic.calculatePreselection(oODataModel, oContext, this._oViewModel);
		},


		/**
		 * override to hide the period selector in WR detail page
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToDisplayMode: function(bRunningInDialog) {
			let bEditMode = this._oViewModel.getProperty("/bEditable");
			if (bEditMode === true) {
				//switch from edit or new mode to display mode - refreshes the variable table
				this.getView().byId("idStep2ReportTemplateVariable").resetData();
				this.getView().byId("idStep3ReportTemplateVariable").resetData();
				this.getView().byId("idStep4ReportTemplateVariable").resetData();

				this.getView().byId("idStep2ReportTemplateVariableDisplay").refreshBinding();
				this.getView().byId("idStep3ReportTemplateVariableDisplay").refreshBinding();
				this.getView().byId("idStep4ReportTemplateVariableDisplay").refreshBinding();
			}

			if (TextObjectDetailController.prototype._switchToDisplayMode) {
				TextObjectDetailController.prototype._switchToDisplayMode.apply(this, arguments);
			}

			//limit access is not supported
			this._oViewModel.setProperty("/bLimitAccessVisible", true);

			//period selector is always disabled for iv or piv
			this._oViewModel.setProperty("/bPeriodSelectorEnabled", false);

			this._oIndicatorVariantLogic.setDisplayMode(this._oViewModel, true);
			let oODataModel = this.getModel();
			let oContext = this.getView().getBindingContext();
			this._oIndicatorVariantLogic.calculatePreselection(oODataModel, oContext, this._oViewModel);
		},

		/**
		 * override to hide the period selector in WR detail page
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToVersionDialogMode: function(bRunningInDialog) {
			if (TextObjectDetailController.prototype._switchToVersionDialogMode) {
				TextObjectDetailController.prototype._switchToVersionDialogMode.apply(this, arguments);
			}

			//limit access is not supported
			this._oViewModel.setProperty("/bLimitAccessVisible", true);

			this._oIndicatorVariantLogic.setDisplayMode(this._oViewModel, true);
			let oODataModel = this.getModel();
			let oContext = this.getView().getBindingContext();
			this._oIndicatorVariantLogic.calculatePreselection(oODataModel, oContext, this._oViewModel);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Input Validation Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * input validation. At the moment only for description length (rich text)
		 * @return {boolean} true if no problem was found and data is ready to be sent to server.
		 */
		isValid: function() {
			let bIsValid = true;
			//Other checks can be added here
			return bIsValid;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterLowestStartDateTimeToDate: function(sMISSolutionID, oStartdateA2A, oStartdatePR, oStartdateWR,
			bCanChangeStartDate) {
			if (bCanChangeStartDate !== true) {
				//only set the mindate if the datepicker is enabled,
				//this prevents the startdate from beeing automatically changed for very old IVs
				return null;
			}

			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				return textObjectsFormatter.dateTimeToDate(oStartdateA2A);
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				return textObjectsFormatter.dateTimeToDate(oStartdatePR);
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.WR) {
				return textObjectsFormatter.dateTimeToDate(oStartdateWR);
			}

			return null;
		},

		_formatterGetIVPeriodname: function(bPIVMode, sPeriodNameIV, sPeriodID) {
			if (this._sMISSolutionID !== undefined) {
				if (bPIVMode === true) {
					let oPeriodsModel = this.getModel("periodsModel");
					let sPeriodName = oPeriodsModel.getPeriodName(this._sMISSolutionID, sPeriodID);
					return sPeriodName;
				} else {
					return sPeriodNameIV;
				}
			} else {
				return "";
			}
		},

		_fetchPivID: function(oModel, sMISSolutionID, ID, sSelectedPeriod) {
			return new Promise(function(fullfill, reject) {

				oModel.callFunction("/GetPIVfromIV", {
					method: "GET",
					urlParameters: {
						IndicatorVariantID: ID,
						PeriodID: sSelectedPeriod,
						MISSolutionID: sMISSolutionID
						// ObjectType: "IV"
					},
					success: function(oData) {
						if (oData && oData.GetPIVfromIV && oData.GetPIVfromIV
							.IndicatorPeriodVariantID) {
							fullfill({
								sPivID: oData.GetPIVfromIV.IndicatorPeriodVariantID,
								sPeriodID: oData.GetPIVfromIV.PeriodID
							});
						} else {
							reject();
						}
					},
					error: function(oError) {
						reject();
					}
				});

			});
		}

	});
});