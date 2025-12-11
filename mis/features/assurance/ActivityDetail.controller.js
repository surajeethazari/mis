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
	"mis/common/controls/textobject/utils/Utils",
	"mis/common/valuehelps/OrgUnitAndPerspectiveSelector",
	"sap/m/MessageToast"
], function(
	TextObjectDetailController, MISRouter, ODataHelper, ErrorHandler, constants,
	formatter, MISDevice, Log, StatusTransitions, TextObjectHelper, ValidationHelper, Utils, OrgUnitAndPerspectiveSelector, MessageToast
) {
	"use strict";

	const oTextObjectHelper = TextObjectHelper.getInstance();
	const oValidationHelper = ValidationHelper.getInstance();

	return TextObjectDetailController.extend("mis.features.assurance.ActivityDetail", {

		_formatters: formatter,

		onInit: function() {
			TextObjectDetailController.prototype.onInit.apply(this, arguments);
			this.bSegregationDutyCheck = false;

			// Handling of status transitions
			this._oTransitions = new StatusTransitions({
				visible: {
					path: "/bEditable",
					model: "viewModel",
					formatter: b => !b
				}
			});
			this._onTransitionChangeBound = this.onTransitionChange.bind(this);

			// Related findings table
			this._oRelatedFindingsTable = this.getView().byId("relatedFindingsTable");
			this._oRelatedFindingsTableTemplate = this._oRelatedFindingsTable.getItems()[0];
			this._oRelatedFindingsTable.removeItem(this._oRelatedFindingsTableTemplate);
			this._oViewModel.setProperty("/bfavIcon", true);
			this._oExportButton = sap.ui.xmlfragment("mis.features.assurance.AdditionalHeaderButton",
				this);

			if (this.getRouter()) {
				this.getRouter().attachEvent(
					MISRouter.EVENT_NAMES.NAVIGATED_TO_ACTIVITY, this._onNavigatedToTextObject, this
				);
				this.getRouter().attachEvent(
					MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_ACTIVITY, this._onNavigatedToNewTextObject, this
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
			const oHeaderButtonToolbar = this.byId("headerButtonToolbar");
			if (!this._sVersion) {
				oHeaderButtonToolbar.addContent(this._oTransitions);
				this._oTransitions.bindAggregation("values", {
					path: "AllowedStatusTransitions"
				});
				this._oTransitions.attachEvent("press", this._onTransitionChangeBound);

				oHeaderButtonToolbar.addContent(this._oExportButton);

			} else {
				oHeaderButtonToolbar.removeContent(this._oTransitions);
				oHeaderButtonToolbar.removeContent(this._oExportButton);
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
			this._oExportButton.destroy();

			//detach router events because the controller can be used in a Dialog
			//and after close of dialog the instance should disappear
			this.getRouter().detachEvent(
				MISRouter.EVENT_NAMES.NAVIGATED_TO_ACTIVITY, this._onNavigatedToTextObject, this
			);
			this.getRouter().detachEvent(
				MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_ACTIVITY, this._onNavigatedToNewTextObject, this
			);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////	

		onTypeSelected: function(oEvent) {
			const mData = oEvent.getParameter("itemData");
			this._changeDisplayFields(mData);
		},

		onTransitionChange: async function(oEvent) {
			this.getView().setBusy(true);
			const mData = this.createSaveData();
			mData.Status = {
				ID: oEvent.getParameter("statusID")
			};
			await this._saveData(mData);

			this.refreshTextObject();
			//this.getView().setBusy(false);
		},

		onNewRelatedFinding: function(oEvent) {
			return this.onCreateRelated(constants.TEXT_OBJECT_TYPES.FINDING, "AuthEditFindings");
		},

		onFindingItemPress: function(oEvent) {
			const mData = oEvent.getSource().getBindingContext().getProperty("");
			if (!mData.ChangeProperties.AuthOnlyTitleDisplay) {
				if (this._isRunningInDialog()) {
					this.getOwnerComponent().getTextObjectDialogHelper().showFinding(mData.MISSolutionID, mData.ID, mData.PeriodID);
				} else {
					this.getRouter().navToFinding(mData.MISSolutionID, mData.ID, false, mData.PeriodID);
				}
				oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////

		onShowRelatedActions: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const oModel = this.getModel();
			const sExpands = "PersonResponsibles,RelatedActions,RelatedActions/ObjLinkToAction,Comments";
			this.getOwnerComponent().getModel("textObjectOptions").setProperty("/mOptions", {
				sPath: sPath,
				oButton: oButton,
				sExpand: "PersonResponsibles,RelatedActions,RelatedActions/ObjLinkToAction,Comments"
			});
			const fnRefresh = () => {
				oModel.read(sPath, {
					urlParameters: {
						"$expand": sExpands
					},
					success: () => {
						setTimeout(() => {
							oButton.getBinding("text").refresh(true);
							oButton.getBinding("type").refresh(true);
						}, 0);
					}
				});
			};

			this._getPopovers().showRelated(constants.TEXT_OBJECT_TYPES.ACTION, {
				path: sPath,
				periodID: mTextObject.PeriodID,
				source: oButton,

				authEdit: mTextObject.ChangeProperties.AuthEdit,
				canEdit: mTextObject.ChangeProperties.CanEdit,

				canCreateRelated: false,
				canAddRelated: false,
				canRemoveRelated: mTextObject.ChangeProperties.CanDeleteRelatedAction,

				onAddPressed: this.onAddRelated.bind(
					this, constants.TEXT_OBJECT_TYPES.ACTION, constants.LINKING_ORIGIN_AREAS.FINDING, oContext, sExpands, oButton
				),
				onNewPressed: this.onCreateRelated.bind(
					this, constants.TEXT_OBJECT_TYPES.ACTION, oContext
				),
				onAfterChange: fnRefresh,
				onAfterClose: false
			});
		},

		onShowRelatedFindings(oEvent) {
			this._onShowRelatedFindings(oEvent, {
				source: oEvent.getSource(),
				showAddRelated: false,
				showRemoveRelated: false,
				authorityCheck: "AuthEditFindings"
			});
		},

		async isValid(mData) {
			let bValid = true;
			const oContext = this.getView().getBindingContext();
			const oBundle = this.getModel("i18n").getResourceBundle();

			// Remove previous error messages
			ErrorHandler.removeMessagesForContext(oContext);

			// Validate Subject
			bValid = await oValidationHelper.isFilled(mData, "Subject", oContext, oBundle.getText("generalMandatoryFieldEmpty", "Title")) &&
				bValid;

			if (this.bSegregationDutyCheck) {
				bValid = await oValidationHelper.activityHasDutySegregation(mData, oContext, oBundle) && bValid;
			}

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
				const mNewData = await oTextObjectHelper.deepUpdate(this.getTextObjectCreatePath(), mData, this
					.getTextObjectTypeName());
				// Deep update successful
				this._switchToDisplayMode(this._isRunningInDialog());

				if (mNewData.PeriodID !== mData.PeriodID) {
					// Period was changed due to change in start date or a status change
					if (!this._isRunningInDialog()) {
						this.getRouter().navToActivity(
							mNewData.MISSolutionID, mNewData.ID, true, mNewData.PeriodID, false
						);
					} else {
						this.getOwnerComponent().getTextObjectDialogHelper().showActivity(
							mNewData.MISSolutionID, mNewData.ID, mNewData.PeriodID
						);
					}

				} else {
					await this.refreshTextObject();
				}

				this.refreshCounts(
					this.getModel(),
					[this._getTextObjectUtil().getCountCommand("Shares")],
					this.getView().getBindingContext().getPath()
				);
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
			this._removeMessages(); // TODO: Needed?
			return TextObjectDetailController.prototype.onCreate.apply(this, arguments);
		},
		validateObsoleteData: function(mData) {
			const oBundle = this.getModel("i18n").getResourceBundle();
			let bValid = true,
				paObsolete = false,
				rcObsolete = false,
				errorMessage = oBundle.getText("errorMessageObsoleteValueUsed"),
				selectedInput;
			//Validate Function Area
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
			const mData = oDetailsLayout.getAllFields().reduce((mFieldData, oField) => {
				return Object.assign(mFieldData, oField.getSaveData());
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
				"ChangedAt"
			].forEach(sKey => {
				mData[sKey] = oContext.getProperty(sKey);
			});

			mData.Contributors = oTextObjectHelper.createListStructure(mData.Contributors, "UserID");
			[
				"DrillState",
				"Level",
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

			//External Assurance Hierarchy
			mData.ExternalAssuranceProviders = mData.ExternalAssuranceProviders.map(sExtAssuranceProvider => {
				return {
					"ExtAssuranceProviderID": sExtAssuranceProvider["ExtAssuranceProviderID"],
					"ParentID": sExtAssuranceProvider["ParentID"]
				};
			});

			//Function Area
			mData.OrgUnits = oTextObjectHelper.createListStructure(mData.OrgUnits, "OrgID");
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

			//Plant
			mData.ActivityPlantID = mData.ActivityPlantID.map(PlantInfo => {
				return {
					"Plant": PlantInfo["Plant"]
				};
			});

			delete mData.Plant;

			delete mData.ActualStartDate;


			// Only send status ID
			mData.Status = {
				ID: mData.Status.ID
			};
			//for activity
			mData.ActivityType = {
				ID: mData.ActivityType.length === undefined ? mData.ActivityType.ID : mData.ActivityType.length > 0 ? mData.ActivityType[0].ID : ''
			};
			//mData.SecurityClassification = this.getView().byId("accessLevel").getValue();
			//for Strategic Pillar
			delete mData.StrategicPillar;
			mData.StrategicPillarID = this.getView().byId("strategicPillarsSelect").getSelectedKey();

			//for Strategic Pillars position
			if (this._bPutOnStrategicPillar) {
				mData["StrategicPillarsPosition"] = 1;
			}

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

			const mData = this.getView().getBindingContext().getProperty("ActivityType");
			this._changeDisplayFields(mData);
			const mStatus = this.getView().getBindingContext().getProperty("Status/Text");
			this._getFavIndicator(oTextObject);
			this._getTextObjectUtil().bindRelated({
				listPath: "RelatedFindings",
				table: this._oRelatedFindingsTable,
				template: this._oRelatedFindingsTableTemplate,
				panel: this.byId("relatedFindingsPanel"),
				panelTitlePath: "i18n>assuranceRelatedFindings",
				title: this.byId("relatedFindingsTitle"),
				version: !!this._sVersion
			});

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

		_onNavigatedToNewTextObject: function(oEvent) {

			if (TextObjectDetailController.prototype._onNavigatedToNewTextObject) {
				TextObjectDetailController.prototype._onNavigatedToNewTextObject.apply(this, arguments);
			}

			let oQuery = oEvent.getParameter("query");
			this._bPutOnOverview = false;
			this._bPutOnStrategicPillar = false;
			if (oQuery && oQuery.overview) {
				this._bPutOnOverview = true;
			}
			if (oQuery && oQuery.strategicPillar) {
				this._bPutOnStrategicPillar = true;
			}

			this.onSwitchedToCreateMode(constants.TEXT_OBJECT_TYPES.ACTIVITY);
		},

		// onCopy: async function() {
		// 	this._setViewBusy(true);
		// 	const oBundle = this.getModel("i18n").getResourceBundle();

		// 	let sOrgUnitID;
		// 	try {
		// 		sOrgUnitID = await this._selectOrgUnit(null, false);
		// 	} catch (ex) {
		// 		// Cancel pressed
		// 		this._setViewBusy(false);
		// 		return;
		// 	}
		// 	const mOriginalData = this.getView().getBindingContext().getObject();

		// 	let mData = {
		// 		"CopyProperties": {
		// 			"RefID": mOriginalData.ID,
		// 			"RefPeriodID": mOriginalData.PeriodID,
		// 			"RefSolutionID": mOriginalData.MISSolutionID
		// 		},
		// 		"OrgID": sOrgUnitID
		// 	};

		// 	try {
		// 		const mNewData = await oTextObjectHelper.create(this.getTextObjectCreatePath(), mData, this
		// 			.getTextObjectTypeName());

		// 		// Copy successful
		// 		this.showSuccessMessage(oBundle.getText("assuranceCopyOfActivitySuccess"));

		// 		if (this._isRunningInDialog()) {
		// 			this.shownInDialog(this._sMISSolutionID, mNewData.ID, mNewData.PeriodID, this._fnCloseDialog);
		// 		} else {
		// 			this.getRouter().navToActivity(this._sMISSolutionID, mNewData.ID, true, mNewData.PeriodID, true);
		// 		}

		// 	} catch (oError) {
		// 		// Error copying entity using deep create
		// 		let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
		// 		this.showErrorMessage(oErrorDetails.sMessage);
		// 	}

		// 	this._setViewBusy(false);
		// },

		onCopy: function() {
			let oPromise = this._selectOrgUnitAndPerspective();
			oPromise.then(function onResolve(mSelected) {
				this._createActivitiesCopy(mSelected);
			}.bind(this));
		},

		_createActivitiesCopy: async function(mSelected) {
			this._setViewBusy(true);
			const oBundle = this.getModel("i18n").getResourceBundle();

			const mOriginalData = this.getView().getBindingContext().getObject();
			let mData = {
				"CopyProperties": {
					"RefID": mOriginalData.ID,
					"RefPeriodID": mOriginalData.PeriodID,
					"RefSolutionID": mOriginalData.MISSolutionID
				},
				"OrgID": mSelected.OrgID,
				"StrategicPillarID": mSelected.StrategicPillarID
			};

			try {
				const mNewData = await oTextObjectHelper.create(this.getTextObjectCreatePath(), mData, this
					.getTextObjectTypeName());

				// Copy successful
				this.showSuccessMessage(oBundle.getText("assuranceCopyOfActivitySuccess"));

				if (this._isRunningInDialog()) {
					this.shownInDialog(this._sMISSolutionID, mNewData.ID, mNewData.PeriodID, this._fnCloseDialog);
				} else {
					this.getRouter().navToActivity(this._sMISSolutionID, mNewData.ID, true, mNewData.PeriodID, true);
				}

			} catch (oError) {
				// Error copying entity using deep create
				let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
				this.showErrorMessage(oErrorDetails.sMessage);
			}

			this._setViewBusy(false);
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.ACTIVITY;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForActivityInMISSolution(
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
			return this.getModel().createKey("/ActivityVersionSet", oKey);
		},

		createContextForNewTextObject: async function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			this.getView().setBusy(true);
			const mDefaults = Object.assign({
				Subject: "",
				MISSolutionID: this._sMISSolutionID,
				PeriodID: this._sPeriodID,
				OrgID: this._sOrgUnitID,
				EndDate: constants.GENERAL.END_OF_TIME,
				DueDate: null,
				Contributors: [],
				FunctionAreas: [],
				RiskCategories: [],
				ExternalAssuranceProviders: [],
				Plant: []
			}, Utils.cleanOdataObject(this.getModel("textObjectRules").getProperty("/ActivityRules"), true));

			const oContext = oODataModel.createEntry(this.getTextObjectCreatePath(), {
				properties: mDefaults
			});

			this._changeDisplayFields(mDefaults.ActivityType);


			this.getView().setBusy(false);
			return oContext;
		},

		getLatestVersionLink: function() {
			return this.getRouter().urlForActivityInMISSolution(
				this.getView().getBindingContext().getProperty("ID"),
				this.getMISSolutionID(),
				constants.PERIODS.FUTURE_ID
			);
		},

		refreshCounts: function(oModel, aRefreshCommands, sPath) {
			TextObjectDetailController.prototype.refreshCounts.apply(this, arguments);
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
			oRouter.navToActivity(this._sMISSolutionID, this._sTextObjectID, true, sSelectedPeriod);
		},

		/*
		 * for action we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			let sExpands =
				"PersonResponsible,PersonOwner,Contributors,RiskCategories,ExternalAssuranceProviders,OrgUnits,OrgUnitsReported,FunctionAreas,ActivityPlantID";
			if (!this._sVersion) {
				sExpands +=
					",RelatedFindings,RelatedFindings/ObjLinkToFinding,RelatedFindings/ObjLinkToFinding/PersonResponsibles" +
					",RelatedFindings/ObjLinkToFinding/RelatedActions,RelatedFindings/ObjLinkToFinding/RelatedActions/ObjLinkToAction" +
					",AllowedStatusTransitions,Restriction,Restriction/RestrictionUser,AccessCount";
			}
			return sExpands;
		},

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			oRouter.navToActivity(oData.MISSolutionID, oData.ID, true, oData.PeriodID);
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Activity";
		},

		getTextObjectCreatePath: function() {
			return "/ActivitySet";
		},

		/*
		 * The path of the relation of this text object, so it can be linked
		 * directly when creating another object.
		 */
		getRelationNavigation: function() {
			return "RelatedActivities";
		},

		/*
			Text that is shown when the text object is shared on other org units
		 */
		// TODO: Move to Parent class?
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"assuranceActivityTextObjectSharedIndicatorText"
			);
		},

		/*
		 * the display of the versions dialog for an action
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID, sSubVersion) {
			this.getOwnerComponent().getTextObjectDialogHelper().showActivityVersion(
				sMISSolutionID,
				sTextobjectID,
				sVersion,
				sPeriodID,
				sSubVersion
			);
		},

		_switchToNewMode: function() {
			this.byId("FunctionAreaInput").setValueState(sap.ui.core.ValueState.None);
			this.byId("RiskCatInput").setValueState(sap.ui.core.ValueState.None);
			TextObjectDetailController.prototype._switchToNewMode.apply(this, arguments);
		},

		_getCurrentUser: function(bIdOnly) {
			return ODataHelper.filterObject(
				bIdOnly ? ["UserID"] : ["EmailAddress", "FirstName", "LastName", "UserID"],
				false,
				this.getOwnerComponent().getModel("userContext").getProperty("/")
			);
		},

		// TODO: Move to Parent class?
		_removeMessages() {
			ErrorHandler.removeMessagesForContext(this.getView().getBindingContext());
		},

		getLinkingOrigin: function() {
			return constants.LINKING_ORIGIN_AREAS.ACTIVITY;
		},

		/*
		 * Check if there are any Level 0 Risk Categories selected
		 * If yes, then highlight the Risk Category field
		 */
		_onCheckRiskCategory: function(oData) {
			if (oData !== undefined) {
				oData.RiskCategories.forEach(sObject => {
					if (sObject.ParentID === "") {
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

		supportsStrategicPillar: function() {
			return false;
		},

		supportsSharingToOtherOrgUnit: function() {
			return true;
		},

		supportsCopy: function() {
			return true;
		},

		supportsVersions: function() {
			return true;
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

		supportsRelatedRisks: function() {
			return true;
		},

		supportsRelatedIndicators: function() {
			return true;
		},

		supportsRelatedStrategicObjectives: function() {
			return true;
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
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
		},

		supportsRelatedMeetings: function() {
			return false;
		},

		needsFullRefresh: function() {
			return true;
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

		onAssuranceExport: function() {

			let aCActivityIDs = [];
			let aTextObjectIDs = [{
				"ID": this._sTextObjectID,
				"ObjectType": constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT
			}];

			aTextObjectIDs = aTextObjectIDs.concat(aCActivityIDs);

			let oA2APrintCriteria = {
				IncludeDescription4Action: false,
				IncludeTasks4Action: false,
				IncludeComment4Indicator: false,
				IncludeDescription4IndicatorComment: false,
				IncludeRiskMap: false,
				IncludeRiskSSU: false,
				IncludeRiskBI: false,
				IncludeRiskTrm: false,
				IncludeRiskIssueRadar: false,
				IncludeOverview: false,
				IncludeAssuranceComplete: true
			};

			let mExportData = {
				date: Date.now(), // SO we can clean up if needed
				solutionID: constants.MIS_SOLUTIONS.A2A,
				periodID: this._sPeriodID,
				orgUnitID: this._sOrgUnitID,
				printCriteria: oA2APrintCriteria,
				textObjectIDs: aTextObjectIDs,
				riskSetting: 1
			};

			this.getModel("state").setProperty("/exports/data", mExportData);

			let sUrl = "solutionExport.html";
			window.open(sUrl, "_blank");
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter Redirect Methods
		// /////////////////////////////////////////////////////////////////////////////

		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Input Validation Methods
		// /////////////////////////////////////////////////////////////////////////////

		onAfterChangeStartDate: function(oEvent) {
			if (oEvent.getSource().getEdit().getDateValue()) {
				this.byId("idActivityDueDate").setMin(oEvent.getSource().getEdit().getDateValue());
				if (this.byId("idActivityDueDate").getValue() && (this.byId("idActivityDueDate").getValue() < oEvent.getSource().getEdit().getDateValue())) {
					this.getModel().setProperty("DueDate", null, this.getView().getBindingContext());
					this.byId("idActivityDueDate").setValue(null);
					MessageToast.show(this.getModel("i18n").getResourceBundle().getText(
						"misTextObjectDetailDueDateErrorMessage"));
				}
			}
		},

		onAfterChangeDueDate: function(oEvent) {
			const oContext = this.getView().getBindingContext();
			let oVal = oEvent.getSource().getEdit().getDateValue();
			if (oVal.getTime() < oContext.getProperty("StartDate").getTime()) {
				this.getModel().setProperty("DueDate", null, this.getView().getBindingContext());
				this.byId("idActivityDueDate").setValue(null);
				MessageToast.show(this.getModel("i18n").getResourceBundle().getText(
					"misTextObjectDetailDueDateErrorMessage"));
				return;
			}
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

				const bAllowPerspectiveSelection = false;
				const bAllowStrategicPillarSelection = true;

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
					targetSelectionTitle: sTargetSelectionTitle,
					allowPerspectiveSelection: bAllowPerspectiveSelection,
					allowStrategicPillarSelection: bAllowStrategicPillarSelection,
					solutionID: sMISSolutionID,
					periodID: sPeriodID,
					selectableSolutionIDs: [sMISSolutionID],
					checkAuthentication: bAuthenticationCheck,
					router: this.getRouter(),
					showFooterText: true //Show Risk Category Level 1 disclaimer text in footer in Copy dialog
				});

				this.getView().addDependent(oSelectorDialog);
				oSelectorDialog.open(function(mSelected) {

					this.getView().setBusy(true);
					if (mSelected.OrgID) {
						fnResolve({
							OrgID: mSelected.OrgID,
							SolutionID: mSelected.SolutionID,
							PerspectiveID: mSelected.PerspectiveID,
							StrategicPillarID: mSelected.StrategicPillarID
						});
					} else {
						fnReject();
					}
				}.bind(this));
			}.bind(this));
		},


		_changeDisplayFields: function(mData) {
			// TODO: data format will change
			this._changeField(this.byId("fieldCompany"), mData["Company"]);
			this._changeField(this.byId("fieldAssuranceProvider"), mData["AssuranceProvider"]);
			this._changeField(this.byId("fieldOrgUnit"), mData["OrgUnit"]);
			//this._changeField(this.byId("fieldOrgUnitReported"), mData["OrgUnitsReported"]);
			this._changeField(this.byId("fieldExtAssuranceProvider"), mData["ExtAssuranceProvider"]);
			this._changeActivityRating(this.byId("fieldAssuranceRating"), mData["ID"]);
			this._changeField(this.byId("fieldExeSummary"), mData["ExecutiveSummary"]);
			this._changeField(this.byId("fieldCAILearning"), mData["COALearning"]);

			this.bSegregationDutyCheck = !!mData.SegregationDutyCheck;
		},
		testChange: function(oEvent) {
			if (oEvent.getParameter("value")[0]) {
				const mData = oEvent.getParameter("value")[0];
				this._changeDisplayFields(mData);
			}
		},
		_changeField: function(oField, vDisplayID) {
			switch (parseInt(vDisplayID, 10)) {
				case 1: // Hidden
					oField.setValue("");
					oField.setVisible(false);
					oField.setMandatory(false);
					break;

				case 2: // Mandatory
					oField.setVisible(true);
					oField.setMandatory(true);
					break;

				case 3: // Default (optional)
				case 4: // Optional, but checked in the BE based on status
				default:
					oField.setVisible(true);
					oField.setMandatory(false);
					break;
			}
		},

		_changeActivityRating: function(oField, vDisplayID) {
			let activityTypeID = parseInt(vDisplayID, 10);
			if (activityTypeID === 17 || activityTypeID === 16 || activityTypeID === 5) {
				oField.setVisible(true);
			} else {
				oField.setVisible(false);
			}

		},

		_formatterUrlForFinding: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForFindingInMISSolution(sID, sMISSolutionID, sPeriodID);
		}
	});
});