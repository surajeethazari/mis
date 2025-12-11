sap.ui.define([
	"./library", "sap/ui/core/Control", "sap/ui/comp/filterbar/FilterBar"
], function(
	library, Control, FilterBar
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/**
	 * Resolves when all given promises have completed (either resolved or rejected).
	 *
	 * @param {Promise[]} aPromises - Promises to wait for
	 * @returns {Promise} A promise that resolves after all given promises have completed
	 */
	function fnPromiseEvery(aPromises) {
		return Promise.all(aPromises.map(function(pPromise) {
			return pPromise.then(function() {}, function() {});
		}));
	}

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let MisFilterBar = Control.extend("mis.common.controls.FilterBar", {

		metadata: {
			properties: {
				header: {
					type: "string",
					defaultValue: null
				},
				filterBarExpanded: {
					type: "boolean",
					defaultValue: true
				}
			},
			aggregations: {
				items: {
					type: "mis.common.controls.FilterItem",
					multiple: true
				},
				filterBar: {
					type: "sap.ui.comp.filterbar.FilterBar",
					multiple: false
				}
			},
			defaultAggregation: "items",
			events: {
				reset: {},
				search: {}
			}
		},


		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.write(">");
				oRm.renderControl(oControl._getFilterBar());
				oRm.write("</div>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	MisFilterBar.prototype.init = function(oItem) {
		this._mType2Item = {};

		this.setAggregation("filterBar", new FilterBar({
			showRestoreButton: false,
			showClearButton: false,
			showFilterConfiguration: false
		}));
	};

	MisFilterBar.prototype.onAfterRendering = function(oItem) {
		// Hack to allow to trigger search by pressing Enter key
		this.getDomRef().addEventListener("keyup", function(oEvent) {
			if (oEvent.key === "Enter") {
				let oGoButton = sap.ui.getCore().byId(this.getFilterBar().getId() + "-btnGo");
				if (oGoButton && oGoButton.ontap) {
					oGoButton.ontap(new jQuery.Event("simulated"));
				}
			}
		}.bind(this));
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	MisFilterBar.prototype.setHeader = function(vHeader) {
		// Make sure changes (through databinding for example) are delegated
		this.getFilterBar().setHeader(vHeader);
		this.setProperty("header", vHeader);
	};

	MisFilterBar.prototype.setFilterBarExpanded = function(bExpanded) {
		// Make sure changes (through databinding for example) are delegated
		this.getFilterBar().setFilterBarExpanded(bExpanded);
		this.setProperty("filterBarExpanded", bExpanded);
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	MisFilterBar.prototype.getItem = function(sType) {
		return this._mType2Item[sType];
	};

	MisFilterBar.prototype.getItemControl = function(sType) {
		return this._mType2Item[sType] ? this._mType2Item[sType].getControl() : null;
	};

	MisFilterBar.prototype.addItem = function(oItem) {
		this._getFilterBar().addFilterItem(oItem.getFilterBarItem());
		this._mType2Item[oItem.getType()] = oItem;
		return this.addAggregation("items", oItem, true);
	};

	MisFilterBar.prototype.removeItem = function(oItem) {
		this._getFilterBar().removeFilterItem(oItem.getFilterBarItem());
		delete this._mType2Item[oItem.getType()];
		return this.removeAggregation("items", oItem, true);
	};

	MisFilterBar.prototype.insertItem = function(oItem, iIndex) {
		this._getFilterBar().insertFilterItem(oItem.getFilterBarItem(), iIndex);
		this._mType2Item[oItem.getType()] = oItem;
		return this.insertAggregation("items", oItem, iIndex, true);
	};


	MisFilterBar.prototype.removeAllItems = function() {
		this._getFilterBar().removeAllFilterItems();
		this._mType2Item = {};
		return this.removeAllAggregation("items", true);
	};


	MisFilterBar.prototype.destroyItems = function() {
		this._getFilterBar().destroyFilterItems();
		this._mType2Item = {};
		return this.destroyAggregation("items", true);
	};

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	MisFilterBar.prototype.whenStateSettled = function() {
		return this._pStateSettled;
	};

	/**
	 * Fills the FilterBar from the given state. If the second argument is set to true, the previous state of the
	 * Filterbar will not be cleared and the given state will overwrite/add to the current FilterBar state.
	 *
	 * @param {map} mState - The state to be set. @see mis.common.table.TableLinkUtil
	 * @param {boolean} bAdd - If set to true, the FilterBar state is not cleared before setting the new one
	 */
	MisFilterBar.prototype.setState = function(mState, bAdd) {
		// Externally resolvable Promise. Will be resolved after setState is done including asynchronous value retrieval
		this._pStateSettled = new Promise(function(fnResolve) {
			this._fnSettleState = fnResolve;
		}.bind(this));

		if (!mState) {
			this._fnSettleState();
			return;
		}

		let oBar = this._getFilterBar();
		oBar.setBusyIndicatorDelay(0);
		oBar.setBusy(true);

		setTimeout(this._setState.bind(this, mState, bAdd), 0);
	};

	MisFilterBar.prototype._setState = function(mState, bAdd) {
		let oBar = this._getFilterBar();

		let oItems = this.getItems();
		let mFilters = {};


		oItems.forEach(function(oItem) {
			let sFilterProperty = oItem.getFilterProperty();
			if (sFilterProperty) {
				sFilterProperty.split(",").forEach(function(sProperty) {
					if (!mFilters[sProperty]) {
						mFilters[sProperty] = [];
					}
					mFilters[sProperty].push(oItem);
				});
			}

			// Start fresh
			if (!bAdd) {
				oItem.clear();
			}
		});

		let aAllFilled = [];
		let aAllFilters = (mState.controlFilters || []).concat(mState.filters || []);

		let fnFill = function(bAnd, mFilter) {
			if (mFilter._bMultiFilter) {
				mFilter.aFilters.forEach(fnFill.bind(this, mFilter.bAnd));
			}
			if (mFilters[mFilter.sPath]) {
				mFilter._misParentAndFilter = bAnd;
				mFilters[mFilter.sPath].forEach(function(oItem) {
					aAllFilled.push(oItem.fill(mFilter, aAllFilters));
				});
			}
		};
		aAllFilters.forEach(fnFill.bind(this, false));


		fnPromiseEvery(aAllFilled).then(function() {
			oBar.setBusy(false);
			this._fnSettleState(mState);
		}.bind(this));
	};


	MisFilterBar.prototype.getFilterValue = function(sPropertyName) {
		// Performance can be improved using a map with FilterProperty as keys...
		let aItems = this.getItems();
		for (let i = 0; i < aItems.length; ++i) {
			let iPos = aItems[i].getFilterProperties().indexOf(sPropertyName);
			if (iPos > -1 && aItems[i].getFilters()[iPos]) {
				return aItems[i].getFilters()[iPos].oValue1;
			}
		}

		return null;
	};

	MisFilterBar.prototype.isFilteredBy = function(sPropertyName) {
		// Performance can be improved using a map with FilterProperty as keys...
		let aFilterProperties = [];

		this.getFilters().forEach(function(oFilter) {
			aFilterProperties.push(oFilter.sPath);
		});

		return aFilterProperties.indexOf(sPropertyName) > -1;
	};


	MisFilterBar.prototype.getFilters = function() {
		let aFilters = [];

		this.getItems().forEach(function(oItem) {
			let aItemFilters = oItem.getFilters();
			if (aItemFilters.length > 0) {
				aFilters.push.apply(aFilters, oItem.getFilters());
			}
		});

		return aFilters;
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	MisFilterBar.prototype.attachReset = function() {
		let oBar = this._getFilterBar();
		return oBar.attachReset.apply(oBar, arguments);
	};

	MisFilterBar.prototype.detachReset = function() {
		let oBar = this._getFilterBar();
		return oBar.detachReset.apply(oBar, arguments);
	};

	MisFilterBar.prototype.attachSearch = function() {
		let oBar = this._getFilterBar();
		return oBar.attachSearch.apply(oBar, arguments);
	};

	MisFilterBar.prototype.detachSearch = function() {
		let oBar = this._getFilterBar();
		return oBar.detachSearch.apply(oBar, arguments);
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	MisFilterBar.prototype._getFilterBar = function(oItem) {
		return this.getAggregation("filterBar");
	};

	return MisFilterBar;

});