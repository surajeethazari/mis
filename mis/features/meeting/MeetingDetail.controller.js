sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"sap/ui/model/json/JSONModel",
	"mis/common/types/Time",
	"mis/common/routing/MISRouter",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/constants/constants",
	"mis/common/models/ODataHelper",
	"mis/features/meeting/MeetingHelper",
	"sap/ui/model/type/Date",
	"sap/base/Log",
	"mis/common/models/ErrorHandler",
	"mis/common/textObject/formatter",
	"mis/common/util/MessageUtil",
	"mis/features/exportDialogs/ExportMeeting.controller",
	"sap/m/Token",
	"mis/common/util/MISDevice"
], function(
	TextObjectDetailController, JSONModel, TimeType, MISRouter, ValueHelps, constants, ODataHelper,
	MeetingHelper, DateType, Log, ErrorHandler, formatter, MessageUtil, ExportMeeting, Token, MISDevice
) {
	"use strict";


	/*

	 */
	return TextObjectDetailController.extend("mis.features.meeting.MeetingDetail", {

		_createMode: false,

		_formatters: formatter,

		_oDateType: new DateType(),
		_iMaxTaskBindingLength: 999999,
		_oRelatedActionsTable: null,
		_oRelatedActionsTableTemplate: null,

		//a switch that is triggered by a query parameter in the url to
		//display the meeting in edit mode without the user having to click the edit button.
		//this is needed to switch to edit mode after navigation to meeting after a copy
		_bSwitchToEditMode: false,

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
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_MEETING,
					this._onNavigatedToTextObject, this);
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_MEETING,
					this._onNavigatedToNewTextObject, this);
			}

			let oViewModel = this.getModel("viewModel");
			oViewModel.setProperty("/bDetailsToggleVisible", true);
			oViewModel.setProperty("/LowestMeetingStartdate", new Date(Date.now() - (1000 * 60 * 60 * 24 * 28)));
			oViewModel.setProperty("/bfavIcon", false);


			//add additional buttons to the header button overflow toolbar
			let aAdditionalButtons = sap.ui.xmlfragment("mis.features.meeting.AdditionalHeaderButtons", this);
			let oHeaderButtonToolbar = this.byId("headerButtonToolbar");
			aAdditionalButtons.forEach(oHeaderButtonToolbar.addContent.bind(oHeaderButtonToolbar));

			this.onReorderTopicBound = this.onReorderTopic.bind(this);

			this._oRelatedActionsTable = this.byId("relatedActionsTable");
			this._oRelatedActionsTableTemplate = this._oRelatedActionsTable.getItems()[0];
			this._oRelatedActionsTable.removeAllItems();

			this._oTopicsTable = this.byId("topicsTable");

			this._oTopicsTable.bindItems({
				path: "Topics"
			});
		},

		onAfterHide: function() {
			TextObjectDetailController.prototype.onAfterHide.apply(this, arguments);
			let oRTE = this.byId("richtexteditor");
			if (oRTE) {
				oRTE.sleep();
			}
			oRTE = this.byId("richtexteditorSummary");
			if (oRTE) {
				oRTE.sleep();
			}
			this._getTextObjectUtil().unbindRelated(
				this.byId("idRelatedActionsTitle"),
				this._oRelatedActionsTable
			);
		},

		onBeforeShow: function() {
			TextObjectDetailController.prototype.onBeforeShow.apply(this, arguments);
			let oRTE = this.byId("richtexteditor");
			if (oRTE) {
				oRTE.wakeup();
			}
			oRTE = this.byId("richtexteditorSummary");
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
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_MEETING,
				this._onNavigatedToTextObject, this);
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_MEETING,
				this._onNavigatedToNewTextObject, this);

			if (this._editModel) {
				this._editModel.destroy();
			}
		},

		_onNavigatedToTextObject: function(oEvent) {
			if (TextObjectDetailController.prototype._onNavigatedToTextObject) {
				TextObjectDetailController.prototype._onNavigatedToTextObject.apply(this, arguments);
			}
			//this._oRelatedActionsTable.unbindItems();


			//trigger the automatic switch to edit mode. used after copy of meeting
			//see afterViewBound function for switch to edit
			if (oEvent.getSource()._RiskMapSetting) {
				this._RiskMapSetting = oEvent.getSource()._RiskMapSetting;
			}
			let oQuery = oEvent.getParameter("query");
			this._bSwitchToEditMode = oQuery && oQuery.editMode === "true";
		},

		getLinkingOrigin: function() {
			return constants.LINKING_ORIGIN_AREAS.MEETING;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event handler
		// /////////////////////////////////////////////////////////////////////////////

		onDeleteRelatedActionPressed: async function(oEvent) {
			const oButton = oEvent.getSource();
			await this._deleteRelatedItem(oButton.getBindingContext().getPath(), constants.TEXT_OBJECT_TYPES.ACTION);
			this._oRelatedActionsTable.getBinding("items").refresh(true);
		},

		onExportMeetingPressed: function() {
			let sServiceUrl = this.getOwnerComponent().getServicePathFromManifest();
			let oView = this.getModel();
			const sPath = "/OrgUnitOptionsSet(MISSolutionID='" + this._sMISSolutionID + "',OrgID='" + this._sOrgUnitID + "')";
			oView.read(sPath, {
				success: function(mData) {
					this._sEquinorShare = mData.DisplayTotalIndicator ? constants.RISK_SHARE.TOTAL_SHARE_ID : constants
						.RISK_SHARE.EQUINOR_SHARE_ID;
					this._onLoadMeeting(sServiceUrl);
				}.bind(this)
			});

		},

		_onLoadMeeting: function(sServiceUrl) {
			let oExportDialog = ExportMeeting.createController(this.getModel("i18n"), this.getView(), this
				.getOwnerComponent().getContentDensityClass(),
				sServiceUrl,
				this._RiskMapSetting,
				this._sEquinorShare,
				function() {
					//on dialog close
				});
			oExportDialog.loadMeeting(this._sMISSolutionID, this._sOrgUnitID, this._sPeriodID, this._sTextObjectID, this._RiskMapSetting, this._sEquinorShare);
			oExportDialog.showDialog();
		},

		onStartMeetingPressed: function(oEvent) {
			this.getOwnerComponent().startMeeting(this._sMISSolutionID, this.getView().getBindingContext()
				.getProperty("ID"));
		},

		onEndMeetingPressed: function(oEvent) {
			this.getOwnerComponent().endMeeting();
		},

		onToggleDetails: function(bHideDetails, oEvent) {
			this.byId("detailsArea").setHidden(bHideDetails);
			// this.getView().getDomRef().querySelector(".meetingDetails").style.height = bHideDetails ? 0 : "auto";
		},

		onValueHelpOwner: function(oEvent) {
			this.onValueHelpPerson(oEvent, false, "Owner");
		},

		onValueHelpOrganizers: function(oEvent) {
			this.onValueHelpPerson(oEvent, true, "Organizers");
		},

		onValueHelpResponsibles: function(oEvent) {
			this.onValueHelpPerson(oEvent, true, "Responsibles");
		},

		onValueHelpPerson: function(oEvent, bMultiSelection, sPath) {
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
					} else {
						//fix for wrong size calculation inside multiinput with "enableMultiLineMode = 'false'"
						//happend when selecting a long name and afterwards a short name
						oInput.invalidate();
					}

					oContext.getModel().setProperty(sPath, vUser, oContext);
				},
				/* onCancel: */
				undefined,
				bMultiSelection ? oInput.getTokens() : undefined,
				bMultiSelection
			);
		},


		onCopy: function() {
			let oPromise = this._selectOrgUnit(null, false);
			oPromise.then(function onResolve(sOrgID) {
				this._createMeetingCopy(sOrgID);
			}.bind(this));
		},

		_createMeetingCopy: function(sOrgUnitID) {
			this._setViewBusy(true);

			let oMeeting = this.getView().getBindingContext().getObject();
			let oTodayStartDate = new Date(Date.now()); //copied meetings will get today as startdate

			let mPayload = {
				"CopyProperties": {
					"RefID": oMeeting.ID,
					"RefPeriodID": oMeeting.PeriodID,
					"RefSolutionID": oMeeting.MISSolutionID
				},
				"EndTime": oMeeting.EndTime,
				"MISSolutionID": this._sMISSolutionID,
				"OrgID": sOrgUnitID,
				"PeriodID": constants.PERIODS.CURRENT_ID,
				"StartDate": new Date(Date.UTC(oTodayStartDate.getFullYear(), oTodayStartDate.getMonth(),
					oTodayStartDate.getDate())),
				"StartTime": oMeeting.StartTime,
				"Subject": oMeeting.Subject + " (Copy)",
				"Purpose": oMeeting.Purpose
			};

			let oBundle = this.getModel("i18n").getResourceBundle();

			this.getModel().create("/MeetingSet", mPayload, {
				success: function(oData) {
					this._setViewBusy(false);
					this.showSuccessMessage(oBundle.getText("meetingCopyOfMeetingSuccess"));

					if (this._isRunningInDialog()) {
						this.shownInDialog(this._sMISSolutionID, oData.ID, oData.PeriodID, this._fnCloseDialog);
					} else {
						this.getRouter().navToMeeting(this._sMISSolutionID, oData.ID, true, oData.PeriodID, true);
					}

				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
					this.showErrorMessage(oErrorDetails.sMessage);

				}.bind(this)
			});


		},

		_onNavigatedToNewTextObject: function(oEvent) {
			TextObjectDetailController.prototype._onNavigatedToNewTextObject.apply(this, arguments);

			this.onSwitchedToCreateMode(this.getTextObjectType());

			this.byId("richtexteditor").setHeight("300px");
			this.byId("richtexteditorSummary").setHeight("300px");
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////

		onShowRelatedRisks: function(oEvent) {
			//overwritten to enable chart linking
			this._showRelatedRisks(oEvent, true);
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.MEETING;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForMeetingInMISSolution(this._sTextObjectID, this._sMISSolutionID, this
				._sPeriodID);
		},

		getEditContext: function() {
			return this._oTopicsTable.getBindingContext("editModel");
		},


		supportsPerspectives: function() {
			return false;
		},

		supportsSharingToOtherOrgUnit: function() {
			return true;
		},

		supportsCopy: function() {
			return true;
		},

		supportsVersions: function() {
			return false;
		},

		supportsAttachments: function() {
			return false;
		},

		supportsExternalLinks: function() {
			return false;
		},

		supportsRelatedActions: function() {
			return true;
		},
		supportsRelatedMeetings: function() {
			return false;
		},

		supportsRelatedRisks: function() {
			return false;
		},

		supportsRelatedIndicators: function() {
			return false;
		},

		supportsBreadcrumbs: function() {
			return true;
		},

		allowComments: function(oSourceTextObject) {
			//if comments on meeting topics are allowed depends on the auth field of the meeting.
			//INFO the canedit field sometimes is true even if the object is not editable
			let oTextObject = this.getView().getBindingContext().getObject();
			if (oTextObject.ChangeProperties && oTextObject.ChangeProperties.AuthEdit) {
				return oTextObject.ChangeProperties.AuthEdit;
			}
			return false;
		},



		/**
		 * @param {string} sSharedOrgID the shared org unit id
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


		_getCurrentUser: function(bIdOnly) {
			const mUser = ODataHelper.filterObject(
				bIdOnly ? ["UserID"] : ["EmailAddress", "FirstName", "LastName", "UserID"],
				false,
				this.getOwnerComponent().getModel("userContext").getProperty("/")
			);
			mUser.FullName = mUser.FirstName + " " + mUser.LastName;
			return mUser;
		},

		/**
		 * @param {object} oODataModel the oDataModel
		 * @param {object} oRouter unused
		 * @param {object} oSettingsModel unused
		 * @param {object} oTextObjectRules unused
		 * @return {object}  the prefilled new entry context to bind the view to
		 *                       in case of create mode
		 */
		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			this._switchModel(true);

			let oContext = oODataModel.createEntry(this.getTextObjectCreatePath(), {
				properties: {
					"Subject": "",
					"MISSolutionID": this._sMISSolutionID,
					"PeriodID": this._sPeriodID,
					"OrgID": this._sOrgUnitID
				}
			});


			return oContext;
		},


		onCreateNewTopic: function() {
			let mDefaults = {
				"Subject": "Topic Subject",
				"Purpose": "1",
				"Duration": 30,
				"Responsibles": [
					this._getCurrentUser()
				],
				"Charts": []
			};

			// Create topic in JSON model
			let iNewIndex = this._editModel.getProperty("/meeting/Topics").push(mDefaults) - 1;

			this._editModel.setProperty("/meeting/Topics/" + iNewIndex + "/Sequence", iNewIndex + 1);

			let aTopics = this._editModel.getProperty("/meeting/Topics");
			this._renewTopicSequence(aTopics);
			this._editModel.setProperty("/meeting/Topics", aTopics);
			this._checkTopicSequenceButtons(aTopics);
		},

		onTopicDelete: function(oEvent) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oContext = oEvent.getSource().getBindingContext("editModel");
			let sEditPath = oContext.getPath();
			let iEditIndex = sEditPath.substr(sEditPath.lastIndexOf("/") + 1);

			MessageUtil.confirm(
				oBundle.getText("appConfirmDeletionNotification"),
				oBundle.getText("meetingConfirmTopicDeletion")
			).then(function() {
				let aTopics = oContext.getModel().getProperty("/meeting/Topics");
				aTopics.splice(iEditIndex, 1);
				this._checkTopicSequenceButtons(aTopics); //Topics will be set to the model in this method
			}.bind(this));
		},

		onViewBoundToTextObject: function(oOdataModel, oTextObject) {
			if (TextObjectDetailController.prototype.onViewBoundToTextObject) {
				TextObjectDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}
			this._switchModel(false);
			this.byId("richtexteditor").setHeight("300px");
			this.byId("richtexteditorSummary").setHeight("300px");
			this.byId("starredFilterButton").setPressed(false);
			this.byId("starredFilterButton").setEnabled(true);
			this.bindRelatedActionTable();

			if (this._bSwitchToEditMode === true) {
				this._bSwitchToEditMode = false;
				this.onEdit();
			}
		},

		onSave: function() {
			let oContext = this.getView().getBindingContext();
			ErrorHandler.removeMessagesForPath("/meeting");
			ErrorHandler.removeMessagesForContext(oContext);
			this._storeData(false);
		},

		onCreate: function() {
			let oContext = this.getView().getBindingContext();
			ErrorHandler.removeMessagesForPath("/meeting");
			ErrorHandler.removeMessagesForContext(oContext);
			this._storeData(true);
		},

		onEdit: function() {
			this._createEditModel();
			TextObjectDetailController.prototype.onEdit.apply(this, arguments);
		},

		onCancelEdit: function() {
			ErrorHandler.removeMessagesForContext(this.getView().getBindingContext());
			TextObjectDetailController.prototype.onCancelEdit.apply(this, arguments);
			this._oRelatedActionsTable.unbindItems();
			this._switchModel(false);
			this.refreshTopics();
		},

		onCancelCreate: function() {
			this._oTopicsTable.unbindElement("editModel");
			this.byId("editForm").unbindElement("editModel");
			this.byId("richtexteditor").unbindElement("editModel");
			this.byId("richtexteditorSummary").unbindElement("editModel");
			this._oRelatedActionsTable.unbindItems();
			TextObjectDetailController.prototype.onCancelCreate.apply(this, arguments);
		},

		onDataFetchedBeforeEdit: function(oODataModel, oData) {
			let oModel = this.getView().getModel();

			this._switchModel(true);
			this._editModel.setProperty("/currentUser", this._getCurrentUser());

			let mMeeting = jQuery.extend(true, {}, this.getView().getBindingContext().getProperty(""));
			mMeeting = ODataHelper.odata2json(oModel, ["__metadata"], mMeeting);

			// this._renewTopicSequence(mMeeting.Topics);

			this._editModel.setProperty("/meeting", mMeeting);
			this._checkTopicSequenceButtons(this._editModel.getProperty("/meeting/Topics"));

			this.byId("richtexteditor").setHeight("300px");
			this.byId("richtexteditorSummary").setHeight("300px");

		},

		onResponsiblesTokenChange: function(oEvent) {
			let oInput = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oContext = oInput.getBindingContext("editModel");

			let oTokens = oInput.getTokens();
			if (oTokens.length > 1 || !!oTokens[0].getKey()) {
				let aUsers = oTokens.map(function(oToken) {
					return oModel.getProperty("/UserVHSet('" + oToken.getKey() + "')");
				});
				oContext.getModel().setProperty("Responsibles", aUsers, oContext);
			}
		},

		_filterSaveData: function(mModelData) {
			let mData = jQuery.extend(true, {}, mModelData);
			// The following properties are correctly filled through two-way databinding and thus do not need to be touched
			// "ChangedAt",
			// "ID",
			// "OrgID",
			// "PeriodID",
			// "Purpose",
			// "MISSolutionID",

			// The following properties will be removed from the data before sending it to the back-end
			[
				"__metadata",
				"ChangeProperties",
				"ChangedBy",
				"ChangeProperties",
				"CopyProperties",
				"CreatedAt",
				"CreatedBy",
				"CurrentVersion",
				"EndDate",
				"ForceUpdate",
				"Inactive",
				"OrganizerFilter",
				"OriginArea",
				"OwnerFilter",
				"PersonResp",
				"Restriction",
				"SharedOrgID",
				"Shares",
				"Move",
				"Restriction",
				"RelatedActions",
				"RelatedActionsIncludingClosed",
				"RelatedActionsOnlyStarred",
				"AccessCount"
			].forEach(function(sProperty) {
				delete mData[sProperty];
			});


			// The following properties are echanged before sending to the back-end

			// Subject field is bound to the ODataModel, so we need to copy it
			// "Subject",
			mData.Subject = this.getView().getBindingContext().getProperty("Subject");


			// Even though nullable is set to false in the metadata, the ODataModel sends null when no value is set...
			// "StartDate",
			if (!mData.StartDate) {
				mData.StartDate = this.getModel("textObjectRules").getProperty("/DefaultStartdate");
			}

			// For the time properties, we need to check the format
			// TODO: Check the whole type concept for times again, when the back-end format is stable - we might not need the custom type at all...
			// "StartTime",
			if (typeof mData.StartTime === "object") {
				mData.StartTime = ODataHelper.ms2Time(mData.StartTime.ms, true);
			}
			// "EndTime",
			if (typeof mData.EndTime === "object") {
				mData.EndTime = ODataHelper.ms2Time(mData.EndTime.ms, true);
			}


			// The EndDate is only there for back-end architecture reasons. Set it to a very high value
			// "EndDate",
			// mData.EndDate = constants.GENERAL.END_OF_TIME;


			// "Owner" and "Organizers" have the format { "UserID": "[id-string]" }
			// "Owner",
			mData.Owner = {
				"UserID": this.byId("ownerEdit").getValue()
			};

			// "Organizers",
			mData.Organizers = this.byId("organizerEdit").getValue().map(mUser => {
				return {
					"UserID": mUser.UserID
				};
			});


			// "Topics"
			mData.Topics.forEach(function(mTopic, iSequence) {
				// The following properties are correctly filled through two-way databinding and thus do not need to be touched
				// "Subject"
				// "Purpose"
				// "Duration"
				// "MeetingID",

				mTopic.Sequence = iSequence;

				// The following properties will be removed from the data before sending it to the back-end
				[
					"allowUp",
					"allowDown",
					"__metadata",
					"Attachments",
					"Comments",
					"Links",
					"OrgUnits",
					"PeriodID",
					"RelatedRiskIssues",
					"RelatedRisks",
					"RelatedActions",
					"RelatedIndicators",
					"RelatedStrategicObjectives",
					"RelatedActivities",
					"RelatedFindings"
				].forEach(function(sProperty) {
					delete mTopic[sProperty];
				});

				// Responsibles are handled outside
				delete mTopic.Responsibles;

				mTopic.Charts = mTopic.Charts.map(function(mChart) {
					return {
						OrgID: mChart.OrgID,
						ChartType: mChart.ChartType
					};
				});

			});

			this.byId("topicsTable").getItems().map(oItem => oItem.getCells()[4]).forEach((oPersonField, i) => {
				mData.Topics[i].Responsibles = oPersonField.getValue().map(mResponsible => {
					// Strip additional information from the responsibles, only UserID is needed
					return {
						UserID: mResponsible.UserID
					};
				});
			});

			return mData;
		},

		_storeData: function(bCreate, bForceETag) {
			let oContext = this.getView().getBindingContext();
			let oModel = oContext.getModel();

			if (constants.RUNTIME.VALIDATE && this.isValid() === false) {
				Log.error("Save is not possible due to validation errors.");
				return;
			}

			let mData = this._filterSaveData(this._editModel.getProperty("/meeting"));
			// let sPath = oContext.getPath();

			mData.ForceUpdate = bForceETag;


			this._setViewBusy(true);

			if (!bCreate) {
				oModel.setRefreshAfterChange(false);
			}
			// Deep update is done by highjacking create on the back-end with the ID property set.
			this._createMeeting(oContext, mData).then(function(oResponse) {
				if (!bCreate) {
					oModel.setRefreshAfterChange(true);
				}
				// Success
				this.getView().setBindingContext(null);
				this._switchModel(false);

				if (bCreate) {
					this._getSuccessfullCreatedHandler(this._sMISSolutionID)(oResponse);
				} else {
					this.showSuccessSaveMessage();
					this._switchToDisplayMode(this._isRunningInDialog());
					this.refreshTopics().then(function() {
						this._oTopicsTable.unbindElement("editModel");
						this._oTopicsTable.bindItems({
							path: "Topics"
						});
					}.bind(this));
					this.refreshTextObject();
					this.getView().getModel().setRefreshAfterChange(true);
					this._setViewBusy(false);
				}

				if (!bCreate) {
					oModel.setRefreshAfterChange(true);
				}
			}.bind(this), function() {
				// Failure or cancel after 412
				//this._setViewBusy(false);
				if (!bCreate) {
					oModel.setRefreshAfterChange(true);
				}
			});
		},

		_createEditModel: function() {
			if (this._editModel) {
				this._editModel.destroy();
			}
			// Initialize editmode model
			let mUser = this._getCurrentUser();
			this._editModel = new JSONModel({
				currentUser: mUser,
				meeting: {
					MISSolutionID: this._sMISSolutionID,
					PeriodID: this._sPeriodID,
					OrgID: this._sOrgUnitID,
					StartDate: this.getModel("textObjectRules").getProperty("/DefaultStartdate"),
					Organizers: [],
					Owner: mUser,
					// StartTime: "PT00H00M00S",
					// EndTime: "PT00H00M00S",
					Topics: []
				}
			});
			this.getView().setModel(this._editModel, "editModel");
		},

		_switchModel: function(bJSON) {
			if (bJSON) {
				// Uncomment to enable Drag&Drop reordering in edit mode (also see below)
				if (!this.bReorderAttached && MISDevice.supportsDragAndDrop()) {
					this._oTopicsTable.attachEvent("reorder", this.onReorderTopicBound);
					this.bReorderAttached = true;
				}

				this._createEditModel();
				this._oTopicsTable.bindElement({
					path: "/meeting",
					model: "editModel"
				});
				this.byId("editForm").bindElement({
					path: "/meeting",
					model: "editModel"
				});
				this.byId("richtexteditor").bindElement({
					path: "/meeting",
					model: "editModel"
				});
				this.byId("richtexteditor").bindValue({
					path: "Purpose",
					model: "editModel"
				});
				this.byId("richtexteditorSummary").bindElement({
					path: "/meeting",
					model: "editModel"
				});
				this.byId("richtexteditorSummary").bindValue({
					path: "Summary",
					model: "editModel"
				});
				this._oTopicsTable.bindItems({
					path: "Topics",
					model: "editModel"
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
				// Uncomment to enable Drag&Drop reordering in edit mode (also see above)
				this._oTopicsTable.detachEvent("reorder", this.onReorderTopicBound);
				this.bReorderAttached = false;

				this._oTopicsTable.unbindElement("editModel");
				this.byId("editForm").unbindElement("editModel");
				this.byId("richtexteditor").bindValue({
					path: "Purpose"
				});
				this.byId("richtexteditorSummary").bindValue({
					path: "Summary",
				});
				this.byId("richtexteditor").unbindElement("editModel");
				this._oTopicsTable.bindItems({
					path: "Topics"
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




		_createMeeting: function(oContext, mData) {
			return new Promise(function(fnResolve, fnReject) {
				oContext.getModel().create("/MeetingSet", mData, {
					success: fnResolve,
					error: this._handleCreateError.bind(this, oContext, mData, fnResolve, fnReject)
				});
			}.bind(this));
		},

		_handleCreateError: function(oContext, mData, fnResolve, fnReject, oError) {
			this._setViewBusy(false);

			ErrorHandler.removeMessagesForPath("/MeetingSet", ["/MeetingSetSubject"]);
			ErrorHandler.removeMessagesForContext(oContext);
			ErrorHandler.redirectMessages(oContext.getModel(), oError, oContext.getPath(), ["Subject"], true);
			ErrorHandler.redirectMessages(this._editModel, oError, "/meeting", ["Subject"]);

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
				oResponseError).then(function() {
				//promise fullfilled --> user chooses to save object with force etag overwrite
				// this._deepUpdateReportTemplate(oODataModel, oViewModel, aRefreshCommands, true);
				this._storeData(false, true);
			}.bind(this)).catch(function() {
				//user does not want to overwrite so do nothing
			});
		},

		// /*
		// 	just a small wrapper to keep the interface of textObjectDetailController stable
		//  */
		// _redirectMessages: function(mResponse, sBindingPath) {
		// 	let oModel = this.getModel("editModel");
		// 	// ErrorHandler.redirectMessages(oModel, mResponse, "/meeting", ["Subject"]);
		//
		// 	ErrorHandler.redirectMessages(oModel, mResponse, "/MeetingSet(");
		// },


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
			oRouter.navToMeeting(this._sMISSolutionID, this._sTextObjectID, true, sSelectedPeriod);
		},

		/*
		 * for action we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			let sRelatedIndicatorsExpand = null;
			if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
				sRelatedIndicatorsExpand = "Topics/RelatedIndicators,Topics/RelatedIndicators/ObjLinkToIndicator,";
			} else {
				sRelatedIndicatorsExpand = "Topics/RelatedIndicators,Topics/RelatedIndicators/ObjLinkToIndPerVar,";
			}

			return (
				"Restriction,Restriction/RestrictionUser,AccessCount,Owner,Organizers,RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles,Topics," +
				"Topics/Attachments,Topics/Comments,Topics/Links,Topics/OrgUnits,Topics/Charts," +
				"Topics/RelatedActions,Topics/RelatedActions/ObjLinkToAction,Topics/RelatedActions/ObjLinkToAction/PersonResponsibles," +
				sRelatedIndicatorsExpand +
				"Topics/RelatedRiskTrm,Topics/RelatedRiskIssues,Topics/RelatedRiskIssues/ObjLinkToRiskIssue," +
				"Topics/RelatedRisks,Topics/RelatedRisks/ObjLinkToRisk," +
				"Topics/RelatedStrategicObjectives,Topics/RelatedStrategicObjectives/ObjLinkToStratObj," +
				"Topics/Responsibles," +
				"Topics/RelatedActivities,Topics/RelatedActivities/ObjLinkToActivity,Topics/RelatedFindings,Topics/RelatedFindings/ObjLinkToFinding,Topics/RelatedFindings/ObjLinkToFinding/PersonResponsibles," +
				"Topics/AssuranceLists" +
				",RelatedActionsIncludingClosed,RelatedActionsIncludingClosed/ObjLinkToAction,RelatedActionsOnlyStarred,RelatedActionsOnlyStarred/ObjLinkToAction"
			);
		},

		_getExpandsForTopics: function() {
			let sRelatedIndicatorsExpand = null;
			if (this._sPeriodID === constants.PERIODS.FUTURE_ID) {
				sRelatedIndicatorsExpand = "RelatedIndicators,RelatedIndicators/ObjLinkToIndicator,";
			} else {
				sRelatedIndicatorsExpand = "RelatedIndicators,RelatedIndicators/ObjLinkToIndPerVar,";
			}

			return (
				"Attachments,Comments,Links,OrgUnits,Charts,AssuranceLists," +
				"RelatedActions,RelatedActions/ObjLinkToAction,RelatedActions/ObjLinkToAction/PersonResponsibles," +
				sRelatedIndicatorsExpand +
				"RelatedRiskTrm,RelatedRiskIssues,RelatedRiskIssues/ObjLinkToRiskIssue," +
				"RelatedRisks,RelatedRisks/ObjLinkToRisk," +
				"RelatedStrategicObjectives,RelatedStrategicObjectives/ObjLinkToStratObj," +
				"Responsibles," +
				"RelatedActivities,RelatedActivities/ObjLinkToActivity,RelatedFindings,RelatedFindings/ObjLinkToFinding"
			);
		},

		refreshTopics: async function() {
			this.refreshTextObject();
			return await new Promise((fnResolve, fnReject) => {
				this.getModel().read("Topics", {
					urlParameters: {
						"$expand": this._getExpandsForTopics()
					},
					context: this.getView().getBindingContext(),
					success: fnResolve,
					error: fnReject
				});
			});
		},

		refreshCounts: async function(oModel, aRefreshCommands, sPath, oSource) {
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

			await this.refreshTopics();
			if (oSource) {
				oSource.getBinding("text").refresh(true);
			}
		},

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			oRouter.navToMeeting(this._sMISSolutionID, oData.ID, true, oData.PeriodID);
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Meeting";
		},

		getTextObjectCreatePath: function() {
			return "/MeetingSet";
		},

		/*
		 * The path of the relation of this text object, so it can be linked
		 * directly when creating another object.
		 */
		getRelationNavigation: function(sPath) {
			return sPath && sPath.includes("MeetingTopicSet") ? "RelatedMeetingTopics" : "RelatedMeetings";
		},

		/*
			Text that is shown when the text object is shared on other org units
		 */
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"appMeetingTextObjectSharedIndicatorText");
		},


		/*
		 * the display of the versions dialog for an action
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID) {
			this.getOwnerComponent().getTextObjectDialogHelper().showRiskVersion(
				sMISSolutionID,
				sTextobjectID,
				sVersion,
				sPeriodID);
		},


		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		onReorderTopic: function(oEvent) {
			let aTopics = this._editModel.getProperty("/meeting/Topics");

			const iDraggedPosition = oEvent.getParameter("draggedPosition");
			const iDroppedPosition = oEvent.getParameter("droppedPosition");

			const aRemoved = aTopics.splice(iDraggedPosition, 1);
			aTopics.splice(iDroppedPosition, 0, aRemoved[0]);

			this._renewTopicSequence(aTopics);
			this._editModel.setProperty("/meeting/Topics", aTopics);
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

		onNewRelatedActionMeeting: function(oEvent) {
			const oButton = oEvent.getSource();
			const oContext = oButton.getBindingContext();
			const oTextObject = oContext.getObject();
			const sPath = oContext.getPath();
			this.newRelatedActionDialogMeeting(oTextObject, sPath);
		},

		newRelatedActionDialogMeeting: async function(oTextObject, sPath) {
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
								oTextObject, "RelatedMeetings", oSelectedOrgUnit
							);
							this.refreshCounts(this.getModel(), aRefreshCommands, sPath);
							this.onCheckNoRelatedActionNotification(this.getView(), sPath);
							this._oRelatedActionsTable.getBinding("items").refresh(true);
						}.bind(this),
						/* sAuthFieldToCheckInOrgUnit: */
						"AuthEditActions"
				);
			} else {
				await this.getOwnerComponent().getTextObjectDialogHelper().createActionWithRelation(oTextObject,
					"RelatedMeetings"
				);
				this.refreshCounts(this.getModel(), aRefreshCommands, sPath);
				this.onCheckNoRelatedActionNotification(this.getView(), sPath);
			}
		},


		_changeTopicSequence: function(oEvent, iDirection) {
			let oContext = oEvent.getSource().getBindingContext("editModel");
			// Is therea better way that calculating index from path? Path mus always be "/meetings/Topics/[index]"
			let iIndex = parseInt(oContext.getPath().substr(16), 10);

			let aTopics = this._editModel.getProperty("/meeting/Topics");

			if (iDirection === -1 && iIndex > 0) {
				// Move up
				aTopics.splice(iIndex - 1, 2, aTopics[iIndex], aTopics[iIndex - 1]);

			} else if (iDirection === 1 && iIndex < aTopics.length - 1) {
				// Move down
				aTopics.splice(iIndex, 2, aTopics[iIndex + 1], aTopics[iIndex]);
			} else {
				// Cannot move topic
				return;
			}

			this._renewTopicSequence(aTopics);
			this._checkTopicSequenceButtons(aTopics);
		},

		_renewTopicSequence: function(aTopics) {
			if (!aTopics || aTopics.length === 0) {
				return;
			}

			// Renew Sequence
			aTopics.forEach(function(mTopic, i) {
				mTopic.Sequence = i;
			});
			this._editModel.setProperty("/meeting/Topics", aTopics);
		},

		_checkTopicSequenceButtons: function(aTopics) {
			if (!aTopics || aTopics.length === 0) {
				this._editModel.setProperty("/meeting/Topics", aTopics);
				return;
			}

			// Renew Sequence
			aTopics.forEach(function(mTopic, i) {
				mTopic.allowUp = true;
				mTopic.allowDown = true;
			});
			aTopics[0].allowUp = false;
			aTopics[aTopics.length - 1].allowDown = false;
			this._editModel.setProperty("/meeting/Topics", aTopics);
		},

		onTopicUp: function(oEvent) {
			this._changeTopicSequence(oEvent, -1);
		},

		onTopicDown: function(oEvent) {
			this._changeTopicSequence(oEvent, 1);
		},


		onTopicTableUpdated: function() {
			if (!this.getView().getBindingContext()) {
				return;
			}

			MeetingHelper.updateTopicTimes(this._oTopicsTable, "topicStartTime");
		},

		onShowOrgUnits: function(oEvent) {
			let oButton = oEvent.getSource();
			let oModel = oButton.getModel();
			let sPath = oButton.getBindingContext().getPath();
			let fnRefresh = this.refreshCounts.bind(this, this.getModel(), [this._getTextObjectUtil().getCountCommand("OrgUnits")], sPath);

			this._getPopovers().showOrgUnits(oButton, sPath + "/OrgUnits", this._isEditAllowed(), this
				._isAuthEdit(),
				function onAdd() {
					this._selectOrgUnit(undefined, true).then(function(sOrgID) {
						// OrgUnit selected
						oModel.create(sPath + "/OrgUnits", {
							"OrgID": sOrgID
						}, {
							success: fnRefresh,
							error: function(oError) {
								throw new Error(oError);
							}
						});
					}, function(oError) {
						// Canceled
					});
				}.bind(this),
				fnRefresh,
				/* onAfterCountChange: */
				fnRefresh
			);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Input Validation Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * input validation. At the moment only for purpose length (rich text)
		 * @return {boolean} true if no problem was found and data is ready to be sent to server.
		 */
		isValid: function() {
			let bIsValid = true;
			if (!this._hasValidPurposeLength()) {
				this.showErrorMessage(this.getModel("i18n").getResourceModel().getText(
					"errorMessageMaxLengthDescription"));
				Log.error("Description length was exceeded.");
				bIsValid = false;
			}
			//Other checks can be added here
			return bIsValid;
		},

		/**
		 * @return {boolean} returns true if the purpose field has less then the maximum number of
		 *                  allowed chars configured in the settings model (GeneralSettings from oData).
		 */
		_hasValidPurposeLength: function() {
			let sDescription = this.getView().getBindingContext().getProperty("Purpose");
			if (!sDescription) {
				return true;
			}
			let oSettingsModel = this.getOwnerComponent().getModel("settings");
			let iMaxLength = oSettingsModel.getProperty("/MaxNumCharTextobj");
			return iMaxLength > sDescription.length;
		},

		_formatterPurpose: function(sPurposeInt) {
			return {
				"1": "Information",
				"2": "Decision",
				"3": "Discussion"
			} [sPurposeInt];
		},
		_formatterUrlForAction: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID);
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
		}

	});
});