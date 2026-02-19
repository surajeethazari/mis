sap.ui.define([
	"sap/ui/core/CustomData",
	"sap/m/ViewSettingsItem",
	"mis/features/dashboards/dynamicEngine/FilterCompositor"
], function(CustomData, ViewSettingsItem, FilterCompositor) {
	"use strict";

	// This file handles small purposes :)
	// Basically, methods are invoked in controller level.

	let Util = {

		covertDateFormatToString: function(sDate) {
			// Create an array of month names
			const monthNames = [
				'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
				'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
			];
			// Get the month name based on the month number
			return isNaN(Number(sDate)) ? sDate : monthNames[parseInt(sDate.slice(4, 6), 10) - 1] + "-" + sDate.slice(2, 4);
		},

		getColorPalette: function(oData, oTileModel) {
			let colorPalete = [];
			let fixedColorPallete = [
				'#ffa0b4', '#198ca9', '#BBD0FB', '#f6d5a2', '#4BB87C', '#F6DD63', '#F7B9A3', '#d4d6db',
				'#1761F5', '#ff023e', '#D27CFE', '#54E5EA', '#ff7f11',
				'#2ECC71', '#E74C3C', '#3498DB', '#F1C40F', '#9B59B6', '#1ABC9C', '#ECF0F1',
				'#E67E22', '#95A5A6', '#C0392B', '#2980B9', '#16A085', '#F39C12', '#34495E',
				'#8E44AD', '#D35400', '#7F8C8D', '#27AE60', '#E82C0C'
			];
			let uKeyObjArray = [];
			let aCurrentOrgStructures = [];
			oData.results[oData.results.length - 1].SnapshotOrgUnit.results.forEach(function(uKey) {
				if (uKey.OrgID !== "") {
					uKeyObjArray.push({
						OrgColor: uKey.OrgColor,
						OrgShort: uKey.OrgShort,
						OrgID: uKey.OrgID
					});
					aCurrentOrgStructures.push({
						OrgID: uKey.OrgID
					});
				}
			});
			for (let ind = 0; ind < oData.results.length - 1; ind++) {
				oData.results[ind].SnapshotOrgUnit.results.forEach(function(orgLevel) {
					if (orgLevel.OrgShort !== "") {
						let sameOrgIditem = uKeyObjArray.find((item) => item.OrgID === orgLevel.OrgID);
						if (sameOrgIditem === undefined) {
							uKeyObjArray.push({
								OrgColor: orgLevel.OrgColor,
								OrgShort: orgLevel.OrgShort,
								OrgID: orgLevel.OrgID
							});
						}
					}

				});
			}
			const hexPattern = /^#([0-9A-Fa-f]{3}){1,2}$/;
			for (let index = 0; index < uKeyObjArray.length; index++) {
				if (uKeyObjArray[index].OrgColor !== "" && hexPattern.test(uKeyObjArray[index].OrgColor)) {
					if (!colorPalete.includes(uKeyObjArray[index].OrgColor.toLowerCase())) {
						colorPalete.push(uKeyObjArray[index].OrgColor.toLowerCase());
					} else {
						let duplicateOrgUnits = aCurrentOrgStructures.filter(item => item.OrgID === uKeyObjArray[index].OrgID);
						if (uKeyObjArray[index].OrgColor !== "" && duplicateOrgUnits) {
							colorPalete.push(uKeyObjArray[index].OrgColor.toLowerCase());
						} else {
							let randomArray = fixedColorPallete.filter(value => !colorPalete.includes(value));
							if (randomArray.length > 0) {
								// Select a random value from the filtered array
								let randomIndex = Math.floor(Math.random() * randomArray.length);
								let randomValue = randomArray[randomIndex];
								// uKeyObjArray[index].OrgColor = randomValue;
								colorPalete.push(randomValue);
							}
						}

					}

				} else {
					let randomArray = fixedColorPallete.filter(value => !colorPalete.includes(value));
					if (randomArray.length > 0) {
						// Select a random value from the filtered array
						let randomIndex = Math.floor(Math.random() * randomArray.length);
						let randomValue = randomArray[randomIndex];
						// uKeyObjArray[index].OrgColor = randomValue;
						colorPalete.push(randomValue);
					}
				}
			}
			return colorPalete.length === 0 ? fixedColorPallete : colorPalete;
		},

		getNotificationPropertyFilterObject: function(sNotificationProperty, sPrefix, oController) {
			let oBundle = oController.getView().getModel("i18n").getResourceBundle(),
				sSelectedSection = sNotificationProperty,
				notificationObject = {},
				sNotificationType;
			if (sNotificationProperty === oBundle.getText("accessRestrictionNotificationNoActions")) {
				sSelectedSection = oBundle.getText("accessRestrictionNotificationWithoutAction");
			} else if (sNotificationProperty === oBundle.getText("notifcationNoNotification")) {
				sSelectedSection = oBundle.getText("notifcationCorrectedonGoing");
			}

			if (sPrefix === oBundle.getText("assuranceStatus")) {
				sNotificationType = sPrefix + "/ID";
				if (sNotificationProperty.toUpperCase().includes(oBundle.getText("accessRestrictionNotificationNoActions").toUpperCase())) {
					notificationObject["NotificationProperties/IsWithoutAction"] = true;
				} else {
					notificationObject[sNotificationType] = sNotificationProperty.toUpperCase();
				}
			} else {
				sNotificationType = sPrefix + "/Is" + (sSelectedSection);
				notificationObject[sNotificationType] = true;
			}
			return notificationObject;
		},

		setTileWidthBasedOnData: function(mParams) {
			if (mParams.aData && mParams.aData.results && mParams.aData.results.length > 0) {
				if (mParams.aData.results.length >= mParams.iTileWidthLimitIfMoreData) {
					mParams.oTile.addStyleClass("misAssActivityTile");
					mParams.oControl.setWidth("36rem");
					mParams.oTile.setLayoutData(new sap.f.GridContainerItemLayoutData({
						minRows: 2,
						columns: 4
					}));
				} else {
					mParams.oTile.removeStyleClass("misAssActivityTile");
					mParams.oControl.setWidth("18rem");
					mParams.oTile.setLayoutData(new sap.f.GridContainerItemLayoutData({
						minRows: 2,
						columns: 2
					}));
				}
			} else {
				mParams.oTile.removeStyleClass("misAssActivityTile");
				mParams.oControl.setWidth("18rem");
				mParams.oTile.setLayoutData(new sap.f.GridContainerItemLayoutData({
					minRows: 2,
					columns: 2
				}));
			}
		},

		getAdditionalTextForOverdueOrgLevel: function() {
			const currentDate = new Date();
			let monthAr = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
			// Get the current month and year
			let currentMonth = currentDate.getMonth();
			let currentYear = currentDate.getFullYear();

			// Calculate the previous month
			let previousMonth = currentMonth - 1;
			let previousYear = currentYear;

			// If the current month is January, adjust the values for the previous month
			if (previousMonth < 0) {
				previousMonth = 11; // December
				previousYear = currentYear - 1;
			}
			return "(**Data for " + monthAr[previousMonth] + " - " + previousYear + ")";
		},

		applyTileFiltersWhenGlobalFiltersApplied: function(mParams) {
			for (let index = 0; index < mParams.aAllTileConfigs.length; index++) {
				let filters = [];
				let aEachTileFilters = mParams.aAllTileConfigs[index].aFilters;
				let aEachFilterSettings = FilterCompositor.getIndividualTileFilterConfig(mParams.aAllTileConfigs[index]);
				for (let i = 0; i < aEachFilterSettings.length; i++) {
					if (mParams.aGlobalFilterProps.includes(aEachFilterSettings[i].sKey)) {
						// If there are diffrent key property from global, here it is modified 
						let aModifiedTileFiltersFromAppliedGlobalFilters = [];
						mParams.aGlobalFilters.forEach(function(item) {
							if (item.getCustomData()[0].getKey().includes(aEachFilterSettings[i].sKey)) {
								aModifiedTileFiltersFromAppliedGlobalFilters.push(new ViewSettingsItem({
									text: item.getText(),
									key: item.getKey(),
									customData: new CustomData({
										key: aEachFilterSettings[i].sBEKey,
										writeToDom: true
									})
								}));
							}
						});
						// Further filteration of global filters based on tile specific filter key
						let aTileSpecificFilters = [];
						if (aEachFilterSettings[i].bHasDifferentValuesFromGlobal) {
							for (let x = 0; x < aEachFilterSettings[i].aTileSpecificKeys.length; x++) {
								for (let z = 0; z < aModifiedTileFiltersFromAppliedGlobalFilters.length; z++) {
									if (aEachFilterSettings[i].aTileSpecificKeys[x] ===
										aModifiedTileFiltersFromAppliedGlobalFilters[z]
										.getKey()) {
										aTileSpecificFilters.push(aModifiedTileFiltersFromAppliedGlobalFilters[z]);
									}
								}
							}
							filters = filters.concat(aTileSpecificFilters);
						} else {
							filters = filters.concat(aModifiedTileFiltersFromAppliedGlobalFilters);
						}
					} else {
						filters = filters.concat(aEachTileFilters.filter(item => item.getCustomData()[0].getKey().includes(aEachFilterSettings[i].sBEKey)));
					}

				}
				mParams.aAllTileConfigs[index].aFilters = filters;
				mParams.aAllTileConfigs[index].oTile.getModel().setProperty("/aFilters", filters);
			}
		},

		applyTileSettingsWhenGlobalFiltersApplied: function(mParams) {
			for (let index = 0; index < mParams.aAllTileConfigs.length; index++) {
				let aTileFilters = mParams.aAllTileConfigs[index].aFilters;

				if (mParams.aGlobalFilters.length === 0) {
					mParams.aAllTileConfigs[index].sFilterApplied = aTileFilters.length > 0 ? "1" : "0";
					mParams.aAllTileConfigs[index].sFilterIconChanged = aTileFilters.length > 0 ? "1" : "0";
					mParams.aAllTileConfigs[index].bTileVisible = "1";

					mParams.aAllTileConfigs[index].oTile.getModel().setProperty("/sFilterApplied", aTileFilters.length > 0 ? "1" : "0");
					mParams.aAllTileConfigs[index].oTile.getModel().setProperty("/sFilterIconChanged", aTileFilters.length > 0 ? "1" : "0");
					mParams.aAllTileConfigs[index].oTile.getModel().setProperty("/bTileVisible", "1");
				} else {
					let aGroupedGlobalFilters = mParams.aGlobalFilters.reduce((result, item) => {
						if (!result[item.getCustomData()[0].getKey()]) {
							result[item.getCustomData()[0].getKey()] = [];
						}
						result[item.getCustomData()[0].getKey()].push(item);
						return result;
					}, {});
					let aGroupedTileFilters = aTileFilters.reduce((result, item) => {
						if (!result[item.getCustomData()[0].getKey()]) {
							result[item.getCustomData()[0].getKey()] = [];
						}
						result[item.getCustomData()[0].getKey()].push(item);
						return result;
					}, {});

					let iSimmilarFilterCount = 0,
						iAppliedGlobalFilterCount = 0;
					for (let sGlobalFilterKey in aGroupedGlobalFilters) {
						iAppliedGlobalFilterCount++;
						for (let sTileFilterKey in aGroupedTileFilters) {
							if (sTileFilterKey.includes(sGlobalFilterKey)) {
								if (aGroupedTileFilters[sTileFilterKey].length > 0 && aGroupedGlobalFilters[sGlobalFilterKey].length > 0) {
									iSimmilarFilterCount++;
								}
							}
						}
					}
					mParams.aAllTileConfigs[index].bTileVisible = iSimmilarFilterCount > 0 && iSimmilarFilterCount ===
						iAppliedGlobalFilterCount ? "1" : "0";
					mParams.aAllTileConfigs[index].sFilterApplied = iSimmilarFilterCount > 0 ? "1" : "0";
					mParams.aAllTileConfigs[index].oTile.getModel().setProperty("/bTileVisible", iSimmilarFilterCount > 0 && iSimmilarFilterCount ===
						iAppliedGlobalFilterCount ? "1" : "0");
					mParams.aAllTileConfigs[index].oTile.getModel().setProperty("/sFilterApplied", iSimmilarFilterCount > 0 ? "1" : "0");
				}
			}

		},

		setTileFilterString: function(mParams) {
			let aTileFilterCriteria, sTileFilterTooltip, aModifiedFilterTooltip = [],
				iMaxLimit = 10;
			for (let index = 0; index < mParams.aAllTileConfigs.length; index++) {
				aModifiedFilterTooltip = [];
				aTileFilterCriteria = FilterCompositor.getIndividualTileFilterConfig(mParams.aAllTileConfigs[index]);
				sTileFilterTooltip = mParams.aAllTileConfigs[index].sFilterstring;
				if (mParams.sGlobalFilterString !== "Filters") {
					for (let i = 0; i < aTileFilterCriteria.length; i++) {
						if (mParams.sGlobalFilterString.includes(aTileFilterCriteria[i].sFilterName)) {
							let iCurrentIndex = mParams.sGlobalFilterString.indexOf(aTileFilterCriteria[i].sFilterName);
							let iNextIndex = mParams.sGlobalFilterString.length;
							for (let j = 1; j < iMaxLimit; j++) {
								if (aTileFilterCriteria[i + j] && aTileFilterCriteria[i + j].sFilterName && mParams.sGlobalFilterString.includes(
										aTileFilterCriteria[
											i + j].sFilterName) > 0) {
									iNextIndex = mParams.sGlobalFilterString.indexOf(aTileFilterCriteria[i + j].sFilterName);
									break;
								}
							}
							aModifiedFilterTooltip.push(iNextIndex === mParams.sGlobalFilterString.length ? mParams.sGlobalFilterString.slice(
								iCurrentIndex,
								iNextIndex) : mParams.sGlobalFilterString.slice(iCurrentIndex, iNextIndex).substr(0, mParams.sGlobalFilterString
								.slice(
									iCurrentIndex, iNextIndex).length - 2));
						} else if (sTileFilterTooltip.includes(aTileFilterCriteria[i].sFilterName)) {
							let iCurrentIndex = sTileFilterTooltip.indexOf(aTileFilterCriteria[i].sFilterName);
							let iNextIndex = sTileFilterTooltip.length;
							for (let k = 1; k < iMaxLimit; k++) {
								if (aTileFilterCriteria[i + k] && aTileFilterCriteria[i + k].sFilterName && sTileFilterTooltip.includes(
										aTileFilterCriteria[i + k]
										.sFilterName) > 0) {
									iNextIndex = sTileFilterTooltip.indexOf(aTileFilterCriteria[i + k].sFilterName);
									break;
								}
							}
							aModifiedFilterTooltip.push(iNextIndex === sTileFilterTooltip.length ? sTileFilterTooltip.slice(iCurrentIndex, iNextIndex) :
								sTileFilterTooltip.slice(iCurrentIndex, iNextIndex).substr(0, sTileFilterTooltip.slice(
									iCurrentIndex, iNextIndex).length - 2));
						}
					}

					mParams.aAllTileConfigs[index].sFilterstring = aModifiedFilterTooltip.length > 0 ? "Filtered by: " +
						aModifiedFilterTooltip.join(", ") : aModifiedFilterTooltip.join(", ");

					mParams.aAllTileConfigs[index].oTile.getModel().setProperty("/sFilterstring", aModifiedFilterTooltip.length > 0 ? "Filtered by: " +
						aModifiedFilterTooltip.join(", ") : aModifiedFilterTooltip.join(", "));

				} else {
					aModifiedFilterTooltip = [];
					if (sTileFilterTooltip !== "") {
						for (let i = 0; i < aTileFilterCriteria.length; i++) {
							if (aTileFilterCriteria[i].bUnique && sTileFilterTooltip.includes(aTileFilterCriteria[i].sFilterName)) {
								let iCurrentIndex = sTileFilterTooltip.indexOf(aTileFilterCriteria[i].sFilterName);
								let iNextIndex = sTileFilterTooltip.length;
								for (let k = 1; k < iMaxLimit; k++) {
									if (aTileFilterCriteria[i + k] && aTileFilterCriteria[i + k].sFilterName && sTileFilterTooltip.includes(
											aTileFilterCriteria[
												i + k].sFilterName) > 0) {
										iNextIndex = sTileFilterTooltip.indexOf(aTileFilterCriteria[i + k].sFilterName);
										break;
									}
								}
								aModifiedFilterTooltip.push(iNextIndex === sTileFilterTooltip.length ? sTileFilterTooltip.slice(iCurrentIndex,
										iNextIndex) :
									sTileFilterTooltip.slice(iCurrentIndex, iNextIndex).substr(0, sTileFilterTooltip.slice(
										iCurrentIndex, iNextIndex).length - 2));
							}
						}
					}

					mParams.aAllTileConfigs[index].sFilterstring = aModifiedFilterTooltip.length > 0 ? "Filtered by: " +
						aModifiedFilterTooltip.join(", ") : "";

					mParams.aAllTileConfigs[index].oTile.setProperty("/sFilterstring", aModifiedFilterTooltip.length > 0 ? "Filtered by: " +
						aModifiedFilterTooltip.join(", ") : "");

				}
			}

		},

		applyTileSettingsWhenTileFiltersApplied: function(mParams) {
			let aTileFilters = mParams.oTileProps.aFilters;
			if (aTileFilters.length === 0) {
				mParams.oTileProps.sFilterIconChanged = "0";
				mParams.oTileProps.sFilterApplied = "0";
				mParams.oTileProps.oTile.getModel().setProperty("/sFilterIconChanged", "0");
				mParams.oTileProps.oTile.getModel().setProperty("/sFilterApplied", "0");
			} else {
				if (mParams.aGlobalFilters.length === 0) {
					mParams.oTileProps.sFilterIconChanged = "1";
					mParams.oTileProps.sFilterApplied = "1";
					mParams.oTileProps.oTile.getModel().setProperty("/sFilterIconChanged", "1");
					mParams.oTileProps.oTile.getModel().setProperty("/sFilterApplied", "1");
				} else {
					let iSimmilarFilterCount = 0;
					for (let k = 0; k < aTileFilters.length; k++) {
						for (let i = 0; i < mParams.aGlobalFilters.length; i++) {
							if (aTileFilters[k].getCustomData()[0].getKey().includes(mParams.aGlobalFilters[i].getCustomData()[0].getKey())) {
								// Hack only related to RiskCategoryID i.e. (1.8) (parentKey.childKey) (key.text)
								if (Number.isInteger(aTileFilters[k].getText()) && Number.isInteger(mParams.aGlobalFilters[i].getText())) {
									if (aTileFilters[k].getText() === mParams.aGlobalFilters[i].getText()) {
										iSimmilarFilterCount++;
									}
								} else {
									if (aTileFilters[k].getKey() === mParams.aGlobalFilters[i].getKey()) {
										iSimmilarFilterCount++;
									}
								}
							}
						}
					}
					mParams.oTileProps.sFilterIconChanged = aTileFilters.length === mParams.aGlobalFilters.length &&
						iSimmilarFilterCount ===
						mParams.aGlobalFilters.length ? "0" : "1";
					mParams.oTileProps.sFilterApplied = "1";
					mParams.oTileProps.oTile.getModel().setProperty("/sFilterApplied", "1");
					mParams.oTileProps.oTile.getModel().setProperty("/sFilterIconChanged", aTileFilters.length === mParams.aGlobalFilters.length &&
						iSimmilarFilterCount ===
						mParams.aGlobalFilters.length ? "0" : "1");

				}
			}
		},

		resetGlobalFilters: function(mParams) {
			let aGlobalResult = {};
			for (const item of mParams.aGlobalFilterProps) {
				aGlobalResult[item] = [];
				for (let i = 0; i < mParams.aGlobalFilters.length; i++) {
					if (item === mParams.aGlobalFilters[i].getCustomData()[0].getKey()) {
						aGlobalResult[item].push(mParams.aGlobalFilters[i]);
					}
				}
			}

			let iSimilarFilterWithSameKeyCount = 0;
			for (let index = 0; index < mParams.aAllTileConfigs.length; index++) {
				let aTileResult = {};
				let aEachFilterSettings = FilterCompositor.getIndividualTileFilterConfig(mParams.aAllTileConfigs[index]).map(function(i) {
					return i.sBEKey;
				});
				for (const j of aEachFilterSettings) {
					aTileResult[j] = [];
					for (let k = 0; k < mParams.aAllTileConfigs[index].aFilters.length; k++) {
						if (j === mParams.aAllTileConfigs[index].aFilters[k].getCustomData()[0].getKey()) {
							aTileResult[j].push(mParams.aAllTileConfigs[index].aFilters[k]);
						}
					}
				}

				for (const k in aTileResult) {
					for (const l in aGlobalResult) {
						if (l.includes(k)) {
							for (let m = 0; m < aGlobalResult[l].length; m++) {
								for (let n = 0; n < aTileResult[k].length; n++) {
									if (aGlobalResult[l][m].getKey() === aTileResult[k][n].getKey()) {
										iSimilarFilterWithSameKeyCount++;
									}
								}
							}
						}
					}
				}

			}

			if (iSimilarFilterWithSameKeyCount === 0) {
				mParams.oModel.setProperty("/aGlobalFilters", []);
				mParams.oGlobalFilterButton.setTooltip("Filters");
				mParams.oGlobalFilterButton.removeStyleClass("misLiveReportsGlobalFilterSelected");
				mParams.oGlobalFilterButton.addStyleClass("misLiveReportsFilterButtons");
				for (let o = 0; o < mParams.aAllTileConfigs.length; o++) {
					mParams.aAllTileConfigs[o].bTileVisible = "1";
					mParams.aAllTileConfigs[o].oTile.getModel().setProperty("/bTileVisible", "1");
				}
			}
		}
	};

	return Util;
});