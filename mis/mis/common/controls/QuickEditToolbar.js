sap.ui.define([
	"./library",
	"sap/ui/table/Table",
	"sap/m/Button",
	"sap/m/ToggleButton",
	"sap/m/Toolbar",
	"sap/m/ToolbarSpacer",
	"sap/base/strings/formatMessage",
	"mis/common/controls/ActionButton",
	"mis/common/util/MISDevice"
], function(
	library, Table, Button, ToggleButton, Toolbar, ToolbarSpacer, formatMessage, ActionButton, MISDevice
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	let QuickEditToolbar = Toolbar.extend("mis.common.controls.QuickEditToolbar", {

		renderer: "sap.m.ToolbarRenderer",

		metadata: {
			properties: {
				itemCount: {
					type: "int",
					defaultValue: 0
				},
				itemHeaderText: {
					type: "string",
					defaultValue: "Items ({0})"
				}
			},
			aggregations: {
				additionalItems: {
					type: "sap.ui.core.Control",
					multiple: true
				},
				additionalItems2: {
					type: "sap.ui.core.Control",
					multiple: true,
					singularName: "additionalItem2"
				}
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////


	QuickEditToolbar.prototype.init = function() {
		Toolbar.prototype.init.apply(this);


		let sItemHeaderText = this.getItemHeaderText();
		this._itemCounter = new sap.m.Text({
			text: formatMessage(sItemHeaderText, ["0"])
		});

		this._oRefreshButton = new Button({
			icon: "sap-icon://synchronize",
			tooltip: "Refresh",
			visible: true,
			press: function() {
				let oBindingInfo = this._oQuickEditTable.getRowBindingInfo();
				if (this._oQuickEditTable.bindItems) {
					this._oQuickEditTable.bindItems(oBindingInfo);
				} else {
					this._oQuickEditTable.bindRows(oBindingInfo);
				}

				this._oQuickEditTable.setShowRefreshButton(false);
			}.bind(this)
		});
		this._oRefreshButton.addStyleClass("misQuickEditToolbarRefreshButton");
		this._oRefreshButton.addStyleClass("misRefreshButton");


		this._buttons = {
			"exporthtml": new Button({
				text: "Report",
				tooltip: "Report",
				visible: false
			}),
			"export": new Button({
				text: "Export",
				tooltip: "Export",
				visible: false
			}),
			"riskExport": new Button({
				text: "Export with Risk",
				tooltip: "Export with Risk",
				visible: false
			}),
			"activityExport": new Button({
				text: "Export with Activity",
				tooltip: "Export with Activity",
				visible: false
			}),
			"edit": new Button({
				text: "Edit",
				tooltip: "Edit",
				visible: false
			}),
			"new": new Button({
				text: "New",
				tooltip: "New",
				visible: false
			}),
			"save": new Button({
				text: "Save",
				tooltip: "Save",
				visible: false
			}),
			"cancel": new Button({
				text: "Cancel",
				tooltip: "Cancel",
				visible: false
			}),
			"remove": new Button({
				text: "Remove",
				tooltip: "Remove",
				visible: false
			}),
			"publish": new Button({
				text: "Publish",
				tooltip: "Publish",
				visible: false
			}),
			"depublish": new Button({
				text: "Depublish",
				tooltip: "Depublish",
				visible: false
			}),
			"learning": new Button({
				text: "Learning 12M",
				tooltip: "Learning 12M",
				visible: false
			}),
			"hideChart": new ToggleButton({
				text: "Hide Charts",
				tooltip: "Hide Charts",
				visible: false
			}),
			"link": new ActionButton({
				text: "Get Link",
				tooltip: "Get Link",
				visible: false,
				icon: "sap-icon://chain-link"
			}),
			"settings": new Button({
				text: "Sort & Filter",
				tooltip: "Sort and Filter",
				visible: false
			}).addStyleClass("sortAndFilterButton")
		};

		// prevent focus for the buttons after click
		// else the table would scroll up if new data is loaded
		Object.keys(this._buttons).forEach(function(sKey) {
			let oFocusElement = null;
			let oButton = this._buttons[sKey];
			oButton.addEventDelegate({
				onmousedown: function(event) {
					// remember the old focus element to restore the focus to
					oFocusElement = document.activeElement;
				}
			});
			oButton.addEventDelegate({
				onmouseup: function(event) {
					// blur the current focus element (back to body)
					document.activeElement.blur();
					// if possible set the new focus element
					oFocusElement.focus();
				}
			});
		}.bind(this));

		this.addStyleClass("misQuickEditToolbar").addStyleClass("misChartviewToggleButton misHideRiskChartButton");
	};

	let fnDelegateEvent = function(sEventName, oEvent) {
		this.fireEvent(sEventName, oEvent.getParameters());
	};

	QuickEditToolbar.prototype.setQuickEditTable = function(oQuickEditTable) {
		this._buttons.exporthtml.attachPress(fnDelegateEvent.bind(oQuickEditTable, "pressHTMLExport"));
		this._buttons.export.attachPress(oQuickEditTable.exportData.bind(oQuickEditTable));
		this._buttons.riskExport.attachPress(oQuickEditTable.exportData.bind(oQuickEditTable));
		this._buttons.activityExport.attachPress(oQuickEditTable.exportData.bind(oQuickEditTable));
		this._buttons.edit.attachPress(oQuickEditTable.setEditMode.bind(oQuickEditTable, true));
		this._buttons.new.attachPress(fnDelegateEvent.bind(oQuickEditTable, "pressNew"));
		this._buttons.save.attachPress(oQuickEditTable.saveValues.bind(oQuickEditTable));
		this._buttons.cancel.attachPress(oQuickEditTable.setEditMode.bind(oQuickEditTable, false));
		this._buttons.cancel.attachPress(fnDelegateEvent.bind(oQuickEditTable, "pressCancel"));
		this._buttons.remove.attachPress(fnDelegateEvent.bind(oQuickEditTable, "pressRemove"));
		this._buttons.learning.attachPress(fnDelegateEvent.bind(oQuickEditTable, "pressLearning"));
		this._buttons.hideChart.attachPress(fnDelegateEvent.bind(oQuickEditTable, "pressHideChart"));
		this._buttons.link.attachPress(fnDelegateEvent.bind(oQuickEditTable, "pressLink"));
		this._buttons.publish.attachPress(fnDelegateEvent.bind(oQuickEditTable, "pressPublish"));
		this._buttons.depublish.attachPress(fnDelegateEvent.bind(oQuickEditTable, "pressDepublish"));

		if (oQuickEditTable.showViewSettingsDialog) {
			this._buttons.settings.attachPress(oQuickEditTable.showViewSettingsDialog.bind(oQuickEditTable));
		}
		this._oQuickEditTable = oQuickEditTable;

		// Tooltips:
		this._buttons.new.setTooltip(oQuickEditTable.getCreateButtonTooltip());
		this._buttons.remove.setTooltip(oQuickEditTable.getRemoveButtonTooltip());

		this._refreshButtonState();
	};

	QuickEditToolbar.prototype.applySettings = function() {
		// Executed after the constructor - parent calls setters according to initialization map argument
		Toolbar.prototype.applySettings.apply(this, arguments);

		this.removeAllAggregation("content", true);

		this.addAggregation("content", this._itemCounter, true);
		this.addAggregation("content", this._oRefreshButton, true);

		this.addAggregation("content", new ToolbarSpacer(), true);
		this.addAggregation("content", this._buttons.learning, true);
		this.addAggregation("content", this._buttons.hideChart, true);
		this.addAggregation("content", this._buttons.link, true);
		this.addAggregation("content", this._buttons.exporthtml, true);
		this.addAggregation("content", this._buttons.export, true);
		this.addAggregation("content", this._buttons.riskExport, true);
		this.addAggregation("content", this._buttons.activityExport, true);
		this.addAggregation("content", this._buttons.edit, true);
		this.addAggregation("content", this._buttons.new, true);
		this.addAggregation("content", this._buttons.save, true);
		this.addAggregation("content", this._buttons.cancel, true);
		this.addAggregation("content", this._buttons.settings, true);
		this.addAggregation("content", this._buttons.remove, true);
		this.addAggregation("content", this._buttons.publish, true);
		this.addAggregation("content", this._buttons.depublish, true);

	};

	QuickEditToolbar.prototype.exit = function() {
		this.destroyAggregation("content");
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////



	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	// Aggregation additionalItems will be added to content and stored in this._aAdditionalItems, see also init() and exit()
	// Aggregation additionalItems2 will be added to content and stored in this._aAdditionalItems2, see also init() and exit()

	QuickEditToolbar.prototype.addAdditionalItem = function(oItem) {
		this.insertAggregation("content", oItem, 2);
		return this;
	};

	QuickEditToolbar.prototype.insertAdditionalItem = function(oItem, iIndex) {
		this.insertAggregation("content", oItem, 2); // Does not work as expected, but nobody uses it anyway...
		return this;
	};

	QuickEditToolbar.prototype.removeAdditionalItem = function(oItem) {
		throw new Error("Additional Items cannot be removed from the QuickEditToolbar");
	};

	QuickEditToolbar.prototype.removeAllAdditionalItems = function() {
		throw new Error("Additional Items cannot be removed from the QuickEditToolbar");
	};

	QuickEditToolbar.prototype.destroyAdditionalItems = function() {
		throw new Error("Additional Items cannot be removed from the QuickEditToolbar");
	};

	QuickEditToolbar.prototype.addAdditionalItem2 = function(oItem) {
		this.insertAggregation("content", oItem, this.getContent().length - 12);
		return this;
	};

	QuickEditToolbar.prototype.insertAdditionalItem2 = function(oItem, iIndex) {
		this.insertAggregation("content", oItem, this.getContent().length -
			12); // Does not work as expected, but nobody uses it anyway...
		return this;
	};

	QuickEditToolbar.prototype.removeAdditionalItem2 = function(oItem) {
		throw new Error("Additional Items cannot be removed from the QuickEditToolbar");
	};

	QuickEditToolbar.prototype.removeAllAdditionalItems2 = function() {
		throw new Error("Additional Items cannot be removed from the QuickEditToolbar");
	};

	QuickEditToolbar.prototype.destroyAdditionalItems2 = function() {
		throw new Error("Additional Items cannot be removed from the QuickEditToolbar");
	};


	// Aggregation exportColumns - adding items enabled export feature, emptying aggregations disables it

	QuickEditToolbar.prototype.addContent = function() {
		throw new Error("You are not allowed to change content of the QuickEditToolbar.");
	};

	//INFO inserting a button is allowed because we need it on PRMainController to add the lock/unlock button
	// QuickEditToolbar.prototype.insertContent = function() {
	// 	throw new Error("You are not allowed to change content of the QuickEditToolbar.");
	// };

	// Removing must be allowed as it is implicitly called when an item is set anywhere else
	// QuickEditToolbar.prototype.removeContent = function() {
	// 	throw new Error("You are not allowed to change content of the QuickEditToolbar.");
	// };

	QuickEditToolbar.prototype.removeAllContent = function() {
		throw new Error("You are not allowed to change content of the QuickEditToolbar.");
	};

	QuickEditToolbar.prototype.destroyContent = function() {
		throw new Error("You are not allowed to change content of the QuickEditToolbar.");
	};


	QuickEditToolbar.prototype.setItemCount = function(iLength) {
		// Omly update Timer once after several requests
		clearTimeout(this._updateItemCounterTimeout);
		this._updateItemCounterTimeout = setTimeout(function() {
			this.setProperty("itemCount", iLength, true);

			let sItemHeaderText = this.getItemHeaderText();
			this._itemCounter.setText(formatMessage(sItemHeaderText, [iLength]));
			this.updateButtonState();
		}.bind(this), 0);
	};

	/* eslint-disable complexity */
	QuickEditToolbar.prototype._refreshButtonState = function() {
		let aExportColumns = this._oQuickEditTable.getExportColumns();
		let bHasExcelExport = this._oQuickEditTable.getProperty("hasExport"),
			bHasRiskExcelExport = this._oQuickEditTable.getProperty("hasRiskExport"),
			bHasActivityExcelExport = this._oQuickEditTable.getProperty("hasActivityExport");
		let bHasItems = this.getItemCount() > 0;
		let bExportHandledExternally = this._oQuickEditTable.hasListeners("pressExport");


		let mButtonState = {
			allowNew: this._oQuickEditTable.getAllowCreate(),
			allowEdit: this._oQuickEditTable.getAllowEdit() && this._oQuickEditTable.hasEditTemplate(),
			allowExport: (aExportColumns && aExportColumns.length > 0) || bExportHandledExternally || bHasExcelExport,
			allowRiskExport: (aExportColumns && aExportColumns.length > 0) || bHasRiskExcelExport,
			allowActivityExport: (aExportColumns && aExportColumns.length > 0) || bHasActivityExcelExport,
			allowCreateWhileEditing: this._oQuickEditTable.getAllowCreateWhileEditing(),
			allowHTMLExport: this._oQuickEditTable.getAllowHTMLExport(),
			enableEdit: bHasItems && this._oQuickEditTable.getEnableEdit(),
			enableNew: this._oQuickEditTable.getEnableCreate(),
			enableExportHTML: bHasItems && !this._oQuickEditTable.getEditMode(),
			enableExport: bHasItems && !this._oQuickEditTable.getEditMode(),
			enableRiskExport: bHasItems && !this._oQuickEditTable.getEditMode(),
			enableActivityExport: bHasItems && !this._oQuickEditTable.getEditMode(),
			editMode: this._oQuickEditTable.getEditMode(),
			allowRemove: this._oQuickEditTable.getAllowRemove() && this._oQuickEditTable.hasEditTemplate(),
			enableRemove: bHasItems && !this._oQuickEditTable.getEditMode() && this._oQuickEditTable.getEnableRemove(),
			allowPublish: this._oQuickEditTable.getAllowPublish(),
			enablePublish: bHasItems && this._oQuickEditTable.getEnablePublish(),
			allowDepublish: this._oQuickEditTable.getAllowDepublish(),
			enableDepublish: bHasItems && this._oQuickEditTable.getEnableDepublish(),
			showSettings: !!this._oQuickEditTable.getViewSettingsDialog && !!this._oQuickEditTable.getViewSettingsDialog(),
			showEditButtons: this._oQuickEditTable.getShowEditButtons(),
			showLinkButton: !this._oQuickEditTable.getEditMode() && this._oQuickEditTable.hasListeners("pressLink"),
			showHideChartButton: !this._oQuickEditTable.getEditMode() && this._oQuickEditTable.hasListeners("pressHideChart"),
			showLearningButton: !this._oQuickEditTable.getEditMode() && this._oQuickEditTable.hasListeners("pressLearning"),
			enableLinkButton: !!this._oQuickEditTable.getRowBinding(),
			enableLearningButton: !!this._oQuickEditTable.getRowBinding() && this._oQuickEditTable.hasListeners("pressLearning"),
			showRefreshButton: !!this._oQuickEditTable.getShowRefreshButton()
		};

		this._buttons.edit.setVisible(mButtonState.allowEdit && !mButtonState.editMode && mButtonState.showEditButtons);
		this._buttons.edit.setEnabled(mButtonState.enableEdit);

		this._buttons.remove.setVisible(mButtonState.allowRemove);
		this._buttons.remove.setEnabled(mButtonState.enableRemove);
		if (this._oQuickEditTable.getRemoveButtonTooltip()) {
			this._buttons.remove.setTooltip(this._oQuickEditTable.getRemoveButtonTooltip());
		}
		this._buttons.publish.setVisible(mButtonState.allowPublish);
		this._buttons.publish.setEnabled(mButtonState.enablePublish);
		this._buttons.depublish.setVisible(mButtonState.allowDepublish);
		this._buttons.depublish.setEnabled(mButtonState.enableDepublish);

		this._buttons.save.setVisible(mButtonState.editMode && mButtonState.showEditButtons);
		this._buttons.cancel.setVisible(mButtonState.editMode && mButtonState.showEditButtons);
		this._buttons.settings.setVisible(mButtonState.showSettings && !mButtonState.editMode);
		this._buttons.new.setVisible(mButtonState.allowNew && (!mButtonState.editMode || mButtonState.allowCreateWhileEditing));
		this._buttons.new.setEnabled(mButtonState.enableNew);
		if (this._oQuickEditTable.getCreateButtonTooltip()) {
			this._buttons.new.setTooltip(this._oQuickEditTable.getCreateButtonTooltip());
		}

		this._buttons.export.setVisible(mButtonState.allowExport && !mButtonState.editMode && !MISDevice.isMobile());
		this._buttons.export.setEnabled(mButtonState.enableExport);

		this._buttons.riskExport.setVisible(mButtonState.allowRiskExport && !mButtonState.editMode && !MISDevice.isMobile());
		this._buttons.riskExport.setEnabled(mButtonState.enableRiskExport);

		this._buttons.activityExport.setVisible(mButtonState.allowActivityExport && !mButtonState.editMode && !MISDevice.isMobile());
		this._buttons.activityExport.setEnabled(mButtonState.enableActivityExport);

		this._buttons.learning.setVisible(mButtonState.showLearningButton);
		// this._buttons.learning.setVisible(mButtonState.enableLearningButton);
		this._buttons.link.setVisible(mButtonState.showLinkButton);
		this._buttons.link.setEnabled(mButtonState.enableLinkButton);

		this._buttons.hideChart.setVisible(mButtonState.showHideChartButton);
		//this._buttons.hideChart.setEnabled(mButtonState.enableHideChartButton);

		this._oRefreshButton.setVisible(mButtonState.showRefreshButton && !mButtonState.editMode);

		this._buttons.exporthtml.setVisible(mButtonState.allowHTMLExport && !mButtonState.editMode && !MISDevice.isMobile());
		this._buttons.exporthtml.setEnabled(mButtonState.enableExportHTML);
	};
	/* eslint-enable complexity */

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	QuickEditToolbar.prototype.updateButtonState = function() {
		clearTimeout(this._buttonStateTimeout);
		this._buttonStateTimeout = setTimeout(this._refreshButtonState.bind(this));
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	QuickEditToolbar.prototype._generateContent = function() {
		this.removeAllAggregation("content", true);

		this.addAggregation("content", this._itemCounter, true);
		this.addAggregation("content", this._oRefreshButton, true);

		this._aAdditionalItems.forEach(function(oItem) {
			this.addAggregation("content", oItem, true);
		}.bind(this));

		this.addAggregation("content", new ToolbarSpacer(), true);
		this.addAggregation("content", this._buttons.learning, true);
		this.addAggregation("content", this._buttons.link, true);
		this.addAggregation("content", this._buttons.hideChart, true);
		this.addAggregation("content", this._buttons.exporthtml, true);
		this.addAggregation("content", this._buttons.export, true);
		this.addAggregation("content", this._buttons.riskExport, true);
		this.addAggregation("content", this._buttons.activityExport, true);
		this.addAggregation("content", this._buttons.edit, true);
		this.addAggregation("content", this._buttons.new, true);
		this.addAggregation("content", this._buttons.save, true);
		this.addAggregation("content", this._buttons.cancel, true);
		this.addAggregation("content", this._buttons.settings, true);
		this.addAggregation("content", this._buttons.remove, true);
		this.addAggregation("content", this._buttons.publish, true);
		this.addAggregation("content", this._buttons.depublish, true);
	};

	return QuickEditToolbar;

});