sap.ui.define([], function() {
	"use strict";


	function ucFirst(sString) {
		return sString.substring(0, 1).toUpperCase() + sString.substring(1);
	}

	/**
	 * ControlUtils contains static helper methods to automate control tasks like creating delegated setters/getters
	 */
	let ControlUtils = {
		/**
		 * Adds delegator functions for properties (getter and setter) at runtime
		 * TODO: Maybe we should do this at the prototype level to get rid of the runtime-overhead
		 *
		 * @param {sap.ui.base.ManagedObject} oFrom - The ManagedObject instance where the getter methods should be added
		 * @param {sap.ui.base.ManagedObject} oTo - The ManagedObject in which the actual property exists
		 * @param {string[]} aPropertyNames - The list of property names for which the methods should be added
		 */
		delegateProperties: function(oFrom, oTo, aPropertyNames) {
			aPropertyNames.forEach(function(sPropertyName) {
				// TODO: Should we use oControl.getMetadata() to get the method names here?
				let sGetter = "get" + ucFirst(sPropertyName);
				let sSetter = "set" + ucFirst(sPropertyName);

				oFrom[sGetter] = oTo[sGetter].bind(oTo);
				oFrom[sSetter] = oTo[sSetter].bind(oTo);
			});
		},


		/**
		 * Adds delegator functions for aggregations (getter and setter) at runtime
		 * TODO: Maybe we should do this at the prototype level to get rid of the runtime-overhead
		 *
		 * @param {sap.ui.base.ManagedObject} oFrom - The ManagedObject instance where the getter methods should be added
		 * @param {string} sFromAggregationName - The aggregation name for which the methods should be added (example: "items")
		 * @param {sap.ui.base.ManagedObject} oTo - The ManagedObject in which the actual property exists
		 * @param {string} [sToAggregationName] - Name of the aggregation on the target optional if the same for both
		 */
		delegateAggregation: function(oFrom, sFromAggregationName, oTo, sToAggregationName) {
			if (!sToAggregationName) {
				sToAggregationName = sFromAggregationName;
			}

			const mFromAggregation = oFrom.getMetadata().getAggregation(sFromAggregationName);
			const sFromSuffix = ucFirst(mFromAggregation.name);
			const sFromSuffixSingle = ucFirst(mFromAggregation.singularName);

			const mToAggregation = oTo.getMetadata().getAggregation(sToAggregationName);
			const sToSuffix = ucFirst(mToAggregation.name);
			const sToSuffixSingle = ucFirst(mToAggregation.singularName);

			[
				["add" + sFromSuffixSingle, "add" + sToSuffixSingle],
				["insert" + sFromSuffixSingle, "insert" + sToSuffixSingle],
				["remove" + sFromSuffixSingle, "remove" + sToSuffixSingle],
				["removeAll" + sFromSuffix, "removeAll" + sToSuffix],
				["destroy" + sFromSuffix, "destroy" + sToSuffix]
			].forEach(function(aFunctionNames) {
				oFrom[aFunctionNames[0]] = oTo[aFunctionNames[1]].bind(oTo);
			});
		},

		/**
		 * Executes the given callback function whenever the provided aggregation is modified on the given control instance
		 *
		 * @param {sap.ui.base.ManagedObject} oInstance - The managed object which has the aggregation
		 * @param {string} sAggregationName - The aggregation name for which the methods should be added (example: "items")
		 * @param {function} fnCallback - The function that should be called whenever (before) the aggregation is modified
		 */
		onAggregationModification: function(oInstance, sAggregationName, fnCallback) {
			const mAggregation = oInstance.getMetadata().getAggregation(sAggregationName);
			const sSuffix = ucFirst(mAggregation.name);
			const sSingularSuffix = ucFirst(mAggregation.singularName);

			[
				"add" + sSingularSuffix,
				"insert" + sSingularSuffix,
				"remove" + sSingularSuffix,
				"removeAll" + sSuffix,
				"destroy" + sSuffix
			].forEach(function(sFunctionName) {
				const fnOldMethod = oInstance[sFunctionName];
				oInstance[sFunctionName] = function() {
					fnCallback();
					return fnOldMethod.apply(this, arguments);
				};
			});

		}
	};

	return ControlUtils;

});