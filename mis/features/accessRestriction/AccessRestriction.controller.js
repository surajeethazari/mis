sap.ui.define([
	"sap/ui/thirdparty/jquery",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/MessageType",
	"sap/ui/core/message/Message",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"sap/m/Button",
	"sap/m/Dialog",
	"mis/common/controller/BaseController",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/util/MessageUtil",
	"mis/common/util/MISDevice"
], function(
	jQuery, JSONModel, MessageType, Message, MessageToast, MessageBox, Button, Dialog, BaseController,
	textObjectsFormatter, constants, ValueHelps, MessageUtil, MISDevice
) {
	"use strict";

	let AccessRestrictionController = BaseController.extend("mis.features.accessRestriction.AccessRestriction", {
		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////
		//_oViewModel: null,
		_oDialog: null,
		_sPathToRestriction: null,

		onInit: function() {
			if (BaseController.prototype.onInit) {
				BaseController.prototype.onInit.apply(this, arguments);
			}
			this._oViewModel = new JSONModel({
				bReadOnlyMode: false
			});

			this.getView().setModel(this._oViewModel, "userModel");
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onExit: function() {
			if (BaseController.prototype.onExit) {
				BaseController.prototype.onExit.apply(this, arguments);
			}

			this._oDialog = null;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		setBusyState: function(bBusyState) {
			this._oDialog.setBusy(bBusyState);
		},

		loadRestrictionUser: function(sMISSolutionID, sActionID, sPeriodID, sPath) {
			this.setBusyState(true);
			this._sPathToRestriction = sPath;
			this._oODataModel.read(sPath, {
				urlParameters: {
					"$expand": "RestrictionUser/UserDetails"
				},
				success: function(oData) {
					this._oViewModel.setProperty("/d", oData);
					this.setBusyState(false);
				}.bind(this),
				error: function() {
					this.setBusyState(false);
				}.bind(this)
			});
		},

		showDialog: function() {
			this._oDialog.open();
		},

		_setReadOnlyMode: function(bReadOnly) {
			this._oViewModel.setProperty("/bReadOnly", bReadOnly);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_showMessageBox: function(sMessage, sMessageBoxType) {
			MessageBox[sMessageBoxType](sMessage, {
				styleClass: MISDevice.getContentDensityClass(),
				actions: [MessageBox.Action.OK],
				onClose: function(oAction) {}
			});
		},

		_initializeDialog: function(oView, mModels, bIsReadOnly, fnAfterDialogClose, bAssurance) {
			let that = this;
			this._oODataModel = mModels[undefined];
			this._oDialog = new Dialog({
				busyIndicatorDelay: 0,
				content: oView,
				verticalScrolling: true,
				contentHeight: "100%",
				contentWidth: "70%",
				showHeader: false,
				afterClose: function() {
					that._oDialog.destroy();
					that._oDialog = null;
					this._fnOnObjectSelected = null;

					if (fnAfterDialogClose && typeof(fnAfterDialogClose) === "function") {
						fnAfterDialogClose();
					}
				},
				beginButton: new Button({
					id: "savebutton",
					enabled: {
						path: "userModel>/bReadOnly",
						formatter: function(bReadOnly) {
							return !bReadOnly;
						}
					},
					text: "{i18n>generalSaveButtonText}",
					press: function() {
						that._onUserSave();
					}
				}),
				endButton: new Button({
					id: "cancelbutton",
					text: "{i18n>generalCancelButtonText}",
					press: function() {
						that._oDialog.close();
					}
				})
			});
			// the first radio button needs to be initialized as false, otherwise it will show up as true
			this.getView().byId("RB-1").setProperty("selected", false);
			this._oDialog.addStyleClass(MISDevice.getContentDensityClass());
			this._oDialog.addStyleClass("misAccessRestrictionDialog");
			this._oDialog.removeStyleClass("sapUiPopupWithPadding");


			for (let sName in mModels) {
				if (mModels.hasOwnProperty(sName)) {
					this._oDialog.setModel(mModels[sName], sName);
				}
			}
			this._oViewModel.setProperty("/bAssurance", bAssurance);
			this._oDialog.setModel(this._oViewModel, "userModel");

		},

		_validateRestriction: function() {
			let aMessages = [];
			let oBundle = this.getModel("i18n").getResourceBundle();
			let iRestrictionType = parseInt(this._oViewModel.getProperty("/d/RestrictionType"), 10) || 0;
			let aUsers = this._oViewModel.getProperty("/d/RestrictionUser/results");

			let fnCanWrite = function(mUser) {
				return mUser.WriteAccess;
			};


			if (iRestrictionType === 3) {
				// Only check for Type three
				if (aUsers.length === 0 || aUsers.filter(fnCanWrite).length === 0) {
					let sMessage = oBundle.getText("accessRestrictionTypeThreeNoUserSelected");
					aMessages.push(new Message({
						type: MessageType.Error,
						code: "/NEWMIS/CLIENT/007",
						id: "accessRestriction",
						processor: this._oViewModel,
						target: "/INVALID",
						message: sMessage,
						description: sMessage
					}));
				}
			}

			return aMessages;
		},

		_save: function() {
			let i;
			let sGroupID = "RestrictionSet";
			let sRestrictionType = this._oViewModel.getProperty("/d/RestrictionType") || "0";
			let bRestrictionOnlyTitleDisplay = this._oViewModel.getProperty("/d/RestrictionOnlyTitleDisplay") || false;
			let oBundle = this.getModel("i18n").getResourceBundle();

			let aDeferredGroups = this._oODataModel.getDeferredGroups();
			aDeferredGroups.push(sGroupID);
			this._oODataModel.setDeferredGroups(aDeferredGroups);

			let sChangeSetID = "RestrictionUserSet";

			let oRestriction = this._oViewModel.getProperty("/d");
			let sPath = "/" + this._oODataModel.createKey("RestrictionSet", oRestriction);
			let oUpdatedRestriction = {
				RestrictionType: sRestrictionType,
				RestrictionOnlyTitleDisplay: bRestrictionOnlyTitleDisplay
			};
			this._oODataModel.update(sPath, oUpdatedRestriction, {
				eTag: "*",
				groupId: sGroupID,
				changeSetId: sChangeSetID
			});

			let aTexts = JSON.parse(JSON.stringify(this._oViewModel.getProperty("/d/RestrictionUser/results")));
			for (i = 0; i < aTexts.length; i++) {
				aTexts[i].__metadata = undefined;
				delete aTexts[i].UserDetails;
				this._oODataModel.create("/RestrictionUserSet", aTexts[i], {
					groupId: sGroupID,
					changeSetId: sChangeSetID
				});
			}

			this.setBusyState(true);
			this._oODataModel.submitChanges({
				groupId: sGroupID,
				changeSetId: sChangeSetID,
				success: function(oBatchResponse) {
					try {
						this.setBusyState(false);
						let aChangeResponses = oBatchResponse.__batchResponses[0].__changeResponses;
						for (i = 0; i < aChangeResponses.length; i++) {
							if (aChangeResponses[i].statusCode !== "201" && aChangeResponses[i]
								.statusCode !== "204") {
								return;
							}
						}
						MessageToast.show(oBundle.getText("successMessageChangesSavedMessageToast"));
						this._oDialog.close();
						this._oODataModel.setRefreshAfterChange(true);
					} catch (e) {
						// ignore
					}
				}.bind(this),
				error: function() {
					this.setBusyState(false);
				}.bind(this)
			});
		},

		_checkUserAccess: function() {
			let iRestrictionType = parseInt(this._oViewModel.getProperty("/d/RestrictionType"), 10) || 0;
			if (iRestrictionType !== 3) {
				return true;
			}

			let aUsers = this._oViewModel.getProperty("/d/RestrictionUser/results");
			let mUserContext = this.getView().getModel("userContext").getProperty("/");
			let aUser = aUsers.filter(function(mUser) {
				return mUser.UserID === mUserContext.UserID;
			});

			if (aUser.length === 0 || !aUser[0].WriteAccess) {
				return false;
			}

			return true;
		},

		_onUserSave: function() {
			let aMessages = this._validateRestriction();
			if (aMessages.length > 0) {
				sap.ui.getCore().getMessageManager().addMessages(aMessages);
				return;
			}

			let oBundle = this.getModel("i18n").getResourceBundle();
			if (!this._checkUserAccess()) {
				MessageUtil.confirm(
					oBundle.getText("accessRestrictionClassificationTitleText"),
					oBundle.getText("accessRestrictionTypeThreeNoAccess")
				).then(this._save.bind(this));
			} else {
				this._save();
			}
		},


		// /////////////////////////////////////////////////////////////////////////////
		// / Event Handler
		// ///////////////////////////////////////////////////////////////////////////

		onDeleteUser: function(oEvent) {
			let oUserModel = this.getView().getModel("userModel");
			let sUserID = oEvent.getSource().getBindingContext("userModel").getProperty("UserID");

			let aUser = oUserModel.getProperty("/d/RestrictionUser/results");

			aUser = aUser.filter(function(mUser) {
				return mUser.UserID !== sUserID;
			});

			oUserModel.setProperty("/d/RestrictionUser/results", aUser);
		},

		onAddUser: function(oEvent) {
			let oUserModel = this.getView().getModel("userModel");
			let that = this;
			let oModel = this.getView().getModel();
			let oValueHelps = new ValueHelps(oModel);
			let oBundle = this.getModel("i18n").getResourceBundle();

			oValueHelps.openUserValueHelpMulti(MISDevice.getContentDensityClass(),
				function(aUser) {
					if (!aUser) {
						return;
					} else if (!Array.isArray(aUser)) {
						aUser = [aUser];
					}

					aUser = aUser.map(function(oToken) {
						return oToken.data("row");
					});

					let aInfo = [];
					let aUsers = oUserModel.getProperty("/d/RestrictionUser/results") ||
				[]; // TODO: The whole userModel needs to be removed from this class. For now just fixing this issue :-/.
					aUser.forEach(function(oUser) {
						let oNewUser = {
							UserID: oUser.UserID,
							WriteAccess: false,
							UserDetails: {
								FirstName: oUser.FirstName,
								LastName: oUser.LastName
							}
						};

						if (aUsers.length > 0) {
							for (let i = 0; i < aUsers.length; i += 1) {
								if (aUsers[i].UserID === oUser.UserID) {
									aInfo.push(oBundle.getText(
										"accessRestrictionUserAlreadyonListDialogText", oUser
										.FirstName + " " + oUser.LastName));
									return;
								}
							}
						}
						aUsers.push(oNewUser);
					});

					if (aInfo.length > 0) {
						that._showMessageBox(aInfo.join("\n"), "information");
					}

					oUserModel.setProperty("/d/RestrictionUser/results", aUsers);
				}
			);

		},

		onRestrictionSelected: function(oEvent) {
			let sKey = oEvent.getSource().getSelectedButton().data("key");
			this.getView().getModel("userModel").setProperty("/d/RestrictionType", sKey);
			//on every change the onlyTitleDisplay checkbox has to be unchecked
			this.getView().getModel("userModel").setProperty("/d/RestrictionOnlyTitleDisplay", false);
		},

		onUserRestrictionSelected: function(oEvent) {
			if (!oEvent.getParameter("selected")) {
				return;
			}

			let oUserModel = this.getView().getModel("userModel");
			if (oUserModel.getProperty("/d/RestrictionUser/results").length > 0) {
				return;
			}

			let mUserContext = this.getView().getModel("userContext").getProperty("/");

			let mNewUser = {
				UserID: mUserContext.UserID,
				WriteAccess: true,
				UserDetails: {
					FirstName: mUserContext.FirstName,
					LastName: mUserContext.LastName
				}
			};

			oUserModel.setProperty("/d/RestrictionUser/results", [mNewUser]);
		}


	});

	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////

	/* ********** The parameter "bStartWithFav" decides if the dialog either opens with the favorite view or
	 * ********** the org hierarchy view. This parameter is set within the "onShare" function of the TextObjectDetailController
	 */

	AccessRestrictionController.createController = function(mModels, sDensityStyleClass, bReadOnly, fnAfterDialogClose, bAssurance) {
		let sViewName = "mis.features.accessRestriction.AccessRestriction";
		let oView = sap.ui.xmlview(sViewName);

		oView.addStyleClass(sDensityStyleClass);
		let oController = oView.getController();
		oController._setReadOnlyMode(bReadOnly);
		oController._initializeDialog(oView, mModels, bReadOnly, fnAfterDialogClose, bAssurance);
		return Promise.resolve(oController);
	};
	return AccessRestrictionController;
});