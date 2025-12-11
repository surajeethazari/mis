sap.ui.define([
	"./library",
	"sap/ui/core/Control",
	"mis/common/controls/PopoverNotifications",
	"mis/common/util/MISDevice",
	"mis/common/controls/utils/ControlUtils"
], function(library, Control, PopoverNotifications, MISDevice, ControlUtils) {
	"use strict";


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let PrefixedLink = Control.extend("mis.common.controls.PrefixedLink", {

		metadata: {
			properties: {
				prePrefix: {
					type: "string",
					defaultValue: null
				},
				prePrefixSeparator: {
					type: "string",
					defaultValue: "\xa0\xa0\xa0"
				},
				prePrefixTooltip: {
					type: "string",
					defaultValue: ""
				},
				prefix: {
					type: "string",
					defaultValue: null
				},
				prefixSeparator: {
					type: "string",
					defaultValue: ": "
				},
				linkText: {
					type: "string",
					defaultValue: null
				},
				href: {
					type: "string",
					defaultValue: null
				},
				target: {
					type: "string",
					defaultValue: null
				},
				enabled: {
					type: "boolean",
					defaultValue: true
				},
				visible: {
					type: "boolean",
					defaultValue: true
				},
				wrapping: {
					type: "boolean",
					defaultValue: false
				},
				width: {
					type: "string",
					defaultValue: false
				},
				changeProperties: { //used to detect the display only restriction
					type: "object",
					defaultValue: null
				},
				postfix: {
					type: "string",
					defaultValue: null
				},
				postfixSeparator: {
					type: "string",
					defaultValue: "\xa0\xa0\xa0"
				},
				postfixMaxLength: {
					type: "int",
					defaultValue: "20"
				},
				postfixNewline: {
					type: "boolean",
					defaultValue: false
				},
				postfixTooltip: {
					type: "boolean",
					defaultValue: true
				},
				stopEventPropagation: {
					type: "boolean",
					defaultValue: false
				},

				// Delegated Properties:
				notificationProperties: { //used to display the notification icons as pre pre prefix
					type: "object",
					defaultValue: null
				},
				createdDate: {
					type: "string",
					defaultValue: null
				},
				createdDateTooltip: {
					type: "string",
					defaultValue: null
				},
				dueDate: {
					type: "string",
					defaultValue: null
				},
				dueDateTooltip: {
					type: "string",
					defaultValue: null
				},
				changedTooltip: {
					type: "string",
					defaultValue: null
				},
				outdatedTooltip: {
					type: "string",
					defaultValue: null
				},
				delimitedTooltip: {
					type: "string",
					defaultValue: null
				}
			},
			aggregations: {
				icons: {
					type: "sap.ui.core.Control",
					multiple: true
				},
				"_notification": {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			},
			events: {
				press: {
					allowPreventDefault: true
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sPrePrefix = oControl.getPrePrefix();
				let sPrePrefixTooltip = oControl.getPrePrefixTooltip();
				let sPrefix = oControl.getPrefix();
				let sLinkText = oControl.getLinkText();
				let sHref = oControl.getHref();
				let sTarget = oControl.getTarget();
				let sPostFix = oControl.getPostfix();
				let bPostFixNewline = oControl.getPostfixNewline();

				let bEnabled = oControl.getEnabled();
				let bWrapping = oControl.getWrapping();
				let sTooltip = oControl.getTooltip_AsString();
				let sWidth = oControl.getWidth();

				let oChangeProperties = oControl.getChangeProperties();

				//TODO remove this, only for debug, side effect, this changes the bindings on other places also
				// oChangeProperties = {};
				// oChangeProperties.AuthOnlyTitleDisplay = Math.random() >= 0.5;
				// oChangeProperties.AuthOnlyTitleDisplay = false;

				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misPrefixedLink");
				if (!bWrapping) {
					oRm.addClass("misPrefixedLinkNoWrap");
				}
				if (sWidth) {
					oRm.addStyle("width", sWidth);
				}
				oRm.writeClasses();
				oRm.writeStyles();

				oRm.write(">");

				oRm.renderControl(oControl.getAggregation("_notification"));

				const aIcons = oControl.getIcons();
				if (aIcons.length > 0) {
					aIcons.forEach(oRm.renderControl.bind(oRm));
				}

				oControl._renderPrePrefix(oRm, sPrePrefix, sPrePrefixTooltip);
				oControl._renderPrefix(oRm, sPrefix);

				oControl._renderLinkOrText(oRm, sHref, sTarget, sLinkText, bEnabled, sTooltip, oChangeProperties);

				if (bPostFixNewline) {
					oRm.write("<br>");
				}
				oControl._renderPostfix(oRm, sPostFix);

				oRm.write("</span>");

			}
		}

	});




	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	PrefixedLink.prototype.init = function() {
		this._bPreventTooltip = false;

		this._oNotifications = new PopoverNotifications(); // TODO:
		this.setAggregation("_notification", this._oNotifications);

		// Create property getter and setters for delegated properties on notification
		ControlUtils.delegateProperties(this, this._oNotifications, ["createdDate", "createdDateTooltip", "dueDate",
			"dueDateTooltip",
			"notificationProperties", "changedTooltip", "outdatedTooltip", "delimitedTooltip"
		]);
	};


	PrefixedLink.prototype.onAfterRendering = function() {
		this._bPreventTooltip = false;
	};



	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////



	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	PrefixedLink.prototype.setTooltip = function(vTooltip) {
		let oOldTooltip = this.getAggregation("tooltip");
		if (oOldTooltip && typeof oOldTooltip !== "string") {
			oOldTooltip.detachEvent("beforeOpen", this._onBeforeOpenTooltip, this);
		}

		if (vTooltip && typeof vTooltip !== "string") {
			vTooltip.attachEvent("beforeOpen", this._onBeforeOpenTooltip, this);
		}

		return Control.prototype.setTooltip.apply(this, arguments);
	};


	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////


	PrefixedLink.prototype._onBeforeOpenTooltip = function(oEvent) {
		if (this._bPreventTooltip || MISDevice.isMobile()) {
			oEvent.preventDefault();
		}
	};


	PrefixedLink.prototype._onPress = function(oEvent) {
		let oChangeProperties = this.getChangeProperties();
		if (oChangeProperties && oChangeProperties.AuthOnlyTitleDisplay) {
			oEvent.stopPropagation();
			return;
		}

		this._bPreventTooltip = true;

		oEvent.setMarked();
		if (!this.firePress({}) || !this.getHref()) {
			oEvent.preventDefault();
		} else if (this.getHref()) {
			oEvent.stopPropagation();
		}

		if (this.getStopEventPropagation()) {
			oEvent.stopPropagation();
		}
	};

	if (sap.ui.Device.support.touch) {
		PrefixedLink.prototype.ontap = PrefixedLink.prototype._onPress;
	} else {
		PrefixedLink.prototype.onclick = PrefixedLink.prototype._onPress;
	}

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	PrefixedLink.prototype._renderNotificationIcon = function(oRm, sAggregationName, bVisible, sTooltipText, sTooltipDate) {
		if (bVisible !== true) {
			return;
		}
		let oIcon = this.getAggregation(sAggregationName);

		if (sTooltipText && sTooltipDate) {
			oIcon.setTooltip(sTooltipText + " " + sTooltipDate);
		} else {
			oIcon.setTooltip(sTooltipText);
		}

		oRm.renderControl(oIcon);
	};


	PrefixedLink.prototype.getTooltip = function() {
		let oChangeProperties = this.getChangeProperties();
		if (oChangeProperties && oChangeProperties.AuthOnlyTitleDisplay) {
			return null;
		}

		if (Control.prototype.getTooltip) {
			return Control.prototype.getTooltip.apply(this, arguments);
		}

		return null;
	};

	PrefixedLink.prototype._renderPrePrefix = function(oRm, sPrePrefix, sPrePrefixTooltip) {
		if (sPrePrefix) {
			oRm.write("<span");
			oRm.addClass("misPrefixedLinkPrePrefix");
			oRm.writeClasses();
			if (sPrePrefixTooltip) {
				oRm.write("title=\"");
				oRm.writeEscaped(sPrePrefixTooltip);
				oRm.write("\"");
			}
			oRm.write(">");
			oRm.writeEscaped(sPrePrefix);
			oRm.write("</span>");
			oRm.writeEscaped(this.getPrePrefixSeparator());
		}
	};

	PrefixedLink.prototype._renderPrefix = function(oRm, sPrefix) {
		if (sPrefix) {
			oRm.write("<span");
			oRm.addClass("misPrefixedLinkPrefix");
			oRm.writeClasses();
			oRm.write(">");
			oRm.writeEscaped(sPrefix);
			oRm.write("</span>");

			oRm.write("<span");
			oRm.addClass("misPrefixedLinkSeparator");
			oRm.writeClasses();
			oRm.write(">");
			oRm.writeEscaped(this.getPrefixSeparator());
			oRm.write("</span>");
		}
	};

	PrefixedLink.prototype._renderPostfix = function(oRm, sPostfix) {
		if (sPostfix) {
			let sShortendPostfix = sPostfix;
			let sMaxLength = this.getPostfixMaxLength();
			if (sPostfix.length > sMaxLength) {
				sShortendPostfix = sPostfix.substring(0, sMaxLength) + "...";
			}

			oRm.write("<span");
			oRm.addClass("misPrefixedLinkPostfixSeparator");
			oRm.writeClasses();
			oRm.write(">");
			oRm.writeEscaped(this.getPostfixSeparator());
			oRm.write("</span>");

			oRm.write("<span");
			oRm.addClass("misPrefixedLinkPostfix");
			oRm.writeClasses();
			if (this.getPostfixTooltip()) {
				oRm.write("title=\"");
				oRm.writeEscaped(sPostfix);
				oRm.write("\"");
			}
			oRm.write(">");
			oRm.writeEscaped(sShortendPostfix);
			oRm.write("</span>");
		}
	};

	PrefixedLink.prototype._renderLinkOrText = function(oRm, sHref, sTarget, sLinkText, bEnabled, sTooltip, oChangeProperties) {

		let bOnlyDisplayTitleMode = false;
		if (oChangeProperties && oChangeProperties.AuthOnlyTitleDisplay === true) {
			bOnlyDisplayTitleMode = true;
		}

		if (sLinkText && bEnabled && !bOnlyDisplayTitleMode) {
			oRm.write("<a id=\"" + this.getId() + "-link\"");
			if (sHref) {
				oRm.writeAttributeEscaped("href", sHref);
				if (sTarget) {
					oRm.writeAttributeEscaped("target", sTarget);
				}
				oRm.addClass("misPrefixedLinkLink");
				oRm.addClass("sapMLnk");
			} else if (this.hasListeners("press")) {
				/*eslint-disable no-script-url */
				oRm.writeAttribute("href", "javascript:void(0);");
				/*eslint-enable no-script-url */
				oRm.addClass("misPrefixedLinkLink");
				oRm.addClass("sapMLnk");
			}
			oRm.writeClasses();
			if (sTooltip) {
				oRm.write("title=\"");
				oRm.writeEscaped(sTooltip);
				oRm.write("\"");
			}
			oRm.write(">");
			oRm.writeEscaped(sLinkText);
			oRm.write("</a>");
		} else if (sLinkText && (!bEnabled || bOnlyDisplayTitleMode)) {
			oRm.write("<span");
			oRm.addClass("misPrefixedLinkLink");
			oRm.addClass("misPrefixedLinkLinkDisabled");
			oRm.writeClasses();

			//TODO: display special tooltip when in only display title mode

			if (sTooltip && !bOnlyDisplayTitleMode) {
				oRm.write("title=\"");
				oRm.writeEscaped(sTooltip);
				oRm.write("\"");
			} else if (bOnlyDisplayTitleMode) {
				oRm.write("title=\"");
				//TODO: get this via i18n, integrate restriction level, what is the real text for this?
				oRm.writeEscaped("Due to authorization settings you are allowed to see the title only");
				oRm.write("\"");
			}

			oRm.write(">");
			oRm.writeEscaped(sLinkText);
			oRm.write("</span>");
		}
	};


	return PrefixedLink;

});