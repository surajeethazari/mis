sap.ui.define([
	"./library", "./utils/Utils", "./dialogs/CardConfigurationDialog", "sap/ui/core/Control", "sap/base/Log", "sap/ui/core/Element",
	"sap/ui/base/Event", "mis/common/constants/constants"
], function(
	library, Utils, CardConfigurationDialog, Control, Log, Element, Event, constants
) {
	"use strict";

	let mDefaultCardOptions = {
		/*
		optionName: {
			title: "Label", // string - Label in the options configuration
			values: [ 1 2 3] // any[] - Possible values. Free input if null
			valueHelp: "IV" // string - ONly relevant if values is null. The type of value help that is shown - TODO: NOT YET IMPLEMENTE
			contextProperty: [ "PeriodID" ], // null or string[] - Whether the value can be filled from the context configuration value and from what property - TODO: NOT YET IMPLEMENTE
			fromContext: false // null or string - Whether the property is filled from the context configuration - TODO: NOT YET IMPLEMENTE
		}
		*/
		"width/height": {
			title: "Size",
			values: ["1/1", "2/1", "2/2", "2/3"]
		},
		groupId: {
			title: "Group",
			values: null
		},
		priority: {
			title: "Position",
			values: null
		}
	};


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.Card
	 */
	let Card = Control.extend("mis.common.controls.cards.Card", {

		metadata: {
			properties: {
				mode: {
					type: "mis.common.controls.cards.constants.Mode",
					defaultValue: library.constants.Mode.Display
				},
				height: {
					type: "int",
					defaultValue: 1
				},
				width: {
					type: "int",
					defaultValue: 1
				},
				groupId: {
					type: "string",
					defaultValue: ""
				},
				priority: {
					type: "int",
					defaultValue: 0
				}
			},
			aggregations: {
				content: {
					type: "sap.ui.core.Control",
					multiple: true
				}
			},
			events: {
				configurationChange: {}
			},
			defaultAggregation: "content"
		}

	});

	/////////////////////////////////////////////////// Card API ///////////////////////////////////////////////////

	/**
	 * Adds a configurable option to the card. To be used by card implementations.
	 *
	 * !!! The names of the options MUST correspond with the cards properties so the option values can be given to the
	 * !!! card as constructor argument and the setter/getter-methods can be used.
	 *
	 * @param {string} sName The name of the option (must be a property of the control)
	 * @param {map} mOptionData Data for this potion
	 * @param {null|any[]} mOptionData.values Possible Values for the option. This will be used to provide value help
	 * @param {string} mOptionData.title Title to display as label for this option
	 * @param {null|string[]} mOptionData.contextProperty Whether the value can be filled from the context configuration value and from what property
	 * @param {string} mOptionData.fromContext Whether the property is filled from the context configuration
	 * @protected
	 * @function
	 * @name mis.common.controls.cards.Card#addCardOption
	 */
	Card.prototype.addCardOption = function(sName, mOptionData) {
		let sType, vDefault;

		let mAllProperties = this.getMetadata().getAllProperties();
		if (!mAllProperties[sName]) {
			// Sepcial case, multiple properties configured together (like "width/height")
			let aPropertyNames = sName.split("/");
			let aProperties = aPropertyNames.map(function(sProp) {
				return mAllProperties[sProp];
			});

			if (aProperties.every(function(mProp) {
					return mProp;
				})) {
				sType = aProperties.map(function(mProp) {
					return mProp.type;
				}).join("/");
				vDefault = aProperties.map(function(mProp) {
					return mProp.defaultValue;
				}).join("/");
			} else {
				Log.error("[Card] Card does not have property for option(s) \"" + aProperties.join("\", \"") + "\"");
			}

		} else {
			sType = mAllProperties[sName].type;
			vDefault = mAllProperties[sName].defaultValue;
		}

		this._mCardOptions[sName] = {
			"type": sType,
			"title": mOptionData.title || sName,
			"values": mOptionData.values || null,
			"default": vDefault, // Maybe we don't need this, since we can just use the card value?
			"contextProperty": mOptionData.contextProperty,
			"fromContext": mOptionData.fromContext
		};
	};


	/**
	 * Returns a map of configuration options for this tile.
	 *
	 * These options are merely hints for the configuration UI how to fill properties on the UI5-control/object
	 *
	 * Configuration options have the following format:

	{
		option1: {
			type: "enum", // TODO: Move available types to enum
			values: ["val1", "val2", "val3"], // TODO: Move values to enum
		},
		option2: {
			type: "string", // TODO: Move available types to enum
			default: "",
		}
	}

	 *
	 * @returns {map} The map containing all available options for this card
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getCardOptions
	 */
	Card.prototype.getCardOptions = function() {
		return this._mCardOptions;
	};

	/**
	 * Returns the values that correspond to the options returned by getCardOptions
	 *
	 * @returns {map} Map of options with their current value
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getCardValues
	 */
	Card.prototype.getCardValues = function() {
		let mValues = {};

		let mPropertyMetadata = this.getMetadata().getAllProperties();
		let mCardOptions = this.getCardOptions();
		Object.keys(mCardOptions).forEach(function(sOption) {
			if (sOption.indexOf("/") > -1) {
				mValues[sOption] = sOption.split("/").map(function(sProp, i) {
					return this[mPropertyMetadata[sProp]._sGetter]();
				}.bind(this)).join("/");
			} else {
				mValues[sOption] = this[mPropertyMetadata[sOption]._sGetter]();
			}
		}.bind(this));

		return mValues;
	};



	/**
	 * Is called asynchronously whenever the values for the card configuration have changed
	 * 
	 * @param {Event} oEvent - The event providing the reason for the configuration change
	 * @name mis.common.controls.cards.Card#onConfigurationChange
	 * @function
	 */
	Card.prototype.onConfigurationChange = function(oEvent) {
		// Event handler called when values of the configuration have changed.
		// Will not be called synchronously for every change.
	};


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Card.prototype.init = function() {
		this.setBusyIndicatorDelay(0);
		this._bParentProvidesConfiguration = false;

		this._mConfiguration = false;

		this._mCardOptions = {};
		this._fillDefaultCardOptions();

		this._fnBoundTriggerConfigurationChange = this.triggerConfigurationChange.bind(this);

		// Using delegate so onAfterRendering can be overwritten without problems
		this.addDelegate({
			onAfterRendering: this._updateModeDom
		}, false, this);
		// this.addDelegate({
		// 	onclick: this._onclick
		// }, true, this);
	};


	Card.prototype.exit = function() {
		clearTimeout(this._iConfigurationChangedTimeout);
	};

	Card.prototype.setParent = function(oParent) {
		let oOldParent = this.getParent();
		if (oOldParent) {
			oOldParent.detachEvent("configurationChange", this._fnBoundTriggerConfigurationChange);
		}

		if (oParent && typeof oParent.providesConfiguration === "function" && oParent.providesConfiguration()) {
			oParent.attachEvent("configurationChange", this._fnBoundTriggerConfigurationChange);
			this._bParentProvidesConfiguration = true;
		} else {
			this._bParentProvidesConfiguration = false;
		}
		return Control.prototype.setParent.apply(this, arguments);
	};



	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	Card.prototype.setProperty = function(sName, vValue, bSuppressInvalidate) {
		// let aParentProperties = Object.keys(Control.getMetadata().getAllProperties());
		// // Only allow invalidation for properties set on the Control class.
		// bSuppressInvalidate = (bSuppressInvalidate === true || aParentProperties.indexOf(sName) === -1)
		bSuppressInvalidate = true;
		return Control.prototype.setProperty.apply(this, [sName, vValue, bSuppressInvalidate]);
	};

	Card.prototype.setMode = function(sMode) {
		this.setProperty("mode", sMode, true);
		this._updateModeDom();
		return this;
	};

	Card.prototype.setWidth = function(iWidth) {
		let oDom = this.getDomRef();
		if (oDom) {
			oDom.classList.remove("misCardW" + this.getWidth());
			this.setProperty("width", iWidth, true);
			let mStyles = this.calculateStyles();
			mStyles.classes.forEach(oDom.classList.add.bind(oDom.classList));
			for (let sStyle in mStyles.styles) {
				if (mStyles.styles.hasOwnProperty(sStyle)) {
					oDom.style[sStyle] = mStyles.styles[sStyle];
				}
			}
		} else {
			this.setProperty("width", iWidth, true);
		}

		return this;
	};

	Card.prototype.setHeight = function(iHeight) {
		let oDom = this.getDomRef();
		if (oDom) {
			oDom.classList.remove("misCardH" + this.getHeight());
			this.setProperty("height", iHeight, true);
			let mStyles = this.calculateStyles();
			mStyles.classes.forEach(oDom.classList.add.bind(oDom.classList));
			for (let sStyle in mStyles.styles) {
				if (mStyles.styles.hasOwnProperty(sStyle)) {
					oDom.style[sStyle] = mStyles.styles[sStyle];
				}
			}
		} else {
			this.setProperty("height", iHeight, true);
		}

		return this;
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getRouter
	 * @returns {object} a reference to this router object
	 */
	Card.prototype.getRouter = function() {
		return this._oRouter;
	};
	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#setRouter
	 * @param {object} oRouter the router to be set
	 */
	Card.prototype.setRouter = function(oRouter) {
		this._oRouter = oRouter;
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#showConfiguration
	 */
	Card.prototype.showConfiguration = function() {
		CardConfigurationDialog.showFor(this, this.getParent());
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#getConfiguration
	 * @returns {map} a map containing the configuration
	 */
	Card.prototype.getConfiguration = function() {
		let mConfiguration = false;
		let oParent = this.getParent();
		if (this._bParentProvidesConfiguration && oParent) {
			let mParentConfig = oParent.getConfiguration();
			if (mParentConfig) {
				mConfiguration = Utils.extend(this._mConfiguration, mParentConfig);
			}
		} else {
			mConfiguration = this._mConfiguration;
		}
		return mConfiguration;
	};

	Card.prototype.calculateStyles = function() {
		let iHeight = this.getHeight();
		let iWidth = this.getWidth();
		return {
			classes: ["misCardH" + iHeight, "misCardW" + iWidth],
			styles: {
				"grid-row": "auto / span " + iHeight,
				"grid-column": "auto / span " + iWidth,
				height: Math.round(iHeight * library.constants.CardBaseSize + ((iHeight > 1) ? (iHeight - 1) * library.constants
						.CardMargin : 0)) +
					"px",
				width: Math.round(iWidth * library.constants.CardBaseSize + ((iWidth > 1) ? (iWidth - 1) * library.constants
					.CardMargin : 0)) + "px"
			}
		};
	};

	/**
	 * @public
	 * @function
	 * @name mis.common.controls.cards.Card#triggerConfigurationChange
	 * @param {variant} vEventOrReason the triggering event or reason
	 */
	Card.prototype.triggerConfigurationChange = function(vEventOrReason) {
		clearTimeout(this._iConfigurationChangedTimeout);

		if (typeof vEventOrReason === "string") {
			// Reason given instead of propagated event object
			vEventOrReason = new Event(jQuery.sap.uid(), this, {
				reason: vEventOrReason
			});
		}

		/* eslint-disable sap-timeout-usage */
		this._iConfigurationChangedTimeout = setTimeout(this.onConfigurationChange.bind(this, vEventOrReason), library.constants
			.ConfigurationUpdateDelay);
		/* eslint-enable sap-timeout-usage */
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////



	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	Card.prototype._onclick = function(oEvent) {
		oEvent.preventDefault();
		oEvent.stopPropagation();
		oEvent.stopImmediatePropagation();

		if (oEvent.target.classList.contains("misCardButtonEdit")) {
			this.showConfiguration();
		} else if (oEvent.target.classList.contains("misCardButtonDelete")) {
			this.getParent().removeCard(this);
		} else if (this.getMode() === library.constants.Mode.Display) {
			// TODO: Implement navigation/click behavior in Edit mode
		}
	};

	Card.prototype._fillDefaultCardOptions = function() {
		for (let sName in mDefaultCardOptions) {
			if (mDefaultCardOptions.hasOwnProperty(sName)) {
				this.addCardOption(sName, mDefaultCardOptions[sName]);
			}
		}
	};


	Card.prototype._updateModeDom = function() {
		let oDom = this.getDomRef();
		if (!oDom) {
			return;
		}
		let bEditMode = this.getMode() === library.constants.Mode.Edit;

		let oControls = oDom.querySelector(".misCardControls");
		let oEditButton = oDom.querySelector(".misCardButtonEdit");
		let oDeleteButton = oDom.querySelector(".misCardButtonDelete");


		if (bEditMode) {
			oDom.classList.add("misCardEditMode");

			if (!oControls) {
				oControls = Utils.createElement("div", {
					classList: ["misCardControls"]
				});
			}
			if (!oEditButton) {
				oEditButton = Utils.createElement("div", {
					classList: ["misCardButton", "misCardButtonEdit"],
					textContent: "\uE038",
					click: this._onclick.bind(this)
				});
			}

			if (!oDeleteButton) {
				oDeleteButton = Utils.createElement("div", {
					classList: ["misCardButton", "misCardButtonDelete"],
					textContent: "\ue03d",
					click: this._onclick.bind(this)
				});
			}

			oControls.appendChild(oEditButton);
			oControls.appendChild(oDeleteButton);
			oDom.appendChild(oControls);

		} else {
			oDom.classList.remove("misCardEditMode");

			if (oControls) {
				oDom.removeChild(oControls);
			}
			if (oEditButton) {
				oControls.removeChild(oEditButton);
			}
			if (oEditButton) {
				oControls.removeChild(oDeleteButton);
			}
		}

		oDom.setAttribute("draggable", bEditMode ? "true" : "false");
	};



	return Card;

});