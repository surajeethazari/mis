sap.ui.define(["./library", "sap/ui/base/ManagedObject"], function(library, ManagedObject) {
	"use strict";

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.CardGroup
	 */
	let CardGroup = ManagedObject.extend("mis.common.controls.cards.CardGroup", {

		metadata: {
			properties: {
				groupId: {
					type: "string",
					defaultValue: ""
				},
				title: {
					type: "string",
					defaultValue: ""
				},
				priority: {
					type: "int",
					defaultValue: 0
				}
			}
		}

	});

	return CardGroup;

});