sap.ui.define([
	"mis/common/controller/BaseAdminController",
	"mis/common/valuehelps/ValueHelps",
	"sap/m/Token",
	"sap/m/Tokenizer",
	"mis/common/textObject/formatter",
	"sap/m/MessageToast",
	"mis/common/table/TableUtil",
	"mis/common/constants/constants",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/Button",
	"sap/m/Dialog",
	"mis/features/indicatorVariant/IndicatorWizard.controller",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/util/MISDevice",
	"sap/ui/export/library"
], function(BaseAdminController, ValueHelps, Token, Tokenizer, formatter, MessageToast, TableUtil, constants,
	Filter, FilterOperator,
	Button, Dialog, IndicatorWizard, JSONModel, MISRouter, MISDevice, exportLibrary) {
	"use strict";

	let IndicatorsController = BaseAdminController.extend("mis.features.setup.main.Indicators", {

		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._sMISSolutionID = constants.MIS_SOLUTIONS.A2A;
			this._bRouterCall = true;
			this._oTable = this.byId("indicatorReportTable");
			this.sDataPath = "/IndicatorVariantSet";
			this._oViewModel.setProperty("/exploreEditable", false);

			this._filterModel = new JSONModel({
				bShowReportDefValueHelp: true,
				bShowReportDefSelect: false,
				bShowReportTemplValueHelp: true,
				bShowReportTemplSelect: false,
				bShowOrgUnitValueHelp: true,
				bShowSubLevelSelect: true,
				bAllowCreate: true,
				bShowFilterBar: true,
				bPIVMode: true
			});
			this.getView().setModel(this._filterModel, "filterModel");

			// filter for Solution ID
			this._updatePeriod();

			let oRouter = this.getRouter();
			if (oRouter) {
				oRouter.attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP_INDICATORS, this.onNavigatedTo, this);
			} else {
				this._bRouterCall = false;
			}

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		getDefaultBindingInfo: function(sSelectedPeriod) {
			this._filterModel.setProperty("/sMisSolution", this._sMISSolutionID);
			return {
				path: this.sDataPath,
				parameters: {
					expand: "AccessCount",
					columnConfig: this.createColumnConfig(),
					viewName: this.getView().sViewName,
					source: "Setup"
				}
			};
		},

		onNavigatedTo: function() {
			BaseAdminController.prototype.onNavigatedTo.apply(this, arguments);
			this.oFilterBar.whenStateSettled().then(function(mState) {
				this._sMISSolutionID = this.oFilterBar.getItemControl("Solution").getSelectedKey() || constants
					.MIS_SOLUTIONS.A2A;
				this._updatePeriod();
				if (mState) {
					let mFilter = (mState.filters || []).concat(mState.controlFilters || []).find(function(
						mFilter) {
						return mFilter.sPath === "PeriodID";
					});
					if (mFilter) {
						this.oFilterBar.getItemControl("PeriodPlusEmpty").setSelectedKey(mFilter.oValue1);
					}
				}
			}.bind(this));
		},

		onValRangeChanged: function(oEvent) {
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		onSearch: function(oEvent) {
			if (this._missingOrgIDFilter()) {
				return;
			}
			if (this._missingMandatoryValidityRangeFilter()) {
				return;
			}

			//switch back to display mode when starting search
			this._oTable.setEditMode(false, true);

			// Only allow editing in current and future
			this._oTable.setEnableEdit(false);
			let sSelectedPeriod = this.oFilterBar.getFilterValue("PeriodID");
			if (sSelectedPeriod === constants.PERIODS.CURRENT_ID || sSelectedPeriod === constants.PERIODS.FUTURE_ID) {
				this._oTable.setEnableEdit(true);
			}


			if (sSelectedPeriod === constants.PERIODS.FUTURE_ID || sSelectedPeriod === null) {
				this.sDataPath = "/IndicatorVariantSet";
				this._filterModel.setProperty("/bPIVMode", false);
			} else {
				this.sDataPath = "/IndicatorPeriodVariantSet";
				this._filterModel.setProperty("/bPIVMode", true);
			}

			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				path: this.sDataPath,
				filters: this.createFilters()
			});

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

		onSolutionChanged: function() {
			this._sMISSolutionID = this.oFilterBar.getItemControl("Solution").getSelectedKey();
			this._resetSelectedOrgUnit();
			this._updatePeriod();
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

		onCreateNewIndicator: function(oEvent) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let aAllowedSolutions = [constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR, constants.MIS_SOLUTIONS
				.WR
			];
			this._selectOrgUnit(aAllowedSolutions, constants.ORGUNIT_AUTH_FIELDS.AUTH_EDIT_INDICATORS).then(function(
				mSelectedOrgUnit) {
				let oIndicatorWizard = IndicatorWizard.createController({
						undefined: this.getModel(),
						vh: this.getModel("vh"),
						i18n: this.getModel("i18n"),
						textObjectRules: this.getModel("textObjectRules"),
						message: this.getModel("message"),
						userContext: this.getModel("userContext"),
						periodsModel: this.getModel("periodsModel"),
						rules: this.getModel("rules")
					},
					function() {
						// debugger
						//on dialog close
					});
				oIndicatorWizard.setDataReference(mSelectedOrgUnit.MISSolutionID, mSelectedOrgUnit.OrgID,
					mSelectedOrgUnit.PeriodID,
					mSelectedOrgUnit.OrgName);
				oIndicatorWizard.setRouter(this.getRouter());
				oIndicatorWizard.setTitle(oBundle.getText("reportTemplateNewIndicatorButtonText"));
				oIndicatorWizard.setDefaultTitle(oBundle.getText("indicatorNewIndicatorReportDefaultTitle"));
				oIndicatorWizard.setReportTypeKPI();
				oIndicatorWizard.showDialog();
			}.bind(this));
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
			oEvent.preventDefault();
		},

		// Displaying Report Template KPI Dialog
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
		// Displaying Report Template DD Dialog
		onShowReportTemplateDD: function(oEvent) {
			let oReportTemplate = oEvent.getSource().getBindingContext().getObject();
			if (this._bRouterCall) {
				this.getOwnerComponent().getTextObjectDialogHelper().showReportTemplate(oReportTemplate
					.DrilldownTemplateID);
			} else {
				sap.m.URLHelper.redirect(this._oRouter.fullUrlForReportTemplate(oReportTemplate.DrilldownTemplateID),
					true);
			}
		},
		// Displaying Report Template T&F Dialog
		onShowReportTemplateTF: function(oEvent) {
			let oReportTemplate = oEvent.getSource().getBindingContext().getObject();
			if (this._bRouterCall) {
				this.getOwnerComponent().getTextObjectDialogHelper().showReportTemplate(oReportTemplate
					.TargetForecastTemplateID);
			} else {
				sap.m.URLHelper.redirect(this._oRouter.fullUrlForReportTemplate(oReportTemplate.TargetForecastTemplateID),
					true);
			}
		},

		onShowIndicator: function(oEvent) {
			let oOnDialogClosed = null;
			let oIndicator = oEvent.getSource().getBindingContext().getObject();
			let bIsPIV = oIndicator.__metadata.type.indexOf(".IndicatorPeriodVariant") > -1;

			if (this._bRouterCall) {
				let oDialogHelper = this.getOwnerComponent().getTextObjectDialogHelper();
				if (bIsPIV) {
					oOnDialogClosed = oDialogHelper.showPeriodIndicatorVariantSetup(oIndicator.MISSolutionID, oIndicator
						.ID, oIndicator.PeriodID);
				} else {
					oOnDialogClosed = oDialogHelper.showIndicatorVariantSetup(oIndicator.MISSolutionID, oIndicator.ID,
						oIndicator.PeriodID);
				}

				this._refreshTextObjectsByID(oOnDialogClosed, oIndicator.ID);

			} else {
				if (bIsPIV) {
					sap.m.URLHelper.redirect(this._oRouter.fullUrlForPeriodIndicatorVariantSetup(oIndicator.ID,
							oIndicator.MISSolutionID, oIndicator.PeriodID),
						true);
				} else {
					sap.m.URLHelper.redirect(this._oRouter.fullUrlForIndicatorVariantSetup(oIndicator.ID, oIndicator
							.MISSolutionID, oIndicator.PeriodID),
						true);
				}
			}
		},

		onValueHelpOrgUnitInIndicator: function(oEvent) {
			let sValRange = this.byId("filterBar").getItemControl("ValRange").getValue();
			let sPeriod = this.byId("filterBar").getItemControl("PeriodPlusEmpty").getSelectedKey();
			if (sValRange === "" && sPeriod === "") {
				return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValidityRangeMessageToast"));
			}
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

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
				label: i18Model.getText("generalNotifications"),
				type: EdmType.String,
				property: "NotificationText",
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
				property: "OrgNameShared",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTitle"),
				type: EdmType.String,
				property: ["exportSubject", "SubjectConcatenated"],
				template: "{0} {1}",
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
			if (this._sMISSolutionID !== constants.MIS_SOLUTIONS.WR && this._sMISSolutionID !== constants.MIS_SOLUTIONS.PR) {
				aCols.push({
					label: i18Model.getText("generalStrategicPillars"),
					type: EdmType.String,
					property: "StrategicPillar",
					width: 20
				});
			}
			aCols.push({
				label: i18Model.getText("generalDefOwner"),
				type: EdmType.String,
				property: "DefinitionOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalReportDefinition"),
				type: EdmType.String,
				property: "ReportDefinition",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorOpenAsInitialTabLabelText"),
				type: EdmType.String,
				property: "InitialTab",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorAdditionalTabs"),
				type: EdmType.String,
				property: "AdditionalTemplates",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorGenerateINDLabelText"),
				type: EdmType.String,
				property: "GeneratingMethodKPI",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorGenerateDDLabelText"),
				type: EdmType.String,
				property: "GeneratingMethodDD",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorGenerateTFLabelText"),
				type: EdmType.String,
				property: "GeneratingMethodTF",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateGeneralINDLabel"),
				type: EdmType.String,
				property: "ReportTemplate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateGeneralDDLabel"),
				type: EdmType.String,
				property: "DrilldownTemplate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateGeneralTFLabel"),
				type: EdmType.String,
				property: "TargetForecastTemplate",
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
				label: i18Model.getText("indicatorReportAppIDIND"),
				type: EdmType.String,
				property: "ReportIDMain",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorReportAppIDDDLabel"),
				type: EdmType.String,
				property: "ReportIDDrilldown",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorReportAppIDTFLabel"),
				type: EdmType.String,
				property: "ReportIDTargetForecast",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorDefaultPublishLabelText"),
				type: EdmType.String,
				property: "DefaultPublishingGroup",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorDisablePublishinGroupTooltip"),
				type: EdmType.String,
				property: "PublishDisabled",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorExtraPublishLabelText"),
				type: EdmType.String,
				property: "ExtraPublishingGroup",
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
				label: i18Model.getText("actionPublishingPeriodFilterItemLabel"),
				type: EdmType.String,
				property: "PeriodName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalMessage"),
				type: EdmType.String,
				property: "PublishingMessage",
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
		_updatePeriod: function() {
			let oControl = this.oFilterBar.getItemControl("PeriodPlusEmpty");
			let mBindingInfo = oControl.getBindingInfo("items");

			mBindingInfo.path = "periodsModel>/aPeriods" + this._sMISSolutionID;
			oControl.bindItems(mBindingInfo);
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
			this._filterModel.setProperty("/bAllowCreate", false);
			this._filterModel.setProperty("/bShowSubLevelSelect", true);
			this._filterModel.setProperty("/bShowFilterBar", false);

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
		// . We assume that the period in the where-used feature is always the current period, therefore we are calling the IndicatorPeriodVariantSet
		showInDialog: function(sType) {
			let aFilters = [];
			this.sDataPath = "/IndicatorPeriodVariantSet";
			this._filterModel.setProperty("/bPIVMode", true);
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

			aFilters.push(new Filter(sType, FilterOperator.EQ, this._sID)); // Default filter for Template or Definition
			aFilters.push(new Filter("PeriodID", FilterOperator.EQ, constants.PERIODS
				.CURRENT_ID)); // Default filter for Period
			aFilters.push(new Filter("Inactive", FilterOperator.EQ, false)); //only active entries

			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: aFilters
			});
			this._oTable.bindRows(mBindingInfo, true);
			this._oTable.setNoData("No Data");
			this._oDialog.open();

		},

		_formatterUrlForIndicators: function(sID, sMISSolutionID, sPeriodID) {
			if (sPeriodID === constants.PERIODS.FUTURE_ID) {
				return this.getRouter().urlForIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			} else {
				return this.getRouter().urlForPeriodIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			}
		},

		_formatterUrlForReportDefinition: function(sID) {
			return this.getRouter().urlForReportDefinition(sID);
		},

		_formatterUrlForReportTemplate: function(sID) {
			return this.getRouter().urlForReportTemplate(sID);
		}
	});

	IndicatorsController.createDialog = function(oRouter, oCallerView, oCallingObject, sType, fnAfterDialogClose) {
		let sID = oCallingObject.ID;
		let sName = oCallingObject.Subject;
		let sViewPath = "mis.features.setup.main.Indicators";
		let oView = sap.ui.xmlview(sViewPath);
		let oController = oView.getController();
		oController._initializeDialog(oRouter, oView, sID, sName, oCallerView, sType, fnAfterDialogClose);

		return oController;
	};

	return IndicatorsController;
});