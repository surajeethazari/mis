sap.ui.define([
	"mis/features/mobile/mymis/v2/views/BaseController",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants"
], function(BaseController, Filter, FilterOperator, constants) {
	"use strict";

	return BaseController.extend("mis.features.mobile.mymis.v2.views.Approvals", {

		onInit: function() {
			return BaseController.prototype.onInit.apply(this, arguments);
		},

		bindTable: function() {
			this._oTable.bindItems({
				path: "/ReportDefinitionSet",
				template: this._oTableTemplate,
				filters: [
					new Filter("StatusID", FilterOperator.EQ, constants.REPORT_DEFINITION_STATUS
						.TO_BE_APPROVED),
					new Filter("StatusID", FilterOperator.EQ, constants.REPORT_DEFINITION_STATUS.REJECTED)
				]
			});
		}

	});
}, true);