sap.ui.define([
	"./library", "./Field",
	"./utils/Utils", "./utils/ValueHelp",
	"sap/m/Column", "sap/m/ColumnListItem", "sap/m/Label", "sap/m/MultiInput", "sap/m/Text", "sap/m/Token",
	"sap/ui/model/Filter", "sap/base/Log",
	"mis/common/util/MISDevice"
], function(
	library, Field,
	Utils, ValueHelp,
	Column, ColumnListItem, Label, MultiInput, Text, Token,
	Filter, Log,
	MISDevice
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const PersonMulti = Field.extend("mis.common.controls.textobject.PersonMulti", {

		metadata: {
			properties: {}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misPersonMulti");
				oRm.writeClasses();
				oRm.write(">");

				if (!oControl.getEditMode()) {
					const aValue = oControl.getValue() || [];
					oRm.writeEscaped(aValue.map(oValue => oValue.FullName).join(", "));
				} else {
					oRm.renderControl(oControl.getEdit());
				}

				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	PersonMulti.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);
		this.setProperty("value", []); // Default value 

		this._fnValueHelpBound = this.onValueHelp.bind(this);
		this._fnTokenUpdateBound = this.onTokenUpdate.bind(this);
		this._fnInputValueChangedBound = this.inputValueChanged.bind(this);
		this._fnHandleSuggestBound = this.handleSuggest.bind(this);
		this._fnSuggestionItemSelectedBound = this.suggestionItemSelected.bind(this);

		const oEdit = new MultiInput({
			showValueHelp: true,
			valueHelpOnly: false,
			valueHelpRequest: this._fnValueHelpBound,
			tokenUpdate: this._fnTokenUpdateBound,
			change: this._fnInputValueChangedBound,
			showSuggestion: true,
			showTableSuggestionValueHelp: false,
			suggest: this._fnHandleSuggestBound,
			maxSuggestionWidth: "500px",
			suggestionRows: {
				path: "/UserVHSet",
				template: new ColumnListItem({
					cells: [
						new Text({
							text: "{FullName}"
						}),
						new Text({
							text: "{Email}"
						}),
						new Text({
							text: "{OrgName}"
						})
					]
				})
			},
			suggestionItemSelected: this._fnSuggestionItemSelectedBound,
			suggestionColumns: [
				new Column({
					header: new Label({
						text: "{i18n>generalName}"
					})
				}),
				new Column({
					header: new Label({
						text: "{i18n>generalEmail}"
					})
				}),
				new Column({
					header: new Label({
						text: "{i18n>generalOrganizationalUnit}"
					})
				})
			]
		});
		this.setEdit(oEdit);
	};


	PersonMulti.prototype.clone = function() {
		const oClone = Field.prototype.clone.apply(this, arguments);
		const oEdit = oClone.getEdit();

		oClone._fnValueHelpBound = oClone.onValueHelp.bind(oClone);
		oEdit.detachEvent("valueHelpRequest", this._fnValueHelpBound);
		oEdit.attachEvent("valueHelpRequest", oClone._fnValueHelpBound);

		oClone._fnTokenUpdateBound = oClone.onTokenUpdate.bind(oClone);
		oEdit.detachEvent("tokenUpdate", this._fnTokenUpdateBound);
		oEdit.attachEvent("tokenUpdate", oClone._fnTokenUpdateBound);

		oClone._fnInputValueChangedBound = oClone.inputValueChanged.bind(oClone);
		oEdit.detachEvent("change", this._fnInputValueChangedBound);
		oEdit.attachEvent("change", oClone._fnInputValueChangedBound);

		oClone._fnHandleSuggestBound = oClone.handleSuggest.bind(oClone);
		oEdit.detachEvent("suggest", this._fnHandleSuggestBound);
		oEdit.attachEvent("suggest", oClone._fnHandleSuggestBound);

		oClone._fnSuggestionItemSelectedBound = oClone.suggestionItemSelected.bind(oClone);
		oEdit.detachEvent("suggestionItemSelected", this._fnSuggestionItemSelectedBound);
		oEdit.attachEvent("suggestionItemSelected", oClone._fnSuggestionItemSelectedBound);

		return oClone;
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	PersonMulti.prototype.setValue = function(aValues) {
		if (aValues && aValues.length > 0 && typeof aValues[0] === "string") {
			// The given values contain the path oth the data
			const oModel = this.getModel();
			aValues = aValues.map(sPath => Utils.cleanOdataObject(oModel.getProperty("/" + sPath)));
		} else if (aValues && aValues.length > 0 && aValues[0] instanceof Token) {
			aValues = aValues.map(oToken => oToken.data("row"));
		}

		const oEdit = this.getEdit();
		oEdit.destroyTokens();

		aValues = aValues || [];
		aValues.forEach(mValue => {
			const oToken = new Token({
				key: mValue.UserID,
				text: mValue.FullName
			});
			oToken.data("row", mValue);
			oEdit.addToken(oToken);
			oEdit.pendingChanges = false;
		});

		return Field.prototype.setValue.apply(this, [aValues]);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	PersonMulti.prototype.handleSuggest = function(oEvent) {
		const oBinding = oEvent.getSource().getBinding("suggestionRows");
		if (!oBinding) {
			Log.error("[Person Field] Binding for suggestions not available.");
			return;
		}

		const sTerm = oEvent.getParameter("suggestValue");
		if (sTerm) {
			oBinding.filter([
				// Magic filter "FirstName". Backend searches in all relevant fields except UserID. :-/
				new Filter("FirstName", sap.ui.model.FilterOperator.Contains, sTerm)
				// new Filter({
				// 	filters: [
				// 		// Magic filter "FirstName". Backend searches in all relevant fields except UserID. :-/
				// 		new Filter("FirstName", sap.ui.model.FilterOperator.Contains, sTerm),
				// 		new Filter("UserID", sap.ui.model.FilterOperator.Contains, sTerm)
				// 	],
				// 	and: false
				// })
			]);
		} else {
			oBinding.filter([]);
		}
	};

	PersonMulti.prototype.inputValueChanged = async function(oEvent) {
		const sInputValue = this.getEdit().getValue();

		const aRows = this.getEdit().getSuggestionRows();
		if (aRows.length === 1) {
			const oContext = aRows[0].getBindingContext();
			if (oContext) {
				const mUser = oContext.getObject();
				if (sInputValue === mUser.UserID) {
					this.setValue(this.getValue().concat(mUser));
				}
			}
		}
		oEvent.getSource().setValue("");
	};

	PersonMulti.prototype.suggestionItemSelected = async function(oEvent) {
		const mUser = oEvent.getParameter("selectedRow").getBindingContext().getObject();
		oEvent.getSource().setValue("");
		this.setValue(this.getValue().concat(mUser));
		this.getEdit().pendingChanges = true;
	};

	PersonMulti.prototype.onTokenUpdate = async function(oEvent) {
		await Promise.resolve(); // Wait for the event to actually have changed the tokens (oEvent no longer valid after this point)
		this.setValue(this.getEdit().getTokens());
		this.getEdit().pendingChanges = true;
	};

	PersonMulti.prototype.onValueHelp = function(oEvent) {
		let oTitle = this.getTitle();
		if (oTitle === "") {
			oTitle = "Users";
		}

		ValueHelp.show({
			id: "testingIDUserValueHelp",
			multiSelect: true,
			title: oTitle,
			keys: ["UserID"],
			key: "UserID",
			descriptionKey: "FullName",
			tokenDisplayBehaviour: "descriptionOnly",
			densityClass: MISDevice.getContentDensityClass(),
			columns: [{
				title: "Name",
				contentValue: "{FullName}"
			}, {
				title: "Email",
				contentValue: "{Email}"
			}, {
				title: "Organizational Unit",
				contentValue: "{OrgName}"
			}],
			filterProperties: [
				"FirstName"
			],
			path: "/UserVHSet",
			currentTokens: this.getEdit().getTokens(),
			models: {
				"undefined": this.getModel()
			},
		}).then(function fnOk(oUser) {
			this.setValue(oUser);
		}.bind(this), function fnCancel() {
			// Do nothing on cancel
		});
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return PersonMulti;

});