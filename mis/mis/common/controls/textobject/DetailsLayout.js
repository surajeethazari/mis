sap.ui.define([
	"./library", "sap/ui/core/Control", "./Field"
], function(
	library, Control, Field
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const DetailsLayout = Control.extend("mis.common.controls.textobject.DetailsLayout", {

		metadata: {
			properties: {
				editMode: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				header: {
					type: "sap.ui.core.Control",
					multiple: true
				},
				relations: {
					type: "sap.ui.core.Control",
					multiple: true
				},
				left: {
					type: "mis.common.controls.textobject.Field",
					multiple: true
				},
				right: {
					type: "mis.common.controls.textobject.Field",
					multiple: true
				},
				full: {
					type: "sap.ui.core.Control",
					multiple: true
				},
				footer: {
					type: "sap.ui.core.Control",
					multiple: true
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				const fnRenderField = this.renderField.bind(this, oRm, oControl);
				let sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misDetailsLayout");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				oRm.write("<div class=\"misDetailsHeader\">");
				oControl.getHeader().forEach(oRm.renderControl.bind(oRm));
				oControl.getRelations().forEach(oRm.renderControl.bind(oRm));
				oRm.write("</div>");

				oRm.write("<div class=\"misDetailsLayoutContent\">");

				oRm.write("<div class=\"misDetailsLeft\">");
				oControl.getLeft().forEach(fnRenderField);
				oRm.write("</div>");

				oRm.write("<div class=\"misDetailsRight\">");
				oControl.getRight().forEach(fnRenderField);
				oRm.write("</div>");

				oRm.write("<div class=\"misDetailsFull\">");
				oControl.getFull().forEach(fnRenderField);
				oRm.write("</div>");

				oRm.write("<div class=\"misDetailsFooter\">");
				oControl.getFooter().forEach(oRm.renderControl.bind(oRm));
				oRm.write("</div>");

				oRm.write("</div>");

				oRm.write("</div>");
			},

			renderField: function(oRm, oControl, oField) {
				if (!oField.getVisible()) {
					return;
				}
				if (oField instanceof Field && oField.getVisible()) {
					oRm.write("<span");
					oRm.addClass("misLabel");
					if (oControl.getEditMode() && oField.getMandatory()) {
						oRm.addClass("misMandatory");
					}
					oRm.writeAttributeEscaped("title", oField.getTooltip_AsString() || oField.getTitle());
					oRm.writeClasses();
					oRm.write(">");
					oRm.writeEscaped(oField.getTitle());
					oRm.write("</span>");
				}

				oRm.renderControl(oField);
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	DetailsLayout.prototype.init = function() {};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	DetailsLayout.prototype.setEditMode = function(bEditMode) {
		this.setProperty("editMode", bEditMode);
		this.getAllFields().forEach(function(oItem) {
			oItem.setEditMode(bEditMode);
		});

		if (bEditMode) {
			this.addStyleClass("misEditMode");
		} else {
			this.removeStyleClass("misEditMode");
		}

		return this;
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	DetailsLayout.prototype.getAllFields = function() {
		return [].concat( /* this.getHeader(), */ this.getLeft(), this.getRight(), this.getFull()).filter(function(oControl) {
			return oControl instanceof Field;
		});
	};

	// Validates all fields, validation must be implemented by the fields
	DetailsLayout.prototype.validate = function() {
		const aErrorInfos = [];

		const aFields = this.getAllFields();
		for (let i = 0; i < aFields.length; i++) {
			aErrorInfos.push(...aFields[i].validate());
		}

		return aErrorInfos;
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return DetailsLayout;

});