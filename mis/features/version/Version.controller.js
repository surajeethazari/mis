sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/ui/model/json/JSONModel",
	"sap/m/PlacementType"
], function(PopoverController, JSONModel, PlacementType) {
	"use strict";

	let VersionController = PopoverController.extend("mis.features.version.Version", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			PopoverController.prototype.onInit.apply(this, arguments);
			this._oViewModel = new JSONModel({});
			this.setModel(this._oViewModel, "viewModel");
		},

		getPopoverPlacement: function() {
			return PlacementType.Vertical;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		loadVersions: function(sPath) {
			this._bindVersionList(sPath);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindVersionList: function(sPath) {
			let oVersionList = this.getView().byId("VersionList");
			oVersionList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.version.VersionList", this);

			oVersionList.bindAggregation("items", {
				path: sPath,
				template: oTemplate
			});

		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		/////////////////////////////////////////////////////////////////////////////

		onVersionSelected: function(oEvent) {
			let oActionVersion = oEvent.getSource().getBindingContext().getObject();
			let sActionVersionPath = oEvent.getSource().getBindingContext().getPath();
			this.fireVersionSelected(sActionVersionPath, oActionVersion);
			oEvent.preventDefault();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Events
		// /////////////////////////////////////////////////////////////////////////////

		fireVersionSelected: function(sActionVersionPath, oActionVersion) {
			this.fireEvent("versionSelected", {
				sActionVersionPath: sActionVersionPath,
				oActionVersion: oActionVersion
			});
		}

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////


	});

	VersionController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange, fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.version.Version",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return VersionController;
});