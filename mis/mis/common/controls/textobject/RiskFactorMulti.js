sap.ui.define([
	"./library", "./ValueHelpHierarchy", "./valuehelps/ValueHelpTreeDialog", "./Field"
], function(
	library, ValueHelpHierarchy, ValueHelpTreeDialog, Field
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const RiskFactorMulti = ValueHelpHierarchy.extend("mis.common.controls.textobject.RiskFactorMulti", {
		renderer: "mis.common.controls.textobject.ValueHelpHierarchyRenderer"
	});

	async function sleep(iMilliseconds) {
		await new Promise(fnResolve => {
			/* eslint-disable sap-timeout-usage */
			setTimeout(fnResolve, iMilliseconds);
			/* eslint-enable sap-timeout-usage */
		});
	}

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	RiskFactorMulti.prototype.init = function() {
		ValueHelpHierarchy.prototype.init.apply(this, arguments);
		//this.addStyleClass("misRiskFactorMulti");

		this.setTextName("FactorType");
		this.setKeyName("FactorTypeID");
	};

	RiskFactorMulti.prototype.getSaveData = function() {
		return {

			RiskFactorTypes: this.getValue()

		};
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////
	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	///////////////////////////////////////////// Overwritten Functions ////////////////////////////////////////////


	RiskFactorMulti.prototype.onValueHelp = async function() {
		let oDialog = this.setAggregation("dialog");
		let oFilter = new sap.ui.model.Filter("CrtMode", sap.ui.model.FilterOperator.EQ, "C");
		let iHeirarchy = window.location.href.includes("newrisk") ? 0 : 2;
		if (oDialog) {
			oDialog = new ValueHelpTreeDialog();
			this.setAggregation("dialog", oDialog);
		}
		let oEdit = this.getEdit();
		let oCurrentTokens = oEdit.getTokens();
		let aRemoveTokens = [];
		for (var j in oCurrentTokens) {
			if (oCurrentTokens[j].getCustomData()[0].getProperty("value").IsObsolete) {
				aRemoveTokens.push(j);
			}
		}
		for (var i = aRemoveTokens.length - 1; i >= 0; i--) {
			oCurrentTokens.splice(aRemoveTokens[i], 1);
		}
		/*
				oDialog.attachAfterOpen(function() {
					if (oEdit.getTokens().length > 6) {
						oDialog.getButtons()[0].setEnabled(false);
					} else {
						this.getButtons()[0].setEnabled(true);
					}
				});*/

		try {
			const aEntities = await oDialog.show({
				title: "{i18n>generalRiskFactorMaxSixDialogTitle}",

				label1: "{i18n>RiskFactor}",
				text1: "{FactorType}",

				tokens: oCurrentTokens,
				keyName: "FactorTypeID",
				textName: "FactorType",
				useGroupMode: true,
				groupProperty: "FactorType",
				enableSelectAll: false,

				rowBinding: {
					path: "/RiskFactorTypeVHSet",
					filters: oFilter,
					parameters: {
						numberOfExpandedLevels: 1,
						treeAnnotationProperties: {
							hierarchyLevelFor: "Level",
							hierarchyParentNodeFor: "ParentID",
							hierarchyNodeFor: "FactorTypeID",
							hierarchyDrillStateFor: "DrillState"
						}
					}
				}
			});

			// OK pressed
			this.setValue(aEntities);
			let oTitle = this.getDomRef().querySelector(".sapMDialogTitle");
			if (aEntities.length > 6) {
				oTitle.classList.add("customDialogTitle");
				this.setValueState(sap.ui.core.ValueState.Error);
			} else {
				oTitle.classList.remove("customDialogTitle");
				this.setValueState(sap.ui.core.ValueState.None);
			}
		} catch (ex) {
			// Cancel pressed, ignore
		}

	};

	ValueHelpTreeDialog.prototype._onSelectionChange = function(oEvent) {
		if (!this._bSelectionChanging && oEvent.getParameter("userInteraction")) {
			this._bSelectionChanging = true;

			//this._selectSublevels(oEvent);

			const iIndex = oEvent.getParameter("rowIndex");
			if (this._oTable.isIndexSelected(iIndex)) {
				// Selection
				this._selectRow(iIndex);
			} else {
				// Deselection
				const oContext = this._oTable.getContextByIndex(iIndex);
				const sKey = oContext.getProperty(this.mOptions.keyName);
				const sText = oContext.getProperty(this.mOptions.textName);
				this._oTokenizer.getTokens().forEach(oToken => {
					if (oToken.getKey() === sKey && oToken.getText() === sText) {
						this._oTokenizer.removeToken(oToken);
					}
				});
			}

			this.selectRows();

			this._bSelectionChanging = false;
		}
	};

	ValueHelpTreeDialog.prototype.selectRows = async function() {
		await sleep(300); // Events are fired before the table is changed...
		const aSelectedKeys = this._oTokenizer.getTokens().map(oToken => oToken.getKey());
		const aSelectedTexts = this._oTokenizer.getTokens().map(oToken => oToken.getText());
		this._oTable.getRows().forEach(oRow => {
			const oContext = oRow.getBindingContext();
			const iIndex = oRow.getIndex();
			if (oContext && aSelectedKeys.indexOf(oContext.getProperty(this.mOptions.keyName)) > -1 &&
				aSelectedTexts.indexOf(oContext.getProperty(this.mOptions.textName)) > -1) {
				this._oTable.addSelectionInterval(iIndex, iIndex);
			} else {
				this._oTable.removeSelectionInterval(iIndex, iIndex);
			}
		});
		this._setSelectedItemsCount(aSelectedKeys.length);
		//to enable n disable ok button 
		let oTitle = this.getDomRef().querySelector(".sapMDialogTitle");
		if (this._oTokenizer.getTokens().length > 6) {
			this.getButtons()[0].setEnabled(false);
			oTitle.classList.add("customDialogTitle");
		} else {
			this.getButtons()[0].setEnabled(true);
			oTitle.classList.remove("customDialogTitle");
		}
	};

	ValueHelpHierarchy.prototype.onTokenUpdate = async function(oEvent) {
		await Promise.resolve();
		const oBundle = this.getModel("i18n").getResourceBundle();
		Field.prototype.setValue.apply(this, [
			this.getEdit().getTokens().map(oToken => oToken.data("entity"))
		]);
		if (this.getEdit().getTokens().length > 6) {
			this.setValueState(sap.ui.core.ValueState.Error);
			this.setValueStateText(oBundle.getText("riskRiskFactorsError"));
		} else {
			this.setValueState(sap.ui.core.ValueState.None);
			this.setValueStateText("");
		}
	};

	RiskFactorMulti.prototype.resetSelection = function(aEntities) {
		const oEdit = this.getEdit();
		oEdit.destroyTokens();
	};

	return RiskFactorMulti;

});