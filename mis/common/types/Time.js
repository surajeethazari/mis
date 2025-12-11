sap.ui.define(["sap/ui/thirdparty/jquery", "sap/ui/core/format/DateFormat", "sap/ui/model/SimpleType", "sap/ui/model/FormatException",
		"sap/ui/model/ParseException", "sap/ui/model/ValidateException"
	],
	function(jQuery, DateFormat, SimpleType, FormatException, ParseException, ValidateException) {
		"use strict";

		// PTxxHxxMxxS
		let rTime = /PT[0-9]{2}H[0-9]{2}M[0-9]{2}S/;

		let Time = SimpleType.extend("mis.common.types.Time", {
			constructor: function() {
				SimpleType.apply(this, arguments);
				this.sName = "Time";
			},

			formatValue: function(oValue, sInternalType) {
				// To output value
				let sValue;

				if (!oValue) {
					sValue = "";
				} else if (typeof oValue === "string" && rTime.test(oValue)) {
					sValue = oValue.substr(2, 5).replace("H", ":");
				} else if (oValue.__edmType === "Edm.Time") {
					let iMs = oValue.ms;

					let ms = iMs % 1000;
					iMs = (iMs - ms) / 1000;
					let s = iMs % 60;
					iMs = (iMs - s) / 60;
					let m = iMs % 60;
					iMs = (iMs - m) / 60;
					let h = iMs;

					sValue = (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
				} else {
					throw new FormatException("Invalid Time String");
				}
				return sValue;
			},

			parseValue: function(oValue, sInternalType) {
				// To model value
				if (oValue === "") {
					return undefined;
				}
				return "PT" + oValue.substr(0, 2) + "H" + oValue.substr(3, 2) + "M00S";
			},

			validateValue: function(oValue) {
				if (rTime.test(oValue) || oValue === undefined) {
					return true;
				} else {
					throw new ValidateException("Invalid Time String");
				}
			},

			setFormatOptions: function(oFormatOptions) {
				//ignore
			}

		});

		return Time;

	});