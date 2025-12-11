sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/common/models/ErrorHandler",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/textObject/TextObjectDelimitDialog",
	"mis/features/indicatorVariant/IndicatorWizard.controller",
	"mis/features/explorer/main/Indicators.controller",
	"mis/features/setup/main/Indicators.controller",
	"sap/m/MessageBox",
	"sap/base/Log",
	"mis/common/util/MISDevice"
], function(TextObjectDetailController, MISRouter, constants, ErrorHandler, ValueHelps, TextObjectDelimitDialog,
	IndicatorWizard,
	ExplorerIndicatorsController, SetupIndicatorsController, MessageBox, Log, MISDevice) {
	"use strict";

	/*

	 */
	return TextObjectDetailController.extend("mis.features.reportTemplate.ReportTemplateDetail", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_sEntitySetPath: "/ReportTemplateSet",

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

			if (this.getRouter()) {
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_REPORTTEMPLATE,
					this._onNavigatedToTextObject, this);
			}

			//add additional buttons to the header button overflow toolbar
			let oHeaderButtonToolbar = this.byId("headerButtonToolbar");
			let oAdditionalButtonsHBox = sap.ui.xmlfragment("mis.features.reportTemplate.AdditionalHeaderButtons",
				this);
			let aAdditionalButtons = oAdditionalButtonsHBox.getItems();
			for (let i = 0; i < aAdditionalButtons.length; i++) {
				oHeaderButtonToolbar.addContent(aAdditionalButtons[i]);
			}

			this._oViewModel.setProperty("/sReportVariablePath", null);
			this._oViewModel.setProperty("/bTestReportBtnEnabled", true);
			this._oViewModel.setProperty("/bIsReportTemplate", true);

			let oReportQueries = this.byId("idReportQueries");
			let oReportVariables = this.byId("idReportVariables");

			let oDetailContent = this.byId("detailContent");

			oDetailContent.addDelegate({
				onAfterRendering: function() {
					if (this._reflowAfterRerendering) {
						this._reflowAfterRerendering = false;
						this._edgeReflow();
					}
				}.bind(this)
			});


			oReportQueries.attachEvent("change", function(oEvent) {
				oEvent.getSource().retrieveQueries().then(function(aQueries) {
					oReportVariables.setQueries(aQueries);
				});
			});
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
		// /// Overrides from TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////

		/*
			overwrite from TextObjectDetailcontroller to clear errors happening from ReportVariables control
		 */
		_removeErrorMessages: function(oContext) {
			if (TextObjectDetailController.prototype._removeErrorMessages) {
				TextObjectDetailController.prototype._removeErrorMessages.apply(this, arguments);
			}
			ErrorHandler.removeMessagesForPath("/ReportIDVHSet");
		},


		/**
		 * overwritten here because report template cannot be deleted when there
		 * are report templates created based on this report definition.
		 */
		onDelete: function() {
			let oData = this.getView().getBindingContext().getObject();
			if (oData.ChangeProperties.UsedByIndicator === true) {
				this.showErrorMessage(this.getModel("i18n").getResourceBundle().getText(
					"reportTemplateDeleteProtectionMsg"));
				return;
			}

			if (TextObjectDetailController.prototype.onDelete) {
				TextObjectDetailController.prototype.onDelete.apply(this, arguments);
			}
		},

		/**
		 * check if the object is inconsistent. if so then ask the user if he wants to delimit
		 * the object and call the functino import. if not just switch to the normal edit mode.
		 */
		onEdit: function() {
			let oData = this.getView().getBindingContext().getObject();

			if (oData.IsNotCrossConsistent !== true) {
				TextObjectDetailController.prototype.onEdit.apply(this, arguments);
				return;
			}

			let oPromise = TextObjectDelimitDialog.showDelimitDialog(this.getModel("i18n"), false);
			oPromise.then(function(oEndDate) {
				//promise fullfilled --> user chooses to delimit the object
				this._delimitReportTemplate(this.getModel(), oData.ID, oEndDate);
			}.bind(this));

			oPromise.catch(function() {
				//user does not want to delimit -> normal edit mode
				TextObjectDetailController.prototype.onEdit.apply(this, arguments);
			}.bind(this));

		},

		/**
		 * call odata function import to delimit the report template with the
		 * date selected from the dialog.
		 * @param  {object} oODataModel       [description]
		 * @param  {string} sReportTemplateID [description]
		 * @param  {date} oEndDate          [description]
		 */
		_delimitReportTemplate: function(oODataModel, sReportTemplateID, oEndDate) {
			this._setViewBusy(true);
			oODataModel.callFunction("/DelimitReportTemplate", {
				method: "POST",
				urlParameters: {
					ID: sReportTemplateID,
					EndDate: oEndDate
				},
				success: function(oData) {
					this._setViewBusy(false);
					this.refreshTextObject();
					this.showSuccessMessage(this.getModel("i18n").getResourceModel().getText(
						"successMessageDelimit"));
				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					this.refreshTextObject();
					let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
					this.showErrorMessage(oErrorDetails.sMessage);
				}.bind(this)
			});
		},

		/*
		 * the display of the versions dialog for a report definition
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID) {
			this.getOwnerComponent().getTextObjectDialogHelper().showReportTemplateVersion(
				sTextobjectID,
				sVersion);
		},


		/**
		 * override of method from TextObjectDetailController because the report variables are dynamic and deep
		 * @param  {object} oODataModel the odata model
		 * @param  {object} oTextObject the text object from the binding change event handler
		 */
		onViewBoundToTextObject: function(oODataModel, oTextObject) {
			if (TextObjectDetailController.prototype.onViewBoundToTextObject) {
				TextObjectDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}
			this._oViewModel.setProperty("/sReportVariablePath", this.getView().getElementBinding().getPath() +
				"/QueryVariables");

			let oReportQueries = this.byId("idReportQueries");
			let oReportVariables = this.byId("idReportVariables");

			oReportQueries.reset();
			oReportQueries.loadQueriesFromContext();
			oReportVariables.resetLocalData();
			this._edgeRenderingBug();

			//still needed to refresh after creating a new report template
			this.getView().getElementBinding().attachDataReceived(function() {
				oReportQueries.reset();
				oReportQueries.loadQueriesFromContext();
				oReportVariables.resetLocalData();
				this._edgeRenderingBug();
				let oReportVariablesControl = this.byId("idReportVariables");
				if (oReportVariablesControl) {
					oReportVariablesControl.refreshBinding();
				}
			}.bind(this));
		},


		//override the generic create function because we have to do a deep insert
		onCreate: function() {
			this._showStartEndDateWarning(function() {
				this._createNewReportTemplate();
			}.bind(this));
		},

		_createNewReportTemplate: function() {
			//change the context and set the dynamic rich texts into the context
			//and after that call the save function
			let oContext = this.getView().getBindingContext();
			let oModel = this.getOwnerComponent().getModel();
			let oNewReportTemplate = oModel.getData("", oContext);

			oNewReportTemplate.QueryVariables = this._getQueryVariables();
			oNewReportTemplate.Queries = this._getQueries();
			oNewReportTemplate.__metadata = undefined;

			this._setViewBusy(true);


			oModel.create("/ReportTemplateSet", oNewReportTemplate, {
				success: function(oData) {
					this._setViewBusy(false);
					this._getSuccessfullCreatedHandler(undefined)(oData);
				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					this._removeErrorMessages(oContext);
					this._redirectMessages(oError, oContext.getPath());
				}.bind(this)
			});
		},

		_getQueryVariables: function() {
			let oReportVariablesControl = this.byId("idReportVariables");
			let oData = oReportVariablesControl.getData();
			return oData.QueryVariables;
		},

		_getQueries: function() {
			let oReportVariablesControl = this.byId("idReportQueries");
			let oData = oReportVariablesControl.getQueries();
			return oData;
		},

		/*
		 * override of textObjectDetailController behaviour because of customizable fields in WR
		 */
		_saveTextObject: function(oODataModel, oViewModel, aRefreshCommands) {
			let bPeriodVariableChanged = this._wasPeriodVariableChanged();
			let bVariableOrQueryChanged = this.getView().byId("idReportVariables").haveVariablesChanged();

			if (bPeriodVariableChanged || bVariableOrQueryChanged) {
				let oResourceBundle = this.getModel("i18n").getResourceBundle();
				let oPeriodsModel = this.getView().getModel("periodsModel");

				let aPeriodsA2A = oPeriodsModel.getAllPeriodsInIndicatorRange(constants.MIS_SOLUTIONS.A2A);
				let aPeriodsWR = oPeriodsModel.getAllPeriodsInIndicatorRange(constants.MIS_SOLUTIONS.WR);

				let oCurrentPeriodA2A = oPeriodsModel.getCurrentPeriod(constants.MIS_SOLUTIONS.A2A);
				let oCurrentPeriodWR = oPeriodsModel.getCurrentPeriod(constants.MIS_SOLUTIONS.WR);

				let sTitle = oResourceBundle.getText("generalSaveButtonText");
				let aTexts = [];

				let sReason = "";
				if (bPeriodVariableChanged) {
					sReason += oResourceBundle.getText("reportTemplateConfirmationReasonPeriod");
				}
				if (bVariableOrQueryChanged) {
					if (sReason.length > 0) {
						sReason += " " + oResourceBundle.getText("reportTemplateConfirmationReasonSeparator") + " ";
					}

					sReason += oResourceBundle.getText("reportTemplateConfirmationReasonVariables");

				}
				aTexts.push(oResourceBundle.getText("reportTemplateConfirmationMainText", sReason));


				aTexts.push("- " + oResourceBundle.getText("reportTemplatePeriodConfirmationFutureText"));

				aTexts.push("- " + oCurrentPeriodA2A.PeriodName + (" (A2A, PR)"));
				for (let i = 0; i < aPeriodsA2A.length; i++) {
					aTexts.push("- " + aPeriodsA2A[i].PeriodName + (" (A2A, PR)"));
				}

				aTexts.push("- " + oCurrentPeriodWR.PeriodName + (" (WR)"));
				for (let i = 0; i < aPeriodsWR.length; i++) {
					aTexts.push("- " + aPeriodsWR[i].PeriodName + (" (WR)"));
				}

				aTexts.push("");

				aTexts.push(oResourceBundle.getText("reportTemplatePeriodConfirmationContinueText"));

				MessageBox.show(aTexts.join("\n"), {
					icon: sap.m.MessageBox.Icon.QUESTION,
					title: sTitle,
					styleClass: MISDevice.getContentDensityClass(),
					actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
					onClose: function(oAction) {
						if (oAction === sap.m.MessageBox.Action.YES) {
							this._saveTextObjectAfterChecks(oODataModel, oViewModel, aRefreshCommands);
						}
					}.bind(this)
				});

			} else {
				this._saveTextObjectAfterChecks(oODataModel, oViewModel, aRefreshCommands);
			}
		},

		_saveTextObjectAfterChecks: function(oODataModel, oViewModel, aRefreshCommands) {
			this._removeErrorMessages(this.getEditContext());
			this._showStartEndDateWarning(function() {
				this._deepUpdateReportTemplate(oODataModel, oViewModel, aRefreshCommands, false);
			}.bind(this));
		},

		_wasPeriodVariableChanged: function() {
			let oReportVariablesControl = this.getView().byId("idReportVariables");
			if (oReportVariablesControl.hasPeriodVariableChanged()) {
				return true;
			}

			let oData = this.getView().getBindingContext().getObject();
			if (oData.EnforcePeriodVariable !== this._bBeforeEditEnforcePeriodVariable) {
				return true;
			}

			return false;
		},

		/*
			trigger a deep update of the report definition.
			deep update is via a deep create, the backend will distinguish between update or create automatically.
			deep update is unfortunately not supported by
		 */
		_deepUpdateReportTemplate: function(oODataModel, oViewModel, aRefreshCommands, bForceETag) {
			let sPath = this.getView().getBindingContext().getPath();
			let oData = this.getView().getBindingContext().getObject();
			oData = jQuery.extend({}, oData);
			let oContext = this.getView().getBindingContext();

			//remove the expanded data otherwise we get an error on save
			// oData.PersonResponsible = undefined;
			// oData.Texts = undefined;
			oData.__metadata = undefined;
			// oData.A2APerspectives = undefined;
			// oData.PRPerspectives = undefined;
			oData.Attachments = undefined;
			oData.Links = undefined;
			oData.Versions = undefined;

			//force an overwrite of the existing object
			oData.ForceUpdate = bForceETag;

			oData.QueryVariables = this._getQueryVariables();
			oData.Queries = this._getQueries();

			oData.Queries.forEach(function(item) {
				delete item.Syntax;
			});

			if (oData.Queries[0] && oData.Queries[0].ReportTechnologyID) {
				delete(oData.Queries[0].ReportTechnologyID);
			}
			oODataModel.setRefreshAfterChange(false);

			this._setViewBusy(true);
			oODataModel.create("/ReportTemplateSet", oData, {
				success: function() {
					this.showSuccessSaveMessage();
					this._deepUpdateSuccessfullHandler(oODataModel, oViewModel, aRefreshCommands, sPath);
					oODataModel.setRefreshAfterChange(true);
					this._setViewBusy(false);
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

		/*
		 * the deep update had an etag problem, show the user the etag problem dialog and Trigger
		 * the update with a force if the user wants it.
		 */
		_onUpdateETagProblem: function(oResponseError, oODataModel, oViewModel, aRefreshCommands) {
			let oResourceBundle = this.getModel("i18n").getResourceBundle();
			this._getTextObjectUtil().showETagLockingConfirmation(oResourceBundle, this.getTextObjectTypeName(),
				oResponseError).then(function() {
				//promise fullfilled --> user chooses to save object with force etag overwrite
				this._deepUpdateReportTemplate(oODataModel, oViewModel, aRefreshCommands, true);
			}.bind(this)).catch(function() {
				//user does not want to overwrite so do nothing
			});
		},

		/*
		 * the deep update was successfull. refresh the view binding, get the counts and switch to display mode.
		 */
		_deepUpdateSuccessfullHandler: function(oODataModel, oViewModel, aRefreshCommands, sPath, bCalendarWeekChanged) {
			//Trigger a refresh of the object because e.g. the status will be filled from the backend
			let oReportQueries = this.byId("idReportQueries");
			let oReportVariables = this.byId("idReportVariables");
			this.refreshTextObject(true).then(function refreshSuccess() {
				oReportQueries.reset();
				oReportQueries.loadQueriesFromContext();
				oReportVariables.resetLocalData();
				this._edgeRenderingBug();
			}.bind(this));
			this._switchToDisplayMode(this._isRunningInDialog());
			this._getTextObjectUtil().executeRefreshCommands(oODataModel, oViewModel, aRefreshCommands, sPath);
			this.refreshShares();
		},


		getTextObjectTypeName: function() {
			return "Report Template";
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForReportTemplate(this._sTextObjectID);
		},

		getMaxSubjectLength: function() {
			let oComponent = this.getOwnerComponent();
			if (oComponent) { //Could be undefined in tests
				return parseInt(oComponent.getModel().getProperty("/#ReportTemplate/Subject/@maxLength"), 10);
			}
			return TextObjectDetailController.prototype.getMaxSubjectLength.apply(this, arguments);
		},

		/*
		 * disable the PeriodProposal check where we search for periods in which the object
		 * is available because this is not needed for comments as they are always attached
		 * to another object.
		 *
		 * directly call the callback with the given period so the logic behind that thinks
		 * the object is available in the asked period
		 */
		_checkTextObjectPeriodAvailability: function(sMISSolutionID, sTextObjectID, sPeriodID, fnCallback) {
			fnCallback(sPeriodID);
		},


		/**
		 * gets called when the controller is shown in context of creating a new report template.
		 * if the oDefaultReportDefinition is filled then use this as the default selected report definition.
		 * @param  {object} oDefaultReportDefinition an existing report definition from the report definition screen ("new template" there)
		 */
		shownCreateModeInDialog: function(MISSolutionID, sOrgUnitID, sPeriodID, fnCloseDialog, oDefaultReportDefinition) {
			TextObjectDetailController.prototype.shownCreateModeInDialog.apply(this, arguments);

			if (oDefaultReportDefinition) {
				let oContext = this.getView().getBindingContext();
				let oModel = this.getModel();
				this._setDataFromSelectedReportDefinition(oModel, oContext, oDefaultReportDefinition);
			}
		},

		/**
		 * @return {string}  the full path to the reportTemplate
		 */
		createKeyForTextObject: function() {
			let oKey = {
				"ID": this._sTextObjectID
			};
			return this.getModel().createKey(this._sEntitySetPath, oKey);
		},

		createKeyForTextObjectVersion: function() {
			let oKey = {
				"ID": this._sTextObjectID,
				"Version": this._sVersion
			};
			return this.getModel().createKey("/ReportTemplateVersionSet", oKey);
		},

		getExpandsForViewBinding: function() {
			return "Queries";
		},

		/**
		 * @param {object} oODataModel the oDataModel
		 * @param {object} oRouter unused
		 * @param {object} oSettingsModel unused
		 * @param {object} oTextObjectRules the text object rules that should be applied
		 * @return {object}  the prefilled new entry context to bind the view to in case of create mode
		 */
		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			let oContext = oODataModel.createEntry(this._sEntitySetPath, {
				properties: {
					Subject: "",
					StartDate: oTextObjectRules.getProperty("/DefaultStartdate"),
					EndDate: constants.GENERAL.END_OF_TIME
				}
			});
			return oContext;
		},

		/**
		 * @return {array}  refresh command that are executed after the text object
		 *                          was saved
		 */
		getRefreshCommandsAfterSave: function() {
			return [];
		},

		/*
		 * the navigation that happens after the user changed the period selector in display mode
		 */
		triggerPeriodChangeNavigation: function(oRouter, sSelectedPeriod) {
			//oRouter.navToAction(this._sMISSolutionID, this._sTextObjectID, true, sSelectedPeriod);
		},

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			//oRouter.navToAction(oData.MISSolutionID, oData.ID, true);
		},

		getTextObjectCreatePath: function() {
			return this._sEntitySetPath;
		},

		// getTextObjectReadOnlySubject: function() {
		// 	return "Comment";
		// },

		// supportsReadOnlySubject: function() {
		// 	return true;
		// },

		supportsLimitAccess: function() {
			return false;
		},

		supportsAttachments: function() {
			return true;
		},

		supportsExternalLinks: function() {
			return true;
		},

		// _getOrgUnitIDByTextObject: function(oTextObject) {
		// 	return this._sOrgUnitID;
		// },

		//Overridden to allow attachments.
		_isEditAllowed: function() {
			//TODO: Change properties in comments? -> Remove this method again?
			return true;
		},

		//Overridden to detect changes the user made to period variable related data
		onDataFetchedBeforeEdit: function(oOdataModel, oTextObject) {
			this._bBeforeEditEnforcePeriodVariable = oTextObject.EnforcePeriodVariable;
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.REPORT_TEMPLATE;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onReportTemplateBusyStateChange: function(oEvent) {
			this._oViewModel.setProperty("/bTestReportBtnEnabled", !oEvent.getParameter("bBusy"));
		},

		/**
		 * called when the user clicks on the "Indicator and monitoring reports" link on the detail page
		 * @param {object} oEvent the called event (unused)
		 */
		onPIVReportsPressed: function(oEvent) {
			this.getOwnerComponent().runAsOwner(function() {
				/* ********************************************************************************* */
				let oController = ExplorerIndicatorsController.createDialog(this.getRouter(), this.getView(),
					this.getView().getBindingContext()
					.getObject(),
					"ReportTemplate",
					function() {});
				oController.showInDialog("ReportTemplateID");
			}.bind(this));
		},

		onIVReportsPressed: function(oEvent) {
			this.getOwnerComponent().runAsOwner(function() {
				let oController = SetupIndicatorsController.createDialog(this.getRouter(), this.getView(), this
					.getView().getBindingContext().getObject(),
					"ReportTemplate",
					function() {});
				oController.showInDialog("ReportTemplateID");
			}.bind(this));
		},

		onQueryIDValueHelp: function(oEvent, oNewContext) {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			let oSourceContext = oEvent ? oEvent.getParameter("context") : oNewContext;
			let oInput = oEvent.getParameter("input");
			let oValueHelps = new ValueHelps(oModel);

			// DI_OOS_PL_MC_STR_BC_BU
			oValueHelps.openQueryIDValueHelp(function(mQuery) {
				if (!mQuery) {
					return;
				}

				oSourceContext.getModel().setProperty("QueryID", mQuery.QueryID, oSourceContext);
				oSourceContext.getModel().setProperty("QueryTxt", mQuery.Query, oSourceContext);
				this._removeErrorMessages(oContext);

				// Workaround: Value changed, remove messages.
				oInput.fireEvent("change", {
					value: mQuery.QueryID,
					reportTechnologyID: oContext.getProperty("ReportTechnologyID")
				});
			}.bind(this), function() {}, oContext.getProperty("ReportTechnologyID"), oContext.getProperty("Syntax"));
		},

		onNewQuery: function() {
			this.byId("idReportQueries").newQueryRow();
		},

		onNewVariable: function() {
			this.byId("idReportVariables").newVariable();
		},


		onReportIDValueHelp: function() {
			let oContext = this.getView().getBindingContext();
			let oData = oContext.getObject();
			let oModel = this.getModel();
			let oValueHelps = new ValueHelps(oModel);

			let sReportTechnologyID = oData.ReportTechnologyID;
			oValueHelps.openReportIDValueHelp(sReportTechnologyID, function(oReport) {
				if (!oReport) {
					return;
				}
				this._removeErrorMessages(oContext);
				//workaround, first reset the report ID to prevent a call directly when changing the ID or the path // Defect D-10817
				oModel.setProperty("ReportID", null, oContext);
				this._reportIDChanged(oReport.ReportID);
				oModel.setProperty("ReportID", oReport.ReportID, oContext);
			}.bind(this));
		},

		onOpenReportDefinitionPressed: function() {
			let oData = this.getView().getBindingContext().getObject();
			let sReportDefinitionID = oData.ReportDefinitionID;
			if (!sReportDefinitionID || sReportDefinitionID.length <= 0) {
				return;
			}

			sap.m.URLHelper.redirect(this.getRouter().fullUrlForReportDefinition(sReportDefinitionID), true);
		},

		/**
		 * the user wants to select a report definition.
		 * open the report definition value help and set the data from the definition into the context.
		 */
		onReportDefinitionValueHelp: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();
			let oValueHelpModel = this.getModel("vh");
			let oValueHelps = new ValueHelps(oModel);
			oValueHelps.openNonRetiredReportDefinitionValueHelp(oValueHelpModel, function(oReportDefinition) {
				if (!oReportDefinition) {
					return;
				}
				//remove the old error indicators because "new report definition new luck"
				this._removeErrorMessages(oContext);

				this._setDataFromSelectedReportDefinition(oModel, oContext, oReportDefinition);
			}.bind(this));
		},

		_setDataFromSelectedReportDefinition: function(oModel, oContext, oReportDefinition) {
			oModel.setProperty("ReportDefinitionSubject", oReportDefinition.Subject, oContext);
			oModel.setProperty("ReportDefinitionOwner", oReportDefinition.Owner, oContext);
			oModel.setProperty("ReportDefinitionOwnerID", oReportDefinition.OwnerID, oContext);
			oModel.setProperty("ReportDefinitionStatus", oReportDefinition.Status, oContext);
			oModel.setProperty("ReportDefinitionID", oReportDefinition.ID, oContext);
			oModel.setProperty("ReportDefinitionA2AAllowed", oReportDefinition.A2AAllowed, oContext);
			oModel.setProperty("ReportDefinitionPRAllowed", oReportDefinition.PRAllowed, oContext);
			oModel.setProperty("ReportDefinitionWRAllowed", oReportDefinition.WRAllowed, oContext);
			oModel.setProperty("ReportDefinitionKeyPerfIndicatorAllowed", oReportDefinition
				.KeyPerformanceIndicatorAllowed, oContext);
			oModel.setProperty("ReportDefinitionMonitoringReportAllowed", oReportDefinition.MonitoringReportAllowed,
				oContext);

			//reset the mis solutions that cannot be selected anymore
			if (oReportDefinition.A2AAllowed === false) {
				oModel.setProperty("A2AAllowed", false, oContext);
			}
			if (oReportDefinition.PRAllowed === false) {
				oModel.setProperty("PRAllowed", false, oContext);
			}
			if (oReportDefinition.WRAllowed === false) {
				oModel.setProperty("WRAllowed", false, oContext);
			}
		},

		/**
		 * the report technoloy was changed. depending on the selected technoloy
		 * set or unset the publishing modes
		 */
		onReportTechnologyChanged: function() {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();

			let sSelectedReportTechnologyID = oModel.getProperty("ReportTechnologyID", oContext);

			oModel.setProperty("ReportID", undefined, oContext); //Unset ReportID

			// Reset Variable/Query controls
			this.byId("idReportQueries").reset();
			this.byId("idReportVariables").reset();

			this._edgeRenderingBug();
			this.byId("detailContent").invalidate();

			oModel.setProperty("PublishingModeLive", (sSelectedReportTechnologyID === constants.REPORT_TECHNOLOGY_ID.DS ||
				sSelectedReportTechnologyID ===
				constants.REPORT_TECHNOLOGY_ID.SCA), oContext);
			oModel.setProperty("PublishingModePublished", false, oContext);
			oModel.setProperty("ReportID", undefined, oContext); //Unset ReportID
			oModel.setProperty("Syntax", (sSelectedReportTechnologyID ===
				constants.REPORT_TECHNOLOGY_ID.SCA) ? '1' : '', oContext);
		},

		/**
		 * the user clicked on the corresponding button in the header button toolbar
		 */
		onTestReportPressed: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();

			let bA2A = oModel.getProperty("A2AAllowed", oContext);
			let bWR = oModel.getProperty("WRAllowed", oContext);
			let bPR = oModel.getProperty("PRAllowed", oContext);

			//if only WR is selected then use WR for otherwise A2A or PR
			let sMISSolutionID = constants.MIS_SOLUTIONS.A2A;
			if (bA2A && !bWR && !bPR) {
				sMISSolutionID = constants.MIS_SOLUTIONS.A2A;
			} else if (!bA2A && bWR && !bPR) {
				sMISSolutionID = constants.MIS_SOLUTIONS.WR;
			} else if (!bA2A && !bWR && bPR) {
				sMISSolutionID = constants.MIS_SOLUTIONS.PR;
			}

			let oReportVariablesControlData = this.byId("idReportVariables").getData();
			let aVariables = null;
			if (oReportVariablesControlData && oReportVariablesControlData.QueryVariables) {
				aVariables = oReportVariablesControlData.QueryVariables;
			}
			let oReportQueriesControlData = this.byId("idReportQueries").getQueries();
			let aQueries = [];
			if (oReportQueriesControlData && oReportQueriesControlData.length > 0) {
				aQueries = oReportQueriesControlData;
			}
			aQueries.forEach(function(item) {
				delete item.Syntax;
			});

			if (aQueries[0] && aQueries[0].ReportTechnologyID) {
				delete(aQueries[0].ReportTechnologyID);
			}

			let oSyntax = "";
			let oReportSyntaxControlData = this.byId("idQuerySyntax").getSelectedIndex();
			if (oReportSyntaxControlData) {
				oSyntax = oReportSyntaxControlData.toString();
			}

			let sPeriod;
			let bRes = this._openTestReportInNewWindow2(
				this.getModel(),
				sMISSolutionID,
				oContext.getProperty("ReportTechnologyID"),
				oContext.getProperty("ReportID"),
				null, //bookmarkID, not available anymore on the report template
				aVariables,
				sPeriod,
				oSyntax,
				aQueries

			);
			if (bRes === false) {
				this.showErrorMessage(oBundle.getText("errorMessageSelectReportTemplate"));
			}

		},

		/**
		 * the user clicked on the corresponding button in the header button toolbar
		 */
		onNewVariantPressed: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oData = this.getView().getBindingContext().getObject();
			let sReportDefinitionID = oData.ReportDefinitionID;
			if (!sReportDefinitionID || sReportDefinitionID.length <= 0) {
				return;
			}

			this._selectOrgUnit().then(function(mSelectedOrgUnit) {
				let oIndicatorWizard = IndicatorWizard.createController({
						undefined: this.getModel(),
						vh: this.getModel("vh"),
						i18n: this.getModel("i18n"),
						textObjectRules: this.getModel("textObjectRules"),
						message: this.getModel("message"),
						userContext: this.getModel("userContext"),
						periodsModel: this.getModel("periodsModel"),
						rules: this.getModel("rules")
					},
					function() {});
				oIndicatorWizard.setDataReference(mSelectedOrgUnit.MISSolutionID, mSelectedOrgUnit.OrgID,
					mSelectedOrgUnit.PeriodID,
					mSelectedOrgUnit.OrgName);

				oIndicatorWizard.setRouter(this.getRouter());
				oIndicatorWizard.setTitle(oBundle.getText("reportTemplateNewIndicatorButtonText"));
				oIndicatorWizard.setDefaultTitle(oBundle.getText("reportNewReportDefaultTitle"));
				oIndicatorWizard.showDialog();
				oIndicatorWizard.prefillReportDefinition(sReportDefinitionID);

			}.bind(this));
		},

		//select org unit to create a new indicator variant
		_selectOrgUnit: function() {
			return new Promise(function(fnResolve, fnReject) {
				new ValueHelps(this._oViewModel).selectSolutionAndOrgUnit(
					this.getView(),
					this.getOwnerComponent().getContentDensityClass(),
					this._getAllowedSolutions(),
					undefined, // No preselected solution
					undefined, // No preselected org unit in org hierarchy
					constants.PERIODS.FUTURE_ID,
					/* bStartWithFav: */
					true,
					function onOrgUnitSelected(oController, mSelectedOrgUnit, sSolutionID) {
						if (mSelectedOrgUnit.OrgID) {
							fnResolve(mSelectedOrgUnit);
						} else {
							fnReject();
						}
						oController.closeDialog();
					}
				);

			}.bind(this));
		},

		_getAllowedSolutions: function() {
			let aAllowedSolutions = [];

			let oData = this.getView().getBindingContext().getObject();
			if (oData.A2AAllowed) {
				aAllowedSolutions.push(constants.MIS_SOLUTIONS.A2A);
			}
			if (oData.PRAllowed) {
				aAllowedSolutions.push(constants.MIS_SOLUTIONS.PR);
			}
			if (oData.WRAllowed) {
				aAllowedSolutions.push(constants.MIS_SOLUTIONS.WR);
			}

			return aAllowedSolutions;
		},

		_reportIDChanged: function(sReportId) {
			let oContext = this.getView().getBindingContext();
			let sReportTechnologyId = oContext.getProperty("ReportTechnologyID");

			if (sReportTechnologyId && sReportId) {
				this._oViewModel.setProperty(
					"/sReportVariablePath", "/ReportIDVHSet(ReportTechnologyID='" + sReportTechnologyId +
					"',ReportID='" + sReportId + "')/QueryVariables"
				);
			} else {
				this._oViewModel.setProperty("/sReportVariablePath", null);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// button visibility flags override
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * override to hide the period selector in WR detail page
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToEditMode: function(bRunningInDialog) {
			if (TextObjectDetailController.prototype._switchToEditMode) {
				TextObjectDetailController.prototype._switchToEditMode.apply(this, arguments);
			}

			this._oViewModel.setProperty("/bLimitAccessVisible", false);
			this._oViewModel.setProperty("/bPeriodSelectorVisible", false);
		},


		/**
		 * override to hide the period selector in WR detail page
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToDisplayMode: function(bRunningInDialog) {
			let bEditMode = this._oViewModel.getProperty("/bEditable");
			if (bEditMode === true) {
				//switch from edit or new mode to display mode - refreshes the variable table
				let oReportQueries = this.byId("idReportQueries");
				oReportQueries.reset();
				oReportQueries.loadQueriesFromContext();
				let oReportVariablesControl = this.byId("idReportVariables");
				oReportVariablesControl.refreshBinding();
				this.byId("idReportQueries").reloadQueries();
			}

			if (TextObjectDetailController.prototype._switchToDisplayMode) {
				TextObjectDetailController.prototype._switchToDisplayMode.apply(this, arguments);
			}

			//limit access is not available for report definition
			this._oViewModel.setProperty("/bLimitAccessVisible", false);
			this._oViewModel.setProperty("/bPeriodSelectorVisible", false);
		},

		/**
		 * override to hide the period selector in WR detail page
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToNewMode: function(bRunningInDialog) {
			if (TextObjectDetailController.prototype._switchToNewMode) {
				TextObjectDetailController.prototype._switchToNewMode.apply(this, arguments);
			}

			//limit access is not available for report definition
			this._oViewModel.setProperty("/bLimitAccessVisible", false);
			this._oViewModel.setProperty("/sReportVariablePath", null);
			this._oViewModel.setProperty("/bPeriodSelectorVisible", false);
		},

		/**
		 * override to hide the period selector in WR detail page
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToVersionDialogMode: function(bRunningInDialog) {
			if (TextObjectDetailController.prototype._switchToVersionDialogMode) {
				TextObjectDetailController.prototype._switchToVersionDialogMode.apply(this, arguments);
			}

			//limit access is not available for report definition
			this._oViewModel.setProperty("/bLimitAccessVisible", false);
			this._oViewModel.setProperty("/bPeriodSelectorVisible", false);
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// EventHandler
		// /////////////////////////////////////////////////////////////////////////////


		// /////////////////////////////////////////////////////////////////////////////
		// /// Input Validation Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * input validation. for start and enddate
		 * @param {function} fnOnClose function to be called on close
		 */
		_showStartEndDateWarning: function(fnOnClose) {
			if (!this._hasStartAndEndDateSet()) {
				this.showInfoMessage(this.getModel("i18n").getResourceBundle().getText(
					"appShowStartEndDateWarningInfoMessage"), fnOnClose);
				Log.error("Please enter a start and end date.");
				return;
			}
			fnOnClose();
		},


		/**
		 * @return {boolean} returns true if the start and enddate fields are filled
		 */
		_hasStartAndEndDateSet: function() {
			let oStartDate = this.getView().getBindingContext().getProperty("StartDate");
			let oEndDate = this.getView().getBindingContext().getProperty("EndDate");
			if (oStartDate === null || oStartDate === undefined) {
				return false;
			}
			if (oEndDate === null || oEndDate === undefined) {
				return false;
			}

			return true;
		},


		_edgeReflow: function() {
			setTimeout(function() {
				let oDetailDom = this.byId("detailContent").getDomRef();
				let sWidth = oDetailDom.style.width;
				oDetailDom.style.width = "99%";
				oDetailDom.style.width = window.getComputedStyle(oDetailDom).width;
				oDetailDom.style.width = sWidth;
			}.bind(this), 0);
		},

		_edgeRenderingBug: function() {
			if (sap.ui.Device.browser.edge) {
				this._reflowAfterRerendering = true;
				this._edgeReflow();
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterStringFilled: function(sValue) {
			if (sValue === null || sValue === undefined || sValue.length <= 0) {
				return false;
			}
			return true;
		},

		_formatterReportSelected: function(sReportID) {
			return !!sReportID;
		}

	});
});