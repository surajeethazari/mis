sap.ui.define([
	"mis/features/textObjectLinking/TextObjectLinkDialog",
	"mis/common/util/Dialogs",
	"sap/ui/core/mvc/XMLView",
	"sap/m/Wizard", "sap/m/WizardStep",
	"mis/common/textObject/RelatedObjectsUtil",
	"sap/m/Text", "sap/m/Button", "sap/base/Log",
	"mis/common/constants/constants"
], function(
	TextObjectLinkDialog,
	Dialogs,
	XMLView,
	Wizard, WizardStep,
	RelatedObjectsUtil,
	Text, Button, Log,
	constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let TextObjectDialog = TextObjectLinkDialog.extend("mis.features.textObjectLinking.TextObjectDialog", {
		metadata: {
			properties: {
				selectableSolutionIDs: {
					type: "string[]",
					defaultValue: [constants.MIS_SOLUTIONS.A2A]
				}
			}
		},

		renderer: "sap.m.DialogRenderer"
	});



	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	TextObjectDialog.prototype.init = function() {
		TextObjectLinkDialog.prototype.init.apply(this, arguments);
		this.bindProperty("title", "i18n>relateObjectDialogTitleDefault");
		this.addStyleClass("misRelateObjectDialog");

		this._bRiskIssuesAvailable = false;
		this._pRelatedObjects = {};

		this._oFirstStep = new WizardStep({
			title: "{i18n>relateObjectDialogStep1Title}",
			complete: this._onStepCompleted.bind(this, 0),
			validated: false
		});
		this._oFirstStep.addStyleClass("mislinkingWizardStep");
		this._oSecondStep = new WizardStep({
			title: "{i18n>relateObjectDialogStep2TitleDefault}",
			complete: this._onStepCompleted.bind(this, 2),
			validated: false
		});
		this._oSecondStep.addStyleClass("mislinkingWizardStep");

		this._oWizard = new Wizard(this.getId() + "linkingWizard", {
			stepActivate: this._onStepActivate.bind(this),
			steps: [
				this._oFirstStep, this._oSecondStep
			]
		});
		this._oWizard.addStyleClass("misLinkingWizard");

		// Page Container needed for scrolling between steps
		// Also leads to fixation of the ProgressNavigator
		let oPage = new sap.m.Page({
			enableScrolling: false,
			showHeader: false,
			id: "wizardContentPage",
			content: [
				this._oWizard
			]
		});

		this.setBusyIndicatorDelay(0);
		this.setBusy(true);
		this.addContent(oPage);
	};




	////////////////////////////////////////////// Overwritten Methods /////////////////////////////////////////////

	TextObjectLinkDialog.prototype.reload = function() {
		return this._loadStep1()
			.then(this._gotoStep1.bind(this));
	};

	TextObjectDialog.prototype.open = function(fnObjectsSelected) {
		TextObjectLinkDialog.prototype.open.apply(this, arguments);

		// Depending on whether MISSolutionID, OrgID and PeriodID are set, show steps
		const sObjectType = this.getObjectType();
		const sPeriodID = this.getPeriodID();
		const sMISSolutionID = this.getSolutionID();

		if (!sObjectType || !sPeriodID || !sMISSolutionID || !fnObjectsSelected) {
			// This should not be reached.
			setTimeout(function() {
				Dialogs.errorMessage("Wrong context values set for selecting objects. Please contact support.");
			}, 0);
			this.close();
		}
	};



	TextObjectDialog.prototype.markObjects = function(aContexts) {
		let fabArray = this.getFavArray();
		aContexts.forEach(function(oContext) {
			const bOnOverview = oContext.getProperty("OverviewPosition") < 9999;
			fabArray.forEach(function(id) {
				if (id === oContext.getObject().ID) {
					oContext.getModel().setProperty("_enabled", false, oContext, true);
				};
			});
		});
	};

	TextObjectDialog.prototype.onItemPress = function(oEvent) {
		const oContext = oEvent.getSource().getBindingContext("vh");
		let bSelected = oContext.getProperty("_selected");

		if (oEvent.getParameter("selected") === undefined) { //if lineitem was clicked, not checkbox
			oContext.getModel().setProperty("_selected", !bSelected, oContext);
			bSelected = !bSelected;
		}

		this._selectionCount(bSelected ? 1 : -1);
	};

	TextObjectDialog.prototype.onCheckboxSelect = function(oEvent) {
		let bSelected = oEvent.getParameter("selected");
		this._selectionCount(bSelected ? 1 : -1);
	};

	TextObjectDialog.prototype.addDialogButtons = function() {
		this.addButton(new Button({
			text: "{i18n>appOKButtonText}",
			press: this._onPressOK.bind(this),
			enabled: "{= !${viewModel>/bNoItemsSelected}}",
			visible: "{viewModel>/bOKButtonVisible}"
		}));
		this.addButton(new Button({
			text: "{i18n>generalStepButtonText} 2",
			press: this._onPressStep2.bind(this),
			visible: "{viewModel>/bStep2ButtonVisible}"
		}));
		this.addButton(new Button({
			text: "{i18n>generalBackButtonText}",
			press: this._onPressBack.bind(this),
			visible: "{viewModel>/bBackButtonVisible}"
		}));

		this.addButton(new Button({
			text: "{i18n>appCancelButtonText}",
			press: this._onPressCancel.bind(this)
		}));
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	TextObjectDialog.prototype.setObjectType = function(sObjectType) {
		this._oViewModel.setProperty("/sObjectType", sObjectType);
		this.setProperty("objectType", sObjectType, true);
		this._refreshTitle();
		return this;
	};

	TextObjectDialog.prototype.setSolutionID = function(sSolutionID) {
		this._bRiskIssuesAvailable = sSolutionID === constants.MIS_SOLUTIONS.A2A;
		this.setProperty("solutionID", sSolutionID, true);
		this._refreshTitle();
		return this;
	};

	TextObjectDialog.prototype.setPeriodID = function(sPeriodID) {
		this.setProperty("periodID", sPeriodID, true);
		return this;
	};

	TextObjectDialog.prototype.setMultipleObjects = function(bValue) {
		this.setProperty("multipleObjects", bValue, true);
		this._refreshTitle();
		return this;
	};

	TextObjectDialog.prototype.setFavArray = function(favArray) {
		this.setProperty("favArray", favArray, true);
		return this;
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	/**
	 * Attach the data for the Related Types
	 * e.g. Selected Risk Charts; Selected Assurance Lists
	 * @param {array} aRelatedTypes the array of the attached types
	 **/
	TextObjectDialog.prototype.setRelatedTypesData = function(aRelatedTypes) {
		let mRelatedTypes = {};
		aRelatedTypes.forEach((mType) => {
			if (!mType) {
				return;
			}
			mRelatedTypes[mType.OrgID + "|" + mType[this._getTypeProperty()]] = mType;
		});
		this._mRelatedTypes = mRelatedTypes;
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	TextObjectDialog.prototype._onStepActivate = function(oEvent) {
		this._updateState(oEvent.getParameter("index") === -1);
	};

	TextObjectDialog.prototype._onStepCompleted = function(iStep, oEvent) {
		this._updateState(iStep === 0 ? 1 : 0);
	};


	TextObjectDialog.prototype._onPressStep2 = function() {
		this._gotoStep2();
	};


	TextObjectDialog.prototype._onPressBack = function() {
		this._gotoStep1();
	};


	TextObjectDialog.prototype._onPressOK = function() {
		this._fnObjectsSelected(this.getSelectedObjects());
		this.close();
	};


	TextObjectDialog.prototype._onPressCancel = function() {
		this.close();
	};



	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	TextObjectDialog.prototype._refreshTitle = function() {
		if (this.getObjectType() !== undefined && this.getSolutionID() !== undefined) {
			this.bindProperty("title", this._getDialogTitleForTextObjectType(this.getObjectType(), this.getSolutionID()));
		}
	};

	TextObjectDialog.prototype._getSecondStepTitlePath = function() {
		const sObjectType = this.getObjectType();

		let sTitlePath = "i18n>relateObjectDialogStep2TitleDefault";
		switch (sObjectType) {
			case constants.TEXT_OBJECT_TYPES.ACTION:
				sTitlePath = "i18n>relateObjectDialogStep2TitleAction";
				break;
			case constants.TEXT_OBJECT_TYPES.RISK:
				sTitlePath = "i18n>relateObjectDialogStep2TitleRisk";
				break;
			case constants.TEXT_OBJECT_TYPES.RISKISSUE:
				sTitlePath = "i18n>relateObjectDialogStep2TitleRiskIssue";
				break;
			case constants.TEXT_OBJECT_TYPES.INDICATOR:
			case constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR:
				sTitlePath = "i18n>relateObjectDialogStep2TitleIndicator";
				break;
			case constants.TEXT_OBJECT_TYPES.ACTIVITY:
				sTitlePath = "i18n>relateObjectDialogStep2TitleAssuranceActivity";
				break;
			case constants.TEXT_OBJECT_TYPES.FINDING:
				sTitlePath = "i18n>relateObjectDialogStep2TitleAssuranceFinding";
				break;
		}
		return sTitlePath;

	};

	TextObjectDialog.prototype._getDialogTitleForMultipleTextObjectType = function(sTitlePath, sObjectType) {
		switch (sObjectType) {
			case constants.TEXT_OBJECT_TYPES.ACTION:
				sTitlePath = "i18n>focusTileAddNewActions";
				break;
			case constants.TEXT_OBJECT_TYPES.RISK:
				sTitlePath = "i18n>focusTileAddNewRisks";
				break;
			case constants.TEXT_OBJECT_TYPES.RISKISSUE:
				sTitlePath = "i18n>focusTileAddNewRiskIssues";
				break;
			case constants.TEXT_OBJECT_TYPES.INDICATOR:
				sTitlePath = "i18n>focusTileAddNewIndicators";
				break;
			case constants.TEXT_OBJECT_TYPES.FINDING:
				sTitlePath = "i18n>focusTileAddNewAssuranceFindings";
				break;
			case constants.TEXT_OBJECT_TYPES.ACTIVITY:
				sTitlePath = "i18n>focusTileAddNewAssuranceActivities";
		}
		return sTitlePath;
	};

	TextObjectDialog.prototype._getDialogTitleForSingleTextObjectType = function(sTitlePath, sObjectType) {
		switch (sObjectType) {
			case constants.TEXT_OBJECT_TYPES.ACTION:
				sTitlePath = "i18n>focusTileAddNewActions";
				break;
			case constants.TEXT_OBJECT_TYPES.RISK:
				sTitlePath = "i18n>focusTileAddNewRisks";
				break;
			case constants.TEXT_OBJECT_TYPES.RISKISSUE:
				sTitlePath = "i18n>focusTileAddNewRiskIssues";
				break;
			case constants.TEXT_OBJECT_TYPES.INDICATOR:
				sTitlePath = "i18n>focusTileAddNewIndicators";
				break;
			case constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR:
				sTitlePath = "i18n>a2aTileAddNewIndicators";
				break;
			case constants.TEXT_OBJECT_TYPES.FINDING:
				sTitlePath = "i18n>focusTileAddNewAssuranceFindings";
				break;
			case constants.TEXT_OBJECT_TYPES.ACTIVITY:
				sTitlePath = "i18n>focusTileAddNewAssuranceActivities";
		}
		return sTitlePath;
	};

	TextObjectDialog.prototype._getDialogTitleForTextObjectType = function(sObjectType, sMISSolutionID) {
		// Set Title based on object type
		let sTitlePath = "i18n>relateObjectDialogTitleDefault";
		return this._getDialogTitleForSingleTextObjectType(sTitlePath, sObjectType);

	};

	TextObjectDialog.prototype._updateState = function(iIndex) {
		if (iIndex === 0) {
			this._oViewModel.setProperty("/bCreateButtonVisible", false);
			this._oViewModel.setProperty("/bStep2ButtonVisible", true);
			this._oViewModel.setProperty("/bOKButtonVisible", false);
			this._oViewModel.setProperty("/bBackButtonVisible", false);
		} else {
			this._oViewModel.setProperty("/bCreateButtonVisible", false);
			this._oViewModel.setProperty("/bStep2ButtonVisible", false);
			this._oViewModel.setProperty("/bOKButtonVisible", true);
			this._oViewModel.setProperty("/bBackButtonVisible", true);
		}
	};


	TextObjectDialog.prototype._loadStep1 = function() {
		if (!this._pStep1) {
			this._pStep1 = XMLView.create({
				id: this.getId() + "--orgUnitSelector",
				viewName: "mis.features.orgUnits.OrgUnitSelector"
				// controller: this
			}).then(function(oView) {
				this.addDependent(oView);
				oView.addStyleClass("misLinkingWizardOrgUnitSelector");
				this._oFirstStep.addContent(oView);
				this._oOrgUnitSelectorView = oView;
				this._loadOrgUnits(this._oOrgUnitSelectorView);
			}.bind(this));
		}
		// First step is always Org Unit selection
		return this._pStep1;
	};

	TextObjectDialog.prototype._loadStep2 = function() {
		// ObjectType has been set, we can load the seconds step
		if (!this._pLoadedStep2) {
			this._pLoadedStep2 = this._whenContentLoaded()
				.then(function(vContent) {
					this._oSecondStep.bindProperty("title", this._getSecondStepTitlePath());
					if (Array.isArray(vContent)) {
						vContent.forEach(this._oSecondStep.addContent.bind(this._oSecondStep));
					} else {
						this._oSecondStep.addContent(vContent);
					}
				}.bind(this))
				.then(() => {
					// Cannot not use x.setBusy.bind(x, false) since setBusy has an internal second argument
					this.setBusy(false);
				});
		}

		return this._pLoadedStep2;
	};

	TextObjectDialog.prototype._gotoStep1 = function() {
		// this._oWizard.goToStep(this._oWizard.getProgressStep(0));
		if (this._oWizard.getCurrentStep() !== this._oFirstStep.getId()) {
			this._oWizard.previousStep();
		}
		this._oWizard.getDomRef("step-container").scrollTop = 0;
	};

	TextObjectDialog.prototype._gotoStep2 = function() {
		this.setBusy(true);
		this._loadStep2()
			.then(function() {
				if (this._oWizard.getCurrentStep() !== this._oSecondStep.getId()) {
					this._oWizard.nextStep();
				}
				this.setBusy(true);
			}.bind(this))
			.then(this._bindList.bind(this))
			.then(this.markObjects.bind(this))
			.then(this.setBusy.bind(this, false, undefined))
			.then(function() {
				/* eslint-disable sap-timeout-usage */
				setTimeout(function() {
					// Evil Hack: _getProgressNavigator is private
					this._oWizard._getProgressNavigator().fireStepChanged({
						current: 2
					});
				}.bind(this), 250);
				/* eslint-enable sap-timeout-usage */
			}.bind(this));
	};

	TextObjectDialog.prototype._loadOrgUnits = function(oOrgUnitSelectorView) {
		// Fake View needed to initialize OrgUnitSelector
		// TODO: Rewrite OrgUnitSelector
		const oFakeView = {
			getController: function() {
				return this;
			}.bind(this),
			getRouter: this.getRouter.bind(this)
		};


		const sSolutionID = this.getSolutionID();
		const sPeriodID = this.getPeriodID();
		const sOrgID = this.getOrgID();
		const oOrgUnitSelector = oOrgUnitSelectorView.getController();
		oOrgUnitSelector.setAutoGrow(true);

		const aSelectableMISSolutionIDs = this.getSelectableSolutionIDs();
		oOrgUnitSelector.setAllowedSolutionIDs(aSelectableMISSolutionIDs);
		oOrgUnitSelector.setSolutionChangedHandler(function(oOwner, sSelectedSolutionID) {
			this._gotoStep1();
		}.bind(this));

		oOrgUnitSelector.setPreselection(sSolutionID, [sOrgID]);
		oOrgUnitSelector.initialize(oFakeView, sPeriodID);
		oOrgUnitSelector.setOrgUnitSelectedHandler(function(oController, mOrgUnit, sSelectedSolutionID) {
			this.setOrgID(mOrgUnit.OrgID);
			this.setSolutionID(sSelectedSolutionID);

			// Risk Issues only supported in A2A
			this._bRiskIssuesAvailable = sSelectedSolutionID === constants.MIS_SOLUTIONS.A2A;
			this._oViewModel.setProperty("/bShowRiskTypeSelector", this._bRiskIssuesAvailable);

			this._gotoStep2();
		}.bind(this));

		this.setBusy(false);
	};


	TextObjectDialog.prototype._confirmSelection = function() {
		return Dialogs.confirm({
			title: {
				path: this._getDialogTitleForTextObjectType(this.getObjectType(), this.getSolutionID())
			},
			content: new Text({
				text: "{i18n>relateObjectDialogChangeOrgUnitWarning}"
			}),
			models: {
				i18n: this.getModel("i18n")
			}
		});
	};

	// Needed for using this control as a controller
	TextObjectDialog.prototype._isExtended = function() {
		return false;
	};

	////////////////////////////////////////////////// Formatters //////////////////////////////////////////////////


	return TextObjectDialog;

});