sap.ui.define([
	"mis/common/controller/BaseController",
	"mis/common/models/TextObjectUtil",
	"mis/common/constants/constants",
	"sap/ui/model/json/JSONModel",
	"mis/common/models/ErrorHandler",
	"sap/ui/core/Item",
	"sap/ui/core/routing/History",
	"sap/m/MessageBox",
	"sap/base/Log",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/valuehelps/OrgUnitAndPerspectiveSelector",
	"mis/common/textObject/TextObjectViewModeFlags",
	"mis/common/textObject/TextObjectBindingHelper",
	"mis/common/popovers/Popovers",
	"mis/features/accessRestriction/AccessRestriction.controller",
	"mis/common/textObject/formatter",
	"mis/common/controls/helper/URLFormSubmit",
	"mis/common/textObject/RelatedObjectsUtil",
	"mis/common/table/ClipboardUtil",
	"mis/common/models/ODataHelper",
	"mis/common/textObject/formatter",
	"sap/ui/core/IconPool",
	"mis/common/routing/RoutingState"
], function(BaseController,
	TextObjectUtil,
	constants,
	JSONModel,
	ErrorHandler,
	CoreItem,
	History,
	MessageBox,
	Log,
	ValueHelps,
	OrgUnitAndPerspectiveSelector,
	TextObjectViewModeFlags,
	TextObjectBindingHelper,
	Popovers,
	AccessRestriction,
	textObjectsFormatter,
	URLFormSubmit,
	RelatedObjectsUtil,
	ClipboardUtil,
	ODataHelper,
	formatter,
	IconPool,
	RoutingState
) {
	"use strict";


	function whenRead(oModel, sPath, mOptions) {
		return new Promise(function(fnResolve, fnReject) {
			if (!mOptions) {
				mOptions = {};
			}
			mOptions.success = fnResolve;
			mOptions.error = fnReject;

			oModel.read(sPath, mOptions);
		});
	}

	/*
		   Controller that can be used to display, create, edit and delete text objects.
		   (see Action.controller and StrategicObjective.controller).
		   Can also be used to display the old versions of text objects
	*/
	let TextObjectDetailController = BaseController.extend("mis.common.controller.TextObjectDetailController", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_formatter: formatter,


		_sTextObjectID: undefined,

		_sMISSolutionID: undefined,

		_sPeriodID: undefined,

		_sOrgUnitID: undefined,

		//used when we display a special version of this action
		_sVersion: undefined,

		_sSubVersion: undefined,

		_oTextObjectUtil: null,

		_oTextObjectBindingHelper: null,

		//helper to handle setting the view mode flags inside the viewModel
		_oTextObjectViewModeFlags: null,

		//helper for popovers
		_oPopovers: null,

		//helper for value helps
		_oValueHelps: null,

		//instance of a jscon model used as view model
		_oViewModel: null,

		//function to close the surrounding dialog.
		//unly used when the controller is displayed in a dialog.
		_fnCloseDialog: null,

		_bIsInReadOnlyMode: false,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * create the textObjectUtil that is used to do the odata calls.
		 */
		constructor: function() {
			// call the base constructor
			BaseController.apply(this, arguments);

			this._oTextObjectUtil = new TextObjectUtil();
			this._oTextObjectViewModeFlags = new TextObjectViewModeFlags();
			this._oTextObjectBindingHelper = new TextObjectBindingHelper();
		},

		/**
		 * create the viewModel and set it to the view
		 */
		onInit: function() {
			if (BaseController.prototype.onInit) {
				BaseController.prototype.onInit.apply(this, arguments);
			}
			this.getView().addStyleClass("misDetailView");
			this.initialiseSAPFioriIcon();

			this._oViewModel = new JSONModel({
				sAttachmentsCount: "",
				sVersionsCount: "",
				sExternalLinksCount: "",
				sRelatedActionsCount: "",
				sRelatedRisksCount: "",
				sRelatedTrmRisksCount: "",
				sRelatedIndicatorsCount: "",
				sRelatedStrategicObjectivesCount: "",
				sRelatedActivitiesCount: "",
				sRelatedFindingsCount: "",
				sRelatedMeetingsCount: "",
				sTextObjectTypeName: this.getTextObjectTypeName(),
				sTextObjectSharedIndicatorText: this.getTextObjectSharedIndicatorText(),
				iMaxSubjectLength: this.getMaxSubjectLength(),
				sCurrentSolution: null,
				sMISSolution: null,
				bShowSecurityClassification: true,
				sDefaultRestriction: "Internal", // TODO: replace with i18n
				sDefaultRestrictionID: "0",
				bDefaultTitleVisible: false,
				bPRRiskAndPublished: false,
				bPublished: false,
				ActivityInfo: {
					"ActivityTypeText": ""
				}
			});
			this.setModel(this._oViewModel, "viewModel");




			this.getView().setBusyIndicatorDelay(0);

			if (sap.ui.Device.browser.msie) {
				//this is a fix for a very special problem that occurs only in IE11 (also see oninput method in InputBase)
				//edit a risk, change downside so that it is invalid, click save, open the errormessage popover, close the popovers
				//now the subject is empty because there is an input event fired by ie11 in case the input control contains a "accented character".
				//but the data is still in the binding and so we detect this situation and refresh the binding to bring the value back.
				let oInput = this.byId("textObjectSubjectInput");
				if (oInput) {
					oInput.addDelegate({
						oninput: function(oEvent) {
							if (document.activeElement === oEvent.target) {
								return;
							}
							let oBinding = oInput.getBinding("value");
							if (oBinding) {
								setTimeout(oBinding.refresh.bind(oBinding, true), 0);
							}
						}
					});
				}
			}

			this.getView().attachEvent("modelContextChange", function() {
				if (!this._modelFailAttached && this.getModel()) {
					this.getModel().attachEvent("requestFailed", this._onBindViewFailed.bind(this));
					this._modelFailAttached = true;
				}
			}.bind(this));
		},

		initialiseSAPFioriIcon: function() {
			var b = [];
			var c = {};
			var t = {
				fontFamily: "SAP-icons-TNT",
				fontURI: sap.ui.require.toUrl("sap/tnt/themes/base/fonts/")
			};
			//Registering to the icon pool
			IconPool.registerFont(t);
			b.push(IconPool.fontLoaded("SAP-icons-TNT"));
			c["SAP-icons-TNT"] = t;
		},

		/**
		 * in case this controller/view pair is displayed in a dialog
		 * the _fnCloseDialog function has to be destroyed
		 */
		onExit: function() {
			if (BaseController.prototype.onExit) {
				BaseController.prototype.onExit.apply(this, arguments);
			}

			this._fnCloseDialog = null;
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Overwriteable Methods
		// /////////////////////////////////////////////////////////////////////////////

		getTextObjectTypeName: function() {
			return "TODO overwrite me";
		},

		getTextObjectUrl: function() {
			return "TODO overwrite me";
		},

		getTextObjectSetName: function() {
			return "TODO overwrite me";
		},

		getTextObjectSharedIndicatorText: function() {
			return "TODO overwrite me";
		},

		getTextObjectReadOnlySubject: function() {
			return "TODO overwrite me";
		},

		getSubjectPrefix: function() {
			return "TODO overwrite me";
		},

		getMaxSubjectLength: function() {
			return 0; //0 = no limit
		},

		getPIVUrl: function() {
			// TODO: Check if we can get rid of this as it is only useful for Indicators
		},

		/*
		 * The path of the relation of this text object, so it can be linked
		 * directly when creating another object.
		 *
		 * Has to be overriden by child classes to define which relation should be used.
		 */
		getRelationNavigation: function() {
			return "TODO overwrite me";
		},

		refreshCounts: function(oModel, aRefreshCommands, sPath) {
			this._getTextObjectUtil().executeRefreshCommands(oModel, this._oViewModel, aRefreshCommands, sPath);
			if (this.needsFullRefresh()) {
				this.refreshTextObject(false);
			}
		},

		isValid: async function(mData) {
			Log.error("Validation not implemented for " + this.getMetadata().getName());
			return true;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Data and View Initialization
		// /////////////////////////////////////////////////////////////////////////////

		_updateMISSolution: function(sMISSolutionID) {
			this._sMISSolutionID = sMISSolutionID;
			this._oViewModel.setProperty("/sMISSolution", sMISSolutionID);

			this.onUpdateMISSolution(sMISSolutionID);

		},

		getMISSolutionID: function() {
			return this._sMISSolutionID;
		},

		/*
		 * Entry function
		 *
		 * the controller/view is displayed in a dialog and in create mode to create
		 * a new instance of a text object. configure the UI for create mode and
		 * bind the new context.
		 */
		shownCreateModeInDialog: function(sMISSolutionID, sOrgUnitID, sPeriodID, fnCloseDialog) {
			this._sOrgUnitID = sOrgUnitID;
			this._updateMISSolution(sMISSolutionID);
			this._sPeriodID = sPeriodID;
			if (fnCloseDialog) {
				// Special case: when a comment is copied, this is called again, but the old fnCloseDialog shall be kept
				this._fnCloseDialog = fnCloseDialog;
			}
			this._oViewModel.setProperty("/sCurrentSolution", this._sMISSolutionID);

			this._enableSupportedFunctions();
			this._switchToNewMode(true); //create mode in dialog
			this._bindViewToNewTextObjectContext(sMISSolutionID, sOrgUnitID, sPeriodID);

			this.onSwitchedToCreateMode(this.getTextObjectType());

		},

		/*
		 * Entry function
		 *
		 * the controller/view is displayed in a dialog and in create mode to create
		 * a new instance of a text object and add a relation. configure the UI for create mode and
		 * bind the new context.
		 */
		shownCreateModeInDialogWithRelation: async function(fnCloseDialog, mOptions) {
			this._sOrgUnitID = mOptions.orgUnitID;
			this._updateMISSolution(mOptions.solutionID);
			this._sPeriodID = mOptions.periodID;
			this._fnCloseDialog = fnCloseDialog;
			let oTest = {
				"FunctionAreas": mOptions.defaultFA,
				"RiskCategories": mOptions.defaultRC
			};
			this._oViewModel.setProperty("/sCurrentSolution", this._sMISSolutionID);
			if (mOptions.defaultFA) {
				this._oViewModel.setProperty("/FunctionAreas", mOptions.defaultFA);
			}
			if (mOptions.defaultRC) {
				this._oViewModel.setProperty("/RiskCategories", mOptions.defaultRC);
			}
			if (mOptions.defaultAccess) {
				this._oViewModel.setProperty("/sDefaultRestriction", mOptions.defaultAccess);
			}
			if (mOptions.defaultAccessTitle) {
				this._oViewModel.setProperty("/bDefaultTitleVisible", mOptions.defaultAccessTitle);
			}
			if (mOptions.defaultActivityType) {
				this._oViewModel.setProperty("/ActivityInfo/ActivityTypeText", mOptions.defaultActivityType);
			}
			this._enableSupportedFunctions();
			this._switchToNewMode(true); //create mode in dialog
			await this._bindViewToNewTextObjectContext(this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID);

			this._addRelationToNewTextObjectContext(mOptions);

		},

		/*
		 * Entry function
		 *
		 * the controller/view is displayed in a dialog and in display mode to display a text object.
		 * configure the UI for display mode and
		 * bind the view to the odata service.
		 */
		shownInDialog: function(sMISSolutionID, sTextObjectID, sPeriodID, fnCloseDialog) {
			this._sTextObjectID = sTextObjectID;
			this._updateMISSolution(sMISSolutionID);
			this._sPeriodID = sPeriodID;
			this._fnCloseDialog = fnCloseDialog;
			this._oViewModel.setProperty("/sCurrentSolution", this._sMISSolutionID);

			this._enableSupportedFunctions();
			this._switchToDisplayMode(true); //display mode in dialog
			this._bindViewToTextObject(this._sMISSolutionID, this._sTextObjectID, this._sPeriodID);
		},

		/**
		 * Entry function
		 *
		 * the controller/view is displayed in a dialog and in display mode to display a version of a text object.
		 * configure the UI for display mode and
		 * bind the view to the odata service.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the action
		 * @param  {string} sVersion  number of the version
		 * @param  {string} sPeriodID  id of period. needed to display the breadcrumb for this period
		 * @param  {function} fnCloseDialog  function to call when the dialog closes
		 * @param  {string} sSubVersion number of the sub version to display (the parameter is optional and defaults to 0)
		 */
		shownVersionInDialog: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID, fnCloseDialog, sSubVersion) {
			this._sTextObjectID = sTextObjectID;
			this._updateMISSolution(sMISSolutionID);
			this._sVersion = sVersion;
			this._sSubVersion = sSubVersion || "0";
			this._fnCloseDialog = fnCloseDialog;
			this._sPeriodID = sPeriodID;
			this._oViewModel.setProperty("/sCurrentSolution", this._sMISSolutionID);
			this._oViewModel.setProperty("/bHideEditEndDateHeaderButton", true);

			this._enableSupportedFunctions();
			this._switchToVersionDialogMode(); //display mode for version in dialog
			this._bindViewToVersion(this.getModel(), sMISSolutionID, sPeriodID);
		},

		/**
		 * Entry function
		 *
		 * Get called when the router wants to display the details of an action in display mode
		 * Bind the view to the given action
		 * @param  {object} oEvent event params
		 */
		_onNavigatedToTextObject: function(oEvent) {
			let mParams = oEvent.getParameters();
			this._sTextObjectID = mParams.ID;
			this._updateMISSolution(mParams.solutionID);
			this._sPeriodID = mParams.periodID;
			this._oViewModel.setProperty("/sCurrentSolution", this._sMISSolutionID);

			this._enableSupportedFunctions();
			this._switchToDisplayMode(false); //display mode inline
			this._bindViewToTextObject(this._sMISSolutionID, this._sTextObjectID, this._sPeriodID);
		},

		/**
		 * Entry function
		 *
		 * Get called when the router wants to create a new action
		 * @param  {object} oEvent event params
		 */
		_onNavigatedToNewTextObject: function(oEvent) {
			let oRouter = this.getRouter();
			this._sOrgUnitID = oEvent.getParameters().orgUnitID;
			this._updateMISSolution(oEvent.getParameters().solutionID);
			this._sPeriodID = oEvent.getParameters().periodID;
			oRouter.setNavigationData(this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID);
			this._oViewModel.setProperty("/sCurrentSolution", this._sMISSolutionID);

			this._enableSupportedFunctions();
			this._switchToNewMode(false); //create mode inline
			this._bindViewToNewTextObjectContext(this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID);
		},

		onSwitchedToCreateMode: function(sObjectType) {
			let oRulesModel = this.getModel("rules");

			let mDefaultRestrictions = oRulesModel.getProperty("/AccessRestrictionRules/" + sObjectType);
			this._oViewModel.setProperty("/sDefaultRestrictionID", mDefaultRestrictions.DefaultRestriction);
			this._oViewModel.setProperty("/sDefaultRestriction", this._restrictionLevelToText(mDefaultRestrictions
				.DefaultRestriction));
			this._oViewModel.setProperty("/bDefaultTitleVisible", mDefaultRestrictions.DefaultTitleVisible);
		},


		_checkTextObjectPeriodAvailability: function(sMISSolutionID, sTextObjectID, sPeriodID, fnCallback) {
			let sTextObjectType = this.getTextObjectType();
			let oODataModel = this.getModel();

			this._setViewBusy(true);
			oODataModel.callFunction("/PeriodProposal", {
				urlParameters: {
					ObjectType: sTextObjectType,
					MISSolutionID: sMISSolutionID,
					PeriodID: sPeriodID,
					ID: sTextObjectID
				},
				success: function(oData) {
					this._setViewBusy(false);
					fnCallback(oData.PeriodProposal.PeriodID);
				}.bind(this),
				error: function() {
					this._setViewBusy(false);
					fnCallback(sPeriodID);
				}.bind(this)
			});
		},

		getTextObjectType: function() {
			Log.error("DANGER DANGER detail controller did not overwrite getTextObjectType");
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// view events that can be overwritten
		// /////////////////////////////////////////////////////////////////////////////

		onBeforeHide: function(oEvt) {
			// Remove Messages for forms that will not be shown anymore from the message list
			this._removeErrorMessages(this.getEditContext());

			if (BaseController.prototype.onBeforeHide) {
				BaseController.prototype.onBeforeHide.apply(this, arguments);
			}
		},

		/*
		 * event handler for view event. hooked and called from base controller.
		 * remove bindings so the view is clean the next time it is shown.
		 */
		onAfterHide: function(oEvt) {
			if (BaseController.prototype.onAfterHide) {
				BaseController.prototype.onAfterHide.apply(this, arguments);
			}

			this._unbindAndCleanup();
		},

		/**
		 * event handler for view event. hooked and called from base controller. Override this method in the inherited controller if you want to handle
		 * this view event.
		 * @param {object} oEvt the view event
		 */
		onBeforeShow: function(oEvt) {
			if (BaseController.prototype.onBeforeShow) {
				BaseController.prototype.onBeforeShow.apply(this, arguments);
			}
		},

		/**
		 * event handler for view event. hooked and called from base controller. Override this method in the inherited controller if you want to handle
		 * this view event.
		 * @param {object} oEvt the view event
		 */
		onAfterShow: function(oEvt) {
			if (BaseController.prototype.onAfterShow) {
				BaseController.prototype.onAfterShow.apply(this, arguments);
			}

			let oTextObjectRules = this.getOwnerComponent().getModel("textObjectRules");
			oTextObjectRules.refresh();

		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Popover Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * Create an instance of the Attachments popover, configure the binding and display the popover.
		 * @param  {object} oEvent Event param. Used to get a ref to the calling button.
		 */
		onShowAttachmentsPopover: function(oEvent) {
			let oButton = oEvent.getSource();
			let sTextObjectPath = oButton.getBindingContext().getPath();
			let sPath = sTextObjectPath + "/Attachments";
			let sServiceUrl = this.getOwnerComponent().getServicePathFromManifest();
			let sUploadUrl = sServiceUrl + sPath;
			let oSettingsModel = this.getOwnerComponent().getModel("settings");
			let iMaxFilesizeMB = oSettingsModel.getProperty("/MaxFilesizeMB");

			this._getPopovers().showAttachments(oButton, sPath, this._isEditAllowed(), this._isAuthEdit(), sUploadUrl,
				iMaxFilesizeMB,
				function onAfterCountChange() {
					let aRefreshCommands = [this._getTextObjectUtil().getCountCommand("Attachments")];
					this.refreshCounts(this.getModel(), aRefreshCommands, sTextObjectPath);
					setTimeout(() => {
						oButton.getBinding("text").refresh(true);
					}, 0);
				}.bind(this)
			);
		},

		/**
		 * Create an instance of the Versions popover, configure the binding and display the popover.
		 * @param  {object} oEvent Event param. Used to get a ref to the calling button.
		 */
		onShowVersions: function(oEvent) {
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			this._getPopovers().showVersions(oButton, sPath + "/Versions",
				function onVersionSelected(oActionVersion) {
					//versions are always displayed in the textObjectDetail dialog
					this.showVersionDialog(oActionVersion.MISSolutionID, oActionVersion.ID, oActionVersion.Version,
						this._sPeriodID, oActionVersion.SubVersion);
				}.bind(this)
			);
		},

		/**
		 * Create an instance of the Link popover, configure the binding and display the popover.
		 * @param  {object} oEvent Event param. Used to get a ref to the calling button.
		 */
		onShowExternalLinks: function(oEvent) {
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			this._getPopovers().showExternalLinks(oButton, sPath + "/Links", this._isEditAllowed(), this._isAuthEdit(),
				function onAfterCountChange() {
					let aRefreshCommands = [this._getTextObjectUtil().getCountCommand("Links")];
					this.refreshCounts(this.getModel(), aRefreshCommands, sPath);
				}.bind(this)
			);
		},

		/**
		 * Open the New Related Action Dialog
		 * @param  {object} oTextObject TextObject Binding Context
		 * @param  {object} sPath Binding Path - Necessary for refreshing the list after creating
		 */
		newRelatedActionDialog: async function(oTextObject, sPath) {
			const aRefreshCommands = [this._getTextObjectUtil().getCountCommand(constants.TEXT_OBJECT_TYPES.ACTION)];

			if (this.supportsOrgUnitSelectOnNewRelatedActions()) {
				this._getValueHelps().selectOrgUnit(
					this.getView(),
					this.getOwnerComponent().getContentDensityClass(),
					oTextObject.MISSolutionID,
					oTextObject.OrgID,
					oTextObject.PeriodID,
					false,
					async function onOrgUnitSelected(oController, oSelectedOrgUnit) {
							oController.closeDialog();

							await this.getOwnerComponent().getTextObjectDialogHelper().createActionWithRelation(
								oTextObject, this.getRelationNavigation(sPath), oSelectedOrgUnit
							);
							this.refreshCounts(this.getModel(), aRefreshCommands, sPath);
							this.onCheckNoRelatedActionNotification(this.getView(), sPath);
						}.bind(this),
						/* sAuthFieldToCheckInOrgUnit: */
						"AuthEditActions"
				);
			} else {
				await this.getOwnerComponent().getTextObjectDialogHelper().createActionWithRelation(oTextObject,
					this.getRelationNavigation(sPath)
				);
				this.refreshCounts(this.getModel(), aRefreshCommands, sPath);
				this.onCheckNoRelatedActionNotification(this.getView(), sPath);
			}
		},

		/**
		 * Open the Add Related Action Dialog
		 * @param  {object} oTextObject TextObject Binding Context
		 * @param  {object} oModel ODataModel
		 * @param  {object} sPath Binding Path - Necessary for refreshing the list after adding
		 */
		addRelatedActionDialog: function(oTextObject, oModel, sPath) {
			let sOrgUnitID = this._getOrgUnitIDByTextObject(oTextObject);
			this._getValueHelps().selectTextObject(this.getView(), oTextObject, this.getOwnerComponent()
				.getContentDensityClass(),
				oTextObject.MISSolutionID,
				sOrgUnitID, oTextObject.PeriodID, false, this.getLinkingOrigin(), constants.TEXT_OBJECT_TYPES.ACTION,
				function onObjectSelected(mSelectedObjects) {
					RelatedObjectsUtil.createRelations(oModel, sPath, mSelectedObjects, function() {
						let aRefreshCommands = [this._getTextObjectUtil()
							.getCountCommand(constants.TEXT_OBJECT_TYPES.ACTION)
						];
						this.refreshCounts(oModel, aRefreshCommands, sPath);
						this.onCheckNoRelatedActionNotification(this.getView(), sPath);
						this.getView().byId("relatedActionsTable").getBinding("items").refresh(true);
					}.bind(this));
				}.bind(this)
			);
		},

		/**
		 * Shows the related actions as popover.
		 * @param  {object} oEvent Event param.
		 */
		onShowRelatedActions: function(oEvent) {
			let oButton = oEvent.getSource();
			let oModel = this.getModel();
			let oContext = oButton.getBindingContext();
			let oTextObject = oContext.getObject();
			let sPath = oContext.getPath();
			this._getPopovers().showRelatedActions(oButton, sPath + "/RelatedActions", this._isEditAllowed(), this
				._isAuthEdit() && this.supportsAddingRelatedActions(),
				function onNewPressed() {
					this.newRelatedActionDialog(oTextObject, sPath);
				}.bind(this),
				function onAddPressed() {
					this.addRelatedActionDialog(oTextObject, oModel, sPath);
				}.bind(this),
				function onAfterCountChange() {
					let aRefreshCommands = [this._getTextObjectUtil().getCountCommand(constants.TEXT_OBJECT_TYPES.ACTION)];
					this.refreshCounts(oModel, aRefreshCommands, sPath);
					setTimeout(() => {
						oButton.getBinding("text").refresh(true);
					}, 0);
				}.bind(this)
			);
			//adding below property in state model is to check for any changes done during editing in chartview
			this.getModel("state").setProperty("/A2AChartSaveCheck", true);
		},

		onShowRelatedRisks: function(oEvent) {
			this._showRelatedRisks(oEvent, false);
		},

		onNewRelatedAction: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const oTextObject = oContext.getObject();
			const sPath = oContext.getPath();
			this.newRelatedActionDialog(oTextObject, sPath);
		},

		onAddRelatedAction: function(oEvent) {
			const oButton = oEvent.getSource();
			const oModel = this.getModel();
			const oContext = oButton.getBindingContext();
			const oTextObject = oContext.getObject();
			const sPath = oContext.getPath();
			this.addRelatedActionDialog(oTextObject, oModel, sPath);
		},

		onCheckNoRelatedActionNotification: function(oView, sPath) {
			if (oView.sViewName === "mis.features.assurance.FindingDetail") {
				var that = this;
				this.getModel().read(sPath + "/NotificationProperties/IsWithoutAction", {
					success: function(sBool) {
						that.byId("onNotificationNoRelatedActions").setVisible(sBool.IsWithoutAction);
					},
					error: function(oError) {
						//TODO do we need errror handling for this?
					}
				});
			}
		},

		/**
		 * Shows the related risks as popover.
		 * @param  {object} oEvent Event param.
		 * @param {boolean} bShowCharts shall charts be shown
		 */
		_showRelatedRisks: function(oEvent, bShowCharts) {
			let oButton = oEvent.getSource();
			let oContext = oButton.getBindingContext();
			let oTextObject = oContext.getObject();
			let sPath = oContext.getPath();
			let sObjectType = oContext.getProperty("__metadata/type");
			// let showTaskRisks = sObjectType.indexOf("MAIN_SRV.RiskTrm") > -1 ? true : false;


			// On iPad the popover stays open for some reason if the related icon is tapped
			if (this._oRelatedRiskPopoverController) {
				this._oRelatedRiskPopoverController.close();
			}

			this._oRelatedRiskPopoverController = this._getPopovers().showRelatedRisks({
				MISSolutionID: oTextObject.MISSolutionID,
				control: oButton,
				// Paths:
				risksPath: sPath + "/RelatedRisks",
				riskIssuesPath: sPath + "/RelatedRiskIssues",
				chartsPath: sPath + "/Charts",
				taskRisksPath: sPath + "/RelatedRiskTrm",
				// Flags:
				editAllowed: this._isEditAllowed(),
				authEdit: this._isAuthEdit(),
				showCharts: bShowCharts, // chart linking or not,
				showTaskRisks: oTextObject.MISSolutionID === constants.MIS_SOLUTIONS.A2A ? true : false, // TRM linking or not
				// Callbacks:
				onAddPressed: function onAddPressed(sType) {
					let sOrgUnitID = this._getOrgUnitIDByTextObject(oTextObject);


					//risks can be linked between A2A and PR, check if pr is even allowed for the user to select
					let aSelectableMISSolutionIDs = [this._sMISSolutionID];
					let oSettingsModel = this.getOwnerComponent().getModel("userContext");

					if (
						oSettingsModel.getProperty("/CanUsePR") &&
						sObjectType.indexOf("MAIN_SRV.Risk") > -1 &&
						sType === constants.TEXT_OBJECT_TYPES.RISK
					) {
						aSelectableMISSolutionIDs = [
							constants.MIS_SOLUTIONS.A2A,
							constants.MIS_SOLUTIONS.PR
						];
					}

					let aCharts;
					if (sObjectType.indexOf("MAIN_SRV.MeetingTopic") > -1) {
						aCharts = ODataHelper.odata2json(oContext.getModel(), [], oTextObject
							.Charts);
					}

					let aTRMs = ODataHelper.odata2json(oContext.getModel(), [], oTextObject.RelatedRiskTrm);
					this._getValueHelps().selectTextObjectMultiMisSolution(
						this.getView(), oTextObject, this.getOwnerComponent()
						.getContentDensityClass(),
						oTextObject.MISSolutionID, sOrgUnitID, oTextObject.PeriodID, false,
						this.getLinkingOrigin(), sType,
						aSelectableMISSolutionIDs,
						function onObjectSelected(mSelectedObjects) {
							RelatedObjectsUtil.createRelations(oContext.getModel(), sPath,
								mSelectedObjects,
								function() {
									let aRefreshCommands = [
										this._getTextObjectUtil()
										.getCountCommand(constants.TEXT_OBJECT_TYPES.RISK)
									];
									if (oTextObject.MISSolutionID === constants
										.MIS_SOLUTIONS.A2A) {
										aRefreshCommands.push(this._getTextObjectUtil()
											.getCountCommand(constants.TEXT_OBJECT_TYPES.RISKISSUE));

										aRefreshCommands.push(this._getTextObjectUtil()
											.getCountCommand(constants.TEXT_OBJECT_TYPES.TRMRISK));
									}
									this.refreshCounts(this.getModel(), aRefreshCommands,
										sPath);
								}.bind(this));
						}.bind(this),
						aTRMs,
						aCharts
					);
				}.bind(this),
				onAfterCountChange: function onAfterCountChange() {
					let aRefreshCommands = [
						this._getTextObjectUtil().getCountCommand(constants.TEXT_OBJECT_TYPES.RISK)
					];
					if (oTextObject.MISSolutionID === constants.MIS_SOLUTIONS.A2A) {
						aRefreshCommands.push(this._getTextObjectUtil()
							.getCountCommand(constants.TEXT_OBJECT_TYPES.RISKISSUE));
					}
					aRefreshCommands.push(this._getTextObjectUtil()
						.getCountCommand(constants.TEXT_OBJECT_TYPES.TRMRISK));
					this.refreshCounts(this.getModel(), aRefreshCommands, sPath);
					setTimeout(() => {
						oButton.getBinding("text").refresh(true);
					}, 0);
				}.bind(this),
				onAfterPopoverClose: undefined
			});
		},

		/**
		 * Shows the related risks as popover.
		 * @param  {object} oEvent Event param.
		 */
		showRelatedPublished: function(oEvent) {
			let oButton = oEvent.getSource();
			let oContext = oButton.getBindingContext();
			let sPath = oContext.getPath();

			this._getPopovers().showRelatedPublishedRisks(
				oButton,
				sPath + "/RelatedPublishedRisks",
				this._sMISSolutionID,
				this._isEditAllowed(),
				this._isAuthEdit()
			);
		},

		/**
		 * Shows the related indicators as popover.
		 * @param  {object} oEvent Event param.
		 */
		onShowRelatedIndicators: function(oEvent) {
			let oButton = oEvent.getSource();
			let oContext = oButton.getBindingContext();
			let oTextObject = oContext.getObject();
			let sPeriodID = oTextObject.PeriodID;
			let sPath = oContext.getPath();
			this._getPopovers().showRelatedIndicators(oButton, sPeriodID, sPath + "/RelatedIndicators", this
				._isEditAllowed(), this._isAuthEdit(),
				function onAddPressed() {
					let sOrgUnitID = this._getOrgUnitIDByTextObject(oTextObject);
					this._getValueHelps().selectTextObject(this.getView(), oTextObject, this
						.getOwnerComponent()
						.getContentDensityClass(),
						oTextObject.MISSolutionID,
						sOrgUnitID, oTextObject.PeriodID, false, this.getLinkingOrigin(), constants.TEXT_OBJECT_TYPES
						.INDICATOR,
						function onObjectSelected(mSelectedObjects) {
							RelatedObjectsUtil.createRelations(oContext.getModel(), sPath,
								mSelectedObjects,
								function() {
									let aRefreshCommands = [this._getTextObjectUtil()
										.getCountCommand(constants.TEXT_OBJECT_TYPES.INDICATOR)
									];
									this.refreshCounts(this.getModel(), aRefreshCommands,
										sPath);
								}.bind(this));
						}.bind(this)
					);
				}.bind(this),
				function onAfterCountChange() {
					let aRefreshCommands = [this._getTextObjectUtil()
						.getCountCommand(constants.TEXT_OBJECT_TYPES.INDICATOR)
					];
					this.refreshCounts(this.getModel(), aRefreshCommands, sPath);
					setTimeout(() => {
						oButton.getBinding("text").refresh(true);
					}, 0);
				}.bind(this)
			);
		},

		_getRelationID: function(oTextObject) {
			//Always use Indicator Variant ID for relations to Period Indicator Variants
			if (oTextObject.__metadata.type.indexOf(".IndicatorPeriodVariant") > -1) {
				return oTextObject.IndVarID;
			}
			return oTextObject.ID;
		},

		_createRelation: function(sRelationPath, sTextObjectID, fnSuccessCallback) {
			let oLinkData = {
				"ObjIDTo": sTextObjectID
			};
			this.getModel().create(sRelationPath, oLinkData, {
				success: function() {
					if (fnSuccessCallback && typeof(fnSuccessCallback) === "function") {
						fnSuccessCallback();
					}
				}
			});
		},

		onCreateRelated: function(sType, vAuthorityCheck) {
			const oTextObjectDialogHelper = this.getOwnerComponent().getTextObjectDialogHelper();
			const oContext = this.getView().getBindingContext();
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			let oModel = this.getModel();

			if (sType === constants.TEXT_OBJECT_TYPES.FINDING) {
				let aProcessArea = [],
					aFunctionArea = [],
					aRiskCat = [];
				for (let i in oModel.getProperty(sPath + "/RiskCategories")) {
					aRiskCat.push(oModel.getProperty("/" + oModel.getProperty(sPath + "/RiskCategories")[i]));
				}
				// for (let j in oModel.getProperty(sPath + "/ProcessAreas")) {
				// 	aProcessArea.push(oModel.getProperty("/" + oModel.getProperty(sPath + "/ProcessAreas")[j]));
				// }
				for (let j in oModel.getProperty(sPath + "/FunctionAreas")) {
					aFunctionArea.push(oModel.getProperty("/" + oModel.getProperty(sPath + "/FunctionAreas")[j]));
				}
				//this._oViewModel.setProperty("/AssurancePA", aProcessArea);
				this._oViewModel.setProperty("/AssuranceFA", aFunctionArea);
				this._oViewModel.setProperty("/AssuranceRC", aRiskCat);
				this._oViewModel.setProperty("/AssuranceActivityType", oModel.getProperty(sPath + "/ActivityType/Text"));

				if (oModel.getProperty(sPath + "/ActivityType/Text").includes("CAI")) {
					this._oViewModel.setProperty("/AssuranceAccess", "Restricted Level 1");
					this._oViewModel.setProperty("/AssuranceAccessTitle", true);
				} else {
					this._oViewModel.setProperty("/AssuranceAccess", this.getModel("viewModel").getProperty("/sDefaultRestriction"));
					this._oViewModel.setProperty("/AssuranceAccessTitle", false);
				}
			}

			if (sType === constants.TEXT_OBJECT_TYPES.ACTION) {
				if (oModel.getProperty(sPath + "/ActivityType/Text").includes("CAI")) {
					this._oViewModel.setProperty("/AssuranceAccess", oModel.getProperty(sPath + "/SecurityClassification"));
					this._oViewModel.setProperty("/AssuranceAccessTitle", true);
				} else {
					this._oViewModel.setProperty("/AssuranceAccess", this.getModel("viewModel").getProperty("/sDefaultRestriction"));
					this._oViewModel.setProperty("/AssuranceAccessTitle", false);
				}
			}

			const fnOrgSelected = async (oController, mSelectedOrgUnit) => {
				oController.closeDialog();
				await oTextObjectDialogHelper.createRelatedTextobject(sType, {
					solutionID: mSelectedOrgUnit.MISSolutionID || mTextObject.MISSolutionID,
					periodID: mSelectedOrgUnit.PeriodID || mTextObject.PeriodID,
					orgUnitID: mSelectedOrgUnit.OrgID || mTextObject.OrgID,
					relation: {
						object: mTextObject,
						path: this.getRelationNavigation()
					},
					//defaultPA: this._oViewModel.getProperty("/AssurancePA"),
					defaultFA: this._oViewModel.getProperty("/AssuranceFA"),
					defaultRC: this._oViewModel.getProperty("/AssuranceRC"),
					defaultAccess: this._oViewModel.getProperty("/AssuranceAccess"),
					defaultAccessTitle: this._oViewModel.getProperty("/AssuranceAccessTitle"),
					defaultActivityType: this._oViewModel.getProperty("/AssuranceActivityType")
				});
				this.refreshCounts(this.getModel(), [this._getTextObjectUtil().getCountCommand(sType)], sPath);
			};

			this._getValueHelps().selectOrgUnit(
				this.getView(),
				this.getOwnerComponent().getContentDensityClass(),
				mTextObject.MISSolutionID,
				mTextObject.OrgID,
				mTextObject.PeriodID,
				false,
				fnOrgSelected,
				typeof vAuthorityCheck === "string" ? vAuthorityCheck : !!vAuthorityCheck
			);
		},

		onAddRelated: function(sType, sOriginArea, oContext) {
			const sPath = oContext.getPath();
			const mTextObject = oContext.getObject();

			const fnRefresh = this.refreshCounts.bind(
				this, this.getModel(), [this._getTextObjectUtil().getCountCommand(sType)], sPath
			);

			const fnOnObjectSelected = (mSelectedObjects) => {
				RelatedObjectsUtil.createRelations(oContext.getModel(), sPath, mSelectedObjects, fnRefresh);
			};

			this._getValueHelps().selectTextObject(
				this.getView(),
				mTextObject,
				this.getOwnerComponent().getContentDensityClass(),
				mTextObject.MISSolutionID,
				mTextObject.OrgID,
				mTextObject.PeriodID,
				false,
				sOriginArea,
				sType,
				fnOnObjectSelected
			);
		},

		/**
		 * Shows a related objects popover for multiple object types
		 * @param {string} sType - The type of Object being related
		 * @param {map} [mOptions] - Additional information
		 * @param {map} [mOptions.source] - The event source (defaults to the current detail view)
		 * @param {map} [mOptions.authEdit] - Whether to show the Add/Create/Remove buttons (defaults to the textobject changeproperty)
		 * @param {map} [mOptions.canEdit] - Whether to enable the Add/Create/Remove buttons (defaults to the textobject changeproperty)
		 * @param {map} [mOptions.canAddRelated] - Flag to control Add button enable property
		 * @param {map} [mOptions.canCreateRelated] - Flag to control Create button enable property
		 * @param {map} [mOptions.canRemoveRelated] - Flag to control Remove button enable property
		 * @param {map} [mOptions.showAddRelated] - Flag to control Add button visible property
		 * @param {map} [mOptions.showCreateRelated] - Flag to control Create button visible property
		 * @param {map} [mOptions.showRemoveRelated] - Flag to control Remove button visible property
		 * @param {map} [mOptions.textObjectTypes] - Text Object Types shown in the popover
		 */
		onShowRelatedMultiple: function(sType, mOptions) {
			mOptions = Object.assign({
				source: this.getView(),
				authEdit: this._isAuthEdit(),
				canEdit: this._isEditAllowed(),
				textObjectTypes: [],
				canAddRelated: true,
				canCreateRelated: true,
				canRemoveRelated: true,
				showAddRelated: true,
				showCreateRelated: true,
				showRemoveRelated: true
			}, mOptions);

			const oContext = mOptions.source.getBindingContext();
			const sContextPath = oContext.getPath();
			const mTextObject = oContext.getObject();
			const sPeriodID = mTextObject.PeriodID;
			const sMISSolutionID = mTextObject.MISSolutionID;
			const sOrgUnitID = mTextObject.OrgID;

			const sClass = this.getOwnerComponent().getContentDensityClass();

			const aCountCommands = mOptions.textObjectTypes.map(t => this._getTextObjectUtil().getCountCommand(t));
			const fnRefresh = function() {
				this.refreshCounts(this.getModel(), aCountCommands, sContextPath);
				setTimeout(() => {
					mOptions.source.getBinding("text").refresh(true);
				}, 0);
			}.bind(this);

			const fnOnObjectSelected = (mSelectedObjects) => {
				RelatedObjectsUtil.createRelations(oContext.getModel(), sContextPath, mSelectedObjects, fnRefresh);
			};

			const fnOnAddPressed = (sSelectedType) => {
				let aRelatedTypes;
				if (sType === constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT) {
					aRelatedTypes = ODataHelper.odata2json(oContext.getModel(), [], mTextObject.AssuranceLists);
				}
				this._getValueHelps().selectTextObjectMultiMisSolution(
					this.getView(),
					mTextObject,
					sClass,
					sMISSolutionID,
					sOrgUnitID,
					sPeriodID,
					false,
					this.getLinkingOrigin(),
					sSelectedType,
					[sMISSolutionID],
					fnOnObjectSelected,
					aRelatedTypes
				);
			};

			this._getPopovers().showRelated(sType, {
				path: sContextPath,
				periodID: sPeriodID,
				source: mOptions.source,
				canEdit: mOptions.canEdit,
				authEdit: mOptions.authEdit,
				canAddRelated: mOptions.canAddRelated,
				canCreateRelated: mOptions.canCreateRelated,
				canRemoveRelated: mOptions.canRemoveRelated,
				showAddRelated: mOptions.showAddRelated,
				showCreateRelated: mOptions.showCreateRelated,
				showRemoveRelated: mOptions.showRemoveRelated,
				origin: this.getLinkingOrigin(),
				onAddPressed: fnOnAddPressed.bind(this),
				onAfterChange: fnRefresh,
				onAfterClose: fnRefresh
			});
		},

		/**
		 * Shows a related objects popover for the given object type
		 *
		 * @param {string} sType - The type of Object being related
		 * @param {map} [mOptions] - Additional information
		 * @param {map} [mOptions.source] - The event source (defaults to the current detail view)
		 * @param {map} [mOptions.authEdit] - Whether to show the Add/Create/Remove buttons (defaults to the textobject changeproperty)
		 * @param {map} [mOptions.canEdit] - Whether to enable the Add/Create/Remove buttons (defaults to the textobject changeproperty)
		 * @param {map} [mOptions.canAddRelated] - Flag to control Add button enable property
		 * @param {map} [mOptions.canCreateRelated] - Flag to control Create button enable property
		 * @param {map} [mOptions.canRemoveRelated] - Flag to control Remove button enable property
		 * @param {map} [mOptions.showAddRelated] - Flag to control Add button visible property
		 * @param {map} [mOptions.showCreateRelated] - Flag to control Create button visible property
		 * @param {map} [mOptions.showRemoveRelated] - Flag to control Remove button visible property
		 * @param {map} [mOptions.showRemoveRelated] - Flag to set 'Remove (x)' button as not visible
		 * @param {bool|string} [mOptions.authorityCheck] - Whether to check the target org unit on create. If true, checks if OrgUnit can be accesses, if string checks for given ChangeProperty
		 * @param {map} [mOptions.context] - Binding Context from which the path and text object will be extracted (defaults to view)
		 */
		onShowRelated: function(sType, mOptions) {
			mOptions = Object.assign({
				source: this.getView(),
				authEdit: this._isAuthEdit(),
				canEdit: this._isEditAllowed(),
				canAddRelated: true,
				canCreateRelated: true,
				canRemoveRelated: true,
				showAddRelated: true,
				showCreateRelated: true,
				showRemoveRelated: true,
				context: this.getView().getBindingContext()
			}, mOptions);

			const sContextPath = mOptions.context.getPath();
			const mTextObject = mOptions.context.getObject();

			const fnRefresh = function() {
				this.refreshCounts(this.getModel(), [this._getTextObjectUtil().getCountCommand(sType)], sContextPath);
				setTimeout(() => {
					mOptions.source.getBinding("text").refresh(true);
				}, 0);
			}.bind(this);

			// New only supported for actions on action and findings on activities
			const fnOnNewPressed = this.onCreateRelated.bind(this, sType, mOptions.authorityCheck);

			const fnOnAddPressed = this.onAddRelated.bind(this, sType, this.getLinkingOrigin(), mOptions.context);

			this._getPopovers().showRelated(sType, {
				path: sContextPath,
				periodID: mTextObject.PeriodID,
				source: mOptions.source,
				canEdit: mOptions.canEdit,
				authEdit: mOptions.authEdit,
				canCreateRelated: mOptions.canCreateRelated,
				canAddRelated: mOptions.canAddRelated,
				canRemoveRelated: mOptions.canRemoveRelated,
				showCreateRelated: mOptions.showCreateRelated,
				showAddRelated: mOptions.showAddRelated,
				showRemoveRelated: mOptions.showRemoveRelated,
				origin: this.getLinkingOrigin(),
				onAddPressed: fnOnAddPressed,
				onNewPressed: fnOnNewPressed,
				onAfterChange: fnRefresh,
				onAfterClose: fnRefresh
			});

		},

		onShowRelatedActivities: function(oEvent) {
			return this.onShowRelated(constants.TEXT_OBJECT_TYPES.ACTIVITY, {
				source: oEvent.getSource()
			});
		},

		onShowRelatedFindings: function(oEvent) {
			this._onShowRelatedFindings(oEvent, {});
		},

		onShowRelatedMeetings: function(oEvent) {
			return this.onShowRelated(constants.TEXT_OBJECT_TYPES.MEETING, {
				source: oEvent.getSource()
			});
		},

		_onShowRelatedFindings: function(oEvent, mOptions) {
			const mTextObject = oEvent.getSource().getBindingContext().getObject();
			mOptions = Object.assign({
				source: oEvent.getSource(),
				canCreateRelated: mTextObject.ChangeProperties.CanCreateRelatedFinding
			}, mOptions);
			return this.onShowRelated(constants.TEXT_OBJECT_TYPES.FINDING, mOptions);
		},

		onShowrelatedAssuranceObjects: function(oEvent) {
			const aTextObjects = [
				constants.TEXT_OBJECT_TYPES.ACTIVITY,
				constants.TEXT_OBJECT_TYPES.FINDING
			];
			return this.onShowRelatedMultiple(constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT, {
				textObjectTypes: aTextObjects,
				source: oEvent.getSource()
			});
		},

		/*
		 *     Show objects that already shared in a popover with the possibility to delete the relationship
		 */
		onShowSharedObjects: function(oEvent) {
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();

			this._getPopovers().showShares(oButton, sPath + "/Shares", this._isEditAllowed(), this
				._isAuthEdit(),
				function onOrgUnitSelected(sOrgUnitID) {
					this.getRouter().navToOrgUnit({
						OrgUnitID: sOrgUnitID
					});
				}.bind(this),
				function onAfterCountChange() {
					let aRefreshCommands = [this._getTextObjectUtil().getCountCommand("Shares")];
					this.refreshCounts(this.getModel(), aRefreshCommands, sPath);
					setTimeout(() => {
						oButton.getBinding("text").refresh(true);
					}, 0);
				}.bind(this)
			);
			oEvent.preventDefault();
		},


		/* Show dialog to select an org unit and trigger sharing of the object
				  can be overwritten to start with org hierarchy instead (used for weekly reports)
		   * */
		onShare: function(oEvent) {
			this._onShare(oEvent, true);
		},

		/* Show dialog to select an org unit and trigger sharing of the object
		 * */
		_onShare: function(oEvent, bStartWithFav) {
			const oContext = oEvent.getSource().getBindingContext();
			const oTextObject = oContext.getObject();
			const sPath = oContext.getPath() + "/Shares";
			const sMISSolutionID = oTextObject.MISSolutionID;
			// const sOrgUnitID = this._getOrgUnitIDByTextObject(oTextObject);
			const sPeriodID = oTextObject.PeriodID;
			const oODataModel = this.getOwnerComponent().getModel();

			// No authorization check for WR
			const bAuthenticationCheck = sMISSolutionID !== constants.MIS_SOLUTIONS.WR;

			// Perspective Selection is disabled for:
			const bAllowPerspectiveSelection =
				// - Meetings
				oTextObject.__metadata.type.indexOf("MAIN_SRV.Meeting") === -1 &&
				// - PR Risks
				(oTextObject.__metadata.type.indexOf("MAIN_SRV.Risk") === -1 ||
					oTextObject.MISSolutionID !== constants.MIS_SOLUTIONS.PR) &&
				// - Weekly reports
				oTextObject.__metadata.type.indexOf("MAIN_SRV.WeeklyReport") === -1 &&
				// - Activities
				oTextObject.__metadata.type.indexOf("MAIN_SRV.Activity") === -1 &&
				// - Findings
				oTextObject.__metadata.type.indexOf("MAIN_SRV.Finding") === -1 &&
				// - No perspective selection in WR
				sMISSolutionID !== constants.MIS_SOLUTIONS.WR;

			// Strategic Pillar Selection is disabled for:
			const bAllowStrategicPillarSelection =
				// - Meetings
				oTextObject.__metadata.type.indexOf("MAIN_SRV.Meeting") === -1 &&
				// - PR Risks
				(oTextObject.__metadata.type.indexOf("MAIN_SRV.Risk") === -1 ||
					oTextObject.MISSolutionID !== constants.MIS_SOLUTIONS.PR) &&
				// - Weekly reports
				oTextObject.__metadata.type.indexOf("MAIN_SRV.WeeklyReport") === -1 &&
				// - Findings
				oTextObject.__metadata.type.indexOf("MAIN_SRV.Finding") === -1 &&
				// - No strategic pillar selection in WR
				sMISSolutionID !== constants.MIS_SOLUTIONS.WR;

			//Setting the title for the Share target selection based on perspective and strategic pillar visibility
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
				// orgID: sOrgUnitID,
				periodID: sPeriodID,
				selectableSolutionIDs: [sMISSolutionID],
				checkAuthentication: bAuthenticationCheck,
				router: this.getRouter()
			});
			this.getView().addDependent(oSelectorDialog);
			oSelectorDialog.open(function(mSelected) {

				this.getView().setBusy(true);
				this._getTextObjectUtil().shareTextObjectWithOrgUnit(
					oODataModel, sPath, mSelected.OrgID, mSelected.PerspectiveID, mSelected.StrategicPillarID
				).then(function() {
						// Create successful
						this.getView().setBusy(false);
						const aRefreshCommands = [this._getTextObjectUtil().getCountCommand("Shares")];
						this.refreshCounts(
							oODataModel, aRefreshCommands, this.getView()
							.getBindingContext().getPath()
						);
					}.bind(this),
					function() {
						// Error creating share, error message dialog is shown
						this.getView().setBusy(false);
					}.bind(this));
			}.bind(this));
		},


		onMove: function(oEvent) {
			this._onMove(oEvent, true);
		},

		/* Show dialog to select an org unit and trigger moving of the object
		 * */
		_onMove: function(oEvent, bStartWithFav) {
			const oContext = oEvent.getSource().getBindingContext();
			const oTextObject = oContext.getObject();
			const sPath = oContext.getPath() + "/Move";
			const sMISSolutionID = oTextObject.MISSolutionID;
			const sPeriodID = oTextObject.PeriodID;
			const oODataModel = this.getOwnerComponent().getModel();

			// No authorization check for WR
			const bAuthenticationCheck = sMISSolutionID !== constants.MIS_SOLUTIONS.WR;


			const oSelectorDialog = new OrgUnitAndPerspectiveSelector({
				allowPerspectiveSelection: false,
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				selectableSolutionIDs: [sMISSolutionID],
				checkAuthentication: bAuthenticationCheck,
				router: this.getRouter()
			});
			this.getView().addDependent(oSelectorDialog);
			oSelectorDialog.open(function(mSelected) {
				this._removeErrorMessages(this.getEditContext());
				this.getView().setBusy(true);
				this._getTextObjectUtil().moveTextObjectToOrgUnit(
					oODataModel, sPath, mSelected.OrgID
				).then(function() {
						this.refreshTextObject(false);
						// Create successful
						//adding below property in state model is to check for any changes done during editing in chartview
						this.getModel("state").setProperty("/A2AChartSaveCheck", true);
					}.bind(this),
					function() {
						// Error creating share, error message dialog is shown
						this.getView().setBusy(false);
					}.bind(this));
			}.bind(this));
		},

		_onToggleDetails: function(oEvent) {
			this._detailsToggleState = !this._detailsToggleState;

			this.byId("detailsToggler").setText(
				this._detailsToggleState ? "Show Details" : "Hide Details"
			);

			if (this.onToggleDetails) {
				this.onToggleDetails(this._detailsToggleState, oEvent);
			}
		},

		onShowComments: function(oEvent) {
			let oButton = oEvent.getSource();
			let oContext = oButton.getBindingContext();
			let sPath = oContext.getPath();
			let oModel = oContext.getModel();
			let oTextObject = oContext.getObject();
			let oViewName = this.getView().sViewName;
			let bAttach = true;
			if (oViewName === "mis.features.assurance.ActivityDetail") {
				bAttach = false;
			}
			let bEditAllowed = this.allowComments(oTextObject) && (this._isEditAllowed() || this
				.isCommentingAllowed());

			let oTextObjectDialogHelper = this.getOwnerComponent().getTextObjectDialogHelper();
			let oTextObjectUtil = this._getTextObjectUtil();
			let aRefreshCommands = [oTextObjectUtil.getCountCommand("Comments")];
			let sCreateCommentPath = sPath + "/Comments";
			let sOrgUnitID = this._getOrgUnitIDByTextObject(oTextObject);


			let fnDialogClosed = this.refreshCounts.bind(this, oModel, aRefreshCommands, sPath);

			let fnCommentAdded = oTextObjectDialogHelper.createComment.bind(
				oTextObjectDialogHelper,
				sCreateCommentPath,
				this._sMISSolutionID,
				sOrgUnitID,
				this._sPeriodID,
				// TODO: Use an event for comment creation instead of dialog close?
				fnDialogClosed
			);

			let fnCountChange = function() {
				this.refreshCounts(oModel, aRefreshCommands, sPath);
				if (oButton.getBinding("text")) {
					setTimeout(() => {
						oButton.getBinding("text").refresh(true);
					}, 0);
				}
			}.bind(this);
			let fnAfterClose = fnCountChange;

			let fnCommentSelected = function(oComment) {
				oTextObjectDialogHelper.showComment(this._sMISSolutionID, sOrgUnitID, oComment.ID,
					oComment
					.PeriodID, fnAfterClose, false, bAttach);
			}.bind(this);


			this._getPopovers().showComments(
				oButton,
				sCreateCommentPath,
				bEditAllowed,
				fnCommentAdded,
				fnCommentSelected,
				fnCountChange,
				fnAfterClose,
				this._sMISSolutionID
			);
		},

		onShowRelatedStrategicObjectives: function(oEvent) {
			let oButton = oEvent.getSource();
			let oContext = oButton.getBindingContext();
			let sPath = oContext.getPath();
			let oModel = oContext.getModel();
			let oTextObject = oContext.getObject();
			let bEditAllowed = this._isEditAllowed();
			let bAuthEdit = this._isAuthEdit();

			let oTextObjectDialogHelper = this.getOwnerComponent().getTextObjectDialogHelper();
			let oTextObjectUtil = this._getTextObjectUtil();
			let aRefreshCommands = [oTextObjectUtil.getCountCommand(constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE)];
			let sCreatePath = sPath + "/RelatedStrategicObjectives";
			let sOrgUnitID = this._getOrgUnitIDByTextObject(oTextObject);

			let fnAdded = function() {
				this._getValueHelps().selectTextObject(this.getView(), oTextObject, this
					.getOwnerComponent()
					.getContentDensityClass(),
					oTextObject.MISSolutionID,
					sOrgUnitID, oTextObject.PeriodID, false, this.getLinkingOrigin(), constants.TEXT_OBJECT_TYPES
					.STRATEGIC_OBJECTIVE,
					function onObjectSelected(mSelectedObjects) {
						RelatedObjectsUtil.createRelations(oModel, sPath, mSelectedObjects,
							function() {
								this.refreshCounts(this.getModel(), aRefreshCommands, sPath);
							}.bind(this));
					}.bind(this)
				);
			}.bind(this);

			let fnSelected = function(oComment) {
				oTextObjectDialogHelper.showComment(this._sMISSolutionID, sOrgUnitID, oComment.ID,
					oComment
					.PeriodID);
			}.bind(this);

			let fnCountChange = function() {
				this.refreshCounts(oModel, aRefreshCommands, sPath);
				setTimeout(() => {
					oButton.getBinding("text").refresh(true);
				}, 0);
			}.bind(this);

			this._getPopovers().showRelatedStrategicObectives(
				oButton,
				sCreatePath,
				bEditAllowed,
				bAuthEdit,
				fnAdded,
				fnSelected,
				fnCountChange
			);
		},

		onTextobjectUrlIconPressed: function(oEvent) {
			let oActionStatus = oEvent.getParameter("actionStatus");

			let sLink = this._oViewModel.getProperty("/sTextObjectFullUrl");
			sLink = window.location.origin + window.location.pathname + sLink;

			let fnSuccess = oActionStatus.reportSuccess.bind(oActionStatus);
			let fnFailure = function() {
				oActionStatus.reset();
				ClipboardUtil.showLink(sLink, "Copy link to " + this.getTextObjectTypeName() + ":");
			}.bind(this);

			ClipboardUtil.copyLink(sLink, fnSuccess, fnFailure);
		},

		onExtendEndDate: function(oEvent) {
			//this feature is enabled by the backend using the "CanExtendEndDate" flag
			let oView = this.getView();
			oView.setBusy(true);
			ErrorHandler.disableModification();
			this._extendDate().then(function() {
				return this.saveEndDate();
			}.bind(this), function() {
				// Cancel
				this.getModel().resetChanges();
			}.bind(this)).then(function() {
				oView.setBusy(false);
			});
		},


		/**
		 * Overwrite in specific DetailController if fetching data and onSave is not enough
		 */
		saveEndDate: function() {
			this.onDataFetchedBeforeEdit(this.getModel(), this.getView().getBindingContext().getObject());
			let oContext = this.getView().getBindingContext();
			this.getModel().setProperty("ForceUpdate", true, oContext);
			if (this._oViewModel.getProperty("/sTextObjectTypeName").toLowerCase() === constants.ROUTING_ROUTE_NAMES.RISK) {
				this._oViewModel.setProperty("/EndDateExtension", true);
			}
			this.onSave();
		},

		_extendDate: function() {
			return new Promise(function(fnResolve, fnReject) {
				let oExtendEndDateDialog = sap.ui.fragment(
					"mis.common.textObject.ExtendEndDateDialog", "XML", {
						onSave: function() {
							fnResolve();
							oExtendEndDateDialog.close();
						},
						onCancel: function() {
							fnReject();
							oExtendEndDateDialog.close();
						},
						_formatterDateTimeToDate: this._formatterDateTimeToDate.bind(this)
					});

				this.getView().addDependent(oExtendEndDateDialog);
				oExtendEndDateDialog.attachAfterClose(function() {
					oExtendEndDateDialog.destroy();
				});
				oExtendEndDateDialog.bindElement(this.getView().getElementBinding().getPath());
				oExtendEndDateDialog.open();
			}.bind(this));
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// CRUD Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * called from the user when the action should be deleted.
		 * do a confirmation message and trigger deletion.
		 */
		onDelete: function() {
			let that = this;
			let oODataModel = this.getOwnerComponent().getModel();
			//get from inheriting controller because it contains paths and properties that are not the same in all text objects
			let sKey = this.createKeyForTextObject();

			let oResourceBundle = this.getModel("i18n").getResourceBundle();
			this._getTextObjectUtil().showDeleteConfirmation(oResourceBundle, this.getTextObjectTypeName())
				.then(
					function() {
						return that._getTextObjectUtil().deleteTextObject(oODataModel, sKey);
					}).then(function() {
					that.showSuccessMessage(oResourceBundle.getText("successMessageDelete", [that
						.getTextObjectTypeName()
					]));
					if (that._isRunningInDialog()) {
						that._closeDialog();
					} else {
						that._navBack();
					}
				}, function() {
					//failed to delete
				});
			//adding below property in state model is to check for any changes done during editing in chartview
			this.getModel("state").setProperty("/A2AChartSaveCheck", true);
		},

		/**
		 * fetch the newest version of the text object and
		 * switch to edit mode.
		 */
		onEdit: function() {
			//lock the UI
			//refresh the data, if successfull go into edit mode
			//otherwise stay in display mode
			this._removeErrorMessages(this.getEditContext());


			this.getView().setBusy(true);

			this.refreshTextObject(false).then(function onSuccess(oData) {
				//TODO only a quickfix, fix the promises in refreshTextObject
				this.onDataFetchedBeforeEdit(this.getModel(), this.getView().getBindingContext()
					.getObject());
				this._switchToEditMode(this._isRunningInDialog());
				this.getView().setBusy(false);
			}.bind(this));
		},

		refreshTextObject: function(bRemoveErrorMessages) {
			return new Promise(function(fnResolve, fnReject) {
				let oView = this.getView();

				if (!oView) {
					return fnResolve();
				}

				let oViewBinding = oView.getElementBinding();
				if (!oViewBinding) {
					return fnResolve();
				}

				let oModel = oViewBinding.getModel();
				let iWaitCount = 0;
				let fnWaitforRefresh = function() {
					if (!oModel.hasPendingRequests()) {
						let oData = null;

						if (oView && oView.getBindingContext()) {
							// in case of a closing dialog the bindingContext is no longer there
							oData = oView.getBindingContext().getObject();
						}
						fnResolve(oModel, oData);
					} else if (++iWaitCount > 50) {
						fnReject();
					} else {
						/* eslint-disable sap-timeout-usage */
						setTimeout(fnWaitforRefresh, 250);
						/* eslint-enable sap-timeout-usage */
					}
				};

				oViewBinding.refresh();
				setTimeout(fnWaitforRefresh, 0);

				return null;
			}.bind(this)).then(function() {
				this._setViewBusy(false);
				if (bRemoveErrorMessages === true) {
					this._removeErrorMessages(this.getEditContext());
				}
			}.bind(this), function() {
				this._setViewBusy(false);
			}.bind(this));
		},

		onDataFetchedBeforeEdit: function(oOdataModel, oTextObject) {
			//override to implement special behaviour
			//like customizable rich text controls for WR	
		},

		/**
		 * switch back to display mode.
		 * remove all changes made to the odataModel.
		 */
		onCancelEdit: function() {
			//switch the UI back into display mode and delete all changes from the model
			this._switchToDisplayMode(this._isRunningInDialog());
			let oODataModel = this.getOwnerComponent().getModel();
			oODataModel.resetChanges();

			this._removeErrorMessages(this.getEditContext());
		},

		/**
		 * called when the user wants to cancel the creation of the new text object.
		 * removes the new entry from the odatamodel and triggers a navigation
		 * back to where the user came from.
		 */
		onCancelCreate: function() {
			let oContext = this.getView().getBindingContext();
			this._removeErrorMessages(this.getEditContext());
			this.getView().unbindElement();
			this.getView().setBindingContext(null);
			let oODataModel = this.getOwnerComponent().getModel();
			oODataModel.deleteCreatedEntry(oContext);
			oODataModel.resetChanges();

			if (this._isRunningInDialog()) {
				this._closeDialog();
			} else {
				this._navBack();
			}
		},

		/**
		 * called from the user to send the newly created text object to the server.
		 */
		onCreate: async function() {
			const mData = this.createSaveData();
			if (!constants.RUNTIME.VALIDATE || await this.isValid(mData)) {
				// Remove previous error messages
				this._removeErrorMessages(this.getEditContext());

				let oModel = this.getModel();
				let oView = this.getView();
				let oContext = oView.getBindingContext();
				let sBindingPath = oContext.getPath();



				this._setViewBusy(true);
				let fnSuccess = this._getSuccessfullCreatedHandler(this._sMISSolutionID);

				if (this._bPutOnOverview) {
					mData["OverviewPosition"] = 1;
				}

				if (this._bPutOnStrategicPillar) {
					mData["StrategicPillarsPosition"] = 1;
				}

				oModel.create(this.getTextObjectCreatePath(), mData, {
					success: function() {
						oView.setBindingContext(null);
						oModel.deleteCreatedEntry(oContext);
						fnSuccess.apply(this, arguments);
					}.bind(this),
					error: function(mResponse) {
						try {
							this._redirectMessages(mResponse, sBindingPath);
						} catch (ex) {
							MessageBox.error("Unknown Error", {
								// id: "serviceErrorMessageBox",
								details: ex,
								styleClass: this.getOwnerComponent()
									.getContentDensityClass(),
								actions: [MessageBox.Action.CLOSE]
							});
						}
						this._setViewBusy(false);
					}.bind(this)
				});
			} else {
				Log.error("Save is not possible due to validation errors.");
			}
		},

		/*
				  just a small wrapper to keep the interface of textObjectDetailController stable
		   */
		_redirectMessages: function(mResponse, sBindingPath) {
			let oModel = this.getModel();
			ErrorHandler.redirectMessages(oModel, mResponse, sBindingPath);
		},

		/**
		 * called from the user to save the made changes to the server.
		 */
		onSave: function() {
			let oODataModel = this.getOwnerComponent().getModel();
			let aRefreshCommands = this.getRefreshCommandsAfterSave();


			this._saveTextObject(oODataModel, this._oViewModel, aRefreshCommands);
		},

		// Creates the object to be sent as payload
		// To be overwritten
		createSaveData() {
			let oData = jQuery.extend({}, this.getView().getBindingContext().getObject());

			// Remove the expanded data for the following properties otherwise we get an error on save
			[
				"__metadata",
				"AccessCount",
				"Attachments",
				"Breadcrumbs",
				"Links",
				"PersonResponsible",
				"PersonOwner",
				"RelatedActions",
				"RelatedActionsIncludingClosed",
				"RelatedActionsOnlyStarred",
				"RelatedIndicators",
				"RelatedRiskIssues",
				"RelatedRisks",
				"RelatedStrategicObjectives",
				"RelatedPublishedRisks",
				"RelatedActivities",
				"RelatedFindings",
				"Restriction",
				"ScorecardPositions",
				"Shares",
				"Move",
				"ShowOnMatrixChart",
				"ShowOnPlotChart",
				"ShowOnRadarChart",
				"Versions",
				"PerspectivesVH",
				"StrategicPillarVH",
				"ActivityType"
			].forEach(function(sProperty) {
				delete oData[sProperty];
			});
			if (this._bPutOnOverview) {
				oData["OverviewPosition"] = 1;
			}
			if (this._bPutOnStrategicPillar) {
				oData["StrategicPillarsPosition"] = 1;
			}
			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				delete oData["RiskManagers"];
			} else if (this._bRiskManager) {
				delete oData["RiskManagers"];
				oData["RiskManagers"] = this._oViewModel.getProperty("/RiskManagers");
			} else if (this._bRiskManager === false) {
				delete oData["RiskManagers"];
				oData["RiskManagers"] = [];
			}
			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				delete oData["RiskOwner"];
			} else if (this._bRiskOwner) {
				delete oData["RiskOwner"];
				oData["RiskOwner"] = this._oViewModel.getProperty("/RiskOwner");
			} else if (this._bRiskOwner === false) {
				delete oData["RiskOwner"];
				oData["RiskOwner"] = {};
			}
			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				delete oData["RiskFactorTypes"];
			} else if (this._bRiskFactors) {
				delete oData["RiskFactorTypes"];
				oData["RiskFactorTypes"] = this._oViewModel.getProperty("/RiskFactorTypes");
			} else if (this._bRiskFactors === false) {
				delete oData["RiskFactorTypes"];
				oData["RiskFactorTypes"] = [];
			}
			oData["PeriodID"] = oData["PeriodID"] || this.getModel("periodsModel").getProperty("/sSelectedPeriod");

			if (this.bStrategicPillarOverview || this.getRouter().getHashChanger().getHash().includes("StrategicPillars")) {
				oData["ObjectType"] = "SP";
			}

			return oData;
		},

		/**
		 * called when the user wants to save an text object.
		 * check if changes were made to the current text object and
		 * trigger an update of the text object.
		 * in case the text object was edited in the meantime by another user/instance of the app
		 * the user gets a confirmation messagebox and can decide to overwrite the text object or not.
		 * @param {object} oODataModel the oDataModel
		 * @param {object} oViewModel the viewModel
		 * @param {array} aRefreshCommands an array of refresh commands
		 */
		_saveTextObject: async function(oODataModel, oViewModel, aRefreshCommands) {
			if (oODataModel.hasPendingChanges() === false) {
				this._switchToDisplayMode(this._isRunningInDialog());
				return;
			}

			let mData = this.createSaveData();

			this._removeErrorMessages(this.getEditContext());
			if (constants.RUNTIME.VALIDATE && await this.isValid(mData) === false) {
				Log.error("Save is not possible due to validation errors.");
				return;
			}

			let sPath = this.getView().getBindingContext().getPath();

			this._setViewBusy(true);
			let oResourceBundle = this.getModel("i18n").getResourceBundle();
			let sTextObjectTypeName = this.getTextObjectTypeName();
			this._getTextObjectUtil().updateTextobjectWithETagHandling(this.getView().getBindingContext(),
				this
				.getView().getElementBinding(),
				mData, oResourceBundle, sTextObjectTypeName).then(
				function() {
					ErrorHandler.enableModification();
					this.showSuccessSaveMessage();
					if (oODataModel
						.hasPendingChanges()
					) { // hasPendingChanges() is much faster than resetChanges() if there are none
						oODataModel.resetChanges();
					}
					this._bPutOnOverview = false;
					//promise fullfilled -> save successfull
					//check if the object is still available in the currently selected period
					this._checkTextObjectPeriodAvailability(mData.MISSolutionID, mData.ID, mData
						.PeriodID,
						function(sAvailablePeriod) {
							this._setViewBusy(false);
							if (sAvailablePeriod !== this._sPeriodID) {
								//the period changed, disable all controls except the back and close button
								this._showReadOnlyModeMessage();
								this._switchToReadOnlyMode(this._isRunningInDialog());
							} else {
								//period is the same, switch to normal display mode
								this._switchToDisplayMode(this._isRunningInDialog());
							}
							this._getTextObjectUtil().executeRefreshCommands(oODataModel,
								oViewModel,
								aRefreshCommands, sPath);
							//this.refreshShares();
						}.bind(this));
				}.bind(this),
				function() {
					ErrorHandler.enableModification();
					this._setViewBusy(false);
					//promise rejected -> not saved
					this._getTextObjectUtil().executeRefreshCommands(oODataModel, oViewModel,
						aRefreshCommands,
						sPath);
					//this.refreshShares();
				}.bind(this));
		},

		/**
		 * Refreshes
		 */
		refreshShares: function() {
			if (this.supportsSharingToOtherOrgUnit() === false) {
				return;
			}

			let oContext = this.getView().getBindingContext();
			let oModel = oContext.getModel();
			let sPath = oContext.getPath();
			let mData = oContext.getObject();
			let mReadOptions = {
				urlParameters: {
					"$expand": this.getExpandsForViewBinding()
				}
			};

			let pReadShares;
			if (!Array.isArray(mData.Shares)) {
				pReadShares = whenRead(oModel, sPath + "/Shares").then(function(mResponse) {
					return mResponse.results;
				});
			} else {
				pReadShares = Promise.resolve(mData.Shares);
			}

			pReadShares.then(function(aShares) {
				aShares.map(function(mShare) {
					return mShare.OrgID;
				}).map(function(sOrgID) {
					return this.createKeyForTextObject(sOrgID);
				}.bind(this)).forEach(function(sSharedPath) {
					whenRead(oModel, sSharedPath, mReadOptions);
				}); // Read all paths and ignore result - jzust to update the model cache
			}.bind(this));
		},

		/**
		 * check visible input controls with type if the value in the control the user entered is causing a
		 * validity validation problem.
		 * @param  {array} aControlIDs array of control ids of input controls
		 * @return {boolean}             true if every visible input control is valid
		 */
		_areInputControlsWithTypeValid: function(aControlIDs) {
			for (let i = 0; i < aControlIDs.length; i++) {

				let oControl = this.getView().byId(aControlIDs[i]);
				if (oControl.getVisible() === false) {
					continue;
				}

				try {
					let oControlBinding = oControl.getBinding("value");
					let oExternalValue = oControl.getProperty("value");
					let oInternalValue = oControlBinding.getType().parseValue(oExternalValue,
						oControlBinding
						.sInternalType);
					oControlBinding.getType().validateValue(oInternalValue);
				} catch (e) {
					return false;
				}

			}

			return true;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * the user clicked the Close button in dialog mode.
		 * close the dialog.
		 */
		onClose: function() {
			//before we close the dialog and destroy the view we have to
			//unbind to prevent some controls (radio button group) to write data
			//back into the bindings (-1)
			this._unbindAndCleanup();
			this._closeDialog();
		},

		/**
		 * the user clicked the Back button in inline mode.
		 * navigate back to previous screen or back to main page of the MIS solution if no history is available
		 */
		onBack: function() {
			this._navBack();
		},


		onLimitAccess: function() {
			let oTextObject = this.getView().getBindingContext().getObject();
			let sPath = this.getView().getBindingContext().getPath() + "/Restriction";
			let sMISSolutionID = oTextObject.MISSolutionID;

			let sActionID = oTextObject.ID;
			let sPeriodID = oTextObject.PeriodID;
			//the CanEdit and AuthEdit decide if the dialog is shown in readOnly mode or not
			let bNewMode = this._oViewModel.getProperty("/bNewMode");
			let bEditable = this._oViewModel.getProperty("/bEditable");

			let bEditMode = !bNewMode && bEditable;
			let bReadOnly = !(oTextObject.ChangeProperties
				.AuthEdit && !
				bEditMode);

			let mModels = {
				undefined: this.getModel(),
				"i18n": this.getModel("i18n"),
				"userContext": this.getModel("userContext")
			};

			let sViewName = this._oViewModel.getProperty("/sTextObjectTypeName").toLowerCase();
			let bAssurance = false;
			if (sViewName === constants.ROUTING_ROUTE_NAMES.ACTIVITY || sViewName === constants.ROUTING_ROUTE_NAMES.FINDING) {
				bAssurance = true;
			}

			AccessRestriction.createController(
				mModels,
				this.getOwnerComponent().getContentDensityClass(),
				bReadOnly,
				function afterClose() {
					this.refreshTextObject(false);
				}.bind(this),
				bAssurance
			).then(function(oController) {
				oController.loadRestrictionUser(sMISSolutionID, sActionID, sPeriodID, sPath);
				oController.showDialog();
			});
		},

		/**
		 * the user selected another period.
		 * navigate to the action in the selected period.
		 */
		onPeriodChanged: function() {
			//trigger a navigation to the period in the current MISSolution
			let oRouter = this.getRouter();
			let sSelectedPeriod = this.getModel("periodsModel").getProperty("/sSelectedPeriod");
			//call a function that is implemented in the specific detail controller
			this.triggerPeriodChangeNavigation(oRouter, sSelectedPeriod);
		},

		/*
		 * gets called when the user changed the selected period of the period selector.
		 * Override in more specific controller to trigger the wanted navigation.
		 */
		triggerPeriodChangeNavigation: function(oRouter, sSelectedPeriod) {
			Log.error("triggerPeriodChangeNavigation not overwritten in controller");
		},

		/*
		 * the user clicked on the breadcrumb control. triggers a navigation to
		 * the selected org unit.
		 */
		onBreadCrumbLinkPressed: function(oEvent) {
			let oRouter = this.getRouter();
			let oBreadcrumbItem = oEvent.getSource();
			let oBreadCrumb = oBreadcrumbItem.getParent();

			oRouter.navToOrgUnit({
				OrgUnitID: oBreadcrumbItem.getBindingContext().getProperty("ObjectID"),
				SolutionID: oBreadCrumb.getBindingContext().getProperty("MISSolutionID")
			});
		},

		/*
		 * the user clicked on the responsible person value help.
		 * opens the value help dialog and after selectiong a user
		 * the data is filled into the binding context.
		 */
		onResponsibleValueHelp: function(oEvent) {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getOwnerComponent().getModel();
			this._oTextObjectBindingHelper.showResponsiblePersonValueHelp(oModel, oContext);
		},

		/**
		 * called from the user to crate a copy of the text object.
		 */
		onCopy: function() {
			Log.error("onCopy not overwritten in controller");
		},


		onPressIndicatorLastPublished: function() {}, // Only relevant for last published message

		onToggleActiveOnly: function(oEvent) {
			if (this.byId("starredFilterButton").getPressed()) {
				this.byId("starredFilterButton").setPressed(false);
				this._oViewModel.setProperty("/bStarredFilterActive", false);
			}
			if (this._oViewModel.getProperty("/bActionsFilterActive")) {
				this.byId("starredFilterButton").setEnabled(false);
			} else {
				this.byId("starredFilterButton").setEnabled(true);
			}
			this.bindRelatedActionTable();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

		bindRelatedActionTable: function() {
			const sPath = (this._oViewModel.getProperty("/bActionsFilterActive")) ?
				"RelatedActionsIncludingClosed" :
				"RelatedActions";

			this._getTextObjectUtil().bindRelated({
				listPath: sPath,
				table: this._oRelatedActionsTable,
				template: this._oRelatedActionsTableTemplate,
				panel: this.byId("idRelatedActionsPanel"),
				panelTitlePath: "i18n>generalRelatedActions",
				title: this.byId("idRelatedActionsTitle"),
				version: !!this._sVersion,
				parameter: "ObjLinkToAction,ObjLinkToAction/PersonResponsibles"
			});
		},

		bindStarredRelatedActionTable: function() {
			const sPath = (this._oViewModel.getProperty("/bStarredFilterActive")) ?
				"RelatedActionsOnlyStarred" :
				"RelatedActions";
			this._oRelatedActionsTable.setBusy(true);
			this.refreshTextObject(false).then(
				function onSuccess(oData) {
					this._getTextObjectUtil().bindRelated({
						listPath: sPath,
						table: this._oRelatedActionsTable,
						template: this._oRelatedActionsTableTemplate,
						panel: this.byId("idRelatedActionsPanel"),
						panelTitlePath: "i18n>generalRelatedActions",
						title: this.byId("idRelatedActionsTitle"),
						version: !!this._sVersion,
						parameter: "ObjLinkToAction,ObjLinkToAction/PersonResponsibles"
					});
					this._oRelatedActionsTable.setBusy(false);
				}.bind(this),
				function onError() {
					this._oRelatedActionsTable.setBusy(false);
				}.bind(this));

		},

		_unbindAndCleanup: function() {
			try {
				const oModel = this.getView().getModel();
				if (oModel
					.hasPendingChanges()
				) { // hasPendingChanges() is much faster than resetChanges() if there are none
					oModel.resetChanges();
				}
				this.getView().unbindElement();
				this.getView().setBindingContext(null);
				this._unbindBreadcrumbs();
				this._getTextObjectUtil().clearCounts(this._oViewModel);
			} catch (e) {
				// ignore
			}
		},

		/**
		 * @return {boolean} true if the backend business logic says that the user can edit the text object
		 *                   this does not depend on authorization. (e.g. false if object is in the past)
		 */
		_isEditAllowed: function() {
			let oTextObject = this.getView().getBindingContext().getObject();
			if (oTextObject.ChangeProperties && oTextObject.ChangeProperties.CanEdit) {
				return oTextObject.ChangeProperties.CanEdit;
			}
			return false;
		},

		/**
		 * @return {boolean} true if the user has the authorization to edit the text object
		 */
		_isAuthEdit: function() {
			let oTextObject = this.getView().getBindingContext().getObject();
			if (oTextObject.ChangeProperties && oTextObject.ChangeProperties.AuthEdit) {
				return oTextObject.ChangeProperties.AuthEdit;
			}
			return false;
		},

		_getTextObjectUtil: function() {
			return this._oTextObjectUtil;
		},

		_getPopovers: function() {
			if (!this._oPopovers) {
				this._oPopovers = new Popovers(this.getOwnerComponent(), this.getModel(), this.getView());
			}
			return this._oPopovers;
		},

		_getValueHelps: function() {
			if (!this._oValueHelps) {
				this._oValueHelps = new ValueHelps(this.getModel());
			}
			return this._oValueHelps;
		},

		_closeDialog: function() {
			if (typeof this._fnCloseDialog === "function") {
				this._fnCloseDialog();
			}
		},

		/**
		 * trigger a back navigation. either via history if available
		 * or directly to the solution either with or without org unit.
		 * back to startOrgUnit is always the fallback.
		 * @param  {string} sOrgUnitID id of the org unit to navigate back to
		 */
		_navBack: function(sOrgUnitID) {
			window.history.back();
		},

		_removeErrorMessages: function(oContext) {
			ErrorHandler.removeMessagesForContext(oContext);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Bind/Unbind View Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * returns a function that is called after a text object was created successfully
		 * @param  {string} sMISSolutionID id of MIS solution like "A2A", "WR" or "PR"
		 * @returns {[type]} [description]
		 */
		_getSuccessfullCreatedHandler: function(sMISSolutionID) {
			let oResourceBundle = this.getModel("i18n").getResourceBundle();
			return function(oData) {
				this._setViewBusy(false);
				this.showSuccessMessage(oResourceBundle.getText("successMessageCreated", [this
					.getTextObjectTypeName()
				]));
				let oRouter = this.getRouter();
				//the create was successfull
				if (this._isRunningInDialog()) {
					//when we are in dialog mode just display the resulting object
					this.shownInDialog(sMISSolutionID, oData.ID, oData.PeriodID, this._fnCloseDialog);
				} else {
					//when inline then nav to the respective side
					this.navAfterSuccessfullCreateInline(oRouter, oData);
				}
			}.bind(this);
		},


		/**
		 * create a new binding context for a new object and bind it to the router.
		 * also define what happens when the create process was finished successfully.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sOrgUnitID     id of the org unit in which the object was created.
		 * @param  {string} sPeriodID      id of period
		 */
		_bindViewToNewTextObjectContext: async function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			if (this.supportsPerspectives()) {
				this._bindPerspectiveSelect(sMISSolutionID, sPeriodID);
			}

			if (this.supportsStrategicPillar()) {
				this._bindStrategicPillarSelect(sMISSolutionID, sPeriodID);
			}

			//reset just to be sure
			let oODataModel = this.getOwnerComponent().getModel();
			if (oODataModel.hasPendingChanges()) {
				oODataModel.resetChanges();
			}

			let oSettingsModel = this.getOwnerComponent().getModel("userContext");
			let oTextObjectRules = this.getOwnerComponent().getModel("textObjectRules");
			let oRouter = this.getRouter();

			let vContext = this.createContextForNewTextObject(
				oODataModel,
				oRouter,
				oSettingsModel,
				oTextObjectRules
			);

			const fnBind = function(oContext) {
				this.getView().unbindElement();
				this.getView().setBindingContext(oContext);
				this._bindBreadcrumbs(sMISSolutionID, sOrgUnitID, sPeriodID);

				// Remove Messages that might have been active for this - only show current ones
				this._removeErrorMessages(oContext);
			}.bind(this);

			if (vContext instanceof Promise) {
				await vContext.then(fnBind);
			} else {
				fnBind(vContext);
			}
		},

		_addRelationToNewTextObjectContext: function(mOptions) {
			let oContext = this.getView().getBindingContext();
			let oModel = this.getModel();

			let vRelation = [{
				"ObjIDTo": this._getRelationID(mOptions.relation.object)
			}];

			oModel.setProperty(mOptions.relation.path, vRelation, oContext);
		},

		/**
		 * bind the perspective select control to the PerspectiveVHSet
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sPeriodID      id of the period in which the text object is created
		 */
		_bindPerspectiveSelect: function(sMISSolutionID, sPeriodID) {
			//INFO the perspectiveSelect control does not exist on all detail screens,
			//via the support flags it is prevented that this function is called in that case
			let oSelectCtrl = this.byId("perspectiveSelect");
			this._oTextObjectBindingHelper.bindPerspectiveSelect(oSelectCtrl, sMISSolutionID, sPeriodID);
		},

		/**
		 * bind the strategic pillar select control to the StrategicPillarVHSet
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sPeriodID      id of the period in which the text object is created
		 */
		_bindStrategicPillarSelect: function(sMISSolutionID, sPeriodID) {
			//INFO the strategicPillarSelect control does not exist on all detail screens,
			//via the support flags it is prevented that this function is called in that case
			let oSelectCtrl = this.byId("strategicPillarSelect");
			this._oTextObjectBindingHelper.bindStrategicPillarSelect(oSelectCtrl, sMISSolutionID, sPeriodID);
		},


		/**
		 * bind the view to the text object
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextobjectID  id of the text object to display
		 * @param  {string} sPeriodID      if of the period
		 */
		_bindViewToTextObject: function(sMISSolutionID, sTextobjectID, sPeriodID) {
			if (this.supportsPerspectives()) {
				this._bindPerspectiveSelect(sMISSolutionID, sPeriodID);
			}

			if (this.supportsStrategicPillar()) {
				this._bindStrategicPillarSelect(sMISSolutionID, sPeriodID);
			}

			let oODataModel = this.getModel();
			if (oODataModel
				.hasPendingChanges()
			) { // hasPendingChanges() is much faster than resetChanges() if there are none
				oODataModel.resetChanges();
			}

			let sTextObjectPath = this.createKeyForTextObject();

			//trigger a read so that we always get the newest version from the backend
			this._setViewBusy(true);

			const fnError = function(oResponse) {
				if (oResponse.statusCode >= 400) {
					try {
						let oError = JSON.parse(oResponse.responseText);
						if (oError.error && oError.error.code === "/NEWMIS/API_MESSAGES/095") {
							// Not authorized. Do nothing: Errorhandler will redirect to 403 page
							return;
						}
					} catch (oException) {
						// ignore
					}
				}

				//no data received, check if the text objet is available in a different period
				this._checkTextObjectPeriodAvailability(sMISSolutionID, sTextobjectID, sPeriodID,
					function(
						sAvailablePeriod) {
						this._setViewBusy(false);
						if (sAvailablePeriod && sAvailablePeriod !== sPeriodID) {
							if (this._isRunningInDialog()) {
								let modifiedTextObjectPath = this.createKeyForTextObject().replace(/(PeriodID=')([^']+)(')/, '$1' + sAvailablePeriod +
									'$3');
								this._bindView(oODataModel, this.getRouter(), sMISSolutionID, modifiedTextObjectPath, fnError);
							} else {
								this.triggerPeriodChangeNavigation(this.getRouter(), sAvailablePeriod);
							}
							return;
						} else {
							this._setViewBusy(false);
							//nav to not found page because we have not data and no new available period
							if (this._isRunningInDialog()) {
								//not defined what to do here, but should also never happen
								this.showErrorMessage("Resource not found.");
							} else {
								this.getRouter().showNotFoundPage();
							}
						}
					}.bind(this));
			}.bind(this);

			this._bindView(oODataModel, this.getRouter(), sMISSolutionID, sTextObjectPath, fnError);

		},

		/**
		 * bind the view to a version of a text object
		 * @param  {object} oODataModel    the odata model
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sPeriodID       id of period. needed to display the breadcrumb for this period
		 */
		_bindViewToVersion: function(oODataModel, sMISSolutionID, sPeriodID) {
			let that = this;
			let sTextObjectPath = this.createKeyForTextObjectVersion();

			//TODO how to find out that we should go to not found page?

			this.getView().bindElement({
				path: sTextObjectPath,
				events: {
					change: function(oEvent) {
						let oObj = oEvent.getSource().getBoundContext().getObject();
						//bind breadcrumb to the org id that was originally selected by the user

						this._updateMISSolution(sMISSolutionID);
						that.onViewBoundToTextObject(oODataModel, oObj);

						let sOrgUnitID = that._getOrgUnitIDByTextObject(oObj);
						that._bindBreadcrumbs(sMISSolutionID, sOrgUnitID, sPeriodID);
					}.bind(this)
				},
				parameters: {
					//TODO expand to breadcrumbs
					expand: this.getExpandsForViewBinding()
				}
			});
		},

		/**
		 * Can be overriden by child classes to define which navigation should be expanded for the element binding.
		 * @return {string} default return an empty string
		 */
		getExpandsForViewBinding: function() {
			return "";
		},


		_rSapClient: /sap-client=[^&]*&/,
		_bindingFailedCallbacks: {},
		_onBindViewFailed: function(oEvent) {
			// Evil hack #1: oODataModel.sServiceUrl is not part of the public API
			const sServiceBase = oEvent.getSource().sServiceUrl;
			let sUrl = oEvent.getParameter("url").toLowerCase();


			// Evil hack #2: SSO introduces a sap-client-parameter into the URL - we have to remove it before comparison
			sUrl = sUrl.replace(this._rSapClient, "");

			if (sUrl.indexOf(sServiceBase) === 0) {
				sUrl = sUrl.substring(sServiceBase.length);
			} else {
				sUrl = "/" + sUrl;
			}

			const fnCallback = this._bindingFailedCallbacks[sUrl];
			if (fnCallback) {
				fnCallback(oEvent.getParameter("response"));
				delete this._bindingFailedCallbacks[oEvent.getParameter("url")];
			}
		},



		/**
		 * bind the view to a text object.
		 * after binding succeeded bind the breadcrumbs and trigger the count refresh calls
		 * @param  {object} oODataModel    the odata model
		 * @param  {object} oRouter        instance of misrouter
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectPath path to the thext object
		 * @param  {object} fnError binding failure error message
		 */
		_bindView: function(oODataModel, oRouter, sMISSolutionID, sTextObjectPath, fnError) {
			const sExpand = this.getExpandsForViewBinding();
			const mParameters = sExpand ? {
				expand: sExpand
			} : {};


			// The following lines, together with the _onBindViewFailed-method are needed to react to errors happening on bindElement.
			// There should be an easier way for this. The binding event dataReceived is called on error but does not allow access to the response.
			// TODO: replace with solution that does not need to use the following evil hacks.
			// Evil hack: encodeURIComponent() encodes using upper case letters ("," => "%2C") but the Model uses lower case...
			const sUrl = (sTextObjectPath + "?$expand=" + encodeURIComponent(sExpand)).toLowerCase();
			this._bindingFailedCallbacks[sUrl] = fnError;

			const fnChangeHandler = this._getBindViewChangeHandler(
				this._getTextObjectUtil(), oODataModel, oRouter,
				this._oViewModel, sMISSolutionID, sTextObjectPath
			);

			const oView = this.getView();

			const oPeriodsModel = this.getView().getModel("periodsModel");
			if (oPeriodsModel && oPeriodsModel.getProperty("/bInactive") === "true") {
				// to be able to fetch deleted objects	
				let oModel = this.getModel();
				let aFilters = [];
				let that = this;
				aFilters.push(new sap.ui.model.Filter("Inactive", sap.ui.model.FilterOperator.EQ, true));
				oModel.read(sTextObjectPath, {
					filters: aFilters,
					urlParameters: {
						"$expand": sExpand
					},
					success: function(oData, response) {
						let newPath = oData.__metadata.uri.split("MAIN_SRV")[1];
						oView.bindElement({
							path: newPath,
							events: {
								change: function() {
									that._setViewBusy(false);
								}.bind(this)
							},
							parameters: mParameters
						});
					}
				});
			} else {
				oView.bindElement({
					path: sTextObjectPath,
					events: {
						change: function() {
							fnChangeHandler.apply(this, arguments);
							if (oView.getBindingContext()) {
								delete this._bindingFailedCallbacks[sUrl];
							}
						}.bind(this)
					},
					//no expand for breadcrumbs here because breadcrumbs are bound
					//using the /A2ASet directly because new action
					//does not do this binding here
					parameters: mParameters
				});
			}

			// Hack: When switching periods, make sure the old data is refreshed as future periods may have been updated and are thus out of date
			const oElementBinding = oView.getElementBinding();
			if (oElementBinding) {
				oElementBinding.refresh();
			}

		},

		/*
		 * called after the view was bound to a text object. (or not in case of failure)
		 */
		_getBindViewChangeHandler: function(oTextObjectUtil, oODataModel, oRouter, oViewModel,
			sMISSolutionID,
			sTextObjectPath) {

			if (this.getTextObjectCreatePath) {
				ErrorHandler.removeMessagesForPath(this.getTextObjectCreatePath());
			}

			return function(oEvent) {
				this._setViewBusy(false);
				let oBoundContext = oEvent.getSource().getBoundContext();
				if (!oBoundContext) {
					return;
				}
				let oObj = oBoundContext.getObject();

				if (oObj && oObj.ChangeProperties && oObj.ChangeProperties.AuthOnlyTitleDisplay ===
					true) {
					this.getRouter().showNotAuthorizedPage();
				}

				this._sOrgUnitID = this._getOrgUnitIDByTextObject(oObj);
				this._bindBreadcrumbs(sMISSolutionID, this._sOrgUnitID, oObj.PeriodID);
				//versions is supported for all text objects, but attachments and so on depend on the specific object.

				this._updateMISSolution(sMISSolutionID);
				this.onViewBoundToTextObject(oODataModel, oObj);
				oViewModel.setProperty("/sSubjectPrefix", this.getSubjectPrefix());
				oViewModel.setProperty("/sTextObjectFullUrl", this.getTextObjectUrl());

				this._enableSupportedFunctions();

				this._oTextObjectBindingHelper.executeRefreshCommandsAfterViewBinding(oTextObjectUtil,
					oODataModel,
					oViewModel,
					sTextObjectPath, {
						sharingToOtherOrgUnit: this.supportsSharingToOtherOrgUnit(),
						versions: this.supportsVersions(),
						attachments: this.supportsAttachments(),
						externalLinks: this.supportsExternalLinks(),
						relatedActions: this.supportsRelatedActions() || this.supportsRelatedActionsForFindings(),
						relatedRisks: this.supportsRelatedRisks(),
						relatedIndicators: this.supportsRelatedIndicators(),
						relatedStrategicObjectives: this.supportsRelatedStrategicObjectives(),
						comments: this.supportsComments(),
						relatedActivities: this.supportsRelatedActivities(),
						relatedFindings: this.supportsRelatedFindings(),
						relatedMeeting: this.supportsRelatedMeetings()
					}
				);

				//if we deep linked to this then it is the first Time
				//we have OrgID, MISSolution and PeriodID so we can fill the orghierarchy and favorites
				if (!this._isRunningInDialog()) {
					oRouter.setNavigationData(sMISSolutionID, this._sOrgUnitID, oObj.PeriodID);
				}
			}.bind(this);
		},

		onViewBoundToTextObject: function(oOdataModel, oTextObject) {
			//override to implement special behaviour
			//like customizable rich text controls for WR
			if (this.getTextObjectCreatePath) {
				ErrorHandler.removeMessagesForPath(this.getTextObjectCreatePath());
			}
		},

		/**
		 * remove the binding of the breadcrumb control.
		 */
		_unbindBreadcrumbs: function() {
			let oBreadcrumbs = this.byId("breadcrumbs");
			if (oBreadcrumbs) {
				oBreadcrumbs.unbindAggregation("links");
			}

		},

		/**
		 * bind the breadcrumbs control to a specific orgUnit and period.
		 * @param  {string} sMISSolutionID id of the MIS solution
		 * @param  {string} sOrgUnitID id of an org unit
		 * @param  {string} sPeriodID  id of a period
		 */
		_bindBreadcrumbs: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			if (this.supportsBreadcrumbs() === false) {
				return;
			}
			let oBreadcrumbs = this.byId("breadcrumbs");
			this._oTextObjectBindingHelper.bindBreadcrumbs(oBreadcrumbs,
				sMISSolutionID,
				sOrgUnitID,
				sPeriodID,
				jQuery.proxy(this.onBreadCrumbLinkPressed, this));
		},

		_selectOrgUnit: function(sDefaultOrgUnit, bStartWithFav) {
			return new Promise(function(fnResolve, fnReject) {
				new ValueHelps(this._oViewModel).selectOrgUnit(
					this.getView(),
					this.getOwnerComponent().getContentDensityClass(),
					this._sMISSolutionID,
					sDefaultOrgUnit, // No preselected org unit in org hierarchy
					constants.PERIODS.CURRENT_ID,
					bStartWithFav,
					function onOrgUnitSelected(oController, mSelectedOrgUnit) {
						if (mSelectedOrgUnit.OrgID) {
							fnResolve(mSelectedOrgUnit.OrgID);
						} else {
							fnReject();
						}
						oController.closeDialog();
					},
					/* sAuthFieldToCheckInOrgUnit: */
					undefined,
					/* fnOnCancel: */
					fnReject
				);
			}.bind(this));
		},

		/**
		 * This method should be overriden by every child controller that has a specific Linking Origin
		 * @return {string} -> Linked origin area string returned by respective text object
		 */
		getLinkingOrigin: function() {
			return "";
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Supported Features Handling
		// /////////////////////////////////////////////////////////////////////////////

		/*
				  check what additonal features the text objects supports.
				  This is defined in the inheriting Controller by overwriting the supports* functions.
		   */
		_enableSupportedFunctions: function() {
			if (this.supportsReadOnlySubject()) {
				this._oViewModel.setProperty("/sSubject", this.getTextObjectReadOnlySubject());
			}
			this._oViewModel.setProperty("/bSupportsSubjectPrefix", this.supportsSubjectPrefix());
			this._oViewModel.setProperty("/bSupportsReadOnlySubject", this.supportsReadOnlySubject());
			this._oViewModel.setProperty("/bSupportsVersions", this.supportsVersions());
			this._oViewModel.setProperty("/bSupportsAttachments", this.supportsAttachments());
			this._oViewModel.setProperty("/bSupportsComments", this.supportsComments());
			this._oViewModel.setProperty("/bSupportsExternalLinks", this.supportsExternalLinks());
			this._oViewModel.setProperty("/bSupportsRelatedActions", this.supportsRelatedActions());
			this._oViewModel.setProperty("/bSupportsRelatedActionsForFindings", this.supportsRelatedActionsForFindings());
			this._oViewModel.setProperty("/bSupportsRelatedRisks", this.supportsRelatedRisks());
			this._oViewModel.setProperty("/bSupportsRelatedIndicators", this.supportsRelatedIndicators());
			this._oViewModel.setProperty("/bSupportsRelatedStrategicObjectives", this.supportsRelatedStrategicObjectives());
			this._oViewModel.setProperty("/bSupportsAtAOnly", this.supportsAtAOnly());
			this._oViewModel.setProperty("/bSupportsReportDefinition", this.supportsReportDefinition());
			this._oViewModel.setProperty("/bLimitAccessVisible", this
				.supportsLimitAccess()); //Overwritten in Controller, needed for all others view fragments
			this._oViewModel.setProperty("/bSupportsRelatedActivities", this.supportsRelatedActivities());
			this._oViewModel.setProperty("/bSupportsRelatedFindings", this.supportsRelatedFindings());
			this._oViewModel.setProperty("/bSupportsRelatedMeetings", this.supportsRelatedMeetings());

		},

		/**
		 *
		 * override this in inheriting controller
		 * @return {boolean} false -> no Access button
		 */
		supportsLimitAccess: function() {
			return true;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false -> no binding of perspectives
		 */
		supportsPerspectives: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false -> no binding of strategic pillars
		 */
		supportsStrategicPillar: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false -> no fetching of sharing count
		 */
		supportsSharingToOtherOrgUnit: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} true -> subject is read-only and used from view model.
		 */
		supportsReadOnlySubject: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} true -> subject has a prefix, that is used from view model.
		 */
		supportsSubjectPrefix: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false -> no fetching of versions count
		 */
		supportsVersions: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false -> no fetching of attachments count. hide attachments in right toolbar
		 */
		supportsAttachments: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false -> hide comments in right toolbar
		 */
		supportsComments: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false -> no fetching of external links count. hide external links in right toolbar
		 */
		supportsExternalLinks: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false ->  hide linked actions in right toolbar
		 */
		supportsRelatedActions: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false ->  hide linked actions (second position) in right toolbar
		 */
		supportsRelatedActionsForFindings: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} true -> creating a new related action triggers the org unit selection dialog. otherwise create in same org unit
		 */
		supportsOrgUnitSelectOnNewRelatedActions: function() {
			return true;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false ->  hide linked risks in right toolbar
		 */
		supportsRelatedRisks: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false ->  hide linked indicators in right toolbar
		 */
		supportsRelatedIndicators: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false ->  hide linked strategic objectives in right toolbar
		 */
		supportsRelatedStrategicObjectives: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false ->  hide linked assurence activities in right toolbar
		 */
		supportsRelatedActivities: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false ->  hide linked assurence findings in right toolbar
		 */
		supportsRelatedFindings: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false ->  hide linked meeting in right toolbar
		 */
		supportsRelatedMeetings: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false ->  hide internal information in everything else then AtA
		 */
		supportsAtAOnly: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} false ->  hide report definition in right toolbar
		 */
		supportsReportDefinition: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} true ->  show copy buttion in header bar
		 */
		supportsCopy: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} true ->  show the copy url button in the top left corner
		 */
		supportsFullUrlCopy: function() {
			return true;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} true ->  binding for breadcrumbs control are done
		 */
		supportsBreadcrumbs: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} true -> Related Actions Popover has buttons "new" and "+"
		 */
		supportsAddingRelatedActions: function() {
			return true;
		},


		allowComments: function(oTextObject) {
			return oTextObject.PeriodID === constants.PERIODS
				.CURRENT_ID; //Commenting is only allowed in current period for partner reports
		},


		/**
		 * override to allow commenting when editing is not allowed
		 * @returns {boolean} false -> commenting is only allowed when editing is allowed
		 */
		isCommentingAllowed: function() {
			return false;
		},

		/**
		 * override this in inheriting controller
		 * @return {boolean} true -> This object must be loaded completely whenever related objects (counts) might have changed
		 */
		needsFullRefresh: function() {
			return false;
		},

		/**
		 * can be overridden if the text object doesn't have an org unit.
		 * @param {object} oTextObject the org unit object
		 * @return {string} returns the org unit id by text object
		 */
		_getOrgUnitIDByTextObject: function(oTextObject) {
			return oTextObject.OrgID;
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// View Modes Handling
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * @return {boolean} returns true if the controller/view is running in a dialog
		 */
		_isRunningInDialog: function() {
			return this._oTextObjectViewModeFlags.isRunningInDialog(this._oViewModel);
		},

		/**
		 * sets the view to edit mode. configures all the buttons
		 * different buttons are displayed in dialog or inline mode
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToEditMode: function(bRunningInDialog) {
			this._bIsInReadOnlyMode = false;
			this._oTextObjectViewModeFlags.switchToEditMode(this._oViewModel, bRunningInDialog, this);
			this._focusSubjectInput();
		},


		/**
		 * sets the view to display mode for a verision of a dialog.
		 * versions are only displayed in dialog mode
		 */
		_switchToVersionDialogMode: function() {
			this._bIsInReadOnlyMode = false;
			this._oTextObjectViewModeFlags.switchToVersionDialogMode(this._oViewModel, this);
		},


		/**
		 * sets the view to display mode. configures all the buttons
		 * different buttons are displayed in dialog or inline mode
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToDisplayMode: function(bRunningInDialog) {
			this._bIsInReadOnlyMode = false;
			this._oTextObjectViewModeFlags.switchToDisplayMode(this._oViewModel, bRunningInDialog, this);
		},

		/**
		 * sets the view to create mode. configures all the buttons
		 * different buttons are displayed in dialog or inline mode
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToNewMode: function(bRunningInDialog) {
			this._bIsInReadOnlyMode = false;
			this._oTextObjectViewModeFlags.switchToNewMode(this._oViewModel, bRunningInDialog, this);
			this._focusSubjectInput();
		},

		/**
		 * sets the view to read only mode. configures all the buttons
		 * only back or close button is enabled
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToReadOnlyMode: function(bRunningInDialog) {
			this._bIsInReadOnlyMode = true;
			this._oTextObjectViewModeFlags.switchToReadOnlyMode(this._oViewModel, bRunningInDialog, this);
		},

		/*
				  prevent focus of subject inupt, this is needed when a text object is about to be copied.
				  in that case the focus call would come to soon and the focushandler would not accept the focus.
				  the _focusSubjectInput function in this case is called after the fetch of the to be copied object is finished.
		   */
		_clearFocusSubjectInputTimeout: function() {
			clearTimeout(this._iFocusSubjectInputTimeoutID);
			this._iFocusSubjectInputTimeoutID = null;
		},

		_focusSubjectInput: function() {
			this._iFocusSubjectInputTimeoutID = setTimeout(function() {
				this._iFocusSubjectInputTimeoutID = null;
				let oInput = this.getView().byId("textObjectSubjectInput");
				if (oInput) {
					oInput.focus();
					//set cursor at last position of the input field
					if (typeof oInput.getValue() === "string") {
						oInput.selectText(oInput.getValue().length, oInput.getValue().length);
					}
				}
			}.bind(this), 0);
		},

		onUpdateMISSolution: function() {
			// Overwrite in specific implementation
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter Methods
		// /////////////////////////////////////////////////////////////////////////////

		_formatterRiskTrendIDToIcon: function() {
			return textObjectsFormatter.riskTrendIDToIcon.apply(this, arguments);
		},

		_formatRiskTrendIDToIconColor: function(sTrendID) {
			return textObjectsFormatter.riskTrendIDToIconColor.apply(this, arguments);
		},

		_formatterUrlForAction: function(sID) {
			return this.getRouter().urlForAction(sID);
		},

		_formatterString2Visibility: function(sString) {
			if (sString && sString.length > 0) {
				return true;
			} else {
				return false;
			}
		},

		_formatterUrlForA2AOrgUnit: function(sOrgUnitID) {
			return this.getRouter().urlForA2AOrgUnit(sOrgUnitID);
		},

		_formatterDateTimeToDate: function() {
			return textObjectsFormatter.dateTimeToDate.apply(this, arguments);
		},

		_formatterStrategicEndDate: function() {
			arguments[0].setDate(1);
			arguments[0].setMonth(arguments[0].getMonth() - 1);
			return textObjectsFormatter.dateTimeToDate.apply(this, arguments);
		},

		_formatterCalculateSum: function() {
			let iSum = textObjectsFormatter.calculateSum.apply(this, arguments);
			return iSum > 0 ? iSum : "";
		},

		_formatterCompletionRate: function(sValue) {
			return textObjectsFormatter.completionRate(sValue);
		},

		_booleanToText: function(bBoolean) {
			return textObjectsFormatter.booleanToText(bBoolean);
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

		formatterFavIcon: function(oFav) {
			if (oFav) {
				// favorite set
				return "sap-icon://favorite";
			} else {
				// no favorite set
				return "sap-icon://unfavorite";
			}
		},

		formatterFavToCustomData: function(oFav) {
			if (oFav) {
				// favorite set
				return "true";
			} else {
				// no favorite set
				return "false";
			}
		},

		getSharedLink: function(sOrgUnitID) {
			return "#/" + this._sMISSolutionID + "/" + sOrgUnitID + "/" + RoutingState.period() + "/?tab=Overview";
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

		_deleteRelatedItem: function(sRelatedPath, sObjectType) {
			const oView = this.getView();
			const oModel = oView.getModel();
			const oContext = oView.getBindingContext();

			return this._getTextObjectUtil().deleteTextObject(oModel, sRelatedPath).then(() => {
				const fnRefresh = this._getTextObjectUtil().getCountCommand(sObjectType);
				this.refreshCounts(oModel, [fnRefresh], oContext.getPath());
			});
		},

		_showReadOnlyModeMessage: function() {
			let sMessage = this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"generalReadOnlyModeMessage", [this.getTextObjectTypeName()]);
			this.showInfoMessage(sMessage);
		},

		_isInReadOnlyMode: function() {
			return this._bIsInReadOnlyMode;
		},

		_setViewBusy: function(bBusy) {
			this.getView().setBusy(bBusy);
		},

		_openTestReportInNewWindow2: function(oModel, sMISSolutionID, sReportTechnologyID, sReportID,
			sBookmarkID,
			aQueryVariables, sPeriodID, sSyntax, aQueries) {

			//TODO check the safeguards
			//the sMISSolutionID is needed to determine the value of the period variable in the backend
			if (!sBookmarkID && (!aQueryVariables || !sReportTechnologyID || !sReportID)) {
				return false;
			}

			this._setViewBusy(true);
			let oPromise = this._getTextObjectUtil().fetchTestReportURL(oModel, sReportTechnologyID,
				sReportID,
				aQueryVariables, sMISSolutionID, sBookmarkID, sPeriodID, sSyntax, aQueries);
			oPromise.then(function(sUrl) {
				this._setViewBusy(false);
				if (sReportTechnologyID === constants.REPORT_TECHNOLOGY_ID.SCA) {
					sap.m.URLHelper.redirect(sUrl, true);
				} else {
					URLFormSubmit.post("_blank", sUrl, sReportTechnologyID);
				}
			}.bind(this), function(oError) {
				this._setViewBusy(false);
				this.showErrorMessage(oError.sMessage);
			}.bind(this));

			return true;
		},

		onSetUnsetFavorite: function(oEvent) {
			let oIcon = oEvent.getSource();
			let oFavorite = oIcon.data("favorite");
			let oODataModel = this.getOwnerComponent().getModel();
			let object = oIcon.getBindingContext().getObject();
			if (oFavorite) {
				oODataModel.remove("/FavoriteTextObjectsSet(MISSolutionId='" +
					object.MISSolutionID + "',ObjId=guid'" +
					object.ID + "',OrgId='" +
					object.OrgID + "')", {
						success: function(oData) {
							this.getModel("viewModel").setProperty("/SingleFavorite", false);
						}.bind(this)
					});
			} else {
				oODataModel.create("/FavoriteTextObjectsSet", {
					MISSolutionId: object.MISSolutionID,
					ObjId: object.ID,
					ObjTyp: this.getTextObjectType(),
					IsFavorite: true
				}, {
					success: function() {
						this.getModel("viewModel").setProperty("/SingleFavorite", true);
					}.bind(this)
				});
			}
		},
		_getFavIndicator: function(object) {
			let oODataModel = this.getOwnerComponent().getModel();
			oODataModel.read("/FavoriteTextObjectsSet(MISSolutionId='" +
				object.MISSolutionID + "',ObjId=guid'" +
				object.ID + "',OrgId='" +
				object.OrgID + "')", {
					success: function(oData) {
						this.getModel("viewModel").setProperty("/SingleFavorite", oData.IsFavorite);
					}.bind(this)
				});
		}

	});

	return TextObjectDetailController;

});