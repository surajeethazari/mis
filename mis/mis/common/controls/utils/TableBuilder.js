sap.ui.define(["./DomBuilder"], function(DomBuilder) {
	"use strict";

	/////////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////////

	/////////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////////

	function TableBuilder() {
		DomBuilder.apply(this, arguments);
	}

	TableBuilder.prototype = new DomBuilder();

	///////////////////////////////////////////////// Public Static Methods /////////////////////////////////////////////////

	//////////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////////


	TableBuilder.prototype.startTable = function(mOptions) {
		return this.start("table", mOptions);
	};

	TableBuilder.prototype.endTable = function() {
		return this.endTag("table");
	};

	TableBuilder.prototype.startHead = function(mOptions) {
		return this.start("thead", mOptions);
	};

	TableBuilder.prototype.endHead = function() {
		return this.endTag("thead");
	};

	TableBuilder.prototype.startBody = function(mOptions) {
		return this.start("tbody", mOptions);
	};

	TableBuilder.prototype.endBody = function() {
		return this.endTag("tbody");
	};

	TableBuilder.prototype.startRow = function(mOptions) {
		return this.start("tr", mOptions);
	};

	TableBuilder.prototype.endRow = function() {
		return this.endTag("tr");
	};

	TableBuilder.prototype.startCell = function(mOptions) {
		if (mOptions && mOptions.header) {
			this.start("th", mOptions);
		} else {
			this.start("td", mOptions);
		}
		return this;
	};

	TableBuilder.prototype.endCell = function() {
		return this.endTag(["td", "th"]);
	};

	TableBuilder.prototype.cell = function(vContent, mOptions) {
		return this.startCell(mOptions).addContent(vContent).endCell();
	};

	//////////////////////////////////////////////////// Private Methods ///////////////////////////////////////////////////

	return TableBuilder;

});