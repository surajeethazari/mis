sap.ui.define([
	"mis/common/controller/BaseController",
	"mis/common/textObject/formatter",
	"sap/m/MessageToast",
	"sap/ui/model/Filter",
	"sap/ui/model/Sorter",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Toolbar",
	"sap/m/ToolbarSpacer",
	"sap/m/Title",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"sap/m/UploadCollectionItem",
	"sap/m/UploadCollectionParameter",
	"sap/m/ObjectAttribute",
	"mis/common/constants/constants",
	"mis/common/models/ErrorHandler",
	"mis/common/util/MISDevice"
], function(BaseController, formatter, MessageToast, Filter, Sorter, Button, Dialog, Toolbar, ToolbarSpacer, Title, JSONModel,
	MISRouter, UploadCollectionItem, UploadCollectionParameter, ObjectAttribute, constants, ErrorHandler, MISDevice) {
	"use strict";

	//TODO cleanup dependencies when not used

	let IVTargetController = BaseController.extend("mis.features.indicatorVariantDetail.IVTarget", {
		_formatter: formatter,
		_bCanceled: false,

		onInit: function() {
			BaseController.prototype.onInit.apply(this);
			this._oDialogModel = new JSONModel({
				sIVTarget: null
			});
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

		_showSuccessMessage: function(sMsg) {
			MessageToast.show(sMsg);
		},

		_initializeDialog: function(oView, oODataModel, oCallerView, oCallingObject, fnAfterDialogClose) {
			let oBundle = oCallerView.getModel("i18n").getResourceBundle();
			this._oCallingObject = oCallingObject;
			let that = this;
			this._oODataModel = oODataModel;
			this._oCallerView = oCallerView;

			this._oDialogModel.setProperty("/sIVTarget", this._oCallingObject.IVTarget);

			// Start the Dialog
			this._oDialog = new Dialog({
				busyIndicatorDelay: 0,
				content: oView,
				verticalScrolling: false,
				contentHeight: "80px",
				contentWidth: "60%",
				showHeader: true,
				draggable: true,
				resizable: true,
				title: oBundle.getText("appSetTargetButtonText"),
				horizontalScrolling: false,
				afterClose: function() {
					that._oDialog.destroy();
					that._oDialog = null;

					if (fnAfterDialogClose && typeof(fnAfterDialogClose) === "function") {
						fnAfterDialogClose(that._bCanceled);
					}
				},
				buttons: [new Button({
					text: oBundle.getText("generalSaveButtonText"),
					press: function() {
						that._bCanceled = false;
						that._onSavePressed();
					}
				}), new Button({
					text: oBundle.getText("generalCancelButtonText"),
					press: function() {
						that._oODataModel.resetChanges();
						that._bCanceled = true;
						that._oDialog.close();
					}
				})]
			});
			this._oDialog.addStyleClass("sapUiNoContentPadding");
			this._oDialog.addStyleClass(MISDevice.getContentDensityClass());
			oCallerView.addDependent(this._oDialog);
			this._oDialog.setModel(this._oDialogModel, "dialogModel");
		},

		showInDialog: function() {
			this._oDialog.open();
		},

		_onSavePressed: function() {
			this.getView().setBusy(true);

			let sIVTarget = this._oDialogModel.getProperty("/sIVTarget");

			this._oDialog.setBusy(true);
			this._oODataModel.callFunction("/SetIVTargetText", {
				method: "POST",
				urlParameters: {
					IndicatorVariantID: this._oCallingObject.ID,
					MISSolutionID: this._oCallingObject.MISSolutionID,
					OrgID: this._oCallingObject.OrgID,
					IVTarget: sIVTarget
				},
				success: function() {
					this._oDialog.setBusy(false);
					this._showSuccessMessage(this.getModel("i18n").getResourceBundle().getText(
						"successMessageChangesSaved"));
					this._oDialog.close();
				}.bind(this),
				error: function(oError) {
					this._oDialog.setBusy(false);
					let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
					this.showErrorMessage(oErrorDetails.sMessage);
				}.bind(this)
			});
		}
	});

	IVTargetController.createDialog = function(oODataModel, oCallerView, oCallingObject, fnAfterDialogClose) {
		let sViewPath = "mis.features.indicatorVariantDetail.IVTarget";
		let oView = sap.ui.xmlview(sViewPath);
		let oController = oView.getController();
		oController._initializeDialog(oView, oODataModel, oCallerView, oCallingObject, fnAfterDialogClose);

		return oController;
	};

	return IVTargetController;
});