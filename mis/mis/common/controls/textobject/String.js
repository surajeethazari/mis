sap.ui.define(["./library", "./Field", "./utils/Utils", "sap/m/Text", "sap/m/Input"], function(library, Field, Utils, Text, Input) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const String = Field.extend("mis.common.controls.textobject.String", {

		metadata: {
			properties: {
				max: {
					type: "int",
					defaultValue: 0
				}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misString");
				oRm.writeClasses();
				oRm.write(">");

				oRm.renderControl(oControl.getContentControl());

				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	String.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);

		const oDisplay = new Text({});
		Utils.delegateSetProperty(this, "value", oDisplay, "text");
		this.setDisplay(oDisplay);

		const oEdit = new Input({
			change: function(oEvent) {
				this.setValue(oEvent.getParameter("value"));
			}.bind(this),
		});
		Utils.delegateProperty(this, "value", oEdit, "value");
		Utils.delegateProperty(this, "max", oEdit, "maxLength");
		this.setEdit(oEdit);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return String;

});