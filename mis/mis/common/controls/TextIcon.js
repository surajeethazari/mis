sap.ui.define(["./library", "sap/ui/core/Icon", "mis/common/util/Icons", "sap/base/security/encodeCSS"], function(library, Icon, Icons,
	encodeCSS) {
	"use strict";

	const oIcons = new Icons(); // Singleton
	let IconColor = library.IconColor;

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let TextIcon = Icon.extend("mis.common.controls.TextIcon", {

		metadata: {
			properties: {
				text: {
					type: "string",
					defaultValue: ""
				},
				href: {
					type: "string",
					defaultValue: null
				}
			}
		},
		/*eslint-disable no-eq-null, eqeqeq*/
		renderer: {
			render: function(oRm, oControl) {
				let sHref = oControl.getHref();
				if (sHref != null) {
					oRm.write("<a");
					oRm.writeAttributeEscaped("href", sHref);
					oRm.write(">");
				}

				sap.ui.core.IconRenderer.render(oRm, oControl);

				if (sHref != null) {
					oRm.write("</a>");
				}
			}
		}
		/*eslint-enable no-eq-null*/
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	TextIcon.prototype.init = function() {
		this.addStyleClass("misTextIcon");
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	TextIcon.prototype.getText = function() {};

	TextIcon.prototype.setText = function(sText) {
		if (!sText) {
			return this;
		}

		if (!oIcons.isRegistered(sText, "words")) {
			oIcons.addTextIcon(sText, "words", sText);
		}

		return this.setSrc("sap-icon://words/" + sText);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return TextIcon;

});