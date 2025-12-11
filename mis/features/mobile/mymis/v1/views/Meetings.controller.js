sap.ui.define([
	"mis/features/mobile/mymis/v1/views/BaseController",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/types/Time",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants"
], function(BaseController, Filter, FilterOperator, Time, formatter, constants) {
	"use strict";

	return BaseController.extend("mis.features.mobile.mymis.v1.views.Meetings", {

		_formatter: formatter,

		onInit: function() {
			return BaseController.prototype.onInit.apply(this, arguments);
		},

		bindTable: function() {
			this.whenUserAvailable().then(function(sUserID) {
				this._oTable.bindItems({
					path: "/MeetingSet",
					template: this._oTableTemplate,
					filters: [
						new Filter("MISSolutionID", FilterOperator.EQ, "A2A"),
						new Filter("OriginArea", FilterOperator.EQ, "MYAREA"),
						new Filter("PersonResp", FilterOperator.EQ, sUserID)
					],
					parameters: {
						expand: "Organizers,Owner"
					}
				});
			}.bind(this));
		},

		_formatterMultiplePeople: function(aPeople) {
			if (!aPeople || aPeople.length === 0) {
				return "-";
			} else {
				return this._formatter.multiplePeople(this.getView().getModel(), aPeople);
			}
		}

	});
}, true);