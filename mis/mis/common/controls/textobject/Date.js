sap.ui.define(["./library", "./Field", "./utils/Utils", "sap/m/Text", "mis/common/controls/DatePicker"], function(library, Field, Utils, Text, DatePicker) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////


	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const DateField = Field.extend("mis.common.controls.textobject.Date", {

		metadata: {
			properties: {
				enabled: {
					type: "boolean",
					defaultValue: true,
					bindable: "bindable"
				},
				min: {
					type: "object",
					defaultValue: null
				},
				max: {
					type: "object",
					defaultValue: null
				}
			},
			events: {
				afterChange: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misDate");
				oRm.writeClasses();
				oRm.write(">");

				oRm.renderControl(oControl.getContentControl());

				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	DateField.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);

		const oDisplay = new Text({});
		Utils.delegateSetPropertyFormatted(this, "value", oDisplay, "text", Utils.formatDateShort);
		this.setDisplay(oDisplay);

		const oEdit = new DatePicker({
			change: function(oEvent) {
				const oLocaleDate = oEvent.getSource().getDateValue();
				if (oLocaleDate) {
					const oUTCDate = new Date(Date.UTC(oLocaleDate.getFullYear(), oLocaleDate.getMonth(), oLocaleDate.getDate()));
					this.setValue(oUTCDate);
				} else {
					this.setValue(null);
				}
				this.fireAfterChange();
			}.bind(this),
			displayFormat: Utils.getDateTypeMedium().getOutputPattern()
		});

		Utils.delegateSetProperty(this, "enabled", oEdit, "enabled");
		Utils.delegateProperty(this, "value", oEdit, "dateValue");

		Utils.delegateSetPropertyFormatted(this, "min", oEdit, "minDate", Utils.formatRemoveTime);
		Utils.delegateSetPropertyFormatted(this, "max", oEdit, "maxDate", Utils.formatRemoveTime);
		this.setEdit(oEdit);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return DateField;

});