sap.ui.define(["sap/ui/thirdparty/jquery", "sap/ui/base/Object", "sap/base/Log", "mis/common/constants/constants"],
	function(jQuery, UI5Object, Log, constants) {
		"use strict";

		let URLFormSubmit = UI5Object.extend("mis.common.controls.helper.URLFormSubmit", {

		});


		URLFormSubmit._getActionUrl = function(sFullUrl) {
			// let sDecodedUrl = decodeURIComponent(sFullUrl);
			let sDecodedUrl = sFullUrl;
			let iQuestionMarkIndex = sDecodedUrl.indexOf("?");
			if (iQuestionMarkIndex === -1) {
				//no parameter
				return sFullUrl;
			}
			return sDecodedUrl.slice(0, iQuestionMarkIndex);
		};

		URLFormSubmit._getParamObjects = function(sFullUrl, sReportTechnologyID) {
			// let sDecodedUrl = decodeURIComponent(sFullUrl);
			let sDecodedUrl = sFullUrl;
			let iQuestionMarkIndex = sDecodedUrl.indexOf("?");
			if (iQuestionMarkIndex === -1) {
				return null;
			}
			let sParams = sDecodedUrl.slice(iQuestionMarkIndex + 1);
			if (sParams.length <= 0) {
				return null;
			}
			let aParams = sParams.split("&");
			let aParamObjects = [];

			aParamObjects = aParams.map(function(sSingleParam) {
				let aComponents = sSingleParam.split("=");
				return {
					key: aComponents[0],
					value: aComponents[1]
				};
			});

			return aParamObjects;
		};


		URLFormSubmit.post = function(sTarget, sFullUrl, sReportTechnologyID) {
			if (sFullUrl === null || sFullUrl === undefined || sFullUrl === "") {
				return false;
			}

			Log.error("reportURL", sFullUrl, "mis");

			let sActionUrl = sFullUrl;
			let aParamObjects = null;

			let oForm = $("<form></form>");

			oForm.attr("target", sTarget);
			if (sReportTechnologyID && sReportTechnologyID === constants.REPORT_TECHNOLOGY_ID.SCA) {
				oForm.attr("method", "get");
			} else {
				oForm.attr("method", "post");
			}
			oForm.attr("action", sActionUrl);
			oForm.attr("enctype", "application/x-www-form-urlencoded");

			let bShowVariableScreen = false;
			if (jQuery.sap.getUriParameters().get("mis-variablescreen") === "true") {
				bShowVariableScreen = true;
			}

			if (aParamObjects) {
				for (let i = 0; i < aParamObjects.length; i++) {
					let oField = $("<input />");
					oField.attr("type", "hidden");
					oField.attr("name", aParamObjects[i].key);
					//debug option to show the variable screen for testing purposes
					if (bShowVariableScreen === true && aParamObjects[i].key === "VARIABLE_SCREEN") {
						oField.attr("value", "X");
					} else {
						oField.attr("value", decodeURIComponent(aParamObjects[i].value));
					}

					oForm.append(oField);
				}
			}

			$(document.body).append(oForm);
			oForm.submit();
			oForm.remove();

			return true;
		};

		return URLFormSubmit;
	}, true);