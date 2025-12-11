sap.ui.define([
	"sap/ui/base/Object",
	"sap/m/MessageBox",
	"sap/ui/core/Icon",
	"sap/ui/core/MessageType",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/base/Log",
	"mis/common/controls/MessageLayout",
	"sap/ui/core/message/Message",
	"mis/common/util/MISDevice"
], function(UI5Object, MessageBox, Icon, MessageType, MessageToast, JSONModel, Button, Dialog, Text, Log, MessageLayout, Message,
	MISDevice) {
	"use strict";


	let mErrorTypes = {
		"error": sap.ui.core.MessageType.Error,
		"warning": sap.ui.core.MessageType.Warning,
		"success": sap.ui.core.MessageType.Success,
		"info": sap.ui.core.MessageType.Information
	};

	let mTypePriority = {
		None: 1,
		Success: 2,
		Information: 2,
		Warning: 3,
		Error: 4
	};
	let mPrio2ValueState = {
		1: "None",
		2: "Success",
		3: "Warning",
		4: "Error"
	};

	let bAllowModification = true;

	/*
		Error handler for oData model.
	 */
	let ErrorHandler = UI5Object.extend("mis.common.models.ErrorHandler", {

		/**
		 * Known backend message codes and what to do with them
		 */
		_mKnownMessageCodes: {
			// Format: code => value
			// - If value is set to true, this means that the error will be handled somewhere else but stays in the MessageModel
			// - If value is set to false, this means that the error will be handled somewhere else and should not be kept in the messageModel
			// - If the value is a function, the message can be processed inside
			// - If the value is a string, navigate to the target provided
			// - If the value is undefined, it will be handled like an unknown error. This is used to document the existence of the error-code here

			"/NEWMIS/API_MESSAGES/095": "notAuthorized", // Not allowed to access object with that ID
			"/NEWMIS/API_MESSAGES/075": "notAuthorized", // Not allowed to access object list for that OrgUnit

			"/NEWMIS/CX_EXCEPTIONS": false, // Default inner error when the error has no target - ignored

			"005056A509B11EE1B9A8DBD9EA7BB778": false,
			"0050569259751EE4BA9710043F8A5115": false, // Internal Server Error when ID is too long

			"/NEWMIS/API_MESSAGES/003": false,
			"/NEWMIS/API_MESSAGES/013": false,
			"/NEWMIS/API_MESSAGES/327": false, // DS, QueryVHSet - QueryID not found
			"/NEWMIS/API_MESSAGES/399": false, // Missing BW Authority, DS Queries


			"/NEWMIS/API_MESSAGES/825": true, // Mandatory field not filled
			"/NEWMIS/API_MESSAGES/012": true, // Mandatory field not filled
			"/NEWMIS/API_MESSAGES/850": true, // Mandatory field not filled
			"/NEWMIS/API_MESSAGES/018": true, // field not valid
			"/NEWMIS/API_MESSAGES/027": true, // Startdate not filled
			"/NEWMIS/API_MESSAGES/034": true, // StartDate not valid
			"/NEWMIS/API_MESSAGES/035": true, // etag error for textobject
			"/NEWMIS/API_MESSAGES/036": true,
			"/NEWMIS/API_MESSAGES/041": true, // Subject too long
			"/NEWMIS/API_MESSAGES/044": true, // Textobject cannot be shared with its own OrgUnit
			"/NEWMIS/API_MESSAGES/049": true, // Action - PerspectiveID no longer valid
			"/NEWMIS/API_MESSAGES/054": true, // IndicatorSetup - https check failed


			"/NEWMIS/API_MESSAGES/063": true, // Riks - invalid probability percentage
			"/NEWMIS/API_MESSAGES/125": true, // reportDefinition - select at least one solution
			"/NEWMIS/API_MESSAGES/126": true, // reportDefinition - select at least one report type
			"/NEWMIS/API_MESSAGES/119": true, // reportDefinition - owner id missing
			"/NEWMIS/API_MESSAGES/127": true, // reportDefinition - perspective id for partner reports or A2A
			"/NEWMIS/API_MESSAGES/130": true, // etag error for report definition
			"/NEWMIS/API_MESSAGES/131": true, // Downside Impact outside allowed Range
			"/NEWMIS/API_MESSAGES/132": true, // The downside impact  has decimal values
			"/NEWMIS/API_MESSAGES/133": true, // The upside impact  has decimal values
			"/NEWMIS/API_MESSAGES/139": true, // Invalid PerspectiveID for Indicator
			"/NEWMIS/API_MESSAGES/141": true, // PIV - report type problem
			"/NEWMIS/API_MESSAGES/143": true, // PIV - Automatic setting not possible if the generating method is set to Manual
			"/NEWMIS/API_MESSAGES/146": true, // IV - incorrect template
			"/NEWMIS/API_MESSAGES/149": true, // IV - choosen template is not allowed as main report template
			"/NEWMIS/API_MESSAGES/152": true, // reportTemplate - select at least one template
			"/NEWMIS/API_MESSAGES/153": true, // reportTemplate - template for monitoring report
			"/NEWMIS/API_MESSAGES/140": true, // reportTemplate - PR / WR Allowed
			"/NEWMIS/API_MESSAGES/142": true, // Indicator - Generating method Manual invalid based on the report definition restrictions
			"/NEWMIS/API_MESSAGES/144": true, // Indicator - Manual setting not possible based on report definition restrictions.

			"/NEWMIS/API_MESSAGES/150": true, // Indicator - Report template not valid
			"/NEWMIS/API_MESSAGES/151": true, // Indicator - Target Forecast Report template not valid
			"/NEWMIS/API_MESSAGES/156": true, // Indicator Variant - Template date range not valid
			"/NEWMIS/API_MESSAGES/159": true, // Indicator Variant - Template not valid for solution
			"/NEWMIS/API_MESSAGES/160": true, // Indicator -
			"/NEWMIS/API_MESSAGES/157": true, // IndicatorVariant - report definition problem
			"/NEWMIS/API_MESSAGES/168": true, // Report Template - start or enddate problem

			"/NEWMIS/API_MESSAGES/174": true, // Indicator Wiz - Drilldown template cannot be used for missolution
			"/NEWMIS/API_MESSAGES/176": true, // Indicator Wiz - Drilldown date validation
			"/NEWMIS/API_MESSAGES/177": true, // Indicator Wiz - Forecast date validation

			"/NEWMIS/API_MESSAGES/181": true, // Report Template - reportID
			"/NEWMIS/API_MESSAGES/186": true, // Report Template - enddate problem

			"/NEWMIS/API_MESSAGES/194": true, // Indicator - StartDate to early
			"/NEWMIS/API_MESSAGES/195": true, // Indicator - EndDate stuff

			"/NEWMIS/API_MESSAGES/234": true, // Report Definition Status is To be Approved.
			"/NEWMIS/API_MESSAGES/237": true, // Indicator - The report definition doesn't support 'External Ref.' generating method.
			"/NEWMIS/API_MESSAGES/251": true, // Meeting - StartTime problem
			"/NEWMIS/API_MESSAGES/250": true, // Meeting - EndTime problem
			"/NEWMIS/API_MESSAGES/252": true, // Meeting - EndTime problem
			"/NEWMIS/API_MESSAGES/260": true, // Action - Tasks - Comment too long
			"/NEWMIS/API_MESSAGES/261": true, // Meeting - Owner field is needed

			"/NEWMIS/API_MESSAGES/281": true, // ReportTEmplate - Publishing only for main template
			"/NEWMIS/API_MESSAGES/284": true, // Risk - upside probability
			"/NEWMIS/API_MESSAGES/290": true, // Risk - Description length
			"/NEWMIS/API_MESSAGES/289": true, // ReportTEmplate - report def status does not allow template creation
			"/NEWMIS/API_MESSAGES/291": true, // ReportTEmplate - publishing mode stuff
			"/NEWMIS/API_MESSAGES/292": true, // Risk - downside impact
			"/NEWMIS/API_MESSAGES/293": true, // Risk - downside impact


			"/NEWMIS/API_MESSAGES/337": true, // Action Invalid Perspective
			"/NEWMIS/API_MESSAGES/428": true, // Risk - Missing RiskType

			"/NEWMIS/API_MESSAGES/452": true, // Finding date is not within activity date range, pls check Start/End date

			"/NEWMIS/API_MESSAGES/466": true,
			"/NEWMIS/API_MESSAGES/467": true, // Activity - Missing PersonResp
			"/NEWMIS/API_MESSAGES/499": true, // Activity - Assurance Provider not filled


			//ReportTemplate change of publishing group, message should be handled as info message that is shown in a modal dialog
			"/NEWMIS/API_MESSAGES/312": function(oMessage, oErrorHandler) {
				oMessage.type = "";
				oErrorHandler._showUnhandledMessage(oMessage, "sap-icon://hint", "Information");
			},

			"/IWBEP/CM_MGW_RT/022": true, // Invalid PerspectiveID

			"/IWCOR/CX_DS_EP_PROPERTY_ERROR/005056A509B11ED1BF822D2D09171A04": true,

			"/NEWMIS/CLIENT/001": true, // Converted client side message
			"/NEWMIS/CLIENT/002": true, // Manual publishing error message
			"/NEWMIS/CLIENT/003": true, // Unknown client error
			"/NEWMIS/CLIENT/004": true, // DS Query not found
			"/NEWMIS/CLIENT/005": undefined, // Table Search Link: Link invalid, could not be parsed
			"/NEWMIS/CLIENT/006": true, // Mass Variable Change Error
			"/NEWMIS/CLIENT/007": undefined, // Access Restriction manual error (no user added with restriction type 3)
			"/NEWMIS/CLIENT/008": undefined, // Attachment upload error
			"/NEWMIS/CLIENT/009": undefined, // Card option value error
			"/NEWMIS/CLIENT/010": undefined, // Cannot add duplicate group ID for CardLayout
			"/NEWMIS/CLIENT/011": undefined, // Screen not optimized for mobile device
			"/NEWMIS/CLIENT/012": undefined, // Risk does not need to be re-published
			"/NEWMIS/CLIENT/013": true, // Due date of Task is after action due date
			"/NEWMIS/CLIENT/014": true, // Mandatory textobject details field not filled



			// Special case: We know this one but still want to show it in a popup in certain situations
			"/NEWMIS/API_MESSAGES/299": undefined, // Missing BW Authority
			"/NEWMIS/API_MESSAGES/007": undefined, // OrgID not in Tree


			// Temporary fix for StorageSet
			"/IWBEP/CX_MGW_BUSI_EXCEPTION": false,
			"SY/530": false
		},

		/**
		 * Handles application errors by automatically attaching to the model events and displaying errors when needed.
		 * @class
		 * @param {sap.ui.core.UIComponent} oComponent reference to the app's component
		 * @public
		 * @alias mis.controller.ErrorHandler
		 */
		constructor: function(oComponent) {
			this._oResourceBundle = oComponent.getModel("i18n").getResourceBundle();
			this._oComponent = oComponent;
			this._oModel = oComponent.getModel();
			this._bMessageOpen = false;
			this._sErrorText = this._oResourceBundle.getText("errorText");

			this._aKnownMessages = [];
			this._unhandledMessages = [];
			this._oMessageModel = sap.ui.getCore().getMessageManager().getMessageModel();
			this._oMessageModel.bindList("/").attachChange(this._onMessageChange.bind(this));

			this._oModel.attachMetadataFailed(function(oEvent) {
				let oParams = oEvent.getParameters();
				this._showMetadataError(oParams.response);
			}, this);

		},

		/**
		 * Sets the handler function for a specific message code.
		 *
		 * @param {string} sMessageCode The message code.
		 * @param {function} fnHandler The function that should be called.
		 */
		setHandlerFunction: function(sMessageCode, fnHandler) {
			if (typeof fnHandler === "function") {
				this._mKnownMessageCodes[sMessageCode] = fnHandler;
			}
		},

		/**
		 * Deletes the handler function for a specific message code.
		 *
		 * @param {string} sMessageCode The message code.
		 */
		removeHandlerFunction: function(sMessageCode) {
			delete this._mKnownMessageCodes[sMessageCode];
		},

		_onMessageChange: function(oEvent) {
			let aNewMessages = this._oMessageModel.getData().filter(function(oMessage) {
				return this._aKnownMessages.indexOf(oMessage) === -1;
			}.bind(this));

			for (let i = 0; i < aNewMessages.length; i++) {
				let oMessage = aNewMessages[i];
				this._aKnownMessages.push(oMessage);
				this._handleNewMessage(oMessage);
			}
		},

		/**
		 * Converts the given control message to a model message if there is a binding for the target path
		 *
		 * @param {sap.ui.core.message.Message} oMessage - The message to be converted
		 * @returns {void}
		 */
		_convertControlMessage: function(oMessage) {
			let sTarget = oMessage.getTarget();
			if (!sTarget) {
				return;
			}


			let iSlashPos = sTarget.indexOf("/");
			let sId = sTarget.substr(0, iSlashPos);
			let sProperty = sTarget.substr(iSlashPos + 1);
			let oControl = sap.ui.getCore().byId(sId);

			if (!oControl) {
				return;
			}

			let oBindingInfo = oControl.getBindingInfo(sProperty);
			if (!oBindingInfo) {
				return;
			}

			let oModel = oBindingInfo.binding.getModel();
			let sPath = oModel.resolve(oBindingInfo.binding.getPath(), oBindingInfo.binding.getContext());

			sap.ui.getCore().getMessageManager().removeMessages(oMessage);

			// Due to a Bug in UI5 we cannot re-use the message
			// oMessage.setMessageProcessor(oModel);
			// oMessage.setTarget(sPath);
			let oNewMessage = new Message({
				message: oMessage.getMessage(),
				description: oMessage.getDescription(),
				descriptionUrl: oMessage.getDescriptionUrl(),
				// additionalText: oMessage.getAdditionalText(), // Not available in 1.38
				type: oMessage.getType(),
				technical: oMessage.getTechnical(),
				persistent: oMessage.getPersistent(),
				code: "/NEWMIS/CLIENT/001",
				processor: oModel,
				target: sPath
			});

			sap.ui.getCore().getMessageManager().addMessages(oNewMessage);
			oControl.attachEventOnce("validationSuccess", function() {
				oNewMessage.setPersistent(false);
				sap.ui.getCore().getMessageManager().removeMessages(oNewMessage);
			});
		},

		_handleNewMessage: function functionName(oMessage) {
			let sMessageHandling = typeof this._mKnownMessageCodes[oMessage.code];
			if (sMessageHandling === "function") {
				this._mKnownMessageCodes[oMessage.code](oMessage, this);
				sap.ui.getCore().getMessageManager().removeMessages(oMessage);
			} else if (sMessageHandling === "string") {
				this._navigateForMessage(oMessage);
			} else if (this._mKnownMessageCodes[oMessage.code] === true) {
				oMessage.setPersistent(true); // All Messages from our backend are transient
				return;
			} else if (this._mKnownMessageCodes[oMessage.code] === false) {
				sap.ui.getCore().getMessageManager().removeMessages(oMessage);
			} else if (oMessage.type === MessageType.Success || oMessage.type === MessageType.Information) {
				this._showInfoMessage(oMessage);
			} else if (oMessage.getMessageProcessor() instanceof sap.ui.core.message.ControlMessageProcessor) {
				this._convertControlMessage(oMessage);
				return;
			} else {
				oMessage.setPersistent(true); // All Messages from our backend are transient
				this._showUnhandledMessage(oMessage);
				return;
			}
		},

		_navigateForMessage: function(oMessage) {
			this._oComponent.getRouter().getTargets().display(this._mKnownMessageCodes[oMessage.code], {
				message: oMessage
			});
		},

		/**
		 * When something unexpected happens, show a modal dialog that forces the user to acknowledge the problem.
		 *
		 * @param {sap.ui.message.Message} oMessage - The unhandled message to be shown in a model dialog
		 * @param {string} sMessageBoxIconURI - optional, the icon of the message dialog, see error code 312,
		 *                                    	only used if this is the only message that will be shown in the dialog
		 * @param {string} sMessageBoxTitle - optional, the title of the message dialog, see error code 312
		 *                                    	only used if this is the only message that will be shown in the dialog
		 */
		_showUnhandledMessage: function(oMessage, sMessageBoxIconURI, sMessageBoxTitle) {
			this._unhandledMessages.push(oMessage);

			clearTimeout(this._unhandledMessageTimeout);
			/* eslint-disable sap-timeout-usage */
			// Allow higher timeout so we can still do something before they are shown
			this._unhandledMessageTimeout = setTimeout(function() {
				// Remove duplicates
				let aAllMessages = this._oMessageModel.getProperty("/");
				let aMessages = [];
				let fnTest = function(oUnhandledMsg, oMsg) {
					return (
						oUnhandledMsg.getCode() === oMsg.getCode() &&
						oUnhandledMsg.getMessage() === oMsg.getMessage()
					);
				};

				for (let i = 0; i < this._unhandledMessages.length; ++i) {
					let bNoDuplicate = !aMessages.some(fnTest.bind(null, this._unhandledMessages[i]), this);
					let bStillActive = aAllMessages.indexOf(this._unhandledMessages[i]) > -1;
					if (bNoDuplicate && bStillActive) {
						aMessages.push(this._unhandledMessages[i]);
						this._unhandledMessages[i].setPersistent(false);
					}
				}

				sap.ui.getCore().getMessageManager().removeMessages(this._unhandledMessages);
				this._unhandledMessages = [];

				if (aMessages.length > 0) {
					this._showMessages(aMessages, sMessageBoxIconURI, sMessageBoxTitle);
				}
			}.bind(this), 100);
			/* eslint-enable sap-timeout-usage */
		},

		/**
		 * show a modal dialog. depending on the messages the title and icon of the dialog changes.
		 * the most severe priority wins.
		 *
		 * @param {array} aMessages - The unhandled messages to be shown in a model dialog
		 * @param {string} sMessageBoxIconURI - optional, the icon of the message dialog, see error code 312,
		 *                                    	only used if this is the only message that will be shown in the dialog
		 * @param {string} sMessageBoxTitle - optional, the title of the message dialog, see error code 312
		 *                                    	only used if this is the only message that will be shown in the dialog
		 */
		_showMessages: function(aMessages, sMessageBoxIconURI, sMessageBoxTitle) {
			let iType = 1;
			aMessages.forEach(function(oMessage) {
				let sType = oMessage.getType();
				if (mTypePriority[sType] > iType) {
					iType = mTypePriority[sType];
				}
			});

			let sValueState = mPrio2ValueState[iType];

			let oDialog = new Dialog({
				title: sValueState,
				type: "Message",
				state: sValueState,
				content: new MessageLayout({
					messages: aMessages
				}),
				beginButton: new Button({
					text: "OK",
					press: function() {
						oDialog.close();
					}
				}),
				afterClose: function() {
					oDialog.destroy();
				}
			});

			//allow overwriting the title and icon on of the messagebox
			//see errorCode 312
			if (sMessageBoxIconURI && aMessages.length === 1) {
				oDialog.setIcon(sMessageBoxIconURI);
				oDialog.setTitle(sMessageBoxTitle);
			}

			oDialog.addStyleClass(MISDevice.getContentDensityClass());
			oDialog.addStyleClass("misMessageDialog");

			oDialog.open();
		},


		/**
		 * Shows a simple message toast for information and success messages an removes the message
		 *
		 * @param {sap.ui.message.Message} oMessage - The message that should just be shown as a temporary message overlay
		 */
		_showInfoMessage: function(oMessage) {
			MessageToast.show(oMessage.message);

			setTimeout(function() {
				// The message has been shown to the user, it can be safely removed from the message manager
				oMessage.setPersistent(false); // Make removable
				sap.ui.getCore().getMessageManager().removeMessages(oMessage);
			}, 0);
		},

		/**
		 * Shows a {@link sap.m.MessageBox} when the metadata call has failed.
		 * The user can try to refresh the metadata.
		 * @param {string} sDetails a technical error to be displayed on request
		 * @private
		 */
		_showMetadataError: function(sDetails) {
			MessageBox.error(
				this._sErrorText, {
					// id: "metadataErrorMessageBox",
					details: sDetails,
					styleClass: this._oComponent.getContentDensityClass(),
					actions: [MessageBox.Action.RETRY, MessageBox.Action.CLOSE],
					onClose: function(sAction) {
						if (sAction === MessageBox.Action.RETRY) {
							this._oModel.refreshMetadata();
						}
					}.bind(this)
				}
			);
		}

	});

	/**
	 * Removes all messages from the MessageModel that have a target beginning with the given path
	 *
	 * @param {string} sBindingPath - The path(-prefix) that defines which messages should be removed
	 * @param {array} aIgnoredTargets - The messages that should not be removed
	 * @returns {void}
	 * @public
	 */
	ErrorHandler.removeMessagesForPath = function(sBindingPath, aIgnoredTargets) {
		if (!bAllowModification) {
			return;
		}

		let aMessages = [];
		sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/").forEach(function(oMessage) {
			let sTarget = oMessage.getTarget();
			if (!sTarget || (aIgnoredTargets && aIgnoredTargets.indexOf(sTarget) > -1)) {
				return; // continue
			}

			if (sTarget && sTarget.indexOf(sBindingPath) === 0) {
				oMessage.setPersistent(false); // Can only be removed if not persistent
				aMessages.push(oMessage);
			}
		});
		sap.ui.getCore().getMessageManager().removeMessages(aMessages);
	};

	/**
	 * Removes all messages from the MessageModel that have a target beginning with the given path (fromt he context)
	 * Proxy for the removeMessagesForPath method
	 *
	 * @param {object} oContext - The binding context that contains the path
	 * @param {array} aIgnoredTargets - The messages that should not be removed
	 * @returns {void}
	 * @public
	 */
	ErrorHandler.removeMessagesForContext = function(oContext, aIgnoredTargets) {
		if (!oContext) {
			return;
		}

		ErrorHandler.removeMessagesForPath(oContext.getPath(), aIgnoredTargets);
	};


	/**
	 * Removes all messages from the MessageModel that have the given model as processor.
	 *
	 * @param {sap.ui.model.Model} oModel - The model which should be cleared of messages
	 * @returns {void}
	 * @public
	 */
	ErrorHandler.removeMessagesForModel = function(oModel) {
		if (!bAllowModification) {
			return;
		}

		let aMessages = [];
		sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/").forEach(function(oMessage) {
			if (oMessage.processor === oModel) { // oMessage.getProcessor() is missing in UI5 1.38
				oMessage.setPersistent(false); // Can only be removed if not persistent
				aMessages.push(oMessage);
			}
		});
		sap.ui.getCore().getMessageManager().removeMessages(aMessages);
	};

	/*
		this is used in TextObjectDetailController and WeeklyReportDetailController
		to show the error message for Etag problems
	 */
	ErrorHandler.parseErrorResponse = function(oParameter) {
		let sMessage = "",
			sDetails = "",
			oParameters = null,
			oError = {};
		oParameters = oParameter.getParameters ? oParameter.getParameters() : oParameter;
		sMessage = oParameters.message || (oParameters.response ? oParameters.response.message : "");
		sDetails = oParameters.responseText || (oParameters.response ? oParameters.response.responseText : "");

		if (!sDetails) {
			sDetails = oParameter.response ? oParameter.response.body : "";
		}

		if ((sDetails || "").startsWith("{\"error\":")) {
			let oErrModel = new JSONModel();
			oErrModel.setJSON(sDetails);
			sMessage = oErrModel.getProperty("/error/message/value");
		}

		oError.sDetails = sDetails;
		oError.sMessage = sMessage;
		return oError;
	};


	/*
		this is used in TextObjectDetailController and IndicatorWizard to enable
		display of error messages in valueStateGrid, valueStateSelect and input controls.
	 */
	ErrorHandler.redirectMessages = function(oModel, mResponse, sBindingPath, aTargets, bIncludeTargets) {
		if (!bAllowModification) {
			return;
		}

		let aErrors;
		try {
			const mErrorContainer = JSON.parse(mResponse.responseText).error;
			if (Array.isArray(mErrorContainer.innererror.errordetails)) {
				if (mErrorContainer.innererror.errordetails.length === 0) {
					// Some gateway errors dont have errordetails
					aErrors = [{
						code: mErrorContainer.code,
						message: mErrorContainer.message.value
					}];
				} else {
					aErrors = mErrorContainer.innererror.errordetails;
				}
			} else {
				aErrors = [];
			}

		} catch (ex) {
			// Returned string is not an odata error response
			Log.error("Invalid Error-response from OData back end");
			return;
		}


		let sBracketPos = sBindingPath.indexOf("(");
		let sSetPath = sBracketPos >= 0 ? sBindingPath.substr(0, sBracketPos) : sBindingPath;
		ErrorHandler.removeMessagesForPath(sSetPath);

		aErrors.forEach(function(mError) {
			if (aTargets) {
				let bTargetMatch = aTargets.indexOf(mError.target) > -1;

				if (!bIncludeTargets && bTargetMatch) {
					return; // continue
				} else if (bIncludeTargets && !bTargetMatch) {
					return; // continue
				}
			}

			// Problem: If an error happens upon creation of a new entity an invalid Target is set on the message
			// An error for property "xxx" on "/ActionSet" will lead to target "/ActionSetxxx" as there is no property
			// "xxx" on the set itself, "/ActionSet/xxx" would be equally wrong

			// ErrorHandler.removeMessagesForPath(sSetPath + mError.target); // Remove original message with wront target for this error

			// Try to convert the error type so it matches UI5 error types - set to error as default
			mError.type = mErrorTypes[mError.type] || mError.type || sap.ui.core.MessageType.Error;
			mError.processor = oModel;
			mError.target = sBindingPath + "/" + mError.target;
			sap.ui.getCore().getMessageManager().addMessages(new sap.ui.core.message.Message(mError));
		});

	};

	ErrorHandler.createErrorForPropertyBinding = function(oBinding, sMessage) {
		ErrorHandler.createErrorForContext(oBinding.getContext(), oBinding.getPath(), sMessage);
	};

	ErrorHandler.createErrorForContext = function(oContext, sPropertyName, sMessage) {
		sap.ui.getCore().getMessageManager().addMessages(new sap.ui.core.message.Message({
			code: "/NEWMIS/CLIENT/014",
			message: sMessage,
			type: sap.ui.core.MessageType.Error,
			target: oContext.getPath() + "/" + sPropertyName,
			processor: oContext.getModel()
		}));
	};

	ErrorHandler.createErrorForControl = function(oControl, sPropertyName, sMessage) {
		const oControlMessageProcessor = new sap.ui.core.message.ControlMessageProcessor();

		const oBinding = oControl.getBinding(sPropertyName);
		if (!oBinding) {
			sap.ui.getCore().getMessageManager().addMessages(new sap.ui.core.message.Message({
				code: "/NEWMIS/CLIENT/014",
				message: sMessage,
				type: sap.ui.core.MessageType.Error,
				target: "/" + oControl.getId() + "/" + sPropertyName,
				processor: oControlMessageProcessor
			}));
		} else {
			ErrorHandler.createErrorForPropertyBinding(oBinding, sMessage);
		}
	};


	ErrorHandler.enableModification = function() {
		bAllowModification = true;
	};

	ErrorHandler.disableModification = function() {
		bAllowModification = false;
	};


	return ErrorHandler;
});