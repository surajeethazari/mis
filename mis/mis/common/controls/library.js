jQuery.sap.declare("mis.common.controls.library");

/**
 * Initialization Code and shared classes of library sap.m.
 */
sap.ui.define(["sap/ui/thirdparty/jquery"], // referenced here to enable the Support feature
	function(jQuery) {

		"use strict";


		/**
		 * The custom control library.
		 *
		 * @namespace
		 * @name mis.common.controls
		 * @public
		 */

		let mis = {};
		mis.common = {};
		mis.common.controls = {};

		// delegate further initialization of this library to the Core
		sap.ui.getCore().initLibrary({
			name: "mis.common.controls",
			version: "1.38.16",
			dependencies: [
				"sap.m",
				"sap.ui.layout",
				"sap.ui.table"
			],
			types: [],
			interfaces: [],
			controls: [
				"mis.common.controls.RTE",
				"mis.common.controls.OrgHierarchy",
				"mis.common.controls.FavColumnListItem",
				"mis.common.controls.QuickEditTable",
				"mis.common.controls.QuickEditGridTable",
				"mis.common.controls.QuickEditToolbar",
				"mis.common.controls.reportvariables.ReportVariables",
				"mis.common.controls.reportvariables.VariableDialog",
				"mis.common.controls.TagSearch",
				"mis.common.controls.TokenSearchDialog"
			],
			elements: [
				"mis.common.controls.OrgHierarchyItem",
				"mis.common.controls.reportvariables.QueryVariable",
				"mis.common.controls.reportvariables.QueryVariableValue"
			]
		});

		sap.ui.lazyRequire("mis.common.controls.reportvariables.ControlFactory");

		return mis.common.controls;

	});