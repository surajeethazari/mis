sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/m/PlacementType",
	"mis/features/meeting/MeetingHelper",
	"mis/features/objectLinking/RelatedActions.controller",
	"sap/ui/model/json/JSONModel",
	"mis/common/constants/constants",
	"mis/common/textObject/formatter",
	"mis/common/util/MISDevice"
], function(PopoverController, PlacementType, MeetingHelper, RelatedActionsController, JSONModel, constants, formatter,
	MISDevice) {
	"use strict";

	/*
		Controller for the MeetingsPopover.
		The binding path is given to the controller via the bindElement method.
	 */
	let MeetingsPopover = PopoverController.extend("mis.features.meeting.MeetingsPopover", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_formatters: formatter,

		_oViewModel: null,

		_iPopoverExpandedWidth: 870,

		_iPopoverCollapsedWidth: 520,

		_iPopoverTargetHeight: 600,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			PopoverController.prototype.onInit.apply(this, arguments);

			this._oViewModel = new JSONModel({

			});
			this.setModel(this._oViewModel, "viewModel");
		},

		onExit: function() {
			if (PopoverController.prototype.onExit) {
				PopoverController.prototype.onExit.apply(this, arguments);
			}
		},

		getPopoverPlacement: function() {
			return PlacementType.Right;
		},

		bindElement: function(sPath) {
			if (this._oPopover.getElementBinding() && this._oPopover.getElementBinding().getPath() === sPath) {
				this.onRefreshMeetingPressed();
				//TODO how to check if the view is still ok?
				return;
			}

			this._oPopover.unbindElement();
			this._collapsePopover();
			let sExpand = this.getExpandsForViewBinding();
			let mUrlParameters = sExpand ? {
				"expand": sExpand
			} : {};
			this._oPopover.bindElement(sPath, mUrlParameters);
		},

		/*
		 * for action we directly expand the responsible person
		 */
		getExpandsForViewBinding: function() {
			// INFO we assume that we show the Meeting in the CURRENT Period -> show IndicatorPeriodVariant
			let sRelatedIndicatorsExpand = "Topics/RelatedIndicators,Topics/RelatedIndicators/ObjLinkToIndPerVar,";

			return (
				"Restriction,AccessCount,Owner,Organizers,Topics,Topics/Charts," +
				"Topics/Attachments,Topics/Comments,Topics/Links,Topics/OrgUnits," +
				"Topics/RelatedActions,Topics/RelatedActions/ObjLinkToAction,Topics/RelatedActions/ObjLinkToAction/PersonResponsibles," +
				sRelatedIndicatorsExpand +
				"Topics/RelatedRiskIssues,Topics/RelatedRiskIssues/ObjLinkToRiskIssue," +
				"Topics/RelatedRisks,Topics/RelatedRisks/ObjLinkToRisk," +
				"Topics/RelatedStrategicObjectives,Topics/RelatedStrategicObjectives/ObjLinkToStratObj," +
				"Topics/Responsibles"
			);
		},

		/*
		 * OVERWRITTEN from PopoverController
		 */
		_beforePopoverOpen: function() {

		},

		/*
		 * OVERWRITTEN from PopoverController
		 */
		_afterPopoverOpen: function() {
			if (this._iLastScrollPosTop <= 0) {
				return;
			}

			//restore scroll position
			this.byId("idMainScrollContainer").scrollTo(0, this._iLastScrollPosTop, 0);
			this._iLastScrollPosTop = 0;
		},

		/*
		 * OVERWRITTEN from PopoverController
		 */
		_beforePopoverClose: function() {
			let oScrollContainer = this.byId("idMainScrollContainer");
			this._iLastScrollPosTop = oScrollContainer.getScrollDelegate().getScrollTop();
		},

		/*
		 * OVERWRITTEN from PopoverController
		 */
		_afterPopoverClose: function(oCallerView, fnAfterPopoverClose) {
			if (fnAfterPopoverClose && typeof(fnAfterPopoverClose) === "function") {
				fnAfterPopoverClose();
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onRefreshMeetingPressed: function() {
			this.getModel().read(this._oPopover.getElementBinding().getPath(), {
				urlParameters: {
					"$expand": this.getExpandsForViewBinding()
				},
				success: function(mData, oResponse) {
					MeetingHelper.updateTopicTimes(this.byId("idTopicList"), "topicStartTime");
				}.bind(this),
				error: function(mData, oResponse) {

				}
			});
		},

		onListUpdateFinished: function(oEvent) {
			if (!this.getView().getBindingContext()) {
				return;
			}

			MeetingHelper.updateTopicTimes(oEvent.getSource(), "topicStartTime");

			//expand the first topic list item
			// if (!this._oLastExpandedCustomListItem) {
			// 	this._expandFirstTopic();
			// }

		},

		onEndMeetingPressed: function(oEvent) {
			this.getOwnerComponent().endMeeting();
			this._oPopover.close();
		},

		configurePopover: function() {
			this._oPopover.setHorizontalScrolling(false);
			let iWinHeight = window.innerHeight;
			let iTargetSize = Math.max(this._iPopoverTargetHeight, iWinHeight / 2);

			this._oPopover.setContentHeight(iTargetSize + "px");
			this._oPopover.setVerticalScrolling(false);
		},


		onTopicPressed: function(oEvent) {
			let oCustomListItem = oEvent.getSource();

			if (this._oLastExpandedCustomListItem !== oCustomListItem) {
				this._collapsePopover(oCustomListItem);
			}

			this._expandTopicCustomListItem(oCustomListItem);


			this._oLastExpandedCustomListItem = oCustomListItem;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// EventHandler to show right side content
		// /////////////////////////////////////////////////////////////////////////////

		onShowExternalLinks: function(oEvent) {
			if (this._closeRightSideOnUntoggle(oEvent)) {
				return;
			}
			this._untoggleOtherToggleButtons(oEvent);

			let oController = this._showRightSideContent("mis.features.externalLinks.ExternalLinks", oEvent
				.getSource());

			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();

			oController.loadExternalLinks(sPath + "/Links");
		},

		onShowAttachments: function(oEvent) {
			if (this._closeRightSideOnUntoggle(oEvent)) {
				return;
			}
			this._untoggleOtherToggleButtons(oEvent);

			let oController = this._showRightSideContent("mis.features.attachments.Attachments", oEvent.getSource());

			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			let oSettingsModel = this.getOwnerComponent().getModel("settings");
			let iMaxFilesizeMB = oSettingsModel.getProperty("/MaxFilesizeMB");
			let sServiceUrl = this.getOwnerComponent().getServicePathFromManifest();
			let sUploadUrl = sServiceUrl + sPath;
			oController.loadAttachments(sPath + "/Attachments", sUploadUrl, iMaxFilesizeMB);
		},

		onShowComments: function(oEvent) {
			if (this._closeRightSideOnUntoggle(oEvent)) {
				return;
			}
			this._untoggleOtherToggleButtons(oEvent);

			let oTextObjectDialogHelper = this.getOwnerComponent().getTextObjectDialogHelper();
			let oMeeting = this.getView().getBindingContext().getObject();
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			let oController = this._showRightSideContent("mis.features.comments.Comments", oEvent.getSource());
			let fnAfterClose = function() {
				//nothing to see here
			};
			oController.setEditAllowed(oMeeting.ChangeProperties.CanEdit);
			oController.loadComments(sPath + "/Comments", oMeeting.MISSolutionID);

			//attach once because the popover closes after the comment is selected
			oController.attachEvent("commentSelected", function(oEventCommentSelect) {
				let oComment = oEventCommentSelect.getParameters().oComment;
				oTextObjectDialogHelper.showComment(oMeeting.MISSolutionID, oMeeting.OrgID, oComment.ID,
					oComment.PeriodID, fnAfterClose);
				this._oPopover.close();
			}, this);

			//attach once because the popover closes after the comment is added
			oController.attachEvent("addComment", function(oEventAddComment) {
				oTextObjectDialogHelper.createComment(sPath + "/Comments", oMeeting.MISSolutionID, oMeeting
					.OrgID, oMeeting.PeriodID,
					fnAfterClose);
				this._oPopover.close();
			}, this);
		},

		onShowRelatedStrategicObjectives: function(oEvent) {
			if (this._closeRightSideOnUntoggle(oEvent)) {
				return;
			}
			this._untoggleOtherToggleButtons(oEvent);

			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			let oController = this._showRightSideContent("mis.features.objectLinking.RelatedStrategicObjectives", oEvent
				.getSource());
			oController.loadItems(sPath + "/RelatedStrategicObjectives");
		},

		onShowRelatedRisks: function(oEvent) {
			if (this._closeRightSideOnUntoggle(oEvent)) {
				return;
			}
			this._untoggleOtherToggleButtons(oEvent);

			let oController = this._showRightSideContent("mis.features.objectLinking.RelatedRisks", oEvent.getSource());
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			oController.setShowCharts(true);
			oController.setShowTaskRisks(oButton.getBindingContext().getProperty("MISSolutionID") === constants.MIS_SOLUTIONS.A2A ? true : false);
			oController.loadRelatedRisks(oButton.getBindingContext().getProperty("MISSolutionID"), sPath +
				"/RelatedRisks", sPath +
				"/RelatedRiskIssues", sPath + "/Charts", sPath + "/RelatedRiskTrm");
		},

		onShowRelatedActions: function(oEvent) {
			if (this._closeRightSideOnUntoggle(oEvent)) {
				return;
			}
			this._untoggleOtherToggleButtons(oEvent);

			let oController = this._showRightSideContent("mis.features.objectLinking.RelatedActions", oEvent
				.getSource());
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			oController.loadRelatedActions(sPath + "/RelatedActions");
		},

		onShowRelatedAssurance: function(oEvent) {
			if (this._closeRightSideOnUntoggle(oEvent)) {
				return;
			}
			this._untoggleOtherToggleButtons(oEvent);

			let oController = this._showRightSideContent("mis.features.objectLinking.RelatedAssuranceObjects", oEvent
				.getSource());
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			oController.load({
				path: sPath,
				source: oButton
			});
		},

		onShowRelatedIndicators: function(oEvent) {
			if (this._closeRightSideOnUntoggle(oEvent)) {
				return;
			}
			this._untoggleOtherToggleButtons(oEvent);

			let oController = this._showRightSideContent("mis.features.objectLinking.RelatedIndicators", oEvent
				.getSource());
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();

			oController.loadRelatedIndicators(constants.PERIODS.CURRENT_ID, sPath + "/RelatedIndicators");
		},

		onShowOrgUnits: function(oEvent) {
			if (this._closeRightSideOnUntoggle(oEvent)) {
				return;
			}
			this._untoggleOtherToggleButtons(oEvent);

			let oController = this._showRightSideContent("mis.features.objectLinking.RelatedOrgUnits", oEvent
				.getSource());
			let oButton = oEvent.getSource();
			let sPath = oButton.getBindingContext().getPath();
			oController.loadItems(sPath + "/OrgUnits");
		},



		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_expandPopover: function(oSourceControl) {
			//TODO remove magic number
			this._oPopover.setContentWidth(this._iPopoverExpandedWidth + "px");
			this.byId("idRightSideScrollContainer").setVisible(true);
			let yScrollPos = this.byId("idMainScrollContainer").getScrollDelegate().getScrollTop();

			setTimeout(function() {
				oSourceControl.focus();
				this.byId("idMainScrollContainer").scrollTo(0, yScrollPos, 0);
			}.bind(this), 0);
		},

		_collapsePopover: function(oSourceControl) {
			//TODO remove magic number
			this._oPopover.setContentWidth(this._iPopoverCollapsedWidth + "px");
			this.byId("idRightSideScrollContainer").setVisible(false);

			let aRightSideContent = this.byId("idRightSideMenu").getContent();
			for (let i = 0; i < aRightSideContent.length; i++) {
				aRightSideContent[i].destroy();
			}

			this.byId("idRightSideMenu").removeAllContent();
			let yScrollPos = this.byId("idMainScrollContainer").getScrollDelegate().getScrollTop();

			if (oSourceControl) {
				setTimeout(function() {
					oSourceControl.focus();
					//TODO workaround for loosing the scroll position after the popover rerenders
					//this is caused by the changed content width. is there another way to show/hide the right side?
					this.byId("idMainScrollContainer").scrollTo(0, yScrollPos, 0);
				}.bind(this), 0);
			}
		},

		_expandFirstTopic: function() {
			let oList = this.byId("idTopicList");
			let aListItems = oList.getItems();

			if (!aListItems || aListItems.length <= 0) {
				this._oLastExpandedCustomListItem = null;
			}

			let oListItemToExpand = aListItems[0];
			this._expandTopicCustomListItem(oListItemToExpand);
			this._oLastExpandedCustomListItem = oListItemToExpand;
		},

		_showRightSideContent: function(sViewPath, oSourceControl) {
			sap.ui.core.UIComponent.getRouterFor(this);

			let oView = null;
			this.getOwnerComponent().runAsOwner(function() {
				oView = sap.ui.xmlview(sViewPath);
			});

			let oController = oView.getController();
			if (oController.setEditAllowed) {
				oController.setEditAllowed(false);
			}
			if (oController.setAuthEdit) {
				oController.setAuthEdit(false);
			}

			oView.addStyleClass(MISDevice.getContentDensityClass());
			this.byId("idRightSideMenu").removeAllContent();
			this.byId("idRightSideMenu").insertContent(oView, 0);
			this._expandPopover(oSourceControl);

			return oController;
		},

		_closeRightSideOnUntoggle: function(oEvent) {
			if (oEvent.getParameter("pressed") === false) {
				this._collapsePopover(oEvent.getSource());
				return true;
			}
			return false;
		},

		_untoggleOtherToggleButtons: function(oEvent) {
			let oPressedToogleButton = oEvent.getSource();
			let oCustomListItem = oPressedToogleButton.getParent();

			let aListItemElements = oCustomListItem.getContent();
			for (let j = 0; j < aListItemElements.length; j++) {
				if (aListItemElements[j].getMetadata().getName() !== "sap.m.ToggleButton") {
					continue;
				}
				if (aListItemElements[j] === oPressedToogleButton) {
					continue;
				}

				aListItemElements[j].setPressed(false);

			}
		},

		_expandTopicCustomListItem: function(oCustomListItemToExpand) {
			let oList = this.byId("idTopicList");
			let aListItems = oList.getItems();
			for (let i = 0; i < aListItems.length; i++) {
				let j, aListItemElements;

				//
				if (aListItems[i] === oCustomListItemToExpand) {
					aListItemElements = aListItems[i].getContent();
					for (j = 0; j < aListItemElements.length; j++) {
						if (aListItemElements[j].getMetadata().getName() === "sap.m.ToggleButton" ||
							aListItemElements[j].getMetadata().getName() === "sap.m.HBox") {
							// No StratObj for PR, everything else gets displayed when toggled
							let bVisible = aListItemElements[j].getBindingContext().getProperty("MISSolutionID") !==
								constants.MIS_SOLUTIONS
								.PR || aListItemElements[j].getId().indexOf("meetingPopoverStratObjToggleButton") < 0;
							aListItemElements[j].setVisible(bVisible);
						}

						if (aListItemElements[j].hasStyleClass("topicTitle")) {
							aListItemElements[j].addStyleClass("topicTitleSelected");
						}
						if (aListItemElements[j].hasStyleClass("topicStartTime")) {
							aListItemElements[j].addStyleClass("topicStartTimeSelected");
						}
					}
					continue;
				}

				//deselect all toggle buttons
				aListItemElements = aListItems[i].getContent();
				for (j = 0; j < aListItemElements.length; j++) {
					if (aListItemElements[j].getMetadata().getName() === "sap.m.ToggleButton") {
						aListItemElements[j].setVisible(false);
						aListItemElements[j].setPressed(false);
					}
					if (aListItemElements[j].getMetadata().getName() === "sap.m.HBox") {
						aListItemElements[j].setVisible(false);
					}

					if (aListItemElements[j].hasStyleClass("topicTitle")) {
						aListItemElements[j].removeStyleClass("topicTitleSelected");
					}
					if (aListItemElements[j].hasStyleClass("topicStartTime")) {
						aListItemElements[j].removeStyleClass("topicStartTimeSelected");
					}
				}
			}
		},

		_formatterUrlForMeeting: function(sId) {
			return sId ? this.getRouter().urlForMeeting(sId) : "";
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		_formatterResponsiblesAvailable: function(aPerson) {
			return aPerson && aPerson.length > 0;
		}

	});

	MeetingsPopover.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange, fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.meeting.MeetingsPopover",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose
		);
		oController.configurePopover();

		return oController;
	};


	return MeetingsPopover;

});