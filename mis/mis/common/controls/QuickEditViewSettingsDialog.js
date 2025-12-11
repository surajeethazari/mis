sap.ui.define([
	"./library",
	"sap/m/ViewSettingsDialog",
	"mis/common/util/MISDevice"
], function(
	library, ViewSettingsDialog, MISDevice
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	var QuickEditViewSettingsDialog = ViewSettingsDialog.extend("mis.common.controls.QuickEditViewSettingsDialog", {
		// renderer: "sap.m.ViewSettingsDialogRenderer",

		addSortItem: function(oItem) {
			if (oItem.data("mobileVisibleCheck") && MISDevice.isMobile()) {
				oItem.destroy();
				return;
			}

			return ViewSettingsDialog.prototype.addSortItem.apply(this, arguments);
		},

		addFilterItem: function(oItem) {
			if (oItem.data("mobileVisibleCheck") && MISDevice.isMobile()) {
				oItem.destroy();
				return;
			}

			return ViewSettingsDialog.prototype.addFilterItem.apply(this, arguments);
		}

		/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


		///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

		/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	});

	return QuickEditViewSettingsDialog;

});