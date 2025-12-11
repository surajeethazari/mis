sap.ui.define([
	"./library",
	"./Card",
	"./utils/Utils",
	"sap/m/Label",
	"sap/m/Text",
	"sap/m/Dialog",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"mis/common/controls/Container",
	"mis/features/riskChartDialog/RiskMapChartDialog.controller",
	"mis/features/riskChartDialog/RiskSSUChartDialog.controller"
], function(
	library, Card, Utils, Label, Text, Dialog, Filter, FilterOperator,
	constants, Container, RiskMapChartDialog, RiskSSUChartDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////



	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	/**
	 * @class
	 * @extends mis.common.controls.cards.Card
	 * @name mis.common.controls.cards.StandardCard
	 */
	let StandardCard = Card.extend("mis.common.controls.cards.StandardCard", {
		metadata: {
			properties: {
				title: {
					type: "string",
					defaultValue: ""
				},
				subtitle: {
					type: "string",
					defaultValue: ""
				}
			}
		},
		renderer: "mis.common.controls.cards.CardRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	StandardCard.prototype.init = function() {
		Card.prototype.init.apply(this, arguments);

		this.addCardOption("title", {
			title: "Title",
			values: null
		});
		this.addCardOption("subtitle", {
			title: "Subtitle",
			values: null
		});

		this.addStyleClass("misStandardCard");
		this._initContent();
		this.createContent();
	};



	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	/**
	 * Returns the title of the card
	 * 
	 * @name mis.common.controls.cards.StandardCard#getTitle
	 * @returns {string} the title
	 * @function
	 * @public
	 */
	StandardCard.prototype.getTitle = Utils.ui5Delegator("_oTitle", "getText");

	/**
	 * Sets the title of the card
	 * 
	 * @name mis.common.controls.cards.StandardCard#setTitle
	 * @param {string} sTitle - The title to be shown in the card header
	 * @returns {mis.common.controls.cards.StandardCard} this-reference for method chaining
	 * @function
	 * @public
	 */
	StandardCard.prototype.setTitle = Utils.ui5Delegator("_oTitle", "setText");

	/**
	 * Returns the subtitle of the card
	 * 
	 * @name mis.common.controls.cards.StandardCard#getTitle
	 * @returns {string} the subtitle
	 * @function
	 * @public
	 */
	StandardCard.prototype.getSubtitle = Utils.ui5Delegator("_oSubtitle", "getText");

	/**
	 * Sets the subtitle of the card
	 * 
	 * @name mis.common.controls.cards.StandardCard#setSubtitle
	 * @param {string} sTitle - The subtitle to be shown in the card header
	 * @returns {mis.common.controls.cards.StandardCard} this-reference for method chaining
	 * @function
	 * @public
	 */
	StandardCard.prototype.setSubtitle = Utils.ui5Delegator("_oSubtitle", "setText");

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////// StandardCard "API" //////////////////////////////////////////

	StandardCard.prototype._initContent = function() {
		this._oTitle = new Label({
			text: "Chart"
		});
		this._oSubtitle = new Text({
			text: "for current OrgUnit"
		});

		let oTitleContainer = new Container({
			height: ""
		});
		oTitleContainer.addStyleClass("misCardTitleContainer");
		oTitleContainer.addContent(this._oTitle);
		oTitleContainer.addContent(this._oSubtitle);

		this._oContentContainer = new Container({
			height: ""
		});
		this._oContentContainer.addStyleClass("misCardContentContainer");

		// Add to original content aggregation
		Card.prototype.addContent.apply(this, [oTitleContainer]);
		Card.prototype.addContent.apply(this, [this._oContentContainer]);
	};

	///////////////////////////////////////// Aggregation "content" ////////////////////////////////////////

	StandardCard.prototype.addContent = function() {
		return this._oContentContainer.addContent.apply(this._oContentContainer, arguments);
	};

	StandardCard.prototype.insertContent = function(oContent, iIndex) {
		return this._oContentContainer.insertContent.apply(this._oContentContainer, arguments);
	};

	StandardCard.prototype.removeContent = function(oContent) {
		return this._oContentContainer.removeContent.apply(this._oContentContainer, arguments);
	};

	StandardCard.prototype.removeAllContent = function() {
		return this._oContentContainer.removeAllContent.apply(this._oContentContainer, arguments);
	};

	StandardCard.prototype.destroyContent = function() {
		return this._oContentContainer.destroyContent.apply(this._oContentContainer, arguments);
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return StandardCard;

});