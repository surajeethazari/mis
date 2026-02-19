sap.ui.define([
	"sap/ui/core/Control",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/controls/utils/RequestUtil",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants",
	"sap/m/Button",
	"sap/m/DateRangeSelection",
	"mis/common/controls/ActionButton",
	"mis/common/dashboard/DashboardLinkUtil",
	"mis/features/dashboards/dynamicEngine/chartSettings/ActionLiveChartSettings",
	"mis/features/dashboards/dynamicEngine/chartSublevel/ActionLiveChartSublevel.controller",
	"mis/common/models/MISServiceHelper",
	"sap/base/util/uid",
	"mis/common/util/DashboardFilterHandler",
	"mis/common/util/DashboardTileSettings",
	"mis/common/controls/QuickEditViewSettingsDialog",
], function(
	Control, JSONModel, Filter, FilterOperator, RequestUtil,
	formatter, constants, Button, DateRangeSelection, ActionButton, DashboardLinkUtil, ChartSettings, ChartSublevel, MISServiceHelper, uid, DashboardFilterHandler,
	DashboardTileSettings, QuickEditViewSettingsDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let ActionLiveReport = Control.extend("mis.features.overview.Reports", {

		metadata: {
			properties: {
				refreshable: {
					type: "boolean",
					defaultValue: false
				},
				modelName: {
					type: "string",
					defaultValue: ""
				},
			},
			aggregations: {
				// Internal controls
				template: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {

				oRm.write("<div tabindex=\"6\"");
				oRm.writeControlData(oControl);
				oRm.addClass("misActionLiveReport");
				oRm.writeClasses();
				oRm.write(">");
				oRm.renderControl(oControl.getAggregation("template"));
				oRm.write("</div>");
			},
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ActionLiveReport.prototype.mRequestHandles = {};

	ActionLiveReport.prototype.init = function() {
		this.aGlobalFilterProps = ["Status", "Outcome", "CompletionRate", "Priority", "ChangedAt"];
		this.oAllTileProps = DashboardTileSettings.getTileSettingsForActionReport({
			oThat: this
		});
		this._formatter = formatter;
		this.setModel(new JSONModel({
			sActionsDueDateTileFilterTooltip: "",
			sActionStatusTileFilterTooltip: "",
			sActionOutcomeTileFilterTooltip: "",
			sActionCRTileFilterTooltip: "",
			sActionPriorityTileFilterTooltip: "",
			bRefreshable: false,
			bSubLevelBtnPressed: true,
			bGlobalFilterBtnPressed: false,
			bExcludeSharingBtnPressed: false,
			bShowOnlyAssuranceActions: false,
			aGlobalFilters: [],

			aActionsDueDateFilters: [],
			bActionsDueDateFilterApplied: "0",
			bActionsDueDateFilterIconChanged: "0",
			bActionsDueDateTileVisible: "1",

			aActionStatusFilters: [],
			bActionStatusFilterApplied: "0",
			bActionStatusFilterIconChanged: "0",
			bActionStatusTileVisible: "1",

			aActionOutcomeFilters: [],
			bActionOutcomeFilterApplied: "0",
			bActionOutcomeFilterIconChanged: "0",
			bActionOutcomeTileVisible: "1",

			aActionCRFilters: [],
			bActionCRFilterApplied: "0",
			bActionCRFilterIconChanged: "0",
			bActionCRTileVisible: "1",

			aActionPriorityFilters: [],
			bActionPriorityFilterApplied: "0",
			bActionPriorityFilterIconChanged: "0",
			bActionPriorityTileVisible: "1",

		}), "actionLiveReportsModel");
		this._loadMainTemplate();
	};

	ActionLiveReport.prototype.onAfterRendering = function() {
		if (this.getModel("periodsModel")) {
			this.getModel("periodsModel")._changeDisplayedPeriods(constants.TEXT_OBJECT_TYPES.LIVE_RISK_REPORT,
				this.getModel("periodsModel").getProperty("/sSelectedPeriod"));
		}
	};

	ActionLiveReport.prototype._refreshOverview = function(oEvent) {
		this._loadMainTemplate().then(function() {
			this.setRefreshable(false);
			this._loadGraphicalData();
		}.bind(this));
	};

	ActionLiveReport.prototype.onPressRefresh = function(oEvent) {
		this._refreshOverview();
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	ActionLiveReport.prototype.setVisible = function(bVisible) {
		this._bVisible = bVisible;
		return this.setProperty("visible", bVisible && this.getActive());
	};

	ActionLiveReport.prototype.setRefreshable = function(bRefreshable) {
		this._loadMainTemplate().then(function() {
			this.getModel("actionLiveReportsModel").setProperty("/bRefreshable", !!bRefreshable);
		}.bind(this));
		return this.setProperty("refreshable", bRefreshable, true);
	};

	ActionLiveReport.prototype.setPeriodID = function(sPeriodID) {
		this.sPeriodID = sPeriodID;
	};

	ActionLiveReport.prototype.setOrgUnitID = function(sOrgUnitID) {
		this.sOrgUnitID = sOrgUnitID;
	};

	ActionLiveReport.prototype.setView = function(oView) {
		this.oView = oView;
	};

	ActionLiveReport.prototype.setOwnerComponent = function(oOwnerComponent) {
		this.oOwnerComponent = oOwnerComponent;
	};

	ActionLiveReport.prototype.setRouter = function(oRouter) {
		this.oRouter = oRouter;
	};

	ActionLiveReport.prototype.getOrgUnitID = function() {
		return this.sOrgUnitID;
	};

	ActionLiveReport.prototype.getPeriodID = function() {
		return this.sPeriodID;
	};

	ActionLiveReport.prototype.getView = function() {
		return this.oView;
	};

	ActionLiveReport.prototype.getOwnerComponent = function() {
		return this.oOwnerComponent;
	};

	/** 
	 * Function used to form and return the URL required to load tile data
	 * @param {string} ChartType 
	 * @return {string} URL string to load tile data */
	ActionLiveReport.prototype.getTileDataURL = function(sChartType) {
		const sObjectType = constants.TEXT_OBJECT_TYPES.ACTION,
			sSolutionID = constants.ORIGIN_AREAS.A2A;
		let sURL = '';
		return sURL = "/A2ALiveReportSet(ObjectType='" + sObjectType + "',MISSolutionID='" + sSolutionID + "',PeriodID='" + this.sPeriodID + "',OrgID='" + this
			.getOrgUnitID() + "',ChartType='" + sChartType + "')";
	};


	/////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	ActionLiveReport.prototype.renderDialogContent = function(mParameters) {
		let oList = new sap.m.List();
		oList.bindItems("legendItems>/results", new sap.m.StandardListItem({
			type: "Active",
			title: "{legendItems>OrgShort}",
			tooltip: "{legendItems>OrgFullPath}",
			press: function(oEvent) {
				let oBindingContext = oEvent.getSource().getBindingContext("legendItems");
				sap.m.URLHelper.redirect("#/A2A/" + oBindingContext.getProperty("OrgID") + "/CURRENT?tab=Actions&subTab=ActionLiveReports", true);
			}.bind(this)
		}));
		oList.setModel(new JSONModel(mParameters.aData), "legendItems");
		let oContent;
		if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
			let oInnerControl;
			switch (mParameters.sTileId) {
				case "idActionsDueDateTile":
					oInnerControl = this._oActionsDueDateGraph.clone();
					break;
				case "idActionStatusTile":
					oInnerControl = this._oActionStatusGraph.clone();
					break;
				case "idActionOutcomeTile":
					oInnerControl = this._oActionOutcomeGraph.clone();
					break;
				case "idActionCRTile":
					oInnerControl = this._oActionCRGraph.clone();
					break;
				case "idActionPriorityTile":
					oInnerControl = this._oActionPriorityGraph.clone();
					break;

				default:
					break;
			}
			oInnerControl.setHeight("100%");
			oInnerControl.setWidth("100%");
			oContent = new sap.m.HBox({
				items: [
					new sap.m.HBox({
						width: "90%",
						items: [
							oInnerControl
						]
					}),
					new sap.m.VBox({
						width: "7%",
						alignItems: "Center",
						justifyContent: "Center",
						items: [
							new sap.m.VBox({
								alignItems: "End",
								justifyContent: "End",
								height: "4%",
								items: [
									new sap.m.Label({
										text: "Go to Org Unit",
										design: "Bold"
									})
								]
							}),
							new sap.m.VBox({
								height: "70%",
								items: [
									new sap.m.ScrollContainer({
										vertical: true,
										height: "100%",
										content: [
											oList
										]
									})
								]
							})

						]
					}).addStyleClass("misAssuraceLReportDialoglegendContainer"),
					new sap.m.VBox({
						width: "3%"
					})
				]
			}).addStyleClass("misLiveReportDialogWrapper");
		} else {
			oContent = new sap.m.VBox({
				height: "100%",
				justifyContent: "Center",
				alignItems: "Center",
				items: [
					new sap.m.Title({
						text: "No Data"
					})
				]
			});
		}

		return oContent;
	};

	ActionLiveReport.prototype._getHelperTextForHiddenSegments = function(oDialog) {
		const firstDiv = oDialog.getDomRef().getElementsByTagName("footer")[0].getElementsByTagName("div");
		const newNode = document.createElement("p");
		newNode.style.color = '#a3a4a6';
		newNode.style.fontSize = '16px';
		newNode.style.marginLeft = '10px';
		newNode.style.textShadow = 'none';
		newNode.style.fontWeight = 'bold';
		const textNode = document.createTextNode(this.getModel("i18n").getResourceBundle().getText("riskReportDialogHelpingText"));
		newNode.appendChild(textNode);
		firstDiv[0].prepend(newNode);
	};

	ActionLiveReport.prototype._openDialog = function(mParameters) {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oDialog = new sap.m.Dialog({
			customHeader: new sap.m.Bar({
				contentMiddle: [new sap.m.Title({
					text: mParameters.sTitle
				})],
				contentRight: [
					new sap.m.Button({
						tooltip: mParameters.sFilterString,
						icon: mParameters.bFilterIconChanged === "0" ? "sap-icon://filter" : "sap-icon://add-filter",
						press: function(oEvent) {
							this.onPressFilters(mParameters);
						}.bind(this)
					}).addStyleClass(mParameters.bFilterApplied === "1" ? "misTileFilterApplied misA2AChartDialogFilterButton" :
						"misChartViewExpandButton misA2AChartDialogFilterButton")
				]
			}),
			verticalScrolling: false,
			contentHeight: "80%",
			contentWidth: "95%",
			showHeader: true,
			title: mParameters.sTitle,
			horizontalScrolling: false,
			afterClose: function() {
				this._oDialog.destroy();
				this._oDialog = null;
			}.bind(this),
			buttons: [new ActionButton({
				text: oBundle.getText("generalGetLink"),
				tooltip: oBundle.getText("generalGetLink"),
				press: this.onPressTileGetLink.bind(this),
				icon: "sap-icon://chain-link",
			}), new Button({
				text: oBundle.getText("generalCloseButtonText"),
				visible: true,
				press: function(oEvent) {
					this._oDialog.close();
				}.bind(this)
			})]
		});
		this._oDialog.addStyleClass("misA2AChartDialog sapUiSizeCompact");
		this._oDialog.setModel(this.getModel("i18n"), "i18n");
		this.getView().getController()._oDialog = this._oDialog;
		return this._oDialog;
	};

	ActionLiveReport.prototype.onPressFilters = function(oEvent) {
		let oi18nModel = this.getModel("i18n");
		if (!this._oFilterDialog) {
			this._oFilterDialog = new QuickEditViewSettingsDialog({
				confirm: function(oEvent) {
					this.handleConfirmFilters(oEvent);
				}.bind(this)
			});
		}
		this._oFilterDialog.setModel(this.getModel("vh"), "vh");
		this._oFilterDialog.setModel(this.getModel("i18n"), "i18n");
		this._oFilterDialog.setModel(this.getModel("actionLiveReportsModel"), "viewModel");
		this._oFilterDialog.addStyleClass("sapUiSizeCompact");
		DashboardFilterHandler.setView(this.getView());
		let sIdPrefix = this.getId() + "--actionLiveReports--";
		let aFilterProp, sActiveFilterDialogType, aExistingFilters;
		let sActiveFilter = oEvent.sFilterButtonId ? sIdPrefix + oEvent.sFilterButtonId : oEvent.getSource().getId();
		switch (sActiveFilter) {
			case sIdPrefix + "idGlobalFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalOutcome"),
					sFilterKey: "Outcome",
					sBEPropertyKey: "OutcomeID",
					sModelName: "vh",
					sModelPath: "OutcomeVHSet",
					sFilterItemKeyProp: "OutcomeID",
					sFilterItemTextProp: "Outcome",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalCompletion"),
					sFilterKey: "CompletionRate",
					sBEPropertyKey: "CompletionRate",
					sModelName: "vh",
					sModelPath: "CompletionRateVHSet",
					sFilterItemKeyProp: "CompletionRateID",
					sFilterItemTextProp: "CompletionRate",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalPriority"),
					sFilterKey: "Priority",
					sBEPropertyKey: "PriorityID",
					sModelName: "vh",
					sModelPath: "PriorityVHSet",
					sFilterItemKeyProp: "PriorityID",
					sFilterItemTextProp: "Priority",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultiSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idGlobalFilter";
				aExistingFilters = this.getModel("actionLiveReportsModel").getProperty("/aGlobalFilters");
				break;
			case sIdPrefix + "idActionsDueDateFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalOutcome"),
					sFilterKey: "Outcome",
					sBEPropertyKey: "OutcomeID",
					sModelName: "vh",
					sModelPath: "OutcomeVHSet",
					sFilterItemKeyProp: "OutcomeID",
					sFilterItemTextProp: "Outcome",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalCompletion"),
					sFilterKey: "CompletionRate",
					sBEPropertyKey: "CompletionRate",
					sModelName: "vh",
					sModelPath: "CompletionRateVHSet",
					sFilterItemKeyProp: "CompletionRateID",
					sFilterItemTextProp: "CompletionRate",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalPriority"),
					sFilterKey: "Priority",
					sBEPropertyKey: "PriorityID",
					sModelName: "vh",
					sModelPath: "PriorityVHSet",
					sFilterItemKeyProp: "PriorityID",
					sFilterItemTextProp: "Priority",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultiSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idActionsDueDateFilter";
				aExistingFilters = this.getModel("actionLiveReportsModel").getProperty("/aActionsDueDateFilters");
				break;
			case sIdPrefix + "idActionStatusFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalOutcome"),
					sFilterKey: "Outcome",
					sBEPropertyKey: "OutcomeID",
					sModelName: "vh",
					sModelPath: "OutcomeVHSet",
					sFilterItemKeyProp: "OutcomeID",
					sFilterItemTextProp: "Outcome",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalCompletion"),
					sFilterKey: "CompletionRate",
					sBEPropertyKey: "CompletionRate",
					sModelName: "vh",
					sModelPath: "CompletionRateVHSet",
					sFilterItemKeyProp: "CompletionRateID",
					sFilterItemTextProp: "CompletionRate",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalPriority"),
					sFilterKey: "Priority",
					sBEPropertyKey: "PriorityID",
					sModelName: "vh",
					sModelPath: "PriorityVHSet",
					sFilterItemKeyProp: "PriorityID",
					sFilterItemTextProp: "Priority",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalDueDate"),
					sFilterKey: "DueDate",
					sBEPropertyKey: "DueDate",
					bMultiSelect: false
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultiSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idActionStatusFilter";
				aExistingFilters = this.getModel("actionLiveReportsModel").getProperty("/aActionStatusFilters");
				break;
			case sIdPrefix + "idActionOutcomeFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalOutcome"),
					sFilterKey: "Outcome",
					sBEPropertyKey: "OutcomeID",
					sModelName: "vh",
					sModelPath: "OutcomeVHSet",
					sFilterItemKeyProp: "OutcomeID",
					sFilterItemTextProp: "Outcome",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalCompletion"),
					sFilterKey: "CompletionRate",
					sBEPropertyKey: "CompletionRate",
					sModelName: "vh",
					sModelPath: "CompletionRateVHSet",
					sFilterItemKeyProp: "CompletionRateID",
					sFilterItemTextProp: "CompletionRate",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalPriority"),
					sFilterKey: "Priority",
					sBEPropertyKey: "PriorityID",
					sModelName: "vh",
					sModelPath: "PriorityVHSet",
					sFilterItemKeyProp: "PriorityID",
					sFilterItemTextProp: "Priority",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalDueDate"),
					sFilterKey: "DueDate",
					sBEPropertyKey: "DueDate",
					bMultiSelect: false
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultiSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idActionOutcomeFilter";
				aExistingFilters = this.getModel("actionLiveReportsModel").getProperty("/aActionOutcomeFilters");
				break;
			case sIdPrefix + "idActionCRFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalOutcome"),
					sFilterKey: "Outcome",
					sBEPropertyKey: "OutcomeID",
					sModelName: "vh",
					sModelPath: "OutcomeVHSet",
					sFilterItemKeyProp: "OutcomeID",
					sFilterItemTextProp: "Outcome",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalCompletion"),
					sFilterKey: "CompletionRate",
					sBEPropertyKey: "CompletionRate",
					sModelName: "vh",
					sModelPath: "CompletionRateVHSet",
					sFilterItemKeyProp: "CompletionRateID",
					sFilterItemTextProp: "CompletionRate",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalPriority"),
					sFilterKey: "Priority",
					sBEPropertyKey: "PriorityID",
					sModelName: "vh",
					sModelPath: "PriorityVHSet",
					sFilterItemKeyProp: "PriorityID",
					sFilterItemTextProp: "Priority",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalDueDate"),
					sFilterKey: "DueDate",
					sBEPropertyKey: "DueDate",
					bMultiSelect: false
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultiSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idActionCRFilter";
				aExistingFilters = this.getModel("actionLiveReportsModel").getProperty("/aActionCRFilters");
				break;
			case sIdPrefix + "idActionPriorityFilter":
				aFilterProp = [{
					sFilterName: oi18nModel.getResourceBundle().getText("generalStatus"),
					sFilterKey: "Status",
					sBEPropertyKey: "StatusID",
					sModelName: "vh",
					sModelPath: "StatusVHSet",
					sFilterItemKeyProp: "StatusID",
					sFilterItemTextProp: "Status",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalOutcome"),
					sFilterKey: "Outcome",
					sBEPropertyKey: "OutcomeID",
					sModelName: "vh",
					sModelPath: "OutcomeVHSet",
					sFilterItemKeyProp: "OutcomeID",
					sFilterItemTextProp: "Outcome",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalCompletion"),
					sFilterKey: "CompletionRate",
					sBEPropertyKey: "CompletionRate",
					sModelName: "vh",
					sModelPath: "CompletionRateVHSet",
					sFilterItemKeyProp: "CompletionRateID",
					sFilterItemTextProp: "CompletionRate",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalPriority"),
					sFilterKey: "Priority",
					sBEPropertyKey: "PriorityID",
					sModelName: "vh",
					sModelPath: "PriorityVHSet",
					sFilterItemKeyProp: "PriorityID",
					sFilterItemTextProp: "Priority",
					bMultiSelect: true,
					afilters: []
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalDueDate"),
					sFilterKey: "DueDate",
					sBEPropertyKey: "DueDate",
					bMultiSelect: false
				}, {
					sFilterName: oi18nModel.getResourceBundle().getText("generalLastChangedPriorToSetDateLabelText"),
					sFilterKey: "ChangedAt",
					bMultiSelect: false,
					sBEPropertyKey: "ChangedAt"
				}];
				sActiveFilterDialogType = "idActionPriorityFilter";
				aExistingFilters = this.getModel("actionLiveReportsModel").getProperty("/aActionPriorityFilters");
				break;
			default:
				break;
		}
		this.getModel("actionLiveReportsModel").setProperty("/sActiveFilterDialogType", sActiveFilterDialogType);
		DashboardFilterHandler.generateFilters({
			filterProps: aFilterProp,
			existingFilters: aExistingFilters,
			filterDialogControl: this._oFilterDialog,

		});
		this._oFilterDialog.open();
	};

	ActionLiveReport.prototype.handleConfirmFilters = function(oEvent) {
		let oBundle = this.getModel("i18n").getResourceBundle();
		let oFilterSelected = this._generateAllFilters(oEvent.getParameters().filterItems);
		let sActiveFilterDialogType = this.getModel("actionLiveReportsModel").getProperty("/sActiveFilterDialogType");
		switch (sActiveFilterDialogType) {
			case "idGlobalFilter":
				jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
					oRequestHandle.abort();
				});
				this.mRequestHandles = {};
				this.getModel("actionLiveReportsModel").setProperty("/aGlobalFilters", oFilterSelected);
				this.sGlobalFilterString = oEvent.getParameter("filterString") === "" ? oBundle.getText("globalFilters") : oEvent.getParameter("filterString");
				this._oGlobalFilterButton.setTooltip(this.sGlobalFilterString);
				this._oGlobalFilterButton.removeStyleClass(oFilterSelected.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
				this._oGlobalFilterButton.addStyleClass(oFilterSelected.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

				DashboardFilterHandler.setIndividualTileFiltersFromAppliedGlobalFilters({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("actionLiveReportsModel"),
					oAllTileProps: this.oAllTileProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfGlobal({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("actionLiveReportsModel"),
					oAllTileProps: this.oAllTileProps
				});
				DashboardFilterHandler.setFilterStringForIndividualTiles({
					oEvent: oEvent,
					sGlobalFilterString: this.sGlobalFilterString,
					oModel: this.getModel("actionLiveReportsModel"),
					oAllTileProps: this.oAllTileProps
				});
				for (let index = 0; index < this.oAllTileProps.length; index++) {
					if (this.getModel("actionLiveReportsModel").getProperty("/" + this.oAllTileProps[index].bVisibleProp) === "1") {
						this.oAllTileProps[index].loadData();
					}
				}
				break;
			case "idActionsDueDateFilter":
				this.getModel("actionLiveReportsModel").setProperty("/aActionsDueDateFilters", oFilterSelected);
				this.getModel("actionLiveReportsModel").setProperty("/sActionsDueDateTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("actionLiveReportsModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("actionLiveReportsModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aActionsDueDateFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aActionsDueDateFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oActionsDueDateTile.setBusy(true);
				this._getDataForActionsDueDateTile().then(function(oData) {
					this._oActionsDueDateTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oActionsDueDateTile,
						oGraph: this._oActionsDueDateGraph,
						sType: "ActionsDueDate",
						sTitle: oBundle.getText("ActionsDueDateTileTitle"),
						aData: this.getModel("actionLiveReportsModel").getProperty("/actionsDueDateTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idActionsDueDateTile",
							aData: this.getModel("actionLiveReportsModel").getProperty("/actionsDueDateTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "ActionsDueDate",
								sTitle: oBundle.getText("ActionsDueDateTileTitle"),
								aData: this.getModel("actionLiveReportsModel").getProperty("/actionsDueDateTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
						setTimeout(function() {
							this._getHelperTextForHiddenSegments(this._oDialog);
						}.bind(this), 1);
					}
				}.bind(this));
				break;
			case "idActionStatusFilter":
				this.getModel("actionLiveReportsModel").setProperty("/aActionStatusFilters", oFilterSelected);
				this.getModel("actionLiveReportsModel").setProperty("/sActionStatusTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("actionLiveReportsModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("actionLiveReportsModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aActionStatusFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aActionStatusFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oActionStatusTile.setBusy(true);
				this._getDataForActionStatusTile().then(function(oData) {
					this._oActionStatusTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oActionStatusTile,
						oGraph: this._oActionStatusGraph,
						sType: "ActionStatus",
						sTitle: oBundle.getText("ActionStatusTileTitle"),
						aData: this.getModel("actionLiveReportsModel").getProperty("/actionStatusTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idActionStatusTile",
							aData: this.getModel("actionLiveReportsModel").getProperty("/actionStatusTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "ActionStatus",
								sTitle: oBundle.getText("ActionStatusTileTitle"),
								aData: this.getModel("actionLiveReportsModel").getProperty("/actionStatusTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
						setTimeout(function() {
							this._getHelperTextForHiddenSegments(this._oDialog);
						}.bind(this), 1);
					}
				}.bind(this));
				break;
			case "idActionOutcomeFilter":
				this.getModel("actionLiveReportsModel").setProperty("/aActionOutcomeFilters", oFilterSelected);
				this.getModel("actionLiveReportsModel").setProperty("/sActionOutcomeTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("actionLiveReportsModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("actionLiveReportsModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aActionOutcomeFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aActionOutcomeFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oActionOutcomeTile.setBusy(true);
				this._getDataForActionOutcomeTile().then(function(oData) {
					this._oActionOutcomeTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oActionOutcomeTile,
						oGraph: this._oActionOutcomeGraph,
						sType: "ActionOutcome",
						sTitle: oBundle.getText("ActionOutcomeTileTitle"),
						aData: this.getModel("actionLiveReportsModel").getProperty("/actionOutcomeTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idActionOutcomeTile",
							aData: this.getModel("actionLiveReportsModel").getProperty("/actionOutcomeTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "ActionOutcome",
								sTitle: oBundle.getText("ActionOutcomeTileTitle"),
								aData: this.getModel("actionLiveReportsModel").getProperty("/actionOutcomeTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
						setTimeout(function() {
							this._getHelperTextForHiddenSegments(this._oDialog);
						}.bind(this), 1);
					}
				}.bind(this));
				break;
			case "idActionCRFilter":
				this.getModel("actionLiveReportsModel").setProperty("/aActionCRFilters", oFilterSelected);
				this.getModel("actionLiveReportsModel").setProperty("/sActionCRTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("actionLiveReportsModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("actionLiveReportsModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aActionCRFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aActionCRFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oActionCRTile.setBusy(true);
				this._getDataForActionCRTile().then(function(oData) {
					this._oActionCRTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oActionCRTile,
						oGraph: this._oActionCRGraph,
						sType: "ActionCR",
						sTitle: oBundle.getText("ActionCRTileTitle"),
						aData: this.getModel("actionLiveReportsModel").getProperty("/actionCRTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idActionCRTile",
							aData: this.getModel("actionLiveReportsModel").getProperty("/actionCRTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "ActionCR",
								sTitle: oBundle.getText("ActionCRTileTitle"),
								aData: this.getModel("actionLiveReportsModel").getProperty("/actionCRTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
						setTimeout(function() {
							this._getHelperTextForHiddenSegments(this._oDialog);
						}.bind(this), 1);
					}
				}.bind(this));
				break;
			case "idActionPriorityFilter":
				this.getModel("actionLiveReportsModel").setProperty("/aActionPriorityFilters", oFilterSelected);
				this.getModel("actionLiveReportsModel").setProperty("/sActionPriorityTileFilterTooltip", oEvent.getParameter("filterString"));

				DashboardFilterHandler.resetGlobalFiltersIfNoTileFilters({
					oModel: this.getModel("actionLiveReportsModel"),
					oAllTileProps: this.oAllTileProps,
					oGlobalFilterButton: this._oGlobalFilterButton,
					aGlobalFilterProps: this.aGlobalFilterProps
				});
				DashboardFilterHandler.handleRiskReportViewFlagsIfTile({
					aGlobalFilterProps: this.aGlobalFilterProps,
					oModel: this.getModel("actionLiveReportsModel"),
					oTileProps: this.oAllTileProps.find(o => o.aDataProp === "aActionPriorityFilters")
				});
				this.handleDialogFilterButtonProps({
					index: this.oAllTileProps.findIndex(o => o.aDataProp === "aActionPriorityFilters"),
					sTooltip: oEvent.getParameter("filterString")
				});
				this._oActionPriorityTile.setBusy(true);
				this._getDataForActionPriorityTile().then(function(oData) {
					this._oActionPriorityTile.setBusy(oData === null);
					this._renderIndividualTileIncludingGraph({
						oTile: this._oActionPriorityTile,
						oGraph: this._oActionPriorityGraph,
						sType: "ActionPriority",
						sTitle: oBundle.getText("ActionPriorityTileTitle"),
						aData: this.getModel("actionLiveReportsModel").getProperty("/actionPriorityTileData"),
						oModel: this.getModel(),
						bDialogMode: false
					});
					if (this._oDialog) {
						this._oDialog.setBusy(false);
						let oBundle = this.getModel("i18n").getResourceBundle();
						this._oDialog.removeAllContent();
						this._oDialog.addContent(this.renderDialogContent({
							sTileId: "idActionPriorityTile",
							aData: this.getModel("actionLiveReportsModel").getProperty("/actionPriorityTileData"),
						}));
						this._oDialog.getContent()[0].setHeight("100%");
						this._oDialog.getContent()[0].setWidth("100%");
						if (oData && oData.results && oData.results.length > 0) {
							ChartSettings.setStackedColumnChartProperties({
								sType: "ActionPriority",
								sTitle: oBundle.getText("ActionPriorityTileTitle"),
								aData: this.getModel("actionLiveReportsModel").getProperty("/actionPriorityTileData"),
								oControl: this._oDialog.getContent()[0].getItems()[0].getItems()[0],
								oModel: this.getModel(),
								bDialogMode: true
							});
						}
						setTimeout(function() {
							this._getHelperTextForHiddenSegments(this._oDialog);
						}.bind(this), 1);
					}
				}.bind(this));
				break;
			default:
				break;
		}
	};

	ActionLiveReport.prototype.handleDialogFilterButtonProps = function(mParams) {
		if (this._oDialog) {
			this._oDialog.setBusy(true);
			this._oDialog.setBusyIndicatorDelay(0);
			this._oDialog.getCustomHeader().getContentRight()[0].setTooltip(mParams.sTooltip);
			this._oDialog.getCustomHeader().getContentRight()[0].removeStyleClass(this.getModel("actionLiveReportsModel").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconColorProp) === "0" ? "misTileFilterApplied" : "misChartViewExpandButton");
			this._oDialog.getCustomHeader().getContentRight()[0].addStyleClass(this.getModel("actionLiveReportsModel").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconColorProp) === "1" ? "misTileFilterApplied" : "misChartViewExpandButton");
			this._oDialog.getCustomHeader().getContentRight()[0].setIcon(this.getModel("actionLiveReportsModel").getProperty(
				"/" + this.oAllTileProps[mParams.index].bFilterIconProp) === "0" ? "sap-icon://filter" : "sap-icon://add-filter");
		}
	};

	ActionLiveReport.prototype.onGraphTilePress = function(oEvent) {
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sIdPrefix = this.getId() + "--actionLiveReports--";
		let oData, oDialog;
		switch (oEvent.getSource().getParent().getParent().getParent().getParent().getParent().getId()) {
			case sIdPrefix + "idActionsDueDateTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idActionsDueDateFilter",
					sTileId: "idActionsDueDateTile",
					sTitle: oBundle.getText("ActionsDueDateTileTitle"),
					bFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionsDueDateFilterApplied"),
					bFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionsDueDateFilterIconChanged"),
					sFilterString: this.getModel("actionLiveReportsModel").getProperty("/sActionsDueDateTileFilterTooltip"),
				});
				oDialog.removeAllContent();
				oData = this.getModel("actionLiveReportsModel").getProperty("/actionsDueDateTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idActionsDueDateTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "ActionsDueDate",
						sTitle: oBundle.getText("ActionsDueDateTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				setTimeout(function() {
					this._getHelperTextForHiddenSegments(this._oDialog);
				}.bind(this), 1);
				break;
			case sIdPrefix + "idActionStatusTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idActionStatusFilter",
					sTileId: "idActionStatusTile",
					sTitle: oBundle.getText("ActionStatusTileTitle"),
					bFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionStatusFilterApplied"),
					bFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionStatusFilterIconChanged"),
					sFilterString: this.getModel("actionLiveReportsModel").getProperty("/sActionStatusTileFilterTooltip"),
				});
				oDialog.removeAllContent();
				oData = this.getModel("actionLiveReportsModel").getProperty("/actionStatusTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idActionStatusTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "ActionStatus",
						sTitle: oBundle.getText("ActionStatusTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				setTimeout(function() {
					this._getHelperTextForHiddenSegments(this._oDialog);
				}.bind(this), 1);
				break;
			case sIdPrefix + "idActionOutcomeTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idActionOutcomeFilter",
					sTileId: "idActionOutcomeTile",
					sTitle: oBundle.getText("ActionOutcomeTileTitle"),
					bFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionOutcomeFilterApplied"),
					bFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionOutcomeFilterIconChanged"),
					sFilterString: this.getModel("actionLiveReportsModel").getProperty("/sActionOutcomeTileFilterTooltip"),
				});
				oDialog.removeAllContent();
				oData = this.getModel("actionLiveReportsModel").getProperty("/actionOutcomeTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idActionOutcomeTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "ActionOutcome",
						sTitle: oBundle.getText("ActionOutcomeTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				setTimeout(function() {
					this._getHelperTextForHiddenSegments(this._oDialog);
				}.bind(this), 1);
				break;

			case sIdPrefix + "idActionCRTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idActionCRFilter",
					sTileId: "idActionCRTile",
					sTitle: oBundle.getText("ActionCRTileTitle"),
					bFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionCRFilterApplied"),
					bFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionCRFilterIconChanged"),
					sFilterString: this.getModel("actionLiveReportsModel").getProperty("/sActionCRTileFilterTooltip"),
				});
				oDialog.removeAllContent();
				oData = this.getModel("actionLiveReportsModel").getProperty("/actionCRTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idActionCRTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "ActionCR",
						sTitle: oBundle.getText("ActionCRTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				setTimeout(function() {
					this._getHelperTextForHiddenSegments(this._oDialog);
				}.bind(this), 1);
				break;

			case sIdPrefix + "idActionPriorityTile":
				oDialog = this._openDialog({
					sFilterButtonId: "idActionPriorityFilter",
					sTileId: "idActionPriorityTile",
					sTitle: oBundle.getText("ActionPriorityTileTitle"),
					bFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionPriorityFilterApplied"),
					bFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionPriorityFilterIconChanged"),
					sFilterString: this.getModel("actionLiveReportsModel").getProperty("/sActionPriorityTileFilterTooltip"),
				});
				oDialog.removeAllContent();
				oData = this.getModel("actionLiveReportsModel").getProperty("/actionPriorityTileData");
				oDialog.addContent(this.renderDialogContent({
					sTileId: "idActionPriorityTile",
					aData: oData,
				}));
				oDialog.getContent()[0].setHeight("100%");
				oDialog.getContent()[0].setWidth("100%");
				if (oData && oData.results && oData.results.length > 0) {
					ChartSettings.setStackedColumnChartProperties({
						sType: "ActionPriority",
						sTitle: oBundle.getText("ActionPriorityTileTitle"),
						aData: oData,
						oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
						oModel: this.getModel(),
						bDialogMode: true
					});
				}
				oDialog.open();
				setTimeout(function() {
					this._getHelperTextForHiddenSegments(this._oDialog);
				}.bind(this), 1);
				break;
			default:
				break;
		}
	};

	ActionLiveReport.prototype.onPressShowOnlyAssuranceAction = function(oEvent) {
		this.getModel("actionLiveReportsModel").setProperty("/bShowOnlyAssuranceActions", oEvent.getSource().getPressed());
		this._refreshOverview();
	};

	ActionLiveReport.prototype.onPressExcludeSharing = function(oEvent) {
		this.getModel("actionLiveReportsModel").setProperty("/bExcludeSharingBtnPressed", oEvent.getSource().getPressed());
		this._refreshOverview();
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	ActionLiveReport.prototype._generateAllFilters = function(filterItems) {
		let aModifiedFilters = [],
			aFirstDateValue, aSecondDateValue;
		if (filterItems.length > 0) {
			filterItems.forEach(function(innerItem) {
				switch (innerItem.getCustomData()[0].getKey()) {
					case "StatusID":
					case "OutcomeID":
					case "CompletionRate":
					case "PriorityID":
					case "DueDate":
						aModifiedFilters.push(innerItem);
						break;
					case "ChangedAt":
						aModifiedFilters.push(new sap.m.ViewSettingsItem({
							key: innerItem.getCustomControl().getDateValue(),
							customData: new sap.ui.core.CustomData({
								key: "ChangedAt",
								writeToDom: true
							})
						}));
						break;
					default:
						break;
				}
			}.bind(this));
		}
		return aModifiedFilters;
	};

	ActionLiveReport.prototype._loadGraphicalData = function() {
		jQuery.each(this.mRequestHandles, function(sPath, oRequestHandle) {
			oRequestHandle.abort();
		});
		this.mRequestHandles = {};
		let oBundle = this.getModel("i18n").getResourceBundle();
		this.commonFilters = {
			//"OriginArea": constants.ORIGIN_AREAS.ACTION_LIVE_REPORTS,
			"InclSublevels": this.getModel("actionLiveReportsModel").getProperty("/bSubLevelBtnPressed"),
			"Shared": this.getModel("actionLiveReportsModel").getProperty("/bExcludeSharingBtnPressed") ? false : [true, false],
			"IsAssurAction": this.getModel("actionLiveReportsModel").getProperty("/bShowOnlyAssuranceActions")
		};
		this.sGlobalFilterString = oBundle.getText("globalFilters");


		let iQueryPos = location.hash.indexOf("?");
		if (iQueryPos > -1) {
			let sState = URI.parseQuery(location.hash.substr(iQueryPos)).l;
			if (sState) {
				let mState = DashboardLinkUtil.bindFromHashURL(sState, {
					sGlobalFilterString: "",
					sActionsDueDateTileFilterTooltip: "",
					sActionStatusTileFilterTooltip: "",
					sActionOutcomeTileFilterTooltip: "",
					sActionCRTileFilterTooltip: "",
					sActionPriorityTileFilterTooltip: "",
					liveReportViewFilters: [],
					aGlobalFilters: [],

					aActionsDueDateFilters: [],
					bActionsDueDateFilterApplied: "",
					bActionsDueDateFilterIconChanged: "",
					bActionsDueDateTileVisible: "",

					aActionStatusFilters: [],
					bActionStatusFilterApplied: "",
					bActionStatusFilterIconChanged: "",
					bActionStatusTileVisible: "",

					aActionOutcomeFilters: [],
					bActionOutcomeFilterApplied: "",
					bActionOutcomeFilterIconChanged: "",
					bActionOutcomeTileVisible: "",

					aActionCRFilters: [],
					bActionCRFilterApplied: "",
					bActionCRFilterIconChanged: "",
					bActionCRTileVisible: "",

					aActionPriorityFilters: [],
					bActionPriorityFilterApplied: "",
					bActionPriorityFilterIconChanged: "",
					bActionPriorityTileVisible: "",

				});
				this._getFilterFromHashCode(mState);
				this._oGlobalFilterButton.setTooltip(mState.filterString);
				if (!sap.ui.getCore().getConfiguration().getDebug() && this.oRouter) {
					this.oRouter.removeHashPart("l");
				}
				let aAction = location.href.match(/action=showGraph([^&]*)/);
				if (aAction) {
					this._openGraphInDialog(aAction[1]);
					if (!sap.ui.getCore().getConfiguration().getDebug()) {
						this.oRouter.removeHashPart("action");
					}
				}
			} else {
				this._loadActionsDueDateTileGraph();
				this._loadActionStatusTileGraph();
				this._loadActionOutcomeTileGraph();
				this._loadActionCRTileGraph();
				this._loadActionPriorityTileGraph();
			}
		}
	};

	ActionLiveReport.prototype._renderIndividualTileIncludingGraph = function(mParams) {
		if (mParams.aData && mParams.aData.results && mParams.aData.results.length > 0) {
			if (mParams.aData.results.length > 15) {
				mParams.oTile.addStyleClass("misAssActivityTile");
				mParams.oGraph.setWidth("36rem");
			} else {
				mParams.oTile.removeStyleClass("misAssActivityTile");
				mParams.oGraph.setWidth("18rem");
			}
			ChartSettings.setStackedColumnChartProperties({
				sType: mParams.sType,
				sTitle: mParams.sTitle,
				aData: mParams.aData,
				oControl: mParams.oGraph,
				oModel: mParams.oModel,
				bDialogMode: mParams.bDialogMode
			});
		} else {
			mParams.oTile.removeStyleClass("misAssActivityTile");
			mParams.oGraph.setWidth("18rem");
		}
	};

	ActionLiveReport.prototype._loadMainTemplate = function() {
		if (!this._pMainTemplateLoaded) {
			this._pMainTemplateLoaded = RequestUtil.loadXMLFragment(
				"mis.features.dashboards.Actions.ReportTemplate", this, this.getId() + "--actionLiveReports"
			).then(function(oTemplate) {
				this.setAggregation("template", oTemplate);
				this._initializeControlsByID();
			}.bind(this));
		}
		return this._pMainTemplateLoaded;
	};

	ActionLiveReport.prototype._initializeControlsByID = function() {
		let sIdPrefix = this.getId() + "--actionLiveReports--";
		let oCore = sap.ui.getCore();
		// initialize charts
		this._oActionsDueDateGraph = oCore.byId(sIdPrefix + "idActionsDueDateChart");
		this._oActionStatusGraph = oCore.byId(sIdPrefix + "idActionStatusChart");
		this._oActionOutcomeGraph = oCore.byId(sIdPrefix + "idActionOutcomeChart");
		this._oActionCRGraph = oCore.byId(sIdPrefix + "idActionCRChart");
		this._oActionPriorityGraph = oCore.byId(sIdPrefix + "idActionPriorityChart");
		// initialize chart tiles
		this._oActionsDueDateTile = oCore.byId(sIdPrefix + "idActionsDueDateTile");
		this._oActionStatusTile = oCore.byId(sIdPrefix + "idActionStatusTile");
		this._oActionOutcomeTile = oCore.byId(sIdPrefix + "idActionOutcomeTile");
		this._oActionCRTile = oCore.byId(sIdPrefix + "idActionCRTile");
		this._oActionPriorityTile = oCore.byId(sIdPrefix + "idActionPriorityTile");
		// initialize global filter icon
		this._oGlobalFilterButton = oCore.byId(sIdPrefix + "idGlobalFilter");

		// initialize tile filters object

	};

	/* Private functions related to Tile #1 - Actions Due Date */

	ActionLiveReport.prototype._getDataForActionsDueDateTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"OutcomeID": [],
					"CompletionRate": [],
					"PriorityID": [],
					"ChangedAt": ""
				}, this.getModel("actionLiveReportsModel").getProperty("/aActionsDueDateFilters")));
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(this.getTileDataURL(constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE), {
				filters: commonFilters.concat(appliedTileFilters),
				batchGroupId: "ActionLiveReportGraph",
				urlParameters: {
					"$expand": "OrgunitYAxisLiveReport/Y_Axis"
				},
				success: function(oData) {
					let iCount = 0;
					oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
						child.Y_Axis.results.forEach(function(innerChild) {
							iCount = iCount + innerChild.Count;
							let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");

							child[sName] = innerChild.Count;
							child[sName + "ID"] = innerChild.ID;
						});
					});
					this.getModel("actionLiveReportsModel").setProperty("/actionsDueDateTileData", iCount === 0 ? [] : oData
						.OrgunitYAxisLiveReport);
					this.getModel("actionLiveReportsModel").setProperty("/bActionsDueDateTileHasData", !(iCount === 0));
					fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
				}.bind(this),
				error: function() {
					fnResolve(null);
				}
			});
		}.bind(this));
	};

	ActionLiveReport.prototype._loadActionsDueDateTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oActionsDueDateTile.setBusy(true);
		this._getDataForActionsDueDateTile().then(function(oData) {
			this._oActionsDueDateTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oActionsDueDateTile,
				oGraph: this._oActionsDueDateGraph,
				sType: "ActionsDueDate",
				sTitle: oBundle.getText("ActionsDueDateTileTitle"),
				aData: this.getModel("actionLiveReportsModel").getProperty("/actionsDueDateTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	ActionLiveReport.prototype.onActionsDueDateDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let sMeasureNameWithoutSplChar = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sActionNotificationID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sActionNotificationID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureNameWithoutSplChar + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let i18nModel = this.getModel("i18n");
		let aNotificationFilter = [];
		/** 
		 * Setting notification property filter based ID
		 * For Soon/Overdue/Today notifications, respective notification filters are applied
		 * For notification Not Overdue - Due date is set with start and end dates
		 **/
		switch (sActionNotificationID) {
			case "OVERDUE":
				aNotificationFilter = this.createFilters({
					"NotificationProperties/IsOverdue": true
				});
				break;
			case "SOON":
				aNotificationFilter = this.createFilters({
					"NotificationProperties/IsSoon": true
				});
				break;
			case "TODAY":
				aNotificationFilter = this.createFilters({
					"NotificationProperties/IsToday": true
				});
				break;
			default:
				aNotificationFilter = this.createFilters({
					"NotificationProperties/IsNew": true,
					"NotificationProperties/IsOnGoing": true,
				});
				break;
		}

		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.ACTION,
			"dialogTitle": i18nModel.getResourceBundle().getText("ActionsDueDateTileTitle").replace(/[\d.]/g, '') + " - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": constants.ACTION_REPORT_CHART_TYPES.ACTION_DUE_DATE,
			"filters": commonFilters.concat(aNotificationFilter).concat(this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"OutcomeID": [],
					"PriorityID": [],
					"CompletionRate": [],
					"ChangedAt": "",
				}, this.getModel("actionLiveReportsModel").getProperty("/aActionsDueDateFilters")))),
			"bShowOnlyAssuranceActions": this.getModel("actionLiveReportsModel").getProperty("/bShowOnlyAssuranceActions"),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	/* Private functions related to Tile #2 - Actions Status */

	ActionLiveReport.prototype._getDataForActionStatusTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"OutcomeID": [],
					"CompletionRate": [],
					"PriorityID": [],
					"DueDate": "",
					"ChangedAt": ""
				}, this.getModel("actionLiveReportsModel").getProperty("/aActionStatusFilters")));
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(this.getTileDataURL(constants.ACTION_REPORT_CHART_TYPES.ACTION_STATUS), {
				filters: commonFilters.concat(appliedTileFilters),
				batchGroupId: "ActionLiveReportGraph",
				urlParameters: {
					"$expand": "OrgunitYAxisLiveReport/Y_Axis"
				},
				success: function(oData) {
					let iCount = 0;
					oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
						child.Y_Axis.results.forEach(function(innerChild) {
							iCount = iCount + innerChild.Count;
							let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");

							child[sName] = innerChild.Count;
							child[sName + "ID"] = innerChild.ID;
						});
					});
					this.getModel("actionLiveReportsModel").setProperty("/actionStatusTileData", iCount === 0 ? [] : oData
						.OrgunitYAxisLiveReport);
					this.getModel("actionLiveReportsModel").setProperty("/bActionStatusTileHasData", !(iCount === 0));
					fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
				}.bind(this),
				error: function() {
					fnResolve(null);
				}
			});
		}.bind(this));
	};

	ActionLiveReport.prototype._loadActionStatusTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oActionStatusTile.setBusy(true);
		this._getDataForActionStatusTile().then(function(oData) {
			this._oActionStatusTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oActionStatusTile,
				oGraph: this._oActionStatusGraph,
				sType: "ActionStatus",
				sTitle: oBundle.getText("ActionStatusTileTitle"),
				aData: this.getModel("actionLiveReportsModel").getProperty("/actionStatusTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	ActionLiveReport.prototype.onActionStatusDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sActionStatusID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sActionStatusID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureNameWithoutSpecialCraracters + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let i18nModel = this.getModel("i18n");
		let aActionStatusIDFilter = this.createFilters({
			"StatusID": [sActionStatusID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.ACTION,
			"dialogTitle": i18nModel.getResourceBundle().getText("ActionStatusTileTitle").replace(/[\d.]/g, '') + " - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": constants.ACTION_REPORT_CHART_TYPES.ACTION_STATUS,
			"filters": commonFilters.concat(aActionStatusIDFilter).concat(this.createFilters(this
				._calculateFilter({
					"OutcomeID": [],
					"PriorityID": [],
					"CompletionRate": [],
					"DueDate": "",
					"ChangedAt": "",
				}, this.getModel("actionLiveReportsModel").getProperty("/aActionStatusFilters")))),
			"bShowOnlyAssuranceActions": this.getModel("actionLiveReportsModel").getProperty("/bShowOnlyAssuranceActions"),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};

	/* Private functions related to Tile #3 - Actions Outcome */

	ActionLiveReport.prototype._getDataForActionOutcomeTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"OutcomeID": [],
					"CompletionRate": [],
					"PriorityID": [],
					"DueDate": "",
					"ChangedAt": ""
				}, this.getModel("actionLiveReportsModel").getProperty("/aActionOutcomeFilters")));
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(this.getTileDataURL(constants.ACTION_REPORT_CHART_TYPES.ACTION_OUTCOME), {
				filters: commonFilters.concat(appliedTileFilters),
				batchGroupId: "ActionLiveReportGraph",
				urlParameters: {
					"$expand": "OrgunitYAxisLiveReport/Y_Axis"
				},
				success: function(oData) {
					let iCount = 0;
					oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
						child.Y_Axis.results.forEach(function(innerChild) {
							iCount = iCount + innerChild.Count;
							let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");

							child[sName] = innerChild.Count;
							child[sName + "ID"] = innerChild.ID;
						});
					});
					this.getModel("actionLiveReportsModel").setProperty("/actionOutcomeTileData", iCount === 0 ? [] : oData
						.OrgunitYAxisLiveReport);
					this.getModel("actionLiveReportsModel").setProperty("/bActionOutcomeTileHasData", !(iCount === 0));
					fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
				}.bind(this),
				error: function() {
					fnResolve(null);
				}
			});
		}.bind(this));
	};

	ActionLiveReport.prototype._loadActionOutcomeTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oActionOutcomeTile.setBusy(true);
		this._getDataForActionOutcomeTile().then(function(oData) {
			this._oActionOutcomeTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oActionOutcomeTile,
				oGraph: this._oActionOutcomeGraph,
				sType: "ActionOutcome",
				sTitle: oBundle.getText("ActionOutcomeTileTitle"),
				aData: this.getModel("actionLiveReportsModel").getProperty("/actionOutcomeTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	ActionLiveReport.prototype.onActionOutcomeDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sActionOutcomeID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sActionOutcomeID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureNameWithoutSpecialCraracters + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let i18nModel = this.getModel("i18n");
		let aActionOutcomeIDFilter = this.createFilters({
			"OutcomeID": [sActionOutcomeID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.ACTION,
			"dialogTitle": i18nModel.getResourceBundle().getText("ActionOutcomeTileTitle").replace(/[\d.]/g, '') + " - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": constants.ACTION_REPORT_CHART_TYPES.ACTION_OUTCOME,
			"filters": commonFilters.concat(aActionOutcomeIDFilter).concat(this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"PriorityID": [],
					"CompletionRate": [],
					"DueDate": "",
					"ChangedAt": "",
				}, this.getModel("actionLiveReportsModel").getProperty("/aActionOutcomeFilters")))),
			"bShowOnlyAssuranceActions": this.getModel("actionLiveReportsModel").getProperty("/bShowOnlyAssuranceActions"),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};


	/* Private functions related to Tile #4 - Actions Completion Rate */

	ActionLiveReport.prototype._getDataForActionCRTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"OutcomeID": [],
					"CompletionRate": [],
					"PriorityID": [],
					"DueDate": "",
					"ChangedAt": ""
				}, this.getModel("actionLiveReportsModel").getProperty("/aActionCRFilters")));
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(this.getTileDataURL(constants.ACTION_REPORT_CHART_TYPES.ACTION_CR), {
				filters: commonFilters.concat(appliedTileFilters),
				batchGroupId: "ActionLiveReportGraph",
				urlParameters: {
					"$expand": "OrgunitYAxisLiveReport/Y_Axis"
				},
				success: function(oData) {
					let iCount = 0;
					oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
						child.Y_Axis.results.forEach(function(innerChild) {
							iCount = iCount + innerChild.Count;
							let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z0-9%]/g, "");

							child[sName] = innerChild.Count;
							child[sName + "ID"] = innerChild.ID;
						});
					});
					this.getModel("actionLiveReportsModel").setProperty("/actionCRTileData", iCount === 0 ? [] : oData
						.OrgunitYAxisLiveReport);
					this.getModel("actionLiveReportsModel").setProperty("/bActionCRTileHasData", !(iCount === 0));
					fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
				}.bind(this),
				error: function() {
					fnResolve(null);
				}
			});
		}.bind(this));
	};

	ActionLiveReport.prototype._loadActionCRTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oActionCRTile.setBusy(true);
		this._getDataForActionCRTile().then(function(oData) {
			this._oActionCRTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oActionCRTile,
				oGraph: this._oActionCRGraph,
				sType: "ActionCR",
				sTitle: oBundle.getText("ActionCRTileTitle"),
				aData: this.getModel("actionLiveReportsModel").getProperty("/actionCRTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	ActionLiveReport.prototype.onActionCRDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z0-9%]/g, "");
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sActionCRID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sActionCRID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureNameWithoutSpecialCraracters + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let i18nModel = this.getModel("i18n");
		// check here 
		let aActionCRIDFilter = this.createFilters({
			"CompletionRate": [sActionCRID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.ACTION,
			"dialogTitle": i18nModel.getResourceBundle().getText("ActionCRTileTitle").replace(/[\d.]/g, '') + " - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": constants.ACTION_REPORT_CHART_TYPES.ACTION_CR,
			"filters": commonFilters.concat(aActionCRIDFilter).concat(this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"OutcomeID": [],
					"PriorityID": [],
					"DueDate": "",
					"ChangedAt": "",
				}, this.getModel("actionLiveReportsModel").getProperty("/aActionCRFilters")))),
			"bShowOnlyAssuranceActions": this.getModel("actionLiveReportsModel").getProperty("/bShowOnlyAssuranceActions"),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};


	/* Private functions related to Tile #5 - Actions Priority */

	ActionLiveReport.prototype._getDataForActionPriorityTile = function() {
		return new Promise(function(fnResolve, fnReject) {
			let commonFilters = this.createFilters(this.commonFilters);
			let appliedTileFilters = this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"OutcomeID": [],
					"CompletionRate": [],
					"PriorityID": [],
					"DueDate": "",
					"ChangedAt": ""
				}, this.getModel("actionLiveReportsModel").getProperty("/aActionPriorityFilters")));
			let guid = uid();
			this.mRequestHandles[guid] = this.getModel().read(this.getTileDataURL(constants.ACTION_REPORT_CHART_TYPES.ACTION_PRIORITY), {
				filters: commonFilters.concat(appliedTileFilters),
				batchGroupId: "ActionLiveReportGraph",
				urlParameters: {
					"$expand": "OrgunitYAxisLiveReport/Y_Axis"
				},
				success: function(oData) {
					let iCount = 0;
					oData.OrgunitYAxisLiveReport.results.forEach(function(child) {
						child.Y_Axis.results.forEach(function(innerChild) {
							iCount = iCount + innerChild.Count;
							let sName = innerChild.Name.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");

							child[sName] = innerChild.Count;
							child[sName + "ID"] = innerChild.ID;
						});
					});
					this.getModel("actionLiveReportsModel").setProperty("/actionPriorityTileData", iCount === 0 ? [] : oData
						.OrgunitYAxisLiveReport);
					this.getModel("actionLiveReportsModel").setProperty("/bActionPriorityTileHasData", !(iCount === 0));
					fnResolve(iCount === 0 ? [] : oData.OrgunitYAxisLiveReport);
				}.bind(this),
				error: function() {
					fnResolve(null);
				}
			});
		}.bind(this));
	};

	ActionLiveReport.prototype._loadActionPriorityTileGraph = function() {
		let oBundle = this.getModel("i18n").getResourceBundle();
		this._oActionPriorityTile.setBusy(true);
		this._getDataForActionPriorityTile().then(function(oData) {
			this._oActionPriorityTile.setBusy(oData === null);
			this._renderIndividualTileIncludingGraph({
				oTile: this._oActionPriorityTile,
				oGraph: this._oActionPriorityGraph,
				sType: "ActionPriority",
				sTitle: oBundle.getText("ActionPriorityTileTitle"),
				aData: this.getModel("actionLiveReportsModel").getProperty("/actionPriorityTileData"),
				oModel: this.getModel(),
				bDialogMode: false
			});
		}.bind(this));
	};

	ActionLiveReport.prototype.onActionPriorityDataSelect = function(oEvent) {
		oEvent.getSource().vizSelection([], {
			"clearSelection": true
		});
		let sMeasureName = oEvent.getParameters().data[0].data["measureNames"];
		let sMeasureNameWithoutSpecialCraracters = sMeasureName.split(" ").join("").toLowerCase().replace(/[^a-zA-Z ]/g, "");
		let orgUnit = oEvent.getSource().getModel("aTileData").getData().results.find(item => item.OrgShort === oEvent.getParameters().data[0].data["Org Unit"])
			.OrgID;
		let sActionPriorityID = "";
		for (let index = 0; index < oEvent.getSource().getModel("aTileData").getData().results.length; index++) {
			if (oEvent.getSource().getModel("aTileData").getData().results[index].OrgID === orgUnit) {
				sActionPriorityID = oEvent.getSource().getModel("aTileData").getData().results[index][sMeasureNameWithoutSpecialCraracters + "ID"];
				break;
			}
		}
		let commonFilters = this.createFilters(this.commonFilters);
		let i18nModel = this.getModel("i18n");
		// check here 
		let aActionPriorityIDFilter = this.createFilters({
			"PriorityID": [sActionPriorityID],
		});
		let mParameters = {
			"ObjectType": constants.TEXT_OBJECT_TYPES.ACTION,
			"dialogTitle": i18nModel.getResourceBundle().getText("ActionPriorityTileTitle").replace(/[\d.]/g, '') + " - " + sMeasureName,
			"PeriodID": this.sPeriodID,
			"MISSolutionID": constants.MIS_SOLUTIONS.A2A,
			"OrgID": orgUnit,
			"ChartType": constants.ACTION_REPORT_CHART_TYPES.ACTION_PRIORITY,
			"filters": commonFilters.concat(aActionPriorityIDFilter).concat(this.createFilters(this
				._calculateFilter({
					"StatusID": [],
					"OutcomeID": [],
					"CompletionRate": [],
					"DueDate": "",
					"ChangedAt": "",
				}, this.getModel("actionLiveReportsModel").getProperty("/aActionPriorityFilters")))),
			"bShowOnlyAssuranceActions": this.getModel("actionLiveReportsModel").getProperty("/bShowOnlyAssuranceActions"),
			"expands": "OrgunitHierarchyLiveReport"
		};
		this._onChartViewSublevel(mParameters);
	};




	/* Functions related to opening graph in Dialog and sub level navigation */

	ActionLiveReport.prototype._openGraphInDialog = function(graphType) {
		let oBundle = this.getModel("i18n").getResourceBundle(),
			oDialog;
		switch (graphType) {
			case "actionsDueDate":
				oDialog = this._openDialog({
					sFilterButtonId: "idActionsDueDateFilter",
					sTileId: "idActionsDueDateTile",
					sTitle: oBundle.getText("ActionsDueDateTileTitle"),
					bFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionsDueDateFilterApplied"),
					bFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionsDueDateFilterIconChanged"),
					sFilterString: this.getModel("actionLiveReportsModel").getProperty("/sActionsDueDateTileFilterTooltip")
				});
				this._oDialog.setBusy(true);
				oDialog.open();
				this._getDataForActionsDueDateTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idActionsDueDateTile",
						aData: this.getModel("actionLiveReportsModel").getProperty("/actionsDueDateTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "ActionsDueDate",
							sTitle: oBundle.getText("ActionsDueDateTileTitle"),
							aData: this.getModel("actionLiveReportsModel").getProperty("/actionsDueDateTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
					setTimeout(function() {
						this._getHelperTextForHiddenSegments(this._oDialog);
					}.bind(this), 1);
				}.bind(this));
				break;
			case "actionStatus":
				oDialog = this._openDialog({
					sFilterButtonId: "idActionStatusFilter",
					sTileId: "idActionStatusTile",
					sTitle: oBundle.getText("ActionStatusTileTitle"),
					bFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionStatusFilterApplied"),
					bFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionStatusFilterIconChanged"),
					sFilterString: this.getModel("actionLiveReportsModel").getProperty("/sActionStatusTileFilterTooltip")
				});
				this._oDialog.setBusy(true);
				oDialog.open();
				this._getDataForActionStatusTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idActionStatusTile",
						aData: this.getModel("actionLiveReportsModel").getProperty("/actionStatusTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "ActionStatus",
							sTitle: oBundle.getText("ActionStatusTileTitle"),
							aData: this.getModel("actionLiveReportsModel").getProperty("/actionStatusTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
					setTimeout(function() {
						this._getHelperTextForHiddenSegments(this._oDialog);
					}.bind(this), 1);
				}.bind(this));
				break;
			case "actionOutcome":
				oDialog = this._openDialog({
					sFilterButtonId: "idActionOutcomeFilter",
					sTileId: "idActionOutcomeTile",
					sTitle: oBundle.getText("ActionOutcomeTileTitle"),
					bFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionOutcomeFilterApplied"),
					bFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionOutcomeFilterIconChanged"),
					sFilterString: this.getModel("actionLiveReportsModel").getProperty("/sActionOutcomeTileFilterTooltip")
				});
				this._oDialog.setBusy(true);
				oDialog.open();
				this._getDataForActionOutcomeTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idActionOutcomeTile",
						aData: this.getModel("actionLiveReportsModel").getProperty("/actionOutcomeTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "ActionOutcome",
							sTitle: oBundle.getText("ActionOutcomeTileTitle"),
							aData: this.getModel("actionLiveReportsModel").getProperty("/actionOutcomeTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
					setTimeout(function() {
						this._getHelperTextForHiddenSegments(this._oDialog);
					}.bind(this), 1);
				}.bind(this));
				break;

			case "actionCR":
				oDialog = this._openDialog({
					sFilterButtonId: "idActionCRFilter",
					sTileId: "idActionCRTile",
					sTitle: oBundle.getText("ActionCRTileTitle"),
					bFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionCRFilterApplied"),
					bFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionCRFilterIconChanged"),
					sFilterString: this.getModel("actionLiveReportsModel").getProperty("/sActionCRTileFilterTooltip")
				});
				this._oDialog.setBusy(true);
				oDialog.open();
				this._getDataForActionCRTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idActionCRTile",
						aData: this.getModel("actionLiveReportsModel").getProperty("/actionCRTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "ActionCR",
							sTitle: oBundle.getText("ActionCRTileTitle"),
							aData: this.getModel("actionLiveReportsModel").getProperty("/actionCRTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
					setTimeout(function() {
						this._getHelperTextForHiddenSegments(this._oDialog);
					}.bind(this), 1);
				}.bind(this));
				break;

			case "actionPriority":
				oDialog = this._openDialog({
					sFilterButtonId: "idActionPriorityFilter",
					sTileId: "idActionPriorityTile",
					sTitle: oBundle.getText("ActionPriorityTileTitle"),
					bFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionPriorityFilterApplied"),
					bFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionPriorityFilterIconChanged"),
					sFilterString: this.getModel("actionLiveReportsModel").getProperty("/sActionPriorityTileFilterTooltip")
				});
				this._oDialog.setBusy(true);
				oDialog.open();
				this._getDataForActionPriorityTile().then(function(oData) {
					oDialog.setBusy(false);
					let oBundle = this.getModel("i18n").getResourceBundle();
					oDialog.removeAllContent();
					oDialog.addContent(this.renderDialogContent({
						sTileId: "idActionPriorityTile",
						aData: this.getModel("actionLiveReportsModel").getProperty("/actionPriorityTileData"),
					}));
					oDialog.getContent()[0].setHeight("100%");
					oDialog.getContent()[0].setWidth("100%");
					if (oData && oData.results && oData.results.length > 0) {
						ChartSettings.setStackedColumnChartProperties({
							sType: "ActionPriority",
							sTitle: oBundle.getText("ActionPriorityTileTitle"),
							aData: this.getModel("actionLiveReportsModel").getProperty("/actionPriorityTileData"),
							oControl: oDialog.getContent()[0].getItems()[0].getItems()[0],
							oModel: this.getModel(),
							bDialogMode: true
						});
					}
					setTimeout(function() {
						this._getHelperTextForHiddenSegments(this._oDialog);
					}.bind(this), 1);
				}.bind(this));
				break;
			default:
				break;
		}
	};

	ActionLiveReport.prototype._onChartViewSublevel = function(mParameters) {
		ChartSublevel.createController(this.getView(), this.getOwnerComponent()
			.getContentDensityClass(), mParameters).then(function(oController) {
			oController.initialize(this.getView(),
				mParameters);
			return oController.showDialog();
		}.bind(this));
	};

	/* Functions to handle the Get link (global and tile) */

	ActionLiveReport.prototype.onPressTileGetLink = function(oEvent) {
		let oActionStatus = oEvent.getParameter("actionStatus");
		let sDialogTitle = oEvent.getSource().getParent().getCustomHeader().getContentMiddle()[0].getText();
		let oBundle = this.getModel("i18n").getResourceBundle();
		let sType;
		switch (sDialogTitle) {
			case oBundle.getText("ActionsDueDateTileTitle"):
				sType = "actionsDueDate";
				break;
			case oBundle.getText("ActionStatusTileTitle"):
				sType = "actionStatus";
				break;
			case oBundle.getText("ActionOutcomeTileTitle"):
				sType = "actionOutcome";
				break;
			case oBundle.getText("ActionCRTileTitle"):
				sType = "actionCR";
				break;
			case oBundle.getText("ActionPriorityTileTitle"):
				sType = "actionPriority";
				break;
			default:
				break;
		}
		DashboardLinkUtil.copyLink(
			this._getFiltersForGetLink(sDialogTitle),
			/* fnSuccess: */
			oActionStatus.reportSuccess.bind(oActionStatus),
			/* fnFailure: */
			oActionStatus.reset.bind(oActionStatus),
			/* mHashValues */
			{
				"action": "showGraph" + sType
			}
		);
	};

	ActionLiveReport.prototype.onPressGlobalGetLink = function(oEvent) {
		let oActionStatus = oEvent.getParameter("actionStatus");
		DashboardLinkUtil.setRouter(this.oRouter);
		let fnSuccess = oActionStatus.reportSuccess.bind(oActionStatus);
		let fnFailure = function() {
			oActionStatus.reset();
			DashboardLinkUtil.showLink(this._getFiltersForGetLink());
		};

		DashboardLinkUtil.copyLink(this._getFiltersForGetLink(), fnSuccess, fnFailure);
	};

	/* Functions to handle Filters (global and tile filters)*/

	ActionLiveReport.prototype._calculateFilter = function(oAdditionalFilter, oTileFilter) {
		if (oTileFilter) {
			for (let i in oAdditionalFilter) {
				oTileFilter.forEach(function(filter) {
					if (filter.getCustomData()[0].getKey() === "StatusID" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
					}
					if (filter.getCustomData()[0].getKey() === "OutcomeID" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
					}
					if (filter.getCustomData()[0].getKey() === "CompletionRate" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
					}
					if (filter.getCustomData()[0].getKey() === "PriorityID" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()].push(filter.getProperty("key").toString());
					}
					if (filter.getCustomData()[0].getKey() === "DueDate" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getCustomControl().getDateValue() + "/" + filter.getCustomControl()
							.getSecondDateValue();
					}
					if (filter.getCustomData()[0].getKey() === "ChangedAt" && filter.getCustomData()[0].getKey() === i) {
						oAdditionalFilter[filter.getCustomData()[0].getKey()] = filter.getKey();
					}
				});
			}
		}

		return oAdditionalFilter;
	};

	ActionLiveReport.prototype.createFilters = function(oFilterProperty) {
		let oFilters = [];
		if (oFilterProperty) {
			Object.keys(oFilterProperty).forEach(key => {
				const value = oFilterProperty[key];
				if (Array.isArray(value)) {
					value.forEach(function(innerVal) {
						oFilters.push(new Filter(key, FilterOperator.EQ, innerVal));
					});
				} else {
					if (value !== "") {
						if (key === "ChangedAt") {
							oFilters.push(new Filter(key, FilterOperator.LE, value));
						} else if (key === "DueDate") {
							let oDateRange = value.split("/");
							oFilters.push(new Filter(key, FilterOperator.GE, oDateRange[0]));
							oFilters.push(new Filter(key, FilterOperator.LE, oDateRange[1]));
						} else {
							oFilters.push(new Filter(key, FilterOperator.EQ, value));
						}
					}
				}
			});
		}
		return oFilters;
	};

	ActionLiveReport.prototype._getFiltersForGetLink = function() {
		let oFilters = {
			sGlobalFilterString: this.sGlobalFilterString,
			sActionsDueDateTileFilterTooltip: this.getModel("actionLiveReportsModel").getProperty("/sActionsDueDateTileFilterTooltip"),
			sActionStatusTileFilterTooltip: this.getModel("actionLiveReportsModel").getProperty("/sActionStatusTileFilterTooltip"),
			sActionOutcomeTileFilterTooltip: this.getModel("actionLiveReportsModel").getProperty("/sActionOutcomeTileFilterTooltip"),
			sActionCRTileFilterTooltip: this.getModel("actionLiveReportsModel").getProperty("/sActionCRTileFilterTooltip"),
			sActionPriorityTileFilterTooltip: this.getModel("actionLiveReportsModel").getProperty("/sActionPriorityTileFilterTooltip"),
			liveReportViewFilters: this.createFilters(this.commonFilters),
			aGlobalFilters: this.createFilters(this._calculateFilter({
				"StatusID": [],
				"OutcomeID": [],
				"PriorityID": [],
				"CompletionRate": [],
				"ChangedAt": "",
			}, this.getModel("actionLiveReportsModel").getProperty("/aGlobalFilters"))),

			aActionsDueDateFilters: this.createFilters(this._calculateFilter({
				"StatusID": [],
				"OutcomeID": [],
				"PriorityID": [],
				"CompletionRate": [],
				"ChangedAt": "",
			}, this.getModel("actionLiveReportsModel").getProperty("/aActionsDueDateFilters"))),
			bActionsDueDateFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionsDueDateFilterApplied"),
			bActionsDueDateFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionsDueDateFilterIconChanged"),
			bActionsDueDateTileVisible: this.getModel("actionLiveReportsModel").getProperty("/bActionsDueDateTileVisible"),

			aActionStatusFilters: this.createFilters(this._calculateFilter({
				"StatusID": [],
				"OutcomeID": [],
				"PriorityID": [],
				"CompletionRate": [],
				"DueDate": "",
				"ChangedAt": "",
			}, this.getModel("actionLiveReportsModel").getProperty("/aActionStatusFilters"))),
			bActionStatusFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionStatusFilterApplied"),
			bActionStatusFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionStatusFilterIconChanged"),
			bActionStatusTileVisible: this.getModel("actionLiveReportsModel").getProperty("/bActionStatusTileVisible"),

			aActionOutcomeFilters: this.createFilters(this._calculateFilter({
				"StatusID": [],
				"OutcomeID": [],
				"PriorityID": [],
				"CompletionRate": [],
				"DueDate": "",
				"ChangedAt": "",
			}, this.getModel("actionLiveReportsModel").getProperty("/aActionOutcomeFilters"))),
			bActionOutcomeFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionOutcomeFilterApplied"),
			bActionOutcomeFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionOutcomeFilterIconChanged"),
			bActionOutcomeTileVisible: this.getModel("actionLiveReportsModel").getProperty("/bActionOutcomeTileVisible"),


			aActionCRFilters: this.createFilters(this._calculateFilter({
				"StatusID": [],
				"OutcomeID": [],
				"PriorityID": [],
				"CompletionRate": [],
				"DueDate": "",
				"ChangedAt": "",
			}, this.getModel("actionLiveReportsModel").getProperty("/aActionCRFilters"))),
			bActionCRFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionCRFilterApplied"),
			bActionCRFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionCRFilterIconChanged"),
			bActionCRTileVisible: this.getModel("actionLiveReportsModel").getProperty("/bActionCRTileVisible"),


			aActionPriorityFilters: this.createFilters(this._calculateFilter({
				"StatusID": [],
				"OutcomeID": [],
				"PriorityID": [],
				"CompletionRate": [],
				"DueDate": "",
				"ChangedAt": "",
			}, this.getModel("actionLiveReportsModel").getProperty("/aActionPriorityFilters"))),
			bActionPriorityFilterApplied: this.getModel("actionLiveReportsModel").getProperty("/bActionPriorityFilterApplied"),
			bActionPriorityFilterIconChanged: this.getModel("actionLiveReportsModel").getProperty("/bActionPriorityFilterIconChanged"),
			bActionPriorityTileVisible: this.getModel("actionLiveReportsModel").getProperty("/bActionPriorityTileVisible"),

		};
		return oFilters;
	};

	/* Functions to read filters while processing Get link */

	ActionLiveReport.prototype._getFilterFromHashCode = function(mState) {
		let sharedFilters = mState.liveReportViewFilters.filter(filter => filter.sPath === "Shared"),
			onlyAssuranceActionsFilter = mState.liveReportViewFilters.find(item => item.sPath === "IsAssurAction").oValue1;
		this.commonFilters = {
			"InclSublevels": mState.liveReportViewFilters.find(item => item.sPath === "InclSublevels").oValue1,
			"Shared": sharedFilters.length === 1 ? false : [true, false],
			"IsAssurAction": mState.liveReportViewFilters.find(item => item.sPath === "IsAssurAction").oValue1
		};
		this.getModel("actionLiveReportsModel").setProperty("/bShowOnlyAssuranceActions", onlyAssuranceActionsFilter);
		this.getModel("actionLiveReportsModel").setProperty("/bExcludeSharingBtnPressed", sharedFilters.length === 1 ? true : false);
		let newGlobalFilterArray = this._generateFiltersFromHash(mState.aGlobalFilters),
			newActionsDueDateFilterArray = this._generateFiltersFromHash(mState.aActionsDueDateFilters),
			newActionStatusFilterArray = this._generateFiltersFromHash(mState.aActionStatusFilters),
			newActionOutcomeFilterArray = this._generateFiltersFromHash(mState.aActionOutcomeFilters),
			newActionCRFilterArray = this._generateFiltersFromHash(mState.aActionCRFilters),
			newActionPriorityFilterArray = this._generateFiltersFromHash(mState.aActionPriorityFilters);

		this.getModel("actionLiveReportsModel").setProperty("/aGlobalFilters", newGlobalFilterArray);
		this.getModel("actionLiveReportsModel").setProperty("/aActionsDueDateFilters", newActionsDueDateFilterArray);
		this.getModel("actionLiveReportsModel").setProperty("/aActionStatusFilters", newActionStatusFilterArray);
		this.getModel("actionLiveReportsModel").setProperty("/aActionOutcomeFilters", newActionOutcomeFilterArray);
		this.getModel("actionLiveReportsModel").setProperty("/aActionCRFilters", newActionCRFilterArray);
		this.getModel("actionLiveReportsModel").setProperty("/aActionPriorityFilters", newActionPriorityFilterArray);

		this._oGlobalFilterButton.removeStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsFilterButtons" : "misLiveReportsGlobalFilterSelected");
		this._oGlobalFilterButton.addStyleClass(newGlobalFilterArray.length > 0 ? "misLiveReportsGlobalFilterSelected" : "misLiveReportsFilterButtons");

		this.getModel("actionLiveReportsModel").setProperty("/bActionsDueDateFilterApplied", mState.bActionsDueDateFilterApplied);
		this.getModel("actionLiveReportsModel").setProperty("/bActionStatusFilterApplied", mState.bActionStatusFilterApplied);
		this.getModel("actionLiveReportsModel").setProperty("/bActionOutcomeFilterApplied", mState.bActionOutcomeFilterApplied);
		this.getModel("actionLiveReportsModel").setProperty("/bActionCRFilterApplied", mState.bActionCRFilterApplied);
		this.getModel("actionLiveReportsModel").setProperty("/bActionPriorityFilterApplied", mState.bActionPriorityFilterApplied);

		this.getModel("actionLiveReportsModel").setProperty("/bActionsDueDateFilterIconChanged", mState.bActionsDueDateFilterIconChanged);
		this.getModel("actionLiveReportsModel").setProperty("/bActionStatusFilterIconChanged", mState.bActionStatusFilterIconChanged);
		this.getModel("actionLiveReportsModel").setProperty("/bActionOutcomeFilterIconChanged", mState.bActionOutcomeFilterIconChanged);
		this.getModel("actionLiveReportsModel").setProperty("/bActionCRFilterIconChanged", mState.bActionCRFilterIconChanged);
		this.getModel("actionLiveReportsModel").setProperty("/bActionPriorityFilterIconChanged", mState.bActionPriorityFilterIconChanged);

		this.getModel("actionLiveReportsModel").setProperty("/bActionsDueDateTileVisible", mState.bActionsDueDateTileVisible);
		this.getModel("actionLiveReportsModel").setProperty("/bActionStatusTileVisible", mState.bActionStatusTileVisible);
		this.getModel("actionLiveReportsModel").setProperty("/bActionOutcomeTileVisible", mState.bActionOutcomeTileVisible);
		this.getModel("actionLiveReportsModel").setProperty("/bActionCRTileVisible", mState.bActionCRTileVisible);
		this.getModel("actionLiveReportsModel").setProperty("/bActionPriorityTileVisible", mState.bActionPriorityTileVisible);

		this.getModel("actionLiveReportsModel").setProperty("/sActionsDueDateTileFilterTooltip", mState.sActionsDueDateTileFilterTooltip);
		this.getModel("actionLiveReportsModel").setProperty("/sActionStatusTileFilterTooltip", mState.sActionStatusTileFilterTooltip);
		this.getModel("actionLiveReportsModel").setProperty("/sActionOutcomeTileFilterTooltip", mState.sActionOutcomeTileFilterTooltip);
		this.getModel("actionLiveReportsModel").setProperty("/sActionCRTileFilterTooltip", mState.sActionCRTileFilterTooltip);
		this.getModel("actionLiveReportsModel").setProperty("/sActionPriorityTileFilterTooltip", mState.sActionPriorityTileFilterTooltip);


		for (let index = 0; index < this.oAllTileProps.length; index++) {
			if (this.getModel("actionLiveReportsModel").getProperty("/" + this.oAllTileProps[index].bVisibleProp) === "1") {
				this.oAllTileProps[index].loadData();
			}
		}
	};

	ActionLiveReport.prototype._generateFiltersFromHash = function(oAppliedFilters) {
		let newFilterArray = [],
			oDateRangeControl;
		let oDueDateFilters = oAppliedFilters.filter(filter => filter.sPath === "DueDate");
		oAppliedFilters = oAppliedFilters.filter(filter => filter.sPath !== "DueDate");
		oAppliedFilters.forEach(function(filter) {
			newFilterArray.push(new sap.m.ViewSettingsItem({
				key: filter.oValue1,
				text: filter.oValue2,
				customData: new sap.ui.core.CustomData({
					key: filter.sPath,
					writeToDom: true
				})
			}));
		});
		if (oDueDateFilters && oDueDateFilters.length > 0) {
			oDateRangeControl = new DateRangeSelection({
				customData: new sap.ui.core.CustomData({
					key: oDueDateFilters[0].sPath,
					writeToDom: true
				})
			});
			oDateRangeControl.setDateValue(new Date((oDueDateFilters[0].oValue1).toString()));
			oDateRangeControl.setSecondDateValue(new Date((oDueDateFilters[1].oValue1).toString()));
			newFilterArray.push(new sap.m.ViewSettingsCustomItem({
				key: oDueDateFilters[0].sPath,
				customData: new sap.ui.core.CustomData({
					key: oDueDateFilters[0].sPath,
					writeToDom: true
				}),
				customControl: oDateRangeControl
			}));
		}
		return newFilterArray;
	};

	return ActionLiveReport;

});