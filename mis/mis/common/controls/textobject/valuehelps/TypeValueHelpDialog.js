sap.ui.define([
	"../library",
	"mis/common/util/MISDevice",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/FlexItemData",
	"sap/m/Label",
	"sap/m/Text",
	"sap/m/Token",
	"sap/m/Tokenizer",
	"sap/m/HBox",
	"sap/m/VBox",
	"sap/ui/table/Column",
	"sap/ui/table/TreeTable"
], function(
	library,
	MISDevice,
	Button,
	Dialog,
	FlexItemData,
	Label,
	Text,
	Token,
	Tokenizer,
	HBox,
	VBox,
	Column,
	TreeTable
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

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const TreeValueHelpDialog = Dialog.extend("mis.common.controls.textobject.utils.TreeValueHelpDialog", {

		metadata: {
			properties: {
				autoselectSublevel: {
					type: "boolean",
					defaultValue: false
				}
			},
			events: {
				selectionChange: {}
			}
		},

		renderer: "sap.m.DialogRenderer"

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	TreeValueHelpDialog.prototype.init = function() {
		Dialog.prototype.init.apply(this, arguments);
		this.setContentHeight("50%");
		this.setContentWidth("50%");
		this.setHorizontalScrolling(false);
		this.setVerticalScrolling(false);
		this.addStyleClass("misValueHelpTreeDialog");
		this.addStyleClass(MISDevice.getContentDensityClass());


		this._oOKButton = new Button({
			text: "{i18n>appOKButtonText}",
			press: () => {
				this.close();
				this._bCancel = false;
			}
		});
		this.addButton(this._oOKButton);

		this._oCancelButton = new Button({
			text: "{i18n>appCancelButtonText}",
			press: () => {
				this.close();
				this._bCancel = true;
			}
		});
		this.addButton(this._oCancelButton);

	};


	TreeValueHelpDialog.prototype.show = function(mOptions) {
		this.mOptions = mOptions;

		this.setTitle(mOptions.title);
		this.setAutoselectSublevel(mOptions.autoselectSublevel);
		this.createContent();

		return new Promise((fnResolve, fnReject) => {
			this.attachEventOnce("afterClose", oEvent => {
				const aTokens = this._oTokenizer.getTokens();
				if (aTokens && !this._bCancel) {
					fnResolve(aTokens.map(oToken => oToken.data("entity")));
				} else {
					fnReject();
				}
			});
			this.open();
		});
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	TreeValueHelpDialog.prototype._onSelectionChange = function(oEvent) {
		if (!this._bSelectionChanging && oEvent.getParameter("userInteraction")) {
			this._bSelectionChanging = true;

			this._oTokenizer.destroyTokens();
			const iIndex = oEvent.getParameter("rowIndex");
			if (this._oTable.isIndexSelected(iIndex)) {
				// Selection
				this._selectRow(iIndex);
				// this.close();
			}
			this.selectRows();

			this._bSelectionChanging = false;
		}
	};

	TreeValueHelpDialog.prototype._onTokenDeleteAll = function(oEvent) {
		this._oTokenizer.destroyTokens();
		this.selectRows();
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	TreeValueHelpDialog.prototype._selectRow = function(iIndex) {
		const oContext = this._oTable.getContextByIndex(iIndex);
		if (oContext) {
			const oToken = new Token({
				key: oContext.getProperty(this.mOptions.keyName),
				text: oContext.getProperty(this.mOptions.textName)
			});
			oToken.data("entity", oContext.getProperty(""));

			this._oTable.addSelectionInterval(iIndex, iIndex);
			this._oTokenizer.addToken(oToken);
		}
	};


	TreeValueHelpDialog.prototype.selectRows = async function() {
		await sleep(100); // Events are fired before the table is changed...
		const aSelectedKeys = this._oTokenizer.getTokens().map(oToken => oToken.getKey());
		const aSelectedTexts = this._oTokenizer.getTokens().map(oToken => oToken.getText());
		this._oTable.getRows().forEach(oRow => {
			const oContext = oRow.getBindingContext();
			const iIndex = oRow.getIndex();
			if (oContext && aSelectedKeys.indexOf(oContext.getProperty(this.mOptions.keyName)) > -1 &&
				aSelectedTexts.indexOf(oContext.getProperty(this.mOptions.textName)) > -1) {
				this._oTable.addSelectionInterval(iIndex === 0 ? 1 : iIndex, iIndex === 0 ? 1 : iIndex);
			} else {
				this._oTable.removeSelectionInterval(iIndex, iIndex);
			}
		});
		this._setSelectedItemsCount(aSelectedKeys.length);
	};

	TreeValueHelpDialog.prototype._selectSublevels = function(oEvent) {
		if (this._bIgnoreSelection) {
			return;
		}

		if (!this.getAutoselectSublevel()) {
			// Auto-selection disabled
			return;
		}

		if (oEvent.getParameter("selectAll")) {
			// Auto-selection unnecessary
			return;
		}

		const oTable = oEvent.getSource();
		const iRowIndex = oEvent.getParameter("rowIndex");
		const aSelectedRows = oTable.getSelectedIndices();
		if (!oTable.isIndexSelected(iRowIndex)) {
			// No auto-unselection
			return;
		}

		if (
			!this.mOptions.rowBinding ||
			!this.mOptions.rowBinding.parameters ||
			!this.mOptions.rowBinding.parameters.treeAnnotationProperties
		) {
			// No hierarchy information
			return;

		}

		const oRowContext = oTable.getContextByIndex(iRowIndex);
		if (!oRowContext) {
			// No binding for selected row
			return;
		}

		const sParentIdProperty = this.mOptions.rowBinding.parameters.treeAnnotationProperties.hierarchyParentNodeFor;
		const sParentId = oRowContext.getProperty(this.mOptions.rowBinding.parameters.treeAnnotationProperties.hierarchyNodeFor);

		// Select all Items that are the child of the one selected by the user
		this._bIgnoreSelection = true;
		oTable.getRows().forEach(oRow => {
			const iIndex = oRow.getIndex();
			const oContext = oTable.getContextByIndex(iIndex);
			if (oContext && oContext.getProperty(sParentIdProperty) === sParentId && !aSelectedRows.includes(iIndex)) {
				this._selectRow(iIndex);
			}
		});
		this._bIgnoreSelection = false;
	};

	TreeValueHelpDialog.prototype._setSelectedItemsCount = function(iCount) {
		const oI18NModel = this.getModel("i18n");
		if (oI18NModel) {
			// this._oTokenizerLabel.setText(oI18NModel.getResourceBundle().getText("valueHelpSelectedItemsTitle") + " (" + iCount + ")");
		}
	};

	TreeValueHelpDialog.prototype.createContent = function() {
		if (!this._oLayout) {
			this._oLayout = new VBox({
				height: "100%"
			});
			this.addContent(this._oLayout);
		}


		if (!this._oTable) {
			const aColumns = [];
			aColumns.push(new Column({
				label: new Label({
					text: this.mOptions.label1
				}),
				template: new Text({
					text: this.mOptions.text1
				})
			}));


			this._oTable = new TreeTable({
				selectionMode: "Single",
				selectionBehavior: "Row",
				visibleRowCountMode: "Auto",
				enableBusyIndicator: true,
				rowSelectionChange: this._onSelectionChange.bind(this),
				busyStateChanged: this.selectRows.bind(this),
				columns: aColumns,
				useGroupMode: this.mOptions.useGroupMode,
				groupHeaderProperty: this.mOptions.groupProperty,
				enableSelectAll: this.mOptions.enableSelectAll,
				layoutData: new FlexItemData({
					growFactor: 1,
					shrinkFactor: 0
				})
			});
		}


		if (!this._oTokenizerLayout) {
			this._oTokenizerLayout = new HBox({
				layoutData: new FlexItemData({
					growFactor: 0,
					shrinkFactor: 1
				})
			});
		}

		if (!this._oTokenizer) {
			this._oTokenizer = new Tokenizer({
				tokenUpdate: this.selectRows.bind(this),
				layoutData: new FlexItemData({
					growFactor: 1,
					shrinkFactor: 0,
					maxWidth: "98%"
				})
			});
		}


		if (!this._oDeleteAllButton) {
			this._oDeleteAllButton = new Button({
				icon: "sap-icon://sys-cancel",
				type: "Transparent",
				press: this._onTokenDeleteAll.bind(this),
				layoutData: new FlexItemData({
					growFactor: 0,
					shrinkFactor: 1,
					maxWidth: "98%"
				})
			});
		}

		// if (!this._oTokenizerLabel) {
		// 	this._oTokenizerLabel = new Label();
		// 	this._setSelectedItemsCount(0);
		// }

		// this._oTokenizerLayout.addItem(this._oTokenizer);
		// this._oTokenizerLayout.addItem(this._oDeleteAllButton);

		this._oLayout.addItem(new Label({
			text: "{i18n>valueHelpItemsTitle}"
		}));
		this._oLayout.addItem(this._oTable);
		// this._oLayout.addItem(this._oTokenizerLabel);
		// this._oLayout.addItem(this._oTokenizerLayout);

		this._oTokenizer.setTokens((this.mOptions.tokens || []).map(oToken => oToken.clone()));

		this._oTable.bindRows(this.mOptions.rowBinding);
		this._oTable.getBinding("rows").attachEvent("dataReceived", this.selectRows.bind(this));
		this._oTable.attachFirstVisibleRowChanged(this.selectRows.bind(this));
		this._oTable.attachToggleOpenState(this.selectRows.bind(this));
	};

	return TreeValueHelpDialog;

});