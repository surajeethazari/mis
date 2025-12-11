sap.ui.define(["mis/common/textObject/formatter"], function(formatter) {
	"use strict";

	return {

		id: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}

			return mActivity.ID;
		},

		orgUnit: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return formatter.formatterOrgName(aRelatedActivity[0].SharedOrgName, mActivity.OrgName);
		},

		orgUnitsReported: function(aRelatedActivity, bExcelExport, oModel) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let aPaths, aOrgUnits;
			if (bExcelExport) {
				aPaths = aRelatedActivity[0].ObjLinkToActivity.OrgUnitsReported;
				aOrgUnits = aPaths.results;
			} else {
				aPaths = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity/OrgUnitsReported");
				aOrgUnits = aPaths.map(sPath => {
					return this.getModel().getProperty("/" + sPath);
				});
				oModel = this.getModel();
			}
			return formatter.multipleObjects(oModel, "OrgNameShort", aOrgUnits);
		},

		title: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return formatter.formatterSharedTextObject(aRelatedActivity[0]) + mActivity.Subject;
		},

		type: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return mActivity.ActivityType.Text;
		},

		status: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return mActivity.Status.Text;
		},

		rating: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return mActivity.ActivityRating.Rating;
		},

		processAreas: function(aRelatedActivity, bExcelExport, oModel) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let aPaths, aProcessAreas;
			if (bExcelExport) {
				aPaths = aRelatedActivity[0].ObjLinkToActivity.ProcessAreas;
				aProcessAreas = aPaths.results;
			} else {
				aPaths = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity/ProcessAreas");
				aProcessAreas = aPaths.map(sPath => {
					return this.getModel().getProperty("/" + sPath);
				});
				oModel = this.getModel();
			}
			return formatter.multipleObjects(oModel, "ProcessArea", aProcessAreas);
		},

		functionAreas: function(aRelatedActivity, bExcelExport, oModel) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let aPaths, aFunctionAreas;
			if (bExcelExport) {
				aPaths = aRelatedActivity[0].ObjLinkToActivity.FunctionAreas;
				aFunctionAreas = aPaths.results;
			} else {
				aPaths = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity/FunctionAreas");
				aFunctionAreas = aPaths.map(sPath => {
					return this.getModel().getProperty("/" + sPath);
				});
				oModel = this.getModel();
			}
			return formatter.multipleObjects(oModel, "FunctionArea", aFunctionAreas);
		},

		functionAreasShort: function(aRelatedActivity, bExcelExport, oModel) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let aPaths, aFunctionAreas;
			if (bExcelExport) {
				aPaths = aRelatedActivity[0].ObjLinkToActivity.FunctionAreas;
				aFunctionAreas = aPaths.results;
			} else {
				aPaths = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity/FunctionAreas");
				aFunctionAreas = aPaths.map(sPath => {
					return this.getModel().getProperty("/" + sPath);
				});
				oModel = this.getModel();
			}
			return formatter.multipleObjects(oModel, "ShortName", aFunctionAreas);
		},

		rikCategories: function(aRelatedActivity, bExcelExport, oModel) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let aPaths, aRiskCategories;
			if (bExcelExport) {
				aPaths = aRelatedActivity[0].ObjLinkToActivity.RiskCategories;
				aRiskCategories = aPaths.results;
			} else {
				aPaths = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity/RiskCategories");
				aRiskCategories = aPaths.map(sPath => {
					return this.getModel().getProperty("/" + sPath);
				});
				oModel = this.getModel();
			}
			return formatter.multipleObjects(oModel, "RiskCategory", aRiskCategories);
		},

		company: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return mActivity.Company;
		},

		externalAsuranceProvider: function(aRelatedActivity, bExcelExport, oModel) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let aPaths, aExtAssuranceProviders;
			if (bExcelExport) {
				aPaths = aRelatedActivity[0].ObjLinkToActivity.ExternalAssuranceProviders;
				if (aPaths !== undefined) {
					aExtAssuranceProviders = aPaths.results;
					return formatter.multipleObjects(oModel, "ExtAssuranceProvider", aExtAssuranceProviders);
				}
			} else {
				aPaths = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity/ExternalAssuranceProviders");
				if (aPaths !== undefined) {
					aExtAssuranceProviders = aPaths.map(sPath => {
						return this.getModel().getProperty("/" + sPath);
					});
					return formatter.multipleObjects(this.getModel(), "ExtAssuranceProvider", aExtAssuranceProviders);
				}
			}
			return "";

		},

		asuranceProvider: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return mActivity.AssuranceProvider;
		},

		orgunits: function(aRelatedActivity, bExcelExport, oModel) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let aPaths, aOrgUnits;
			if (bExcelExport) {
				aPaths = aRelatedActivity[0].ObjLinkToActivity.OrgUnits;
				aOrgUnits = aPaths.results;
			} else {
				aPaths = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity/OrgUnits");
				aOrgUnits = aPaths.map(sPath => {
					return this.getModel().getProperty("/" + sPath);
				});
				oModel = this.getModel();
			}
			return formatter.multipleObjects(oModel, "OrgNameShort", aOrgUnits);
		},

		description: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return mActivity.Description;
		},

		executiveSummary: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return mActivity.ExecutiveSummary;
		},

		caiLearning: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return mActivity.COALearning;
		},

		learning: function(aRelatedActivity, bExcelExport) {
			if (!Array.isArray(aRelatedActivity) || aRelatedActivity.length === 0) {
				return "";
			}
			let mActivity;
			if (bExcelExport) {
				mActivity = aRelatedActivity[0].ObjLinkToActivity;
			} else {
				mActivity = this.getModel().getProperty("/" + aRelatedActivity[0] + "/ObjLinkToActivity");
			}
			return mActivity.Learning;
		}

	};

});