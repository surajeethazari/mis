sap.ui.define([
	"../library", "mis/common/util/MISDevice", "mis/common/models/ErrorHandler", "sap/m/MessageBox", "sap/base/strings/formatMessage"
], function(
	library, MISDevice, ErrorHandler, MessageBox, formatMessage
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	class TextObjectHelper {

		static getInstance() {
			return TextObjectHelper._instance;
		}

		static initialize(oODataModel, oI18NModel) {
			TextObjectHelper._instance = new TextObjectHelper(oODataModel, oI18NModel);
		}

		constructor(oODataModel, oI18NModel) {
			this._oModel = oODataModel;
			this._oI18NModel = oI18NModel;
			this._oI18NBundle = oI18NModel.getResourceBundle();
		}

		////////////////////////////////////////////// Getter and Setter //////////////////////////////////////////////

		//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

		// Uses a create call to update an entity with a deep structure. The ID must be filled in the payload.
		async deepUpdate(sPath, mData, sTextObjectType, bForceOverwrite) {
			mData.ForceUpdate = !!bForceOverwrite;
			return await new Promise((fnResolve, fnReject) => {
				this._oModel.create(sPath, mData, {
					success: fnResolve,
					error: oError => {
						// An error occurred, if this is a simple optimistic locking / e-tag problem, ask the user to overwrite
						if (oError.statusCode === 412) {
							this._confirmOverwrite(sTextObjectType, oError).then(() => {
								// Overwrite
								this.deepUpdate(sPath, mData, sTextObjectType, true).then(fnResolve, fnReject);
							}, () => {
								// Cancel save.
								fnReject(oError);
							});
						} else {
							fnReject(oError);
						}
					}
				});
			});
		}

		async create(sPath, mPayload) {
			return await new Promise((fnResolve, fnReject) => {
				this._oModel.create(sPath, mPayload, {
					success: fnResolve,
					error: fnReject
				});
			});
		}

		// Creates a list structure for our non-OData-conforming MIS-specific deep-create-update-mechanism
		createListStructure(vSource, sPropertyName) {
			if (!vSource) {
				return [];
			}

			if (!Array.isArray(vSource)) {
				if (Array.isArray(vSource.__list)) {
					vSource = vSource.__list.map(sPath => this._oModel.getProperty("/" + sPath));
				} else {
					return [];
				}
			}

			return vSource.map(vEntry => {
				if (typeof vEntry === "string") {
					vEntry = this._oModel.getProperty("/" + vEntry);
				}

				return {
					[sPropertyName]: vEntry[sPropertyName]
				};
			});
		}


		///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

		/////////////////////////////////////////////// Private Methods //////////////////////////////////////////////

		/**
		 * show a confirmation messagebox to confirm if the user wants to overwrite the
		 * text object.
		 * @param {object} oResourceBundle resource bundle
		 * @param {string} sTextObjectTypeName the text object type name
		 * @param {object} oError 	error object form odata save function used to get the error message from the server
		 * @return {Promise} promise that gets fullfilled when the user chooses yes in the
		 *                           confirmation, otherwise it gets rejected
		 */
		async _confirmOverwrite(sTextObjectTypeName, oError) {
			const oErrorDetails = ErrorHandler.parseErrorResponse(oError);

			await this._confirm(
				formatMessage(
					this._oI18NBundle.getText("generalOverwriteConfirmationTitle"), [sTextObjectTypeName]
				),
				oErrorDetails.sMessage + "\n" + formatMessage(
					this._oI18NBundle.getText("generalOverwriteConfirmation"), [sTextObjectTypeName.toLowerCase()]
				)
			);
		}

		async _confirm(sTitle, sMessage) {
			await new Promise((fnResolve, fnReject) => {
				MessageBox.show(sMessage, {
					icon: MessageBox.Icon.QUESTION,
					title: sTitle,
					styleClass: MISDevice.getContentDensityClass(),
					actions: [MessageBox.Action.YES, MessageBox.Action.NO],
					onClose: function(oAction) {
						if (oAction === MessageBox.Action.YES) {
							fnResolve();
						} else {
							fnReject();
						}
					}
				});

			});
		}

	}

	TextObjectHelper._instance = null;


	return TextObjectHelper;

});