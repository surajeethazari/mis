sap.ui.define([
	"mis/common/controller/BaseController"
], function(BaseController) {
	"use strict";

	return BaseController.extend("mis.features.errorPages.NotFound", {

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

			if (oEvent && oEvent.data && oEvent.data.message && oEvent.data.message.message) {
				this.byId("page").setText(this._sInitialText + "\n\nReason: " + oEvent.data.message.message);
			}
		}

	});

});