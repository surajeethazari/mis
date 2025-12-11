sap.ui.define([
	"sap/ui/base/Object",
	"mis/features/share/Share.controller",
	"mis/features/attachments/Attachments.controller",
	"mis/features/version/Version.controller",
	"mis/features/externalLinks/ExternalLinks.controller",
	"mis/features/objectLinking/RelatedActions.controller",
	"mis/features/objectLinking/RelatedRisks.controller",
	"mis/features/objectLinking/RelatedIndicators.controller",
	"mis/features/comments/Comments.controller",
	"mis/features/meeting/MeetingsPopover.controller",
	"mis/features/objectLinking/RelatedStrategicObjectives.controller",
	"mis/features/objectLinking/RelatedOrgUnits.controller",
	"mis/features/objectLinking/RelatedActivities.controller",
	"mis/features/objectLinking/RelatedFindings.controller",
	"mis/features/objectLinking/RelatedPublished.controller",
	"mis/features/objectLinking/RelatedAssuranceObjects.controller",
	"mis/features/objectLinking/RelatedTasks.controller",
	"mis/features/objectLinking/RelatedMeetings.controller",
	"mis/common/constants/constants",
	"sap/base/Log"
], function(
	UI5Object, ShareController, AttachmentsController, VersionController, ExternalLinksController, RelatedActionsController,
	RelatedRisksController, RelatedIndicatorsController, CommentsController, MeetingsPopoverController,
	StrategicObjectivesController, RelatedOrgUnitsController, RelatedActivitiesController, RelatedFindingsController,
	RelatedPublished, RelatedAssuranceObjectsController, RelatedTasksController, RelatedMeetingsController, constants, Log
) {
	"use strict";

	return UI5Object.extend("mis.common.popovers.Popovers", {

		_oComponent: null,
		_oModel: null,
		_oView: null,

		constructor: function(oComponent, oModel, oView) {
			this._oComponent = oComponent;
			this._oModel = oModel;
			this._oView = oView;
		},

		showShares: function(oControl, sPath, bEditAllowed, bAuthEdit, fnOnOrgUnitSelected, fnOnAfterCountChange,
			fnOnAfterPopoverClose) {
			let oController = this._initializePopover(ShareController.createController, fnOnAfterCountChange,
				fnOnAfterPopoverClose);

			//attach once because the popover closes after the org unit is selected
			oController.attachEventOnce("orgUnitSelected", function(oEventOrgUnitSelect) {
				if (fnOnOrgUnitSelected && typeof(fnOnOrgUnitSelected) === "function") {
					let sOrgUnitID = oEventOrgUnitSelect.getParameters().sOrgUnitID;
					fnOnOrgUnitSelected(sOrgUnitID);
				}
			}, this);
			oController.setEditAllowed(bEditAllowed);
			oController.setAuthEdit(bAuthEdit);
			oController.loadShare(sPath);
			this._showPopover(oControl, oController);
		},

		showAttachments: function(oControl, sPath, bEditAllowed, bAuthEdit, sUploadUrl, iMaxFilesizeMB,
			fnOnAfterCountChange,
			fnOnAfterPopoverClose) {
			let oController = this._initializePopover(AttachmentsController.createController, fnOnAfterCountChange,
				fnOnAfterPopoverClose);
			oController.setEditAllowed(bEditAllowed);
			oController.setAuthEdit(bAuthEdit);
			oController.loadAttachments(sPath, sUploadUrl, iMaxFilesizeMB);
			this._showPopover(oControl, oController);
		},

		showVersions: function(oControl, sPath, fnOnVersionSelected, fnOnAfterCountChange, fnOnAfterPopoverClose) {
			let oController = this._initializePopover(VersionController.createController, fnOnAfterCountChange,
				fnOnAfterPopoverClose);

			//attach once because the popover closes after the version is selected
			oController.attachEventOnce("versionSelected", function(oEventVersionSelect) {
				if (fnOnVersionSelected && typeof(fnOnVersionSelected) === "function") {
					let oActionVersion = oEventVersionSelect.getParameters().oActionVersion;
					fnOnVersionSelected(oActionVersion);
				}
			});

			oController.loadVersions(sPath);
			this._showPopover(oControl, oController);
		},

		showExternalLinks: function(oControl, sPath, bEditAllowed, bAuthEdit, fnOnAfterCountChange, fnOnAfterPopoverClose) {
			let oController = this._initializePopover(ExternalLinksController.createController, fnOnAfterCountChange,
				fnOnAfterPopoverClose);
			oController.setEditAllowed(bEditAllowed);
			oController.setAuthEdit(bAuthEdit);
			oController.loadExternalLinks(sPath);
			this._showPopover(oControl, oController);
		},

		showRelatedActions: function(oControl, sPath, bEditAllowed, bAuthEdit, fnOnNewPressed, fnOnAddPressed,
			fnOnAfterCountChange,
			fnOnAfterPopoverClose) {
			let oController = this._initializePopover(RelatedActionsController.createController, fnOnAfterCountChange,
				fnOnAfterPopoverClose);
			oController.setEditAllowed(bEditAllowed);
			oController.setAuthEdit(bAuthEdit);

			//attach once because the popover closes after the action is selected
			oController.attachEventOnce("onNewPressed", function(oEventCommentSelect) {
				if (fnOnNewPressed && typeof(fnOnNewPressed) === "function") {
					fnOnNewPressed();
				}
			}, this);
			oController.attachEventOnce("onAddPressed", function(oEventCommentSelect) {
				if (fnOnAddPressed && typeof(fnOnAddPressed) === "function") {
					fnOnAddPressed();
				}
			}, this);

			oController.loadRelatedActions(sPath);
			this._showPopover(oControl, oController);
		},

		/**
		 * Show Popover for related Risks, RiskIssues and Charts
		 *
		 * @param {map} mOptions - Options for showing the Popover
		 * @param {string} mOptions.MISSolutionID - Current Solution ID
		 * @param {sap.ui.core.Control} mOptions.control - Opener Control for positioning
		 * @param {string} mOptions.risksPath - Binding Path for the Risk List
		 * @param {string} mOptions.riskIssuesPath - Binding Path for the Risk Issue List
		 * @param {string} mOptions.chartsPath - Binding Path for the Charts
		 * @param {bool} mOptions.editAllowed - Whether to Allow editing in general
		 * @param {bool} mOptions.authEdit - Whether the user is allowed to edit
		 * @param {bool} mOptions.showCharts - Whether the user is allowed to add links to charts or not
		 * @param {function} [mOptions.onAddPressed] - Callback called when the add-button is pressed
		 * @param {function} [mOptions.onAfterCountChange] - Callback called when the number of items changes
		 * @param {function} [mOptions.onAfterPopoverClose] - Callback called after the popover has closed
		 * @returns {void}
		 */
		showRelatedRisks: function(mOptions) {
			let oController = this._initializePopover(RelatedRisksController.createController, mOptions
				.onAfterCountChange, mOptions.onAfterPopoverClose);
			oController.setEditAllowed(mOptions.editAllowed);
			oController.setAuthEdit(mOptions.authEdit);
			oController.setShowCharts(mOptions.showCharts);
			oController.setShowTaskRisks(mOptions.showTaskRisks);

			//attach once because the popover closes after the risk / risk issue is selected
			oController.attachEventOnce("onAddPressed", function(oEventCommentSelect) {
				if (mOptions.onAddPressed && typeof(mOptions.onAddPressed) === "function") {
					mOptions.onAddPressed(oController.getSelectedType());
				}
			}, this);

			oController.attachEventOnce("afterClose", function() {
				if (mOptions.onAfterPopoverClose && typeof(mOptions.onAfterPopoverClose) === "function") {
					mOptions.onAfterPopoverClose();
				}
			}, this);

			oController.loadRelatedRisks(mOptions.MISSolutionID, mOptions.risksPath, mOptions.riskIssuesPath, mOptions
				.chartsPath, mOptions.taskRisksPath);
			this._showPopover(mOptions.control, oController);

			return oController;
		},

		showRelatedPublishedRisks: function(oControl, sPath, sMISSolutionID, bEditAllowed, bAuthEdit, fnOnOrgUnitSelected,
			fnOnAfterCountChange, fnOnAfterPopoverClose) {

			let oController = this._initializePopover(RelatedPublished.createController, fnOnAfterCountChange,
				fnOnAfterPopoverClose);

			oController.setEditAllowed(bEditAllowed);
			oController.setAuthEdit(bAuthEdit);
			oController.loadPublished(sPath, sMISSolutionID);
			this._showPopover(oControl, oController);
		},

		showRelatedIndicators: function(oControl, sPeriodID, sPath, bEditAllowed, bAuthEdit, fnOnAddPressed,
			fnOnAfterCountChange,
			fnOnAfterPopoverClose) {
			let oController = this._initializePopover(RelatedIndicatorsController.createController,
				fnOnAfterCountChange, fnOnAfterPopoverClose);
			oController.setEditAllowed(bEditAllowed);
			oController.setAuthEdit(bAuthEdit);

			//attach once because the popover closes after the indicator is selected
			oController.attachEventOnce("onAddPressed", function(oEventCommentSelect) {
				if (fnOnAddPressed && typeof(fnOnAddPressed) === "function") {
					fnOnAddPressed();
				}
			}, this);

			oController.loadRelatedIndicators(sPeriodID, sPath);
			this._showPopover(oControl, oController);
		},

		showRelated: function(sType, mOptions) {
			let oControllerClass; // TODO: Implement lazy loading
			switch (sType) {
				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					oControllerClass = RelatedActivitiesController;
					break;
				case constants.TEXT_OBJECT_TYPES.FINDING:
					oControllerClass = RelatedFindingsController;
					break;
				case constants.TEXT_OBJECT_TYPES.ASSURANCE_OBJECT:
					oControllerClass = RelatedAssuranceObjectsController;
					break;
				case constants.TEXT_OBJECT_TYPES.ACTION:
					oControllerClass = RelatedActionsController;
					break;
				case constants.TEXT_OBJECT_TYPES.MEETING:
					oControllerClass = RelatedMeetingsController;
					break;
				case constants.TEXT_OBJECT_TYPES.TASK:
					oControllerClass = RelatedTasksController;
					break;
				default:
					Log.error("Invalid related type: " + sType);
					return;
			}

			const oController = this._initializePopover(
				oControllerClass.createController, mOptions.onAfterChange, mOptions.onAfterClose
			);
			oController.setEditAllowed(mOptions.canEdit);
			oController.setAuthEdit(mOptions.authEdit);

			// TODO: use attachEvent and Remove after closing
			if (mOptions.onAddPressed) {
				oController.attachEventOnce("onAddPressed", () => {
					if (oController.hasMultiple) {
						mOptions.onAddPressed(oController.getSelectedType());
					} else {
						mOptions.onAddPressed();
					}
				});
			}
			if (mOptions.onNewPressed) {
				oController.attachEventOnce("onNewPressed", mOptions.onNewPressed);
			}

			oController.load(mOptions);
			this._showPopover(mOptions.source, oController);
		},


		showComments: function(oControl, sPath, bEditAllowed, fnOnAddComment, fnOnCommentSelected, fnOnAfterCountChange,
			fnOnAfterPopoverClose, sMISSolutionID) {
			let oController = this._initializePopover(CommentsController.createController, fnOnAfterCountChange,
				fnOnAfterPopoverClose);
			oController.setEditAllowed(bEditAllowed);

			//attach once because the popover closes after the comment is selected
			oController.attachEventOnce("commentSelected", function(oEventCommentSelect) {
				if (fnOnCommentSelected && typeof(fnOnCommentSelected) === "function") {
					let oComment = oEventCommentSelect.getParameters().oComment;
					fnOnCommentSelected(oComment);
				}
			}, this);

			//attach once because the popover closes after the comment is added
			oController.attachEventOnce("addComment", function(oEventAddComment) {
				if (fnOnAddComment && typeof(fnOnAddComment) === "function") {
					fnOnAddComment();
				}
			}, this);

			oController.loadComments(sPath, sMISSolutionID);
			this._showPopover(oControl, oController);
		},


		showRelatedStrategicObectives: function(oControl, sPath, bEditAllowed, bAuthEdit, fnOnAdd, fnOnSelect,
			fnOnAfterCountChange, fnOnAfterPopoverClose) {

			let oController = this._initializePopover(StrategicObjectivesController.createController,
				fnOnAfterCountChange,
				fnOnAfterPopoverClose);
			oController.setEditAllowed(bEditAllowed);
			oController.setAuthEdit(bAuthEdit);

			//attach once because the popover closes after the comment is selected
			oController.attachEventOnce("onSelected", function(oEvent) {
				if (typeof(fnOnSelect) === "function") {
					let oItem = oEvent.getParameters().item;
					fnOnSelect(oItem);
				}
			}, this);

			//attach once because the popover closes after the comment is added
			oController.attachEventOnce("onAddPressed", function(oEvent) {
				if (typeof(fnOnAdd) === "function") {
					fnOnAdd();
				}
			}, this);

			oController.loadItems(sPath);
			this._showPopover(oControl, oController);
		},

		destroyMeetingPopover: function() {
			if (!this._oMeetingPopoverController) {
				return;
			}

			this._oMeetingPopoverController.destroy();
			this._oMeetingPopoverController = undefined;
		},

		showMeeting: function(oControl, sPath, iStartTimeStamp, fnOnAfterPopoverClose) {
			let fnOnAfterCountChange = function() {}; // Unused

			if (this._oMeetingPopoverControllerStartTimeStamp !== iStartTimeStamp) {
				//destroy the popover in case a new meeting or the same meeting was started
				this.destroyMeetingPopover();
				this._oMeetingPopoverControllerStartTimeStamp = iStartTimeStamp;
			}

			if (!this._oMeetingPopoverController) {
				this._oMeetingPopoverController = this._initializePopover(
					MeetingsPopoverController.createController,
					fnOnAfterCountChange,
					fnOnAfterPopoverClose
				);

			}

			this._oMeetingPopoverController.bindElement(this._oComponent.getModel("state").getProperty(
				"/meeting/path"));
			this._showPopover(oControl, this._oMeetingPopoverController);
		},

		showOrgUnits: function(
			oControl, sPath, bEditAllowed, bAuthEdit, fnOnAdd, fnOnAfterCountChange
		) {
			let oController = this._initializePopover(RelatedOrgUnitsController.createController, fnOnAfterCountChange,
				function fnOnAfterPopoverClose() {});
			oController.setEditAllowed(bEditAllowed);
			oController.setAuthEdit(bAuthEdit);

			//attach once because the popover closes after the comment is added
			oController.attachEventOnce("onAddPressed", function(oEvent) {
				if (typeof(fnOnAdd) === "function") {
					fnOnAdd();
				}
			}, this);

			oController.loadItems(sPath);
			this._showPopover(oControl, oController);

		},

		/**
		 * create an instance of a popover controller like version, attachments, external links, ...
		 * @param  {function} fnCreateController factory function to create the controller
		 * @param  {function} fnOnAfterCountChange function called after count has changed
		 * @param  {function} fnOnAfterPopoverClose function called after popover has changed
		 * @return {object}                    the instantiated and configured popoverController
		 */
		_initializePopover: function(fnCreateController, fnOnAfterCountChange, fnOnAfterPopoverClose) {
			let oController;
			this._oComponent.runAsOwner(function() {
				oController = fnCreateController(
					this._oComponent.getContentDensityClass(),
					this._oView,
					fnOnAfterCountChange,
					fnOnAfterPopoverClose
				);
			}.bind(this));
			return oController;
		},

		/**
		 * open the popover in relation to the oSourceBtn control.
		 * @param  {object} oControl control to show place the popover next to
		 * @param  {object} oPopoverController instance of popoverController
		 */
		_showPopover: function(oControl, oPopoverController) {
			// delay because addDependent will do a async rendering
			// and the popover will immediately close without it.
			window.setTimeout(function() {
				oPopoverController.openBy(oControl);
			}, 0);
		}

	});
});