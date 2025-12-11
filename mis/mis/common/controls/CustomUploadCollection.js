sap.ui.define([
	"sap/m/UploadCollection",
	"./library"
], function(UploadCollection, library) {
	"use strict";

	/*
	 * custom control that inherits from upload collection.
	 * it hooks into the function that is triggered after the user clicks the delete
	 * button next to an attachment.
	 * the event beforeDeleteConfirmation is fired.
	 * after the confirmation is canceled the event afterDeleteConfirmationCancel is fired.
	 *
	 * this is needed to use the upload collection inside a popover because the 
	 * popover is normally automatically closed when the confirmation dialog is shown, which is not
	 * the behaviour we want.
	 */
	let CustomUploadCollection = UploadCollection.extend("mis.common.controls.CustomUploadCollection", {
		metadata: {
			library: "mis.common.controls",
			properties: {

			},
			aggregations: {
				addButtonTooltip: {
					name: "addButtonTooltip",
					type: "sap.ui.core.TooltipBase",
					altTypes: ["string"],
					multiple: false
				}
			},
			events: {
				beforeDeleteConfirmation: {

				},

				afterDeleteConfirmationCancel: {

				}
			}
		},

		onAfterRendering: function() {
			if (UploadCollection.prototype.onAfterRendering) {
				UploadCollection.prototype.onAfterRendering.apply(this, arguments);
			}
			this._fixToolbar(); //Bug: _hideFileUploaders also hides title and spacer
		},

		/**
		 * Fixes the toolbar: Title and spacer were hidden, when instant upload is disabled
		 */
		_fixToolbar: function() {
			if (!this.getInstantUpload() && !this._toolbarFixAdded) {
				let oToolbar = this.getToolbar();
				oToolbar.addEventDelegate({
					//Reset title and spacer display style after toolbar rendering
					onAfterRendering: function() {
						let aToolbarContent = oToolbar.getContent();
						if (aToolbarContent.length >
							1) { //Just after the second FileUploader was added to the toolbar
							aToolbarContent[0].getDomRef().style.display = "block"; //Title
							aToolbarContent[1].getDomRef().style.display = "block"; //Spacer
						}
					}
				}, this);
				this._toolbarFixAdded = true;
			}
		},

		/**
		 * Sets a new tooltip for the add button. The tooltip can either be a simple string
		 * (which in most cases will be rendered as the <code>title</code> attribute of this
		 * Element) or an instance of {@link sap.ui.core.TooltipBase}.
		 *
		 * If a new tooltip is set, any previously set tooltip is deactivated.
		 *
		 * @param {string|sap.ui.core.TooltipBase} vTooltip - The tooltip to be set on the button
		 * @public
		 */
		setAddButtonTooltip: function(vTooltip) {
			this.setAggregation("addButtonTooltip", vTooltip);
			if (this._getFileUploader && this._getFileUploader() && this._getFileUploader().setTooltip) {
				this._getFileUploader().setTooltip(vTooltip);
			}
		},

		/*
		 * overwrite the function to fire the beforeDeleteConfirmation event
		 */
		_handleDelete: function() {
			this.fireBeforeDeleteConfirmation();

			if (UploadCollection.prototype._handleDelete) {
				UploadCollection.prototype._handleDelete.apply(this, arguments);
			}
		},

		/*
		 * overwrite the function to fire the afterDeleteConfirmationCancel event
		 */
		_onCloseMessageBoxDeleteItem: function(oAction) {
			if (oAction !== sap.m.MessageBox.Action.OK) {
				this.fireAfterDeleteConfirmationCancel();
			}

			if (UploadCollection.prototype._onCloseMessageBoxDeleteItem) {
				UploadCollection.prototype._onCloseMessageBoxDeleteItem.apply(this, arguments);
			}
		},

		renderer: {} //use default UploadCollection renderer
	});

	return CustomUploadCollection;
});