sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/models/ReadOnlyModel"
], function(JSONModel, Filter, FilterOperator, ReadOnlyModel) {
	"use strict";

	return ReadOnlyModel.extend("mis.common.models.OrgHierarchyModel", {

		_oModel: null,
		_currentPeriodID: null,
		_orgHierarchyLookups: [],
		_orgHierarchyTrees: [],

		constructor: function(oModel) {
			ReadOnlyModel.apply(this, arguments);
			this._oModel = oModel;
		},

		initData: function(sMISSolutionID, sPeriodID) {
			this.setCurrentPeriodID(sPeriodID);

			if (!this._orgHierarchyLookups[sMISSolutionID] && this._currentPeriodID) {
				let aFilters = [];
				aFilters.push(new Filter("MISSolutionID", FilterOperator.EQ, sMISSolutionID));
				aFilters.push(new Filter("PeriodID", FilterOperator.EQ, sPeriodID));

				this._oModel.read("/OrgUnitSet", {
					filters: aFilters,
					success: function(oData) {
						this._setOrgHierarchyData(sMISSolutionID, oData.results);
					}.bind(this)
				});
			}
		},

		_initSolutionData: function(sPath) {
			let sMISSolutionID = sPath.split("/")[1];
			if (sMISSolutionID) {
				if (sMISSolutionID === "flat") {
					sMISSolutionID = sPath.split("/")[2];
				}
				this.initData(sMISSolutionID, this._currentPeriodID);
			}
		},

		bindTree: function(sPath, oContext, aFilters, mParameters, aSorters) {
			let oBinding = JSONModel.prototype.bindTree.apply(this, arguments);
			this._initSolutionData(sPath);
			return oBinding;
		},

		bindList: function(sPath, oContext, aSorters, aFilters, mParameters) {
			let oBinding = JSONModel.prototype.bindList.apply(this, arguments);
			this._initSolutionData(sPath);
			return oBinding;
		},

		_onSolutionLoaded: {},
		whenSolutionLoaded: function(sMISSolutionID) {
			if (!this._onSolutionLoaded[sMISSolutionID]) {
				let mSolutionLoaded = {
					promise: null,
					resolve: null
				};
				mSolutionLoaded.promise = new Promise(function(fnResolve) {
					mSolutionLoaded.resolve = fnResolve;
				});

				this._onSolutionLoaded[sMISSolutionID] = mSolutionLoaded;
			}

			return this._onSolutionLoaded[sMISSolutionID].promise;
		},

		_setOrgHierarchyData: function(sMISSolutionID, aOrgHierarchyItems) {
			let aOrgHierarchyItemsCopy = [];
			for (let i = 0; i < aOrgHierarchyItems.length; ++i) {
				let oItemCopy = jQuery.extend(false, {}, aOrgHierarchyItems[i]);
				delete oItemCopy.children;
				delete oItemCopy.parent;
				aOrgHierarchyItemsCopy.push(oItemCopy);
			}

			let aLookupTable = this._calculateLookupTable(aOrgHierarchyItems);
			let aCalculatedTreeData = this._calculateTree(aLookupTable);

			this._orgHierarchyLookups[sMISSolutionID] = aLookupTable;
			this._orgHierarchyTrees[sMISSolutionID] = aCalculatedTreeData;
			if (!this._orgHierarchyTrees.flat) {
				this._orgHierarchyTrees.flat = [];
			}
			this._orgHierarchyTrees.flat[sMISSolutionID] = this._cleanFlatList(aOrgHierarchyItemsCopy);

			JSONModel.prototype.setData.apply(this, [this._orgHierarchyTrees]);

			this.whenSolutionLoaded(sMISSolutionID); // Create Promise if not created already
			this._onSolutionLoaded[sMISSolutionID].resolve(); // Resolve the promise;
		},

		_calculateLookupTable: function(aOrgHierarchyItems) {
			let aLookup = [];
			if (aOrgHierarchyItems) {
				aOrgHierarchyItems.forEach(function(oItem) {
					if (!aLookup[oItem.OrgID]) {
						aLookup[oItem.OrgID] = {};
					}
					aLookup[oItem.OrgID] = oItem;
					oItem.parent = null;
					oItem.children = [];
				});
			}
			return aLookup;
		},

		_calculateTree: function(aLookupTable) {
			let aHierarchy = {
				children: []
			};
			let aLookupKeys = Object.keys(aLookupTable);
			aLookupKeys.forEach(function(sLookupKey) {
				let oItem = aLookupTable[sLookupKey];
				if (oItem.OrgParentOrgID !== "" && aLookupTable[oItem.OrgParentOrgID]) {
					let oParent = aLookupTable[oItem.OrgParentOrgID];
					if (oParent) {
						oParent.children.push(oItem);
						oItem.parent = oParent;
						oParent.children.sort(function(a, b) {
							return a.SortOrder - b.SortOrder;
						});
					}
				} else {
					aHierarchy.children.push(oItem);
				}
			});
			return aHierarchy;
		},

		_cleanFlatList: function(aFlatList) {
			aFlatList.forEach(function(oListItem) {
				delete oListItem.__metadata;
			});
			return aFlatList;
		},

		setCurrentPeriodID: function(sPeriodID) {
			if (this._currentPeriodID !== sPeriodID) {
				this._currentPeriodID = sPeriodID;

				//Reset data when period changes
				this._orgHierarchyLookups = [];
				this._orgHierarchyTrees = [];
			}
		},

		getCurrentPeriodID: function() {
			return this._currentPeriodID;
		},

		getRootOrgUnit: function(sMISSolutionID) {
			return this._orgHierarchyTrees[sMISSolutionID].children[0];
		},

		/**
		 * Gets an org unit object based on its ID.
		 * 
		 * @param {string} sMISSolutionID The given solution ID.
		 * @param {string} sOrgUnitID The given org unit ID.
		 * @returns {Object} The org unit object.
		 */
		getOrgUnitByID: function(sMISSolutionID, sOrgUnitID) {
			if (!this._orgHierarchyLookups[sMISSolutionID]) {
				return null;
			}
			return this._orgHierarchyLookups[sMISSolutionID][sOrgUnitID];
		},

		/**
		 * Calculates the level (depth) of the org unit ID in the hierarchy.
		 * 
		 * @param {string} sMISSolutionID The given solution ID.
		 * @param {string} sOrgUnitID The given org unit ID.
		 * @returns {Number} The level (depth) of the given node.
		 */
		getLevel: function(sMISSolutionID, sOrgUnitID) {
			let oOrgUnit = this.getOrgUnitByID(sMISSolutionID, sOrgUnitID);
			let iLevel = 0;
			while (oOrgUnit.parent) {
				oOrgUnit = oOrgUnit.parent;
				++iLevel;
			}
			return iLevel;
		},

		/**
		 * Calculates the full path of the given org unit in the hierarchy.
		 * 
		 * @param {string} sMISSolutionID The given solution ID.
		 * @param {string} sOrgUnitID The given org unit ID.
		 * @param {string} [sSeparator=" / "] Separator between org units
		 * @returns {string} The full path of the given org unit.
		 */
		getFullPath: function(sMISSolutionID, sOrgUnitID, sSeparator) {
			if (!sOrgUnitID) {
				return "";
			}

			let oOrgUnit = this.getOrgUnitByID(sMISSolutionID, sOrgUnitID);
			if (!oOrgUnit) {
				return "";
			}

			let sSeparatorString = sSeparator || " / ";

			let aOrgUnits = [oOrgUnit.OrgName];
			while (oOrgUnit.parent) {
				oOrgUnit = oOrgUnit.parent;
				aOrgUnits.push(oOrgUnit.OrgName);
			}

			return aOrgUnits.reverse().join(sSeparatorString);
		}

	});

});