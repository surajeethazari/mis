sap.ui.define([
	"./library", "./Field", "./utils/Utils", "./utils/ValueHelp",
	"sap/m/Column", "sap/m/ColumnListItem", "sap/m/Input", "sap/m/Label", "sap/m/Text",
	"sap/ui/model/Filter", "sap/base/Log",
	"mis/common/util/MISDevice"

], function(
	library, Field, Utils, ValueHelp,
	Column, ColumnListItem, Input, Label, Text,
	Filter, Log,
	MISDevice
) {
	"use strict";

	const mEmptyUser = {
		FirstName: "",
		LastName: ""
	};

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const Person = Field.extend("mis.common.controls.textobject.Person", {

		metadata: {
			properties: {
				initialValue: {
					type: "object",
					defaultvalue: {}
				}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span");
				oRm.writeControlData(oControl);
				oRm.addClass("misPerson");
				oRm.writeClasses();
				oRm.write(">");

				const bEditMode = oControl.getEditMode();
				const mValue = oControl._mValue;

				if (!bEditMode && mValue) {
					oRm.writeEscaped(mValue.FirstName + " " + mValue.LastName);
				} else {
					oRm.renderControl(oControl.getEdit());
				}

				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Person.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);
		this._resetInternalValue();

		this._fnValueHelpBound = this.onValueHelp.bind(this);
		this._fnInputValueChangedBound = this.inputValueChanged.bind(this);
		this._fnHandleSuggestBound = this.handleSuggest.bind(this);
		this._fnSuggestionItemSelectedBound = this.suggestionItemSelected.bind(this);

		this.setEdit(new Input({
			showValueHelp: true,
			valueHelpOnly: false,
			valueHelpRequest: this._fnValueHelpBound,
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
		}));
	};


	Person.prototype.clone = function() {
		const oClone = Field.prototype.clone.apply(this, arguments);
		const oEdit = oClone.getEdit();

		oClone._fnValueHelpBound = oClone.onValueHelp.bind(oClone);
		oEdit.detachEvent("valueHelpRequest", this._fnValueHelpBound);
		oEdit.attachEvent("valueHelpRequest", oClone._fnValueHelpBound);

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

	Person.prototype.setInitialValue = function(vValue) {
		this.setValueObject(vValue);
		return this.setProperty("initialValue", vValue);
	};



	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	Person.prototype.setValueObject = function(mValue) {
		const oEdit = this.getEdit();

		if (mValue && mValue.UserID) {
			// mValue is a user Entity
			mValue = Utils.cleanOdataObject(mValue);
			oEdit.setValue(mValue.FullName);

			this._mValue = mValue;
			this.setValue(this._mValue.UserID);
		} else {
			oEdit.setValue("");

			this._resetInternalValue(oEdit);
			this.setValue("");
		}

	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	Person.prototype.handleSuggest = function(oEvent) {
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

	Person.prototype.inputValueChanged = async function(oEvent) {
		const sInputValue = this.getEdit().getValue();
		const sCurrentValue = this._mValue ? this._mValue.FullName : "";

		if (sInputValue !== sCurrentValue) {
			this.setValueObject(null);
		}
	};

	Person.prototype.suggestionItemSelected = async function(oEvent) {
		const mUser = oEvent.getParameter("selectedRow").getBindingContext().getObject();
		this.setValueObject(mUser);
	};

	Person.prototype.onValueHelp = function(oEvent) {
		ValueHelp.show({
			id: "testingIDUserValueHelp",
			multiSelect: false,
			title: this.getTitle(),
			keys: ["UserID"],
			key: "UserID",
			descriptionKey: "FullName",
			tokenDisplayBehaviour: "descriptionOnly",
			densityClass: MISDevice.getContentDensityClass(),
			columns: [{
				title: "{i18n>generalName}",
				contentValue: "{FirstName} {LastName}"
			}, {
				title: "{i18n>generalEmail}",
				contentValue: "{Email}"
			}, {
				title: "{i18n>generalOrganizationalUnit}",
				contentValue: "{OrgName}"
			}],
			filterProperties: [
				"FirstName"
			],
			path: "/UserVHSet",
			currentTokens: [],
			models: {
				undefined: this.getModel(),
				"i18n": this.getModel("i18n")
			},
		}).then(function fnOk(vUser) {
			this.setValueObject(vUser);
		}.bind(this), function fnCancel() {
			// Do nothing on cancel
		});
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	Person.prototype._resetInternalValue = function(oEdit) {
		this._mValue = mEmptyUser;
	};


	return Person;

});