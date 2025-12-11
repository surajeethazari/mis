sap.ui.define([
	"./library", "./utils/Utils", "sap/ui/core/Control", "sap/base/Log", "./CardGroup", "./dialogs/GroupConfigurationDialog"
], function(
	library, Utils, Control, Log, CardGroup, GroupConfigurationDialog
) {
	"use strict";


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.CardLayout
	 */
	let CardLayout = Control.extend("mis.common.controls.cards.CardLayout", {

		metadata: {
			properties: {
				mode: {
					type: "mis.common.controls.cards.constants.Mode",
					defaultValue: library.constants.Mode.Display
				},
				height: {
					type: "string",
					defaultValue: ""
				},
				width: {
					type: "string",
					defaultValue: ""
				}
			},
			aggregations: {
				content: {
					type: "sap.ui.core.Control",
					multiple: true
				},
				groups: {
					type: "mis.common.controls.cards.CardGroup",
					multiple: true
				},
				_defaultGroup: {
					type: "mis.common.controls.cards.CardGroup",
					multiple: false,
					visibility: "hidden"
				}
			},
			events: {
				configurationChange: {
					// Fired when for example the order of the cards or their groups changed
				}
			},
			defaultAggregation: "content"
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.writeEscaped("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misCardLayout");
				oRm.writeClasses();

				//let sHeight = oControl.getHeight();
				if (oControl.getHeight()) {
					oRm.addStyle("height", oControl.getHeight());
				}
				//let sWidth = oControl.getWidth();
				if (oControl.getWidth()) {
					oRm.addStyle("width", oControl.getWidth());
				}

				oRm.addStyle("grid-gap", library.constants.CardMargin + "px");
				oRm.writeStyles();


				oRm.writeEscaped(">");

				// Content will be generated dynamically after rendering

				oRm.writeEscaped("</div>");
			}
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	CardLayout.prototype.init = function() {
		let sId = this.getId();

		this._mGroups = {};
		this._mCardDom = {};

		// Quick access cache for cards by Id
		this._mCards = {};

		this._oDefaultGroup = new CardGroup({
			groupId: "",
			title: "",
			priority: -99999
		});
		this.setAggregation("_defaultGroup", this._oDefaultGroup, true);

		// Bound listeners for adding/removing to/from the DOM
		this._mDragListeners = {
			start: this.onDragStart.bind(this),
			enter: this.onDragEnter.bind(this),
			over: this.onDragOver.bind(this),
			end: this.onDragEnd.bind(this),
			drop: this.onDrop.bind(this),

			touchstart: this.onTouchStart.bind(this),
			touchend: this.onTouchEnd.bind(this),
			touchmove: this.onTouchMove.bind(this)
		};

		this._oGroupsContainer = Utils.createElement("div", {
			classList: ["misCardGroupContainer"]
		});

		this._oControls = Utils.createElement("div", {
			classList: ["misLayoutControls"],
			div: [{
				textContent: "\ue058",
				id: sId + "-addGroup",
				title: "Add a new group",
				style: {
					display: "none"
				},
				classList: ["misBtnLayoutControl", "misBtnAddGroup"]
			}, {
				textContent: "\ue038",
				id: sId + "-switchmode",
				title: "Switch edit mode",
				classList: ["misBtnLayoutControl", "misBtnSwitchMode"]
			}]
		});
		this._oCardTrash = Utils.createElement("div", {
			classList: ["misCardTrash"],
			textContent: "\ue03d"
		});



		this._oCardLibrary = null; // Will be created lazily...
	};

	CardLayout.prototype.onAfterRendering = function() {
		this._updateDom();
	};


	CardLayout.prototype.invalidate = function() {
		// Do not actually invalidate/rerender
		this._updateDom();
	};

	CardLayout.prototype.exit = function() {
		// Remove all Card Dom from the document (there might be some left in the preserve area after re-rendering)
		Object.keys(this._mCardDom).forEach(function(sCardId) {
			if (this._mCardDom[sCardId].parentNode) {
				this._mCardDom[sCardId].parentNode.removeChild(this._mCardDom[sCardId]);
			}
		}.bind(this));
	};



	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	/**
	 * Switch between display and edit mode. In edit mode the card library is shown
	 * 
	 * @param {string} sMode - Either the "Display" or "Edit" constant from mis.common.controls.cards.constants.Mode
	 * @returns {mis.common.controls.cards.CardLayout} this-reference for method chaining
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#setMode
	 */
	CardLayout.prototype.setMode = function(sMode) {
		this.setProperty("mode", sMode, true);
		this._switchMode();
		return this;
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	/**
	 * Returns the default group that is always available regardless of the groups aggregation content
	 * 
	 * @returns {mis.common.controls.cards.CardGroup} The default card group of this Layout
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#getDefaultGroup
	 */
	CardLayout.prototype.getDefaultGroup = function() {
		return this._oDefaultGroup; // Maybe clone to avoid possible destroy?
	};

	///////////////////////////////////////// Aggregation "groups" /////////////////////////////////////////

	/**
	 * Adds an additional card group to the layout
	 * 
	 * @param {mis.common.controls.cards.CardGroup} oGroup An additional card group
	 * @returns {mis.common.controls.cards.CardLayout} this-reference for method chaining
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#addGroup
	 */
	CardLayout.prototype.addGroup = function(oGroup) {
		this.addAggregation("groups", oGroup, true);
		this._refreshGroups();
		return this;
	};

	/**
	 * Inserts an additional card group into the layout
	 * 
	 * @param {mis.common.controls.cards.CardGroup} oGroup An additional card group
	 * @param {int} iIndex The position in the aggregation (irrelevant for the layout display)
	 * @returns {mis.common.controls.cards.CardLayout} this-reference for method chaining
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#insertGroup
	 */
	CardLayout.prototype.insertGroup = function(oGroup, iIndex) {
		this.insertAggregation("groups", oGroup, iIndex);
		this._refreshGroups();
		return this;
	};

	/**
	 * Removes a card group from the layout
	 * 
	 * @param {mis.common.controls.cards.CardGroup} oGroup The card group to be removed from the groups aggregation
	 * @returns {mis.common.controls.cards.CardLayout} this-reference for method chaining
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#removeGroup
	 */
	CardLayout.prototype.removeGroup = function(oGroup) {
		this.removeAggregation("groups", oGroup, true);
		this._refreshGroups();
		return this;
	};

	/**
	 * Removes all groups except the default one from the layout
	 * 
	 * @returns {mis.common.controls.cards.CardLayout} this-reference for method chaining
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#removeAllGroup
	 */
	CardLayout.prototype.removeAllGroup = function() {
		this.removeAllAggregation("groups", true);
		this._refreshGroups();
		return this;
	};

	/**
	 * Removes ad destroys all groups except the default one from the layout
	 * 
	 * @returns {mis.common.controls.cards.CardLayout} this-reference for method chaining
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#destroyGroup
	 */
	CardLayout.prototype.destroyGroup = function() {
		this.destroyAggregation("groups", true);
		this._refreshGroups();
		return this;
	};


	///////////////////////////////////////// Aggregation "content" ////////////////////////////////////////

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#addContent
	 * @param {object} oContent the content to add
	 * @returns {object} a reference to this object
	 */
	CardLayout.prototype.addContent = function(oContent) {
		this.addAggregation("content", oContent, true);
		this._mCards[oContent.getId()] = oContent;
		oContent.setRouter(this._oRouter);
		this._refreshContent();
		return this;
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#insertContent
	 * @param {object} oContent the content to insert
	 * @param {index} iIndex the index at which the content should be added
	 * @returns {object} a reference to this object
	 */
	CardLayout.prototype.insertContent = function(oContent, iIndex) {
		this.insertAggregation("content", oContent, iIndex, true);
		this._mCards[oContent.getId()] = oContent;
		this._refreshContent();
		return this;
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#removeContent
	 * @param {object} oContent the content to remove
	 * @returns {object} a reference to this object
	 */
	CardLayout.prototype.removeContent = function(oContent) {
		this.removeAggregation("content", oContent, true);
		delete this._mCards[oContent.getId()];
		this._refreshContent();
		return this;
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#removeAllContent
	 * @returns {object} a reference to this object
	 */
	CardLayout.prototype.removeAllContent = function() {
		this.removeAllAggregation("content", true);
		this._mCards = {};
		this._refreshContent();
		return this;
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#destroyContent
	 * @returns {object} a reference to this object
	 */
	CardLayout.prototype.destroyContent = function() {
		this.destroyAggregation("content", true);
		this._mCards = {};
		this._refreshContent();
		return this;
	};


	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#getRouter
	 * @returns {object} a reference to this router
	 */
	CardLayout.prototype.getRouter = function() {
		return this._oRouter;
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#setRouter
	 * @param {object} oRouter the router to be set
	 */
	CardLayout.prototype.setRouter = function(oRouter) {
		this._oRouter = oRouter;
		this.getContent().forEach(function(oContent) {
			oContent.setRouter(this._oRouter);
		}.bind(this));
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.CardLayout#removeCard
	 * @param {object} oCard the card to remove
	 */
	CardLayout.prototype.removeCard = function(oCard) {
		let oCardDom = oCard.getDomRef();

		// Only do something if an existing card is put into the trash
		let sGroupId = oCard.getGroupId();
		let iOldPos = this._mGroups[sGroupId].content.indexOf(oCard);
		this._mGroups[sGroupId].content.splice(iOldPos, 1);

		// Remove card Dom before reassigning priority
		oCardDom.parentNode.removeChild(oCardDom);

		let oGroupContentDom = this._mGroups[sGroupId].dom.querySelector(".misCardGroupContent");
		for (let i = 0; i < oGroupContentDom.children.length; ++i) {
			let oGroupCard = this._mCards[oGroupContentDom.children[i].id];
			oGroupCard.setPriority(i);
		}

		this.removeContent(oCard);
		this._updateDom();
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	CardLayout.prototype.onclick = function(oEvent) {
		oEvent.preventDefault();
		oEvent.stopPropagation();

		let sId = this.getId();
		let sTargetId = oEvent.target.id;
		if (sTargetId === sId + "-switchmode") {
			this.setMode(this.getMode() === library.constants.Mode.Edit ? library.constants.Mode.Display : library.constants
				.Mode.Edit);
			return;
		} else if (sTargetId === sId + "-addGroup") {
			GroupConfigurationDialog.showFor(this, this._updateDom.bind(this));
		}
	};


	///////////////////////////////////////////////// Drag and Drop ////////////////////////////////////////////////

	CardLayout.prototype._findDragSource = function(oEvent) {
		let oSrcElement = oEvent.srcElement;
		if (!this._oCardLibrary.contains(oSrcElement)) {
			return false;
		}

		let oDom = this.getDomRef();
		if (!oDom) {
			return false;
		}

		while (oSrcElement && !oSrcElement.draggable && oSrcElement.parentNode && oSrcElement.parentNode != oDom) {
			oSrcElement = oSrcElement.parentNode;
		}

		return oSrcElement;
	};

	CardLayout.prototype.onTouchStart = function(oEvent) {
		oEvent.preventDefault();

		this._oDragInfo = {
			srcElement: this._findDragSource(oEvent),
			target: oEvent.target,
			dataTransfer: new DataTransfer(),
			dragStarted: false
		};
	};

	CardLayout.prototype.onTouchEnd = function(oEvent) {
		oEvent.preventDefault();
		if (this._oDraggedCard) {
			oEvent.dataTransfer = new DataTransfer();
			this.onDrop(oEvent);
		}
	};

	CardLayout.prototype.onTouchMove = function(oEvent) {
		if (this._oDragInfo.dragStarted === false) {
			this._onDragStart();
		}

		oEvent.dataTransfer = new DataTransfer();
		this.onDragEnter(oEvent);
	};

	/**
	 * Searches for the card and its group the the given dragevent is targeting.
	 *
	 * @param {DragEvent} oTarget The dragenter or dragover event
	 * @returns {map} A map containing the card node and the group node (DOM). If node is null, a group is targeted
	 */
	CardLayout.prototype._findDragTargetInfo = function(oTarget) {
		let oDom = this.getDomRef();

		if (!oDom.contains(oTarget)) {
			// Do not allow dragging outside the layout
			return false;
		}

		// Find the Card or Group where the card is dragged to
		let mTargetInfo = {
			group: null,
			node: null
		};
		// if (this._mCardDom[oTarget.id]) {
		if (this._getCardLibraryDom().contains(oTarget)) {
			// No dragging inside library
			return false;
		} else if (oTarget.parentNode.classList.contains("misCardGroupContent")) {
			// Target is a card
			mTargetInfo.group = oTarget.parentNode;
			mTargetInfo.node = oTarget;

		} else {
			// Find nearest card or group
			let oParent = oTarget;
			while (oParent) {
				if (
					// Exit search if card has been found
					this._mCardDom[oParent.id] ||
					// Exit seach if if is a new card from the Library
					oParent.dataset.control ||
					// Exit search if the layout DOM is reached
					oParent === oDom ||
					// Exit search if we reached a group
					oParent.classList.contains("misCardGroupContent")
				) {
					break;
				}
				oParent = oParent.parentNode;
			}

			if (this._mCardDom[oParent.id] || oParent.dataset.control) {
				// Target is a card
				mTargetInfo.group = oParent.parentNode;
				mTargetInfo.node = oParent;

			} else if (oParent.classList.contains("misCardGroupContent")) {
				// Target is a group
				mTargetInfo.group = oParent;
				mTargetInfo.node = null; // Put it last in the group

			} else {
				return false;
			}
		}

		// Refresh card DOM cache
		//this._mCardDom[mTargetInfo.node.id] = mTargetInfo.node;

		return mTargetInfo;
	};

	CardLayout.prototype.onDragStart = function(oEvent) {
		this._oDragInfo = {
			srcElement: oEvent.srcElement,
			target: oEvent.target,
			dataTransfer: oEvent.dataTransfer
		};

		this._onDragStart();
	};

	CardLayout.prototype._onDragStart = function() {
		this._oDragInfo.dragStarted = true;

		let oDom = this.getDomRef();

		this._oDragInfo.dataTransfer.effectAllowed = "move";
		this._oDragInfo.dataTransfer.dropEffect = "move";

		if (this._oDragInfo.srcElement.dataset.control) {
			// Element from library
			this._oDraggedCard = this._oDragInfo.srcElement.cloneNode(true);
			this._oDraggedCard.style.width = library.constants.CardBaseSize + "px";
			this._oDraggedCard.style.height = library.constants.CardBaseSize + "px";
			this._oDraggedCard.style["grid-row"] = "auto / span 1";
			this._oDraggedCard.style["grid-column"] = "auto / span 1";

			// This would be correct, but stupid IE does not support standards... :(
			// this._oDragInfo.dataTransfer.setData("text/plain", oParent.id);
			this._oDragInfo.dataTransfer.setData("Text", this._oDragInfo.srcElement.dataset.control);

			// Make sure the card is aligned for larger cards
			this._oDragInfo.dataTransfer.setDragImage(this._oDraggedCard, library.constants.CardBaseSize / 2, library.constants
				.CardBaseSize / 2);
		} else {
			// Reordering existing cards

			// Find nearest card
			let oParent = this._oDragInfo.target;
			while (oParent && oParent !== oDom && !this._mCardDom[oParent.id]) {
				oParent = oParent.parentNode;
			}
			if (this._mCardDom[oParent.id]) {
				// This is a card
				this._oDraggedCard = oParent;

				// This would be correct, but stupid IE does not support standards... :(
				// this._oDragInfo.dataTransfer.setData("text/plain", oParent.id);
				this._oDragInfo.dataTransfer.setData("Text", oParent.id);

				// Make sure the card is aligned for larger cards
				event.dataTransfer.setDragImage(oParent, library.constants.CardBaseSize / 2, library.constants.CardBaseSize /
					2);
			} else {
				this._oDragInfo.dataTransfer.clearData();
			}
		}

	};

	CardLayout.prototype.onDragEnter = function(oEvent) {
		let oTargetElement = oEvent.target;
		if (oEvent instanceof TouchEvent) {
			oTargetElement = document.elementFromPoint(oEvent.changedTouches[0].clientX, oEvent.changedTouches[0].clientY);
		}

		let mTargetInfo = this._findDragTargetInfo(oTargetElement);
		if (mTargetInfo) {
			mTargetInfo.group.insertBefore(this._oDraggedCard, mTargetInfo.node);
		}
		oEvent.preventDefault();
	};


	CardLayout.prototype.onDragOver = function(oEvent) {
		if (this._getCardLibraryDom().contains(oEvent.target)) {
			// Do not allow drop in Library
		} else {
			// Allow drop
			oEvent.preventDefault();
		}
	};

	CardLayout.prototype.onDragEnd = function(oEvent) {
		this._oDraggedCard = null;
		this._oDragInfo = null;

		// Return to original position on cancel
		this._updateDom();
	};

	CardLayout.prototype._onDropTrash = function(oEvent) {
		let oCard = this._mCards[this._oDraggedCard.id];
		if (oCard) {
			this.removeCard(oCard);
		}
	};

	CardLayout.prototype._onDropNew = function(oEvent) {

		let oTargetElement = oEvent.target;
		if (oEvent instanceof TouchEvent) {
			oTargetElement = document.elementFromPoint(oEvent.changedTouches[0].clientX, oEvent.changedTouches[0].clientY);
		}

		let oCard = this._mCards[this._oDraggedCard.id];
		let mTargetInfo = this._findDragTargetInfo(oTargetElement);
		let sGroupId = mTargetInfo.group.id.substring(this.getId().length + 7, mTargetInfo.group.id.length - 8);

		let fnConstructor = jQuery.sap.getObject(this._oDraggedCard.dataset.control);
		if (fnConstructor) {
			/* eslint-disable new-cap */
			oCard = new fnConstructor({
				groupId: sGroupId,
				mode: library.constants.Mode.Edit
			});
			/* eslint-enable new-cap */
			this._mGroups[sGroupId].content.push(oCard); // Wrong order. Does that matter?
			this._mCards[oCard.getId()] = oCard;

			if (mTargetInfo.group.children.length !== this._mGroups[sGroupId].content.length) {
				Log.error("[CardLayout] Inconsistent state: Group DOM does not match group content in aggregation");
			}
			for (let i = 0; i < mTargetInfo.group.children.length; ++i) {
				let oGroupCard = this._mCards[mTargetInfo.group.children[i].id];
				if (!oGroupCard) {
					// There must be a cleaner way than just to assume its the new card if it cannot be found...
					oGroupCard = oCard;
				}
				oGroupCard.setPriority(i);
			}

			this.addContent(oCard);
			this._oDraggedCard.parentNode.removeChild(this._oDraggedCard);
			this._updateDom();
			oCard.showConfiguration();
		} else {
			Log.error("[CardLayout] Cannot add library card: " + this._oDraggedCard.dataset.control);
		}
	};

	CardLayout.prototype._onDropReorder = function(oEvent) {
		let oCard = this._mCards[this._oDraggedCard.id];
		let mTargetInfo = this._findDragTargetInfo(oEvent);
		let sGroupId = mTargetInfo.group.id.substring(this.getId().length + 7, mTargetInfo.group.id.length - 8);

		// Existing card reorderred
		let sOldGroupId = oCard.getGroupId();

		if (sGroupId !== sOldGroupId) {
			// Drag between groups.

			oCard.setGroupId(sGroupId);
			this._mGroups[sGroupId].content.push(oCard); // Wrong order. Does that matter?

			// REmove card from old group
			let iOldPos = this._mGroups[sOldGroupId].content.indexOf(oCard);
			this._mGroups[sOldGroupId].content.splice(iOldPos, 1);
		}


		if (mTargetInfo.group.children.length !== this._mGroups[sGroupId].content.length) {
			Log.error("[CardLayout] Inconsistent state: Group DOM does not match group content in aggregation");
		}
		for (let i = 0; i < mTargetInfo.group.children.length; ++i) {
			oCard = this._mCards[mTargetInfo.group.children[i].id];
			oCard.setPriority(i);
		}
	};

	CardLayout.prototype.onDrop = function(oEvent) {
		if (oEvent.target.classList.contains("misCardTrash")) {
			// Delete operation
			this._onDropTrash();
		} else if (this._mCards[this._oDraggedCard.id]) {
			this._onDropReorder(oEvent);
		} else {
			// New card from the library
			this._onDropNew(oEvent);
		}


		this._oDragInfo = null;
		this._oDraggedCard = null;
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	/**
	 * Update dom only once even if it is requested several times
	 */
	CardLayout.prototype._updateDom = function() {
		clearTimeout(this._iUpdateDomTimeout);
		this._iUpdateDomTimeout = setTimeout(this._updateDomNow.bind(this), 0);
	};

	/**
	 * Updates the DOM according to the data set on the card
	 */
	CardLayout.prototype._updateDomNow = function() {
		let oDom = this.getDomRef();
		if (!oDom) {
			// Wait for next re-rendering to finish.
			return;
		}

		// Order Content by priority set on the card
		let aSortedContent = this.getContent().sort(function(oItem1, oItem2) {
			return oItem1.getPriority() - oItem2.getPriority();
		});

		// Create or Update Group DOM and remove its content
		let aAllGroupsSorted = [this._oDefaultGroup].concat(this.getGroups()).sort(function(oGroup1, oGroup2) {
			return oGroup1.getPriority() - oGroup2.getPriority();
		});
		aAllGroupsSorted.forEach(function(oGroup) {
			let sGroupId = oGroup.getGroupId();

			if (!this._mGroups[sGroupId]) {
				this._mGroups[sGroupId] = {
					dom: null,
					content: []
				};
			}

			let sGroupTitle = oGroup.getTitle();
			let sGroupDomId = this.getId() + "-group-" + oGroup.getGroupId();
			if (!this._mGroups[sGroupId].dom) {
				this._mGroups[sGroupId].dom = Utils.createElement("div", {
					id: sGroupDomId,
					classList: ["misCardGroup"],
					span: {
						id: sGroupDomId + "-title",
						classList: ["misCardGroupTitle"],
						title: sGroupTitle,
						textContent: sGroupTitle
					},
					div: {
						id: sGroupDomId + "-content",
						classList: ["misCardGroupContent"]
					}
				});
			} else {
				// Update DOM
				let oTitle = this._mGroups[sGroupId].dom.querySelector(".misCardGroupTitle");
				oTitle.setAttribute("title", sGroupTitle);
				oTitle.textContent = sGroupTitle;
			}

			this._mGroups[sGroupId].content = [];

		}.bind(this));

		// Create array of group IDs by priority
		let aGroupsByPriority = aAllGroupsSorted.map(function(oGroup) {
			return oGroup.getGroupId();
		});

		// Sort content into group buckets
		aSortedContent.forEach(function(oItem) {
			let sGroupId = oItem.getGroupId();
			if (!this._mGroups[sGroupId]) {
				Log.error("[CardLayout] Card has non-existant (thus invisible) group \"" + sGroupId + "\"");
			} else {
				this._mGroups[sGroupId].content.push(oItem);
			}
		}.bind(this));

		// Create content DOM
		// Place content DOM in groups
		let oRenderManager = sap.ui.getCore().getRenderManager();
		let oPreserveArea = sap.ui.core.RenderManager.getPreserveAreaRef();
		Object.keys(this._mGroups).forEach(function(sGroupId) {
			let oGroupContentDom = this._mGroups[sGroupId].dom.querySelector(".misCardGroupContent");
			Utils.clearDom(oGroupContentDom);
			this._mGroups[sGroupId].content.forEach(function(oCard) {
				let sCardId = oCard.getId();
				if (!this._mCardDom[sCardId]) {
					// Hack: For controls onAfterRendering is called, they expect their DOM to be in the document,
					// so we have to put it into a hidden area.
					oRenderManager.render(oCard, oPreserveArea);
					this._mCardDom[sCardId] = oPreserveArea.querySelector("#" + sCardId);
				}
				oGroupContentDom.appendChild(this._mCardDom[sCardId]);
			}.bind(this));
		}.bind(this));


		Utils.clearDom(oDom);

		let bEditMode = this.getMode() === library.constants.Mode.Edit;
		oDom.appendChild(this._oControls);
		if (bEditMode) {
			oDom.appendChild(this._oCardTrash);
			oDom.appendChild(this._getCardLibraryDom());
		}
		oDom.appendChild(this._oGroupsContainer);


		// Place groups in Layout DOM
		aGroupsByPriority.forEach(function(sGroupId) {
			// Show all groups in edit mode, only those with content otherwise
			if (this._mGroups[sGroupId].content.length === 0) {
				this._mGroups[sGroupId].dom.classList.add("misCardLayoutGroupEmpty");
			} else {
				this._mGroups[sGroupId].dom.classList.remove("misCardLayoutGroupEmpty");
			}
			this._oGroupsContainer.appendChild(this._mGroups[sGroupId].dom);
		}.bind(this));

		this._switchMode();
	};


	CardLayout.prototype._refreshContent = function() {
		this._updateDom();
	};

	CardLayout.prototype._refreshGroups = function() {
		let aGroups = [this._oDefaultGroup].concat(this.getGroups());

		this._aGroupsByPrio = aGroups.sort(function(oGroup1, oGroup2) {
			return oGroup1.getPriority() < oGroup2.getPriority();
		});

		let mGroupsByID = {};
		aGroups.forEach(function(oGroup) {
			mGroupsByID[oGroup.getGroupId()] = oGroup;
		});
		this._mGroupsByID = mGroupsByID;

		this._updateDom();
	};


	CardLayout.prototype._getCardLibraryDom = function() {
		if (!this._oCardLibrary) {

			this._oCardLibrary = Utils.createElement("div", {
				classList: ["misCardLibrary"],
				style: {
					right: "-330px"
				},
				div: library.constants.LibraryCards.map(function(mCard) {
					if (!mCard.title) {
						mCard.title = mCard.control.substr(mCard.control.lastIndexOf(".") + 1);
					}

					return Utils.createElement("div", {
						draggable: "true",
						classList: ["misCardLibraryEntry"],
						div: [{
							classList: ["misCardLibraryEntryName"],
							textContent: mCard.title
						}, {
							classList: ["misCardLibraryEntryDescription"],
							style: {
								"background-image": mCard.image ?
									"url(\"" + sap.ui.resource("mis.common.controls.cards",
										mCard.image) + "\")" : "none"
							},
							textContent: mCard.description ? mCard.description : ""
						}],
						dataset: mCard
					});
				})
			});


		}
		return this._oCardLibrary;

	};

	CardLayout.prototype._switchMode = function() {
		let bEditMode = this.getMode() === library.constants.Mode.Edit;
		let oDom = this.getDomRef();

		if (!oDom) {
			return;
		}

		let oSwitchButton = this._oControls.querySelector(".misBtnSwitchMode");
		oSwitchButton.textContent = bEditMode ? "\ue09a" : "\ue038";
		oSwitchButton.setAttribute("title", bEditMode ? "Save" : "Switch to edit mode");
		oSwitchButton.style["background-color"] = "rgba(255, 169, 169, 0.8)";

		this._oControls.querySelector(".misBtnAddGroup").style.display = bEditMode ? "" : "none";


		if (bEditMode) {
			let oLibraryDom = this._getCardLibraryDom();
			oDom.insertBefore(oLibraryDom, this._oControls.nextSibling);
			oDom.insertBefore(this._oCardTrash, oLibraryDom);
			// Enable transition
			/* eslint-disable sap-timeout-usage */
			// Timeout of 0 does not work for rendering, 100 catches most cases without being noticeable for the user
			setTimeout(function() {
				oLibraryDom.style.right = "0";
			}, 100);
			/* eslint-enable sap-timeout-usage */


			oDom.classList.add("misEditMode");

			oDom.addEventListener("touchstart", this._mDragListeners.touchstart);
			oDom.addEventListener("touchmove", this._mDragListeners.touchmove);
			oDom.addEventListener("touchend", this._mDragListeners.touchend);

			oDom.addEventListener("dragstart", this._mDragListeners.start);
			oDom.addEventListener("dragenter", this._mDragListeners.enter);
			oDom.addEventListener("dragover", this._mDragListeners.over);
			oDom.addEventListener("dragend", this._mDragListeners.end);
			oDom.addEventListener("drop", this._mDragListeners.drop);

		} else {
			let oLibraryDom = this._getCardLibraryDom();
			oLibraryDom.style.right = "-330px";

			// Enable transition:
			// let fnRemoveLibrary = function() {
			// 	oLibraryDom.removeEventListener("transitionend", fnRemoveLibrary);
			// 	if (oLibraryDom.parentNode) {
			// 		oLibraryDom.parentNode.removeChild(oLibraryDom);
			// 	}
			//
			// };
			// oLibraryDom.addEventListener("transitionend", fnRemoveLibrary);
			if (this._oCardTrash.parentNode) {
				this._oCardTrash.parentNode.removeChild(this._oCardTrash);
			}


			oDom.classList.remove("misEditMode");

			oDom.removeEventListener("touchstart", this._mDragListeners.touchstart);
			oDom.removeEventListener("touchmove", this._mDragListeners.touchmove);
			oDom.removeEventListener("touchend", this._mDragListeners.touchend);

			oDom.removeEventListener("dragstart", this._mDragListeners.start);
			oDom.removeEventListener("dragenter", this._mDragListeners.enter);
			oDom.removeEventListener("dragover", this._mDragListeners.over);
			oDom.removeEventListener("dragend", this._mDragListeners.end);
			oDom.removeEventListener("drop", this._mDragListeners.drop);
		}

		this.getContent().forEach(function(oCard) {
			oCard.setMode(bEditMode ? library.constants.Mode.Edit : library.constants.Mode.Display);
		});

		if (!bEditMode) {
			this.fireEvent("configurationChange", {
				reason: library.constants.ChangeReasons.Edit
			});
		}
	};


	return CardLayout;

});