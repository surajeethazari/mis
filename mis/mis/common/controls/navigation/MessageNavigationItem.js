sap.ui.define([
	"../library",
	"./StandardNavigationItem",
	"sap/ui/core/IconPool",
	"sap/ui/base/ManagedObject",
	"sap/ui/core/MessageType",
	"mis/common/controls/utils/ControlUtils"
], function(
	library, StandardNavigationItem, IconPool, ManagedObject, MessageType, ControlUtils
) {
	"use strict";

	let mMessageInfo = {};

	mMessageInfo[MessageType.Error] = {
		title: "There are error messages",
		icon: IconPool.getIconInfo("error")
	};
	mMessageInfo[MessageType.Warning] = {
		title: "There are warning messages",
		icon: IconPool.getIconInfo("alert")
	};
	mMessageInfo[MessageType.Information] = {
		title: "There are information messages",
		icon: IconPool.getIconInfo("hint")
	};
	mMessageInfo[MessageType.Success] = {
		title: "There are success messages",
		icon: IconPool.getIconInfo("message-success")
	};


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/**
	 * sort messages by type 'Error', 'Warning', 'Success', 'Info'
	 *
	 * @param {sap.ui.core.message.Message[]} aMessages Array of Messages to be sorted (in order of severity) by their type property
	 * @private
	 */
	function fnSortMessages(aMessages) {
		let mSortOrder = {
			"Error": 0,
			"Warning": 1,
			"Success": 2,
			"Information": 3
		};
		if (aMessages.length > 0) {
			aMessages.sort(function(a, b) {
				return mSortOrder[a.type] - mSortOrder[b.type];
			});
		}
	};

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * A navigation list item, that can show an overlay of numbers and an icon, if messages are available.
	 */
	const MessageNavigationItem = StandardNavigationItem.extend("mis.common.controls.navigation.MessageNavigationItem", {
		metadata: {
			properties: {
				showCount: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				messages: {
					type: "sap.ui.base.ManagedObject",
					defaultValue: []
				}
			}
		},
		renderer: "mis.common.controls.navigation.NavigationItemRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	MessageNavigationItem.prototype.init = function() {
		StandardNavigationItem.prototype.init.apply(this, arguments);
		this.addStyleClass("misMessageNavigationItem");
		this.setNoActivation(true);
		this.setVisible(false);

		ControlUtils.onAggregationModification(this, "messages", this._updateIconWithTimeout.bind(this));

		this.bindAggregation("messages", {
			path: "/",
			model: "message",
			template: new ManagedObject(),
			templateShareable: false
		});


		this.attachPress(this.onPress.bind(this));
	};


	MessageNavigationItem.prototype.exit = function() {
		if (this._oMP) {
			this._oMP.destroy();
			this._oMP = null;
		}
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	MessageNavigationItem.prototype.onPress = function(oEvent) {
		this._getMessagePopover().openBy(this);
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	MessageNavigationItem.prototype._updateIconWithTimeout = function() {
		clearTimeout(this._updateTimeout);
		this._updateTimeout = setTimeout(this._updateIcon.bind(this), 0);
	};


	MessageNavigationItem.prototype._updateIcon = function() {
		const aMessages = this.getMessages().map(oObject => {
			return oObject.getBindingContext("message").getObject();
		}).filter(vData => {
			return vData !== undefined;
		});
		fnSortMessages(aMessages);


		// Show Icon corresponding to most severe message.
		// Messages must always be ordered by priority like it is done before message propagation via DataState
		// in sap.ui.core.message.MessageManager.prototype._sortMessages
		if (aMessages.length > 0) {
			const sType = aMessages[0].type || mMessageInfo[MessageType.Error];
			const mInfo = mMessageInfo[sType];

			this.setVisible(true);
			this.addStyleClass("misMessage" + sType);

			if (mInfo.icon) {
				this.setIcon(mInfo.icon.uri);
			}

			if (mInfo.icon && !mInfo.icon.suppressMirroring) {
				this.addStyleClass("sapUiIconMirrorInRTL");
			}

			this.setTooltip(mInfo.title);
		} else {
			if (this._oMP) {
				this._oMP.destroy();
			}

			this.setVisible(false);
			this.removeStyleClass("misMessageError");
			this.removeStyleClass("misMessageWarning");
			this.removeStyleClass("misMessageSuccess");
			this.removeStyleClass("misMessageInformation");

			this.setIcon(null);
		}
	};

	/**
	 * Creates a single instance of the MessagePopover.
	 *
	 * @returns {sap.m.MessagePopover} the created instance
	 * @private
	 */
	MessageNavigationItem.prototype._getMessagePopover = function() {
		if (this._oMP) {
			// destroy called because of D-31866:
			// If editing in the details UI is canceled, the Popover losses its aggregation but does not
			// notice and throws an exception the next time it is opened
			try {
				this._oMP.destroy();
			} catch (ex) {
				// ignore
			}
		}

		this._oMP = new sap.m.MessagePopover({
			items: {
				path: "message>/",
				template: new sap.m.MessagePopoverItem({
					description: "{message>description}",
					type: "{message>type}",
					title: "{message>message}"
				})
			},
			afterOpen: function() {
				sap.ui.getCore().byId(this._oMP.getId() + "-messageView-segmented").setVisible(true);
			}.bind(this),
			afterClose: function() {
				//Has to be destroyed, otherwise it causes issues with rendering of SideNavigation items
				this._oMP.destroy();
				this._oMP = undefined;
			}.bind(this)
		});
		this._oMP.setModel(this.getModel("message"), "message");

		return this._oMP;
	};

	return MessageNavigationItem;
});