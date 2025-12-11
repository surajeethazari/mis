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
	"mis/common/util/export/AssuranceActionExcelExport",
	"sap/ui/model/type/Date",
	"sap/ui/model/type/DateTime",
	"sap/m/MessageToast"
], function(
	BaseAdminController, ValueHelps, formatter,
	TableUtil, constants, MISRouter, MISDevice, relatedActivityFormatter,
	ValueHelpTreeDialog,
	Token, AssuranceActionExcelExport, DateType, DateTimeType, MessageToast
) {
	"use strict";

	return BaseAdminController.extend("mis.features.explorer.main.AssuranceActions", {

		_formatter: formatter,


		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._oTable = this.byId("assuranceActionsTable");
			this.sDataPath = "/ActionSet";
			this._oViewModel.setProperty("/exploreEditable", false);
			this.getRouter().attachEvent(
				MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_ASSURANCEACTIONS, this.onNavigatedTo, this
			);

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		onAfterRendering: function() {
			this.oFilterBar.getItem("Sharing").setVisible(this.oFilterBar.getItemControl("OrgUnitOnly").getState());
		},

		onPeriodFilterChanged: function(oEvent) {
			BaseAdminController.prototype.onPeriodFilterChanged.call(this, oEvent);
			if (oEvent.getParameter("selectedItem").getKey() === "") {
				this.byId("idVStartRange").getControl().setValue("");
			}
		},

		onStartRangeChange: function() {
			this.byId("idValRange").getControl().setValue("");
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},
		onValRangeChange: function() {
			this.byId("idVStartRange").getControl().setValue("");
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		getDefaultBindingInfo: function() {
			return {
				path: this.sDataPath,
				parameters: {
					expand: "PersonResponsibles,RelatedFindings,AccessCount,RelatedFindings/ObjLinkToFinding,RelatedFindings/ObjLinkToFinding/PersonResponsibles," +
						"RelatedFindings/ObjLinkToFinding/RelatedPlantID," +
						"RelatedFindings/ObjLinkToFinding/ProcessAreas,RelatedFindings/ObjLinkToFinding/RiskCategories," +
						"RelatedFindings/ObjLinkToFinding/RelatedActivities,RelatedFindings/ObjLinkToFinding/PerformanceStandard," +
						"RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity," +
						"RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/OrgUnits," +
						"RelatedFindings/ObjLinkToFinding/RelatedActivities/ObjLinkToActivity/OrgUnitsReported"
				}
			};
		},

		onValueHelpOrgUnitInAction: function(oEvent) {
			let sValRange = this.byId("filterBar").getItemControl("ValRange").getValue();
			let sStartRange = this.byId("filterBar").getItemControl("StartRange").getValue();
			let sPeriod = this.byId("filterBar").getItemControl("PeriodPlusEmpty").getSelectedKey();
			if (sValRange === "" && sStartRange === "" && sPeriod === "") {
				return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandStartDateRangeMessageToast"));
			}
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},

		onOrgUnitOnlyFilterChanged: function(oEvent) {
			let bSharingVisible = oEvent.getParameter("state");
			oEvent.getSource().setState(oEvent.getParameter("state"));
			this.oFilterBar.getItem("Sharing").setVisible(bSharingVisible);
			let oMultiComboBox = this.oFilterBar.getItemControl("Sharing");
			if (!oMultiComboBox) {
				return;
			}
			if (oMultiComboBox.getMetadata().getName() === "sap.m.MultiComboBox") {
				oMultiComboBox.removeAllSelectedItems();
			}
		},

		onOrgUnitFilterPressed: function(oEvent) {
			const bThisUnitOnly = oEvent.getParameter("pressed");
			let sTabKey = this._oViewModel.getProperty("/sSelectedTabKey");
			let sSubTabKey = this._oViewModel.getProperty("/sSelectedSubTabKey");
			this.getRouter().navToA2ATab({
				sTabKey: sTabKey,
				sSubTab: sSubTabKey,
				orgUnitOnly: bThisUnitOnly
			});
		},


		onSearch: function(oEvent) {
			if (this._missingOrgIDFilter()) {
				return;
			}
			if (this._oViewModel.getProperty("/sSelectedPeriod") === '' &&
				!this.oFilterBar.isFilteredBy("StartDate") && !this.oFilterBar.isFilteredBy("EndDate")) {
				return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandStartDateRangeMessageToast"));
			}
			if (this._oTable.getBinding()) {
				this._oTable.getBinding().aApplicationFilters = [];
			}
			this.fetchAssuranceActionData(this._oTable, this);

			this._oTable.setNoData("No Data");
		},

		formatProperties: function(aOriginalRows) {
			var oODataJSONModel = new sap.ui.model.json.JSONModel();
			let aTableDatas = [];
			const oDateTypeShort = new DateType({
				UTC: true,
				style: "short"
			});

			const oDateTimeTypeShort = new DateTimeType({
				UTC: true,
				style: "short"
			});
			for (let i = 0; i < aOriginalRows.results.length; i++) {
				let aTableData = {},
					mAction = aOriginalRows.results[i],
					mFinding = mAction.ExpandedFinding,
					mActivity = mAction.ExpandedFindingActivity;

				let bAuthOnly = mAction.ChangeProperties.AuthOnlyTitleDisplay;

				//MISSOlution ID
				aTableData.MISSolutionID = mAction.MISSolutionID;
				//Period ID
				aTableData.PeriodID = mAction.PeriodID;
				//ACtion ID
				aTableData.ID = mAction.ID;
				//ACTION CELLS

				// Org. Structure
				aTableData.SharedOrgNameShort = mAction.SharedOrgNameShort;
				//Org Name
				aTableData.OrgName = mAction.OrgName;
				// Organizational Unit
				aTableData.OrgNameShared = formatter.formatterOrgName(mAction.SharedOrgName, mAction.OrgName);
				//Org Name
				aTableData.SharedOrgName = mAction.SharedOrgName;
				//Notification Properties
				aTableData.NotificationProperties = mAction.NotificationProperties;
				//ChangeProperties
				aTableData.ChangeProperties = mAction.ChangeProperties;
				// Perspective
				aTableData.Perspective = mAction.Perspective;
				//Perspective Short
				aTableData.PerspectiveShort = mAction.PerspectiveShort;
				//Perspective ID
				aTableData.PerspectiveID = mAction.PerspectiveShortID;
				//Strategic Pillar
				aTableData.StrategicPillar = mAction.StrategicPillar;
				//Strategic Pillar Short
				aTableData.StrategicPillarShort = mAction.StrategicPillarShort;
				//Strategic Pillar ID
				aTableData.StrategicPillarID = mAction.StrategicPillarID;
				// Title
				aTableData.Subject = mAction.Subject;
				// Responsible
				aTableData.PersonResponsible = bAuthOnly ? "" : mAction.PersonResponsibles.results.map(mObject => mObject.FullName).join(", ");
				// Due Date
				aTableData.DueDate = bAuthOnly ? "" : mAction.DueDate;
				// Due Date Display
				aTableData.DueDateDisplay = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.DueDate, "string");
				// Initial Due Date
				aTableData.InitialDueDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.InitialDueDate, "string");
				// Initial Due Date Display
				aTableData.InitialDueDateDisplay = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.InitialDueDate, "string");
				// Start Date
				aTableData.StartDate = bAuthOnly ? "" : mAction.StartDate;
				// Start Date Display
				aTableData.StartDateDisplay = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.StartDate, "string");
				// End Date
				aTableData.EndDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.EndDate, "string");
				// Completion
				aTableData.CompletionRate = bAuthOnly ? "" : formatter.completionRate(mAction.CompletionRate) + "%";
				// Outcome
				aTableData.Outcome = bAuthOnly ? "" : mAction.Outcome;
				// Outcome Color
				aTableData.OutcomeColor = bAuthOnly ? "" : mAction.OutcomeColor;
				// Outcome Icon
				aTableData.OutcomeIcon = bAuthOnly ? "" : mAction.OutcomeIcon;
				// Priority
				aTableData.Priority = bAuthOnly ? "" : mAction.Priority;
				// Tag
				aTableData.Grouping = bAuthOnly ? "" : mAction.Grouping;
				// Status
				aTableData.Status = bAuthOnly ? "" : mAction.Status;
				// Security Classification
				aTableData.SecurityClassification = bAuthOnly ? "" : mAction.SecurityClassification;
				//SecurityClassificationID
				aTableData.SecurityClassificationID = bAuthOnly ? "" : mAction.SecurityClassificationID;


				//FINDING CELL

				// Finding GUID
				aTableData.findingID = bAuthOnly ? "" : mFinding.ID;
				// Finding Org. Structure
				aTableData.findingOrgNameShort = mFinding.SharedOrgNameShort;
				//Finding Org Unit
				aTableData.findingOrgUnit = mFinding.OrgName;
				// Finding Organizational Unit
				aTableData.findingOrgNameShared = formatter.formatterOrgName(mFinding.SharedOrgName, mFinding.OrgName);
				// Finding Title
				aTableData.findingExportTitle = formatter.formatterSharedTextObject(mFinding) + mFinding.Subject;
				// Finding Responsible
				aTableData.findingPersonResponsible = bAuthOnly ? "" : mFinding.PersonResponsibles;
				// Finding Classification
				aTableData.findingClassification = bAuthOnly ? "" : mFinding.SecurityClassification;
				// Finding Status
				aTableData.findingStatus = bAuthOnly ? "" : mFinding.Status;
				// Finding Process Area short
				aTableData.findingProcessAreaShort = bAuthOnly ? "" : mFinding.ProcessAreaShort;
				//Finding process area
				aTableData.findingProcessArea = bAuthOnly ? "" : mFinding.ProcessArea;
				// Finding Function Area short
				aTableData.findingFunctionAreaShort = bAuthOnly ? "" : mFinding.FunctionAreaShort;
				//Finding Function area
				aTableData.findingFunctionArea = bAuthOnly ? "" : mFinding.FunctionArea;
				// Finding Risk Category
				aTableData.findingRisksCategory = bAuthOnly ? "" : mFinding.RiskCategory;
				// Finding Risk Category short
				aTableData.findingRisksCategoryShort = bAuthOnly ? "" : mFinding.RiskCategoryShort;
				// Finding Performance Standard ID
				aTableData.findingPerformanceStandardID = bAuthOnly ? "" : mFinding.PerformanceStandardID;
				// Finding Performance Standard
				aTableData.findingPerformanceStandard = bAuthOnly ? "" : mFinding.PerformanceStandard;
				// Related plant id					
				aTableData.findingPlantID = bAuthOnly ? "" : mFinding.PlantID;
				// Related plant desciprtion					
				aTableData.findingPlantDesc = bAuthOnly ? "" : mFinding.Plant;


				//ACTIVITY CELL
				// Activity Org. Structure
				aTableData.activityOrgName = mActivity.OrgName;
				// Activity Title
				aTableData.activityExportTitle = formatter.formatterSharedTextObject(mActivity) + mActivity.Subject;
				// Activity Type
				aTableData.activityType = bAuthOnly ? "" : mActivity.TypeText;
				//Activity Rating
				aTableData.activityRating = bAuthOnly ? "" : mActivity.Rating;
				aTableData.activityRatingIcon = bAuthOnly ? "" : mActivity.Icon;
				aTableData.activityRatingColor = bAuthOnly ? "" : mActivity.Color;
				// Activity Notification Property
				aTableData.activityNotification = mActivity.NotificationProperties;

				aTableDatas.push(aTableData);
			}

			oODataJSONModel.setData(aTableDatas);
			return oODataJSONModel;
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

		onExcelExport: async function() {
			this._oTable.setBusy(true);
			let sOrigin = constants.ORIGIN_AREAS.MYAREA;
			await AssuranceActionExcelExport.exportToExcel(sOrigin, this.getView().getModel(), this._oTable.getBindingInfo("rows"), this._oTable.getModel()
				.getProperty(
					"/aFilters"));
			this._oTable.setBusy(false);
		},

		onOpenActions: function(oEvent) {
			const mData = oEvent.getSource().getBindingContext().getProperty("");
			let oThat = this;
			const oOnDialogClosed = this.getOwnerComponent().getTextObjectDialogHelper().showAction(
				mData.MISSolutionID, mData.ID, mData.PeriodID
			).then(function() {
				oThat.onSearch();
			});
			oEvent.preventDefault();

			//this._refreshTextObjectsByID(oOnDialogClosed, mData.ID);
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


		// /////////////////////////////////////////////////////////////////////////////
		// /// formatter
		// /////////////////////////////////////////////////////////////////////////////

		formatActivity: relatedActivityFormatter,

		_formatterUrlForActionFromAssurance: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID);
		},

	});
});