sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/ui/model/json/JSONModel",
	"sap/m/PlacementType",
	"mis/common/routing/RoutingState"
], function(PopoverController, JSONModel, PlacementType, RoutingState) {
	"use strict";

	let ShareController = PopoverController.extend("mis.features.share.Share", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			PopoverController.prototype.onInit.apply(this, arguments);
			this._oViewModel = new JSONModel({
				bEditAllowed: true,
				bAuthEdit: true
			});
			this.setModel(this._oViewModel, "viewModel");
		},

		getPopoverPlacement: function() {
			return PlacementType.Bottom;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		loadShare: function(sPath) {
			this._bindShareList(sPath);
			this._oViewModel.setProperty("/bEditAllowed", this.getEditAllowed());
			this._oViewModel.setProperty("/bAuthEdit", this.getAuthEdit());
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindShareList: function(sPath) {
			let oVersionList = this.getView().byId("sharedList");
			oVersionList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.share.Share", this);

			oVersionList.bindAggregation("items", {
				path: sPath,
				template: oTemplate
			});

			let oBinding = oVersionList.getBinding("items");
			if (oBinding && oBinding.isLengthFinal()) {
				//make sure the data is fresh because in WR we expanded the shares and they would not be loaded again
				//fixed D-21504
				oBinding.refresh();
				//prevent the display of the more indicator because we already have all the data
				oVersionList.setGrowing(false);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		/////////////////////////////////////////////////////////////////////////////

		onDeleteSharedObjects: function(oEvent) {
			let that = this;
			let oModel = this.getView().getModel();
			oModel.remove(oEvent.getSource().getBindingContext().getPath(), {
				success: function() {
					that._fireCountChanged();
				}
			});
		},

		onOrgUnitSelected: function(oEvent) {
			let oObj = oEvent.getSource().getBindingContext().getObject();
			this.fireOrgUnitSelected(oObj.OrgID);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		getSharedLink: function(sOrgUnitID) {
			return "#/" + this.getModel("viewModel").getProperty("/sMISSolution") + "/" + sOrgUnitID + "/" + RoutingState.period() + "/?tab=Overview";
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Events
		// /////////////////////////////////////////////////////////////////////////////

		fireOrgUnitSelected: function(sOrgUnitID) {
			this.fireEvent("orgUnitSelected", {
				sOrgUnitID: sOrgUnitID
			});
		}

	});

	ShareController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange, fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.share.Share",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return ShareController;
});