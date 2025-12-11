sap.ui.define(["./library", "./Card", "./CardRenderer", "./utils/Utils", "sap/base/Log"], function(library, Card, CardRenderer, Utils, Log) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	/**
	 * @class
	 * @extends mis.common.controls.cards.Card
	 * @name mis.common.controls.cards.DomBasedCard
	 */
	let DomBasedCard = Card.extend("mis.common.controls.cards.DomBasedCard", {

		metadata: {},

		renderer: Utils.extend(CardRenderer, "mis.common.controls.cards.DomBasedCardRenderer", {
			renderContent: function(oRm, oControl) {}
		})

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	DomBasedCard.prototype.onAfterRendering = function() {
		let oDom = this.getDomRef();
		if (!oDom) {
			return;
		}

		let vContent = this.getMode() === "edit" ?
			this.provideCardContentEditMode(oDom) :
			this.provideCardContentDisplayMode(oDom);

		if (Array.isArray(vContent)) {
			vContent.forEach(oDom.appendChild.bind(oDom));
		} else if (vContent) {
			oDom.appendChild(vContent);
		}
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	/**
	 * All calls to addContent will be ignored. Content aggregation will not be rendered.
	 * 
	 * @public
	 * @function
	 * @name mis.common.controls.cards.DomBasedCard#addContent
	 */
	DomBasedCard.prototype.addContent = function() {
		Log.error("[DomBasedCard] Cannot add to content aggregation. Content will be ignored.");
	};

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	/**
	 * Provides the card content HTML or control(s) in display mode
	 *
	 * ***** Overwrite in child class ******
	 *
	 * @param {HTMLElement} oDom - The Card DOM for direct manipulation
	 * @returns {HTMLElement|HTMLElement[]} The content for the tile in display mode
	 * @public
	 * @function
	 * @name mis.common.controls.cards.DomBasedCard#provideCardContentDisplayMode
	 */
	DomBasedCard.prototype.provideCardContentDisplayMode = function(oDom) {
		return this._createErrorNode(
			"DomBasedCard implementation must provide implementation for provideCardContentDisplayMode");
	};

	/**
	 * Provides the card content HTML or control(s) in edit mode
	 *
	 * ***** Overwrite in child class ******
	 *
	 * @param {HTMLElement} oDom - The Card DOM for direct manipulation
	 * @returns {HTMLElement|HTMLElement[]} The content for the tile in display mode
	 * @public
	 * @function
	 * @name mis.common.controls.cards.DomBasedCard#provideCardContentEditMode
	 */
	DomBasedCard.prototype.provideCardContentEditMode = function(oDom) {
		return this._createErrorNode("DomBasedCard implementation must provide implementation for provideCardContentEditMode");
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	DomBasedCard.prototype._createErrorNode = function(sErrorMessage) {
		Log.error("[DomBasedCard] " + sErrorMessage);
		let oNode = document.createElement("span");
		oNode.classList.add("misError");
		oNode.appendChild(document.createTextNode(sErrorMessage));
		return oNode;
	};

	return DomBasedCard;

});