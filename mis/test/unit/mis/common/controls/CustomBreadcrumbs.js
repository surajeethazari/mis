sap.ui.define([
	"mis/common/controls/CustomBreadcrumbs",
	"sap/m/Link",
	"sap/ui/thirdparty/sinon",
	"sap/ui/thirdparty/sinon-qunit"
], function(CustomBreadcrumbs, Link) {
	"use strict";

	QUnit.module("CustomBreadcrumbs", {

		beforeEach: function() {
			this._oCtrl = new CustomBreadcrumbs();
			this._oCtrl.addLink(new Link());
			this._oCtrl.addLink(new Link());
		},

		afterEach: function() {
			this._oCtrl.destroy();
		}
	});

	QUnit.test("Should return all available links", function(assert) {

		// Act
		this._oCtrl.setIgnoreLastLink(false);

		// Assert
		assert.ok(this._oCtrl, "Control instantiated");
		assert.ok(this._oCtrl._getControlsForBreadcrumbTrail().length === 2, "2 links available");
	});


	QUnit.test("Should ignore the last link", function(assert) {
		// Act
		this._oCtrl.setIgnoreLastLink(true);

		// Assert
		assert.ok(this._oCtrl, "Control instantiated");
		assert.ok(this._oCtrl._getControlsForBreadcrumbTrail().length === 1, "1 link available");
	});

});