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

	let RelateObjectDialog = TextObjectLinkDialog.extend("mis.features.textObjectLinking.RelateObjectDialog", {
		metadata: {
			properties: {
				allowRiskCharts: {
					type: "boolean",
					defaultValue: false
				},
				allowTaskRisks: {
					type: "boolean",
					defaultValue: false
				},
				selectableSolutionIDs: {
					type: "string[]",
					defaultValue: [constants.MIS_SOLUTIONS.A2A]
				},
				sourceObject: {
					type: "object",
					defaultValue: null
				}
			}
		},

		renderer: "sap.m.DialogRenderer"
	});



	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RelateObjectDialog.prototype.init = function() {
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

	RelateObjectDialog.prototype.open = function(fnObjectsSelected) {
		TextObjectLinkDialog.prototype.open.apply(this, arguments);

		// Depending on whether MISSolutionID, OrgID and PeriodID are set, show steps
		const sObjectType = this.getObjectType();
		const sPeriodID = this.getPeriodID();
		const sMISSolutionID = this.getSolutionID();
		const mSourceObject = this.getSourceObject();

		if (!sObjectType || !sPeriodID || !sMISSolutionID || !fnObjectsSelected || !mSourceObject) {
			// This should not be reached.
			setTimeout(function() {
				Dialogs.errorMessage("Wrong context values set for selecting objects. Please contact support.");
			}, 0);
			this.close();
		}
	};



	RelateObjectDialog.prototype.markObjects = function(aListContexts) {
		let aContexts = aListContexts !== undefined ? aListContexts : [];
		if (aContexts.length > 0) {
			const sObjectType = this.getObjectType();
			const mSourceObject = this.getSourceObject();
			const sObjectUri = mSourceObject.__metadata.uri;
			const sOriginalPath = sObjectUri.substr(sObjectUri.indexOf("/MAIN_SRV/") + 9);

			let pDisabled = this._determineDisabledObjects(sObjectType, sOriginalPath);

			return pDisabled.then(function(mDisabledObjects) {
				mDisabledObjects[mSourceObject.ID] = "self";
				aContexts.forEach(function(oContext) {
					const oModel = oContext.getModel();
					const mTextObject = oContext.getObject();
					const sID = mTextObject.ID;
					const bDisabled = !!mDisabledObjects[sID];

					//Do this only for disabled items (for performance reasons)
					if (bDisabled) {
						//oModel.setProperty("_selected", false, oContext);
						oModel.setProperty("_enabled", !bDisabled, oContext);
						oModel.setProperty("_iconVisible", bDisabled, oContext);
						oModel.setProperty("_icon", "sap-icon://words/" + mDisabledObjects[sID], oContext);
					} else if (!mTextObject.ChangeProperties.Linkable) {
						oModel.setProperty("_enabled", false, oContext);
						oModel.setProperty("_iconVisible", true, oContext);
						if (mTextObject.Status && mTextObject.Status.Text) {
							oModel.setProperty("_icon", "sap-icon://words/" + mTextObject.Status.Text, oContext);
						} else {
							/**
							 * The notification-like token shown next to unlikable Text Objects is set with their status text.
							 * If there is no Status Property in the Text Object but Linkable Change Property is set to false,
							 * we show a default 'Not Linkable' token. However, this token should never be shown, since BE should
							 * always send Linkable to true in case there is no special disable handling.
							 */
							Log.error("BE inconsistency: Linkable ChangeProperty should only be false if there is a status to be shown");
							oModel.setProperty("_icon", "sap-icon://words/linkable-false", oContext);
						}
					}
				});
			});
		} else {
			return Promise.resolve();
		}
	};

	RelateObjectDialog.prototype.onItemPress = function(oEvent) {
		const oContext = oEvent.getSource().getBindingContext("vh");
		let bSelected = oContext.getProperty("_selected");

		if (oEvent.getParameter("selected") === undefined) { //if lineitem was clicked, not checkbox
			oContext.getModel().setProperty("_selected", !bSelected, oContext);
			bSelected = !bSelected;
		}

		this._selectionCount(bSelected ? 1 : -1);
	};

	RelateObjectDialog.prototype.onCheckboxSelect = function(oEvent) {
		let bSelected = oEvent.getParameter("selected");
		this._selectionCount(bSelected ? 1 : -1);
	};

	RelateObjectDialog.prototype.addDialogButtons = function() {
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

	RelateObjectDialog.prototype.setAllowRiskCharts = function(bAllowRiskCharts) {
		this._oViewModel.setProperty("/bShowChartsSelectorButton", bAllowRiskCharts);
		this.setProperty("allowRiskCharts", bAllowRiskCharts, true);
		this._refreshTitle();
		return this;
	};

	RelateObjectDialog.prototype.setAllowTaskRisks = function(bAllowTaskRisks) {
		this._oViewModel.setProperty("/bShowTRMSelectionButton", bAllowTaskRisks);
		this.setProperty("allowTaskRisks", bAllowTaskRisks, true);
		this._refreshTitle();
		return this;
	};


	RelateObjectDialog.prototype.setObjectType = function(sObjectType) {
		this._oViewModel.setProperty("/sObjectType", sObjectType);
		this.setProperty("objectType", sObjectType, true);
		this._refreshTitle();
		this._preloadRelatedObjects();
		return this;
	};

	RelateObjectDialog.prototype.setSolutionID = function(sSolutionID) {
		this._bRiskIssuesAvailable = sSolutionID === constants.MIS_SOLUTIONS.A2A;
		this.setProperty("solutionID", sSolutionID, true);
		this._refreshTitle();
		this._preloadRelatedObjects();
		return this;
	};

	RelateObjectDialog.prototype.setPeriodID = function(sPeriodID) {
		this.setProperty("periodID", sPeriodID, true);
		this._preloadRelatedObjects();
		return this;
	};

	RelateObjectDialog.prototype.setSourceObject = function(mSourceObject) {
		this.setProperty("sourceObject", mSourceObject, true);
		this._preloadRelatedObjects();
		return this;
	};

	RelateObjectDialog.prototype.setMultipleObjects = function(bValue) {
		this.setProperty("multipleObjects", bValue, true);
		this._refreshTitle();
		return this;
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	/**
	 * Attach the data for the Related Types
	 * e.g. Selected Risk Charts; Selected Assurance Lists
	 * @param {array} aRelatedTypes the array of the attached types
	 **/
	RelateObjectDialog.prototype.setRelatedTypesData = function(aRelatedTypes) {
		let mRelatedTypes = {};
		aRelatedTypes.forEach((mType) => {
			if (!mType) {
				return;
			}
			if (mType.SubChartType && mType.SubChartType !== "" && mType.SubChartType === "BI") {
				mRelatedTypes[mType.OrgID + "|" + constants.CHART_OPTIONS.BI] = mType;
			} else {
				mRelatedTypes[mType.OrgID + "|" + mType[this._getTypeProperty()]] = mType;
			}
		});
		this._mRelatedTypes = mRelatedTypes;
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	RelateObjectDialog.prototype._onStepActivate = function(oEvent) {
		this._updateState(oEvent.getParameter("index") === -1);
	};

	RelateObjectDialog.prototype._onStepCompleted = function(iStep, oEvent) {
		this._updateState(iStep === 0 ? 1 : 0);
	};


	RelateObjectDialog.prototype._onPressStep2 = function() {
		this._gotoStep2();
	};


	RelateObjectDialog.prototype._onPressBack = function() {
		this._gotoStep1();
	};


	RelateObjectDialog.prototype._onPressOK = function() {
		this._fnObjectsSelected(this.getSelectedObjects());
		this.close();
	};


	RelateObjectDialog.prototype._onPressCancel = function() {
		this.close();
	};



	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	RelateObjectDialog.prototype._refreshTitle = function() {
		if (this.getObjectType() !== undefined && this.getSolutionID() !== undefined && this.getAllowRiskCharts() !== undefined && this.getAllowTaskRisks() !==
			undefined) {
			this.bindProperty("title", this._getDialogTitleForTextObjectType(this.getObjectType(), this.getSolutionID(), this.getAllowRiskCharts(), this
				.getAllowTaskRisks()));
		}
	};

	RelateObjectDialog.prototype._preloadRelatedObjects = function() {
		const oModel = this.getModel();
		const mSourceObject = this.getSourceObject();
		const sPeriodID = this.getPeriodID();
		const sObjectType = this.getObjectType();
		if (!oModel || !mSourceObject || !sPeriodID || !sObjectType) {
			return;
		}

		const sObjectUri = mSourceObject.__metadata.uri;
		const sOriginalPath = sObjectUri.substr(sObjectUri.indexOf("/MAIN_SRV/") + 9);
		this._determineDisabledObjects(sObjectType, sOriginalPath);
	};

	RelateObjectDialog.prototype._getSecondStepTitlePath = function() {
		const sObjectType = this.getObjectType();

		let sTitlePath = "i18n>relateObjectDialogStep2TitleDefault";
		switch (sObjectType) {
			case constants.TEXT_OBJECT_TYPES.ACTION:
				sTitlePath = "i18n>relateObjectDialogStep2TitleAction";
				break;

			case constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE:
				sTitlePath = "i18n>relateObjectDialogStep2TitleStrategicObjective";
				break;

			case constants.TEXT_OBJECT_TYPES.RISK:
			case constants.TEXT_OBJECT_TYPES.RISKISSUE:
			case constants.TEXT_OBJECT_TYPES.CHART:
				if (this.getSolutionID() === constants.MIS_SOLUTIONS.A2A) {
					sTitlePath = "i18n>relateObjectDialogStep2TitleRiskRiskIssue";
				} else {
					sTitlePath = "i18n>relateObjectDialogStep2TitleRisk";
				}
				break;

			case constants.TEXT_OBJECT_TYPES.INDICATOR:
				sTitlePath = "i18n>relateObjectDialogStep2TitleIndicator";
				break;
		}
		return sTitlePath;

	};

	RelateObjectDialog.prototype._getDialogTitleForMultipleTextObjectType = function(sTitlePath, sObjectType, sMISSolutionID, bAllowRiskCharts, bAllowTaskRisks) {
		switch (sObjectType) {
			case constants.TEXT_OBJECT_TYPES.RISK:
			case constants.TEXT_OBJECT_TYPES.RISKISSUE:
			case constants.TEXT_OBJECT_TYPES.TRMRISK:
			case constants.TEXT_OBJECT_TYPES.CHART:
				if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
					if (bAllowRiskCharts) {
						sTitlePath = "i18n>relateObjectDialogTitleRiskRiskIssueTRMCharts";
					} else {
						sTitlePath = "i18n>relateObjectDialogTitleRiskRiskIssueTRM";
					}
				} else {

					if (bAllowRiskCharts) {
						sTitlePath = "i18n>relateObjectDialogTitleRiskCharts";
					} else {
						sTitlePath = "i18n>relateObjectDialogTitleRisk";
					}
				}
				break;
			case constants.TEXT_OBJECT_TYPES.LISTS:
			case constants.TEXT_OBJECT_TYPES.FINDING:
			case constants.TEXT_OBJECT_TYPES.ACTIVITY:
				sTitlePath = "i18n>assuranceObjectsRelateObjectDialogTitle";
				break;
		}
		return sTitlePath;
	};

	RelateObjectDialog.prototype._getDialogTitleForSingleTextObjectType = function(sTitlePath, sObjectType) {
		switch (sObjectType) {
			case constants.TEXT_OBJECT_TYPES.ACTION:
				sTitlePath = "i18n>relateObjectDialogTitleAction";
				break;
			case constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE:
				sTitlePath = "i18n>relateObjectDialogTitleStrategicObjective";
				break;
			case constants.TEXT_OBJECT_TYPES.INDICATOR:
				sTitlePath = "i18n>relateObjectDialogTitleIndicator";
				break;
			case constants.TEXT_OBJECT_TYPES.FINDING:
				sTitlePath = "i18n>assuranceFindingsRelateObjectDialogTitle";
				break;
			case constants.TEXT_OBJECT_TYPES.ACTIVITY:
				sTitlePath = "i18n>assuranceActivitiesRelateObjectDialogTitle";
		}
		return sTitlePath;
	};

	RelateObjectDialog.prototype._getDialogTitleForTextObjectType = function(sObjectType, sMISSolutionID, bAllowRiskCharts, bAllowTaskRisks) {
		// Set Title based on object type
		let sTitlePath = "i18n>relateObjectDialogTitleDefault";
		if (this.getMultipleObjects()) {
			return this._getDialogTitleForMultipleTextObjectType(sTitlePath, sObjectType, sMISSolutionID, bAllowRiskCharts, bAllowTaskRisks);
		} else {
			return this._getDialogTitleForSingleTextObjectType(sTitlePath, sObjectType);
		}
	};

	RelateObjectDialog.prototype._updateState = function(iIndex) {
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

	RelateObjectDialog.prototype._determineDisabledObjects = function(sObjectType, sPath) {
		let oTextObject = this.getModel().getProperty(sPath);
		let sObjectPath = sPath.indexOf("/ActionTaskExplorerSet") >= 0 ? "/ActionSet(ID=guid'" + oTextObject.ID + "',MISSolutionID='" + oTextObject.MISSolutionID +
			"',PeriodID='" + oTextObject.PeriodID + "',SharedOrgID='" + oTextObject.SharedOrgID + "')" : sPath;
		const sPeriodID = this.getPeriodID();
		const sKey = [sObjectPath, sObjectType, sPeriodID].join("|");
		if (!this._pRelatedObjects[sKey]) {
			this._pRelatedObjects[sKey] = new Promise(function(fnResolve, fnReject) {
				const oModel = this.getModel();
				const mPaths = RelatedObjectsUtil.getRelationPaths(sObjectType, sPeriodID);

				oModel.read(sObjectPath, {
					urlParameters: {
						"$expand": mPaths.expand
					},
					success: function(mData) {
						const mDisabledObjects = {};
						if (
							mData && mData[mPaths.relatedProperty] &&
							Array.isArray(mData[mPaths.relatedProperty].results)
						) {

							mData[mPaths.relatedProperty].results.forEach(function(mLink) {
								mDisabledObjects[mLink[mPaths.relatedLinkProperty].ID] = "related";
							});

						}
						fnResolve(mDisabledObjects);
					},
					error: fnReject
				});

			}.bind(this));
		}

		return this._pRelatedObjects[sKey];
	};

	RelateObjectDialog.prototype._loadStep1 = function() {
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

	RelateObjectDialog.prototype._loadStep2 = function() {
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

	RelateObjectDialog.prototype._gotoStep1 = function() {
		// this._oWizard.goToStep(this._oWizard.getProgressStep(0));
		if (this._oWizard.getCurrentStep() !== this._oFirstStep.getId()) {
			this._oWizard.previousStep();
		}
		this._oWizard.getDomRef("step-container").scrollTop = 0;
	};

	RelateObjectDialog.prototype._gotoStep2 = function() {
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

	RelateObjectDialog.prototype._loadOrgUnits = function(oOrgUnitSelectorView) {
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


	RelateObjectDialog.prototype._confirmSelection = function() {
		return Dialogs.confirm({
			title: {
				path: this._getDialogTitleForTextObjectType(this.getObjectType(), this.getSolutionID(), this
					.getAllowRiskCharts())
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
	RelateObjectDialog.prototype._isExtended = function() {
		return false;
	};

	////////////////////////////////////////////////// Formatters //////////////////////////////////////////////////


	return RelateObjectDialog;

});