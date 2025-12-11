sap.ui.define([
	"sap/ui/base/Object",
	"sap/ui/comp/filterbar/FilterItem",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/Select",
	"sap/ui/core/Item",
	"mis/features/orgUnits/OrgUnitSelector.controller",
	"mis/features/textObjectLinking/RelateObjectDialog",
	"mis/features/textObjectLinking/TextObjectDialog",
	"mis/common/controls/textobject/utils/ValueHelp",
	"mis/common/constants/constants",
	"mis/common/util/MISDevice"
], function(
	UI5Object, FilterItem, Filter, FilterOperator, Select,
	Item, OrgUnitSelectorController, RelateObjectDialog, TextObjectDialog, ValueHelpUtil, constants, MISDevice
) {
	"use strict";


	return UI5Object.extend("mis.common.valuehelps.ValueHelps", {

		_oModel: null,

		constructor: function(oModel) {
			this._oModel = oModel;
		},

		setModel: function(oModel) {
			this._oModel = oModel;
		},

		openQueryIDValueHelp: function(fnOkCallback, fnCancelCallback, sReportTechnologyID, sSyntax) {
			return ValueHelpUtil.open({
				id: "testingIDQueryValueHelp",
				multiSelect: false,
				title: "Query", // TODO: i18n
				keys: ["QueryID"],
				key: "QueryID",
				descriptionKey: "LastName",
				// densityClass: sDensityStyleClass,
				columns: [{
					title: "Query ID",
					contentValue: "{QueryID}"
				}, {
					title: "Description",
					contentValue: "{Query}"
				}],
				filterProperties: [
					"QueryID",
					"ReportTechID"
				],
				filters: [new Filter("ReportTechID", FilterOperator.EQ, sReportTechnologyID),
					new Filter("Syntax", FilterOperator.EQ, sSyntax)
				],
				models: {
					undefined: this._oModel
				},
				path: "/QueryVHSet",
				currentTokens: [],
				ok: fnOkCallback,
				cancel: fnCancelCallback
			});

		},

		/**
		 * Opens the value help dialog to select a user.
		 * @param  {string} sDensityStyleClass the density class to apply to the dialog
		 * @param  {function} fnOkCallback Is called when a user was selected. The selected value is passed into the callback.
		 * @param  {function} fnCancelCallback Is called when the value help was canceled.
		 * @param  {array} aCurrentTokens the current tokens
		 * @returns {object} The value help dialog
		 */
		openUserValueHelpMulti: function(sDensityStyleClass, fnOkCallback, fnCancelCallback, aCurrentTokens) {
			return this.openUserValueHelp(sDensityStyleClass, fnOkCallback, fnCancelCallback, aCurrentTokens, true);
		},

		openUserValueHelp: function(sDensityStyleClass, fnOkCallback, fnCancelCallback, aCurrentTokens, bMultiSelect) {
			return ValueHelpUtil.open({
				id: "testingIDUserValueHelp",
				multiSelect: !!bMultiSelect,
				title: "Person", // TODO: i18n
				keys: ["UserID"],
				key: "UserID",
				descriptionKey: "FullName",
				tokenDisplayBehaviour: "descriptionOnly",
				densityClass: sDensityStyleClass,
				columns: [{
					title: "Name",
					contentValue: "{FirstName} {LastName}"
				}, {
					title: "Email",
					contentValue: "{Email}"
				}, {
					title: "Organizational Unit",
					contentValue: "{OrgName}"
				}],
				filterProperties: [
					"FirstName"
				],
				path: "/UserVHSet",
				currentTokens: bMultiSelect ? aCurrentTokens : [],
				models: {
					undefined: this._oModel
				},
				ok: fnOkCallback,
				cancel: fnCancelCallback
			});
		},

		openPlantValueHelpMulti: function(sDensityStyleClass, fnOkCallback, fnCancelCallback, aCurrentTokens) {
			return this.openPlantValueHelp(sDensityStyleClass, fnOkCallback, fnCancelCallback, aCurrentTokens, true);
		},

		openPlantValueHelp: function(sDensityStyleClass, fnOkCallback, fnCancelCallback, aCurrentTokens, bMultiSelect) {
			return ValueHelpUtil.open({
				id: "testingIDPlantValueHelp",
				multiSelect: !!bMultiSelect,
				title: "Plant", // TODO: i18n
				keys: ["Plant"],
				key: "Plant",
				descriptionKey: "Plant",
				tokenDisplayBehaviour: "descriptionOnly",
				densityClass: sDensityStyleClass,
				columns: [{
					title: "Plant ID",
					contentValue: "{Plant}"
				}, {
					title: "Plant Description",
					contentValue: "{Txtmd}"
				}],
				filterProperties: [
					"Plant",
					"Txtmd"
				],
				path: "/PlantDescVHSet",
				currentTokens: bMultiSelect ? aCurrentTokens : [],
				models: {
					undefined: this._oModel
				},
				ok: fnOkCallback,
				cancel: fnCancelCallback
			});
		},

		openActiveReportDefinitionValueHelp: function(oValueHelpModel, sMISSolutionID, sReportType, fnOkCallback,
			fnCancelCallback) {
			let aFilters = [
				new Filter("StatusID", FilterOperator.EQ, constants.REPORT_DEFINITION_STATUS.ACTIVE),
				new Filter("MISSolutionIDFilter", FilterOperator.EQ, sMISSolutionID)
			];

			this._openReportDefinitionValueHelp(aFilters, oValueHelpModel, fnOkCallback, fnCancelCallback);
		},

		openNonRetiredReportDefinitionValueHelp: function(oValueHelpModel, fnOkCallback, fnCancelCallback) {
			let aFilters = [
				new Filter("StatusID", FilterOperator.NE, constants.REPORT_DEFINITION_STATUS.RETIRED)
			];
			this._openReportDefinitionValueHelp(aFilters, oValueHelpModel, fnOkCallback, fnCancelCallback);
		},

		openReportDefinitionValueHelp: function(oValueHelpModel, fnOkCallback, fnCancelCallback) {
			this._openReportDefinitionValueHelp([], oValueHelpModel, fnOkCallback, fnCancelCallback);
		},



		_openReportDefinitionValueHelp: function(aStickyFilters, oValueHelpModel, fnOkCallback, fnCancelCallback) {
			return ValueHelpUtil.open({
				id: "testingIDReportDefinitionValueHelp",
				title: "Report Definition", // TODO: i18n
				key: "Subject",
				descriptionKey: "Subject",
				columns: [{
					title: "Title",
					contentValue: "{Subject}"
				}, {
					title: "Status",
					contentValue: "{Status}"
				}, {
					title: "Definition Owner",
					contentValue: "{Owner}"
				}],
				filterProperties: [
					"Subject"
				],
				models: {
					undefined: this._oModel,
					vh: oValueHelpModel
				},
				filters: aStickyFilters || [],
				path: "/ReportDefinitionSet",
				searchFieldPlaceholder: "Title",
				ok: fnOkCallback,
				cancel: fnCancelCallback,
				filterItems: [
					new FilterItem({
						name: "DefinitionOwner",
						label: "Definition Owner",
						control: new Select({
							items: {
								path: "vh>/OwnerVHSet",
								template: new Item({
									key: "{vh>OwnerID}",
									text: "{vh>Owner}"
								}),
								parameters: {
									additionalElement: {
										OwnerID: ""
									}
								},
								filters: [new sap.ui.model.Filter("CrtMode", sap.ui.model.FilterOperator.EQ, "C")]
							}
						})
					})
				],
				search: function(oContext, oEvent) {
					let sQuery = oContext.searchField.getValue();
					let sDefinitionOwnerKey = oEvent.getParameters().selectionSet[0].getSelectedKey();

					let aFilters = [];

					if (sQuery) {
						aFilters.push(new Filter("Subject", FilterOperator.Contains, sQuery.toUpperCase()));
					}
					if (sDefinitionOwnerKey !== "") {
						aFilters.push(new Filter("OwnerID", FilterOperator.Contains, sDefinitionOwnerKey));
					}

					if (aFilters.length > 0) {
						oContext.table.setNoData(
							"No data"); //Workaround to show "No data" if there are no results.
						oContext.table.getBinding("rows").filter(
							new Filter({
								filters: aFilters,
								and: true
							})
						);
					} else {
						oContext.table.getBinding("rows").filter();
					}
				}
			});
		},

		/**
		 * Opens the value help dialog to select a report template.
		 * @param {Array} aStickyFilters An array of filters that can be passed to the value help and that will be also applied during search.
		 * 								 Main use case is to limit the results to specific date ranges.
		 * @param {function} fnOkCallback Is called when a report template was selected. The selected value is passed into the callback.
		 * @param {function} fnCancelCallback Is called when the value help was canceled.
		 * @returns {object} The value help dialog
		 */
		openReportTemplateValueHelp: function(aStickyFilters, fnOkCallback, fnCancelCallback) {
			return ValueHelpUtil.open({
				id: "testingIDReportTemplateValueHelp",
				title: "Report Template", // TODO: i18n
				key: "Subject",
				columns: [{
					title: "Title",
					contentValue: "{Subject}"
				}, {
					title: "Start Date",
					width: "6rem",
					contentValue: "{path: 'StartDate', type: 'sap.ui.model.type.Date', formatOptions: {UTC: true, style:'short'}}"
				}, {
					title: "End Date",
					width: "6rem",
					contentValue: "{path: 'EndDate', type: 'sap.ui.model.type.Date', formatOptions: {UTC: true, style:'short'}}"
				}],
				filterProperties: [
					"Subject"
				],
				filters: aStickyFilters || [],
				path: "/ReportTemplateSet",
				searchFieldPlaceholder: "Title",
				models: {
					undefined: this._oModel
				},
				ok: fnOkCallback,
				cancel: fnCancelCallback
			});
		},


		/**
		 * Opens the value help dialog to select a report ID.
		 * @param {string} sReportTechnologyID The report technology ID (e.g. "WAD" or "DS") that will be passed to the value help as filter and that will be also applied during search.
		 * 									   This parameter is mandatory.
		 * @param {function} fnOkCallback Is called when a report template was selected. The selected value is passed into the callback.
		 * @param {function} fnCancelCallback Is called when the value help was canceled.
		 * @returns {object} The value help dialog
		 */
		openReportIDValueHelp: function(sReportTechnologyID, fnOkCallback, fnCancelCallback) {
			return ValueHelpUtil.open({
				id: "testingIDReportIDValueHelp",
				title: "Report ID", // TODO: i18n
				key: "Subject",
				columns: [{
					title: "Report ID",
					width: "20rem",
					contentValue: "{ReportID}"
				}, {
					title: "Description",
					contentValue: "{ReportDescription}"
				}],
				filterProperties: [
					"ReportDescription"
				],
				filters: [new Filter("ReportTechnologyID", FilterOperator.EQ, sReportTechnologyID)],
				path: "/ReportIDVHSet",
				models: {
					undefined: this._oModel
				},
				ok: fnOkCallback,
				cancel: fnCancelCallback
			});
		},

		openReportVariableValueHelp: function(sReportTechnologyID, sReportID, fnOkCallback, fnCancelCallback) {
			let sPath =
				"/ReportIDVHSet(" +
				"ReportTechnologyID='" + sReportTechnologyID + "',ReportID='" + sReportID + "'" +
				")/QueryVariables";

			return ValueHelpUtil.open({
				id: "testingIDReportVariableValueHelp",
				title: "Report Variables", // TODO: i18n
				key: "VariableUID",
				columns: [{
					title: "Variable ID",
					width: "20rem",
					contentValue: "{VariableID}"
				}, {
					title: "Description",
					contentValue: "{Description}"
				}],
				filterProperties: [
					"VariableID"
				],
				path: sPath,
				models: {
					undefined: this._oModel
				},
				ok: fnOkCallback,
				cancel: fnCancelCallback
			});
		},

		_selectOrgUnitGeneric: function(oCallerView, sDensityStyleClass, aAllowedMISSolutionIDs, sPreselectedMISSolutionID,
			aPreselectedOrgUnitIDs, sPeriodID, bMultiSelect, bStartWithFav, fnOrgUnitSelected, fnSolutionChanged,
			vAuthFieldToCheckInOrgUnit, fnOnCancel) {

			OrgUnitSelectorController.createController(oCallerView, sDensityStyleClass, sPeriodID, bStartWithFav,
				function afterClose() {}).then(
				function(oController) {
					oController.setAllowedSolutionIDs(aAllowedMISSolutionIDs);
					oController.setMultiSelect(bMultiSelect);

					if (sPreselectedMISSolutionID) {
						oController.setPreselection(sPreselectedMISSolutionID, aPreselectedOrgUnitIDs);
					}

					if (typeof vAuthFieldToCheckInOrgUnit === "boolean") {
						oController.setSkipAuthenticationCheck(!vAuthFieldToCheckInOrgUnit);
					} else if (vAuthFieldToCheckInOrgUnit) {
						oController.setCheckAuthFieldInOrgUnit(vAuthFieldToCheckInOrgUnit);
					}

					oController.setOrgUnitSelectedHandler(fnOrgUnitSelected);
					oController.setSolutionChangedHandler(fnSolutionChanged);
					oController.setCancelHandler(fnOnCancel);


					oController.initialize(oCallerView,
						sPeriodID); //TODO: Put all mandatory parameters into initialize method
					return oController.showDialog();
				});
		},

		selectOrgUnit: function(oCallerView, sDensityStyleClass, sMISSolutionID, sPreselectedOrgUnitID, sPeriodID,
			bStartWithFav,
			fnOrgUnitSelected, sAuthFieldToCheckInOrgUnit, fnOnCancel) {

			let aPreselectedOrgUnitIDs = sPreselectedOrgUnitID ? [sPreselectedOrgUnitID] : null;
			return this._selectOrgUnitGeneric(oCallerView, sDensityStyleClass, [sMISSolutionID], sMISSolutionID,
				aPreselectedOrgUnitIDs,
				sPeriodID, false, bStartWithFav, fnOrgUnitSelected, null, sAuthFieldToCheckInOrgUnit, fnOnCancel);
		},

		selectSolutionAndOrgUnit: function(oCallerView, sDensityStyleClass, aAllowedMISSolutionIDs,
			sPreselectedMISSolutionID,
			aPreselectedOrgUnitIDs, sPeriodID, bStartWithFav, fnOrgUnitSelected, fnSolutionChanged,
			sAuthFieldToCheckInOrgUnit) {

			return this._selectOrgUnitGeneric(oCallerView, sDensityStyleClass, aAllowedMISSolutionIDs,
				sPreselectedMISSolutionID,
				aPreselectedOrgUnitIDs, sPeriodID, false, bStartWithFav, fnOrgUnitSelected, fnSolutionChanged,
				sAuthFieldToCheckInOrgUnit);
		},

		selectMultipleOrgUnits: function(oCallerView, sDensityStyleClass, sMISSolutionID, aPreselectedOrgUnitIDs, sPeriodID,
			bStartWithFav,
			fnOrgUnitSelected, sAuthFieldToCheckInOrgUnit) {

			return this._selectOrgUnitGeneric(oCallerView, sDensityStyleClass, [sMISSolutionID], sMISSolutionID,
				aPreselectedOrgUnitIDs,
				sPeriodID, true, bStartWithFav, fnOrgUnitSelected, null, sAuthFieldToCheckInOrgUnit);
		},

		selectSolutionAndMultipleOrgUnits: function(oCallerView, sDensityStyleClass, aAllowedMISSolutionIDs,
			sPreselectedMISSolutionID,
			aPreselectedOrgUnitIDs, sPeriodID, bStartWithFav, fnOrgUnitSelected, fnSolutionChanged,
			sAuthFieldToCheckInOrgUnit) {

			return this._selectOrgUnitGeneric(oCallerView, sDensityStyleClass, aAllowedMISSolutionIDs,
				sPreselectedMISSolutionID,
				aPreselectedOrgUnitIDs, sPeriodID, true, bStartWithFav, fnOrgUnitSelected, fnSolutionChanged,
				sAuthFieldToCheckInOrgUnit);
		},

		selectTextObject: function(
			oCallerView, oLinkBaseTextObject, sDensityStyleClass, sMISSolutionID, sPreselectedOrgUnitID, sPeriodID,
			bStartWithFav, originArea, sWizardType, fnObjectSelected, multipleObjects
		) {
			const oRelateDialog = new RelateObjectDialog({
				objectType: sWizardType,
				solutionID: sMISSolutionID,
				orgID: sPreselectedOrgUnitID,
				periodID: sPeriodID,
				allowRiskCharts: oLinkBaseTextObject.__metadata.type.indexOf("MAIN_SRV.MeetingTopic") > -1,
				selectableSolutionIDs: [sMISSolutionID],
				sourceObject: oLinkBaseTextObject,
				router: oCallerView.getController().getRouter(),
				multipleObjects: multipleObjects || false,
				originArea: originArea || ""
			});
			if (sMISSolutionID === constants.MIS_SOLUTIONS.PR && sWizardType === "A") {
				oRelateDialog.setAdditionalFilters([
					new Filter("Published", FilterOperator.EQ, false)
				]);
			}

			oCallerView.addDependent(oRelateDialog);
			oRelateDialog.open(fnObjectSelected);
		},

		createTextObject: function(
			oCallerView, sMISSolutionID, sPreselectedOrgUnitID, sPeriodID,
			sWizardType, favArray, selectableSolutionIDs, fnObjectSelected, multipleObjects
		) {
			const oRelateDialog = new TextObjectDialog({
				objectType: sWizardType,
				solutionID: sMISSolutionID,
				orgID: sPreselectedOrgUnitID,
				periodID: sPeriodID,
				selectableSolutionIDs: selectableSolutionIDs,
				router: oCallerView.getController().getRouter(),
				originArea: "",
				favArray: favArray
			});

			oCallerView.addDependent(oRelateDialog);
			oRelateDialog.open(fnObjectSelected);
		},

		selectTextObjectMultiMisSolution: function(
			oCallerView, oLinkBaseTextObject, sDensityStyleClass, sMISSolutionID, sPreselectedOrgUnitID, sPeriodID,
			bStartWithFav, originArea, sWizardType, aSelectableMISSolutionIDs, fnObjectSelected, aRelatedTypesTRMData, aRelatedTypesChartData
		) {
			const oRelateDialog = new RelateObjectDialog({
				objectType: sWizardType,
				solutionID: sMISSolutionID,
				orgID: sPreselectedOrgUnitID,
				periodID: sPeriodID,
				allowRiskCharts: oLinkBaseTextObject.__metadata.type.indexOf("MAIN_SRV.MeetingTopic") > -1,
				allowTaskRisks: sMISSolutionID === constants.MIS_SOLUTIONS.A2A,
				allowRiskIssues: sMISSolutionID === constants.MIS_SOLUTIONS.A2A,
				selectableSolutionIDs: aSelectableMISSolutionIDs,
				sourceObject: oLinkBaseTextObject,
				router: oCallerView.getController().getRouter(),
				multipleObjects: true,
				originArea: originArea || ""
			});
			if (aRelatedTypesChartData && aRelatedTypesChartData.length > 0) {
				oRelateDialog.setRelatedTypesData(aRelatedTypesChartData);
			}
			if (sMISSolutionID === constants.MIS_SOLUTIONS.PR && sWizardType === "A") {
				oRelateDialog.setAdditionalFilters([
					new Filter("Published", FilterOperator.EQ, false)
				]);
			}

			oCallerView.addDependent(oRelateDialog);
			oRelateDialog.open(fnObjectSelected);
		}

	});
});