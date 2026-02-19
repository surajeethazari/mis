sap.ui.define([
	"sap/ui/test/Opa5",
	"sap/ui/test/matchers/AggregationFilled",
	"sap/ui/test/matchers/AggregationLengthEquals",
	"sap/ui/test/actions/Press",
	"sap/ui/test/matchers/PropertyStrictEquals",
	"sap/ui/test/matchers/AggregationContainsPropertyEqual"
], function(Opa5, AggregationFilled, AggregationLengthEquals, Press, PropertyStrictEquals, AggregationContainsPropertyEqual) {
	"use strict";

	/*eslint-disable no-eq-null, eqeqeq */

	return {

		createActions: function(oOptions) {
			return {

				/**
				 *  Clicks on a certain Control
				 *
				 *	@param {Object} oParams						Parameter Object
				 *	@param {String} oParams.id					Id of the Control
				 *	@param {String} [oParams.errorMessage]		Optional error message (if undefined a default errorMessage is used)
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented action
				 */
				_pressControlById: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						autoWait: true,
						actions: new Press(),
						errorMessage: oParams.errorMessage == null ? "Did not find the Control with ID '" + oParams
							.id + "'" : oParams.errorMessage
					});
				},

				/**
				 *  Clicks on a certain Button which is found by the text
				 *
				 *	@param {Object} oParams						Parameter Object
				 *	@param {String} oParams.text				Text inide the Button Control
				 *	@param {String} [oParams.errorMessage]		Optional error message (if undefined a default errorMessage is used)
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented action
				 */
				_clickButtonByText: function(oParams) {
					let oActiveOnlyButton = null;
					return this.waitFor({
						controlType: "sap.m.Button",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						check: function(aButtons) {
							return aButtons.filter(function(oButton) {
								if (oButton.getText() !== oParams.text) {
									return false;
								}

								oActiveOnlyButton = oButton;
								return true;
							});
						},
						success: function() {
							let oPress = new Press();
							oPress.executeOn(oActiveOnlyButton);
						},
						errorMessage: oParams.errorMessage == null ? "Did not find the button with Text '" + oParams
							.text + "'" : oParams.errorMessage
					});
				},

				/**
				 *  Clicks on a sort-and-filter Button
				 *
				 *	@param {Object} oParams						Parameter Object
				 *	@param {String} [oParams.errorMessage]		Optional error message (if undefined a default errorMessage is used)
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented action
				 */
				_clickSortFilterButton: function(oParams = {}) {
					let oSortAndFilterButton = null;
					return this.waitFor({
						controlType: "sap.m.Toolbar",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						check: function(aToolbar) {
							return aToolbar[0].getContent().filter(function(oControl) {
								if (!oControl.hasStyleClass("sortAndFilterButton")) {
									return false;
								}

								oSortAndFilterButton = oControl;
								return true;
							});
						},
						success: function() {
							oSortAndFilterButton.$().trigger("tap");
						},
						errorMessage: oParams.errorMessage == null ?
							"Did not find the Button for sorting and filtering!" : oParams.errorMessage
					});
				},

				/**
				 *  Click Button in Dialog
				 *  (If only one Button is available there is no check for ID)
				 *
				 *	@param {Object} oParams						Parameter Object
				 *	@param {Object} oParams.id					Part of the Id for the button in the dialog
				 *	@param {String} [oParams.errorMessage]		Optional error message (if undefined a default errorMessage is used)
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented action
				 */
				_clickButtonInOpenDialog: function(oParams) {
					let oCancelButton = null;
					return this.waitFor({
						searchOpenDialogs: true,
						controlType: "sap.m.Button",
						check: function(aButton) {
							if (aButton.length === 1) {
								oCancelButton = aButton[0];
								return true;
							}

							return aButton.filter(function(oButton) {
								if (oButton.getId().indexOf(oParams.id) < 0 || oButton.getEnabled() ===
									false) {
									return false;
								}

								oCancelButton = oButton;
								return true;
							});
						},
						success: function() {
							oCancelButton.$().trigger("tap");
						},
						errorMessage: oParams.errorMessage == null ? "Did not find the Button (Id: " + oParams.id +
							") in an open Dialog!" : oParams.errorMessage
					});
				},

				/**
				 *  Select a Tab in a IconTabBar
				 *
				 * @param {Object} oParams				Parameter Object
				 * @param {String} oParams.id			Id of the IconTabBar
				 * @param {String} oParams.tabKey		Key of the Tab that will be selected
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented action
				 */
				_selectTabInIconTabBar: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(oIconTabBar) {
							oIconTabBar.setSelectedKey(oParams.tabKey);
							oIconTabBar.fireSelect({
								key: oIconTabBar.getSelectedKey(),
								item: oIconTabBar.getItems().filter(function(oItem) {
									return oItem.getKey() === oIconTabBar.getSelectedKey();
								}),
								selectedKey: oParams.tabKey,
								selectedItem: oIconTabBar.getItems().filter(function(oItem) {
									return oItem.getKey() === oParams.tabKey;
								})
							});
						},
						errorMessage: "Can't select the desired IconTab (Key: " + oParams.tabKey +
							") in the IconTabBar (ID: " + oParams.id + ")"
					});
				},

				/**
				 *  Check if the ValueHelper of a certain Input control works properly
				 *
				 * @param {Object} oParams							Parameter Object
				 * @param {String} oParams.id						Id of the Input Control
				 * @param {String} [oParams.errorMessage]			Optional errorMessage (if undefined a default errorMessage is used)
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented action
				 */
				_clickOnResponsibleValueHelp: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(oInput) {
							let oPress = new Press();
							oPress.executeOn(oInput._getValueHelpIcon());
						},
						errorMessage: oParams.errorMessage == null ? "Did not find the responsible input (ID: " +
							oParams.id + ")" : oParams.errorMessage
					});
				},

				/**
				 *  Selects a certain value in an opened ValueHelper Control for Responsible
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented action
				 */
				_clickOnSecondUserValueHelpListItem: function() {
					return this.waitFor({
						id: "testingIDUserValueHelp",
						matchers: function(oValueHelpDialog) {
							let oCell = oValueHelpDialog.getTable().getRows()[1].getCells()[1];
							try {
								if (oCell.getText().length > 0) {
									return oCell;
								}
							} catch (e) {
								// ignore
							}
							return false;
						},
						success: function(oTableCell) {
							let oPress = new Press();
							oPress.executeOn(oTableCell);
						},
						errorMessage: "Did not find the user value help dialog"
					});
				},

				/**
				 *  Selects the first item in a list
				 *
				 * @param {Object} oParams							Parameter Object
				 * @param {String} oParams.id						Id of the List
				 * @param {String} oParams.aggregationName			Name of aggregation where the first item should be pressed
				 * @param {String} [oParams.errorMessage]			Optional errorMessage (if undefined a default errorMessage is used)
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented action
				 */
				_selectFirstItemInList: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						matchers: new AggregationFilled({
							name: "items"
						}),
						success: function(oList) {
							let oFirstRow = (oList.getOptimizations() & 2) === 2 ?
								oList.getItems()[0].getContent()[0] : oList.getItems()[0];

							let oPress = new Press();
							oPress.executeOn(oFirstRow);

							Opa5.assert.ok(true, "Clicked on the first item in the list (ID: " +
								oParams.id + ")!");
						},
						errorMessage: "Could not click on first item in the list (ID: " + oParams.id +
							")!"
					});
				},

				/**
				 *  Change IFrame width
				 * 
				 * @param {Object} oParams							Parameter Object
				 * @param {String} oParams.width					New width of IFrame
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented action
				 */
				_changeIFrameWidth: function(oParams) {
					return this.waitFor({
						controlType: "mis.common.controls.RiskAnalysisTable",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(aTable) {
							$("#OpaFrame").width(oParams.width);
							aTable[0].rerender();
						}
					});
				}
			};
		},

		createAssertions: function(oOptions) {
			return {
				/**
				 *  Checks for a title control and matches a text
				 *
				 *	@param {String} oParams						Parameter Object
				 *	@param {String} oParams.id					Id of the title control
				 *	@param {String} oParams.titleProperty		Property of the title control with title value
				 *	@param {String} oParams.expectedText		Text that should match
				 *	@param {String} [oParams.viewName]			Defines a specific viewName
				 *
				 *	@returns {Promise} Returns a Promise which waits for the implemented check
				 */
				_checkForTheTitle: function(oParams) {
					if (oParams.id == null) {
						Opa5.assert.throws("Label ID to be checked is missing!");
					}
					if (oParams.titleProperty == null) {
						Opa5.assert.throws("Property to be checked is missing!");
					}
					if (oParams.expectedText == null) {
						Opa5.assert.throws("Text to be matched is missing!");
					}

					return this.waitFor({
						id: oParams.id,
						viewName: oParams.viewName != null ? oParams.viewName : oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						matchers: new PropertyStrictEquals({
							name: oParams.titleProperty,
							value: oParams.expectedText
						}),
						success: function() {
							Opa5.assert.ok(true, "The title was: " + oParams.expectedText);
						},
						errorMessage: "The expected title ( ID: " + oParams.id + " ) is not visible."
					});
				},

				/**
				 *  Check if the breadcrumbs are shown correctly
				 *
				 * @param {Object} oParams		Parameter Object
				 * @param {String} oParams.id	Id of the Breadcrumb Control
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented check
				 */
				_checkForBreadCrumbs: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						matchers: [new AggregationFilled({
								name: "links"
							}), new AggregationContainsPropertyEqual({
								aggregationName: "links",
								propertyName: "text",
								propertyValue: "Description 1"
							}), new AggregationContainsPropertyEqual({
								aggregationName: "links",
								propertyName: "text",
								propertyValue: "Description 2"
							}),
							new AggregationContainsPropertyEqual({
								aggregationName: "links",
								propertyName: "text",
								propertyValue: "Description 3"
							})
						],
						errorMessage: "Breadcrumbs Links are filled"
					});
				},

				/**
				 *  Check if a certain Tab in a TabBar is selected
				 *
				 * @param {Object} oParams							Parameter Object
				 * @param {String} oParams.id						Id of the TabBar
				 * @param {String} oParams.tabKey					Key of the Tab that sould be selected
				 * @param {String} [oParams.successMessage]		Optional successMessage (if undefined a default successMessage is used)
				 * @param {String} [oParams.errorMessage]			Optional errorMessage (if undefined a default errorMessage is used)
				 *
				 * @returns {Promise} Returns a Promise which waits for the implemented check
				 */
				_checkForSelectedTabInTabBar: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						check: function(oIconTabBar) {
							return oIconTabBar.getSelectedKey() === oParams.tabKey;
						},
						success: function() {
							Opa5.assert.ok(true, oParams.successMessage == null ? "The expected Tab (Key: " +
								oParams.tabKey + ") is selected!" : oParams.successMessage);
						},
						errorMessage: oParams.errorMessage == null ? "The expected Tab (Key: " + oParams.tabKey +
							") is not selected!" : oParams.errorMessage
					});
				},

				/**
				 *	Checks for a text in a control
				 *
				 *	@param {Object} oParams							Parameter Object
				 *	@param {String} oParams.id						Id of the control
				 *	@param {String} oParams.expectedText			Text that should match
				 *	@param {String} [oParams.propertyName]				Property of the control (default: 'text')
				 *	@param {String} [oParams.successMessage]		Optional successMessage (if undefined a default successMessage is used)
				 *	@param {String} [oParams.errorMessage]			Optional errorMessage (if undefined a default errorMessage is used)
				 *
				 *  @returns {Promise} Returns a Promise which waits for the implemented check
				 */
				_checkForACertainText: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						matchers: new PropertyStrictEquals({
							name: oParams.propertyName == null ? "text" : oParams.propertyName,
							value: oParams.expectedText
						}),
						success: function() {
							Opa5.assert.ok(true, oParams.successMessage == null ? "The text was: " + oParams
								.expectedText : oParams.successMessage);
						},
						errorMessage: oParams.errorMessage == null ? "The expected text (ID: " + oParams.id +
							" ) is not visible." : oParams.errorMessage
					});
				},

				/**
				 *  Checks if a certain controlType is available
				 *
				 *	@param {Object} oParams							Parameter Object
				 *	@param {String} oParams.controlType				Type of the control (e.g. sap.m.Text)
				 *	@param {String} [oParams.successMessage]		Optional successMessage (if undefined a default successMessage is used)
				 *	@param {String} [oParams.errorMessage]			Optional errorMessage (if undefined a default errorMessage is used)
				 *
				 *  @returns {Promise} Returns a Promise which waits for the implemented check
				 */
				_checkForControlType: function(oParams) {
					return this.waitFor({
						controlType: oParams.controlType,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(aPopovers) {
							Opa5.assert.ok(true, oParams.successMessage == null ? "The expected " + oParams
								.controlType + " is available!" : oParams.successMessage);
						},
						errorMessage: oParams.errorMessage == null ? "The expected '" + oParams.controlType +
							"' is not available!" : oParams.errorMessage
					});
				},

				/**
				 *  Checks if a certain control (searched by Id) is available
				 *
				 *	@param {Object} oParams							Parameter Object
				 *	@param {String} oParams.id						Id of the control
				 *	@param {String} [oParams.successMessage]		Optional successMessage (if undefined a default successMessage is used)
				 *	@param {String} [oParams.errorMessage]			Optional errorMessage (if undefined a default errorMessage is used)
				 *
				 *  @returns {Promise} Returns a Promise which waits for the implemented check
				 */
				_checkForControlById: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(oControl) {
							Opa5.assert.ok(true, oParams.successMessage == null ?
								"The expected Control with ID '" + oParams.id + "' is available!" : oParams
								.successMessage);
						},
						errorMessage: oParams.errorMessage == null ? "The expected Control with ID '" + oParams.id +
							"' is not available!" : oParams.errorMessage
					});
				},

				/**
				 *  Checks if a property in a Control has a certain property
				 *
				 *	@param {Object} oParams							Parameter Object
				 *	@param {String} oParams.id						Id of the control
				 *	@param {String} oParams.propertyName			Property which should be checked
				 *	@param {Object} oParams.expectedValue			Expected value of property
				 *	@param {String} [oParams.successMessage]		Optional successMessage (if undefined a default successMessage is used)
				 *	@param {String} [oParams.errorMessage]			Optional errorMessage (if undefined a default errorMessage is used)
				 *
				 *  @returns {Promise} Returns a Promise which waits for the implemented check
				 */
				_checkForPropertyValueInControlById: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						matchers: new PropertyStrictEquals({
							name: oParams.propertyName,
							value: oParams.expectedValue
						}),
						success: function() {
							Opa5.assert.ok(true, oParams.successMessage == null ? "Control (ID: " + oParams.id +
								") posseses The expected value " + oParams.expectedValue +
								" for property " + oParams.propertyName + "!" : oParams.successMessage);
						},
						errorMessage: oParams.errorMessage == null ? "Couldn't find Control (ID: " + oParams.id +
							") or the expected value " + oParams.expectedValue +
							" for property " + oParams.propertyName + " didn't match!" : oParams.errorMessage
					});
				},

				/**
				 *	Checks for a Button with a certain Text
				 *
				 *	@param {Object} oParams							Parameter Object
				 *	@param {String} oParams.text					Text of the Button
				 *	@param {String} [oParams.successMessage]		Optional successMessage (if undefined a default successMessage is used)
				 *	@param {String} [oParams.errorMessage]			Optional errorMessage (if undefined a default errorMessage is used)
				 *
				 *  @returns {Promise} Returns a Promise which waits for the implemented check
				 */
				_checkForButtonByText: function(oParams) {
					return this.waitFor({
						controlType: "sap.m.Button",
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						success: function(aButton) {
							return aButton.filter(function(oButton) {
								return oButton.getText() === oParams.text;
							});
						},
						errorMessage: oParams.errorMessage == null ? "Did not find the button with Text '" + oParams
							.text + "'" : oParams.errorMessage
					});
				},

				/**
				 *  Checks if an aggregation has a certain count of entries
				 *
				 *	@param {Object}  oParams							Parameter Object
				 *	@param {String}  oParams.id						Id of the list
				 *	@param {String}  oParams.listType					Type of the list (e.g. sap.m.List)
				 *	@param {String}  oParams.aggregationName			Which aggregation should be checked
				 *	@param {Integer} oParams.count		 				Count of entries
				 *	@param {String}  [oParams.successMessage]			Optional successMessage (if undefined a default successMessage is used)
				 *	@param {String}  [oParams.errorMessage]			Optional errorMessage (if undefined a default errorMessage is used)
				 *
				 *  @returns {Promise} Returns a Promise which waits for the implemented check
				 */
				_checkForCountOfEntriesInList: function(oParams) {
					return this.waitFor({
						id: oParams.id,
						viewName: oOptions.viewName,
						viewNamespace: oOptions.viewNamespace,
						controlType: oParams.listType,
						matchers: [new AggregationLengthEquals({
							length: oParams.count,
							name: oParams.aggregationName
						})],
						success: function(oList) {
							Opa5.assert.ok(true, oParams.successMessage == null ?
								"There is an aggregation (" + oParams.aggregationName + ") with " + oParams
								.count + " entry/entries available!" : oParams.successMessage);
						},
						errorMessage: oParams.errorMessage == null ?
							"There is no aggregation (" + oParams.aggregationName + ") with " + oParams.count +
							" entry/entries available!" : oParams.errorMessage
					});
				},

				/**
				 *  Checks if there is an aggregation in an open Dialog with at least one entry available
				 *
				 *	@param {Object} oParams							Parameter Object
				 *	@param {String} oParams.listType				Type of the list (e.g. sap.m.List)
				 *	@param {String} oParams.aggregationName			Which aggregation should be checked
				 *	@param {String} [oParams.successMessage]		Optional successMessage (if undefined a default successMessage is used)
				 *	@param {String} [oParams.errorMessage]			Optional errorMessage (if undefined a default errorMessage is used)
				 *
				 *  @returns {Promise} Returns a Promise which waits for the implemented check
				 */
				_checkForACertainList: function(oParams) {
					return this.waitFor({
						searchOpenDialogs: true,
						controlType: oParams.listType,
						matchers: [new AggregationFilled({
							name: oParams.aggregationName
						})],
						success: function(oList) {
							Opa5.assert.ok(true, oParams.successMessage == null ?
								"There is an aggregation (" + oParams.aggregationName +
								") in an open dialog with at least on entry available!" : oParams
								.successMessage);
						},
						errorMessage: oParams.errorMessage == null ?
							"There is no aggregation (" + oParams.aggregationName +
							") in an open dialog with at least on entry available!" : oParams.errorMessage
					});
				}

			};

		}

	};

	/*eslint-enable no-eq-null, eqeqeq */

});