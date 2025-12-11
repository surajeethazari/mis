sap.ui.define([
	"./library", "./Select", "sap/ui/core/Icon"
], function(
	library, Select, Icon
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const ActivityRating = Select.extend("mis.common.controls.textobject.Classification", {
		renderer: "mis.common.controls.textobject.SelectRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ActivityRating.prototype.init = function() {
		Select.prototype.init.apply(this, arguments);
		this.setValueHelpPath("vh>/ActivityRatingVHSet");
		this.setDisplayTextPath("ActivityRating/Rating");
		this.setItemKeyPath("vh>Rating");
		this.setItemTextPath("vh>Rating");
		this.bindProperty("value", {
			path: "ActivityRating/Rating"
		});

		const oDisplay = new Icon({
			src: {
				path: "ActivityRating/Icon"
			},
			color: {
				path: "ActivityRating/Color"
			}
		});
		this.setDisplay(oDisplay);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	ActivityRating.prototype.getSaveData = function() {
		return {
			ActivityRating: {
				Rating: this.getValue()
			}
		};
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	return ActivityRating;

});