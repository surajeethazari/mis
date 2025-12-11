sap.ui.define([
		"mis/common/controller/BaseAdminController",
		"mis/common/textObject/formatter",
		"sap/m/MessageToast",
		"mis/common/routing/MISRouter",
		"mis/common/util/MISDevice",
		"mis/common/constants/constants",
		"sap/ui/export/library",
		"mis/common/types/RiskNumber", // Needed for binding in XML,
		"mis/common/table/TableLinkUtil",
		"sap/m/Token",
		"mis/common/controls/textobject/valuehelps/ValueHelpTreeDialog"
	],
	function(
		BaseAdminController, formatter, MessageToast, MISRouter, MISDevice, constants, exportLibrary, RiskNumber, TableLinkUtil, Token, ValueHelpTreeDialog
	) {
		"use strict";

		return BaseAdminController.extend("mis.features.explorer.main.TaskRisks", {

			_formatter: formatter,

			onInit: function() {
				BaseAdminController.prototype.onInit.apply(this);
				this._oTable = this.byId("taskrisksTable");
				this.sDataPath = "/RiskTrmSet";
				this._oViewModel.setProperty("/exploreEditable", false);
				this.byId("multiHeaderImpact").setHeaderSpan([2, 1]);
				this.byId("multiHeaderProbability").setHeaderSpan([2, 1]);


				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_TASKRISKS, this.onNavigatedTo, this);

				MISDevice.showNotOptimizedErrorOnMobile();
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
			onValRangeChange: function(oEvent) {
				this.byId("idVStartRange").getControl().setValue("");
				BaseAdminController.prototype.onDateRangeChanged.call(this, oEvent);
			},

			onValueHelpMultipleOrgUnits: function(oEvent) {
				let sValRange = this.byId("filterBar").getItemControl("ValRange").getValue();
				let sStartRange = this.byId("filterBar").getItemControl("StartRange").getValue();
				let sPeriod = this.byId("filterBar").getItemControl("PeriodPlusEmpty").getSelectedKey();
				if (sValRange === "" && sStartRange === "" && sPeriod === "") {
					return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandStartDateRangeMessageToast"));
				}
				this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
			},

			onValueHelpRiskFactorType: async function(oEvent) {
				const oSource = oEvent.getSource();
				const oDialog = new ValueHelpTreeDialog();
				this.getView().addDependent(oDialog);

				try {
					const aEntities = await oDialog.show({
						title: "{i18n>generalRiskFactorVHDialogTitle}",

						label1: "{i18n>RiskFactor}",
						text1: "{FactorType}",

						tokens: oSource.getTokens(),
						keyName: "FactorTypeID",
						textName: "FactorType",
						useGroupMode: true,
						groupProperty: "FactorType",
						enableSelectAll: false,

						rowBinding: {
							path: "/RiskFactorTypeVHSet",
							parameters: {
								numberOfExpandedLevels: 1,
								treeAnnotationProperties: {
									hierarchyLevelFor: "Level",
									hierarchyParentNodeFor: "ParentID",
									hierarchyNodeFor: "FactorTypeID",
									hierarchyDrillStateFor: "DrillState"
								}
							}
						}
					});

					// OK pressed
					oSource.destroyTokens();
					aEntities.map(mEntity => {
						const oToken = new Token({
							key: mEntity["FactorTypeID"],
							text: mEntity["FactorType"]
						});
						oToken.data("entity", mEntity);
						oSource.addToken(oToken);
					});
				} catch (ex) {
					// Cancel pressed, ignore
				}

				oDialog.destroy();
			},

			getDefaultBindingInfo: function(sSelectedPeriod) {

				let oMISSolID = this.oFilterBar.getFilterValue("MISSolutionID");
				this.getView().getModel("viewModel").setProperty("/bA2Aonly", true);
				return {
					path: this.sDataPath,
					parameters: {
						expand: "AccessCount,RiskManagers,RiskOwner,RiskFactorTypes",
						columnConfig: this.createColumnConfig(),
						viewName: this.getView().sViewName,
						source: "Explore"
					}
				};
			},

			onSearch: function(oEvent) {
				if (this._missingOrgIDFilter()) {
					return;
				}
				if (this._oViewModel.getProperty("/sSelectedPeriod") === '' &&
					!this.oFilterBar.isFilteredBy("StartDate") && !this.oFilterBar.isFilteredBy("EndDate")) {
					return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandStartDateRangeMessageToast"));
				}

				let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
					filters: this.createFilters()
				});

				this.getView().getModel("periodsModel").setProperty("/bInactive", this.oFilterBar.getFilterValue(
					"Inactive"));

				this._oTable.bindRows(mBindingInfo, true);

				this._oTable.setNoData("No Data");
			},

			onOpenTaskRisk: function(oEvent) {
				let mData = oEvent.getSource().getBindingContext().getProperty("");
				let oOnDialogClosed = this.getOwnerComponent().getTextObjectDialogHelper().showTaskRisk(mData.MISSolutionID,
					mData.ID, mData.PeriodID);
				oEvent.preventDefault();

				this._refreshTextObjectsByID(oOnDialogClosed, mData.ID);
			},

			onCreateNewTask: function(oEvent) {
				let sPeriodId = constants.PERIODS.CURRENT_ID;
				this._selectOrgUnit([constants.MIS_SOLUTIONS.A2A], constants.ORGUNIT_AUTH_FIELDS
					.AUTH_EDIT_TASKRISKS).then(
					function(mSelectedOrgUnit) {
						let sOrgUnitId = mSelectedOrgUnit.OrgID;
						let oComponent = this.getOwnerComponent();
						let sMISSolutionID = mSelectedOrgUnit.MISSolutionID;
						if (oComponent.isMeetingActive()) {
							// In place:
							this.getRouter().navToNewTaskRisk(sMISSolutionID, sPeriodId, sOrgUnitId);
						} else {
							// In dialog:
							oComponent.getTextObjectDialogHelper().createTaskRisk(sMISSolutionID, sOrgUnitId, sPeriodId);
						}
					}.bind(this));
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
					property: "OrgNameShort",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("generalOrganizationalUnit"),
					type: EdmType.String,
					property: "exportOrganizationalUnit",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalRiskId"),
					type: EdmType.String,
					property: "RiskID",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalNotifications"),
					type: EdmType.String,
					property: "NotificationProperties",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalTitle"),
					type: EdmType.String,
					property: ["exportSubject", "Subject"],
					template: "{0} {1}",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("trmColumnTrimIdLabel"),
					type: EdmType.String,
					property: "RiskTrmID",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalDescription"),
					type: EdmType.String,
					property: "Description",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("trmRiskOwner"),
					type: EdmType.String,
					property: "RiskOwner",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("trmRiskManager"),
					type: EdmType.String,
					property: "TaskRiskManagers",
					width: 45
				});
				aCols.push({
					label: i18Model.getText("generalTrend"),
					type: EdmType.String,
					property: "Trend",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalStatus"),
					type: EdmType.String,
					property: "Status",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalTaskDelivery"),
					type: EdmType.String,
					property: "Delivery",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalRiskFactors"),
					type: EdmType.String,
					property: "RiskFactorTypes",
					width: 25
				});
				aCols.push({
					label: i18Model.getText("generalRiskFactorsDescription"),
					type: EdmType.String,
					property: "RiskFactors",
					width: 25
				});
				aCols.push({
					label: i18Model.getText("riskMainContLabelText"),
					type: EdmType.String,
					property: "MainContributors",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("generalImpactDescription"),
					type: EdmType.String,
					property: "ImpactDescription",
					width: 45
				});

				aCols.push({
					label: i18Model.getText("riskImpactUpsideViewSettingsItemLabel"),
					type: EdmType.String,
					property: "UpsideImpact",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactDownsideViewSettingsItemLabel"),
					type: EdmType.String,
					property: "DownsideImpact",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskProbDescrLabelText"),
					type: EdmType.String,
					property: "ProbabilityDescription",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskProbabilityUpsideViewSettingsItemLabel"),
					type: EdmType.String,
					property: "UpsideProbability",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskProbabilityDownsideViewSettingsItemLabel"),
					type: EdmType.String,
					property: "DownsideProbability",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskBackgroundKnowledgeLabelTooltip"),
					type: EdmType.String,
					property: "BackgroundKnowledge",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalPerspective"),
					type: EdmType.String,
					property: "Perspective",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalStrategicPillars"),
					type: EdmType.String,
					property: "StrategicPillar",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalStartDate"),
					type: EdmType.String,
					property: "StartDate",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalEndDate"),
					type: EdmType.String,
					property: "EndDate",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalTag"),
					type: EdmType.String,
					property: "Grouping",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalComments"),
					type: EdmType.String,
					property: "Comments",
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
					property: "ChangeProperties/RestrictionOnlyTitleDisplay",
					valueMap: {
						"true": "Yes",
						"false": "No"
					},
					width: 20
				});
				return aCols;
			},

			_formatterUrlForRiskTrm: function(sID, sMISSolutionID, sPeriodID) {
				return this.getRouter().urlForRiskTrmInMISSolution(sID, sMISSolutionID, sPeriodID);
			},

			_formatRiskManagers: function(aPerson) {
				return this._formatter.multiplePeople(this.getModel(), aPerson);
			},

			_formatRiskManagersTooltip: function(aPerson) {
				if (Array.isArray(aPerson)) {
					return this._formatter.multiplePeople(this.getModel(), aPerson);
				} else {
					return this.getView().getModel("i18n").getResourceBundle().getText("generalRiskManager");
				}
			},
			_formatterTRMImpact: function(sValue) {
				if (sValue && sValue != "") {
					return ["", "Low", "Medium", "High"][parseInt(sValue)];
				}
			},

			_formatterTRMDownImpact: function(sValue) {
				if (sValue) {
					return ["", "Very Low", "Low", "Medium", "High", "Very High"][parseInt(sValue)];
				}
			},

			_formatRiskFactorTypes: function(aRiskFactorType) {
				return this._formatter.riskFactorTypeToText(this.getModel(), aRiskFactorType);
			}

		});
	});