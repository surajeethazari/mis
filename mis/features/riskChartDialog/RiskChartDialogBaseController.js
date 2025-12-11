sap.ui.define([
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/controller/BaseController",
	"mis/common/table/TableLinkUtil",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants"
], function(
	Filter, FilterOperator, BaseController, TableLinkUtil, formatter, constants) {
	"use strict";

	let RiskChartDialogBaseController = BaseController.extend("mis.features.riskChartDialog.RiskChartDialogBaseController", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		_oDialog: null,

		_formatters: formatter,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			if (BaseController.prototype.onInit) {
				BaseController.prototype.onInit.apply(this, arguments);
			}

			this._mChartBindingInfos = {};
		},

		onExit: function() {
			if (BaseController.prototype.onExit) {
				BaseController.prototype.onExit.apply(this, arguments);
			}

			if (this._oDialog) {
				this._oDialog.destroy();
			}
			this._oDialog = null;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Functions
		// /////////////////////////////////////////////////////////////////////////////

		showDialog: function() {
			this._oDialog.open();
		},


		setBusyState: function(bBusyState) {
			this._oDialog.setBusy(bBusyState);
		},

		closeDialog: function() {
			this._oDialog.close();
		},

		getTable: function() {
			return this._oTable;
		},

		onGetLinkPressed: function(sType, oEvent) {
			let oActionStatus = oEvent.getParameter("actionStatus");
			let sChartType = sType;
			if (sType === "1") {
				sType = "Map";
			} else if (sType === "2") {
				sType = "MonMap";
			} else if (sType === "3") {
				sType = "NonMonMap";
			}
			TableLinkUtil.copyLink(
				this.getTable(),
				/* fnSuccess: */
				oActionStatus.reportSuccess.bind(oActionStatus),
				/* fnFailure: */
				oActionStatus.reset.bind(oActionStatus),
				/* mHashValues */
				{
					"action": "showChart" + sType
				}
			);
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////

		completionRateBasedOnSolution: function(sCompletionRate, sSolutionId) {
			if (["", "000", "0", "00", null].includes(sCompletionRate)) {
				if (sSolutionId === constants.MIS_SOLUTIONS.A2A) {
					return parseInt("000", 10) + "%";
				} else {
					return "";
				}
			} else
				return parseInt(sCompletionRate, 10) + "%";
		},

		_formatterUrlForAction: function(sID) {
			if (!sID) {
				return "";
			}
			return this._oCallerView.getController().getRouter().urlForAction(sID);
		},

		_formatterUrlForActivity: function(sID) {
			if (!sID) {
				return "";
			}
			return this._oCallerView.getController().getRouter().urlForActivity(sID);
		},

		_formatterUrlForRisk: function(sID) {
			return this._oCallerView.getController().getRouter().urlForRisk(sID);
		},

		_formatterUrlForRiskIssue: function(sID) {
			return this._oCallerView.getController().getRouter().urlForRiskIssue(sID);
		},

		_formatterUrlForTRMRisk: function(sID) {
			return this._oCallerView.getController().getRouter().urlForRiskTrm(sID);
		},

		_formatterIsPositive: function() {
			for (let i = 0; i < arguments.length; ++i) {
				if (arguments[i] < 0) {
					return false;
				}
			}
			return true;
		},

		_formatterShared: function(sID1, sID2, sOrgName) {
			return sID1 === sID2 ? "" : sOrgName;
		},

		_formattEffectiveness: function(oValue) {
			if (oValue) {
				return ["Unsatisfactory", "Limited", "Moderate", "Satisfactory"][oValue - 1];
			}
		},

		_formatterUrlForRiskResponse: function(sID, sTextObjectType) {
			if (sTextObjectType && sID) {
				if (sTextObjectType === 'R') {
					return this._oCallerView.getController().getRouter().urlForRisk(sID);
				} else {
					return this._oCallerView.getController().getRouter().urlForRiskIssue(sID);
				}
			}
		},

		_formatRiskManagers: function(aPerson) {
			return this._formatters.multiplePeople(this.getModel(), aPerson);
		},

		_formatterMultipleManagers: function(aManagers) {
			if (aManagers.__list) {
				return this._formatters.multipleObjects(this.getModel(), "FullName", aManagers.__list);
			}
		},


	});
	// /////////////////////////////////////////////////////////////////////////////
	// /// Factory method
	// /////////////////////////////////////////////////////////////////////////////



	RiskChartDialogBaseController.createController = function(sViewPath, oCallerView, sDensityStyleClass, fnAfterDialogClose) {
		let oView = sap.ui.xmlview(sViewPath);
		oView.addStyleClass(sDensityStyleClass);
		let oController = oView.getController();
		oController._initializeDialog(oView, oCallerView, fnAfterDialogClose);
		return oController;
	};

	return RiskChartDialogBaseController;
});