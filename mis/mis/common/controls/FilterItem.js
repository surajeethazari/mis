sap.ui.define([
	"./library", "sap/ui/core/Control", "sap/ui/model/Filter", "sap/ui/model/FilterOperator", "sap/ui/core/Item",
	"sap/m/Token", "sap/ui/comp/filterbar/FilterItem", "sap/base/Log", "mis/common/constants/constants",
	"mis/common/models/MISServiceHelper", "mis/common/controls/FilterItemTypes"
], function(
	library, Control, Filter, FilterOperator, Item,
	Token, FilterItem, Log, constants,
	MISServiceHelper, mTypes
) {
	"use strict";


	//////////////////////////////////////////////////// Constants ////////////////////////////////////////////////////

	// Global Name registry. comp/FilterBar uses names as IDs... argh!
	let mUsedNames = {};

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let MisFilterItem = Control.extend("mis.common.controls.FilterItem", {

		metadata: {
			properties: {
				type: {
					type: "string",
					defaultValue: ""
				},
				mandatory: {
					type: "boolean",
					defaultValue: false
				},
				ignore: {
					type: "boolean",
					defaultValue: false
				},
				label: {
					type: "string",
					defaultValue: ""
				},
				labelSuffix: {
					type: "string",
					defaultValue: ""
				},
				tooltip: {
					type: "string",
					defaultValue: null
				},
				visible: {
					type: "boolean",
					defaultValue: true
				},
				filterProperty: {
					type: "string",
					defaultValue: ""
				},
				filterOperator: {
					type: "string",
					defaultValue: ""
				},
				combineFiltersWithOR: {
					type: "boolean",
					defaultValue: false
				}
			},
			events: {
				change: {},
				valueHelp: {}
			}
		},

		renderer: {
			render: function() {}
		}
	});

	//////////////////////////////////////////// ManagedObject Lifecycle ///////////////////////////////////////////


	MisFilterItem.prototype.init = function() {};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	MisFilterItem.prototype.setLabel = function(sLabel) {
		this.setProperty("label", sLabel, true);
		if (this._oFilterItem) {
			this._oFilterItem.setLabel(sLabel + this.getLabelSuffix());
		}
	};

	MisFilterItem.prototype.setLabelSuffix = function(sSuffix) {
		this.setProperty("labelSuffix", sSuffix, true);
		if (this._oFilterItem) {
			this._oFilterItem.setLabel(this.getLabel() + sSuffix);
		}
	};

	MisFilterItem.prototype.setTooltip = function(sTooltip) {
		this.setProperty("tooltip", sTooltip, true);
		if (this._oFilterItem) {
			this._oFilterItem.setTooltip(sTooltip);
			this._oControl.setTooltip(sTooltip);
		}
	};

	MisFilterItem.prototype.setMandatory = function(bMandatory) {
		this.setProperty("mandatory", bMandatory, true);
		if (this._oFilterItem) {
			this._oFilterItem.setMandatory(bMandatory);
		}
	};

	MisFilterItem.prototype.setVisible = function(bVisible) {
		this.setProperty("visible", bVisible, true);
		if (this._oFilterItem) {
			this._oFilterItem.setVisible(bVisible);
			this._oControl.setVisible(bVisible);
		}
	};

	MisFilterItem.prototype.getFilterProperty = function() {
		let sFilterProperty = this.getProperty("filterProperty");
		if (!sFilterProperty) {
			sFilterProperty = mTypes[this.getType()]["filterProperty"];
		}
		return sFilterProperty;
	};

	MisFilterItem.prototype.getFilterOperator = function() {
		let sFilterOperator = this.getProperty("filterOperator");
		if (!sFilterOperator) {
			sFilterOperator = mTypes[this.getType()]["filterOperator"];
		}
		if (!sFilterOperator) {
			sFilterOperator = FilterOperator.EQ;
		}
		return sFilterOperator;
	};





	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	/**
	 * Attach to the inner control's event that it fires when it changes after it has been created.
	 *
	 * @public
	 */
	MisFilterItem.prototype.attachChange = function() {
		this._changeEventArguments = arguments;
		this._attachControlChange();
	};

	MisFilterItem.prototype.attachValueHelp = function() {
		this._valueHelpEventArguments = arguments;
		this._attachControlValueHelp();
	};



	MisFilterItem.prototype._attachControlChange = function() {
		if (!this._oFilterItem || !this._changeEventArguments) {
			return;
		}

		switch (this.getControl().getMetadata().getName()) {
			case "sap.m.Input":
			case "sap.m.Select":
			case "sap.m.Switch":
				this._oControl.attachChange.apply(this._oControl, this._changeEventArguments);
				break;

			case "sap.m.MultiInput":
				this._oControl.attachTokenChange.apply(this._oControl, this._changeEventArguments);
				break;

			case "sap.m.MultiComboBox":
				this._oControl.attachSelectionChange.apply(this._oControl, this._changeEventArguments);
				break;

			case "sap.m.DatePicker":
				this._oControl.attachChange.apply(this._oControl, this._changeEventArguments);
				break;

			case "sap.m.DateRangeSelection":
				this._oControl.attachChange.apply(this._oControl, this._changeEventArguments);
				break;

			default:
				Log.error("[FilterItem] Change Event not supported for type " + this.getType());
				break;

		}

		delete this._changeEventArguments;
	};

	MisFilterItem.prototype._attachControlValueHelp = function() {
		if (!this._oFilterItem || !this._valueHelpEventArguments) {
			return;
		}

		switch (this.getControl().getMetadata().getName()) {
			case "sap.m.MultiInput":
				this._oControl.attachValueHelpRequest.apply(this._oControl, this._valueHelpEventArguments);
				delete this._valueHelpEventArguments;
				break;

			default:
				Log.error("[FilterItem] ValueHelp Event not supported for type " + this.getType());
				break;
		}
	};

	MisFilterItem.prototype.getControl = function() {
		return this._oControl;
	};

	/**
	 * Clears the fields value
	 *
	 */
	MisFilterItem.prototype.clear = function() {
		this._oControl.data("filterValue", null);

		switch (this._oControl.getMetadata().getName()) {
			case "sap.m.Input":
				this._oControl.setValue("");
				break;

			case "sap.m.Select":
				this._oControl.setSelectedKey(null);
				break;

			case "sap.m.MultiComboBox":
				this._oControl.setSelectedKeys(null);
				break;

			case "sap.m.MultiInput":
				this._oControl.destroyTokens();
				break;

			case "sap.m.Switch":
				this._oControl.setState(null);
				break;

			case "sap.m.DatePicker":
				this._oControl.setDateValue(null);
				break;

			case "sap.m.DateRangeSelection":
				this._oControl.setDateValue(null);
				this._oControl.setSecondDateValue(null);
				break;

			case "mis.common.controls.textobject.Person":
				this._oControl.setValue(null);
				break;

			case "mis.common.controls.textobject.PersonMulti":
				this._oControl.setValue([]);
				break;


			default:
				Log.error("[FilterItem] Field not cleared: " + this.getType() + ": " + this.getControl()
					.getMetadata().getName());
				break;
		}
	};

	MisFilterItem.prototype.getFilterBarItem = function() {
		if (!this._oFilterItem) {
			let mOptions = {};
			let mControlOptions;
			let sType = this.getType();

			if (!mTypes[sType]) {
				sType = "INVALID";
				mOptions.value = "INVALID: " + sType;
			}


			if (typeof mTypes[sType]["controlOptions"] === "function") {
				// In case we need additional information to create the control options, it is a function that must
				// be called in the context of this control
				// This is for example needed when we create Controls/Elements, since they might be re-used and thus
				// put into a different aggregation and removed from the original one. This would lead to the filter
				// showing items at first but not after navigating to another page that uses the same filter type.
				mControlOptions = mTypes[sType]["controlOptions"].call(this, this);
			} else {
				mControlOptions = mTypes[sType]["controlOptions"];
			}

			this._oControl = new mTypes[sType].control(jQuery.extend(mOptions, mControlOptions, {
				tooltip: this.getTooltip(),
				visible: this.getVisible()
			}));

			let sLabel = this.getLabel();
			let sName = "fb" + sType;

			// Append counter to names that are used multiple times
			if (mUsedNames[sName]) {
				sName += "-" + (++mUsedNames[sName]);
			} else {
				mUsedNames[sName] = 1;
			}

			this._oFilterItem = new FilterItem({
				name: sName,
				label: sLabel,
				labelTooltip: sLabel,
				mandatory: this.getMandatory(),
				visible: this.getVisible(),
				control: this._oControl
			});

			this._attachControlChange();
			this._attachControlValueHelp();

		}
		return this._oFilterItem;
	};




	MisFilterItem.prototype.fill = function(mFilter, aAllFilters) {
		var key = mFilter.oValue1,
			sHelperVal = mFilter.oValue1,
			ParentID = "",
			addEntityToToken = false;
		switch (this.getType()) {
			case "AssuranceRiskCategory":
			case "ActivityRiskCategory":
			case "FindingRiskCategory":
			case "FindingProcessArea":
			case "ActivityProcessArea":
			case "AssuranceProcessArea":
			case "ActivityExternalAssuranceProvider":
			case "ExternalAssuranceProvider":
				key = mFilter.oValue1.split("(").join("").split(")").join("").split(".")[1];
				ParentID = mFilter.oValue1.split("(").join("").split(")").join("").split(".")[0];
				addEntityToToken = true;
				break;

			case "AssuranceFunctionArea":
			case "ActivityFunctionArea":
			case "FindingFunctionArea":
				key = mFilter.oValue1;
				ParentID = "";
				sHelperVal = "(." + mFilter.oValue1 + ")";
				break;

			case "FindingPlantID":
			case "PlantID":
				key = mFilter.oValue1.split("(").join("").split(")").join("");
				ParentID = "";
				addEntityToToken = true;
				break;

			default:
				break;
		}
		return MISServiceHelper.fetchValueFor(this.getType(), sHelperVal, aAllFilters).then(function(sValue) {
			return {
				key: key,
				text: sValue,
				filter: mFilter,
				addEntityToToken: addEntityToToken,
				ParentID: ParentID
			};
		}).then(this._fill.bind(this));
	};

	MisFilterItem.prototype._fill = function(mValue) {
		const oType = mTypes[this.getType()];

		if (oType && oType.fillHook) {
			let bContinue = oType.fillHook(this, this.getParent(), mValue.key, mValue.text, mValue.filter);
			if (!bContinue) {
				return;
			}
		}

		this.getControl().data("filterAnd", !!mValue.filter._misParentAndFilter);

		switch (this.getControl().getMetadata().getName()) {
			case "sap.m.Input":
				this._oControl.setValue(mValue.key);
				break;

			case "sap.m.Select":
				// In case the select is disabled, we only ever show one value. It is only used to show the selection
				if (this._oControl.getEnabled()) {
					this._oControl.setSelectedKey(mValue.key);
				} else if (!this._oControl.getEnabled() && mValue.key === constants.MIS_SOLUTIONS.A2A) {
					this._oControl.setSelectedKey(mValue.key);
				} else {
					this._oControl.destroyItems();
					this._oControl.addItem(new Item({
						key: mValue.key,
						text: mValue.text
					}));
					this._oControl.setSelectedKey(mValue.key);
				}
				break;

			case "sap.m.MultiComboBox":
				this._oControl.setSelectedKeys(this._oControl.getSelectedKeys().concat(mValue.key));
				break;

			case "sap.m.MultiInput":
				var oToken = new Token({
					key: mValue.key,
					text: mValue.text
				});
				if (mValue.addEntityToToken) {
					oToken.data("entity", {
						ParentID: mValue.ParentID
					});
				}
				this._oControl.addToken(oToken);
				break;

			case "sap.m.Switch":
				this._oControl.setState(!!mValue.key);
				break;

			case "sap.m.DatePicker":
				this._oControl.setDateValue(new Date(mValue.filter.oValue1));
				break;

			case "sap.m.DateRangeSelection":
				if (mValue.filter.sOperator === FilterOperator.BT) {
					if (this.getControl().getLabels()[0].getProperty("text") != 'Validity Range') {
						this._oControl.setDateValue(new Date(mValue.filter.oValue1));
						this._oControl.setSecondDateValue(new Date(mValue.filter.oValue2));
					}
				} else {
					if (this.getControl().getLabels()[0].getProperty("text") != 'Start Date Range') {
						let oNewValue = new Date(mValue.key);
						let oCurrentValue = this._oControl.getDateValue();
						if (!oCurrentValue) {
							this._oControl.setDateValue(oNewValue);
						} else if (oNewValue.getTime() > oCurrentValue.getTime()) {
							this._oControl.setSecondDateValue(oNewValue);
						} else {
							this._oControl.setDateValue(oNewValue);
							this._oControl.setSecondDateValue(oCurrentValue);
						}
					}
				}
				break;

			case "mis.common.controls.textobject.Person":
				this._oControl.setValueObject({
					FullName: mValue.text,
					UserID: mValue.key
				});
				break;

			case "mis.common.controls.textobject.PersonMulti":
				this._oControl.setValue(this._oControl.getValue().concat({
					UserID: mValue.key,
					FullName: mValue.text
				}));
				break;

			default:
				Log.error(
					"[FilterItem] Field not filled: " + this.getType() + ": " +
					this.getControl().getMetadata().getName()
				);
				break;
		}
	};

	MisFilterItem.prototype.getCombineOrFilter = function() {
		let bCombineFiltersWithOR = this.getCombineFiltersWithOR() || mTypes[this.getType()]["combineFiltersWithOR"];
		return !!bCombineFiltersWithOR;
	};

	MisFilterItem.prototype.getFilterProperties = function() {
		let sFilterProperty = this.getFilterProperty() || mTypes[this.getType()]["filterProperty"];
		return sFilterProperty.split(",");
	};

	/* eslint-disable complexity */
	MisFilterItem.prototype.getFilters = function() {
		let aFilters = [];
		const oType = mTypes[this.getType()];

		if (!oType || this.getIgnore() || !this.getVisible()) {
			return aFilters;
		}

		if (oType.createFiltersHook) {
			return oType.createFiltersHook(this, this.getParent());
		}

		let sFilterProperty = this.getFilterProperty();
		let sFilterOperator = this.getFilterOperator();

		switch (this.getControl().getMetadata().getName()) {
			case "sap.m.Input":
				if (this._oControl.getValue()) {
					aFilters.push(new Filter(sFilterProperty, sFilterOperator, this._oControl.getValue()));
				}
				break;

			case "sap.m.Select":
				if (this._oControl.getSelectedKey()) {
					aFilters.push(new Filter(sFilterProperty, sFilterOperator, this._oControl.getSelectedKey()));
				}
				break;

			case "sap.m.MultiComboBox":
				aFilters = this._oControl.getSelectedItems().map(function(oItem) {
					//check if the custom Item was used to define different sort properties for each item
					if (oItem.data("filterProperty")) {
						if (oItem.data("filterValue") === null) {
							// Allow empty items with a key but no influence on the filter...
							// First needed for the Definitions filter "allowed genetating method"
							return null;
						}
						let sOperator = oItem.data("filterOperator") || FilterOperator.EQ;
						return new Filter(oItem.data("filterProperty"), sOperator, oItem.data("filterValue"));
					} else if (sFilterProperty) {
						return new Filter(sFilterProperty, sFilterOperator, oItem.getKey());
					}
					return null;
				});
				aFilters = aFilters.filter(function(oItem) {
					return oItem !== null;
				});
				if (this.getCombineOrFilter() === true && aFilters.length > 1) {
					aFilters = [
						new Filter(aFilters, false)
					];
				}

				break;

			case "sap.m.MultiInput":
				aFilters = this._oControl.getTokens().map(function(oToken) {
					return new Filter(sFilterProperty, sFilterOperator, oToken.getKey());
				});
				break;

			case "sap.m.Switch":
				aFilters.push(new Filter(sFilterProperty, sFilterOperator, !!this._oControl.getState()));
				break;

			case "sap.m.DatePicker":
				let oDate = this._oControl.getDateValue();
				if (oDate) {
					aFilters.push(new Filter(sFilterProperty, sFilterOperator, new Date(Date.UTC(oDate.getFullYear(), oDate.getMonth(), oDate.getDate()))));
				}
				break;

			case "sap.m.DateRangeSelection":
				let oFirstDate = this._oControl.getDateValue();
				let oSecondDate = this._oControl.getSecondDateValue();
				if (oFirstDate && oSecondDate) {
					if (sFilterOperator === FilterOperator.BT) {
						aFilters.push(new Filter(
							sFilterProperty,
							sFilterOperator,
							new Date(Date.UTC(oFirstDate.getFullYear(), oFirstDate.getMonth(), oFirstDate.getDate())),
							new Date(Date.UTC(oSecondDate.getFullYear(), oSecondDate.getMonth(), oSecondDate.getDate()))
						));
					} else {
						let aFilterProperties = sFilterProperty.split(",");
						let aFilterOperators = sFilterOperator.split(",");
						aFilters.push(new Filter(
							aFilterProperties[0],
							aFilterOperators[0],
							new Date(Date.UTC(oFirstDate.getFullYear(), oFirstDate.getMonth(), oFirstDate.getDate()))
						));
						aFilters.push(new Filter(
							aFilterProperties[1],
							aFilterOperators[1],
							new Date(Date.UTC(oSecondDate.getFullYear(), oSecondDate.getMonth(), oSecondDate.getDate()))
						));

					}
				}
				break;

			case "mis.common.controls.textobject.Person":
				if (this._oControl.getValue()) {
					aFilters.push(new Filter(sFilterProperty, sFilterOperator, this._oControl.getValue()));
				}
				break;

			case "mis.common.controls.textobject.PersonMulti":
				this._oControl.getValue().forEach(mUser => {
					aFilters.push(new Filter(sFilterProperty, sFilterOperator, mUser.UserID));
				});
				break;
			case "mis.common.controls.textobject.Plant":
				this._oControl.getValue().forEach(mPlant => {
					aFilters.push(new Filter(sFilterProperty, sFilterOperator, mPlant.Plant));
				});
				break;

			default:
				Log.error(
					"[FilterItem] Field not filled: " + this.getType() + ": " +
					this.getControl().getMetadata().getName()
				);
				break;
		}

		if (this._oControl.data("filterAnd") && aFilters.length > 1) {
			aFilters = [new Filter({
				// path: sProperty,
				filters: aFilters,
				and: true
			})];
		}

		return aFilters;
	};
	/* eslint-enable complexity */

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////
	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	return MisFilterItem;

});