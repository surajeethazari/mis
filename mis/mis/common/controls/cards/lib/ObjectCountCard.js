sap.ui.define([
	"../library", "../utils/Utils", "../utils/MisUtils", "../StandardCard", "sap/m/HBox",
	"sap/ui/core/Icon", "sap/m/Text",
	"sap/ui/model/Filter", "sap/ui/model/FilterOperator", "sap/ui/model/Sorter",
	"mis/common/constants/constants"
], function(
	library, Utils, MisUtils, StandardCard, HBox, Icon, Text, Filter, FilterOperator, Sorter, constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	/**
	 * @class
	 * @name mis.common.controls.cards.lib.ActionRingChartCard
	 * @public
	 */
	let ObjectCountCard = StandardCard.extend("mis.common.controls.cards.lib.ObjectCountCard", {
		metadata: {
			properties: {
				objectType: {
					type: "string",
					defaultValue: "Indicator"
				}
			}
		},
		renderer: "mis.common.controls.cards.CardRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ObjectCountCard.prototype.init = function() {
		StandardCard.prototype.init.apply(this, arguments);
		this.addStyleClass("misObjectCountCard");

		this.addCardOption("objectType", {
			title: "Object",
			values: library.constants.ObjectTypes
		});
		this.addCardOption("width/height", {
			title: "Size",
			values: ["1/1"]
		});

		this.setWidth(1);
		this.setHeight(1);
		this.setTitle("Indicators");
		this.setSubtitle("");

	};

	ObjectCountCard.prototype.createContent = function() {
		this._oIcon = new Icon();
		this._oCount = new Text({
			textAlign: "End",
			text: "..."
		});

		this.addContent(new HBox({
			items: [this._oCount, this._oIcon]
		}));
	};

	ObjectCountCard.prototype.exit = function() {
		this._oIcon.destroy();
		this._oCount.destroy();
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	ObjectCountCard.prototype.setObjectType = function(sObjectType) {
		this.setProperty("objectType", sObjectType, true);
		this.triggerConfigurationChange();
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	ObjectCountCard.prototype.onConfigurationChange = function(oEvent) {
		let mConfiguration = this.getConfiguration();
		if (!mConfiguration) {
			return;
		}
		this.setBusy(true);

		let sObjectType = this.getObjectType();
		let sPath = "/" + sObjectType + "Set";
		let sIcon;

		switch (sObjectType) {
			case "Indicator":
				sPath = mConfiguration.PeriodID === constants.PERIODS.FUTURE_ID ? "/IndicatorVariantSet" :
					"/IndicatorPeriodVariantSet";
				sIcon = "vertical-bar-chart-2";
				break;

			case "Action":
				sIcon = "complete";
				break;

			case "Risk":
				sIcon = "compare-2";
				break;

			case "RiskIssue":
				sIcon = "compare-2";
				break;

			case "StrategicObjective":
				sIcon = "goal";
				break;

			default:
				throw new Error("[ObjectCountCard] Invalid object type: " + sObjectType);
		}

		this._oIcon.setSrc("sap-icon://" + sIcon);
		Utils.readOData(this.getModel(), sPath + "/$count", {
			filters: [
				new Filter("MISSolutionID", FilterOperator.EQ, mConfiguration.MISSolutionID),
				new Filter("PeriodID", FilterOperator.EQ, mConfiguration.PeriodID),
				new Filter("OrgID", FilterOperator.EQ, mConfiguration.OrgID)
			]
		}).then(function(iCount) {
			this._oCount.setText(iCount);
			this.setBusy(false);
		}.bind(this));
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	ObjectCountCard.prototype.onclick = function(oEvent) {
		let oRouter = this.getRouter();
		oRouter.navToA2ATab.apply(oRouter, library.constants.MISNavigationTabs[this.getObjectType()]);
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	return ObjectCountCard;
});