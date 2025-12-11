sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/ui/model/json/JSONModel",
	"mis/common/constants/constants",
	"sap/m/UploadCollectionItem",
	"sap/m/UploadCollectionParameter",
	"sap/m/ObjectAttribute",
	"sap/base/Log",
	"sap/ui/core/message/Message"
], function(PopoverController, JSONModel, constants, UploadCollectionItem, UploadCollectionParameter, ObjectAttribute, Log, Message) {
	"use strict";

	/*
		Controller for the Attachments.
		Can be used on different text objects because there is no dependency here to a specific
		text object.
		The binding path is given to the controller via the loadAttachments method.
	 */
	let Attachments = PopoverController.extend("mis.features.attachments.Attachments", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////


		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			PopoverController.prototype.onInit.apply(this, arguments);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * Trigger the binding and configuration of the uploadCollection to
		 * the given path.
		 * @param  {string} sPath				path to bind the UploadCollection to
		 * @param  {string} sUploadUrl			the url given to the UploadCollection to do uploads
		 * @param  {int} iMaximumFileSizeMB		the maximum file size in MB allowed for upload
		 */
		loadAttachments: function(sPath, sUploadUrl, iMaximumFileSizeMB) {
			this._bindUploadCollection(sPath, sUploadUrl, iMaximumFileSizeMB);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////


		/**
		 * @param  {string} sPath				path to bind the UploadCollection to
		 * @param  {string} sUploadUrl			the url given to the UploadCollection to do uploads
		 * @param  {int} iMaximumFileSizeMB		the maximum file size in MB allowed for upload.
		 *                                 		larger uploads trigger an error message
		 */
		_bindUploadCollection: function(sPath, sUploadUrl, iMaximumFileSizeMB) {
			let oUploadCollection = this.byId("uploadCollection");
			let oTemplate = new UploadCollectionItem({
				documentId: "{AttachmentID}",
				fileName: "{Description}",
				mimeType: "{MimeType}",
				thumbnailUrl: "{thumbnailUrl}",
				url: "{__metadata/media_src}",
				enableEdit: this.getEditAllowed(),
				enableDelete: this.getEditAllowed(),
				visibleEdit: this.getAuthEdit(),
				visibleDelete: this.getAuthEdit()
			});
			oTemplate.addAttribute(new ObjectAttribute({
				text: "{path: 'CreatedAt', type: 'sap.ui.model.type.DateTime', formatOptions: {style:'short'}}"
			}));
			oTemplate.addAttribute(new ObjectAttribute({
				text: "{CreatedByFirstName} {CreatedByLastName}"
			}));

			oUploadCollection.setUploadUrl(sUploadUrl);
			oUploadCollection.setUploadEnabled(this.getEditAllowed() && this.getAuthEdit());
			oUploadCollection.setMaximumFileSize(iMaximumFileSizeMB);
			oUploadCollection.bindAggregation("items", {
				path: sPath,
				template: oTemplate
			});
			oUploadCollection.getBinding("items").refresh();
		},

		/**
		 * delete a specific attachment
		 * @param  {object} oODataModel   instance of the odata model
		 * @param  {string} sAttachmentID id of the attachment that will be deleted.
		 * @param  {function} fnSuccess     success callback
		 * @param  {function} fnError       error callback
		 */
		_removeAttachment: function(oODataModel, sAttachmentID, fnSuccess, fnError) {
			let oKey = {
				"AttachmentID": sAttachmentID
			};

			let sKey = oODataModel.createKey("/AttachmentSet", oKey);
			oODataModel.remove(sKey, {
				success: fnSuccess,
				error: fnError
			});
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * called when the user tried to upload a file larger then the max file size.
		 * this will trigger an error message.
		 */
		onFileSizeExceed: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this.showErrorMessage(oBundle.getText("errorMessageUploadSizeExceeded"));
			Log.error("Upload file size exceeded", "", "Attachments.controller");
		},

		/**
		 * called from the control before the upload happens.
		 * this is used to store the fileName in the "slug" parameter and use
		 * it in the upload.
		 * @param  {object} oEvent event parameter
		 */
		onBeforeUploadStarts: function(oEvent) {
			let oCustomerHeaderSlug = new UploadCollectionParameter({
				name: "slug",
				value: oEvent.getParameter("fileName")
			});
			oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
			// _busyDialog.open();
		},

		/**
		 * the user clicked on the delete button.
		 * go to modal mode to protect the popover from closing.
		 */
		onBeforeDeleteConfirmation: function() {
			this._setBlurCloseProtection(true);
		},

		/**
		 * the user canceled the deletion and the dialog is closed
		 * so switch back to non modal mode.
		 */
		onAfterDeleteConfirmationCancel: function() {
			this._setBlurCloseProtection(false);
		},

		/**
		 * called when the user triggers the deletion of a file.
		 * calls the remove function in the oData model.
		 * @param  {[type]} oEvent [description]
		 */
		onFileDeleted: function(oEvent) {
			let that = this;
			let oCollectionItem = oEvent.getParameter("item");
			let oAttachmentObj = oCollectionItem.getBindingContext().getObject();
			let oODataModel = this.getView().getModel();

			//TODO handle success and error, lock screen and so

			this._removeAttachment(oODataModel,
				oAttachmentObj.AttachmentID,
				function onSuccess() {
					that._setBlurCloseProtection(false);
					that._fireCountChanged();
				},
				function onError() {
					that._setBlurCloseProtection(false);
				});
		},

		/**
		 * called when the user uploads, changes, or removes an attachment.
		 * used to manually set the csrf token to the request headers
		 * because the control does not do that automatically.
		 * @param  {object} oEvent event parameter
		 */
		onChange: function(oEvent) {
			let oODataModel = this.getView().getModel();
			// Stellen das CSRF Token wenn ein File hinzugefügt ist
			let oUploadCollection = oEvent.getSource();
			let oCustomerHeaderToken = new UploadCollectionParameter({
				name: "x-csrf-token",
				value: oODataModel.getSecurityToken()
			});
			oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
		},

		/**
		 * called when the user renames a file.
		 * the real filename is not changed.
		 * @param  {object} oEvent event parameter
		 */
		onFileRenamed: function(oEvent) {
			let oCtx = oEvent.getParameter("item").getBindingContext();
			let oObj = oCtx.getObject();

			let oData = {
				"Description": oObj.Description
			};
			let fnCallback = function() {
				jQuery.sap.focus(this.getView().getDomRef());
			}.bind(this);

			oCtx.getModel().update(oCtx.getPath(), oData, {
				success: fnCallback,
				error: fnCallback
			});
		},

		/**
		 * called from the control when the upload is finised.
		 * used to update the binding because this does not happen automatically.
		 * (remember the manual csrf and upload URL)
		 * @param  {object} oEvent event parameter
		 */
		onUploadComplete: function(oEvent) {
			let oUploadCollection = oEvent.getSource();

			// mParameters? What the actual F$%K?
			let mParameters = oEvent.getParameter("mParameters");
			if (mParameters.status >= 400) {
				let oError = new DOMParser().parseFromString(mParameters.responseRaw, "application/xml");

				let oMessage = new Message({
					type: sap.ui.core.MessageType.Error,
					code: "/NEWMIS/CLIENT/008",
					id: "attachment-upload-" + Date.now(),
					processor: oUploadCollection.getModel(),
					target: "/#INVALID",
					message: oError.querySelector("message").textContent,
					description: oError.querySelector("message").textContent
				});

				sap.ui.getCore().getMessageManager().addMessages([oMessage]);
			}

			let oBinding = oUploadCollection.getBinding("items");
			oBinding.refresh(false);
			this._fireCountChanged();
		}

	});

	Attachments.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange, fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.attachments.Attachments",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);

		return oController;
	};

	return Attachments;
});