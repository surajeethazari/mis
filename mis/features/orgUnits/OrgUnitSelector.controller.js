sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/m/Button",
	"mis/common/controller/BaseController",
	"sap/m/Dialog",
	"sap/m/MessageBox",
	"sap/m/ListMode",
	"sap/ui/table/SelectionMode",
	"sap/ui/table/SelectionBehavior",
	"sap/ui/table/VisibleRowCountMode",
	"sap/m/Token",
	"sap/base/Log",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"mis/common/util/MISDevice",
	"sap/ui/core/mvc/ViewType",
	"sap/ui/table/TableUtils"
], function(
	JSONModel, Button, BaseController, Dialog, MessageBox, ListMode, SelectionMode, SelectionBehavior, VisibleRowCountMode, Token, Log,
	Filter, FilterOperator, constants, MISDevice, ViewType, TableUtils
) {
	"use strict";

	function wait(ms) {
		return new Promise(r => setTimeout(r, ms));
	}

	let OrgUnitSelectorController = BaseController.extend("mis.features.orgUnits.OrgUnitSelector", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_sPeriodID: null,
		_oViewModel: null,
		_oRouter: null,
		_oDialog: null,
		_oOrgHierarchyController: null,
		_aAllowedMISSolutionIDs: [],
		_sCurrentSolutionID: null,
		_bIsMultiSelect: false,
		_bAutoGrow: false,
		_ignoreTreeSelectionEvent: false,
		_selectionChangeHooks: null,

		//fieldname of a boolean property in the ChangeProperties of selected org.
		//e.g. used to check if the user has the permission to "create" a new object in an org unit
		_sAuthFieldNameToCheck: null,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			if (BaseController.prototype.onInit) {
				BaseController.prototype.onInit.apply(this, arguments);
			}
			this._oViewModel = new JSONModel({
				sSelectedTab: "orgs",
				bTokensVisible: false,
				aSelectedOrgUnits: []
			});

			// We need to detect the tab switch to enable expansion to sublevels
			this._oViewModel.bindProperty("/sSelectedTab").attachChange(oEvent => {
				if (oEvent.getSource().getValue() === "orgs") {
					this._updateSelectionInTreeDelayed(true);
				}
			});

			this.setModel(this._oViewModel, "viewModel");
		},

		onExit: function() {
			if (BaseController.prototype.onExit) {
				BaseController.prototype.onExit.apply(this, arguments);
			}

			this._oDialog = null;
		},

		onAfterRendering: function() {
			let oOrgHierarchyTree = this.byId("orgHierarchyTree");
			let oList = this.byId("favoritesList");

			//TreeTable needs to update the selection after rendering, as it has no rows in the beginning, when invisible
			oOrgHierarchyTree.addEventDelegate({
				onAfterRendering: function() {
					setTimeout(this._updateSelectionInTreeDelayed.bind(this), 0);
				}.bind(this)
			});
			oOrgHierarchyTree.attachFirstVisibleRowChanged(this._updateSelectionInTreeDelayed.bind(this));

			oList.addEventDelegate({
				onAfterRendering: function() {
					setTimeout(this._updateSelectionInFavorites.bind(this), 0);
				}.bind(this)
			});
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		getSelectedOrgUnits() {
			return this._oViewModel.getProperty("/aSelectedOrgUnits").map(mOrgUnit => {
				// Clean OrgUnit data
				const mCleaned = Object.assign({}, mOrgUnit);
				delete mCleaned.parent;
				delete mCleaned.children;
				return mCleaned;
			});
		},

		addSelectionChangeHook: function(pHook) {
			if (!Array.isArray(this._selectionChangeHooks)) {
				this._selectionChangeHooks = [];
			}
			this._selectionChangeHooks.push(pHook);
		},

		removeSelectionChangeHook: function(pHook) {
			if (!Array.isArray(this._selectionChangeHooks)) {
				return;
			}

			let iPos = this._selectionChangeHooks.indexOf(pHook);
			if (iPos > -1) {
				this._selectionChangeHooks.splice(iPos, 1);
			}
		},

		initialize: function(oCallerView, sPeriodID) {
			this._oRouter = oCallerView.getController().getRouter();
			this.setPeriod(sPeriodID);
			this._initializeData();
		},

		setSkipAuthenticationCheck: function(bSkip) {
			this._skipAuthCheck = !!bSkip;
		},

		setOrgUnitSelectedHandler: function(fnOnOrgUnitSelected) {
			this._fnOnOrgUnitSelected = fnOnOrgUnitSelected;
		},

		setSolutionChangedHandler: function(fnOnSolutionChanged) {
			this._fnOnSolutionChanged = fnOnSolutionChanged;
		},

		setCancelHandler: function(fnOnCancel) {
			this._fnOnCancel = fnOnCancel;
		},

		setCheckAuthFieldInOrgUnit: function(sAuthFieldName) {
			this._sAuthFieldNameToCheck = sAuthFieldName;
		},

		setPeriod: function(sPeriodID) {
			this._sPeriodID = sPeriodID;
			this.getModel("orgHierarchy").setCurrentPeriodID(sPeriodID);
		},

		setStartWithFavorites: function(bStartWithFav) {
			if (bStartWithFav) {
				this._oViewModel.setProperty("/sSelectedTab", "favs");
			} else {
				this._oViewModel.setProperty("/sSelectedTab", "orgs");
			}
		},

		setAllowedSolutionIDs: function(aAllowedMISSolutionIDs) {
			this._aAllowedMISSolutionIDs = aAllowedMISSolutionIDs;

			//First allowed solution should be preselected, when no preselection exists
			if (!this._sCurrentSolutionID && aAllowedMISSolutionIDs) {
				this._sCurrentSolutionID = aAllowedMISSolutionIDs[0];
			}
		},

		setPreselection: function(sMISSolutionID, aPreselectedOrgUnitIDs) {
			this._sCurrentSolutionID = sMISSolutionID;

			if (aPreselectedOrgUnitIDs) {
				let oOrgModel = this.getModel("orgHierarchy");
				oOrgModel.whenSolutionLoaded(sMISSolutionID).then(function() {
					aPreselectedOrgUnitIDs.forEach(function(sPreselectedOrgUnitID) {
						let oPreselectedOrgUnit = oOrgModel.getOrgUnitByID(sMISSolutionID,
							sPreselectedOrgUnitID);
						if (oPreselectedOrgUnit) {
							this._addSelection(oPreselectedOrgUnit, true);
							const fnChangeHook = function(mOrgUnit) {
								this.removeSelectionChangeHook(fnChangeHook);
								if (mOrgUnit && mOrgUnit.OrgID === oPreselectedOrgUnit.OrgID && !this._bIsMultiSelect) {
									this._selectIfAuthorized(); //triggers selection change
								}
							}.bind(this);
							this.addSelectionChangeHook(fnChangeHook);

							this._updateSelectionInTreeDelayed(true);
						}
					}.bind(this));
				}.bind(this));
			}
		},

		setMultiSelect: function(bMultiSelect) {
			this._bIsMultiSelect = bMultiSelect;
			this._oViewModel.setProperty("/bTokensVisible", bMultiSelect);

			let oOrgHierarchyTree = this.byId("orgHierarchyTree");
			let oList = this.byId("favoritesList");
			let oSelectionInput = this.byId("selectionInput");

			if (this._bIsMultiSelect) {
				oOrgHierarchyTree.setSelectionMode(SelectionMode.MultiToggle);
				oOrgHierarchyTree.setSelectionBehavior(SelectionBehavior.Row);
				oList.setMode(ListMode.MultiSelect);
				oSelectionInput.setMaxTokens(null);
			} else {
				oOrgHierarchyTree.setSelectionMode(SelectionMode.Single);
				oOrgHierarchyTree.setSelectionBehavior(SelectionBehavior.RowOnly);
				oList.setMode(ListMode.SingleSelectMaster);
				oSelectionInput.setMaxTokens(1);
			}

			if (this._confirmButton) {
				this._confirmButton.setVisible(bMultiSelect);
			}
		},

		setAutoGrow: function(bAutoGrow) {
			this._bAutoGrow = bAutoGrow;
			let oOrgHierarchyTree = this.byId("orgHierarchyTree");
			if (bAutoGrow) {
				oOrgHierarchyTree.setVisibleRowCountMode(VisibleRowCountMode.Fixed);
				oOrgHierarchyTree._onMouseWheel = function() {
					//Tree should not scroll, outer scroll container should take care.
				};
			} else {
				oOrgHierarchyTree.setVisibleRowCountMode(VisibleRowCountMode.Auto);
			}
		},

		showDialog: function() {
			this._oDialog.open();
			return this._oDialog;
		},

		setBusyState: function(bBusyState) {
			if (this._oDialog) {
				this._oDialog.setBusy(bBusyState);
			} else {
				//TODO: Handle busy state without dialog
			}
		},

		closeDialog: function() {
			this._oDialog.close();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindLists: function() {
			this._bindOrgHierarchyTree(this._sCurrentSolutionID, this._sPeriodID, false);
			this._bindFavList(this._sCurrentSolutionID, this._sPeriodID);
		},

		_bindOrgHierarchyTree: function(sMISSolutionID, sPeriodID, bUseFlatList) {
			let oTree = this.byId("orgHierarchyTree");
			let oParameters = {};

			let sPath = "orgHierarchy>/";
			if (bUseFlatList) {
				sPath += "flat/";
			} else {
				oParameters = {
					arrayNames: ["children"]
				};
			}
			sPath += sMISSolutionID;

			oTree.bindRows({
				path: sPath,
				parameters: oParameters
			});
			oTree.getBinding("rows").attachChange(function() {
				if (this._bAutoGrow) {
					oTree.setVisibleRowCount(oTree.getBinding("rows").getLength());
				}
			}.bind(this));
			oTree.expandToLevel(1);
		},

		_bindFavList: function(sMISSolutionID, sPeriodID) {
			let oList = this.byId("favoritesList");
			oList.unbindItems();
			let oTemplate = sap.ui.xmlfragment("mis.features.orgUnits.FavoritesListItem", this);
			let aFilters = [];
			aFilters.push(new Filter("MISSolutionID", FilterOperator.EQ, sMISSolutionID));
			aFilters.push(new Filter("PeriodID", FilterOperator.EQ, sPeriodID));
			oList.bindItems({
				path: "/FavoriteSet",
				template: oTemplate,
				filters: aFilters,
				length: 99999999
			});
		},

		_initializeData: function() {
			this._filterForAvailableSolutions();

			//Control visibility by allowed solutions
			this._oViewModel.setProperty("/bShowSolutionSelect", this._aAllowedMISSolutionIDs.length > 1);

			//Current solution should be preselected
			this.byId("solutionSelect").setSelectedKey(this._sCurrentSolutionID);

			this._bindLists();
		},

		_filterForAvailableSolutions: function() {
			//TODO: Filter for rights? -> e.g. userContext>/CanUseA2A

			if (this._aAllowedMISSolutionIDs.length > 0) {
				let aFilters = [];
				for (let i = 0; i < this._aAllowedMISSolutionIDs.length; ++i) {
					let sSolutionId = this._aAllowedMISSolutionIDs[i];
					aFilters.push(new Filter("MISSolutionID", FilterOperator.EQ, sSolutionId));
				}
				this.byId("solutionSelect").getBinding("items").filter(aFilters);
			}
		},

		_selectionChangeHookExecuted: function(oOrgUnit) {
			if (Array.isArray(this._selectionChangeHooks)) {
				return Promise.all(this._selectionChangeHooks.map(function(fnHook) {
					return fnHook(oOrgUnit);
				}));
			} else {
				return Promise.resolve();
			}
		},

		_confirmSelection: function() {
			this._selectionChangeHookExecuted().then(this._selectIfAuthorized.bind(this));
		},

		_selectIfAuthorized: function() {
			let that = this;
			let oBundle = this.getView().getModel("i18n").getResourceBundle();
			let aSelectedOrgUnits = this._oViewModel.getProperty("/aSelectedOrgUnits");
			let sSelectedPeriod = this.getModel("periodsModel").getProperty("/sSelectedPeriod");

			that.setBusyState(true);


			let oAuthPromiseChain = Promise.resolve();
			let aNonAuthorizedOrgUnitIDs = [];
			if (!this._skipAuthCheck) {
				let aAuthPromises = aSelectedOrgUnits.map(function(oOrgUnit) {
					return that._oRouter.checkOrgUnitAuthorization(that.getModel(), oOrgUnit.OrgID, that
						._sCurrentSolutionID, that._sAuthFieldNameToCheck,
						sSelectedPeriod);
				});
				aAuthPromises.push(Promise.resolve());

				aAuthPromises.forEach(function(oAuthPromise) {
					oAuthPromiseChain = oAuthPromiseChain.then(function() {
						return oAuthPromise;
					}, function(oError) {
						//catch
						aNonAuthorizedOrgUnitIDs.push(oError.orgUnitID);
						return oAuthPromise;
					});
				});
			}


			oAuthPromiseChain.then(function() {
				if (aNonAuthorizedOrgUnitIDs.length === 0) {
					if (that._fnOnOrgUnitSelected && typeof(that._fnOnOrgUnitSelected) === "function") {
						that._fnOnOrgUnitSelected(that, that._bIsMultiSelect ? aSelectedOrgUnits :
							aSelectedOrgUnits[0], that._sCurrentSolutionID);
					}
				} else {
					let oOrgHierarchyModel = that.getModel("orgHierarchy");
					let sText = oBundle.getText("errorMessageNoPermissionAccessOrgUnitMessageBox");
					let sDetails = "";

					if (aNonAuthorizedOrgUnitIDs.length > 1) {
						sText = oBundle.getText("errorMessageNoPermissionAccessMultipleOrgUnitMessageBox");
						sDetails = oBundle.getText(
							"errorMessageNoPermissionAccessMultipleOrgUnitMessageBoxDetails") + "\n";
						sDetails += aNonAuthorizedOrgUnitIDs.map(function(sNonAuthorizedOrgUnitID) {
							let oOrgUnit = oOrgHierarchyModel.getOrgUnitByID(that._sCurrentSolutionID,
								sNonAuthorizedOrgUnitID);
							return "- " + (oOrgUnit ? oOrgUnit.OrgName : sNonAuthorizedOrgUnitID);
						}).join("\n");
					}

					MessageBox.error(sText, {
						styleClass: MISDevice.getContentDensityClass(),
						details: sDetails,
						actions: [MessageBox.Action.CLOSE]
					});
				}

				that.setBusyState(false);
			});
		},

		_initializeDialog: function(oView, oCallerView, fnAfterDialogClose) {
			let oBundle = this.getView().getModel("i18n").getResourceBundle();

			this._confirmButton = new Button({
				text: oBundle.getText("appOKButtonText"),
				press: function() {
					this._confirmSelection();
				}.bind(this),
				visible: this._bIsMultiSelect
			});

			this._oDialog = new Dialog({
				title: oBundle.getText("orgUnitSelectorDialogTitle"),
				content: oView,
				verticalScrolling: true,
				horizontalScrolling: false,
				contentHeight: "100%",
				contentWidth: "50%",
				afterClose: function() {
					this._oDialog.destroyContent();
					this._oDialog = null;
					this._fnOnOrgUnitSelected = null;
					this._fnOnSolutionChanged = null;

					if (fnAfterDialogClose && typeof(fnAfterDialogClose) === "function") {
						fnAfterDialogClose();
					}
				}.bind(this),
				beginButton: this._confirmButton,
				endButton: new Button({
					text: oBundle.getText("appCancelButtonText"),
					press: function() {
						this._oDialog.close();
						if (this._fnOnCancel) {
							this._fnOnCancel();
						}
					}.bind(this)
				})
			});

			this._oDialog.addStyleClass("misOrgUnitSelectorDialog");
			this._oDialog.addStyleClass(MISDevice.getContentDensityClass());

			oCallerView.addDependent(this._oDialog);
		},
		// /////////////////////////////////////////////////////////////////////////////
		// / Event Handler
		// ///////////////////////////////////////////////////////////////////////////

		onSolutionChanged: function(oEvent) {
			let oSelectedItem = oEvent.getParameter("selectedItem");
			this._sCurrentSolutionID = oSelectedItem.getKey();

			//Reset selected org units
			this._oViewModel.setProperty("/aSelectedOrgUnits", []);
			//reset the search parameters
			let oSearchField = this.byId("orgHierarchySearchField");
			if (oSearchField) {
				oSearchField.setValue("");
			}

			if (this._fnOnSolutionChanged && typeof(this._fnOnSolutionChanged) === "function") {
				this._fnOnSolutionChanged(this, this._sCurrentSolutionID);
			}

			this._bindLists();
		},

		onSelectionChange: function(oEvent) {
			let oTokenChange = oEvent.getParameters();

			if (oTokenChange.type === "removed") {
				let oOrgUnit = oTokenChange.token.getBindingContext("viewModel").getObject();
				if (oOrgUnit) {
					this._removeSelection(oOrgUnit);

					//Rebind tokens as MultiInput has a bug when removing tokens (duplicate Id error)
					let oTokenTemplate = sap.ui.xmlfragment("mis.features.orgUnits.SelectionToken", this);
					oEvent.getSource().bindAggregation("tokens", "viewModel>/aSelectedOrgUnits", oTokenTemplate);
				}
			}

			this._updateSelection();
		},

		_updateSelection: function() {
			this._updateSelectionInTreeDelayed();
			this._updateSelectionInFavorites();
		},

		_updateSelectionInTreeDelayed: function(bDeepSelection) {
			// Make sure we do a deep selection even if this is called again before doing so.
			this._bDeepSelection = this._bDeepSelection || bDeepSelection;

			clearTimeout(this._updateSelectionInTreeTimeout);
			/* eslint-disable sap-timeout-usage*/
			// Timeout so this does not happen on every scroll
			this._updateSelectionInTreeTimeout = setTimeout(this._updateSelectionInTree.bind(this), 100);
			/* eslint-enable sap-timeout-usage*/
		},

		_updateSelectionInTree: function() {
			const aSelectedOrgUnits = this._oViewModel.getProperty("/aSelectedOrgUnits");
			const oOrgHierarchyTree = this.byId("orgHierarchyTree");
			this._ignoreTreeSelectionEvent = true;
			oOrgHierarchyTree.clearSelection();
			this._ignoreTreeSelectionEvent = false;

			// Flat selection without expansion is done every time to avoid flickering
			const mSelectedOrgUnits = {};
			aSelectedOrgUnits.forEach(o => {
				mSelectedOrgUnits[o.OrgID] = true;
			});

			this.byId("orgHierarchyTree").getRows().forEach(oRow => {
				const oContext = oRow.getBindingContext("orgHierarchy");
				if (oContext) { // Only filled rows have a context
					const sOrgID = oContext.getProperty("OrgID");
					if (mSelectedOrgUnits[sOrgID]) {
						const iRowIndex = oRow.getIndex();
						this._ignoreTreeSelectionEvent = true;
						oOrgHierarchyTree.addSelectionInterval(iRowIndex, iRowIndex);
						this._ignoreTreeSelectionEvent = false;
					}
				}
			});


			if (this._bDeepSelection) {
				// Reset deep selection preference for the next time
				this._bDeepSelection = false;

				// In order to show a selection that is on a sub-level, we need to expand to that level.
				// In order to know which nodes to expand, we need the paths to the selected nodes.
				this._selectPaths(aSelectedOrgUnits.map(mSelectedOrgUnit => {
					const aPath = [];
					aPath.unshift(mSelectedOrgUnit.OrgID);
					while (mSelectedOrgUnit.parent) {
						aPath.unshift(mSelectedOrgUnit.parent.OrgID);
						mSelectedOrgUnit = mSelectedOrgUnit.parent;
					}
					return aPath;
				}));
			}
		},

		// Walk every step of the first path, if expansion happens, wait for rerender, repeat until last element of the path is reached, remove first path, continue with next path
		_selectPaths: async function(aPaths, iIteration) {
			if (!aPaths || aPaths.length === 0) {
				return;
			}

			if (iIteration > 50) {
				Log.error("[mis.features.orgUnits.OrgUnitSelector] Recursion Problem detected in _updateSelectionInTree()");
				return;
			}
			const oOrgHierarchyTree = this.byId("orgHierarchyTree");
			const aRows = oOrgHierarchyTree.getRows();

			const aFirstPath = aPaths[0];

			for (let i = 0; i < aFirstPath.length; i++) {
				const bEndofPath = i === aFirstPath.length - 1;
				const sOrgID = aFirstPath[i];

				for (let j = 0; j < aRows.length; j++) {
					const oRow = aRows[j];
					const oContext = oRow.getBindingContext("orgHierarchy");
					if (!oContext) {
						// Only filled rows have a context
						break;
					}

					const sRowOrgID = oContext.getProperty("OrgID");
					if (sRowOrgID === sOrgID) {
						// Found first path segment
						// Check if already expanded or leaf, else, expand and break out of both loops
						const iRowIndex = oRow.getIndex();


						this._ignoreTreeSelectionEvent = true;
						if (bEndofPath) {
							// It's the last part of the path, select
							oOrgHierarchyTree.addSelectionInterval(iRowIndex, iRowIndex);
						} else {
							// Expand the row
							oOrgHierarchyTree.expand(iRowIndex);
						}
						this._ignoreTreeSelectionEvent = false;
						await wait(50); // Table needs time to react to expansion request

						// Continue with the next path segment
						break;
					}
				}

				if (bEndofPath) {
					// Path traversed completely, can be removed
					aPaths.shift();
				}
			}

			if (aPaths.length > 0) {
				// Continue
				setTimeout(this._selectPaths.bind(this, aPaths, iIteration === undefined ? 1 : iIteration + 1), 0);
			}
		},

		_updateSelectionInFavorites: function() {
			let aSelectedOrgUnits = this._oViewModel.getProperty("/aSelectedOrgUnits");
			let oList = this.byId("favoritesList");
			let aItems = [];
			if (oList) {
				aItems = oList.getItems();
			}

			//Deselect all items
			aItems.forEach(function(oItem) {
				oList.setSelectedItem(oItem, false);
			});

			for (let i = 0; i < aSelectedOrgUnits.length; i++) {
				let oSelectedOrgUnit = aSelectedOrgUnits[i];

				for (let j = 0; j < aItems.length; j++) {
					let oItem = aItems[j];
					let oBindingContext = oItem.getBindingContext();
					if (oBindingContext && oBindingContext.getProperty("OrgID") === oSelectedOrgUnit.OrgID) {
						oList.setSelectedItem(oItem);
					}
				}
			}
		},

		onTreeToggleOpenState: function(oEvent) {
			if (this._ignoreTreeSelectionEvent) {
				return;
			}

			setTimeout(this._updateSelectionInTree.bind(this), 0);
		},

		onTreeSelectionChange: function(oEvent) {
			if (this._ignoreTreeSelectionEvent) {
				return;
			}

			let oTree = oEvent.getSource();
			let mParameters = oEvent.getParameters();
			if (!mParameters.rowContext) {
				return;
			}

			let oOrgUnit = mParameters.rowContext.getObject();
			let aSelectedIndices = oTree.getSelectedIndices();
			let bSelected = aSelectedIndices.indexOf(mParameters.rowIndex) > -1;

			this._selectionChangeHookExecuted(oOrgUnit).then(function() {
				if (bSelected) {
					this._addSelection(oOrgUnit);
				} else {
					if (this._bIsMultiSelect) {
						this._removeSelection(oOrgUnit);
					} else {
						//Don't remove selection when single select
						this._updateSelectionInTree();
					}
				}
			}.bind(this), this._updateSelectionInTree.bind(this));
		},

		onFavoritesSelectionChange: function(oEvent) {
			if (
				(oEvent.getId() === "selectionChange" && !this._bIsMultiSelect) ||
				(oEvent.getId() === "itemPress" && this._bIsMultiSelect)
			) {
				// Multiselect needs to listen for the selectionChange event...
				// Non-multiselect needs to listen for the itemPress event...
				return;
			}

			const oItem = oEvent.getParameter("listItem");
			const bSelected = oItem.getSelected();
			const oBindingContext = oItem.getBindingContext();
			if (!oBindingContext) {
				return;
			}
			const oOrgUnit = oBindingContext.getObject();
			this._selectionChangeHookExecuted(oOrgUnit).then(function() {
				if (bSelected) {
					this._addSelection(oOrgUnit);
				} else {
					this._removeSelection(oOrgUnit);
				}
			}.bind(this));
		},

		_addSelection: function(oSelectedOrgUnit, bFirstSelection) {
			bFirstSelection = bFirstSelection ? bFirstSelection : false;
			let aSelectedOrgUnits = this._oViewModel.getProperty("/aSelectedOrgUnits");

			let bIsNewSelection = true;
			for (let i = 0; i < aSelectedOrgUnits.length; i++) {
				if (oSelectedOrgUnit.OrgID === aSelectedOrgUnits[i].OrgID) {
					bIsNewSelection = false;
					break;
				}
			}

			if (bIsNewSelection) {
				if (this._bIsMultiSelect) {
					aSelectedOrgUnits.push(oSelectedOrgUnit);
				} else {
					aSelectedOrgUnits = [oSelectedOrgUnit];
				}
				this._oViewModel.setProperty("/aSelectedOrgUnits", aSelectedOrgUnits);

				if (!this._bIsMultiSelect && !bFirstSelection) {
					this._selectIfAuthorized();
				}
			}
		},

		_removeSelection: function(oDeselectedOrgUnit) {
			let aSelectedOrgUnits = this._oViewModel.getProperty("/aSelectedOrgUnits");
			for (let i = 0; i < aSelectedOrgUnits.length; i++) {
				if (oDeselectedOrgUnit.OrgID === aSelectedOrgUnits[i].OrgID) {
					aSelectedOrgUnits.splice(i, 1);
					this._oViewModel.setProperty("/aSelectedOrgUnits", aSelectedOrgUnits);
					break;
				}
			}
		},

		onFilterOrgHierarchy: function(oEvent) {
			let sFilterValue = oEvent.getParameters().newValue;
			let oOrgHierarchyTree = this.byId("orgHierarchyTree");

			let aFilters = [];
			aFilters.push(new Filter({
				filters: [
					new Filter("OrgName", FilterOperator.Contains, sFilterValue),
					new Filter("OrgNameShort", FilterOperator.Contains, sFilterValue)
				],
				and: false
			}));

			let bUseFlatList = sFilterValue.length > 0;
			this._bindOrgHierarchyTree(this._sCurrentSolutionID, this._sPeriodID, bUseFlatList);
			if (!bUseFlatList) {
				oOrgHierarchyTree.collapseAll();
				oOrgHierarchyTree.expandToLevel(1);
			}
			oOrgHierarchyTree.toggleStyleClass("misTreeNoTreeIcon", bUseFlatList);

			this._ignoreTreeSelectionEvent = true;
			oOrgHierarchyTree.getBinding("rows").filter(aFilters);
			this._ignoreTreeSelectionEvent = false;

			setTimeout(this._updateSelectionInTree.bind(this, true), 0);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Events
		// /////////////////////////////////////////////////////////////////////////////


		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////
		_formatterMISSolutionID: function(sSolutionID) {
			let sDescription = constants.MIS_SOLUTIONS_DESCRIPTIONS[sSolutionID];
			if (sDescription) {
				return sDescription;
			}
			return sSolutionID;
		}

	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	/* ********** The parameter "bStartWithFav" decides if the dialog either opens with the favorite view or
	 * ********** the org hierarchy view. This parameter is set within the "onShare" function of the TextObjectDetailController
	 */
	OrgUnitSelectorController.createController = function(oCallerView, sDensityStyleClass, sPeriodID, bStartWithFav,
		fnAfterDialogClose) {
		return sap.ui.view({
			viewName: "mis.features.orgUnits.OrgUnitSelector",
			type: ViewType.XML,
			async: true
		}).loaded().then(function(oView) {
			oView.addStyleClass(sDensityStyleClass);
			let oController = oView.getController();
			oView.setModel(oCallerView.getModel("i18n"), "i18n");

			oController._initializeDialog(oView, oCallerView, fnAfterDialogClose);
			oController.setStartWithFavorites(bStartWithFav);

			return oController;
		});
	};

	return OrgUnitSelectorController;
});