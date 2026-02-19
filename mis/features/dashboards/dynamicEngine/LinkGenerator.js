sap.ui.define([
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/table/ClipboardUtil"
], function(
	Filter, FilterOperator, ClipboardUtil
) {
	"use strict";

	///////////////////////////////////////////////// Hidden Constants /////////////////////////////////////////////////

	let sSepUnit = "\x1f"; // "\x1f" = ASCII Unit Separator
	let sSepRec = "\x1e"; // "\x1e" = ASCII Record Separator
	let sSepGroup = "\x1d"; // "\x1d" = ASCII Group Separator
	let sSepFile = "\x1c"; // "\x1c" = ASCII File Separator

	let sUnderscore = "\x5f"; // "\x1c" = ASCII Underscore"

	let sIndMulti = "\x0e"; // "\x0e" = ASCII Shift Out - Indicater used to sho that there is a multi-filter coming

	let sValueTrue = "\x06"; // "\x06" = ASCII Acknowledgement
	let sValueFalse = "\x05"; // "\x05" = ASCI Enquiry

	let aKnownNames = [
		"MISSolutionID", "OrgID", "InclSublevels", "Perspective", "PeriodID", "Inactive", "Shared",
		"ManualReportAllowed", "Perspective", "Subject", "PersonResp", "TaskPersonRespFilter", "ActionPersonResp",
		"StatusID", "OutcomeID", "TrendID", "StartDate,EndDate", "StartDate", "Grouping", "ReportID", "ReportIDFilter",
		"ReportDefinitionFilter", "ReportDefinitionID", "ReportTechIDMain", "ReportType", "ReportTypeFilter",
		"ReportTemplateID", "GeneratingMethod", "DueDate", "RiskCategoryID", "RiskIssueCategory1",
		"RiskIssueCategory2", "RiskFactors", "ReputationalEffect", "ImportanceID", "DefinitionOwnerID",
		"DefaultPublishingGroup", "ExtraPublishingGroup", "DisableDefaultPublishingGroup", "PublishingYear", "PeriodID",
		"AmbitionStatement", "ObjectType", "SecurityClassificationID", "RoleID", "ReasonForAssignmentID",
		"PublishingModeFilter", "VariableID", "SafetyMarker", "MainContributors",
		"OriginArea", "SubjectConcatenated", "SharedOrgNameShort", "SharedOrgName", "OwnerID",
		"ExternalReferenceAllowed", "Owner", "filterString",
		"InclAgendaTopic", "InclAgendaResp",
		"NotificationProperties/IsNew", "NotificationProperties/IsSoon",
		"NotificationProperties/IsToday", "NotificationProperties/IsOverdue", "ChangedAt", "ActivityTypeID", "Classification"
	];

	let aKnownOperators = [
		FilterOperator.BT, FilterOperator.Contains, FilterOperator.EndsWith, FilterOperator.EQ, FilterOperator.GE,
		FilterOperator.GT, FilterOperator.LE, FilterOperator.LT, FilterOperator.NE, FilterOperator.StartsWith
	];

	///////////////////////////////////////////////// Hidden Variables /////////////////////////////////////////////////

	let oComponentRouter;

	let bDebugMode = sap.ui.getCore().getConfiguration().getDebug();

	///////////////////////////////////////////////// Hidden Functions /////////////////////////////////////////////////

	function fnEncodeValue(vValue) {
		if (vValue === undefined) {
			return "";
		} else if (typeof vValue === "boolean") {
			// Special encoding of boolean values
			return vValue ? sValueTrue : sValueFalse;
		} else {
			// Use string value as is
			return vValue;
		}
	}

	function fnDecodeValue(sValue) {
		if (sValue && sValue.length === 1) {
			switch (sValue) {
				case sValueTrue:
					return true;
				case sValueFalse:
					return false;
				default:
					return sValue;
			}
		} else {
			return sValue;
		}
	}

	//////////////////////////////////////// Filter Serialization Functionality ////////////////////////////////////////

	let LinkGenerator = {

		/////////////////////////////////////////// Private Static Properties //////////////////////////////////////////

		_rHashPart: /[\?\&]{0,1}l=[^\&]*/,
		_rLinkBase: /^#(.*)\?{0,1}/,

		///////////////////////////////////////////// Public Static Methods ////////////////////////////////////////////

		setKeyParameters: function(stext1, sText2) {
			this.key1 = stext1;
			this.key2 = sText2;
		},

		setRouter: function(oRouter) {
			oComponentRouter = oRouter;
		},

		_createLink: function(mState, mHashValues) {
			let sLinkHash = LinkGenerator._compressState(mState);
			let sLinkBase = "";

			let sHash = location.hash;

			for (let sName in mHashValues) {
				if (sHash.indexOf(sName + "=") > -1) {
					let rHashValue = new RegExp(sName + "=[^&]*");
					sHash = sHash.replace(rHashValue, sName + "=" + mHashValues[sName]);
				} else {
					sHash += "&action=" + mHashValues[sName];
				}
			}


			if (sLinkBase) {
				let sQM = (sHash.indexOf("?") === -1) ? "" : "?";
				sHash = sHash.replace(LinkGenerator._rLinkBase, "#" + sLinkBase + sQM);
			}

			sHash = sHash.replace(LinkGenerator._rHashPart, "");
			if (sHash.indexOf("?") === -1) {
				sHash += "?l=" + sLinkHash;
			} else {
				sHash += "&l=" + sLinkHash;
			}

			return (
				location.protocol + "//" +
				location.hostname + (location.port ? ":" + location.port : "") +
				location.pathname + location.search +
				sHash
			);
		},

		copyLink: function(mState, fnSuccess, fnFailure, mHashValues) {
			let sLink = LinkGenerator._createLink(mState, mHashValues);
			ClipboardUtil.copyLink(sLink, fnSuccess, fnFailure);
		},

		showLink: function(mState, mHashValues) {
			let sLink = LinkGenerator._createLink(mState, mHashValues);
			ClipboardUtil.showLink(sLink, "Copy the Link to the Search Result:");
		},

		//////////////////////////////////////////// Private Static Methods ////////////////////////////////////////////

		_compressTileState: function(mState) {
			let aAllConfigString = [];

			mState.forEach(function(oConfig) {
				let aStateString = [];
				for (let key in oConfig) {
					if (Array.isArray(oConfig[key])) {
						let newFilterArray = [];
						oConfig[key].forEach(function(mFilter) {
							let iKnownPos = aKnownNames.indexOf(mFilter.sPath);
							let sPath = (iKnownPos > -1) ? iKnownPos : mFilter.sPath;

							iKnownPos = aKnownOperators.indexOf(mFilter.sOperator);
							let sOperator = (iKnownPos > -1) ? iKnownPos : mFilter.sOperator;

							newFilterArray.push(
								sPath + sSepUnit +
								sOperator + sSepUnit +
								fnEncodeValue(mFilter.oValue1) + sSepUnit +
								fnEncodeValue(mFilter.oValue2) + sSepUnit
							);
						});
						aStateString.push(newFilterArray);
					} else {
						aStateString.push(window.btoa(unescape(encodeURIComponent(oConfig[key]))));
					}
				}

				for (let index = 0; index < aStateString.length; index++) {
					if (Array.isArray(aStateString[index])) {
						aStateString[index] = aStateString[index].join(sSepRec);
					} else {
						aStateString[index] = aStateString[index] + sSepRec;
					}

				}
				let oTempStr = aStateString.join(sSepGroup);
				aAllConfigString.push(oTempStr);
			});
			if (mState.length === 0) {
				aAllConfigString.push([]);
			}
			return aAllConfigString.join(sUnderscore);
		},

		_compressState: function(mState) {
			let aStateString = [];

			for (const key in mState) {
				if (Array.isArray(mState[key])) {
					if ((key === LinkGenerator.key1 || key === LinkGenerator.key2) && mState[key].length > 0) {
						aStateString.push(LinkGenerator._compressTileState(mState[key]));
					} else {
						let newFilterArray = [];
						mState[key].forEach(function(mFilter) {
							let iKnownPos = aKnownNames.indexOf(mFilter.sPath);
							let sPath = (iKnownPos > -1) ? iKnownPos : mFilter.sPath;

							iKnownPos = aKnownOperators.indexOf(mFilter.sOperator);
							let sOperator = (iKnownPos > -1) ? iKnownPos : mFilter.sOperator;

							newFilterArray.push(
								sPath + sSepUnit +
								sOperator + sSepUnit +
								fnEncodeValue(mFilter.oValue1) + sSepUnit +
								fnEncodeValue(mFilter.oValue2) + sSepUnit
							);
						});
						aStateString.push(newFilterArray);
					}
				} else {
					aStateString.push(window.btoa(unescape(encodeURIComponent(mState[key]))));
				}
			}
			for (let index = 0; index < aStateString.length; index++) {
				if (Array.isArray(aStateString[index])) {
					aStateString[index] = aStateString[index].join(sSepRec);
				} else {
					aStateString[index] = aStateString[index] + sSepRec;
				}

			}
			return encodeURIComponent(window.btoa(aStateString.join(sSepFile)));
		},

		bindFromHashURL: function(sState, mState) {
			let newState = {};
			if (sState) {
				let aGroups = window.atob(decodeURIComponent(sState)).split(sSepFile);
				let fnCreateFilter = function() {
					let sFilterString = aFilterStrings.shift();
					let aParts = sFilterString.split(sSepUnit);

					if (aParts[0].substr(0, 1) === sIndMulti) {
						// MultiFilter
						let iSubFilters = Number(aParts[0].substr(1));

						let aSubFilters = [];
						for (let i = 0; i < iSubFilters; ++i) {
							aSubFilters.push(fnCreateFilter());
						}
						return new Filter({
							filters: aSubFilters,
							and: fnDecodeValue(aParts[1])
						});
					} else {
						let sPath = isNaN(aParts[0]) ? aParts[0] : aKnownNames[aParts[0]];
						let sOperator = isNaN(aParts[1]) ? aParts[1] : aKnownOperators[aParts[1]];

						let mFilter = {
							path: sPath,
							operator: sOperator,
							value1: fnDecodeValue(aParts[2])
						};

						if (aParts[3]) {
							mFilter.value2 = fnDecodeValue(aParts[3]);
						}

						if (sPath) {
							return new Filter(mFilter);
						}
					}
				};
				let aFilterStrings;
				let mStateObjKeys = Object.keys(mState);

				aGroups.forEach(function(innerGroup, index) {
					aFilterStrings = innerGroup.split(sSepFile);
					let propName = mStateObjKeys[index];
					if (Array.isArray(mState[propName])) {
						if ((propName === LinkGenerator.key1 || propName === LinkGenerator.key2) && aFilterStrings[0] !== "") {
							let sArGroup = aFilterStrings[0].split(sUnderscore);
							let aTileConfig = [];
							sArGroup.forEach(function(innerFile, i) {
								let newInnerState = {},
									oInnerFilter, mInnerStateObjKeys = Object.keys(mState[propName][0]);
								let aInnerGroups = innerFile.split(sSepGroup);
								let aInnerState = mState[propName][0];
								aInnerGroups.forEach(function(innerGroup, j) {
									aFilterStrings = innerGroup.split(sSepRec);
									let propName = mInnerStateObjKeys[j];
									if (Array.isArray(aInnerState[propName])) {
										newInnerState[propName] = [];
										while (aFilterStrings.length > 0) {
											oInnerFilter = fnCreateFilter();
											if (oInnerFilter) {
												newInnerState[propName].push(oInnerFilter);
											}
										}
									} else {
										newInnerState[propName] = decodeURIComponent(escape(window.atob(aFilterStrings[0])));
									}

								});
								aTileConfig.push(newInnerState);
							});
							newState[propName] = aTileConfig;
						} else {
							let oFilter;
							newState[propName] = [];
							while (aFilterStrings.length > 0) {
								oFilter = fnCreateFilter();
								if (oFilter) {
									newState[propName].push(oFilter);
								}
							}
						}
					} else {
						newState[propName] = decodeURIComponent(escape(window.atob(aFilterStrings[0])));
					}

				});

			}

			return newState;

		},

	};

	return LinkGenerator;

}, true);