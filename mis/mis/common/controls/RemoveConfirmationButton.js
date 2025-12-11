sap.ui.define([
	"sap/ui/core/Control",
	"sap/m/Button"
], function(Control, Button) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const RemoveConfirmationButton = Control.extend("mis.common.controls.RemoveConfirmationButton", {

		metadata: {
			properties: {
				enabled: {
					type: "boolean",
					defaultValue: true
				},
				message: {
					type: "string"
				}
			},
			aggregations: {
				_delete: {
					type: "sap.m.Button",
					multiple: false,
					visibility: "hidden"
				}
			},
			events: {
				delete: {}
			}
		},

		renderer: function(oRM, oControl) {
			oRM.write("<div");
			oRM.writeControlData(oControl);
			oRM.addClass("misRemoveConfirmationButton");
			oRM.writeClasses();
			oRM.write(">");
			oRM.renderControl(oControl.getAggregation("_delete"));
			oRM.write("</div>");
		}

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RemoveConfirmationButton.prototype.init = function() {
		this.confirmationMode = false;
		this.clicked = false;
		const oButton = new Button({
			icon: "sap-icon://sys-cancel",
			type: "Transparent",
			press: this._onDelete.bind(this)
		});
		oButton.addStyleClass("misObjectLinkingDeleteBtn");
		oButton.addStyleClass("sapUiSmallMarginEnd");
		this.setAggregation("_delete", oButton);
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	RemoveConfirmationButton.prototype.setEnabled = function(bEnabled) {
		this.getAggregation("_delete").setEnabled(bEnabled);
		return this;
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	RemoveConfirmationButton.prototype._resetStyle = function() {
		const oDeleteButton = this.getAggregation("_delete");
		if (oDeleteButton && !this.clicked) {
			this.getAggregation("_delete").setText(null);
			this.getAggregation("_delete").setIcon("sap-icon://sys-cancel");
			this.confirmationMode = false;
		}
	};

	RemoveConfirmationButton.prototype._onDelete = function(oEvent) {
		if (this.confirmationMode) {
			/** Dirty Workaround
			 * UI5 keeps the state for the rows even after deletion. Therefore, we have to reset the style before deleting 
			 * otherwise the new item in the deleted row will inherit the old state (e.g. icon and text values).
			 * Resetting the state at this point causes the button to fallback to 'x' instantly. Before the request is sent
			 * and before the table gets busy. This behavior allows the user to reclick the button and send 
			 * double delete requests to the BE. Hence the arbitrary 500ms timeout before reseting the style of the button. */
			setTimeout(() => {
				this.clicked = false;
				this._resetStyle();
			}, 500);
			if (!this.clicked) {
				this.clicked = true;
				this.fireEvent("delete");
			}
		} else {
			const oButton = this.getAggregation("_delete");
			this.confirmationMode = true;
			oButton.removeStyleClass("misObjectLinkingDeleteBtn");
			oButton.setIcon(null);
			oButton.setText(this.getMessage());

			// If the user clicks anywhere else in the screen, reset the style
			const onClickAnywhere = () => {
				oButton.detachBrowserEvent('blur', onClickAnywhere);
				// Have to push to the end of event loop to make sure UI5 will first invoke _onDelete before this callback
				setTimeout(this._resetStyle.bind(this), 1);
			};
			oButton.attachBrowserEvent('blur', onClickAnywhere);
		}
	};

	return RemoveConfirmationButton;

});