sap.ui.define([
	"../library", "../utils/Utils", "../utils/MisUtils", "../ListCard", "sap/suite/ui/microchart/BulletMicroChart",
	"sap/suite/ui/microchart/BulletMicroChartData", "sap/ui/model/Filter", "sap/ui/model/FilterOperator",
	"sap/ui/model/Sorter",
	"mis/common/constants/constants"
], function(
	library, Utils, MisUtils, ListCard, BulletMicroChart,
	BulletMicroChartData, Filter, FilterOperator,
	Sorter,
	constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.lib.ActionRingChartCard
	 * @public
	 */
	let ObjectListCard = ListCard.extend("mis.common.controls.cards.lib.ObjectListCard", {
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

	ObjectListCard.prototype.init = function() {
		ListCard.prototype.init.apply(this, arguments);
		this.addStyleClass("misObjectListCard");

		this.addCardOption("objectType", {
			title: "Object",
			values: library.constants.ObjectTypes
		});

		this.setWidth(2);
		this.setHeight(2);
		this.setTitle("Indicators");
		this.setSubtitle("");
	};

	ObjectListCard.prototype.createContent = function() {};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	ObjectListCard.prototype.setObjectType = function(sObjectType) {
		this.setProperty("objectType", sObjectType, true);
		if (this._oListItem) {
			this._oListItem.destroy();
		}
		this.triggerConfigurationChange();
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	ObjectListCard.prototype.getListItem = function() {
		if (!this._oListItem) {
			this._oListItem = sap.ui.fragment("mis.common.controls.cards.lib.content.objectlists." + this.getObjectType() +
				"ListItem", "XML",
				this);
		}
		return this._oListItem;
	};

	ObjectListCard.prototype.getBindingPath = function(mConfiguration) {
		let sPath;

		let sObjectType = this.getObjectType();
		switch (sObjectType) {
			case "Indicator":
				sPath = mConfiguration.PeriodID === constants.PERIODS.FUTURE_ID ? "/IndicatorVariantSet" :
					"/IndicatorPeriodVariantSet";
				break;

			case "Action":
			case "Risk":
			case "RiskIssue":
			case "StrategicObjective":
				sPath = "/" + sObjectType + "Set";
				break;

			default:
				throw new Error("[ObjectListCard] Invalid object type: " + sObjectType);
		}

		return sPath;
	};

	ObjectListCard.prototype.getFilters = function() {
		return [];
	};

	ObjectListCard.prototype.getSorters = function() {
		let aSorters = [];

		let sObjectType = this.getObjectType();
		switch (sObjectType) {
			case "Indicator":
			case "Action":
			case "Risk":
			case "RiskIssue":
			case "StrategicObjective":
				aSorters = [new Sorter("OverviewPosition", true)];
				break;

			default:
				throw new Error("[ObjectListCard] Invalid object type: " + sObjectType);
		}
		return aSorters;
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	ObjectListCard.prototype.onItemPressed = function(oEvent) {
		let oRouter = this.getRouter();
		let oSource = oEvent.getSource();
		let mObject = oSource.getBindingContext().getObject();
		let sObjectType = this.getObjectType();


		let mRouterMethod = {
			"Indicator": ["navToPeriodIndicatorVariantDetail", "navToIndicatorVariantDetail"],
			"Action": "navToAction",
			"Risk": "navToRisk",
			"RiskIssue": "navToRiskIssue",
			"StrategicObjective": "navToStrategicObjective"
		};
		let sMethod = mRouterMethod[sObjectType];
		if (sObjectType === "Indicator") {
			sMethod = sMethod[mObject.PeriodID === constants.PERIODS.FUTURE_ID ? 1 : 0];
		}



		if (sMethod) {
			oRouter[sMethod](mObject.MISSolutionID, mObject.ID, false, mObject.PeriodID);
		}
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	return ObjectListCard;
});