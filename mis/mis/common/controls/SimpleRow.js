sap.ui.define(["./library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let SimpleRow = Control.extend("mis.common.controls.SimpleRow", {
		metadata: {
			properties: {
				visible: { // Overwrite invisible renderer from core and use the actual renderer
					type: "boolean",
					defaultValue: true
				}
			},
			aggregations: {
				cells: {
					singularName: "cell",
					type: "sap.ui.core.Control",
					multiple: true
				}
			},
			defaultAggregation: "cells"
		},

		renderer: {

			render: function(oRm, oControl) {
				if (oControl.getVisible() === false) {
					// If we use the standard invisible-placeholder from the
					// core rendermanager, the rows might be rendered out of
					// place by some browsers as the placeholder is not allowed
					// inside a table and thus is moved outside. When the row
					// turns visible again the placeholder (now outside the
					// table) is replaced with the actual content the row is
					// outside the table
					oRm.write("<tr");
					oRm.writeInvisiblePlaceholderData(oControl);
					oRm.write(">");
					oRm.write("<td colspan=\"" + oControl.getCells().length + "\"></td>");
					oRm.write("</tr>");
					return;
				}

				oRm.write("<tr");
				oRm.writeControlData(oControl);
				oRm.write(">");

				oControl.getCells().forEach(function(oCell, i) {
					// Invisible Columns will not contain any cells
					if (!oControl.isCellVisible(i)) {
						return;
					}

					oRm.write("<td");
					let sColSpan = oCell.data("colspan");
					if (sColSpan) {
						oRm.write(" colspan=\"");
						oRm.writeEscaped(sColSpan);
						oRm.write("\"");
					}
					let sRowSpan = oCell.data("rowspan");
					if (sRowSpan) {
						oRm.write(" rowspan=\"");
						oRm.writeEscaped(sRowSpan);
						oRm.write("\"");
					}

					let sWidth = oCell.data("width");
					if (sWidth) {
						oRm.addStyle("width", sWidth);
					}
					let sMinWidth = oCell.data("minWidth");
					if (sMinWidth) {
						oRm.addStyle("min-width", sMinWidth);
					}
					let sTextAlign = oCell.data("textAlign");
					if (sTextAlign) {
						oRm.addStyle("text-align", sTextAlign);
					}
					oRm.writeStyles();
					oRm.write(">");



					oRm.renderControl(oCell);
					oRm.write("</td>");
				});

				oRm.write("</tr>");
			}
		}

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	SimpleRow.prototype.init = function() {};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	/**
	 * Returns the column visiility for the cell with the given index. This is necessary due to the optional use of
	 * the colspan attribute which leads to cell x not necessarily being in column x
	 *
	 * @param {int} iCell - The cell index (number of the cell inside the row)
	 * @returns {boolean} - Whether the column and thus the cell is visible
	 */
	SimpleRow.prototype.isCellVisible = function(iCell) {
		return this.getParent().isCellVisible(iCell);
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return SimpleRow;

});