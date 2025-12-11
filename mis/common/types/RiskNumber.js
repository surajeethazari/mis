sap.ui.define(["sap/ui/thirdparty/jquery", "sap/ui/model/odata/type/Double", "sap/ui/core/format/NumberFormat", "sap/ui/model/FormatException",
		"sap/ui/model/ParseException", "sap/ui/model/ValidateException"
	],
	function(jQuery, Double, NumberFormat, FormatException, ParseException, ValidateException) {
		"use strict";

		let RiskNumber = Double.extend("mis.common.types.RiskNumber", {

			constructor: function(oFormatOptions, oConstraints) {
				Double.apply(this, arguments);
				this.sName = "RiskNumber";
			}

		});

		RiskNumber.prototype.formatValue = function(vValue, sTargetType) {
			//Negative values should be shown empty
			if (parseFloat(vValue) < 0) {
				return "";
			}
			return Double.prototype.formatValue.apply(this, arguments);
		};

		RiskNumber.prototype.parseValue = function(vValue, sSourceType) {
			//Empty values should be handled as -1
			if (vValue === "") {
				return -1;
			}
			return Double.prototype.parseValue.apply(this, arguments);
		};

		return RiskNumber;

	});