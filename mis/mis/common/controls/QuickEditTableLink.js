sap.ui.define([
	"./library",
	"sap/ui/core/Control",
	"mis/common/controls/Notifications",
	"mis/common/util/MISDevice",
	"mis/common/controls/utils/ControlUtils"
], function(library, Control, Notifications, MISDevice, ControlUtils) {
	"use strict";


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let QuickEditTableLink = Control.extend("mis.common.controls.QuickEditTableLink", {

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
			defaultAggregation: "icons",
			aggregations: {
				icons: {
					type: "sap.ui.core.Control",
					multiple: true.valueOf,
					default: true
				},
				link: {
					type: "sap.m.Link",
					multiple: false
				},
				text: {
					type: "sap.m.Text",
					multiple: false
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
				let sPostFix = oControl.getPostfix();
				let bPostFixNewline = oControl.getPostfixNewline();
				let bWrapping = oControl.getWrapping();
				//let sWidth = oControl.getWidth();

				let oChangeProperties = oControl.getChangeProperties();

				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misPrefixedLink");
				if (!bWrapping) {
					oRm.addClass("misPrefixedLinkNoWrap");
				}
				if (oControl.getWidth()) {
					oRm.addStyle("width", oControl.getWidth());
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

				if (oChangeProperties && oChangeProperties.AuthOnlyTitleDisplay === true) {
					oRm.renderControl(oControl.getAggregation("text"));
				} else {
					oRm.renderControl(oControl.getAggregation("link"));
				}



				if (bPostFixNewline) {
					oRm.write("<br>");
				}
				oControl._renderPostfix(oRm, sPostFix);

				oRm.write("</span>");

			}
		}

	});




	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	QuickEditTableLink.prototype.init = function() {
		this._bPreventTooltip = false;

		this._oNotifications = new Notifications(); // TODO:
		this.setAggregation("_notification", this._oNotifications);

		// Create property getter and setters for delegated properties on notification
		ControlUtils.delegateProperties(this, this._oNotifications, ["createdDate", "createdDateTooltip", "dueDate",
			"dueDateTooltip",
			"notificationProperties", "changedTooltip", "outdatedTooltip", "delimitedTooltip"
		]);
	};


	QuickEditTableLink.prototype.onAfterRendering = function() {
		this._bPreventTooltip = false;
	};



	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////



	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	QuickEditTableLink.prototype.setTooltip = function(vTooltip) {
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


	QuickEditTableLink.prototype._onBeforeOpenTooltip = function(oEvent) {
		if (this._bPreventTooltip || MISDevice.isMobile()) {
			oEvent.preventDefault();
		}
	};


	QuickEditTableLink.prototype._onPress = function(oEvent) {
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
		QuickEditTableLink.prototype.ontap = QuickEditTableLink.prototype._onPress;
	} else {
		QuickEditTableLink.prototype.onclick = QuickEditTableLink.prototype._onPress;
	}

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	QuickEditTableLink.prototype._renderNotificationIcon = function(oRm, sAggregationName, bVisible, sTooltipText, sTooltipDate) {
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


	QuickEditTableLink.prototype.getTooltip = function() {
		let oChangeProperties = this.getChangeProperties();
		if (oChangeProperties && oChangeProperties.AuthOnlyTitleDisplay) {
			return null;
		}

		if (Control.prototype.getTooltip) {
			return Control.prototype.getTooltip.apply(this, arguments);
		}

		return null;
	};

	QuickEditTableLink.prototype._renderPrePrefix = function(oRm, sPrePrefix, sPrePrefixTooltip) {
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

	QuickEditTableLink.prototype._renderPrefix = function(oRm, sPrefix) {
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

	QuickEditTableLink.prototype._renderPostfix = function(oRm, sPostfix) {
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

	return QuickEditTableLink;

});