sap.ui.define(["sap/ui/thirdparty/jquery",
		"sap/ui/base/Object"
	],
	function(jQuery, Object) {
		"use strict";

		let BaseDelegateHandler = Object.extend("mis.common.util.BaseDelegateHandler", {

			constructor: function() {
				Object.apply(this, arguments);

			}
		});


		// //////////////////////////////////////////////////////
		// /// Public functions
		// //////////////////////////////////////////////////////

		BaseDelegateHandler.prototype.getDelegateFunctions = function(fFunction) {
			return [];
		};

		BaseDelegateHandler.prototype.setControllerDelegate = function(oControllerDelegate) {
			let aMandatoryFunctions = this.getDelegateFunctions();
			for (let i = 0; i < aMandatoryFunctions.length; i++) {
				this.assertIsFunction(oControllerDelegate[aMandatoryFunctions[i]]);
			}

			this._oControllerDelegate = oControllerDelegate;
			return this;
		};

		// //////////////////////////////////////////////////////
		// /// Private functions
		// //////////////////////////////////////////////////////

		BaseDelegateHandler.prototype.assertIsFunction = function(fFunction) {
			if (fFunction && typeof fFunction === "function") {
				return true;
			}
			throw new Error("function not found in delegate");
		};

		return BaseDelegateHandler;

	}, /* bExport= */ true);