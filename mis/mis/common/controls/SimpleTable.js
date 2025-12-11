sap.ui.define(["./library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";



	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let SimpleTable = Control.extend("mis.common.controls.SimpleTable", {

		metadata: {
			properties: {
				width: {
					type: "string", // "sap.ui.core.CSSSize" does not currently support "vh" and "vw"
					defaultValue: "100%"
				},
				minWidth: {
					type: "string", // "sap.ui.core.CSSSize" does not currently support "vh" and "vw"
					defaultValue: null
				},
				height: {
					type: "string", // "sap.ui.core.CSSSize" does not currently support "vh" and "vw"
					defaultValue: "100%"
				}
			},
			aggregations: {
				rows: {
					singularName: "row",
					type: "sap.ui.core.Control",
					multiple: true
				},
				columns: {
					singularName: "column",
					type: "sap.ui.core.Control",
					multiple: true
				}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<table");
				oRm.writeControlData(oControl);
				oRm.addClass("misSimpleTable");
				oRm.writeClasses();
				oRm.addStyle("width", oControl.getWidth());
				oRm.addStyle("height", oControl.getHeight());
				if (oControl.getMinWidth()) {
					oRm.addStyle("min-width", oControl.getMinWidth());
				}
				oRm.writeStyles();
				oRm.write(">");

				let aColumns = oControl.getColumns();

				// Only show header if columns are defined
				if (aColumns.length > 0) {
					oRm.write("<thead>");
					oRm.write("<tr>");
					oControl.getColumns().forEach(function(oColumn) {
						if (!oColumn.getVisible()) {
							return;
						}

						oRm.write("<th");
						let sWidth = oColumn.data("width");
						if (sWidth) {
							oRm.addStyle("width", sWidth);
						}
						let sMinWidth = oColumn.data("minWidth");
						if (sMinWidth) {
							oRm.addStyle("min-width", sMinWidth);
						}
						oRm.writeStyles();

						var sColspan = oColumn.data("colspan");
						if (sColspan) {
							oRm.writeAttributeEscaped("colspan", sColspan);
						}
						oRm.write(">");
						oRm.renderControl(oColumn);
						oRm.write("</th>");
					});
					oRm.write("</tr>");
					oRm.write("</thead>");
				}

				oControl.getRows().forEach(function(oRow) {
					oRm.renderControl(oRow);
				});

				oRm.write("</table>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	SimpleTable.prototype.init = function() {
		this._aColumnIndex = undefined; // Explicit value to indicate it has not been calculated yet
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	SimpleTable.prototype.addColumn = function(oColumn) {
		this._updateColumnIndex();
		return this.addAggregation("columns", oColumn);
	};

	SimpleTable.prototype.insertColumn = function(oColumn, iIndex) {
		this._updateColumnIndex();
		return this.insertAggregation("columns", oColumn, iIndex);
	};

	SimpleTable.prototype.removeColumn = function(oColumn) {
		this._updateColumnIndex();
		return this.removeAggregation("columns", oColumn);
	};

	SimpleTable.prototype.removeAllColumns = function() {
		this._updateColumnIndex();
		return this.removeAllAggregation("columns");
	};

	SimpleTable.prototype.destroyColumns = function() {
		this._updateColumnIndex();
		return this.destroyAggregation("columns");
	};


	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	/**
	 * Returns the column visiility for the cell with the given index. This is necessary due to the optional use of
	 * the colspan attribute which leads to cell x not necessarily being in column x
	 *
	 * @param {int} iCell - The cell index (number of the cell inside the row)
	 * @returns {boolean} - Whether the column and thus the cell is visible
	 */
	SimpleTable.prototype.isCellVisible = function(iCell) {
		if (this._aColumnIndex === undefined) {
			this._updateColumnIndexNow();
		}

		return this._aColumnIndex === null || this._aColumnIndex[iCell].getVisible();
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	SimpleTable.prototype._updateColumnIndexNow = function() {
		clearTimeout(this._updateColumnIndexTimeout);
		this._updateColumnIndexTimeout = null;

		var aColumns = this.getColumns();
		if (aColumns.length > 0) {
			const aColumnIndex = [];
			aColumns.forEach(function(oColumn) {
				let iColspan = parseInt(oColumn.data("colspan"), 10);
				if (isNaN(iColspan) || iColspan === 0) {
					iColspan = 1;
				}
				for (let i = 0; i < iColspan; i++) {
					aColumnIndex.push(oColumn);
				}
			});

			this._aColumnIndex = aColumnIndex;
		} else {
			this._aColumnIndex = null;
		}
	};

	SimpleTable.prototype._updateColumnIndex = function(oColumn) {
		clearTimeout(this._updateColumnIndexTimeout);
		this._updateColumnIndexTimeout = setTimeout(this._updateColumnIndexNow.bind(this), 0);
	};

	return SimpleTable;

});