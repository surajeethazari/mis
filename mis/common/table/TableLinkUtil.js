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
		"ExternalReferenceAllowed", "Owner",
		"InclAgendaTopic", "InclAgendaResp",
		"NotificationProperties/IsNew", "NotificationProperties/IsSoon",
		"NotificationProperties/IsToday", "NotificationProperties/IsOverdue",
		"TaskID", "TaskDelivery", "ActionFilter/ActionNotifications/IsOverdue", "ActionFilter/ActionNotifications/IsNew",
		"ActionFilter/ActionNotifications/IsSoon", "ActionFilter/ActionNotifications/IsToday", "WithoutFinding"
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

	let TableLinkUtil = {

		/////////////////////////////////////////// Private Static Properties //////////////////////////////////////////

		_rHashPart: /[\?\&]{0,1}l=[^\&]*/,
		_rLinkBase: /^#(.*)\?{0,1}/,

		///////////////////////////////////////////// Public Static Methods ////////////////////////////////////////////

		/**
		 * Makes the application's router known to the TableLinkUtil so it can stop and resume routing for manipulating
		 * the URL-hash without triggering a navigation event
		 *
		 * @param {sap.ui.core.routing.Router} oRouter - The application Router instance
		 * @returns {void}
		 * @public
		 */
		setRouter: function(oRouter) {
			oComponentRouter = oRouter;
		},

		_createLink: function(vTableOrState, mHashValues) {
			let sLinkHash = TableLinkUtil.serialize(vTableOrState);
			let sLinkBase = vTableOrState.getLinkBase ? vTableOrState.getLinkBase() : null;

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
				sHash = sHash.replace(TableLinkUtil._rLinkBase, "#" + sLinkBase + sQM);
			}

			sHash = sHash.replace(TableLinkUtil._rHashPart, "");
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
		_createLinkForActivity: function(vTableOrState, routingName) {
			let sLinkHash = TableLinkUtil.serialize(vTableOrState);
			// let sLinkBase = vTableOrState.getLinkBase ? vTableOrState.getLinkBase() : null;

			let sHash = "#/Explorer/" + routingName;

			// if (sLinkBase) {
			// 	let sQM = (sHash.indexOf("?") === -1) ? "" : "?";
			// 	sHash = sHash.replace(TableLinkUtil._rLinkBase, "#" + sLinkBase + sQM);
			// }

			sHash = sHash.replace(TableLinkUtil._rHashPart, "");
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

		createLink: function(filters) {
			let sLink = TableLinkUtil._createLink(filters, null);
			return sLink;
		},

		copyLink: function(vTableOrState, fnSuccess, fnFailure, mHashValues) {
			let sLink = TableLinkUtil._createLink(vTableOrState, mHashValues);
			ClipboardUtil.copyLink(sLink, fnSuccess, fnFailure);
		},

		openConfigLink: function(vTableOrState, routingName) {
			return TableLinkUtil._createLinkForActivity(vTableOrState, routingName);
		},

		showLink: function(vTableOrState, mHashValues) {
			let sLink = TableLinkUtil._createLink(vTableOrState, mHashValues);
			ClipboardUtil.showLink(sLink, "Copy the Link to the Search Result:");
		},

		/**
		 * Binds the table's row/item aggregation with the given binding options. In case there is a "l" part in the
		 * URL-hash, the information stored inside will be used to replace/enhance the binding. In case there is no such
		 * part the aggregation is simply bound using the given binding-info-options
		 *
		 * @param {sap.ui.table.Table|sap.m.Table} oTable - The table on which rows/items shall be bound
		 * @param {map} mBindingInfo - The binding parameters for the row/item binding of the table. Will be replaced/enhanced by the information from the URL's "l" hash part
		 * @param {sap.ui.comp.filterbar.FilterBar} [oFilterBar] - The Filterbar control in which the state filter values should be set
		 * @returns {void}
		 * @public
		 */
		bindFromUrl: function(oTable, mBindingInfo, oFilterBar) {
			let sState = null;
			let iQueryPos = location.hash.indexOf("?");
			if (iQueryPos > -1) {
				sState = URI.parseQuery(location.hash.substr(iQueryPos)).l;
			}

			// Remove hash in URL without triggering a navigation
			if (!bDebugMode && oComponentRouter) {
				oComponentRouter.removeHashPart("l");
			}

			return TableLinkUtil._setTableState(oTable, sState, mBindingInfo, oFilterBar);
		},

		bindControlFromUrl: function(oControl, sAggregation, mBindingInfo) {
			let sState = null;
			let iQueryPos = location.hash.indexOf("?");
			if (iQueryPos > -1) {
				sState = URI.parseQuery(location.hash.substr(iQueryPos)).l;
			}
			iQueryPos = location.search.indexOf("?");
			if (iQueryPos > -1) {
				sState = URI.parseQuery(location.search.substr(iQueryPos)).l;
			}

			// Remove hash in URL without triggering a navigation
			if (!bDebugMode && oComponentRouter) {
				oComponentRouter.removeHashPart("l");
			}

			return TableLinkUtil._bindFromState(oControl, sAggregation, sState, mBindingInfo);
		},

		/**
		 * Returns a serialized string representing the current table state (filters an sorters)
		 *
		 * @param {mis.common.controls.QuickEditTable|mis.common.controls.QuickEditGridTable|map} vTableOrState - The state object or the table of which the state should translated into a string
		 * @param {sap.ui.mode.Filter[]} aDefaultFilters - Default filters in case this table is not bound
		 * @returns {string} Serialized table state
		 * @public
		 */
		serialize: function(vTableOrState, aDefaultFilters) {
			return TableLinkUtil._compressState((typeof vTableOrState.getCurrentState === "function") ? vTableOrState
				.getCurrentState(
					aDefaultFilters) :
				vTableOrState);
		},


		/**
		 * Sets the table state (filters) from the given serialized string
		 *
		 * @param {sap.ui.table.Table|sap.m.Table} oTable - The table of which the state should be set
		 * @param {string} sStateString - Serialized table state
		 * @param {map} mBindingInfo - Optional BindingInfo object to be used instead of the current binding on the table
		 * @param {sap.ui.comp.filterbar.FilterBar} oFilterBar - The Filterbar control in which the state filter values should be set
		 * @returns {Promise} ToDo
		 * @public
		 */
		deserialize: function(oTable, sStateString, mBindingInfo, oFilterBar) {
			return TableLinkUtil._setTableState(oTable, sStateString, mBindingInfo, oFilterBar);
		},

		//////////////////////////////////////////// Private Static Methods ////////////////////////////////////////////

		_compressState: function(mState) {
			let aStateString = [
				[],
				[]
			];
			let fnFilterString = function(bIsApplicationFilter, mFilter) {
				if (mFilter._bMultiFilter) {
					aStateString[0].push(
						sIndMulti + mFilter.aFilters.length + sSepUnit +
						fnEncodeValue(!!mFilter.bAnd) + sSepUnit +
						sSepUnit +
						sSepUnit +
						(bIsApplicationFilter ? 1 : "")
					);
					mFilter.aFilters.forEach(fnFilterString.bind(null, bIsApplicationFilter));
				} else {
					let iKnownPos = aKnownNames.indexOf(mFilter.sPath);
					let sPath = (iKnownPos > -1) ? iKnownPos : mFilter.sPath;

					iKnownPos = aKnownOperators.indexOf(mFilter.sOperator);
					let sOperator = (iKnownPos > -1) ? iKnownPos : mFilter.sOperator;

					aStateString[0].push(
						sPath + sSepUnit +
						sOperator + sSepUnit +
						fnEncodeValue(mFilter.oValue1) + sSepUnit +
						fnEncodeValue(mFilter.oValue2) + sSepUnit +
						(bIsApplicationFilter ? 1 : "")
					);
				}
			};

			let fnSorterString = function(mSorter) {
				let iKnownPos = aKnownNames.indexOf(mSorter.sPath);
				let sPath = (iKnownPos > -1) ? iKnownPos : mSorter.sPath;

				aStateString[1].push(
					sPath + sSepUnit +
					(mSorter.bDescending ? 1 : "")
				);
			};

			if (mState.filters) {
				mState.filters.forEach(fnFilterString.bind(null, true));
			}

			if (mState.controlFilters) {
				mState.controlFilters.forEach(fnFilterString.bind(null, false));
			}

			if (mState.sorters) {
				mState.sorters.forEach(fnSorterString);
			}

			aStateString[0] = aStateString[0].join(sSepRec);
			aStateString[1] = aStateString[1].join(sSepRec);
			return encodeURIComponent(window.btoa(aStateString.join(sSepGroup)));
		},

		_getBindingInfo: function(oTable) {
			let mRowBindingInfo = oTable.getRowBindingInfo();

			let aFilters = [];
			if (Array.isArray(mRowBindingInfo.binding.aApplicationFilters)) {
				aFilters = mRowBindingInfo.binding.aApplicationFilters.slice(0);
			}

			let aControlFilters = [];
			if (Array.isArray(mRowBindingInfo.binding.aFilters)) {
				aControlFilters = mRowBindingInfo.binding.aFilters.slice(0);
			}

			return {
				filters: aFilters,
				controlFilters: aControlFilters
			};
		},

		_mergeState: function(mState, mBindingInfo, bMergeBindingInfos) {
			if (!mState && bMergeBindingInfos) {
				mState = {};
			}

			// Clean double filters from state
			if (mState && bMergeBindingInfos && mBindingInfo.filters) {
				let aBindingFilterProperties = mBindingInfo.filters.map(function(oFilter) {
					return oFilter.sPath;
				});

				mState.filters = Array.isArray(mState.filters) ? mState.filters : [];
				mState.filters = mState.filters.filter(function(oFilter) {
					return aBindingFilterProperties.indexOf(oFilter.sPath) === -1;
				});

				mState.controlFilters = Array.isArray(mState.controlFilters) ? mState.controlFilters : [];
				mState.controlFilters = mState.controlFilters.filter(function(oFilter) {
					return aBindingFilterProperties.indexOf(oFilter.sPath) === -1;
				});
			}

			if (mState && bMergeBindingInfos) {
				mState.filters = (mState.filters || []).concat(mState.controlFilters || []).concat(mBindingInfo.filters || []);
				mState = jQuery.extend({}, mBindingInfo, mState);
			}

			if (mState && mBindingInfo.path) {
				mState.path = mBindingInfo.path;
			}
			if (mState && mBindingInfo.parameters) {
				mState.parameters = mBindingInfo.parameters;
			}

			return mState;
		},


		_bindFromState: function(oControl, sAggregation, sState, mBindingInfo) {
			try {
				let mState = TableLinkUtil._mergeState(TableLinkUtil._decompressState(sState), mBindingInfo, true);

				oControl.bindAggregation(sAggregation, mState);

				return Promise.resolve();
			} catch (oException) {
				// Invalid state string
				let oMessage = new Message({
					type: sap.ui.core.MessageType.Error,
					code: "/NEWMIS/CLIENT/005",
					id: "tableLinkUtil-" + Date.now(),
					processor: oControl.getModel(),
					target: "/#INVALID",
					message: "Invalid Link provided",
					description: "Invalid Link provided (" + oException.message + ")."
				});

				sap.ui.getCore().getMessageManager().addMessages([oMessage]);
				return null;
			}
		},

		_setTableState: function(oTable, sState, mBindingInfo, oFilterBar) {
			try {
				let mState = TableLinkUtil._mergeState(TableLinkUtil._decompressState(sState), mBindingInfo);

				if (oFilterBar) {
					oFilterBar.setState(mState);
				}
				return TableLinkUtil._setState(oTable, mState, mBindingInfo);
			} catch (oException) {
				// Invalid state string
				let oMessage = new Message({
					type: sap.ui.core.MessageType.Error,
					code: "/NEWMIS/CLIENT/005",
					id: "tableLinkUtil-" + Date.now(),
					processor: oTable.getModel(),
					target: "/#INVALID",
					message: "Invalid Link provided",
					description: "Invalid Link provided (" + oException.message + ")."
				});

				sap.ui.getCore().getMessageManager().addMessages([oMessage]);
				return null;
			}
		},

		_decompressState: function(sState) {
			let mState = {
				filters: [],
				controlFilters: [],
				sorters: []
			};

			if (sState) {
				let aGroups = window.atob(decodeURIComponent(sState)).split(sSepGroup);

				let aFilterStrings;

				// All Filters are in aGroups[0]

				let fnCreateFilter = function(bAddApplicationFilter) {
					let sFilterString = aFilterStrings.shift();
					let aParts = sFilterString.split(sSepUnit);

					let bApplicationFilter = !!aParts[4];
					let bAddFilter = bAddApplicationFilter === undefined || bApplicationFilter ===
						bAddApplicationFilter;

					if (!bAddFilter) {
						return undefined;
					}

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

						return new Filter(mFilter);
					}
				};

				let oFilter;

				// Find all control filters
				aFilterStrings = aGroups[0].split(sSepRec);
				while (aFilterStrings.length > 0) {
					oFilter = fnCreateFilter(true);
					if (oFilter) {
						mState.filters.push(oFilter);
					}
				}

				// Find all application filters
				aFilterStrings = aGroups[0].split(sSepRec);
				while (aFilterStrings.length > 0) {
					oFilter = fnCreateFilter(false);
					if (oFilter) {
						mState.controlFilters.push(oFilter);
					}
				}


				if (aGroups[1]) {
					aGroups[1].split(sSepRec).forEach(function(sSorterString) {
						let aParts = sSorterString.split(sSepUnit);
						let sPath = isNaN(aParts[0]) ? aParts[0] : aKnownNames[aParts[0]];

						mState.sorters.push(new Sorter(sPath, !!aParts[1]));
					});
				}
			}

			if (mState.filters.length === 0 && mState.controlFilters.length === 0 && mState.sorters.length === 0) {
				mState = null;
			}

			return mState;
		},

		_setState: function(oTable, mState, mBindingInfo) {
			let mRowBindingInfo = mBindingInfo;
			if (!mBindingInfo) {
				mRowBindingInfo = jQuery.extend({}, oTable.getRowBindingInfo());
			}

			return oTable.setState(mState, mRowBindingInfo);
		}

	};

	return TableLinkUtil;

}, true);