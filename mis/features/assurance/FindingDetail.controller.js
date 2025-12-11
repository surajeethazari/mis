sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"mis/common/routing/MISRouter",
	"mis/common/models/ODataHelper",
	"mis/common/models/ErrorHandler",
	"mis/common/constants/constants",
	"mis/common/textObject/formatter",
	"mis/common/util/MISDevice",
	"sap/base/Log",
	"mis/common/controls/textobject/StatusTransitions",
	"mis/common/controls/textobject/utils/TextObjectHelper",
	"mis/common/controls/textobject/utils/ValidationHelper",
	"mis/common/textObject/RelatedObjectsUtil",
	"mis/common/controls/textobject/utils/Utils"
], function(
	TextObjectDetailController, MISRouter, ODataHelper, ErrorHandler, constants,
	formatter, MISDevice, Log, StatusTransitions, TextObjectHelper, ValidationHelper, RelatedObjectsUtil, Utils
) {
	"use strict";

	const oTextObjectHelper = TextObjectHelper.getInstance();
	const oValidationHelper = ValidationHelper.getInstance();

	return TextObjectDetailController.extend("mis.features.assurance.FindingDetail", {

		_formatters: formatter,

		onInit: function() {
			TextObjectDetailController.prototype.onInit.apply(this, arguments);

			// Handling of status transitions
			this._oTransitions = new StatusTransitions({
				visible: {
					path: "/bEditable",
					model: "viewModel",
					formatter: b => !b
				}
			});
			this._onTransitionChangeBound = this.onTransitionChange.bind(this);

			// Related actions table
			this._oRelatedActionsTable = this.getView().byId("relatedActionsTable");
			this._oRelatedActionsTableTemplate = this._oRelatedActionsTable.getItems()[0];
			this._oRelatedActionsTable.removeItem(this._oRelatedActionsTableTemplate);
			this._oViewModel.setProperty("/bfavIcon", true);

			if (this.getRouter()) {
				this.getRouter().attachEvent(
					MISRouter.EVENT_NAMES.NAVIGATED_TO_FINDING, this._onNavigatedToTextObject, this
				);
				this.getRouter().attachEvent(
					MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_FINDING, this._onNavigatedToNewTextObject, this
				);
			}
		},

		onAfterHide: function() {
			TextObjectDetailController.prototype.onAfterHide.apply(this, arguments);
			this._oTransitions.unbindAggregation("values");
			this._oTransitions.detachEvent("press", this._onTransitionChangeBound);
		},

		onBeforeShow: function() {
			TextObjectDetailController.prototype.onBeforeShow.apply(this, arguments);
			this.byId("onNotificationNoRelatedActions").setVisible(false);
			const oHeaderButtonToolbar = this.byId("headerButtonToolbar");
			if (!this._sVersion) {
				oHeaderButtonToolbar.addContent(this._oTransitions);
				this._oTransitions.bindAggregation("values", {
					path: "AllowedStatusTransitions"
				});
				this._oTransitions.attachEvent("press", this._onTransitionChangeBound);
			} else {
				oHeaderButtonToolbar.removeContent(this._oTransitions);
			}
		},

		/**
		 * unhook the MISRouter events
		 */
		onExit: function() {
			if (TextObjectDetailController.prototype.onExit) {
				TextObjectDetailController.prototype.onExit.apply(this, arguments);
			}

			this._oTransitions.destroy();

			//detach router events because the controller can be used in a Dialog
			//and after close of dialog the instance should disappear
			this.getRouter().detachEvent(
				MISRouter.EVENT_NAMES.NAVIGATED_TO_FINDING, this._onNavigatedToTextObject, this
			);
			this.getRouter().detachEvent(
				MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_FINDING, this._onNavigatedToNewTextObject, this
			);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onDeleteRelatedActionPressed: async function(oEvent) {
			const oButton = oEvent.getSource();
			await this._deleteRelatedItem(oButton.getBindingContext().getPath(), constants.TEXT_OBJECT_TYPES.ACTION);
			this.onCheckNoRelatedActionNotification(this.getView(), this.getView().getBindingContext().getPath());
		},

		onTransitionChange: async function(oEvent) {
			this.getView().setBusy(true);
			this._oViewModel.setProperty("/bSave", false);
			const mData = this.createSaveData();
			mData.Status = {
				ID: oEvent.getParameter("statusID")
			};
			await this._saveData(mData);

			this.refreshTextObject();
			//this.getView().setBusy(false);
		},

		onActionItemPress: function(oEvent) {
			const mData = oEvent.getSource().getBindingContext().getProperty("");
			if (this._isRunningInDialog()) {
				this.getOwnerComponent().getTextObjectDialogHelper().showAction(mData.MISSolutionID, mData.ID, mData.PeriodID);
			} else {
				this.getRouter().navToAction(mData.MISSolutionID, mData.ID, false, mData.PeriodID);
			}
		},

		onPressrelatedAction: function(oEvent) {
			// When in a dialog, do not navigate to the action but insted replace the dialog contents
			if (this._isRunningInDialog()) {
				const mAction = oEvent.getSource().getBindingContext().getProperty("ObjLinkToAction");
				this.getOwnerComponent().getTextObjectDialogHelper().showAction(
					mAction.MISSolutionID, mAction.ID, mAction.PeriodID
				);
				oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////

		onShowRelatedActivities(oEvent) {
			return this.onShowRelated(constants.TEXT_OBJECT_TYPES.ACTIVITY, {
				source: oEvent.getSource(),
				showAddRelated: false,
				showRemoveRelated: false
			});
		},

		onShowRelatedActions(oEvent) {
			const oTextObject = oEvent.getSource().getBindingContext().getObject();
			const sContextPath = this.getView().getBindingContext().getPath();
			const mTextObject = this.getView().getBindingContext().getObject();

			const fnRefresh = () => {
				this.refreshCounts(this.getModel(), [this._getTextObjectUtil().getCountCommand(constants.TEXT_OBJECT_TYPES
					.ACTION)], sContextPath);
				this.onCheckNoRelatedActionNotification(this.getView(), sContextPath);
			};

			const fnOnNewPressed = () => {
				const oTextObjectDialogHelper = this.getOwnerComponent().getTextObjectDialogHelper();
				const oContext = this.getView().getBindingContext();
				const sPath = oContext.getPath();
				const mTextObject = oContext.getObject();

				const fnOrgSelected = async (oController, mSelectedOrgUnit) => {
					oController.closeDialog();
					await oTextObjectDialogHelper.createRelatedTextobject(constants.TEXT_OBJECT_TYPES.ACTION, {
						solutionID: mSelectedOrgUnit.MISSolutionID || mTextObject.MISSolutionID,
						periodID: mSelectedOrgUnit.PeriodID || mTextObject.PeriodID,
						orgUnitID: mSelectedOrgUnit.OrgID || mTextObject.OrgID,
						relation: {
							object: mTextObject,
							path: this.getRelationNavigation()
						}
					});
					this.refreshCounts(this.getModel(), [this._getTextObjectUtil().getCountCommand(constants.TEXT_OBJECT_TYPES.ACTION)], sPath);
					this.onCheckNoRelatedActionNotification(this.getView(), sPath);
				};

				this._getValueHelps().selectOrgUnit(
					this.getView(),
					this.getOwnerComponent().getContentDensityClass(),
					mTextObject.MISSolutionID,
					mTextObject.OrgID,
					mTextObject.PeriodID,
					false,
					fnOrgSelected,
					false
				);

			};

			const fnOnAddPressed = () => {
				const sPath = this.getView().getBindingContext().getPath();
				const mTextObject = this.getView().getBindingContext().getObject();

				const fnRefresh = () => {
					this.refreshCounts(this.getModel(), [this._getTextObjectUtil().getCountCommand(constants.TEXT_OBJECT_TYPES.ACTION)], sPath);
					this.onCheckNoRelatedActionNotification(this.getView(), sPath);
				};

				const fnOnObjectSelected = (mSelectedObjects) => {
					RelatedObjectsUtil.createRelations(this.getView().getBindingContext().getModel(), sPath, mSelectedObjects, fnRefresh);
				};

				this._getValueHelps().selectTextObject(
					this.getView(),
					mTextObject,
					this.getOwnerComponent().getContentDensityClass(),
					mTextObject.MISSolutionID,
					mTextObject.OrgID,
					mTextObject.PeriodID,
					false,
					this.getLinkingOrigin(),
					constants.TEXT_OBJECT_TYPES.ACTION,
					fnOnObjectSelected
				);
			};


			this._getPopovers().showRelated(constants.TEXT_OBJECT_TYPES.ACTION, {
				path: sContextPath,
				periodID: mTextObject.PeriodID,
				source: oEvent.getSource(),
				authEdit: this._isAuthEdit(),
				canEdit: this._isEditAllowed(),
				canAddRelated: oTextObject.ChangeProperties.CanAddRelatedAction,
				canCreateRelated: oTextObject.ChangeProperties.CanCreateRelatedAction,
				canRemoveRelated: oTextObject.ChangeProperties.CanDeleteRelatedAction,
				showAddRelated: true,
				showCreateRelated: true,
				showRemoveRelated: true,
				origin: this.getLinkingOrigin(),
				onAddPressed: fnOnAddPressed,
				onNewPressed: fnOnNewPressed,
				onAfterChange: fnRefresh,
				onAfterClose: fnRefresh
			});

		},

		async isValid(mData) {
			let bValid = true;
			if (!mData) {
				bValid = false;
				return bValid;
			}
			const oContext = this.getView().getBindingContext();
			const oBundle = this.getModel("i18n").getResourceBundle();

			// Remove previous error messages
			ErrorHandler.removeMessagesForContext(oContext);

			// Validate Subject
			bValid = await oValidationHelper.isFilled(mData, "Subject", oContext, oBundle.getText("generalMandatoryFieldEmpty", "Title")) && bValid;

			// Check if mandatory fields are filled
			const aErrorInfos = await this.byId("details").validate();
			if (aErrorInfos.length !== 0) {
				bValid = false;
				oValidationHelper.createMessages(aErrorInfos);
			}

			return bValid;
		},

		onSave: async function() {
			// We have to overwrite onSave to update the entity using a create call with the existing ID set
			this._removeMessages();
			this._removeErrorMessages(this.getEditContext()); // TODO: Why both?
			this._oViewModel.setProperty("/bSave", true);
			const mData = this.createSaveData();
			if (!mData || await this.isValid(mData) === false) {
				Log.error("Save is not possible due to validation errors.");
				return;
			}
			this._saveData(mData);
		},

		_saveData: async function(mData) {
			try {
				this.getView().setBusy(true);
				const mNewData = await oTextObjectHelper.deepUpdate(this.getTextObjectCreatePath(), mData, this.getTextObjectTypeName());
				// Deep update successful
				this._switchToDisplayMode(this._isRunningInDialog());

				if (mNewData.PeriodID !== mData.PeriodID) {
					// Period was changed due to change in start date or a status change
					if (!this._isRunningInDialog()) {
						this.getRouter().navToFinding(
							mNewData.MISSolutionID, mNewData.ID, true, mNewData.PeriodID, false
						);
					} else {
						this.getOwnerComponent().getTextObjectDialogHelper().showFinding(
								mNewData.MISSolutionID, mNewData.ID, mNewData.PeriodID
							)
							.then(function() {
								let mOptions = this.getOwnerComponent().getModel("textObjectOptions").getProperty("/mOptions");
								if (mOptions.sPath) {
									this.getOwnerComponent().getModel().read(mOptions.sPath, {
										urlParameters: {
											"$expand": mOptions.sExpand
										},
										success: function() {
											this.getOwnerComponent().getModel("textObjectOptions").setProperty("/mOptions",
												null);
											setTimeout(() => {
												mOptions.oButton.getBinding("type").refresh(true);
											}, 0);
										}.bind(this)
									});
								}
							}.bind(this));

					}
				}

				await this.refreshTextObject();

				this.refreshCounts(
					this.getModel(),
					[this._getTextObjectUtil().getCountCommand("Shares")],
					this.getView().getBindingContext().getPath()
				);
				this.onCheckNoRelatedActionNotification(this.getView(), this.getView().getBindingContext().getPath());

				//adding below property in state model is to check for any changes done during editing in chartview
				this.getModel("state").setProperty("/A2AChartSaveCheck", true);
			} catch (oError) {
				// Workaround because of OData error message parsing issues
				// Remove all messages from context and add again everything from the errorDetails property with correct target
				const oContext = this.getView().getBindingContext();
				ErrorHandler.removeMessagesForContext(oContext);
				ErrorHandler.redirectMessages(oContext.getModel(), oError, oContext.getPath(), [], false);
				setTimeout(() => {
					this._onCheckRiskCategory(mData);
				}, 150);
				this.getView().setBusy(false);
			}

			MISDevice.workaroundSafariRendering();
		},

		onCreate: function() {
			this._removeMessages();
			return TextObjectDetailController.prototype.onCreate.apply(this, arguments);
		},

		validateObsoleteData: function(mData) {
			const oBundle = this.getModel("i18n").getResourceBundle();
			let bValid = true,
				paObsolete = false,
				rcObsolete = false,
				errorMessage = oBundle.getText("errorMessageObsoleteValueUsed"),
				selectedInput;
			// Validate Function Area
			selectedInput = this.byId("FunctionAreaInput");
			if (selectedInput.getEnabled()) {
				for (var i in mData.FunctionAreas) {
					if (mData.FunctionAreas[i].IsObsolete && !paObsolete) {
						selectedInput.setValueState(sap.ui.core.ValueState.Error);
						selectedInput.setValueStateText(errorMessage);
						bValid = false;
						paObsolete = true;
					}
				}
			}
			// Validate Risk Category
			selectedInput = this.byId("RiskCatInput");
			if (selectedInput.getEnabled()) {
				for (var j in mData.RiskCategories) {
					if (mData.RiskCategories[j].IsObsolete && !rcObsolete) {
						selectedInput.setValueState(sap.ui.core.ValueState.Error);
						selectedInput.setValueStateText(errorMessage);
						bValid = false;
						rcObsolete = true;
					}
				}
			}
			if (rcObsolete && paObsolete) {
				this.showErrorMessage(errorMessage + " in Function Area & Risk Category ");
			} else if (paObsolete) {
				this.showErrorMessage(errorMessage + " in Function Area ");
			} else if (rcObsolete) {
				this.showErrorMessage(errorMessage + " in Risk Category ");
			}

			return bValid;
		},

		createSaveData: function() {
			const oDetailsLayout = this.byId("details");
			let mSave = this._oViewModel.getProperty("/bSave");
			const mData = oDetailsLayout.getAllFields().reduce((mFieldData, oField) => {
				return Object.assign(mFieldData, oField.getSaveData(mSave));
			}, {});
			let bValid = this.validateObsoleteData(mData);
			if (!bValid) {
				return;
			}
			const oContext = this.getView().getBindingContext();
			[
				"MISSolutionID",
				"ID", "PeriodID", "OrgID", "Subject",
				"Status",
				"RelatedActivities",
				"ChangedAt",
				"ActivityInfo/ActivityTypeText"
			].forEach(sKey => {
				if (sKey === "ActivityInfo/ActivityTypeText") {
					if (!mData.ActivityInfo) {
						mData.ActivityInfo = {};
					}
					mData.ActivityInfo.ActivityTypeText = oContext.getProperty(sKey);
				} else {
					mData[sKey] = oContext.getProperty(sKey);
				}
			});

			[
				"DrillState",
				"Level",
				"Links",
				"RiskCategory",
				"RiskCategoryIntegrity",
				"RiskCategoryMarker",
				"RiskCategoryMonetary",
				"RiskCategorySSU",
				"ShortName",
				"SortPos",
				"__metadata"
			].forEach(sKey => {
				for (var i in mData.RiskCategories) {
					delete mData.RiskCategories[i][sKey];
				}
			});

			[
				"DrillState",
				"FunctionArea",
				"ShortName",
				"SortOrder",
				"__metadata"
			].forEach(sKey => {
				for (var i in mData.FunctionAreas) {
					delete mData.FunctionAreas[i][sKey];
				}
			});

			mData.RelatedActivities = oTextObjectHelper.createListStructure(mData.RelatedActivities, "ObjIDTo");
			mData.PerformanceStandard = oTextObjectHelper.createListStructure(mData.PerformanceStandard, "PerfStandardID");
			// Only send status ID
			mData.Status = {
				ID: mData.Status.ID
			};

			delete mData.ActualStartDate;
			return mData;
		},

		onEdit: function() {
			this._removeMessages(); // TODO: Needed?
			let resetInputError = this.byId("RiskCatInput");
			resetInputError.setValueState(sap.ui.core.ValueState.None);
			resetInputError = this.byId("FunctionAreaInput");
			resetInputError.setValueState(sap.ui.core.ValueState.None);
			return TextObjectDetailController.prototype.onEdit.apply(this, arguments);
		},

		onCancelEdit: function() {
			this._removeMessages(); // TODO: Needed?
			const vReturn = TextObjectDetailController.prototype.onCancelEdit.apply(this, arguments);
			MISDevice.workaroundSafariRendering();
			return vReturn;
		},

		onCancelCreate: function() {
			this._removeMessages(); // TODO: Needed?
			return TextObjectDetailController.prototype.onCancelCreate.apply(this, arguments);
		},

		onViewBoundToTextObject: function(oOdataModel, oTextObject) {
			TextObjectDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			this._getFavIndicator(oTextObject);
			this._getTextObjectUtil().bindRelated({
				listPath: "RelatedActions",
				table: this._oRelatedActionsTable,
				template: this._oRelatedActionsTableTemplate,
				panel: this.byId("relatedActionsPanel"),
				panelTitlePath: "i18n>assuranceRelatedActions",
				title: this.byId("relatedActionsTitle"),
				version: !!this._sVersion
			});

			this._oViewModel.setProperty("/bCanDeleteRelatedAction", oTextObject.ChangeProperties.CanDeleteRelatedAction);
			this.noRelatedActionWarning();

			if (this._bSwitchToEditMode === true) {
				this._bSwitchToEditMode = false;
				this.onEdit();
			}

			MISDevice.workaroundSafariRendering();
		},

		_onNavigatedToTextObject: function(oEvent) {
			TextObjectDetailController.prototype._onNavigatedToTextObject.apply(this, arguments);

			let oQuery = oEvent.getParameter("query");
			this._bSwitchToEditMode = oQuery && oQuery.editMode === "true";
		},

		onCopy: async function() {
			this._setViewBusy(true);
			const oBundle = this.getModel("i18n").getResourceBundle();

			let sOrgUnitID;
			try {
				sOrgUnitID = await this._selectOrgUnit(null, false);
			} catch (ex) {
				// Cancel pressed
				this._setViewBusy(false);
				return;
			}
			const mOriginalData = this.getView().getBindingContext().getObject();

			let mData = {
				"CopyProperties": {
					"RefID": mOriginalData.ID,
					"RefPeriodID": mOriginalData.PeriodID,
					"RefSolutionID": mOriginalData.MISSolutionID
				},
				"OrgID": sOrgUnitID
			};

			try {
				const mNewData = await oTextObjectHelper.create(this.getTextObjectCreatePath(), mData, this.getTextObjectTypeName());

				// Copy successful
				this.showSuccessMessage(oBundle.getText("assuranceCopyOfFindingSuccess"));

				if (this._isRunningInDialog()) {
					this.shownInDialog(this._sMISSolutionID, mNewData.ID, mNewData.PeriodID, this._fnCloseDialog);
				} else {
					this.getRouter().navToFinding(this._sMISSolutionID, mNewData.ID, true, mNewData.PeriodID, true);
				}

			} catch (oError) {
				// Error copying entity using deep create
				let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
				this.showErrorMessage(oErrorDetails.sMessage);
			}

			this._setViewBusy(false);
		},

		noRelatedActionWarning: function() {
			var oBindingContext = this.getView().getBindingContext();
			this.byId("onNotificationNoRelatedActions").setVisible(false);
			if (oBindingContext.getProperty("NotificationProperties/IsWithoutAction") === true) {
				this.byId("onNotificationNoRelatedActions").setVisible(true);
			}
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.FINDING;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForFindingInMISSolution(
				this._sTextObjectID, this._sMISSolutionID, this._sPeriodID
			);
		},

		/**
		 * @param {string} sSharedOrgID the shared Org unit id
		 * @return {string}  the full path to the action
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

		/**
		 * @return {string}  the full path to the action version
		 */
		createKeyForTextObjectVersion: function() {
			let oKey = {
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"Version": this._sVersion,
				"SubVersion": this._sSubVersion ? this._sSubVersion : "0"
			};
			return this.getModel().createKey("/FindingVersionSet", oKey);
		},

		createContextForNewTextObject: async function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			const mDefaults = Object.assign({
				Subject: "",
				MISSolutionID: this._sMISSolutionID,
				PeriodID: this._sPeriodID,
				OrgID: this._sOrgUnitID,
				EndDate: constants.GENERAL.END_OF_TIME,
				Contributors: [],
				FunctionAreas: [],
				RiskCategories: [],
				PerformanceStandard: [],
				ActivityInfo: {
					"ActivityTypeText": this._oViewModel.getProperty("/ActivityInfo/ActivityTypeText")
				}
			}, Utils.cleanOdataObject(this.getModel("textObjectRules").getProperty("/FindingRules"), true));

			const oContext = oODataModel.createEntry(this.getTextObjectCreatePath(), {
				properties: mDefaults
			});

			return oContext;
		},

		getLatestVersionLink: function() {
			return this.getRouter().urlForFindingInMISSolution(
				this.getView().getBindingContext().getProperty("ID"),
				this.getMISSolutionID(),
				constants.PERIODS.FUTURE_ID
			);
		},

		refreshCounts: function(oModel, aRefreshCommands, sPath) {
			TextObjectDetailController.prototype.refreshCounts.apply(this, arguments);
			if (sPath === "RelatedActions") {
				sPath = (this._oViewModel.getProperty("/bActionsFilterActive")) ?
					"RelatedActionsIncludingClosed" :
					"RelatedActions";
			}
			this.refreshTextObject().then(
				function onSuccess(oData) {
					if (this.byId("relatedActionsTitle")) {
						this.byId("relatedActionsTitle").bindProperty("text", {
							parts: ["i18n>generalRelatedActions", "RelatedActions"],
							formatter: function(sText, aObjects) {
								aObjects = Array.isArray(aObjects) ? aObjects : [];
								return (sText || "") + " (" + aObjects.length + ")";
							}
						});
					}
				}.bind(this),
				function onError() {

				}.bind(this));
		},

		/**
		 * @return {array}  refresh command that are executed after the text object
		 *                          was saved
		 */
		getRefreshCommandsAfterSave: function() {
			return [this._getTextObjectUtil().getCountCommand("Versions")];
		},

		/*
		 * the navigation that happens after the user changed the period selector in display mode
		 */
		triggerPeriodChangeNavigation: function(oRouter, sSelectedPeriod) {
			oRouter.navToFinding(this._sMISSolutionID, this._sTextObjectID, true, sSelectedPeriod);
		},

		/*
		 * for action we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			let sExpands = "PersonResponsibles,FunctionAreas,RiskCategories,PerformanceStandard";
			if (!this._sVersion) {
				sExpands +=
					",RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles" +
					",RelatedActivities,RelatedActivities/ObjLinkToActivity" +
					",AllowedStatusTransitions,Restriction,Restriction/RestrictionUser,Comments,AccessCount";
			}
			return sExpands;
		},

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			oRouter.navToFinding(oData.MISSolutionID, oData.ID, true, oData.PeriodID);
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Finding";
		},

		getTextObjectCreatePath: function() {
			return "/FindingSet";
		},

		/*
		 * The path of the relation of this text object, so it can be linked
		 * directly when creating another object.
		 */
		getRelationNavigation: function() {
			return "RelatedFindings";
		},

		/*
			Text that is shown when the text object is shared on other org units
		 */
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"assuranceFindingTextObjectSharedIndicatorText"
			);
		},

		/*
		 * the display of the versions dialog for an action
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID, sSubVersion) {
			this.getOwnerComponent().getTextObjectDialogHelper().showFindingVersion(
				sMISSolutionID,
				sTextobjectID,
				sVersion,
				sPeriodID,
				sSubVersion
			);
		},

		_switchToNewMode: function() {
			TextObjectDetailController.prototype._switchToNewMode.apply(this, arguments);
		},

		_getCurrentUser: function(bIdOnly) {
			return ODataHelper.filterObject(
				bIdOnly ? ["UserID"] : ["EmailAddress", "FirstName", "LastName", "UserID"],
				false,
				this.getOwnerComponent().getModel("userContext").getProperty("/")
			);
		},

		_removeMessages() {
			ErrorHandler.removeMessagesForContext(this.getView().getBindingContext());
		},

		getLinkingOrigin: function() {
			return constants.LINKING_ORIGIN_AREAS.FINDING;
		},

		/*
		 * Check if there are any Level 0 Risk Categories selected
		 * If yes, then highlight the Risk Category field
		 */
		_onCheckRiskCategory: function(oData) {
			let bEdit = this.getView().getBindingContext().getProperty("ChangeProperties/CanEditDetail");
			if (oData !== undefined) {
				oData.RiskCategories.forEach(sObject => {
					if (sObject.ParentID === "" && bEdit) {
						this._switchToEditMode(this._isRunningInDialog());
						let riskCategoryError = this.byId("RiskCatInput");
						riskCategoryError.setValueState(sap.ui.core.ValueState.Error);
					}
				});
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Feature Supports
		// /////////////////////////////////////////////////////////////////////////////

		supportsPerspectives: function() {
			return false;
		},

		supportsSharingToOtherOrgUnit: function() {
			return true;
		},

		supportsCopy: function() {
			return false;
		},

		supportsVersions: function() {
			return false;
		},

		supportsAttachments: function() {
			return false;
		},

		supportsExternalLinks: function() {
			return true;
		},

		supportsRelatedActions: function() {
			return false;
		},

		supportsRelatedActionsForFindings: function() {
			return true;
		},

		supportsRelatedRisks: function() {
			return false;
		},

		supportsRelatedIndicators: function() {
			return false;
		},

		supportsRelatedStrategicObjectives: function() {
			return false;
		},

		supportsBreadcrumbs: function() {
			return true;
		},

		supportsAtAOnly: function() {
			return true;
		},

		supportsRelatedActivities: function() {
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
		},

		supportsRelatedFindings: function() {
			return false;
		},

		supportsRelatedMeetings: function() {
			return false;
		},

		needsFullRefresh: function() {
			return true;
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},
		_formatterUrlForAction: function(sID, sMISSolutionID, sPeriodID) {
			let oRouter = this.getRouter();
			return oRouter ? oRouter.urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID) : "";
		},

		/*
            Allow comments limited by the 'CanEdit' field of the Assurance Activity
         */
		allowComments: function(oTextObject) {
			return !!this.getView().getBindingContext().getProperty("ChangeProperties/CanEditComment");
		},

		// ALlow commenting when when not Cancelled/Rejected/Closed
		// #TODO get specific change property from backend
		isCommentingAllowed: function() {
			return !!this.getView().getBindingContext().getProperty("ChangeProperties/CanEditComment");
		},

		supportsComments: function() {
			return true;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Input Validation Methods
		// /////////////////////////////////////////////////////////////////////////////

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper methods
		// /////////////////////////////////////////////////////////////////////////////

	});
});