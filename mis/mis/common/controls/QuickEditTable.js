sap.ui.define([
	"./library",
	"sap/m/Table", "sap/m/Button", "sap/m/Toolbar", "sap/m/Label", "sap/m/ListItemBase", "sap/m/ViewSettingsFilterItem", "sap/base/util/UriParameters",
	"mis/common/controls/QuickEditMixin", "mis/common/controls/QuickEditToolbar", "mis/common/controls/TagSearch",
	"mis/common/controls/utils/ControlUtils",
	"sap/ui/model/Sorter", "sap/ui/model/Filter", "sap/base/Log", "sap/ui/model/FilterOperator", "sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataListBinding",
	"mis/common/controls/MixinDragAndDrop",
	"mis/common/models/MISServiceHelper", "mis/common/util/MISDevice",
	"mis/common/constants/constants"

	/* eslint-disable max-params */
], function(
	library,
	Table, Button, Toolbar, Label, ListItemBase, ViewSettingsFilterItem, UriParameters,
	QuickEditMixin, QuickEditToolbar, TagSearch,
	ControlUtils,
	Sorter, Filter, Log, FilterOperator, JSONModel,
	ODataListBinding,
	MixinDragAndDrop,
	MISServiceHelper, MISDevice, constants,
	DragDropInfo
) {
	/* eslint-enable max-params */
	/* global mis */
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	function fnDefaultGrouper(sGroupProperty, oContext) {
		let sKey = oContext.getProperty(sGroupProperty);
		return {
			key: sKey,
			text: sKey
		};
	}

	function fnCreateFilter(oSettingsItem, aFilters, mCombinedOrFilters) {
		let sProperty, sOperator;

		sProperty = oSettingsItem.getKey();

		if (oSettingsItem instanceof sap.m.ViewSettingsCustomItem) {
			let oControl = oSettingsItem.getCustomControl();

			sOperator = oControl.data("Operator") ? oControl.data("Operator") : oControl.data("filterOperator") || FilterOperator.EQ;

			if (oControl instanceof sap.m.MultiInput) {
				let aTokens = oControl.getTokens();
				aTokens.forEach(function(oToken) {
					aFilters.push(
						new Filter(sProperty, sOperator, oToken.getKey())
					);
				});
			} else if (oControl instanceof sap.m.DateRangeSelection) {


				let sFirstFilterValue = oControl.data("filterValue");
				let sFirstFilterOperator = oControl.data("filterOperator");
				let oFirstFilter = new Filter(sProperty, sFirstFilterOperator, sFirstFilterValue);

				let sSecondFilterValue = oControl.data("secondFilterValue");
				let sSecondFilterOperator = oControl.data("secondFilterOperator");
				let oSecondFilter = new Filter(sProperty, sSecondFilterOperator, sSecondFilterValue);

				let oCombinedFilter = new Filter({
					// path: sProperty,
					filters: [oFirstFilter, oSecondFilter],
					and: true
				});
				aFilters.push(oCombinedFilter);

			} else if (oControl.isA("mis.common.controls.textobject.ValueHelpHierarchy")) {

				let aTokens = oControl.getSaveData();
				if (sProperty === "RiskFactorTypeID") {
					aTokens.RiskFactorTypes.forEach(function(oToken) {
						aFilters.push(
							new Filter(sProperty, sOperator, oToken.FactorTypeID)
						);
					});
				}

			} else if (oControl.getFilterOperator && oControl.getFilterValues && oControl.getFilterAnd) {
				// Special case for Controls implementing getFilterOperator and getFilterValues
				sOperator = oControl.getFilterOperator();

				let aControlFilters = [];
				if (sProperty === "FilterProcessAreaID") {
					aControlFilters = oControl.getFilterValues(sProperty).map(function(aSingleFilterValues) {
						return new Filter("FilterProcessAreaID", sOperator, aSingleFilterValues[0], aSingleFilterValues[1]);
					});
				} else if (sProperty === "FindingFilter/FindingFunctionArea") {
					aControlFilters = oControl.getFilterValues().map(function(aSingleFilterValues) {
						return new Filter("FindingFilter/FindingFunctionArea", sOperator, aSingleFilterValues[0], aSingleFilterValues[1]);
					});
				} else if (sProperty === "FilterFunctionAreaID") {
					aControlFilters = oControl.getFilterValues().map(function(aSingleFilterValues) {
						return new Filter("FilterFunctionAreaID", sOperator, aSingleFilterValues[0], aSingleFilterValues[1]);
					});
				} else if (sProperty === "RiskCategoryID" || sProperty === "FilterRiskCategoryID") {
					aControlFilters = oControl.getFilterValues(sProperty).map(function(aSingleFilterValues) {
						return new Filter("FilterRiskCategoryID", sOperator, aSingleFilterValues[0], aSingleFilterValues[1]);
					});
				} else {
					aControlFilters = oControl.getFilterValues().map(function(aSingleFilterValues) {
						return new Filter(sProperty, sOperator, aSingleFilterValues[0], aSingleFilterValues[1]);
					});
				}

				if (oControl.getFilterAnd() && aControlFilters.length > 1) {
					aFilters.push(new Filter({
						// No "path" for multifilters
						filters: aControlFilters,
						and: true
					}));
				} else {
					aControlFilters.forEach(function(oFilter) {
						aFilters.push(oFilter);
					});
				}
			} else {
				aFilters.push(
					new Filter(sProperty, sOperator, oControl.data("filterValue"))
				);
			}
		} else if (oSettingsItem instanceof sap.m.ViewSettingsItem) {
			//normal viewSetting items but they can be combined into an or filter
			//built to enable or filters on differen properties (notificationProperties)			
			sProperty.split(",").forEach(function(sSubProperty) {
				const aValues = sSubProperty.split("|");
				sOperator = oSettingsItem.data("filterOperator") || FilterOperator.EQ;

				const oFilter = new Filter(aValues[0], sOperator, aValues[1]);

				//check if orfilter should be used
				const sOrGroup = oSettingsItem.data().OrGroup;
				if (sOrGroup) {
					//get or create the org group filter array
					if (mCombinedOrFilters[sOrGroup] === undefined) {
						mCombinedOrFilters[sOrGroup] = [];
					}
					mCombinedOrFilters[sOrGroup].push(oFilter);
				} else {
					//normal single filter
					aFilters.push(oFilter);
				}
			});
		} else {
			let sKey = oSettingsItem.getKey ? oSettingsItem.getKey() : oSettingsItem.getId();
			Log.error("Unknown ViewSettingsItem. Filtering will not work for: " + sKey);
		}

		//dirty hack for relation tab
		if (oSettingsItem.getParent().getParent().getId().includes("Relation") || oSettingsItem.getParent().getParent().getParent().getId().includes("Relation")) {
			let iCount = 0,
				jCount = 0;
			for (let i = 0; aFilters.length > i; ++i) {
				if (aFilters[i].oValue1 === "SUBMITTED" && aFilters[i].sOperator === "EQ") {
					++iCount;
				} else if (aFilters[i].oValue1 === "SUBMITTED" && aFilters[i].sOperator === "NE") {
					++jCount;
				}
			};
			// if (iCount === 0 && jCount === 0) {
			// 	aFilters.push(new Filter("Status/ID", FilterOperator.NE, "SUBMITTED"));
			// }
		}
	}

	function fnResetDialogFilter(oItem) {
		if (oItem instanceof sap.m.ViewSettingsCustomItem) {
			oItem.setSelected(false);
			oItem.setFilterCount(0);

			let oControl = oItem.getCustomControl();

			if (oControl instanceof sap.m.DateRangeSelection) {
				oControl.setDateValue(null);
				oControl.setSecondDateValue(null);
			} else if (oControl instanceof sap.m.DatePicker) {
				oControl.setDateValue(null);
			} else if (oControl instanceof sap.m.MultiInput) {
				oControl.destroyTokens();
				oControl.setValue("");
			} else if (oControl instanceof sap.m.Input) {
				oControl.setValue("");
			} else if (oControl instanceof sap.m.Switch) {
				oControl.setState(false);
			} else if (oControl instanceof mis.common.controls.LevelList) {
				oControl.resetSelection();
			} else if (oControl instanceof mis.common.controls.TagSearch || oControl instanceof mis.common.controls.TrmSearch) {
				oControl.setFilterOperator(null);
				oControl.setFilterValues([]);
				oControl.setFilterAnd(null);
			}
		} else if (oItem instanceof sap.m.ViewSettingsFilterItem) {
			oItem.setSelected(false);
			oItem.getItems().forEach(function(oSubItem) {
				oSubItem.setSelected(false);
			});
		} else {
			Log.error("[QuickEditTable] Error resetting ViewSettingsDialog Filter Item: Unknown Item Type");
		}
	}

	let MultiListItem = ListItemBase.extend("mis.common.controls.MultiListItem", {
		metadata: {
			aggregations: {
				content: {
					type: "sap.m.ListItemBase",
					multiple: true
				}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oControl.getContent().forEach(function(oContent) {
					oRm.renderControl(oContent);
				});
			}
		},

		clone: function() {
			let oClone = ListItemBase.prototype.clone.apply(this, arguments);
			oClone.getContent().forEach(function(oContent) {
				oContent.getTable = function() {
					return oClone.getParent();
				};
			});
			return oClone;
		}

	});

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * A sap.m.Table that can be switched to edit mode it uses two different item-templates for this
	 */
	let QuickEditTable = Table.extend("mis.common.controls.QuickEditTable", {

		renderer: "sap.m.TableRenderer",

		metadata: {
			aggregations: {
				displayTemplate: {
					type: "sap.m.ListItemBase",
					multiple: false
				},
				editTemplate: {
					type: "sap.m.ListItemBase",
					multiple: false
				},
				viewSettingsDialog: {
					type: "sap.ui.core.Control",
					multiple: false
				},
				exportColumns: {
					type: "sap.ui.core.util.ExportColumn",
					multiple: true
				},
				additionalItems: {
					type: "sap.ui.core.Control",
					multiple: true
				},
				additionalItems2: {
					type: "sap.ui.core.Control",
					multiple: true,
					singularName: "additionalItem2"
				}
			},
			properties: {
				allowEdit: {
					type: "boolean",
					defaultValue: true
				},
				enableEdit: {
					type: "boolean",
					defaultValue: true
				},
				allowCreate: {
					type: "boolean",
					defaultValue: true
				},
				allowCreateWhileEditing: {
					type: "boolean",
					defaultValue: false
				},
				enableCreate: {
					type: "boolean",
					defaultValue: true
				},
				allowRemove: {
					type: "boolean",
					defaultValue: false
				},
				enableRemove: {
					type: "boolean",
					defaultValue: false
				},
				allowPublish: {
					type: "boolean",
					defaultValue: false
				},
				enablePublish: {
					type: "boolean",
					defaultValue: false
				},
				allowDepublish: {
					type: "boolean",
					defaultValue: false
				},
				enableDepublish: {
					type: "boolean",
					defaultValue: false
				},
				allowDisplayActive: {
					type: "boolean",
					defaultValue: false
				},
				enableDisplayActive: {
					type: "boolean",
					defaultValue: false
				},
				showEditButtons: {
					type: "boolean",
					defaultValue: true
				},
				editMode: {
					type: "boolean",
					defaultValue: false
				},
				defaultSorter: {
					type: "string",
					defaultValue: "Subject"
				},
				sortOperator: {
					type: "string",
					defaultValue: "false"
				},
				defaultGrouping: {
					type: "string",
					defaultValue: null
				},
				hiddenSorter: {
					type: "string",
					defaultValue: null
				},
				createButtonTooltip: {
					type: "string",
					defaultValue: "New Item"
				},
				removeButtonTooltip: {
					type: "string",
					defaultValue: "Remove"
				},
				/**
				 * Set customData "sortKey" on the columns containing one or more comma separated property names for
				 * which the sorting indicator should be shown on the respective column.
				 *
				 * Example:
				 * <Column xmlns:custom="http://schemas.sap.com/sapui5/extension/sap.ui.core.CustomData/1" custom:sortKey="Status,Outcome">
				 *     <Text text="Status" />
				 * </Column>
				 */
				showSortingIndicator: {
					type: "boolean",
					defaultValue: false
				},
				itemHeaderText: {
					type: "string",
					defaultValue: "Items ({0})"
				},
				optimizations: {
					type: "int",
					defaultValue: 0
					// Allowed Values (can be combined):
					//  1 - Delayed Item desctruction for ODataListBindings
					//  2 - Hidden Rendering of edit/display-mode-ListItems
				},
				allowHTMLExport: {
					type: "boolean",
					defaultValue: false
				},
				exportType: {
					type: "string",
					defaultValue: "csv"
				},
				exportFilename: {
					type: "string",
					defaultValue: "data"
				},
				showRefreshButton: {
					type: "boolean",
					defaultValue: false
				},
				linkBase: {
					// The Routing string that will be used to build the URL in the get-link-feature
					// Must be set when the table is used in a dialog, else the currently active URL in the browser
					// will be used as base.
					type: "string",
					defaultValue: null
				},
				exportExpands: {
					// Allows to used different expands for the export than for the list itself
					type: "string",
					defaultValue: undefined
				},
				// Added property to check if the list has Export Enabled or not
				hasExport: {
					type: "boolean",
					defaultValue: false
				},
				hasRiskExport: {
					type: "boolean",
					defaultValue: false
				},
				hasActivityExport: {
					type: "boolean",
					defaultValue: false
				},
				showHideChart: {
					type: "boolean",
					defaultValue: false
				}
			},
			events: {
				pressNew: {}, // New button is pressed
				pressRemove: {}, //Remove button is pressed
				pressPublish: {}, //Publish button is pressed
				pressDepublish: {}, //Depublish button is pressed
				pressDisplayActive: {}, //Display only active button is pressed
				pressSave: {}, // Fired before data is saved. Data saving can be prevented in this event
				pressCancel: {}, // Cancel button is pressed
				dataUpdate: {}, // row/items binding is changed (filtered/sorted)
				pressLink: {},
				pressLearning: {},
				editModeChange: {}, //fired when the tabel switches between edit/display modes
				reorder: {}, // fired when a reordering using drag and drop happens
				reorderDrag: {}, // fired when a an item is dragged while reordering
				pressExport: {}, // If a handler is attached, the default export logic will not be called
				pressHideChart: {}, // hide risk response chart
				pressHTMLExport: {} // for HTML exports
			}
		}
	});


	QuickEditMixin(QuickEditTable);
	MixinDragAndDrop(QuickEditTable);

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	QuickEditTable.prototype.init = function() {
		Table.prototype.init.apply(this);

		this._updateItemsCountBound = this._updateItemsCount.bind(this);
		this._resetGrowingThresholdBound = this._resetGrowingThreshold.bind(this);

		this._currentGrouper = null;
		this._currentSorters = [];
		this._currentFilters = null;

		// Sorting indicator support
		this._sortColumns = [];

		// Map of custom grouping functions. Format: key => function
		this._groupFunctions = {};

		this.setBusyIndicatorDelay(0);

		let oToolbar = new QuickEditToolbar();
		oToolbar.setQuickEditTable(this);
		this.setAggregation("headerToolbar", oToolbar);
		ControlUtils.delegateAggregation(this, "additionalItems", oToolbar);
		ControlUtils.delegateAggregation(this, "additionalItems2", oToolbar);

		this.setInfoToolbar(new Toolbar({
			active: true,
			visible: false,
			press: this.showViewSettingsDialog.bind(this),
			content: [new Label({
				text: ""
			})]
		}));


		this.addStyleClass("misQuickEditTable");
		this.addStyleClass("misQuickEditModeDisplay");


		// TODO: Performance-Testing-Feature
		var oUriParameters = new UriParameters(window.location.href);
		let sPerf = oUriParameters.get("mis-perf");
		if (sPerf) {
			this.setOptimizations(parseInt(sPerf, 10));
		}

		if ((this.getOptimizations() & 2) === 2) {
			this._stateModel = new JSONModel({
				editMode: false,
				displayMode: true
			});
			this.setModel(this._stateModel, "qeState");
		}
	};

	QuickEditTable.prototype.applySettings = function() {
		// Executed after the constructor - parent calls setters according to initialization map argument
		Table.prototype.applySettings.apply(this, arguments);

		let sGrouping = this.getDefaultGrouping();
		if (sGrouping) {
			this._activateGrouping(sGrouping);
		} else {
			this._currentGrouper = null;
		}

		let sSorting = this.getDefaultSorter();
		let bSortOperator = this.getSortOperator();

		if (sSorting) {
			let aSorting = sSorting.split(",");
			let aSort = bSortOperator.split(",");
			for (let i = 0; i < aSorting.length; ++i) {
				if (aSort.length === 1) {
					this._currentSorters.push(new Sorter(aSorting[i], false));
				} else {
					this._currentSorters.push(new Sorter(aSorting[i], aSort[i] === "true" ? true : false));
				}
			}
		}
	};

	QuickEditTable.prototype.onAfterRendering = function() {
		Table.prototype.onAfterRendering.apply(this);

		this._applySortingIndicator();
	};


	QuickEditTable.prototype.invalidate = function() {
		let oToolbar = this.getHeaderToolbar();
		if (oToolbar) {
			oToolbar.updateButtonState();
		}
		return Table.prototype.invalidate.apply(this, arguments);
	};

	QuickEditTable.prototype.exit = function() {
		if (this._oDisplayTemplate) {
			this._oDisplayTemplate.destroy();
		}
		if (this._oEditTemplate) {
			this._oEditTemplate.destroy();
		}

		// Buttons are be destroyed with the infoToolbar-aggregation
	};

	QuickEditTable.prototype.propagateProperties = function() {
		let oToolbar = this.getToolbar();
		if (oToolbar) {
			oToolbar.updateButtonState();
		}
		return Table.prototype.propagateProperties.apply(this, arguments);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	QuickEditTable.prototype.getDisplayTemplate = function() {
		return this._oDisplayTemplate;
	};

	QuickEditTable.prototype.setDisplayTemplate = function(oDisplayTemplate) {
		if (oDisplayTemplate) {
			// Do not store this item in an aggregation - we do not want the template to have a parent when not in use
			oDisplayTemplate.setParent(null);
			if ((this.getOptimizations() & 2) === 2) {
				oDisplayTemplate.bindProperty("visible", "qeState>/displayMode");
			}
		}
		this._oDisplayTemplate = oDisplayTemplate;
		this.getHeaderToolbar().updateButtonState();
	};


	QuickEditTable.prototype.getEditTemplate = function() {
		return this._oEditTemplate;
	};

	QuickEditTable.prototype.setEditTemplate = function(oEditTemplate) {
		if (oEditTemplate) {
			// Do not store this item in an aggregation - we do not want the template to have a parent when not in use
			oEditTemplate.setParent(null);
			if ((this.getOptimizations() & 2) === 2) {
				oEditTemplate.bindProperty("visible", "qeState>/editMode");
			}
		}
		this._oEditTemplate = oEditTemplate;
		this.getHeaderToolbar().updateButtonState();
	};

	QuickEditTable.prototype._resetGrowingThreshold = function(oEvent) {
		if ("data" in oEvent.getParameters()) {
			this.setGrowingThreshold(this._oldGrowingThreshold);
			this._oldGrowingThreshold = null;
		}
	};

	QuickEditTable.prototype.setEditMode = function(bEditMode) {
		if (bEditMode === this.getEditMode()) {
			return this;
		}

		this.fireEvent("editModeChange", {
			bEditMode: bEditMode
		});

		if (!bEditMode && this.getModel() && this.getModel().resetChanges && this.getId().indexOf("risksTable") > -1) {
			if (this.getModel().hasPendingChanges()) {
				this.getModel().resetChanges();
			}
		} else if (!bEditMode && this.getModel() && this.getModel().resetChanges) {
			this.getModel().resetChanges();
		}

		if ((this.getOptimizations() & 2) === 2) {
			this._stateModel.setProperty("/editMode", bEditMode);
			this._stateModel.setProperty("/displayMode", !bEditMode);

			this.setProperty("editMode", bEditMode, true);
		} else {
			let oBindingInfo = this.getBindingInfo("items");

			if (!oBindingInfo) {
				//could be the case that no binding exists
				this.setProperty("editMode", bEditMode, true);
				return this;
			}

			let oGrowingInfo = this.getGrowingInfo();
			if (oGrowingInfo && oGrowingInfo.actual > this.getGrowingThreshold()) {
				this._oldGrowingThreshold = this.getGrowingThreshold();
				this.setGrowingThreshold(oGrowingInfo.actual);
			} else {
				this._oldGrowingThreshold = null;
			}


			oBindingInfo = jQuery.extend({}, oBindingInfo);
			delete oBindingInfo.template;

			this.setProperty("editMode", bEditMode, true);
			this.bindItems(oBindingInfo);

			let oBinding = this.getBinding("items");
			if (oBinding && this._oldGrowingThreshold) {
				oBinding.detachDataReceived(this._resetGrowingThresholdBound);
				oBinding.attachDataReceived(this._resetGrowingThresholdBound);
			} else if (this._oldGrowingThreshold) {
				this.setGrowingThreshold(this._oldGrowingThreshold);
			}

		}

		this.getHeaderToolbar().updateButtonState();

		if (this.getProperty("editMode")) {
			this.addStyleClass("misQuickEditModeEdit");
			this.removeStyleClass("misQuickEditModeDisplay");
		} else {
			this.addStyleClass("misQuickEditModeDisplay");
			this.removeStyleClass("misQuickEditModeEdit");
		}

		return this;
	};

	QuickEditTable.prototype.setItemHeaderText = function(sItemHeaderText) {
		let oToolbar = this.getHeaderToolbar();
		oToolbar.setItemHeaderText(sItemHeaderText);
		this.setProperty("itemHeaderText", sItemHeaderText, true);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	QuickEditTable.prototype.addItem = function() {
		// TODO: Check if this is necessary in GridTable as well
		if (!this._updateCountTimeout) {
			this._updateCountTimeout = setTimeout(function() {
				this._updateCountTimeout = null;
				this._updateItemsCount();
			}.bind(this), 0);
		}
		return Table.prototype.addItem.apply(this, arguments);
	};

	/**
	 * Attaches custom logic of the QuickEditTable to the give standard ViewSettingsDialog.
	 *
	 * @param {sap.m.ViewSettingsDialog} oDialog - The dialog to be shown when the user clicks on the table's settings icon
	 * @returns {mis.common.controls.QuickEditTable} this reference for method chaining
	 * @public
	 */
	QuickEditTable.prototype.setViewSettingsDialog = function(oDialog) {
		// Handle filter Items
		oDialog.addStyleClass("misQuickEditTableViewSettings");

		oDialog.getFilterItems().forEach(function(oFilterItem) {
			if (oFilterItem instanceof sap.m.ViewSettingsCustomItem) {
				let oCustomControl = oFilterItem.getCustomControl();

				if (oCustomControl.attachChange && !oCustomControl.hasListeners("change")) {
					oCustomControl.attachChange(this._onCustomFilterChange.bind(this));
				}
				if (oCustomControl.attachTokenChange && !oCustomControl.hasListeners("tokenChange")) {
					oCustomControl.attachTokenChange(this._onCustomFilterChange.bind(this));
				}

			}
		}.bind(this));


		oDialog.attachConfirm(function(oEvent) {
			let sKey;

			// Filter
			let aEnabledItems = oEvent.getParameters().filterItems;

			this._currentFilters = [];
			//map of arrays that get combined into filters using OR
			let mCombinedOrFilters = {};

			for (let i = 0; i < aEnabledItems.length; i++) {
				fnCreateFilter(aEnabledItems[i], this._currentFilters, mCombinedOrFilters);
			}

			//dirty hack for relation tab
			let iCount = 0;

			for (let i = 0; i < this._currentFilters.length; ++i) {
				if (this._currentFilters[i].sOperator === "NE" && this._currentFilters[i].oValue1 === "SUBMITTED") {
					++iCount;
				}
				if (iCount > 0 && this._currentFilters[i].sOperator === "EQ" && this._currentFilters[i].oValue1 === "SUBMITTED") {
					this._currentFilters = this._currentFilters.filter(oFilter => (oFilter.sOperator !== "NE"));
				}
				if (this._currentFilters[i].sPath === "MarkerID") {
					if (this._currentFilters.filter(item => item.sPath === "RiskCategoryMarker").length === 0) {
						this._currentFilters.push(new Filter("RiskCategoryMarker", FilterOperator.EQ, true));
					}

				}
			}


			for (let sPropKey in mCombinedOrFilters) {
				if (mCombinedOrFilters.hasOwnProperty(sPropKey)) {
					let oOrFilter = new Filter({
						filters: mCombinedOrFilters[sPropKey],
						and: false
					});
					this._currentFilters.push(oOrFilter);
				}
			}

			let bAssuranceFindingSubTab = false,
				sSelAssuFindingFilterText = '';
			if (this.getModel("viewModel").oData.sCurrentSolution === constants.MIS_SOLUTIONS.A2A &&
				oEvent.getSource().getParent().getId().includes("assuranceFindingsTable")) {
				let sAssuranceFindingFilter = this.getModel("viewModel").getProperty("/sFindingsAvailableListsSelectedFilterKey"),
					oi18nModel = this.getModel("i18n");
				if (sAssuranceFindingFilter !== '') {
					switch (sAssuranceFindingFilter) {
						case "OrgUnitOnly":
							sSelAssuFindingFilterText = oi18nModel.getResourceBundle().getText("OrgUnitOnlySelectedText");
							break;
						case "OwnActivityOnly":
							sSelAssuFindingFilterText = oi18nModel.getResourceBundle().getText("OwnActivityOnlySelectedText");
							break;
						case "FullList":
							sSelAssuFindingFilterText = oi18nModel.getResourceBundle().getText("FullListSelectedText");
							break;
					}
				}
				bAssuranceFindingSubTab = true;
			}

			let oInfoToolbar = this.getInfoToolbar();
			if (this._currentFilters.length === 0) {
				if (!bAssuranceFindingSubTab) {
					oInfoToolbar.setVisible(false);
					oInfoToolbar.getContent()[0].setText("");
				} else {
					oInfoToolbar.setVisible(true);
					oInfoToolbar.getContent()[0].setText(sSelAssuFindingFilterText);
				}
			} else {
				oInfoToolbar.setVisible(true);
				if (!bAssuranceFindingSubTab) {
					oInfoToolbar.getContent()[0].setText(oEvent.getParameter("filterString"));
				} else {
					oInfoToolbar.getContent()[0].setText(sSelAssuFindingFilterText.concat(" and " + oEvent.getParameter("filterString")));
				}
			}

			// Sorter
			let oSortItem = oEvent.getParameter("sortItem");
			this._currentSorters = [];
			this._currentGrouper = null;

			// Grouping
			let oGroupItem = oEvent.getParameter("groupItem");
			if (oGroupItem) {
				sKey = oGroupItem.getKey();
				this._activateGrouping(sKey, oEvent.getParameter("groupDescending"));
			}

			if (oSortItem) {
				sKey = oSortItem.getKey();
				let bDescending = !!oEvent.getParameter("sortDescending");

				this._currentSorters = [new Sorter(sKey, bDescending)];
			}

			this._sortAndFilter();
		}.bind(this));


		oDialog.attachResetFilters(function(oEvent) {
			let oSource = oEvent.getSource();
			let aFilterItems = oSource.getFilterItems();

			for (let i = 0; i < aFilterItems.length; i++) {
				// if (aFilterItems[i] instanceof sap.m.ViewSettingsCustomItem) {
				fnResetDialogFilter(aFilterItems[i]);
				// }
			}
		});

		oDialog.attachFilterDetailPageOpened(function(oEvent) {
			let oFilterItem = oEvent.getParameter("parentFilterItem");
			if (oFilterItem instanceof sap.m.ViewSettingsCustomItem) {
				let oFocusControl = oFilterItem.getCustomControl();
				/* eslint-disable sap-timeout-usage */
				// Timeout > 500ms because we can only focus the item after rendering and animation
				setTimeout(function() {
					jQuery.sap.focus(oFocusControl);
				}, 750);
				/* eslint-enable sap-timeout-usage */
			}
		});

		return this.setAggregation("viewSettingsDialog", oDialog, true);
	};






	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	/**
	 * Resets the user filters and sorters on the table - application filters applied directly when binding the items
	 * aggregation will be kept.
	 *
	 * @returns {void}
	 * @public
	 */
	QuickEditTable.prototype.resetUserFilters = function() {
		this._currentGrouper = null;
		this._currentSorters = [];
		this._currentFilters = [];
		this._sortAndFilter();
	};


	QuickEditTable.prototype.unbindItems = function() {
		this.getHeaderToolbar().setItemCount(0);
		return Table.prototype.unbindItems.apply(this, arguments);
	};


	/**
	 * Overrides sap.m.Table.prototype.bindItems - makes sure the used template is either the display- or the
	 * edit-template set on this QuickEditTable
	 *
	 * @param {map} mOptions - BindingInfo @see sap.ui.base.ManagedObject.bindAggregation
	 * @returns {mis.common.controls.QuickEditTable} this-reference for method chaining
	 * @public
	 */
	QuickEditTable.prototype.bindItems = function(mOptions) {
		let oBinding;
		if (mOptions.template) {
			Log.error("Please do not specify a template when binding items on the QuickEditTable");
		}

		if ((this.getOptimizations() & 2) === 2) {
			let aContent = [];
			if (this._oDisplayTemplate) {
				aContent.push(this._oDisplayTemplate);
			}
			if (this._oEditTemplate) {
				aContent.push(this._oEditTemplate);
			}

			mOptions.template = new MultiListItem({
				content: aContent
			});
			mOptions.templateShareable = false;
		} else {
			mOptions.template = (this.getEditMode() ? this._oEditTemplate : this._oDisplayTemplate) || this._oDisplayTemplate;
			mOptions.templateShareable = true;
		}



		oBinding = this.getBinding("items");
		if (oBinding) {
			oBinding.detachChange(this._updateItemsCountBound);
		}

		if ((this.getOptimizations() & 1) === 1 && oBinding instanceof ODataListBinding) {
			// Delay destroying the items so it does not delay asynchronous calls to the back-end.
			let aItems = this.removeAllItems();
			setTimeout(function() {
				aItems.forEach(function(oItem) {
					oItem.destroy();
				});
			}, 0);

		}

		Table.prototype.bindItems.apply(this, [mOptions]);

		oBinding = this.getBinding("items");
		if (oBinding) {
			oBinding.attachChange(this._updateItemsCountBound);
			this._sortAndFilter();

			if (oBinding instanceof ODataListBinding && !oBinding.isLengthFinal()) {
				this.setBusy(true);
				oBinding.attachEventOnce("change", this.setBusy.bind(this, false, undefined));
			} else {
				this.setBusy(false);
			}
		} else {
			this.fireEvent("dataUpdate", {
				bindingInfo: this.getBindingInfo("items")
			});
		}


		return this;
	};

	/**
	 * Adds a formatter for the given group key. It will be called when the table is grouped by the property
	 * correponding to the key.
	 *
	 * @param {string} sGroupKey - The property for which the formatter should be called
	 * @param {QuickEditTable~grouper} fnGroup - The formatter function
	 * @returns {mis.common.controls.QuickEditTable} Control instance for method chaining
	 * @public
	 */
	QuickEditTable.prototype.setGroupFunction = function(sGroupKey, fnGroup) {
		// In case the grouping should be more customizable, consider using a group header function.
		// See oBindingInfo.groupHeaderFactory at sap.ui.base.ManagedObject.prototype.bindAggregation for additional
		// Grouping format options
		this._groupFunctions[sGroupKey] = fnGroup;
		this._activateGrouping(sGroupKey);
		return this;
	};


	QuickEditTable.prototype.hasEditTemplate = function() {
		return !!this.getEditTemplate();
	};

	QuickEditTable.prototype.getRowBinding = function() {
		return this.getBinding("items");
	};

	QuickEditTable.prototype.getRowBindingInfo = function() {
		return this.getBindingInfo("items");
	};

	QuickEditTable.prototype.getToolbar = function() {
		return this.getHeaderToolbar();
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////


	/**
	 * Attached to an event on a custom filter item control, should be called when the value changes.
	 *
	 * @param {sap.ui.base.Event} oEvent - The event having the control as source
	 */
	QuickEditTable.prototype._onCustomFilterChange = function(oEvent) {
		let oSource = oEvent.getSource();
		this.getViewSettingsDialog().getFilterItems().forEach(this._modifyFilterItems.bind(this, oSource));
	};

	/**
	 * Called when the items binding receives data - sets the counter above the table to the binding length
	 *
	 * @param {sap.ui.base.Event} oEvent - The event having the binding as source
	 * @private
	 */
	QuickEditTable.prototype._updateItemsCount = function(oEvent) {
		let oBinding = this.getBinding("items");
		if (oBinding) {
			this.getHeaderToolbar().setItemCount(oBinding.getLength());
		}
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	/**
	 * Modifies the given filter item and stores the filter value on the given control. This is used to store the
	 * correct value in the TableViewSettingsDialog so it can be read out and applied to the table after the dialog
	 * has been confirmed/closed.
	 *
	 * @param {sap.ui.core.Control} oControl - The custom control belonging to the FilterItem in the Dialog
	 * @param {sap.m.ViewSettingsCustomItem} oFilterItem - The filter item containing the custom control in the Dialog
	 * @returns {void}
	 * @private
	 */
	QuickEditTable.prototype._modifyFilterItems = function(oControl, oFilterItem) {
		// CustomData "filterOverride" can be used to prevent the control from setting the filterValue automatically
		if (
			oFilterItem instanceof sap.m.ViewSettingsCustomItem &&
			oFilterItem.getCustomControl() === oControl &&
			!oControl.data("filterOverride")
		) {
			oFilterItem.setSelected(true);
			oFilterItem.setFilterCount(1);

			if (oControl instanceof mis.common.controls.LevelList) {
				oFilterItem.setFilterCount(oControl.getSelectedItems().length);
				oFilterItem.setSelected(true);
				oControl.getSelectedItems().forEach(function(item) {
					oFilterItem.getCustomControl().addSelection("(" + item.getParentKey().toString() + "." + item.getKey().toString() + ")");
				});
			} else if (oControl.getMetadata().getName() === "sap.m.DateRangeSelection") {
				let oDateValue = oControl.getDateValue();
				let oSecondDateValue = oControl.getSecondDateValue();
				if (oDateValue && oSecondDateValue) {
					oDateValue = new Date(Date.UTC(oDateValue.getFullYear(), oDateValue.getMonth(), oDateValue.getDate()));
					oSecondDateValue = new Date(Date.UTC(oSecondDateValue.getFullYear(), oSecondDateValue.getMonth(),
						oSecondDateValue.getDate()));
					oControl.data("filterValue", oDateValue);
					oControl.data("filterOperator", FilterOperator.GE);
					oControl.data("secondFilterValue", oSecondDateValue);
					oControl.data("secondFilterOperator", FilterOperator.LE);
				} else {
					oFilterItem.setSelected(false);
					oFilterItem.setFilterCount(0);
				}
			} else if (oControl.getMetadata().getName() === "sap.m.DatePicker") {
				let oDateValue = oControl.getDateValue();
				if (oDateValue) {
					oDateValue = new Date(Date.UTC(oDateValue.getFullYear(), oDateValue.getMonth(), oDateValue.getDate()));
					oControl.data("filterValue", oDateValue);
					oControl.data("filterOperator", FilterOperator.EQ);
				} else {
					oFilterItem.setSelected(false);
					oFilterItem.setFilterCount(0);
				}
			} else if (oControl instanceof sap.m.MultiInput) {
				let iTokens = oControl.getTokens().length;
				oFilterItem.setFilterCount(iTokens);
				oFilterItem.setSelected(iTokens > 0);

			} else if (oControl instanceof sap.m.Input) {
				let sValue = oControl.getValue();
				if (sValue) {
					oControl.data("filterValue", sValue);
					let sFilterOperator = oControl.data("filterOperator") ? oControl.data("filterOperator") : FilterOperator
						.Contains;
					oControl.data("filterOperator", sFilterOperator);
				} else {
					oFilterItem.setSelected(false);
					oFilterItem.setFilterCount(0);
				}
			} else if (oControl instanceof sap.m.Switch) {
				let bState = oControl.getState();
				oControl.data("filterValue", bState);
				oControl.data("filterOperator", FilterOperator.EQ);
			} else if (oControl instanceof mis.common.controls.TagSearch || oControl instanceof mis.common.controls.TrmSearch) {
				let iValues = oControl.getFilterValues().length;

				oFilterItem.setFilterCount(iValues);
				oFilterItem.setSelected(iValues > 0);
			}

		}
	};


	QuickEditTable.prototype._fillViewSettingsDialogItem = function(oItem, mValue) {
		oItem.setSelected(true);
		if (oItem instanceof sap.m.ViewSettingsCustomItem) {
			oItem.setFilterCount(1);

			let oControl = oItem.getCustomControl();

			if (!oControl.data("filterValue")) {
				oControl.data("filterValue", mValue.filter.oValue1);
				oControl.data("filterOperator", mValue.filter.sOperator);
			} else {
				oControl.data("secondFilterValue", mValue.filter.oValue2);
				oControl.data("secondFilterOperator", mValue.filter.sOperator);
			}

			if (oControl instanceof sap.m.MultiInput) {
				oControl.addToken(new sap.m.Token({
					key: mValue.key,
					text: mValue.text
				}));

				oItem.setFilterCount(oControl.getTokens().length);
			} else if (oControl.getMetadata().getName() === "sap.m.DatePicker") {
				oControl.setDateValue(new Date(mValue.key));
			} else if (oControl.getMetadata().getName() === "sap.m.DateRangeSelection") {
				if (!oControl.getDateValue()) {
					oControl.setDateValue(new Date(mValue.key));
				} else {
					oControl.setSecondDateValue(new Date(mValue.key));
				}
			} else if (oControl instanceof sap.m.Input) {
				oControl.setValue(mValue.key);
			} else if (oControl instanceof sap.m.Switch) {
				oControl.setState(!!mValue.key);
			} else if (oControl instanceof mis.common.controls.LevelList) {
				// oControl.addSelection(mValue.key);
				oControl.addSelection("(" + mValue.key + "." + mValue.text + ")");
				oControl.refreshSelection();
			} else if (oControl instanceof mis.common.controls.TagSearch || oControl instanceof mis.common.controls.TrmSearch) {
				// Special case for Controls implementing setFilterOperator and setFilterValues
				oControl.setFilterOperator(mValue.filter.sOperator);
				oControl.setFilterValues(mValue.filter.oValue1, mValue.filter.oValue2);
				if (oControl.setFilterAnd) {
					oControl.setFilterAnd(!!mValue.filter._misParentAndFilter);
				}
				oItem.setFilterCount(oControl.getTokens().length);
			} else {
				Log.error("[QuickEditTable] Setting State - Invalid filter control type: " + oControl.getMetadata()
					.getName());
			}
		} else if (oItem instanceof sap.m.ViewSettingsFilterItem) {
			oItem.getItems().forEach(function(oSubItem) {
				let sKey = oSubItem.getKey();
				if (sKey === mValue.key || sKey === mValue.filter.sPath + "|" + mValue.key) {
					oSubItem.setSelected(true);
				}
			});
		}
	};



	// Item keys for Multiselect Filter items may contain the back-end inside their key separated by "|"
	// This is a workaround for the architecture of the ViewSettingsDialog
	function fnGetItemKey(sKey) {
		let sItemKey = sKey;
		let iSepPos = sKey.indexOf("|");
		if (iSepPos > -1) {
			sItemKey = sKey.substr(0, iSepPos);
		}
		return sItemKey;
	}

	function fnWaitForListBinding(sBindingName, oObject) {
		let fnNoOp = function() {};

		if (!oObject.getBindingInfo(sBindingName)) {
			return fnNoOp;
		}

		let oBinding = oObject.getBinding(sBindingName);
		if (oBinding && oBinding.isLengthFinal()) {
			// Binding exists and has been received from the server including count or last entry
			return fnNoOp;
		} else {
			let fnBindingLengthFinal = function() {
				return new Promise(function(fnResolve, fnReject) {
					let fnOnChange = function(oEvent) {
						if (this.isLengthFinal()) {
							oBinding.detachChange(fnOnChange);
							fnResolve();
						}
					};
					oBinding.attachChange(fnOnChange);
				});
			};

			if (oBinding) {
				// Binding exists, wait for change
				return fnBindingLengthFinal;
			} else {
				// Binding does not exists, wait for model propagation, then get binding and wait for change
				return new Promise(function(fnResolve, fnReject) {
						oObject.attachEventOnce("modelContextChange", function() {
							oBinding = oObject.getBinding(sBindingName);
							if (oBinding) {
								fnResolve();
							}
						});
					})
					.then(fnBindingLengthFinal);
			}
		}

	}

	function fnDelay() {
		return new Promise(function(fnResolve, fnReject) {
			setTimeout(fnResolve, 0);
		});
	}

	QuickEditTable.prototype._fillViewSettingsDialog = function(mState) {
		let oDialog = this.getViewSettingsDialog();
		if (!oDialog) {
			Log.error("[QuickEditTable] Setting State - No ViewSettingsDialog, cannot set state");
			return;
		}

		// Fill ViewSettingsDialog only after its bound aggregations have been loaded
		fnDelay()
			.then(function() {
				let pAllLoaded = Promise.resolve();
				oDialog.getFilterItems().forEach(function(oItem) {
					if (oItem instanceof ViewSettingsFilterItem) {
						pAllLoaded = pAllLoaded.then(fnWaitForListBinding("items", oItem));
					}
				});
				return pAllLoaded;
			})
			.then(function() {
				let aItems, i;

				let fnFillItem = function(oItem, mFilter, sValue) {
					// Checks for value type (1.8)
					let sKey = mFilter.oValue1;
					if (mFilter.sPath === "FilterRiskCategoryID" || mFilter.sPath === "FilterProcessAreaID") {
						sKey = mFilter.oValue1.split("(").join("").split(".")[0];
						sValue = mFilter.oValue1.split("(").join("").split(".")[1].split(")")[0];
					} else if (mFilter.sPath === "FilterFunctionAreaID" || mFilter.sPath === "FindingFilter/FindingFunctionArea") {
						sKey = "";
						sValue = mFilter.oValue1;
					}
					//small check for relations tab, when the Submitted has NE operator then dont add to filter..
					if (mFilter.sOperator !== 'NE') {
						this._fillViewSettingsDialogItem(oItem, {
							key: sKey,
							text: sValue,
							filter: mFilter
						});
					}
				};

				oDialog.getFilterItems().forEach(fnResetDialogFilter);

				let mFilters = {};

				let fnFillFilterMap = function(bAnd, mFilter) {
					if (mFilter._bMultiFilter) {
						mFilter.aFilters.forEach(fnFillFilterMap.bind(this, mFilter.bAnd));
					} else {
						if (!mFilters[mFilter.sPath]) {
							mFilters[mFilter.sPath] = [];
						}
						mFilter._misParentAndFilter = bAnd;
						mFilters[mFilter.sPath].push(mFilter);
					}
				};

				// mState.filters not needed in ViewSettingsDialog
				mState.controlFilters.forEach(fnFillFilterMap.bind(this, false));

				let aFilled = [];
				aItems = oDialog.getFilterItems();
				for (i = 0; i < aItems.length; i++) {
					let oItem = aItems[i];

					//split keys if there are multiple separated by @ (see notifications filter)
					//loop over each key to fill the filteritem
					let sFilterItemKey = oItem.getKey();
					let aFilterItemKeys = sFilterItemKey.split("@");

					for (let j = 0; j < aFilterItemKeys.length; j++) {
						let sFillValue = aFilterItemKeys[j];
						// if (aFilterItemKeys[j] === "FunctionAreaID" || aFilterItemKeys[j] === "ProcessAreaID") {
						// 	sFillValue = "Filter" + aFilterItemKeys[j];
						// } else if (aFilterItemKeys[j] === "FindingFunctionArea") {
						// 	sFillValue = "FindingFilter/" + aFilterItemKeys[j];
						// }

						let aFilters = mFilters[fnGetItemKey(sFillValue)];

						if (!aFilters) {
							fnResetDialogFilter(oItem);
						} else {
							aFilters.forEach(function(mFilter) {
								let sValue = mFilter.oValue1;
								// if (oItem.getKey() === "FilterRiskCategoryID" || oItem.getKey() === "FilterProcessAreaID") {
								// 	sValue = sValue.match(/\(\d*\.(.*?)\)/)[1];
								// }
								if (oItem.getKey() === "FindingFilter/FindingFunctionArea" || oItem.getKey() === "FilterFunctionAreaID") {
									sValue = "(." + sValue + ")";
								}
								aFilled.push(
									MISServiceHelper.fetchValueFor(
										oItem.getKey(), sValue).then(fnFillItem.bind(this, oItem,
										mFilter))
								);
							}.bind(this));
						}
					}


				}

				let mSorters = {};
				mState.sorters.forEach(function(mSorter) {
					mSorters[mSorter.sPath] = mSorter;
				});
				aItems = oDialog.getSortItems();
				for (i = 0; i < aItems.length; i++) {
					let oItem = aItems[i];
					let mSorter = mSorters[oItem.getKey()];

					if (mSorter) {
						aItems[i].setSelected(true);
						oDialog.setSortDescending(mSorter.bDescending);
					}
				}


				let oInfoToolbar = this.getInfoToolbar(),
					sInfoToolbarText = oInfoToolbar.getContent()[0].getText(),
					oViewModel = this.getModel("viewModel"),
					oTableID = this.getId();
				if (mState.controlFilters.length === 0 && sInfoToolbarText === "") {
					oInfoToolbar.setVisible(false);
					oInfoToolbar.getContent()[0].setText("");
				} else {
					Promise.all(aFilled).then(function() {
						oInfoToolbar.setVisible(true);
						let sSelFilteredString = oDialog.getSelectedFilterString();
						if (oViewModel.oData.sCurrentSolution === constants.MIS_SOLUTIONS.A2A &&
							oTableID.includes("assuranceFindingsTable")) {
							if (sSelFilteredString !== "" && !sInfoToolbarText.includes(sSelFilteredString)) {
								oInfoToolbar.getContent()[0].setText(sInfoToolbarText.concat(" and " + sSelFilteredString));
							} else {
								oInfoToolbar.getContent()[0].setText(sInfoToolbarText);
							}
						} else if (oViewModel.oData.sCurrentSolution === constants.MIS_SOLUTIONS.A2A &&
							oTableID.includes("assuranceRelationsTable")) {
							if (sSelFilteredString !== "" && !sInfoToolbarText.includes(sSelFilteredString)) {
								oInfoToolbar.getContent()[0].setText(sSelFilteredString);
							} else {
								oInfoToolbar.getContent()[0].setText(sInfoToolbarText);
							}
						} else {
							oInfoToolbar.getContent()[0].setText(sSelFilteredString);
						}

					});
				}

			}.bind(this));
	};


	/**
	 * Iterates over all table column headers and adds the CSS classes "misColumnSortedAscending" and
	 * "misColumnSortedDescending" or removes them based on the custom data "sortKey" set on the table columns.
	 *
	 * @returns {void}
	 * @private
	 */
	QuickEditTable.prototype._applySortingIndicator = function() {
		if (!this.getDomRef()) {
			// Apply only when rendered
			return;
		}

		let aColumns = this.getColumns();
		for (let i = 0; i < aColumns.length; i++) {
			let oTitleDom = aColumns[i].getHeader().getDomRef();
			if (oTitleDom && oTitleDom.parentElement) {
				oTitleDom.parentElement.classList.remove("misColumnSortedAscending");
				oTitleDom.parentElement.classList.remove("misColumnSortedDescending");

				if (this._sortColumns.indexOf(aColumns[i]) > -1) {
					let bDescending = !!aColumns[i].data("descending");
					if (this.getId().includes("riskIssuesResponseTable") || this.getId().includes("riskResponseTable") || this.getId().includes(
							"riskResponseMatrixTable")) {
						this._currentSorters.forEach(function(oSorter) {
							let sCurrentSorterKey = oSorter.sPath;
							for (let j = 0; j < aColumns[i].getHeader().getItems()[1].getItems().length; j++) {
								aColumns[i].getHeader().getItems()[1].getItems()[j].getItems()[1].getDomRef().parentElement.classList.remove(
									"misColumnSortedAscending");
								aColumns[i].getHeader().getItems()[1].getItems()[j].getItems()[1].getDomRef().parentElement.classList.remove(
									"misColumnSortedDescending");
								let sSorterKey = aColumns[i].getHeader().getItems()[1].getItems()[j].getItems()[1].data("sortKey");
								if (sSorterKey && sSorterKey.includes(sCurrentSorterKey)) {
									aColumns[i].getHeader().getItems()[1].getItems()[j].getItems()[1].getDomRef().parentElement.classList.add(bDescending ?
										"misColumnSortedDescending" :
										"misColumnSortedAscending");
								}
							}
						}.bind(this));
					} else {
						oTitleDom.parentElement.classList.add(bDescending ? "misColumnSortedDescending" :
							"misColumnSortedAscending");
					}
				}
			}
		}
	};

	/**
	 * Builds an internal array of columns which the table is currently sorted by. Will be used to render the indicator
	 * in _applySortingIndicator. Currently only supports single sorter.
	 *
	 * @param {string} sKey - The key (property name) by which the table is sorted
	 * @param {boolean} bDescending - Whether or not the sorting is Descending
	 * @returns {void}
	 * @private
	 */
	QuickEditTable.prototype._setSortingIndicator = function(sKey, bDescending) {
		let aColumns = this.getColumns();
		for (let i = 0; i < aColumns.length; i++) {
			let sSortKeys = aColumns[i].data("sortKey");
			if (sSortKeys && sSortKeys.split(",").indexOf(sKey) > -1) {
				aColumns[i].data("descending", bDescending);
				this._sortColumns.push(aColumns[i]);
			}
		}
	};


	QuickEditTable.prototype._activateGrouping = function(sGrouping, bDescending) {
		let vGroup = this._groupFunctions[sGrouping] || fnDefaultGrouper.bind(this, sGrouping);
		this._currentGrouper = new Sorter(sGrouping, !!bDescending, vGroup);
	};


	QuickEditTable.prototype._sortAndFilter = function() {
		let oBinding = this.getBinding("items");
		if (!oBinding) {
			return;
		}

		let aSorters = [];
		if (this._currentGrouper) {
			aSorters.push(this._currentGrouper);
		}
		if (this._currentSorters.length > 0) {
			aSorters = aSorters.concat(this._currentSorters);
		}

		if (this.getShowSortingIndicator()) {
			this._sortColumns = []; //Reset sort columns before setting new sort columns.
			for (let i = 0; i < this._currentSorters.length; ++i) {
				this._setSortingIndicator(this._currentSorters[i].sPath, this._currentSorters[i].bDescending);
			}
		}

		let aHiddenSorters = this.getHiddenSorter() ? [new Sorter(this.getHiddenSorter())] : [];


		oBinding.sort(aSorters.concat(aHiddenSorters));
		oBinding.filter(this._currentFilters);

		this.fireEvent("dataUpdate", {
			bindingInfo: this.getBindingInfo("items"),
			filters: this._currentFilters
		});

		this._applySortingIndicator();
	};


	/**
	 * Returns the current table state which is used to create a link
	 *
	 * @param {sap.ui.mode.Filter[]} aDefaultFilters - Default filters in case this table is not bound
	 * @returns {map} The current table state
	 * @public
	 */
	QuickEditTable.prototype.getCurrentState = function(aDefaultFilters) {
		let aFilters = [];
		let mBindingInfo = this.getRowBindingInfo();
		if (mBindingInfo && mBindingInfo.filters) {
			aFilters = mBindingInfo.filters;
		} else if (aDefaultFilters) {
			aFilters = aDefaultFilters;
		}

		let mState = {
			filters: aFilters,
			controlFilters: this._currentFilters,
			sorters: this._currentGrouper ? this._currentSorters.concat(this._currentGrouper) : this._currentSorters
		};

		return mState;
	};

	QuickEditTable.prototype.setState = function(mState, mRowBindingInfo) {
		if (mState) {
			this.setBusyIndicatorDelay(0);
			this.setBusy(true);

			return new Promise(function(fnResolve) {
				setTimeout(function() {
					this._setState(mState, mRowBindingInfo);
					fnResolve();
				}.bind(this), 0);
			}.bind(this));

		} else {
			this.bindItems(mRowBindingInfo);
			this._sortAndFilter();
			return Promise.resolve();
		}
	};

	QuickEditTable.prototype._setState = function(mState, mRowBindingInfo) {
		if (mState.filters && mState.filters.length > 0) {
			mRowBindingInfo.filters = mState.filters;
		}

		this.bindItems(mRowBindingInfo);

		this._currentFilters = mState.controlFilters;
		this._currentSorters = mState.sorters;

		// Apply filters and sorters in ViewSettingsDialog
		this._fillViewSettingsDialog(mState);

		//Apply the selected segmented button
		if (mState.path.includes("IndicatorPeriodVariantSet") || mState.path.includes("IndicatorVariantSet")) {
			this._setSelectSegementedButton(mState);
		}
		this._sortAndFilter();
	};

	QuickEditTable.prototype._setSelectSegementedButton = function(mState) {
		//check for the path if it is for indicator then set the segmented button
		if (mState.path.includes("IndicatorPeriodVariantSet") || mState.path.includes("IndicatorVariantSet")) {
			let sSelectedKey;
			mState.filters.forEach((item) => {
				if (item.sPath === "IndPerfOverview") {
					sSelectedKey = constants.SELECTED_KEY_INDICATOR.PERF;
				} else if (item.sPath === "PublishingMode" && item.oValue1 === '1') {
					sSelectedKey = constants.SELECTED_KEY_INDICATOR.LIVE;
				} else if (item.sPath === "PublishingStatusID" && item.oValue1 === '1') {
					sSelectedKey = constants.SELECTED_KEY_INDICATOR.PUBLISH;
				} else if (item.sPath === "PublishingStatusID" && item.oValue1 === '2') {
					sSelectedKey = constants.SELECTED_KEY_INDICATOR.NONPUB;
				} else if (item.sPath === "GeneratingMethod" && item.oValue1 === "1") {
					sSelectedKey = constants.SELECTED_KEY_INDICATOR.MANUAL;
				} else {
					sSelectedKey = "A";
				}
			});
			if (mState.path.includes("IndicatorVariantSet")) {
				this.getModel("viewModel").setProperty("/sSelectedSegmentFuture", sSelectedKey);
			} else {
				this.getModel("viewModel").setProperty(
					"/sSelectedSegmentNotFuture", sSelectedKey);
			}
		}

	};
	QuickEditTable.prototype.showViewSettingsDialog = function() {
		let oViewSettingsDialog = this.getViewSettingsDialog();

		// Select current grouping
		if (this._currentGrouper) {
			let sCurrentGroupKey = this._currentGrouper.sPath;
			oViewSettingsDialog.getGroupItems().forEach(function(oGroupItem) {
				if (oGroupItem.getKey() === sCurrentGroupKey) {
					oGroupItem.setSelected(true);
					oViewSettingsDialog.setSelectedGroupItem(oGroupItem);
				}
			});

		}

		let bSelected = false;
		let fnSorter = function(sCurrentSortKey, oSortItem) {
			if (oSortItem.getKey() === sCurrentSortKey) {
				oSortItem.setSelected(true);
				oViewSettingsDialog.setSelectedSortItem(oSortItem);
				bSelected = true;
			}
		};

		// Select current sorter
		for (let i = 0; i < this._currentSorters.length; ++i) {
			let sCurrentSortKey = this._currentSorters[i] ? this._currentSorters[i].sPath : "";

			oViewSettingsDialog.getSortItems().forEach(fnSorter.bind(this, sCurrentSortKey));

			// Only first match will be selected
			if (bSelected) {
				break;
			}
		}

		oViewSettingsDialog.addStyleClass(MISDevice.getContentDensityClass());
		// Hack for custom LevelList Item selection, as there was no function to handle before dialog open 
		// This will not impact any xisting functionality.
		this._fillDialogEntries();
		oViewSettingsDialog.open();
	};

	QuickEditTable.prototype._fillDialogEntries = function() {
		this.getViewSettingsDialog().getFilterItems().forEach(function(oFilterItem) {
			if (oFilterItem instanceof sap.m.ViewSettingsCustomItem) {
				let sKey = oFilterItem.getKey(),
					oControl = oFilterItem.getCustomControl(),
					aFilterItems, controlFilters = this.getCurrentState().controlFilters ? this.getCurrentState().controlFilters : [];;
				switch (sKey) {
					case "FilterProcessAreaID":
					case "FindingFilter/FindingFunctionArea":
					case "FilterFunctionAreaID":
					case "FilterRiskCategoryID":
						let aFilters = [];
						// Checking for AND Filter inside table binding state filters.
						let fnSimplyfyFilters = function(oFilter) {
							oFilter.forEach(function(filter) {
								if (filter.sPath) {
									aFilters.push(filter);
								} else {
									fnSimplyfyFilters(filter.aFilters ? filter.aFilters : []);
								}
							});
						};
						fnSimplyfyFilters(controlFilters);
						aFilterItems = aFilters.filter((oFilter) => (oFilter.sPath && oFilter.sPath.indexOf(sKey) >= 0));
						if (aFilterItems.length > 0) {
							if (oControl.getSelectedItems().length === 0) {
								aFilterItems.forEach(function(filter) {
									oControl.addSelection(filter.oValue1);
								});
								oControl.refreshSelection();
							}
						}
						oFilterItem.setFilterCount(aFilterItems.length);
						oFilterItem.setSelected(aFilterItems.length > 0);
						break;
					default:
						break;
				}
			}

		}.bind(this));

	};


	return QuickEditTable;

});