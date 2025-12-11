sap.ui.define(["mis/common/constants/constants"], function(constants) {
	"use strict";

	let oModel = null;

	function fnRead(sPath, aPropertyNames, sFilters) {
		return new Promise(function(fnResolve, fnReject) {
			let mEntity = oModel.getProperty(sPath);
			if (mEntity) {
				fnResolve(aPropertyNames.map(function(sName) {
					return mEntity[sName];
				}).join(" "));
			} else {
				oModel.read(sPath, {
					filters: sFilters ? sFilters : [],
					success: function(mData) {
						mData = mData.results ? mData.results[0] : mData;
						fnResolve(aPropertyNames.map(function(sName) {
							return mData[sName];
						}).join(" "));
					},
					error: function() {
						fnResolve(null);
					}
				});
			}

		});
	}


	let MISServiceHelper = {};

	MISServiceHelper.setModel = function(oOdataModel) {
		oModel = oOdataModel;
	};

	MISServiceHelper.fetchValueFor = function(sType, sValue, aAllFilters) {
		let pFetchText;

		switch (sType) {
			case "OrgUnit":
				let sSolution = "A2A";
				aAllFilters.forEach(function(mFilter) {
					if (mFilter.sPath === "MISSolutionID") {
						sSolution = mFilter.oValue1;
					}
				});

				pFetchText = fnRead(
					"/OrgUnitSet(MISSolutionID='" + sSolution + "',PeriodID='" + constants.PERIODS.CURRENT_ID +
					"',OrgID='" + sValue + "')", [
						"OrgName"
					]
				);
				break;

			case "PersonResp":
			case "Responsible":
			case "TaskResponsible":
			case "Owner":
			case "ActivityOwner":
			case "ResponsibleMulti":
			case "ActionResponsible":
			case "ExploreActionResponsible":
			case "RiskManagers":
			case "RiskOwner":
			case "ResponsibleOrOrganizer":
				pFetchText = fnRead(
					"/UserVHSet('" + sValue + "')", ["FirstName", "LastName"]
				);
				break;

			case "ReportDefinition":
			case "ReportDefinitionPreselected":
				pFetchText = fnRead(
					"/ReportDefinitionSet(guid'" + sValue + "')", ["Subject"]
				);
				break;

			case "ReportTemplate":
				pFetchText = fnRead(
					"/ReportTemplateSet(guid'" + sValue + "')", ["Subject"]
				);
				break;

			case "FindingRiskCategory":
			case "ActivityRiskCategory":
			case "AssuranceRiskCategory":
			case "FilterRiskCategoryID":
				var sValue = sValue.split("(").join("").split(")").join(""),
					ParentID = '',
					RiskCategoryID = '';
				if (sValue.split(".")[0] === "") {
					RiskCategoryID = sValue.split(".")[1];
				} else {
					ParentID = sValue.split(".")[0];
					RiskCategoryID = sValue.split(".")[1];
				}
				pFetchText = fnRead(
					"/AssuranceRiskCategoryVHSet(ParentID='" + ParentID + "',RiskCategoryID='" + RiskCategoryID + "')", ["ShortName"]);
				break;

			case "FindingProcessArea":
			case "ActivityProcessArea":
			case "AssuranceProcessArea":
			case "FilterProcessAreaID":
				var sValue = sValue.split("(").join("").split(")").join(""),
					ParentID = '',
					ProcessAreaID = '';
				if (sValue.split(".")[0] === "") {
					ProcessAreaID = sValue.split(".")[1];
				} else {
					ParentID = sValue.split(".")[0];
					ProcessAreaID = sValue.split(".")[1];
				}
				pFetchText = fnRead(
					"/ProcessAreaVHSet(ParentID='" + ParentID + "',ProcessAreaID='" + ProcessAreaID + "')", ["ShortName"]);
				break;

			case "AssuranceFunctionArea":
			case "ActivityFunctionArea":
			case "FindingFilter/FindingFunctionArea":
			case "FilterFunctionAreaID":
			case "FindingFunctionArea":
				var sValue = sValue.split("(").join("").split(")").join(""),
					ParentID = '',
					FunctionAreaID = '';
				if (sValue.split(".")[0] === "") {
					FunctionAreaID = sValue.split(".")[1];
				} else {
					ParentID = sValue.split(".")[0];
					FunctionAreaID = sValue.split(".")[1];
				}
				pFetchText = fnRead(
					"/FunctionAreaVHSet(ParentID='" + ParentID + "',FunctionAreaID='" + FunctionAreaID + "')", ["ShortName"]);
				break;

			case "ActivityExternalAssuranceProvider":
			case "ExternalAssuranceProvider":
				var sValue = sValue.split("(").join("").split(")").join(""),
					ParentID = '',
					ExtAssuranceProviderID = '';
				if (sValue.split(".")[0] === "") {
					ExtAssuranceProviderID = sValue.split(".")[1];
				} else {
					ParentID = sValue.split(".")[0];
					ExtAssuranceProviderID = encodeURI(sValue.split(".")[1]);
				}
				pFetchText = fnRead(
					"/ExtAssuranceProviderVHSet(ParentID='" + ParentID + "',ExtAssuranceProviderID='" +
					ExtAssuranceProviderID + "')", ["ExtAssuranceProviderID"]);
				break;

			case "FindingPlantID":
			case "PlantID":
				pFetchText = Promise.resolve(sValue.split("(").join("").split(")").join(""));
				break;

			case "RiskFactorTypeID":
				pFetchText = fnRead(
					"/RiskFactorTypeVHSet",
					["FactorType"],
					[new sap.ui.model.Filter("FactorTypeID", sap.ui.model.FilterOperator.EQ, sValue)]);
				break;

			default:
				pFetchText = Promise.resolve(sValue);
				break;
		}

		return pFetchText.catch(function() {
			return sValue;
		});
	};


	return MISServiceHelper;

});