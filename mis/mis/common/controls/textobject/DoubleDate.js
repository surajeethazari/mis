sap.ui.define(["./library", "./Field", "./utils/Utils", "sap/m/Text", "mis/common/controls/DatePicker"], function(library, Field, Utils, Text, DatePicker) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const DoubleDate = Field.extend("mis.common.controls.textobject.DoubleDate", {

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
				},
				value2: {
					type: "any",
					defaultValue: null
				},
				enabled2: {
					type: "boolean",
					defaultValue: true,
					bindable: "bindable"
				},
				min2: {
					type: "object",
					defaultValue: null
				},
				max2: {
					type: "object",
					defaultValue: null
				}
			},
			aggregations: {
				display2: {
					type: "sap.ui.core.Control",
					multiple: false
				},
				edit2: {
					type: "sap.ui.core.Control",
					multiple: false
				}
			},
			events: {
				afterChangeStartDate: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misDoubleDate");
				oRm.writeClasses();
				oRm.write(">");

				oRm.renderControl(oControl.getContentControl());

				oRm.write(" - ");

				oRm.renderControl(oControl.getContentControl2());


				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	DoubleDate.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);


		// First date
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
				this.fireAfterChangeStartDate();
			}.bind(this),
			displayFormat: Utils.getDateTypeMedium().getOutputPattern()
		});

		Utils.delegateSetProperty(this, "enabled", oEdit, "enabled");
		Utils.delegateProperty(this, "value", oEdit, "dateValue");
		Utils.delegateSetPropertyFormatted(this, "min", oEdit, "minDate", Utils.formatRemoveTime);
		Utils.delegateSetPropertyFormatted(this, "max", oEdit, "maxDate", Utils.formatRemoveTime);
		this.setEdit(oEdit);



		// Second date
		const oDisplay2 = new Text({});
		Utils.delegateSetPropertyFormatted(this, "value2", oDisplay2, "text", Utils.formatDateShort);
		this.setDisplay2(oDisplay2);

		const oEdit2 = new DatePicker({
			change: function(oEvent) {
				const oLocaleDate = oEvent.getSource().getDateValue();
				if (oLocaleDate) {
					const oUTCDate = new Date(Date.UTC(oLocaleDate.getFullYear(), oLocaleDate.getMonth(), oLocaleDate.getDate()));
					this.setValue2(oUTCDate);
				} else {
					this.setValue2(null);
				}
			}.bind(this),
			displayFormat: Utils.getDateTypeMedium().getOutputPattern()
		});

		Utils.delegateSetProperty(this, "enabled2", oEdit2, "enabled");
		Utils.delegateProperty(this, "value2", oEdit2, "dateValue");
		Utils.delegateSetPropertyFormatted(this, "min2", oEdit2, "minDate", Utils.formatRemoveTime);
		Utils.delegateSetPropertyFormatted(this, "max2", oEdit2, "maxDate", Utils.formatRemoveTime);
		this.setEdit2(oEdit2);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	DoubleDate.prototype.getSaveData = function() {
		return {
			[this.getBinding("value").getPath()]: this.getValue(),
			[this.getBinding("value2").getPath()]: this.getValue2()
		};
	};

	Field.prototype.getContentControl = function() {
		if (this.getEditMode() && this.getEdit()) {
			return this.getEdit();
		}
		return this.getDisplay();
	};

	DoubleDate.prototype.getContentControl2 = function() {
		if (this.getEditMode() && this.getEdit2()) {
			return this.getEdit2();
		}
		return this.getDisplay2();
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return DoubleDate;

});