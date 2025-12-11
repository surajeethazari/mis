sap.ui.define([
	"./library", "./Select", "sap/ui/core/Icon"
], function(
	library, Select, Icon
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const Classification = Select.extend("mis.common.controls.textobject.Classification", {
		renderer: "mis.common.controls.textobject.SelectRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Classification.prototype.init = function() {
		Select.prototype.init.apply(this, arguments);
		this.setValueHelpPath("vh>/AssuranceClassificationVHSet");
		this.setDisplayTextPath("AssuranceClassification/Classification");
		this.setItemKeyPath("vh>Classification");
		this.setItemTextPath("vh>Classification");
		this.bindProperty("value", {
			path: "AssuranceClassification/Classification"
		});

		const oDisplay = new Icon({
			src: {
				path: "AssuranceClassification/Icon"
			},
			color: {
				path: "AssuranceClassification/Color"
			}
		});
		this.setDisplay(oDisplay);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	Classification.prototype.getSaveData = function() {
		return {
			AssuranceClassification: {
				Classification: this.getValue()
			}
		};
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	return Classification;

});