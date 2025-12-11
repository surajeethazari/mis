/* eslint-disable sap-no-proprietary-browser-api */
sap.ui.define([
	"../library", "sap/ui/core/Control", "./AdvancedNavigationItem"
], function(
	library, Control, AdvancedNavigationItem
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	function fnClear(oDomElement) {
		while (oDomElement.children.length > 0) {
			oDomElement.removeChild(oDomElement.children[0]);
		}
	}

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const Navigation = Control.extend("mis.common.controls.navigation.Navigation", {

		metadata: {
			properties: {
				activeTarget: {
					type: "string",
					defaultValue: null
				},
				expanded: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				top: {
					type: "mis.common.controls.navigation.NavigationItem",
					multiple: true
				},
				bottom: {
					type: "mis.common.controls.navigation.NavigationItem",
					multiple: true
				}
			},
			events: {
				select: {},
				navigate: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				const fnRenderControl = oRm.renderControl.bind(oRm);

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misNavigation");
				if (oControl.getExpanded()) {
					oRm.addClass("misExpanded");
				}
				oRm.writeClasses();
				oRm.write(" tabindex=\"0\">");

				// Top Navigation items
				oRm.write("<div class=\"misNavigationTop\">");
				oControl.getTop().forEach(fnRenderControl);
				oRm.write("</div>");

				// Bottom Navigation items
				oRm.write("<div class=\"misNavigationBottom\">");
				oControl.getBottom().forEach(fnRenderControl);
				oRm.write("</div>");


				oRm.write("</div>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Navigation.prototype.init = function() {
		this._fnToggleExpandedBound = this.toggleExpanded.bind(this);
		this._toggleSubmenuBound = this._toggleSubmenu.bind(this);
		this._onItemSelectedBound = this._onItemSelected.bind(this);

		// On iPad we cannot place items outside the navigation using abolute positioning, so we have to render it outside :-(
		this._oDomSubmenu = document.createElement("div");
		this._oDomSubmenu.id = this.getId() + "--submenu";
		this._oDomSubmenu.classList.add("misNavigationSubMenu");

		// Use same density class as set on body
		this._oDomSubmenu.classList.add(sap.ui.Device.os.ios ? "sapUiSizeCozy" : "sapUiSizeCompact");

		// Blocklayer used to detect movement and clicks outside the menu
		this._oBlockLayer = document.createElement("div");
		this._oBlockLayer.id = this.getId() + "--blocklayer";
		this._oBlockLayer.classList.add("misNavigationBlockLayer");

		this._oBlockLayer.addEventListener("click", () => {
			this._oActiveItem = null;
			this.setExpanded(false);
		});


		sap.ui.getCore().getStaticAreaRef().append(this._oDomSubmenu);
		sap.ui.getCore().getStaticAreaRef().append(this._oBlockLayer);
		this._toggleSubmenu();


		this._iAutoExpandTimeout = null;
		this._mItems = {};
		this._mItemsByTarget = {};
		this._fnOnTransitionEnd = [];
	};

	Navigation.prototype.exit = function() {
		this._oDomSubmenu.parentElement.removeChild(this._oDomSubmenu);
		delete this._oDomSubmenu;

		this._oBlockLayer.parentElement.removeChild(this._oBlockLayer);
		delete this._oBlockLayer;
	};

	Navigation.prototype.onAfterRendering = function() {
		const oDom = this.getDomRef();
		if (!oDom) {
			return;
		}

		oDom.addEventListener("mouseover", this._startExpandTimer.bind(this));
		oDom.addEventListener("mouseout", this._clearExpandTimer.bind(this));

		oDom.addEventListener("transitionend", () => {
			this._fnOnTransitionEnd.forEach(fn => fn());
			this._fnOnTransitionEnd = [];
		});

		this._setDomClasses();
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	Navigation.prototype._setDomClasses = function() {
		const bExpanded = this.getProperty("expanded");
		const bActive = !!this._oActiveItem;

		this._oBlockLayer.classList.toggle("misExpanded", bExpanded);
		this._oDomSubmenu.classList.toggle("misExpanded", bExpanded);

		this._oDomSubmenu.classList.toggle("misActive", bActive);
		this._oBlockLayer.classList.toggle("misActive", bActive);

		const oDom = this.getDomRef();
		if (!oDom) {
			return;
		}
		oDom.classList.toggle("misExpanded", bExpanded);
		oDom.classList.toggle("misSubmenuVisible", bActive);
	};

	Navigation.prototype.setExpanded = function(bExpanded) {
		this._clearExpandTimer();
		setTimeout(this._setDomClasses.bind(this), 0);
		if (!bExpanded) {
			this._openSubmenu(false);
		}

		if (!bExpanded) {
			Object.values(this._mItems).forEach(oItem => {
				oItem.setSelected(false);
			});
		}

		const oDom = this.getDomRef();
		if (!oDom) {
			// Menu is not rendered yet, just set property.
			return this.setProperty("expanded", bExpanded);
		}

		// Menu is rendered but closed.

		if (bExpanded !== this.getExpanded()) {
			this._fnOnTransitionEnd.push(this._toggleSubmenuBound);
		}

		return this.setProperty("expanded", bExpanded, true);
	};

	Navigation.prototype.setActiveTarget = function(sActiveTarget, bNoItemChange) {
		if (!bNoItemChange) {
			Object.values(this._mItems).forEach(oItem => {
				if (sActiveTarget && oItem.getTarget() === sActiveTarget) {
					oItem.setActive(true);
					oItem.setSelected(true);
				} else {
					oItem.setActive(false);
					oItem.setSelected(false);
				}
			});
		}

		return this.setProperty("activeTarget", sActiveTarget, true);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////


	Navigation.prototype.addTop = function(oItem) {
		this._itemAdded(oItem);
		return this.addAggregation("top", oItem);
	};

	Navigation.prototype.insertTop = function(oItem, iIndex) {
		this._itemAdded(oItem);
		return this.addAggregation("top", oItem, iIndex);
	};

	Navigation.prototype.removeTop = function(oItem) {
		this._itemRemoved(oItem);
		return this.removeAggregation("top", oItem);
	};

	Navigation.prototype.removeAllTop = function() {
		this._itemsReset();
		return this.removeAllAggregation("top");
	};

	Navigation.prototype.destroyTop = function() {
		this._itemsReset();
		return this.destroyAggregation("top");
	};


	Navigation.prototype.addBottom = function(oItem) {
		this._itemAdded(oItem);
		return this.addAggregation("bottom", oItem);
	};

	Navigation.prototype.insertBottom = function(oItem, iIndex) {
		this._itemAdded(oItem);
		return this.addAggregation("bottom", oItem, iIndex);
	};

	Navigation.prototype.removeBottom = function(oItem) {
		this._itemRemoved(oItem);
		return this.removeAggregation("bottom", oItem);
	};

	Navigation.prototype.removeAllBottom = function() {
		this._itemsReset();
		return this.removeAllAggregation("bottom");
	};

	Navigation.prototype.destroyBottom = function() {
		this._itemsReset();
		return this.destroyAggregation("bottom");
	};


	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	Navigation.prototype.toggleExpanded = function() {
		this.setExpanded(!this.getExpanded());
	};

	Navigation.prototype.getSubmenuContent = function() {
		return this._oActiveItem instanceof AdvancedNavigationItem ? this._oActiveItem.getExpand() : [];
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	Navigation.prototype.onclick = function(oEvent) {
		this._clearExpandTimer();
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	Navigation.prototype._startExpandTimer = function(oEvent) {
		/* eslint-disable sap-timeout-usage */
		if (oEvent.target === this.getDomRef("-blocklayer")) {
			if (this._iAutoCollapseTimeout === null) {
				this._iAutoCollapseTimeout = setTimeout(() => {
					this.setExpanded(false);
					this._openSubmenu(false);
				}, 1000);
			}
		} else if (!this.getDomRef("-submenu").contains(oEvent.target)) {
			if (this._iAutoExpandTimeout === null && !this.getExpanded()) {
				this._iAutoExpandTimeout = setTimeout(this.setExpanded.bind(this, true), 700);
			}
		}
		/* eslint-enable sap-timeout-usage */
	};

	Navigation.prototype._clearExpandTimer = function() {
		clearTimeout(this._iAutoExpandTimeout);
		this._iAutoExpandTimeout = null;
		clearTimeout(this._iAutoCollapseTimeout);
		this._iAutoCollapseTimeout = null;
	};

	Navigation.prototype._itemAdded = function(oItem) {
		this._mItems[oItem.getId()] = oItem;
		const sTarget = oItem.getTarget();
		if (sTarget) {
			this._mItemsByTarget[sTarget] = oItem;
		}

		oItem.attachEvent("press", this._onItemSelectedBound);
	};

	Navigation.prototype._itemRemoved = function(oItem) {
		const sTarget = oItem.getTarget();
		delete this._mItems[oItem.getId()];
		delete this._mItemsByTarget[sTarget];
		oItem.detachEvent("press", this._onItemSelectedBound);
	};

	Navigation.prototype._itemsReset = function() {
		this._mItems = {};
		this._mItemsByTarget = {};
		[].concat(this.getTop(), this.getBottom()).forEach(this._itemAdded.bind(this));
	};

	Navigation.prototype._onItemSelected = function(oEvent) {
		const oItem = oEvent.getParameter("item");
		const sTarget = oItem.getTarget();
		const mParameters = {
			target: sTarget,
			targetChanged: this.getActiveTarget() !== sTarget,
			item: oItem
		};

		if (!oItem.getNoNavigation()) {
			// Ignore already active target for selection
			this.fireNavigate(mParameters);

			const aItems = Object.values(this._mItems);

			aItems.forEach(oItem => {
				oItem.setSelected(false);
			});
			oItem.setSelected(true);

			if (oItem.getTarget() === this.getActiveTarget()) {
				this.setExpanded(true);
			} else if (!oItem.getNoActivation()) {
				aItems.forEach(oItem => {
					oItem.setActive(false);
				});
				oItem.setActive(true);
				this.setActiveTarget(oItem.getTarget(), true);
			}
		} else {
			this.fireSelect(mParameters);
		}

		this._openSubmenu(oItem);
	};

	Navigation.prototype._toggleSubmenu = function() {
		if (this._oActiveItem) {
			// Submenu is open
			// Make sure submenu content is updated without rerendering navigation
			this._oDomSubmenu.style.width = this._oActiveItem.getMenuWidth() || "";
			fnClear(this._oDomSubmenu);
			this._oActiveItem.getExpand().forEach(oItem => {
				sap.ui.getCore().getRenderManager().render(oItem, this._oDomSubmenu);
			});

			this._setDomClasses();
		} else {
			// Submenu is closed
			this._setDomClasses();
		}
	};

	Navigation.prototype._openSubmenu = function(oItem) {
		if (oItem instanceof AdvancedNavigationItem && oItem.getExpand().length > 0) {
			// Show sub menu
			this._oActiveItem = oItem;
		} else {
			this._oActiveItem = null;
		}
		this._toggleSubmenu();
	};

	Navigation.prototype._findItem = function(vTarget) {
		const sNavId = this.getId();

		if (typeof vTarget === "string") {
			// Find by target property
			return this._mItemsByTarget[vTarget] || null;
		} else {
			// Find by event target (DOM)
			while (vTarget.parentElement && vTarget.parentElement.id !== sNavId) {
				if (vTarget.classList.contains("misNavigationItem")) {
					return sap.ui.getCore().byId(vTarget.id);
				}
				vTarget = vTarget.parentElement;
			}
		}


		return null;
	};

	return Navigation;

});