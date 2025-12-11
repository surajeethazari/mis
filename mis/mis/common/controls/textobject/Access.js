sap.ui.define(["./library", "./Field", "./utils/Utils", "sap/m/CheckBox", "sap/ui/core/Icon"], function(library, Field, Utils, CheckBox, Icon) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const Access = Field.extend("mis.common.controls.textobject.Access", {

		metadata: {
			properties: {
				titleOnly: {
					type: "boolean",
					defaultValue: false
				},
				hasUsers: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				checkbox: {
					type: "sap.ui.core.Control",
					multiple: false
				},
				icon: {
					type: "sap.ui.core.Control",
					multiple: false
				}
			},
			events: {
				press: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				const bHasUsers = oControl.getHasUsers();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misAccess");
				oRm.writeClasses();
				oRm.write(">");

				oRm.write("<div>");
				oRm.writeEscaped(oControl.getValue());
				if (bHasUsers) {
					oRm.renderControl(oControl.getIcon());
				}
				oRm.write("</div>");
				oRm.renderControl(oControl.getCheckbox());

				oRm.write("</div>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Access.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);

		const oIcon = new Icon({
			src: "sap-icon://role",
			press: this.fireEvent.bind(this, "press", {}),
			decorative: false,
			color: "#666666",
			tooltip: "{i18n>generalSecurityClassificationAccessGrantedTooltip}"
		});
		oIcon.addStyleClass("sapUiTinyMarginBegin");
		oIcon.addStyleClass("misSecurityClassificationAccessUserIcon");
		this.setIcon(oIcon);

		const oCheckbox = new CheckBox({
			enabled: false,
			text: "{i18n>generalDisplayTitleOnly}"
		});
		oCheckbox.addStyleClass("misCBRBFullOpacity");
		oCheckbox.addStyleClass("misSecurityClassificationCBNotNew");
		Utils.delegateProperty(this, "titleOnly", oCheckbox, "selected");
		this.setCheckbox(oCheckbox);

	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	Access.prototype._renewValues = function() {
		this.getCheckbox().setSelected(this.getTitleOnly());
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	Access.prototype.getSaveData = function() {
		return null;
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return Access;

});