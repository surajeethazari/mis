jQuery.sap.declare("mis.common.controls.cards.library");

sap.ui.define(["sap/ui/thirdparty/jquery", "mis/common/constants/constants"], function(jQuery, constants) {
	"use strict";

	// List of Card-Controls available in the CardLayout Card Library
	// Objects with properties "control", "description" and "name"
	let aCardLibraryControls = [{
		// 	title: "Simple Card",
		// 	control: "mis.common.controls.cards.SimpleCard",
		// 	description: "Simple card that displays a heading and a subtitle"
		// }, {
		control: "mis.common.controls.cards.lib.ActionRingChartCard",
		title: "Action Pie",
		image: "lib/img/ActionRingChartCard.png"
	}, {
		control: "mis.common.controls.cards.lib.RiskIssueRadarCard",
		title: "Risk Issue Radar",
		image: "lib/img/RiskIssueRadarChartCard.png"
	}, {
		control: "mis.common.controls.cards.lib.RiskMapCard",
		title: "Risk Map",
		image: "lib/img/RiskMapChartCard.png"
	}, {
		control: "mis.common.controls.cards.lib.RiskSSUCard",
		title: "SSU Risk Matrix",
		image: "lib/img/SSUChartCard.png"
	}, {
		control: "mis.common.controls.cards.lib.IndicatorMicroChartCard",
		title: "Indicator Microchart",
		image: "lib/img/IndicatorMicroChartCard.png"
	}, {
		control: "mis.common.controls.cards.lib.ObjectListCard",
		title: "List",
		image: "lib/img/ObjectListCard.png"
	}, {
		control: "mis.common.controls.cards.lib.ObjectCountCard",
		title: "Count",
		image: "lib/img/ObjectCountCard.png"
	}];


	/**
	 * @namespace
	 * @name mis.common.controls.cards.charts
	 * @public
	 */
	/**
	 * @namespace
	 * @name mis.common.controls.cards.dialogs
	 * @public
	 */
	/**
	 * @namespace
	 * @name mis.common.controls.cards.lib
	 * @public
	 */
	/**
	 * @namespace
	 * @name mis.common.controls.cards.utils
	 * @public
	 */


	/**
	 * @namespace
	 * @name mis.common.controls.cards
	 * @public
	 */
	// Replace in next UI5 version with: let oCardsLibrary = sap.ui.getCore().initLibrary({...
	sap.ui.getCore().initLibrary({
		name: "mis.common.controls.cards",
		version: "1.38.16",
		dependencies: [
			"sap.m",
			"sap.ui.layout",
			"mis.common.controls"
		],
		types: [
			"mis.common.controls.cards.constants.Mode"
		],
		interfaces: [],
		controls: aCardLibraryControls.map(function(mCard) {
			return mCard.control;
		}).concat([
			"mis.common.controls.cards.Card",
			"mis.common.controls.cards.CardLayout",
			"mis.common.controls.cards.DomBasedCard",
			"mis.common.controls.cards.ListCard",
			"mis.common.controls.cards.OrgUnitCards",
			"mis.common.controls.cards.RiskChartCard",
			"mis.common.controls.cards.SimpleCard",
			"mis.common.controls.cards.StandardCard"
		]),
		elements: []
	});

	/* global mis */

	/**
	 * The custom control library.constants.
	 *
	 * @namespace
	 * @name mis.common.controls.cards.constants
	 * @public
	 */
	mis.common.controls.cards.constants = {
		/**
		 * Replace in next UI5 version with: oCardslibrary.constants.LibraryCards = ...
		 */

		/**
		 * Available object types for list / count cards
		 * @constant
		 * @type {map}
		 * @public
		 */
		LibraryCards: aCardLibraryControls,

		/**
		 * Available object types for list / count cards
		 * @constant
		 * @type {string[]}
		 * @public
		 */
		ObjectTypes: ["Indicator", "Action", "Risk", "RiskIssue", "StrategicObjective"],

		// Replace in next UI5 version with: oCardslibrary.constants.Mode = ...
		/**
		 * Card layout modes
		 * @constant
		 * @type {map}
		 * @public
		 */
		Mode: {
			/**
			 * Default mode
			 * @constant
			 * @type {string}
			 * @default
			 * @public
			 */
			Display: "display",
			/**
			 * Edit mode
			 * @constant
			 * @type {string}
			 * @public
			 */
			Edit: "edit"
		},


		/**
		 * Standard tile size: 11rem x 11rem
		 * @constant
		 * @type {int}
		 * @public
		 */
		CardBaseSize: 169, // 11rem = 11 * 16px = 176px

		/**
		 * Standard tile gap
		 * @constant
		 * @type {int}
		 * @public
		 */
		CardMargin: 16, // 0.5rem = 16 / 2 = 8px;


		/**
		 * Delay before a configuration change is prpagated to the cards. Configuration changes during this time will be cummulated
		 * @constant
		 * @type {int}
		 * @public
		 */
		ConfigurationUpdateDelay: 100,

		/**
		 * Reasons for a configuration change
		 * @constant
		 * @type {map}
		 * @public
		 */
		ChangeReasons: {
			/**
			 * The context of the layout changed
			 * @constant
			 * @type {string}
			 * @public
			 */
			Context: "context",
			/**
			 * The configuration was loaded from the back end
			 * @constant
			 * @type {string}
			 * @public
			 */
			Load: "Load",
			/**
			 * The user finished editing and saved the changes
			 * @constant
			 * @type {string}
			 * @public
			 */
			Edit: "edit"
		},

		MISNavigationTabs: {
			// See A2AMain.controller.js:
			// let _aValidTabKeys = ["Overview", "Cards", "Risks", "Actions", "Indicators", "MonitoringReports", "Meetings"];
			// let _aValidRiskTabKeys = ["Risks", "RiskActions", "RiskIssues", "RiskIssueActions"];
			"Indicator": ["Indicators", null], // TODO: Differentiate between Indicators and MRs?
			"Action": ["Actions", null],
			"Risk": ["Risks", "Risks"],
			"RiskIssue": ["Risks", "RiskIssues"],
			"StrategicObjective": ["Overview", null]
		}

	};




	// Replace in next UI5 version with: return oCardsLibrary;
	return mis.common.controls.cards;
});