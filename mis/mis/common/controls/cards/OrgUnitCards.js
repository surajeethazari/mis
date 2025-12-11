sap.ui.define([
	"./library", "./utils/Utils", "./CardLayout", "./utils/ConfigurationStore", "./CardGroup",
	"sap/ui/core/message/Message", "sap/ui/core/MessageType", "mis/common/constants/constants", "sap/base/Log"
], function(
	library, Utils, CardLayout, ConfigurationStore, CardGroup, Message, MessageType, constants, Log
) {
	"use strict";

	// Available groups:
	//  - mConfig.groups
	// Cards in the Layout:
	//  - mConfig.cards
	// Layout wide config values:
	//  - mConfig.config
	let mDefaultConfig = {
		groups: [
			/*{
						groupId: "",
						title: "",
						priority: 0
					}*/
		],
		cards: [{
			type: "RiskMapCard"
		}, {
			type: "RiskSSUCard"
		}, {
			type: "RiskIssueRadarCard"
		}, {
			type: "ActionRingChartCard"
		}],
		config: {}
	};


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	/**
	 * @class
	 * @extends mis.common.controls.cards.CardLayout
	 * @name mis.common.controls.cards.OrgUnitCards
	 */
	let OrgUnitCards = CardLayout.extend("mis.common.controls.cards.OrgUnitCards", {

		metadata: {
			properties: {
				solution: {
					type: "string",
					defaultValue: ""
				},
				period: {
					type: "string",
					defaultValue: ""
				},
				orgUnit: {
					type: "string",
					defaultValue: ""
				}
			},
			aggregations: {
				_configurationStore: {
					type: "mis.common.controls.cards.utils.ConfigurationStore",
					multiple: false,
					visibility: "hidden"
				}
			},
			events: {
				configurationChange: {}
			}
		},

		renderer: "mis.common.controls.cards.CardLayoutRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	OrgUnitCards.prototype.init = function() {
		this._oConfig = new ConfigurationStore();
		this._fnBoundFireConfigurationChange = this.fireConfigurationChange.bind(this);
		this._mConfiguration = false;
		this._bParentProvidesConfiguration = false;

		this.attachEvent("modelContextChange", this._onContextChange, this);

		CardLayout.prototype.init.apply(this, arguments);

		this.setAggregation("_configurationStore", this._oConfig, true);

		this.attachEvent("configurationChange", function(oEvent) {
			let sReason = oEvent.getParameter("reason");
			if (sReason !== library.constants.ChangeReasons.Load && sReason !== library.constants.ChangeReasons
				.Context) {
				this._saveConfiguration();
			}
		}.bind(this));
	};

	OrgUnitCards.prototype.onAfterRendering = function() {
		CardLayout.prototype.onAfterRendering.apply(this, arguments);
	};

	OrgUnitCards.prototype.exit = function() {
		this.detachEvent("modelContextChange", this.onContextChange, this);
		CardLayout.prototype.exit.apply(this, arguments);
	};



	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	/**
	 * @param {string} sSolution - the MIS Solution ID
	 * @returns {mis.common.controls.cards.OrgUnitCards} this-reference for method chaining
	 * @public
	 * @name mis.common.controls.cards.OrgUnitCards#setSolution
	 */
	OrgUnitCards.prototype.setSolution = function(sSolution) {
		this.setProperty("solution", sSolution, true);
		this._loadConfiguration();
		return this;
	};

	/**
	 * @param {string} sPeriod - the MIS period ID
	 * @returns {mis.common.controls.cards.OrgUnitCards} this-reference for method chaining
	 * @public
	 * @name mis.common.controls.cards.OrgUnitCards#setPeriod
	 */
	OrgUnitCards.prototype.setPeriod = function(sPeriod) {
		this.setProperty("period", sPeriod, true);
		this._loadConfiguration();
		return this;
	};

	/**
	 * @param {string} sOrgUnit - The org unit (ID)
	 * @returns {mis.common.controls.cards.OrgUnitCards} this-reference for method chaining
	 * @public
	 * @name mis.common.controls.cards.OrgUnitCards#setOrgUnit
	 */
	OrgUnitCards.prototype.setOrgUnit = function(sOrgUnit) {
		this.setProperty("orgUnit", sOrgUnit, true);
		this._loadConfiguration();
		return this;
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	/////////////////////////////////////// ConfigurationProvider "Interface" //////////////////////////////////////

	/**
	 * @returns {bool} whether this class provides configuration to its children
	 * @public
	 * @name mis.common.controls.cards.OrgUnitCards#providesConfiguration
	 */
	OrgUnitCards.prototype.providesConfiguration = function() {
		return true;
	};

	/**
	 * @returns {map} the configuration map
	 * @public
	 * @name mis.common.controls.cards.OrgUnitCards#getConfiguration
	 */
	OrgUnitCards.prototype.getConfiguration = function() {
		let mConfiguration = false;
		if (this._bParentProvidesConfiguration) {
			let mParentConfig = this.getParent().getConfiguration();
			if (mParentConfig) {
				mConfiguration = Utils.extend(this._mConfiguration, mParentConfig);
			}
		} else {
			mConfiguration = this._mConfiguration;
		}
		return mConfiguration;
	};

	OrgUnitCards.prototype.setParent = function(oParent) {
		let oOldParent = this.getParent();
		if (oOldParent) {
			oOldParent.detachEvent("configurationChange", this._fnBoundFireConfigurationChange);
		}

		if (oParent && typeof oParent.providesConfiguration === "function" && oParent.providesConfiguration()) {
			oParent.attachEvent("configurationChange", this._fnBoundFireConfigurationChange);
			this._bParentProvidesConfiguration = true;
		} else {
			this._bParentProvidesConfiguration = false;
		}
		return CardLayout.prototype.setParent.apply(this, arguments);
	};

	OrgUnitCards.prototype._onContextChange = function() {
		let oModel = this.getModel();
		if (oModel) {
			let oContext = this.getBindingContext();
			if (oContext) {

				let fnCheckDataAvailable = function() {
					let mData = oContext.getObject();
					if (!mData || !mData.OrgID) {
						oModel.attachEvent("change", fnCheckDataAvailable);
					} else {
						let mConfiguration = {};

						oModel.detachEvent("change", fnCheckDataAvailable);
						switch (mData.__metadata.type) {
							case "/NEWMIS/MAIN_SRV.PR":
								mConfiguration.MISSolutionID = constants.MIS_SOLUTIONS.PR;
								break;

							case "/NEWMIS/MAIN_SRV.WR":
								mConfiguration.MISSolutionID = constants.MIS_SOLUTIONS.WR;
								break;

							default:
							case "/NEWMIS/MAIN_SRV.A2A":
								mConfiguration.MISSolutionID = constants.MIS_SOLUTIONS.A2A;
								break;
						}

						mConfiguration.OrgID = mData.OrgID;
						mConfiguration.PeriodID = mData.PeriodID;

						if (JSON.stringify(mConfiguration) !== JSON.stringify(this._mConfiguration)) {
							this._mConfiguration = mConfiguration;
							// Call overwritte method for updates
							this._fireConfigurationChange(library.constants.ChangeReasons.Context);
						}
					}
				}.bind(this);

				fnCheckDataAvailable();
			}
		}
	};


	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	///////////////////////////////////////////// Overwritten Functions ////////////////////////////////////////////

	/**
	 * Update dom only after the configuration is available
	 */
	OrgUnitCards.prototype._updateDom = function() {
		this._oConfig.whenLoaded().then(CardLayout.prototype._updateDom.bind(this));
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	OrgUnitCards.prototype._fireConfigurationChange = function(vReason) {
		if (typeof vReason !== "string" && vReason.getParatemers) {
			// Called as event handler from parent ConfigurationProvider
			vReason = vReason.getReason();
		}

		clearTimeout(this._iConfigurationChangedTimeout);
		this._iConfigurationChangedTimeout = setTimeout(this.fireEvent.bind(this, "configurationChange", {
			reason: vReason,
			configuration: this.getConfiguration()
		}), 0);
	};

	OrgUnitCards.prototype._getStorageId = function() {
		let sSolution = this.getSolution();
		let sPeriod = this.getPeriod();
		let sOrgUnit = this.getOrgUnit();
		if (sSolution && sPeriod && sOrgUnit) {
			return ["cardoverview", sSolution, sPeriod, sOrgUnit].join("|");
		} else {
			return false;
		}
	};


	OrgUnitCards.prototype._loadConfiguration = function() {
		let sStorageId = this._getStorageId();
		if (sStorageId) {
			this._oConfig.load(sStorageId).then(this._fillFromConfig.bind(this)).then(function() {
				this.fireEvent("configurationChange", {
					reason: library.constants.ChangeReasons.Load
				});
			}.bind(this));
		}
	};

	OrgUnitCards.prototype._saveConfiguration = function() {
		let sStorageId = this._getStorageId();
		let mLayoutConfiguration = this._createLayoutConfiguration();
		if (sStorageId && mLayoutConfiguration) {
			this._oConfig.save(sStorageId, mLayoutConfiguration);
		}
	};


	OrgUnitCards.prototype._createLayoutConfiguration = function() {
		let mConfiguration = this.getConfiguration();
		if (!mConfiguration) {
			return false;
		}

		try {
			let aGroups = this.getGroups().map(function(oGroup) {
				return {
					groupId: oGroup.getGroupId(),
					title: oGroup.getTitle(),
					priority: oGroup.getPriority()
				};
			});

			let aCards = this.getContent().map(function(oCard) {
				let sCardType = oCard.getMetadata().getName();
				if (sCardType.indexOf("mis.common.controls.cards.lib.") !== 0) {
					sCardType = "InvalidCard";
				} else {
					sCardType = sCardType.substring(30);
				}

				return {
					type: sCardType,
					options: oCard.getCardValues()
				};
			});

			return {
				groups: aGroups,
				cards: aCards,
				config: mConfiguration
			};
		} catch (ex) {
			let oNewMessage = new Message({
				message: "Could not determine card option values: \"" + ex.message + "\"",
				description: ex.message,
				type: MessageType.Error,
				technical: false,
				persistent: false,
				code: "/NEWMIS/CLIENT/009",
				processor: this.getModel(),
				target: "/#INVALID"
			});
			sap.ui.getCore().getMessageManager().addMessages(oNewMessage);

			return false;
		}
	};


	OrgUnitCards.prototype._fillFromConfig = function(mConfig) {
		if (!mConfig) {
			// Nothing stored
			mConfig = mDefaultConfig;
		}

		// Groups
		if (Array.isArray(mConfig.groups)) {
			this.destroyGroups();
			mConfig.groups.forEach(function(mGroup) {
				this.addGroup(new CardGroup(mGroup));
			}.bind(this));
		}

		// Cards
		if (Array.isArray(mConfig.cards)) {
			this.destroyContent();
			mConfig.cards.forEach(function(mCard) {
				// TODO: Load dynamically
				// TODO: Allow cards from other libraries?
				let fnConstructor = jQuery.sap.getObject("mis.common.controls.cards.lib." + mCard.type);
				if (fnConstructor) {
					if (!mCard.options) {
						mCard.options = {};
					}

					let mCardProperties = fnConstructor.getMetadata().getAllProperties();
					// Replace combined properties:
					Object.keys(mCard.options).forEach(function(sProperty) {
						if (sProperty.indexOf("/") > -1) {
							let aProperties = sProperty.split("/");
							let aValues = mCard.options[sProperty].split("/");

							aProperties.forEach(function(sSubProperty, i) {
								let sType = mCardProperties[sSubProperty].type;
								let vValue = aValues[i];

								switch (sType) {
									case "string":
										vValue = String(vValue);
										break;

									case "float":
										vValue = parseFloat(vValue);
										break;

									case "int":
										vValue = parseInt(vValue, 10);
										break;

									case "boolean":
										vValue = !!vValue;
										break;

									default:
										Log.error(
											"[OrgUnitCards] Cannot convert value for property \"" +
											sSubProperty +
											"\" with type \"" + sType + "\""
										);
								}

								mCard.options[sSubProperty] = vValue;
							});

							delete mCard.options[sProperty];
						}
					});


					/* eslint-disable new-cap */
					this.addContent(new fnConstructor(mCard.options));
					/* eslint-enable new-cap */
				} else {
					Log.error("[OrgUnitCards] Cannot instantiate configured card: " + mCard.type);
				}
			}.bind(this));
		}

		// Configuration
		this._mConfiguration = Utils.extend(this._mConfiguration, mConfig.config);
	};

	return OrgUnitCards;
});