sap.ui.define([
	"mis/features/indicatorVariant/BaseIVPIVSetupController",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/common/models/ErrorHandler",
	"mis/common/valuehelps/ValueHelps",
	"sap/m/MessageBox",
	"sap/base/Log",
	"mis/common/util/MISDevice",
	"mis/common/valuehelps/OrgUnitAndPerspectiveSelector"
], function(BaseIVPIVSetupController, JSONModel, MISRouter, constants, ErrorHandler, ValueHelps, MessageBox, Log, MISDevice,
	OrgUnitAndPerspectiveSelector) {
	"use strict";

	/*

	 */
	return BaseIVPIVSetupController.extend("mis.features.indicatorVariant.IndicatorVariantSetup", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * create viewModel and attach MISRouter events.
		 */
		onInit: function() {
			if (BaseIVPIVSetupController.prototype.onInit) {
				BaseIVPIVSetupController.prototype.onInit.apply(this, arguments);
			}

			this._oIndicatorVariantLogic.setEditIvMode();

			if (this.getRouter()) {
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_INDICATOR_VARIANT_SETUP,
					this._onNavigatedToTextObject, this);
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_INDICATOR_VARIANT_SETUP,
					this._onNavigatedToNewTextObject, this);
			}
		},

		/**
		 * unhook the MISRouter events
		 */
		onExit: function() {
			if (BaseIVPIVSetupController.prototype.onExit) {
				BaseIVPIVSetupController.prototype.onExit.apply(this, arguments);
			}

			//detach router events because the controller can be used in a Dialog
			//and after close of dialog the instance should disappear
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_INDICATOR_VARIANT_SETUP,
				this._onNavigatedToTextObject, this);
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_INDICATOR_VARIANT_SETUP,
				this._onNavigatedToNewTextObject, this);
		},

		_onNavigatedToTextObject: function(oEvent) {
			if (BaseIVPIVSetupController.prototype._onNavigatedToTextObject) {
				BaseIVPIVSetupController.prototype._onNavigatedToTextObject.apply(this, arguments);
			}

			//trigger the automatic switch to edit mode. used after copy of meeting
			//see afterViewBound function for switch to edit
			let oQuery = oEvent.getParameter("query");
			this._bSwitchToEditMode = oQuery && oQuery.editMode === "true";
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from BaseIVPIVSetupController, TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			oRouter.navToIndicatorVariantSetup(oData.ID, true, oData.PeriodID);
		},

		onCreate: function() {
			// let oContext = this.getView().getBindingContext();
			this._removeErrorMessages(this.getEditContext());

			let oODataModel = this.getView().getModel();
			this._deepUpdateIndicator(oODataModel, this._oViewModel, null, false, true);
		},

		/**
		 * called when the user presses the "copy" button.
		 * let the user select and org unit and navigate to the new indicatorvariant page.
		 */
		onCopy: function() {
			let oPromise = this._selectOrgUnitAndPerspective();

			oPromise.then(function onResolve(mSelected) {
				this._createIndicatorVariantSetupCopy(mSelected);
			}.bind(this));
		},

		_createIndicatorVariantSetupCopy: function(mSelected) {
			this._setViewBusy(true);

			let oODataModel = this.getView().getModel();
			let oIV = this.getView().getBindingContext().getObject();

			if (this._isRunningInDialog()) {
				this._closeDialog();
				//detach new textObject event to prevent this controller to be called with the copy navigation
				this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_INDICATOR_VARIANT_SETUP,
					this._onNavigatedToNewTextObject, this);
			}

			this._fetchIVToCopy(oODataModel, oIV.ID, oIV.PeriodID, oIV.MISSolutionID).then(
				function(
					mPayload) {
					mPayload.CopyProperties = {
						"RefID": oIV.ID,
						"RefPeriodID": oIV.PeriodID,
						"RefSolutionID": oIV.MISSolutionID
					};
					mPayload.MISSolutionID = mSelected.SolutionID;
					mPayload.OrgID = mSelected.OrgID;
					mPayload.PerspectiveID = mSelected.PerspectiveID;
					mPayload.StrategicPillarID = mSelected.StrategicPillarID;

					let oBundle = this.getModel("i18n").getResourceBundle();

					this.getModel().create("/IndicatorVariantSet", mPayload, {
						success: function(oData) {
							this._setViewBusy(false);
							this.showSuccessMessage(oBundle.getText("indicatorCopyOfIndicatorSuccess"));
							this.getRouter().navToIndicatorVariantSetup(oData.MISSolutionID, oData.ID, true, oData.PeriodID, true);
						}.bind(this),
						error: function(oError) {
							this._setViewBusy(false);
							let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
							this.showErrorMessage(oErrorDetails.sMessage);
						}.bind(this)
					});
				}.bind(this));
		},

		onViewBoundToTextObject: function(oOdataModel, oTextObject) {
			if (BaseIVPIVSetupController.prototype.onViewBoundToTextObject) {
				BaseIVPIVSetupController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}
			if (this._bSwitchToEditMode === true) {
				this._bSwitchToEditMode = false;
				this.onEdit();
			}
		},

		/**
		 * Entry function override
		 * Get called when the router wants to create a new indicatorvariant object.
		 * @param  {object} oEvent event params
		 */
		_onNavigatedToNewTextObject: function(oEvent) {
			if (BaseIVPIVSetupController.prototype._onNavigatedToNewTextObject) {
				BaseIVPIVSetupController.prototype._onNavigatedToNewTextObject.apply(this, arguments);
			}

			let oODataModel = this.getOwnerComponent().getModel();
			let oQuery = oEvent.getParameter("query");

			this._oIndicatorVariantLogic.fillInitialViewModelFields(this._oViewModel, true);
			this._oIndicatorVariantLogic.setCreateIvMode(this._oViewModel);
			this._oIndicatorVariantLogic.setDisplayMode(this._oViewModel, false);

			this._oIndicatorVariantLogic.setMISSolutionID(this._sMISSolutionID);
			this._oIndicatorVariantLogic.resetReportDefAndTemplates();


			//TODO fetch the old indicator, fill in the data and then prepare the indicatorVariantLogic
			this._bPutOnOverview = false;
			if (oQuery && oQuery.overview) {
				this._bPutOnOverview = true;
			}

			// //we do this later because we need the context object
			if (oQuery && oQuery.copyMISSolutionID && oQuery.copyTextObjectID && oQuery.copyPeriodID) {
				this._fetchIVToCopy(oODataModel, oQuery.copyMISSolutionID, oQuery.copyTextObjectID, oQuery
					.copyPeriodID);
			} else {
				// let oPerspectiveControl = this.byId("perspectiveSelect");
				// this._oIndicatorVariantLogic.bindPerspectiveSelectToReportDefinition(oODataModel, this._sMISSolutionID,
				// 	oPerspectiveControl,
				// 	oIV.ReportDefinitionIn);
				// this._oIndicatorVariantLogic._oSelectedReportDefinition = oIV.ReportDefinitionIn;

				//fill the report templates into the indicatorVariantLogic.
				//bind the variables to the old indicator to get the selected values from there
				//this._prepareBindingsForStep2Variables(oODataModel, oIV.ReportTemplateIn, sPath + "/QueryVariables");
				//this._prepareBindingsForStep3Variables(oODataModel, oIV.ReportTemplateDrilldown, sPath + "/DrillDownQueryVariables");
				// this._prepareBindingsForStep4Variables(oODataModel, oIV.ReportTemplateTarget, sPath + "/TargetForecastQueryVariables");
				this._oIndicatorVariantLogic.fillInitialViewModelFields(this._oViewModel, true);
				this._oIndicatorVariantLogic.setDisplayMode(this._oViewModel, false);
				this._oIndicatorVariantLogic.setCreateIvMode(this._oViewModel);
				this._oViewModel.setProperty("/bCreateMode", true);
				this._oViewModel.setProperty("/bCopyMode", false);


				this._oViewModel.setProperty("/sMISSolution", this._sMISSolutionID);
				this._oViewModel.setProperty("/bEditable", true);
				this._oViewModel.setProperty("/bShowSecurityClassification", true);
				this._oViewModel.setProperty("/sDefaultRestriction", "Internal");
				this._oViewModel.setProperty("/sDefaultRestrictionID", "0");
				this._oViewModel.setProperty("/bDefaultTitleVisible", false);
				this._oIndicatorVariantLogic.setReportTypeKPI();
				this._oIndicatorVariantLogic.setCalculationFinishedCallback(function() {
					//workaround because the radio buttons ignore bindings to "enabled" when they are invisible
					this._rBManualSettingOfOutcomeAndTrendEnabled.setEnabled(this._oViewModel.getProperty(
						"/bManualSettingOfOutcomeAndTrendEnabled"));
					this._rBAutomaticSettingOfOutcomeAndTrendEnabled.setEnabled(this._oViewModel.getProperty(
						"/bAutomaticSettingOfOutcomeAndTrendEnabled"));
				}.bind(this));




				let oViewContext = this.getView().getBindingContext();
				this._oIndicatorVariantLogic.calculatePreselection(oODataModel, oViewContext, this._oViewModel);

			}
		},

		// TODO: This was just copied from indicatorWizard.controller.js ans slightly changed. Needs rewrite
		onReportDefinitionValueHelp: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			let oValueHelpModel = this.getModel("vh");
			let sReportType = "1"; // IndicatorVariantLogic.REPORT_DEFINITION_TYPES.KEY_PERFORMANCE_INDICATOR;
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

		/**
		 * get the data from the url query parameter and fetch the IV object to
		 * prefill the UI with its data.
		 * @param  {object} oODataModel   the odata model
		 * @param  {string} sTextObjectID id of the IV that will be fetched
		 * @param  {string} sPeriodID     id of the period of the IV that will be fetched
		 * @param  {string} sMISSolutionID id of the misSolution of the IV that will be fetched
		 *
		 * @return {Promise} Promise when copied Action is fetched
		 */
		_fetchIVToCopy: function(oODataModel, sTextObjectID, sPeriodID, sMISSolutionID) {
			return new Promise(function(fnResolve, fnReject) {
				this._clearFocusSubjectInputTimeout();
				let oKey = {
					"SharedOrgID": constants.GENERAL.NO_SHARED_ORGID,
					"MISSolutionID": sMISSolutionID,
					"ID": sTextObjectID,
					"PeriodID": sPeriodID
				};
				let sPath = this.getModel().createKey("/IndicatorVariantSet", oKey);
				this._setViewBusy(true);
				oODataModel.read(sPath, {
					urlParameters: {
						"$expand": this.getExpandsForViewBinding() +
							",QueryVariables,QueryVariables/QueryValues," +
							"DrillDownQueryVariables,DrillDownQueryVariables/QueryValues," +
							"TargetForecastQueryVariables,TargetForecastQueryVariables/QueryValues"
					},
					success: function(oData) {
						let oIVCopy = this._copyIVFields(oData);
						this._setViewBusy(false);
						fnResolve(oIVCopy);
					}.bind(this),
					error: function(oError) {
						this._setViewBusy(false);
						fnReject();
					}.bind(this)
				});
			}.bind(this));
		},

		/* eslint-disable max-statements */
		/**
		 * copy selected fields from the given IV object into the current context
		 * @param  {object} oIV  		   the source IV object to take the values of the fields from
		 *
		 * @return {object} Copied Action Object
		 */
		_copyIVFields: function(oIV) {
			if (!oIV) {
				Log.error("copy of IV fields not possible because no source IV provided");
				return;
			}

			let oIVCopy = {
				QueryVariables: []
			};
			let oTodayStartDate = new Date(Date.now());

			oIVCopy.MISSolutionID = this._sMISSolutionID;
			oIVCopy.OrgID = this._sOrgUnitID;
			oIVCopy.PeriodID = this._sPeriodID;
			oIVCopy.StartDate = oTodayStartDate;
			oIVCopy.EndDate = constants.GENERAL.END_OF_TIME;

			oIVCopy.Subject = oIV.Subject + " (Copy)";
			oIVCopy.SubjectConcatenated = oIV.SubjectConcatenated + " (Copy)";

			if (this._sMISSolutionID === oIV.MISSolutionID) {
				oIVCopy.Perspective = oIV.Perspective;
				oIVCopy.PerspectiveID = oIV.PerspectiveID;
			}

			oIVCopy.TrendID = oIV.TrendID;
			oIVCopy.OutcomeID = oIV.OutcomeID;
			oIVCopy.Outcome = oIV.Outcome;
			oIVCopy.MainExternalReferenceURL = oIV.MainExternalReferenceURL;
			oIVCopy.PeriodName = oIV.PeriodName;
			oIVCopy.Trend = oIV.Trend;
			oIVCopy.PerspectiveShort = oIV.PerspectiveShort;
			oIVCopy.TargetForecastResultURL = oIV.TargetForecastResultURL;
			oIVCopy.DrillDownResultURL = oIV.DrillDownResultURL;
			oIVCopy.ReportResultURL = oIV.ReportResultURL;
			oIVCopy.DefaultPublishingGroup = oIV.DefaultPublishingGroup;
			oIVCopy.DefaultPublishingGroupID = oIV.DefaultPublishingGroupID;
			oIVCopy.DefinitionOwner = oIV.DefinitionOwner;
			oIVCopy.DefinitionOwnerID = oIV.DefinitionOwnerID;
			oIVCopy.DisableDefaultPublishingGroup = oIV.DisableDefaultPublishingGroup;
			oIVCopy.DisplayDrilldown = oIV.DisplayDrilldown;
			oIVCopy.DisplayListAAA = oIV.DisplayListAAA;
			oIVCopy.DisplayListForecast = oIV.DisplayListForecast;
			oIVCopy.DisplayListTarget = oIV.DisplayListTarget;
			oIVCopy.DisplayTargetForecast = oIV.DisplayTargetForecast;
			oIVCopy.DrilldownTemplate = oIV.DrilldownTemplate;
			oIVCopy.DrilldownTemplateID = oIV.DrilldownTemplateID;
			oIVCopy.DrilldownTemplateVersion = oIV.DrilldownTemplateVersion;
			oIVCopy.DrilldownExternalReferenceURL = oIV.DrilldownExternalReferenceURL;
			// oIVCopy.EndDate = oIV.EndDate;
			oIVCopy.EnforceDrilldownPeriodVar = oIV.EnforceDrilldownPeriodVar;
			oIVCopy.EnforceReportPeriodVar = oIV.EnforceReportPeriodVar;
			oIVCopy.EnforceTargetForecastPeriodVar = oIV.EnforceTargetForecastPeriodVar;
			oIVCopy.ExtraPublishingGroup = oIV.ExtraPublishingGroup;
			oIVCopy.ExtraPublishingGroupID = oIV.ExtraPublishingGroupID;
			oIVCopy.GeneratingMethod = oIV.GeneratingMethod;
			oIVCopy.OutcomeTrendSetting = oIV.OutcomeTrendSetting;

			oIVCopy.PublishingMode = oIV.PublishingMode;
			oIVCopy.ReportDefinition = oIV.ReportDefinition;
			oIVCopy.ReportDefinitionID = oIV.ReportDefinitionID;
			oIVCopy.ReportDefinitionVersion = oIV.ReportDefinitionVersion;
			oIVCopy.ReportIDDrilldown = oIV.ReportIDDrilldown;
			oIVCopy.ReportIDMain = oIV.ReportIDMain;
			oIVCopy.ReportIDTargetForecast = oIV.ReportIDTargetForecast;
			oIVCopy.ReportTechDrilldown = oIV.ReportTechDrilldown;
			oIVCopy.ReportTechIDDrilldown = oIV.ReportTechIDDrilldown;
			oIVCopy.ReportTechIDMain = oIV.ReportTechIDMain;
			oIVCopy.ReportTechIDTargetForecast = oIV.ReportTechIDTargetForecast;
			oIVCopy.ReportTechMain = oIV.ReportTechMain;
			oIVCopy.ReportTechTargetForecast = oIV.ReportTechTargetForecast;
			oIVCopy.ReportTemplate = oIV.ReportTemplate;
			oIVCopy.ReportTemplateID = oIV.ReportTemplateID;
			oIVCopy.ReportTemplateVersion = oIV.ReportTemplateVersion;
			oIVCopy.ReportType = oIV.ReportType;

			// oIVCopy.StartDate = oIV.StartDate;

			oIVCopy.TargetForecastTemplate = oIV.TargetForecastTemplate;
			oIVCopy.TargetForecastTemplateID = oIV.TargetForecastTemplateID;
			oIVCopy.TargetForecastTemplateVersion = oIV.TargetForecastTemplateVersion;
			oIVCopy.InvokeByMain = oIV.InvokeByMain;
			oIVCopy.MainBookmarkID = oIV.MainBookmarkID;
			oIVCopy.InvokeByDrilldown = oIV.InvokeByDrilldown;
			oIVCopy.DrilldownBookmarkID = oIV.DrilldownBookmarkID;
			oIVCopy.TargetForecastInvokeBy = oIV.TargetForecastInvokeBy;
			oIVCopy.TargetForecastBookmarkID = oIV.TargetForecastBookmarkID;

			oIVCopy.InvokeByMain = oIV.InvokeByMain;
			oIVCopy.MainBookmarkID = oIV.MainBookmarkID;
			oIVCopy.InvokeByDrilldown = oIV.InvokeByDrilldown;
			oIVCopy.DrilldownBookmarkID = oIV.DrilldownBookmarkID;
			oIVCopy.TargetForecastInvokeBy = oIV.TargetForecastInvokeBy;
			oIVCopy.TargetForecastBookmarkID = oIV.TargetForecastBookmarkID;
			oIVCopy.DrilldownGeneratingMethod = oIV.DrilldownGeneratingMethod;
			oIVCopy.TargetForecastGeneratingMethod = oIV.TargetForecastGeneratingMethod;
			oIVCopy.TargetForecastExternalReferenceURL = oIV.TargetForecastExternalReferenceURL;
			oIVCopy.PresentationMode = oIV.PresentationMode;
			oIVCopy.DrilldownPresentationmode = oIV.DrilldownPresentationmode;
			oIVCopy.TargetforecastPresentmode = oIV.TargetforecastPresentmode;

			oIVCopy.QueryVariables = oIV.QueryVariables.results.map(function(mQueryVariable) {
				mQueryVariable.QueryValues = mQueryVariable.QueryValues.results;
				return mQueryVariable;
			});

			oIVCopy.DrillDownQueryVariables = oIV.DrillDownQueryVariables.results.map(function(mQueryVariable) {
				mQueryVariable.QueryValues = mQueryVariable.QueryValues.results;
				return mQueryVariable;
			});

			oIVCopy.TargetForecastQueryVariables = oIV.TargetForecastQueryVariables.results.map(function(
				mQueryVariable) {
				mQueryVariable.QueryValues = mQueryVariable.QueryValues.results;
				return mQueryVariable;
			});

			/* TODO: Check - Do we still need this? */
			//this._oViewModel.setProperty("/sSubjectPrefix", oIV.ReportDefinition);
			//this._oViewModel.setProperty("/sMISSolution", this._sMISSolutionID);

			//fill the ReportDefinition into the indicatorVariantLogic.
			//prepare the perspective select control because it depends on data selected in the reportDefinition
			/*let oPerspectiveControl = this.byId("perspectiveSelect");
			this._oIndicatorVariantLogic.bindPerspectiveSelectToReportDefinition(oODataModel, this._sMISSolutionID,
				oPerspectiveControl,
				oIV.ReportDefinitionIn);
			this._oIndicatorVariantLogic._oSelectedReportDefinition = oIV.ReportDefinitionIn;*/

			//fill the report templates into the indicatorVariantLogic.
			//bind the variables to the old indicator to get the selected values from there
			/*this._prepareBindingsForStep2Variables(oODataModel, oIV.ReportTemplateIn, sPath + "/QueryVariables");
			this._prepareBindingsForStep3Variables(oODataModel, oIV.ReportTemplateDrilldown, sPath +
				"/DrillDownQueryVariables");
			this._prepareBindingsForStep4Variables(oODataModel, oIV.ReportTemplateTarget, sPath +
				"/TargetForecastQueryVariables");*/

			//let oViewContext = this.getView().getBindingContext();
			//this._oIndicatorVariantLogic.calculatePreselection(oODataModel, oViewContext, this._oViewModel);

			return oIVCopy;
		},
		/* eslint-enable max-statements */


		/**
		 * @param {object} oODataModel the oDataModel
		 * @param {object} oRouter unused
		 * @param {object} oSettingsModel unused
		 * @param {object} oTextObjectRules the text object rules
		 * @return {object}  the prefilled new entry context to bind the view to in case of create mode
		 */
		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			let oContext = oODataModel.createEntry("/IndicatorVariantSet", {
				properties: {
					"SharedOrgID": constants.GENERAL.NO_SHARED_ORGID,
					"DisplayTargetForecast": false,
					"DisplayDrilldown": false,
					"StartDate": oTextObjectRules.getProperty("/DefaultStartdate"),
					"EndDate": constants.GENERAL.END_OF_TIME
				}
			});
			return oContext;
		},


		supportsCopy: function() {
			return this._sPeriodID === constants.PERIODS.FUTURE_ID;
		},


		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.INDICATOR;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForIndicatorVariantSetup(this._sTextObjectID, this._sMISSolutionID, this
				._sPeriodID);
		},

		//TODO add relation counts here
		/**
		 * @return {array}  refresh command that are executed after the text object
		 *                          was saved
		 */
		getRefreshCommandsAfterSave: function() {
			return [this._getTextObjectUtil().getCountCommand("Versions")];
		},

		/*
		 * for indicator variant we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			return "ReportDefinitionIn,ReportTemplateIn,ReportTemplateDrilldown,ReportTemplateTarget";
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Indicator"; //For the user it should not be a difference in the name between IV and PIV
		},

		getTextObjectCreatePath: function() {
			return "/IndicatorVariantSet";
		},

		// /*
		//  * The path of the relation of this text object, so it can be linked
		//  * directly when creating another object.
		//  */
		// getRelationNavigation: function() {
		// 	return "RelatedIndicators";
		// },

		/*
			Text that is shown when the text object is shared on other org units
		 */
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"appIndicatorTextObjectSharedIndicatorText");
		},

		/*
		 * the display of the versions dialog for an IV. INFO Pivs do not have Versions.
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID) {
			this.getOwnerComponent().getTextObjectDialogHelper().showIndicatorVariantSetupVersion(
				sMISSolutionID,
				sTextobjectID,
				sVersion,
				sPeriodID);
		},

		/**
		 * @return {string}  the full path to the IndicatorVariant version
		 */
		createKeyForTextObjectVersion: function() {
			let oKey = {
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"Version": this._sVersion
			};
			return this.getModel().createKey("/IndicatorVariantVersionSet", oKey);
		},

		/*
		 * the deep update was successful. refresh the view binding, get the counts and switch to display mode.
		 * added period proposal for IV EndDate changes.
		 */
		_deepUpdateSuccessfullHandler: function(oODataModel, oViewModel, aRefreshCommands, sPath, oResponse) {
			//Trigger a refresh of the object because e.g. the status will be filled from the backend
			this._setViewBusy(true);
			this._checkTextObjectPeriodAvailability(
				oResponse.MISSolutionID,
				oResponse.ID,
				oResponse.PeriodID,
				function(sAvailablePeriod) {
					if (sAvailablePeriod !== this._sPeriodID) {
						this._setViewBusy(false);
						//the period changed, disable all controls except the back and close button
						this._showReadOnlyModeMessage();
						this._switchToReadOnlyMode(this._isRunningInDialog());
						// this._getTextObjectUtil().executeRefreshCommands(oODataModel, oViewModel, aRefreshCommands, sPath);
					} else {
						this._setViewBusy(false);
						//period is the same, switch to normal display mode

						this._switchToDisplayWithRefresh(oODataModel, oViewModel, aRefreshCommands, sPath);
					}
				}.bind(this)
			);
		},

		_showReadOnlyDifferentBackMessage: function() {
			let sMessage = this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"generalReadOnlyModeDifferentBackMessage", [
					this.getTextObjectTypeName()
				]);
			this.showInfoMessage(sMessage);
		},

		/**
		 * overwrite the back button in case we are in readOnly mode
		 * to navigate back to the overview page
		 */
		onBack: function() {
			if (this._isInReadOnlyMode()) {
				this.getRouter().navToCurrentOrgUnit();
			} else {
				if (BaseIVPIVSetupController.prototype.onBack) {
					BaseIVPIVSetupController.prototype.onBack.apply(this, arguments);
				}
			}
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
		// /// Helper methods
		// /////////////////////////////////////////////////////////////////////////////
		_selectOrgUnitAndPerspective: function() {
			return new Promise(function(fnResolve, fnReject) {
				const oTextObject = this.getView().getBindingContext().getObject();
				const sMISSolutionID = oTextObject.MISSolutionID;
				const sPeriodID = oTextObject.PeriodID;

				// No authorization check for WR
				const bAuthenticationCheck = sMISSolutionID !== constants.MIS_SOLUTIONS.WR;

				const bAllowPerspectiveSelection = sMISSolutionID !== constants.MIS_SOLUTIONS.WR;
				const bAllowStrategicPillarSelection = sMISSolutionID !== constants.MIS_SOLUTIONS.WR;

				//Set the title for the wizard step 2 based on perspective and strategic pillar visibility
				let sTargetSelectionTitle = '';
				if (!bAllowPerspectiveSelection && bAllowStrategicPillarSelection) {
					sTargetSelectionTitle = this.getModel("i18n").getResourceBundle().getText("shareWithStrategicPillarStep2Title");
				} else if (bAllowPerspectiveSelection && !bAllowStrategicPillarSelection) {
					sTargetSelectionTitle = this.getModel("i18n").getResourceBundle().getText("shareWithPerspectiveStep2Title");
				} else {
					sTargetSelectionTitle = this.getModel("i18n").getResourceBundle().getText("shareWithPerspectiveStrategicPillarStep2Title");
				}

				const oSelectorDialog = new OrgUnitAndPerspectiveSelector({
					allowPerspectiveSelection: bAllowPerspectiveSelection,
					allowStrategicPillarSelection: bAllowStrategicPillarSelection,
					solutionID: sMISSolutionID,
					// orgID: sOrgUnitID,
					periodID: sPeriodID,
					selectableSolutionIDs: [constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR,
						constants.MIS_SOLUTIONS.WR
					],
					checkAuthentication: bAuthenticationCheck,
					router: this.getRouter()
				});

				const fnOk = function(mSelected) {
					this.getView().setBusy(true);
					if (mSelected.OrgID) {
						let oPromise = this._checkSelectedOrgUnit(mSelected.SolutionID, false);
						oPromise.then(function() {
							fnResolve(mSelected);
						}).catch(function onReject() {
							fnReject();
							this.getView().setBusy(false);
						}.bind(this));
					} else {
						fnReject();
					}
				}.bind(this);

				const fnSolutionChanged = function(sSolutionID) {
					if (sSolutionID) {
						let oPromise = this._checkSelectedOrgUnit(sSolutionID, true);
						oPromise.catch(function onReject() {
							fnReject();
							oSelectorDialog.close();
						});
						return oPromise;
					} else {
						return new Promise().resolve();
					}
				}.bind(this);

				this.getView().addDependent(oSelectorDialog);
				oSelectorDialog.open(fnOk, fnSolutionChanged);
			}.bind(this));
		},

		_checkSelectedOrgUnit: function(sSolutionID, bCheckAfterMISSolutionChange) {
			return new Promise(function(fnResolve, fnReject) {
				if (!sSolutionID) {
					fnReject();
					return;
				}

				const oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

				let bRepDefAllowed = this._oIndicatorVariantLogic.isMISSolutionAllowedInReportDefinition(
					sSolutionID);
				let bRepTemplateAllowed = this._oIndicatorVariantLogic.isMISSolutionAllowedInReportTemplates(
					sSolutionID);

				if (bCheckAfterMISSolutionChange) {
					//check repdef and templates, show confirmation message with ok and cancel
					if (bRepDefAllowed === false || bRepTemplateAllowed === false) {
						let sMessage = oBundle.getText(
							"errorMessageSelectedSolutionNotAllowedInRepDefOrTemplate");
						let sTitle = oBundle.getText("errorTitleSelectedSolutionNotAllowedInRepDefOrTemplate");

						MessageBox.confirm(sMessage, {
							title: sTitle,
							styleClass: MISDevice.getContentDensityClass(),
							actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.CANCEL],
							onClose: function(oAction) {
								if (oAction === "YES") {
									fnResolve();
								} else {
									fnReject();
								}
								return;
							}
						});
						return;
					}
				} else {
					//check only repdef, show error message
					if (bRepDefAllowed === false) {
						let sMessage = oBundle.getText("errorMessageSelectedSolutionNotAllowedInRepDef");

						this.showErrorMessage(sMessage);
						fnReject();
						return;
					}
				}

				fnResolve();
				return;

			}.bind(this));
		}




	});
});