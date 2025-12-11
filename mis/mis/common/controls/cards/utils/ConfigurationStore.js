sap.ui.define(["../library", "./Utils", "sap/ui/base/ManagedObject"], function(library, Utils, ManagedObject) {
	"use strict";


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.utils.ConfigurationStore
	 * @public
	 */
	let ConfigurationStore = ManagedObject.extend("mis.common.controls.cards.utils.ConfigurationStore", {
		metadata: {
			properties: {},
			aggregations: {},
			events: {}
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ConfigurationStore.prototype.init = function() {
		this._fnModelAvailable = null;
		this._fnLoaded = null;

		this._pModelAvailable = new Promise(function(fnResolve) {
			this._fnModelAvailable = fnResolve;
		}.bind(this));

		this._pWhenLoaded = new Promise(function(fnResolve) {
			this._fnLoaded = fnResolve;
		}.bind(this));


		this.attachEvent("modelContextChange", function() {
			if (this.getModel()) {
				this._fnModelAvailable();
			}
		}.bind(this));
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	/**
	 * @returns {Promise} successful when loaded
	 * @public
	 * @function
	 */
	ConfigurationStore.prototype.whenLoaded = function() {
		return this._pWhenLoaded;
	};

	/**
	 * 
	 * @param {string} sConfigurationId the configuration id to load from
	 * @returns {Promise} successful when loaded
	 * @public
	 * @function
	 */
	ConfigurationStore.prototype.load = function(sConfigurationId) {
		let pLoaded = this._pModelAvailable.then(function() {
			let sPath = "/StorageSet('" + sConfigurationId + "')";
			let oModel = this.getModel();
			return Utils.readOData(oModel, sPath);
		}.bind(this)).then(function(mData) {
			if (mData.StorageContent) {
				return JSON.parse(mData.StorageContent);
			} else {
				// Rejects the promise
				throw new Error("Configuration Store cannot communicate with backend");
			}
		}, function(oError) {
			// Workaround for back-end returning a general error instead of 404
			/* eslint-disable eqeqeq */
			// This seems to be a data.js issue sometimes the statusCode is an integer, sometimes it is a string... :/
			if (oError.statusCode != 400) {
				/* eslint-enable eqeqeq */
				// TODO: Fix this when the back-end fixed the storage set, must be migrated to different storage for authority-support eventually
				throw oError;
			} else {
				return null;
			}
		});

		pLoaded.then(this._fnLoaded);

		return pLoaded;

	};

	/**
	 * 
	 * @param {string} sConfigurationId the configuration id to save to
	 * @param {map} mConfigurationData the configuration data to save
	 * @returns {Promise} successful when saved
	 * @public
	 * @function
	 */
	ConfigurationStore.prototype.save = function(sConfigurationId, mConfigurationData) {
		// First try to update, then create on error
		return this._pModelAvailable.then(function() {
			let oModel = this.getModel();
			return Utils.updateOrCreateOdata(oModel, "/StorageSet", sConfigurationId, {
				StorageKey: sConfigurationId,
				StorageContent: JSON.stringify(mConfigurationData)
			});
		}.bind(this));
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return ConfigurationStore;

});