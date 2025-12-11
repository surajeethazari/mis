sap.ui.define(["../../library", "sap/ui/core/format/DateFormat", "sap/ui/model/SimpleType", "sap/ui/model/FormatException",
		"sap/ui/model/ParseException", "sap/ui/model/ValidateException"
	],
	function(library, DateFormat, SimpleType, FormatException, ParseException, ValidateException) {
		"use strict";


		let DateType = SimpleType.extend("mis.common.controls.reportvariables.types.Date", {
			constructor: function() {
				SimpleType.apply(this, arguments);
				this.sName = "Date";
			},

			formatValue: function(oValue, sInternalType) {
				// To output value
				let sValue;

				if (oValue instanceof Date) {
					sValue = oValue.toISOString().substring(0, 10).replace("-", "");
				} else if (!oValue) {
					sValue = "";
				} else {
					sValue = oValue;
				}

				// } else {
				// 	throw new FormatException("Invalid Date String");
				// }
				return sValue;
			},

			parseValue: function(vValue, sInternalType) {
				// To model value
				let oDate = new Date(vValue + " 12:00:00");
				return oDate.toISOString().substring(0, 10).replace(/\-/g, "");
			},

			validateValue: function(oValue) {
				if (/[0-9]{8}/.test(oValue) || oValue === undefined) {
					return true;
				} else {
					throw new ValidateException("Invalid Date String");
				}
			},

			setFormatOptions: function(oFormatOptions) {
				//ignore
			}

		});

		return DateType;

	});