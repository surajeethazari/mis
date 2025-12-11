sap.ui.define([
	"./library", "./Field", "./utils/Utils", "sap/m/Text", "sap/m/MultiInput", "./valuehelps/ValueHelpTreeDialog"
], function(
	library, Field, Utils, Text, MultiInput, ValueHelpTreeDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const ValueHelp = Field.extend("mis.common.controls.textobject.ValueHelp", {

		metadata: {
			properties: {
				valueHelp: {
					type: "string",
					defaultValue: null
				},
				type: {
					type: "string",
					defaultValue: null
				}
			},
			aggregations: {
				dialog: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misMultiInput");
				oRm.writeClasses();
				oRm.write(">");

				oRm.renderControl(oControl.getContentControl());

				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ValueHelp.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);

		const oDisplay = new Text({});
		Utils.delegateProperty(this, "value", oDisplay, "text");
		this.setDisplay(oDisplay);

		const oEdit = new MultiInput({
			valueHelpOnly: true,
			valueHelpRequest: this.onValueHelp.bind(this)
		});
		Utils.delegateProperty(this, "value", oEdit, "value");
		this.setEdit(oEdit);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	ValueHelp.prototype.onValueHelp = function() {

	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////



	return ValueHelp;

});