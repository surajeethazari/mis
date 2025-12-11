sap.ui.define([
	"mis/common/controller/BaseAdminController",
	"mis/common/valuehelps/ValueHelps",
	"sap/m/Token",
	"sap/m/Tokenizer",
	"mis/common/textObject/formatter",
	"sap/m/MessageToast",
	"mis/common/table/TableUtil",
	"mis/common/table/TableLinkUtil",
	"mis/common/constants/constants",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"mis/common/models/ErrorHandler",
	"mis/common/routing/MISRouter",
	"sap/ui/export/library",
	"mis/common/util/MISDevice"
], function(
	BaseAdminController, ValueHelps, Token, Tokenizer, formatter, MessageToast,
	TableUtil, TableLinkUtil, constants, JSONModel, Filter, ErrorHandler, MISRouter, exportLibrary, MISDevice
) {
	"use strict";

	return BaseAdminController.extend("mis.features.explorer.main.Actions", {

		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._oTable = this.byId("actionsTable");
			this.sDataPath = "/ActionSet";
			this._oViewModel.setProperty("/exploreEditable", false);

			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_ACTIONS, this.onNavigatedTo, this);

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		onPeriodFilterChanged: function(oEvent) {
			BaseAdminController.prototype.onPeriodFilterChanged.call(this, oEvent);
			if (oEvent.getParameter("selectedItem").getKey() === "") {
				this.byId("idVStartRange").getControl().setValue("");
			}
		},

		onStartRangeChange: function() {
			this.byId("idValRange").getControl().setValue("");
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},
		onValRangeChange: function() {
			this.byId("idVStartRange").getControl().setValue("");
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		getDefaultBindingInfo: function() {
			let oMISSolID = this.oFilterBar.getFilterValue("MISSolutionID");
			if (oMISSolID === constants.MIS_SOLUTIONS.PR) {
				this.getView().getModel("viewModel").setProperty("/bA2Aonly", false);
				this.oFilterBar.getItem("PerspectiveA2A").setVisible(false);
				this.oFilterBar.getItem("PerspectivePR").setVisible(true);
				this.oFilterBar.getItem("StrategicPillar").setVisible(false);
			} else {
				this.getView().getModel("viewModel").setProperty("/bA2Aonly", true);
				this.oFilterBar.getItem("PerspectiveA2A").setVisible(true);
				this.oFilterBar.getItem("PerspectivePR").setVisible(false);
				this.oFilterBar.getItem("StrategicPillar").setVisible(true);
			}
			return {
				path: this.sDataPath,
				parameters: {
					expand: "AccessCount,PersonResponsibles,PerspectivesVH",
					columnConfig: this.createColumnConfig(),
					viewName: this.getView().sViewName,
					source: "Explore"
				}
			};
		},

		onSolutionChanged: function(oEvent) {
			this._sMISSolutionID = oEvent.getSource().getSelectedItem().getKey();
			this._resetSelectedOrgUnit();
			if (this._sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				this.getView().getModel("viewModel").setProperty("/bA2Aonly", false);
				this.oFilterBar.getItem("PerspectiveA2A").setVisible(false);
				this.oFilterBar.getItem("PerspectivePR").setVisible(true);
				this.oFilterBar.getItem("StrategicPillar").setVisible(false);
			} else {
				this.getView().getModel("viewModel").setProperty("/bA2Aonly", true);
				this.oFilterBar.getItem("PerspectiveA2A").setVisible(true);
				this.oFilterBar.getItem("PerspectivePR").setVisible(false);
				this.oFilterBar.getItem("StrategicPillar").setVisible(true);
			}
		},


		onSearch: function(oEvent) {
			if (this._missingOrgIDFilter()) {
				return;
			}
			if (this._oViewModel.getProperty("/sSelectedPeriod") === '' &&
				!this.oFilterBar.isFilteredBy("StartDate") && !this.oFilterBar.isFilteredBy("EndDate")) {
				return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandStartDateRangeMessageToast"));
			}

			//switch back to display mode when starting search
			this._oTable.setEditMode(false, true);

			// Only allow editing in reporting, current and future or empty period
			this._oTable.setEnableEdit(false);
			let sSelectedPeriod = this.oFilterBar.getFilterValue("PeriodID");
			if (
				sSelectedPeriod === constants.PERIODS.CURRENT_ID ||
				sSelectedPeriod === constants.PERIODS.FUTURE_ID ||
				sSelectedPeriod === null
			) {
				this._oTable.setEnableEdit(true);
			}

			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: this.createFilters()
			});

			this.getView().getModel("periodsModel").setProperty("/bInactive", this.oFilterBar.getFilterValue(
				"Inactive"));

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

		onOpenAction: function(oEvent) {
			let mData = oEvent.getSource().getBindingContext().getProperty("");
			let oOnDialogClosed = this.getOwnerComponent().getTextObjectDialogHelper().showAction(mData.MISSolutionID,
				mData.ID, mData.PeriodID);
			oEvent.preventDefault();

			this._refreshTextObjectsByID(oOnDialogClosed, mData.ID);
		},

		onCreateNewAction: function(oEvent) {
			let sPeriodId = constants.PERIODS.CURRENT_ID;
			this._selectOrgUnit([constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR], constants.ORGUNIT_AUTH_FIELDS
				.AUTH_EDIT_ACTIONS).then(
				function(mSelectedOrgUnit) {
					let sOrgUnitId = mSelectedOrgUnit.OrgID;
					let sSolutionId = mSelectedOrgUnit.MISSolutionID;
					let oComponent = this.getOwnerComponent();
					if (oComponent.isMeetingActive()) {
						// In place:
						this.getRouter().navToNewAction(sSolutionId, sPeriodId, sOrgUnitId);
					} else {
						// In dialog:
						oComponent.getTextObjectDialogHelper().createAction(sSolutionId, sOrgUnitId, sPeriodId);
					}
				}.bind(this));
		},

		onValueHelpOrgUnitInAction: function(oEvent) {
			let sValRange = this.byId("filterBar").getItemControl("ValRange").getValue();
			let sStartRange = this.byId("filterBar").getItemControl("StartRange").getValue();
			let sPeriod = this.byId("filterBar").getItemControl("PeriodPlusEmpty").getSelectedKey();
			if (sValRange === "" && sStartRange === "" && sPeriod === "") {
				return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectValandStartDateRangeMessageToast"));
			}
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},

		onValueHelpReportDefinitionID: function(oEvent) {
			let oInput = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oValueHelps = new ValueHelps(oModel);
			let oVHModel = this.getModel("vh");
			oValueHelps.openReportDefinitionValueHelp(oVHModel,
				function onOkPressed(oReportDefinition) {
					if (!oReportDefinition) {
						return;
					}
					oInput.removeAllTokens();
					oInput.addToken(new Token({
						key: oReportDefinition.ID,
						text: oReportDefinition.Subject
					}));
				}
			);
		},

		onReportDefinitionFilterChange: function(oEvent) {
			let oInput = oEvent.getSource();
			let sType = oEvent.getParameters().type;
			if (sType === Tokenizer.TokenChangeType.Removed) {
				oInput.data("filterValue", undefined);
			}
			if (sType === Tokenizer.TokenChangeType.Added) {
				let oToken = oEvent.getParameters().token;
				oInput.data("filterValue", oToken.getKey());
			}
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
				label: i18Model.getText("generalPerspective"),
				type: EdmType.String,
				property: "Perspective",
				width: 20
			});
			if (this.getView().getModel("viewModel").getProperty("/bA2Aonly")) {
				aCols.push({
					label: i18Model.getText("generalStrategicPillars"),
					type: EdmType.String,
					property: "StrategicPillar",
					width: 20
				});
			}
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
				label: i18Model.getText("generalResponsible"),
				type: EdmType.String,
				property: "exportPersonResponsible",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalDueDate"),
				type: EdmType.String,
				property: "DueDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalInitialDueDate"),
				type: EdmType.String,
				property: "InitialDueDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalStartDate"),
				type: EdmType.String,
				property: "StartDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalEndDate"),
				type: EdmType.String,
				property: "EndDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalCompletion"),
				type: EdmType.String,
				property: "exportCompletionRate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalOutcome"),
				type: EdmType.String,
				property: "Outcome",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalPriority"),
				type: EdmType.String,
				property: "Priority",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTag"),
				type: EdmType.String,
				property: "Grouping",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalStatus"),
				type: EdmType.String,
				property: "Status",
				width: 20
			});
			if (this.getView().getModel("viewModel").getProperty("/bA2Aonly")) {
				aCols.push({
					label: i18Model.getText("actionPurposeAndDesiredOutcome"),
					type: EdmType.String,
					property: "PurposeDesiredOutcome",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("actionDescribeAction"),
					type: EdmType.String,
					property: "DescribeAction",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("generalComments"),
					type: EdmType.String,
					property: "Comments",
					width: 20
				});
				aCols.push({
					label: i18Model.getText("actionActionSummary"),
					type: EdmType.String,
					property: "exportDescription",
					width: 20
				});
			} else {
				aCols.push({
					label: i18Model.getText("generalDescription"),
					type: EdmType.String,
					property: "exportDescription",
					width: 20
				});
			}
			aCols.push({
				label: i18Model.getText("generalLastChangedLabelText"),
				type: EdmType.String,
				property: ["ChangedAt", "ChangedByFirstName", "ChangedByLastName"],
				template: "{0} by {1} {2}",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalObjectCounterExport"),
				type: EdmType.String,
				property: "exportAccessCounter",
				wwidth: 20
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
				width: 15
			});
			return aCols;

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



		// /////////////////////////////////////////////////////////////////////////////
		// /// formatter
		// /////////////////////////////////////////////////////////////////////////////

		formatterPersonRespID2Name: function(sPersonRespID) {
			if (sPersonRespID === null) {
				return "";
			}

			let oModel = this.getModel();
			let oUser = oModel.getProperty("/UserVHSet('" + sPersonRespID + "')");
			if (!oUser) {
				return "";
			}
			return oUser.FirstName + " " + oUser.LastName;
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},

		_formatterUrlForAction: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID);
		}

	});
});