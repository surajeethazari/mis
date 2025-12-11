sap.ui.define([
	"sap/ui/base/Object",
	"mis/common/constants/constants"
], function(UI5Object, constants) {
	"use strict";

	return UI5Object.extend("mis.features.favOrgHierarchy.FavoritesUtil", {

		createFavorite: function(oODataModel, oMISRouter, sMISSolutionID, sOrgUnitID, sPeriodID) {
			return new Promise((fnResolve, fnReject) => {
				oODataModel.create("/FavoriteSet", {
					"MISSolutionID": sMISSolutionID,
					"OrgID": sOrgUnitID,
					"PeriodID": sPeriodID
				}, {
					success: () => {
						this._refreshStartOrgUnits(oODataModel, oMISRouter);
						fnResolve();
					},
					error: fnReject
				});
			});
		},

		removeFavorite: function(oODataModel, oMISRouter, sMISSolutionID, sOrgUnitID, sPeriodID) {
			const oKey = {
				"MISSolutionID": sMISSolutionID,
				"OrgID": sOrgUnitID,
				"PeriodID": sPeriodID
			};

			const sKey = oODataModel.createKey("/FavoriteSet", oKey);
			return new Promise((fnResolve, fnReject) => {
				oODataModel.remove(sKey, {
					success: () => {
						this._refreshStartOrgUnits(oODataModel, oMISRouter);
						fnResolve();
					},
					error: fnReject
				});
			});
		},

		changeIsHome: function(oODataModel, oMISRouter, sMISSolutionID, sOrgUnitID, sPeriodID, bIsHome) {
			const oKey = {
				"MISSolutionID": sMISSolutionID,
				"OrgID": sOrgUnitID,
				"PeriodID": sPeriodID,
				"IsHome": bIsHome
			};

			const sKey = oODataModel.createKey("/FavoriteSet", oKey);
			return new Promise((fnResolve, fnReject) => {
				oODataModel.update(sKey, oKey, {
					success: () => {
						if (bIsHome) {
							oMISRouter.setStartOrgUnitIDForSolution(sOrgUnitID, sMISSolutionID);
						} else {
							this._refreshStartOrgUnits(oODataModel, oMISRouter);
						}
						fnResolve();
					},
					error: fnReject
				});
			});
		},

		_refreshStartOrgUnits: function(oODataModel, oMISRouter) {
			oODataModel.read("/MISSolutionSet", {
				success: function(oData) {
					const aMISSolutions = oData.results;

					let sStartOrgUnitA2A = "";
					let sStartOrgUnitPR = "";
					let sStartOrgUnitWR = "";

					for (let i = 0; i < aMISSolutions.length; i++) {
						if (aMISSolutions[i].MISSolutionID === constants.MIS_SOLUTIONS.A2A) {
							sStartOrgUnitA2A = aMISSolutions[i].UserStartOrgID;
						} else if (aMISSolutions[i].MISSolutionID === constants.MIS_SOLUTIONS.PR) {
							sStartOrgUnitPR = aMISSolutions[i].UserStartOrgID;
						} else if (aMISSolutions[i].MISSolutionID === constants.MIS_SOLUTIONS.WR) {
							sStartOrgUnitWR = aMISSolutions[i].UserStartOrgID;
						}
					}

					oMISRouter.setStartOrgUnitIDs(sStartOrgUnitA2A, sStartOrgUnitWR, sStartOrgUnitPR);
				}
			});
		}

	});
});