sap.ui.define([
	"mis/features/textObjectLinking/TextObjectLinkDialog",
	"mis/common/util/Dialogs",
	"mis/common/controls/utils/RequestUtil", "sap/ui/model/json/JSONModel",
	"mis/common/util/MISDevice", "sap/ui/model/Sorter", "sap/ui/model/Filter",
	"sap/ui/model/FilterOperator", "sap/m/Button", "sap/m/MenuButton", "sap/m/Menu", "sap/m/MenuItem",
	"mis/common/util/MessageUtil",
	"mis/common/textObject/formatter", "mis/common/constants/constants"
], function(
	TextObjectLinkDialog,
	Dialogs,
	RequestUtil, JSONModel,
	MISDevice, Sorter, Filter,
	FilterOperator, Button, MenuButton, Menu, MenuItem, MessageUtil,
	formatter, constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let QuickAddDialog = TextObjectLinkDialog.extend("mis.features.textObjectLinking.QuickAddDialog", {
		renderer: "sap.m.DialogRenderer"
	});



	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	QuickAddDialog.prototype.init = function() {
		TextObjectLinkDialog.prototype.init.apply(this, arguments);
		if (this.getTitle() !== "strategicPillars") {
			this.bindProperty("title", "i18n>quickAddDialogTitleDefault");
		} else {
			this.bindProperty("title", "i18n>quickAddDialogSPTitleDefault");
		}
		this.addStyleClass("misQuickAddDialog");

		this._oViewModel.setProperty("/bShowRiskRiskIssueCreateButton", false);
		this._oViewModel.setProperty("/bShowRiskTrmCreateButton", false);
	};



	////////////////////////////////////////////// Overwritten Methods /////////////////////////////////////////////

	QuickAddDialog.prototype.open = function(fnObjectsSelected) {
		TextObjectLinkDialog.prototype.open.apply(this, arguments);

		// This is needed so that AuthDisplayTitleOnly objects are selectable
		this.getModel("viewModel").setProperty("/bIsQuickAdd", true);

		// Depending on whether MISSolutionID, OrgID and PeriodID are set, show steps
		const sObjectType = this.getObjectType();
		const sPeriodID = this.getPeriodID();
		const sMISSolutionID = this.getSolutionID();
		const sOrgID = this.getOrgID();

		if (!sObjectType || !sPeriodID || !sMISSolutionID || !sOrgID || !fnObjectsSelected) {
			// This should not be reached.
			setTimeout(function() {
				Dialogs.errorMessage("Wrong context values set for selecting objects. Please contact support.");
			}, 0);
			this.close();
		}
	};

	QuickAddDialog.prototype.reload = function() {
		return this._whenContentLoaded()
			.then(this.placeFragment.bind(this))
			.then(this._bindList.bind(this))
			.then(this.markObjects.bind(this));
	};


	QuickAddDialog.prototype.markObjects = function(aContexts) {
		if (this.getSelectedTab() !== "strategicPillars") {
			aContexts.forEach(function(oContext) {
				const bOnOverview = oContext.getProperty("OverviewPosition") < 9999;
				if (bOnOverview) {
					oContext.getModel().setProperty("_enabled", !bOnOverview, oContext, true);
					oContext.getModel().setProperty("_iconVisible", bOnOverview, oContext, true);
					const sIcon = bOnOverview ? "sap-icon://words/onperspective" : "";
					oContext.getModel().setProperty("_icon", sIcon, oContext, true);

					//oContext.getModel().setProperty("_selected", false, oContext);
				}
			});
		} else {
			aContexts.forEach(function(oContext) {
				const bOnStrategicPillar = oContext.getProperty("StrategicPillarsPosition") < 9999;
				if (bOnStrategicPillar) {
					oContext.getModel().setProperty("_enabled", !bOnStrategicPillar, oContext, true);
					oContext.getModel().setProperty("_iconVisible", bOnStrategicPillar, oContext, true);
					const sIcon = bOnStrategicPillar ? "sap-icon://words/onstrategicpillar" : "";
					oContext.getModel().setProperty("_icon", sIcon, oContext, true);

					//oContext.getModel().setProperty("_selected", false, oContext);
				}
			});
		}
	};

	QuickAddDialog.prototype.onItemPress = function(oEvent) {
		const oContext = oEvent.getSource().getBindingContext("vh");
		let bSelected = oContext.getProperty("_selected");

		if (oEvent.getParameter("selected") === undefined) { //if lineitem was clicked, not checkbox
			oContext.getModel().setProperty("_selected", !bSelected, oContext);
			bSelected = !bSelected;
		}

		// Store original path to entity on OData service
		const sURI = oContext.getProperty("__metadata/uri");
		const sPath = sURI.substring(sURI.lastIndexOf("/"));
		oContext.getModel().setProperty("_odataPath", sPath, oContext);

		this._selectionCount(bSelected ? 1 : -1);
	};

	QuickAddDialog.prototype.addDialogButtons = function() {
		this._oCreateButton = new Button({
			text: "{i18n>generalNewButtonText}",
			press: this._onPressCreate.bind(this),
			visible: {
				parts: ["viewModel>/bCreateButtonVisible", "viewModel>/bShowRiskRiskIssueCreateButton"],
				formatter: function(b1, b2) {
					return b1 && !b2;
				}
			},
			enabled: "{viewModel>/bNoItemsSelected}"
		});
		this._oCreateRiskRiskIssueButton = new MenuButton({
			text: "{i18n>generalNewButtonText}",
			visible: {
				parts: ["viewModel>/bCreateButtonVisible", "viewModel>/bShowRiskRiskIssueCreateButton"],
				formatter: function(b1, b2) {
					return b1 && b2;
				}
			},
			enabled: "{viewModel>/bNoItemsSelected}",
			menu: new Menu({
				// itemSelected: this._onPressCreate.bind(this),
				items: [
					new MenuItem({
						text: "{i18n>quickAddDialogCreateRiskButton}",
						press: this._onPressCreate.bind(this, constants.TEXT_OBJECT_TYPES.RISK),
						enabled: "{viewModel>/bShowRiskSelectorButton}"
					}),
					new MenuItem({
						text: "{i18n>quickAddDialogCreateRiskIssueButton}",
						press: this._onPressCreate.bind(this, constants.TEXT_OBJECT_TYPES.RISKISSUE),
						enabled: "{viewModel>/bShowIssuesSelectorButton}"
					}),
					new MenuItem({
						text: "{i18n>quickAddDialogCreateRiskTrmButton}",
						press: this._onPressCreate.bind(this, constants.TEXT_OBJECT_TYPES.TRMRISK),
						enabled: "{viewModel>/bShowTRMSelectionButton}"
					})
				]
			})
		});


		this.addButton(new Button({
			text: "{i18n>appOKButtonText}",
			press: this._onPressOK.bind(this),
			enabled: "{= !${viewModel>/bNoItemsSelected}}",
			visible: "{viewModel>/bOKButtonVisible}"
		}));

		this.addButton(this._oCreateButton);
		this.addButton(this._oCreateRiskRiskIssueButton);

		this.addButton(new Button({
			text: "{i18n>appCancelButtonText}",
			press: this._onPressCancel.bind(this)
		}));
	};


	QuickAddDialog.prototype.placeFragment = function(vFragment) {
		if (Array.isArray(vFragment)) {
			vFragment.forEach(this.addContent.bind(this));
		} else {
			this.addContent(vFragment);
		}
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	QuickAddDialog.prototype.setRouter = function(oRouter) {
		this._oViewModel.setProperty("/bCreateButtonVisible", !!oRouter);
		return this.setProperty("router", oRouter, true);
	};


	QuickAddDialog.prototype.setObjectType = function(sObjectType) {
		// Set Title and show second create button based on object type
		let sSelectedTab = this.getSelectedTab();
		let bShowRiskRiskIssueCreateButton = false;
		let bShowRiskTrmCreateButton = false;
		let sTitlePath = sSelectedTab !== 'strategicPillars' ? "i18n>quickAddDialogTitleDefault" : "i18n>quickAddDialogSPTitleDefault";
		let sCreateButtonTitle = "i18n>generalNewButtonText";

		switch (sObjectType) {
			case constants.TEXT_OBJECT_TYPES.ACTION:
				sTitlePath = sSelectedTab !== 'strategicPillars' ? "i18n>quickAddDialogTitleAction" : "i18n>quickAddDialogSPTitleAction";
				break;

			case constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE:
				sTitlePath = sSelectedTab !== 'strategicPillars' ? "i18n>quickAddDialogTitleStrategicObjective" : "i18n>quickAddDialogSPTitleStrategicObjective";
				break;

			case constants.TEXT_OBJECT_TYPES.RISK:
			case constants.TEXT_OBJECT_TYPES.RISKISSUE:
			case constants.TEXT_OBJECT_TYPES.TRMRISK:
			case constants.TEXT_OBJECT_TYPES.CHART:
				bShowRiskRiskIssueCreateButton = true;
				bShowRiskTrmCreateButton = true;
				sCreateButtonTitle = "i18n>quickAddDialogCreateRiskButton";
				sTitlePath = sSelectedTab !== 'strategicPillars' ? "i18n>quickAddDialogTitleRisk" : "i18n>quickAddDialogSPTitleRisk";
				break;

			case constants.TEXT_OBJECT_TYPES.INDICATOR:
				sTitlePath = sSelectedTab !== 'strategicPillars' ? "i18n>quickAddDialogTitleIndicator" : "i18n>quickAddDialogSPTitleIndicator";
				break;

			case constants.TEXT_OBJECT_TYPES.ACTIVITY:
				sTitlePath = "i18n>quickAddDialogSPTitleActivities";
				break;
		}
		this.bindProperty("title", sTitlePath);
		this._oViewModel.setProperty("/bShowRiskRiskIssueCreateButton", bShowRiskRiskIssueCreateButton);
		this._oViewModel.setProperty("/bShowRiskTrmCreateButton", bShowRiskTrmCreateButton);
		this._oCreateButton.bindProperty("text", sCreateButtonTitle);
		this.getModel("viewModel").setProperty("/sObjectType", sObjectType);
		return this.setProperty("objectType", sObjectType, true);
	};



	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	QuickAddDialog.prototype._onPressCreate = function(bRiskIssue) {
		const oRouter = this.getRouter();
		const sPeriodID = this.getPeriodID();
		const sOrgID = this.getOrgID();
		let mQuery = '';
		if (this.getSelectedTab() !== "strategicPillars") {
			mQuery = {
				overview: true
			};
		} else {
			mQuery = {
				strategicPillar: true
			};
		}


		switch (this.getObjectType()) {
			case constants.TEXT_OBJECT_TYPES.RISK:
			case constants.TEXT_OBJECT_TYPES.RISKISSUE:
			case constants.TEXT_OBJECT_TYPES.TRMRISK:
				if (bRiskIssue === constants.TEXT_OBJECT_TYPES.RISKISSUE) {
					oRouter.navToNewRiskIssue(constants.MIS_SOLUTIONS.A2A, sPeriodID, sOrgID, mQuery);
				} else if (bRiskIssue === constants.TEXT_OBJECT_TYPES.RISK) {
					oRouter.navToNewRisk(constants.MIS_SOLUTIONS.A2A, sPeriodID, sOrgID, mQuery);
				} else {
					oRouter.navToNewTaskRisk(constants.MIS_SOLUTIONS.A2A, sPeriodID, sOrgID, mQuery);
				}
				break;

			case constants.TEXT_OBJECT_TYPES.ACTION:
				oRouter.navToNewAction(constants.MIS_SOLUTIONS.A2A, sPeriodID, sOrgID, mQuery);
				break;

			case constants.TEXT_OBJECT_TYPES.INDICATOR:
				if (this.getSelectedTab() !== "strategicPillars") {
					oRouter.navToNewIndicatorFromOverview(constants.MIS_SOLUTIONS.A2A, sOrgID);
				} else {
					oRouter.navToNewIndicatorFromStrategicPillarOverview(constants.MIS_SOLUTIONS.A2A, sOrgID);
				}
				break;

			case constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE:
				oRouter.navToNewStrategicObjective(constants.MIS_SOLUTIONS.A2A, sPeriodID, sOrgID, mQuery);
				break;

			case constants.TEXT_OBJECT_TYPES.ACTIVITY:
				oRouter.navToNewActivity(constants.MIS_SOLUTIONS.A2A, sPeriodID, sOrgID, mQuery);
				break;

			default:
			case constants.TEXT_OBJECT_TYPES.CHART:
				// Not possible
				break;

		}
		this.close();
	};


	QuickAddDialog.prototype._onPressOK = function() {
		this._fnObjectsSelected(this.getSelectedObjects());
		this.close();
	};


	QuickAddDialog.prototype._onPressCancel = function() {
		this.close();
	};



	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	////////////////////////////////////////////////// Formatters //////////////////////////////////////////////////


	return QuickAddDialog;

});