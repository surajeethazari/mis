sap.ui.define(["./library", "./Field", "./utils/Utils", "sap/m/Link", "sap/ui/model/type/DateTime"], function(library, Field, Utils, Link, DateTime) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	const oMisDisplayDateTime = new DateTime({
		style: "short"
	});

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const LastChange = Field.extend("mis.common.controls.textobject.LastChange", {

		metadata: {
			properties: {
				textobject: {
					type: "object",
					defaultValue: null
				},
				linkTitle: {
					type: "string",
					defaultValue: "All"
				},
				linkVisible: {
					type: "boolean",
					defaultValue: true
				}
			},
			events: {
				linkPress: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misLastChange");
				oRm.writeClasses();
				oRm.write(">");

				const mTextObject = oControl.getTextobject();
				if (mTextObject) {
					const oChanged = mTextObject["ChangedAtSubVersion"] ? mTextObject["ChangedAtSubVersion"] : mTextObject["ChangedAt"];

					oRm.writeEscaped(
						oMisDisplayDateTime.formatValue(oChanged, "string") +
						" · " +
						mTextObject["ChangedByFirstName"] + " " + mTextObject["ChangedByLastName"]
					);

					oRm.renderControl(oControl.getDisplay());
				}

				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	LastChange.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);

		const oDisplay = new Link({
			press: this.fireEvent.bind(this, "linkPress", {})
		});
		oDisplay.addStyleClass("allVersionsLink");
		oDisplay.addStyleClass("sapUiSmallMarginBegin");
		Utils.delegateProperty(this, "linkVisible", oDisplay, "visible");
		Utils.delegateProperty(this, "linkTitle", oDisplay, "text");
		this.setDisplay(oDisplay);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	LastChange.prototype.getSaveData = function() {
		return null;
	};

	LastChange.prototype.getPopupAnchorDomRef = function() {
		return this.getDisplay().getDomRef();
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return LastChange;

});