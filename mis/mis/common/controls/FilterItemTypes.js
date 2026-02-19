sap.ui.define([
	"./library", "mis/common/textObject/formatter", "mis/common/constants/constants",
	"mis/common/controls/TagSearch", "mis/common/controls/textobject/Person", "mis/common/controls/textobject/PersonMulti",
	"sap/ui/core/Item", "sap/ui/core/ListItem", "sap/ui/model/Filter", "sap/ui/model/FilterOperator",
	"sap/m/Input", "sap/m/Select", "sap/m/MultiInput", "sap/m/Switch", "sap/m/MultiComboBox",
	"sap/m/DateRangeSelection", "sap/m/Dialog", "sap/m/Button",
	"mis/common/util/MISDevice", "mis/common/controls/TokenSearchDialog", "mis/common/controls/textobject/Plant", "sap/m/DatePicker",
	"mis/common/controls/TrmSearch"
], function(
	library, formatter, constants,
	TagSearch, Person, PersonMulti,
	Item, ListItem, Filter, FilterOperator,
	Input, Select, MultiInput, Switch, MultiComboBox,
	DateRangeSelection, Dialog, Button,
	MISDevice, TokenSearchDialog, Plant, DatePicker, TrmSearch
) {
	"use strict";


	const FilterItemTypes = {
		"INVALID": {
			filterProperty: "",
			control: Input,
			controlOptions: {
				enabled: false
			}
		},
		"Solution": {
			filterProperty: "MISSolutionID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/MISSolutionSet",
					template: new Item({
						key: "{vh>MISSolutionID}",
						text: {
							path: "vh>MISSolutionID",
							formatter: formatter.formatterMISSolutionID
						}
					})
				}
			}
		},
		"SolutionMulti": {
			filterProperty: "MISSolutionID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/MISSolutionSet",
					template: new Item({
						key: "{vh>MISSolutionID}",
						text: {
							path: "vh>MISSolutionID",
							formatter: formatter.formatterMISSolutionID
						}
					})
				}
			}
		},
		"SolutionA2A": {
			filterProperty: "MISSolutionID",
			control: Select,
			controlOptions: function() {
				return {
					enabled: false,
					items: [new Item({
						text: "{i18n>generalA2A}",
						key: "A2A"
					})]
				};
			}
		},
		"SolutionA2APR": {
			filterProperty: "MISSolutionID",
			control: Select,
			controlOptions: function() {
				return {
					items: [new Item({
						text: "{i18n>generalA2A}",
						key: "A2A"
					}), new Item({
						text: "{i18n>generalPartnerReports}",
						key: "PR"
					})]
				};
			}
		},
		"OrgUnit": {
			filterProperty: "OrgID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			}
		},
		"SubLevel": {
			filterProperty: "InclSublevels",
			control: Switch,
			controlOptions: {
				customTextOn: " ",
				customTextOff: " "
			}
		},
		"ActivityReadyForClosure": {
			filterProperty: "RelatedFindingCompleted",
			control: Switch,
			controlOptions: {
				customTextOn: " ",
				customTextOff: " "
			}
		},
		"FindingReadyForClosure": {
			filterProperty: "RelatedActionCompleted",
			control: Switch,
			controlOptions: {
				customTextOn: " ",
				customTextOff: " "
			}
		},
		"AssuranceActionsOnly": {
			createFiltersHook: function(oFilterItem, oFilterBar) {
				if (oFilterItem.getControl().getState()) {
					let aFilters = [];

					let oOrgID = oFilterBar.getItem("OrgUnit");
					if (oOrgID && oOrgID.getControl().getTokens().length > 0) {
						oOrgID.getControl().getTokens().forEach(function(oToken) {
							aFilters.push(new Filter("AffectedOrgID", "EQ", oToken.getKey()));
							aFilters.push(new Filter("SharedOrgID", "EQ", oToken.getKey()));
						});
						aFilters.push(new Filter("OrgUnitOnly", "EQ", true));
						aFilters.push(new Filter("AssuranceActionsOnly", "EQ", true));
					}

					return aFilters;
				} else {
					return [];
				}
			},
			filterProperty: "AffectedOrgID,SharedOrgID,OrgUnitOnly,AssuranceActionsOnly",
			control: Switch,
			controlOptions: {
				customTextOn: " ",
				customTextOff: " "
			}
		},
		"Perspective": {
			filterProperty: "Perspective",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},

		"PerspectiveA2A": {
			filterProperty: "PerspectiveID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/PerspectiveVHSet",
					filters: [new Filter("MISSolution", FilterOperator.EQ, "A2A"),
						new Filter("PeriodID", FilterOperator.EQ, "CURRENT")
					],
					parameters: {
						additionalElement: {
							RiskCategoryID: ""
						}
					},
					template: new Item({
						text: "{vh>Perspective}",
						key: "{vh>PerspectiveID}"
					})
				},
				forceSelection: false
			}
		},

		"PerspectivePR": {
			filterProperty: "PerspectiveID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/PerspectiveVHSet",
					filters: [new Filter("MISSolution", FilterOperator.EQ, "PR"),
						new Filter("PeriodID", FilterOperator.EQ, "CURRENT")
					],
					parameters: {
						additionalElement: {
							RiskCategoryID: ""
						}
					},
					template: new Item({
						text: "{vh>Perspective}",
						key: "{vh>PerspectiveID}"
					})
				},
				forceSelection: false
			}
		},

		"StrategicPillar": {
			filterProperty: "StrategicPillarID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/StrategicPillarVHSet",
					filters: [new Filter("MISSolutionID", FilterOperator.EQ, "A2A")
						//new Filter("PeriodID", FilterOperator.EQ, "CURRENT")
					],
					parameters: {
						additionalElement: {
							StrategicPillarID: ""
						}
					},
					template: new Item({
						text: "{vh>StrategicPillar}",
						key: "{vh>StrategicPillarID}"
					})
				},
				forceSelection: false
			}
		},

		"Period": {
			filterProperty: "PeriodID",
			control: Select,
			controlOptions: {
				items: {
					path: "periodsModel>/aPeriodsA2A",
					template: new Item({
						text: "{periodsModel>PeriodName}",
						key: "{periodsModel>PeriodID}"
					})
				},
				selectedKey: "{viewModel>/sSelectedPeriod}" // TODO: Exchange Viewmodel for Filtarbar internal solution
			}
		},
		"PeriodPlusEmpty": {
			filterProperty: "PeriodID",
			control: Select,
			controlOptions: {
				items: {
					path: "periodsModel>/aPeriodsA2A",
					parameters: {
						additionalElement: {
							PeriodID: ""
						}
					},
					template: new Item({
						text: "{periodsModel>PeriodName}",
						key: "{periodsModel>PeriodID}"
					})
				},
				selectedKey: "{viewModel>/sSelectedPeriod}" // TODO: Exchange Viewmodel for Filtarbar internal solution
			}
		},
		"Inactive": {
			filterProperty: "Inactive",
			control: Select,
			controlOptions: function() {
				return {
					items: [new Item({
						text: "{i18n>generalNo}",
						key: "false"
					}), new Item({
						text: "{i18n>generalYes}",
						key: "true"
					})],
					selectedKey: "false"
				};
			}
		},
		"Sharing": {
			filterProperty: "Shared",
			control: MultiComboBox,
			controlOptions: function() {
				return {
					items: [new Item({
						text: "{i18n>generalSharedItems}",
						key: "true"
					}), new Item({
						text: "{i18n>generalNotSharedItems}",
						key: "false"
					})]
				};
			}
		},
		"ManualReportsAllowed": {
			filterProperty: "ManualReportAllowed",
			control: Select,
			controlOptions: function() {
				return {
					items: [new Item({
						text: "",
						key: ""
					}), new Item({
						text: "{i18n>generalYes}",
						key: "true"
					}), new Item({
						text: "{i18n>generalNo}",
						key: "false"
					})]
				};
			}
		},
		"ActionTitle": {
			filterProperty: "ActionSubject",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"Title": {
			filterProperty: "Subject",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"Responsible": {
			filterProperty: "PersonResp",
			control: Person,
			controlOptions: {
				editMode: true
			}
		},
		"ResponsibleMulti": {
			filterProperty: "PersonResp",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},
		// added by C5317576-------------
		"ActivityOwner": {
			filterProperty: "ActivityInfo/Owner",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},
		// added by C5317576-------------
		"RiskManagers": {
			filterProperty: "RiskManagerFilter",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},
		"RiskOwner": {
			filterProperty: "RiskOwnerFilter",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},
		"ResponsibleOrOrganizer": {
			filterProperty: "OwnerOrOrganizerFilter",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},
		"TaskResponsible": {
			filterProperty: "TaskPersonRespFilter",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},
		"ActionResponsible": {
			filterProperty: "ActionPersonResp",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},
		"ExploreActionResponsible": {
			filterProperty: "PersonResp",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},
		"ResponsibleActionAndTask": {
			// This FilterItem is not used any more, but it will not work with Person and PersonMulti 
			// controls being used. If used again the createFiltersHook-function needs to be updated.
			createFiltersHook: function(oFilterItem, oFilterBar) {
				if (oFilterItem.getControl().getState()) {
					let aFilters = [];
					let aValues = [];

					let oResponsible = oFilterBar.getItem("Responsible");
					if (oResponsible && oResponsible.getControl().getTokens().length > 0) {
						aValues = aValues.concat(oResponsible.getControl().getTokens().map(function(oToken) {
							return oToken.getKey();
						}));
					}

					oResponsible = oFilterBar.getItem("TaskResponsible");
					if (oResponsible && oResponsible.getControl().getTokens().length > 0) {
						aValues = aValues.concat(oResponsible.getControl().getTokens().map(function(oToken) {
							return oToken.getKey();
						}));
					}

					oResponsible = oFilterBar.getItem("ActionResponsible");
					if (oResponsible && oResponsible.getControl().getTokens().length > 0) {
						aValues = aValues.concat(oResponsible.getControl().getTokens().map(function(oToken) {
							return oToken.getKey();
						}));
					}

					oFilterItem.getFilterProperty().split(",").forEach(function(sFilterProperty) {
						aValues.forEach(function(sValue) {
							aFilters.push(new Filter(sFilterProperty, "EQ", sValue));
						});
					});

					return aFilters;
				} else {
					return [];
				}
			},
			control: Switch,
			controlOptions: {
				customTextOn: " ",
				customTextOff: " "
			}
		},
		"Status": {
			filterProperty: "StatusID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/StatusVHSet",
					parameters: {
						additionalElement: {
							StatusID: "All",
							Status: "Select All"
						}
					},
					template: new Item({
						key: "{vh>StatusID}",
						text: "{vh>Status}"
					})
				}
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aSelected = oFilterItem.getControl().getSelectedItems();
				return aSelected.length > 0 ? [new Filter({
					filters: aSelected.filter((item) => item.getKey() !== "All").map(function(oItem) {
						const oValue = oItem.getKey();
						return new Filter("StatusID", FilterOperator.EQ, oValue);
					}),
					and: false
				})] : [];
			},
			fillHook: function(oFilterItem, oFilterBar, sKey, sText, oFilter) {
				// Get link fix
				oFilterItem.getControl().addSelectedKeys(sKey);
				if (oFilterItem.getControl().getSelectedKeys().length === 4) {
					var aKeys = oFilterItem.getControl().getSelectedKeys(); // Get existing keys
					oFilterItem.getControl().removeAllSelectedItems(); // First remove all selected items
					aKeys.unshift("All"); // Add at the beginning
					oFilterItem.getControl().addSelectedKeys(aKeys); // Lastly add all keys again
				}
			},
			forceSelection: false
		},
		"ReportDefinitionStatus": {
			filterProperty: "StatusID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/ReportDefinitionStatusVHSet",
					template: new Item({
						key: "{vh>StatusID}",
						text: "{vh>Status}"
					})
				}
			}
		},
		"Outcome": {
			filterProperty: "OutcomeID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/OutcomeVHSet",
					template: new Item({
						key: "{vh>OutcomeID}",
						text: "{vh>Outcome}"
					})
				}
			}
		},
		"OutcomeIndicator": {
			filterProperty: "OutcomeID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/OutcomeIndicatorVHAllSet",
					parameters: {
						additionalElement: {
							OutcomeID: "All",
							Outcome: "Select All"
						}

					},
					template: new Item({
						key: "{vh>OutcomeID}",
						text: "{vh>Outcome}"
					}),

				}
			}
		},
		"Trend": {
			filterProperty: "TrendID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/TrendVHSet",
					parameters: {
						additionalElement: {
							TrendID: " ",
							Trend: "Missing"
						}
					},
					template: new Item({
						key: "{vh>TrendID}",
						text: "{vh>Trend}"
					})
				}
			}
		},
		"ValRange": {
			filterProperty: "StartDate,EndDate",
			filterOperator: "LE,GE",
			control: DateRangeSelection,
			controlOptions: {
				displayFormat: "short"
			}
		},
		"StartRange": {
			filterProperty: "StartDate",
			filterOperator: "BT",
			control: DateRangeSelection,
			controlOptions: {
				displayFormat: "short"
			}
		},
		"ActualStartRange": {
			filterProperty: "ActualStartDate",
			filterOperator: "BT",
			control: DateRangeSelection,
			controlOptions: {
				displayFormat: "short"
			}
		},
		"Group": {
			filterProperty: "Grouping",
			filterOperator: "Contains",
			control: MultiInput,
			controlOptions: function(oFilterItem) {
				return {
					valueHelpOnly: true,
					valueHelpRequest: function(oEvent) {
						let oTagSearch = new TagSearch({
							tokens: oFilterItem.getControl().getTokens().map(function(oToken) {
								return oToken.clone();
							}),
							filterAnd: !!oFilterItem.getControl().data("filterAnd")
						});
						let oDialog = new Dialog({
							title: {
								path: "i18n>generalTagDialogTitle"
							},
							content: [
								oTagSearch
							],
							buttons: [
								new Button({
									text: "Ok",
									press: function() {
										oTagSearch.addInputValue();
										let bAnd = oTagSearch.getFilterAnd();
										let aTokens = oTagSearch.getTokens();

										oFilterItem.getControl().destroyTokens();
										oFilterItem.getControl().setTokens(aTokens);
										oFilterItem.getControl().data("filterAnd", bAnd);

										if (aTokens.length > 0) {
											oFilterItem.bindProperty("labelSuffix", {
												path: "i18n>generalTagFilter" + (bAnd ?
													"AndText" : "OrText"),
												formatter: function(sText) {
													return sText ? " (" + sText + ")" :
														"";
												}
											});
										} else {
											oFilterItem.setLabelSuffix("");
										}

										oDialog.close();
									}
								}), new Button({
									text: "Cancel",
									press: function() {
										oDialog.close();
									}
								})
							],
							afterOpen: function() {
								jQuery.sap.focus(oTagSearch);
							},
							afterClose: function() {
								oDialog.destroy();
							}
						});
						oDialog.setModel(oFilterItem.getModel("i18n"), "i18n");
						oDialog.addStyleClass(MISDevice.getContentDensityClass());
						oDialog.addStyleClass("misTagSearchDialog");
						oDialog.open();
					},
					tokenUpdate: function(oEvent) {
						if (oEvent.getSource().getTokens.length === 0) {
							oFilterItem.setLabelSuffix("");
						}
					}
				};
			}
		},

		"TaskGroup": {
			filterProperty: "ActionInfo/Grouping",
			filterOperator: "Contains",
			control: MultiInput,
			controlOptions: function(oFilterItem) {
				return {
					valueHelpOnly: true,
					valueHelpRequest: function(oEvent) {
						let oTagSearch = new TagSearch({
							tokens: oFilterItem.getControl().getTokens().map(function(oToken) {
								return oToken.clone();
							}),
							filterAnd: !!oFilterItem.getControl().data("filterAnd")
						});
						let oDialog = new Dialog({
							title: {
								path: "i18n>generalTagDialogTitle"
							},
							content: [
								oTagSearch
							],
							buttons: [
								new Button({
									text: "Ok",
									press: function() {
										oTagSearch.addInputValue();
										let bAnd = oTagSearch.getFilterAnd();
										let aTokens = oTagSearch.getTokens();

										oFilterItem.getControl().destroyTokens();
										oFilterItem.getControl().setTokens(aTokens);
										oFilterItem.getControl().data("filterAnd", bAnd);

										if (aTokens.length > 0) {
											oFilterItem.bindProperty("labelSuffix", {
												path: "i18n>generalTagFilter" + (bAnd ?
													"AndText" : "OrText"),
												formatter: function(sText) {
													return sText ? " (" + sText + ")" :
														"";
												}
											});
										} else {
											oFilterItem.setLabelSuffix("");
										}

										oDialog.close();
									}
								}), new Button({
									text: "Cancel",
									press: function() {
										oDialog.close();
									}
								})
							],
							afterOpen: function() {
								jQuery.sap.focus(oTagSearch);
							},
							afterClose: function() {
								oDialog.destroy();
							}
						});
						oDialog.setModel(oFilterItem.getModel("i18n"), "i18n");
						oDialog.addStyleClass(MISDevice.getContentDensityClass());
						oDialog.addStyleClass("misTagSearchDialog");
						oDialog.open();
					},
					tokenUpdate: function(oEvent) {
						if (oEvent.getSource().getTokens.length === 0) {
							oFilterItem.setLabelSuffix("");
						}
					}
				};
			}
		},

		"TokenSearch": {
			filterProperty: "FilterPlantID",
			filterOperator: "Contains",
			control: MultiInput,
			controlOptions: function(oFilterItem) {
				return {
					valueHelpOnly: true,
					valueHelpRequest: function(oEvent) {
						let oTokenSearch = new TokenSearchDialog({
							tokens: oFilterItem.getControl().getTokens().map(function(oToken) {
								return oToken.clone();
							}),
							filterAnd: !!oFilterItem.getControl().data("filterAnd")
						});
						let oDialog = new Dialog({
							title: {
								path: "i18n>generalPlantDialogTitle"
							},
							content: [
								oTokenSearch
							],
							buttons: [
								new Button({
									text: "Ok",
									press: function() {
										oTokenSearch.addInputValue();
										let bAnd = oTokenSearch.getFilterAnd();
										let aTokens = oTokenSearch.getTokens();

										oFilterItem.getControl().destroyTokens();
										oFilterItem.getControl().setTokens(aTokens);
										oFilterItem.getControl().data("filterAnd", bAnd);

										oFilterItem.setLabelSuffix("");

										oDialog.close();
									}
								}), new Button({
									text: "Cancel",
									press: function() {
										oDialog.close();
									}
								})
							],
							afterOpen: function() {
								jQuery.sap.focus(oTokenSearch);
							},
							afterClose: function() {
								oDialog.destroy();
							}
						});
						oDialog.setModel(oFilterItem.getModel("i18n"), "i18n");
						oDialog.addStyleClass(MISDevice.getContentDensityClass());
						oDialog.addStyleClass("misTagSearchDialog");
						oDialog.open();
					},
					tokenUpdate: function(oEvent) {
						if (oEvent.getSource().getTokens.length === 0) {
							oFilterItem.setLabelSuffix("");
						}
					}
				};
			}
		},
		"PlantID": {
			filterProperty: "FilterPlantID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();

				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("FilterPlantID", "EQ", "(" + sValue.getKey() + ")")]
						});
					})
				})];

			}
		},
		"WithoutFindng": {
			filterProperty: "WithoutFinding",
			control: MultiComboBox,
			controlOptions: function() {
				return {
					items: [new Item({
						text: "{i18n>generalYes}",
						key: "X"
					})]
				};
			}
		},
		"FindingPlantID": {
			filterProperty: "FindingFilter/FindingPlantAttribute",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();

				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("FindingFilter/FindingPlantAttribute", "EQ", "(" + sValue.getKey() + ")")]
						});
					})
				})];

			}
		},
		"ReportID": {
			filterProperty: "ReportID",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"ReportAppID": {
			filterProperty: "ReportIDFilter",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"ReportDefinition": {
			filterProperty: "ReportDefinitionFilter",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true,
				maxTokens: 1
			}
		},
		"ReportDefinitionPreselected": {
			filterProperty: "ReportDefinitionID",
			control: Select,
			controlOptions: {
				enabled: false
			}

		},
		"ReportTechnology": {
			filterProperty: "ReportTechIDMain",
			control: Select,
			controlOptions: function() {
				return {
					items: {
						path: "vh>/ReportTechnologyVHSet",
						parameters: {
							additionalElement: {
								ReportTechnologyID: ""
							}
						},
						template: new Item({
							key: "{vh>ReportTechnologyID}",
							text: "{vh>ReportTechnology}"
						})
					}
				};
			}
		},
		"ReportType": {
			filterProperty: "ReportType",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/ReportTypeFilterVHSet",
					parameters: {
						additionalElement: {
							ReportTypeID: ""
						}
					},
					template: new Item({
						key: "{vh>ReportTypeID}",
						text: "{vh>ReportType}"
					})
				}
			}
		},
		"ReportTypeMulti": {
			filterProperty: "ReportTypeFilter",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/ReportTypeFilterVHSet",
					template: new Item({
						key: "{vh>ReportTypeID}",
						text: "{vh>ReportType}"
					})
				}
			}
		},
		"Syntax": {
			filterProperty: "Syntax",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/PeriodIndSyntaxVHSet",
					template: new Item({
						key: "{vh>SyntaxId}",
						text: "{vh>Syntax}"
					})
				}
			}
		},
		"ReportTemplate": {
			filterProperty: "ReportTemplateID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true,
				enableMultiLineMode: false,
				maxTokens: 1
			}
		},
		"ReportTemplatePreselected": {
			filterProperty: "ReportTemplateID",
			control: Select,
			controlOptions: {
				items: { // TODO: exchange selectModel solution
					path: "selectModel>/reportTemplate",
					template: new Item({
						text: "{selectModel>name}",
						key: "{selectModel>key}"
					})
				},
				enabled: false
			}
		},
		"TemplateReportDefinitionOwner": {
			filterProperty: "ReportDefinitionOwnerID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/OwnerVHSet",
					parameters: {
						additionalElement: {
							OwnerID: ""
						}
					},
					template: new Item({
						text: "{vh>Owner}",
						key: "{vh>OwnerID}"
					})
				}
			}
		},
		"GeneratingMethod": {
			filterProperty: "GeneratingMethod",
			control: Select,
			controlOptions: function() {
				return {
					items: [new Item({
						text: "",
						key: ""
					})].concat(Object.keys(constants.GENERATING_METHODS_DESCRIPTIONS).map(function(iKey) {
						return new Item({
							text: constants.GENERATING_METHODS_DESCRIPTIONS[iKey],
							key: iKey
						});
					}))
				};
			}
		},
		"GeneratingMethodMulti": {
			filterProperty: "GeneratingMethod",
			control: MultiComboBox,
			controlOptions: function() {
				return {
					items: Object.keys(constants.GENERATING_METHODS_DESCRIPTIONS).map(function(iKey) {
						return new Item({
							text: constants.GENERATING_METHODS_DESCRIPTIONS[iKey],
							key: iKey
						});
					})
				};
			}
		},
		"DueDateRange": {
			filterProperty: "DueDate",
			filterOperator: "BT",
			control: DateRangeSelection,
			controlOptions: {
				displayFormat: "short"
			}
		},
		"DueDateTaskRange": {
			filterProperty: "DueDateTask",
			filterOperator: "BT",
			control: DateRangeSelection,
			controlOptions: {
				displayFormat: "short"
			}
		},
		"StartDateRange": {
			filterProperty: "StartDate",
			filterOperator: "BT",
			control: DateRangeSelection,
			controlOptions: {
				displayFormat: "short"
			}
		},
		"InitialDueDate": {
			filterProperty: "InitialDueDateChanged",
			control: Select,
			controlOptions: function() {
				return {
					items: [new Item({
						text: "",
						key: ""
					}), new Item({
						text: "{i18n>dueDateChangedFilterOption}",
						key: " "
					}), new Item({
						text: "{i18n>generalYes}",
						key: "true"
					}), new Item({
						text: "{i18n>generalNo}",
						key: "false"
					})],
					selectedKey: ""
				};
			}
		},
		"RiskCategory": {
			filterProperty: "RiskCategoryID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/AssuranceRiskCategoryVHSet",
					filters: [new Filter("Level", FilterOperator.EQ, "0")],
					parameters: {
						additionalElement: {
							RiskCategoryID: ""
						}
					},
					template: new Item({
						text: "{vh>RiskCategory}",
						key: "{vh>RiskCategoryID}"
					})
				},
				forceSelection: false
			}
		},
		"RiskCategoryMulti": {
			filterProperty: "RiskCategoryID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/RiskCategoryVHSet",
					filters: [new Filter("Level", FilterOperator.EQ, "0")],
					parameters: {
						additionalElement: {
							RiskCategory: "Select All",
							RiskCategoryID: "All"
						}
					},
					template: new Item({
						text: "{vh>RiskCategory}",
						key: "{vh>RiskCategoryID}"
					})
				},
				forceSelection: false
			}
		},
		"RiskIssueCategory": {
			filterProperty: "RiskIssueCategory1ID",
			control: Select,
			controlOptions: function() {
				return {
					items: {
						path: "vh>/RiskIssueCategoryVHSet",
						parameters: {
							additionalElement: {
								RiskCategoryID: ""
							}
						},
						template: new Item({
							text: "{vh>RiskIssueCategory}",
							key: "{vh>RiskIssueCategoryID}"
						})
					},
					forceSelection: false
				};
			}
		},
		"RiskFactors": {
			filterProperty: "RiskFactors",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"RiskFactorTypeID": {
			filterProperty: "RiskFactorTypeID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();

				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("RiskFactorTypeID", "EQ", oValue.FactorTypeID)]
						});
					})
				})];

			}
		},
		"Currency": {
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const sKey = oFilterItem.getControl().getSelectedKey();
				if (sKey) {
					return [
						new Filter("Currency", "EQ", sKey),
						new Filter("RiskCategoryMonetary", "EQ", true)
					];
				} else {
					return [];
				}
			},
			filterProperty: "Currency",
			filterOperator: "EQ",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/CurrencyVHSet",
					parameters: {
						additionalElement: {
							Currency: ""
						}
					},
					template: new Item({
						text: "{vh>Currency}",
						key: "{vh>Currency}"
					})
				},
				forceSelection: false
			}
		},
		"ReputationImpact": {
			filterProperty: "ReputationalEffect",
			control: Select,
			controlOptions: function() {
				return {
					items: [new Item({
						text: "",
						key: ""
					}), new Item({
						text: "{i18n>generalNo}",
						key: false
					}), new Item({
						text: "{i18n>generalYes}",
						key: true
					})]
				};
			}
		},
		"Importance": {
			filterProperty: "ImportanceID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/RiskIssueImportanceVHSet",
					parameters: {
						additionalElement: {
							RiskIssueImportance: ""
						}
					},
					template: new Item({
						text: "{vh>RiskIssueImportance}",
						key: "{vh>RiskIssueImportanceID}"
					})
				},
				forceSelection: false
			}
		},
		"DefinitionOwner": {
			filterProperty: "DefinitionOwnerID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/OwnerVHSet",
					parameters: {
						additionalElement: {
							OwnerID: ""
						}
					},
					template: new Item({
						text: "{vh>Owner}",
						key: "{vh>OwnerID}"
					})
				}
			}
		},
		"ReportDefinitionOwner": {
			filterProperty: "OwnerID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/OwnerVHSet",
					parameters: {
						additionalElement: {
							OwnerID: ""
						}
					},
					template: new Item({
						text: "{vh>Owner}",
						key: "{vh>OwnerID}"
					})
				}
			}
		},
		"PublishingGroup": {
			createFiltersHook: function(oFilterItem, oFilterBar) {
				let aFilters = [];

				if (oFilterItem.getControl().getValue()) {
					oFilterItem.getFilterProperty().split(",").forEach(function(sFilterProperty) {
						aFilters.push(new Filter(sFilterProperty, "Contains", oFilterItem.getControl().getValue()));
					});

					//combine in OR filter
					aFilters = [
						new Filter(aFilters, false)
					];
				}
				return aFilters;
			},
			filterProperty: "DefaultPublishingGroup,ExtraPublishingGroup",
			control: Input,
			controlOptions: {}
		},
		"DefaultPublishingGroup": {
			filterProperty: "DefaultPublishingGroup",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"ExtraPublishingGroup": {
			filterProperty: "ExtraPublishingGroup",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"DisabledDefaultPublishingGroup": {
			filterProperty: "DisableDefaultPublishingGroup",
			control: Select,
			controlOptions: function() {
				return {
					items: [new Item({
						text: "",
						key: ""
					}), new Item({
						text: "{i18n>generalNo}",
						key: false
					}), new Item({
						text: "{i18n>generalYes}",
						key: true
					})],
					selectedKey: ""
				};
			}
		},
		"PublishingYear": {
			filterProperty: "PublishingYear",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "/PublishingYearVHSet",
					template: new Item({
						text: "{PublishingYear}",
						key: "{PublishingYear}"
					})
				}
			}
		},
		"PublishingPeriod": {
			fillHook: function(oFilterItem, oFilterBar, sKey, sText, oFilter) {
				let oPublishingYearItem = oFilterBar.getItems().filter(function(oItem) {
					return oItem.getFilterProperty() === "PublishingYear";
				})[0];
				if (oPublishingYearItem && sKey.length > 4) {
					let sSolutionID = oFilterBar.getItemControl("Solution").getSelectedKey() || "A2A";
					let oPublishingYearControl = oPublishingYearItem.getControl();
					let sYear = oFilterItem.getModel("periodsModel").getProperty("/aPeriods" + sSolutionID).filter(function(
						mPeriod) {
						return mPeriod.PeriodID === sKey;
					})[0].PeriodName.substr(-4);
					oPublishingYearControl.addSelectedKeys([sYear]);
				}
				return true; // Continue filling the filter item control
			},
			filterProperty: "PeriodID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "/PublishingPeriodVHSet",
					template: new Item({
						text: "{PublishingPeriodName}",
						key: "{PublishingPeriodID}"
					})
				}
			}
		},
		"Statement": {
			filterProperty: "AmbitionStatement",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"ObjectType": {
			filterProperty: "ObjectType",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/ObjectTypeVHSet",
					parameters: {
						additionalElement: {
							ObjectType: ""
						}
					},
					template: new Item({
						text: "{vh>ObjectTypeText}",
						key: "{vh>ObjectType}"
					})
				}
			}
		},
		"SecurityClassification": {
			filterProperty: "SecurityClassificationID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/SecurityClassificationVHSet",
					parameters: {
						additionalElement: {
							SecurityClassificationID: ""
						}
					},
					template: new Item({
						text: "{vh>SecurityClassification}",
						key: "{vh>SecurityClassificationID}"
					})
				}
			}
		},
		"RoleA2A": {
			filterProperty: "RoleID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/UserRoleVHSet",
					filters: [new Filter(
						"MISSolutionID", FilterOperator.EQ, constants.MIS_SOLUTIONS.A2A
					)],
					template: new Item({
						key: "{vh>RoleID}",
						text: "{vh>Rolename}"
					})
				}
			}
		},
		"RolePR": {
			filterProperty: "RoleID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/UserRoleVHSet",
					filters: [new Filter(
						"MISSolutionID", FilterOperator.EQ, constants.MIS_SOLUTIONS.PR
					)],
					template: new Item({
						key: "{vh>RoleID}",
						text: "{vh>Rolename}"
					})
				}
			}
		},
		"RoleWR": {
			filterProperty: "RoleID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/UserRoleVHSet",
					filters: [new Filter(
						"MISSolutionID", FilterOperator.EQ, constants.MIS_SOLUTIONS.WR
					)],
					template: new Item({
						key: "{vh>RoleID}",
						text: "{vh>Rolename}"
					})
				}
			}
		},
		"AssignmentReason": {
			filterProperty: "ReasonForAssignmentID",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/UserRoleReasonforAssignmentVHSet",
					parameters: {
						additionalElement: {
							ReasonForAssignmentID: ""
						}
					},
					template: new Item({
						key: "{vh>ReasonForAssignmentID}",
						text: "{vh>ReasonForAssignment}"
					})
				}
			}
		},
		"AllowedPublishing": {
			filterProperty: "PublishingModeFilter",
			control: Select,
			controlOptions: {
				items: {
					path: "vh>/PublishingModeFilterVHSet",
					parameters: {
						additionalElement: {
							PublishingModeID: ""
						}
					},
					template: new Item({
						key: "{vh>PublishingModeID}",
						text: "{vh>PublishingMode}"
					})
				}
			}
		},
		"Variable": {
			filterProperty: "VariableID",
			control: Input,
			controlOptions: {}
		},
		"SafetyMarker": {
			createFiltersHook: function(oFilterItem, oFilterBar) {
				let aFilters = [];
				let aKeys = oFilterItem.getControl().getSelectedKeys();
				aKeys = aKeys.filter(item => typeof item !== 'boolean' && item !== 'true');
				if (aKeys.length > 0) {
					aFilters = aKeys.map(function(sValue) {
						return new Filter("MarkerID", "EQ", sValue);
					}).concat([new Filter("RiskCategoryMarker", "EQ", true)]);
				}

				return aFilters;
			},
			filterProperty: "MarkerID,RiskCategoryMarker",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/MarkerVHSet",
					template: new Item({
						key: "{vh>MarkerID}",
						text: "{vh>MarkerName}"
					})
				}
			}
		},
		"RiskType": {
			createFiltersHook: function(oFilterItem, oFilterBar) {
				let aFilters = [];
				let aKeys = oFilterItem.getControl().getSelectedKeys();
				aKeys = aKeys.filter(item => typeof item !== 'boolean' && item !== 'true');
				if (aKeys.length > 0) {
					aFilters = aKeys.map(function(sValue) {
						return new Filter("RiskType", "EQ", sValue);
					});
				}

				return aFilters;
			},
			filterProperty: "RiskType,RiskCategoryMarker",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/RiskTypeVHSet",
					parameters: {
						additionalElement: {
							RiskType: " ",
							RiskTypeText: "<None>"
						}
					},
					template: new Item({
						key: "{vh>RiskType}",
						text: "{vh>RiskTypeText}"
					})
				}
			}
		},
		"RiskTrend": {
			filterProperty: "TrendID",
			control: MultiComboBox,
			controlOptions: {
				items: [new Item({
					text: "Select All",
					key: "All"
				}), new Item({
					text: "{i18n>riskTrendMissing}",
					key: " "
				}), new Item({
					text: "{i18n>riskTrendNeutral}",
					key: "1"
				}), new Item({
					text: "{i18n>riskTrendBetter}",
					key: "2"
				}), new Item({
					text: "{i18n>riskTrendWorse}",
					key: "3"
				})]
			},
			forceSelection: false,
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aSelected = oFilterItem.getControl().getSelectedItems();
				return aSelected.length > 0 ? [new Filter({
					filters: aSelected.filter((item) => item.getKey() !== "All").map(function(oItem) {
						const oValue = oItem.getKey();
						return new Filter("TrendID", FilterOperator.EQ, oValue);
					}),
					and: false
				})] : [];
			},
			fillHook: function(oFilterItem, oFilterBar, sKey, sText, oFilter) {
				// Get link fix
				oFilterItem.getControl().addSelectedKeys(sKey);
				if (oFilterItem.getControl().getSelectedKeys().length === 4) {
					var aKeys = oFilterItem.getControl().getSelectedKeys(); // Get existing keys
					oFilterItem.getControl().removeAllSelectedItems(); // First remove all selected items
					aKeys.unshift("All"); // Add at the beginning
					oFilterItem.getControl().addSelectedKeys(aKeys); // Lastly add all keys again
				}
			}
		},
		"Priority": {
			filterProperty: "PriorityID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/PriorityVHSet",
					template: new Item({
						key: "{vh>PriorityID}",
						text: "{vh>Priority}"
					})
				}
			}
		},
		"MainContributors": {
			filterProperty: "MainContributors",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"AllowedGeneratingMethodMulti": {
			filterProperty: "AllowedGeneratingMethodIDFilter",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/ReportDefinitionGeneratingMethodVHSet",
					template: new Item({
						key: "{vh>AllowedGeneratingMethodIDFilter}",
						text: "{vh>AllowedGeneratingMethodFilter}"
					})
				}
			}
		},
		//TODO waiting for backend to implement the vhset and filter property in reportTemplate
		"ReportTemplateTypeMulti": {
			filterProperty: "AllowedReportTemplateTypeIDFilter",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/ReportTemplateTypeVHSet",
					template: new sap.ui.core.Item({
						key: "{vh>AllowedReportTemplateTypeIDFilter}",
						text: "{vh>AllowedReportTemplateTypeFilter}"
					})
				}
			}
		},

		"MeetingIncludeAgendaTopic": {
			filterProperty: "InclAgendaTopic",
			control: Switch,
			controlOptions: {
				customTextOn: " ",
				customTextOff: " "
			}
		},

		"MeetingIncludeAgendaTopicResp": {
			filterProperty: "InclAgendaResp",
			control: Switch,
			controlOptions: {
				customTextOn: " ",
				customTextOff: " "
			}
		},

		"AssuranceActivityStatus": {
			filterProperty: "Status/ID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/StatusAdvancedVHSet",
					filters: [new Filter("ObjectName", FilterOperator.EQ, "Activity")],
					parameters: {
						additionalElement: {
							StatusText: "Select All",
							StatusID: "All"
						}
					},
					template: new Item({
						key: "{vh>StatusID}",
						text: "{vh>StatusText}"
					})
				}
			}
		},

		"AssuranceFindingStatus": {
			filterProperty: "Status/ID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/StatusAdvancedVHSet",
					filters: [new Filter("ObjectName", FilterOperator.EQ, "Finding")],
					template: new Item({
						key: "{vh>StatusID}",
						text: "{vh>StatusText}"
					})
				}
			}
		},

		"AssuranceType": {
			filterProperty: "ActivityType/ID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/ActivityTypeVHSet",
					filters: [new Filter("LevelID", FilterOperator.EQ, "1")],
					parameters: {
						additionalElement: {
							Text: "Select All",
							ID: "All"
						}
					},
					template: new Item({
						key: "{vh>ID}",
						text: "{vh>Text}"
					})
				}
			}
		},

		"AssuranceRiskCategory": {
			filterProperty: "FilterRiskCategoryID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();
				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("FilterRiskCategoryID", "EQ", "(" + oValue
								.ParentID + "." + sValue.getKey() + ")")]
						});
					})
				})];

			}
		},

		"ActivityRiskCategory": {
			filterProperty: "ActivityInfo/ActivityRiskCategoryID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();
				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("ActivityInfo/ActivityRiskCategoryID", "EQ", "(" + oValue
								.ParentID + "." + sValue.getKey() + ")")]
						});
					})
				})];

			}
		},

		"ExternalAssuranceProvider": {
			filterProperty: "FilterExtAssuranceProvderID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();

				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("FilterExtAssuranceProvderID", "EQ", "(" + oValue
								.ParentID + "." + sValue.getKey() + ")")]
						});
					})
				})];

			}
		},
		"Plant": {
			filterProperty: "FilterPlantID",
			control: Plant,
			controlOptions: {
				editMode: true
			}
		},
		"ActivityExternalAssuranceProvider": {
			filterProperty: "ActivityInfo/ActivityExtAssuranceProvderID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();

				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("ActivityInfo/ActivityExtAssuranceProvderID", "EQ", "(" + oValue
								.ParentID + "." + sValue.getKey() + ")")]
						});
					})
				})];

			}
		},

		"AssuranceProcessArea": {
			filterProperty: "FilterProcessAreaID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();
				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("FilterProcessAreaID", "EQ", "(" + oValue
								.ParentID + "." + sValue.getKey() + ")")]
						});
					})
				})];
			}
		},

		"ActivityProcessArea": {
			filterProperty: "ActivityInfo/ActivityProcessAreaID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();
				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("ActivityInfo/ActivityProcessAreaID", "EQ", "(" + oValue
								.ParentID + "." + sValue.getKey() + ")")]
						});
					})
				})];
			}
		},

		"AssuranceFunctionArea": {
			filterProperty: "FilterFunctionAreaID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem) {
				const aKeys = oFilterItem.getControl().getTokens();
				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						return new Filter({
							filters: [new Filter("FilterFunctionAreaID", "EQ", sValue.getKey())]
						});
					})
				})];
			}
		},

		"ActivityFunctionArea": {
			filterProperty: "ActivityInfo/ActivityFunctionAreaID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem) {
				const aKeys = oFilterItem.getControl().getTokens();
				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						return new Filter({
							filters: [new Filter("ActivityInfo/ActivityFunctionAreaID", "EQ", sValue.getKey())]
						});
					})
				})];
			}
		},

		"Owner": {
			filterProperty: "Owner",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},

		"ResponsibleOrContributor": {
			filterProperty: "ResponsibleOrContributorFilter",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},

		"Company": {
			filterProperty: "Company",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},

		"AssuranceProvider": {
			filterProperty: "AssuranceProvider",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},

		"AuditedOrgUnit": {
			filterProperty: "OrgUnitID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			}
		},

		"ReportedOrgUnit": {
			filterProperty: "OrgUnitReportedID",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			}
		},

		"PerformanceStandard": {
			filterProperty: "PerfStandardID",
			control: MultiComboBox,
			controlOptions: {
				showSecondaryValues: true,
				items: {
					path: "vh>/PerfStandardVHSet",
					parameters: {
						additionalElement: {
							PerfStandard: "Select All",
							PerfStandardID: "All"
						}
					},
					template: new ListItem({
						key: "{vh>PerfStandardID}",
						text: "{vh>PerfStandard}",
						additionalText: "{vh>PerfStandardID}"
					})
				}
			}
		},

		"Classification": {
			filterProperty: "AssuranceClassification/Classification",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/AssuranceClassificationVHSet",
					template: new Item({
						key: "{vh>Classification}",
						text: "{vh>Classification}"
					})
				}
			}
		},

		"ActivityRating": {
			filterProperty: "ActivityRating/Rating",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/ActivityRatingVHSet",
					template: new Item({
						key: "{vh>Rating}",
						text: "{vh>Rating}"
					})
				}
			}
		},


		"Notifications": {
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aSelected = oFilterItem.getControl().getSelectedItems();
				let aItem = [];
				/*aSelected.forEach(function(item) {
					if (item.getText() !== "Select All") {
						aItem.push(item);
					}
				});*/
				return aSelected.length === 0 ? [] : [new Filter({
					filters: aSelected.map(function(oItem) {
						const aParts = oItem.getKey().split("|");
						return new Filter(aParts[0], "EQ", aParts[1]);

					}),
					and: false
				})];
			},
			fillHook: function(oFilterItem, oFilterBar, sKey, sText, oFilter) {
				oFilterItem.getControl().addSelectedKeys(oFilter.sPath + "|true");
			},
			filterProperty: "NotificationProperties/IsAll,NotificationProperties/IsNew,NotificationProperties/IsSoon,NotificationProperties/IsToday,NotificationProperties/IsOverdue,NotificationProperties/IsChanged,NotificationProperties/IsWithoutAction,NotificationProperties/IsDelimited,NotificationProperties/IsOutDated",
			control: MultiComboBox,
			controlOptions: {
				items: [
					new Item({
						text: "{i18n>appSelectAllButtonText}",
						key: "NotificationProperties/IsAll|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationNew}",
						key: "NotificationProperties/IsNew|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationSoon}",
						key: "NotificationProperties/IsSoon|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationToday}",
						key: "NotificationProperties/IsToday|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationOverdue}",
						key: "NotificationProperties/IsOverdue|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationChanged}",
						key: "NotificationProperties/IsChanged|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationNoActions}",
						key: "NotificationProperties/IsWithoutAction|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationDelimited}",
						key: "NotificationProperties/IsDelimited|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationOutdated}",
						key: "NotificationProperties/IsOutDated|true"
					})
				]
			}
		},

		//filter for explore assurance actions

		"FindingTitle": {
			filterProperty: "FindingFilter/FindingSubject",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},

		"FindingClassification": {
			filterProperty: "FindingFilter/FindingClassification",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/AssuranceClassificationVHSet",
					template: new Item({
						key: "{vh>Classification}",
						text: "{vh>Classification}"
					})
				}
			}
		},

		"FindingProcessArea": {
			filterProperty: "FindingFilter/FindingProcessArea",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();
				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("FindingFilter/FindingProcessArea", "EQ", "(" + oValue
								.ParentID + "." + sValue.getKey() + ")")]
						});
					})
				})];
			}
		},

		"FindingFunctionArea": {
			filterProperty: "FindingFilter/FindingFunctionArea",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem) {
				const aKeys = oFilterItem.getControl().getTokens();
				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						return new Filter({
							filters: [new Filter("FindingFilter/FindingFunctionArea", "EQ", sValue.getKey())]
						});
					})
				})];
			}
		},

		"FindingRiskCategory": {
			filterProperty: "FindingFilter/FindingRiskCategory",
			control: MultiInput,
			controlOptions: {
				showValueHelp: true,
				valueHelpOnly: true
			},
			createFiltersHook: function(oFilterItem, oFilterBar) {
				const aKeys = oFilterItem.getControl().getTokens();
				return aKeys.length === 0 ? [] : [new Filter({
					filters: aKeys.map(function(sValue) {
						const oValue = sValue.getCustomData()[0].getProperty("value");
						return new Filter({
							filters: [new Filter("FindingFilter/FindingRiskCategory", "EQ", "(" + oValue
								.ParentID + "." + sValue.getKey() + ")")]
						});
					})
				})];
			}
		},

		"FindingPerformanceStandard": {
			filterProperty: "FindingFilter/FindingPerformStandard",
			control: MultiComboBox,
			controlOptions: {
				showSecondaryValues: true,
				items: {
					path: "vh>/PerfStandardVHSet",
					parameters: {
						additionalElement: {
							PerfStandard: "Select All",
							PerfStandardID: "All"
						}
					},
					template: new ListItem({
						key: "{vh>PerfStandardID}",
						text: "{vh>PerfStandard}",
						additionalText: "{vh>PerfStandardID}"
					})
				}
			}
		},

		"OrgUnitOnly": {
			filterProperty: "OrgUnitOnly",
			control: Switch,
			controlOptions: {
				customTextOn: " ",
				customTextOff: " ",
				state: true
			}
		},

		"FindingTokenSearch": {
			filterProperty: "FindingFilter/FindingPlantAttribute",
			filterOperator: "Contains",
			control: MultiInput,
			controlOptions: function(oFilterItem) {
				return {
					valueHelpOnly: true,
					valueHelpRequest: function(oEvent) {
						let oTokenSearch = new TokenSearchDialog({
							tokens: oFilterItem.getControl().getTokens().map(function(oToken) {
								return oToken.clone();
							}),
							filterAnd: !!oFilterItem.getControl().data("filterAnd")
						});
						let oDialog = new Dialog({
							title: {
								path: "i18n>generalPlantDialogTitle"
							},
							content: [
								oTokenSearch
							],
							buttons: [
								new Button({
									text: "Ok",
									press: function() {
										oTokenSearch.addInputValue();
										let bAnd = oTokenSearch.getFilterAnd();
										let aTokens = oTokenSearch.getTokens();

										oFilterItem.getControl().destroyTokens();
										oFilterItem.getControl().setTokens(aTokens);
										oFilterItem.getControl().data("filterAnd", bAnd);

										oFilterItem.setLabelSuffix("");

										oDialog.close();
									}
								}), new Button({
									text: "Cancel",
									press: function() {
										oDialog.close();
									}
								})
							],
							afterOpen: function() {
								jQuery.sap.focus(oTokenSearch);
							},
							afterClose: function() {
								oDialog.destroy();
							}
						});
						oDialog.setModel(oFilterItem.getModel("i18n"), "i18n");
						oDialog.addStyleClass(MISDevice.getContentDensityClass());
						oDialog.addStyleClass("misTagSearchDialog");
						oDialog.open();
					},
					tokenUpdate: function(oEvent) {
						if (oEvent.getSource().getTokens.length === 0) {
							oFilterItem.setLabelSuffix("");
						}
					}
				};
			}
		},

		"AssuranceActionType": {
			filterProperty: "ActivityFilter/ActivityType/ID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/ActivityTypeVHSet",
					filters: [new Filter("LevelID", FilterOperator.EQ, "1")],
					parameters: {
						additionalElement: {
							Text: "Select All",
							ID: "All"
						}
					},
					template: new Item({
						key: "'{vh>ID}'",
						text: "{vh>Text}"
					})
				}
			}
		},

		"FindingAssuranceType": {
			filterProperty: "ActivityInfo/ActivityTypeIDFilter",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/ActivityTypeVHSet",
					filters: [new Filter("LevelID", FilterOperator.EQ, "1")],
					template: new Item({
						key: "'{vh>ID}'",
						text: "{vh>Text}"
					})
				}
			}
		},

		"AssuranceContributer": {
			filterProperty: "Personcontributor",
			control: PersonMulti,
			controlOptions: {
				editMode: true
			}
		},

		"Description": {
			filterProperty: "Description",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},

		"ExecutiveSummary": {
			filterProperty: "ExecutiveSummary",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"Learning": {
			filterProperty: "Learning",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"CAILearning": {
			filterProperty: "COALearning",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"Condition": {
			filterProperty: "Condition",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},

		"Criteria": {
			filterProperty: "Criteria",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},
		"NoActionRequired": {
			filterProperty: "NoActionRequired",
			control: MultiComboBox,
			controlOptions: function() {
				return {
					items: [
						new Item({
							text: "{i18n>generalYes}",
							key: "true"
						}),
						new Item({
							text: "{i18n>generalNo}",
							key: "false"
						})
					]
				};
			}
		},
		"ChangedAt": {
			filterProperty: "ChangedAt",
			filterOperator: "LE",
			control: DatePicker,
			controlOptions: {
				displayFormat: "short"
			}
		},

		"TaskDelivery": {
			filterProperty: "Delivery",
			filterOperator: "Contains",
			control: Input,
			controlOptions: {}
		},

		"TaskID": {
			filterProperty: "RiskTrmID",
			filterOperator: "Contains",
			control: MultiInput,
			controlOptions: function(oFilterItem) {
				return {
					valueHelpOnly: true,
					valueHelpRequest: function(oEvent) {
						let oTrmSearch = new TrmSearch({
							tokens: oFilterItem.getControl().getTokens().map(function(oToken) {
								return oToken.clone();
							}),
							filterAnd: !!oFilterItem.getControl().data("filterAnd")
						});
						let oDialog = new Dialog({
							title: {
								path: "i18n>exploreTaskIDDialogTitle"
							},
							content: [
								oTrmSearch
							],
							buttons: [
								new Button({
									text: "Ok",
									press: function() {
										oTrmSearch.addInputValue();
										let bAnd = oTrmSearch.getFilterAnd();
										let aTokens = oTrmSearch.getTokens();

										oFilterItem.getControl().destroyTokens();
										oFilterItem.getControl().setTokens(aTokens);
										oFilterItem.getControl().data("filterAnd", bAnd);

										if (aTokens.length > 0) {
											oFilterItem.bindProperty("labelSuffix", {
												path: "i18n>generalTagFilter" + (bAnd ?
													"AndText" : "OrText"),
												formatter: function(sText) {
													return sText ? " (" + sText + ")" :
														"";
												}
											});
										} else {
											oFilterItem.setLabelSuffix("");
										}

										oDialog.close();
									}
								}), new Button({
									text: "Cancel",
									press: function() {
										oDialog.close();
									}
								})
							],
							afterOpen: function() {
								jQuery.sap.focus(oTrmSearch);
							},
							afterClose: function() {
								oDialog.destroy();
							}
						});
						oDialog.setModel(oFilterItem.getModel("i18n"), "i18n");
						oDialog.addStyleClass(MISDevice.getContentDensityClass());
						oDialog.addStyleClass("misTagSearchDialog");
						oDialog.open();
					},
					tokenUpdate: function(oEvent) {
						if (oEvent.getSource().getTokens.length === 0) {
							oFilterItem.setLabelSuffix("");
						}
					}
				};
			}
		},
		"CompletionRate": {
			filterProperty: "CompletionRate",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/CompletionRateVHSet",
					parameters: {
						additionalElement: {
							"CompletionRateID": " ",
							"CompletionRate": "<None>"
						}
					},
					template: new Item({
						key: "{vh>CompletionRateID}",
						text: "{vh>CompletionRate}%"
					})
				}
			}
		},
		"PublishingGroupIndicators": {
			createFiltersHook: function(oFilterItem) {
				let aFilters = [];
				if (oFilterItem.getControl().getSelectedKeys() && oFilterItem.getControl().getSelectedKeys().length > 0) {
					oFilterItem.getControl().getSelectedKeys().forEach(function(value) {
						oFilterItem.getFilterProperty().split(",").forEach(function(sFilterProperty) {
							aFilters.push(new Filter(sFilterProperty, "EQ", value));
						});
					});
					//combine in OR filter
					aFilters = [
						new Filter(aFilters, false)
					];
				}
				return aFilters;
			},
			filterProperty: "DefaultPublishingGroupID,ExtraPublishingGroupID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/PublishingGroupVHSet",
					parameters: {
						additionalElement: {
							PublishingGroupID: "All",
							PublishingGroup: "Select All"
						}
					},
					template: new Item({
						key: "{vh>PublishingGroupID}",
						text: "{vh>PublishingGroup}"
					})
				}
			}
		},
		"ExtraPublishingGroupIndicators": {
			filterProperty: "ExtraPublishingGroupID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/PublishingGroupVHSet",
					parameters: {
						additionalElement: {
							PublishingGroupID: "All",
							PublishingGroup: "Select All"
						}
					},
					template: new Item({
						key: "{vh>PublishingGroupID}",
						text: "{vh>PublishingGroup}"
					})
				}
			}
		},
		"DefaultPublishingGroupIndicators": {
			filterProperty: "DefaultPublishingGroupID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/PublishingGroupVHSet",
					parameters: {
						additionalElement: {
							PublishingGroupID: "All",
							PublishingGroup: "Select All"
						}
					},
					template: new Item({
						key: "{vh>PublishingGroupID}",
						text: "{vh>PublishingGroup}"
					})
				}
			}
		},

		"RiskActionResponse": {
			filterProperty: "EffectivenessRaaID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/EffectivenessVHSet",
					parameters: {
						additionalElement: {
							Effectiveness: "Select All",
							EffectivenesID: "All"
						}
					},
					template: new Item({
						text: "{vh>Effectiveness}",
						key: "{vh>EffectivenesID}"
					})
				},
				forceSelection: false
			}
		},

		"RiskAssuranceResponse": {
			filterProperty: "EffectivenessAaID",
			control: MultiComboBox,
			controlOptions: {
				items: {
					path: "vh>/EffectivenessVHSet",
					parameters: {
						additionalElement: {
							Effectiveness: "Select All",
							EffectivenesID: "All"
						}
					},
					template: new Item({
						text: "{vh>Effectiveness}",
						key: "{vh>EffectivenesID}"
					})
				},
				forceSelection: false
			}
		}

	};

	// Add Notification subset items:

	FilterItemTypes["NotificationsForMeetings"] = {
		createFiltersHook: FilterItemTypes["Notifications"].createFiltersHook,
		fillHook: FilterItemTypes["Notifications"].fillHook,
		control: FilterItemTypes["Notifications"].control,
		filterProperty: "NotificationProperties/IsNew,NotificationProperties/IsSoon",
		controlOptions: function() {
			return {
				items: [
					new Item({
						text: "{i18n>accessRestrictionNotificationNew}",
						key: "NotificationProperties/IsNew|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationSoon}",
						key: "NotificationProperties/IsSoon|true"
					})
				]
			};
		}
	};

	FilterItemTypes["NotificationsForActions"] = {
		createFiltersHook: FilterItemTypes["Notifications"].createFiltersHook,
		fillHook: FilterItemTypes["Notifications"].fillHook,
		control: FilterItemTypes["Notifications"].control,
		filterProperty: "NotificationProperties/IsAll,NotificationProperties/IsNew,NotificationProperties/IsSoon,NotificationProperties/IsToday,NotificationProperties/IsOverdue,NotificationProperties/IsOnGoing,NotificationProperties/IsChanged",
		controlOptions: function() {
			return {
				items: [
					new Item({
						text: "{i18n>appSelectAllButtonText}",
						key: "NotificationProperties/IsAll|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationNew}",
						key: "NotificationProperties/IsNew|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationSoon}",
						key: "NotificationProperties/IsSoon|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationToday}",
						key: "NotificationProperties/IsToday|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationOverdue}",
						key: "NotificationProperties/IsOverdue|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationNoNotification}",
						key: "NotificationProperties/IsOnGoing|true"
					})
				]
			};
		}
	};

	FilterItemTypes["NotificationsForTasks"] = {
		createFiltersHook: FilterItemTypes["Notifications"].createFiltersHook,
		fillHook: FilterItemTypes["Notifications"].fillHook,
		control: FilterItemTypes["Notifications"].control,
		filterProperty: "NotificationProperties/IsAll,NotificationPropertiesTask/IsSoon,NotificationPropertiesTask/IsToday,NotificationPropertiesTask/IsOverdue,NotificationPropertiesTask/IsOnGoing",
		controlOptions: function() {
			return {
				items: [
					new Item({
						text: "{i18n>appSelectAllButtonText}",
						key: "NotificationPropertiesTask/IsAll|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationSoon}",
						key: "NotificationPropertiesTask/IsSoon|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationToday}",
						key: "NotificationPropertiesTask/IsToday|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationOverdue}",
						key: "NotificationPropertiesTask/IsOverdue|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationNoNotification}",
						key: "NotificationPropertiesTask/IsOnGoing|true"
					})
				]
			};
		}
	};

	FilterItemTypes["NotificationsForRisks"] = {
		createFiltersHook: FilterItemTypes["Notifications"].createFiltersHook,
		fillHook: FilterItemTypes["Notifications"].fillHook,
		control: FilterItemTypes["Notifications"].control,
		filterProperty: "NotificationProperties/IsAll,NotificationProperties/IsNew,NotificationProperties/IsChanged,NotificationProperties/IsWithoutAction,NotificationProperties/IsOnGoing,NotificationProperties/IsWithOverdueAction,NotificationProperties/IsWithoutOverdueAction",
		controlOptions: function() {
			return {
				items: [
					new Item({
						text: "{i18n>appSelectAllButtonText}",
						key: "NotificationProperties/IsAll|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationNew}",
						key: "NotificationProperties/IsNew|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationChanged}",
						key: "NotificationProperties/IsChanged|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationNoActions}",
						key: "NotificationProperties/IsWithoutAction|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationNoNotification}",
						key: "NotificationProperties/IsOnGoing|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationWithOverdueActions}",
						key: "NotificationProperties/IsWithOverdueAction|true"
					}),
					new Item({
						text: "{i18n>accessRestrictionNotificationWithoutOverdueActions}",
						key: "NotificationProperties/IsWithoutOverdueAction|true"
					})
				]
			};
		}
	};


	FilterItemTypes["NotificationsNewOnly"] = {
		createFiltersHook: FilterItemTypes["Notifications"].createFiltersHook,
		fillHook: FilterItemTypes["Notifications"].fillHook,
		control: FilterItemTypes["Notifications"].control,
		filterProperty: "NotificationProperties/IsNew",
		controlOptions: function() {
			return {
				items: [
					new Item({
						text: "{i18n>accessRestrictionNotificationNew}",
						key: "NotificationProperties/IsNew|true"
					})
				]
			};
		}
	};

	FilterItemTypes["NotificationsForActivities"] = {
		createFiltersHook: FilterItemTypes["Notifications"].createFiltersHook,
		fillHook: FilterItemTypes["Notifications"].fillHook,
		control: FilterItemTypes["Notifications"].control,
		filterProperty: "NotificationProperties/IsAll,NotificationProperties/IsNew,NotificationProperties/IsSoon,NotificationProperties/IsToday,NotificationProperties/IsOverdue,NotificationProperties/IsOnGoing",
		controlOptions: {
			items: [
				new Item({
					text: "{i18n>appSelectAllButtonText}",
					key: "NotificationProperties/IsAll|true"
				}),
				new Item({
					text: "{i18n>accessRestrictionNotificationNew}",
					key: "NotificationProperties/IsNew|true"
				}),
				new Item({
					text: "{i18n>accessRestrictionNotificationSoon}",
					key: "NotificationProperties/IsSoon|true"
				}),
				new Item({
					text: "{i18n>accessRestrictionNotificationToday}",
					key: "NotificationProperties/IsToday|true"
				}),
				new Item({
					text: "{i18n>accessRestrictionNotificationOverdue}",
					key: "NotificationProperties/IsOverdue|true"
				}),
				new Item({
					text: "{i18n>accessRestrictionNotificationNoNotification}",
					key: "NotificationProperties/IsOnGoing|true"
				})
			]
		}

	};

	FilterItemTypes["NotificationsForFinding"] = {
		createFiltersHook: FilterItemTypes["Notifications"].createFiltersHook,
		fillHook: FilterItemTypes["Notifications"].fillHook,
		control: FilterItemTypes["Notifications"].control,
		filterProperty: "NotificationProperties/IsWithoutAction",
		controlOptions: {
			items: [
				new Item({
					text: "{i18n>textObjectNotificationFindingNoRelatedActionShortTooltip}",
					key: "NotificationProperties/IsWithoutAction|true"
				}),
			]
		}

	};

	return FilterItemTypes;

});