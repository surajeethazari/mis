sap.ui.define([
	"sap/m/Token"
], function(
	Token
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Tokens = Token.extend("mis.common.controls.Tokens", {
		metadata: {},
		renderer: "sap.m.TokenRenderer"
	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////
	Tokens.prototype.init = function() {
		Token.prototype.init.apply(this, arguments);
	};

	Tokens.prototype._tokenIconPress = function(oEvent) {
		// fire "delete" event before Tokenizer's _onTokenDelete because the Tokenizer will destroy the token
		// and the token's delete handler will not be executed
		this.fireDelete({
			token: this
		});

		oEvent.preventDefault();
	};

	return Tokens;

});