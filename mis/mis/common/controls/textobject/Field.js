sap.ui.define([
	"./library", "sap/ui/core/Control", "sap/ui/base/ManagedObject", "sap/ui/core/message/MessageMixin"
], function(
	library, Control, ManagedObject, MessageMixin
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const Field = Control.extend("mis.common.controls.textobject.Field", {

		metadata: {
			properties: {
				title: {
					type: "string",
					defaultValue: null
				},
				value: {
					type: "any",
					defaultValue: null
				},
				editMode: {
					type: "boolean",
					defaultValue: false
				},
				mandatory: {
					type: "boolean",
					defaultValue: false
				},
				enabled: { // Only relevant in edit mode
					type: "boolean",
					defaultValue: true
				},
				errorMessageFieldName: {
					type: "string",
					defaultValue: null
				}
			},
			aggregations: {
				display: {
					type: "sap.ui.core.Control",
					multiple: false
				},
				edit: {
					type: "sap.ui.core.Control",
					multiple: false
				}
			},
			events: {
				change: {}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sTooltip = oControl.getTooltip_AsString();
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misField");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				oRm.renderControl(oControl.getContentControl());

				oRm.write("</span>");
			}
		}

	});

	MessageMixin.call(Field.prototype);

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Field.prototype.init = function() {};

	Field.prototype.bindProperty = function(sName, mOptions) {
		if (sName === "value") {
			return Control.prototype.bindProperty.apply(this, [
				sName, Object.assign({}, mOptions, {
					mode: "OneWay"
				})
			]);
		} else {
			return Control.prototype.bindProperty.apply(this, arguments);
		}
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	Field.prototype.setVisible = function(bVisible) {
		// Special case: The parent Layout renders the title for the fields, so we must invalidate it if the visible status changes
		const bCurrentlyVisible = !!this.getVisible();

		Control.prototype.setVisible.apply(this, arguments);
		if (!!bVisible !== bCurrentlyVisible) {
			const oParent = this.getParent();
			if (oParent) {
				oParent.invalidate(this);
			}
		}
		return this;
	};


	Field.prototype.setValue = function(vValue) {
		const vOldValue = this.getProperty("value");
		this.setProperty("value", vValue);
		if (vOldValue !== this.getProperty("value")) {
			this.fireEvent("change", {
				value: vValue
			});
		}
		return this;
	};


	Field.prototype.setMandatory = function(bMandatory) {
		this.setProperty("mandatory", bMandatory);

		// Invalidate the parent layout so the label is removed as well
		const oParent = this.getParent();
		if (oParent) {
			oParent.invalidate(this);
		}
		return this;
	};


	Field.prototype.setValueState = function(sValueState) {
		const oEdit = this.getEdit();
		if (oEdit && oEdit.setValueState) {
			oEdit.setValueState(sValueState);
		}
		const oDisplay = this.getDisplay();
		if (oDisplay && oDisplay.setValueState) {
			oDisplay.setValueState(sValueState);
		}
	};


	Field.prototype.setValueStateText = function(sValueStateText) {
		const oEdit = this.getEdit();
		if (oEdit && oEdit.setValueStateText) {
			oEdit.setValueStateText(sValueStateText);
		}
		const oDisplay = this.getDisplay();
		if (oDisplay && oDisplay.setValueStateText) {
			oDisplay.setValueStateText(sValueStateText);
		}
	};


	Field.prototype.setEditMode = function(bEditMode) {
		if (bEditMode) {
			this.addStyleClass("misEditMode");
		} else {
			this.removeStyleClass("misEditMode");
		}
		return this.setProperty("editMode", bEditMode);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	Field.prototype.getSaveData = function() {
		// The path can contain a "/" in that case we wnat an object within an object
		return this.createDeepObjectProperty(this.getBinding("value").getPath(), this.getValue());
	};

	Field.prototype.createDeepObjectProperty = function(sPropertyName, vValue) {
		const mObject = {};
		const aParts = sPropertyName.split("/");

		if (aParts.length === 1) {
			mObject[sPropertyName] = vValue;
		} else {
			let mRef = mObject;
			for (let i = 0; i < aParts.length; ++i) {
				if (i === aParts.length - 1) {
					mRef[aParts[i]] = vValue;
				} else {
					mRef[aParts[i]] = {};
					mRef = mRef[aParts[i]];
				}
			}
		}

		return mObject;
	};

	Field.prototype.getContentControl = function() {
		if (this.getEditMode() && this.getEdit() && this.getEnabled()) {
			return this.getEdit();
		}
		return this.getDisplay();
	};

	// Default validation only checks for mandatory values, fields should overwrite this method for additional validations
	Field.prototype.validate = function() {
		const bMandatory = this.getMandatory();
		if (bMandatory) {
			const vValue = this.getValue();

			let bFilled;

			if (Array.isArray(vValue)) {
				bFilled = vValue.length > 0;
			} else if (vValue instanceof Date) {
				bFilled = true;
			} else if (typeof vValue === "object" && !!vValue) {
				bFilled = Object.keys(vValue).length > 0;
			} else {
				bFilled = !!vValue;
			}

			if (!bFilled) {
				return [{
					field: this,
					property: "value",
					message: this.getModel("i18n").getResourceBundle().getText("generalMandatoryFieldEmpty", this.getErrorMessageFieldName() || this.getTitle())
				}];
			}
		}
		return [];
	};



	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return Field;

});