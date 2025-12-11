sap.ui.define([
	"./library",
	"sap/ui/table/Column",
	"sap/ui/table/Table",
	"mis/common/controls/QuickEditMixin",
	"mis/common/controls/QuickEditToolbar",
	"sap/ui/model/odata/v2/ODataListBinding",
	"sap/base/Log",
	"mis/common/controller/BaseAdminController"
	/* eslint-disable max-params */
], function(
	library, Column, Table, QuickEditMixin, QuickEditToolbar, ODataListBinding, Log, BaseAdminController
) {
	/* eslint-enable max-params */
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////


	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * A sap.m.Table that can be switched to edit mode it uses two different item-templates for this
	 */
	let QuickEditGridTable = Table.extend("mis.common.controls.QuickEditGridTable", {

		renderer: "sap.ui.table.TableRenderer",

		metadata: {
			aggregations: {
				columns: {
					type: "sap.ui.table.Column",
					multiple: true
				},
				exportColumns: {
					type: "sap.ui.core.util.ExportColumn",
					multiple: true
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
				createButtonTooltip: {
					type: "string",
					defaultValue: "New Item"
				},
				removeButtonTooltip: {
					type: "string",
					defaultValue: "Remove"
				},
				initialNoDataText: {
					type: "string",
					defaultValue: "Please define one or more search criteria"
				},
				itemHeaderText: {
					type: "string",
					defaultValue: "Items ({0})"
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
				// Added property to check if table will be editable or not
				displayEdit: {
					type: "boolean",
					defaultValue: false
				},
				// Added property to check if the list has Export Enabled or not
				hasExport: {
					type: "boolean",
					defaultValue: false
				},
				// Added property to check if the list has Export Enabled or not
				hasRiskExport: {
					type: "boolean",
					defaultValue: false
				},
				// Added property to check if the list has Export Enabled or not	
				hasActivityExport: {
					type: "boolean",
					defaultValue: false
				},
				allowHTMLExport: {
					type: "boolean",
					defaultValue: false
				},
			},
			events: {
				pressNew: {}, // New button is pressed
				pressRemove: {},
				pressPublish: {}, // TODO: Move publish/depublish out of the control definition
				pressDepublish: {},
				pressSave: {}, // Fired before data is saved. Data saving can be prevented in this event
				pressCancel: {}, // Cancel button is pressed
				dataUpdate: {}, // row/items binding is changed (filtered/sorted)
				pressLink: {},
				editModeChange: {}, //fired when the tabel switches between edit/display modes
				pressExport: {} // If a handler is attached, the default export logic will not be called
			}
		}
	});


	QuickEditMixin(QuickEditGridTable);

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	QuickEditGridTable.prototype.init = function() {
		Table.prototype.init.apply(this);

		this.setNoData(this.getInitialNoDataText());

		this._updateItemsCountBound = this._updateItemsCount.bind(this);

		this.setBusyIndicatorDelay(0);

		let oToolbar = new QuickEditToolbar();
		oToolbar.setQuickEditTable(this);
		oToolbar.setItemHeaderText(this.getItemHeaderText());
		this.setAggregation("toolbar", oToolbar);
		this.setEnableBusyIndicator(true);

		this.addStyleClass("misQuickEditGridTable");

		this.attachFilter(function() {
			// TODO: Also get filters from table
			this.fireEvent("dataUpdate", {
				bindingInfo: this.getBindingInfo("rows")
			});
		}.bind(this));

		this.addStyleClass("misQuickEditModeDisplay");
	};


	QuickEditGridTable.prototype.applySettings = function() {
		Table.prototype.applySettings.apply(this, arguments);

		this._applyDefaultSorting();
	};


	QuickEditGridTable.prototype.invalidate = function() {
		let oToolbar = this.getToolbar();
		if (oToolbar) {
			oToolbar.updateButtonState();
		}
		return Table.prototype.invalidate.apply(this, arguments);
	};

	QuickEditGridTable.prototype.exit = function() {
		if (this._oDisplayTemplate) {
			this._oDisplayTemplate.destroy();
		}
		if (this._oEditTemplate) {
			this._oEditTemplate.destroy();
		}

		// Buttons are be destroyed with the infoToolbar-aggregation
	};

	QuickEditGridTable.prototype.propagateProperties = function() {
		let oToolbar = this.getToolbar();
		if (oToolbar) {
			oToolbar.updateButtonState();
		}
		return Table.prototype.propagateProperties.apply(this, arguments);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	/**
	 * Setter for the property editMode - changes the table's row/column template to the edit template
	 *
	 * @param {boolean} bEditMode - Enable edit mode
	 * @param {boolean} bPreventRebind - prevent the bindRows call.
	 *                                 	 fixes problem with switching to display mode before a new search.
	 *                                 	 INFO: second parameter can be filled with the eventObject from controls like a button
	 * @returns {mis.common.controls.QuickEditGridTable} - this-reference for method chaining
	 */
	QuickEditGridTable.prototype.setEditMode = function(bEditMode, bPreventRebind) {
		this.setProperty("editMode", bEditMode, true);
		if (!bEditMode && this.getModel().resetChanges) {
			this.getModel().resetChanges();
		}

		this.fireEvent("editModeChange", {
			bEditMode: bEditMode
		});

		let oBindingInfo = this.getBindingInfo("rows");
		if (oBindingInfo && !(bPreventRebind === true)) {
			this.bindRows(oBindingInfo, true);
		}

		if (this.getProperty("editMode")) {
			this.addStyleClass("misQuickEditModeEdit");
			this.removeStyleClass("misQuickEditModeDisplay");
		} else {
			this.addStyleClass("misQuickEditModeDisplay");
			this.removeStyleClass("misQuickEditModeEdit");
		}

		return this;
	};

	QuickEditGridTable.prototype.setItemHeaderText = function(sItemHeaderText) {
		let oToolbar = this.getToolbar();
		oToolbar.setItemHeaderText(sItemHeaderText);
		this.setProperty("itemHeaderText", sItemHeaderText, true);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////


	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	QuickEditGridTable.prototype.unbindRows = function() {
		this.getHeaderToolbar().setItemCount(0);
		return Table.prototype.unbindRows.apply(this, arguments);
	};


	/**
	 * Overrides sap.m.Table.prototype.bindItems - makes sure the used template is either the display- or the
	 * edit-template set on this QuickEditTable
	 *
	 * @param {map} mOptions - BindingInfo @see sap.ui.base.ManagedObject.bindAggregation
	 * @param {boolean} bResetColumns - Whether to reset the table columns. Needed if the editMode changes.
	 * @returns {mis.common.controls.QuickEditTable} this-reference for method chaining
	 * @public
	 */
	QuickEditGridTable.prototype.bindRows = function(mOptions, bResetColumns) {
		let oBinding;
		if (mOptions.template) {
			Log.error("Please do not specify a template when binding items on the QuickEditTable");
		}
		oBinding = this.getBinding("rows");

		let aSortColumns = this.getSortedColumns() || [];

		if (bResetColumns && oBinding) {
			//only if the table was bound before, the check for oBinding prevents a second request for the initial binding of the table
			let aColumns = this.getColumns();
			this.removeAllColumns(); // So the table resets it's row template and asks the column for its template again...
			aColumns.forEach(function(oColumn) {
				this.addColumn(oColumn);
			}.bind(this));
		}

		let oToolbar = this.getToolbar();
		if (oToolbar) {
			oToolbar.setItemCount(0);
		}
		Table.prototype.bindRows.apply(this, [mOptions]);

		this._sortByColumns(aSortColumns);

		oBinding = this.getBinding("rows");
		if (oBinding) {
			if (oBinding instanceof ODataListBinding && !oBinding.isLengthFinal()) {
				this.setBusy(true);
				if (this.getId().includes("assuranceActionsTable")) {
					BaseAdminController.prototype.fetchAssuranceActionData(this, this);
				} else {
					oBinding.attachEventOnce("change", function() {
						this.setBusy(false);
						let oRowBinding = this.getBinding("rows");
						oRowBinding.getLength();
						if (oToolbar) {
							oToolbar.setItemCount(oRowBinding.getLength());
						}
					}.bind(this));
				}
			} else {
				let oRowBinding = this.getBinding("rows");
				if (oToolbar && oRowBinding) {
					oRowBinding.getLength();
					oToolbar.setItemCount(oRowBinding.getLength());
				}
				this.setBusy(false);
			}
		}

		this.fireEvent("dataUpdate", {
			bindingInfo: this.getBindingInfo("rows")
		});


		this.getToolbar().updateButtonState();

		this.setNoData("No data"); //Reset the standard no data text.

		return this;
	};

	QuickEditGridTable.prototype.hasEditTemplate = function() {
		let bEdit = this.getProperty("displayEdit");
		return this.getColumns().reduce(function(bFoundEditTemplate, oColumn) {
			return bFoundEditTemplate || !!(oColumn.getTemplate && oColumn.getTemplate() && bEdit);
		}, false);
	};

	QuickEditGridTable.prototype.getRowBinding = function() {
		return this.getBinding("rows");
	};

	QuickEditGridTable.prototype.getRowBindingInfo = function() {
		return this.getBindingInfo("rows");
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/**
	 * Called when the items binding receives data - sets the counter above the table to the binding length
	 *
	 * @param {sap.ui.base.Event} oEvent - The event having the binding as source
	 * @private
	 */
	QuickEditGridTable.prototype._updateItemsCount = function(oEvent) {
		let oBinding = this.getBinding("rows");
		if (oBinding) {
			this.getToolbar().setItemCount(oBinding.getLength());
		}
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	QuickEditGridTable.prototype._applyDefaultSorting = function() {

		let sSorting = this.getDefaultSorter();
		if (sSorting) {
			let aSorting = sSorting.split(",");

			// Replace aSorting with corresponsing columns
			this.getColumns().filter(function(oColumn) {
				let iPos = aSorting.indexOf(oColumn.getSortProperty());
				if (iPos >= 0) {
					aSorting[iPos] = oColumn;
				}
			});


			this._sortByColumns(aSorting);
		}
	};

	QuickEditGridTable.prototype._sortByColumns = function(aSortColumns) {
		let bAdd = false;
		for (let i = 0; i < aSortColumns.length; i++) {
			if (!(aSortColumns[i] instanceof Column)) {
				continue;
			}
			this.sort(aSortColumns[i], aSortColumns[i].getSortOrder(), bAdd);
			bAdd = true;
		}
	};





	/**
	 * Returns the current table state which is used to create a link
	 * @param {array} aDefaultFilters the default filters to apply
	 * @returns {map} The current table state
	 * @public
	 */
	QuickEditGridTable.prototype.getCurrentState = function(aDefaultFilters) {
		let oBinding = this.getRowBinding();

		let aSorters = this.getSortedColumns().map(function(oColumn) {
			return {
				sPath: oColumn.getSortProperty(),
				bDescending: oColumn.getSortOrder() === "Descending"
			};
		});

		let aFilters = [];
		if (oBinding && oBinding.aApplicationFilters) {
			aFilters = oBinding.aApplicationFilters;
		} else if (aDefaultFilters) {
			aFilters = aDefaultFilters;
		}


		// TODO: This should be possible using official API, but I did not find any way without accessing private properties
		let mState = {
			filters: aFilters,
			controlFilters: oBinding ? oBinding.aFilters : [],
			sorters: aSorters
		};

		return mState;
	};

	QuickEditGridTable.prototype.setState = function(mState, mRowBindingInfo) {
		if (!mState) {
			return Promise.resolve();
		}

		this.setBusyIndicatorDelay(0);
		this.setBusy(true);
		return new Promise(function(fnResolve) {
			setTimeout(function() {
				this._setState(mState, mRowBindingInfo);
				fnResolve();
			}.bind(this), 0);
		}.bind(this));
	};

	QuickEditGridTable.prototype._setState = function(mState, mRowBindingInfo) {

		if (mState.controlFilters) {
			let mFilterColumns = {};
			this.getColumns().forEach(function(oColumn) {
				let sProperty = oColumn.getFilterProperty();
				if (sProperty) {
					mFilterColumns[sProperty] = oColumn;
				}
			});

			mState.controlFilters.forEach(function(mFilter) {
				if (mFilterColumns[mFilter.sPath]) {
					this.filter(mFilterColumns[mFilter.sPath], mFilter.oValue1);
				} else {
					Log.warning("[QuickEditGridTable] No column with FilterProperty '" + mFilter.sPath +
						"' found. Adding filter to binding instead.");
					mState.filters.push(mFilter);
				}
			}.bind(this));
		}

		if (mState.filters && mState.filters.length > 0) {
			mRowBindingInfo.filters = mState.filters;
		}
		this.bindRows(mRowBindingInfo, true);

		// Hack to control explorer ambition statement & strategic objectives table edit button property from get link & landing page.
		let oRowsBinding = this.getBinding("rows");
		if (oRowsBinding) {
			oRowsBinding.attachDataReceived(function(oEvent) {
				let bCondition = oEvent.getParameter("data").results.length > 0 && (oEvent.getSource().getPath() === "/AmbitionStatementsSet" || oEvent
					.getSource()
					.getPath() === "/StrategicObjectiveSet");
				this.setEnableEdit(bCondition);
				// This condion is only applicable for ambition statement.
				this.setEnableRemove(oEvent.getParameter("data").results.length > 0 && oEvent.getSource().getPath() === "/AmbitionStatementsSet");
			}.bind(this));
		}


		if (mState.sorters) {
			let mSorterColumns = {};
			this.getColumns().forEach(function(oColumn) {
				let sProperty = oColumn.getSortProperty();
				if (sProperty) {
					mSorterColumns[sProperty] = oColumn;
				}
			});

			let bAdd = false;
			mState.controlFilters.forEach(function(mSorter) {
				if (mSorterColumns[mSorter.sPath]) {
					this.sort(
						mSorterColumns[mSorter.sPath],
						mSorter.bDescending ? "Descending" : "Ascending",
						bAdd
					);
				}
				bAdd = true;
			}.bind(this));
		}
	};


	return QuickEditGridTable;

});