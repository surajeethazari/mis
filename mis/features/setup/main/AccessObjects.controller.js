sap.ui.define([
	"mis/common/controller/BaseAdminController",
	"mis/common/valuehelps/ValueHelps",
	"sap/m/Token",
	"sap/m/Tokenizer",
	"mis/common/textObject/formatter",
	"sap/m/MessageToast",
	"mis/common/table/TableUtil",
	"mis/common/constants/constants",
	"sap/ui/model/Filter",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"mis/common/util/MISDevice",
	"sap/ui/export/library"
], function(
	BaseAdminController, ValueHelps, Token, Tokenizer, formatter, MessageToast, TableUtil, constants,
	Filter, Button, Dialog, JSONModel, MISRouter, MISDevice, exportLibrary
) {
	"use strict";

	let AccessObjectsController = BaseAdminController.extend("mis.features.setup.main.AccessObjects", {
		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._oTable = this.byId("objectsTable");
			this.sDataPath = "/UserAuthObjectSet";
			this._sMISSolutionID = constants.MIS_SOLUTIONS.A2A;
			this._oViewModel.setProperty("/exploreEditable", false);

			//add additional buttons to the header button overflow toolbar
			let aAdditionalButtons = sap.ui.xmlfragment("mis.features.setup.main.AdditionalAccessToolbarButtons", this);
			aAdditionalButtons.reverse().map(function(oButton) {
				this._oTable.getToolbar().insertContent(oButton, 3);
			}.bind(this));

			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP_ACCESS_OBJECTS, this.onNavigatedTo,
				this);

			MISDevice.showNotOptimizedErrorOnMobile();
		},


		getDefaultBindingInfo: function() {
			return {
				path: this.sDataPath,
				parameters: {
					expand: "",
					columnConfig: this.createColumnConfig(),
					viewName: this.getView().sViewName,
					source: "Setup"
				}
			};
		},


		onSearch: function(oEvent) {
			if (!this.oFilterBar.isFilteredBy("OrgID")) {
				let oBundle = this.getModel("i18n").getResourceBundle();
				MessageToast.show(oBundle.getText("appSelectOrgUnitMessageToast"));
				return;
			}

			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: this.createFilters()
			});
			this._oTable.bindRows(mBindingInfo, true);
			this._oTable.setNoData("No Data");
		},


		onAccessObjectTitlePressed: function(oEvent) {
			let oODataModel = this.getOwnerComponent().getModel();
			let oObject = oEvent.getSource().getBindingContext().getObject();
			let sObjectPath = oEvent.getSource().getBindingContext().getPath();
			let sObjectType = oObject.ObjectType;

			let oDialogClosePromise = null;

			if (sObjectType === constants.TEXT_OBJECT_TYPES.ACTION) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showAction(oObject
					.MISSolutionID, oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.RISK) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showRisk(oObject
					.MISSolutionID, oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.RISKISSUE) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showRiskIssue(oObject
					.MISSolutionID, oObject.ID,
					oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showStrategicObjective(
					oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.WEEKLYREPORT) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showWeeklyReport(oObject
					.MISSolutionID, oObject.ID,
					oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.COMMENT) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showComment(oObject
					.MISSolutionID, oObject.OrgID,
					oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.INDICATOR) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showIndicatorVariantDetail(
					oObject.MISSolutionID,
					oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.MEETING) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showMeeting(oObject
					.MISSolutionID, oObject.ID,
					oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.ACTIVITY) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showActivity(
					oObject.MISSolutionID,
					oObject.ID, oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.FINDING) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showFinding(oObject
					.MISSolutionID, oObject.ID,
					oObject.PeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.TRMRISK) {
				oDialogClosePromise = this.getOwnerComponent().getTextObjectDialogHelper().showTaskRisk(oObject
					.MISSolutionID, oObject.ID,
					oObject.PeriodID);
			}
			oEvent.preventDefault();

			//refresh the userAuthObject in case
			if (oDialogClosePromise) {
				oDialogClosePromise.then(function onClose(oTextObjectControllerRes) {
					oODataModel.read(sObjectPath);
				});
			}
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Overwrites
		// /////////////////////////////////////////////////////////////////////////////

		_needsOriginAreaFilter: function() {
			return false;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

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
				label: i18Model.getText("generalMISSolution"),
				type: EdmType.String,
				property: "MISSolID",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOrgNameShort"),
				type: EdmType.String,
				property: "OrgNameShort",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOrganizationalUnit"),
				type: EdmType.String,
				property: "OrgName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("accessObjectType"),
				type: EdmType.String,
				property: "ObjectTypeText",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("accessObjectTitle"),
				type: EdmType.String,
				property: "ObjectTitle",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalSecurityClassification"),
				type: EdmType.String,
				property: "SecurityClassification",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalUser"),
				type: EdmType.String,
				property: "UserName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalEmail"),
				type: EdmType.String,
				property: "Email",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalHROrganizationalUnit"),
				type: EdmType.String,
				property: "UserHROrgName",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("accessAccessRights"),
				type: EdmType.Enumeration,
				property: "accessRights",
				valueMap: {
					"true": i18Model.getText("accessReadAndWrite"),
					"false": i18Model.getText("accessReadOnly")
				},
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDisplayTitleOnly"),
				type: EdmType.Enumeration,
				property: "RestrictionOnlyTitleDisplay",
				valueMap: {
					"true": "yes",
					"false": "no"
				},
				width: 20
			});

			return aCols;

		},

		_formatterMISSolutionID: function(sSolutionID) {
			let sDescription = constants.MIS_SOLUTIONS_DESCRIPTIONS[sSolutionID];
			if (sDescription) {
				return sDescription;
			}
			return sSolutionID;
		},

		_formatterObjectTypeLink: function(sID, sMISSolutionID, sPeriodID, sObjectType) {
			if (sObjectType === constants.TEXT_OBJECT_TYPES.ACTION) {
				return this.getRouter().urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.RISK) {
				return this.getRouter().urlForRiskInMISSolution(sID, sMISSolutionID, sPeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.RISKISSUE) {
				return this.getRouter().urlForRiskIssueInMISSolution(sID, sMISSolutionID, sPeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE) {
				return this.getRouter().urlForStrategicObjective(sID, sMISSolutionID, sPeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.WEEKLYREPORT) {
				return this.getRouter().urlForWeeklyReport(sID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.COMMENT) {
				return "";
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.INDICATOR) {
				return this.getRouter().urlForIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.MEETING) {
				return this.getRouter().urlForMeetingInMISSolution(sID, sMISSolutionID, sPeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.ACTIVITY) {
				return this.getRouter().urlForActivityInMISSolution(sID, sMISSolutionID, sPeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.FINDING) {
				return this.getRouter().urlForFindingInMISSolution(sID, sMISSolutionID, sPeriodID);
			} else if (sObjectType === constants.TEXT_OBJECT_TYPES.TRMRISK) {
				return this.getRouter().urlForRiskTrmInMISSolution(sID, sMISSolutionID, sPeriodID);
			}
		},


		_getTableUtil: function() {
			if (!this._oTableUtil) {
				this._oTableUtil = new TableUtil();
			}
			return this._oTableUtil;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event Handler
		// /////////////////////////////////////////////////////////////////////////////

		onValueHelpOrgUnitInAccessRights: function(oEvent) {
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},

		_onOpenDocumentLink: function(oEvent) {
			let oDocumentLink = oEvent.getSource().getBindingContext().getObject();
			let oWindow = window.open(oDocumentLink.Link, "_blank");
			oWindow.focus();
		},

		onOpenRoleDescriptions: function(oEvent) {
			this._onOpenDocumentLink(oEvent);
		},

		onOpenAccessIT: function(oEvent) {
			this._onOpenDocumentLink(oEvent);
		}

	});

	return AccessObjectsController;
});