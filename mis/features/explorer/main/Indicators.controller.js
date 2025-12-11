sap.ui.define([
	"mis/common/controller/BaseAdminController",
	"mis/common/valuehelps/ValueHelps",
	"sap/m/Token",
	"sap/m/Tokenizer",
	"mis/common/textObject/formatter",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"mis/common/table/TableUtil",
	"mis/common/table/TableLinkUtil",
	"mis/common/constants/constants",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/models/ErrorHandler",
	"mis/common/util/MISDevice",
	"sap/ui/export/library"
], function(
	BaseAdminController, ValueHelps, Token, Tokenizer, formatter, MessageToast, MessageBox, TableUtil, TableLinkUtil,
	constants, Filter, FilterOperator, Button, Dialog, JSONModel, MISRouter, ErrorHandler, MISDevice, exportLibrary
) {
	"use strict";

	//TODO cleanup dependencies when not used

	let IndicatorsController = BaseAdminController.extend("mis.features.explorer.main.Indicators", {

		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._bRouterCall = true;
			this._oTable = this.byId("indicatorPeriodTable");
			this.sDataPath = "/IndicatorPeriodVariantSet";
			this._oViewModel.setProperty("/exploreEditable", false);

			this._filterModel = new JSONModel({
				sCurrentYear: "",
				bShowReportDefValueHelp: true,
				bShowReportDefSelect: false,
				bShowOrgUnitValueHelp: true,
				bShowSubLevelSelect: true,
				bShowFilterBar: true,
				bAllowPublish: true,
				sSelectionMode: "MultiToggle",
				bAllowDepublish: true,
				bShowReportTemplValueHelp: true,
				bShowReportTemplSelect: false,
				bMisSolution: ""
			});
			this.getView().setModel(this._filterModel, "filterModel");

			let oRouter = this.getRouter();
			if (oRouter) {
				oRouter.attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_INDICATORS, this.onNavigatedTo, this);
			} else {
				this._bRouterCall = false;
			}

			this.updatePeriod();

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		getDefaultBindingInfo: function(sSelectedPeriod) {
			if (sSelectedPeriod) {
				if (sSelectedPeriod === constants.PERIODS.FUTURE_ID) {
					this.sDataPath = "/IndicatorVariantSet";
					this._filterModel.setProperty("/bPIVMode", false);
				} else {
					this.sDataPath = "/IndicatorPeriodVariantSet";
					this._filterModel.setProperty("/bPIVMode", true);
				}
			}
			this._filterModel.setProperty("/sMisSolution", this._sMISSolutionID);

			return {
				path: this.sDataPath,
				parameters: {
					expand: "AccessCount",
					columnConfig: this.createColumnConfig(),
					viewName: this.getView().sViewName,
					source: "Explore"
				}
			};
		},

		onExit: function() {
			if (BaseAdminController.prototype.onExit) {
				BaseAdminController.prototype.onExit.apply(this, arguments);
			}

			//detach router events because the controller can be used in a Dialog
			//and after close of dialog the instance should disappear
			this.getRouter().detachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_INDICATORS,
				this.onNavigatedTo, this);
		},

		onNavigatedTo: function() {
			BaseAdminController.prototype.onNavigatedTo.apply(this, arguments);
			this.bindPublishingYear();
			this._sMISSolutionID = this.oFilterBar.getItemControl("Solution").getSelectedKey() || constants.MIS_SOLUTIONS.A2A;
		},

		onSearch: function(oEvent) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			if (!this.oFilterBar.isFilteredBy("OrgID")) {
				MessageToast.show(oBundle.getText("appSelectOrgUnitMessageToast"), {
					styleClass: MISDevice.getContentDensityClass()
				});
				return;
			}
			if (!this.oFilterBar.isFilteredBy("PublishingYear")) {
				MessageToast.show(oBundle.getText("appSelectPublishYearMessageToast"), {
					styleClass: MISDevice.getContentDensityClass()
				});
				return;
			}

			if (!this.oFilterBar.getFilterValue("PeriodID")) {
				let oPeriodControl = this.oFilterBar.getItemControl("PublishingPeriod");
				oPeriodControl.setSelectedKeys(oPeriodControl.getItems().map(function(oItem) {
					return oItem.getKey();
				}));
			}

			//switch back to display mode when starting search
			this._oTable.setEditMode(false, true);

			// Only allow editing in current and future
			this._oTable.setEnableEdit(false);

			let sSelectedPeriod = this.oFilterBar.getFilterValue("PeriodID");
			if (sSelectedPeriod === constants.PERIODS.CURRENT_ID || sSelectedPeriod === constants.PERIODS.FUTURE_ID) {
				this._oTable.setEnableEdit(true);
			}

			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(sSelectedPeriod), {
				filters: this.createFilters().filter(function(oFilter) {
					// Special case: PublishingYear is not a real filter but it is mandatory, so we have to remove the filter
					// here again.
					return oFilter.sPath !== "PublishingYear";
				})
			});

			this.getView().getModel("periodsModel").setProperty("/bInactive", this.oFilterBar.getFilterValue(
				"Inactive"));

			this._oTable.bindRows(mBindingInfo, true);
			this._oTable.setNoData("No Data");
		},

		/*
		 * Entry function
		 *
		 * the controller/view is displayed in a dialog and in display mode to display a text object.
		 * configure the UI for display mode and
		 * bind the view to the odata service.
		 */
		shownIndicatorReportsInDialog: function(sTextObjectID, fnCloseDialog) {
			this.shownInDialog(undefined, sTextObjectID, undefined, fnCloseDialog);
		},

		onValueHelpReportDefinitionID: function(oEvent) {
			let oInput = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oValueHelps = new ValueHelps(oModel);
			let oVHModel = this.getModel("vh");
			oValueHelps.openReportDefinitionValueHelp(oVHModel,
				function onOkPressed(oReportDefinition) {
					if (!oReportDefinition) {
						return;
					}
					oInput.removeAllTokens();
					oInput.addToken(new Token({
						key: oReportDefinition.ID,
						text: oReportDefinition.Subject
					}));
				}
			);
		},
		onSolutionChanged: function(oEvent) {
			this._sMISSolutionID = oEvent.getSource().getSelectedItem().getKey();
			this._resetSelectedOrgUnit();
			this.bindPublishingYear();
			this._resetSelectedOrgUnit();
			this._filterModel.setProperty("/sMisSolution", this._sMISSolutionID);
		},


		onReportDefinitionFilterChange: function(oEvent) {
			let oInput = oEvent.getSource();
			let sType = oEvent.getParameters().type;
			if (sType === Tokenizer.TokenChangeType.Removed) {
				oInput.data("filterValue", undefined);
			}
			if (sType === Tokenizer.TokenChangeType.Added) {
				let oToken = oEvent.getParameters().token;
				oInput.data("filterValue", oToken.getKey());
			}
		},

		onValueHelpReportTemplateID: function(oEvent) {
			let oInput = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oValueHelps = new ValueHelps(oModel);
			let oVHModel = this.getModel("vh");
			oValueHelps.openReportTemplateValueHelp(oVHModel,
				function onOkPressed(oReportTemplate) {
					if (!oReportTemplate) {
						return;
					}
					oInput.removeAllTokens();
					oInput.addToken(new Token({
						key: oReportTemplate.ID,
						text: oReportTemplate.Subject
					}));
				}
			);
		},

		_getSelectedIndicators: function() {
			let aIndices = this._oTable.getSelectedIndices();
			let aResults = [];
			for (let i = 0; i < aIndices.length; i++) {
				let iIndex = aIndices[i];
				aResults.push(this._oTable.getContextByIndex(iIndex).getObject());
			}
			return aResults;
		},

		_filterIndicators: function(aIndicators, fnPredicate, bInclude) {
			if (bInclude === undefined) {
				bInclude = true;
			}
			let aResults = [];
			for (let i = 0; i < aIndicators.length; ++i) {
				let oIndicator = aIndicators[i];
				let bPredicateResult = fnPredicate(oIndicator);
				if (bPredicateResult === bInclude) {
					aResults.push(oIndicator);
				}
			}
			return aResults;
		},

		_changePublishState: function(sMISSolutionID, aIndicators, bPublish) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let sPIVIDs = aIndicators.map(function(oIndicator) {
				return oIndicator.ID;
			}).join(";");
			this.getView().setBusyIndicatorDelay(0);
			this.getView().setBusy(true);

			let sFunctionName = bPublish ? "/Publish" : "/Depublish";
			this.getModel().callFunction(sFunctionName, {
				method: "POST",
				/* eslint-disable camelcase */
				urlParameters: {
					PIV_IDs: sPIVIDs,
					MISSolutionID: sMISSolutionID
				},
				/* eslint-enable camelcase */
				success: function(oData) {
					this.getView().setBusy(false);
					let sSuccessMessageKey = bPublish ? "successMessageIndicatorsPublishedTriggered" :
						"successMessageIndicatorsDepublishedTriggered";
					MessageToast.show(oBundle.getText(sSuccessMessageKey));
					this._oTable.getRowBinding().refresh(true);
				}.bind(this),
				error: function(oError) {
					this.getView().setBusy(false);
					let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
					this.showErrorMessage(oErrorDetails.sMessage);
				}.bind(this)
			});
		},

		onPublishIndicators: function(oEvent) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			if (oEvent.getSource().getSelectedIndices().length > 0) { // check if user selected anything
				let aIndicators = this._getSelectedIndicators();
				let fnFilterPredicate = function(oIndicator) {
					//Filter if PublishIsEnabled and not manual
					return oIndicator.ChangeProperties.PublishIsEnabled &&
						oIndicator.GeneratingMethod !== "1" &&
						oIndicator.PublishingMode !== "1";
				};
				let aPublishableIndicators = this._filterIndicators(aIndicators, fnFilterPredicate);
				let aNonPublishableIndicators = this._filterIndicators(aIndicators, fnFilterPredicate, false);

				if (aPublishableIndicators.length === 0 && aNonPublishableIndicators.length > 0) {
					MessageBox.warning(oBundle.getText("errorMessageIndicatorPublishNotPossible"), {
						styleClass: MISDevice.getContentDensityClass()
					});
				} else if (aPublishableIndicators.length > 0 && aNonPublishableIndicators.length > 0) {
					MessageBox.confirm(oBundle.getText("confirmMessageIndicatorPublishContinue"), {
						styleClass: MISDevice.getContentDensityClass(),
						actions: [MessageBox.Action.YES, MessageBox.Action.NO],
						onClose: function(oAction) {
							if (oAction === MessageBox.Action.YES) {
								this._changePublishState(this._sMISSolutionID, aPublishableIndicators,
									true /* bPublish */ );
							}
						}.bind(this)
					});
				} else if (aPublishableIndicators.length > 0) {
					this._changePublishState(this._sMISSolutionID, aPublishableIndicators, true /* bPublish */ );
				}
			} else {
				MessageBox.information(oBundle.getText("indicatorsNoSelectionMessageBox"), {
					styleClass: MISDevice.getContentDensityClass()
				});
			}
		},

		onDepublishIndicators: function(oEvent) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			if (oEvent.getSource().getSelectedIndices().length > 0) { // check if user has selected anything
				let aIndicators = this._getSelectedIndicators();
				let fnFilterPredicate = function(oIndicator) {
					//Filter if DepublishIsEnabled
					return oIndicator.ChangeProperties.DepublishIsEnabled &&
						oIndicator.PublishingMode !== "1";
				};
				let aDepublishableIndicators = this._filterIndicators(aIndicators, fnFilterPredicate);
				let aNonDepublishableIndicators = this._filterIndicators(aIndicators, fnFilterPredicate, false);

				if (aDepublishableIndicators.length === 0 && aNonDepublishableIndicators.length > 0) {
					MessageBox.warning(oBundle.getText("errorMessageIndicatorDepublishNotPossible"), {
						styleClass: MISDevice.getContentDensityClass()
					});
				} else if (aDepublishableIndicators.length > 0 && aNonDepublishableIndicators.length > 0) {
					MessageBox.confirm(oBundle.getText("confirmMessageIndicatorDepublishContinue"), {
						styleClass: MISDevice.getContentDensityClass(),
						actions: [MessageBox.Action.YES, MessageBox.Action.NO],
						onClose: function(oAction) {
							if (oAction === MessageBox.Action.YES) {
								this._changePublishState(this._sMISSolutionID, aDepublishableIndicators,
									false /* bPublish */ );
							}
						}.bind(this)
					});
				} else if (aDepublishableIndicators.length > 0) {
					MessageBox.confirm(oBundle.getText("appConfirmDepublish"), {
						styleClass: MISDevice.getContentDensityClass(),
						actions: [MessageBox.Action.YES, MessageBox.Action.NO],
						onClose: function(oAction) {
							if (oAction === MessageBox.Action.YES) {
								this._changePublishState(this._sMISSolutionID, aDepublishableIndicators,
									false /* bPublish */ );
							}
						}.bind(this)
					});
				}
			} else {
				MessageBox.information(oBundle.getText("indicatorsNoSelectionMessageBox"), {
					styleClass: MISDevice.getContentDensityClass(),
					actions: MessageBox.Action.OK
				});
			}
		},

		onValueHelpOrgUnitInIndicator: function(oEvent) {
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},


		/**
		 * @returns {[type]} Returns the currently selected years. In case nothing is selected, the current year is used and selected
		 */
		_findSelectedYears: function() {
			return this.oFilterBar.whenStateSettled().then(function() {
				let oYearSelect = this.oFilterBar.getItemControl("PublishingYear");
				let aItems = oYearSelect.getItems();
				if (aItems.length > 0) {
					return oYearSelect.getSelectedKeys();
				} else {
					return new Promise(function(fnResolve) {
						oYearSelect.getBinding("items").attachChange(function() {
							let aYears = oYearSelect.getSelectedKeys();
							if (aYears.length > 0) {
								fnResolve(aYears);
							} else {
								let oModel = this.getView().getModel("periodsModel");
								let sYear = String(oModel.getCurrentPeriod(this._sMISSolutionID)
									.StartDate.getFullYear());
								oYearSelect.setSelectedKeys([sYear]);
								fnResolve([sYear]);
							}
						}.bind(this));
					}.bind(this));
				}
			}.bind(this));
		},

		bindPublishingYear: function() {
			let oControl = this.oFilterBar.getItemControl("PublishingYear");
			let mBindingInfo = oControl.getBindingInfo("items");
			mBindingInfo.filters = [new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID)];
			oControl.bindItems(mBindingInfo);

			this.bindPeriods();
		},

		onYearSelected: function(oEvent) {
			this.bindPeriods();
		},

		bindPeriods: function() {
			let oControl = this.oFilterBar.getItemControl("PublishingPeriod");
			this._findSelectedYears().then(function(aYears) {

				this.updatePeriod();
				oControl.getBinding("items").filter(
					[new Filter("MISSolutionID", FilterOperator.EQ, this._sMISSolutionID)].concat(
						aYears.map(function(sYear) {
							return new Filter("PublishingYear", FilterOperator.EQ, sYear);
						})
					),
					sap.ui.model.FilterType.Application
				);
			}.bind(this));

		},

		updatePeriod: function(oEvent) {
			let oPeriods = this.oFilterBar.getItemControl("PublishingPeriod");
			// Always select current period if available
			let aPeriods = oPeriods.getSelectedKeys();
			if (aPeriods.length === 0) {
				oPeriods.setSelectedKeys(aPeriods.concat(constants.PERIODS.CURRENT_ID));
			}
		},

		onShowReportDefinition: function(oEvent) {
			let oReportDefinition = oEvent.getSource().getBindingContext().getObject();
			if (this._bRouterCall) {
				this.getOwnerComponent().getTextObjectDialogHelper().showReportDefinition(oReportDefinition
					.ReportDefinitionID);
			} else {
				sap.m.URLHelper.redirect(this._oRouter.fullUrlForReportDefinition(oReportDefinition.ReportDefinitionID),
					true);
			}
		},

		onShowIndicator: function(oEvent) {
			let oIndicator = oEvent.getSource().getBindingContext().getObject();
			if (this._bRouterCall) {
				let oOnDialogClosed = this.getOwnerComponent().getTextObjectDialogHelper()
					.showPeriodIndicatorVariantDetail(oIndicator.MISSolutionID,
						oIndicator.ID,
						oIndicator.PeriodID);

				this._refreshTextObjectsByID(oOnDialogClosed, oIndicator.ID);
			} else {
				sap.m.URLHelper.redirect(this._oRouter.fullUrlForPeriodIndicatorVariantDetail(oIndicator.ID, oIndicator
						.MISSolutionID, oIndicator.PeriodID),
					true);
			}
		},

		onShowReportTemplate: function(oEvent) {
			let oReportTemplate = oEvent.getSource().getBindingContext().getObject();
			if (this._bRouterCall) {
				this.getOwnerComponent().getTextObjectDialogHelper().showReportTemplate(oReportTemplate
					.ReportTemplateID);
			} else {
				sap.m.URLHelper.redirect(this._oRouter.fullUrlForReportTemplate(oReportTemplate.ReportTemplateID),
					true);
			}
		},

		_formatterUrlForReportDefinition: function(sID) {
			return this.getRouter().urlForReportDefinition(sID);
		},

		_formatterUrlForReportTemplate: function(sID) {
			return this.getRouter().urlForReportTemplate(sID);
		},

		_formatterUrlForIndicators: function(sID, sMISSolutionID, sPeriodID) {
			if (sPeriodID === constants.PERIODS.FUTURE_ID) {
				return this.getRouter().urlForIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			} else {
				return this.getRouter().urlForPeriodIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			}
		},

		formatterTechnologyName: function(sTechnology) {
			return constants.REPORT_TECHNOLOGY[sTechnology] ? constants.REPORT_TECHNOLOGY[sTechnology] : sTechnology;
		},

		_formatterPublishingGroup: function(sDefaultPublishingGroup, sExtraPublishingGroup, bDisableDefaultPublishingGroup) {
			let disabledText = bDisableDefaultPublishingGroup ? "(Disabled)" : "";
			if (sDefaultPublishingGroup && sExtraPublishingGroup) {
				return sDefaultPublishingGroup + " " + disabledText + ", " + sExtraPublishingGroup;
			}

			if (sDefaultPublishingGroup) {
				return sDefaultPublishingGroup + " " + disabledText;
			}

			if (sExtraPublishingGroup) {
				return sExtraPublishingGroup;
			}

			return "";
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////
		createColumnConfig: function() {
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
				label: i18Model.getText("generalNotifications"),
				type: EdmType.String,
				property: "NotificationProperties",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTitle"),
				type: EdmType.String,
				property: ["exportSubject", "SubjectConcatenated"],
				template: "{0} {1}",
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
			if (this._sMISSolutionID !== constants.MIS_SOLUTIONS.WR) {
				aCols.push({
					label: i18Model.getText("generalPerspective"),
					type: EdmType.String,
					property: "Perspective",
					width: 20
				});
			}
			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				aCols.push({
					label: i18Model.getText("generalStrategicPillars"),
					type: EdmType.String,
					property: "StrategicPillar",
					width: 20
				});
			}
			aCols.push({
				label: i18Model.getText("generalReportDefinition"),
				type: EdmType.String,
				property: "ReportDefinition",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDefOwner"),
				type: EdmType.String,
				property: "DefinitionOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorGenerateStep2LabelText"),
				type: EdmType.String,
				property: "GeneratingMethod",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateReportTechINDLabelText"),
				type: EdmType.String,
				property: "ReportTechName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateSyntaxINDLabelText"),
				type: EdmType.String,
				property: "SyntaxText",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateReportTechDDLabelText"),
				type: EdmType.String,
				property: "ReportTechNameDD",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateSyntaxDrillDownLabelText"),
				type: EdmType.String,
				property: "DrilldownSyntaxText",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateReportTechTFLabelText"),
				type: EdmType.String,
				property: "ReportTechNameTF",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateSyntaxTargetLabelText"),
				type: EdmType.String,
				property: "TargetForecastSyntaxText",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("actionPublishingPeriodFilterItemLabel"),
				type: EdmType.String,
				property: "PeriodName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOutcome"),
				type: EdmType.String,
				property: "Outcome",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTrend"),
				type: EdmType.String,
				property: "Trend",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorActualTextText"),
				type: EdmType.String,
				property: "Actual",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorActualYTDTextText"),
				type: EdmType.String,
				property: "ActualYtd",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorAverageTextText"),
				type: EdmType.String,
				property: "Average12m",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorForecastTextText"),
				type: EdmType.String,
				property: "Forecast",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorTargetTextText"),
				type: EdmType.String,
				property: "Target",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorTargetFutureExportText"),
				type: EdmType.String,
				property: "IVTarget",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalPublishingDate"),
				type: EdmType.String,
				property: "PublishDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalPublishedBy"),
				type: EdmType.String,
				property: "LastPublishedBy",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalObjectCounter"),
				type: EdmType.String,
				property: "exportAccessCounter",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalMessage"),
				type: EdmType.String,
				property: "PublishingMessage",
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
		_getTableUtil: function() {
			if (!this._oTableUtil) {
				this._oTableUtil = new TableUtil();
			}
			return this._oTableUtil;
		},

		_initializeDialog: function(oRouter, oView, sID, sName, oCallerView, sType, fnAfterDialogClose) {
			this._bRouterCall = false;
			let that = this;
			this._oRouter = oRouter;
			this._oCallerView = oCallerView;
			this._sID = sID;

			if (sType === "ReportDefinition") {
				this._filterModel.setProperty("/bShowReportDefValueHelp", false);
				this._filterModel.setProperty("/bShowReportDefSelect", true);

				this.oFilterBar.setState({
					filters: [{
						sPath: "ReportDefinitionID",
						sOperator: "EQ",
						oValue1: sID
					}]
				}, true);
			}

			if (sType === "ReportTemplate") {
				this._filterModel.setProperty("/bShowReportTemplValueHelp", false);
				this._filterModel.setProperty("/bShowReportTemplSelect", true);

				this.oFilterBar.setState({
					filters: [{
						sPath: "ReportTemplateID",
						sOperator: "EQ",
						oValue1: sID
					}]
				}, true);
			}

			// this._filterModel.setProperty("/bShowOrgUnitValueHelp", false);
			this._filterModel.setProperty("/bShowSubLevelSelect", true);
			this._filterModel.setProperty("/bShowFilterBar", false);
			this._filterModel.setProperty("/bAllowPublish", false);
			this._filterModel.setProperty("/bAllowDepublish", false);
			this._filterModel.setProperty("/sSelectionMode", "None");

			this._oDialog = new Dialog({
				busyIndicatorDelay: 0,
				content: oView,
				verticalScrolling: false,
				contentHeight: "100%",
				contentWidth: "80%",
				showHeader: false,
				// title: "TODO Title?",
				horizontalScrolling: false,
				afterClose: function() {
					that._oDialog.destroy();
					that._oDialog = null;

					if (fnAfterDialogClose && typeof(fnAfterDialogClose) === "function") {
						fnAfterDialogClose();
					}
				},
				buttons: [new Button({
					text: "Close",
					visible: true,
					press: function() {
						that._oDialog.close();
					}

				})]
			});
			this._oDialog.addStyleClass("sapUiNoContentPadding");
			this._oDialog.addStyleClass(MISDevice.getContentDensityClass());
			oCallerView.addDependent(this._oDialog);
		},

		// The parameter sType is passed to the filter. It holds the ID of the calling object.
		// . ReportDefinitionID,
		// . ReportTemplateID
		showInDialog: function(sType) {

			let aFilters = [];
			this._sType = sType;
			this.bindPublishingYear();
			aFilters.push(new Filter("OriginArea", FilterOperator.EQ, constants.ORIGIN_AREAS
				.ADMIN)); // Default filter for admin area

			//when used from the "where used" links then we want to search all solutions
			aFilters.push(new Filter({
				filters: [
					new Filter("MISSolutionID", FilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new Filter("MISSolutionID", FilterOperator.EQ, constants.MIS_SOLUTIONS.PR),
					new Filter("MISSolutionID", FilterOperator.EQ, constants.MIS_SOLUTIONS.WR)
				],
				and: false
			}));

			aFilters.push(new Filter(sType, FilterOperator.EQ, this._sID)); // Default filter for admin area
			aFilters.push(new Filter("PeriodID", FilterOperator.EQ, constants.PERIODS
				.CURRENT_ID)); // Default filter for admin area
			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(constants.PERIODS.CURRENT_ID), {
				filters: aFilters
			});
			this._oTable.bindRows(mBindingInfo, true);
			this._oTable.setNoData("No Data");
			this._oDialog.open();
		}

	});

	IndicatorsController.createDialog = function(oRouter, oCallerView, oCallingObject, sType, fnAfterDialogClose) {
		let sID = oCallingObject.ID;
		let sName = oCallingObject.Subject;
		let sViewPath = "mis.features.explorer.main.Indicators";
		let oView = sap.ui.xmlview(sViewPath);
		let oController = oView.getController();
		oController._initializeDialog(oRouter, oView, sID, sName, oCallerView, sType, fnAfterDialogClose);
		return oController;
	};

	return IndicatorsController;
});