sap.ui.define([
	"sap/ui/core/Control", "sap/ui/model/Sorter", "sap/ui/model/Filter",
	"sap/ui/model/FilterOperator", "sap/ui/core/message/Message", "mis/common/table/ClipboardUtil"
], function(
	Control, Sorter, Filter, FilterOperator, Message, ClipboardUtil
) {
	"use strict";

	///////////////////////////////////////////////// Hidden Constants /////////////////////////////////////////////////

	let sSepUnit = "\x1f"; // "\x1f" = ASCII Unit Separator
	let sSepRec = "\x1e"; // "\x1e" = ASCII Record Separator
	let sSepGroup = "\x1d"; // "\x1d" = ASCII Group Separator

	let sIndMulti = "\x0e"; // "\x0e" = ASCII Shift Out - Indicater used to sho that there is a multi-filter coming

	let sValueTrue = "\x06"; // "\x06" = ASCII Acknowledgement
	let sValueFalse = "\x05"; // "\x05" = ASCI Enquiry

	// Known filters used for compressing the filter and sorter stringsa
	// If you add new names then please add them at the end of the array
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

	let DashboardLinkUtil = {

		/////////////////////////////////////////// Private Static Properties //////////////////////////////////////////

		_rHashPart: /[\?\&]{0,1}l=[^\&]*/,
		_rLinkBase: /^#(.*)\?{0,1}/,

		///////////////////////////////////////////// Public Static Methods ////////////////////////////////////////////

		/**
		 * Makes the application's router known to the DashboardLinkUtil so it can stop and resume routing for manipulating
		 * the URL-hash without triggering a navigation event
		 *
		 * @param {sap.ui.core.routing.Router} oRouter - The application Router instance
		 * @returns {void}
		 * @public
		 */
		setRouter: function(oRouter) {
			oComponentRouter = oRouter;
		},

		_createLink: function(mState, mHashValues) {
			let sLinkHash = DashboardLinkUtil.serialize(mState);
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
				sHash = sHash.replace(DashboardLinkUtil._rLinkBase, "#" + sLinkBase + sQM);
			}

			sHash = sHash.replace(DashboardLinkUtil._rHashPart, "");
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
			let sLink = DashboardLinkUtil._createLink(mState, mHashValues);
			ClipboardUtil.copyLink(sLink, fnSuccess, fnFailure);
		},

		showLink: function(mState, mHashValues) {
			let sLink = DashboardLinkUtil._createLink(mState, mHashValues);
			ClipboardUtil.showLink(sLink, "Copy the Link to the Search Result:");
		},

		/**
		 * Returns a serialized string representing the current table state (filters an sorters)
		 *
		 * @param {mis.common.controls.QuickEditTable|mis.common.controls.QuickEditGridTable|map} vTableOrState - The state object or the table of which the state should translated into a string
		 * @param {sap.ui.mode.Filter[]} aDefaultFilters - Default filters in case this table is not bound
		 * @returns {string} Serialized table state
		 * @public
		 */
		serialize: function(mState) {
			return DashboardLinkUtil._compressState(mState);
		},

		//////////////////////////////////////////// Private Static Methods ////////////////////////////////////////////

		_compressState: function(mState) {
			let aStateString = [];

			for (const key in mState) {
				if (Array.isArray(mState[key])) {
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
			return encodeURIComponent(window.btoa(aStateString.join(sSepGroup)));
		},

		bindFromHashURL: function(sState, mState) {
			let newState = {};
			if (sState) {
				let aGroups = window.atob(decodeURIComponent(sState)).split(sSepGroup);

				let aFilterStrings;

				// All Filters are in aGroups[0]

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

				let oFilter;
				let mStateObjKeys = Object.keys(mState);

				aGroups.forEach(function(innerGroup, index) {
					let aState = mState;
					aFilterStrings = innerGroup.split(sSepRec);
					let propName = mStateObjKeys[index];
					if (Array.isArray(aState[propName])) {
						newState[propName] = [];
						while (aFilterStrings.length > 0) {
							oFilter = fnCreateFilter();
							if (oFilter) {
								newState[propName].push(oFilter);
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

	return DashboardLinkUtil;

}, true);