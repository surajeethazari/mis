sap.ui.define([
	"mis/common/controller/PopoverController",
	"mis/common/constants/constants",
	"mis/common/textObject/formatter"
], function(PopoverController, constants, formatter) {
	"use strict";

	let RelatedMeetingsController = PopoverController.extend("mis.features.objectLinking.RelatedMeetings", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_formatter: formatter,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindList: function(sPath) {
			let oList = this.getView().byId("relatedMeetingsList");
			oList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedMeetingsListItem", this);
			oList.bindAggregation("items", {
				path: sPath,
				template: oTemplate,
				parameters: {
					expand: "ObjLinkToMeeting"
				}
			});
			oList.getBinding("items").refresh();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overriden Functions
		// /////////////////////////////////////////////////////////////////////////////

		_load: function() {
			const oBindingPath = this.getBindingPath(constants.TEXT_OBJECT_TYPES.MEETING, this._mOptions.path, null);
			this._bindList(oBindingPath.relatedProperty);
			this.updatePermission();
		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		/////////////////////////////////////////////////////////////////////////////

		onDeletePressed: function(oEvent) {
			let oButton = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oAddButton = this.byId("addRelatedMeetingButton");

			//focusing the list did not work, so we focus something
			//else on the popover to prevent the popover from closing
			// when the listitem looses focus
			oAddButton.focus();
			oModel.remove(oButton.getBindingContext().getPath(), {
				success: function() {
					this._fireCountChanged();
				}.bind(this)
			});
		},

		onTitlePressed: function(oEvent) {
			let oMeeting = oEvent.getSource().getBindingContext().getProperty("ObjLinkToMeeting");
			if (this.getOwnerComponent().isMeetingActive()) {
				this.getRouter().navToMeeting(oMeeting.MISSolutionID, oMeeting.ID, false, oMeeting.PeriodID);
			} else {
				this.getOwnerComponent().getTextObjectDialogHelper().showMeeting(oMeeting.MISSolutionID, oMeeting.ID,
					oMeeting.PeriodID);
			}
			oEvent.preventDefault(); // Do not navigate to the url that is in the href-attribute
		},

		onNewPressed: function(oEvent) {
			this.fireEvent("onNewPressed");
		},

		onAddPressed: function(oEvent) {
			this.fireEvent("onAddPressed");
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},

		_formatterUrlForMeetings: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForMeetingInMISSolution(sID, sMISSolutionID, sPeriodID);
		}
	});

	RelatedMeetingsController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedMeetings",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedMeetingsController;
});