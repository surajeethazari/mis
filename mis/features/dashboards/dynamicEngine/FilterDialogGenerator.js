sap.ui.define([
	"sap/ui/core/CustomData",
	"sap/m/DatePicker",
	"sap/m/DateRangeSelection",
	"sap/m/MultiInput",
	"sap/m/Token",
	"mis/common/controls/TrmSearch",
	"mis/common/controls/LevelList",
	"mis/common/controls/LevelListItem",
	"sap/m/ViewSettingsFilterItem",
	"sap/m/ViewSettingsItem",
	"sap/m/ViewSettingsCustomItem",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/controls/textobject/valuehelps/ValueHelpTreeDialog",
	"mis/features/dashboards/dynamicEngine/FilterCompositor"
], function(CustomData, DatePicker, DateRangeSelection, MultiInput, Token, TrmSearch, LevelList, LevelListItem, ViewSettingsFilterItem, ViewSettingsItem,
	ViewSettingsCustomItem, Filter, FilterOperator, ValueHelpTreeDialog, FilterCompositor) {
	"use strict";

	// It is used to generate dynamic filter based on the config settings, along with additional filler.

	let FilterDialogGenerator = {

		generateFilterItems: function(mParams) {
			mParams.filterDialogControl.removeAllFilterItems();
			let oViewSettingsFilterItem = null;
			mParams.filterProps.forEach(function(filterObj, index) {
				switch (filterObj.sKey) {
					case "FunctionAreaLevelList":
						let oFALevelList = new LevelList({
							autoselectSublevel: true,
							autoDeselectSublevel: true,
							customData: new CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						});
						oFALevelList.bindItems(filterObj.sModelName + ">/" + filterObj.sModelPath, new LevelListItem({
							title: "{" + filterObj.sModelName + ">FunctionArea}",
							info: "{" + filterObj.sModelName + ">ShortName}",
							key: "{" + filterObj.sModelName + ">FunctionAreaID}",
							parentKey: "{" + filterObj.sModelName + ">ParentID}",
							level: "{" + filterObj.sModelName + ">Level}",
							selected: "{" + filterObj.sModelName + ">" + Math.random() + "}",
							customData: new CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						}));
						oViewSettingsFilterItem = new sap.m.ViewSettingsCustomItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							customControl: oFALevelList,
							customData: new sap.ui.core.CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						});
						break;
					case "RiskTrmID":
						oViewSettingsFilterItem = new sap.m.ViewSettingsCustomItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							customControl: new TrmSearch({
								customData: new CustomData({
									key: filterObj.sBEKey,
									writeToDom: true
								})
							}),
							customData: new sap.ui.core.CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						});
						break;
					case "RiskIssueCategory1ID":
					case "RiskIssueCategory2ID":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})

								})
							}
						});
						break;
					case "FindingStatus":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})

								})
							}
						});
						break;
					case "AssuranceNotification":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: true,
									customData: new CustomData({
										key: "{viewModel>key}",
										writeToDom: true
									})

								})
							}
						});
						break;
					case "Classification":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})

								})
							}
						});
						break;
					case "RiskCategoryLevelList":
						let oLevelList = new LevelList({
							autoselectSublevel: true,
							autoDeselectSublevel: true,
							customData: new CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						});
						oLevelList.bindItems("vh>/AssuranceRiskCategoryVHSet", new LevelListItem({
							title: "{vh>RiskCategory}",
							info: "{vh>ShortName}",
							key: "{vh>RiskCategoryID}",
							parentKey: "{vh>ParentID}",
							level: "{vh>Level}",
							selected: "{vh>" + Math.random() + "}",
							customData: new CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						}));
						oViewSettingsFilterItem = new sap.m.ViewSettingsCustomItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							customControl: oLevelList,
							customData: new sap.ui.core.CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						});
						break;
					case "ActivityStatus":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})
								}),
								filters: filterObj.afilters ? filterObj.afilters : []
							}
						});
						break;
					case "ActivityType":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})

								}),
								filters: filterObj.afilters
							}
						});
						break;
					case "RiskCategoryID":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})

								}),
								filters: filterObj.afilters
							}
						});

						break;
					case "RiskFactorTypeID":
						oViewSettingsFilterItem = new ViewSettingsCustomItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							customControl: new MultiInput({
								showValueHelp: true,
								valueHelpOnly: true,
								valueHelpRequest: this.onValueHelpRiskFactorType.bind(this),
								customData: new CustomData({
									key: filterObj.sBEKey,
									writeToDom: true
								})
							}),
							customData: new CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						});
						break;
					case "RiskType":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})

								})
							}
						});

						break;
					case "TrendID":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})
								})
							}
						});



						break;
					case "MarkerID":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})

								})
							}
						});
						break;
					case "ReputationalEffect":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})

								})
							}
						});
						break;
					case "Notification":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultieSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: true,
									customData: new CustomData({
										key: "{viewModel>key}",
										writeToDom: true
									})

								})
							}
						});
						break;
					case "Status":
					case "Outcome":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultiSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})

								})
							}
						});
						break;
					case "Priority":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultiSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})
								})
							}
						});
						break;
					case "CompletionRate":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultiSelect,
							items: {
								path: filterObj.sModelName + '>/' + filterObj.sModelPath,
								template: new ViewSettingsItem({
									text: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemTextProp + "}%",
									key: "{" + filterObj.sModelName + ">" + filterObj.sFilterItemKeyProp + "}",
									customData: new CustomData({
										key: filterObj.sBEKey,
										writeToDom: true
									})
								})
							}
						});
						break;
					case "DueDate":
						let oDateRangeSelection = new DateRangeSelection({
							displayFormat: "short",
							customData: new CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						});
						oDateRangeSelection.bindValue({
							'type': 'sap.ui.model.type.DateInterval',
							'parts': [{
									'type': 'sap.ui.model.type.Date'
								},
								{
									'type': 'sap.ui.model.type.Date'
								}
							]
						});
						oViewSettingsFilterItem = new ViewSettingsCustomItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							customControl: oDateRangeSelection,
							customData: new CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						});
						break;
					case "ChangedAt":
						oViewSettingsFilterItem = new ViewSettingsCustomItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							customControl: new DatePicker({
								displayFormat: "short",
								customData: new CustomData({
									key: filterObj.sBEKey,
									writeToDom: true
								})
							}),
							customData: new CustomData({
								key: filterObj.sBEKey,
								writeToDom: true
							})
						});
						break;
					case "WithoutFinding":
						oViewSettingsFilterItem = new ViewSettingsFilterItem({
							text: filterObj.sFilterName,
							key: filterObj.sBEKey,
							multiSelect: filterObj.bMultiSelect,
							items: new ViewSettingsItem({
								text: "Yes",
								key: "X",
								customData: new CustomData({
									key: filterObj.sBEKey,
									writeToDom: true
								})
							})
						});
						break;
					default:
						break;
				}
				mParams.filterDialogControl.insertFilterItem(oViewSettingsFilterItem, index);
			}.bind(this));
			this._attachChangeEventInCustomFilterDialog(mParams.filterDialogControl);
			this._attachCancelEventForDialog(mParams
				.filterDialogControl);
			this._attachResetEventForDialog(mParams.filterDialogControl);
			this._fillCustomViewSettingItem(mParams
				.existingFilters, mParams.filterDialogControl);
			this._fillNormalViewSettingItem(mParams.existingFilters, mParams.filterDialogControl);
		},

		_attachCancelEventForDialog: function(oDialog) {
			oDialog.attachCancel(function(oEvent) {
				let oSource = oEvent.getSource();
				let aFilterItems = oSource.getFilterItems();
				for (let i = 0; i < aFilterItems.length; i++) {
					if (aFilterItems[i] instanceof sap.m.ViewSettingsCustomItem) {
						aFilterItems[i].setFilterCount(0);
						aFilterItems[i].setSelected(false);
						let oControl = aFilterItems[i].getCustomControl();
						if (oControl.isA("mis.common.controls.LevelList")) {
							oControl.resetSelection();
						} else if (oControl.isA("sap.m.MultiInput")) {
							oControl.destroyTokens();
							oControl.setValue("");
						}
					}
				}
			}.bind(this));
		},

		_attachChangeEventInCustomFilterDialog: function(oDialog) {
			oDialog.getFilterItems().forEach(function(oFilterItem) {
				if (oFilterItem instanceof sap.m.ViewSettingsCustomItem) {
					let oCustomControl = oFilterItem.getCustomControl();
					if (oCustomControl.isA("mis.common.controls.LevelList")) {
						if (oCustomControl.attachChange && !oCustomControl.hasListeners("change")) {
							oCustomControl.attachChange(function(oEvent) {
								let iValues = oCustomControl.getFilterValues(oCustomControl.getCustomData()[1].getKey()).length;
								oFilterItem.setFilterCount(iValues);
								oFilterItem.setSelected(true);
								oCustomControl.getFilterValues(oCustomControl.getCustomData()[1].getKey()).forEach(function(aValue) {
									oCustomControl.addSelection(aValue[0]);
								});
							}.bind(this));
						}
					} else if (oCustomControl.isA("sap.m.DatePicker")) {
						if (oCustomControl.attachChange && !oCustomControl.hasListeners("change")) {
							oCustomControl.attachChange(function(oEvent) {
								let oDateValue = oEvent.getSource().getDateValue();
								if (oDateValue) {
									oDateValue = new Date(Date.UTC(oDateValue.getFullYear(), oDateValue.getMonth(), oDateValue.getDate()));
									oCustomControl.setDateValue(oDateValue);
									oCustomControl.data("filterValue", oDateValue);
									oCustomControl.data("filterOperator", sap.ui.model.FilterOperator.LE);
								}
								oFilterItem.setSelected(oDateValue !== undefined && oDateValue !== null && oDateValue !== "");
								oFilterItem.setFilterCount((oDateValue !== undefined && oDateValue !== null && oDateValue !== "") ? 1 : 0);
							}.bind(this));
						}
					} else if (oCustomControl.isA("mis.common.controls.TrmSearch")) {
						if (oCustomControl.attachOnTokenChange && !oCustomControl.hasListeners("onTokenChange")) {
							oCustomControl.attachOnTokenChange(function(oEvent) {
								let iValues = oEvent.getSource().getFilterValues().length;
								oFilterItem.setFilterCount(iValues);
								oFilterItem.setSelected(iValues > 0);
							}.bind(this));
						}
					} else if (oCustomControl.isA("sap.m.MultiInput")) {
						if (oCustomControl.attachTokenChange && !oCustomControl.hasListeners("tokenChange")) {
							oCustomControl.attachTokenChange(function(oEvent) {
								let iTokens = oEvent.getSource().getTokens().length;
								oFilterItem.setFilterCount(iTokens);
								oFilterItem.setSelected(iTokens > 0);
							}.bind(this));
						}
					}

				}
			}.bind(this));
		},

		_attachResetEventForDialog: function(oDialog) {
			oDialog.attachResetFilters(function(oEvent) {
				let oSource = oEvent.getSource();
				let aFilterItems = oSource.getFilterItems();
				for (let i = 0; i < aFilterItems.length; i++) {
					if (aFilterItems[i] instanceof sap.m.ViewSettingsCustomItem) {
						aFilterItems[i].setFilterCount(0);
						aFilterItems[i].setSelected(false);
						let oControl = aFilterItems[i].getCustomControl();
						if (oControl.isA("mis.common.controls.LevelList")) {
							oControl.resetSelection();
						} else if (oControl.isA("sap.m.MultiInput")) {
							oControl.destroyTokens();
							oControl.setValue("");
						}
					}
				}
			}.bind(this));
		},

		_fillCustomViewSettingItem: function(oSelectedFilter, oDialog) {
			if (oSelectedFilter && oSelectedFilter.length > 0) {
				oDialog.getFilterItems().forEach(function(oFilterItem) {
					if (oFilterItem instanceof sap.m.ViewSettingsCustomItem) {
						let oControl = oFilterItem.getCustomControl();
						switch (oFilterItem.getCustomData()[0].getKey()) {
							case "RiskCategory":
							case "FilterRiskCategoryID":
							case "FindingFilter/FindingRiskCategory":
								oControl.resetSelection();
								let oRiskCatFilters = oSelectedFilter.filter((oFilterItem) => (oFilterItem.getCustomData()[0].getKey() ===
									"RiskCategory" || oFilterItem.getCustomData()[0].getKey() === "FilterRiskCategoryID" || oFilterItem
									.getCustomData()[0].getKey() === "FindingFilter/FindingRiskCategory"));
								if (oRiskCatFilters && oRiskCatFilters.length > 0) {
									oRiskCatFilters.forEach(function(oFilter) {
										oControl.addSelection("(" + oFilter.getKey().toString() + "." + oFilter.getText().toString() + ")");
									});
									oControl.refreshSelection();
								}
								oFilterItem.setFilterCount(oRiskCatFilters.length);
								oFilterItem.setSelected(oRiskCatFilters.length > 0);
								break;
							case "FindingFilterFunctionAreaID":
								oControl.resetSelection();
								let oFFAFilters = oSelectedFilter.filter((oFilterItem) => (oFilterItem.getCustomData()[0].getKey() ===
									"FindingFilterFunctionAreaID"));
								if (oFFAFilters && oFFAFilters.length > 0) {
									oFFAFilters.forEach(function(oFilter) {
										oControl.addSelection("(" + oFilter.getKey().toString() + "." + oFilter.getText().toString() + ")");
									});
									oControl.refreshSelection();
								}
								oFilterItem.setFilterCount(oFFAFilters.length);
								oFilterItem.setSelected(oFFAFilters.length > 0);
								break;
							case "ActivityFilterFunctionAreaID":
								oControl.resetSelection();
								let oAFAFilters = oSelectedFilter.filter((oFilterItem) => (oFilterItem.getCustomData()[0].getKey() ===
									"ActivityFilterFunctionAreaID"));
								if (oAFAFilters && oAFAFilters.length > 0) {
									oAFAFilters.forEach(function(oFilter) {
										oControl.addSelection("(" + oFilter.getKey().toString() + "." + oFilter.getText().toString() + ")");
									});
									oControl.refreshSelection();
								}
								oFilterItem.setFilterCount(oAFAFilters.length);
								oFilterItem.setSelected(oAFAFilters.length > 0);
								break;
							case "RiskFactorTypeID":
								let oRiskFactorFilters = oSelectedFilter.filter((oFilterItem) => oFilterItem.getCustomData()[0].getKey() ===
									"RiskFactorTypeID");
								if (oRiskFactorFilters && oRiskFactorFilters.length > 0) {
									oFilterItem.setFilterCount(oRiskFactorFilters.length);
									oFilterItem.setSelected(true);
									oRiskFactorFilters.forEach(function(oToken) {
										oControl.addToken(new Token({
											key: oToken.getKey(),
											text: oToken.getText(),
											customData: new CustomData({
												key: "RiskFactorTypeID",
												writeToDom: true
											})
										}));
									});
								}
								break;
							case "Status":
							case "WithoutFinding":
							case "Outcome":
							case "Priority":
							case "CompletionRate":
								oControl.resetSelection();
								let oActionFilters = oSelectedFilter.filter((oFilterItem) => (oFilterItem.getCustomData()[0].getKey() ===
									"Status" || oFilterItem.getCustomData()[0].getKey() === "WithoutFinding" || oFilterItem.getCustomData()[0]
									.getKey() === "Outcome" || oFilterItem
									.getCustomData()[0].getKey() === "Priotity" || oFilterItem.getCustomData()[0].getKey() ===
									"CompletionRate"));
								if (oActionFilters && oActionFilters.length > 0) {
									oActionFilters.forEach(function(oFilter) {
										oControl.addSelection("(" + oFilter.getKey().toString() + "." + oFilter.getText().toString() + ")");
									});
									oControl.refreshSelection();
								}
								oFilterItem.setFilterCount(oActionFilters.length);
								oFilterItem.setSelected(oActionFilters.length > 0);
								break;
							case "DueDate":
								let oDueDateFilters = oSelectedFilter.find((oFilterItem) => oFilterItem.getCustomData()[0].getKey() ===
									"DueDate");
								if (oDueDateFilters) {
									oFilterItem.setFilterCount(1);
									oFilterItem.setSelected(true);
									oControl.setDateValue(new Date(oDueDateFilters.getCustomControl().getDateValue()));
									oControl.setSecondDateValue(new Date(oDueDateFilters.getCustomControl().getSecondDateValue()));
								}
								break;
							case "ChangedAt":
								let oChangeAtFilters = oSelectedFilter.find((oFilterItem) => oFilterItem.getCustomData()[0].getKey() ===
									"ChangedAt");
								if (oChangeAtFilters) {
									oFilterItem.setFilterCount(1);
									oFilterItem.setSelected(true);
									oControl.setDateValue(new Date(oChangeAtFilters.getKey()));
								}
								break;
							default:
								break;
						}
					}

				});
			}

		},

		_fillNormalViewSettingItem: function(oSelectedFilter, oDialog) {
			let aFilters = oSelectedFilter && oSelectedFilter.length > 0 ? oSelectedFilter : [];
			oDialog.getFilterItems().forEach(function(oFilterItem) {
				if (!(oFilterItem instanceof sap.m.ViewSettingsCustomItem)) {
					aFilters.forEach(function(oItem) {
						if (oFilterItem.getKey() === oItem.getCustomData()[0].getKey()) {
							let oItemFromModel = oFilterItem.getItems().find((filterItem) => filterItem.getKey() === oItem.getKey());
							if (oItemFromModel) {
								oItemFromModel.setSelected(true);
							}
						} else if (oFilterItem.getKey() === "Notification" && oItem.getCustomData()[0].getKey().indexOf(
								"NotificationProperties") > -1) {
							let oItemFromModel = oFilterItem.getItems().find((filterItem) => filterItem.getCustomData()[0].getKey() ===
								oItem
								.getCustomData()[0].getKey());
							if (oItemFromModel) {
								oItemFromModel.setSelected(true);
							}
						}
					});
				}
			});

		},

		onValueHelpRiskFactorType: async function(oEvent) {
			const oSource = oEvent.getSource();
			const oDialog = new ValueHelpTreeDialog();
			this.getView().addDependent(oDialog);

			try {
				const aEntities = await oDialog.show({
					title: "{i18n>generalRiskFactorVHDialogTitle}",

					label1: "{i18n>RiskFactor}",
					text1: "{FactorType}",

					tokens: oSource.getTokens(),
					keyName: "FactorTypeID",
					textName: "FactorType",
					useGroupMode: true,
					groupProperty: "FactorType",
					enableSelectAll: false,

					rowBinding: {
						path: "/RiskFactorTypeVHSet",
						parameters: {
							numberOfExpandedLevels: 1,
							treeAnnotationProperties: {
								hierarchyLevelFor: "Level",
								hierarchyParentNodeFor: "ParentID",
								hierarchyNodeFor: "FactorTypeID",
								hierarchyDrillStateFor: "DrillState"
							}
						}
					}
				});

				// OK pressed
				oSource.destroyTokens();
				aEntities.map(mEntity => {
					const oToken = new Token({
						key: mEntity["FactorTypeID"],
						text: mEntity["FactorType"],
						customData: new CustomData({
							key: "RiskFactorTypeID",
							writeToDom: true
						})
					});
					oToken.data("entity", mEntity);
					oSource.addToken(oToken);
				});
			} catch (ex) {
				// Cancel pressed, ignore
			}

			oDialog.destroy();

		},

		setView: function(oView) {
			this.oView = oView;
		},

		getView: function() {
			return this.oView;
		}

	};

	return FilterDialogGenerator;
});