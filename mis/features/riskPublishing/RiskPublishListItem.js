sap.ui.define([
	"sap/m/ColumnListItem",
	"sap/m/ColumnListItemRenderer",
	"sap/m/ListItemBaseRenderer",
	"sap/m/Toolbar",
	"sap/m/Panel",
	"sap/m/CheckBox",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/message/Message",
	"mis/common/controls/utils/RequestUtil",
	"mis/common/textObject/formatter"
], function(ColumnListItem, ColumnListItemRenderer, ListItemBaseRenderer, Toolbar, Panel, CheckBox, JSONModel, Message, RequestUtil,
	formatter) {
	"use strict";

	// Preload Fragment content
	RequestUtil.preloadFragment("mis.features.riskPublishing.RiskPublishItemCells");
	RequestUtil.preloadFragment("mis.features.riskPublishing.RiskPublishItemActionCells");


	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const RiskPublishListItem = ColumnListItem.extend("mis.features.riskPublishing.RiskPublishListItem", {
		metadata: {
			properties: {
				enabled: {
					type: "boolean",
					defaultValue: false
				},
				selected: {
					type: "boolean",
					defaultValue: false
				},
				expandable: {
					type: "boolean",
					defaultValue: false
				},
				expanded: {
					type: "boolean",
					defaultValue: false
				},
				collapsedHeight: {
					type: "string",
					defaultValue: "2rem"
				}
			},
			aggregations: {
				actions: {
					type: "sap.ui.core.Control",
					multiple: "true"
				}
			},
			events: {
				selectionChange: {} // Fired when row is selected or deselected
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				this.renderLine(oRm, oControl.getCells(), "misRiskPublishRisk");

				if (oControl.getExpandable() && oControl.getEnabled()) {
					const aActions = oControl.getActions();
					aActions.forEach(function(oAction) {
						this.renderLine(oRm, oAction.getCells(), "misRiskPublishAction");
					}.bind(this));
				}
			},

			renderLine: function(oRm, aCells, sClass) {
				oRm.write("<tr tabindex='0' ");
				oRm.addClass(sClass);
				oRm.writeClasses();
				oRm.write(">");

				oRm.write("<td></td>"); // Highlight cell
				aCells.forEach(function(oCell) {
					oRm.write("<td>");
					oRm.renderControl(oCell);
					oRm.write("</td>");
				});

				oRm.write("</tr>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RiskPublishListItem.prototype.init = function() {
		ColumnListItem.prototype.init.apply(this, arguments);

		this._formatter = formatter;

		// Model to bind the inner control to the edit mode
		this._oStatusModel = new JSONModel({
			"bSelected": false,
			"bEnabled": false,
			"bExpanded": false,
			"bExpandable": false
		});
		this.setModel(this._oStatusModel, "status");
	};

	RiskPublishListItem.prototype.clone = function() {
		const oClone = ColumnListItem.prototype.clone.apply(this, arguments);
		oClone._oStatusModel = new JSONModel(Object.assign({}, this._oStatusModel.getData()));
		oClone.setModel(oClone._oStatusModel, "status");

		oClone.removeAllCells();
		RequestUtil.loadXMLFragment(
			"mis.features.riskPublishing.RiskPublishItemCells", oClone, oClone.getId()
		).then(function(aCells) {
			aCells.forEach(oClone.addCell.bind(oClone));
		});

		// Resolve original binding promise after fragment has been loaded with the correct controller-instance
		oClone._pAtionTemplateLoaded = RequestUtil.loadXMLFragment(
			"mis.features.riskPublishing.RiskPublishItemActionCells", oClone, oClone.getId()
		).then(function(aCells) {
			return new ColumnListItem({
				cells: aCells
			});
		});

		if (this._mActionBindingInfo) {
			// Rebind actions if they have been bound on the template
			oClone._bindActions("actions", this._mActionBindingInfo);
		}

		return oClone;
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	RiskPublishListItem.prototype.setEnabled = function(bEnabled) {
		this._oStatusModel.setProperty("/bEnabled", bEnabled);
		return this.setProperty("enabled", bEnabled);
	};


	RiskPublishListItem.prototype.getSelected = function() {
		// The ListItemBase overwrites getSelected... lets change it back
		return this.getProperty("selected");
	};

	RiskPublishListItem.prototype.setSelected = function(bSelected) {
		if (this.getProperty("selected") === !!bSelected) {
			return this;
		}

		if (bSelected) {
			// Expand item and select actions to be included if risk is not already published
			this.setExpanded(true);

			const bRiskPublished = this.getBindingContext().getProperty("Published");
			if (!bRiskPublished) {
				this._selectActions(true);
			}
		} else {
			// Deselect actions that have not been published
			this._selectActions(false);
		}

		this._oStatusModel.setProperty("/bSelected", bSelected);
		this.getCells()[1].setSelected(bSelected);

		this.fireEvent("selectionChange", {
			selected: bSelected
		});
		return this.setProperty("selected", bSelected, true);
	};

	RiskPublishListItem.prototype.setExpandable = function(bExpandable) {
		this._oStatusModel.setProperty("/bExpandable", bExpandable);
		return this.setProperty("expandable", bExpandable);
	};

	RiskPublishListItem.prototype.setExpanded = function(bExpanded) {
		this._oStatusModel.setProperty("/bExpanded", bExpanded);
		return this.setProperty("expanded", bExpanded, true);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	RiskPublishListItem.prototype._bindActions = function(sAggregation, mOptions) {
		if (!this._pAtionTemplateLoaded) {
			// This is not a cloned template, bind after cloning.
			this._mActionBindingInfo = mOptions;
			return this;
		}
		delete this._mActionBindingInfo;

		this._pAtionTemplateLoaded.then(function(oActionTemplate) {
			ColumnListItem.prototype.bindAggregation.apply(this, [
				sAggregation,
				Object.assign({}, mOptions, {
					template: oActionTemplate
				})
			]);
		}.bind(this));

		return this;
	};

	RiskPublishListItem.prototype.bindAggregation = function(sAggregation) {
		if (sAggregation === "actions") {
			this._bindActions.apply(this, arguments);
			return this;
		} else {
			return ColumnListItem.prototype.bindAggregation.apply(this, arguments);
		}
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	RiskPublishListItem.prototype.onPressExpand = function() {
		this.setExpanded(!this.getExpanded());
	};

	RiskPublishListItem.prototype.onSelectRisk = function(oEvent) {
		this.setSelected(oEvent.getParameter("selected"));
	};

	RiskPublishListItem.prototype.onPressDelete = function(oEvent) {
		const oContext = oEvent.getSource().getBindingContext();
		oContext.getModel().remove(oContext.getPath());
		oContext.getModel().setRefreshAfterChange(true);
		this.getBinding("actions").refresh(true);
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	RiskPublishListItem.prototype._selectActions = function(bInclude) {
		this.getActions().forEach(function(oActionListItem) {
			const oSwitch = oActionListItem.getCells()[4];
			const oContext = oActionListItem.getBindingContext();

			if (bInclude) {
				// Include all Actions that are not classified
				/* eslint-disable eqeqeq */
				const bDisabled = oContext.getProperty("SecurityClassificationid") == "3";
				/* eslint-enable eqeqeq */
				if (!bDisabled) {
					oSwitch.setState(bInclude);
				}
			} else {
				// Exclude all Actions that have not already been included/ppublished
				oSwitch.setState(oContext.getProperty("Published"));
			}


		});
	};


	////////////////////////////////////////////////// Formatters //////////////////////////////////////////////////

	RiskPublishListItem.prototype._formatterExpandIcon = function(bEnabled, bExpandable, bExpanded) {
		return bExpanded ? "sap-icon://navigation-down-arrow" :
			"sap-icon://navigation-right-arrow"; // sap-icon://slim-arrow-right
	};


	return RiskPublishListItem;

});