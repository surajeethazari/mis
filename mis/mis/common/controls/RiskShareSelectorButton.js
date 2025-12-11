sap.ui.define([
	"./library", "mis/common/constants/constants", "./MenuButton", "sap/m/Menu", "sap/m/MenuItem"
], function(
	library, constants, MenuButton, Menu, MenuItem
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const RiskShareSelectorButton = MenuButton.extend("mis.common.controls.RiskShareSelectorButton", {

		metadata: {
			properties: {
				selectedKey: {
					type: "string",
					defaultValue: constants.RISK_SHARE.EQUINOR_SHARE_ID
				},
				enabled: {
					type: "boolean",
					defaultValue: true
				}
			},
			events: {
				change: {}
			}
		},

		renderer: "sap.m.MenuButtonRenderer"

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RiskShareSelectorButton.prototype.init = function() {
		MenuButton.prototype.init.apply(this, arguments);

		this.addStyleClass("misRiskShareSelectorMenuButton");

		this._mKeyTitles = {};
		this._mKeyTitles[constants.RISK_SHARE.EQUINOR_SHARE_ID] = "i18n>riskEquinorShareSelection";
		this._mKeyTitles[constants.RISK_SHARE.TOTAL_SHARE_ID] = "i18n>riskTotalShareSelection";


		this._oMenu = new Menu({
			items: [
				new MenuItem({
					key: constants.RISK_SHARE.EQUINOR_SHARE_ID,
					text: {
						path: this._mKeyTitles[constants.RISK_SHARE.EQUINOR_SHARE_ID]
					}
				}),
				new MenuItem({
					key: constants.RISK_SHARE.TOTAL_SHARE_ID,
					text: {
						path: this._mKeyTitles[constants.RISK_SHARE.TOTAL_SHARE_ID]
					}
				})
			],
			itemSelected: this.onChange.bind(this)
		});
		this._oMenu.addStyleClass("misRiskShareSelectorMenu");

		const sSelectedKey = this.getSelectedKey();
		if (this._mKeyTitles[sSelectedKey]) {
			this.bindProperty("text", this._mKeyTitles[sSelectedKey]);
		}

		this.setAggregation("menu", this._oMenu);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	RiskShareSelectorButton.prototype.setSelectedKey = function(sSelectedKey) {
		this.setProperty("selectedKey", sSelectedKey, true);
		if (this._mKeyTitles[sSelectedKey]) {
			this.bindProperty("text", this._mKeyTitles[sSelectedKey]);
		}
		return this;
	};

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	RiskShareSelectorButton.prototype.onChange = function(oEvent) {
		const oItem = oEvent.getParameter("item");
		const sKey = oItem.getKey();
		this.setSelectedKey(sKey);

		this.fireEvent("change", {
			selectedItem: oItem,
			selectedkey: sKey
		});
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return RiskShareSelectorButton;

});