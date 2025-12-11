sap.ui.define([
	"mis/common/controller/BaseController",
	"mis/common/textObject/RelatedObjectsUtil",
	"sap/ui/model/json/JSONModel",
	"sap/m/Popover",
	"sap/m/PlacementType",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants"
], function(BaseController, RelatedObjectsUtil, JSONModel, Popover, PlacementType, formatter, constants) {
	"use strict";

	/*
       base controller that can be used for view/controller pairs that are just displayed inside a popover.
	   created for use on the text object screens.
	 */
	let PopoverController = BaseController.extend("mis.common.controller.PopoverController", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		// view model user in every popover
		_oViewModel: null,

		//instance of the popover
		_oPopover: null,

		//callback that should be called when the count has changed.
		_fnOnAfterCountChange: null,

		//whether edit is allowed or not
		_bEditAllowed: false,

		_formatters: formatter,

		_mChangeProperties: {},

		_mOptions: {},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			if (BaseController.prototype.onInit) {
				BaseController.prototype.onInit.apply(this, arguments);
			}

			const oModel = Object.assign({
				bEditAllowed: true,
				bAuthEdit: true,
				bCanAddRelated: true,
				bCanCreatedRelated: true,
				bCanDeleteRealted: true,
				sOrigin: ""
			}, this.getExtraJSONModelProperties());

			this._oViewModel = new JSONModel(oModel);
			this.getView().setModel(this._oViewModel, "viewModel");

			this._sPlacement = PlacementType.Left;
		},

		onExit: function() {
			if (BaseController.prototype.onExit) {
				BaseController.prototype.onExit.apply(this, arguments);
			}

			if (this._oPopover) {
				this._oPopover.destroy();
			}
			this._oPopover = null;
		},

		destroy: function() {
			this.onExit();
			BaseController.prototype.destroy.apply(this, arguments);
		},

		load: function(mOptions) {
			this._mOptions = Object.assign({
				canCreateRelated: false,
				canAddRelated: false,
				canRemoveRelated: false,
				showCreateRelated: false,
				showAddRelated: false,
				showRemoveRelated: false
			}, mOptions);
			this._oViewModel.setProperty("/sOrigin", this._mOptions.origin);
			this._load();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * create the popover, set the view and hook the afterClose event
		 * @param  {object} oView               the view to set as content into the popover
		 * @param  {object} oCallerView         parent view used for addDependent
		 * @param  {function} fnOnAfterCountChange callback that is called when the count has to be refreshed
		 * @param  {function} fnAfterPopoverClose callback that is called when the popover was closed
		 */
		initializePopover: function(oView, oCallerView, fnOnAfterCountChange, fnAfterPopoverClose) {
			const oContext = oCallerView.getBindingContext();
			if (oContext) {
				this._mChangeProperties = oContext.getProperty("ChangeProperties");
			}
			this._fnOnAfterCountChange = fnOnAfterCountChange;

			this._oPopover = new Popover({
				content: oView,
				contentWidth: "375px",
				horizontalScrolling: false,
				modal: false,
				placement: this.getPopoverPlacement(),
				showHeader: false,
				afterClose: (oEvent) => {
					this._afterPopoverClose(oCallerView, fnAfterPopoverClose, oEvent);
				},
				beforeClose: (oEvent) => {
					this._beforePopoverClose(oEvent);
				},
				afterOpen: (oEvent) => {
					this._afterPopoverOpen(oEvent);
				},
				beforeOpen: (oEvent) => {
					this._beforePopoverOpen(oEvent);
				}

			});
			oCallerView.addDependent(this._oPopover);

			this.getModel("viewModel").setProperty(
				"/sMISSolution",
				oCallerView.getModel("viewModel").getProperty("/sCurrentSolution")
			);
		},

		/**
		 * display the popover in relation to the oControl
		 * @param  {object} oControl ui5 control that serves as anker for the popover
		 */
		openBy: function(oControl) {
			var oCtx = oControl.getBindingContext();
			if (oCtx) {
				var sPath = oControl.getBindingContext().getPath();
				if (sPath.includes("/PRSet(") || sPath.includes("/A2ASet(")) {
					var sCurrentPeriod = this.getModel().getProperty(sPath + "/PeriodID");
					var sPeriodId = this._oViewModel.getProperty("/aPeriods/4/PeriodID");
					var sCount = oControl.getModel("viewModel").getProperty("/sCommentsCount");
					if ((sCurrentPeriod === constants.PERIODS.REPORT_ID || sCurrentPeriod === sPeriodId) && parseInt(sCount) > 0) {
						this._oPopover.setContentWidth("450px");
					}
				}
			}
			this._oPopover.openBy(oControl);
		},

		close: function() {
			if (this._oPopover) {
				this._oPopover.close();
			}
		},

		setEditAllowed: function(bEditAllowed) {
			this._bEditAllowed = !!bEditAllowed;
		},

		getEditAllowed: function() {
			return this._bEditAllowed;
		},

		setAuthEdit: function(bAuthEdit) {
			this._bAuthEdit = bAuthEdit;
		},

		getAuthEdit: function() {
			return this._bAuthEdit;
		},

		getPopoverPlacement: function() {
			return this._sPlacement;
		},

		setPopoverPlacement: function(sPlacement) {
			this._sPlacement = sPlacement;
		},

		getBindingPath(sObjectType, sPath, sPeriodID) {
			let mPropertyNames = RelatedObjectsUtil.getRelationPaths(sObjectType, sPeriodID);
			return Object.assign(mPropertyNames, {
				relatedProperty: `${sPath}/${mPropertyNames.relatedProperty}`
			});
		},

		updatePermission: function() {
			this._oViewModel.setProperty("/bEditAllowed", this.getEditAllowed());
			this._oViewModel.setProperty("/bAuthEdit", this.getAuthEdit());
			this._oViewModel.setProperty("/bCanCreateRelated", this.canCreateRelated());
			this._oViewModel.setProperty("/bCanRemoveRelated", this.canRemoveRelated());
			this._oViewModel.setProperty("/bCanAddRelated", this.canAddRelated());
			this._oViewModel.setProperty("/bShowCreateRelated", this.showCreateRelated());
			this._oViewModel.setProperty("/bShowRemoveRelated", this.showRemoveRelated());
			this._oViewModel.setProperty("/bShowAddRelated", this.showAddRelated());
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overridable Methods
		// /////////////////////////////////////////////////////////////////////////////

		_load: function(mOptions) {},

		getExtraJSONModelProperties: function() {
			return {};
		},

		canCreateRelated: function() {
			return this.getEditAllowed() && this._mOptions.canCreateRelated;
		},

		canAddRelated: function() {
			return this.getEditAllowed() && this._mOptions.canAddRelated;
		},

		canRemoveRelated: function() {
			return this.getEditAllowed() && this._mOptions.canRemoveRelated;
		},

		showCreateRelated: function() {
			return this.getAuthEdit() && this._mOptions.showCreateRelated;
		},

		showAddRelated: function() {
			return this.getAuthEdit() && this._mOptions.showAddRelated;
		},

		showRemoveRelated: function() {
			return this.getAuthEdit() && this._mOptions.showRemoveRelated;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_beforePopoverOpen: function() {

		},

		_afterPopoverOpen: function(oEvent) {
			// Scroll to the top. If there's not enough space the content is sometimes scrolls to the middle
			const oSource = oEvent.getSource();
			/* eslint-disable sap-timeout-usage */
			window.setTimeout(function() {
				const oScrollDelegate = oSource.getScrollDelegate();
				if (oScrollDelegate) {
					oScrollDelegate.scrollTo(0, 0, 0);
				}
			}, 500);
			/* eslint-enable sap-timeout-usage */
		},

		_beforePopoverClose: function() {

		},

		_afterPopoverClose: function(oCallerView, fnAfterPopoverClose) {
			//Remove the popover from the view so it will not be invalidated/rerendered when the popover is destroyed
			oCallerView.removeDependent(this._oPopover);
			this._oPopover.destroy();
			this._oPopover = null;

			if (fnAfterPopoverClose && typeof(fnAfterPopoverClose) === "function") {
				fnAfterPopoverClose();
			}
		},

		/**
		 * Should be called when the count of the shown items has been changed.
		 */
		_fireCountChanged: function() {
			if (this._fnOnAfterCountChange && typeof(this._fnOnAfterCountChange) === "function") {
				this._fnOnAfterCountChange();
			}
		},

		/**
		 * temporarily set the popover to modal to protect it from
		 * closing when e.g. a dialog is opened.
		 * @param  {boolean} bProtect true for protected, false for unprotected
		 */
		_setBlurCloseProtection: function(bProtect) {
			this._oPopover.setModal(bProtect);
		}

	});

	/**
	 * factory function to create a popover controller. will be used in
	 * the inheriting classes.
	 * @param  {string} sViewPath           path of the view to use as content for the popover
	 * @param  {string} sDensityStyleClass  density style class
	 * @param  {object} oCallerView         parent view used for addDependent
	 * @param  {function} fnOnAfterCountChange callback that is called when the counts have to be refreshed
	 * @param  {function} fnAfterPopoverClose callback that is called when the popover was closed
	 * @return {object}                     instance of the popover controller
	 */
	PopoverController.createController = function(sViewPath, sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oView = sap.ui.xmlview(sViewPath);
		let oController = oView.getController();

		oView.addStyleClass(sDensityStyleClass);
		oController.initializePopover(oView, oCallerView, fnOnAfterCountChange, fnAfterPopoverClose);

		return oController;
	};

	return PopoverController;

});