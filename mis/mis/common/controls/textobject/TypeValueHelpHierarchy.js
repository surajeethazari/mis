sap.ui.define([
	"./library", "./Field", "./utils/Utils", "sap/m/Text", "sap/base/Log", "sap/m/MultiInput", "sap/m/Token", "./valuehelps/ValueHelpTreeDialog"
], function(
	library, Field, Utils, Text, Log, MultiInput, Token, ValueHelpTreeDialog
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const TypeValueHelpHierarchy = Field.extend("mis.common.controls.textobject.TypeValueHelpHierarchy", {

		metadata: {
			properties: {
				textName: {
					type: "string",
					defaultValue: null
				},
				keyName: {
					type: "string",
					defaultValue: null
				}
			},
			aggregations: {
				dialog: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			},
			events: {
				selectionChange: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misMultiInput");
				oRm.writeClasses();
				oRm.write(">");

				oRm.renderControl(oControl.getContentControl());

				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	TypeValueHelpHierarchy.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);

		this.setDisplay(new Text({}));

		this.setEdit(new MultiInput({
			valueHelpOnly: true,
			valueHelpRequest: this.onValueHelp.bind(this),
			tokenUpdate: this.onTokenUpdate.bind(this)
		}));

		this.setValue([]);
	};


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////
	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////
	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	TypeValueHelpHierarchy.prototype.setValue = function(aEntities) {
		const sTextName = this.getTextName();
		const sKeyName = this.getKeyName();

		if (aEntities && aEntities.length > 0 && typeof aEntities[0] === "string") {
			// The given values contain the path oth the data
			const oModel = this.getModel();
			aEntities = aEntities.map(sPath => Utils.cleanOdataObject(oModel.getProperty("/" + sPath)));
		}


		aEntities = aEntities ? aEntities : [];
		if (aEntities.length !== undefined) {
			this.getDisplay().setText(aEntities.map(mEntity => mEntity[sTextName]).join(", "));
		} else if (aEntities.Text !== "") {
			this.getDisplay().setText(aEntities.Text);
		}
		const oEdit = this.getEdit();
		oEdit.destroyTokens();
		if (aEntities.length !== undefined) {
			aEntities.forEach(mEntity => {
				const oToken = new Token({
					key: mEntity[sKeyName],
					text: mEntity[sTextName]
				});
				oToken.data("entity", mEntity);
				oEdit.addToken(oToken);
			});
		} else if (aEntities.Text !== "") {
			const sToken = new Token({
				key: aEntities.Text,
				text: aEntities.Text
			});
			sToken.data("entity", aEntities);
			oEdit.addToken(sToken);
		} else if (aEntities.Text === "") {
			aEntities = [];
		}

		this.fireEvent("selectionChange", {
			value: aEntities
		});

		return Field.prototype.setValue.apply(this, [aEntities]);
	};

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////
	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////


	TypeValueHelpHierarchy.prototype.onTokenUpdate = async function(oEvent) {
		await Promise.resolve();
		Field.prototype.setValue.apply(this, [
			this.getEdit().getTokens().map(oToken => oToken.data("entity"))
		]);
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	///////////////////////////////////////////// Overwritten Functions ////////////////////////////////////////////


	TypeValueHelpHierarchy.prototype.onValueHelp = function() {
		Log.error("[ValueHelp] onValueHelp must be overwritten");
	};

	return TypeValueHelpHierarchy;

});