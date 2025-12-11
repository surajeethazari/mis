sap.ui.define([], function() {
	"use strict";

	let ODataHelper = {


		/**
		 * Promisified version of sap.ui.model.odata.v2.ODataModel.read()
		 *
		 * @param {sap.ui.model.odata.v2.ODataModel} oModel The ODataModel to use for the read operation
		 * @param {string} sPath The path to be read by the model
		 * @param {map} [mOptions] Optional options for the OData read call
		 * @returns {Promise} A promise that resolves with the received data or rejects with the error from the model
		 * @public
		 * @function
		 */
		read: function(oModel, sPath, mOptions) {
			return new Promise(function(fnResolve, fnReject) {
				oModel.read(sPath, Object.assign({}, mOptions, {
					success: function(mData) {
						fnResolve(mData);
						if (mOptions && mOptions.success) {
							mOptions.success(mData);
						}
					},
					error: function(oError) {
						fnReject(oError);
						if (mOptions && mOptions.error) {
							mOptions.error(oError);
						}
					}
				}));
			});
		},

		/**
		 * Filters an object by the given properties. The returned object only contains the properties given in the
		 * second argument. If bUseReference is set to false this function creates a new object but only does a shallow
		 * copy of the properties.
		 *
		 * @param {string[]} aAllowedProperties - List of the properties that should be in the filtered object
		 * @param {boolean} bUseReference - Whether to filter the original object or create a new object
		 * @param {map} mObject - The object that should be filtered
		 * @returns {map} The modified object
		 * @private
		 */
		filterObject: function(aAllowedProperties, bUseReference, mObject) {
			let mTargetObject;
			if (bUseReference) {
				mTargetObject = mObject;
				Object.keys(mTargetObject).forEach(function(sProperty) {
					if (aAllowedProperties.indexOf(sProperty) === -1) {
						delete mTargetObject[sProperty];
					}
				});
			} else {
				mTargetObject = {};
				aAllowedProperties.forEach(function(sProperty) {
					mTargetObject[sProperty] = mObject[sProperty];
				});
			}

			return mTargetObject;
		},

		/**
		 * Converts (auto-expands) an OData object (as returned by getProperty) into a normal JavaScript object by
		 * expanding all already loaded navigation-properties.
		 *
		 * @param {sap.ui.model.odata.v2.ODataModel} oModel - The model from which to request the expanded information
		 * @param {string[]} aRemoveProperties - The properties that should be removed from the object. Example: [ "__metadata" ]
		 * @param {map|string[]|string} vObject - The odata data structure that should be auto-expanded
		 * @param {integer} iMaxDepth the maximum depth to recursive call this method
		 * @param {integer} iDepth the current depth of the recursive calls to this method
		 * @returns {map} The same object that has been given as third argument to enable use without assigning a variable
		 */
		odata2json: function(oModel, aRemoveProperties, vObject, iMaxDepth, iDepth) {
			if (iMaxDepth === undefined) {
				iMaxDepth = 3;
			}

			if (iDepth === undefined) {
				iDepth = 0;
			} else if (iDepth > iMaxDepth) {
				return {
					__error: "recursion detected"
				};
			}

			if (vObject && Array.isArray(vObject.__list)) {
				vObject = vObject.__list;
			}

			if (Array.isArray(vObject)) {
				for (let i = 0; i < vObject.length; ++i) {
					vObject[i] = ODataHelper.odata2json(oModel, aRemoveProperties, vObject[i], iMaxDepth, iDepth + 1);
				}
				return vObject;
			} else if (typeof vObject === "string") {
				return oModel.getProperty("/" + vObject);
			}

			vObject = jQuery.extend({}, vObject);

			if (typeof vObject !== "object") {
				return {};
			} else if (vObject.__deferred) {
				return {};
			}

			Object.keys(vObject).forEach(function(sKey) {
				if (aRemoveProperties.indexOf(sKey) !== -1 || sKey === "__deferred") {
					delete vObject[sKey];
					return;
				}

				if (vObject[sKey] === null) {
					return;
				}

				if (vObject[sKey].__list) {
					vObject[sKey] = vObject[sKey].__list.map(function(sSubPath) {
						return oModel.getProperty("/" + sSubPath);
					});
				}

				if (Array.isArray(vObject[sKey].results)) {
					vObject[sKey] = vObject[sKey].results.map(function(vSubPath) {
						if (typeof vSubPath === "string") {
							return oModel.getProperty("/" + vSubPath);
						} else {
							return vSubPath;
						}
					});
				}

				if (vObject[sKey].__ref) {
					vObject[sKey] = oModel.getProperty("/" + vObject[sKey].__ref);
				}

				if (Array.isArray(vObject[sKey])) {
					for (let i = 0; i < vObject[sKey].length; ++i) {
						vObject[sKey][i] = ODataHelper.odata2json(oModel, aRemoveProperties, vObject[sKey][i],
							iMaxDepth, iDepth + 1);
					}
				} else if (vObject[sKey] instanceof Date) {
					// Ignore
				} else if (typeof vObject[sKey] === "object") {
					vObject[sKey] = ODataHelper.odata2json(oModel, aRemoveProperties, vObject[sKey], iMaxDepth,
						iDepth + 1);
				}
			});
			return vObject;
		},

		/**
		 * Like odata2json, but specifically for a complete OData response JSON object, which contains "results"-properties
		 * for all its list properties. This method is used with the data that comes directly from the server and does
		 * not auto-expand values from the model.
		 *
		 * @param {string[]} aRemoveProperties - The properties that should be removed from the object. Example: [ "__metadata" ]
		 * @param {map} mObject - The odata-object that should be converted
		 * @returns {map} The same object that has been given as third argument to enable use without assigning a variable
		 */
		odataResponse2json: function(aRemoveProperties, mObject) {
			if (!mObject || typeof mObject !== "object") {
				return {};
			}

			if (Array.isArray(mObject.results)) {
				mObject = mObject.results;
			}

			Object.keys(mObject).forEach(function(sKey) {
				if (aRemoveProperties.indexOf(sKey) !== -1) {
					delete mObject[sKey];
					return;
				}

				if (mObject[sKey] === null) {
					return;
				}

				if (Array.isArray(mObject[sKey].results)) {
					mObject[sKey] = mObject[sKey].results;
				}

				if (Array.isArray(mObject[sKey])) {
					mObject[sKey].forEach(ODataHelper.odataResponse2json.bind(null, aRemoveProperties));
				} else if (typeof mObject[sKey] === "object") {
					ODataHelper.odataResponse2json(aRemoveProperties, mObject[sKey]);
				}
			});
			return mObject;
		},

		/**
		 * Recursively removed the properties in the first argument from the object in the second argument
		 *
		 * @param {string[]} aRemoveProperties - Array of property names to be removed
		 * @param {map} mObject - THe object to be modified
		 * @returns {map} The object given as second argument, so this can be used in methods like map on an array
		 */
		removeProperties: function(aRemoveProperties, mObject) {
			if (!mObject || typeof mObject !== "object") {
				return {};
			}
			Object.keys(mObject).forEach(function(sKey) {
				if (aRemoveProperties.indexOf(sKey) !== -1) {
					delete mObject[sKey];
					return;
				}

				if (Array.isArray(mObject[sKey])) {
					mObject[sKey].forEach(ODataHelper.removeProperties.bind(null, aRemoveProperties));
				} else if (typeof mObject[sKey] === "object") {
					ODataHelper.removeProperties(aRemoveProperties, mObject[sKey]);
				}
			});
			return mObject;
		},


		/**
		 * Converts the given number of milliseconds into a time string. The format of the time string is determined
		 * by the second argument. If bODataFormat is set to false the returned string will have the format "--:--"
		 * (hours, minutes) if set to true it will have the format "PT--H--M--S" (with "-" replaced by the actual values).
		 * The additional milliseconds will always be discarded.
		 *
		 * @param {Int} iMs - The number of milliseconds to be converted
		 * @param {boolean} bODataFormat - Whether to use the format "PT--H--M--S" or not
		 * @returns {string} The formatted time string
		 */
		ms2Time: function(iMs, bODataFormat) {
			let iRest = iMs;
			let ms = iRest % 1000;
			iRest = (iRest - ms) / 1000;
			let s = iRest % 60;
			iRest = (iRest - s) / 60;
			let m = iRest % 60;
			iRest = (iRest - m) / 60;
			let h = iRest % 24;

			let sTimeString;
			if (bODataFormat) {
				sTimeString =
					"PT" + (h < 10 ? "0" : "") + h + "H" + (m < 10 ? "0" : "") + m + "M" + (s < 10 ? "0" : "") + s + "S";
			} else {
				sTimeString = (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
			}

			return sTimeString;
		},

		/**
		 * Converts the given time string in the format "PT00H00M00S" or "00:00" (hours:minutes) into the corresponding
		 * number of milliseconds.
		 *
		 * @param {string} sTimeString - The formatted time string
		 * @returns {int} The number of milliseconds
		 */
		time2Ms: function(sTimeString) {
			let h = 0,
				m = 0,
				s = 0;

			if (sTimeString.substr(0, 2) === "PT") {
				// PT00H00M00S
				h = parseInt(sTimeString.substr(2, 2), 10);
				m = parseInt(sTimeString.substr(5, 2), 10);
				s = parseInt(sTimeString.substr(8, 2), 10);
			} else {
				// 00:00
				h = parseInt(sTimeString.substr(0, 2), 10);
				m = parseInt(sTimeString.substr(3, 2), 10);
				s = 0;
			}

			return ((h * 60 + m) * 60 + s) * 1000;
		},

		/**
		 * Returns a promise that resolves when the model with the given name is propagated/set on the given objects or
		 * rejects after five seconds have passed without propagation.
		 *
		 * @param {sap.ui.base.ManagedObject} oObj - The object on which to wait for model propagation
		 * @param {string} sModelName - The model name for which to check
		 * @returns {Promise} Promise that resolves when the model has been propagated or rejects after 5 seconds
		 */
		waitForPropagation: function(oObj, sModelName) {
			return new Promise(function(fnResolve, fnReject) {
				oObj.attachEvent("modelContextChange", function() {
					if (oObj.getModel(sModelName)) {
						fnResolve();
					}
				});
				/* eslint-disable sap-timeout-usage */
				setTimeout(fnReject, 5000);
				/* eslint-enable sap-timeout-usage */
			});
		}



	};


	return ODataHelper;

});