sap.ui.define([
	"./library",
	"./ValueHelpHierarchy",
	"mis/common/valuehelps/OrgUnitAndPerspectiveSelector",
	"mis/common/routing/MISRouter",
	"mis/common/constants/constants"
], function(
	library,
	ValueHelpHierarchy,
	OrgUnitAndPerspectiveSelector,
	MISRouter,
	constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const OrgUnitMulti = ValueHelpHierarchy.extend("mis.common.controls.textobject.OrgUnitMulti", {
		renderer: "mis.common.controls.textobject.ValueHelpHierarchyRenderer"
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	OrgUnitMulti.prototype.init = function() {
		ValueHelpHierarchy.prototype.init.apply(this, arguments);
		this.addStyleClass("misOrgUnitMulti");

		this.setTextName("OrgNameShort");
		this.setKeyName("OrgID");
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////
	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	///////////////////////////////////////////// Overwritten Functions ////////////////////////////////////////////


	OrgUnitMulti.prototype.onValueHelp = async function() {
		let oDialog = this.setAggregation("dialog");
		if (oDialog) {
			oDialog = new OrgUnitAndPerspectiveSelector({
				allowPerspectiveSelection: false,
				multiSelect: true,
				solutionID: constants.MIS_SOLUTIONS.A2A,
				// orgID: sOrgUnitID,
				periodID: constants.PERIODS.CURRENT_ID,
				selectableSolutionIDs: [constants.MIS_SOLUTIONS.A2A],
				checkAuthentication: false,
				router: MISRouter.getInstance(),
				contentHeight: "100%",
				contentWidth: "50%",
				title: "{i18n>assuranceOrgUnitvalueHelpDialogTitle}"
			});
			oDialog.addStyleClass("misOrgUnitValueHelp");
			this.setAggregation("dialog", oDialog);
		}

		const aPreselectedOrgUnitIDs = this.getValue().map(mOrgUnit => mOrgUnit.OrgID);

		await oDialog.setPreselection(constants.MIS_SOLUTIONS.A2A, aPreselectedOrgUnitIDs);
		oDialog.open(mSelected => {
			this.setValue(mSelected.OrgUnits);
		});
	};

	return OrgUnitMulti;

});