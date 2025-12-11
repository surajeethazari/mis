sap.ui.define([
	"../library", "../utils/Utils", "sap/m/Dialog", "../CardGroup",
	"../../SimpleTable", "../../SimpleRow",
	"sap/m/Button", "sap/m/Input", "sap/m/Label", "sap/m/Select", "sap/m/Switch", "sap/m/ScrollContainer", "sap/m/Text",
	"sap/ui/core/Item"
], function(
	library, Utils, Dialog, CardGroup,
	SimpleTable, SimpleRow,
	Button, Input, Label, Select, Switch, ScrollContainer, Text,
	Item
) {
	"use strict";

	let oDialogInstance;
	let rSanitizeId = /[^A-Za-z0-9 ]/g;

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////


	/**
	 * @class
	 * @name mis.common.controls.cards.dialogs.GroupConfigurationDialog
	 * @public
	 */
	let GroupConfigurationDialog = Dialog.extend("mis.common.controls.cards.dialogs.GroupConfigurationDialog", {
		metadata: {
			aggregations: {
				items: {
					type: "mis.common.controls.cards.BoundItem",
					multiple: true
				}
			}
		},
		renderer: "sap.m.DialogRenderer"
	});


	/**
	 * Shows the configuration dislog for a specific card in a card layout
	 * @param {mis.common.controls.cards.CardLayout} oCardLayout the card layout to display
	 * @param {function} fnOnClose the function that should be called on close
	 * @returns {mis.common.controls.cards.dialogs.CardConfigurationDialog} the dialog instance
	 */
	GroupConfigurationDialog.showFor = function(oCardLayout, fnOnClose) {
		if (!oDialogInstance) {
			oDialogInstance = new GroupConfigurationDialog();
			oDialogInstance.addStyleClass("misGroupConfigurationDialog");
		}

		let aAllGroups = [oCardLayout.getDefaultGroup()].concat(oCardLayout.getGroups());
		oDialogInstance.createContentAdd({
			layout: oCardLayout,
			groups: aAllGroups,
			groupIds: aAllGroups.map(function(oGroup) {
				return oGroup.getGroupId();
			})
		});

		oDialogInstance.open();
		oDialogInstance.attachEventOnce("afterClose", fnOnClose);
		return oDialogInstance;
	};

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////
	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////
	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	GroupConfigurationDialog.prototype.createContentAdd = function(mOptions) {
		this.destroyContent();
		this.destroyButtons();

		let oLabel = new Label({
			text: "New Group Name"
		});
		this._oNewGroupInput = new Input();


		this._oGroupList = new ScrollContainer({
			height: "16rem",
			width: "80%",
			content: mOptions.groups.map(this._createGroupItem.bind(this))
		}).data("colspan", "3");


		let oAddButton = new Button({
			text: "+",
			press: function() {
				let sGroupTitle = this._oNewGroupInput.getValue();
				if (sGroupTitle) {
					let sGroupId = this._createGroupId(mOptions, sGroupTitle);
					this._oGroupList.addContent(this._createGroupItem({
						groupId: sGroupId,
						title: sGroupTitle
					}));
					mOptions.groupIds.push(sGroupId);
				}
			}.bind(this)
		});


		let oOkButton = new Button({
			text: "Ok",
			press: this._onClose.bind(this, true, mOptions)
		});

		// this.addButton(new Button({
		// 	text: "Cancel",
		// 	press: this._onClose.bind(this, false, mOptions)
		// }));


		this.setTitle("Add New Group");
		this.addContent(new SimpleTable({
			rows: [new SimpleRow({
				cells: [oLabel, this._oNewGroupInput, oAddButton]
			}), new SimpleRow({
				cells: [this._oGroupList]
			})]
		}));
		this.addButton(oOkButton);
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	GroupConfigurationDialog.prototype._onClose = function(bSaveChanges, mOptions, oEvent) {
		if (bSaveChanges) {
			this._oGroupList.getContent().forEach(function(oGroupEntry) {
				let sGroupId = oGroupEntry.data("groupId");
				if (sGroupId && mOptions.groupIds.indexOf(sGroupId) === -1) {
					mOptions.layout.addGroup(new CardGroup({
						groupId: sGroupId,
						title: oGroupEntry.data("title")
					}));
				}
			}.bind(this));
		}

		this.close();
	};



	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	GroupConfigurationDialog.prototype._createGroupItem = function(oGroup) {
		let sTitle, sGroupId;
		if (oGroup.getTitle) {
			sGroupId = oGroup.getGroupId();
			sTitle = sGroupId === "" ? "<Default>" : oGroup.getTitle();
		} else {
			sGroupId = oGroup.groupId;
			sTitle = sGroupId === "" ? "<Default>" : oGroup.title;
		}

		let oBox = new sap.m.HBox({
			items: [new Text({
				text: sTitle
			}), new Button({
				icon: "sap-icon://delete",
				press: function(oEvent) {
					// TODO: delete
				}
			})]
		});
		oBox.data("groupId", sGroupId);
		oBox.data("sTitle", sTitle);
		oBox.addStyleClass("misGroupEntry");
		return oBox;
	};


	GroupConfigurationDialog.prototype._createGroupId = function(mOptions, sGroupTitle) {
		let sGroupName = sGroupTitle.replace(rSanitizeId, "").replace(" ", "").toLowerCase();

		let sGroupId = sGroupName;
		let i = 0;
		while (mOptions.groupIds.indexOf(sGroupId) > -1) {
			++i;
			sGroupId = sGroupName + "-" + i;
		}

		return sGroupName;
	};

	return GroupConfigurationDialog;

});