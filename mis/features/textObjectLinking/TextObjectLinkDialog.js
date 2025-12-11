sap.ui.define([
	"mis/common/controls/utils/RequestUtil", "sap/ui/model/json/JSONModel", "mis/common/controls/Dialog",
	"mis/common/util/MISDevice", "sap/ui/model/Sorter", "sap/ui/model/Filter",
	"sap/ui/model/FilterOperator", "sap/base/Log",
	"mis/common/textObject/formatter", "mis/common/constants/constants"
], function(
	RequestUtil, JSONModel, Dialog,
	MISDevice, Sorter, Filter,
	FilterOperator, Log,
	formatter, constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	// Using prefix "t" for types...
	const tRisk = constants.TEXT_OBJECT_TYPES.RISK;
	const tRiskIssue = constants.TEXT_OBJECT_TYPES.RISKISSUE;
	const tTaskRisk = constants.TEXT_OBJECT_TYPES.TRMRISK;
	const tRiskChart = constants.TEXT_OBJECT_TYPES.CHART;
	const tAction = constants.TEXT_OBJECT_TYPES.ACTION;
	const tStrategicObjective = constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE;
	const tIndicator = constants.TEXT_OBJECT_TYPES.INDICATOR;
	const tPeriodIndicator = constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR;
	const tActivity = constants.TEXT_OBJECT_TYPES.ACTIVITY;
	const tFinding = constants.TEXT_OBJECT_TYPES.FINDING;
	const tLists = constants.TEXT_OBJECT_TYPES.LISTS;

	const tChartMap = constants.CHART_OPTIONS.PLOT;
	const tChartMatrix = constants.CHART_OPTIONS.MATRIX;
	const tChartRadar = constants.CHART_OPTIONS.RADAR;
	const tChartBI = constants.CHART_OPTIONS.BI;
	const tChartTRM = constants.CHART_OPTIONS.TRM;
	const tChartRRM = constants.CHART_OPTIONS.RRM;


	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let TextObjectLinkDialog = Dialog.extend("mis.features.textObjectLinking.TextObjectLinkDialog", {
		metadata: {
			properties: {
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
				objectType: {
					type: "string",
					defaultValue: null
				},
				allowRisk: {
					type: "boolean",
					defaultValue: false
				},
				allowRiskIssues: {
					type: "boolean",
					defaultValue: false
				},
				allowTaskRisks: {
					type: "boolean",
					defaultValue: false
				},
				enabled: {
					type: "boolean",
					defaultValue: true
				},
				router: {
					type: "object",
					defaultValue: null
				},
				multipleObjects: {
					type: "boolean",
					defaultValue: false
				},
				originArea: {
					type: "string",
					defaultValue: null
				},
				favArray: {
					type: "object",
					defaultValue: []
				},
				selectedTab: {
					type: "string",
					defaultValue: ""
				}
			}
		},

		renderer: "sap.m.DialogRenderer"
	});

	TextObjectLinkDialog.prototype._formatter = formatter;


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	TextObjectLinkDialog.prototype.init = function() {
		Dialog.prototype.init.apply(this, arguments);
		this.bindProperty("title", "i18n>textObjectLinkDialogDefaultTitle");
		this.setVerticalScrolling(true);
		this.setHorizontalScrolling(false);
		this.setContentHeight("100%");
		this.setContentWidth("70%");
		this.addDialogButtons();
		this.attachAfterClose(this.destroy.bind(this));

		this._rowTemplates = {};
		this._mRelatedTypes = {};
		this._mContentLoaded = {};
		this._iSelectedItems = 0;
		this._aAdditionalListFilters = [];

		this._oViewModel = new JSONModel({
			sObjectType: tRisk,
			bShowChartsSelectorButton: false,
			bShowRiskSelectorButton: true,
			bShowIssuesSelectorButton: true,
			bShowTRMSelectionButton: true,
			bShowRRMSelectionButton: true,

			bCreateButtonVisible: false,
			bOKButtonVisible: true,
			bStep2ButtonVisible: false,
			bBackButtonVisible: false,
			bNoItemsSelected: true,
			bIsQuickAdd: false
		});

		this.setModel(this._oViewModel, "viewModel");

		this.addStyleClass("misObjectLinkingDialog");
		this.addStyleClass(MISDevice.getContentDensityClass());
	};


	TextObjectLinkDialog.prototype.destroy = function() {
		this._deleteCache();
		delete this._aAdditionalListFilters;

		return Dialog.prototype.destroy.apply(this, arguments);
	};

	/////////////////////////////////////////// Methods To Be Overwritten //////////////////////////////////////////


	/**
	 * Called when the list of objects has finished loading. The given contexts correspond to all items in the list.
	 *
	 * @param {sap.ui.model.Context[]} aListContexts - The binding context for all items in the list
	 */
	TextObjectLinkDialog.prototype.markObjects = function(aListContexts) {
		Log.error("[TextObjectLinkDialog] Method markObjects must be overwritten.");
	};

	/**
	 * Called when an item in the list is pressed
	 *
	 * @param {Event} oEvent - The list item press event
	 */
	TextObjectLinkDialog.prototype.onItemPress = function(oEvent) {
		Log.error("[TextObjectLinkDialog] Method onItemPress must be overwritten.");
	};

	/**
	 * Called upon initialization. Add Dialog Buttons here.
	 */
	TextObjectLinkDialog.prototype.addDialogButtons = function() {
		Log.error("[TextObjectLinkDialog] Method addDialogButtons must be overwritten.");
	};


	TextObjectLinkDialog.prototype.reload = function() {
		Log.error("[TextObjectLinkDialog] Method reload must be overwritten.");
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	TextObjectLinkDialog.prototype.setAllowRisk = function(bAllow) {
		this._oViewModel.setProperty("/bShowRiskSelectorButton", !!bAllow);
		return this.setProperty("allowRisk", bAllow, true);
	};

	TextObjectLinkDialog.prototype.setAllowRiskIssues = function(bAllow) {
		this._oViewModel.setProperty("/bShowIssuesSelectorButton", !!bAllow);
		return this.setProperty("allowRiskIssues", bAllow, true);
	};

	TextObjectLinkDialog.prototype.setAllowTaskRisk = function(bAllow) {
		this._oViewModel.setProperty("/bShowTRMSelectionButton", !!bAllow);
		return this.setProperty("allowTaskRisks", bAllow, true);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	TextObjectLinkDialog.prototype.setAdditionalFilters = function(aAdditionalListFilters) {
		this._aAdditionalListFilters = aAdditionalListFilters;
	};

	TextObjectLinkDialog.prototype.getAdditionalFilters = function() {
		return this._aAdditionalListFilters;
	};


	TextObjectLinkDialog.prototype.open = function(fnObjectsSelected) {
		this._fnObjectsSelected = fnObjectsSelected;

		// Load Fragment for ObjectType
		this.reload();

		Dialog.prototype.open.apply(this, arguments);
	};

	TextObjectLinkDialog.prototype.byId = function(sId) {
		return sap.ui.getCore().byId(this.getId() + "--content--" + sId);
	};

	TextObjectLinkDialog.prototype.getSelectedObjects = function() {
		let sObjectType = this.getObjectType();

		const mObjects = {};
		const sPeriodID = this.getPeriodID();
		const sMISSolutionID = this.getSolutionID();
		const sOrgID = this.getOrgID();

		this._oViewModel.setProperty(
			"/bShowRiskIssueSelectorButton",
			sMISSolutionID === constants.MIS_SOLUTIONS.A2A
		);

		this._oViewModel.setProperty(
			"/bShowTaskRiskSelectorButton",
			sMISSolutionID === constants.MIS_SOLUTIONS.A2A
		);
		// TODO: set /bShowChartsSelectorButton

		let fnSelected = function(mObject) {
			return mObject._selected && mObject._enabled !== false;
		};
		let fnGetAllListObjects = function(sListId) {
			let oList = this.byId(sListId);
			if (!oList) {
				return [];
			}
			let oBinding = oList.getBinding("items");
			return oBinding ? oBinding.getModel().getProperty(oBinding.getPath()) : [];
		}.bind(this);

		if (this._isAssuranceObject(sObjectType)) {
			mObjects[tActivity] = fnGetAllListObjects(this._getTableId(tActivity)).filter(fnSelected);
			mObjects[tFinding] = fnGetAllListObjects(this._getTableId(tFinding)).filter(fnSelected);

			let aAssuranceLists = [
				this._makeListRelation(tActivity, "ListType", this.byId("listActivity")),
				this._makeListRelation(tFinding, "ListType", this.byId("listFinding")),
				this._makeListRelation(tAction, "ListType", this.byId("listAction")),
			];

			aAssuranceLists = aAssuranceLists.filter(a => a !== null);
			mObjects[tLists] = aAssuranceLists;
		} else if (sObjectType === tRisk || sObjectType === tRiskIssue || sObjectType === tRiskChart || sObjectType === tTaskRisk) {
			//Risks
			mObjects[tRisk] = fnGetAllListObjects("linkableObjectsTable").filter(fnSelected);

			//Risk Issues
			mObjects[tRiskIssue] = fnGetAllListObjects("linkableRiskIssuesTable").filter(fnSelected);

			// Task Riak
			mObjects[tTaskRisk] = fnGetAllListObjects("linkableTaskRisksTable").filter(fnSelected);

			let aCharts = [];
			const oChartMap = this.byId("chartRiskMap");
			if (!this._mRelatedTypes[sOrgID + "|" + tChartMap] && oChartMap && oChartMap.getSelected()) {
				aCharts.push({
					OrgID: sOrgID,
					MISSolutionID: sMISSolutionID,
					ChartType: tChartMap
				});
			}
			const oChartSSU = this.byId("chartSSU");
			if (!this._mRelatedTypes[sOrgID + "|" + tChartMatrix] && oChartSSU && oChartSSU.getSelected()) {
				aCharts.push({
					OrgID: sOrgID,
					MISSolutionID: sMISSolutionID,
					ChartType: tChartMatrix,
					SubChartType: constants.CHART_SUBTYPE.SSU
				});
			}
			const oChartBI = this.byId("chartBI");
			if (!this._mRelatedTypes[sOrgID + "|" + tChartBI] && oChartBI && oChartBI.getSelected()) {
				aCharts.push({
					OrgID: sOrgID,
					MISSolutionID: sMISSolutionID,
					ChartType: tChartBI,
					SubChartType: constants.CHART_SUBTYPE.BI
				});
			}
			const oChartRadar = this.byId("chartRadar");
			if (!this._mRelatedTypes[sOrgID + "|" + tChartRadar] && oChartRadar && oChartRadar.getSelected()) {
				aCharts.push({
					OrgID: sOrgID,
					MISSolutionID: sMISSolutionID,
					ChartType: tChartRadar
				});
			}
			const oChartTrm = this.byId("chartTrm");
			if (!this._mRelatedTypes[sOrgID + "|" + tChartTRM] && oChartTrm && oChartTrm.getSelected()) {
				aCharts.push({
					OrgID: sOrgID,
					MISSolutionID: sMISSolutionID,
					ChartType: tChartTRM
				});
			}
			const oChartRrm = this.byId("chartRrm");
			if (!this._mRelatedTypes[sOrgID + "|" + tChartRRM] && oChartRrm && oChartRrm.getSelected()) {
				aCharts.push({
					OrgID: sOrgID,
					MISSolutionID: sMISSolutionID,
					ChartType: tChartRRM
				});
			}
			mObjects[tRiskChart] = aCharts;
		} else {
			if (sObjectType === tIndicator && sPeriodID !== constants.PERIODS.FUTURE_ID) {
				sObjectType = tPeriodIndicator;
			}
			mObjects[sObjectType] = fnGetAllListObjects(this._getTableId(sObjectType)).filter(fnSelected);
		}

		return mObjects;
	};

	TextObjectLinkDialog.prototype._makeListRelation = function(sType, sProperty, oCheckbox) {
		const sOrgID = this.getOrgID();
		if (!this._mRelatedTypes[sOrgID + "|" + sType] && oCheckbox && oCheckbox.getSelected()) {
			const oRelation = {
				OrgID: sOrgID,
				MISSolutionID: this.getSolutionID(),
			};
			oRelation[sProperty] = sType;
			return oRelation;
		}
		return null;
	};

	TextObjectLinkDialog.prototype._isAssuranceObject = function(sObjectType) {
		return [
			constants.TEXT_OBJECT_TYPES.ACTIVITY,
			constants.TEXT_OBJECT_TYPES.FINDING,
			constants.TEXT_OBJECT_TYPES.LISTS
		].includes(sObjectType);
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	TextObjectLinkDialog.prototype.onChangeTab = function(oEvent) {
		let sObjectType = oEvent.getParameter("item").getKey();
		this.setObjectType(sObjectType);

		if (sObjectType === tRiskChart) {
			this._bindCharts();
		} else if (sObjectType === tLists) {
			this._bindAssuranceList();
		} else {
			let oBinding = this.byId(this._getTableId(sObjectType)).getBinding("items");
			if (!oBinding) {
				this._bindTable(this._getTableId(sObjectType), sObjectType).then(
					this.markObjects.bind(this)
				);
			}
		}
	};

	TextObjectLinkDialog.prototype.onSearchChange = function(oEvent) {
		let sQuery = oEvent.getParameter("newValue");
		clearTimeout(this._searchTimeout);
		/* eslint-disable sap-timeout-usage */
		this._searchTimeout = setTimeout(this._onSearchChange.bind(this, sQuery), 250);
		/* eslint-enable sap-timeout-usage */
	};


	TextObjectLinkDialog.prototype._onSearchChange = function(sQuery) {
		const sContains = FilterOperator.Contains;
		const sType = this.getObjectType();
		const aFilters = [];

		// TODO: How to search for formatted dates?

		switch (sType) {
			case tIndicator:
			case tPeriodIndicator:
				// Special case: For indicators we have to search in SubjectConcatenated instead of Subject
				aFilters.push(new Filter("SubjectConcatenated", sContains, sQuery));
				aFilters.push(new Filter("Perspective", sContains, sQuery));
				aFilters.push(new Filter("PerspectiveShort", sContains, sQuery));
				// TODO: How to search for report type - text is stored in constants.REPORT_TYPES_LONG_DESCRIPTIONS
				break;

			case tRisk:
			case tRiskIssue:
			case tTaskRisk:
				aFilters.push(new Filter("Subject", sContains, sQuery));
				aFilters.push(new Filter("Perspective", sContains, sQuery));
				aFilters.push(new Filter("PerspectiveShort", sContains, sQuery));
				aFilters.push(new Filter("RiskCategory", sContains, sQuery));

				aFilters.push(new Filter("RiskIssueCategory1", sContains, sQuery));
				aFilters.push(new Filter("RiskIssueCategory2", sContains, sQuery));
				break;

			case tAction:
				aFilters.push(new Filter("Subject", sContains, sQuery));
				aFilters.push(new Filter("Perspective", sContains, sQuery));
				aFilters.push(new Filter("PerspectiveShort", sContains, sQuery));
				aFilters.push(new Filter("PersonResponsible/FullName", sContains, sQuery));
				break;

			case tStrategicObjective:
				aFilters.push(new Filter("Subject", sContains, sQuery));
				aFilters.push(new Filter("Perspective", sContains, sQuery));
				aFilters.push(new Filter("PerspectiveShort", sContains, sQuery));
				break;

			case tFinding:
			case tActivity:
				aFilters.push(new Filter("Subject", sContains, sQuery));
				break;

			default:
				Log.error("[TextObjectLinkDialog] Search not allowed for type " + sType);
				break;
		}

		const oFilter = new Filter({
			filters: aFilters,
			and: false
		});

		this._getAllTablesIds(sType).forEach(sId => {
			const oBinding = this.byId(sId).getBinding("items");
			if (oBinding) {
				oBinding.filter([oFilter]);
			}
		});
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	TextObjectLinkDialog.prototype._getTypeProperty = function() {
		const sObjectType = this.getObjectType();
		switch (sObjectType) {
			case tRisk:
			case tRiskIssue:
			case tRiskChart:
			case tTaskRisk:
				return "ChartType";
			case tActivity:
			case tFinding:
			case tLists:
				return "ListType";
		}
	};

	TextObjectLinkDialog.prototype._getAllTablesIds = function(sType) {
		if (this.getMultipleObjects()) {
			switch (sType) {
				case tRisk:
				case tRiskIssue:
				case tRiskChart:
				case tTaskRisk:
					return [this._getTableId(tRisk), this._getTableId(tRiskIssue), this._getTableId(tTaskRisk)];
				case tActivity:
				case tFinding:
				case tLists:
					return [this._getTableId(tActivity), this._getTableId(tFinding)];
				default:
					return Promise.reject(new Error(`[TextObjectLinkDialog] Unknown object type: ${sType} for multiple tab step`));
			}
		} else {
			return [this._getTableId(sType)];
		}
	};

	TextObjectLinkDialog.prototype._selectionCount = function(iCount) {
		this._iSelectedItems += iCount;
		this._oViewModel.setProperty("/bNoItemsSelected", this._iSelectedItems === 0);
	};

	TextObjectLinkDialog.prototype._whenContentLoaded = function() {
		const sObjectType = this.getObjectType();

		if (!this._mContentLoaded[sObjectType]) {
			this._mContentLoaded[sObjectType] = this._loadContent(sObjectType);
		}

		return this._mContentLoaded[sObjectType];
	};


	TextObjectLinkDialog.prototype._loadMultipleSelectContent = function(sObjectType) {
		if (this.getSelectedTab() !== "strategicPillars") {
			switch (sObjectType) {
				case tRisk:
				case tRiskIssue:
				case tRiskChart:
				case tTaskRisk:
					return "mis.features.textObjectLinking.fragments.RiskRiskIssueList";
				case tActivity:
				case tFinding:
				case tLists:
					return "mis.features.textObjectLinking.fragments.AssuranceList";
				default:
					return Promise.reject(new Error(`[TextObjectLinkDialog] Unknown object type: ${sObjectType} for multiple tab step`));
			}
		} else {
			switch (sObjectType) {
				case tRisk:
				case tRiskIssue:
				case tRiskChart:
				case tTaskRisk:
					return "mis.features.textObjectLinking.fragments.RiskRiskIssueSPList";
				case tActivity:
				case tFinding:
				case tLists:
					return "mis.features.textObjectLinking.fragments.AssuranceSPList";
				default:
					return Promise.reject(new Error(`[TextObjectLinkDialog] Unknown object type: ${sObjectType} for multiple tab step`));
			}
		}
	};

	TextObjectLinkDialog.prototype._loadSingleSelectContent = function(sObjectType) {
		if (this.getSelectedTab() !== "strategicPillars") {
			switch (sObjectType) {
				case tAction:
					return "mis.features.textObjectLinking.fragments.ActionList";
				case tIndicator:
				case tPeriodIndicator:
					return "mis.features.textObjectLinking.fragments.IndicatorList";
				case tStrategicObjective:
					return "mis.features.textObjectLinking.fragments.StrategicObjectiveList";
				case tActivity:
					return "mis.features.textObjectLinking.fragments.ActivityList";
				case tFinding:
					return "mis.features.textObjectLinking.fragments.FindingList";
				case tRisk:
					return "mis.features.textObjectLinking.fragments.RiskList";
				case tRiskIssue:
					return "mis.features.textObjectLinking.fragments.RiskIssueList";
				case tTaskRisk:
					return "mis.features.textObjectLinking.fragments.TrmRiskList";
				default:
					return Promise.reject(new Error("[TextObjectLinkDialog] Unknown object type: " + sObjectType));
			}
		} else {
			switch (sObjectType) {
				case tAction:
					return "mis.features.textObjectLinking.fragments.ActionSPList";
				case tIndicator:
				case tPeriodIndicator:
					return "mis.features.textObjectLinking.fragments.IndicatorSPList";
				case tStrategicObjective:
					return "mis.features.textObjectLinking.fragments.StrategicObjectiveSPList";
				case tActivity:
					return "mis.features.textObjectLinking.fragments.ActivitySPList";
				case tFinding:
					return "mis.features.textObjectLinking.fragments.FindingSPList";
				case tRisk:
					return "mis.features.textObjectLinking.fragments.RiskSPList";
				case tRiskIssue:
					return "mis.features.textObjectLinking.fragments.RiskIssueSPList";
				case tTaskRisk:
					return "mis.features.textObjectLinking.fragments.TrmRiskSPList";
				default:
					return Promise.reject(new Error("[TextObjectLinkDialog] Unknown object type: " + sObjectType));
			}
		}
	};

	TextObjectLinkDialog.prototype._loadContent = function(sObjectType) {
		let sFragmentName;
		if (this.getMultipleObjects()) {
			sFragmentName = this._loadMultipleSelectContent(sObjectType);
		} else {
			sFragmentName = this._loadSingleSelectContent(sObjectType);
		}

		return RequestUtil.loadXMLFragment(
			sFragmentName, this, this.getId() + "--content"
		);
	};

	TextObjectLinkDialog.prototype._getTableId = function(sObjectType) {
		switch (sObjectType) {
			case tRiskIssue:
				return "linkableRiskIssuesTable";
			case tTaskRisk:
				return "linkableTaskRisksTable";
			case tActivity:
				return "linkableActivityTable";
			case tFinding:
				return "linkableFindingTable";
			default:
				return "linkableObjectsTable";
		}
	};

	TextObjectLinkDialog.prototype._bindList = function() {
		let pBound;
		let sObjectType = this.getObjectType();

		if (sObjectType === tLists) {
			pBound = this._bindAssuranceList();
		} else if (sObjectType === tRiskChart) {
			pBound = this._bindCharts();
		} else {
			pBound = this._bindTable(this._getTableId(sObjectType), sObjectType);
		}

		return pBound;
	};

	TextObjectLinkDialog.prototype._bindAssuranceList = function() {
		const sOrgID = this.getOrgID();
		this._setPreselectedRelatedType(constants.TEXT_OBJECT_TYPES.ACTIVITY, "listActivity", sOrgID);
		this._setPreselectedRelatedType(constants.TEXT_OBJECT_TYPES.FINDING, "listFinding", sOrgID);
		this._setPreselectedRelatedType(constants.TEXT_OBJECT_TYPES.ACTION, "listAction", sOrgID);
	};

	TextObjectLinkDialog.prototype._bindCharts = function() {
		const sOrgID = this.getOrgID();
		this._setPreselectedRelatedType(constants.CHART_OPTIONS.PLOT, "chartRiskMap", sOrgID);
		this._setPreselectedRelatedType(constants.CHART_OPTIONS.MATRIX, "chartSSU", sOrgID);
		this._setPreselectedRelatedType(constants.CHART_OPTIONS.RADAR, "chartRadar", sOrgID);
		this._setPreselectedRelatedType(constants.CHART_OPTIONS.BI, "chartBI", sOrgID);
		this._setPreselectedRelatedType(constants.CHART_OPTIONS.TRM, "chartTrm", sOrgID);
		this._setPreselectedRelatedType(constants.CHART_OPTIONS.RRM, "chartRrm", sOrgID);
	};

	TextObjectLinkDialog.prototype._setPreselectedRelatedType = function(sType, sCheckboxId, sOrgID) {
		let bRelatedTypeSelected = !!this._mRelatedTypes[sOrgID + "|" + sType];
		this.byId(sCheckboxId).setSelected(bRelatedTypeSelected);
		this.byId(sCheckboxId).setEnabled(!bRelatedTypeSelected);
	};

	TextObjectLinkDialog.prototype._getExpandsByOjectType = function(sObjectType) {
		switch (sObjectType) {
			case tAction:
				return "PersonResponsibles";
			case tActivity:
				return "PersonResponsible,PersonOwner";
			case tFinding:
				return "PersonResponsibles";
			default:
				return "";
		}
	};

	TextObjectLinkDialog.prototype._createSorters = function(sObjectType) {
		if (this.getSelectedTab() !== "strategicPillars") {
			switch (sObjectType) {
				case tIndicator:
					return [new Sorter("Perspective"), new Sorter("SubjectConcatenated")];
				case tActivity:
					return [new Sorter("ActivityType/SortOrder"), new Sorter("Subject")];
				case tFinding:
					return [new Sorter("AssuranceClassification/Classification"), new Sorter("Subject")];
				default:
					return [new Sorter("Perspective"), new Sorter("Subject")];
			}
		} else {
			switch (sObjectType) {
				case tIndicator:
					return [new Sorter("StrategicPillar"), new Sorter("SubjectConcatenated")];
				case tActivity:
					return [new Sorter("StrategicPillar"), new Sorter("ActivityType/SortOrder"), new Sorter("Subject")];
				case tFinding:
					return [new Sorter("AssuranceClassification/Classification"), new Sorter("Subject")];
				default:
					return [new Sorter("StrategicPillar"), new Sorter("Subject")];
			}
		}
	};

	TextObjectLinkDialog.prototype._bindTable = function(sTableId, sObjectType) {
		const aFilters = [
			new Filter("MISSolutionID", FilterOperator.EQ, this.getSolutionID()),
			new Filter("PeriodID", FilterOperator.EQ, this.getPeriodID()),
			new Filter("OrgID", FilterOperator.EQ, this.getOrgID()),
			new Filter("OriginArea", FilterOperator.EQ, this.getOriginArea())
		].concat(this._aAdditionalListFilters);

		if (this.getSelectedTab() !== "" || this.getSelectedTab() !== undefined) {
			if (this.getSelectedTab() !== "strategicPillars") {
				aFilters.concat(new Filter("PerspectiveID", FilterOperator.NE, ' '));
			} else {
				aFilters.concat(new Filter("StrategicPillarID", FilterOperator.NE, ' '));
			}
		}

		const sExpands = this._getExpandsByOjectType(sObjectType);

		const aSorters = this._createSorters(sObjectType);

		const sPath = this._getBindingPath(sObjectType);

		const oTable = this.byId(sTableId);

		// In case the template is not already available, it must be the first row in the Table
		if (!this._rowTemplates[sTableId]) {
			this._rowTemplates[sTableId] = oTable.getItems()[0];
			oTable.removeItem(this._rowTemplates[sTableId]);
		}

		let oBindingInfo = {
			model: "vh",
			path: sPath,
			template: this._rowTemplates[sTableId],
			filters: aFilters,
			sorter: aSorters,
			length: 9999,
			parameters: {
				expand: sExpands
			}
		};

		oTable.bindAggregation("items", oBindingInfo);

		oTable.setBusyIndicatorDelay(0);
		oTable.setBusy(true);
		return this._whenBindingHasData(oTable, "items").then(function(oBinding) {
			oTable.setBusy(false);
			return oBinding.getContexts();
		});
	};

	TextObjectLinkDialog.prototype._whenBindingHasData = function(oManagedObject, sBindingName) {
		const fnCheckBinding = function(fnResolve, sReason) {
			const oBinding = oManagedObject.getBinding(sBindingName);
			if (!oBinding) {
				this.attachEventOnce("modelContextChange", fnCheckBinding.bind(this, fnResolve, "context"));
			} else {
				if (sReason !== "change" && oBinding.getLength() === 0) {
					oBinding.getModel().listRead(oBinding.getPath()).then(fnResolve.bind(null,
						oBinding)); // Only works with cached model
				} else {
					fnResolve(oBinding);
				}
			}
		}.bind(this);

		return new Promise(fnCheckBinding);
	};


	TextObjectLinkDialog.prototype._getBindingPath = function(sTextObjectType) {
		let sPath;
		const sPeriodID = this.getPeriodID();

		switch (sTextObjectType) {
			case tRisk:
				sPath = "/RiskSet";
				break;

			case tRiskIssue:
				sPath = "/RiskIssueSet";
				break;

			case tTaskRisk:
				sPath = "/RiskTrmSet";
				break;

			case tAction:
				sPath = "/ActionSet";
				break;

			case tIndicator:
			case tPeriodIndicator:
				sPath = sPeriodID === constants.PERIODS.FUTURE_ID ?
					"/IndicatorVariantSet" :
					"/IndicatorPeriodVariantSet";
				break;

			case tStrategicObjective:
				sPath = "/StrategicObjectiveSet";
				break;

			case tActivity:
				sPath = "/ActivitySet";
				break;

			case tFinding:
				sPath = "/FindingSet";
				break;

			default:
				Log.error("[TextObjectLinkDialog] unknown TextObject type: " + sTextObjectType);
		}

		return sPath;
	};

	TextObjectLinkDialog.prototype._deleteTableCache = function(tableId) {
		const oTable = this.byId(tableId);
		if (oTable) {
			const oBinding = oTable.getBinding("items");
			if (oBinding && oBinding.deleteCachedData) {
				oBinding.deleteCachedData();
			}
		}
	};

	TextObjectLinkDialog.prototype._deleteCache = function() {
		[
			"linkableRiskIssuesTable",
			"linkableTaskRisksTable",
			"linkableActivityTable",
			"linkableFindingTable",
			"linkableObjectsTable"
		].forEach(this._deleteTableCache.bind(this));
	};



	////////////////////////////////////////////////// Formatters //////////////////////////////////////////////////

	TextObjectLinkDialog.prototype._formatterFalse = function(vValue) {
		return vValue === false;
	};


	TextObjectLinkDialog.prototype._formatterRowType = function(vValue) {
		if (vValue === false) {
			return "Inactive";
		} else {
			return "Active";
		}
	};


	TextObjectLinkDialog.prototype._formatterIsSelectable = function(sID) {
		return Math.random() > 0.5;
	};


	TextObjectLinkDialog.prototype._formatterReportType = function(sReportType) {
		let sDescription = constants.REPORT_TYPES_LONG_DESCRIPTIONS[sReportType];
		if (sDescription) {
			return sDescription;
		}
		return sReportType;
	};


	TextObjectLinkDialog.prototype._formatterSharedTextObjectIndicator = function(sOrgUnitID, sOrgName) {
		return this._formatter.sharedText(this.getOrgID(), sOrgUnitID, sOrgName);
	};

	TextObjectLinkDialog.prototype._formatterMultiplePeople = function(aPerson) {
		if (aPerson && !Array.isArray(aPerson)) {
			return this._formatter.multiplePeople(this.getModel(), aPerson.results);
		} else {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		}
	};

	return TextObjectLinkDialog;

});