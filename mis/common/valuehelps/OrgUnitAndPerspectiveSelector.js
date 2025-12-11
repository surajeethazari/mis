sap.ui.define([
	"sap/ui/core/mvc/XMLView",
	"sap/ui/model/Filter", "sap/ui/core/Item",
	"sap/m/Dialog", "sap/m/Wizard", "sap/m/WizardStep",
	"sap/m/Button", "sap/m/Label", "sap/m/Select", "sap/m/HBox", "sap/base/Log",
	"mis/common/constants/constants", "mis/common/util/MISDevice", "sap/m/VBox"
], function(
	XMLView,
	Filter, Item,
	Dialog, Wizard, WizardStep,
	Button, Label, Select, HBox, Log,
	constants, MISDevice, VBox
) {
	"use strict";


	const OrgUnitAndPerspectiveSelector = Dialog.extend("mis.common.valuehelps.OrgUnitAndPerspectiveSelector", {
		metadata: {
			properties: {
				targetSelectionTitle: {
					type: "string",
					defaultValue: null
				},
				allowPerspectiveSelection: {
					type: "boolean",
					defaultValue: false
				},
				allowStrategicPillarSelection: {
					type: "Boolean",
					defaultValue: false
				},
				multiSelect: {
					type: "boolean",
					defaultValue: false
				},
				solutionID: {
					type: "string",
					defaultValue: null
				},
				orgID: {
					type: "string",
					defaultValue: null
				},
				periodID: {
					type: "string",
					defaultValue: null
				},
				selectableSolutionIDs: {
					type: "string[]",
					defaultValue: [constants.MIS_SOLUTIONS.A2A]
				},
				checkAuthentication: {
					type: "boolean",
					defaultValue: false
				},
				checkAuthenticationField: {
					type: "string",
					defaultValue: null
				},
				router: {
					type: "object",
					defaultValue: null
				},
				showFooterText: {
					type: "boolean",
					defaultValue: false
				}
			}
		},

		renderer: "sap.m.DialogRenderer"
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	OrgUnitAndPerspectiveSelector.prototype.init = function() {
		Dialog.prototype.init.apply(this, arguments);

		this.bindProperty("title", "{i18n>shareWithPerspectiveDialogTitle}");
		this.setContentHeight("100%");
		this.setContentWidth("50%");
		this.attachEvent("afterClose", this.destroy.bind(this));
		this.addStyleClass(MISDevice.getContentDensityClass());
		this.addStyleClass("misOrgUnitAndPerspectiveSelector");

		this._oOkButton = new Button({
			text: "{i18n>appOKButtonText}",
			enabled: false
		});
		this.addButton(this._oOkButton);

		this.addButton(new Button({
			text: "{i18n>appCancelButtonText}",
			press: this.close.bind(this)
		}));


		this._oPerspectiveSelect = new Select({
			width: "16em",
			forceSelection: false,
			change: function() {
				this._oOkButton.setEnabled(true);
			}.bind(this)
		}).addStyleClass("misSelect");
		this._oStrategicPillarSelect = new Select({
			width: "16em",
			forceSelection: false,
			change: function() {
				this._oOkButton.setEnabled(true);
			}.bind(this)
		}).addStyleClass("misSelect");

		this._oPerspectiveStrategicPillarSelection = new VBox({
			width: "100%",
			direction: "Column",
			items: [
				new HBox({
					width: "100%",
					justifyContent: "SpaceBetween",
					alignItems: "Center",
					visible: false,
					items: [
						new Label({
							text: "{i18n>generalPerspective}"
						}),
						this._oPerspectiveSelect
					]
				}),
				new HBox({
					width: "100%",
					justifyContent: "SpaceBetween",
					alignItems: "Center",
					visible: false,
					items: [
						new Label({
							text: "{i18n>generalStrategicPillars}"
						}),
						this._oStrategicPillarSelect
					]
				})
			]
		});

		this._loadContent();
	};

	OrgUnitAndPerspectiveSelector.prototype.onAfterRendering = function() {
		//Check whether you need to show a disclaimer text in the footer
		if (this.getShowFooterText()) {
			this.attachEvent("afterOpen", this._getHelperTextForRiskCategory.bind(this));
		}
		const bAllowPerspectiveSelection = this.getAllowPerspectiveSelection(),
			bAllowStrategicPillarSelection = this.getAllowStrategicPillarSelection();
		if (this._oWizard) {
			let aWizardStepTitles = this._oWizard._getProgressNavigator();
			let oResourceBundle = this.getModel("i18n").getResourceBundle();

			if (bAllowPerspectiveSelection && bAllowStrategicPillarSelection) {
				if (this.getSolutionID() !== 'PR') {
					this._oPerspectiveStrategicPillarSelection.getItems()[0].setVisible(true);
					this._oPerspectiveStrategicPillarSelection.getItems()[1].setVisible(true);
					this._oWizard.getSteps()[1].setProperty("title", oResourceBundle.getText("shareWithPerspectiveStrategicPillarStep2Title"));
					aWizardStepTitles.setStepTitles([oResourceBundle.getText("shareWithPerspectiveStep1Title"), oResourceBundle.getText(
						"shareWithPerspectiveStrategicPillarStep2Title")]);
				} else {
					this._oPerspectiveStrategicPillarSelection.getItems()[0].setVisible(true);
					this._oPerspectiveStrategicPillarSelection.getItems()[1].setVisible(false);
					this._oWizard.getSteps()[1].setProperty("title", oResourceBundle.getText("shareWithPerspectiveStep2Title"));
					aWizardStepTitles.setStepTitles([oResourceBundle.getText("shareWithPerspectiveStep1Title"), oResourceBundle.getText(
						"shareWithPerspectiveStep2Title")]);
				}

			} else if (bAllowPerspectiveSelection && !bAllowStrategicPillarSelection) {
				this._oPerspectiveStrategicPillarSelection.getItems()[0].setVisible(true);
				this._oPerspectiveStrategicPillarSelection.getItems()[1].setVisible(false);
				this._oWizard.getSteps()[1].setProperty("title", oResourceBundle.getText("shareWithPerspectiveStep2Title"));
				aWizardStepTitles.setStepTitles([oResourceBundle.getText("shareWithPerspectiveStep1Title"), oResourceBundle.getText("shareWithPerspectiveStep2Title")]);
			} else if (!bAllowPerspectiveSelection && bAllowStrategicPillarSelection) {
				this._oPerspectiveStrategicPillarSelection.getItems()[0].setVisible(false);
				this._oPerspectiveStrategicPillarSelection.getItems()[1].setVisible(true);
				this._oWizard.getSteps()[1].setProperty("title", oResourceBundle.getText("shareWithStrategicPillarStep2Title"));
				aWizardStepTitles.setStepTitles([oResourceBundle.getText("shareWithPerspectiveStep1Title"), oResourceBundle.getText(
					"shareWithStrategicPillarStep2Title")]);
			}
		}
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////	

	OrgUnitAndPerspectiveSelector.prototype.setTargetSelectionTitle = function(targetSelectionTitle) {
		return this.setProperty("targetSelectionTitle", targetSelectionTitle, true);
	};

	OrgUnitAndPerspectiveSelector.prototype.setAllowPerspectiveSelection = function(bAllowPerspectiveSelection) {
		if (bAllowPerspectiveSelection) {
			this._useWizard();
		} else if (this._oWizard) {
			Log.error("[OrgUnitAndPerspectiveSelector] Wizard does not allow switching steps...");
		}

		return this.setProperty("allowPerspectiveSelection", bAllowPerspectiveSelection, true);
	};

	OrgUnitAndPerspectiveSelector.prototype.setAllowStrategicPillarSelection = function(bAllowStrategicPillarSelection) {
		if (bAllowStrategicPillarSelection && !this._oWizard) {
			this._useWizard();
		} else if (this._oWizard) {
			Log.error("[OrgUnitAndPerspectiveSelector] Wizard does not allow switching steps...");
		}

		return this.setProperty("allowStrategicPillarSelection", bAllowStrategicPillarSelection, true);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	OrgUnitAndPerspectiveSelector.prototype.open = function(fnOk, fnSolutionChanged) {
		this._pContentLoaded.then(Dialog.prototype.open.bind(this));
		this._oOkButton.attachPress(() => {
			const mData = {
				SolutionID: this.getSolutionID()
			};

			if (this.getMultiSelect()) {
				mData.OrgUnits = this._oOrgUnitSelectorView.getController().getSelectedOrgUnits();
			} else {
				mData.OrgID = this.getOrgID();
			}

			if (this.getAllowPerspectiveSelection()) {
				let sSelectedKey = this._oPerspectiveSelect.getSelectedKey();
				mData.PerspectiveID = sSelectedKey.substring(sSelectedKey.indexOf("|") + 1, sSelectedKey.length);
			}

			if (this.getAllowStrategicPillarSelection()) {
				let sSelectedKey = this._oStrategicPillarSelect.getSelectedKey();
				mData.StrategicPillarID = sSelectedKey.substring(sSelectedKey.indexOf("|") + 1, sSelectedKey.length);
			}

			fnOk(mData);
			this.close();
		});

		this._fnSolutionChangeHook = fnSolutionChanged;
	};

	OrgUnitAndPerspectiveSelector.prototype.setPreselection = async function(sMISSolutionID, aPreselectedOrgUnitIDs) {
		await this._pContentLoaded;
		this._oOrgUnitSelectorView.getController().setPreselection(sMISSolutionID, aPreselectedOrgUnitIDs);
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////


	OrgUnitAndPerspectiveSelector.prototype._onStepActivate = function(oEvent) {
		// Ignored
	};


	OrgUnitAndPerspectiveSelector.prototype._onStepCompleted = function(iIndex, oEvent) {
		// Ignored
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	OrgUnitAndPerspectiveSelector.prototype._useWizard = function() {
		// Switch to wizard use with perspective step. Only possible once due to wizard limitation...	
		//let sStep2Title = '';
		this._oWizard = new Wizard({
			showNextButton: false,
			stepActivate: this._onStepActivate.bind(this),
			steps: [new WizardStep({
				title: "{i18n>shareWithPerspectiveStep1Title}",
				complete: this._onStepCompleted.bind(this, 0),
				validated: false
			}), new WizardStep({
				title: this.getTargetSelectionTitle(),
				complete: this._onStepCompleted.bind(this, 1),
				validated: false
			})]
		});
		this.addContent(this._oWizard);
	};

	OrgUnitAndPerspectiveSelector.prototype._loadContent = function() {
		this._pContentLoaded = XMLView.create({
			id: this.getId() + "--orgUnitSelector",
			viewName: "mis.features.orgUnits.OrgUnitSelector"
			// controller: this
		}).then(function(oView) {
			this.addDependent(oView);
			oView.addStyleClass("misShareWizardOrgUnitSelector");
			oView.addStyleClass(MISDevice.getContentDensityClass());
			this._oOrgUnitSelectorView = oView;
			this._loadOrgUnits();
			return oView;
		}.bind(this)).then(function(oOrgUnitSelector) {
			if (this._oWizard) {
				const aSteps = this._oWizard.getSteps();
				aSteps[0].addContent(oOrgUnitSelector);
				if (this.getAllowPerspectiveSelection() && !this.getAllowStrategicPillarSelection()) {
					aSteps[1].addContent(this._getPerspectiveStep(true));
				} else if (!this.getAllowPerspectiveSelection() && this.getAllowStrategicPillarSelection()) {
					aSteps[1].addContent(this._getStrategicPillarStep(true));
				} else {
					aSteps[1].addContent(this._getPerspectiveStep(true));
					aSteps[1].addContent(this._getStrategicPillarStep(true));
				}
			} else {
				this.addContent(oOrgUnitSelector);
			}
		}.bind(this));
	};

	OrgUnitAndPerspectiveSelector.prototype._getPerspectiveStep = function(bPreselect) {
		const oContext = this.getBindingContext();
		const sObjectID = oContext.getProperty("ReportDefinitionID");
		// Special case: If we are sharing an Indicator, its definition can tell us which Perpectives are allowed.

		let sPerpectiveListPath = "vh>/PerspectiveVHSet";
		let sPerpectiveVHTitle = "{vh>Perspective}";
		let sPerpectiveVHID = "{vh>PerspectiveID}";
		let aFilters = [
			new Filter("MISSolution", "EQ", this.getSolutionID()),
			new Filter("PeriodID", "EQ", this.getPeriodID())
		];

		if (sObjectID) {
			// List of perspectives is different between solutions.
			sPerpectiveListPath = "/ReportDefinitionSet(guid'" + sObjectID + "')/" + this.getSolutionID() +
				"Perspectives";
			sPerpectiveVHTitle = "{Perspective}";
			sPerpectiveVHID = "{PerspectiveID}";
			aFilters = [];
		}

		this._oPerspectiveSelect.bindAggregation("items", {
			path: sPerpectiveListPath,
			filters: aFilters,
			template: new Item({
				key: this.getSolutionID() + "|" + sPerpectiveVHID,
				text: sPerpectiveVHTitle
			})
		});

		if (bPreselect) {
			this._oPerspectiveSelect.setSelectedKey(this.getSolutionID() + "|" + oContext.getProperty("PerspectiveID"));
		}


		//return this._oPerspectiveSelection;
		return this._oPerspectiveStrategicPillarSelection;
	};

	OrgUnitAndPerspectiveSelector.prototype._getStrategicPillarStep = function(bPreselect) {
		const oContext = this.getBindingContext();
		const sObjectID = oContext.getProperty("ReportDefinitionID");
		// Special case: If we are sharing an Indicator, its definition can tell us which Strategic Pillars are allowed.

		let sStrategicPillarListPath = "vh>/StrategicPillarVHSet";
		let sStrategicPillarVHTitle = "{vh>StrategicPillar}";
		let sStrategicPillarVHID = "{vh>StrategicPillarID}";
		let aFilters = [
			new Filter("MISSolutionID", "EQ", this.getSolutionID())
		];

		if (sObjectID) {
			// List of strategic pillars is different between solutions.
			sStrategicPillarListPath = "/ReportDefinitionSet(guid'" + sObjectID + "')/" + this.getSolutionID() +
				"StrategicPillars";
			sStrategicPillarVHTitle = "{StrategicPillar}";
			sStrategicPillarVHID = "{StrategicPillarID}";
			aFilters = [];
		}

		this._oStrategicPillarSelect.bindAggregation("items", {
			path: sStrategicPillarListPath,
			filters: aFilters,
			template: new Item({
				key: this.getSolutionID() + "|" + sStrategicPillarVHID,
				text: sStrategicPillarVHTitle
			})
		});

		if (bPreselect) {
			this._oStrategicPillarSelect.setSelectedKey(this.getSolutionID() + "|" + oContext.getProperty("StrategicPillarID"));
		}


		return this._oPerspectiveStrategicPillarSelection;
	};


	OrgUnitAndPerspectiveSelector.prototype._loadOrgUnits = function() {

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
		const oOrgUnitSelector = this._oOrgUnitSelectorView.getController();
		oOrgUnitSelector.setAutoGrow(true);


		if (this.getMultiSelect()) {
			oOrgUnitSelector.setMultiSelect(true);
			oOrgUnitSelector.addSelectionChangeHook(mSelected => {
				if (this.getAllowPerspectiveSelection()) {
					this._getPerspectiveStep(false); // Refresh perspective list
					this._oWizard.nextStep();
					this._oOkButton.setEnabled(this._oPerspectiveSelect.getSelectedKey() !== "");
				}
				if (this.getAllowStrategicPillarSelection()) {
					this._getStrategicPillarStep(false);
					this._oWizard.nextStep();

					this._oOkButton.setEnabled(this._oStrategicPillarSelect.getSelectedKey() !== "");
				} else {
					this._oOkButton.setEnabled(true);
				}
			});
		}

		const bCheckAuthentication = this.getCheckAuthentication();
		oOrgUnitSelector.setSkipAuthenticationCheck(!bCheckAuthentication);
		if (bCheckAuthentication) {
			const sCheckAuthenticationField = this.getCheckAuthenticationField();
			if (sCheckAuthenticationField) {
				oOrgUnitSelector.setCheckAuthFieldInOrgUnit(sCheckAuthenticationField);
			}
		}


		const aSelectableMISSolutionIDs = this.getSelectableSolutionIDs();
		oOrgUnitSelector.setAllowedSolutionIDs(aSelectableMISSolutionIDs);
		oOrgUnitSelector.setSolutionChangedHandler(function(oOwner, sSelectedSolutionID) {
			let fnChangeSolution = function() {
				if (this._oWizard) {
					this._oWizard.previousStep();
					this._oOkButton.setEnabled(false);
					this._oPerspectiveSelect.setSelectedKey("");
					this._oStrategicPillarSelect.setSelectedKey("");
				}
			}.bind(this);

			if (this._fnSolutionChangeHook) {
				this._fnSolutionChangeHook(sSelectedSolutionID).then(fnChangeSolution);
			} else {
				fnChangeSolution();
			}

		}.bind(this));

		oOrgUnitSelector.setPreselection(sSolutionID, [sOrgID]);
		oOrgUnitSelector.initialize(oFakeView, sPeriodID);
		oOrgUnitSelector.setOrgUnitSelectedHandler(function(oController, mOrgUnit, sSelectedSolutionID) {
			this.setOrgID(mOrgUnit.OrgID);
			this.setSolutionID(sSelectedSolutionID);

			/** Perspective selection for risks only available when orgUnit from A2A was selected 
			 *  No perspective selection if orgUnit from WR was selected 
			 *  Strategic Pillar selection only available when orgunit from A2A was selected */
			const bIsRisk = this._oWizard &&
				this._oWizard.getBindingContext().getProperty("__metadata/type").indexOf("MAIN_SRV.Risk") > -1;
			const bIsAction = this._oWizard && this._oWizard.getBindingContext().getProperty("__metadata/type").indexOf("MAIN_SRV.Action") > -1;
			const bAllowPerspectiveSelection = sSelectedSolutionID !== constants.MIS_SOLUTIONS.WR && (
				bIsRisk && sSelectedSolutionID === constants.MIS_SOLUTIONS.A2A ||
				!bIsRisk && this.getAllowPerspectiveSelection());
			const bAllowStrategicPillarSelection = sSelectedSolutionID !== constants.MIS_SOLUTIONS.WR && sSelectedSolutionID !== constants.MIS_SOLUTIONS.PR &&
				(bIsRisk && sSelectedSolutionID === constants.MIS_SOLUTIONS.A2A ||
					!bIsRisk && this.getAllowStrategicPillarSelection()) && (bIsAction && sSelectedSolutionID === constants.MIS_SOLUTIONS.A2A ||
					!bIsAction && this.getAllowStrategicPillarSelection());

			if (bAllowPerspectiveSelection && bAllowStrategicPillarSelection) {
				this._getPerspectiveStep(false); // Refresh perspective list
				this._getStrategicPillarStep(false);
				this._oWizard.nextStep();
				this._oOkButton.setEnabled(this._oPerspectiveSelect.getSelectedKey() !== "");
				this._oOkButton.setEnabled(this._oStrategicPillarSelect.getSelectedKey() !== "");
			} else if (!bAllowPerspectiveSelection && bAllowStrategicPillarSelection) {
				this._getStrategicPillarStep(false);
				this._oWizard.nextStep();
				this._oOkButton.setEnabled(this._oStrategicPillarSelect.getSelectedKey() !== "");
			} else if (bAllowPerspectiveSelection && !bAllowStrategicPillarSelection) {
				this._getPerspectiveStep(false);
				this._oWizard.nextStep();
				this._oOkButton.setEnabled(this._oPerspectiveSelect.getSelectedKey() !== "");
			} else {
				this._oOkButton.setEnabled(true);
			}

			if (this.getShowFooterText()) {
				setTimeout(function() {
					this._getHelperTextForRiskCategory();
				}.bind(this), 1);
			}

		}.bind(this));

	};

	OrgUnitAndPerspectiveSelector.prototype._getHelperTextForRiskCategory = function() {
		const firstDiv = this.getDomRef().getElementsByTagName("footer")[0].getElementsByTagName("div");
		const newNode = document.createElement("p");
		newNode.style.color = '#67696c';
		newNode.style.fontSize = '14px';
		newNode.style.marginLeft = '17px';
		newNode.style.textShadow = 'none';
		newNode.style.fontWeight = 'bold';
		const textNode = document.createTextNode(this.getModel("i18n").getResourceBundle().getText("assuranceActivityCopyDialogRiskCategoryHelpingText"));
		newNode.appendChild(textNode);
		firstDiv[0].prepend(newNode);
	};

	////////////////////////////////////////////////// Formatters //////////////////////////////////////////////////

	return OrgUnitAndPerspectiveSelector;

});