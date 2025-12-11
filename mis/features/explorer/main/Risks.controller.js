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

		return BaseAdminController.extend("mis.features.explorer.main.Risks", {

			_formatter: formatter,

			onInit: function() {
				BaseAdminController.prototype.onInit.apply(this);
				this._oTable = this.byId("risksTable");
				this.sDataPath = "/RiskSet";
				this._oViewModel.setProperty("/exploreEditable", false);
				this.byId("multiHeaderImpact").setHeaderSpan([2, 1]);
				this.byId("multiHeaderImpactTotal").setHeaderSpan([2, 1]);
				this.byId("multiHeaderProbability").setHeaderSpan([2, 1]);
				this.byId("multiHeaderRiskFigure").setHeaderSpan([2, 1]);
				this.byId("multiHeaderRiskFigureTotal").setHeaderSpan([2, 1]);


				this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_RISKS, this.onNavigatedTo, this);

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
				if (oMISSolID === constants.MIS_SOLUTIONS.PR) {
					this.getView().getModel("viewModel").setProperty("/bA2Aonly", false);
					this.oFilterBar.getItem("PerspectiveA2A").setVisible(false);
					this.oFilterBar.getItem("StrategicPillar").setVisible(false);
				} else {
					this.getView().getModel("viewModel").setProperty("/bA2Aonly", true);
					this.oFilterBar.getItem("PerspectiveA2A").setVisible(true);
					this.oFilterBar.getItem("StrategicPillar").setVisible(true);
				}


				return {
					path: this.sDataPath,
					parameters: {
						expand: "AccessCount,RiskManagers,RiskOwner,RiskFactorTypes,RelatedActivities/ObjLinkToActivity",
						columnConfig: this.createColumnConfig(),
						columnConfigOther: this.createColumnConfigOther(),
						viewName: this.getView().sViewName,
						source: "Explore"
					}
				};
			},

			onSolutionChanged: function(oEvent) {
				this._sMISSolutionID = oEvent.getSource().getSelectedItem().getKey();
				this._resetSelectedOrgUnit();
				if (this._sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
					this.getView().getModel("viewModel").setProperty("/bA2Aonly", false);
					this.oFilterBar.getItem("PerspectiveA2A").setVisible(false);
					this.oFilterBar.getItem("RiskManagers").setVisible(false);
					this.oFilterBar.getItem("RiskOwner").setVisible(false);
					this.oFilterBar.getItem("RiskFactorTypeID").setVisible(false);
					this.oFilterBar.getItem("StrategicPillar").setVisible(false);
				} else {
					this.getView().getModel("viewModel").setProperty("/bA2Aonly", true);
					this.oFilterBar.getItem("PerspectiveA2A").setVisible(true);
					this.oFilterBar.getItem("RiskManagers").setVisible(true);
					this.oFilterBar.getItem("RiskOwner").setVisible(true);
					this.oFilterBar.getItem("RiskFactorTypeID").setVisible(true);
					this.oFilterBar.getItem("StrategicPillar").setVisible(true);
				}
			},

			onSearch: function(oEvent) {
				if (this._missingOrgIDFilter()) {
					return;
				}
				if (this._oViewModel.getProperty("/sSelectedPeriod") === '' &&
					!this.oFilterBar.isFilteredBy("StartDate") && !this.oFilterBar.isFilteredBy("EndDate")) {
					return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandStartDateRangeMessageToast"));
				}

				//switch back to display mode when starting search
				this._oTable.setEditMode(false, true);

				let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
					filters: this.createFilters()
				});

				this.getView().getModel("periodsModel").setProperty("/bInactive", this.oFilterBar.getFilterValue(
					"Inactive"));

				this._oTable.bindRows(mBindingInfo, true);

				this._oTable.setNoData("No Data");
			},

			onOpenRisk: function(oEvent) {
				let mData = oEvent.getSource().getBindingContext().getProperty("");
				let oOnDialogClosed = this.getOwnerComponent().getTextObjectDialogHelper().showRisk(mData.MISSolutionID,
					mData.ID, mData.PeriodID);
				oEvent.preventDefault();

				this._refreshTextObjectsByID(oOnDialogClosed, mData.ID);
			},

			onCreateNewRisk: function(oEvent) {
				let sPeriodId = constants.PERIODS.CURRENT_ID;
				this._selectOrgUnit([constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR], constants.ORGUNIT_AUTH_FIELDS
					.AUTH_EDIT_RISKS).then(
					function(mSelectedOrgUnit) {
						let sOrgUnitId = mSelectedOrgUnit.OrgID;
						let oComponent = this.getOwnerComponent();
						let sMISSolutionID = mSelectedOrgUnit.MISSolutionID;
						if (oComponent.isMeetingActive()) {
							// In place:
							this.getRouter().navToNewRisk(sMISSolutionID, sPeriodId, sOrgUnitId);
						} else {
							// In dialog:
							oComponent.getTextObjectDialogHelper().createRisk(sMISSolutionID, sOrgUnitId, sPeriodId);
						}
					}.bind(this));
			},

			createColumnConfig: function(oEvent) {
				let aCols = [];
				const EdmType = exportLibrary.EdmType;
				let i18Model = this.getView().getModel("i18n").getResourceBundle();

				/* 1. Define columns to the excel export */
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
					label: i18Model.getText("generalRiskCategory"),
					type: EdmType.String,
					property: "RiskCategory",
					width: 20
				});
				if (this._oViewModel.getProperty("/bA2Aonly")) {
					aCols.push({
						label: i18Model.getText("generalRiskOwner"),
						type: EdmType.String,
						property: "RiskOwner",
						width: 20
					});
					aCols.push({
						label: i18Model.getText("generalRiskManager"),
						type: EdmType.String,
						property: "RiskManagers",
						width: 20
					});
				}
				aCols.push({
					label: i18Model.getText("generalTrend"),
					type: EdmType.String,
					property: "Trend",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalStatus"),
					type: EdmType.String,
					property: "StatusText",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskTypeExcelTitle"),
					type: EdmType.String,
					property: "RiskTypeName",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("generalReferenceValueDescription"),
					type: EdmType.String,
					property: "ReferenceValue",
					width: 20
				});
				if (this._oViewModel.getProperty("/bA2Aonly")) {
					aCols.push({
						label: i18Model.getText("generalRiskFactors"),
						type: EdmType.String,
						property: "RiskFactorTypes",
						width: 25
					});
				}
				aCols.push({
					label: i18Model.getText("generalRiskFactorsDescription"),
					type: EdmType.String,
					property: "RiskFactors",
					width: 25
				});
				aCols.push({
					label: i18Model.getText("generalImpactDescription"),
					type: EdmType.String,
					property: "ImpactDescription",
					width: 45
				});
				aCols.push({
					label: i18Model.getText("riskImpactUpsideImpactFullShare"),
					type: EdmType.String,
					property: "UpsideImpactTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactDownsideImpactFullShare"),
					type: EdmType.String,
					property: "DownsideImpactTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyFullShare"),
					type: EdmType.String,
					property: "Currency",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactUpsideImpactEquinorShare"),
					type: EdmType.String,
					property: "UpsideImpact",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactDownsideImpactEquinorShare"),
					type: EdmType.String,
					property: "DownsideImpact",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyEquinorShare"),
					type: EdmType.String,
					property: "USDText",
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
					label: i18Model.getText("riskFigureUpsideViewSettingsItemLabelFullShare"),
					type: EdmType.String,
					property: "UpsideFigureTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskFigureDownsideViewSettingsItemLabelFullShare"),
					type: EdmType.String,
					property: "DownsideFigureTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyFullShare"),
					type: EdmType.String,
					property: "Currency",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskFigureUpsideViewSettingsItemLabelEquinorShare"),
					type: EdmType.String,
					property: "UpsideFigure",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskFigureDownsideViewSettingsItemLabelEquinorShare"),
					type: EdmType.String,
					property: "DownsideFigure",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyEquinorShare"),
					type: EdmType.String,
					property: "USDText",
					width: 20
				});
				if (this.getView().getModel("viewModel").getProperty("/bA2Aonly")) {
					aCols.push({
						label: i18Model.getText("generalActionResponse"),
						type: EdmType.String,
						property: "Effectiveness/EffectivenessRaa",
						width: 20
					});
					aCols.push({
						label: i18Model.getText("generalAssuranceResponse"),
						type: EdmType.String,
						property: "Effectiveness/EffectivenessAa",
						width: 20
					});
				}
				aCols.push({
					label: i18Model.getText("riskBackgroundKnowledgeLabelTooltip"),
					type: EdmType.String,
					property: "BackgroundKnowledge",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalReputationImpact"),
					type: EdmType.String,
					property: "ReputationalEffect",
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
				if (this.getView().getModel("viewModel").getProperty("/bA2Aonly")) {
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
				}
				aCols.push({
					label: i18Model.getText("generalTag"),
					type: EdmType.String,
					property: "Grouping",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskSafetyMarkerLabelText"),
					type: EdmType.String,
					property: "MarkerName",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalDescription"),
					type: EdmType.String,
					property: "Description",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("riskMainContLabelText"),
					type: EdmType.String,
					property: "MainContributors",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("riskProbDescrLabelText"),
					type: EdmType.String,
					property: "ProbabilityDescription",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("generalInternalInformation"),
					type: EdmType.String,
					property: "InternalInformation",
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

			createColumnConfigOther: function(oEvent) {
				let aCols = [];
				const EdmType = exportLibrary.EdmType;
				let i18Model = this.getView().getModel("i18n").getResourceBundle();

				/* 1. Define columns to the excel export */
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
					label: i18Model.getText("generalRiskCategory"),
					type: EdmType.String,
					property: "RiskCategory",
					width: 20
				});
				if (this._oViewModel.getProperty("/bA2Aonly")) {
					aCols.push({
						label: i18Model.getText("generalRiskOwner"),
						type: EdmType.String,
						property: "RiskOwner",
						width: 20
					});
					aCols.push({
						label: i18Model.getText("generalRiskManager"),
						type: EdmType.String,
						property: "RiskManagers",
						width: 20
					});
				}
				aCols.push({
					label: i18Model.getText("generalTrend"),
					type: EdmType.String,
					property: "Trend",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalStatus"),
					type: EdmType.String,
					property: "StatusText",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskTypeExcelTitle"),
					type: EdmType.String,
					property: "RiskTypeName",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("generalReferenceValueDescription"),
					type: EdmType.String,
					property: "ReferenceValue",
					width: 20
				});
				if (this._oViewModel.getProperty("/bA2Aonly")) {
					aCols.push({
						label: i18Model.getText("generalRiskFactors"),
						type: EdmType.String,
						property: "RiskFactorTypes",
						width: 25
					});
				}
				aCols.push({
					label: i18Model.getText("generalRiskFactorsDescription"),
					type: EdmType.String,
					property: "RiskFactors",
					width: 25
				});
				aCols.push({
					label: i18Model.getText("generalImpactDescription"),
					type: EdmType.String,
					property: "ImpactDescription",
					width: 45
				});
				aCols.push({
					label: i18Model.getText("riskImpactUpsideImpactFullShare"),
					type: EdmType.String,
					property: "UpsideImpactTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactDownsideImpactFullShare"),
					type: EdmType.String,
					property: "DownsideImpactTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyFullShare"),
					type: EdmType.String,
					property: "Currency",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactUpsideImpactEquinorShare"),
					type: EdmType.String,
					property: "UpsideImpact",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskImpactDownsideImpactEquinorShare"),
					type: EdmType.String,
					property: "DownsideImpact",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyEquinorShare"),
					type: EdmType.String,
					property: "USDText",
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
					label: i18Model.getText("riskFigureUpsideViewSettingsItemLabelFullShare"),
					type: EdmType.String,
					property: "UpsideFigureTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskFigureDownsideViewSettingsItemLabelFullShare"),
					type: EdmType.String,
					property: "DownsideFigureTotal",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyFullShare"),
					type: EdmType.String,
					property: "Currency",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskFigureUpsideViewSettingsItemLabelEquinorShare"),
					type: EdmType.String,
					property: "UpsideFigure",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskFigureDownsideViewSettingsItemLabelEquinorShare"),
					type: EdmType.String,
					property: "DownsideFigure",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalCurrencyEquinorShare"),
					type: EdmType.String,
					property: "USDText",
					width: 20
				});
				if (this.getView().getModel("viewModel").getProperty("/bA2Aonly")) {
					aCols.push({
						label: i18Model.getText("generalActionResponse"),
						type: EdmType.String,
						property: "Effectiveness/EffectivenessRaa",
						width: 20
					});
					aCols.push({
						label: i18Model.getText("generalAssuranceResponse"),
						type: EdmType.String,
						property: "Effectiveness/EffectivenessAa",
						width: 20
					});
				}
				aCols.push({
					label: i18Model.getText("riskBackgroundKnowledgeLabelTooltip"),
					type: EdmType.String,
					property: "BackgroundKnowledge",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalReputationImpact"),
					type: EdmType.String,
					property: "ReputationalEffect",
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
				if (this.getView().getModel("viewModel").getProperty("/bA2Aonly")) {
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
				}
				aCols.push({
					label: i18Model.getText("generalTag"),
					type: EdmType.String,
					property: "Grouping",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("riskSafetyMarkerLabelText"),
					type: EdmType.String,
					property: "MarkerName",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalDescription"),
					type: EdmType.String,
					property: "Description",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("riskMainContLabelText"),
					type: EdmType.String,
					property: "MainContributors",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("riskProbDescrLabelText"),
					type: EdmType.String,
					property: "ProbabilityDescription",
					width: 20
				});

				aCols.push({
					label: i18Model.getText("generalInternalInformation"),
					type: EdmType.String,
					property: "InternalInformation",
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

				aCols.push({
					label: i18Model.getText("assuranceRelatedActivities"),
					type: EdmType.String,
					property: "ExportActivity",
					width: 20
				});
				return aCols;
			},


			_formatterUrlForRisk: function(sID, sMISSolutionID, sPeriodID) {
				return this.getRouter().urlForRiskInMISSolution(sID, sMISSolutionID, sPeriodID);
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

			_formatRiskFactorTypes: function(aRiskFactorType) {
				return this._formatter.riskFactorTypeToText(this.getModel(), aRiskFactorType);
			},

			setEffectivenessIconColor: function(sEffectivenessID) {
				let color = "";
				switch (sEffectivenessID) {
					case "1":
						color = "#4BB87C";
						break;
					case "2":
						color = "#F6DD63";
						break;
					case "3":
						color = "#F79646";
						break;
					case "4":
						color = "#FF1C00";
						break;
				}

				return color || "#f0f8ff";
			}


		});
	});