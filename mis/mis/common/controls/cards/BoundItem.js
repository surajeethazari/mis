sap.ui.define(["./library", "sap/ui/base/ManagedObject"], function(library, ManagedObject) {
	"use strict";

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * BoundItem is just a simple ManagedObject. An object that carries a Context that can be queried
	 * for the needed data: oBoundItem.getBindingContext().getProperty("...");
	 *
	 * @class
	 * @name mis.common.controls.cards.BoundItem
	 */
	return ManagedObject.extend("mis.common.controls.cards.BoundItem", {});

});