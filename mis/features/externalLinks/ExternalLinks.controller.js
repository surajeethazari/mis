sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/ui/model/json/JSONModel",
	"sap/m/Popover",
	"sap/m/Button",
	"mis/common/models/ErrorHandler"
], function(PopoverController, JSONModel, Popover, Button, ErrorHandler) {
	"use strict";


	let ExternalLinksController = PopoverController.extend("mis.features.externalLinks.ExternalLinks", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_sPath: null,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////


		onInit: function() {
			PopoverController.prototype.onInit.apply(this, arguments);
			this._oViewModel = new JSONModel({
				bEditAllowed: true,
				bAuthEdit: true,
				Description: "",
				Link: ""
			});
			this.getView().setModel(this._oViewModel, "viewModel");

		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		openDialog: function(oEvent) {
			this._setBlurCloseProtection(true);
			this._oDialog.open();
		},

		closeDialog: function(oEvent) {
			this._getDialog().close();
		},

		getDialog: function() {
			// create dialog lazily
			if (!this._oDialog) {
				// create dialog via fragment factory
				this._oDialog = sap.ui.xmlfragment(this.getView().getId(),
					"mis.features.externalLinks.NewExternalLinkDialog", this);
				this.getView().addDependent(this._oDialog);
			}
			return this._oDialog;
		},

		loadExternalLinks: function(sPath) {
			this._sPath = sPath;
			this._bindList(sPath);
			this._oViewModel.setProperty("/bEditAllowed", this.getEditAllowed());
			this._oViewModel.setProperty("/bAuthEdit", this.getAuthEdit());
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindList: function(sPath) {
			let oLinks = this.getView().byId("externalLinksList");
			oLinks.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.externalLinks.ExternalLinksListItem", this);
			oLinks.bindAggregation("items", {
				path: sPath,
				template: oTemplate
			});
			oLinks.getBinding("items").refresh();
		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		/////////////////////////////////////////////////////////////////////////////

		onSaveNewLink: function(oEvent) {
			let sValue = this._oViewModel.getProperty("/Link");
			let sDescription = this._oViewModel.getProperty("/Description");

			if (!this.isValid(sValue)) {
				return;
			}

			let oODataModel = this.getView().getModel();
			this._oDialog.setBusy(true);

			if (sValue.indexOf("://") < 0) {
				sValue = "http://" + sValue; // This really should be "https://"
			}

			let oData = {
				"Link": sValue,
				"Description": sDescription
			};
			oODataModel.create(this._sPath, oData, {
				success: function() {
					this._oDialog.setBusy(false);
					this._fireCountChanged();
					this._oDialog.close();
					//set fields to empty for dialog
					this._oViewModel.setProperty("/Link", "");
					this._oViewModel.setProperty("/Description", "");
					this._setBlurCloseProtection(false);
				}.bind(this),
				error: function(oError) {
					this._oDialog.setBusy(false);
					ErrorHandler.redirectMessages(this._oViewModel, oError, "", []);
				}.bind(this)
			});
		},

		isValid: function(sValue) {
			let oLinkInput = this.byId("linkInput");
			if (sValue.trim() === "") {
				oLinkInput.setValueState(sap.ui.core.ValueState.Error);
				oLinkInput.setValueStateText("Enter a URL/Link");
				return false;
			} else {
				oLinkInput.setValueState(sap.ui.core.ValueState.None);
				oLinkInput.setValueStateText("");
			}
			return true;
		},

		onCancelNewLink: function(oEvent) {
			this._oDialog.close();
			this._setBlurCloseProtection(false);
		},

		onDeleteLink: function(oEvent) {
			let that = this;
			let oButton = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oAddLinkButton = this.byId("addLinkButton");

			//focusing the list did not work, so we focus something
			//else on the popover to prevent the popover from closing
			// when the listitem looses focus
			oAddLinkButton.focus();
			oModel.remove(oButton.getBindingContext().getPath(), {
				success: function() {
					that._fireCountChanged();
				}
			});
		},

		onAddLink: function(oEvent) { //TODO remove after design is final
			//open dialog amodel
			this.getDialog(); // Make sure Dialog exists
			this.openDialog(oEvent);
			return;
		},

		_formatterLink: function(sDescription, sLink) {
			return sDescription ? sDescription : sLink;
		}
	});

	ExternalLinksController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.externalLinks.ExternalLinks",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return ExternalLinksController;
});