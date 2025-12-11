sap.ui.define(["./library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";

	///////////////////////////////////////////////////// Constants ////////////////////////////////////////////////////

	let mTypePriority = {
		"None": 1,
		"Success": 2,
		"Information": 2,
		"Warning": 3,
		"Error": 4
	};

	let mPrio2Icon = {
		1: "sap-icon://message-information",
		2: "sap-icon://message-success",
		3: "sap-icon://message-warning",
		4: "sap-icon://message-error"
	};
	let mClasses = {
		1: "misInfo",
		2: "misSuccess",
		3: "misWarning",
		4: "misError"
	};


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let MessageLayout = Control.extend("mis.common.controls.MessageLayout", {

		metadata: {
			properties: {
				messages: {
					type: "object[]",
					defaultValue: null
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let aMessages = oControl.getMessages();

				oRm.write("<table");
				oRm.writeControlData(oControl);
				oRm.addStyle("width", "100%");
				oRm.addClass("misMessageLayout");
				oRm.writeClasses();

				aMessages.forEach(function(oMessage) {
					let iPrio = mTypePriority[oMessage.getType()];
					let sClass = mClasses[iPrio] || mClasses[1];
					let sIcon = mPrio2Icon[iPrio] || mPrio2Icon[1];
					let sText = oMessage.getMessage();

					oRm.write("<tr><td>");
					oRm.writeIcon(sIcon, sClass);
					oRm.write("</td><td>");
					oRm.writeEscaped(sText);
					oRm.write("</td></tr>");
				});

				oRm.write("</table>");

			}
		}

	});

	return MessageLayout;

});