sap.ui.define(["./library", "./Field", "./utils/Utils", "sap/m/TextArea"], function(library, Field, Utils, TextArea) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const Text = Field.extend("mis.common.controls.textobject.Text", {

		metadata: {
			properties: {}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misText");
				oRm.writeClasses();
				oRm.write(">");

				oRm.renderControl(oControl.getContentControl());

				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Text.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);

		const oControl = new TextArea({
			width: "100%",
			rows: 5,
			valueLiveUpdate: true,
			liveChange: oEvent => {
				this.setProperty("value", oEvent.getParameter("value"), true);
			}
		});

		Utils.delegateSetProperty(this, "editMode", oControl, "editable");
		this.setDisplay(oControl);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	Text.prototype.setValue = function(sValue) {
		this.getDisplay().setValue(sValue);
		return this.setProperty("value", sValue, true);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return Text;

});