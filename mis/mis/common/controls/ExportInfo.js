sap.ui.define([
	"./library", "sap/ui/core/Control", "sap/m/Text", "sap/ui/model/Filter", "sap/ui/model/FilterOperator"
], function(
	library, Control, Text, Filter, FilterOperator
) {
	"use strict";


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let ExportInfo = Control.extend("mis.common.controls.ExportInfo", {

		metadata: {
			aggregations: {
				reportingPeriod: {
					type: "sap.ui.core.Control",
					multiple: false
				},
				orgUnit: {
					type: "sap.ui.core.Control",
					multiple: false
				}
			}
		},

		renderer: {
			render: function(oRm, oControl) {

				// /OrgUnitSet(MISSolutionID='A2A',PeriodID='CURRENT',OrgID='50000558')
				// /PeriodVHSet(MISSolutionID='A2A',PeriodID='CURRENT')

				oRm.write("<p class=\"misExportInfo\"");
				oRm.writeControlData(oControl);
				oRm.write(">");

				oRm.renderControl(oControl.getReportingPeriod());

				oRm.write("<br />");

				oRm.renderControl(oControl.getOrgUnit());

				oRm.write("</p>");
			}
		}

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ExportInfo.prototype.init = function() {
		let mUrlParams = URI.parseQuery(location.search);
		let sSolutionId = mUrlParams["mis-solution"];
		let sPeriodId = mUrlParams["mis-period"];
		let sOrgId = mUrlParams["mis-orgid"];

		// TODO: Implement universal solution using properties
		if (!sOrgId) {
			// TODO: Add support for multiple exports without filling up local storage
			// let sExportID = mUrlParams["mis-exportID"];
			// this.mExportData = sap.ui.getCore().getModel("state").getProperty("/exports/" + sExportID);
			let mExportData = sap.ui.getCore().getModel("state").getProperty("/exports/data");

			sSolutionId = mExportData.solutionID;
			sPeriodId = mExportData.periodID;
			sOrgId = mExportData.orgUnitID;

		}


		this._reportingPeriod = new Text({
			text: {
				parts: ["StartDate", "EndDate"],
				formatter: function(oStart, oEnd) {
					if (!oStart || !oEnd) {
						return "";
					}
					const sStart = oStart.toISOString();
					const sEnd = oEnd.toISOString();

					return (
						"Reporting Period: " +
						sStart.substring(8, 10) + "/" + sStart.substring(5, 7) + "/" + sStart.substring(0, 4) +
						" - " +
						sEnd.substring(8, 10) + "/" + sEnd.substring(5, 7) + "/" + sEnd.substring(0, 4)
					);
				}
			}
		});
		this.setReportingPeriod(this._reportingPeriod);

		this._orgUnit = new Text({
			text: "Organizational Unit: {OrgName}"
		});
		this.setOrgUnit(this._orgUnit);

		this._reportingPeriod.bindElement("/PeriodVHSet(MISSolutionID='" + sSolutionId + "',PeriodID='" + sPeriodId + "')");
		this._orgUnit.bindElement("/OrgUnitSet(MISSolutionID='" + sSolutionId + "',PeriodID='" + sPeriodId + "',OrgID='" +
			sOrgId + "')");
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return ExportInfo;

});