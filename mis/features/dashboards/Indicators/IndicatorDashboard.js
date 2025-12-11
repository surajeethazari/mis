sap.ui.define([
	"sap/ui/core/Control", "sap/ui/core/mvc/View", "sap/ui/core/mvc/XMLView",
	"sap/ui/model/json/JSONModel", "sap/ui/model/Sorter",
	"sap/ui/model/Filter", "sap/ui/model/FilterOperator",
	"mis/common/controls/utils/RequestUtil", "mis/common/models/EmptyModel", "mis/common/util/Dialogs",
	"mis/features/textObjectLinking/QuickAddDialog",
	"mis/common/textObject/formatter", "mis/common/constants/constants",
	"mis/common/models/TextObjectUtil",
	"mis/common/popovers/Popovers",
	"mis/Component",
	"sap/ui/core/Fragment"
], function(
	Control, View, XMLView,
	JSONModel, Sorter,
	Filter, FilterOperator,
	RequestUtil, EmptyModel, Dialogs,
	QuickAddDialog,
	formatter, constants, TextObjectUtil, Popovers, Component, Fragment
) {
	"use strict";

	let oEmptyModel = new EmptyModel();


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let IndicatorDashboard = Control.extend("mis.features.dashboards.Indicators.IndicatorDashboard", {

		metadata: {
			properties: {
				active: {
					type: "boolean",
					defaultValue: false
				},
				hidden: {
					type: "boolean",
					defaultValue: false
				},
				modelName: {
					type: "string",
					defaultValue: ""
				},
				hiddenDataMessage: {
					type: "string",
					defaultValue: null
				},
				ambitionStatement: {
					type: "string",
					defaultValue: null
				},
				periodID: {
					type: "string",
					defaultValue: null
				},
				showCallouts: {
					type: "boolean",
					defaultValue: false
				},
				maxIndicators: {
					type: "int",
					defaultValue: 10
				},
				refreshable: {
					type: "boolean",
					defaultValue: false
				},
				exportMode: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				// Internal controls
				_mainTemplate: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div tabindex=\"0\"");
				oRm.writeControlData(oControl);
				oRm.addClass("misOverview");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				this.writeMessage(oRm, oControl);
				this.writeAmbitionStatement(oRm, oControl);

				oRm.renderControl(oControl.getAggregation("_mainTemplate"));

				this.writeFooter(oRm, oControl);

				oRm.write("</div>");
			},

			writeMessage: function(oRm, oControl) {
				let sHiddenDataMessage = oControl.getHiddenDataMessage();
				if (sHiddenDataMessage) {
					oRm.write("<div class=\"misHiddenDataMessage\">");
					oRm.writeEscaped(sHiddenDataMessage);
					oRm.write("</div>");
				}
			},

			writeAmbitionStatement: function(oRm, oControl) {
				let sAmbitionStatement = oControl.getAmbitionStatement();
				if (sAmbitionStatement) {
					oRm.write("<div class=\"misAmbitionStatement\">");
					oRm.writeEscaped(sAmbitionStatement);
					oRm.write("</div>");
				}
			},

			writeFooter: function(oRm, oControl) {
				// 	<c:Footer additionalText="{i18n>generalCopyrightText}  - {i18n>misVersion}">
				// 	<core:Item text="{path: 'RestrictionType', formatter: '._restrictionLevelToText'}" />
				// 	<core:Item key="{i18n>generalObjectCounter}: " text="{AccessCount/AccessCounter}" />
				// </c:Footer>
			}
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	IndicatorDashboard.prototype.init = function() {
		this.setVisible(false); // Only made visible if data if also active
		this._bVisible = true;

		this._formatter = formatter;
		this.setModel(oEmptyModel, "indicatorDashboard");
		this.setModel(oEmptyModel, "indicatorDashboardRoot"); // Same model, root bindingContext for child elements
		this.setModel(new JSONModel({
			bShowCallouts: false,
			bShowReorderButtons: false,
			bExportMode: false,
			bRefreshable: false
		}), "displaySetting");
		this._loadMainTemplate();

	};

	IndicatorDashboard.prototype.applySettings = function() {
		Control.prototype.applySettings.apply(this, arguments);
		this._loadMainTemplate()
			.then(this._whenActive.bind(this))
			.then(this._whenModelReady.bind(this))
			.then(this._bindLists.bind(this))
			.then(this._watchModelChanges.bind(this));
	};

	IndicatorDashboard.prototype._watchModelChanges = function() {
		if (this._bWatchingModelChanges) {
			return;
		}
		this._bWatchingModelChanges = true;
		this.attachEvent("modelContextChange", this._bindLists.bind(this));
	};

	IndicatorDashboard.prototype.setParameters = function(sOrgUnitID, sPeriodID) {
		this._sOrgUnitID = sOrgUnitID;
		this._sPeriodID = sPeriodID;
		this._sMISSolutionID = constants.MIS_SOLUTIONS.A2A;
	};

	IndicatorDashboard.prototype.doBinding = function(mode) {
		this._mBoundIndicatorDashboard = {};
		this._bindLists();
	};
	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	IndicatorDashboard.prototype.getModelName = function() {
		let sModelName = this.getProperty("modelName");
		return sModelName ? sModelName : undefined;
	};

	IndicatorDashboard.prototype.setExportMode = function(bExportMode) {
		this.getModel("displaySetting").setProperty("/bExportMode", bExportMode);
		return this.setProperty("exportMode", bExportMode, true);
	};

	IndicatorDashboard.prototype.setActive = function(bActive) {
		this.setProperty("active", bActive, true);
		if (bActive && this._fnActivated) {
			this._fnActivated();
		}
		return this.setProperty("visible", this._bVisible && this.getActive());
	};

	IndicatorDashboard.prototype.setVisible = function(bVisible) {
		this._bVisible = bVisible;
		return this.setProperty("visible", bVisible && this.getActive());
	};

	IndicatorDashboard.prototype.setShowCallouts = function(bShowCallouts) {
		this.setProperty("showCallouts", bShowCallouts, true);
		this.getModel("displaySetting").setProperty("/bShowCallouts", this.getShowCallouts());
		return this;
	};

	IndicatorDashboard.prototype.setRefreshable = function(bRefreshable) {
		this._loadMainTemplate().then(function() {
			this.getModel("displaySetting").setProperty("/bRefreshable", !!bRefreshable);
			this.getModel("displaySetting").setProperty("/bShowReorderButtons", false);
		}.bind(this));
		return this.setProperty("refreshable", bRefreshable, true);
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	IndicatorDashboard.prototype.setParent = function(oParentObject) {
		Control.prototype.setParent.apply(this, arguments);
		if (!this.oRouter) {
			let oParent = oParentObject;
			while (oParent) {
				if (oParent.getRouter) {
					this.oRouter = oParent.getRouter();
					break;
				} else if (oParent instanceof View && oParent.getController().getRouter) {
					this.oRouter = oParent.getController().getRouter();
					break;
				}

				oParent = oParent.getParent ? oParent.getParent() : null;
			}
		}
	};

	IndicatorDashboard.prototype.setRouter = function(oRouter) {
		this.oRouter = oRouter;
	};

	IndicatorDashboard.prototype.getRouter = function() {
		return this.oRouter;
	};

	IndicatorDashboard.prototype.refresh = function() {
		this._refreshOverview();
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	IndicatorDashboard.prototype.onBeforeCalloutOpen = function(oEvent) {
		if (!this.getDomRef()) {
			oEvent.preventDefault();
		}
	};

	IndicatorDashboard.prototype.onPressRefresh = function(oEvent) {
		this._refreshOverview();
	};

	IndicatorDashboard.prototype._createScoreCardKey = function(sOrgUnitID, sPeriodID, sMISSolution, sPerspectiveID) {
		return this.getModel().createKey("/A2APerspectiveSet", {
			OrgID: sOrgUnitID,
			PeriodID: sPeriodID,
			MISSolution: sMISSolution,
			PerspectiveID: sPerspectiveID
		});
	};


	IndicatorDashboard.prototype.formatCopyVisibility = function(sChangeProperties) {
		var bCanEditScoreCard = sChangeProperties.CanEditScoreCard;
		var sCurrentPeriod = this.getModel().getProperty(this.sCmtBindingPath + "/PeriodID");
		var sPeriodId = this._oViewModel.getProperty("/aPeriods/4/PeriodID");
		if (bCanEditScoreCard) {
			if (sCurrentPeriod === constants.PERIODS.REPORT_ID || sCurrentPeriod === sPeriodId) {
				return true;
			} else {
				return false;
			}
		} else {
			return false;
		}
	};

	IndicatorDashboard.prototype.formatLinkWidth = function(sChangeProperties) {
		var bCanEditScoreCard = sChangeProperties.CanEditScoreCard;
		var sCurrentPeriod = this.getModel().getProperty(this.sCmtBindingPath + "/PeriodID");
		var sPeriodId = this._oViewModel.getProperty("/aPeriods/4/PeriodID");
		if (bCanEditScoreCard) {
			if (sCurrentPeriod === constants.PERIODS.REPORT_ID || sCurrentPeriod === sPeriodId) {
				return "250px";
			} else {
				return "100%";
			}
		} else {
			return "100%";
		}
	};

	/////////////////////////////////////// Quick Add Menu Private Methods //////////////////////////////////////

	// Map to find the list ID by type
	const mTypeToListIDMap = {
		"SO": "strategicObjectiveList",
		"R": "riskRiskIssueList",
		"A": "actionList",
		"IV": "indicatorList"
	};

	IndicatorDashboard.prototype._refreshLists = function(sType) {
		/*eslint-disable no-eq-null, eqeqeq*/
		let sListName = sType != null ? mTypeToListIDMap[sType] : "";
		/*eslint-enable no-eq-null, eqeqeq*/

		const oEntryList = this.getDomRef().querySelectorAll(".scorecard-entries");
		Array.prototype.forEach.apply(oEntryList, [function(
			oDom) { // forEach does not work on Nodelists in IE but fails silently... :/
			const sId = oDom.getAttribute("data-sap-ui");
			if (sListName === "" || sId.indexOf(sListName) > -1) {
				sap.ui.getCore().byId(sId).getBinding("items").refresh(true);
			}
		}]);
	};

	//////////////////////////////////////////// Reorder Dialog Feature ////////////////////////////////////////////

	// Map to find the property for the maximum number of displayed items on the overview by EntityType
	const mType2MaxDisplayProperty = {
		"IndicatorVariant": "maxIndicators",
		"IndicatorPeriodVariant": "maxIndicators",
	};

	// Map to find the original list from which to load all available items for the Overview
	const mTemplateType2EntitySet = {
		"Indicator": "IndicatorVariantSet",
		"PeriodIndicator": "IndicatorPeriodVariantSet"
	};

	const mTemplateType2Name = {
		"Indicator": "Indicators",
		"PeriodIndicator": "Indicators"
	};
	const mPerspectiveName = {
		"1": "Safety, Security and Sustainability",
		"3": "People and organization",
		"4": "Operation",
		"5": "Market",
		"6": "Finance"
	};
	/////////////////////////////////////// Reordering Dialog Event Handlers ///////////////////////////////////////

	IndicatorDashboard.prototype.openReorderDialog = function(sPerspective, oEvent) {
		let sTemplateType = "Indicator";
		const oSource = oEvent.getSource();
		const oContext = oSource.getBindingContext("indicatorDashboard");
		const oModel = this.getModel("indicatorDashboard");
		const sPeriodID = this._sPeriodID;

		const pLoadTable = RequestUtil.loadXMLFragment("mis.features.dashboards.Indicators.templates.ReorderTable",
			this);
		const pLoadTemplate = RequestUtil.loadXMLFragment(
			"mis.features.dashboards.Indicators.templates." + sTemplateType + "ListItem",
			this
		);

		const pReadList = this._readReorderList(
			sTemplateType,
			sPeriodID,
			this._sOrgUnitID,
			this._sMISSolutionID,
			sPerspective
		);

		Promise.all([pLoadTable, pLoadTemplate]).then(function(aControls) {
			const oTable = aControls[0];
			const oTemplate = aControls[1];

			const oPositionModel = new JSONModel({
				"highestDashboardPosition": 0,
				"items": []
			});

			oTable.setModel(oPositionModel, "positions");
			oTable.bindItems({
				path: "positions>/items",
				sorter: [new Sorter("DashboardPosition", false), new Sorter("Subject", false)],
				template: oTemplate
			});
			oTable.setBusyIndicatorDelay(0);
			oTable.setBusy(true);

			// Add items when list is ready
			pReadList.then(function(aItems) {
				aItems.forEach(function(mItem) {
					// There should be a better way than this...
					mItem._path = mItem.__metadata.uri.substring(
						mItem.__metadata.uri.lastIndexOf("/")
					);
				});

				oPositionModel.setProperty("/items", aItems);
				oPositionModel.setProperty("/highestDashboardPosition", aItems.length);
				oTable.setBusy(false);
			}).then(this._reorderDialogTableItems.bind(this, oTable));

			// const sTitle = mTemplateType2Name[sTemplateType] + " for " + oContext.getProperty(
			// 	"Perspective");
			const sTitle = mTemplateType2Name[sTemplateType] + " for " + mPerspectiveName[sPerspective];

			Dialogs.confirm({
				title: sTitle,
				classes: "misOverviewReorderDialog",
				content: [oTable],
				state: "None",
				confirm: {
					text: "{i18n>generalSaveButtonText}"
				},
				reject: {
					text: "{i18n>generalCancelButtonText}"
				},
				models: {
					i18n: this.getModel("i18n"),
					device: this.getModel("device")
				}
			}).then(function() {
				let sGroupId = "dshbrd-reorder";
				let aDeferredGroups = oModel.getDeferredGroups();
				aDeferredGroups.push(sGroupId);
				oModel.setDeferredGroups(aDeferredGroups);

				oPositionModel.getProperty("/items").forEach(function(mItem, i) {
					oModel.update(mItem._path, {
						DashboardPosition: mItem.DashboardPosition
					}, {
						groupId: sGroupId,
						changeSetId: "dashboard-reorder-" +
							i // Our Backend cannot process multiple updates in one changeset. All hail ABAP. m-(
					});
				});

				oModel.submitChanges({
					groupId: sGroupId,
					success: function() {
						if (sPeriodID === constants.PERIODS.REPORT_ID) {
							sap.m.MessageToast.show(this.getModel("i18n").getResourceBundle()
								.getText(
									"successMessageOverviewSavedMessageToast"));
						}
					}.bind(this)
				});
				oPositionModel.destroy();
			}.bind(this)).catch(function() {
				// Cancel pressed - do nothing
				oPositionModel.destroy();
			}).then(function() {
				// After Close
				this._refreshReorderButtonState();
			}.bind(this));

		}.bind(this));
	};

	IndicatorDashboard.prototype._refreshOverview = function(oEvent) {
		let oEventBus = sap.ui.getCore().getEventBus();
		this._loadMainTemplate().then(function() {
			//Refersh the Indicator outcome chart present in A2Acontroller
			oEventBus.publish("onLoadIndicatorOutcomeChart", "refreshEvent", {
				selectionModeOfVizFrame: constants.CHART_SELECTION_MODE.SINGLE
			});
			this._refreshLists();
			this.setRefreshable(false);
		}.bind(this));
	};

	IndicatorDashboard.prototype._refreshReorderButtonState = function(oEvent) {
		const oModel = this.getModel("displaySetting");
		const bShowReorder = oModel.getProperty("/bShowReorderButtons");

		if (bShowReorder) {
			// If reordering Buttons are currently shown, the dialog might have removed everything from
			// the list an thus a refresh/reevaluation of the expression bindings must be forced
			oModel.setProperty("/bShowReorderButtons", false);
			setTimeout(oModel.setProperty.bind(oModel, "/bShowReorderButtons", true), 0);
		}
	};

	IndicatorDashboard.prototype.onReorderDialogOverviewToggled = function(oEvent) {
		const oSource = oEvent.getSource();
		const oModel = oSource.getModel("positions");
		const oTable = oSource.getParent().getParent().getParent();

		// First set item position
		const iDashboardPosition = oEvent.getParameter("state") ? 2 : 9999;
		oModel.setProperty("DashboardPosition", iDashboardPosition, oSource.getBindingContext("positions"));

		// Then reorder everything
		this._reorderDialogTableItems(oTable);
	};

	IndicatorDashboard.prototype.onReorderDialogDragDrop = function(oEvent) {
		const oTable = oEvent.getSource();
		this._reorderDialogTableItems(oTable);
	};

	IndicatorDashboard.prototype.onReorderDialogItemMove = function(bUp, oEvent) {
		const oItem = oEvent.getSource().getParent().getParent().getParent();
		const oTable = oItem.getParent();

		let iPosition = oTable.indexOfItem(oItem);
		if (bUp) {
			iPosition -= 1;
		} else {
			iPosition += 1;
		}

		oTable.removeItem(oItem);
		oTable.insertItem(oItem, iPosition);

		this._reorderDialogTableItems(oTable);
	};


	/////////////////////////////////////// Reordering Dialog Private Methods //////////////////////////////////////

	IndicatorDashboard.prototype._reorderDialogTableItems = function(oTable) {
		clearTimeout(this._reorderTimeout);
		this._reorderTimeout = setTimeout(function() {
			const oModel = oTable.getModel("positions");

			let iPosition = 1;
			const aItems = oTable.getItems();
			aItems.forEach(function(oItem, iCount) {
				const oContext = oItem.getBindingContext("positions");
				if (oContext.getProperty("DashboardPosition") !== 9999) {
					oModel.setProperty(
						"DashboardPosition",
						++iPosition,
						oContext,
						true // Only works if bAsyncUpdate is true. Not sure why exactly...
					);
				}

				oModel.setProperty("MoveDownAllowed", iCount !== aItems.length - 1, oContext);
				oModel.setProperty("MoveUpAllowed", iCount !== 0, oContext);
			});

			oModel.setProperty("/highestDashboardPosition", iPosition);
		}, 0);
	};


	IndicatorDashboard.prototype._readReorderList = function(sTemplateType, sPeriodID, sOrgID, sMISSolutionID,
		sPerspectiveID) {
		const oModel = this.getModel("indicatorDashboard");
		return new Promise(function(fnResolve, fnReject) {

			if (sTemplateType === "Indicator" && sPeriodID !== constants.PERIODS.FUTURE_ID) {
				sTemplateType = "PeriodIndicator";
			}

			const aReadFilters = [
				new Filter({
					path: "MISSolutionID",
					operator: FilterOperator.EQ,
					value1: sMISSolutionID
				}),
				new Filter({
					path: "PeriodID",
					operator: FilterOperator.EQ,
					value1: sPeriodID
				}),
				new Filter({
					path: "OrgID",
					operator: FilterOperator.EQ,
					value1: sOrgID
				}),
				new Filter({
					path: "PerspectiveID",
					operator: FilterOperator.EQ,
					value1: sPerspectiveID
				}),
				new Filter({
					path: "DashboardPosition",
					operator: FilterOperator.NE,
					value1: 9998
				})
			];

			const sListReadPath = "/" + mTemplateType2EntitySet[sTemplateType];

			oModel.read(sListReadPath, {
				filters: aReadFilters,
				sorters: [new Sorter("DashboardPosition", false), new Sorter("Subject", false)],
				success: function(mData) {
					fnResolve(mData.results);
				},
				error: fnReject
			});
		});
	};


	///////////////////////////////////////// Reordering Dialog Formatters /////////////////////////////////////////

	IndicatorDashboard.prototype._formatterShowOrHideIcon = function(sODataType, iDashboardPosition) {
		let iMaxItems = 9997;

		const sType = sODataType.substring(sODataType.lastIndexOf(".") + 1);

		if (mType2MaxDisplayProperty[sType]) {
			iMaxItems = this.getProperty(mType2MaxDisplayProperty[sType]);
		}

		return iDashboardPosition > iMaxItems + 1 ? "hide" : "show";
	};

	IndicatorDashboard.prototype._formatterShowOrHideColor = function(sODataType, iDashboardPosition) {
		let iMaxItems = 10;

		const sType = sODataType.substring(sODataType.lastIndexOf(".") + 1);

		if (mType2MaxDisplayProperty[sType]) {
			iMaxItems = this.getProperty(mType2MaxDisplayProperty[sType]);
		}

		return iDashboardPosition > iMaxItems + 1 ? "#FF033D" : "black";
	};


	IndicatorDashboard.prototype._formatterShowOrHideTooltip = function(sODataType, iDashboardPosition) {
		if (iDashboardPosition === 9999) {
			return "Not on Overview";
		}

		let iMaxItems = 9997;

		const sType = sODataType.substring(sODataType.lastIndexOf(".") + 1);

		if (mType2MaxDisplayProperty[sType]) {
			iMaxItems = this.getProperty(mType2MaxDisplayProperty[sType]);
		}

		return iDashboardPosition > iMaxItems + 1 ? "{i18n>generalNotVisible}" : "{i18n>generalVisible}"; // TODO: i18n
	};

	IndicatorDashboard.prototype._formatterFirstFilled = function() {
		for (let i = 0; i < arguments.length; ++i) {
			if (arguments[i]) {
				return arguments[i];
			}
		}
		return "";
	};

	IndicatorDashboard.prototype._formatterShowReorderButton = function(bShow, aList1, aList2) {
		return !!bShow && (
			(aList1 && aList1.length > 0) ||
			(aList2 && aList2.length > 0)
		);
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	IndicatorDashboard.prototype._loadMainTemplate = function() {
		if (!this._pMainTemplateLoaded) {
			this._pMainTemplateLoaded = RequestUtil.loadXMLFragment(
				"mis.features.dashboards.Indicators.templates.Dashboard", this, this.getId() + "--main"
			).then(function(oTemplate) {
				this.setAggregation("_mainTemplate", oTemplate);

				this._collectTemplates();
			}.bind(this));
		}
		return this._pMainTemplateLoaded;
	};


	IndicatorDashboard.prototype._whenModelReady = function() {
		let fnCheckReady = function() {
			let sModelName = this.getModelName();
			let oModel = this.getModel(sModelName);
			let oContext = this.getBindingContext(sModelName);
			if (oModel && oContext && !this._bPropagating) {
				return true;
			} else {
				return false;
			}
		}.bind(this);

		if (fnCheckReady()) {
			return Promise.resolve();
		} else {
			return new Promise(function(fnResolve, fnReject) {
				this.attachEvent("modelContextChange", function() {
					if (fnCheckReady()) {
						fnResolve();
					}
				});
			}.bind(this));
		}
	};


	IndicatorDashboard.prototype._whenActive = function() {
		if (this.getActive()) {
			return Promise.resolve();
		} else {
			return new Promise(function(fnResolve, fnReject) {
				this._fnActivated = fnResolve;
			}.bind(this));
		}
	};

	IndicatorDashboard.prototype.isInFuture = function() {
		let sPeriodID = this.getPeriodID();
		if (!sPeriodID) {
			let oContext = this.getBindingContext(this.getModelName());
			sPeriodID = oContext ? oContext.getProperty("PeriodID") : null;
		}
		return sPeriodID === constants.PERIODS.FUTURE_ID;
	};

	IndicatorDashboard.prototype._collectTemplates = function() {
		if (this._bTemplatesCollected) {
			return;
		}
		this._bTemplatesCollected = true;

		let sIdPrefix = this.getId() + "--main--";
		let oCore = sap.ui.getCore();

		this._oSafteyList = oCore.byId(sIdPrefix + "safteyList");
		if (!this._oSafteyListTemplate) {
			this._oSafteyListTemplate = this._oSafteyList.getItems()[0];
			this._oSafteyList.removeItem(this._oSafteyListTemplate);
		}

		this._oPeopleList = oCore.byId(sIdPrefix + "peopleList");
		if (!this._oPeopleListTemplate) {
			this._oPeopleListTemplate = this._oPeopleList.getItems()[0];
			this._oPeopleList.removeItem(this._oPeopleListTemplate);
		}

		this._oOperationList = oCore.byId(sIdPrefix + "operationList");
		if (!this._oOperationListTemplate) {
			this._oOperationListTemplate = this._oOperationList.getItems()[0];
			this._oOperationList.removeItem(this._oOperationListTemplate);
		}
		this._oMarketList = oCore.byId(sIdPrefix + "marketList");
		if (!this._oMarketListTemplate) {
			this._oMarketListTemplate = this._oMarketList.getItems()[0];
			this._oMarketList.removeItem(this._oMarketListTemplate);
		}
		this._oFinanceList = oCore.byId(sIdPrefix + "financeList");
		if (!this._oFinanceListTemplate) {
			this._oFinanceListTemplate = this._oFinanceList.getItems()[0];
			this._oFinanceList.removeItem(this._oFinanceListTemplate);
		}
	};

	IndicatorDashboard.prototype._bindLists = function() {
		// clearTimeout(this._bindListsTimeout);
		// this._bindListsTimeout = setTimeout(this._bindListsNow.bind(this));
		this._bindListsNow();
	};

	IndicatorDashboard.prototype.createFilters = function(aFilters, oBundle) {
		// Creates filters array from object passed through triggerSelectDataPress function
		if (aFilters) {
			let individualFilterArray = new Array();
			for (let property in aFilters) {
				//this if condition to check multiple filters
				if (typeof aFilters[property] === "object") {
					let andFilterArray = new Array();
					aFilters[property].forEach(function(andFilter) {
						andFilterArray.push(new Filter(property, FilterOperator.EQ,
							andFilter));
					});
					if (andFilterArray.length > 0) {
						individualFilterArray.push(new Filter({
							filters: andFilterArray,
							and: false
						}));
					}
				} else {
					if (property === "DashboardPosition") {
						individualFilterArray.push(new Filter(property, FilterOperator.NE,
							aFilters[property]));
					} else if (aFilters[property] !== "") {
						individualFilterArray.push(new Filter(property, FilterOperator.EQ,
							aFilters[property]));

					}
				}
			};
			let oCombinedFilters = new Filter({
				filters: individualFilterArray,
				and: true
			});
			return oCombinedFilters;
		} else {
			return [];
		}

	};

	IndicatorDashboard.prototype._bindListsNow = function() {
		const pIndBound = this._mBoundIndicatorDashboard[this._sOrgUnitID + "|" + this._sPeriodID];
		if (pIndBound) {
			return pIndBound;
		}
		let pIndicatorDashboardBound = new Promise(function(fnResolve, fnReject) {
			this._oSafteyList.bindAggregation("items", {
				path: "indicatorDashboard>/IndicatorPeriodVariantSet",
				filters: this.createFilters({
					"MISSolutionID": this._sMISSolutionID,
					"PeriodID": this._sPeriodID,
					"OrgID": this._sOrgUnitID,
					"DashboardPosition": 9999,
					"PerspectiveID": "1"
				}),
				sorter: [new Sorter("DashboardPosition", false), new Sorter("Subject", false)],
				template: this._oSafteyListTemplate,
				templateShareable: true
			});
			this._oPeopleList.bindAggregation("items", {
				path: "indicatorDashboard>/IndicatorPeriodVariantSet",
				filters: this.createFilters({
					"MISSolutionID": this._sMISSolutionID,
					"PeriodID": this._sPeriodID,
					"OrgID": this._sOrgUnitID,
					"DashboardPosition": 9999,
					"PerspectiveID": "3"
				}),
				sorter: [new Sorter("DashboardPosition", false), new Sorter("Subject", false)],
				template: this._oPeopleListTemplate,
				templateShareable: true
			});
			this._oOperationList.bindAggregation("items", {
				path: "indicatorDashboard>/IndicatorPeriodVariantSet",
				filters: this.createFilters({
					"MISSolutionID": this._sMISSolutionID,
					"PeriodID": this._sPeriodID,
					"OrgID": this._sOrgUnitID,
					"DashboardPosition": 9999,
					"PerspectiveID": "4"
				}),
				sorter: [new Sorter("DashboardPosition", false), new Sorter("Subject", false)],
				template: this._oOperationListTemplate,
				templateShareable: true
			});
			this._oMarketList.bindAggregation("items", {
				path: "indicatorDashboard>/IndicatorPeriodVariantSet",
				filters: this.createFilters({
					"MISSolutionID": this._sMISSolutionID,
					"PeriodID": this._sPeriodID,
					"OrgID": this._sOrgUnitID,
					"DashboardPosition": 9999,
					"PerspectiveID": "5"
				}),
				sorter: [new Sorter("DashboardPosition", false), new Sorter("Subject", false)],
				template: this._oMarketListTemplate,
				templateShareable: true
			});
			this._oFinanceList.bindAggregation("items", {
				path: "indicatorDashboard>/IndicatorPeriodVariantSet",
				filters: this.createFilters({
					"MISSolutionID": this._sMISSolutionID,
					"PeriodID": this._sPeriodID,
					"OrgID": this._sOrgUnitID,
					"DashboardPosition": 9999,
					"PerspectiveID": "6"
				}),
				sorter: [new Sorter("DashboardPosition", false), new Sorter("Subject", false)],
				template: this._oFinanceListTemplate,
				templateShareable: true
			});
			fnResolve();
		}.bind(this));
		this._mBoundIndicatorDashboard[this._sOrgUnitID + "|" + this._sPeriodID] = pIndicatorDashboardBound;
		return pIndicatorDashboardBound;
	};



	////////////////////////////////////////////////// Formatters //////////////////////////////////////////////////

	IndicatorDashboard.prototype._formatterPIVOutComeTrendVisible = function(mObject) {
		// Only show for PIV
		// if (!mObject || !mObject.__metadata || !mObject.__metadata.type || mObject.__metadata.type.indexOf(".IndicatorPeriodVariant") === -1) {
		// 	return false;
		// }

		// Do not show empty space in case there are no i<cons
		return (
			mObject.PublishingMode === "1" ||
			mObject.GeneratingMethod === "3" ||
			mObject.PublishingStatusID !== "1" ||
			mObject.TrendIcon !== "" || mObject.OutcomeIcon !== ""
		);
	};

	IndicatorDashboard.prototype._formatterSharedTextObjectIndicator = function(sOrgUnitID, sOrgName, sSharedOrgID) {
		//INFO sharedOrgID is only used so that we have one element in the binding that always changes
		// let oContext = this.getBindingContext("indicatorDashboard");
		// this._pOrgUnitID = oContext ? oContext.getProperty("OrgID") : undefined;
		return formatter.sharedText(this._sOrgUnitID, sOrgUnitID, sOrgName);
	};

	IndicatorDashboard.prototype._formatterIndicatorCalloutChartVisible = function() {
		let iSum = 0;
		for (let i = 0; i < arguments.length; i++) {
			iSum += arguments[i] ? 1 : 0;
		}
		return iSum > 1;
	};


	IndicatorDashboard.prototype._formatterUrlForIndicator = function(sID) {
		let oRouter = this.getRouter();

		if (!oRouter) {
			return "";
		} else if (this.isInFuture()) {
			return oRouter.urlForIndicatorDetail(sID);
		} else {
			return oRouter.urlForPeriodIndicatorDetail(sID);
		}
	};

	IndicatorDashboard.prototype._formatterUrlForIndicatorLastPublishedPeriod = function(sID, sPeriodID) {
		let oRouter = this.getRouter();

		if (!oRouter) {
			return "";
		} else {
			return oRouter.urlForLastPublishedPeriodIndicatorDetail(sID, sPeriodID);
		}
	};

	IndicatorDashboard.prototype._formatterIcon = function(sIcon) {
		return sIcon || null;
	};

	IndicatorDashboard.prototype._formatterAdminButtonVisibility = function(oChangeProperties) {
		return oChangeProperties && (
			!!oChangeProperties.AuthEditStratObj ||
			!!oChangeProperties.AuthEditRisks ||
			!!oChangeProperties.AuthEditRiskIssues ||
			!!oChangeProperties.AuthEditIndicators ||
			!!oChangeProperties.AuthEditActions);
	};

	IndicatorDashboard.prototype._headerTextOverviewFormat = function(sPrincipalObj, sAmbitionstmt) {
		return sPrincipalObj + ":   " + sAmbitionstmt;
	};

	return IndicatorDashboard;

});