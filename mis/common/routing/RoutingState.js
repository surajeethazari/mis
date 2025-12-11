sap.ui.define([
	"mis/common/constants/constants", "sap/base/Log"
], function(constants, Log) {
	"use strict";

	// Object.assign polyfill for IE. Source: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign
	if (typeof Object.assign !== "function") {
		// Must be writable: true, enumerable: false, configurable: true
		Object.defineProperty(Object, "assign", {
			value: function assign(target, varArgs) { // .length of function is 2
				if (target === null || target === undefined) {
					throw new TypeError("Cannot convert undefined or null to object");
				}

				var to = Object(target);

				for (var index = 1; index < arguments.length; index++) {
					var nextSource = arguments[index];

					if (nextSource !== null && nextSource !== undefined) {
						for (var nextKey in nextSource) {
							// Avoid bugs when hasOwnProperty is shadowed
							if (Object.prototype.hasOwnProperty.call(nextSource, nextKey)) {
								to[nextKey] = nextSource[nextKey];
							}
						}
					}
				}
				return to;
			},
			writable: true,
			configurable: true
		});
	}

	const RoutingState = {

		SolutionID: null,
		PeriodID: {
			"A2A": "CURRENT", // Replace with constant
			"PR": "CURRENT", // Replace with constant
			"WR": "CURRENT", // Replace with constant
			"myArea": "CURRENT" // Replace with constant
		},
		OrgUnitID: {
			"A2A": null,
			"PR": null,
			"WR": null,
			"myArea": null
		},

		DefaultOrgUnit: {
			"A2A": null,
			"PR": null,
			"WR": null
		},

		// history: [],
		// stateHistory: [],
		_lastState: {},

		// Getter/Setter

		defaultOrgUnitIDs: function(sOrgUnitIDA2A, sOrgUnitIDWR, sOrgUnitIDPR) {
			RoutingState.DefaultOrgUnit[constants.MIS_SOLUTIONS.A2A] = sOrgUnitIDA2A;
			RoutingState.DefaultOrgUnit[constants.MIS_SOLUTIONS.WR] = sOrgUnitIDWR;
			RoutingState.DefaultOrgUnit[constants.MIS_SOLUTIONS.PR] = sOrgUnitIDPR;
		},

		defaultOrgUnitID: function(sOrgUnitID) {
			if (sOrgUnitID) {
				RoutingState.DefaultOrgUnit[RoutingState.SolutionID] = sOrgUnitID;
			}
			return RoutingState.DefaultOrgUnit[RoutingState.SolutionID];
		},

		solution: function(sSolutionID) {
			if (sSolutionID) {
				RoutingState.SolutionID = sSolutionID;
			}
			return RoutingState.SolutionID;
		},

		period: function(sPeriodID) {
			if (sPeriodID) {
				RoutingState.PeriodID[RoutingState.SolutionID] = sPeriodID;
			}
			return RoutingState.PeriodID[RoutingState.SolutionID];
		},

		orgUnitID: function(sOrgUnitID) {
			if (sOrgUnitID) {
				RoutingState.OrgUnitID[RoutingState.SolutionID] = sOrgUnitID;
			}
			return RoutingState.OrgUnitID[RoutingState.SolutionID];
		},


		lastState: function(sSolutionID, mState) {
			if (mState) {
				if (!mState.options.periodId) {
					mState.options.periodId = RoutingState.PeriodID[sSolutionID];
				}
				if (!mState.options.orgUnitId) {
					mState.options.orgUnitId = RoutingState.OrgUnitID[sSolutionID] ? RoutingState.OrgUnitID[sSolutionID] :
						RoutingState.DefaultOrgUnit[
							sSolutionID];
				}

				RoutingState._lastState[sSolutionID] = mState;
			}
			return RoutingState._lastState[sSolutionID];
		},

		// Routing processing

		process: function(sRouteName, mOptions) {
			const mState = {
				routeName: sRouteName,
				options: {}
			};
			// Copy options
			Object.assign(mState.options, mOptions);

			// RoutingState.history.push(mState);

			// For known routes, remember last State
			let sSolutionID;
			switch (sRouteName) {
				case "a2aMain":
				case "emptyStart":
					sSolutionID = "A2A"; // Replace with constant
					break;

				case "prMain":
					sSolutionID = "PR"; // Replace with constant
					break;

				case "wrMain":
					sSolutionID = "WR"; // Replace with constant
					break;

				case "myArea":
					sSolutionID = sRouteName;
					break;
			}

			if (sSolutionID) {
				// Set last state entry for the current solution/area
				RoutingState.lastState(sSolutionID, mState);
			}

			return mState;
		},

		processStart: function(sRouteName, sSolutionID, sOrgUnitID, sPeriodID, mQuery) {
			const mState = {
				routeName: sRouteName,
				options: {
					orgUnitId: sOrgUnitID,
					periodId: sPeriodID,
					query: mQuery
				}
			};

			if (!sSolutionID) {
				Log.error("[RoutingState] Routing withour Solution/Area");
				return mState;
			}

			const mLastEntry = RoutingState.lastState(sSolutionID);
			if (mLastEntry) {
				if (mLastEntry.options.orgUnitId) {
					mState.options.orgUnitId = mLastEntry.options.orgUnitId;
				}
				if (mLastEntry.options.periodId) {
					mState.options.periodId = mLastEntry.options.periodId;
				}
				if (mLastEntry.options.query) {
					mState.options.query = mLastEntry.options.query;
				}
			}

			if (!mState.options.orgUnitId) {
				if (RoutingState.OrgUnitID[sSolutionID]) {
					mState.options.orgUnitId = RoutingState.OrgUnitID[sSolutionID];
				} else {
					mState.options.orgUnitId = RoutingState.DefaultOrgUnit[sSolutionID];
				}
			}

			if (!mState.options.periodId) {
				mState.options.periodId = RoutingState.PeriodID[sSolutionID];
			}

			RoutingState.SolutionID = sSolutionID;
			RoutingState.orgUnitID(mState.options.orgUnitId);
			RoutingState.period(mState.options.periodId);
			// RoutingState.stateHistory.push(mState);

			return mState;
		}
	};

	return RoutingState;

});