sap.ui.define([
	"mis/features/mobile/mymis/v1/views/BaseController",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants"
], function(BaseController, Filter, FilterOperator, formatter, constants) {
	"use strict";

	return BaseController.extend("mis.features.mobile.mymis.v1.views.Actions", {

		_formatter: formatter,

		onInit: function() {
			return BaseController.prototype.onInit.apply(this, arguments);
		},

		bindTable: function() {
			this._oTable.bindItems({
				path: "/ActionSet",
				template: this._oTableTemplate,
				filters: [new Filter({
					filters: [
						new Filter("MISSolutionID", FilterOperator.EQ, "A2A"),
						new Filter("MISSolutionID", FilterOperator.EQ, "PR")
					],
					and: false
				}), new Filter("OriginArea", FilterOperator.EQ, "MYAREA")],
				parameters: {
					expand: "PersonResponsible"
				}
			});
		}

	});
}, true);