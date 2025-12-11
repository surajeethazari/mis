sap.ui.define([
	"mis/common/controller/BaseAdminController",
	"mis/common/constants/constants",
	"mis/common/valuehelps/ValueHelps",
	"sap/m/Token",
	"sap/m/Tokenizer",
	"mis/common/textObject/formatter",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/m/Button",
	"sap/m/Dialog",
	"mis/common/routing/MISRouter",
	"mis/common/util/MISDevice",
	"sap/ui/export/library"
], function(BaseAdminController, constants, ValueHelps, Token, Tokenizer, formatter, JSONModel, Filter, Button, Dialog, MISRouter,
	MISDevice, exportLibrary) {
	"use strict";

	let ReportTemplateController = BaseAdminController.extend("mis.features.setup.main.ReportTemplates", {

		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._oTable = this.byId("reportTemplatesTable");
			this.sDataPath = "/ReportTemplateSet";
			this._bRouterCall = true;
			this._nVisibleRows = 0;
			this._oViewModel.setProperty("/exploreEditable", false);
			this._filterModel = new JSONModel({
				bShowReportDefValueHelp: true,
				bShowReportDefSelect: false,
				bShowReportTemplValueHelp: true,
				bShowReportTemplSelect: false,
				bShowOrgUnitValueHelp: true,
				bShowSubLevelSelect: true,
				bAllowCreate: true,
				bShowFilterBar: true
			});
			this.getView().setModel(this._filterModel, "filterModel");

			let oRouter = this.getRouter();
			this._oRouter = oRouter;
			if (oRouter) {
				oRouter.attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP_REPORT_TEMPLATES, this.onNavigatedTo,
					this);
			} else {
				this._bRouterCall = false;
			}

			MISDevice.showNotOptimizedErrorOnMobile();
		},


		getDefaultBindingInfo: function() {
			return {
				path: this.sDataPath,
				parameters: {
					expand: "",
					columnConfig: this.createColumnConfig(),
					viewName: this.getView().sViewName,
					source: "Setup"
				}
			};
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

		onSearch: function(oEvent) {
			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: this.createFilters()
			});
			this._oTable.bindRows(mBindingInfo, true);
			this._oTable.setNoData("No Data");
		},

		onShowReportTemplate: function(oEvent) {
			let oReportTemplate = oEvent.getSource().getBindingContext().getObject();
			if (this._bRouterCall) {
				this.getOwnerComponent().getTextObjectDialogHelper().showReportTemplate(oReportTemplate.ID);
			} else {
				sap.m.URLHelper.redirect(this._oRouter.fullUrlForReportTemplate(oReportTemplate.ID),
					true);
			}
			oEvent.preventDefault();
		},

		onShowReportDefinition: function(oEvent) {
			let oReportTemplate = oEvent.getSource().getBindingContext().getObject();

			if (this._bRouterCall) {
				this.getOwnerComponent().getTextObjectDialogHelper().showReportDefinition(oReportTemplate
					.ReportDefinitionID);
			} else {
				sap.m.URLHelper.redirect(this._oRouter.fullUrlForReportDefinition(oReportTemplate.ReportDefinitionID),
					true);
			}
			oEvent.preventDefault();
		},

		onCreateNewReportTemplate: function() {
			this.getOwnerComponent().getTextObjectDialogHelper().createReportTemplate();
		},

		_needsOriginAreaFilter: function() {
			return false;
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
				label: i18Model.getText("generalAllowedMISSolutionDefinition"),
				type: EdmType.String,
				property: "MISSolID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalAllowedMISSolutionTemplate"),
				type: EdmType.String,
				property: "MISSolTemplates",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTitle"),
				type: EdmType.String,
				property: "Subject",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateTemplateTypeLabelText"),
				type: EdmType.String,
				property: "TemplateType",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalReportDefinition"),
				type: EdmType.String,
				property: "ReportDefinitionSubject",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateRepDefStatusLabelText"),
				type: EdmType.String,
				property: "ReportDefinitionStatus",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateReportTechLabelText"),
				type: EdmType.String,
				property: "ReportTechType",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalAllowedPublishingLabelText"),
				type: EdmType.String,
				property: "PublishMode",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportIDLabelText"),
				type: EdmType.String,
				property: "ReportID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("indicatorDefaultPublishLabelText"),
				type: EdmType.String,
				property: "DefaultPublishingGroup",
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
				label: i18Model.getText("generalDefOwner"),
				type: EdmType.String,
				property: "ReportDefinitionOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDescription"),
				type: EdmType.String,
				property: "Description",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("reportTemplateEnforcePerdiodVariableCheckBoxText"),
				type: EdmType.String,
				property: "PeriodVarText",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalLastChangedLabelText"),
				type: EdmType.String,
				property: ["ChangedAt", "ChangedByFirstName", "ChangedByLastName"],
				template: "{0} by {1} {2}",
				width: 20
			});

			return aCols;

		},

		_initializeDialog: function(oRouter, oView, sID, sName, oCallerView, sType, fnAfterDialogClose) {
			let that = this;
			this._oRouter = oRouter;
			this._oCallerView = oCallerView;
			this._sID = sID;


			this.oFilterBar.setState({
				filters: [{
					sPath: "ReportDefinitionID",
					sOperator: "EQ",
					oValue1: sID
				}]
			}, true);

			this._filterModel.setProperty("/bShowOrgUnitValueHelp", false);

			this._filterModel.setProperty("/bShowOrgUnitValueHelp", false);
			this._filterModel.setProperty("/bAllowCreate", false);
			this._filterModel.setProperty("/bShowSubLevelSelect", false);
			this._filterModel.setProperty("/bShowFilterBar", false);
			if (sType === "ReportDefinition") {
				this._filterModel.setProperty("/bShowReportDefValueHelp", false);
				this._filterModel.setProperty("/bShowReportDefSelect", true);
			}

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
			//aFilters.push(new Filter("MISSolutionIDFilter", sap.ui.model.FilterOperator.EQ, this._sSolutionID)); // Default filter for admin area
			aFilters.push(new Filter(sType, sap.ui.model.FilterOperator.EQ, this
				._sID)); // Default filter for admin area
			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: aFilters
			});
			this._oTable.bindRows(mBindingInfo, true);
			this._oTable.setNoData("No Data");
			this._oDialog.open();
		},

		_formatterUrlForReportTemplate: function(sID) {
			return this._oRouter.urlForReportTemplate(sID);
		},

		_formatterUrlForReportDefinition: function(sID) {
			return this._oRouter.urlForReportDefinition(sID);
		},

	});

	//IndicatorsController.createDialog = function(oCallerView, sType, fnAfterDialogClose) {
	ReportTemplateController.createDialog = function(oRouter, oCallerView, oCallingObject, sType, fnAfterDialogClose) {
		let sID = oCallingObject.ID;
		let sName = oCallingObject.Subject;
		let sViewPath = "mis.features.setup.main.ReportTemplates";
		let oView = sap.ui.xmlview(sViewPath);
		let oController = oView.getController();
		oController._initializeDialog(oRouter, oView, sID, sName, oCallerView, sType, fnAfterDialogClose);

		return oController;
	};

	return ReportTemplateController;
});