sap.ui.define(["./library", "sap/ui/layout/Grid"], function(library, Grid) {
	"use strict";

	let ValueStateGrid = Grid.extend("mis.common.controls.ValueStateGrid", {

		renderer: "sap.ui.layout.GridRenderer",

		metadata: {
			properties: {
				dummyPropForValueState: {
					type: "boolean"
				},
				dummyObjectPropForValueState: {
					type: "object"
				},
				dummyObject2PropForValueState: {
					type: "object"
				},
				dummyArrayPropForValueState: {
					type: "object"
				},
				dummyStringPropForValueState: {
					type: "string"
				},
				valueState: {
					type: "sap.ui.core.ValueState",
					group: "Appearance",
					defaultValue: sap.ui.core.ValueState.None
				},
				valueStateText: {
					type: "string",
					group: "Misc",
					defaultValue: null
				}
			}
		},

		constructor: function() {
			// call the base constructor
			Grid.apply(this, arguments);
		},

		onAfterRendering: function() {
			Grid.prototype.onAfterRendering.apply(this);

			this.setValueState(this.getValueState());
		},

		setValueState: function(sValueState) {
			let sOldValueState = this.getValueState();
			this.setProperty("valueState", sValueState, true);

			let oDomRef = this.getDomRef();

			if (!oDomRef) {
				// Nothing to do
				return this;
			}

			let sNewValueState = this.getValueState(); // Implicit validation

			if (sOldValueState !== sap.ui.core.ValueState.None) {
				this.getDomRef().classList.remove("sapCDValueState" + sOldValueState);
			}

			if (sNewValueState !== sap.ui.core.ValueState.None) {
				this.getDomRef().classList.add("sapCDValueState" + sNewValueState);
			}

			return this;
		},

		setValueStateText: function(sText) {
			this.setProperty("valueStateText", sText, true);

			let oDomRef = this.getDomRef();
			if (oDomRef) {
				oDomRef.setAttribute("title", this.getValueStateText());
			}

			return this;
		},

		refreshDataState: function(sName, oDataState) {
			if (oDataState.getChanges().messages) {
				let aMessages = oDataState.getMessages();

				// propagate messages
				if (aMessages && aMessages.length > 0) {
					this.setValueState(aMessages[0].type);
					this.setValueStateText(aMessages[0].message);
				} else {
					this.setValueState(sap.ui.core.ValueState.None);
					this.setValueStateText("");
				}
			}
		}

	});

	return ValueStateGrid;
});