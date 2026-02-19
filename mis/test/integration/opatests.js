sap.ui.getCore().attachInit(function() {
	if (!window.QUnit) {
		sap.ui.requireSync("sap/ui/thirdparty/qunit");
		sap.ui.requireSync("sap/ui/qunit/qunit-css");
		sap.ui.requireSync("sap/ui/thirdparty/sinon");
	}
	QUnit.config.autostart = false;

	sap.ui.require(["sap/ui/test/Opa5"], async function(Opa5) {
		// set up test service for local testing
		// new Opa5().iStartMyAppInAFrame("mock.html");

		const aCommon = await require(["mis/test/integration/pages/Common"]);
		Opa5.extendConfig({
			// autoWait: true,
			arrangements: new aCommon[0]()
		});

		// Load Pages
		await require([
			"mis/test/integration/pages/AmbitionToAction",
			"mis/test/integration/pages/AmbitionToActionActionDetail",
			"mis/test/integration/pages/AmbitionToActionRiskDetail",
			"mis/test/integration/pages/AmbitionToActionRiskIssueDetail",
			"mis/test/integration/pages/App",
			"mis/test/integration/pages/Definitions",
			"mis/test/integration/pages/Explore",
			"mis/test/integration/pages/ExploreTasks",
			"mis/test/integration/pages/MyArea",
			"mis/test/integration/pages/PartnerReports",
			"mis/test/integration/pages/WeeklyReports"
		]);

		// Load Journeys
		await require([
			"mis/test/integration/journeys/Common",
			"mis/test/integration/journeys/MyAreaJourney",
			"mis/test/integration/journeys/DefinitionsJourney",
			"mis/test/integration/journeys/A2AOverviewJourney",
			"mis/test/integration/journeys/A2ARisksJourney",
			"mis/test/integration/journeys/A2AActionsJourney",
			"mis/test/integration/journeys/ExploreJourney",
			"mis/test/integration/journeys/PartnerReportsJourney",
			"mis/test/integration/journeys/WeeklyReportsJourney"
		]);

		QUnit.start();

	});
});


function require(aUrls) {
	return new Promise(resolve => {
		sap.ui.require(aUrls, function() {
			resolve(arguments);
		});
	});
}