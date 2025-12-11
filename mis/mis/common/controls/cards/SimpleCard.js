sap.ui.define(["./library", "./Card", "./CardRenderer", "./utils/Utils"], function(library, Card, CardRenderer, Utils) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class 
	 * @extends mis.common.controls.cards.Card
	 * @name mis.common.controls.cards.SimpleCard
	 */
	let SimpleCard = Card.extend("mis.common.controls.cards.SimpleCard", {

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

		renderer: Utils.extend(CardRenderer, "mis.common.controls.cards.SimpleCardRenderer", {

			renderContent: function(oRm, oControl) {
				let sTitle = oControl.getTitle();
				oRm.write("<div class=\"misSimpleCardTitle\">");
				oRm.writeEscaped(sTitle);
				oRm.write("</div>");

				let sSubtitle = oControl.getSubtitle();
				oRm.write("<div class=\"misSimpleCardSubTitle\">");
				oRm.writeEscaped(sSubtitle);
				oRm.write("</div>");

				let sContentClass = sTitle ? "" : " misSimpleCardNoTitle";
				sContentClass += sSubtitle ? "" : " misSimpleCardNoSubtitle";

				let aContent = oControl.getContent();
				oRm.write("<div class=\"misSimpleCardContent" + sContentClass + "\">");
				aContent.forEach(oRm.renderControl.bind(oRm));
				oRm.write("</div>");

			}
		})

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	SimpleCard.prototype.init = function() {
		Card.prototype.init.apply(this, arguments);
		this.addCardOption("title", {
			title: "Title",
			values: null
		});
		this.addCardOption("subtitle", {
			title: "Subtitle",
			values: null
		});
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	/**
	 * Sets the title of the card
	 * 
	 * @name mis.common.controls.cards.SimpleCard#setTitle
	 * @param {string} sTitle - The title to be shown in the card header
	 * @returns {mis.common.controls.cards.SimpleCard} this-reference for method chaining
	 * @function
	 * @public
	 */
	SimpleCard.prototype.setTitle = Utils.ui5DomTextSetter("title", ".misSimpleCardTitle");


	/**
	 * Sets the subtitle of the card
	 * 
	 * @name mis.common.controls.cards.SimpleCard#setSubtitle
	 * @param {string} sTitle - The subtitle to be shown in the card header
	 * @returns {mis.common.controls.cards.SimpleCard} this-reference for method chaining
	 * @function
	 * @public
	 */
	SimpleCard.prototype.setSubtitle = Utils.ui5DomTextSetter("subtitle", ".misSimpleCardSubTitle");

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return SimpleCard;

});