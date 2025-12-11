sap.ui.define([
	"sap/ui/base/Object",
	"sap/m/Dialog",
	"sap/m/FlexBox",
	"sap/m/FlexDirection",
	"sap/m/FlexJustifyContent",
	"sap/m/FlexItemData",
	"sap/ui/core/Icon",
	"sap/base/Log",
	"mis/common/constants/constants"
], function(UI5Object, Dialog, FlexBox, FlexDirection, FlexJustifyContent, FlexItemData, Icon, Log, constants) {
	"use strict";


	function noop() {}

	function fnGetEventHandler(oContent, sHandlerName) {
		if (typeof oContent[sHandlerName] === "function") {
			return oContent[sHandlerName].bind(oContent);
		} else if (typeof oContent.getController === "function") {
			const oController = oContent.getController();
			if (typeof oController[sHandlerName] === "function") {
				return oController[sHandlerName].bind(oController);
			}
		}
		return noop;
	}

	/*
		Helper to show text objects and old versions of text objects inside a dialog.
	 */
	let TextObjectDialogHelper = UI5Object.extend("mis.common.controller.TextObjectDialogHelper", {

		//ref to the dialog
		_oDialog: null,

		//ref to the i18n model for translation purposes
		_oResourceBundle: null,

		/**
		 * Handles application errors by automatically attaching to the model events and displaying errors when needed.
		 * @class
		 * @param {sap.ui.core.UIComponent} oComponent reference to the app's component
		 * @public
		 * @alias mis.controller.TextObjectDialogHelper
		 */
		constructor: function(oComponent) {
			this._oResourceBundle = oComponent.getModel("i18n").getResourceBundle();
			this._oComponent = oComponent;
		},

		/**
		 * create instance of the dialog and add it as dependent to the given oView.
		 * there is only one instance of the dialog during runtime.
		 * @param  {object} oView ref to the parent view
		 */
		initializeDialog: function(oView) {
			if (this._oDialog) {
				return;
			}

			let oDialog = new Dialog({
				contentWidth: "90%",
				contentHeight: "80%",
				verticalScrolling: false,
				showHeader: false,
				afterClose: function() {
					//only destroy content, the dialog lives forever
					oDialog.destroyContent();
				}
			});

			//set the style class defined in component
			oDialog.addStyleClass(this._oComponent.getContentDensityClass());
			oDialog.addStyleClass("dialogWithoutVerticalScroll");
			oDialog.addStyleClass("misDetailViewDialog");
			//to get access to the global models
			oView.addDependent(oDialog);

			this._oDialog = oDialog;
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Methods
		// /////////////////////////////////////////////////////////////////////////////




		/**
		 * display the create mode of COMMENT text object in the dialog.
		 * @param  {string} sCreatePath the create path
		 * @param  {string} sMISSolutionID id of the mis solution in which the comment should be created
		 * @param  {string} sOrgUnitID org unit to create the comment in
		 * @param  {string} sPeriodID  period in which the object should be created
		 * @param  {function} fnOnAfterClose a callback function to what to do after closing
		 * @param  {boolean} bSupportCopy should it support copy
		 * @param  {boolean} bStrategicPillarOverview wheather it is Strategic Pillar Overview / Perspectives Overview page
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createComment: function(sCreatePath, sMISSolutionID, sOrgUnitID, sPeriodID, fnOnAfterClose, bSupportCopy, bStrategicPillarOverview) {
			return this._displayDialogForTextObject("mis.features.comments.CommentDetail",
				function initializeController(oController, fnCloseDialog) {
					let fnOnAfterCloseCallback = function() {
						fnCloseDialog();
						fnOnAfterClose();
					};
					oController.bSupportsCopy = !!bSupportCopy;
					oController.bStrategicPillarOverview = !!bStrategicPillarOverview;
					oController.shownCommentCreateModeInDialog(sCreatePath, sMISSolutionID, sOrgUnitID, sPeriodID,
						fnOnAfterCloseCallback);
				});
		},



		/**
		 * display the display mode of COMMENT text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sOrgUnitID org unit to create the comment in
		 * @param  {string} sTextObjectID id of the comment
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @param  {function} fnAfterClose a callback function to what to do after closing
		 * @param  {boolean} bSupportCopy should it support copy
		 * @param  {boolean} bAttach should comment support attachment option 
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showComment: function(sMISSolutionID, sOrgUnitID, sTextObjectID, sPeriodID, fnAfterClose, bSupportCopy, bAttach) {
			return this._displayDialogForTextObject("mis.features.comments.CommentDetail",
				function initializeController(oController, fnCloseDialog) {
					let fnClose = fnCloseDialog;
					if (fnAfterClose) {
						fnClose = function() {
							fnAfterClose.apply(this, arguments);
							fnCloseDialog.apply(this, arguments);
						};
					}
					oController.bSupportsCopy = !!bSupportCopy;
					if (bAttach === undefined) {
						oController.bAttach = true;
					} else {
						oController.bAttach = !!bAttach;
					}
					oController.shownCommentInDialog(sMISSolutionID, sOrgUnitID, sTextObjectID, sPeriodID, fnClose);
				});
		},




		////// General Implementation

		/**
		 * Shows a textobject in a dialog
		 *
		 * @param {string} sType - The Textobject type as defined in constants.TEXT_OBJECT_TYPES
		 * @param {string} sID - The Textobject ID
		 * @param {map} mOptions - Named arguments
		 * @param {string} mOptions.solutionID - The MIS Solution ID
		 * @param {string} mOptions.periodID - The Period ID
		 */
		async showTextobject(sType, sID, mOptions) {
			const sPath = this._getDetailsViewPath(sType, mOptions.indicatorSetup);

			function fnInitController(oController, fnCloseDialog) {
				oController.shownInDialog(mOptions.solutionID, sID, mOptions.periodID, fnCloseDialog);
			}
			await this._displayDialogForTextObject(sPath, fnInitController);
		},


		/**
		 * Shows a textobject version in a dialog
		 *
		 * @param {string} sType - The Textobject type as defined in constants.TEXT_OBJECT_TYPES
		 * @param {string} sID - The Textobject ID
		 * @param {map} mOptions - Named arguments
		 * @param {string} mOptions.solutionID - The MIS Solution ID
		 * @param {string} mOptions.periodID - The Period ID
		 * @param {string} mOptions.version - The version of the textobject
		 * @param {string} mOptions.subVersion - The sub-version of the textobject (only for actions and strategic objectives)
		 */
		async showTextobjectVersion(sType, sID, mOptions) {
			const sPath = this._getDetailsViewPath(sType, mOptions.indicatorSetup);

			function fnInitController(oController, fnCloseDialog) {
				oController.shownVersionInDialog(mOptions.solutionID, sID, mOptions.version, mOptions.periodID, fnCloseDialog, mOptions.subVersion);
			}
			await this._displayDialogForTextObject(sPath, fnInitController);
		},

		/**
		 * Shows create mode for a textobject in a dialog
		 *
		 * @param {string} sType - The Textobject type as defined in constants.TEXT_OBJECT_TYPES
		 * @param {map} mOptions - Named arguments
		 * @param {string} mOptions.solutionID - The MIS Solution ID
		 * @param {string} mOptions.periodID - The Period ID
		 * @param {string} mOptions.orgUnitID - The OrgUnit ID
		 * @param {any} mOptions.data - additional data
		 */
		async createTextobject(sType, mOptions) {
			const sPath = this._getDetailsViewPath(sType, mOptions.indicatorSetup);

			function fnInitController(oController, fnCloseDialog) {
				oController.shownCreateModeInDialog(mOptions.solutionID, mOptions.orgUnitID, mOptions.periodID, fnCloseDialog, mOptions.data);
			}
			await this._displayDialogForTextObject(sPath, fnInitController);
		},


		/**
		 * Shows create mode for a textobject in a dialog and adds a relation to another object
		 *
		 * @param {string} sType - The Textobject type as defined in constants.TEXT_OBJECT_TYPES
		 * @param {map} mOptions - Named arguments
		 * @param {string} mOptions.solutionID - The MIS Solution ID
		 * @param {string} mOptions.periodID - The Period ID
		 * @param {string} mOptions.orgUnitID - The OrgUnit ID
		 * @param {map} mOptions.relation - The data to create the relation
		 * @param {map} mOptions.relation.path - The path (NavigationProperty) on the new object pointing to the related object
		 * @param {map} mOptions.relation.object - The data of the related object
		 *
		 */
		async createRelatedTextobject(sType, mOptions) {
			const sPath = this._getDetailsViewPath(sType, mOptions.indicatorSetup);

			function fnInitController(oController, fnCloseDialog) {
				oController.shownCreateModeInDialogWithRelation(fnCloseDialog, mOptions);
			}
			await this._displayDialogForTextObject(sPath, fnInitController);
		},

		/**
		 * Returns the View path for the given textobject type's detail view
		 *
		 * @param {string} sType - The object Type as defined in constants.TEXT_OBJECT_TYPES
		 * @param {boolean} bIndicatorSetup - For indicators: if true, return the Setup- instead of Details-View
		 * @return {string} The path to Details or Setup view
		 */
		_getDetailsViewPath(sType, bIndicatorSetup) {
			switch (sType) {
				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					return "mis.features.assurance.ActivityDetail";

				case constants.TEXT_OBJECT_TYPES.FINDING:
					return "mis.features.assurance.FindingDetail";

				case constants.TEXT_OBJECT_TYPES.ACTION:
					return "mis.features.action.ActionDetail";

				case constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE:
					return "mis.features.strategicObjective.StrategicObjectiveDetail";

				case constants.TEXT_OBJECT_TYPES.RISK:
					return "mis.features.risk.RiskDetail";

				case constants.TEXT_OBJECT_TYPES.TRMRISK:
					return "mis.features.trm.TaskRiskManagementDetail";

				case constants.TEXT_OBJECT_TYPES.RISKISSUE:
					return "mis.features.riskIssue.RiskIssueDetail";

				case constants.TEXT_OBJECT_TYPES.WEEKLYREPORT:
					return "mis.features.weeklyReports.WeeklyReportDetail";

				case constants.TEXT_OBJECT_TYPES.COMMENT:
					return "mis.features.comments.CommentDetail";

				case constants.TEXT_OBJECT_TYPES.MEETING:
					return "mis.features.meeting.MeetingDetail";

				case constants.TEXT_OBJECT_TYPES.INDICATOR:
					return bIndicatorSetup ?
						"mis.features.indicatorVariant.IndicatorVariantSetup" :
						"mis.features.indicatorVariantDetail.IndicatorVariantDetail";

				case constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR:
					return bIndicatorSetup ?
						"mis.features.indicatorVariant.PeriodIndicatorVariantSetup" :
						"mis.features.indicatorVariantDetail.PeriodIndicatorVariantDetail";

				case constants.TEXT_OBJECT_TYPES.REPORT_DEFINITION:
					return "mis.features.reportDefinition.ReportDefinitionDetail";

				case constants.TEXT_OBJECT_TYPES.REPORT_TEMPLATE:
					return "mis.features.reportTemplate.ReportTemplateDetail";

				default:
					Log.error("[TextObjectDialogHelper] _getDetailsViewPath: No view path defined for type: " + sType);
					return null;
			}
		},



		// Indicators - IV Setup

		/**
		 * display the display mode of INDICATOR VARIANT text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the action
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showIndicatorVariantSetup: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.INDICATOR, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				indicatorSetup: true
			});
		},
		/**
		 * display the display mode of a version of an INDICATOR VARIANT text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the action
		 * @param  {string} sVersion  number of the version
		 * @param  {string} sPeriodID  id of period. needed to display the breadcrumb for this period
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showIndicatorVariantSetupVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.INDICATOR, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				version: sVersion,
				indicatorSetup: true
			});
		},
		// createIndicatorVariantSetup: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
		// 	return this.createTextobject(constants.TEXT_OBJECT_TYPES.INDICATOR, {
		// 		solutionID: sMISSolutionID,
		// 		periodID: sPeriodID,
		// 		orgUnitID: sOrgUnitID,
		// 		indicatorSetup: true
		// 	});
		// },


		// Indicators - IV Detail

		/**
		 * display the display mode of INDICATOR VARIANT text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the action
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showIndicatorVariantDetail: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.INDICATOR, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID
			});
		},
		// showIndicatorVariantDetailVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
		// 	return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.INDICATOR, sTextObjectID, {
		// 		solutionID: sMISSolutionID,
		// 		periodID: sPeriodID,
		// 		version: sVersion
		// 	});
		// },
		// createIndicatorVariantDetail: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
		// 	return this.createTextobject(constants.TEXT_OBJECT_TYPES.INDICATOR, {
		// 		solutionID: sMISSolutionID,
		// 		periodID: sPeriodID,
		// 		orgUnitID: sOrgUnitID
		// 	});
		// },

		// Indicators - PIV Setup

		/**
		 * display the display mode of INDICATOR PERIOD VARIANT text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the action
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showPeriodIndicatorVariantSetup: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				indicatorSetup: true
			});
		},
		// showPeriodIndicatorVariantSetupVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
		// 	return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR, sTextObjectID, {
		// 		solutionID: sMISSolutionID,
		// 		periodID: sPeriodID,
		// 		version: sVersion
		// 	});
		// },
		// createPeriodIndicatorVariantSetup: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
		// 	return this.createTextobject(constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR, {
		// 		solutionID: sMISSolutionID,
		// 		periodID: sPeriodID,
		// 		orgUnitID: sOrgUnitID
		// 	});
		// },

		// Indicators - PIV Detail

		/**
		 * display the display mode of INDICATOR PERIOD VARIANT text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the action
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showPeriodIndicatorVariantDetail: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID
			});
		},
		// showPeriodIndicatorVariantDetailVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
		// 	return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR, sTextObjectID, {
		// 		solutionID: sMISSolutionID,
		// 		periodID: sPeriodID,
		// 		version: sVersion
		// 	});
		// },
		// createPeriodIndicatorVariantDetail: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
		// 	return this.createTextobject(constants.TEXT_OBJECT_TYPES.PERIOD_INDICATOR, {
		// 		solutionID: sMISSolutionID,
		// 		periodID: sPeriodID,
		// 		orgUnitID: sOrgUnitID
		// 	});
		// },

		// Report Templates

		/**
		 * display the display mode of ReportTemplate text object in the dialog.
		 * @param  {string} sTextObjectID id of the report definition
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showReportTemplate: function(sTextObjectID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.REPORT_TEMPLATE, sTextObjectID, {});
		},
		/**
		 * display the display mode of a version of an RISK text object in the dialog.
		 * @param  {string} sTextObjectID id of the risk
		 * @param  {string} sVersion  number of the version
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showReportTemplateVersion: function(sTextObjectID, sVersion) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.REPORT_TEMPLATE, sTextObjectID, {
				version: sVersion
			});
		},
		/**
		 * display the create mode of ReportTemplate text object in the dialog.
		 * @param {object} oReportDefinition an object of the report definition
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createReportTemplate: function(oReportDefinition) {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.REPORT_TEMPLATE, {
				data: oReportDefinition
			});
		},


		// Report Definitions

		/**
		 * display the display mode of ReportDefinition text object in the dialog.
		 * @param  {string} sTextObjectID id of the report definition
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showReportDefinition: function(sTextObjectID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.REPORT_DEFINITION, sTextObjectID, {});
		},
		/**
		 * display the display mode of a version of an RISK text object in the dialog.
		 * @param  {string} sTextObjectID id of the risk
		 * @param  {string} sVersion  number of the version
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showReportDefinitionVersion: function(sTextObjectID, sVersion) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.REPORT_DEFINITION, sTextObjectID, {
				version: sVersion
			});
		},
		/**
		 * display the create mode of ReportDefinition text object in the dialog.
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createReportDefinition: function() {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.REPORT_DEFINITION, {});
		},

		// Strategic Objectives

		/**
		 * display the display mode of strategic objective text object in the dialog.
		 * @param  {string} sTextObjectID id of the risk issue
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showStrategicObjective: function(sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE, sTextObjectID, {
				solutionID: constants.MIS_SOLUTIONS.A2A,
				periodID: sPeriodID
			});
		},
		/**
		 * display the display mode of a version of an STRATEGIC OBJECTIVE text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the strategic objective
		 * @param  {string} sVersion  number of the version
		 * @param  {string} sPeriodID  id of period. needed to display the breadcrumb for this period
		 * @param  {string} sSubVersion number of the sub version to display (the parameter is optional and defaults to 0)
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showStrategicObjectiveVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID, sSubVersion) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				version: sVersion,
				subVersion: sSubVersion
			});
		},
		/**
		 * display the create mode of STRATEGIC OBJECTIVE text object in the dialog.
		 * @param  {string} sOrgUnitID org unit to create the strategic objective in
		 * @param  {string} sPeriodID  period in which the object should be created
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createStrategicObjective: function(sOrgUnitID, sPeriodID) {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.STRATEGIC_OBJECTIVE, {
				solutionID: constants.MIS_SOLUTIONS.A2A,
				periodID: sPeriodID,
				orgUnitID: sOrgUnitID
			});
		},


		// Risk Issues

		/**
		 * display the display mode of risk issue text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the risk issue
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showRiskIssue: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.RISKISSUE, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID
			});
		},
		/**
		 * display the display mode of a version of an RISK ISSUE text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the risk issue
		 * @param  {string} sVersion  number of the version
		 * @param  {string} sPeriodID  id of period. needed to display the breadcrumb for this period
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showRiskIssueVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.RISKISSUE, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				version: sVersion
			});
		},
		/**
		 * display the create mode of RISK ISSUE text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution in which the risk issue should be created
		 * @param  {string} sOrgUnitID org unit to create the action in
		 * @param  {string} sPeriodID  period in which the object should be created
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createRiskIssue: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.RISKISSUE, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				orgUnitID: sOrgUnitID
			});
		},

		// Task Risks

		/**
		 * display the display mode of risk text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the risk
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showTaskRisk: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.TRMRISK, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID
			});
		},
		/**
		 * display the display mode of a version of an RISK ISSUE text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the risk issue
		 * @param  {string} sVersion  number of the version
		 * @param  {string} sPeriodID  id of period. needed to display the breadcrumb for this period
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showTrmRiskVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.TRMRISK, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				version: sVersion
			});
		},


		// Risks

		/**
		 * display the display mode of risk text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the risk
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showRisk: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.RISK, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID
			});
		},

		/**
		 * display the display mode of a version of an RISK text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the risk
		 * @param  {string} sVersion  number of the version
		 * @param  {string} sPeriodID  id of period. needed to display the breadcrumb for this period
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showRiskVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.RISK, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				version: sVersion
			});
		},

		/**
		 * display the create mode of RISK text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution in which the risk should be created
		 * @param  {string} sOrgUnitID org unit to create the action in
		 * @param  {string} sPeriodID  period in which the object should be created
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createRisk: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.RISK, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				orgUnitID: sOrgUnitID
			});
		},

		/**
		 * display the create mode of RISK text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution in which the risk should be created
		 * @param  {string} sOrgUnitID org unit to create the action in
		 * @param  {string} sPeriodID  period in which the object should be created
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createTaskRisk: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.TRMRISK, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				orgUnitID: sOrgUnitID
			});
		},

		// Weekly Reports

		/**
		 * display the display mode of weekly report text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the weekly report
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showWeeklyReport: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.WEEKLYREPORT, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID
			});
		},
		/**
		 * display the display mode of a version of an weekly report text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the weekly report
		 * @param  {string} sVersion  number of the version
		 * @param  {string} sPeriodID  id of period. needed to display the breadcrumb for this period
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showWeeklyReportVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.WEEKLYREPORT, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				version: sVersion
			});
		},

		/**
		 * display the create mode of Weekly Report text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution in which the weekly report should be created
		 * @param  {string} sOrgUnitID org unit to create the weekly report in
		 * @param  {string} sPeriodID  period in which the object should be created
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createWeeklyReport: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.WEEKLYREPORT, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				orgUnitID: sOrgUnitID
			});
		},


		// Actions

		/**
		 * display the display mode of ACTION text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the action
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showAction: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.ACTION, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID
			});
		},

		/**
		 * display the display mode of a version of an ACTION text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the action
		 * @param  {string} sVersion  number of the version
		 * @param  {string} sPeriodID  id of period. needed to display the breadcrumb for this period
		 * @param  {string} sSubVersion number of the sub version to display (the parameter is optional and defaults to 0)
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showActionVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID, sSubVersion) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.ACTION, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				version: sVersion,
				subVersion: sSubVersion
			});
		},

		/**
		 * display the create mode of ACTION text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution in which the action should be created
		 * @param  {string} sOrgUnitID org unit to create the action in
		 * @param  {string} sPeriodID  period in which the object should be created
		 * @param  {function} fnAfterClose a callback function to what to do after closing
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createAction: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.ACTION, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				orgUnitID: sOrgUnitID
			});
		},

		/**
		 * display the create mode of ACTION text object in the dialog that also creates a relation automatically.
		 * @param  {object} mRelationObject the object that will be related to that action. All needed information is taken from this object.
		 * @param  {string} sRelationNavigation the navigation to create the relation.
		 * @param  {object} mSelectedOrgUnit a object of the selected Org unit
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createActionWithRelation: function(mRelationObject, sRelationNavigation, mSelectedOrgUnit) {
			let sDefaultAccess, bDefaultAccessTitle;
			if (sRelationNavigation.toLowerCase().includes(constants.ROUTING_ROUTE_NAMES.FINDING) && mRelationObject.ActivityInfo.ActivityTypeText.includes(
					"CAI")) {
				sDefaultAccess = "Restricted Level 1";
				bDefaultAccessTitle = true;
			}
			return this.createRelatedTextobject(constants.TEXT_OBJECT_TYPES.ACTION, {
				solutionID: mSelectedOrgUnit.MISSolutionID || mRelationObject.MISSolutionID,
				periodID: mSelectedOrgUnit.PeriodID || mRelationObject.PeriodID,
				orgUnitID: mSelectedOrgUnit.OrgID || mRelationObject.OrgID,
				relation: {
					object: mRelationObject,
					path: sRelationNavigation,
					multiple: true
				},
				defaultAccess: sDefaultAccess,
				defaultAccessTitle: bDefaultAccessTitle
			});
		},


		// Meetings

		/**
		 * display the display mode of MEETING text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sTextObjectID id of the action
		 * @param  {string} sPeriodID  id of period to display the text object in
		 * @returns {Promise} returns a promise to if the method is done
		 */
		showMeeting: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.MEETING, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID
			});
		},
		// showMeetingVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
		// 	return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.MEETING, sTextObjectID, {
		// 		solutionID: sMISSolutionID,
		// 		periodID: sPeriodID,
		// 		version: sVersion
		// 	});
		// },
		/**
		 * display the create mode of MEETING text object in the dialog.
		 * @param  {string} sMISSolutionID id of the mis solution
		 * @param  {string} sOrgUnitID org unit to create the action in
		 * @param  {string} sPeriodID  period in which the object should be created
		 * @param  {function} fnAfterClose a callback function to what to do after closing
		 * @returns {Promise} returns a promise to if the method is done
		 */
		createMeeting: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.MEETING, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				orgUnitID: sOrgUnitID
			});
		},


		/////// Assurance

		// Activities

		showActivity: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.ACTIVITY, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID
			});
		},
		showActivityVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.ACTIVITY, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				version: sVersion
			});
		},
		createActivity: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.ACTIVITY, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				orgUnitID: sOrgUnitID
			});
		},


		// Findings

		showFinding: function(sMISSolutionID, sTextObjectID, sPeriodID) {
			return this.showTextobject(constants.TEXT_OBJECT_TYPES.FINDING, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID
			});
		},
		showFindingVersion: function(sMISSolutionID, sTextObjectID, sVersion, sPeriodID) {
			return this.showTextobjectVersion(constants.TEXT_OBJECT_TYPES.FINDING, sTextObjectID, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				version: sVersion
			});
		},
		createFinding: function(sMISSolutionID, sOrgUnitID, sPeriodID) {
			return this.createTextobject(constants.TEXT_OBJECT_TYPES.FINDING, {
				solutionID: sMISSolutionID,
				periodID: sPeriodID,
				orgUnitID: sOrgUnitID
			});
		},

		/**
		 * Creates a single instance of the MessagePopover.
		 *
		 * @returns {sap.m.MessagePopover} a message popover item
		 * @private
		 */
		_getMessagePopover: function() {
			if (!this._oMP) {
				this._oMP = new sap.m.MessagePopover({
					items: {
						path: "message>/",
						template: new sap.m.MessagePopoverItem({
							description: "{message>description}",
							type: "{message>type}",
							title: "{message>message}"
						})
					}
				});
				this._oDialog.addDependent(this._oMP);
			}
			return this._oMP;
		},

		_createMessageIcon: function() {
			let oMessagesIcon = new Icon({
				src: "sap-icon://error",
				color: "#FF5501",
				visible: "{= ${message>/}.length > 0 }",
				decorative: false,
				press: this._onMessagesButtonPressed.bind(this)
			});
			oMessagesIcon.addStyleClass("misDetailViewDialogMessagesIcon");
			oMessagesIcon.addStyleClass("sapUiTinyMargin");
			return oMessagesIcon;
		},

		_createMessageArea: function() {
			let oMessageArea = new FlexBox({
				direction: FlexDirection.Column,
				justifyContent: FlexJustifyContent.End,
				width: "32px"
			});
			oMessageArea.addStyleClass("misDetailViewDialogMessageArea");

			oMessageArea.addItem(this._createMessageIcon());

			return oMessageArea;
		},

		_onMessagesButtonPressed: function(oEvent) {
			this._getMessagePopover().openBy(oEvent.getSource());
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * creates the view and controller. sets them as content for the
		 * dialog and displays the dialog if not already open
		 * @param  {string} sViewPath              path of the view to initialize
		 * @param  {function} fnInitializeController function to initialize the controller with
		 *                                           	 the ids needed to display the text object
		 * @returns {Promise} returns a promise to if the method is done
		 */
		_displayDialogForTextObject: function(sViewPath, fnInitializeController) {
			let that = this;
			let oPromise = new Promise(function(fnResolve, fnReject) {
				this._oComponent.runAsOwner(function() {
					this._oDialog.destroyContent();

					let oView = sap.ui.xmlview(sViewPath);
					let oController = oView.getController();

					let oContentContainer = new FlexBox({
						fitContainer: true
					});

					let oMessageArea = this._createMessageArea();
					oContentContainer.addItem(oMessageArea);

					oView.setLayoutData(new FlexItemData({
						growFactor: 1
					}));
					oContentContainer.addItem(oView);

					this._oDialog.addContent(oContentContainer);

					let fnCloseDialog = function() {
						fnGetEventHandler(oView, "onBeforeHide")();
						that._oDialog.close();
						fnGetEventHandler(oView, "onAfterHide")();
						fnResolve();
					};

					fnInitializeController(oController, fnCloseDialog);
					fnGetEventHandler(oView, "onBeforeShow")();

					let oTextObjectSubjectInput = oController.getView().byId(
						"textObjectSubjectInput"); //ID of subject input
					this._oDialog.setInitialFocus(oTextObjectSubjectInput);

					if (this._oDialog.isOpen() === false) {
						this._oDialog.open();
					}
					fnGetEventHandler(oView, "onAfterShow")();
				}.bind(this));

			}.bind(this));

			return oPromise;
		}

	});

	return TextObjectDialogHelper;
});