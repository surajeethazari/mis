jQuery.sap.declare("mis.common.controls.textobject.library");

sap.ui.define([], function(jQuery) {
	"use strict";

	/**
	 * Textobject specific controls / details library
	 *
	 * @namespace
	 * @name mis.common.controls.textobject
	 * @public
	 */
	const lib = {};
	// delegate further initialization of this library to the Core
	sap.ui.getCore().initLibrary({
		name: "mis.common.controls.textobject",
		version: "1.60.18",
		dependencies: [
			"sap.m",
			"sap.ui.layout",
		],
		types: [],
		interfaces: [],
		controls: [
			// Layout
			"mis.common.controls.textobject.DetailsLayout",
			// Field controls to be used in DetailsLayout
			"mis.common.controls.textobject.Field", // Base class for all following fields
			"mis.common.controls.textobject.Date",
			"mis.common.controls.textobject.DoubleDate",
			"mis.common.controls.textobject.MultiInput",
			"mis.common.controls.textobject.MultiComboBox",
			"mis.common.controls.textobject.Person",
			"mis.common.controls.textobject.String",
			"mis.common.controls.textobject.Select",
			"mis.common.controls.textobject.Text",
			// Specialized working on the textobject context and thus specific to MIS
			"mis.common.controls.textobject.Access",
			"mis.common.controls.textobject.LastChange"
		],
		elements: []
	});

	return lib;

});