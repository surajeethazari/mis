sap.ui.define([
	"./library", "sap/ui/core/Control", "sap/ui/base/ManagedObject", "sap/ui/core/message/MessageMixin", "sap/base/Log", "mis/common/util/Dialogs"
], function(
	library, Control, ManagedObject, MessageMixin, Log, Dialogs
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	const StatusTransition = ManagedObject.extend("mis.common.controls.textobject.StatusTransition", {
		metadata: {
			properties: {
				statusID: {
					type: "string",
					defaultValue: null
				},
				text: {
					type: "string",
					defaultValue: null
				},
				enabled: {
					type: "boolean",
					defaultValue: true
				},
				reason: {
					type: "string",
					defaultValue: ""
				},
				confirmation: {
					type: "string",
					defaultValue: null
				}
			},
			events: {
				press: {}
			}
		}
	});

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const StatusTransitions = Control.extend("mis.common.controls.textobject.StatusTransitions", {

		metadata: {
			properties: {
				enabled: {
					type: "boolean",
					defaultValue: true
				}
			},
			aggregations: {
				values: {
					type: "sap.ui.base.ManagedObject",
					multiple: true
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sTooltip = oControl.getTooltip_AsString();
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misStatusTransitions");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				oControl.getValues().forEach(this.renderTransition.bind(this, oRm, oControl));

				oRm.write("</span>");
			},

			renderTransition: function(oRm, oControl, oTransition) {
				const bDisabled = !oTransition.getEnabled() || !oControl.getEnabled();
				const sStatusID = oTransition.getStatusID();
				const sStatus = oTransition.getText();

				oRm.write("<button");
				oRm.writeAttributeEscaped("data-status", sStatusID);
				oRm.writeAttribute("title", sStatus);
				if (bDisabled) {
					oRm.addClass("misHeaderButtonDisabled");
					oRm.writeClasses();
				} else {
					oRm.addClass("misHeaderButtonEnabled");
					oRm.writeClasses();
				}
				oRm.write(">");
				oRm.writeEscaped(sStatus);
				if (bDisabled) {
					this.renderInfoIcon(oRm, sStatusID);
				}
				oRm.write("</button>");
			},

			renderInfoIcon: function(oRm, sStatusID) {
				oRm.write("<span class=\"misStatusReason\"");
				oRm.writeAttributeEscaped("data-status", sStatusID);
				oRm.writeAttributeEscaped("title", "Conditions are not met");
				oRm.write(">");
				oRm.write("</span>");
			}
		}

	});

	MessageMixin.call(StatusTransitions.prototype);

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	StatusTransitions.prototype.init = function() {
		this._oTransitionTemplate = new StatusTransition({
			statusID: {
				path: "AllowedNextStatus"
			},
			text: {
				path: "Text"
			},
			confirmation: {
				parts: ["RequiresConfirmation", "ConfirmationText"],
				formatter: (b, s) => {
					return b ? s : null;
				}
			},
			enabled: {
				path: "Enabled"
			},
			reason: {
				path: "DisabledReason"
			}
		});
	};

	StatusTransitions.prototype.bindAggregation = function(sName, mOptions) {
		if (sName === "values") {
			return Control.prototype.bindAggregation.apply(this, [
				sName, Object.assign({}, mOptions, {
					template: this._oTransitionTemplate
				})
			]);
		} else {
			return Control.prototype.bindAggregation.apply(this, arguments);
		}
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	StatusTransitions.prototype.onclick = async function(oEvent) {
		const sStatusID = oEvent.target.dataset.status;
		if (!sStatusID) {
			return;
		}

		const aTransitions = this.getValues().filter(t => t.getStatusID() === sStatusID);

		const bInfoIcon = oEvent.target.classList.contains("misStatusReason");
		if (bInfoIcon) {
			// Info Icon on disabled button clicked, show Reason
			const oPopover = new sap.m.Popover({
				content: aTransitions[0].getReason()
					.split("|")
					.map(s => s.trim())
					.filter(s => !!s)
					.map(sReason => new sap.m.Text({
						text: sReason
					})),
				showHeader: false,
				placement: "Bottom",
				contentMinWidth: "5rem",
				afterClose: () => oPopover.destroy()
			});
			oPopover.addStyleClass("misStatusReasonPopover");
			oPopover.openBy(oEvent.target);
			return;
		}

		if (aTransitions.length !== 1) {
			// This should not happen.
			Log.error("[StatusTransitions] Multiple Transitions to Status \"" + sStatusID + "\"");
		} else if (!aTransitions[0].getEnabled()) {
			// Even though the button is disabled, onclick is triggered on the iPad - ignore click
			return;
		}

		const aConfirmationTransitions = aTransitions.filter(t => !!t.getConfirmation());
		let bChange = true;
		if (aConfirmationTransitions.length > 0) {
			bChange = await Dialogs.question(
				"{i18n>assuranceStatusChangeConfirmationTitle}",
				aConfirmationTransitions[0].getConfirmation(), {
					parent: this
				}
			);
		}

		if (bChange) {
			this.fireEvent("press", {
				statusID: sStatusID
			});

		}
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return StatusTransitions;

});