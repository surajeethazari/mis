sap.ui.define([
	"mis/common/controller/BaseController",
	"mis/common/routing/MISRouter"
], function(BaseController, MISRouter) {
	"use strict";

	return BaseController.extend("mis.features.errorPages.NotAuthorized", {

		onInit: function() {
			if (BaseController.prototype.onInit) {
				BaseController.prototype.onInit.apply(this, arguments);
			}

			if (this.getRouter()) {
				this.getRouter().attachEvent(
					MISRouter.EVENT_NAMES.NAVIGATED_TO_ERROR_NOTAUTHORIZED,
					this._onNavigation,
					this
				);
			}


		},

		/**
		 * Navigates to the worklist when the link is pressed
		 * @public
		 */
		onLinkPressed: function() {
			this.getRouter().navToA2AStartOrgUnit();
		},

		onBeforeShow: function(oEvent) {
			BaseController.prototype.onBeforeShow.apply(this, arguments);

			// Store the initial text once so we can append changing texts to it later
			if (!this._sInitialText) {
				this._sInitialText = this.byId("page").getText();
			}

			let oPage = this.byId("page");
			let sErrorText = this._sInitialText;
			let oMessageManager = sap.ui.getCore().getMessageManager();
			oMessageManager.getMessageModel().getProperty("/").forEach(function(oMessage) {
				if (oMessage.getCode() === "/NEWMIS/API_MESSAGES/075") {
					sErrorText += "\n\nReason: " + oMessage.getMessage();

					oMessage.setPersistent(false);
					oMessageManager.removeMessages(oMessage);
				}
			});

			oPage.setText(sErrorText);
		},

		_onNavigation: function(oEvent) {}

	});

});