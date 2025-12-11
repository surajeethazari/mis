sap.ui.define([
	"mis/common/controller/BaseAdminController",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/textObject/formatter",
	"mis/common/table/TableUtil",
	"mis/common/constants/constants",
	"mis/common/routing/MISRouter",
	"mis/common/util/MISDevice",
	"mis/common/util/RelatedActivityFormatter",
	"mis/common/controls/textobject/valuehelps/ValueHelpTreeDialog",
	"sap/m/Token",
	"sap/ui/export/library",
	"sap/m/MessageToast"
], function(
	BaseAdminController, ValueHelps, formatter,
	TableUtil, constants, MISRouter, MISDevice, relatedActivityFormatter,
	ValueHelpTreeDialog,
	Token, exportLibrary, MessageToast
) {
	"use strict";

	return BaseAdminController.extend("mis.features.explorer.main.Findings", {

		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._oTable = this.byId("findingsTable");
			this.sDataPath = "/FindingSet";
			this._oViewModel.setProperty("/exploreEditable", false);
			this.getRouter().attachEvent(
				MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_FINDINGS, this.onNavigatedTo, this
			);

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		getDefaultBindingInfo: function() {
			return {
				path: this.sDataPath,
				parameters: {
					expand: "AccessCount,PersonResponsibles,RelatedPlantID,RiskCategories,ProcessAreas,FunctionAreas,PerformanceStandard,RelatedActivities,RelatedActivities/ObjLinkToActivity,RelatedActivities/ObjLinkToActivity/RiskCategories,RelatedActivities/ObjLinkToActivity/ProcessAreas,RelatedActivities/ObjLinkToActivity/FunctionAreas,RelatedActivities/ObjLinkToActivity/OrgUnits," +
						"RelatedActivities/ObjLinkToActivity/OrgUnitsReported,RelatedActivities/ObjLinkToActivity/ExternalAssuranceProviders",
					columnConfig: this.createColumnConfig(),
					viewName: this.getView().sViewName,
					source: "Explore"
				}
			};
		},

		onStartRangeChange: function() {
			this.byId("idFindingValRange").getControl().setValue("");
			this.byId("idFindingActualStartRange").getControl().setValue("");
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		onActualStartRangeChange: function() {
			this.byId("idFindingValRange").getControl().setValue("");
			this.byId("idFindingStartRange").getControl().setValue("");
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		onValRangeChanged: function() {
			this.byId("idFindingStartRange").getControl().setValue("");
			this.byId("idFindingActualStartRange").getControl().setValue("");
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		onPeriodFilterChanged: function(oEvent) {
			BaseAdminController.prototype.onPeriodFilterChanged.call(this, oEvent);
			if (oEvent.getParameter("selectedItem").getKey() === "") {
				this.byId("idFindingStartRange").getControl().setValue("");
				this.byId("idFindingActualStartRange").getControl().setValue("");
			}
		},

		onValueHelpMultipleOrgUnits: function(oEvent) {
			let sValRange = this.byId("filterBar").getItemControl("ValRange").getValue();
			let sPeriod = this.byId("filterBar").getItemControl("PeriodPlusEmpty").getSelectedKey();
			let sStartRange = this.byId("filterBar").getItemControl("StartRange").getValue();
			let sActualStartRange = this.byId("filterBar").getItemControl("ActualStartRange").getValue();
			if (sValRange === "" && sPeriod === "" && sStartRange === "" && sActualStartRange === "") {
				return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandActualStartDateRangeMessageToast"));
			}
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},

		onSearch: function(oEvent) {
			if (this._missingOrgIDFilter()) {
				return;
			}
			/*if (this._missingMandatoryValidityRangeFilter()) {
				return;
			}*/

			//switch back to display mode when starting search

			// Only allow editing in current and future or empty period

			const mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: this.createFilters()
			});

			this._oTable.bindRows(mBindingInfo, true);

			this._oTable.setNoData("No Data");
		},

		onPersResponsibleValueHelp: function(oEvent) {
			const oModel = this.getOwnerComponent().getModel();
			const oInput = oEvent.getSource();

			const oValueHelps = new ValueHelps(oModel);
			oValueHelps.openUserValueHelp(MISDevice.getContentDensityClass(),
				function(oUser) {
					if (!oUser) {
						return;
					}

					const oContext = oInput.getBindingContext();
					oModel.setProperty("PersonResp", oUser.UserID, oContext);
				}
			);
		},

		onValueHelpProcessAreas: async function(oEvent) {
			const oSource = oEvent.getSource();
			const oDialog = new ValueHelpTreeDialog();
			this.getView().addDependent(oDialog);

			try {
				const aEntities = await oDialog.show({
					title: "{i18n>assuranceProcessAreaVHDialogTitle}",

					label1: "{i18n>assuranceProcessAreaHierarchy}",
					text1: "{ShortName}",

					label2: "{i18n>assuranceProcessArea}",
					text2: "{ProcessArea}",

					tokens: oSource.getTokens(),
					keyName: "ProcessAreaID",
					textName: "ShortName",

					autoselectSublevel: true,

					rowBinding: {
						path: "/ProcessAreaVHSet",
						parameters: {
							numberOfExpandedLevels: 0,
							treeAnnotationProperties: {
								hierarchyLevelFor: "Level",
								hierarchyParentNodeFor: "ParentID",
								hierarchyNodeFor: "ProcessAreaID",
								hierarchyDrillStateFor: "DrillState"
								// hierarchyNodeDescendantCountFor: "Count"
							}
						}
					}
				});

				// OK pressed
				oSource.destroyTokens();
				aEntities.map(mEntity => {
					const oToken = new Token({
						key: mEntity["ProcessAreaID"],
						text: mEntity["ShortName"]
					});
					oToken.data("entity", mEntity);
					oSource.addToken(oToken);
				});
			} catch (ex) {
				// Cancel pressed, ignore
			}

			oDialog.destroy();
		},

		onValueHelpFunctionAreas: async function(oEvent) {
			const oSource = oEvent.getSource();
			const oDialog = new ValueHelpTreeDialog();
			this.getView().addDependent(oDialog);

			try {
				const aEntities = await oDialog.show({
					title: "{i18n>assuranceFunctionAreaVHDialogTitle}",

					label1: "{i18n>assuranceFunctionAreaHierarchy}",
					text1: "{ShortName}",

					label2: "{i18n>assuranceFunctionArea}",
					text2: "{FunctionArea}",

					tokens: oSource.getTokens(),
					keyName: "FunctionAreaID",
					textName: "ShortName",

					autoselectSublevel: true,

					rowBinding: {
						path: "/FunctionAreaVHSet",
						parameters: {
							numberOfExpandedLevels: 0,
							treeAnnotationProperties: {
								hierarchyLevelFor: "Level",
								hierarchyParentNodeFor: "ParentID",
								hierarchyNodeFor: "FunctionAreaID",
								hierarchyDrillStateFor: "DrillState"
							}
						}
					}
				});

				// OK pressed
				oSource.destroyTokens();
				aEntities.map(mEntity => {
					const oToken = new Token({
						key: mEntity["FunctionAreaID"],
						text: mEntity["ShortName"]
					});
					oToken.data("entity", mEntity);
					oSource.addToken(oToken);
				});
			} catch (ex) {
				// Cancel pressed, ignore
			}

			oDialog.destroy();
		},

		onValueHelpRiskCategory: async function(oEvent) {
			const oSource = oEvent.getSource();
			const oDialog = new ValueHelpTreeDialog();
			this.getView().addDependent(oDialog);

			try {
				const aEntities = await oDialog.show({
					title: "{i18n>assuranceRiskCategoryVHDialogTitle}",

					label1: "{i18n>assuranceRiskCategoryHierarchy}",
					text1: "{ShortName}",

					label2: "{i18n>assuranceRiskCategory}",
					text2: "{RiskCategory}",

					tokens: oSource.getTokens(),
					keyName: "RiskCategoryID",
					textName: "ShortName",

					autoselectSublevel: true,

					rowBinding: {
						path: "/AssuranceRiskCategoryVHSet",
						parameters: {
							numberOfExpandedLevels: 0,
							treeAnnotationProperties: {
								hierarchyLevelFor: "Level",
								hierarchyParentNodeFor: "ParentID",
								hierarchyNodeFor: "RiskCategoryID",
								hierarchyDrillStateFor: "DrillState",
								hierarchyNodeDescendantCountFor: ""
							}
						}
					}
				});

				// OK pressed
				oSource.destroyTokens();
				aEntities.map(mEntity => {
					const oToken = new Token({
						key: mEntity["RiskCategoryID"],
						text: mEntity["ShortName"]
					});
					oToken.data("entity", mEntity);
					oSource.addToken(oToken);
				});
			} catch (ex) {
				// Cancel pressed, ignore
			}

			oDialog.destroy();
		},

		onValueHelpExtAssuranceProvider: async function(oEvent) {
			const oSource = oEvent.getSource();
			const oDialog = new ValueHelpTreeDialog();
			this.getView().addDependent(oDialog);

			try {
				const aEntities = await oDialog.show({
					title: "{i18n>assuranceExternalAssuranceProviderVHDialogTitle}",

					label1: "{i18n>assuranceExternalAssuranceProviderHierarchy}",
					text1: "{ExtAssuranceHierarchy}",

					label2: "{i18n>assuranceExternalAssuranceProvider}",
					text2: "{ExtAssuranceProvider}",

					tokens: oSource.getTokens(),
					keyName: "ExtAssuranceProviderID",
					textName: "ExtAssuranceProviderID",
					useGroupMode: true,
					groupProperty: "ExtAssuranceHierarchy",
					enableSelectAll: false,

					rowBinding: {
						path: "/ExtAssuranceProviderVHSet",
						parameters: {
							numberOfExpandedLevels: 0,
							treeAnnotationProperties: {
								hierarchyLevelFor: "Level",
								hierarchyParentNodeFor: "ParentID",
								hierarchyNodeFor: "ExtAssuranceHierarchy",
								hierarchyDrillStateFor: "Drillstate",
								hierarchyNodeDescendantCountFor: ""
							}
						}
					}
				});

				// OK pressed
				oSource.destroyTokens();
				aEntities.map(mEntity => {
					const oToken = new Token({
						key: mEntity["ExtAssuranceProviderID"],
						text: mEntity["ExtAssuranceProviderID"]
					});
					oToken.data("entity", mEntity);
					oSource.addToken(oToken);
				});
			} catch (ex) {
				// Cancel pressed, ignore
			}

			oDialog.destroy();
		},



		onOpenFinding: function(oEvent) {
			const mData = oEvent.getSource().getBindingContext().getProperty("");
			const oOnDialogClosed = this.getOwnerComponent().getTextObjectDialogHelper().showFinding(
				mData.MISSolutionID, mData.ID, mData.PeriodID
			);
			oEvent.preventDefault();

			this._refreshTextObjectsByID(oOnDialogClosed, mData.ID);
		},

		onCreateNewFinding: function(oEvent) {
			const sPeriodId = constants.PERIODS.CURRENT_ID;
			this._selectOrgUnit(
				[constants.MIS_SOLUTIONS.A2A],
				constants.ORGUNIT_AUTH_FIELDS.AUTH_EDIT_MEETINGS
			).then(function(mSelectedOrgUnit) {
				// In dialog:
				this.getOwnerComponent().getTextObjectDialogHelper().createFinding(
					mSelectedOrgUnit.MISSolutionID, mSelectedOrgUnit.OrgID, sPeriodId
				);
			}.bind(this));
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////


		_getTableUtil: function() {
			if (!this._oTableUtil) {
				this._oTableUtil = new TableUtil();
			}
			return this._oTableUtil;
		},

		createColumnConfig: function(oEvent) {
			let aCols = [];
			const EdmType = exportLibrary.EdmType;
			let i18Model = this.getView().getModel("i18n").getResourceBundle();

			aCols.push({
				label: i18Model.getText("generalGuid"),
				type: EdmType.String,
				property: "ID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOrgNameShort"),
				type: EdmType.String,
				property: "SharedOrgNameShort",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("generalOrganizationalUnit"),
				type: EdmType.String,
				property: "exportOrganizationalUnit",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalNotifications"),
				type: EdmType.String,
				property: "NotificationProperties",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceTitle"),
				type: EdmType.String,
				property: ["exportSubject", "Subject"],
				template: "{0} {1}",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceResponsible"),
				type: EdmType.String,
				property: "AssuranceResponsible",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceClassification"),
				type: EdmType.String,
				property: "Classification",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceStatus"),
				type: EdmType.String,
				property: "FindingStatus",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assurancePlantFilterTitle"),
				type: EdmType.String,
				property: "PlantID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assurancePlantDescription"),
				type: EdmType.String,
				property: "PlantDesc",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceFunctionAreaShort"),
				type: EdmType.String,
				property: "FunctionAreaShort",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceFunctionArea"),
				type: EdmType.String,
				property: "FunctionArea",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceProcessArea"),
				type: EdmType.String,
				property: "ProcessArea",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceRiskCategory"),
				type: EdmType.String,
				property: "RiskCategory",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assurancePerformanceStandardId"),
				type: EdmType.String,
				property: "PSid",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assurancePerformanceStandard"),
				type: EdmType.String,
				property: "PSText",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceStartDate"),
				type: EdmType.String,
				property: "StartDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActualStartDate"),
				type: EdmType.String,
				property: "ActualStartDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceEndDate"),
				type: EdmType.String,
				property: "EndDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCondition"),
				type: EdmType.String,
				property: "Condition",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCriteria"),
				type: EdmType.String,
				property: "Criteria",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceConsequence"),
				type: EdmType.String,
				property: "Consequence",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCause"),
				type: EdmType.String,
				property: "Cause",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceRecommendation"),
				type: EdmType.String,
				property: "Recommendations",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceClosingCriteria"),
				type: EdmType.String,
				property: "ClosingCriteria",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceLearnings"),
				type: EdmType.String,
				property: "Learnings",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceTag"),
				type: EdmType.String,
				property: "Grouping",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalSecurityClassification"),
				type: EdmType.String,
				property: "SecurityClassification",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDisplayTitleOnly"),
				type: EdmType.Enumeration,
				property: "exportRestrictTitle",
				valueMap: {
					"true": "yes",
					"false": "no"
				},
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalLastChangedLabelText"),
				type: EdmType.String,
				property: ["ChangedAt", "ChangedByFirstName", "ChangedByLastName"],
				template: "{0} by {1} {2}",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalObjectCounterExport"),
				type: EdmType.String,
				property: "exportAccessCounter",
				width: 20
			});

			// Related Activity Info

			aCols.push({
				label: i18Model.getText("assuranceActivityGuid"),
				type: EdmType.String,
				property: "ActivityID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityOrganizationalUnit"),
				type: EdmType.String,
				property: "ActivityOrg",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityTitle"),
				type: EdmType.String,
				property: "ActivityTitle",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityType"),
				type: EdmType.String,
				property: "ActivityType",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("activityRelationStatus"),
				type: EdmType.String,
				property: "ActivityStatus",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityRatingFinding"),
				type: EdmType.String,
				property: "ActivityRating",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("activityOwnerLabel"),
				type: EdmType.String,
				property: "ActivityOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityFunctionAreaShort"),
				type: EdmType.String,
				property: "ActivityFunctionAreaShort",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityFunctionArea"),
				type: EdmType.String,
				property: "ActivityFunctionArea",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityProcessArea"),
				type: EdmType.String,
				property: "ActivityProcessArea",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityRiskCategory"),
				type: EdmType.String,
				property: "ActivityRiskCategory",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityCompany"),
				type: EdmType.String,
				property: "ActivityCompany",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityExternalAssuranceProvider"),
				type: EdmType.String,
				property: "ActivityExtProvider",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityAssuranceProvider"),
				type: EdmType.String,
				property: "ActivityAssuranceProvider",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityOrgUnitAudited"),
				type: EdmType.String,
				property: "ActivityOrgUnitAudit",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityOrgUnitReported"),
				type: EdmType.String,
				property: "ActivityOrgUnitReported",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityDescription"),
				type: EdmType.String,
				property: "ActivityDescription",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityExecutiveSummary"),
				type: EdmType.String,
				property: "ActivityExecutiveSummary",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityCAILearning"),
				type: EdmType.String,
				property: "ActivityCAILearning",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityLearning"),
				type: EdmType.String,
				property: "ActivityLearning",
				width: 20
			});

			aCols.push({
				label: i18Model.getText("assuranceActivitySecurityClassification"),
				type: EdmType.String,
				property: "ActivityInfo/SecurityClassification",
				width: 20
			});


			return aCols;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// formatter
		// /////////////////////////////////////////////////////////////////////////////

		formatActivity: relatedActivityFormatter,

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},
		_formatterPlantID: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "PlantID", aObjects);
		},

		_formatterPlantDesc: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "PlantDesc", aObjects);
		},

		_formatterFunctionAreas: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "FunctionArea", aObjects);
		},

		_formatterFunctionAreasShort: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "ShortName", aObjects);
		},

		_formatterProcessAreas: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "ProcessArea", aObjects);
		},

		_formatterProcessAreasShort: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "ShortName", aObjects);
		},

		_formatterRiskCategories: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "RiskCategory", aObjects);
		},

		_formatterRiskCategoriesShort: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "ShortName", aObjects);
		},

		_formatterPerformanceStandardID: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "PerfStandardID", aObjects);
		},

		_formatterPerformanceStandard: function(aObjects) {
			return this._formatter.multipleObjects(this.getModel(), "PerfStandard", aObjects);
		},


		_formatterActivityProcessAreas: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}

			const oModel = this.getModel();
			const aActivityAreas = [].concat(...aRelatedActivityPaths.map(sPath => oModel.getProperty("/" + sPath + "/ObjLinkToActivity/ProcessAreas")));
			const aProcessAreas = [].concat(...aActivityAreas.map(sPath => oModel.getProperty("/" + sPath + "/ProcessArea")));
			const sReturn = aProcessAreas.join(", ");
			return sReturn;
		},

		_formatterActivityProcessAreasShort: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}

			const oModel = this.getModel();
			const aActivityAreas = [].concat(...aRelatedActivityPaths.map(sPath => oModel.getProperty("/" + sPath + "/ObjLinkToActivity/ProcessAreas")));
			const aProcessAreas = [].concat(...aActivityAreas.map(sPath => oModel.getProperty("/" + sPath + "/ShortName")));
			const sReturn = aProcessAreas.join(", ");
			return sReturn;
		},

		_formatterActivityFunctionAreas: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}

			const oModel = this.getModel();
			const aActivityAreas = [].concat(...aRelatedActivityPaths.map(sPath => oModel.getProperty("/" + sPath + "/ObjLinkToActivity/FunctionAreas")));
			const aFunctionAreas = [].concat(...aActivityAreas.map(sPath => oModel.getProperty("/" + sPath + "/FunctionArea")));
			const sReturn = aFunctionAreas.join(", ");
			return sReturn;
		},

		_formatterActivityFunctionAreasShort: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}

			const oModel = this.getModel();
			const aActivityAreas = [].concat(...aRelatedActivityPaths.map(sPath => oModel.getProperty("/" + sPath + "/ObjLinkToActivity/FunctionAreas")));
			const aFunctionAreas = [].concat(...aActivityAreas.map(sPath => oModel.getProperty("/" + sPath + "/ShortName")));
			const sReturn = aFunctionAreas.join(", ");
			return sReturn;
		},

		_formatterActivityExternalAssuranceProviders: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}

			const oModel = this.getModel();
			const aActivityProviders = [].concat(...aRelatedActivityPaths.map(sPath => oModel.getProperty("/" + sPath +
				"/ObjLinkToActivity/ExternalAssuranceProviders")));
			const aExternalAssuranceProviders = [].concat(...aActivityProviders.map(sPath => oModel.getProperty("/" + sPath + "/ExtAssuranceProvider")));
			const sReturn = aExternalAssuranceProviders.join(", ");
			return sReturn;
		},

		_formatterActivityRiskCategory: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}

			const oModel = this.getModel();
			const aActivityCategories = [].concat(...aRelatedActivityPaths.map(sPath => oModel.getProperty("/" + sPath + "/ObjLinkToActivity/RiskCategories")));
			const aRiskCategories = [].concat(...aActivityCategories.map(sPath => oModel.getProperty("/" + sPath + "/RiskCategory")));
			const sReturn = aRiskCategories.join(", ");
			return sReturn;
		},

		_formatterActivityRiskCategoryShort: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}

			const oModel = this.getModel();
			const aActivityCategories = [].concat(...aRelatedActivityPaths.map(sPath => oModel.getProperty("/" + sPath + "/ObjLinkToActivity/RiskCategories")));
			const aRiskCategories = [].concat(...aActivityCategories.map(sPath => oModel.getProperty("/" + sPath + "/ShortName")));
			const sReturn = aRiskCategories.join(", ");
			return sReturn;
		},

		_formatterActivityOrgUnits: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}

			const oModel = this.getModel();
			return aRelatedActivityPaths
				.map(sPath => oModel.getProperty("/" + sPath + "/ObjLinkToActivity/OrgUnits"))
				.map(sPath => oModel.getProperty("/" + sPath + "/OrgNameShort"))
				.join(", ");
		},

		_formatterActivityOrgUnitsReported: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}

			const oModel = this.getModel();
			const aOrgUnit = [].concat(...aRelatedActivityPaths.map(sPath => oModel.getProperty("/" + sPath + "/ObjLinkToActivity/OrgUnitsReported")));
			const aOrgUnits = [].concat(...aOrgUnit.map(sPath => oModel.getProperty("/" + sPath + "/OrgNameShort")));
			const aReturn = aOrgUnits.join(", ");
			return aReturn;
		},

		_formatterActivityOwner: function(owner) {
			if (!owner) {
				return "";
			}

			const prop = this.getModel().getProperty("/UserVHSet('" + owner + "')");
			return prop === undefined ? "" : prop.FullName;
		},

		_formatterActivityRatingText: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}
			return aRelatedActivityPaths.map(sPath => this.getModel().getProperty("/" + sPath + "/ObjLinkToActivity/ActivityRating/Rating"))[0];
		},
		_formatterActivityRatingIcon: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}
			return aRelatedActivityPaths.map(sPath => this.getModel().getProperty("/" + sPath + "/ObjLinkToActivity/ActivityRating/Icon"))[0];
		},
		_formatterActivityRatingColor: function(aRelatedActivityPaths) {
			if (!aRelatedActivityPaths) {
				return "";
			}
			return aRelatedActivityPaths.map(sPath => this.getModel().getProperty("/" + sPath + "/ObjLinkToActivity/ActivityRating/Color"))[0];

		},

		_formatterUrlForFinding: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForFindingInMISSolution(sID, sMISSolutionID, sPeriodID);
		}
	});
});