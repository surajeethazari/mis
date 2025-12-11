sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/BindingMode",
	"sap/base/Log",
	"sap/base/strings/hash"
], function(JSONModel, BindingMode, Log, hash) {
	"use strict";

	return JSONModel.extend("mis.common.models.CachedModel", {

		// The model used to load the Data
		_oModel: null,

		_oReads: {},

		constructor: function(oModel, mData) {
			this._oModel = oModel;

			JSONModel.prototype.constructor.apply(this);
			// JSONModel.prototype.setDefaultBindingMode.apply(this, [BindingMode.OneWay]);
			this.setSizeLimit(99999);

			JSONModel.prototype.setData.apply(this, [mData]);
			Object.keys(mData).forEach(function(sPath) {
				this._oReads["/" + sPath] = true;
			}.bind(this));

		},

		setDefaultBindingMode: function(sMode) {
			Log.error("Binding mode is not changeable.");
		},

		setData: function(oData, bMerge) {
			Log.error("Model loads data on its own");
		},

		setProperty: function(sPath, oValue, oContext, bAsyncUpdate) {
			// Set defaut for bAsyncUpdate to true - only do a synchronous update if specifically requested
			return JSONModel.prototype.setProperty.apply(
				this, [sPath, oValue, oContext, bAsyncUpdate !== false]
			);
		},

		/**
		 * Additional function of the CachedModel: supply an "additionalElement" in the parameters of the binding
		 * to prepend that to the list of elements provided by the server. Standard use case: Add a "select nothing"
		 * item to a select control.
		 * @param {string} sPath The path to the list on the OData Service that should be cached in this model
		 * @param {object} oContext the object context
		 * @param {array} aSorters the applied sorters
		 * @param {array} aFilters the applied filters
		 * @param {map} mParameters the current applied parameters
		 * @returns {object} a list binding
		 */
		bindList: function(sPath, oContext, aSorters, aFilters, mParameters) {
			let sStoredPath = this._cacheData(sPath, aFilters, mParameters);
			let oListBinding = JSONModel.prototype.bindList.apply(this, [sStoredPath, oContext,
				aSorters, /* Do not filter again: */ [],
				mParameters
			]);

			// Allow deleting the cache promise for the specific binding.
			oListBinding.deleteCachedData = function() {
				delete this._oReads[sStoredPath];
				JSONModel.prototype.setProperty.apply(this, [sStoredPath, []]);
			}.bind(this);

			return oListBinding;
		},

		bindTree: function(sPath, oContext, aFilters, mParameters, aSorters) {
			let sStoredPath = this._cacheData(sPath, aFilters, mParameters);
			let oTreeBinding = JSONModel.prototype.bindTree.apply(this, [sStoredPath, oContext,
				/* Do not filter again: */
				[],
				mParameters, aSorters
			]);

			// Allow deleting the cache promise for the specific binding.
			oTreeBinding.deleteCachedData = function() {
				delete this._oReads[sStoredPath];
				JSONModel.prototype.setProperty.apply(this, [sStoredPath, []]);
			}.bind(this);

			return oTreeBinding;

		},

		listRead: function(sPath) {
			return this._oReads[sPath] || Promise.reject();
		},

		/**
		 * Read the given path from the backend once and caches it in the model.
		 * If an additional element is given, a new path is created and returned. The content list stored under the
		 * returned/new path is prepended with the additional element given as binding parameter.
		 * If the data has already been read, it will be copied/sliced to the new path before prepending the additional
		 * element.
		 * The new list is stored under the original path + a suffix calculated from the additional element.
		 *
		 * @param {string} sPath - The path to the list on the OData Service that should be cached in this model
		 * @param {array} aFilters the applied filters
		 * @param {map} mParameters The current parameters
		 * @param {map} mParameters.additionalElement - The additional element that should be added to the front of the list stored under this path
		 * @returns {string} - The path under which the data will be stored in the model. Only differs from the sPath argument if the  vAdditionalElement argument is provided
		 * @private
		 */
		_cacheData: function(sPath, aFilters, mParameters) {
			let sStoredPath = sPath;


			if (aFilters && aFilters.length > 0) {
				sStoredPath += "|f-" + hash(JSON.stringify(aFilters));
			}
			if (mParameters && mParameters.additionalElement) {
				// Calculate the actual path based on the additional element
				sStoredPath += "|a-" + hash(JSON.stringify(mParameters.additionalElement));
			}


			if (!this._oReads[sStoredPath]) {
				let mUrlParameters = {};
				if (mParameters && mParameters.expand) {
					mUrlParameters["$expand"] = mParameters.expand;
				}
				if (mParameters && mParameters.select) {
					mUrlParameters["$select"] = mParameters.select;
				}

				// Only read data from the service once for every URL in this model
				this._oReads[sStoredPath] = new Promise(function(fnResolve, fnReject) {
					this._oModel.read(sPath, {
						filters: aFilters,
						urlParameters: mUrlParameters,
						success: function(mData, oResponse) {
							if (mData && mData.results) {
								JSONModel.prototype.setProperty.apply(this, [sStoredPath, mData
									.results.slice(0)
								]);
							}
							fnResolve(mData.results);
						}.bind(this),
						error: fnReject
					});
				}.bind(this));
			}

			this._oReads[sStoredPath].then(function(mData) {
				// Copy the data that is already in the model...
				let aResults = mData.slice(0);
				if (mParameters && mParameters.additionalElement) {
					// Store the data and the additional Element under the path with suffix
					aResults.unshift(mParameters.additionalElement);
				}
				JSONModel.prototype.setProperty.apply(this, [sStoredPath, aResults]);
				this.checkUpdate(true, true);
			}.bind(this));

			return sStoredPath;
		}

	});

});