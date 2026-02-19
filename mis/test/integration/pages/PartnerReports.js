sap.ui.define([
	"sap/ui/test/Opa5",
	"mis/test/integration/pages/Common",
	"mis/test/integration/utils/shareOptions",
	"sap/ui/test/actions/Press"
], function(Opa5, Common, shareOptions, Press) {
	"use strict";

	const oOptions = {
		viewName: "PartnerReportsMain",
		viewNamespace: "mis.features.partnerReports."
	};

	Opa5.createPageObjects({

		onPartnerReportsPage: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTitle: function() {
					return this._checkForTheTitle({
						id: "testingIDTitle",
						titleProperty: "text",
						expectedText: "Statoil"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		},

		onPartnerReportsPage_OverviewTab: {
			baseClass: Common,
			actions: jQuery.extend({
				iPressGetLinkButton: function() {
					return this._clickButtonByText({
						text: "Get Link"
					});
				},

				iPressEditButton: function() {
					return this._clickButtonByText({
						text: "Edit"
					});
				},

				iPressNewButton: function() {
					return this._clickButtonByText({
						text: "New"
					});
				},

				iPressSortAndFilterButton: function() {
					return this._clickSortFilterButton();
				},

				iPressCommentsButton: function() {
					return this._pressControlById({
						id: "testingIDComments",
						errorMessage: "Did not find the Button for comments!"
					});
				},

				iCloseADialog: function() {
					//Only one Button available in the Dialog (There is no specific ID so we can't check for it)
					return this._clickButtonInOpenDialog({
						id: ""
					});
				}
			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTable: function() {
					return this._checkForControlById({
						id: "indicatorsTable"
					});
				},

				iShouldSeeLockButton: function() {
					return this._checkForButtonByText({
						text: "Lock"
					});
				},

				iShouldSeeADialog: function() {
					return this._checkForControlType({
						controlType: "sap.m.Dialog"
					});
				},

				iShouldSeeTheViewSettingsDialog: function() {
					return this._checkForControlType({
						controlType: "sap.m.ViewSettingsDialog"
					});
				},

				iShouldTheCommentsPopover: function() {
					return this._checkForControlType({
						controlType: "sap.m.Popover"
					});
				},

				iShouldSeeTheAddCommentsButton: function() {
					return this.waitFor({
						searchOpenDialogs: true,
						controlType: "sap.m.Button",
						success: function(aButton) {
							return aButton.length === 1 && aButton[0].getTooltip() ===
								"Add Comment";
						},
						errorMessage: "Did not find the \"Add Comment\" Button in the open Comments Popover!"
					});
				},

				iShouldSeeTheCommentsListFilled: function() {
					return this._checkForACertainList({
						listType: "sap.m.List",
						aggregationName: "items"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		},

		onPartnerReportsPage_RisksTab: {
			baseClass: Common,
			actions: jQuery.extend({
				iPressGetLinkButton: function() {
					return this._clickButtonByText({
						text: "Get Link"
					});
				},

				iPressExportButton: function() {
					return this._clickButtonByText({
						text: "Export"
					});
				},

				iPressSortAndFilterButton: function() {
					return this._clickSortFilterButton();
				},

				iCloseADialog: function() {
					return this._clickButtonInOpenDialog({
						id: "cancelbutton"
					});
				}
			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheRiskRegisterTable: function() {
					return this._checkForControlById({
						id: "risksTable"
					});
				},

				iShouldSeeTheRiskActionsTable: function() {
					return this._checkForControlById({
						id: "riskActionsTable"
					});
				},

				iShouldSeeTheViewSettingsDialog: function() {
					return this._checkForControlType({
						controlType: "sap.m.ViewSettingsDialog"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		},

		onPartnerReportsPage_ActionsTab: {
			baseClass: Common,
			actions: jQuery.extend({
				iPressGetLinkButton: function() {
					return this._clickButtonByText({
						text: "Get Link"
					});
				},

				iPressExportButton: function() {
					return this._clickButtonByText({
						text: "Export"
					});
				},

				iPressEditButton: function() {
					return this._clickButtonByText({
						text: "Edit"
					});
				},

				iPressNewButton: function() {
					return this._clickButtonByText({
						text: "New"
					});
				},

				iPressSortAndFilterButton: function() {
					return this._clickSortFilterButton();
				},

				iCloseADialog: function() {
					//Only one Button available in the Dialog (There is no specific ID so we can't check for it)
					return this._clickButtonInOpenDialog({
						id: ""
					});
				}
			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTable: function() {
					return this._checkForControlById({
						id: "actionsTable"
					});
				},

				iShouldSeeADialog: function() {
					return this._checkForControlType({
						controlType: "sap.m.Dialog"
					});
				},

				iShouldSeeTheViewSettingsDialog: function() {
					return this._checkForControlType({
						controlType: "sap.m.ViewSettingsDialog"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		}
	});

});