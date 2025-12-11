sap.ui.define([
	"./library", "sap/ui/core/Control", "sap/m/Text", "sap/m/Input", "sap/m/Token"
], function(
	library, Control, Text, Input, Token
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let TagSearch = Control.extend("mis.common.controls.TagSearch", {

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
					type: "sap.m.Token",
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
				_textAnd: {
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

				this.renderSelector(oRm, oControl);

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

			renderSelector: function(oRm, oControl) {
				let sId = oControl.getId();
				let bAnd = oControl.getFilterAnd();
				let sChecked = "checked=\"checked\" ";

				oRm.write("<div class=\"misTagSearchOptions\">");

				oRm.write(
					"<div>" +
					"<input id=\"" + sId + "--selectorOr\" name=\"operator\" type=\"radio\" " + (!bAnd ? sChecked :
						"") + "/>" +
					"<label for=\"" + sId + "--selectorOr\">" + oControl.getAggregation("_textOr").getText() +
					"</label>" + // Evil hack to use binding, I know...
					"</div>"
				);

				oRm.write(
					"<div>" +
					"<input id=\"" + sId + "--selectorAnd\" name=\"operator\" type=\"radio\" " + (bAnd ? sChecked :
						"") + "/>" +
					"<label for=\"" + sId + "--selectorAnd\">" + oControl.getAggregation("_textAnd").getText() +
					"</label>" +
					"</div>"
				);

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

	TagSearch.prototype.init = function() {
		let sId = this.getId();
		this._oInput = new Input(sId + "--input", {
			placeholder: {
				path: "i18n>generalTagFilterInputPlaceholder"
			}
		});
		this._oInput.attachSubmit(this._onInputChange.bind(this));
		this.setAggregation("_input", this._oInput);


		this.setAggregation("_description", new Text({
			text: {
				path: "i18n>generalTagFilterDescription"
			}
		}));
		this.setAggregation("_textAnd", new Text({
			text: {
				path: "i18n>generalTagFilterAndText"
			}
		}));
		this.setAggregation("_textOr", new Text({
			text: {
				path: "i18n>generalTagFilterOrText"
			}
		}));
	};

	TagSearch.prototype.onAfterRendering = function() {
		this.getDomRef("-btnadd").addEventListener("click", this._onInputChange.bind(this));
		this.getDomRef("-selectorOr").addEventListener("change", this._onSelectorChange.bind(this));
		this.getDomRef("-selectorAnd").addEventListener("change", this._onSelectorChange.bind(this));
		this.fireEvent("change", {}); // Workaround so input-data can be saved even if the add-button is not clicked
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	TagSearch.prototype.addInputValue = function() {
		this._onInputChange();
	};

	TagSearch.prototype.getFocusDomRef = function() {
		return this._oInput.getFocusDomRef();
	};


	TagSearch.prototype.setFilterOperator = function(sOperator) {
		// Ignored. Always contains.
	};

	TagSearch.prototype.setFilterValues = function(vValue1, vValue2) {
		// vValue2 is always ignored
		if (Array.isArray(vValue1)) {
			this.destroyTokens();
			vValue1.map(function(sTag) {
				return new Token({
					key: sTag,
					text: sTag,
					"delete": this._onTokenDelete.bind(this)
				});
			}.bind(this)).forEach(this.addToken.bind(this));
		} else {
			this.addToken(new Token({
				key: vValue1,
				text: vValue1,
				"delete": this._onTokenDelete.bind(this)
			}));
		}
		this.fireEvent("change", {});
	};

	TagSearch.prototype.getFilterOperator = function() {
		return sap.ui.model.FilterOperator.Contains;
	};

	TagSearch.prototype.getFilterValues = function() {
		this._onInputChange(false);
		return this.getTokens().map(function(oToken) {
			// vValue2 is always ignored for contains filter
			return [oToken.getKey(), undefined];
		});
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	TagSearch.prototype._onInputChange = function(vEvent) {
		this._oInput.getValue().split(";").filter(function(sTag) {
			return sTag && sTag.length > 0;
		}).map(function(sTag) {
			return new Token({
				key: sTag,
				text: sTag,
				delete: this._onTokenDelete.bind(this)
			});
		}.bind(this)).forEach(this.addToken.bind(this));

		this._oInput.setValue("");

		if (vEvent !== false) {
			this.fireEvent("change", {});
		}
	};

	TagSearch.prototype._onSelectorChange = function(oEvent) {
		this.setFilterAnd(!this.getDomRef("-selectorOr").checked);
		this.fireEvent("change", {});
	};

	TagSearch.prototype._onTokenDelete = function(oEvent) {
		oEvent.getParameter("token").destroy();
		this.fireEvent("change", {});
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	Token.prototype._tokenIconPress = function(oEvent) {
		let oParent = this.getParent();

		if (oParent.isA("sap.m.Tokenizer") && !oParent.getEnabled()) {
			return;
		}

		// fire "delete" event before Tokenizer's _onTokenDelete because the Tokenizer will destroy the token
		// and the token's delete handler will not be executed
		this.fireDelete({
			token: this
		});
		if (oParent.isA("sap.m.Tokenizer")) {
			oParent._onTokenDelete(this);
		}

		oEvent.preventDefault();
	};


	return TagSearch;

});