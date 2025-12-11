sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/m/MessageBox",
	"sap/m/MessageToast",
	"mis/common/models/ErrorHandler",
	"mis/common/util/MessageUtil",
	"mis/common/util/MISDevice",
	"mis/common/util/OverviewTools"
], function(Controller, MessageBox, MessageToast, ErrorHandler, MessageUtil, MISDevice, OverviewTools) {
	"use strict";

	return Controller.extend("mis.common.controller.BaseController", {

		_overviewTools: OverviewTools,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		constructor: function() {

			// call the base constructor
			Controller.apply(this, arguments);

			// Make sure that our init-coding is executed
			// even if the extending controller overrides onInit() and does not call
			// onInit() of the super class.

			let fbaseOnInit = this._baseOnInit.bind(this);
			let fOnInit = this.onInit.bind(this);

			this.onInit = function() {
				fbaseOnInit();
				fOnInit();
			};

			// Make sure that our coding is executed
			// even if the extending controller overrides onAfterRenderding() and does not call
			// onAfterRenderding() of the super class.

			let fBaseOnAfterRendering = this._baseOnAfterRendering.bind(this);
			let fOnAfterRendering = this.onAfterRendering.bind(this);

			this.onAfterRendering = function() {
				fBaseOnAfterRendering();
				fOnAfterRendering();
			};
		},

		destroy: function() {
			// Workaround for UI5 Extensions bug
			if (!this["_sapui_Extensions"]) {
				this["_sapui_Extensions"] = {};
			}
			Controller.prototype.destroy.apply(this, arguments);
		},

		/**
		 * Timeout check of diagnose mode
		 */
		_baseOnAfterRendering: function() {

		},

		onAfterRendering: function() {
			// do not add any coding here. Just needed in case the extending controller
			// calls onAfterRendering() of the super class. Gets overwritten by the extending controller.
		},

		/**
		 * This init function is called before the regular onInit function. hook the view events and the router events.
		 */
		_baseOnInit: function() {
			this._hookViewEvents();
		},

		onInit: function() {
			// do not add any coding here. Just needed in case the extending controller
			// calls onInit() of the super class. Gets overwritten by the extending controller.
		},


		/**
		 * Hook the events from the view associated to oController. hook events to local functions to allow central functionality for all controllers
		 * using this baseController composition.
		 */
		_hookViewEvents: function() {

			let oView = this.getView();
			oView.addEventDelegate({
				onBeforeShow: this.onBeforeShow
			}, this);
			oView.addEventDelegate({
				onAfterShow: this.onAfterShow
			}, this);
			oView.addEventDelegate({
				onBeforeHide: this.onBeforeHide
			}, this);
			oView.addEventDelegate({
				onAfterHide: this.onAfterHide
			}, this);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// view events that can be overwritten
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * event handler for view event. hooked and called from base controller. Override this method in the inherited controller if you want to handle
		 * this view event.
		 *
		 * @param {jQuery.Event} oEvt - The event provided by the sap.m.NavContainer upon navigation, contains navigation information
		 */
		onBeforeHide: function(oEvt) {
			this._bIsViewHidden = true;
			this.resetMessages();
		},

		/**
		 * event handler for view event. hooked and called from base controller. Override this method in the inherited controller if you want to handle
		 * this view event.
		 *
		 * @param {jQuery.Event} oEvt - The event provided by the sap.m.NavContainer upon navigation, contains navigation information
		 */
		onAfterHide: function(oEvt) {

		},

		/**
		 * event handler for view event. hooked and called from base controller. Override this method in the inherited controller if you want to handle
		 * this view event.
		 *
		 * @param {jQuery.Event} oEvt - The event provided by the sap.m.NavContainer upon navigation, contains navigation information
		 */
		onBeforeShow: function(oEvt) {
			this._bIsViewHidden = false;
		},

		/**
		 * event handler for view event. hooked and called from base controller. Override this method in the inherited controller if you want to handle
		 * this view event.
		 *
		 * @param {jQuery.Event} oEvt - The event provided by the sap.m.NavContainer upon navigation, contains navigation information
		 */
		onAfterShow: function(oEvt) {

		},

		/**
		 * This method should be overwritten to clear Messages relating to QuickEditTable changes that have not yet
		 * been stored in the back-end
		 *
		 * @returns {string[]} - The paths of the collections or entites for which messages should be cleared
		 * @protected
		 */
		getMessagePaths: function() {
			return [this.getEditContext().getPath()];
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * Returns the context for the edited entity.
		 * This only needs to be overwritten in special cases where a separate edit model is used.
		 *
		 * @return {sap.ui.model.Context} The context for the edited entity
		 * @protected
		 */
		getEditContext: function() {
			return this.getView().getBindingContext();
		},

		/**
		 * Resets the messages relating to the current view. Mainly useful for QuickEdit-scenarios where the data
		 * is implicitly reset when navigating away while previous error messages stay.
		 * This method calls getMessagePaths() which should be overwritten on the controller to determine the Paths of
		 * the Collections to which the tables are bound
		 *
		 * @return {void}
		 * @protected
		 */
		resetMessages: function() {
			let oModel = this.getModel();
			let oContext = this.getEditContext();

			if (oModel && oModel.resetChanges && oContext) {

				// In case an ODataModel is set, we should always clear changes when navigating away.
				// Remove Messages for forms that will not be shown anymore from the message list
				this.getMessagePaths().forEach(function(sPath) {
					ErrorHandler.removeMessagesForPath(sPath);
				});
				if (oModel
					.hasPendingChanges()) { // hasPendingChanges() is much faster than resetChanges() if there are none
					oModel.resetChanges();
				}
			}
		},


		/**
		 * Convenience method for accessing the router.
		 * @public
		 * @returns {sap.ui.core.routing.Router} the router for this component
		 */
		getRouter: function() {
			return sap.ui.core.UIComponent.getRouterFor(this);
		},

		/**
		 * attach an eventhandler to the matched event of a router route
		 * @param  {string} sRouteName name of the route to attach the callback
		 * @param  {function} fCallback  the callback to attach
		 * @param  {object} oContext   the context in which to call the callback
		 */
		attachRouteMatched: function(sRouteName, fCallback, oContext) {
			let oRouter = this.getRouter();
			let oRoute = oRouter.getRoute(sRouteName);
			oRoute.attachMatched(fCallback, oContext);
		},

		/**
		 * Convenience method for getting the view model by name.
		 * @public
		 * @param {string} [sName] the model name
		 * @returns {sap.ui.model.Model} the model instance
		 */
		getModel: function(sName) {
			return this.getView().getModel(sName);
		},

		/**
		 * Convenience method for setting the view model.
		 * @public
		 * @param {sap.ui.model.Model} oModel the model instance
		 * @param {string} sName the model name
		 * @returns {sap.ui.mvc.View} the view instance
		 */
		setModel: function(oModel, sName) {
			return this.getView().setModel(oModel, sName);
		},

		/**
		 * Getter for the resource bundle.
		 * @public
		 * @returns {sap.ui.model.resource.ResourceModel} the resourceModel of the component
		 */
		getResourceBundle: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle();
		},

		/**
		 * Shows an error message.
		 * @param {string} sErrorMessage The error message to show.
		 */
		showErrorMessage: function(sErrorMessage) {
			MessageBox.error(sErrorMessage, {
				styleClass: MISDevice.getContentDensityClass()
			});
		},

		/**
		 * Shows an info message.
		 * @param {string} sMessage The info message to show.
		 * @param {function} fnCallback Callback function
		 * @param {string} sTitle the title for the message box to display
		 */
		showInfoMessage: function(sMessage, fnCallback, sTitle) {
			MessageBox.information(sMessage, {
				styleClass: MISDevice.getContentDensityClass(),
				onClose: fnCallback,
				title: sTitle
			});
		},

		/**
		 * Shows a success message.
		 * @param {string} sSuccessMessage The success message to show.
		 */
		showSuccessMessage: function(sSuccessMessage) {
			MessageToast.show(sSuccessMessage);
		},

		/**
		 * Shows a success message after save.
		 */
		showSuccessSaveMessage: function() {
			let oResourceBundle = this.getModel("i18n").getResourceBundle();
			this.showSuccessMessage(oResourceBundle.getText("successMessageChangesSavedMessageToast"));
		},


		showYesNoMessagebox: function(sTitle, sMessage, fnCallbackYes) {
			return MessageUtil.confirm(sTitle, sMessage).then(fnCallbackYes, function ignoreReject() {});
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * called from the periodSelector
		 */
		onPeriodChanged: function() {
			//override me and implement what happens when the user changes the period
			//there is different behaviour for a2a sides or text object sites
		},

		_removeErrorMessagesForQuickEditTable: function(oEvent) {
			let oBindingInfo = oEvent.getSource().getRowBindingInfo();
			if (oBindingInfo && oBindingInfo.path) {
				ErrorHandler.removeMessagesForPath(oBindingInfo.path);
			}
		}
	});

});