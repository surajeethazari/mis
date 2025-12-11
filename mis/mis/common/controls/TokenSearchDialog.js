sap.ui.define([
	"./library", "sap/ui/core/Control", "sap/m/Text", "sap/m/Input", "mis/common/controls/Tokens"
], function(
	library, Control, Text, Input, Tokens
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let TokenSearchDialog = Control.extend("mis.common.controls.TokenSearchDialog", {

		metadata: {
			properties: {
				width: {
					type: "sap.ui.core.CSSSize",
					defaultValue: null
				},
				height: {
					type: "sap.ui.core.CSSSize",
					defaultValue: null
				},
				filterAnd: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				tokens: {
					type: "mis.common.controls.Tokens",
					multiple: true
				},
				_input: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				},
				_description: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				},
				_textOr: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			},
			events: {
				change: {}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sId = oControl.getId();
				let sTooltip = oControl.getTooltip_AsString();
				let sWidth = oControl.getWidth();
				let sHeight = oControl.getHeight();

				oRm.write("<div");
				oRm.writeControlData(oControl);

				oRm.addClass("misTagSearch");
				oRm.writeClasses();

				if (sWidth) {
					oRm.addStyle("width", sWidth);
				}
				if (sHeight) {
					oRm.addStyle("height", sHeight);
				}
				oRm.writeStyles();

				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				this.renderText(oRm, oControl);

				oRm.write("<div class=\"misTagSearchInput\">");
				oRm.renderControl(oControl.getAggregation("_input"));
				oRm.write("</div>");
				oRm.write("<button id=\"" + sId + "--btnadd\">Add</button>");

				this.renderTokens(oRm, oControl);

				oRm.write("</div>");

			},

			renderText: function(oRm, oControl) {
				oRm.write("<div class=\"misTagSearchText\">");
				oRm.renderControl(oControl.getAggregation("_description"));
				oRm.write("</div>");
			},

			renderTokens: function(oRm, oControl) {
				oRm.write("<div class=\"misTokens\">");
				oControl.getTokens().forEach(oRm.renderControl.bind(oRm));
				oRm.write("</div>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	TokenSearchDialog.prototype.init = function() {
		let sId = this.getId();
		this._oInput = new Input(sId + "--input", {
			placeholder: {
				path: "i18n>generalPlantFilterInputPlaceholder"
			}
		});
		this._oInput.attachSubmit(this._onInputChange.bind(this));
		this.setAggregation("_input", this._oInput);

		this.setAggregation("_description", new Text({
			text: {
				path: "i18n>generalPlantFilterDescription"
			}
		}));
	};

	TokenSearchDialog.prototype.onAfterRendering = function() {
		this.getDomRef("-btnadd").addEventListener("click", this._onInputChange.bind(this));
		this.fireEvent("change", {}); // Workaround so input-data can be saved even if the add-button is not clicked
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	TokenSearchDialog.prototype.addInputValue = function() {
		this._onInputChange();
	};

	TokenSearchDialog.prototype.getFocusDomRef = function() {
		return this._oInput.getFocusDomRef();
	};


	TokenSearchDialog.prototype.setFilterOperator = function(sOperator) {
		// Ignored. Always contains.
	};

	TokenSearchDialog.prototype.setFilterValues = function(vValue1, vValue2) {
		// vValue2 is always ignored
		if (Array.isArray(vValue1)) {
			this.destroyTokens();
			vValue1.map(function(sTag) {
				return new Tokens({
					key: sTag,
					text: sTag,
					"delete": this._onTokenDelete.bind(this)
				});
			}.bind(this)).forEach(this.addToken.bind(this));
		} else {
			this.addToken(new Tokens({
				key: vValue1,
				text: vValue1,
				"delete": this._onTokenDelete.bind(this)
			}));
		}
		this.fireEvent("change", {});
	};

	TokenSearchDialog.prototype.getFilterOperator = function() {
		return sap.ui.model.FilterOperator.Contains;
	};

	TokenSearchDialog.prototype.getFilterValues = function() {
		this._onInputChange(false);
		return this.getTokens().map(function(oToken) {
			// vValue2 is always ignored for contains filter
			return [oToken.getKey(), undefined];
		});
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	TokenSearchDialog.prototype._onInputChange = function(vEvent) {
		let tokenInput = this._oInput.getValue().split(";");
		let errorFound = false;
		let indexToRemove = [];
		this._oInput.setValueState(sap.ui.core.ValueState.None);

		for (let i = 0 && tokenInput; i < tokenInput.length; i++) {
			if (tokenInput[i].length > 4) {
				errorFound = true;
				indexToRemove.push(i);
			} else {
				let noSpaces = tokenInput[i].replace(/ +/, '');
				if (noSpaces !== "") {
					let isNum = /^\d+$/.test(noSpaces);
					if (isNum === false) {
						errorFound = true;
						indexToRemove.push(i);
					}
				}
			}
		}
		if (errorFound) {
			this._oInput.setValueState(sap.ui.core.ValueState.Error);
			this._oInput.setValueStateText("Invalid Input: Plant should be numeric & maximum 4 digits");
			for (let j = indexToRemove.length - 1; j >= 0; j--) {
				tokenInput.splice(indexToRemove[j], 1);
			}
		}
		tokenInput.filter(function(sTag) {
			return sTag && sTag.length > 0;
		}).map(function(sTag) {
			return new Tokens({
				key: sTag,
				text: sTag,
				"delete": this._onTokenDelete.bind(this)
			});
		}.bind(this)).forEach(this.addToken.bind(this));

		this._oInput.setValue("");

		if (vEvent !== false) {
			this.fireEvent("change", {});
		}
	};

	TokenSearchDialog.prototype._onSelectorChange = function(oEvent) {
		this.fireEvent("change", {});
	};

	TokenSearchDialog.prototype._onTokenDelete = function(oEvent) {
		oEvent.getParameter("token").destroy();
		this.fireEvent("change", {});
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return TokenSearchDialog;

});