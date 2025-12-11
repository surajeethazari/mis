sap.ui.define([
	"./library",
	"sap/m/ViewSettingsDialog",
	"sap/m/ViewSettingsFilterItem",
	"sap/ui/model/Filter",
	"sap/ui/model/Sorter",
	"sap/ui/model/FilterOperator",
	"sap/base/Log",
	"mis/common/models/MISServiceHelper", // TODO: Remove dependency to mis/common
	"mis/common/util/MISDevice" // TODO: Remove dependency to mis/common
], function(
	library,
	ViewSettingsDialog, ViewSettingsFilterItem,
	Filter, Sorter, FilterOperator, Log,
	MISServiceHelper,
	MISDevice
) {
	"use strict";

	// TODO: Rename or rework the "mobileVisibleCheck" concept

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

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

	function fnGetItemKey(sKey) {
		let sItemKey = sKey;
		let iSepPos = sKey.indexOf("|");
		if (iSepPos > -1) {
			sItemKey = sKey.substr(0, iSepPos);
		}
		return sItemKey;
	}

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	var TableSettingsDialog = ViewSettingsDialog.extend("mis.common.controls.TableSettingsDialog", {
		metadata: {

			events: {
				selectionChanged: {} // Fired when filters or sorters change
			},

			renderer: "sap.m.ViewSettingsDialogRenderer"
		}
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	TableSettingsDialog.prototype.init = function() {
		ViewSettingsDialog.prototype.init.apply(this, arguments);
		this.addStyleClass(MISDevice.getContentDensityClass());

		// TODO: Class "misQuickEditTableViewSettings"

		this.attachConfirm(this.onConfirm.bind(this));
		this.attachResetFilters(this.onReset.bind(this));

		// TODO: Check if this workaround is still necessary
		this.attachFilterDetailPageOpened(function(oEvent) {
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
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	TableSettingsDialog.prototype.addSortItem = function(oItem) {
		if (oItem.data("mobileVisibleCheck") && MISDevice.isMobile()) {
			oItem.destroy();
			return this;
		}

		return ViewSettingsDialog.prototype.addSortItem.apply(this, arguments);
	};

	TableSettingsDialog.prototype.addFilterItem = function(oItem) {
		if (oItem.data("mobileVisibleCheck") && MISDevice.isMobile()) {
			oItem.destroy();
			return this;
		}

		if (oItem instanceof sap.m.ViewSettingsCustomItem) {
			let oCustomControl = oItem.getCustomControl();

			if (oCustomControl.attachChange && !oCustomControl.hasListeners("change")) {
				oCustomControl.attachChange(this._onCustomFilterChange.bind(this));
			}

			if (oCustomControl.attachTokenChange && !oCustomControl.hasListeners("tokenChange")) {
				oCustomControl.attachTokenChange(this._onCustomFilterChange.bind(this));
			}

		}


		return ViewSettingsDialog.prototype.addFilterItem.apply(this, arguments);
	};


	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	TableSettingsDialog.prototype.open = function(aFilter, aControlFilter, aSorter, oGrouper) {
		if (oGrouper) {
			const sGroupKey = oGrouper.sPath;
			this.getGroupItems().forEach(function(oGroupItem) {
				if (oGroupItem.getKey() === sGroupKey) {
					oGroupItem.setSelected(true);
					this.setSelectedGroupItem(oGroupItem);
				}
			});
		}

		this.setState({
			filters: aFilter,
			controlFilters: aControlFilter,
			sorters: aSorter
		});

		ViewSettingsDialog.prototype.open.apply(this, []);
	};

	TableSettingsDialog.prototype.setState = function(mState) {
		// Fill ViewSettingsDialog only after its bound aggregations have been loaded
		new Promise(function(fnResolve) {
			setTimeout(fnResolve, 0);
		}).then(function() {
			let pAllLoaded = Promise.resolve();
			this.getFilterItems().forEach(function(oItem) {
				if (oItem instanceof ViewSettingsFilterItem) {
					pAllLoaded = pAllLoaded.then(fnWaitForListBinding("items", oItem));
				}
			});
			return pAllLoaded;
		}.bind(this)).then(this._setState.bind(this, mState));
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////


	TableSettingsDialog.prototype.onConfirm = function(oEvent) {
		// Can't use const here because that doesn't work in IE
		// Kinda strange behaviouur
		let aFilters = [];
		let aSorters = [];
		let oGrouper = null;


		// Filter
		let aEnabledItems = oEvent.getParameter("filterItems");

		//map of arrays that get combined into filters using OR
		let mCombinedOrFilters = {};

		for (let i = 0; i < aEnabledItems.length; i++) {
			this._createFilter(aEnabledItems[i], aFilters, mCombinedOrFilters);
		}

		for (let sPropKey in mCombinedOrFilters) {
			if (mCombinedOrFilters.hasOwnProperty(sPropKey)) {
				let oOrFilter = new Filter({
					filters: mCombinedOrFilters[sPropKey],
					and: false
				});
				aFilters.push(oOrFilter);
			}
		}

		// Sorter
		const oSortItem = oEvent.getParameter("sortItem");
		if (oSortItem) {
			aSorters.push(new Sorter(oSortItem.getKey(), !!oEvent.getParameter("sortDescending")));
		}

		// Grouping
		const oGroupItem = oEvent.getParameter("groupItem");
		if (oGroupItem) {
			oGrouper = new Sorter(oGroupItem.getKey(), !!oEvent.getParameter("groupDescending"));
		}

		this.fireEvent("selectionChanged", {
			filters: aFilters,
			sorters: aSorters,
			grouper: oGrouper,
			filterString: oEvent.getParameter("filterString")
		});


	};

	TableSettingsDialog.prototype.onReset = function(oEvent) {
		oEvent.getSource().getFilterItems().forEach(this._resetDialogFilter.bind(this));
	};



	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	TableSettingsDialog.prototype._onCustomFilterChange = function(oEvent) {
		let oSource = oEvent.getSource();
		this.getFilterItems().forEach(this._modifyFilterItems.bind(this, oSource));
	};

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
	TableSettingsDialog.prototype._modifyFilterItems = function(oControl, oFilterItem) {
		// CustomData "filterOverride" can be used to prevent the control from setting the filterValue automatically
		if (
			oFilterItem instanceof sap.m.ViewSettingsCustomItem &&
			oFilterItem.getCustomControl() === oControl &&
			!oControl.data("filterOverride")
		) {
			oFilterItem.setSelected(true);
			oFilterItem.setFilterCount(1);

			if (oControl instanceof sap.m.DateRangeSelection) {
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
			} else if (oControl instanceof sap.m.DatePicker) {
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
			} else if (oControl.getFilterOperator && oControl.getFilterValues && oControl.getFilterAnd) {
				let iValues = oControl.getFilterValues().length;

				oFilterItem.setFilterCount(iValues);
				oFilterItem.setSelected(iValues > 0);
			}

		}
	};


	TableSettingsDialog.prototype._createFilter = function(oSettingsItem, aFilters, mCombinedOrFilters) {
		let sProperty, sOperator;

		sProperty = oSettingsItem.getKey();

		if (oSettingsItem instanceof sap.m.ViewSettingsCustomItem) {
			let oControl = oSettingsItem.getCustomControl();

			sOperator = oControl.data("filterOperator") || FilterOperator.EQ;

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

			} else if (oControl.getFilterOperator && oControl.getFilterValues && oControl.getFilterAnd) {
				// Special case for Controls implementing getFilterOperator and getFilterValues
				sOperator = oControl.getFilterOperator();

				let aControlFilters = oControl.getFilterValues().map(function(aSingleFilterValues) {
					return new Filter(sProperty, sOperator, aSingleFilterValues[0], aSingleFilterValues[1]);
				});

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
			let aValues = sProperty.split("|");
			sOperator = oSettingsItem.data("filterOperator") || FilterOperator.EQ;

			let newFilter = new Filter(aValues[0], sOperator, aValues[1]);

			//check if orfilter should be used
			let sOrGroup = oSettingsItem.data().OrGroup;
			if (sOrGroup) {
				//get or create the org group filter array
				if (mCombinedOrFilters[sOrGroup] === undefined) {
					mCombinedOrFilters[sOrGroup] = [];
				}
				mCombinedOrFilters[sOrGroup].push(newFilter);
			} else {
				//normal single filter
				aFilters.push(newFilter);
			}
		} else {
			let sKey = oSettingsItem.getKey ? oSettingsItem.getKey() : oSettingsItem.getId();
			Log.error("Unknown ViewSettingsItem. Filtering will not work for: " + sKey);
		}
	};

	TableSettingsDialog.prototype._resetDialogFilter = function(oItem) {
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
			} else if (oControl.setFilterOperator && oControl.setFilterValues && oControl.setFilterAnd) {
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
	};





	TableSettingsDialog.prototype._setState = function(mState) {
		let aItems, i;

		let fnFillItem = function(oItem, mFilter, sValue) {
			this._setItemState(oItem, {
				key: mFilter.oValue1,
				text: sValue,
				filter: mFilter
			});
		};

		this.getFilterItems().forEach(this._resetDialogFilter.bind(this));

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
		aItems = this.getFilterItems();
		for (i = 0; i < aItems.length; i++) {
			let oItem = aItems[i];

			//split keys if there are multiple separated by @ (see notifications filter)
			//loop over each key to fill the filteritem
			let sFilterItemKey = oItem.getKey();
			let aFilterItemKeys = sFilterItemKey.split("@");

			for (let j = 0; j < aFilterItemKeys.length; j++) {

				let aFilters = mFilters[fnGetItemKey(aFilterItemKeys[j])];

				if (!aFilters) {
					this._resetDialogFilter(oItem);
				} else {
					aFilters.forEach(function(mFilter) {
						aFilled.push(
							MISServiceHelper.fetchValueFor(
								oItem.getKey(), mFilter.oValue1).then(fnFillItem.bind(this, oItem,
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
		aItems = this.getSortItems();
		for (i = 0; i < aItems.length; i++) {
			let oItem = aItems[i];
			let mSorter = mSorters[oItem.getKey()];

			if (mSorter) {
				this.setSelectedSortItem(aItems[i]);
				aItems[i].setSelected(true);
				this.setSortDescending(mSorter.bDescending);
			}
		}
	};

	TableSettingsDialog.prototype._setItemState = function(oItem, mValue) {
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
			} else if (oControl instanceof sap.m.DatePicker) {
				oControl.setDateValue(new Date(mValue.key));
			} else if (oControl instanceof sap.m.DateRangeSelection) {
				if (!oControl.getDateValue()) {
					oControl.setDateValue(new Date(mValue.key));
				} else {
					oControl.setSecondDateValue(new Date(mValue.key));
				}
			} else if (oControl instanceof sap.m.Input) {
				oControl.setValue(mValue.key);
			} else if (oControl instanceof sap.m.Switch) {
				oControl.setState(!!mValue.key);
			} else if (oControl.setFilterOperator && oControl.setFilterValues) {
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



	return TableSettingsDialog;

});