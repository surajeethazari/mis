sap.ui.define([
	"../library",
	"sap/ui/core/Element",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/FlexBox",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"./VariableValueHelper"
], function(
	library, Element, Button, Dialog, FlexBox, Filter, FilterOperator, constants, VariableValueHelper
) {
	"use strict";


	/////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	let VariableDialog = Dialog.extend("mis.common.controls.reportvariables.VariableDialog", {
		metadata: {
			properties: {},
			associations: {
				sourceInput: {
					type: "sap.m.MultiInput",
					multiple: false
				}
			}
		},

		renderer: "sap.m.DialogRenderer"

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	VariableDialog.prototype.init = function() {
		Dialog.prototype.init.apply(this, arguments);
		this.addStyleClass("misVariableDialog");
		this.setContentHeight("80%");
		this.setContentWidth("80%");
		this.setBusyIndicatorDelay(300);
		this.setBusy(true);

		this._data = {};

		this.attachAfterOpen(function() {
			setTimeout(this._refreshVariables.bind(this), 0);
		}.bind(this));

		this.addButton(new Button({
			text: "Select",
			press: function() {
				this.onSavePressed();
				this.close();
			}.bind(this)
		}));

		this.addButton(new Button({
			text: "Cancel",
			press: function() {
				this.onCancelPressed();
				this.close();
			}.bind(this)
		}));

	};



	VariableDialog.prototype.onSavePressed = function(oEvent) {
		// Nothing to do
	};

	VariableDialog.prototype.onCancelPressed = function(oEvent) {
		this.getModel().setProperty("", jQuery.extend(true, {}, this._data), this.getBindingContext()); // Reset Data
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////


	VariableDialog.prototype.bindElement = function() {
		let oReturn = Dialog.prototype.bindElement.apply(this, arguments);
		this._saveData();
		return oReturn;
	};

	VariableDialog.prototype.propagateProperties = function() {
		let oReturn = Dialog.prototype.propagateProperties.apply(this, arguments);
		this._saveData();
		return oReturn;
	};

	VariableDialog.prototype._saveData = function() {
		let oContext = this.getBindingContext();
		if (oContext) {
			this._data = jQuery.extend(true, {}, this.getBindingContext().getProperty(""));
		}
	};


	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	VariableDialog.prototype.refreshVariables = function(oColumn) {
		clearTimeout(this._refreshVariablesTimeout);
		this._refreshVariablesTimeout = setTimeout(this._refreshVariables.bind(this), 0);
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	VariableDialog.prototype._refreshVariables = function() {
		this.addContent(new sap.m.Text({
			text: "Error: _refreshVariables not correctly implemented in class"
		}));
	};


	VariableDialog.prototype._exchangeContent = function(vContent) {
		this.removeAllContent();
		if (Array.isArray(vContent)) {
			vContent.forEach(this.addContent.bind(this));
		} else {
			this.addContent(vContent);
		}

		// Disable busy state at about the time when rendering is finished
		setTimeout(this.setBusy.bind(this, false, undefined), 300);
	};

	VariableDialog.prototype._switchContent = function(sFragmentName) {
		return new Promise(function(fnResolve, fnReject) {
			jQuery.ajax({
				url: sap.ui.require.toUrl("mis/common/controls/reportvariables/" + sFragmentName + ".fragment.xml"),
				dataType: "text",
				success: function(sData) {
					fnResolve(sap.ui.xmlfragment({
						id: this.getId() + "-content",
						fragmentContent: sData
					}, this));
				}.bind(this),
				error: fnReject
			});
		}.bind(this)).then(this._exchangeContent.bind(this));
	};


	VariableDialog.prototype._getDefaultFilters = function() {
		return VariableValueHelper.getDefaultFilters(this);
	};

	return VariableDialog;

});