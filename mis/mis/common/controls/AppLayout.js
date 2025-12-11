sap.ui.define(["./library", "sap/ui/core/Control", "sap/base/Log", "sap/ui/core/delegate/ScrollEnablement"], function(library, Control, Log, ScrollEnablement) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	function noop() {}

	function fnGetEventHandler(oContent, sHandlerName) {
		if (typeof oContent[sHandlerName] === "function") {
			return oContent[sHandlerName].bind(oContent);
		} else if (typeof oContent.getController === "function") {
			const oController = oContent.getController();
			if (typeof oController[sHandlerName] === "function") {
				return oController[sHandlerName].bind(oController);
			}
		}
		return noop;
	}

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const AppLayout = Control.extend("mis.common.controls.AppLayout", {

		metadata: {
			properties: {},
			aggregations: {
				navigation: {
					type: "sap.ui.core.Control",
					multiple: true
				},
				content: {
					type: "sap.ui.core.Control",
					multiple: true
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misAppLayout");
				oRm.writeClasses();
				oRm.write(">");

				oRm.write("<div class=\"misAppLayoutNavigation\">");
				oControl.getNavigation().forEach(oRm.renderControl.bind(oRm));
				oRm.write("</div>");

				oRm.write("<div class=\"misAppLayoutContent\"");
				oRm.writeAttributeEscaped("id", oControl.getId() + "-content");
				oRm.write(">");
				oControl.getContent().forEach(oRm.renderControl.bind(oRm));
				oRm.write("</div>");

				oRm.write("</div>");
			}

		}

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	AppLayout.prototype.init = function() {
		this._oScrollDelegate = new ScrollEnablement(this, null, {
			scrollContainerId: this.getId() + "-content",
			horizontal: false,
			vertical: false
		});
	};

	AppLayout.prototype.exit = function() {
		if (this._oScrollDelegate) {
			this._oScrollDelegate.destroy();
			this._oScrollDelegate = null;
		}
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	AppLayout.prototype._hideOtherContent = function(oContent) {
		const aContent = this.getContent();
		const aCurrentlyVisible = aContent.filter(o => o.getVisible());

		if (aCurrentlyVisible.length > 1) {
			Log.error("[AppLayout] Multiple pages set to visible");
		} else if (aCurrentlyVisible[0] === oContent) {
			// Content added that was already in aggregation and visible
			// Ignore
			return;
		}


		aContent.forEach(oControl => {
			if (oControl === oContent) {
				return;
			}
			if (oControl.getVisible()) {
				fnGetEventHandler(oContent, "onBeforeHide")();
				oControl.setVisible(false);
				fnGetEventHandler(oContent, "onAfterHide")();
			}
		});

		fnGetEventHandler(oContent, "onBeforeShow")();
		oContent.setVisible(true);
		fnGetEventHandler(oContent, "onAfterShow")();
	};

	AppLayout.prototype.addContent = function(oContent) {
		// Called by Routing
		this._hideOtherContent(oContent);
		this.addAggregation("content", oContent);
	};

	AppLayout.prototype.insertContent = function(oContent, iIndex) {
		// Called by Routing
		this._hideOtherContent(oContent);
		this.insertAggregation("content", oContent, iIndex);
	};


	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	AppLayout.prototype.getScrollDelegate = function() {
		return this._oScrollDelegate;
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	return AppLayout;

});