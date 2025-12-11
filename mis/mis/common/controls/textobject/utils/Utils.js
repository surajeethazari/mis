sap.ui.define(["sap/ui/model/type/Date"], function(DateType) {
	"use strict";

	/////////////////////////////////////////////// Hidden Variables ///////////////////////////////////////////////

	const oDateTypeShort = new DateType({
		UTC: true,
		style: "short"
	});
	const oDateTypeMedium = new DateType({
		UTC: true,
		style: "medium"
	});


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	const fnChainFunction = function(fnA, fnB) {
		return function() {
			fnA.apply(this, arguments);
			return fnB.apply(this, arguments);
		};
	};

	const fnChainFunctionFormat = function(fnA, fnB, fnFormat) {
		return function() {
			fnA.apply(this, arguments);
			arguments[0] = fnFormat(arguments[0]); // only use formatter for the second function
			return fnB.apply(this, arguments);
		};
	};

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const Utils = {
		//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

		delegateProperty: function(oFrom, sFromPropertyName, oTo, sToPropertyName) {
			const oFromMeta = oFrom.getMetadata().getProperty(sFromPropertyName);
			const oToMeta = oTo.getMetadata().getProperty(sToPropertyName);

			oFrom[oFromMeta._sGetter] = fnChainFunction(oFrom[oFromMeta._sGetter], oTo[oToMeta._sGetter].bind(oTo));
			oFrom[oFromMeta._sMutator] = fnChainFunction(oFrom[oFromMeta._sMutator], oTo[oToMeta._sMutator].bind(oTo));
		},

		delegateSetProperty: function(oFrom, sFromPropertyName, oTo, sToPropertyName) {
			const oFromMeta = oFrom.getMetadata().getProperty(sFromPropertyName);
			const oToMeta = oTo.getMetadata().getProperty(sToPropertyName);

			oFrom[oFromMeta._sMutator] = fnChainFunction(oFrom[oFromMeta._sMutator], oTo[oToMeta._sMutator].bind(oTo));
		},

		delegateSetPropertyFormatted: function(oFrom, sFromPropertyName, oTo, sToPropertyName, fnFormat) {
			const oFromMeta = oFrom.getMetadata().getProperty(sFromPropertyName);
			const oToMeta = oTo.getMetadata().getProperty(sToPropertyName);

			oFrom[oFromMeta._sMutator] = fnChainFunctionFormat(oFrom[oFromMeta._sMutator], oTo[oToMeta._sMutator].bind(oTo), fnFormat);
		},


		// delegatePropertyBinding: function(oFrom, sFromPropertyName, oTo, sToPropertyName, mBindingOptions) {
		// 	oFrom.bindProperty = function(sPropertyName, mBindingInfo) {
		// 		if (sPropertyName === sFromPropertyName) {
		// 			oTo.bindProperty(sToPropertyName, Object.assign({}, mBindingOptions || {}, mBindingInfo));
		// 		}
		// 		return Object.getPrototypeOf(oFrom).bindProperty.apply(oFrom, arguments);
		// 	};
		// },

		onPropertyChange: function(oFrom, aPropertyNames, fnHook) {
			aPropertyNames.forEach(function(sPropertyName) {
				const oFromMeta = oFrom.getMetadata().getProperty(sPropertyName);
				oFrom[oFromMeta._sMutator] = fnChainFunction(oFrom[oFromMeta._sMutator], fnHook);
			});
		},


		/**
		 * Creates a copy of the given object and removes the __metadata properties
		 *
		 * @param {map} mValue - The model entity data
		 * @param {bool} bDeep - Whether to clean sub-objects
		 * @returns {map} Cleaned copy of the given value
		 */
		cleanOdataObject: function(mValue, bDeep) {
			mValue = Object.assign({}, mValue);
			delete mValue.__metadata;

			if (bDeep) {
				for (let sKey in mValue) {
					if (typeof mValue[sKey] === "object" && mValue[sKey] !== null && !(mValue[sKey] instanceof Date)) {
						mValue[sKey] = Utils.cleanOdataObject(mValue[sKey], true);
					}
				}
			}

			return mValue;
		},



		/////////////////////////////////////////////// Date Functions //////////////////////////////////////////////

		getDateTypeMedium: function(oDate) {
			return oDateTypeMedium;
		},

		getDateTypeShort: function(oDate) {
			return oDateTypeShort;
		},

		formatDateMedium: function(oDate) {
			return oDateTypeMedium.formatValue(oDate, "string");
		},

		formatDateShort: function(oDate) {
			return oDateTypeShort.formatValue(oDate, "string");
		},

		formatRemoveTime: function(oDateTime) {
			try {
				return new Date(oDateTime.getFullYear(), oDateTime.getMonth(), oDateTime.getDate());
			} catch (e) {
				return null;
			}
		}



		/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	};

	return Utils;

});