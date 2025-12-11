sap.ui.define([
	"mis/common/controller/BaseAdminController",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/textObject/formatter",
	"mis/common/table/TableUtil",
	"mis/common/constants/constants",
	"mis/common/routing/MISRouter",
	"mis/common/util/MISDevice",
	"mis/common/controls/textobject/valuehelps/ValueHelpTreeDialog",
	"sap/m/Token",
	"sap/ui/export/library",
	"sap/m/MessageToast"
], function(
	BaseAdminController, ValueHelps, formatter,
	TableUtil, constants, MISRouter, MISDevice,
	ValueHelpTreeDialog,
	Token, exportLibrary, MessageToast
) {
	"use strict";

	return BaseAdminController.extend("mis.features.explorer.main.Activities", {

		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._oTable = this.byId("activitiesTable");
			this.sDataPath = "/ActivitySet";

			this.getRouter().attachEvent(
				MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_ACTIVITIES, this.onNavigatedTo, this
			);

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		onPeriodFilterChanged: function(oEvent) {
			BaseAdminController.prototype.onPeriodFilterChanged.call(this, oEvent);
			if (oEvent.getParameter("selectedItem").getKey() === "") {
				this.byId("idVStartRange").getControl().setValue("");
				this.byId("idVActualStartRange").getControl().setValue("");
			}
		},


		onStartRangeChange: function() {
			this.byId("idValRange").getControl().setValue("");
			this.byId("idVActualStartRange").getControl().setValue("");
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		onActualStartRangeChange: function() {
			this.byId("idValRange").getControl().setValue("");
			this.byId("idVStartRange").getControl().setValue("");
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		onValRangeChange: function() {
			this.byId("idVStartRange").getControl().setValue("");
			this.byId("idVActualStartRange").getControl().setValue("");
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		getDefaultBindingInfo: function() {
			return {
				path: this.sDataPath,
				parameters: {
					expand: "PersonResponsible,PersonOwner,RiskCategories,ExternalAssuranceProviders" +
						",Contributors,ProcessAreas,FunctionAreas,RiskCategories,OrgUnits,OrgUnitsReported,AccessCount,ActivityPlantID,RelatedRisks/ObjLinkToRisk",
					columnConfig: this.createColumnConfig(),
					columnConfigOther: this.createColumnConfigOther(),
					viewName: this.getView().sViewName,
					source: "Explore"
				}
			};
		},

		onValueHelpMultipleOrgUnits: function(oEvent) {
			let sValRange = this.byId("filterBar").getItemControl("ValRange").getValue();
			let sStartRange = this.byId("filterBar").getItemControl("StartRange").getValue();
			let sActualStartRange = this.byId("filterBar").getItemControl("ActualStartRange").getValue();
			let sPeriod = this.byId("filterBar").getItemControl("PeriodPlusEmpty").getSelectedKey();
			if (sValRange === "" && sStartRange === "" && sActualStartRange === "" && sPeriod === "") {
				return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandActualStartDateRangeMessageToast"));
			}
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},

		onSearch: function(oEvent) {
			if (this._missingOrgIDFilter()) {
				return;
			}
			if (this._oViewModel.getProperty("/sSelectedPeriod") === '' &&
				!this.oFilterBar.isFilteredBy("StartDate") && !this.oFilterBar.isFilteredBy("EndDate") && !this.oFilterBar.isFilteredBy("ActualStartDate")) {
				return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandActualStartDateRangeMessageToast"));
			}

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

		onOpenActivity: function(oEvent) {
			const mData = oEvent.getSource().getBindingContext().getProperty("");
			const oOnDialogClosed = this.getOwnerComponent().getTextObjectDialogHelper().showActivity(
				mData.MISSolutionID, mData.ID, mData.PeriodID
			);
			oEvent.preventDefault();

			this._refreshTextObjectsByID(oOnDialogClosed, mData.ID);
		},

		onCreateNewActivity: function(oEvent) {
			const sPeriodId = constants.PERIODS.CURRENT_ID;
			this._selectOrgUnit(
				[constants.MIS_SOLUTIONS.A2A],
				constants.ORGUNIT_AUTH_FIELDS.AUTH_EDIT_MEETINGS
			).then(function(mSelectedOrgUnit) {
				// In dialog:
				this.getOwnerComponent().getTextObjectDialogHelper().createActivity(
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
				label: i18Model.getText("assuranceOwner"),
				type: EdmType.String,
				property: "AssuranceOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceResponsible"),
				type: EdmType.String,
				property: "AssuranceResponsible",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceContributor"),
				type: EdmType.String,
				property: "AssuranceContributors",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityRating"),
				type: EdmType.String,
				property: "ActivityRating",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceStatus"),
				type: EdmType.String,
				property: "ActivityStatus",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceType"),
				type: EdmType.String,
				property: "Type",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalStrategicPillars"),
				type: EdmType.String,
				property: "StrategicPillar",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceLearning"),
				type: EdmType.String,
				property: "Learning",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCAILearning"),
				type: EdmType.String,
				property: "COALearning",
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
				label: i18Model.getText("assurancePlantFilterTitle"),
				type: EdmType.String,
				property: "Txtmd",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCompany"),
				type: EdmType.String,
				property: "Company",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceExternalAssuranceProvider"),
				type: EdmType.String,
				property: "ExtAssuranceProvider",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceAssuranceProvider"),
				type: EdmType.String,
				property: "AssuranceProvider",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceOrgUnitInScope"),
				type: EdmType.String,
				property: "OrgUnitsAudited",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceOrgUnitReported"),
				type: EdmType.String,
				property: "OrgUnitsReported",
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
				label: i18Model.getText("assuranceDueDate"),
				type: EdmType.String,
				property: "DueDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assurancePurpose"),
				type: EdmType.String,
				property: "Description",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceExecutiveSummary"),
				type: EdmType.String,
				property: "ExecutiveSummary",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceTag"),
				type: EdmType.String,
				property: "Grouping",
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
			return aCols;
		},

		createColumnConfigOther: function(oEvent) {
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
				label: i18Model.getText("assuranceOwner"),
				type: EdmType.String,
				property: "AssuranceOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceResponsible"),
				type: EdmType.String,
				property: "AssuranceResponsible",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceContributor"),
				type: EdmType.String,
				property: "AssuranceContributors",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceActivityRating"),
				type: EdmType.String,
				property: "ActivityRating",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceStatus"),
				type: EdmType.String,
				property: "ActivityStatus",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceType"),
				type: EdmType.String,
				property: "Type",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalStrategicPillars"),
				type: EdmType.String,
				property: "StrategicPillar",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceLearning"),
				type: EdmType.String,
				property: "Learning",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCAILearning"),
				type: EdmType.String,
				property: "COALearning",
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
				label: i18Model.getText("assurancePlantFilterTitle"),
				type: EdmType.String,
				property: "Txtmd",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceCompany"),
				type: EdmType.String,
				property: "Company",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceExternalAssuranceProvider"),
				type: EdmType.String,
				property: "ExtAssuranceProvider",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceAssuranceProvider"),
				type: EdmType.String,
				property: "AssuranceProvider",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceOrgUnitInScope"),
				type: EdmType.String,
				property: "OrgUnitsAudited",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceOrgUnitReported"),
				type: EdmType.String,
				property: "OrgUnitsReported",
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
				label: i18Model.getText("assuranceDueDate"),
				type: EdmType.String,
				property: "DueDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assurancePurpose"),
				type: EdmType.String,
				property: "Description",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceExecutiveSummary"),
				type: EdmType.String,
				property: "ExecutiveSummary",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("assuranceTag"),
				type: EdmType.String,
				property: "Grouping",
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
				label: i18Model.getText("riskRelatedRisksTitleText"),
				type: EdmType.String,
				property: "ExportRisk",
				width: 20
			});
			return aCols;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},

		_formatterProcessAreas: function(aProcessAreas) {
			return this._formatter.multipleObjects(this.getModel(), "ProcessArea", aProcessAreas);
		},

		_formatterProcessAreasShort: function(aProcessAreas) {
			return this._formatter.multipleObjects(this.getModel(), "ShortName", aProcessAreas);
		},

		_formatterFunctionAreas: function(aFunctionAreas) {
			return this._formatter.multipleObjects(this.getModel(), "FunctionArea", aFunctionAreas);
		},

		_formatterFunctionAreasShort: function(aFunctionAreas) {
			return this._formatter.multipleObjects(this.getModel(), "ShortName", aFunctionAreas);
		},

		_formatterRiskCategories: function(aRiskCategories) {
			return this._formatter.multipleObjects(this.getModel(), "RiskCategory", aRiskCategories);
		},
		_formatterPlantId: function(aPlantId) {
			return this._formatter.multipleObjects(this.getModel(), "Plant", aPlantId);
		},
		_formatPlantDescription: function(aPlantId) {
			return this._formatter.multipleObjects(this.getModel(), "Txtmd", aPlantId);
		},
		_formatterExternalAssuranceProviders: function(aExternalAssuranceProviders) {
			return this._formatter.multipleObjects(this.getModel(), "ExtAssuranceProvider", aExternalAssuranceProviders);
		},

		_formatterRiskCategoriesShort: function(aRiskCategories) {
			return this._formatter.multipleObjects(this.getModel(), "ShortName", aRiskCategories);
		},

		_formatterOrgUnits: function(aOrgUnits) {
			return this._formatter.multipleObjects(this.getModel(), "OrgNameShort", aOrgUnits);
		},

		_formatterUrlForActivity: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActivityInMISSolution(sID, sMISSolutionID, sPeriodID);
		},

	});
});