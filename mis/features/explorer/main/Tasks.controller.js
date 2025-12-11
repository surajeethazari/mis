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
	"mis/common/models/ErrorHandler",
	"mis/common/routing/MISRouter",
	"sap/ui/export/library",
	"mis/common/util/MISDevice"
], function(
	BaseAdminController, ValueHelps, Token, Tokenizer, formatter, MessageToast, TableUtil, TableLinkUtil,
	constants, JSONModel, ErrorHandler, MISRouter, exportLibrary, MISDevice
) {
	"use strict";

	return BaseAdminController.extend("mis.features.explorer.main.Tasks", {

		_formatter: formatter,

		onInit: function() {
			BaseAdminController.prototype.onInit.apply(this);
			this._oTable = this.byId("tasksTable");
			this.sDataPath = "/ActionTaskExplorerSet";
			this._oViewModel.setProperty("/exploreEditable", false);

			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_EXPLORER_TASKS, this.onNavigatedTo, this);

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		getDefaultBindingInfo: function(sSelectedPeriod) {
			let oMISSolID = this.oFilterBar.getFilterValue("MISSolutionID");
			if (oMISSolID === constants.MIS_SOLUTIONS.PR) {
				this.getView().getModel("viewModel").setProperty("/bA2Aonly", false);
				this.oFilterBar.getItem("PerspectiveA2A").setVisible(false);
				this.oFilterBar.getItem("PerspectivePR").setVisible(true);
				//this.oFilterBar.getItem("StrategicPillar").setVisible(false);
			} else {
				this.getView().getModel("viewModel").setProperty("/bA2Aonly", true);
				this.oFilterBar.getItem("PerspectiveA2A").setVisible(true);
				this.oFilterBar.getItem("PerspectivePR").setVisible(false);
				//this.oFilterBar.getItem("StrategicPillar").setVisible(true);
			}
			return {
				path: this.sDataPath,
				parameters: {
					expand: "TaskResponsibles,ActionResponsibles",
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

		onDueDateChanged: function() {
			BaseAdminController.prototype.onDateRangeChanged.call(this);
		},

		onSearch: function(oEvent) {
			if (this._missingOrgIDFilter()) {
				return;
			}
			if (this._missingMandatoryDueDateTaskRangeFilter()) {
				return;
			}

			//switch back to display mode when starting search
			this._oTable.setEditMode(false, true);

			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: this.createFilters()
			});
			this._oTable.bindRows(mBindingInfo, true);

			this._oTable.setNoData("No Data");
		},

		onOpenAction: function(oEvent) {
			let mData = oEvent.getSource().getBindingContext().getProperty("");
			this.getOwnerComponent().getTextObjectDialogHelper().showAction(mData.MISSolutionID, mData.ActionID, mData
				.PeriodID);
			oEvent.preventDefault();
		},

		onValueHelpOrgUnitInAction: function(oEvent) {
			let sDueDateRange = this.byId("filterBar").getItemControl("DueDateTaskRange").getValue();
			let sPeriod = this.byId("filterBar").getItemControl("PeriodPlusEmpty").getSelectedKey();
			if (sDueDateRange === "" && sPeriod === "") {
				return MessageToast.show(this.getModel("i18n").getResourceBundle().getText("appSelectDueDateRangeMessageToast"));
			}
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
				label: i18Model.getText("generalTaskTitle"),
				type: EdmType.String,
				property: "Subject",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTaskResponsible"),
				type: EdmType.String,
				property: "TaskResponsibles",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTaskDueDate"),
				type: EdmType.String,
				property: "DueDateTask",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTaskStatus"),
				type: EdmType.String,
				property: "Status",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalTaskOutcome"),
				type: EdmType.String,
				property: "Outcome",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionTitle"),
				type: EdmType.String,
				property: ["exportTitle", "ActionSubject"],
				template: "{0} {1}",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionResponsible"),
				type: EdmType.String,
				property: "exportPersonResponsible",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionDueDate"),
				type: EdmType.String,
				property: "exportActionInfoDueDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionStartDate"),
				type: EdmType.String,
				property: "exportActionInfoStartDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionEndDate"),
				type: EdmType.String,
				property: "exportActionInfoEndDate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionCompletion"),
				type: EdmType.String,
				property: "exportActionInfoCompletionRate",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionOutcome"),
				type: EdmType.String,
				property: "exportActionInfoOutcome",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionPriority"),
				type: EdmType.String,
				property: "exportActionInfoPriority",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionTag"),
				type: EdmType.String,
				property: "exportActionInfoGrouping",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionStatus"),
				type: EdmType.String,
				property: "exportActionInfoStatus",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionDescription"),
				type: EdmType.String,
				property: "exportActionInfoDescription",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionLastChangedLabelText"),
				type: EdmType.String,
				property: "exportActionInfoChangedAt",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalObjectCounterExport"),
				type: EdmType.String,
				property: "exportAccessCounter",
				width: 20
			});
			aCols.push({
				label: i18Model.getText("generalActionSecurityClassification"),
				type: EdmType.String,
				property: "exportActionSecurityClassification",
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

		onMultiComboSelectAll: function(oEvent) {
			const aItems = oEvent.getParameter('changedItem').getParent().getItems();
			const sItemLength = aItems.length - 1;
			//let aItem = aItems.splice(1);
			let bSelectAll = oEvent.getParameter('changedItem').getText() == "Select All";
			let bSelected = oEvent.getParameter('selected');
			if (bSelectAll && bSelected) {
				oEvent.getParameter('changedItem').getParent().setSelectedItems(aItems);
			} else if (bSelectAll && !bSelected) {
				oEvent.getParameter('changedItem').getParent().setSelectedItems("");
			} else {
				let aSelectedKeys = oEvent.getSource().getSelectedKeys();
				let bAll = aSelectedKeys.includes("All") || aSelectedKeys.includes("'All'");
				let bSelectAllIncl = aSelectedKeys.includes("NotificationPropertiesTask/IsAll|true") || bAll;
				let sLength = aSelectedKeys.length;
				if (bSelectAllIncl) {
					sLength = aSelectedKeys.length - 1;
				}
				let aAllselected = sLength === sItemLength;
				if (aAllselected) {
					oEvent.getSource().setSelectedItems(aItems);
				} else {
					let aSelectedItem = oEvent.getSource().getSelectedItems();
					let aSelectItem = [];
					aSelectedItem.forEach(function(item) {
						if (item.getKey() !== "NotificationPropertiesTask/IsAll|true" && item.getKey() !== "All" && item.getKey() !== "'All'") {
							aSelectItem.push(item);
						}
					});
					oEvent.getSource().setSelectedItems(aSelectItem);
				}
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// formatter
		// /////////////////////////////////////////////////////////////////////////////

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},

		_formatterUrlForAction: function(sID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActionInMISSolution(sID, sMISSolutionID, sPeriodID);
		}
	});
});