sap.ui.define(["sap/ui/thirdparty/jquery", "sap/ui/core/Control", "sap/ui/core/Item", "./library"],
	function(jQuery, Control, Item, library) {
		"use strict";

		let Footer = Control.extend("mis.common.controls.Footer", {
			metadata: {
				library: "mis.common.controls",
				properties: {
					"itemSeparator": {
						type: "string",
						defaultValue: "·"
					},
					"additionalText": {
						type: "string",
						defaultValue: "Copyright ©"
					},
					"minimizable": {
						type: "boolean",
						defaultValue: false
					},
					"minimized": {
						type: "boolean",
						defaultValue: false
					}
				},
				defaultAggregation: "items",
				aggregations: {
					"items": {
						type: "sap.ui.core.Item",
						multiple: true,
						singularName: "item"
					}
				},
				events: {
					"hoverLeave": {}
				}
			},

			renderer: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.writeStyles();
				oRm.addClass("footerArea");
				if (oControl.getMinimizable()) {
					oRm.addClass("footerArea-minimizable");
					if (oControl.getMinimized()) {
						oRm.addClass("footerArea-minimized");
					} else {
						oRm.addClass("footerArea-expanded");
					}
				}
				oRm.writeClasses();
				oRm.write(">");

				oControl._renderItems(oRm, oControl);
				oControl._renderAdditionalText(oRm, oControl);

				oRm.write("</div>");
			},

			_renderItems: function(oRm, oControl) {
				let aItems = oControl.getAggregation("items");
				aItems = aItems.filter(function(oItem) {
					return oItem.getText() && oItem.getText().trim() !== "";
				});

				if (aItems.length > 0) {
					oRm.write("<div");
					oRm.addClass("footerAreaItems");
					oRm.writeClasses();
					oRm.write(">");

					let notFirstItem = false;
					for (let i = 0; i < aItems.length; i++) {
						let oItem = aItems[i];

						// hide the item including the dot if the item is disabled
						if (oItem.getEnabled()) {
							// hide the dot for the first item
							if (notFirstItem) {
								oControl._renderItemSeparator(oRm, oControl, oItem);
							} else {
								notFirstItem = true;
							}
							oControl._renderItem(oRm, oControl, oItem);
						}
					}
					oRm.write("</div>");
				}
			},

			_renderItem: function(oRm, oControl, oItem) {
				oRm.write("<span");
				oRm.addClass("footerAreaItem");
				oRm.writeClasses();
				oRm.write(">");

				oRm.write(oItem.getKey());
				oRm.write(oItem.getText());

				oRm.write("</span>");
			},

			_renderItemSeparator: function(oRm, oControl, oItem) {
				oRm.write("<span");
				oRm.addClass("footerAreaItemSeparator");
				oRm.writeClasses();
				oRm.write(">");

				oRm.write(oControl.getItemSeparator());

				oRm.write("</span>");
			},

			_renderAdditionalText: function(oRm, oControl) {
				oRm.write("<div");
				oRm.addClass("footerAreaAdditionalText");
				oRm.writeClasses();
				oRm.write(">");

				oRm.write(oControl.getAdditionalText());

				oRm.write("</div>");
			}
		});

		Footer.prototype.init = function() {
			this.attachBrowserEvent("mouseleave", function() {
				this.fireHoverLeave();
			}.bind(this));
		};

		Footer.prototype.setMinimized = function(bMinimized) {
			this.setProperty("minimized", bMinimized, true);

			if (bMinimized) {
				this.removeStyleClass("footerArea-expanded");
				this.addStyleClass("footerArea-minimized");
			} else {
				this.removeStyleClass("footerArea-minimized");
				this.addStyleClass("footerArea-expanded");
			}
		};

		Footer.prototype.toogleMinimized = function() {
			let bMinimized = this.getMinimized();
			this.setMinimized(!bMinimized);
		};

		return Footer;
	}
);