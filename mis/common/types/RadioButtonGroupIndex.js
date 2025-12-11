sap.ui.define(["sap/ui/thirdparty/jquery", "sap/ui/model/odata/type/String"],
	function(jQuery, String) {
		"use strict";

		let RadioButtonGroupIndex = String.extend("mis.common.types.RadioButtonGroupIndex", {

			constructor: function(oFormatOptions, oConstraints) {
				String.apply(this, arguments);
				this.sName = "RadioButtonGroupIndex";
			}

		});

		RadioButtonGroupIndex.prototype.formatValue = function(vValue, sTargetType) {
			//sometimes the backend returns an empty string for the index and this kills the normal string type
			if (vValue === "") {
				return null;
			}

			return String.prototype.formatValue.apply(this, arguments);
		};

		RadioButtonGroupIndex.prototype.parseValue = function(vValue, sSourceType) {
			return String.prototype.parseValue.apply(this, arguments);
		};

		return RadioButtonGroupIndex;

	});