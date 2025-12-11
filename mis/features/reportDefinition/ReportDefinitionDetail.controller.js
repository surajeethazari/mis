sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/common/models/ErrorHandler",
	"mis/features/explorer/main/Indicators.controller",
	"mis/features/setup/main/Indicators.controller",
	"mis/features/setup/main/ReportTemplates.controller",
	"mis/common/textObject/formatter",
	"sap/base/Log",
	"mis/common/util/MISDevice"
], function(TextObjectDetailController, MISRouter, constants, ErrorHandler, ExplorerIndicatorsController, SetupIndicatorsController,
	SetupReportTemplatesController, formatter, Log, MISDevice) {
	"use strict";

	/*

	 */
	return TextObjectDetailController.extend("mis.features.reportDefinition.ReportDefinitionDetail", {

		_formatter: formatter,
		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_sEntitySetPath: "/ReportDefinitionSet",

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
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_REPORTDEFINITION,
					this._onNavigatedToTextObject, this);
			}

			//add additional buttons to the header button overflow toolbar
			let oHeaderButtonToolbar = this.byId("headerButtonToolbar");
			let oAdditionalButtonsHBox = sap.ui.xmlfragment("mis.features.reportDefinition.AdditionalHeaderButtons",
				this);
			let aAdditionalButtons = oAdditionalButtonsHBox.getItems();
			for (let i = 0; i < aAdditionalButtons.length; i++) {
				oHeaderButtonToolbar.addContent(aAdditionalButtons[i]);
			}

			//activate the special Report definition buttons
			let oEditButton = this.byId("testingIDEdit");
			oHeaderButtonToolbar.removeContent(oEditButton);
			this._oViewModel.setProperty("/bUseReportDefinitionEditButton", !MISDevice.isMobile());

			let oDeleteButton = this.byId("testingIDDelete");
			oHeaderButtonToolbar.removeContent(oDeleteButton);
			this._oViewModel.setProperty("/bUseReportDefinitionDeleteButton", true);

		},

		onAfterHide: function() {
			TextObjectDetailController.prototype.onAfterHide.apply(this, arguments);
			let oRTE = this.byId("description");
			if (oRTE) {
				oRTE.sleep();
			}
			oRTE = this.byId("outcometrendrules");
			if (oRTE) {
				oRTE.sleep();
			}
		},

		onBeforeShow: function() {
			TextObjectDetailController.prototype.onBeforeShow.apply(this, arguments);
			let oRTE = this.byId("description");
			if (oRTE) {
				oRTE.wakeup();
			}
			oRTE = this.byId("outcometrendrules");
			if (oRTE) {
				oRTE.wakeup();
			}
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


		/**
		 * overwritten here because report definition cannot be deleted when there
		 * are report templates created based on this report definition.
		 */
		onDelete: function() {
			let oData = this.getView().getBindingContext().getObject();
			if (oData.ChangeProperties.UsedByTemplate === true) {
				this.showErrorMessage(this.getModel("i18n").getResourceBundle().getText(
					"reportDefinitionDeleteProtectionMsg"));
				return;
			}

			if (TextObjectDetailController.prototype.onDelete) {
				TextObjectDetailController.prototype.onDelete.apply(this, arguments);
			}
		},

		/*
		 * the display of the versions dialog for a report definition
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID) {
			this.getOwnerComponent().getTextObjectDialogHelper().showReportDefinitionVersion(
				sTextobjectID,
				sVersion);
		},


		/**
		 * override of method from TextObjectDetailController because
		 * @param  {object} oODataModel the odata model
		 * @param  {object} oTextObject the text object from the binding change event handler
		 */
		onViewBoundToTextObject: function(oODataModel, oTextObject) {
			if (TextObjectDetailController.prototype.onViewBoundToTextObject) {
				TextObjectDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}
			let aA2APerspectivesSelectedKeys = [];
			for (let i = 0; i < oTextObject.A2APerspectives.__list.length; i++) {
				aA2APerspectivesSelectedKeys.push(oODataModel.getProperty("/" + oTextObject.A2APerspectives.__list[i])
					.PerspectiveID);
			}

			let aPRPerspectivesSelectedKeys = [];
			for (let i = 0; i < oTextObject.PRPerspectives.__list.length; i++) {
				aPRPerspectivesSelectedKeys.push(oODataModel.getProperty("/" + oTextObject.PRPerspectives.__list[i])
					.PerspectiveID);
			}

			let aA2AStrategicPillarsSelectedKeys = [];
			for (let i = 0; i < oTextObject.A2AStrategicPillars.__list.length; i++) {
				aA2AStrategicPillarsSelectedKeys.push(oODataModel.getProperty("/" + oTextObject.A2AStrategicPillars.__list[i])
					.StrategicPillarID);
			}

			let aPRStrategicPillarsSelectedKeys = [];
			for (let i = 0; i < oTextObject.PRStrategicPillars.__list.length; i++) {
				aPRStrategicPillarsSelectedKeys.push(oODataModel.getProperty("/" + oTextObject.PRStrategicPillars.__list[i])
					.StrategicPillarID);
			}

			this._oViewModel.setProperty("/aA2APerspectivesSelectedKeys", aA2APerspectivesSelectedKeys);
			this._oViewModel.setProperty("/aPRPerspectivesSelectedKeys", aPRPerspectivesSelectedKeys);
			this._oViewModel.setProperty("/aA2AStrategicPillarsSelectedKeys", aA2AStrategicPillarsSelectedKeys);
			this._oViewModel.setProperty("/aPRStrategicPillarsSelectedKeys", aPRStrategicPillarsSelectedKeys);
		},


		//override the generic create function because we have to do a deep insert
		onCreate: function() {
			this._setViewBusy(true);
			//change the context and set the dynamic rich texts into the context
			//and after that call the save function
			let oContext = this.getView().getBindingContext();
			let oModel = this.getOwnerComponent().getModel();
			let oNewReportDefinition = oModel.getData("", oContext);

			oNewReportDefinition.A2APerspectives = this._getSelectedPerspectives(this._oViewModel,
				"/aA2APerspectivesSelectedKeys",
				constants.MIS_SOLUTIONS.A2A);
			oNewReportDefinition.PRPerspectives = this._getSelectedPerspectives(this._oViewModel,
				"/aPRPerspectivesSelectedKeys",
				constants.MIS_SOLUTIONS.PR);
			oNewReportDefinition.A2AStrategicPillars = this._getSelectedStrategicPillars(this._oViewModel,
				"/aA2AStrategicPillarsSelectedKeys",
				constants.MIS_SOLUTIONS.A2A);
			oNewReportDefinition.PRStrategicPillars = this._getSelectedStrategicPillars(this._oViewModel,
				"/aPRStrategicPillarsSelectedKeysSelectedKeys",
				constants.MIS_SOLUTIONS.PR);

			oModel.create("/ReportDefinitionSet", oNewReportDefinition, {
				success: function(oData) {
					this._setViewBusy(false);
					this._getSuccessfullCreatedHandler(undefined)(oData);
				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					this._redirectMessages(oError, oContext.getPath());
				}.bind(this)
			});
		},

		_getSelectedPerspectives: function(oViewModel, sPath, sMISSolutionID) {
			let aPerspectivesSelectedKeys = oViewModel.getProperty(sPath);
			if (aPerspectivesSelectedKeys === undefined) {
				return undefined;
			}
			let aPerspectives = [];
			for (let i = 0; i < aPerspectivesSelectedKeys.length; i++) {
				//TODO use constants
				//TODO move to function
				let oSelectedPerspective = {
					"MISSolutionID": sMISSolutionID,
					"PerspectiveID": aPerspectivesSelectedKeys[i]
				};
				aPerspectives.push(oSelectedPerspective);
			}
			return aPerspectives;
		},

		_getSelectedStrategicPillars: function(oViewModel, sPath, sMISSolutionID) {
			let aStrategicPillarsSelectedKeys = oViewModel.getProperty(sPath);
			if (aStrategicPillarsSelectedKeys === undefined) {
				return undefined;
			}
			let aStrategicPillars = [];
			for (let i = 0; i < aStrategicPillarsSelectedKeys.length; i++) {
				//TODO use constants
				//TODO move to function
				let oSelectedStrategicPillar = {
					"MISSolutionID": sMISSolutionID,
					"StrategicPillarID": aStrategicPillarsSelectedKeys[i]
				};
				aStrategicPillars.push(oSelectedStrategicPillar);
			}
			return aStrategicPillars;
		},

		/**
		 * override of textObjectDetailController behavior because of customizable fields in WR
		 * @param {object} oODataModel the oDataModel
		 * @param {object} oViewModel the corresponding view model
		 * @param {array} aRefreshCommands an array of refresh commands
		 */
		_saveTextObject: function(oODataModel, oViewModel, aRefreshCommands) {
			if (this.isValid() === false) {
				Log.error("Save is not possible due to validation errors.");
				return;
			}
			this._removeErrorMessages(this.getEditContext());
			this._deepUpdateReportDefinition(oODataModel, oViewModel, aRefreshCommands, false);
		},

		/*
			trigger a deep update of the report definition.
			deep update is via a deep create, the backend will distinguish between update or create automatically.
			deep update is unfortunately not supported by
		 */
		_deepUpdateReportDefinition: function(oODataModel, oViewModel, aRefreshCommands, bForceETag) {
			let sPath = this.getView().getBindingContext().getPath();
			let oData = this.getView().getBindingContext().getObject();
			oData = jQuery.extend({}, oData);
			let oContext = this.getView().getBindingContext();
			//remove the expanded data otherwise we get an error on save
			// oData.PersonResponsible = undefined;
			// oData.Texts = undefined;
			oData.__metadata = undefined;
			oData.A2APerspectives = undefined;
			oData.PRPerspectives = undefined;
			oData.A2AStrategicPillars = undefined;
			oData.PRStrategicPillars = undefined;
			oData.Attachments = undefined;
			oData.Links = undefined;
			oData.Versions = undefined;

			oData.A2APerspectives = this._getSelectedPerspectives(this._oViewModel,
				"/aA2APerspectivesSelectedKeys",
				constants.MIS_SOLUTIONS.A2A);
			oData.PRPerspectives = this._getSelectedPerspectives(this._oViewModel,
				"/aPRPerspectivesSelectedKeys",
				constants.MIS_SOLUTIONS.PR);
			oData.A2AStrategicPillars = this._getSelectedStrategicPillars(this._oViewModel,
				"/aA2AStrategicPillarsSelectedKeys",
				constants.MIS_SOLUTIONS.A2A);
			oData.PRStrategicPillars = this._getSelectedStrategicPillars(this._oViewModel,
				"/aPRStrategicPillarsSelectedKeys",
				constants.MIS_SOLUTIONS.PR);

			//force an overwrite of the existing object
			oData.ForceUpdate = bForceETag;

			oODataModel.setRefreshAfterChange(false);

			this._setViewBusy(true);
			oODataModel.create("/ReportDefinitionSet", oData, {
				success: function() {
					this.showSuccessSaveMessage();
					this._deepUpdateSuccessfullHandler(oODataModel, oViewModel, aRefreshCommands, sPath);
					oODataModel.setRefreshAfterChange(true);
					this._setViewBusy(false);
				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					this._redirectMessages(oError, oContext.getPath());
					//TODO check for etag problem!!!!!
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
				//promise fulfilled --> user chooses to save object with force etag overwrite
				this._deepUpdateReportDefinition(oODataModel, oViewModel, aRefreshCommands, true);
			}.bind(this)).catch(function() {
				//user does not want to overwrite so do nothing
			});
		},

		/*
		 * the deep update was successful. refresh the view binding, get the counts and switch to display mode.
		 */
		_deepUpdateSuccessfullHandler: function(oODataModel, oViewModel, aRefreshCommands, sPath, bCalendarWeekChanged) {
			//Trigger a refresh of the object because e.g. the status will be filled from the backend

			this.refreshTextObject();
			this._switchToDisplayMode(this._isRunningInDialog());
			this._getTextObjectUtil().executeRefreshCommands(oODataModel, oViewModel, aRefreshCommands, sPath);
			this.refreshShares();
		},

		getTextObjectTypeName: function() {
			return "Report Definition";
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.REPORT_DEFINITION;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForReportDefinition(this._sTextObjectID);
		},

		getMaxSubjectLength: function() {
			let oComponent = this.getOwnerComponent();
			if (oComponent) { //Could be undefined in tests
				return parseInt(oComponent.getModel().getProperty("/#ReportDefinition/Subject/@maxLength"), 10);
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
		 * @return {string}  the full path to the reportDefinition
		 */
		createKeyForTextObject: function() {
			let oKey = {
				"ID": this._sTextObjectID
			};
			return this.getModel().createKey(this._sEntitySetPath, oKey);
		},

		/**
		 * @return {string}  the full path to the action version
		 */
		createKeyForTextObjectVersion: function() {
			let oKey = {
				"ID": this._sTextObjectID,
				"Version": this._sVersion
			};
			return this.getModel().createKey("/ReportDefinitionVersionSet", oKey);
		},

		/*
		 * for action we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			return "A2APerspectives,PRPerspectives,A2AStrategicPillars,PRStrategicPillars";
		},

		/**
		 * @param {object} oODataModel the oDataModel
		 * @param {object} oRouter unused
		 * @param {object} oSettingsModel unused
		 * @param {object} oTextObjectRules unused
		 * @return {object}  the prefilled new entry context to bind the view to in case of create mode
		 */
		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			let oContext = oODataModel.createEntry(this._sEntitySetPath, {
				properties: {
					Subject: ""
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

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		// getTextObjectTypeName: function() {
		// 	return "Report Definition";
		// },

		getTextObjectCreatePath: function() {
			return this._sEntitySetPath;
		},

		// getTextObjectReadOnlySubject: function() {
		// 	return "Comment";
		// },

		// supportsReadOnlySubject: function() {
		// 	return true;
		// },

		supportsAttachments: function() {
			return true;
		},

		supportsExternalLinks: function() {
			return true;
		},

		supportsLimitAccess: function() {
			return false;
		},


		// _getOrgUnitIDByTextObject: function(oTextObject) {
		// 	return this._sOrgUnitID;
		// },

		//Overridden to allow attachments.
		_isEditAllowed: function() {
			//TODO: Change properties in comments? -> Remove this method again?
			return true;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * the user clicked on the corresponding button in the header button toolbar
		 */
		onReleaseForApprovalPressed: function() {
			this._changeReportDefinitionState(constants.REPORT_DEFINITION_STATUS.TO_BE_APPROVED, this.getModel("i18n")
				.getResourceBundle().getText(
					"successMessageReleasedStateSet"));
		},

		/**
		 * the user clicked on the corresponding button in the header button toolbar
		 */
		onApprovePressed: function() {
			this._changeReportDefinitionState(constants.REPORT_DEFINITION_STATUS.ACTIVE, this.getModel("i18n")
				.getResourceBundle().getText(
					"successMessageApprovedStateSet"));
		},

		/**
		 * the user clicked on the corresponding button in the header button toolbar
		 */
		onRejectPressed: function() {
			this._changeReportDefinitionState(constants.REPORT_DEFINITION_STATUS.REJECTED, this.getModel("i18n")
				.getResourceBundle().getText(
					"successMessageRejectedStateSet"));
		},

		/**
		 * the user clicked on the corresponding button in the header button toolbar
		 */
		onRetirePressed: function() {
			this._changeReportDefinitionState(constants.REPORT_DEFINITION_STATUS.RETIRED, this.getModel("i18n")
				.getResourceBundle().getText(
					"successMessageRetiredStateSet"));
		},

		/**
		 * the user clicked on the corresponding button in the header button toolbar
		 */
		onReactivatePressed: function() {
			this._changeReportDefinitionState(constants.REPORT_DEFINITION_STATUS.ACTIVE, this.getModel("i18n")
				.getResourceBundle().getText(
					"successMessageReactivatedStateSet"));
		},

		/**
		 * the user clicked on the corresponding button in the header button toolbar.
		 * read the currently displayed report definition and call the report template screen in create mode
		 * to create a new report template based on the report definiton.
		 */
		onNewTemplatePressed: function() {
			let oTextObject = this.getView().getBindingContext().getObject();
			this.getOwnerComponent().getTextObjectDialogHelper().createReportTemplate(oTextObject);
		},

		/**
		 * called when the user clicks on the "report templates" link on the detail page
		 */
		onReportTemplatesPressed: function() {
			let oController = SetupReportTemplatesController.createDialog(this.getRouter(), this.getView(), this
				.getView().getBindingContext().getObject(),
				"ReportDefinition",
				function() {});
			oController.showInDialog("ReportDefinitionID");
		},

		/**
		 * called when the user clicks on the "Indicator and monitoring reports" link on the detail page
		 */

		onPIVReportsPressed: function(oEvent) {
			// ***** preselect the default year based on the periodsModel and the default period*****
			// ***************************************************************************************
			//			let iCurrentYear;
			//			let oPeriods = this.getOwnerComponent().getModel("periodsModel").getData().aPeriodsA2A;
			//			let iPeriods = oPeriods.length;
			//			for (let i = 0; i < iPeriods; i++)
			//				if (oPeriods[i].PeriodIsDefault) {
			//					iCurrentYear = oPeriods[i].PeriodName.split(" ")[1];
			//					break;
			//				}
			/* ********************************************************************************* */

			this.getOwnerComponent().runAsOwner(function() {
				let oController = ExplorerIndicatorsController.createDialog(this.getRouter(), this.getView(),
					this.getView().getBindingContext()
					.getObject(),
					"ReportDefinition",
					function() {});
				oController.showInDialog("ReportDefinitionID");
			}.bind(this));
		},

		onIVReportsPressed: function(oEvent) {
			this.getOwnerComponent().runAsOwner(function() {
				let oController = SetupIndicatorsController.createDialog(this.getRouter(), this.getView(), this
					.getView().getBindingContext().getObject(),
					"ReportDefinition",
					function() {});
				oController.showInDialog("ReportDefinitionID");
			}.bind(this));
		},

		//TODO call this

		_changeReportDefinitionState: function(sNewState, sSuccessMessage) {
			let oODataModel = this.getModel();
			let oTextObject = this.getView().getBindingContext().getObject();

			this._setViewBusy(true);
			oODataModel.callFunction("/SetReportDefinitionStatus", {
				method: "POST",
				urlParameters: {
					ID: oTextObject.ID,
					StatusID: sNewState,
					ChangedAt: oTextObject.ChangedAt
				},
				success: function(oData) {
					this._setViewBusy(false);
					this.refreshTextObject();
					this.showSuccessMessage(sSuccessMessage);
				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					this.refreshTextObject();
					let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
					this.showErrorMessage(oErrorDetails.sMessage);
				}.bind(this)
			});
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

			this._oViewModel.setProperty("/bReleaseForApprovalVisible", false);
			this._oViewModel.setProperty("/bApproveVisible", false);
			this._oViewModel.setProperty("/bRejectVisible", false);
			this._oViewModel.setProperty("/bRetireVisible", false);
			this._oViewModel.setProperty("/bReactivateVisible", false);
			this._oViewModel.setProperty("/bCreateTemplateVisible", false);
			this._oViewModel.setProperty("/bPeriodSelectorVisible", false);
		},


		/**
		 * override to hide the period selector in WR detail page
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToDisplayMode: function(bRunningInDialog) {
			if (TextObjectDetailController.prototype._switchToDisplayMode) {
				TextObjectDetailController.prototype._switchToDisplayMode.apply(this, arguments);
			}

			//limit access is not available for report definition
			this._oViewModel.setProperty("/bLimitAccessVisible", false);

			this._oViewModel.setProperty("/bReleaseForApprovalVisible", true);
			this._oViewModel.setProperty("/bApproveVisible", true);
			this._oViewModel.setProperty("/bRejectVisible", true);
			this._oViewModel.setProperty("/bRetireVisible", true);
			this._oViewModel.setProperty("/bReactivateVisible", true);
			this._oViewModel.setProperty("/bCreateTemplateVisible", true);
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

			this._oViewModel.setProperty("/bReleaseForApprovalVisible", false);
			this._oViewModel.setProperty("/bApproveVisible", false);
			this._oViewModel.setProperty("/bRejectVisible", false);
			this._oViewModel.setProperty("/bRetireVisible", false);
			this._oViewModel.setProperty("/bReactivateVisible", false);
			this._oViewModel.setProperty("/bCreateTemplateVisible", false);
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

			this._oViewModel.setProperty("/bReleaseForApprovalVisible", false);
			this._oViewModel.setProperty("/bApproveVisible", false);
			this._oViewModel.setProperty("/bRejectVisible", false);
			this._oViewModel.setProperty("/bRetireVisible", false);
			this._oViewModel.setProperty("/bReactivateVisible", false);
			this._oViewModel.setProperty("/bCreateTemplateVisible", false);
			this._oViewModel.setProperty("/bPeriodSelectorVisible", false);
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
			/*if (!this._hasValidDescriptionLength()) {
				this.showErrorMessage(this.getModel("i18n").getResourceModel.getText(
					"errorMessageMaxLengthDescription"));
				Log.error("Description length was exceeded.");
				bIsValid = false;
			}*/
			if (!this._hasObsoleteDefinitionOwner()) {
				this.showErrorMessage(this.getModel("i18n").getResourceBundle().getText("errorMessageObsoleteValueUsed"));
				Log.error("Obsolete value used in Definition Owner.");
				bIsValid = false;
			}
			//Other checks can be added here
			return bIsValid;
		},

		/**
		 * @return {boolean} returns true if the purpose field has less then the maximum number of
		 *                  allowed chars configured in the settings model (GeneralSettings from oData).
		 */
		_hasValidDescriptionLength: function() {
			let sDescription = this.getView().getBindingContext().getProperty("Description");
			if (!sDescription) {
				return true;
			}
			let oSettingsModel = this.getOwnerComponent().getModel("settings");
			let iMaxLength = oSettingsModel.getProperty("/MaxNumCharTextobj");
			return iMaxLength > sDescription.length;
		},
		_hasObsoleteDefinitionOwner: function() {
			let sDefOwner = this.byId("defOwner");
			let sSelectedKey = sDefOwner.getSelectedKey();
			if (sDefOwner.getItemByKey(sSelectedKey)) {
				sDefOwner.setValueState(sap.ui.core.ValueState.None);
				return true;
			} else {
				sDefOwner.setValueState(sap.ui.core.ValueState.Error);
				return false;
			}
		}



	});
});