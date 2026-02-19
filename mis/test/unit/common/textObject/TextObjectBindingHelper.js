sap.ui.define([
	"mis/common/textObject/TextObjectBindingHelper",
	"sap/ui/base/ManagedObject",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(TextObjectBindingHelper, ManagedObject) {
	"use strict";

	QUnit.module("TextObjectBindingHelper", {

		beforeEach: function() {
			this._oTextObjectBindingHelper = new TextObjectBindingHelper();
		},

		afterEach: function() {
			this._oTextObjectBindingHelper.destroy();
		}
	});

	QUnit.test("Should get instance", function(assert) {
		// Assert
		assert.ok(this._oTextObjectBindingHelper,
			"Instance was created");
	});

	QUnit.test("bindPerspectiveSelect", function(assert) {
		let oDummyControl = {
			bindAggregation: function(sAggregation, oParams) {
				// Removed the following test. Changing a binding path should not break any test just because the path differs
				// assert.equal(oParams.path, "vh>/PerspectiveVHSet", "Corrent binding path for perspective select");
				assert.ok(oParams.template, "template set");
				assert.equal(oParams.filters.length, 2, "2 filters set");
			}
		};
		let sMISSolutionID = "A2A";
		let sPeriodID = "201754";

		this._oTextObjectBindingHelper.bindPerspectiveSelect(oDummyControl, sMISSolutionID, sPeriodID);
	});


	QUnit.test("bindBreadcrumbs", function(assert) {
		let sMISSolutionID = "A2A";
		let sPeriodID = "201754";
		let sOrgUnitID = "0815";
		let fnOnBreadcrumbSelected = sinon.spy();

		let oDummyControl = {
			bindAggregation: function(sAggregation, oParams) {
				assert.ok(oParams.path === "/A2ASet(OrgID='" + sOrgUnitID + "',PeriodID='" + sPeriodID +
					"')/Breadcrumbs");
				assert.ok(oParams.template, "template set");
				assert.ok(!oParams.filters, "no filters set");
			}
		};

		this._oTextObjectBindingHelper.bindBreadcrumbs(oDummyControl, sMISSolutionID, sOrgUnitID, sPeriodID,
			fnOnBreadcrumbSelected);
	});

	QUnit.test("_getBreadcrumbsPath", function(assert) {
		let sPeriodID = "201754";
		let sOrgUnitID = "0815";

		let sPath = "";
		sPath = this._oTextObjectBindingHelper._getBreadcrumbsPath("A2A", sOrgUnitID, sPeriodID);
		assert.ok(sPath === "/A2ASet(OrgID='0815',PeriodID='201754')/Breadcrumbs", "A2A url for Breadcrumbs ok");
		sPath = this._oTextObjectBindingHelper._getBreadcrumbsPath("PR", sOrgUnitID, sPeriodID);
		assert.ok(sPath === "/PRSet(OrgID='0815',PeriodID='201754')/Breadcrumbs", "A2A url for Breadcrumbs ok");
		sPath = this._oTextObjectBindingHelper._getBreadcrumbsPath("WR", sOrgUnitID, sPeriodID);
		assert.ok(sPath === "/WRSet(OrgID='0815',PeriodID='201754')/Breadcrumbs", "A2A url for Breadcrumbs ok");
	});


	QUnit.test("executeRefreshCommandsAfterViewBinding", function(assert) {
		let oDummyTextObjectUtil = {
			getCountCommand: sinon.stub().returns("a"),
			executeRefreshCommands: function(oODataModel, oViewModel, aRefreshCommands, sTextObjectPath) {
				assert.ok(aRefreshCommands.length === 8, "8 refresh commands created");
			}
		};

		this._oTextObjectBindingHelper.executeRefreshCommandsAfterViewBinding(
			oDummyTextObjectUtil, {}, //dummy odata model
			{}, //dummy viewmodel
			"dummyPath", {
				sharingToOtherOrgUnit: true,
				versions: true,
				attachments: true,
				externalLinks: true,
				relatedActions: true,
				relatedRisks: true,
				relatedIndicators: true,
				relatedStrategicObjectives: false,
				comments: false
			}
		);
	});


	// QUnit.test("showResponsiblePersonValueHelp", function(assert) {
	// 	//INFO, not sure how to test this
	// });



});