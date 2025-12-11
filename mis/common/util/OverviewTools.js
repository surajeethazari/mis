sap.ui.define([
	"sap/m/MessageToast",
	"mis/common/constants/constants"
], function(MessageToast, constants) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const OverviewTool = {
		//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

		onOverViewPositionChanged: function(oEvent) {
			const oSource = oEvent.getSource();
			const oContext = oSource.getBindingContext();
			const iOverviewPosition = oEvent.getParameter("state") ? 1 : 9999;
			const oModel = this.getModel();

			oModel.update(oContext.getPath(), {
				OverviewPosition: iOverviewPosition
			}, {
				refreshAfterChange: false,
				success: function() {
					if (oContext.getProperty("PeriodID") === constants.PERIODS.REPORT_ID) {
						MessageToast.show(this.getModel("i18n").getResourceBundle().getText(
							"successMessageOverviewSavedMessageToast"));
					}
				}.bind(this)
			});
		},

		onOverViewStrategicPillarChanged: function(oEvent) {
			const oSource = oEvent.getSource();
			const oContext = oSource.getBindingContext();
			const iStrategicPillarsPosition = oEvent.getParameter("state") ? 1 : 9999;
			const oModel = this.getModel();

			oModel.update(oContext.getPath(), {
				StrategicPillarsPosition: iStrategicPillarsPosition
			}, {
				refreshAfterChange: false,
				success: function() {
					if (oContext.getProperty("PeriodID") === constants.PERIODS.REPORT_ID) {
						MessageToast.show(this.getModel("i18n").getResourceBundle().getText(
							"successMessageOverviewSavedMessageToast"));
					}
				}.bind(this)
			});
		}

		///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

		/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	};

	return OverviewTool;

});