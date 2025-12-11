sap.ui.define(["./library", "sap/ui/table/Column", "sap/ui/table/library"], function(library, TableColumn, uiTableLibrary) {
	"use strict";

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Column = TableColumn.extend("mis.common.controls.Column", {
		metadata: {
			aggregations: {
				displayTemplate: {
					type: "sap.ui.core.Control",
					multiple: false
				},
				editTemplate: {
					type: "sap.ui.core.Control",
					multiple: false
				}
			},
			properties: {
				editMode: {
					type: "boolean",
					defaultValue: false
				}
			}
		}
	});

	Column.prototype.exit = function() {
		if (TableColumn.prototype.exit) {
			TableColumn.prototype.exit.apply(this);
		}

		if (this._oDisplayTemplate) {
			this._oDisplayTemplate.destroy();
		}
		if (this._oEditTemplate) {
			this._oEditTemplate.destroy();
		}

		// See "DIRTY HACKS" below...
		if (this._destroyTemplateClonesEditMode) {
			this._destroyTemplateClonesEditMode();
		}
	};

	Column.prototype.clone = function() {
		let oClone = TableColumn.prototype.clone.apply(this);
		oClone._oDisplayTemplate = this._oDisplayTemplate ? this._oDisplayTemplate.clone() : null;
		oClone._oEditTemplate = this._oEditTemplate ? this._oEditTemplate.clone() : null;
		return oClone;
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	Column.prototype.setTemplate = function(oTemplate) {
		throw new Error(
			"Please do not set the template directly on the column. " +
			"Either set 'displayTemplate' or 'editTemplate'."
		);
	};



	Column.prototype.getDisplayTemplate = function() {
		return this._oDisplayTemplate;
	};

	Column.prototype.setDisplayTemplate = function(oDisplayTemplate) {
		// Do not store this item in an aggregation - we do not want the template to have a parent when not in use
		oDisplayTemplate.setParent(null);
		this._oDisplayTemplate = oDisplayTemplate;
	};


	Column.prototype.getEditTemplate = function() {
		return this._oEditTemplate;
	};

	Column.prototype.setEditTemplate = function(oEditTemplate) {
		// Do not store this item in an aggregation - we do not want the template to have a parent when not in use
		oEditTemplate.setParent(null);
		this._oEditTemplate = oEditTemplate;
	};


	Column.prototype.getTemplate = function() {
		let oTemplate;

		if (this.getEditMode() && this._oEditTemplate) {
			oTemplate = this._oEditTemplate;
		} else {
			oTemplate = this._oDisplayTemplate;
		}

		return oTemplate;
	};


	////////////////////////////////////////// Dirty Hacks //////////////////////////////////////////

	/*
	 * The table now optimizes performance by keeping clones of the template. Which is incompatible to our column
	 * which can have to different templates. This means we have to overwrite methods:
	 */
	Column.prototype.getTemplateClone = function(iIndex) {
		// For performance reasons, the index of the column in the column aggregation must be provided by the caller.
		// Otherwise the columns aggregation would be looped over and over again to figure out the index.
		if (iIndex == null) {
			return null;
		}
		if (!this._aTemplateClonesEditMode) {
			this._aTemplateClonesEditMode = [];
		}
		let bUseEditClones = this.getEditMode() && this._oEditTemplate;

		let oClone = this._getFreeTemplateClone(bUseEditClones);

		if (oClone === null) {
			// No free template clone available, create one.
			let oTemplate = this.getTemplate();
			if (oTemplate) {
				oClone = oTemplate.clone();
				if (bUseEditClones) {
					this._aTemplateClonesEditMode.push(oClone);
				} else {
					this._mTemplateClones.Standard.push(oClone);
				}
			}
		}

		if (oClone != null) {
			// Update sap-ui-* as the column index in the column aggregation may have changed.
			oClone.data("sap-ui-colindex", iIndex);
			oClone.data("sap-ui-colid", this.getId());

			let oTable = this.getParent();
			if (oTable != null) {
				oTable._getAccExtension().addColumnHeaderLabel(this, oClone);
			}
		}

		return oClone;
	};

	Column.prototype._getFreeTemplateClone = function(bUseEditClones) {
		let oFreeTemplateClone = null;

		let aTemplateClones = bUseEditClones ? this._aTemplateClonesEditMode : this._mTemplateClones.Standard;


		for (let i = 0; i < aTemplateClones.length; i++) {
			if (aTemplateClones[i] == null || aTemplateClones[i].bIsDestroyed) {
				aTemplateClones.splice(i, 1); // Remove the reference to a destroyed clone.
				i--;
			} else if (oFreeTemplateClone === null && aTemplateClones[i].getParent() == null) {
				oFreeTemplateClone = aTemplateClones[i];
			}
		}

		return oFreeTemplateClone;
	};

	Column.prototype._destroyTemplateClonesEditMode = function() {
		if (!Array.isArray(this._aTemplateClonesEditMode)) {
			return;
		}
		for (let i = 0; i < this._aTemplateClonesEditMode.length; i++) {
			if (this._aTemplateClonesEditMode[i] != null && !this._aTemplateClonesEditMode[i].bIsDestroyed) {
				this._aTemplateClonesEditMode[i].destroy();
			}
		}
		this._aTemplateClonesEditMode = [];
	};


	/*
	 * INFO: we have to delete this function when the UI5 version of the app is changed.
	 * This fixes a problem of the Table Control where multiheader did not show the sort indicator because the
	 * select of the colCell got an invisible cell.
	 */
	if (new jQuery.sap.Version("1.38.99999").compareTo(sap.ui.version) > 0) {

		Column.prototype._updateIcons = function() {
			let oTable = this.getParent(),
				bSorted = this.getSorted(),
				bFiltered = this.getFiltered();

			if (!oTable || !oTable.getDomRef()) {
				return;
			}

			if (bSorted === false && bFiltered === false && this.$().css("display") === "none") {
				return;
			}


			if (this.$().css("display") === "none") {
				this.$().prev().find(".sapUiTableColCell")
					.toggleClass("sapUiTableColSF", bSorted || bFiltered)
					.toggleClass("sapUiTableColFiltered", bFiltered)
					.toggleClass("sapUiTableColSorted", bSorted)
					.toggleClass("sapUiTableColSortedD", bSorted && this.getSortOrder() === uiTableLibrary.SortOrder
						.Descending);
				oTable._getAccExtension().updateAriaStateOfColumn(this);
			} else {
				this.$().find(".sapUiTableColCell")
					.toggleClass("sapUiTableColSF", bSorted || bFiltered)
					.toggleClass("sapUiTableColFiltered", bFiltered)
					.toggleClass("sapUiTableColSorted", bSorted)
					.toggleClass("sapUiTableColSortedD", bSorted && this.getSortOrder() === uiTableLibrary.SortOrder
						.Descending);
				oTable._getAccExtension().updateAriaStateOfColumn(this);
			}
		};
	}


	return Column;

});