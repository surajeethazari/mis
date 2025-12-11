sap.ui.define(["sap/ui/core/Control", "sap/m/List", "sap/m/StandardListItem", "sap/m/ListType", "sap/m/ListSeparators",
		"sap/m/ListMode", "./OrgHierarchyItem", "./library"
	],
	function(Control, List, StandardListItem, ListType, ListSeparators, ListMode, OrgHierarchyItem, library) {
		"use strict";

		let OrgHierarchy = Control.extend("mis.common.controls.OrgHierarchy", {

			_oListBinding: null,
			_sCurrentSolutionID: "",
			_sSelectedOrgUnitID: "",
			_aSearchResults: [],
			_aBreadcrumbs: [],
			_aSubtree: [],
			_aSiblings: [],
			_bIsCollapsed: false,

			metadata: {
				library: "mis.common.controls",
				properties: {
					"searchQuery": {
						type: "string",
						defaultValue: ""
					},
					"showSeparators": {
						type: "sap.m.ListSeparators",
						group: "Appearance",
						defaultValue: ListSeparators.All
					},
					/**
					 * Defines the mode of the control (e.g. <code>None</code>, <code>SingleSelect</code>, <code>MultiSelect</code>, <code>Delete</code>).
					 */
					"mode": {
						type: "sap.m.ListMode",
						group: "Behavior",
						defaultValue: ListMode.None
					},
					"collapseParent": {
						type: "boolean",
						defaultValue: false
					}
				},
				aggregations: {
					"_list": {
						type: "sap.m.List",
						multiple: false,
						visibility: "hidden"
					}
				},
				events: {
					"orgUnitSelected": {
						parameters: {
							selectedOrgUnit: {
								type: "Object"
							}
						}
					}
				}
			},

			renderer: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.writeStyles();
				oRm.writeClasses();
				oRm.write(">");
				oRm.renderControl(oControl.getAggregation("_list"));
				oRm.write("</div>");
			}

		});

		/**
		 * Initializes the OrgHierarchy control.
		 */
		OrgHierarchy.prototype.init = function() {
			let oList = new List();

			// Ugly hack:
			// We cannot identify the target in the press-event of the item as UI5 loses the original event when firing
			// its own press-event. Thus we must use this trick to make sure the next press event after we identified a
			// click on the item-icon will be skipped.
			// If we want to do this the right way, we would have to re-build the Org-Hirarchy control with its own list
			// management...
			oList.addDelegate({
				onclick: function(oEvent) {
					if (oEvent.target.className.indexOf("sapUiIcon") > -1) {
						// CLick on the icon, do not fire the selectedOrgUnit
						this.skipFireOrgUnitSelected = true;
					}
				}.bind(this)
			});

			//Workaround to handle also selection changes via press event of item
			oList.attachSelectionChange(function(oData) {
				let oListItem = oData.getParameter("listItem");
				oListItem.firePress();
			});

			oList.addStyleClass("orgHierarchy");
			this.setAggregation("_list", oList);
		};

		/**
		 * Returns if the given org unit is the root node.
		 *
		 * @param {Object} oOrgUnit The given org unit.
		 * @returns {boolean} Whether the org unit is root or not.
		 */
		OrgHierarchy.prototype._isRoot = function(oOrgUnit) {
			return !oOrgUnit.parent;
		};

		/**
		 * Returns if a org id is a direct child of another org id.
		 *
		 * @param {string} sOrgID The given org id.
		 * @param {string} sParentOrgID The given parent org id.
		 * @returns {boolean} Whether sOrgID is a direct child of sParentOrgID.
		 */
		OrgHierarchy.prototype._isChild = function(sOrgID, sParentOrgID) {
			let oOrgUnit = this._getModel().getOrgUnitByID(this._sCurrentSolutionID, sOrgID);
			if (oOrgUnit && oOrgUnit.parent) {
				return oOrgUnit.parent.OrgID === sParentOrgID;
			}
			return false;
		};

		/**
		 * Returns if a org id exists within the breadcrumbs.
		 *
		 * @param {string} sOrgID - The given org id.
		 * @returns {boolean} Whether sOrgID exists within the breadcrumbs.
		 */
		OrgHierarchy.prototype._inBreadcrumb = function(sOrgID) {
			for (let i = 0; i < this._aBreadcrumbs.length; i++) {
				if (this._aBreadcrumbs[i].OrgID === sOrgID) {
					return true;
				}
			}
			return false;
		};

		/**
		 * Returns if an org unit has children.
		 *
		 * @param {Object} oOrgUnit - The given org unit.
		 * @returns {boolean} Whether oOrgUnit has children or not.
		 */
		OrgHierarchy.prototype._hasChildren = function(oOrgUnit) {
			return oOrgUnit.children && oOrgUnit.children.length > 0;
		};

		/**
		 * Searches all nodes which names match to a specific search query (case-insensitive).
		 *
		 * @param {Object[]} aTree The (sub-)tree to search in.
		 * @param {string} sSearchQuery The search query.
		 * @param {Object[]} aResults The results list.
		 * @returns {Object[]} The results list.
		 */
		OrgHierarchy.prototype._search = function(aTree, sSearchQuery, aResults) {
			if (!aTree || !sSearchQuery) {
				return aResults;
			}
			aTree.forEach(function(oOrgUnit) {
				if (oOrgUnit.OrgName.toLowerCase().indexOf(sSearchQuery.toLowerCase()) !== -1) {
					aResults.push(oOrgUnit);
				} else if (oOrgUnit.OrgNameShort && oOrgUnit.OrgNameShort.toLowerCase().indexOf(sSearchQuery
						.toLowerCase()) !== -1) {
					aResults.push(oOrgUnit);
				}
				if (oOrgUnit.children.length > 0) {
					aResults.concat(this._search(oOrgUnit.children, sSearchQuery, aResults));
				}
			}.bind(this));
			return aResults;
		};

		/**
		 * Calculates the breadcrumbs of a given org unit.
		 *
		 * @param {Object} oOrgUnit The given org unit.
		 * @returns {Object[]} The calculated breadcrumbs.
		 */
		OrgHierarchy.prototype._getBreadcrumbs = function(oOrgUnit) {
			let result = [];
			if (oOrgUnit) {
				let oCurrentOrgUnit = (oOrgUnit.children.length > 0) ? oOrgUnit : oOrgUnit.parent;

				if (oCurrentOrgUnit && oCurrentOrgUnit.parent) {
					while (oCurrentOrgUnit.parent) {
						result.unshift(oCurrentOrgUnit.parent);
						oCurrentOrgUnit = oCurrentOrgUnit.parent;
					}
				}
			}
			return result;
		};

		/**
		 * Calculates the subtree of a given org unit.
		 *
		 * @param {Object} oOrgUnit The given org unit.
		 * @returns {Object[]} The calculated subtree.
		 */
		OrgHierarchy.prototype._getSubtree = function(oOrgUnit) {
			let result = [];
			if (oOrgUnit) {
				let oCurrentOrgUnit = (oOrgUnit.children.length > 0) ? oOrgUnit : oOrgUnit.parent;

				if (oCurrentOrgUnit) {
					result = this._bIsCollapsed ? [] : oCurrentOrgUnit.children.slice();
					result.unshift(oCurrentOrgUnit);
				}
			}
			return result;
		};

		/**
		 * Calculates the parent siblings of a given org unit.
		 *
		 * @param {Object} oOrgUnit The given org unit.
		 * @returns {Object[]} The calculated parent siblings.
		 */
		OrgHierarchy.prototype._getSiblings = function(oOrgUnit) {
			let result = [];
			if (oOrgUnit) {
				let oCurrentOrgUnit = (oOrgUnit.children.length > 0) ? oOrgUnit : oOrgUnit.parent;

				if (oCurrentOrgUnit && oCurrentOrgUnit.parent) {
					let oParent = oCurrentOrgUnit.parent;
					oParent.children.forEach(function(oChildOrgUnit) {
						if (oChildOrgUnit.OrgID !== oCurrentOrgUnit.OrgID) {
							result.push(oChildOrgUnit);
						}
					});
				}
			}
			return result;
		};

		/**
		 * Calculates all items (breadcrumbs, subtree, siblings and search result).
		 *
		 * @param {string} sSearchQuery The search query.
		 */
		OrgHierarchy.prototype._calculateItems = function(sSearchQuery) {
			if (sSearchQuery) {
				this._aSearchResults = [];
				this._search([this._getModel().getRootOrgUnit(this._sCurrentSolutionID)], sSearchQuery, this._aSearchResults);
				this._aBreadcrumbs = [];
				this._aSubtree = [];
				this._aSiblings = [];
			} else {
				let oSelectedOrgUnit = this._getModel().getOrgUnitByID(this._sCurrentSolutionID, this._sSelectedOrgUnitID);
				if (!oSelectedOrgUnit) {
					//can happen if the selected orgunit is no longer part of the org Tree
					try {
						//sometimes this is called before the orgtree was loaded so we abort in this case
						oSelectedOrgUnit = this._getModel().getRootOrgUnit(this._sCurrentSolutionID);
					} catch (e) {
						return;
					}

					this._sSelectedOrgUnitID = oSelectedOrgUnit.OrgID;
				}
				this._aSearchResults = [];
				this._aBreadcrumbs = this._getBreadcrumbs(oSelectedOrgUnit);
				this._aSubtree = this._getSubtree(oSelectedOrgUnit);
				this._aSiblings = this._getSiblings(oSelectedOrgUnit);
			}
		};

		/**
		 * Refreshes and rerenders the shown list.
		 */
		OrgHierarchy.prototype._refreshList = function() {
			let oSelectedOrgUnit = this._getModel().getOrgUnitByID(this._sCurrentSolutionID, this._sSelectedOrgUnitID);
			if (!oSelectedOrgUnit) {
				return;
			}
			let oList = this.getAggregation("_list");
			oList.removeAllItems();
			oList.setMode(this.getMode());
			this._aSearchResults.forEach(function(oSearchResult) {
				let oItem = this._createListItem(oSearchResult, null, 0);
				let iLevel = this._getModel().getLevel(this._sCurrentSolutionID, oSearchResult.OrgID);
				oItem.setTitle(Array(iLevel + 1).join(".") + " " + oItem.getTitle());
				oList.addItem(oItem);
			}.bind(this));
			this._aBreadcrumbs.forEach(function(oBreadcrumb) {
				let oItem = this._createListItem(oBreadcrumb, "sap-icon://slim-arrow-left", 0);
				oItem.addStyleClass("orgHierarchy-Breadcrumb");
				oList.addItem(oItem);
			}.bind(this));
			this._aSubtree.forEach(function(oOrgUnit, iIndex) {
				let sIcon = (oOrgUnit.children.length !== 0) ? "sap-icon://slim-arrow-right" : null;
				if (iIndex === 0 && oOrgUnit.children.length !== 0 && !this._bIsCollapsed) {
					sIcon = "sap-icon://slim-arrow-down";
				}

				let iLevel = (iIndex === 0) ? 1 : 2;

				let bIsRoot = this._isRoot(oSelectedOrgUnit);
				iLevel = bIsRoot ? iLevel - 1 : iLevel;

				let bParentIsRoot = oSelectedOrgUnit.parent && this._isRoot(oSelectedOrgUnit.parent);
				iLevel = bParentIsRoot && !this._hasChildren(oSelectedOrgUnit) ? iLevel - 1 : iLevel;

				let oItem = this._createListItem(oOrgUnit, sIcon, iLevel);
				if (oOrgUnit.OrgID === oSelectedOrgUnit.OrgID) {
					oItem.addStyleClass("orgHierarchy-Selected");
					oItem.addStyleClass("sapMLIBSelected"); //Use selection style of list
					oItem.setSelected(true);
				}
				oList.addItem(oItem);
			}.bind(this));
			this._aSiblings.forEach(function(oSibling) {
				let sIcon = oSibling.children.length !== 0 ? "sap-icon://slim-arrow-right" : null;
				let oItem = this._createListItem(oSibling, sIcon, 1);
				oList.addItem(oItem);
			}.bind(this));
		};

		/**
		 * Creates a list item for the shown list.
		 *
		 * @param {Object} oOrgUnit The org unit for that the list item should be created.
		 * @param {string} sIcon The icon that should be used.
		 * @param {Number} iLevel The level of the node in the current context.
		 * @returns {sap.m.StandardListItem} The created ListItem
		 */
		OrgHierarchy.prototype._createListItem = function(oOrgUnit, sIcon, iLevel) {
			let oItem = new StandardListItem({
				title: oOrgUnit.OrgName,
				type: ListType.Active
			});
			oItem.attachPress(function() {
				let sCurrentOrgID = this._sSelectedOrgUnitID;
				this._sSelectedOrgUnitID = oOrgUnit.OrgID;

				// Ugly workaround. See init-method for details
				if (!this.skipFireOrgUnitSelected) {
					this.fireOrgUnitSelected({
						selectedOrgUnit: this._getModel().getOrgUnitByID(this._sCurrentSolutionID, this
							._sSelectedOrgUnitID)
					});

				} else {
					//user clicked on the arrow
					//only toggle the expanded state when the user clicked on the arrow next to an already selected orgUnit
					let bToggleExpand = sCurrentOrgID === this._sSelectedOrgUnitID;
					this.setSelection(this._sCurrentSolutionID, this._sSelectedOrgUnitID, bToggleExpand);
					this.skipFireOrgUnitSelected = false;
				}
			}.bind(this));
			oItem.addStyleClass("orgHierarchy-L" + iLevel);
			if (sIcon) {
				oItem.setIcon(sIcon);
			}
			oItem.setTooltip(this._getModel().getFullPath(this._sCurrentSolutionID, oOrgUnit.OrgID, "/"));
			return oItem;
		};

		OrgHierarchy.prototype._getModel = function() {
			return this.getModel("orgHierarchy");
		};

		/**
		 * Overriden setter for the search query property to trigger a recalculation of the list.
		 *
		 * @param {string} sSearchQuery The new search query to set.
		 */
		OrgHierarchy.prototype.setSearchQuery = function(sSearchQuery) {
			this.setProperty("searchQuery", sSearchQuery, true /*no re-rendering needed?*/ );
			if (this._getModel()) {
				this._calculateItems(sSearchQuery);
				this._refreshList();
			}
		};

		/**
		 * Trigger a recalculation of the list with the possibility to disable expanded state toggling.
		 *
		 * @param {string} sMISSolutionID The solution ID to set.
		 * @param {string} sSelectedOrgUnitID The new selected org unit ID to set.
		 * @param {boolean} bToggleExpand Whether the expanded state should be toggled or not.
		 */
		OrgHierarchy.prototype.setSelection = function(sMISSolutionID, sSelectedOrgUnitID, bToggleExpand) {
			bToggleExpand = bToggleExpand !== undefined ? bToggleExpand : true;

			if (this._bIsCollapsed) {
				//when we are collapsed we always want the onExit
				//click of the user to expand.
				bToggleExpand = true;
			}

			let bCollapseParent = this.getCollapseParent();

			this._sCurrentSolutionID = sMISSolutionID;

			let sOldSelectedOrgUnitId = this._sSelectedOrgUnitID;
			this._sSelectedOrgUnitID = sSelectedOrgUnitID;

			if (!this._sSelectedOrgUnitID) {
				//Root is default selected org unit
				this._sSelectedOrgUnitID = this._getModel().getRootOrgUnit(this._sCurrentSolutionID).OrgID;
			}

			let oSelectedOrgUnit = this._getModel().getOrgUnitByID(this._sCurrentSolutionID, this._sSelectedOrgUnitID);
			if (bCollapseParent && this._isChild(sOldSelectedOrgUnitId, this._sSelectedOrgUnitID) && !this._inBreadcrumb(this
					._sSelectedOrgUnitID)) {
				this._bIsCollapsed = true;
			} else if (bToggleExpand && sOldSelectedOrgUnitId === this._sSelectedOrgUnitID && this._hasChildren(oSelectedOrgUnit)) {
				this._bIsCollapsed = !this._bIsCollapsed;
			} else if (bToggleExpand) {
				this._bIsCollapsed = false;
			}

			this._oListBinding = this._getModel().bindList("/" + sMISSolutionID);
			this._oListBinding.attachChange(this._onBindingChanged.bind(this));

			this._calculateItems();
			this._refreshList();
		};

		OrgHierarchy.prototype._onBindingChanged = function() {
			this._calculateItems();
			this._refreshList();
		};

		/**
		 * Overriden setter that defines which list item separator style will be used.
		 *
		 * @param {sap.m.ListSeparators} oShowSeparators - The list item separator style.
		 */
		OrgHierarchy.prototype.setShowSeparators = function(oShowSeparators) {
			let oList = this.getAggregation("_list");
			oList.setShowSeparators(oShowSeparators);
		};

		return OrgHierarchy;

	});