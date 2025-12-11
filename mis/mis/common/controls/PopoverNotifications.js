sap.ui.define(["./library", "sap/ui/core/Control", "sap/ui/core/Icon"], function(library, Control, Icon) {
	"use strict";

	let Notifications = Control.extend("mis.common.controls.Notifications", {
		metadata: {
			properties: {
				notificationProperties: { //used to display the notification icons as pre pre prefix
					type: "object",
					defaultValue: null
				},
				dueDate: {
					type: "string",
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
				"_notificationIconNew": {
					type: "sap.ui.core.Icon",
					multiple: false,
					visibility: "hidden"
				},
				"_notificationIconSoon": {
					type: "sap.ui.core.Icon",
					multiple: false,
					visibility: "hidden"
				},
				"_notificationIconToday": {
					type: "sap.ui.core.Icon",
					multiple: false,
					visibility: "hidden"
				},
				"_notificationIconOverdue": {
					type: "sap.ui.core.Icon",
					multiple: false,
					visibility: "hidden"
				},
				"_notificationIconChanged": {
					type: "sap.ui.core.Icon",
					multiple: false,
					visibility: "hidden"
				},
				"_notificationIconOutdated": {
					type: "sap.ui.core.Icon",
					multiple: false,
					visibility: "hidden"
				},
				"_notificationIconDelimited": {
					type: "sap.ui.core.Icon",
					multiple: false,
					visibility: "hidden"
				},
				"_notificationIconWithoutAction": {
					type: "sap.ui.core.Icon",
					multiple: false,
					visibility: "hidden"
				},
				"_notificationIconNoNotification": {
					type: "sap.ui.core.Icon",
					multiple: false,
					visibility: "hidden"
				}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				let oNotificationProperties = oControl.getNotificationProperties();

				// oNotificationProperties = {};
				// oNotificationProperties.IsNew = true;
				// oNotificationProperties.IsSoon = true;
				// oNotificationProperties.IsToday = true;
				// oNotificationProperties.IsOverdue = true;
				// oNotificationProperties.IsChanged = true;

				let sCreatedDateTooltip = oControl.getCreatedDateTooltip();
				let sDueDateTooltip = oControl.getDueDateTooltip();
				let sChangedTooltip = oControl.getChangedTooltip();
				let sDueDate = oControl.getDueDate();
				let sCreatedDate = oControl.getCreatedDate();
				let sOutdatedTooltip = oControl.getOutdatedTooltip();
				let sDelimitedTooltip = oControl.getDelimitedTooltip();


				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misNotifications");
				oRm.writeClasses();
				oRm.write(">");

				if (oNotificationProperties) {
					this._renderNotificationIcon(oRm, oControl, "_notificationIconNew", oNotificationProperties.IsNew,
						sCreatedDateTooltip,
						sCreatedDate);
					this._renderNotificationIcon(oRm, oControl, "_notificationIconSoon", oNotificationProperties.IsSoon,
						sDueDateTooltip, sDueDate);
					this._renderNotificationIcon(oRm, oControl, "_notificationIconToday", oNotificationProperties
						.IsToday, sDueDateTooltip, sDueDate);
					this._renderNotificationIcon(oRm, oControl, "_notificationIconOverdue", oNotificationProperties
						.IsOverdue, sDueDateTooltip,
						sDueDate);
					this._renderNotificationIcon(oRm, oControl, "_notificationIconChanged", oNotificationProperties
						.IsChanged, sChangedTooltip, null);
					this._renderNotificationIcon(oRm, oControl, "_notificationIconDelimited", oNotificationProperties
						.IsDelimited, sDelimitedTooltip,
						null);
					this._renderNotificationIcon(oRm, oControl, "_notificationIconOutdated", oNotificationProperties
						.IsOutDated, sOutdatedTooltip,
						null);
					this._renderNotificationIcon(oRm, oControl, "_notificationIconWithoutAction", oNotificationProperties
						.IsWithoutAction, sCreatedDateTooltip,
						sCreatedDate);
					this._renderNotificationIcon(oRm, oControl, "_notificationIconNoNotification", oNotificationProperties
						.IsOnGoing, sCreatedDateTooltip,
						sCreatedDate);
				}

				oRm.write("</span>");
			},

			_renderNotificationIcon: function(oRm, oControl, sAggregationName, bVisible, sTooltipText, sTooltipDate) {
				if (bVisible !== true) {
					return;
				}
				let oIcon = oControl.getAggregation(sAggregationName);

				if (sTooltipText && sTooltipDate) {
					oIcon.setTooltip(sTooltipText + " " + sTooltipDate);
				} else {
					oIcon.setTooltip(sTooltipText);
				}

				oRm.renderControl(oIcon);
			}
		}
	});

	Notifications.prototype.init = function() {
		this._createNotificationIcon("misNewIcon", "sap-icon://words/NEW", "_notificationIconNew");
		this._createNotificationIcon("misSoonIcon", "sap-icon://words/SOON", "_notificationIconSoon");
		this._createNotificationIcon("misTodayIcon", "sap-icon://words/TODAY", "_notificationIconToday");
		this._createNotificationIcon("misOverdueIcon", "sap-icon://words/OVERDUE", "_notificationIconOverdue");
		this._createNotificationIcon("misChangedIcon", "sap-icon://words/CHANGED", "_notificationIconChanged");
		this._createNotificationIcon("misOutdatedIcon", "sap-icon://words/OUTDATED", "_notificationIconOutdated");
		this._createNotificationIcon("misDelimitedIcon", "sap-icon://words/DELIMITED", "_notificationIconDelimited");
		this._createNotificationIcon("misOverdueIcon", "sap-icon://words/WITHOUTACTION", "_notificationIconWithoutAction");
		this._createNotificationIcon("misNoNotificationIcon", "sap-icon://words/NONOTIFICATION", "_notificationIconNoNotification");
	};

	Notifications.prototype._createNotificationIcon = function(sStyleClass, sSrc, sAggregationName) {
		let oNotificationIcon = new Icon();
		oNotificationIcon.addStyleClass("misNotificationIcon");
		oNotificationIcon.addStyleClass(sStyleClass);
		oNotificationIcon.setSrc(sSrc);
		this.setAggregation(sAggregationName, oNotificationIcon);
	};


	return Notifications;

});