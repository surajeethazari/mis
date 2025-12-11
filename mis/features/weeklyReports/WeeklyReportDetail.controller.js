sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"sap/ui/core/MessageType",
	"sap/ui/core/message/Message",
	"sap/base/Log",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants",
	"mis/common/util/MISDevice"
], function(TextObjectDetailController, MessageType, Message, Log, MISRouter, constants, MISDevice) {
	"use strict";

	/*

	 */
	return TextObjectDetailController.extend("mis.features.weeklyReports.WeeklyReportDetail", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		//used to remember the calendarWeek before the user selected something different in the select control
		_sOriginalCalendarWeekID: null,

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
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_WEEKLY_REPORT,
					this._onNavigatedToTextObject, this);
				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_WEEKLY_REPORT,
					this._onNavigatedToNewTextObject, this);
			}
		},

		onAfterHide: function() {
			TextObjectDetailController.prototype.onAfterHide.apply(this, arguments);

			this._oViewModel.setProperty("/Texts", []);

			var oDom = this.getView().getDomRef();
			if (!oDom) {
				return;
			}
			var oCore = sap.ui.getCore();
			var oNodes = oDom.querySelector(".misWrText");
			if (!oNodes) {
				return;
			}
			for (let i = 0; i < oNodes.length; i++) {
				var oRTE = oCore.byId(oNodes[i].id);
				if (oRTE) {
					oRTE.sleep();
				}
			}
		},

		onBeforeShow: function() {
			TextObjectDetailController.prototype.onBeforeShow.apply(this, arguments);

			var oDom = this.getView().getDomRef();
			if (!oDom) {
				return;
			}
			var oCore = sap.ui.getCore();
			var oNodes = oDom.querySelector(".misWrText");
			if (!oNodes) {
				return;
			}
			for (let i = 0; i < oNodes.length; i++) {
				var oRTE = oCore.byId(oNodes[i].id);
				if (oRTE) {
					oRTE.wakeup();
				}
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
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_WEEKLY_REPORT,
				this._onNavigatedToTextObject, this);
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_NEW_WEEKLY_REPORT,
				this._onNavigatedToNewTextObject, this);
		},



		// /////////////////////////////////////////////////////////////////////////////
		// /// Entry Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * Entry function override
		 *
		 * Get called when the router wants to create a new weekly report.
		 *
		 * @param  {object} oEvent event params
		 */
		_onNavigatedToNewTextObject: function(oEvent) {
			var oODataModel = this.getOwnerComponent().getModel();

			this._bPreFillNewWR = true;
			var oQuery = oEvent.getParameter("query");
			//prevent prefill when
			if (oQuery && oQuery.textObjectsToCopy && oQuery.copySingleWR === "true") {
				this._bPreFillNewWR = false;
			} else if (oQuery && oQuery.textObjectsToMerge && oQuery.mergeWRs === "true") {
				this._bPreFillNewWR = true;
			}

			if (TextObjectDetailController.prototype._onNavigatedToNewTextObject) {
				TextObjectDetailController.prototype._onNavigatedToNewTextObject.apply(this, arguments);
			}

			//we do this later because we need the context object
			if (oQuery && oQuery.textObjectsToCopy && oQuery.copySingleWR === "true") {
				this._fetchWeeklyReportsToCopyOrMerge(oODataModel, JSON.parse(oQuery.textObjectsToCopy), true, false);
			} else if (oQuery && oQuery.textObjectsToMerge && oQuery.mergeWRs === "true") {
				this._fetchWeeklyReportsToCopyOrMerge(oODataModel, JSON.parse(oQuery.textObjectsToMerge), false, true);
			}
		},


		/**
		 * fetch the weekly reports given in the entry function and the possible calendar weeks.
		 * when this is ready trigger the merge of texts or the copy of the fields from a single weekly report.
		 * handles copy and merge feature.
		 *
		 * @param  {object} oODataModel   the odata model
		 * @param  {array} aTextObjects   the array of id and periodID of the weekly reports to fetch
		 * @param  {boolean} bCopySingleWR if this is true the intention is to copy a single weekly report.
		 *                            		copy the fields into the current context.
		 * @param  {boolean} bMergeWRs     if this is true the texts from multiple weekly reports are merged into the current weekly report.
		 */
		_fetchWeeklyReportsToCopyOrMerge: function(oODataModel, aTextObjects, bCopySingleWR, bMergeWRs) {
			//fetch with one batch request the weekly reports and the CalendarWeek valuehelp
			var sGroupID = "WeeklyReportsMergeCopyFetch";
			var aDeferredGroups = oODataModel.getDeferredGroups();
			aDeferredGroups.push(sGroupID);
			oODataModel.setDeferredGroups(aDeferredGroups);

			for (var i = 0; i < aTextObjects.length; i++) {
				var oKey = {
					"MISSolutionID": constants.MIS_SOLUTIONS.WR,
					"ID": aTextObjects[i].sTextObjectID,
					"PeriodID": aTextObjects[i].sPeriodID
				};
				var sPath = this.getModel().createKey("/WeeklyReportSet", oKey);
				oODataModel.read(sPath, {
					urlParameters: {
						"$expand": this.getExpandsForViewBinding()
					},
					groupId: sGroupID
				});
			}

			//fetch the calendar week vh so it is available at the same time as the wr to
			//copy or to merge
			oODataModel.read("/WRCalendarWeekVHSet", {
				groupId: sGroupID
			});

			//submit in one batch request
			// this._setViewBusy(true);
			oODataModel.submitChanges({
				groupId: sGroupID,
				success: function(oBatchResponse) {
					var aWeeklyReports = [];
					var aCalendarWeeks = [];

					for (var i = 0; i < oBatchResponse.__batchResponses.length; i++) {
						if (this._batchResponseIsWeeklyReport(oBatchResponse.__batchResponses[i])) {
							aWeeklyReports.push(oBatchResponse.__batchResponses[i].data);
						} else if (this._batchResponseIsCalendarWeekVH(oBatchResponse.__batchResponses[
								i])) {
							aCalendarWeeks = oBatchResponse.__batchResponses[i].data.results;
						}
					}

					var sCurrentCalendarWeekPeriodID = null;
					for (var i = 0; i < aCalendarWeeks.length; i++) {
						if (aCalendarWeeks[i].PeriodIsDefault === true) {
							sCurrentCalendarWeekPeriodID = aCalendarWeeks[i].PeriodID;
							break;
						}
					}
					var oContext = this.getView().getBindingContext();
					oODataModel.setProperty("CalendarWeekID", sCurrentCalendarWeekPeriodID, oContext);

					var aTexts = this._createTextsFromCalendarWeek(sCurrentCalendarWeekPeriodID);
					this._mergeTextsFromWeeklyReportsIntoTexts(aTexts, aWeeklyReports, bMergeWRs);
					if (bCopySingleWR) {
						//assumption here is that for copy we only get a single weekly report
						this._copyWRFields(oODataModel, oContext, aWeeklyReports[0], this
							._getDefaultStatusID());
					}
					this._oViewModel.setProperty("/Texts", aTexts);



				}.bind(this),
				error: function() {
					// this._deepUpdateErrorHandler(oODataModel, oViewModel, aRefreshCommands, sPath);
				}
			});
		},

		/**
		 * copy selected fields from the given weekly report into the current context (create entry context)
		 * @param  {object} oODataModel    the odata model to set the property in
		 * @param  {object} oContext       context which is bound to the view needed for odatamodel setproperty call
		 * @param  {object} oWeeklyReport  the source weekly report to take the values of the fields from
		 * @param  {string} sDefaultStatus status ID which will be set (draft mode)
		 */
		_copyWRFields: function(oODataModel, oContext, oWeeklyReport, sDefaultStatus) {
			if (!oWeeklyReport) {
				Log.error("copy of wr fields not possible because no source WR provided");
				return;
			}

			oODataModel.setProperty("Subject", "(Copy) " + oWeeklyReport.Subject, oContext);
			oODataModel.setProperty("PersonResp", oWeeklyReport.PersonResp, oContext);
			oODataModel.setProperty("PersonResponsible/FirstName", oWeeklyReport.PersonResponsible.FirstName, oContext);
			oODataModel.setProperty("PersonResponsible/LastName", oWeeklyReport.PersonResponsible.LastName, oContext);
			//do not copy calendarWeek over because in copy mode it should also be in current period
			// oODataModel.setProperty("CalendarWeekID", oWeeklyReport.CalendarWeekID, oContext);
			oODataModel.setProperty("StatusID", sDefaultStatus, oContext);
			oODataModel.setProperty("CopyProperties/RefID", oWeeklyReport.ID, oContext);
			oODataModel.setProperty("CopyProperties/RefPeriodID", oWeeklyReport.PeriodID, oContext);
		},

		/**
		 * merge texts from the the array of weekly reports into the targetTexts. Only texts with the same ID will be merged.
		 * @param  {array} aTargetTexts          array of texts in which to merge the source texts
		 * @param  {array} aWeeklyReports 		array of weekly reports
		 * @param  {boolean} bMergeWRs             if this is true the org name of the source texts will be merged into the target text
		 */
		_mergeTextsFromWeeklyReportsIntoTexts: function(aTargetTexts, aWeeklyReports, bMergeWRs) {
			for (var i = 0; i < aWeeklyReports.length; i++) {
				this._mergeTextsIntoTexts(aTargetTexts, aWeeklyReports[i].Texts.results, bMergeWRs, aWeeklyReports[i]
					.OrgName);
			}
		},

		/**
		 * merge texts from the sourceTexts into the targetTexts. Only texts with the same ID will be merged.
		 *
		 * @param  {array} aTargetTexts          array of texts in which to merge the source texts
		 * @param  {array} aSourceTexts          array of texts used as source
		 * @param  {boolean} bMergeWRs             if this is true the org name of the source texts will be merged into the target text
		 * @param  {string} sOrgNameOfSourceTexts name of the org for the source texts
		 */
		_mergeTextsIntoTexts: function(aTargetTexts, aSourceTexts, bMergeWRs, sOrgNameOfSourceTexts) {
			for (var i = 0; i < aSourceTexts.length; i++) {
				for (var k = 0; k < aTargetTexts.length; k++) {
					if (aTargetTexts[k].TextID === aSourceTexts[i].TextID) {
						if (aTargetTexts[k].TextData === undefined) {
							aTargetTexts[k].TextData = "";
						}

						if (aSourceTexts[i].TextData && aSourceTexts[i].TextData.length > 0) {
							String.prototype.splice = function(idx, rem, str) {
								return this.slice(0, idx) + str + this.slice(idx + Math.abs(rem));
							};
							var ind = aSourceTexts[i].TextData.indexOf(">");
							aTargetTexts[k].TextData += bMergeWRs === true ? '<b>' + sOrgNameOfSourceTexts + '</b>' + "\n\n" : "";
							aTargetTexts[k].TextData += aSourceTexts[i].TextData.splice(ind, 0, ' style="margin-top:-14px;"') + "\n";
						}
					}
				}
			}
		},

		/*
			check the batch response if it contains an answer for weeklyReport
		 */
		_batchResponseIsWeeklyReport: function(oBatchResponse) {
			try {
				return oBatchResponse.data.__metadata.type.endsWith("WeeklyReport");

			} catch (e) {
				return false;
			}
		},

		/*
			check the batch response if it contains an answer for WRCalendarWeekVH
		 */
		_batchResponseIsCalendarWeekVH: function(oBatchResponse) {
			try {
				return oBatchResponse.data.results[0].__metadata.type.endsWith("WRCalendarWeekVH");
			} catch (e) {
				return false;
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * Override from TextObjectDetailController
		 *
		 * Called when the user clicks the cancel button in edit mode.
		 * Needed to reset the /Texts in the viewModel in case the user switched the calendar week.
		 */
		onCancelEdit: function() {
			if (TextObjectDetailController.prototype.onCancelEdit) {
				TextObjectDetailController.prototype.onCancelEdit.apply(this, arguments);
			}

			var oODataModel = this.getOwnerComponent().getModel();
			var oTextObject = this.getView().getBindingContext().getObject();

			this.onViewBoundToTextObject(oODataModel, oTextObject);
		},

		/*
			called when the user changes the calendar week select control.
			create the new texts array, merge in the old texts if they exist, and set the texts to the viewmodel for display
		 */
		onCalendarWeekChanged: function(oEvent) {
			var oODataModel = this.getOwnerComponent().getModel();
			var oContext = this.getView().getBindingContext();
			var oParams = oEvent.getParameters();
			var oSelectedItem = oParams.selectedItem;
			var oSelectedCalendarWeek = oSelectedItem.getBindingContext().getObject();

			oODataModel.setProperty("CalendarWeekName", oSelectedCalendarWeek.PeriodName, oContext);
			var aTexts = this._createTextsFromCalendarWeek(oSelectedCalendarWeek.PeriodID);

			var aOldTexts = this._oViewModel.getProperty("/Texts");
			if (aOldTexts && aOldTexts.length > 0) {
				this._mergeTextsIntoTexts(aTexts, aOldTexts, false, undefined);
			}

			this._oViewModel.setProperty("/Texts", aTexts);
		},

		/*

		 */
		_createTextsFromCalendarWeek: function(sCalendarWeekID) {
			var oWRTextIDsModel = this.getOwnerComponent().getModel("textIDsForWR");

			var aFilteredWRTextIDs = oWRTextIDsModel.getData().filter(function(oWRTextID) {
				return oWRTextID.PeriodID === sCalendarWeekID;
			});
			aFilteredWRTextIDs = $.extend(true, [], aFilteredWRTextIDs);

			for (var i = 0; i < aFilteredWRTextIDs.length; i++) {
				aFilteredWRTextIDs[i].PeriodID = undefined;
			}

			return aFilteredWRTextIDs;
		},

		//override the generic create function because we have to do a deep insert
		onCreate: function() {
			//change the context and set the dynamic rich texts into the context
			//and after that call the save function
			var oContext = this.getView().getBindingContext();
			var oModel = this.getOwnerComponent().getModel();

			if (this.isValid() === false) {
				Log.error("Save is not possible due to validation errors.");
				return;
			}
			this._removeErrorMessages(this.getEditContext());


			var aTexts = this._oViewModel.getProperty("/Texts");

			var oNewWeeklyReport = oModel.getData("", oContext);
			oNewWeeklyReport.Texts = aTexts;
			oNewWeeklyReport.PersonResponsible = undefined;
			oNewWeeklyReport.__metadata = undefined;

			oNewWeeklyReport.PersonResp = this.byId("responsibleEdit").getValue();

			if (oNewWeeklyReport.Texts) {
				for (var i = 0; i < oNewWeeklyReport.Texts.length; i++) {
					oNewWeeklyReport.Texts[i].__metadata = undefined;
				}
			}

			oModel.create("/WeeklyReportSet", oNewWeeklyReport, {
				success: function(oData) {
					this._oViewModel.setProperty("/Texts", null);
					this._getSuccessfullCreatedHandler("WR")(oData);
				}.bind(this),
				error: function(oError) {
					this._redirectMessages(oError, oContext.getPath());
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

			this._oViewModel.setProperty("/bEditVisible", !MISDevice.isMobile() && this._oViewModel.getProperty("/bEditVisible"));

			if (!oTextObject.Texts || !oTextObject.Texts.__list) {
				this._sOriginalCalendarWeekID = null;
				return;
			}

			//remember the original calendarWeek of the WR so that we can trigger
			//special behavior after an successful update
			this._sOriginalCalendarWeekID = oTextObject.CalendarWeekID;

			var aTextsFromTextObject = [];
			for (var i = 0; i < oTextObject.Texts.__list.length; i++) {
				aTextsFromTextObject.push(oODataModel.getProperty("/" + oTextObject.Texts.__list[i]));
			}

			this._oViewModel.setProperty("/Texts", aTextsFromTextObject);
		},

		onDataFetchedBeforeEdit: function(oOdataModel, oTextObject) {
			if (!oTextObject.Texts || !oTextObject.Texts.results) {
				return;
			}

			var aTextsFromTextObject = [];
			for (var i = 0; i < oTextObject.Texts.results.length; i++) {
				aTextsFromTextObject.push(oTextObject.Texts.results[i]);
			}

			this._oViewModel.setProperty("/Texts", aTextsFromTextObject);
		},

		/**
		 * override of textObjectDetailController behavior because of customizable fields in WR
		 * @param  {object} oODataModel the odata model
		 * @param  {object} oViewModel  the view model
		 * @param  {array}  aRefreshCommands an array of refresh commands
		 */
		_saveTextObject: function(oODataModel, oViewModel, aRefreshCommands) {
			if (this.isValid() === false) {
				Log.error("Save is not possible due to validation errors.");
				return;
			}
			this._removeErrorMessages(this.getEditContext());
			this._deepUpdateWeeklyReport(oODataModel, oViewModel, aRefreshCommands, false);
		},

		/*
			trigger a deep update of the weekly report.
			deep update is done with batch with a changeset that is handled atomic by the backend
			because deep update is not supported by the normal update method.
		 */
		_deepUpdateWeeklyReport: function(oODataModel, oViewModel, aRefreshCommands, bForceETag) {
			var sPath = this.getView().getBindingContext().getPath();
			var oData = this.getView().getBindingContext().getObject();
			oData = jQuery.extend({}, oData);

			//remove the expanded data otherwise we get an error on save
			oData.PersonResponsible = undefined;
			oData.Texts = undefined;
			oData.Restriction = undefined;
			oData.AccessCount = undefined;
			oData.Shares = undefined;

			oData.PersonResp = this.byId("responsibleEdit").getValue();

			var sGroupID = "WeeklyReportUpdateGroup";
			var aDeferredGroups = oODataModel.getDeferredGroups();
			aDeferredGroups.push(sGroupID);
			oODataModel.setDeferredGroups(aDeferredGroups);

			var sChangeSetID = "WeeklyReportUpdateChangeSet";
			oODataModel.update(sPath, oData, {
				eTag: bForceETag ? "*" : undefined,
				groupId: sGroupID,
				changeSetId: sChangeSetID
			});

			var aTexts = this._oViewModel.getProperty("/Texts");
			//oData.Texts = aTexts;
			for (var i = 0; i < aTexts.length; i++) {
				aTexts[i].__metadata = undefined;
				oODataModel.create("/TextSet", aTexts[i], {
					groupId: sGroupID,
					changeSetId: sChangeSetID
				});
			}

			oODataModel.setRefreshAfterChange(false);
			//submit in one batch request
			this._executeDeepUpdateCall(oODataModel,
				oViewModel,
				aRefreshCommands,
				sPath,
				sGroupID,
				(aTexts.length + 1),
				(this._sOriginalCalendarWeekID !== oData.CalendarWeekID)
			);
		},

		/*
 			execute the deep update batch request and parse the reponse and handle the error
		 */
		_executeDeepUpdateCall: function(oODataModel, oViewModel, aRefreshCommands, sPath, sGroupID,
			iRequestsInChangesetCount,
			bCalendarWeekChanged) {
			this._setViewBusy(true);
			oODataModel.submitChanges({
				groupId: sGroupID,
				success: function(oBatchResponse) {
					//check for etag problem. if it exists as the user if he wants to try an overwrite
					var bETagProblem = this._hasETagProblem(oBatchResponse);
					if (bETagProblem) {
						this._onUpdateETagProblem(oBatchResponse.__batchResponses[0], oODataModel,
							oViewModel, aRefreshCommands);
						this._deepUpdateErrorHandler(oODataModel, oViewModel, aRefreshCommands, sPath);
						return;
					}

					//check if the deep update was successfull and all requests inside the changeset texts create + wr update
					//were ok
					var bSuccess = this._wasDeepUpdateBatchRequestSuccessfull(oBatchResponse,
						iRequestsInChangesetCount);
					if (bSuccess === true) {
						this._deepUpdateSuccessfullHandler(oODataModel, oViewModel, aRefreshCommands, sPath,
							bCalendarWeekChanged);
					} else {
						this._deepUpdateErrorHandler(oODataModel, oViewModel, aRefreshCommands, sPath);
					}

				}.bind(this),
				error: function() {
					this._deepUpdateErrorHandler(oODataModel, oViewModel, aRefreshCommands, sPath);
				}.bind(this)
			});
		},

		/*
		 * the deep update had an etag problem, show the user the etag problem dialog and Trigger
		 * the update with a force if the user wants it.
		 */
		_onUpdateETagProblem: function(oResponseError, oODataModel, oViewModel, aRefreshCommands) {
			var oResourceBundle = this.getModel("i18n").getResourceBundle();
			this._getTextObjectUtil().showETagLockingConfirmation(oResourceBundle, this.getTextObjectTypeName(),
				oResponseError).then(function() {
				//promise fullfilled --> user chooses to save object with force etag overwrite
				this._deepUpdateWeeklyReport(oODataModel, oViewModel, aRefreshCommands, true);
			}.bind(this)).catch(function() {
				//user does not want to overwrite so do nothing
			});
		},

		/*
		 * the deep update was successfull. refresh the view binding, get the counts and switch to display mode.
		 */
		_deepUpdateSuccessfullHandler: function(oODataModel, oViewModel, aRefreshCommands, sPath, bCalendarWeekChanged) {
			this._setViewBusy(false);
			oODataModel.setRefreshAfterChange(true);
			this.showSuccessSaveMessage();
			//Trigger a refresh of the object because otherwise the Texts are not available if
			//the user navigates back and then into the WR again because the IDs of the Texts changed and were not fetched.

			if (bCalendarWeekChanged) {
				//the user moved the weekly report to another calendar week. go into readOnly mode
				//no refreshes are needed because no buttons on the right side are visible in read only mode
				this._showReadOnlyModeMessage();
				this._switchToReadOnlyMode(this._isRunningInDialog());
			} else {
				//same calendar week so go to normal display mode where the user can continue to work on the object
				this.getView().getElementBinding().refresh();
				this._switchToDisplayMode(this._isRunningInDialog());
				this._getTextObjectUtil().executeRefreshCommands(oODataModel, oViewModel, aRefreshCommands, sPath);
				this.refreshShares();
			}
		},

		/**
		 * error in deep update, lift the busy state, and refresh the counts but stay in edit mode.
		 * @param  {object} oODataModel the odata model
		 * @param  {object} oViewModel  the view model
		 * @param  {array}  aRefreshCommands an array of refresh commands
		 * @param  {string} sPath the path to execute refresh commands in
		 */
		_deepUpdateErrorHandler: function(oODataModel, oViewModel, aRefreshCommands, sPath) {
			this._setViewBusy(false);
			oODataModel.setRefreshAfterChange(true);
			this._getTextObjectUtil().executeRefreshCommands(oODataModel, oViewModel, aRefreshCommands, sPath);
		},
		/*
 			returns true if the batch call had an etag problem
		 */
		_hasETagProblem: function(oBatchResponse) {
			try {
				return oBatchResponse.__batchResponses[0].response.statusCode === "412";
			} catch (e) {
				// ignore
			}
			return false;
		},

		/*
 			check the batch response to find out if the deep update was successfull. in this case
			true is returned.
		 */
		_wasDeepUpdateBatchRequestSuccessfull: function(oBatchResponse, iRequestsInChangesetCount) {
			try {
				var aChangeResponses = oBatchResponse.__batchResponses[0].__changeResponses;
				if (aChangeResponses.length !== iRequestsInChangesetCount) {
					return false;
				}

				for (var i = 0; i < aChangeResponses.length; i++) {
					if (aChangeResponses[i].statusCode !== "201" && aChangeResponses[i].statusCode !== "204") {
						return false;
					}
				}

				return true;
			} catch (e) {
				// ignore
			}
			//in case of any error return false
			return false;
		},

		/**
		 * called from the user to crate a copy of the text object.
		 * navigate to new WR mode and transport the id + period id of the current WR
		 */
		onCopy: function() {
			this.getRouter().navToCopyWeeklyReport([{
				sPeriodID: this._sPeriodID,
				sTextObjectID: this._sTextObjectID
			}]);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseControlelr
		// /////////////////////////////////////////////////////////////////////////////

		onShare: function(oEvent) {
			//for a WR text object the org hierarchy should not start with the favorites
			this._onShare(oEvent, false);
		},

		getTextObjectType: function() {
			return constants.TEXT_OBJECT_TYPES.WEEKLYREPORT;
		},

		getTextObjectUrl: function() {
			return this.getRouter().urlForWeeklyReportInPeriod(this._sTextObjectID, this._sPeriodID);
		},

		supportsSharingToOtherOrgUnit: function() {
			return true;
		},

		supportsExternalLinks: function() {
			return true;
		},

		supportsVersions: function() {
			return true;
		},

		supportsAttachments: function() {
			return true;
		},

		supportsCopy: function() {
			return true;
		},

		supportsBreadcrumbs: function() {
			return true;
		},

		/**
		 * @param {string} sSharedOrgID the shared org unit id
		 * @return {string}  the full path to the action
		 */
		createKeyForTextObject: function(sSharedOrgID) {
			var oKey = {
				"SharedOrgID": sSharedOrgID ? sSharedOrgID : constants.GENERAL
					.NO_SHARED_ORGID, // TODO: This must be changed
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"PeriodID": this._sPeriodID
			};
			return this.getModel().createKey("/WeeklyReportSet", oKey);
		},

		/**
		 * @return {string}  the full path to the action version
		 */
		createKeyForTextObjectVersion: function() {
			var oKey = {
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"Version": this._sVersion
			};
			return this.getModel().createKey("/WeeklyReportVersionSet", oKey);
		},

		/**
		 * @param {object} oODataModel the OData model
		 * @param {object} oRouter unused
		 * @param {object} oSettingsModel the settings model for this text object
		 * @param {object} oTextObjectRules unused
		 * @return {object}  the prefilled new entry context to bind the view to in case of create mode
		 */
		createContextForNewTextObject: function(oODataModel, oRouter, oSettingsModel, oTextObjectRules) {
			var oContext = oODataModel.createEntry("/WeeklyReportSet", {
				properties: {
					Subject: "",
					MISSolutionID: this._sMISSolutionID,
					PeriodID: this._sPeriodID,
					OrgID: this._sOrgUnitID,
					StatusID: this._getDefaultStatusID(),
					PersonResp: oSettingsModel.getProperty("/UserID"),
					PersonResponsible: {
						FirstName: oSettingsModel.getProperty("/FirstName"),
						LastName: oSettingsModel.getProperty("/LastName")
					}
				}
			});

			if (this._bPreFillNewWR === false) {
				return oContext;
			}

			//get the default calendar week and set the default values which depend on the calendarweek.
			//either the binding is already resolved or we attach a function to the calendarSelectControl binding.
			var oCalendarSelectControl = this.byId("wrCalendarWeekSelect");
			var oBinding = oCalendarSelectControl.getBinding("items");
			var aCurrentContexts = oBinding.getCurrentContexts();
			if (aCurrentContexts.length > 0) {
				//
				for (var i = 0; i < aCurrentContexts.length; i++) {
					var oWeek = aCurrentContexts[i].getObject();
					if (oWeek && oWeek.PeriodIsDefault === true) {
						this._oDefaultWeek = oWeek;
						break;
					}
				}
				//delay the call in the same way as in the else case
				window.setTimeout(function() {
					this._setDefaultValues(oODataModel, oContext, this._oDefaultWeek);
				}.bind(this), 0);

			} else {
				oBinding.attachEventOnce("dataReceived", function(oData) {
					var aWeeks = oData.getParameters().data.results;
					for (var i = 0; i < aWeeks.length; i++) {
						if (aWeeks[i].PeriodIsDefault === true) {
							this._oDefaultWeek = aWeeks[i];
							break;
						}
					}
					this._setDefaultValues(oODataModel, oContext, this._oDefaultWeek);
				}.bind(this));
			}

			return oContext;
		},

		/*
			returns the default status code for a weekly report which represents "draft"
		 */
		_getDefaultStatusID: function() {
			return "1"; //draft
		},

		/**
		 * sets the default values for a weekly report into the odatamodel with context.
		 * creates the Texts array and sets it to the viewModel
		 * @param  {object} oODataModel  the odata model
		 * @param  {object} oContext     binding context from the view
		 * @param  {object} oDefaultWeek the value from the WRcalendarWeekVH that is marked as default
		 */
		_setDefaultValues: function(oODataModel, oContext, oDefaultWeek) {
			if (!oDefaultWeek) {
				return;
			}

			var sSubject = oODataModel.getProperty("Subject", oContext);
			if (sSubject === "") {
				oODataModel.setProperty("Subject", "Weekly Report CW" + oDefaultWeek.PeriodName, oContext);
			}

			oODataModel.setProperty("CalendarWeekID", oDefaultWeek.PeriodID, oContext);
			var aTexts = this._createTextsFromCalendarWeek(oDefaultWeek.PeriodID);
			this._oViewModel.setProperty("/Texts", aTexts);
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
			//TODO change to wr navigation
			oRouter.navToWRWeeklyReport(this._sTextObjectID, true, sSelectedPeriod);
		},

		/*
		 * for action we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			var sExpands = "PersonResponsible,Texts";
			if (!this._sVersion) {
				sExpands += ",Restriction,Restriction/RestrictionUser,AccessCount";
			}
			return sExpands;
		},

		/*
		 * the navigation that is triggered after an object was created inline.
		 * in dialog mode the dialog switches to view mode.
		 */
		navAfterSuccessfullCreateInline: function(oRouter, oData) {
			//TODO change to wr navigation
			oRouter.navToWRWeeklyReport(oData.ID, true);
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control.
		 */
		getTextObjectTypeName: function() {
			return "Weekly Report";
		},

		getTextObjectSetName: function() {
			return "WeeklyReportSet";
		},

		/*
			Text that is shown when the text object is shared on other org units
		 */
		getTextObjectSharedIndicatorText: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(
				"appWeeklyReportTextObjectSharedIndicatorText");
		},

		/*
		 * the display of the versions dialog for an action
		 */
		showVersionDialog: function(sMISSolutionID, sTextobjectID, sVersion, sPeriodID) {
			this.getOwnerComponent().getTextObjectDialogHelper().showWeeklyReportVersion(
				sMISSolutionID,
				sTextobjectID,
				sVersion,
				sPeriodID);
		},



		/**
		 * override to hide the period selector in WR detail page
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToEditMode: function(bRunningInDialog) {
			if (TextObjectDetailController.prototype._switchToEditMode) {
				TextObjectDetailController.prototype._switchToEditMode.apply(this, arguments);
			}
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
			var oBundle = this.getModel("i18n").getResourceBundle();
			var bIsValid = true;
			if (!this._hasValidDescriptionLength()) {
				this.showErrorMessage(oBundle.getText("errorMessageMaxLengthDescription"));
				Log.error("Description length was exceeded.");
				bIsValid = false;
			}

			const mErrorInfo = this.byId("responsibleEdit").validate();
			if (mErrorInfo.length > 0) {
				const oContext = this.getView().getBindingContext();

				sap.ui.getCore().getMessageManager().addMessages([new Message({
					type: MessageType.Error,
					code: "/NEWMIS/CLIENT/013",
					id: "mandatory-" + Date.now(),
					processor: oContext.getModel(),
					target: oContext.getPath() + "/PersonResp",
					message: mErrorInfo[0].message,
					description: mErrorInfo[0].message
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
			var sDescription = this.getView().getBindingContext().getProperty("Description");
			if (!sDescription) {
				return true;
			}
			var oSettingsModel = this.getOwnerComponent().getModel("settings");
			var iMaxLength = oSettingsModel.getProperty("/MaxNumCharTextobj");
			return iMaxLength > sDescription.length;
		}

	});
});