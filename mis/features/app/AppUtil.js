sap.ui.define([
	"sap/ui/base/Object",
	"mis/common/constants/constants",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function(UI5Object, constants, Filter, FilterOperator) {
	"use strict";

	return UI5Object.extend("mis.features.app.AppUtil", {

		/**
		 * creates read requests for Periods and StartOrgUnits
		 * and sends as one batch. used during the initial start of the app
		 * to fetch most current data.
		 * @param  {sap.ui.model.odata.v2.ODataModel} oODataModel the odata model
		 * @param  {function} fnSolutionDataReceived      called when the Solution specific sata is received. params are (mSolutions)
		 * @param  {function} fnPeriodsReceived      called when periods were received from odata of a mis solution. params are (sMISSolutionID, aPeriods)
		 * @param  {function} fnTextObjectRulesReceived      called when TextobjRules are read
		 * @param  {function} fnTextIDsForWRModelReceived      called when Text IDs are read
		 * @param  {function} fnGeneralSettingsReceived      called when GeneralSettings (customizing parameter) are read
		 * @param  {function} fnUserContextReceived      called when UserContext are read
		 * @param  {function} fnSystemMessagesReceived      called when SystemMessages are read
		 * @param  {function} fnAccessRulesReceived      called when access rules have been read
		 * @param  {function} fnSuccess      called when all request succeeded
		 * @param  {function} fnError        called when one request failed
		 */
		_readInitialData: function(
			oODataModel, fnSolutionDataReceived, fnPeriodsReceived, fnTextObjectRulesReceived,
			fnTextIDsForWRModelReceived, fnGeneralSettingsReceived, fnUserContextReceived, fnSystemMessagesReceived,
			fnAccessRulesReceived, fnActivityTypeReceived, fnFunctionAreaReceived,
			fnSuccess, fnError
		) {
			let sGroupID = "initialDataGroup";

			//add the read request to the odata model
			this._readPeriods(constants.MIS_SOLUTIONS.A2A, oODataModel, fnPeriodsReceived, sGroupID);
			this._readPeriods(constants.MIS_SOLUTIONS.A2A, oODataModel, fnPeriodsReceived, sGroupID, "SP");
			this._readPeriods(constants.MIS_SOLUTIONS.PR, oODataModel, fnPeriodsReceived, sGroupID);
			this._readPeriods(constants.MIS_SOLUTIONS.WR, oODataModel, fnPeriodsReceived, sGroupID);
			this._readMISSolutions(oODataModel, fnSolutionDataReceived, sGroupID);
			this._readGeneralSettings(oODataModel, fnGeneralSettingsReceived, sGroupID);
			this._readTextObjectRules(oODataModel, fnTextObjectRulesReceived, sGroupID);
			this._readTextIDsForWRModel(oODataModel, fnTextIDsForWRModelReceived, sGroupID);
			this._readUserContext(oODataModel, fnUserContextReceived, sGroupID);
			this._readSystemMessages(oODataModel, fnSystemMessagesReceived, sGroupID);
			this._readAccessRules(oODataModel, fnAccessRulesReceived, sGroupID);
			this._readHistoricalReportsActivityType(oODataModel, fnActivityTypeReceived, sGroupID);
			this._readFunctionAreaType(oODataModel, fnFunctionAreaReceived, sGroupID);


			let aDeferredGroups = oODataModel.getDeferredGroups();
			aDeferredGroups.push(sGroupID);
			oODataModel.setDeferredGroups(aDeferredGroups);

			//submit in one batch request
			oODataModel.submitChanges({
				groupId: sGroupID,
				success: function(oData) {
					if (fnSuccess && typeof(fnSuccess) === "function") {
						fnSuccess();
					}
				},
				error: function() {
					if (fnError && typeof(fnError) === "function") {
						fnError();
					}
				}
			});
		},

		//triggers a read of the periods available for the chosen MISSolution (e.g. A2A)
		//result is added to viewModel
		_readPeriods: function(sMISSolutionID, oODataModel, fnPeriodsReceived, sGroupID, sObjectType) {
			let oSolutionFilter = [new Filter("MISSolutionID", FilterOperator.EQ, sMISSolutionID)];
			if (sObjectType === "SP") {
				oSolutionFilter.push(new Filter("ObjectType", FilterOperator.EQ, "SP"));
			}
			oODataModel.read("/PeriodVHSet", {
				filters: oSolutionFilter,
				groupId: sGroupID,
				success: function(oData) {
					if (fnPeriodsReceived && typeof(fnPeriodsReceived) === "function") {
						fnPeriodsReceived(sMISSolutionID, oData.results, sObjectType);
					}
				}
			});
		},

		_readMISSolutions: function(oODataModel, fnSolutionDataReceived, sGroupID) {
			let that = this;
			oODataModel.read("/MISSolutionSet", {
				groupId: sGroupID,
				success: function(oData) {
					that._solutionSetReceived(oData.results, fnSolutionDataReceived);
				}
			});
		},

		_readTextObjectRules: function(oODataModel, fnTextObjectRulesReceived, sGroupID) {
			oODataModel.callFunction("/TextobjRules", {
				groupId: sGroupID,
				success: function(oData) {
					if (fnTextObjectRulesReceived && typeof(fnTextObjectRulesReceived) === "function") {
						fnTextObjectRulesReceived(oData.TextobjRules);
					}
				}
			});
		},

		_readTextIDsForWRModel: function(oODataModel, fnTextIDsForWRModelReceived, sGroupID) {
			oODataModel.callFunction("/TextIDsForWR", {
				groupId: sGroupID,
				success: function(oData) {
					if (fnTextIDsForWRModelReceived && typeof(fnTextIDsForWRModelReceived) === "function") {
						fnTextIDsForWRModelReceived(oData.results);
					}
				}
			});
		},

		_readGeneralSettings: function(oODataModel, fnGeneralSettingsReceived, sGroupID) {
			oODataModel.read("/GeneralSettings", {
				groupId: sGroupID,
				success: function(oData) {
					if (fnGeneralSettingsReceived && typeof(fnGeneralSettingsReceived) === "function") {
						fnGeneralSettingsReceived(oData.GeneralSettings);
					}
				}
			});
		},

		_readUserContext: function(oODataModel, fnUserContextReceived, sGroupID) {
			oODataModel.read("/UserContext", {
				groupId: sGroupID,
				success: function(oData) {
					if (fnUserContextReceived && typeof(fnUserContextReceived) === "function") {
						fnUserContextReceived(oData.UserContext);
					}
				}
			});
		},

		_readSystemMessages: function(oODataModel, fnSystemMessagesReceived, sGroupID) {
			oODataModel.read("/SystemMessageSet", {
				groupId: sGroupID,
				success: function(oData) {
					if (fnSystemMessagesReceived && typeof(fnSystemMessagesReceived) === "function") {
						fnSystemMessagesReceived(oData);
					}
				}
			});
		},

		_readAccessRules: function(oODataModel, fnStartOrgUnitsReceived, sGroupID) {
			oODataModel.read("/RestrictionTypes", {
				groupId: sGroupID,
				success: function(mData) {
					fnStartOrgUnitsReceived(mData.results);
				}
			});
		},

		_readFunctionAreaType: function(oODataModel, fnFunctionAreaReceived, sGroupID) {
			oODataModel.read("/FunctionAreaVHSet", {
				groupId: sGroupID,
				success: function(mData) {
					fnFunctionAreaReceived(mData.results);
				}
			});
		},

		_readHistoricalReportsActivityType: function(oODataModel, fnActivityTypeReceived, sGroupID) {
			const promises = Object.values(constants.ASSURANCE_REPORTS_ACTIVITY_TYPES).map((sType) => {
				return new Promise((resolve, reject) => {
					oODataModel.read("/AssuranceActivityTypeSet", {
						filters: [new Filter("ActivityCategoryID", FilterOperator.EQ, sType)],
						groupId: sGroupID,
						success: function(oData) {
							resolve(oData.results, sType);
						}
					});

				});
			});
			Promise.all(promises)
				.then(function(results) {
					const resultObject = {};
					// Loop through the keys in the first object
					for (const key in constants.ASSURANCE_REPORTS_ACTIVITY_TYPES) {
						if (constants.ASSURANCE_REPORTS_ACTIVITY_TYPES.hasOwnProperty(key)) {
							// Use the key's value as the new key in the result object
							const newKey = constants.ASSURANCE_REPORTS_ACTIVITY_TYPES[key];

							// Use the corresponding array from the dataArray as the value
							const valueIndex = Object.keys(constants.ASSURANCE_REPORTS_ACTIVITY_TYPES).indexOf(key);
							resultObject[newKey] = results[valueIndex];
						}
					}
					if (fnActivityTypeReceived && typeof(fnActivityTypeReceived) === "function") {
						fnActivityTypeReceived(resultObject);
					}
				}.bind(this));

		},

		/**
		 * go through the array of MISSolution from OData and extract the
		 * start org units and overview display restrictions (number of items) for A2A, PR and WR.
		 * @param  {array} aMISSolutions           array of MISSolution objects from OData /MISSolutions
		 * @param  {function} fnOverviewRestrictionsReceived callback to call with the overview display restrictions (number of items)
		 */
		_solutionSetReceived: function(aMISSolutions, fnOverviewRestrictionsReceived) {
			const mSolutions = {};
			aMISSolutions.forEach(function(mEntry) {
				mSolutions[mEntry["MISSolutionID"]] = {
					id: mEntry["MISSolutionID"],
					startOrgUnit: mEntry["UserStartOrgID"],
					maxActions: parseInt(mEntry["MaxActionNo"], 10) === 0 ? 100 : parseInt(mEntry[
						"MaxActionNo"], 10),
					maxStrategicObjectives: parseInt(mEntry["MaxStraObjNo"], 10) === 0 ? 100 : parseInt(
						mEntry["MaxStraObjNo"], 10),
					maxIndicators: parseInt(mEntry["MaxIndicatorNo"], 10) === 0 ? 100 : parseInt(mEntry[
						"MaxIndicatorNo"], 10),
					maxRisksRiskIssues: parseInt(mEntry["MaxRiskRiskissueNo"], 10) === 0 ? 100 : parseInt(
						mEntry["MaxRiskRiskissueNo"], 10)
				};
			});

			fnOverviewRestrictionsReceived(mSolutions);
		}


	});
});