sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"mis/common/controls/textobject/utils/TextObjectHelper",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/message/Message",
	"sap/ui/core/MessageType",
	"mis/common/routing/MISRouter",
	"mis/common/models/ODataHelper",
	"mis/common/models/ErrorHandler",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/util/Dialogs",
	"mis/common/constants/constants",
	"mis/common/textObject/formatter",
	"sap/m/Text",
	"sap/base/Log",
	"mis/common/valuehelps/OrgUnitAndPerspectiveSelector",
	"mis/common/util/MISDevice",
	"sap/m/MessageToast"
], function(
	TextObjectDetailController, TextObjectHelper, JSONModel, Message, MessageType, MISRouter, ODataHelper, ErrorHandler,
	ValueHelps, Dialogs, constants, formatter, Text, Log, OrgUnitAndPerspectiveSelector, MISDevice, MessageToast
) {
	"use strict";
	const oTextObjectHelper = TextObjectHelper.getInstance();

	return TextObjectDetailController.extend("mis.features.action.ActionDetail", {

		_iMaxTaskBindingLength: 999999,

		_formatters: formatter,

		_oRelatedActionsTable: null,
		_oRelatedActionsTableTemplate: null,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * create viewModel and attach MISRouter events.
		 * 
		 */
		onInit: function() {
			if (TextObjectDetailController.prototype.onInit) {
				TextObjectDetailController.prototype.onInit.apply(this, arguments);
			}

			if (this.getRouter()) {
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_ACTION,
					this._onNavigatedToTextObject, this);
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_ACTION,
					this._onNavigatedToNewTextObject, this);
			}

			this._oTasksPanel = this.byId("idTasksPanel");
			this._oTasksTable = this.byId("tasksTable");
			this._oRelatedActionsTable = this.byId("relatedActionsTable");
			this._oRelatedActionsTableTemplate = this._oRelatedActionsTable.getItems()[0];
			this._oRelatedActionsTable.removeAllItems();


			let oViewModel = this.getModel("viewModel");
			this.byId("richtexteditor").setExpanded(false);

			oViewModel.setProperty("/bHideEditEndDateHeaderButton", true);
			oViewModel.setProperty("/oMaxTaskDueDate", constants.GENERAL.END_OF_TIME);
			oViewModel.setProperty("/bActiveTaskOnly", true);
			oViewModel.setProperty("/bIsEdit", false);
			oViewModel.setProperty("/bStarredFilterActive", false);
			oViewModel.setProperty("/bIsAuthEdit", false);
			oViewModel.setProperty("/bCanRemoveRelated", true);
			oViewModel.setProperty("/bfavIcon", true);

			this._oTasksPanel.bindProperty("headerText", {
				parts: ["Tasks", "ActiveTaskCounter"],
				length: this._iMaxTaskBindingLength,
				formatter: this._formatterTaskCount
			});
			this._oTasksTable.bindItems({
				path: "Tasks",
				length: this._iMaxTaskBindingLength
			});

			//add additional buttons to the header button overflow toolbar
			let aAdditionalButtons = sap.ui.xmlfragment("mis.features.action.AdditionalHeaderButtons", this);
			let oHeaderButtonToolbar = this.byId("headerButtonToolbar");
			aAdditionalButtons.forEach(oHeaderButtonToolbar.addContent.bind(oHeaderButtonToolbar));
			//oHeaderButtonToolbar.addContent(oAdditionalButton);

			this.onReorderTasksBound = this.onReorderTasks.bind(this);

		},

		onAfterHide: function() {
			TextObjectDetailController.prototype.onAfterHide.apply(this, arguments);

			this._getTextObjectUtil().unbindRelated(
				this.byId("idRelatedActionsTitle"),
				this._oRelatedActionsTable
			);

			let oRTE = this.byId("richtexteditor");
			if (oRTE) {
				oRTE.sleep();
			}
		},

		onBeforeShow: function() {
			TextObjectDetailController.prototype.onBeforeShow.apply(this, arguments);
			let oRTE = this.byId("richtexteditor");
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

			//detach router events because the controller can be used in a Dialog
			//and after close of dialog the instance should disappear
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_ACTION,
				this._onNavigatedToTextObject, this);
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_ACTION,
				this._onNavigatedToNewTextObject, this);
		},

		_onNavigatedToTextObject: function(oEvent) {
			if (TextObjectDetailController.prototype._onNavigatedToTextObject) {
				TextObjectDetailController.prototype._onNavigatedToTextObject.apply(this, arguments);
			}
			let activeButton = this.byId("activeOnlyButton");
			if (activeButton) {
				activeButton.setPressed(true);
			}
			if (this._editModel) {
				this._editModel.destroy();
			}
			//trigger the automatic switch to edit mode. used after copy of meeting
			//see afterViewBound function for switch to edit
			let oQuery = oEvent.getParameter("query");
			this._bSwitchToEditMode = oQuery && oQuery.editMode === "true";
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onDeleteRelatedActionPressed: async function(oEvent) {
			const oButton = oEvent.getSource();
			await this._deleteRelatedItem(oButton.getBindingContext().getPath(), constants.TEXT_OBJECT_TYPES.ACTION);
		},

		onReopenPressed: function() {

			let oView = this.getView();
			oView.setBusy(true);

			ErrorHandler.disableModification();

			let pModelReady = ODataHelper.waitForPropagation(this.getView(), "editModel");

			this._createEditModel();
			this.onDataFetchedBeforeEdit();

			this._editModel.setProperty("/action/StatusID", constants.ACTION_STATUS.DRAFT);
			this._editModel.setProperty("/action/EndDate", constants.GENERAL.END_OF_TIME);

			pModelReady.then(function() {
				let oContext = this.getView().getBindingContext();
				ErrorHandler.removeMessagesForPath("/action");
				ErrorHandler.removeMessagesForContext(oContext);
				this._oViewModel.setProperty("/bReopenTriggered", true);
				this._storeData(false, true, function(oAction) {

					if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
						return false;
					}

					if (!this._isRunningInDialog()) {
						this.getRouter().navToAction(oAction.MISSolutionID, oAction.ID, false, constants
							.PERIODS.FUTURE_ID);
					} else {
						this.getOwnerComponent().getTextObjectDialogHelper().showAction(oAction
								.MISSolutionID, oAction.ID, constants.PERIODS.FUTURE_ID)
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
					return true;

				}.bind(this));
			}.bind(this));
		},


		onStatusChanged: function(oEvent) {
			let sCurrentStatusID = this._editModel.getProperty("/action/StatusID");
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oldStatus = "";

			if (sCurrentStatusID === constants.ACTION_STATUS.CLOSED || sCurrentStatusID === constants.ACTION_STATUS
				.CANCELED) {
				let taskTable;
				let taskCount = 0;

				taskTable = this._editModel.getProperty("/action/Tasks");

				for (let i = 0; i < taskTable.length; i++) {
					if (taskTable[i].StatusID === constants.ACTION_STATUS.DRAFT || taskTable[i].StatusID === constants.ACTION_STATUS.STARTED) {
						taskCount = taskCount + 1;
					}
				}

				this._editModel.setProperty("/action/ActiveTaskCounter/AccessCounter", taskCount);
				if (taskCount !== 0) {
					if (sCurrentStatusID === constants.ACTION_STATUS.CLOSED) {
						this.showErrorMessage(oBundle.getText("validationtext"));
					} else {
						this.showErrorMessage(oBundle.getText("validationTextCancelled"));
					}
					Log.error(oBundle.getText("opentasktext"));
					oldStatus = oEvent.getSource().getBindingContext().getProperty("StatusID");
					this._editModel.setProperty("/action/StatusID", oldStatus);
					this._oViewModel.setProperty("/bEndDateEditable", false);
					this._editModel.setProperty("/action/EndDate", constants.GENERAL.END_OF_TIME);
				}
			}


			//when changing the status to done or canceled the user can define a enddate manually, otherwise end of time is used
			if (sCurrentStatusID === constants.ACTION_STATUS.CLOSED || sCurrentStatusID === constants.ACTION_STATUS
				.CANCELED) {
				if (this._oViewModel.getProperty("/bEndDateEditable") === false && oldStatus === "") {
					//enable the endDate field and default it to today
					this._oViewModel.setProperty("/bEndDateEditable", true);
					let oTodayDate = this.getOwnerComponent().getModel("textObjectRules").getProperty(
						"/DefaultStartdate");
					this._editModel.setProperty("/action/EndDate", oTodayDate);
					let oCurrentPeriod = this.getModel("periodsModel").getReportPeriod(this._sMISSolutionID);
					let sStartDate = this._editModel.getProperty("/action/StartDate");
					if (oCurrentPeriod) {
						if (sStartDate < oCurrentPeriod.StartDate) {
							this._oViewModel.setProperty("/bEndDateMinDate", oCurrentPeriod.StartDate);
						} else {
							this._oViewModel.setProperty("/bEndDateMinDate", sStartDate);
						}
						this._oViewModel.setProperty("/bEndDateMaxDate", oTodayDate);
					}
				}
			} else {
				this._oViewModel.setProperty("/bEndDateEditable", false);
				this._editModel.setProperty("/action/EndDate", constants.GENERAL.END_OF_TIME);
			}
		},

		onActionDueDateChanged: function(oEvent) {
			if (this._editModel.getProperty("/action/DueDate").getTime() < this._editModel.getProperty("/action/StartDate").getTime()) {
				this._editModel.setProperty("/action/DueDate", null);
				this.getModel("viewModel").setProperty("/oMaxTaskDueDate", oEvent.getSource().getDateValue());
				MessageToast.show(this.getModel("i18n").getResourceBundle().getText(
					"misTextObjectDetailDueDateErrorMessage"));
				return;
			}
			this.getModel("viewModel").setProperty("/oMaxTaskDueDate", oEvent.getSource().getDateValue());
		},

		onActionStartDateChanged: function(oEvent) {
			this.getModel("viewModel").setProperty("/oActionStartDate", oEvent.getSource().getDateValue());
			this.getModel("viewModel").setProperty("/oMaxTaskDueDate", oEvent.getSource().getDateValue());
			if (this._editModel.getProperty("/action/DueDate") && (this._editModel.getProperty("/action/DueDate").getTime() < this._editModel.getProperty(
					"/action/StartDate").getTime())) {
				this._editModel.setProperty("/action/DueDate", null);
				MessageToast.show(this.getModel("i18n").getResourceBundle().getText(
					"misTextObjectDetailDueDateErrorMessage"));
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

		onChangeStarredStatusIcon: function(oEvent) {
			let oSource = oEvent.getSource();
			let oContext = oSource.getBindingContext();
			let iStarredStatus = oContext.getProperty("RelatedActionStarred");
			let oModel = oSource.getModel();
			let actionPath = this._oRelatedActionsTable.getBindingContext().getPath();
			let relatedActionObjUpdPath = oContext.getPath();
			let relatedActionCreatePath = actionPath + "/RelatedActionsOnlyStarred";
			if (iStarredStatus) {
				oModel.update(relatedActionObjUpdPath, {
					RelatedActionStarred: true
				}, {
					refreshAfterChange: true
				});
			} else {
				oModel.create(relatedActionCreatePath, {
					ObjIDTo: oContext.getProperty("ObjIDTo"),
					MISSolutionIDTo: oContext.getProperty("MISSolutionIDTo"),
					RelatedActionStarred: true
				}, {
					refreshAfterChange: true
				});
			}
		},


		onToggleStarredOnly: function(oEvent) {
			this._oViewModel.setProperty("/bStarredFilterActive", (this._oViewModel.getProperty("/bStarredFilterActive")) ?
				false : true);
			this.bindStarredRelatedActionTable();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////


		_dataForConfirmAssessment: function(oODataModel, oAction) {
			let mActionData = {},
				oModel = this.getModel();
			//cleanup of the fetched action
			let mAction = jQuery.extend(true, {}, oAction);
			let mUser = this._getCurrentUser();
			mActionData = ODataHelper.odata2json(oODataModel, ["__metadata"], mAction);


			["__metadata",
				"ChangeProperties",
				"NotificationProperties",
				"ForceUpdate",
				"ChangedBy",
				"ChangedByFirstName",
				"ChangedByLastName",
				"CurrentVersion",
				"ReportDefinitionFilter",
				"InclSublevels",
				"OrgName",
				"OriginArea",
				"Outcome",
				"OutcomeColor",
				"OutcomeIcon",
				"PersonResp",
				"Perspective",
				"ScorecardPositionSort",
				"SharedOrgID",
				"SharedOrgName",
				"Shared",
				"Status",
				"StatusColor",
				"StatusIcon",
				"Inactive",
				"Breadcrumbs",
				"Shares",
				"Move",
				"RelatedActions",
				"RelatedActionsIncludingClosed",
				"RelatedActionsOnlyStarred",
				"Restriction",
				"RelatedStrategicObjectives",
				"Attachments",
				"Versions",
				"Links",
				"ScorecardPositions",
				"RelatedRisks",
				"RelatedRiskTrm",
				"RelatedRiskIssues",
				"RelatedIndicators",
				"RelatedMeetings",
				"AccessCount",
				"RelatedMeetingTopics",
				"PersonResponsible",
				"RiskIssueFilter",
				"RiskFilter",
				"PerspectivesVH",
				"RelatedPublishedRisks",
				"RelatedFindings",
				"ActiveTaskCounter"
			].forEach(function(sProperty) {
				delete mActionData[sProperty];
			});

			mActionData.Tasks.forEach(function(mTask, iSequence) {

				mTask.Sequence = iSequence;

				// The following properties will be removed from the data before sending it to the back-end
				[
					"allowUp",
					"allowDown",
					"__metadata",
					"OutcomeColor",
					"OutcomeIcon",
					"StatusColor",
					"StatusIcon",
					"Outcome",
					"PersonResponsibles",
					"Status"
				].forEach(function(sProperty) {
					delete mTask[sProperty];
				});

				// Responsibles are handled outside
				//delete mTask.Responsibles;

				// Fill missing data for the tasks from the action
				mTask.ActionID = mTask.ActionID ? mTask.ActionID : mActionData.ID;
				mTask.MISSolutionID = mTask.MISSolutionID ? mTask.MISSolutionID : mActionData.MISSolutionID;
				mTask.OrgID = mTask.OrgID ? mTask.OrgID : mActionData.OrgID;
				mTask.PeriodID = mTask.PeriodID ? mTask.PeriodID : mActionData.PeriodID;
			});
			let aPersopnResponsibles = [];
			mActionData.PersonResponsibles.forEach((oPersonField, i) => {
				mActionData.PersonResponsibles[i] = {
					UserID: oPersonField.UserID
				};
			});
			mActionData.Tasks.map(oItem => oItem.Responsibles).forEach((oPersonField, i) => {
				mActionData.Tasks[i].Responsibles = oPersonField.map(mResponsible => {
					// Strip additional information from the responsibles, only UserID is needed
					return {
						UserID: mResponsible.UserID
					};
				});
			});

			/*mActionData.ForceUpdate = true;
			mActionData.UpdateFollowingVersions = true;*/
			return mActionData;
		},
		onConfirmAssessment: function(oEvent) {
			this._oViewModel.setProperty("/sButtonClicked", oEvent.getSource().getProperty("text"));
			this._setViewBusy(true);

			let oODataModel = this.getView().getModel();
			let oAction = this.getView().getBindingContext().getObject();
			let oModel = this.getModel();

			this._fetchActionToCopy(oODataModel, oAction.ID, oAction.PeriodID, oAction.MISSolutionID).then(function(
				mPayload) {

				let oBundle = this.getModel("i18n").getResourceBundle();

				this.getModel().create("/ActionSet", mPayload, {
					success: function(oData) {
						this.showSuccessMessage(oBundle.getText("successMessageConfirmAssessText"));
						this.getView().setBindingContext(null);
						this.refreshTextObject();
						this._setViewBusy(false);
					}.bind(this),
					error: function(oError) {
						this._setViewBusy(false);
						let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
						this.showErrorMessage(oErrorDetails.sMessage);
						//this.getRouter().navToAction(oData.MISSolutionID, oData.ID, true, oData.PeriodID, true);
						TextObjectDetailController.prototype.onEdit.apply(this, arguments);
					}.bind(this)
				});
			}.bind(this));
		},
		/**
		 * called when the user presses the "copy" button.
		 * let the user select and org unit and navigate to the new action page.
		 */
		onCopy: function() {
			let oPromise = this._selectOrgUnitAndPerspective();
			oPromise.then(function onResolve(mSelected) {
				this._createActionCopy(mSelected);
			}.bind(this));
		},

		_createActionCopy: function(mSelected) {
			this._setViewBusy(true);
			this._oViewModel.setProperty("/sButtonClicked", "Copy");

			let oODataModel = this.getView().getModel();
			let oAction = this.getView().getBindingContext().getObject();

			this._fetchActionToCopy(oODataModel, oAction.ID, oAction.PeriodID, oAction.MISSolutionID).then(function(
				mPayload) {
				mPayload.CopyProperties = {
					"RefID": oAction.ID,
					"RefPeriodID": oAction.PeriodID,
					"RefSolutionID": oAction.MISSolutionID
				};
				mPayload.MISSolutionID = mSelected.SolutionID;
				mPayload.OrgID = mSelected.OrgID;
				mPayload.PerspectiveID = mSelected.PerspectiveID;
				mPayload.StrategicPillarID = mSelected.StrategicPillarID;

				let oBundle = this.getModel("i18n").getResourceBundle();

				this.getModel().create("/ActionSet", mPayload, {
					success: function(oData) {
						this._setViewBusy(false);
						this.showSuccessMessage(oBundle.getText("actionCopyOfActionSuccess"));

						if (this._isRunningInDialog()) {
							this.shownInDialog(this._sMISSolutionID, oData.ID, oData.PeriodID, this._fnCloseDialog);
						} else {
							this.getRouter().navToAction(oData.MISSolutionID, oData.ID, true, oData.PeriodID, true);
						}

					}.bind(this),
					error: function(oError) {
						this._setViewBusy(false);
						let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
						this.showErrorMessage(oErrorDetails.sMessage);
					}.bind(this)
				});
			}.bind(this));
		},

		onDelete: function() {
			const mTextObject = this.getView().getBindingContext().getProperty("");
			if (mTextObject.Published) {
				// Special case for published items: Do not allow delete and show dialog
				Dialogs.info({
					title: "{i18n>actionPublishedCannotDeleteTitle}",
					content: new Text({
						text: "{i18n>actionPublishedCannotDeleteText}"
					}),
					parent: this.getView()
				});

			} else {
				TextObjectDetailController.prototype.onDelete.apply(this, arguments);
			}
		},

		/**
		 * Entry function override
		 * Get called when the router wants to create a new action object.
		 * @param  {object} oEvent event params
		 */
		_onNavigatedToNewTextObject: function(oEvent) {
			this._oRelatedActionsTable.unbindItems();

			if (TextObjectDetailController.prototype._onNavigatedToNewTextObject) {
				TextObjectDetailController.prototype._onNavigatedToNewTextObject.apply(this, arguments);
			}

			this.onSwitchedToCreateMode(constants.TEXT_OBJECT_TYPES.ACTION);

			let oODataModel = this.getOwnerComponent().getModel();
			let oQuery = oEvent.getParameter("query");
			this.getModel("viewModel").setProperty("/oActionStartDate", new Date());
			this._bPutOnOverview = false;
			this._bPutOnStrategicPillar = false;
			if (oQuery) {
				if (oQuery.copyTextObjectID && oQuery.copyPeriodID) {
					this._fetchActionToCopy(
						oODataModel, oQuery.copyTextObjectID, oQuery.copyPeriodID, oQuery.copySolutionID
					);
				}

				this._bPutOnOverview = oQuery.overview === "true";
				this._bPutOnStrategicPillar = oQuery.strategicPillar === "true";
			}
		},

		/**
		 * get the data from the url query parameter and fetch the action object to
		 * prefill the UI with its data.
		 * @param  {object} oODataModel   the odata model
		 * @param  {string} sTextObjectID id of the action that will be fetched
		 * @param  {string} sPeriodID     id of the period of the action that will be fetched
		 * @param  {string} sSolutionID   id of the solution that will be fetched
		 *
		 * @return {Promise} Promise when copied Action is fetched
		 */
		_fetchActionToCopy: function(oODataModel, sTextObjectID, sPeriodID, sSolutionID) {
			return new Promise(function(fnResolve, fnReject) {
				this._clearFocusSubjectInputTimeout();
				let oKey = {
					"SharedOrgID": constants.GENERAL.NO_SHARED_ORGID,
					"MISSolutionID": sSolutionID,
					"ID": sTextObjectID,
					"PeriodID": sPeriodID
				};
				let sPath = this.getModel().createKey("/ActionSet", oKey);
				this._setViewBusy(true);
				let oActionCopy;
				oODataModel.read(sPath, {
					urlParameters: {
						"$expand": this.getExpandsForViewBinding()
					},
					success: function(oData) {
						if (this._oViewModel.getProperty("/sButtonClicked") === this.getOwnerComponent().getModel("i18n")
							.getResourceBundle()
							.getText(
								"riskConfirmAssessment")) {
							oActionCopy = this._dataForConfirmAssessment(oODataModel, oData);
						} else {
							oActionCopy = this._copyActionFields(oODataModel, oData);
						}
						this._setViewBusy(false);
						fnResolve(oActionCopy);
					}.bind(this),
					error: function(oError) {
						this._setViewBusy(false);
						fnReject();
					}.bind(this)
				});
			}.bind(this));
		},

		/**
		 * copy selected fields from the given action object into the current context
		 * @param  {object} oODataModel		the odata model to set the property in
		 * @param  {object} oAction  		the source action object to take the values of the fields from
		 *
		 * @return {object} Copied Action Object
		 */
		_copyActionFields: function(oODataModel, oAction) {
			let mActionCopy = {},
				oModel = this.getModel();
			if (!oAction) {
				Log.error("copy of action fields not possible because no source ACTION provided");
				return null;
			}

			//cleanup of the fetched action
			let mAction = jQuery.extend(true, {}, oAction);
			let mUser = this._getCurrentUser();
			mAction = ODataHelper.odata2json(oODataModel, ["__metadata"], mAction);

			mActionCopy.Subject = oAction.Subject + " (Copy)";
			mActionCopy.MISSolutionID = this._sMISSolutionID;
			mActionCopy.PeriodID = this._sPeriodID;
			//mActionCopy.OrgID = this._sOrgUnitID; -- Get OrgID from Dialog
			mActionCopy.StartDate = new Date();
			mActionCopy.DueDate = new Date();
			mActionCopy.InitialDueDate = new Date();

			mActionCopy.EndDate = constants.GENERAL.END_OF_TIME;
			mActionCopy.OutcomeID = constants.ACTION_COMPLETION_RATE.COPY_OUTCOME;
			mActionCopy.PriorityID = constants.ACTION_COMPLETION_RATE.COPY_PRIORITY;
			mActionCopy.CompletionRate = constants.ACTION_COMPLETION_RATE.COPY_DEFAULT;
			mActionCopy.Grouping = oAction.Grouping;
			mActionCopy.PersonResp = oAction.PersonResp;
			mActionCopy.PersonResponsibles = [oModel.getProperty("/UserVHSet('" + mUser.UserID + "')")];
			mActionCopy.Description = oAction.Description;
			mActionCopy.PurposeDesiredOutcome = oAction.PurposeDesiredOutcome;
			mActionCopy.DescribeAction = oAction.DescribeAction;
			mActionCopy.Comments = oAction.Comments;
			mActionCopy.StatusID = constants.ACTION_STATUS.DRAFT;

			if (mActionCopy.PersonResponsibles === undefined) {

				mActionCopy.PersonResponsibles = oAction.PersonResponsibles;
			}

			//DONE 3 or CANCELED 4  -> WAIT 1
			/*	if (
					oAction.StatusID === constants.ACTION_STATUS.CLOSED ||
					oAction.StatusID === constants.ACTION_STATUS.CANCELED
				) {
					mActionCopy.StatusID = constants.ACTION_STATUS.DRAFT;
				} else {
					mActionCopy.StatusID = oAction.StatusID;
				}*/

			// Perspective special case: CAnnot be copied across solutions
			if (this._sMISSolutionID === oAction.MISSolutionID) {
				mActionCopy.PerspectiveID = oAction.PerspectiveID;
				mActionCopy.PerspectiveShort = oAction.PerspectiveShort;
				mActionCopy.StrategicPillarID = oAction.StrategicPillarID;
				mActionCopy.StrategicPillarShort = oAction.StrategicPillarShort;
			}

			//cleanup the tasks for copy
			if (mAction.Tasks) {
				for (let i = 0; i < mAction.Tasks.length; i++) {
					delete mAction.Tasks[i].ActionID;
					delete mAction.Tasks[i].ID;
					delete mAction.Tasks[i].Version;
					mAction.Tasks[i].OrgID = this._sOrgUnitID;

					if (mAction.Tasks[i].DueDate) {
						mAction.Tasks[i].DueDate = new Date();
					}
				}
			}
			mActionCopy.Tasks = mAction.Tasks;

			return mActionCopy;
		},

		/**
		 * Create an instance of the Link popover, configure the binding and display the popover.
		 * This is overwritten here because tasks and action detail both have links and the refresh is different for for both of them.
		 * @param  {object} oEvent Event param. Used to get a ref to the calling button.
		 */
		onShowExternalLinks: function(oEvent) {
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			this._getPopovers().showExternalLinks(oButton, sPath + "/Links", this._isEditAllowed(), this._isAuthEdit(),
				function onAfterCountChange() {
					let aRefreshCommands = [];
					if (sPath.startsWith("/ActionSet")) {
						//only refresh for links on the original Action, NOT FOR TASK
						aRefreshCommands.push(this._getTextObjectUtil().getCountCommand("Links"));
					}
					this.refreshCounts(this.getModel(), aRefreshCommands, sPath);
				}.bind(this)
			);
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.ACTION;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForActionInMISSolution(this._sTextObjectID, this._sMISSolutionID, this
				._sPeriodID);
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
			return this.getModel().createKey("/ActionVersionSet", oKey);
		},

		/**
		 * @param {object} oODataModel the OData model
		 * @param {object} oRouter unused
		 * @param {object} oSettingsModel unused
		 * @param {object} oTextObjectRules the text object rules
		 * @return {object}  the prefilled new entry context to bind the view to in case of create mode
		 */
		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			this._switchModel(true);

			let oStartDate = oTextObjectRules.getProperty("/DefaultStartdate");
			if (this._sPeriodID === constants.PERIODS.REPORT_ID) {
				oStartDate = oTextObjectRules.getProperty("/DefaultStartdateReport");
			}

			const mUser = this._getCurrentUser();
			const oContext = oODataModel.createEntry(this.getTextObjectCreatePath(), {
				properties: {
					Subject: "",
					MISSolutionID: this._sMISSolutionID,
					PeriodID: this._sPeriodID,
					OrgID: this._sOrgUnitID,
					StatusID: "1",
					OutcomeID: "1",
					CompletionRate: "000",
					StartDate: oStartDate,
					EndDate: constants.GENERAL.END_OF_TIME,
					PersonResp: [],
					PersonResponsible: [],
					PersonResponsibles: []
				}
			});
			return oContext;
		},

		onValueHelpPerson: function(oEvent) {
			let oInput = oEvent.getSource();
			let oContext = oInput.getBindingContext("editModel");

			let oValueHelps = new ValueHelps(this.getModel());
			oValueHelps.openUserValueHelp(
				this.getOwnerComponent().getContentDensityClass(),
				function(oUser) {
					if (!oUser) {
						return;
					}

					oInput.setValue(oUser.FirstName + " " + oUser.LastName);
					oContext.getModel().setProperty("PersonResponsible", jQuery.extend({}, oUser), oContext);
					oInput.data("userId", oUser.UserID);
				},
				/* onCancel: */
				undefined,
				/* tokens: */
				undefined // oInput.getTokens()
			);
		},


		onValueHelpResponsibles: function(oEvent) {
			this.valueHelpResponsibles(oEvent, true, "Responsibles");
		},

		valueHelpResponsibles: function(oEvent, bMultiSelection, sPath) {
			let oInput = oEvent.getSource();
			let oContext = oInput.getBindingContext("editModel");

			let oValueHelps = new ValueHelps(this.getModel());
			oValueHelps.openUserValueHelp(
				this.getOwnerComponent().getContentDensityClass(),
				function(vUser) {
					if (!vUser) {
						return;
					}

					if (bMultiSelection) {
						// for multi input the value help returns rows and not User objects so we have to extract the "user" objects
						vUser = vUser.map(function(oUser) {
							let mUser = oUser.data("row");
							if (!mUser) {
								// TODO: This workaround should be replaced and made sure the data is available

								let aName = oUser.getText().split(" ");
								mUser = {
									UserID: oUser.getKey(),
									FirstName: aName.shift(),
									LastName: aName.join(" ")
								};
							}
							return mUser;
						});
					}

					oContext.getModel().setProperty(sPath, vUser, oContext);
				},
				/* onCancel: */
				undefined,
				oInput.getTokens(),
				bMultiSelection
			);
		},


		onTaskPanelExpand: function(oEvent) {
			if (this.getModel("viewModel").getProperty("/bEditable") === false) {
				return;
			}

			//fix for defective MultiInput control. it has to be rerendered after size changes.
			if (oEvent.getParameter("expand") === true) {
				/* eslint-disable sap-timeout-usage */
				this._expandTimeout = setTimeout(function() {
					/* eslint-enable sap-timeout-usage */
					clearTimeout(this._expandTimeout);
					this._oTasksPanel.invalidate();
				}.bind(this), 400); //400ms because the animation in css takes that long
			} else {
				clearTimeout(this._expandTimeout);
			}
		},

		onTaskTableUpdated: function() {},

		onCreateNewTask: function() {
			let mDefaults = {
				Subject: "",
				Responsibles: [
					this._getCurrentUser()
				],
				StatusID: "1",
				OutcomeID: "1"
			};

			// Create topic in JSON model
			let iNewIndex = this._editModel.getProperty("/action/Tasks").push(mDefaults) - 1;

			this._editModel.setProperty("/action/Tasks/" + iNewIndex + "/Sequence", iNewIndex + 1);

			let aTasks = this._editModel.getProperty("/action/Tasks");
			this._renewTaskSequence(aTasks);
			this._editModel.setProperty("/action/Tasks", aTasks);
			let oI18nModel = this.getModel("i18n");
			let sTtaskCount = iNewIndex + 1;
			//Active Counter also updated
			let sActiveCount = this._editModel.getProperty("/action/ActiveTaskCounter/AccessCounter") + 1;
			this._editModel.setProperty("/action/ActiveTaskCounter/AccessCounter", sActiveCount);

			if (this._oViewModel.getProperty("/bActiveTaskOnly")) {
				//Access Counter update reflects only if 'Active Only' button is pressed
				sTtaskCount = sActiveCount;
			}
			let sTaskText = oI18nModel.getResourceBundle().getText("generalTasks");
			let taskText = sTaskText + " (" + sTtaskCount + ")";
			this._oTasksPanel.setProperty("headerText", taskText);

			//this._oTasksPanel.getBinding("headerText").refresh(true);
			this._checkTaskSequenceButtons(aTasks);

			setTimeout(function() {
				let oInput = this._oTasksTable.getItems()[iNewIndex].getCells()[0];
				if (oInput instanceof sap.m.Input) {
					oInput.focus();
				}
			}.bind(this), 0);
		},

		onTaskDelete: function(oEvent) {
			let oContext = oEvent.getSource().getBindingContext("editModel");
			let sEditPath = oContext.getPath();
			let iEditIndex = sEditPath.substr(sEditPath.lastIndexOf("/") + 1);

			let aTasks = oContext.getModel().getProperty("/action/Tasks");
			aTasks.splice(iEditIndex, 1);
			this._checkTaskSequenceButtons(aTasks); //Tasks will be set to the model in this method
			let oI18nModel = this.getModel("i18n");
			let sTaskCount = aTasks.length;
			//Active Counter also updated
			let sActiveCount = this._editModel.getProperty("/action/ActiveTaskCounter/AccessCounter") - 1;
			this._editModel.setProperty("/action/ActiveTaskCounter/AccessCounter", sActiveCount);

			if (this._oViewModel.getProperty("/bActiveTaskOnly")) {
				//Access Counter update reflects only if 'Active Only' button is pressed
				sTaskCount = sActiveCount;
			}

			let sTaskText = oI18nModel.getResourceBundle().getText("generalTasks");
			let taskText = sTaskText + " (" + sTaskCount + ")";
			this._oTasksPanel.setProperty("headerText", taskText);

			//this._oTasksPanel.getBinding("headerText").refresh(true);
		},

		onTaskStatusChange: function(oEvent) {
			// if selected key is 'Done' or 'Cancelled' then decrease count of header text
			if (oEvent.getSource().getSelectedKey() === constants.ACTION_STATUS.CLOSED || oEvent.getSource().getSelectedKey() === constants.ACTION_STATUS
				.CANCELED) {

				let sTaskCount = this._editModel.getProperty("/action/ActiveTaskCounter/AccessCounter") - 1;
				this._editModel.setProperty("/action/ActiveTaskCounter/AccessCounter", sTaskCount);

				if (this._oViewModel.getProperty("/bActiveTaskOnly")) {
					// set header only if 'Active Only' is pressed
					let oI18nModel = this.getModel("i18n");
					let sTaskText = oI18nModel.getResourceBundle().getText("generalTasks");
					let taskText = sTaskText + " (" + sTaskCount + ")";
					this._oTasksPanel.setProperty("headerText", taskText);
				}
			}
		},

		onViewBoundToTextObject: function(oOdataModel, oTextObject) {
			if (TextObjectDetailController.prototype.onViewBoundToTextObject) {
				TextObjectDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}

			const oViewModel = this.getModel("viewModel");
			this._switchModel(false);

			this.byId("richtexteditor").setExpanded(false);

			//only enabled if in final state
			const bCanEdit = oTextObject.ChangeProperties.CanEdit;
			this._oViewModel.setProperty("/bCanEdit", bCanEdit);

			oViewModel.setProperty("/bPublished", oTextObject.Published);
			this.getModel("viewModel").setProperty("/oMaxTaskDueDate", oTextObject.DueDate);
			this.getModel("viewModel").setProperty("/oActionStartDate", oTextObject.StartDate);
			oViewModel.setProperty("/bActionsFilterActive", false);
			oViewModel.setProperty("/bActiveTaskOnly", true);
			oViewModel.setProperty("/bStarredFilterActive", false);
			oViewModel.setProperty("/bCanRemoveRelated", oTextObject.ChangeProperties.CanDeleteRelatedAction);
			this.byId("starredFilterButton").setPressed(false);
			this.byId("starredFilterButton").setEnabled(true);
			oViewModel.setProperty("/bIsAuthEdit", this._isAuthEdit());
			this.bindRelatedActionTable();
			this._getFavIndicator(oTextObject);
			if (this._bSwitchToEditMode === true) {
				this._bSwitchToEditMode = false;
				this.onEdit();
			}
		},

		_switchToNewMode: function() {
			TextObjectDetailController.prototype._switchToNewMode.apply(this, arguments);
			this.byId("idRelatedActionsPanel").setVisible(false);
		},


		/**
		 * handles the selected radio button and enables the confirm button
		 * @param {object} event the selected radio button
		 */
		handleSaveOptionSelect: function(event) {
			if (event.getParameter("selectedIndex") === 0) {
				this.updateFutureVersions = false;
			} else {
				this.updateFutureVersions = true;
			}
		},

		updateFutureVersions: false,

		onSave: function() {
			const oModel = this.getView().getModel();
			const oContext = this.getView().getBindingContext();
			this.getModel("viewModel").setProperty("/bIsEdit", false);
			const bCurrentVersion = oContext.getProperty("CurrentVersion");
			const sPeriodID = oContext.getProperty("PeriodID");
			this.updateFutureVersions = false;
			let bForceUpdate = true;

			this._oViewModel.setProperty("/bEnabledConfirm", false);

			let pChangePublished;
			// Workaround as it seems that the time could change
			let oEditEndDate = this._editModel.getProperty("/action/EndDate");
			let oOrigEndDate = oContext.getProperty("EndDate");
			if (oContext.getProperty("Published") &&
				oEditEndDate.getFullYear() !== oOrigEndDate.getFullYear() &&
				oEditEndDate.getMonth() !== oOrigEndDate.getMonth() &&
				oEditEndDate.getDate() !== oOrigEndDate.getDate()
			) {
				pChangePublished = Dialogs.confirm({
					content: new Text({
						text: "{i18n>actionPublishAfterSaveDialogText}"
					}),
					controller: this,
					title: "{i18n>actionPublishAfterSaveDialogTitle}",
					models: {
						i18n: this.getView().getModel("i18n"),
						viewModel: this.getView().getModel("viewModel")
					},
					confirm: {
						text: "{i18n>appOKButtonText}"
					},
					reject: {
						text: "{i18n>appCancelButtonText}"
					}
				});
			} else {
				bForceUpdate = false;
				pChangePublished = Promise.resolve();
			}

			let pChangeNotCurrent;
			if (!bCurrentVersion && (sPeriodID === constants.PERIODS.CURRENT_ID || sPeriodID === constants.PERIODS
					.REPORT_ID)) {
				pChangeNotCurrent = Dialogs.confirm({
					content: "mis.features.action.ConfirmSaveNotCurrent",
					controller: this,
					title: "{i18n>actionConfirmSaveOldVersionTitle}",
					models: {
						i18n: this.getView().getModel("i18n"),
						viewModel: this.getView().getModel("viewModel")
					},
					confirm: {
						text: "{i18n>appSaveButtonText}"
					},
					reject: {
						text: "{i18n>appCancelButtonText}"
					}
				});
			} else {
				this.updateFutureVersions = false;
				pChangeNotCurrent = Promise.resolve();
			}



			return pChangePublished.then(function() {
					pChangeNotCurrent.then(function() {
						this._editModel.setProperty("/action/UpdateFollowingVersions", this
							.updateFutureVersions);
						ErrorHandler.removeMessagesForPath("/action");
						ErrorHandler.removeMessagesForContext(oContext);
						this._storeData(false, bForceUpdate, function() {
							if (bCurrentVersion && sPeriodID === constants.PERIODS.REPORT_ID) {
								Dialogs.info({
									title: "{i18n>generalMessageApplyOnSaveCurrentFutureTitle}",
									content: new Text({
										text: "{i18n>generalMessageApplyOnSaveCurrentFutureText1} {PeriodName} {i18n>generalMessageApplyOnSaveCurrentFutureText2}"
									}),
									parent: this.getView()
								});
							}
						}.bind(this));
					}.bind(this), function() {
						// If not current Version was canceled, then also not save
					});
				}.bind(this),
				function() {
					// If should not published update, then also dont save
				});

		},

		onCreate: function() {
			let oContext = this.getView().getBindingContext();
			ErrorHandler.removeMessagesForPath("/action");
			ErrorHandler.removeMessagesForContext(oContext);

			this._storeData(true, false);
		},

		getLatestVersionLink: function() {
			return this.getRouter().urlForActionInMISSolution(this.getView().getBindingContext().getProperty("ID"), this
				.getMISSolutionID(),
				constants.PERIODS.FUTURE_ID);
		},

		onEdit: function() {
			const oContext = this.getView().getBindingContext();
			this.getModel("viewModel").setProperty("/bIsEdit", true);
			const bCurrentVersion = oContext.getProperty("CurrentVersion");
			const sPeriodID = oContext.getProperty("PeriodID");

			let pSwitchToEdit;
			if (!bCurrentVersion && (sPeriodID === constants.PERIODS.CURRENT_ID || sPeriodID === constants.PERIODS
					.REPORT_ID)) {
				pSwitchToEdit = Dialogs.confirm({
					content: "mis.features.action.ConfirmEditNotCurrent",
					controller: this,
					title: "{i18n>actionConfirmEditOldVersionTitle}",
					models: {
						i18n: this.getView().getModel("i18n")
					},
					confirm: {
						text: "{i18n>generalEditButtonText}"
					},
					reject: {
						text: "{i18n>appCancelButtonText}"
					}
				});
			} else {
				pSwitchToEdit = Promise.resolve();
			}

			return pSwitchToEdit.then(function() {
				this._createEditModel();
				ErrorHandler.removeMessagesForPath("/action");
				ErrorHandler.removeMessagesForContext(oContext);
				TextObjectDetailController.prototype.onEdit.apply(this, arguments);
			}.bind(this), function() {
				// Do nothing if not confirmed
			});
		},

		onCancelEdit: function() {
			this.getModel("viewModel").setProperty("/bIsEdit", false);
			let oContext = this.getView().getBindingContext();
			ErrorHandler.removeMessagesForPath("/action");
			ErrorHandler.removeMessagesForContext(oContext);
			this._oRelatedActionsTable.unbindItems();
			this._switchModel(false);
			//this.getRouter().navToAction(this._sMISSolutionID, this._sTextObjectID, true, this._sPeriodID);
			//this.refreshTextObject();
			return TextObjectDetailController.prototype.onCancelEdit.apply(this, arguments);
		},

		onCancelCreate: function() {
			let oContext = this.getView().getBindingContext();
			ErrorHandler.removeMessagesForPath("/action");
			ErrorHandler.removeMessagesForContext(oContext);
			this._oTasksTable.unbindElement("editModel");
			this._oRelatedActionsTable.unbindItems();
			this.byId("editForm").unbindElement("editModel");
			this.byId("richtexteditor").unbindElement("editModel");
			return TextObjectDetailController.prototype.onCancelCreate.apply(this, arguments);
		},

		onDataFetchedBeforeEdit: function(oODataModel, oData) {
			let oModel = this.getView().getModel();

			this._switchModel(true);
			this._editModel.setProperty("/currentUser", this._getCurrentUser());

			let mAction = jQuery.extend(true, {}, this.getView().getBindingContext().getProperty(""));
			mAction = ODataHelper.odata2json(oModel, ["__metadata"], mAction);

			this._renewTaskSequence(mAction.Tasks);

			this._editModel.setProperty("/action", mAction);
			this._oViewModel.setProperty("/bEndDateEditable", false);
			this._checkTaskSequenceButtons(this._editModel.getProperty("/action/Tasks"));

			//only enabled reopen button if in final state
			this._oViewModel.setProperty("/bReopenVisible", mAction.StatusID === constants.ACTION_STATUS.CLOSED || mAction
				.StatusID ===
				constants.ACTION_STATUS.CANCELED);
		},

		_createEditModel: function() {
			if (this._editModel) {
				this._editModel.destroy();
			}
			// Initialize editmode model
			let mUser = this._getCurrentUser();
			this._editModel = new JSONModel({
				currentUser: mUser,
				action: {
					MISSolutionID: this._sMISSolutionID,
					PeriodID: this._sPeriodID,
					OrgID: this._sOrgUnitID,
					StartDate: this.getOwnerComponent().getModel("textObjectRules").getProperty(
						"/DefaultStartdate"),
					EndDate: constants.GENERAL.END_OF_TIME,
					PersonResp: [mUser.UserID],
					PersonResponsible: [mUser],
					PersonResponsibles: [mUser],
					OutcomeID: "1",
					PriorityID: "5",
					CompletionRate: "000",
					StatusID: constants.ACTION_STATUS.DRAFT,
					RelatedActions: [],
					Tasks: [],
					ActiveTaskCounter: {
						AccessCounter: 0
					},
					Description: this._setRTEValue()
				}
			});
			this.getView().setModel(this._editModel, "editModel");
			this._oViewModel.setProperty("/bEndDateEditable", false);
		},

		_setRTEValue: function() {
			let oRTE = this.byId("richtexteditor");
			if (oRTE) {
				return "<table border='1' style='border-collapse: collapse; width: 100%'>" +
					"<tr><th style='width:20%; text-align:left'>Date</th><th style='width:80%; text-align:left'>Status, Progress, Change of Due Date, etc.</th></tr>" +
					"<tr><td> </td><td> </td></tr>" +
					"<tr><td> </td><td> </td></tr>" +
					"<tr><td> </td><td> </td></tr>" +
					"<tr><td> </td><td> </td></tr>" +
					"<tr><td> </td><td> </td></tr>" +
					"<tr><td> </td><td> </td></tr>" +
					"</table>";
			}
			return "";
		},

		_switchModel: function(bJSON) {
			ErrorHandler.removeMessagesForPath("/action");
			if (bJSON) {
				if (!this.bReorderAttached && MISDevice.supportsDragAndDrop()) {
					this._oTasksTable.attachEvent("reorder", this.onReorderTasksBound);
					this.bReorderAttached = true;
				}

				this._createEditModel();

				this._oTasksTable.bindElement({
					path: "/action",
					model: "editModel"
				});
				this.byId("editForm").bindElement({
					path: "/action",
					model: "editModel"
				});
				this.byId("richtexteditor").bindElement({
					path: "/action",
					model: "editModel"
				});
				this.byId("richtexteditor").bindProperty("value", {
					path: "Description",
					model: "editModel"
				});
				this._oTasksPanel.bindElement({
					path: "/action",
					model: "editModel"
				});
				this._oTasksPanel.bindProperty("headerText", {
					parts: ["Tasks", "ActiveTaskCounter"],
					model: "editModel",
					length: this._iMaxTaskBindingLength,
					formatter: this._formatterTaskCount
				});
				this._oTasksTable.bindItems({
					path: "Tasks",
					model: "editModel",
					length: this._iMaxTaskBindingLength
				});
				let sPath = "RelatedActions";
				if (this._oViewModel.getProperty("/bStarredFilterActive")) {
					sPath = "RelatedActionsOnlyStarred";
				}
				if (!this._sVersion) {
					this._oRelatedActionsTable.bindItems({
						path: sPath,
						template: this._oRelatedActionsTableTemplate,
						length: this._iMaxTaskBindingLength,
						parameters: {
							expand: "ObjLinkToAction,ObjLinkToAction/PersonResponsibles"
						}
					});
				}
			} else {
				this._oTasksTable.detachEvent("reorder", this.onReorderTasksBound);
				this.bReorderAttached = false;

				this._oTasksTable.unbindElement("editModel");
				this._oTasksPanel.unbindElement("editModel");
				this.byId("editForm").unbindElement("editModel");
				this.byId("richtexteditor").bindProperty("value", {
					path: "Description"
				});
				this.byId("richtexteditor").unbindElement("editModel");
				this._oTasksTable.bindItems({
					path: "Tasks",
					length: this._iMaxTaskBindingLength
				});
				this._oTasksPanel.bindProperty("headerText", {
					parts: ["Tasks", "ActiveTaskCounter"],
					length: this._iMaxTaskBindingLength,
					formatter: this._formatterTaskCount
				});
				let sPath = "RelatedActions";
				if (this._oViewModel.getProperty("/bStarredFilterActive")) {
					sPath = "RelatedActionsOnlyStarred";
				}
				if (!this._sVersion) {
					this._oRelatedActionsTable.bindItems({
						path: sPath,
						template: this._oRelatedActionsTableTemplate,
						length: this._iMaxTaskBindingLength,
						parameters: {
							expand: "ObjLinkToAction,ObjLinkToAction/PersonResponsibles"
						}
					});
				}
			}
		},

		_getCurrentUser: function(bIdOnly) {
			const mUser = ODataHelper.filterObject(
				bIdOnly ? ["UserID"] : ["EmailAddress", "FirstName", "LastName", "UserID"],
				false,
				this.getOwnerComponent().getModel("userContext").getProperty("/")
			);
			mUser.FullName = mUser.FirstName + " " + mUser.LastName;
			return mUser;
		},

		refreshCounts: function(oModel, aRefreshCommands, sPath) {
			if (TextObjectDetailController.prototype.refreshCounts) {
				TextObjectDetailController.prototype.refreshCounts.apply(this, arguments);
			}

			var sPath = (this._oViewModel.getProperty("/bStarredFilterActive")) ?
				"RelatedActionsOnlyStarred" :
				"RelatedActions";
			if (sPath === "RelatedActions") {
				sPath = (this._oViewModel.getProperty("/bActionsFilterActive")) ?
					"RelatedActionsIncludingClosed" :
					"RelatedActions";
			}
			this.refreshTextObject().then(
				function onSuccess(oData) {
					this._oRelatedActionsTable.getBinding("items").refresh(true);
					this.byId("idRelatedActionsTitle").bindProperty("text", {
						parts: ["i18n>generalRelatedActions", sPath],
						formatter: function(sText, aObjects) {
							aObjects = Array.isArray(aObjects) ? aObjects : [];
							return (sText || "") + " (" + aObjects.length + ")";
						}
					});
				}.bind(this),
				function onError() {

				}.bind(this));
		},

		onReorderTasks: function(oEvent) {
			let aTasks = this._editModel.getProperty("/action/Tasks");

			const iDraggedPosition = oEvent.getParameter("draggedPosition");
			const iDroppedPosition = oEvent.getParameter("droppedPosition");

			const aRemoved = aTasks.splice(iDraggedPosition, 1);
			aTasks.splice(iDroppedPosition, 0, aRemoved[0]);

			this._renewTaskSequence(aTasks);
			this._checkTaskSequenceButtons(aTasks);
			this._editModel.setProperty("/action/Tasks", aTasks);
		},


		_changeTaskSequence: function(oEvent, iDirection) {
			let oContext = oEvent.getSource().getBindingContext("editModel");
			let sPath = oContext.getPath();
			let iIndex = parseInt(sPath.substr(sPath.lastIndexOf("/") + 1), 10);

			let aTasks = this._editModel.getProperty("/action/Tasks");

			if (iDirection === -1 && iIndex > 0) {
				// Move up
				aTasks.splice(iIndex - 1, 2, aTasks[iIndex], aTasks[iIndex - 1]);

			} else if (iDirection === 1 && iIndex < aTasks.length - 1) {
				// Move down
				aTasks.splice(iIndex, 2, aTasks[iIndex + 1], aTasks[iIndex]);
			} else {
				// Cannot move topic
				return;
			}

			this._renewTaskSequence(aTasks);
			this._checkTaskSequenceButtons(aTasks);
		},

		_renewTaskSequence: function(aTasks) {
			if (!aTasks || aTasks.length === 0) {
				return;
			}
			// Renew Sequence
			aTasks.forEach(function(mTask, i) {
				mTask.Sequence = i;
			});
			this._editModel.setProperty("/action/Tasks", aTasks);
		},

		_checkTaskSequenceButtons: function(aTasks) {
			if (!aTasks || aTasks.length === 0) {
				return;
			}

			// Renew Sequence
			aTasks.forEach(function(mTask, i) {
				mTask.allowUp = true;
				mTask.allowDown = true;
			});
			aTasks[0].allowUp = false;
			aTasks[aTasks.length - 1].allowDown = false;
			this._editModel.setProperty("/action/Tasks", aTasks);
		},

		onTaskUp: function(oEvent) {
			this._changeTaskSequence(oEvent, -1);
		},

		onTaskDown: function(oEvent) {
			this._changeTaskSequence(oEvent, 1);
		},

		onDisplayActiveOnly: function() {
			let oI18nModel = this.getModel("i18n");
			if (!oI18nModel) {
				return "";
			}
			this._oViewModel.setProperty("/bActiveTaskOnly", (this._oViewModel.getProperty("/bActiveTaskOnly")) ?
				false : true);
			let taskTable;
			let taskCount = 0;
			if (this._oViewModel.getProperty("/bIsEdit")) {
				taskTable = this._editModel.getProperty("/action/Tasks");
				if (this._oViewModel.getProperty("/bActiveTaskOnly")) {
					for (let i = 0; i < taskTable.length; i++) {
						if (taskTable[i].StatusID === "1" || taskTable[i].StatusID === "2") {
							taskCount = taskCount + 1;
						}
					}
				} else {
					taskCount = taskTable.length;
				}
				this._editModel.setProperty("/action/ActiveTaskCounter/AccessCounter", taskCount);

			} else {
				taskTable = this.byId("tasksTable").getItems();
				if (this._oViewModel.getProperty("/bActiveTaskOnly")) {
					for (let i = 0; i < taskTable.length; i++) {
						if (taskTable[i].getBindingContext().getProperty("StatusID") === "1" || taskTable[i].getBindingContext().getProperty("StatusID") ===
							"2") {
							taskCount = taskCount + 1;
						}
					}
				} else {
					taskCount = taskTable.length;
				}
			}

			let sTaskText = oI18nModel.getResourceBundle().getText("generalTasks");
			let taskText = sTaskText + " (" + taskCount + ")";
			this._oTasksPanel.setProperty("headerText", taskText);
		},

		_createAction: function(oContext, mData) {
			let pCreated = new Promise(function(fnResolve, fnReject) {
				oContext.getModel().create(this.getTextObjectCreatePath(), mData, {
					success: fnResolve,
					error: this._handleCreateError.bind(this, oContext, mData, fnResolve, fnReject)
				});
			}.bind(this));

			pCreated.then(ErrorHandler.enableModification, ErrorHandler.enableModification);

			return pCreated;
		},

		_handleCreateError: function(oContext, mData, fnResolve, fnReject, oError) {
			this._setViewBusy(false);

			// Due to us bending the OData-standard quite a bit, editing actions means creating one with the ID-field
			// filled - this leads to strange behavior.
			// Also the message handling has a problem with create-calls the target "Subject" for example is prepended
			// with "/ActionSet", which leads to an invalid target path "/ActionSetSubject"
			// In our special case Subject is also the only property bound directly to the OData-model while all other
			// properties are bound to the JSONModel...

			ErrorHandler.removeMessagesForPath("/ActionSet", ["/ActionSetSubject"]);
			ErrorHandler.removeMessagesForContext(oContext);
			ErrorHandler.redirectMessages(oContext.getModel(), oError, oContext.getPath(), ["Subject"], true);
			ErrorHandler.redirectMessages(this._editModel, oError, "/action", ["Subject", "Responsibles"]);


			if (oError.statusCode === 412 || oError.statusCode === "412") {
				this._onUpdateETagProblem(oError);
				return;
			}

			fnReject();

		},

		/*
		 * the deep update had an etag problem, show the user the etag problem dialog and Trigger
		 * the update with a force if the user wants it.
		 */
		_onUpdateETagProblem: function(oResponseError) {
			let oResourceBundle = this.getModel("i18n").getResourceBundle();
			this._getTextObjectUtil().showETagLockingConfirmation(oResourceBundle, this.getTextObjectTypeName(),
				oResponseError).then(
				function() {
					//promise fullfilled --> user chooses to save object with force etag overwrite
					// this._deepUpdateReportTemplate(oODataModel, oViewModel, aRefreshCommands, true);
					this._storeData(false, true);
				}.bind(this)).catch(function() {
				//user does not want to overwrite so do nothing
			});
		},


		_filterSaveData: function(mModelData, bCreate, bReopen) {
			let mData = jQuery.extend(true, {}, mModelData);


			// The following properties are correctly filled through two-way databinding and thus do not need to be touched
			// "ChangedAt",
			// "Description",
			// "Grouping",
			// "ID",
			// "MISSolutionID",
			// "OrgID",
			// "OutcomeID",
			// "PeriodID",
			// "StatusID",
			// "PerspectiveID",

			// The following properties will be removed from the data before sending it to the back-end
			[
				"__metadata",
				"ChangeProperties",
				"NotificationProperties",
				"ForceUpdate",
				"ChangedBy",
				"ChangedByFirstName",
				"ChangedByLastName",
				"CurrentVersion",
				"ReportDefinitionFilter",
				"InclSublevels",
				"OrgName",
				"OriginArea",
				"Outcome",
				"OutcomeColor",
				"OutcomeIcon",
				"PersonResp",
				"Perspective",
				"ScorecardPositionSort",
				"SharedOrgID",
				"SharedOrgName",
				"Shared",
				"Status",
				"StatusColor",
				"StatusIcon",
				"Inactive",
				"Breadcrumbs",
				"Shares",
				"Move",
				"RelatedActions",
				"RelatedActionsIncludingClosed",
				"RelatedActionsOnlyStarred",
				"Restriction",
				"RelatedStrategicObjectives",
				"Attachments",
				"Versions",
				"Links",
				"ScorecardPositions",
				"RelatedRisks",
				"RelatedRiskTrm",
				"RelatedRiskIssues",
				"RelatedIndicators",
				"RelatedMeetings",
				"AccessCount",
				"RelatedMeetingTopics",
				"PersonResponsible",
				"RiskIssueFilter",
				"RiskFilter",
				"PerspectivesVH",
				"RelatedPublishedRisks",
				"RelatedFindings",
				"ActiveTaskCounter"
			].forEach(function(sProperty) {
				delete mData[sProperty];
			});

			// "Tasks",


			// The following properties are echanged before sending to the back-end

			// Subject field is bound to the ODataModel, so we need to copy it
			// "Subject",
			mData.Subject = this.getView().getBindingContext().getProperty("Subject");
			// mData.StatusID = this.getView().getBindingContext().getProperty("StatusID");
			// mData.OutcomeID = this.getView().getBindingContext().getProperty("OutcomeID");

			// Needed for creating the relations
			if (bCreate) {
				//this is only needed when creating a new action, otherwise it causes problems in the backend
				//special case: creating an action that is related to another object from one of the relatedObjects popups
				mData.RelatedActions = this.getView().getBindingContext().getProperty("RelatedActions") || undefined;
				mData.RelatedStrategicObjectives = this.getView().getBindingContext().getProperty("RelatedStrategicObjectives") || undefined;
				mData.RelatedRisks = this.getView().getBindingContext().getProperty("RelatedRisks") || undefined;
				mData.RelatedRiskTrm = this.getView().getBindingContext().getProperty("RelatedRiskTrm") || undefined;
				mData.RelatedRiskIssues = this.getView().getBindingContext().getProperty("RelatedRiskIssues") || undefined;
				mData.RelatedIndicators = this.getView().getBindingContext().getProperty("RelatedIndicators") || undefined;
				mData.RelatedMeetingTopics = this.getView().getBindingContext().getProperty("RelatedMeetingTopics") || undefined;
				mData.RelatedFindings = this.getView().getBindingContext().getProperty("RelatedFindings") || undefined;
				mData.RelatedMeetings = this.getView().getBindingContext().getProperty("RelatedMeetings") || undefined;
			}


			if (bReopen) {
				mData.Tasks.forEach(function(mTask, iSequence) {
					mTask.Sequence = iSequence;
					// The following properties will be removed from the data before sending it to the back-end
					[
						"allowUp",
						"allowDown",
						"__metadata",
						"OutcomeColor",
						"OutcomeIcon",
						"StatusColor",
						"StatusIcon",
						"Outcome",
						"PersonResponsible",
						"Status",
						"Responsibles"
					].forEach(function(sProperty) {
						if (sProperty === "Responsibles") {
							for (var i in mTask[sProperty]) {
								[
									"Email",
									"FirstName",
									"FullName",
									"LastName",
									"OrgName",
									"ShortName"
								].forEach(function(sItem) {
									delete mTask[sProperty][i][sItem];
								});
							}
						} else {
							delete mTask[sProperty];
						}
					});

					// Fill missing data for the tasks from the action
					mTask.ActionID = mTask.ActionID ? mTask.ActionID : mData.ID;
					mTask.MISSolutionID = mTask.MISSolutionID ? mTask.MISSolutionID : mData.MISSolutionID;
					mTask.OrgID = mTask.OrgID ? mTask.OrgID : mData.OrgID;
					mTask.PeriodID = mTask.PeriodID ? mTask.PeriodID : mData.PeriodID;
				});
			} else {
				mData.Tasks.forEach(function(mTask, iSequence) {
					// The following properties are correctly filled through two-way databinding and thus do not need to be touched
					// "ID",
					// "ActionID",
					// "Subject",
					// "DueDate",
					// "StatusID",
					// "OutcomeID",
					// "TaskComment",
					// "PeriodID",
					// "MISSolutionID",
					// "OrgID",

					mTask.Sequence = iSequence;

					// The following properties will be removed from the data before sending it to the back-end
					[
						"allowUp",
						"allowDown",
						"__metadata",
						"OutcomeColor",
						"OutcomeIcon",
						"StatusColor",
						"StatusIcon",
						"Outcome",
						"PersonResponsibles",
						"Status"
					].forEach(function(sProperty) {
						delete mTask[sProperty];
					});

					// Responsibles are handled outside
					delete mTask.Responsibles;

					// Fill missing data for the tasks from the action
					mTask.ActionID = mTask.ActionID ? mTask.ActionID : mData.ID;
					mTask.MISSolutionID = mTask.MISSolutionID ? mTask.MISSolutionID : mData.MISSolutionID;
					mTask.OrgID = mTask.OrgID ? mTask.OrgID : mData.OrgID;
					mTask.PeriodID = mTask.PeriodID ? mTask.PeriodID : mData.PeriodID;
				});

				//mData.PersonResponsibles = this.byId("ownerEdit").getValue();
				mData.PersonResponsibles = [];
				this.byId("ownerEdit").getValue().forEach((oPersonField, i) => {
					mData.PersonResponsibles[i] = {
						UserID: oPersonField.UserID
					};
				});

				this.byId("tasksTable").getItems().map(oItem => oItem.getCells()[1]).forEach((oPersonField, i) => {
					mData.Tasks[i].Responsibles = oPersonField.getValue().map(mResponsible => {
						// Strip additional information from the responsibles, only UserID is needed
						return {
							UserID: mResponsible.UserID
						};
					});
				});
			}

			return mData;
		},


		_handlePeriodAvailability: function(sAvailablePeriod) {
			let sPath = this.getView().getBindingContext().getPath();
			let oODataModel = this.getModel();
			let oViewModel = this.getModel("viewModel");
			let aRefreshCommands = this.getRefreshCommandsAfterSave();


			if (sAvailablePeriod !== this._sPeriodID) {
				this._setViewBusy(false);
				//the period changed, disable all controls except the back and close button
				this._showReadOnlyModeMessage();
				this._switchToReadOnlyMode(this._isRunningInDialog());
				this.triggerPeriodChangeNavigation(this.getRouter(), sAvailablePeriod);
				if (this._sPeriodID === constants.PERIODS.FUTURE_ID && sAvailablePeriod === constants.PERIODS
					.CURRENT_ID) {
					window.history.back();
				}
			} else {
				this._setViewBusy(false);
				//period is the same, switch to normal display mode
				this._switchToDisplayMode(this._isRunningInDialog());
				this._getTextObjectUtil().executeRefreshCommands(oODataModel, oViewModel, aRefreshCommands, sPath);

				this.refreshTextObject();
			}
		},


		_validateDueDates: function(mData) {
			// The due dates of the task are not allowed to be after the action due date.
			const aMessages = [];
			const oBundle = this.getModel("i18n").getResourceBundle();

			if (!mData.DueDate) {
				// Action is invalid, do not send request.
				const sMessage = oBundle.getText("actionErrorDueDateEmpty");
				sap.ui.getCore().getMessageManager().addMessages([new Message({
					type: MessageType.Error,
					code: "/NEWMIS/CLIENT/013",
					id: "actionDueDate-" + Date.now(),
					processor: this._editModel,
					target: "/action/DueDate",
					message: sMessage
				})]);
				return false;
			}


			const iActionDueDate = mData.DueDate.getTime();
			const iActionStartDate = mData.StartDate.getTime();
			for (let i = 0; i < mData.Tasks.length; ++i) {
				if (!mData.Tasks[i].DueDate) {
					continue;
				}
				const iTaskDueDate = mData.Tasks[i].DueDate.getTime();
				let sMessage;
				if (iTaskDueDate > iActionDueDate) {

					sMessage = oBundle.getText("actionTaskErrorDueDateInvalid");

					aMessages.push(new Message({
						type: MessageType.Error,
						code: "/NEWMIS/CLIENT/013",
						id: "actionTaskDueDate-" + Date.now() + "-" + i,
						processor: this._editModel,
						target: "/action/Tasks/" + i + "/DueDate",
						message: sMessage
					}));

				} else if (iActionStartDate > iTaskDueDate) {
					sMessage = oBundle.getText("actionTaskErrorDueDateInvalid1");

					aMessages.push(new Message({
						type: MessageType.Error,
						code: "/NEWMIS/CLIENT/013",
						id: "actionTaskDueDate-" + Date.now() + "-" + i,
						processor: this._editModel,
						target: "/action/Tasks/" + i + "/DueDate",
						message: sMessage
					}));
				}
			}

			if (aMessages.length > 0) {
				sap.ui.getCore().getMessageManager().addMessages(aMessages);
				return false;
			}
			return true;
		},

		_storeData: function(bCreate, bForceETag, fnSaveSuccessCallback) {
			let oContext = this.getView().getBindingContext();
			let oModel = oContext.getModel();

			if (constants.RUNTIME.VALIDATE && this.isValid() === false) {
				Log.error("Save is not possible due to validation errors.");
				return;
			}
			let bReopen = this._oViewModel.getProperty("/bReopenTriggered");
			let mData = this._filterSaveData(this._editModel.getProperty("/action"), bCreate, bReopen);
			// let sPath = oContext.getPath();
			if (this._bPutOnOverview) {
				mData["OverviewPosition"] = 1;
			}
			if (this._bPutOnStrategicPillar) {
				mData["StrategicPillarsPosition"] = 1;
			}

			mData.ForceUpdate = !!bForceETag;
			// in case of older Actions, the task can have due date later than that of the object and 
			// should be allowed to reopen. Hence bypassing the due date validation in case of reopen.

			if (!bReopen) {
				if (!this._validateDueDates(mData)) {
					return;
				}
			}

			this._setViewBusy(true);

			if (!bCreate) {
				oModel.setRefreshAfterChange(false);
			}

			// Deep update is done by highjacking create on the back-end with the ID property set.
			this._createAction(oContext, mData).then(function(oResponse) {
				if (!bCreate) {
					oModel.setRefreshAfterChange(true);
				}
				// Success
				this.getView().setBindingContext(null);
				this._switchModel(false);
				this._bPutOnOverview = false;
				this._bPutOnStrategicPillar = false;

				//allow hooking a callback to do special handling after successfull save
				//e.g. used by action reopen
				if (fnSaveSuccessCallback) {
					let bAbort = fnSaveSuccessCallback(oResponse);
					if (bReopen) {
						this._oViewModel.setProperty("/bReopenTriggered", false);
					}
					if (bAbort === true) {
						return;
					}
				}

				if (bCreate) {
					this._getSuccessfullCreatedHandler(this._sMISSolutionID)(oResponse);
				} else {
					this.showSuccessSaveMessage();
					this._checkTextObjectPeriodAvailability(
						oResponse.MISSolutionID,
						oResponse.ID,
						oResponse.PeriodID,
						this._handlePeriodAvailability.bind(this)
					);
				}


				if (!bCreate) {
					oModel.setRefreshAfterChange(true);
				}
				//adding below property in state model is to check for any changes done during editing in chartview
				//for action and task
				this.getModel("state").setProperty("/A2AChartSaveCheck", true);
			}.bind(this), function() {
				// Failure or cancel after 412
				//this._setViewBusy(false);
				if (!bCreate) {
					oModel.setRefreshAfterChange(true);
				}
			});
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
			oRouter.navToAction(this._sMISSolutionID, this._sTextObjectID, true, sSelectedPeriod);
		},

		/*
		 * for action we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			let sExpands =
				"ActiveTaskCounter,Tasks,Tasks/Responsibles,Tasks/Links,PersonResponsibles";
			if (!this._sVersion) {
				sExpands +=
					",RelatedRiskTrm,RelatedRisks,RelatedRiskIssues,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,Restriction,Restriction/RestrictionUser,AccessCount" +
					",RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsOnlyStarred,RelatedActionsOnlyStarred/ObjLinkToAction";
			}
			return sExpands;
		},

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			oRouter.navToAction(oData.MISSolutionID, oData.ID, true, oData.PeriodID);
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Action";
		},

		getTextObjectCreatePath: function() {
			return "/ActionSet";
		},

		/*
		 * The path of the relation of this text object, so it can be linked
		 * directly when creating another object.
		 */
		getRelationNavigation: function() {
			return "RelatedActions";
		},

		/*
			Text that is shown when the text object is shared on other org units
		 */
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"actionTextObjectSharedIndicatorText");
		},

		/*
		 * the display of the versions dialog for an action
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID, sSubVersion) {
			this.getOwnerComponent().getTextObjectDialogHelper().showActionVersion(
				sMISSolutionID,
				sTextobjectID,
				sVersion,
				sPeriodID,
				sSubVersion);
		},

		_formaVisibleReopenBtn: function(sStatusID, bCurrentVersion, bEditVisible, bCanEditDetail) {
			return (sStatusID === "3" || sStatusID === "4") && bCurrentVersion && bEditVisible && bCanEditDetail;
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		_formatterHideInactiveTasks: function(sStatusID, bActiveTaskOnly) {
			var bVisible;
			if (bActiveTaskOnly && (sStatusID === constants.ACTION_STATUS.DRAFT || sStatusID === constants.ACTION_STATUS.STARTED)) {
				bVisible = true;
			} else if (bActiveTaskOnly && (sStatusID === constants.ACTION_STATUS.CLOSED || sStatusID === constants.ACTION_STATUS.CANCELED)) {
				bVisible = false;
			} else {
				bVisible = true;
			}
			return bVisible;
		},

		_formatterTaskCount: function(aTasks, aTaskCount) {
			let oI18nModel = this.getModel("i18n");
			let oViewModel = this.getModel("viewModel");
			if (!oI18nModel) {
				return "";
			}

			let sTaskText = oI18nModel.getResourceBundle().getText("generalTasks");
			let sTaskActiveCount;
			if (oViewModel) {
				if (aTaskCount && oViewModel.getProperty("/bActiveTaskOnly")) {
					let oEditModel = this.getModel("editModel");
					if (oEditModel && oEditModel.getProperty("/action/ActiveTaskCounter/AccessCounter")) {
						sTaskActiveCount = oEditModel.getProperty("/action/ActiveTaskCounter/AccessCounter");
					} else {
						sTaskActiveCount = aTaskCount.AccessCounter;
					}
				}
			}
			if (Array.isArray(aTasks)) {
				if (sTaskActiveCount === undefined) {
					sTaskActiveCount = aTasks.length;
				}
				return sTaskText + " (" + sTaskActiveCount + ")";
			}
			return sTaskText;
		},

		getLinkingOrigin: function() {
			return constants.LINKING_ORIGIN_AREAS.ACTION;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Feature Supports
		// /////////////////////////////////////////////////////////////////////////////

		supportsPerspectives: function() {
			return true;
		},

		supportsStrategicPillar: function() {
			return true;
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
			return true;
		},

		supportsExternalLinks: function() {
			return true;
		},

		supportsRelatedActions: function() {
			return true;
		},

		supportsRelatedMeetings: function() {
			return true;
		},

		supportsRelatedRisks: function() {
			//TODO separate Risk and RiskIssue
			// Related Risks/RiskIssues are only supported for A2A and PR. WR does not have them
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A ||
				this._sMISSolutionID === constants.MIS_SOLUTIONS.PR;
		},

		supportsRelatedIndicators: function() {
			return true;
		},

		supportsRelatedStrategicObjectives: function() {
			// Related Strategic Objectives are only supported for A2A because PR does not have them
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
		},

		supportsBreadcrumbs: function() {
			return true;
		},

		supportsAtAOnly: function() {
			//information that should be displayed in A2A only
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
		},

		supportsRelatedFindings: function() {
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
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
			let oBundle = this.getModel("i18n").getResourceBundle();
			if (!this._hasValidDescriptionLength()) {
				this.showErrorMessage(oBundle.getText("errorMessageMaxLengthDescription"));
				Log.error("Description length was exceeded.");
				bIsValid = false;
			}
			const mErrorInfo = this.byId("ownerEdit").validate();
			if (mErrorInfo.length > 0) {
				sap.ui.getCore().getMessageManager().addMessages([new Message({
					type: MessageType.Error,
					code: "/NEWMIS/CLIENT/013",
					id: "actionDueDate-" + Date.now(),
					processor: this._editModel,
					target: "/action/PersonResp",
					message: mErrorInfo[0].message
				})]);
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

		_formatterUrlForAction: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID);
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

				const bAllowPerspectiveSelection = true;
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
					// orgID: sOrgUnitID,
					periodID: sPeriodID,
					selectableSolutionIDs: [constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR],
					checkAuthentication: bAuthenticationCheck,
					router: this.getRouter()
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
		}

	});
});