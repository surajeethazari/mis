sap.ui.define([
	"sap/m/Table",
	"mis/features/riskPublishing/RiskPublishListItem",
	"sap/m/Toolbar", "sap/m/ToolbarSpacer", "sap/m/Text", "sap/m/Button", "sap/m/Label",
	"sap/ui/core/mvc/View", "sap/ui/core/mvc/XMLView",
	"sap/ui/model/json/JSONModel", "sap/ui/model/Sorter",
	"sap/ui/model/Filter", "sap/ui/model/FilterOperator",
	"mis/common/controls/utils/RequestUtil",
	"mis/common/controls/utils/ControlUtils",
	"mis/common/models/EmptyModel", "mis/common/util/Dialogs",
	"mis/features/textObjectLinking/QuickAddDialog",
	"mis/common/textObject/formatter", "mis/common/constants/constants"
], function(
	Table, RiskPublishListItem,
	Toolbar, ToolbarSpacer, Text, Button, Label,
	View, XMLView,
	JSONModel, Sorter,
	Filter, FilterOperator,
	RequestUtil, ControlUtils, EmptyModel, Dialogs,
	QuickAddDialog,
	formatter, constants
) {
	"use strict";

	RequestUtil.preloadFragment("mis.features.riskPublishing.RiskPublishTableColumns");


	// TODO: sortAsc sortDsc

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let RiskPublishTable = Table.extend("mis.features.riskPublishing.RiskPublishTable", {
		metadata: {
			properties: {
				showRefreshButton: {
					type: "boolean",
					defaultValue: false
				}
			}
		},

		renderer: "sap.m.TableRenderer"
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RiskPublishTable.prototype.init = function() {
		Table.prototype.init.apply(this, arguments);
		this.setBusyIndicatorDelay(0);
		this.addStyleClass("misRiskPublishTable");

		this._aFilter = [];
		this._aSorter = [];
		this._oGrouper = null;

		// Model to bind the inner control to the edit mode
		this._oStatusModel = new JSONModel({
			"iSelectedPublished": 0,
			"bHasSelectedPublishedItems": false,
			"iSelectedUnpublished": 0,
			"bHasSelectedUnpublishedItems": false,
			"bEnableRefresh": true // TODO: Make Refresh changeable
		});
		this.setModel(this._oStatusModel, "status");

		this._formatter = formatter;

		this._oItemTemplate = new RiskPublishListItem({
			enabled: "{= ${SecurityClassificationID} !== '3'}",
			expandable: "{= ${PBRiskToPublishAction}.length > 0}",
			actions: {
				path: "PBRiskToPublishAction"
			},
			selectionChange: this.onItemSelectionChange.bind(this)
		});

		this.setInfoToolbar(new Toolbar({
			active: true,
			visible: false,
			press: this.onPressViewSettings.bind(this),
			content: [new Label({
				text: ""
			})]
		}));

		RequestUtil.loadXMLFragment(
			"mis.features.riskPublishing.RiskPublishTableColumns", this, this.getId()
		).then(function(aColumns) {
			aColumns.forEach(this.addColumn.bind(this));
		}.bind(this));

		ControlUtils.onAggregationModification(this, "items", this.updateItemsCount.bind(this));

		this._initToolbar();
	};



	RiskPublishTable.prototype.onAfterRendering = function() {
		Table.prototype.onAfterRendering.apply(this, arguments);
		this._showSortingIndicator();
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	RiskPublishTable.prototype.setShowRefreshButton = function(bShowRefreshButton) {
		this._oStatusModel.setProperty("/bEnableRefresh", !!bShowRefreshButton);
		return this.setProperty("showRefreshButton", bShowRefreshButton, true);
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	RiskPublishTable.prototype.bindAggregation = function(sAggregation) {
		if (sAggregation === "items") {
			this._bindItems.apply(this, arguments);
			return this;
		} else {
			return Table.prototype.bindAggregation.apply(this, arguments);
		}
	};

	RiskPublishTable.prototype.updateItemsCount = function() {
		if (!this._updateCountTimeout) {
			this._updateCountTimeout = setTimeout(function() {
				this._updateCountTimeout = null;
				this._updateItemsCount();
			}.bind(this), 0);
		}
	};


	RiskPublishTable.prototype.resetSelection = function() {
		this.getItems().forEach(function(oItem) {
			oItem.setSelected(false);
		});

		this._oStatusModel.setProperty("iSelectedPublished", 0);
		this._oStatusModel.setProperty("bHasSelectedPublishedItems", false);
		this._oStatusModel.setProperty("iSelectedUnpublished", 0);
		this._oStatusModel.setProperty("bHasSelectedUnpublishedItems", false);
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	RiskPublishTable.prototype.onSelectAll = function(oEvent) {
		const bSelected = oEvent.getParameter("selected");

		this._loadAllData().then(function() {
			this.getItems().forEach(function(oItem) {
				if (oItem.getEnabled()) {
					oItem.setSelected(bSelected);
					this._onItemSelected(bSelected, oItem.getBindingContext().getProperty("Published"));
				}
			}.bind(this));
		}.bind(this));
	};


	RiskPublishTable.prototype.onItemSelectionChange = function(oEvent) {
		const bPublished = oEvent.getSource().getBindingContext().getProperty("Published");
		const bSelected = oEvent.getParameter("selected");
		this._onItemSelected(bSelected, bPublished);
	};


	RiskPublishTable.prototype.onPressViewSettings = function() {
		this._getSettingsDialog().then(function(oDialog) {
			const oBinding = this.getBinding("items");
			const aDefaultFilter = oBinding.aFilters.concat(oBinding.aApplicationFilters).slice(0);
			this._aSorter = oBinding.aSorters.slice(0);

			this.addDependent(oDialog);
			oDialog.attachEvent("selectionChanged", this.onSettingsChanged.bind(this));
			oDialog.open(aDefaultFilter, this._aFilter, this._aSorter, this._oGrouper);
		}.bind(this));
	};


	RiskPublishTable.prototype.onSettingsChanged = function(oEvent) {
		this._aSorter = oEvent.getParameter("sorters");
		this._aFilter = oEvent.getParameter("filters");
		const sFilterString = oEvent.getParameter("filterString");
		// const oGrouper = oEvent.getParameter("grouper");

		const oInfoToolbar = this.getInfoToolbar();
		if (this._aFilter.length === 0) {
			oInfoToolbar.setVisible(false);
			oInfoToolbar.getContent()[0].setText("");
		} else {
			oInfoToolbar.setVisible(true);
			oInfoToolbar.getContent()[0].setText(sFilterString);
		}
		if (!this.getBinding("items")) {
			return;
		}
		this.bindAggregation("items", {
			path: "/RiskPublishSet",
			filters: this.getBinding("items").aApplicationFilters,
			template: this._oItemTemplate,
			parameters: {
				expand: "PBRiskToPublishAction,PBRiskToPRRisk"
			}
		});
		this.getBinding("items").filter(this._aFilter);
		this.getBinding("items").sort(this._aSorter);

		// TODO: Grouping

		this._showSortingIndicator();
	};



	function fnUpdateItem(oObject, bPublished) {
		const oContext = oObject.getBindingContext();
		if (bPublished) {
			oContext.getModel().update(
				oContext.getPath(), {
					Published: true
				}, {
					groupId: "publishRisks"
				}
			);
		} else {
			oContext.getModel().remove(oContext.getPath(), {
				groupId: "publishRisks"
			});
		}
	}

	function fnDelimitItem(oObject) {
		const oContext = oObject.getBindingContext();
		oContext.getModel().callFunction("/DelimitPublishedRisk", {
			method: "POST",
			urlParameters: {
				ID: oContext.getProperty("ID"),
				PeriodID: oContext.getProperty("PeriodID"),
				MISSolutionID: oContext.getProperty("MISSolutionID"),
				SharedOrgID: oContext.getProperty("SharedOrgID"),
			},
			groupId: "publishRisks"
		});
	}


	RiskPublishTable.prototype.onPressPublish = function() {
		const oModel = this.getModel();

		const aSelected = this.getItems().filter(function(oItem) {
			return oItem.getSelected();
		});

		if (aSelected.length === 0) {
			return;
		}

		this.setBusy(true);
		const fnDone = function() {
			this.resetSelection();
			aSelected.forEach(function(oItem) {
				oModel.read(oItem.getBindingContext().getPath(), {
					parameters: {
						expand: "PBRiskToPublishAction,PBRiskToPRRisk"
					},
					success: function() {
						oModel.setRefreshAfterChange(true);
					}
				});
			});
			this.setBusy(false);
		}.bind(this);


		aSelected.map(function(oItem) {
			fnUpdateItem(oItem, true);
			oItem.getActions().forEach(function(oAction) {
				if (oAction.getCells()[4].getState()) {
					// Update on Action means Publish or Republish
					fnUpdateItem(oAction, true);
				} else {
					// Delete on Action means exclude from Risk directly
					fnUpdateItem(oAction, false);
				}
			});
		});

		oModel.submitChanges({
			groupId: "publishRisks",
			success: fnDone,
			error: fnDone
		});

		// This must be done to remove the previously set "Published" Property on the actions
		// TODO: Find better way...
		oModel.resetChanges();
	};

	RiskPublishTable.prototype.onPressDelimit = function() {
		const oModel = this.getModel();

		const aSelected = this.getItems().filter(function(oItem) {
			return oItem.getSelected();
		});

		if (aSelected.length === 0) {
			return;
		}

		this.setBusy(true);
		const fnDone = function() {
			this.resetSelection();
			// No Refresh after Change for FunctionCalls, so we need to read manually
			aSelected.forEach(function(oItem) {
				oModel.read(oItem.getBindingContext().getPath(), {
					parameters: {
						expand: "PBRiskToPublishAction,PBRiskToPRRisk"
					}
				});
			});
			this.setBusy(false);
		}.bind(this);


		aSelected.map(function(oItem) {
			fnDelimitItem(oItem, "Risk");
			oItem.getActions().forEach(function(oAction) {
				// Only remove actions that have been excluded
				if (!oAction.getCells()[4].getState() && oAction.getBindingContext("Published")) {
					fnUpdateItem(oAction, false);
				}
			});
		});

		oModel.submitChanges({
			groupId: "publishRisks",
			success: fnDone,
			error: fnDone
		});

		// This must be done to remove the previously set "Published" Property on the actions
		// TODO: Find better way...
		oModel.resetChanges();

	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	RiskPublishTable.prototype._initToolbar = function() {
		this._oCountText = new Text({
			text: "(0)" // TODO: Update Count
		});

		this._oRefreshButton = new Button({
			icon: "sap-icon://synchronize",
			tooltip: "Refresh",
			visible: "{status>/bEnableRefresh}",
			press: function() {
				//this.bindItems(this.getBindingInfo("items"));
				this.getBinding("items").filter(this._aFilter);
				this.getBinding("items").sort(this._aSorter);
			}.bind(this)
		});
		this._oRefreshButton.addStyleClass("misRefreshButton");

		this._oPublishButton = new Button({
			text: "{i18n>appPublishButtonText}",
			press: this.onPressPublish.bind(this),
			enabled: {
				parts: ["status>/bHasSelectedUnpublishedItems", "status>/bHasSelectedPublishedItems"],
				formatter: function(a, b) {
					return a || b;
				}
			}
		});

		this._oDelimitButton = new Button({
			text: "{i18n>appDelimitButtonText}",
			press: this.onPressDelimit.bind(this),
			enabled: "{status>/bHasSelectedPublishedItems}"
		});

		this._oViewSettingsButton = new Button({
			// Start of change production-3.0-fix-case-593439----
			text: "Sort & Filter",
			//End of change
			tooltip: "{i18n>generalSortAndFilterTooltip}",
			press: this.onPressViewSettings.bind(this)
		});

		const oToolbar = new Toolbar({
			content: [
				new Text({
					text: "{i18n>appAtASeamlessRisks}"
				}),
				this._oCountText,
				this._oRefreshButton,
				new ToolbarSpacer(),
				this._oPublishButton,
				this._oDelimitButton,
				this._oViewSettingsButton
			]
		});
		this.setHeaderToolbar(oToolbar);

	};

	// Make sure all data is there before selecting everything
	RiskPublishTable.prototype._loadAllData = function() {
		const oBinding = this.getBinding("items");
		const iLength = oBinding.getLength();
		const iContexts = oBinding.aKeys.length;

		if (iLength === 0 || iLength !== iContexts) {
			return new Promise(function(fnResolve) {
				const mBindingInfo = this.getBindingInfo("items");
				mBindingInfo.length = 9999;
				this._bindItems("items", mBindingInfo);


				this.getBinding("items").attachEventOnce("dataReceived", function() {
					this.resetSelection();
					setTimeout(fnResolve, 0);
				}.bind(this));
			}.bind(this));
		} else {
			return Promise.resolve();
		}

	};

	RiskPublishTable.prototype._bindItems = function(sAggregation, mOptions) {
		// Reset Selection
		this.getItems().forEach(function(oItem) {
			oItem.setSelected(false);
		});

		this._aSorter = (mOptions.sorter || this._aSorter).slice(0);
		this._showSortingIndicator();

		Table.prototype.bindAggregation.apply(this, [
			sAggregation,
			Object.assign({}, mOptions, {
				length: 99999, // TODO: Implement ScrollToLoad
				template: this._oItemTemplate,
				parameters: {
					expand: "PBRiskToPublishAction,PBRiskToPRRisk"
				}
			})
		]);
	};

	RiskPublishTable.prototype._updateItemsCount = function() {
		let oBinding = this.getBinding("items");
		if (oBinding) {
			this._oCountText.setText("(" + oBinding.getLength() + ")");
		}
	};

	RiskPublishTable.prototype._getSettingsDialog = function() {
		if (!this._pSettingsDialog) {
			this._pSettingsDialog = RequestUtil.loadXMLFragment(
				"mis.features.riskPublishing.RiskPublishTableSettings", this, this.getId()
			);
		}
		return this._pSettingsDialog;
	};

	RiskPublishTable.prototype._showSortingIndicator = function() {
		if (!this.getDomRef()) {
			return;
		}

		const mSortProperties = {};
		this._aSorter.forEach(function(oSorter) {
			mSortProperties[oSorter.sPath] = oSorter.bDescending;
		});

		this.getColumns().forEach(function(oColumn) {
			const oHeader = oColumn.getHeader();
			if (!oHeader) {
				return;
			}
			const oDom = oHeader.getDomRef();
			if (!oDom || !oDom.parentElement) {
				return;
			}

			oDom.parentElement.classList.remove("sortAsc");
			oDom.parentElement.classList.remove("sortDsc");

			const aSortProperties = (oColumn.data("sortKey") || "").split(",");
			aSortProperties.forEach(function(sSortProperty) {
				if (mSortProperties[sSortProperty] !== undefined) {
					oDom.parentElement.classList.add(mSortProperties[sSortProperty] ? "sortDsc" : "sortAsc");
				}
			});
		});
	};

	RiskPublishTable.prototype._onItemSelected = function(bSelected, bPublished) {
		const sPathCount = bPublished ? "/iSelectedPublished" : "/iSelectedUnpublished";
		const sPathFlag = bPublished ? "/bHasSelectedPublishedItems" : "/bHasSelectedUnpublishedItems";

		let iCount = this._oStatusModel.getProperty(sPathCount);
		if (bSelected && iCount === -1) {
			iCount = 0;
		}
		iCount += bSelected ? 1 : -1;

		this._oStatusModel.setProperty(sPathCount, iCount);
		this._oStatusModel.setProperty(sPathFlag, iCount > 0);
	};



	////////////////////////////////////////////////// Formatters //////////////////////////////////////////////////



	return RiskPublishTable;

});