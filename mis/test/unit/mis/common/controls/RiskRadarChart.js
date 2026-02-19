sap.ui.define([
	"mis/common/controls/RiskRadarChart",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(RiskRadarChart, Link) {
	"use strict";

	// TODO: Databinding Tests: Create ODataModel with data from a MockServer and check for all SVG-Elements corresponding to the data

	QUnit.module("RiskRadar", {

		beforeEach: function() {
			this._oCtrl = new RiskRadarChart("RiskRadarQunit01");
		},

		afterEach: function() {
			this._oCtrl.destroy();
		}
	});

	QUnit.asyncTest("Basic Rendering", function(assert) {

		this._oCtrl.addDelegate({
			onAfterRendering: function() {
				assert.ok(this._oCtrl.getDomRef(), "Control instance DOM exists");

				assert.ok(this._oCtrl.getDomRef("chart"), "Chart SVG exists");

				assert.start();

			}.bind(this)
		});

		this._oCtrl.placeAt("content");
	});


	QUnit.test("Should ignore the last link", function(assert) {
		// Act
		this._oCtrl.setIgnoreLastLink(true);

		// Assert
		assert.ok(this._oCtrl, "Control instantiated");
		assert.ok(this._oCtrl._getControlsForBreadcrumbTrail().length === 1, "1 link available");
	});

});