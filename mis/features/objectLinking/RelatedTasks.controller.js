sap.ui.define([
	"mis/common/controller/PopoverController",
	"mis/common/constants/constants",
	"mis/common/textObject/formatter",
	"sap/ui/model/json/JSONModel"
], function(PopoverController, constants, formatter, JSONModel) {
	"use strict";

	let RelatedTasksController = PopoverController.extend("mis.features.objectLinking.RelatedTasks", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_formatter: formatter,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		_bindList: function(sPath) {
			let oList = this.getView().byId("relatedTasksList");
			oList.setBusy(true);
			oList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.objectLinking.RelatedTasksListItem", this);

			this.getModel().read(sPath, {
				urlParameters: {
					"$expand": "ActiveTaskCounter,Tasks,Tasks/Responsibles,Tasks/Links"
				},
				success: function(oData) {
					let taskData = [];
					oData.Tasks.results.forEach(function(elem) {
						elem.OrgName = oData.OrgName;
						if (elem.StatusID === "1" || elem.StatusID === "2") {
							taskData.push(elem);
						}
					});

					oList.bindAggregation("items", {
						path: "relatedTasks>/",
						template: oTemplate,
					});
					oList.setNoDataText(oData.ActiveTaskCounter.AccessCounter !== 0 ? "" : this.getModel("i18n").getResourceBundle().getText(
						"noTaskFound"));
					oList.setModel(new JSONModel(taskData), "relatedTasks");
					oList.setBusy(false);
				}.bind(this)
			});

		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overriden Functions
		// /////////////////////////////////////////////////////////////////////////////

		_load: function() {
			const oBindingPath = this.getBindingPath(constants.TEXT_OBJECT_TYPES.TASK, this._mOptions.path, null);
			this._bindList(oBindingPath.relatedProperty);
			this.updatePermission();
		},

		// /////////////////////////////////////////////////////////////////////////////
		/// Event Handler
		/////////////////////////////////////////////////////////////////////////////

		onTitlePressed: function(oEvent) {
			let oAction = oEvent.getSource().getBindingContext("relatedTasks").getObject();
			this.getOwnerComponent().getTextObjectDialogHelper().showAction(oAction.MISSolutionID, oAction.ActionID,
				oAction.PeriodID);
			oEvent.preventDefault();
		},

		_formatterMultiplePeople: function(aPerson) {
			return this._formatter.multiplePeople(this.getModel(), aPerson);
		},
		_formatterUrlForTask: function(sActionID, sMISSolutionID, sPeriodID) {
			return this.getRouter().urlForActionInMISSolution(sActionID, sMISSolutionID, sPeriodID);
		}
	});

	RelatedTasksController.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange,
		fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.objectLinking.RelatedTasks",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);
		return oController;
	};

	return RelatedTasksController;
});