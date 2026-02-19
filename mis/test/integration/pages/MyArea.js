sap.ui.define([
	"sap/ui/test/Opa5",
	"mis/test/integration/pages/Common",
	"mis/test/integration/utils/shareOptions",
	"sap/ui/test/actions/Press"
], function(Opa5, Common, shareOptions, Press) {
	"use strict";

	const oOptions = {
		viewName: "MyArea",
		viewNamespace: "mis.features.myArea."
	};

	Opa5.createPageObjects({

		onMyAreaPage: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTitle: function() {
					return this._checkForTheTitle({
						id: "testingIDTitle",
						titleProperty: "text",
						expectedText: "My Area - DummyFirstname DummyLastname"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		},

		onMyAreaPage_ActionsTasksTab: {
			baseClass: Common,
			actions: jQuery.extend({
				iPressActiveOnlyButton: function() {
					return this._clickButtonByText({
						text: "Active Only"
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
		},

		onMyAreaPage_ApprovalsTab: {
			baseClass: Common,
			actions: jQuery.extend({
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
				iShouldSeeTheTable: function() {
					return this._checkForControlById({
						id: "approvalsTable"
					});
				},

				iShouldSeeTheViewSettingsDialog: function() {
					return this._checkForControlType({
						controlType: "sap.m.ViewSettingsDialog"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		},

		onMyAreaPage_MeetingsTab: {
			baseClass: Common,
			actions: jQuery.extend({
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
						id: "meetingsTable"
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
		},

		onMyAreaPage_LinksTab: {
			baseClass: Common,
			actions: jQuery.extend({
				iPressNewButton: function() {
					return this._clickButtonByText({
						text: "New"
					});
				},

				iPressSortAndFilterButton: function() {
					return this._clickSortFilterButton();
				},

				iCloseADialog: function() {
					return this._clickButtonInOpenDialog({
						id: "cancelbutton"
					});
				},

				iFillOutTheNewDialog: function(oParams) {
					return this.waitFor({
						searchOpenDialogs: true,
						controlType: "sap.m.Input",
						success: function(aInput) {
							aInput[0].setValue(oParams.description);
							aInput[1].setValue(oParams.url);

							return true;
						},
						errorMessage: "Couldn't find Input Controls in an open Dialog!"
					});
				},

				iPressSaveButtonInDialog: function() {
					return this._clickButtonInOpenDialog({
						id: "savebutton"
					});
				},

				iDeleteFirstLink: function() {
					let oDeleteButtonFirstEntry = null;
					return this.waitFor({
						controlType: "sap.m.ColumnListItem",
						viewName: oOptions.sViewName,
						viewNamespace: oOptions.sViewNamespace,
						check: function(aItem) {
							oDeleteButtonFirstEntry = aItem[0].getCells()[1].getItems()[
								0]; //Get Delete Button from ColumnListItem
							return true;
						},
						success: function() {
							let oPress = new Press();
							oPress.executeOn(oDeleteButtonFirstEntry);
						},
						errorMessage: "Couldn't delete first Link in Table"
					});
				}
			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheTable: function() {
					return this._checkForControlById({
						id: "linksTable"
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
		},

		onMyAreaPage_AccessTab: {
			baseClass: Common,
			actions: jQuery.extend({

			}, shareOptions.createActions(oOptions)),

			assertions: jQuery.extend({
				iShouldSeeTheAccessBasedOnRolesTable: function() {
					return this._checkForControlById({
						id: "accessRolesTable"
					});
				},

				iShouldSeeTheAccessForSpecificObjectsTable: function() {
					return this._checkForControlById({
						id: "accessObjectsTable"
					});
				}
			}, shareOptions.createAssertions(oOptions))
		}
	});

});