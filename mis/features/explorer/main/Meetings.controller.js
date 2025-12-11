sap.ui.define([
	"mis/common/controller/BaseAdminController",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/textObject/formatter",
	"mis/common/table/TableUtil",
	"mis/common/constants/constants",
	"mis/common/routing/MISRouter",
	"sap/ui/export/library",
	"mis/common/util/MISDevice",
	"sap/m/MessageToast"
], function(
	BaseAdminController, ValueHelps, formatter,
	TableUtil, constants, MISRouter, exportLibrary, MISDevice, MessageToast
) {
	"use strict";

	return BaseAdminController.extend("mis.features.explorer.main.Meetings", {

		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._oTable = this.byId("meetingsTable");
			this.sDataPath = "/MeetingSet";
			this._oViewModel.setProperty("/exploreEditable", false);

			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_MEETINGS, this.onNavigatedTo,
				this);

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		getDefaultBindingInfo: function() {
			return {
				path: this.sDataPath,
				parameters: {
					expand: "AccessCount,Owner,Organizers",
					columnConfig: this.createColumnConfig(),
					viewName: this.getView().sViewName,
					source: "Explore"
				}
			};
		},

		onStartDateChanged: function() {
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		onValueHelpMultipleOrgUnits: function(oEvent) {
			let sValRange = this.byId("filterBar").getItemControl("StartDateRange").getValue();
			let sPeriod = this.byId("filterBar").getItemControl("PeriodPlusEmpty").getSelectedKey();
			if (sValRange === "" && sPeriod === "") {
				return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectStartDateRangeMessageToast"));
			}
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},


		onSearch: function(oEvent) {
			if (this._missingOrgIDFilter()) {
				return;
			}
			if (this._missingMandatoryValidityRangeFilter()) {
				return;
			}

			//switch back to display mode when starting search

			// Only allow editing in current and future or empty period

			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: this.createFilters()
			});

			this._oTable.bindRows(mBindingInfo, true);

			this._oTable.setNoData("No Data");
		},

		onPersResponsibleValueHelp: function(oEvent) {
			let oModel = this.getOwnerComponent().getModel();
			let oInput = oEvent.getSource();

			let oValueHelps = new ValueHelps(oModel);
			oValueHelps.openUserValueHelp(MISDevice.getContentDensityClass(),
				function(oUser) {
					if (!oUser) {
						return;
					}

					let oContext = oInput.getBindingContext();
					oModel.setProperty("PersonResp", oUser.UserID, oContext);
				}
			);
		},

		onOpenMeeting: function(oEvent) {
			let mData = oEvent.getSource().getBindingContext().getProperty("");
			let oOnDialogClosed = this.getOwnerComponent().getTextObjectDialogHelper().showMeeting(mData
				.MISSolutionID, mData.ID, mData.PeriodID);
			oEvent.preventDefault();

			this._refreshTextObjectsByID(oOnDialogClosed, mData.ID);
		},

		onCreateNewMeeting: function(oEvent) {
			let sPeriodId = constants.PERIODS.CURRENT_ID;
			this._selectOrgUnit([constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR], constants.ORGUNIT_AUTH_FIELDS
				.AUTH_EDIT_MEETINGS).then(
				function(mSelectedOrgUnit) {
					let sOrgUnitId = mSelectedOrgUnit.OrgID;
					let sSolutionId = mSelectedOrgUnit.MISSolutionID;
					let oComponent = this.getOwnerComponent();
					if (oComponent.isMeetingActive()) {
						// In place:
						this.getRouter().navToNewMeeting(sSolutionId, sPeriodId, sOrgUnitId);

					} else {
						// In dialog:
						oComponent.getTextObjectDialogHelper().createMeeting(sSolutionId, sOrgUnitId, sPeriodId);
					}
				}.bind(this));
		},

		onValueHelpOrgUnitInMeeting: function(oEvent) {
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////


		_getTableUtil: function() {
			if (!this._oTableUtil) {
				this._oTableUtil = new TableUtil();
			}
			return this._oTableUtil;
		},

		createColumnConfig: function(oEvent) {
			let aCols = [];
			const EdmType = exportLibrary.EdmType;
			let i18Model = this.getView().getModel("i18n").getResourceBundle();

			aCols.push({
				label: i18Model.getText("generalGuid"),
				type: EdmType.String,
				property: "ID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOrgNameShort"),
				type: EdmType.String,
				property: "SharedOrgNameShort",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOrganizationalUnit"),
				type: EdmType.String,
				property: "exportOrganizationalUnit",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalNotifications"),
				type: EdmType.String,
				property: "NotificationProperties",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTitle"),
				type: EdmType.String,
				property: ["exportTitle", "Subject"],
				template: "{0} {1}",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDate"),
				type: EdmType.String,
				property: "StartDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOwner"),
				type: EdmType.String,
				property: "exportOwner",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalParticipants"),
				type: EdmType.String,
				property: "Organizers",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalObjectCounterExport"),
				type: EdmType.String,
				property: "exportAccessCounter",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalSecurityClassification"),
				type: EdmType.String,
				property: "SecurityClassification",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDisplayTitleOnly"),
				type: EdmType.Enumeration,
				property: "exportRestrictTitle",
				valueMap: {
					"true": "yes",
					"false": "no"
				},
				width: 20
			});
			return aCols;
		},
		// /////////////////////////////////////////////////////////////////////////////
		// /// formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},

		_formatterUrlForMeetings: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForMeetingInMISSolution(sID, sMISSolutionID, sPeriodID);
		}

	});
});