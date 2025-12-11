sap.ui.define([
	"./library", "./ValueHelpHierarchy", "./valuehelps/ValueHelpTreeDialog"
], function(
	library, ValueHelpHierarchy, ValueHelpTreeDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	async function sleep(iMilliseconds) {
		await new Promise(fnResolve => {
			/* eslint-disable sap-timeout-usage */
			setTimeout(fnResolve, iMilliseconds);
			/* eslint-enable sap-timeout-usage */
		});
	}

	let bOkEnabled = true;

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const RiskCategoryMulti = ValueHelpHierarchy.extend("mis.common.controls.textobject.RiskCategoryMulti", {
		renderer: "mis.common.controls.textobject.ValueHelpHierarchyRenderer"
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	RiskCategoryMulti.prototype.init = function() {
		ValueHelpHierarchy.prototype.init.apply(this, arguments);
		this.addStyleClass("misRiskCategoryMulti");

		this.setTextName("ShortName");
		this.setKeyName("RiskCategoryID");
	};

	RiskCategoryMulti.prototype.getSaveData = function() {
		return {

			RiskCategories: this.getValue()

		};
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////
	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	///////////////////////////////////////////// Overwritten Functions ////////////////////////////////////////////


	RiskCategoryMulti.prototype.onValueHelp = async function() {
		let oDialog = this.setAggregation("dialog");
		let oFilter = new sap.ui.model.Filter("CrtMode", sap.ui.model.FilterOperator.EQ, "C");
		let iHeirarchy = window.location.href.includes("newactivity") ? 0 : 2;
		if (oDialog) {
			oDialog = new ValueHelpTreeDialog();
			this.setAggregation("dialog", oDialog);
			//To make sure only Level 2 risk categories are selected
			this._onRiskCategorySelectRows(oDialog); //Overwriting selectRows() of ValueHelpTreeDialog
			this._onRiskCategorySelectionChange(oDialog); //Overwriting _onSelectionChange() of ValueHelpTreeDialog				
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

		try {
			const aEntities = await oDialog.show({
				id: "AssuranceFindingRiskCategory",
				title: "{i18n>assuranceRiskCategoryVHDialogTitle}",

				label1: "{i18n>assuranceRiskCategoryHierarchy}",
				text1: "{ShortName}",

				label2: "{i18n>assuranceRiskCategory}",
				text2: "{RiskCategory}",

				tokens: oCurrentTokens,
				keyName: "RiskCategoryID",
				textName: "ShortName",

				enableSelectAll: false,
				rowBinding: {
					path: "/AssuranceRiskCategoryVHSet",
					filters: oFilter,
					parameters: {
						numberOfExpandedLevels: iHeirarchy,
						treeAnnotationProperties: {
							hierarchyLevelFor: "Level",
							hierarchyParentNodeFor: "ParentID",
							hierarchyNodeFor: "RiskCategoryID",
							hierarchyDrillStateFor: "DrillState"
						}
					}
				}
			});

			// OK pressed
			this.setValue(aEntities);
			this.setValueState(sap.ui.core.ValueState.None);
		} catch (ex) {
			// Cancel pressed, ignore
		}

	};

	RiskCategoryMulti.prototype._onRiskCategorySelectRows = function(oDialog) {
		oDialog.selectRows = async function() {
			await sleep(300); // Events are fired before the table is changed...
			let _bOkEnabled = true;
			const aSelectedKeys = this._oTokenizer.getTokens().map(oToken => oToken.getKey());
			const aSelectedTexts = this._oTokenizer.getTokens().map(oToken => oToken.getText());

			this._oTable.getRows().forEach(oRow => {
				const oContext = oRow.getBindingContext();
				const iIndex = oRow.getIndex();
				if (oContext && aSelectedKeys.indexOf(oContext.getProperty(this.mOptions.keyName)) > -1 &&
					aSelectedTexts.indexOf(oContext.getProperty(this.mOptions.textName)) > -1) {
					this._oTable.addSelectionInterval(iIndex, iIndex);
					if (oContext.getModel().getProperty(oContext.getPath()).Level === 0) {
						_bOkEnabled = false;
					}
				} else {
					this._oTable.removeSelectionInterval(iIndex, iIndex);
				}
			});

			//Seperate hack to check for level 1 risk categories, in case of scrolling
			if (_bOkEnabled && this._oTable.getSelectedIndices().length > 0 || this._oTokenizer.getTokens().length > 0) {
				if (this._oTable.getSelectedIndices().length > 0) {
					this._oTable.getSelectedIndices().forEach(oSelectedIndex => {
						let sSelectedPath = this._oTable.getContextByIndex(oSelectedIndex).sPath;
						let oSelectedObj = this._oTable.getModel().getProperty(sSelectedPath);
						if (this._oRemovedTokens && this._oRemovedTokens.length > 0) {
							this._oRemovedTokens.forEach(oToken => {
								if (oToken.getKey() === oSelectedObj.RiskCategoryID) {
									this._oTable.removeSelectionInterval(oSelectedIndex, oSelectedIndex);
								}
							});
						} else {
							if (oSelectedObj.Level === 0) {
								_bOkEnabled = false;
							}
						}
					});
				}
				if (this._oTokenizer.getTokens().length > 0) {
					this._oTokenizer.getTokens().forEach(oSelectedToken => {
						let iLevel = oSelectedToken.getCustomData("entity")[0].getValue().Level;
						if (iLevel === 0) {
							_bOkEnabled = false;
						}
					});

				}
			}
			if (_bOkEnabled) {
				this._oOKButton.setEnabled(true);
				bOkEnabled = true;
			} else {
				this._oOKButton.setEnabled(false);
				bOkEnabled = false;
			}
			this._setSelectedItemsCount(aSelectedKeys.length);
		};
	};

	RiskCategoryMulti.prototype._onRiskCategorySelectionChange = function(oDialog) {
		oDialog._onSelectionChange = function(oEvent) {
			if (!this._bSelectionChanging && oEvent.getParameter("userInteraction")) {

				this._bSelectionChanging = true;

				const iIndex = oEvent.getParameter("rowIndex");
				const oContext = this._oTable.getContextByIndex(iIndex);

				let oSelectedRowPath = oContext.sPath,
					oSelectedRowLevel = oContext.getProperty(oSelectedRowPath).Level;

				if (this._oTable.isIndexSelected(iIndex)) {
					// Selection
					this._selectRow(iIndex);
				} else {
					// Deselection					
					const sKey = oContext.getProperty(this.mOptions.keyName);
					const sText = oContext.getProperty(this.mOptions.textName);
					this._oTokenizer.getTokens().forEach(oToken => {
						if (oToken.getKey() === sKey && oToken.getText() === sText) {
							this._oTokenizer.removeToken(oToken);
						}
					});
				}
				this.selectRows();

				if (oSelectedRowLevel === 0 && this._oTable.isIndexSelected(iIndex)) {
					this._oOKButton.setEnabled(false);
					bOkEnabled = false;
				} else {
					if (bOkEnabled) {
						this._oOKButton.setEnabled(true);
					} else {
						this._oOKButton.setEnabled(false);
					}
				}

				this._bSelectionChanging = false;
			}
		};
	};

	return RiskCategoryMulti;

});