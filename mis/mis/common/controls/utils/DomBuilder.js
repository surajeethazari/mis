sap.ui.define(["sap/ui/core/Control", "sap/base/Log"], function(Control, Log) {
	"use strict";

	/////////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////////

	/////////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////////

	function DomBuilder(oRm) {
		this._oRm = oRm;
		this._aPath = [];
	}

	///////////////////////////////////////////////// Public Static Methods /////////////////////////////////////////////////

	//////////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////////


	DomBuilder.prototype.start = function(sTag, mOptions) {
		this._oRm.write("<" + sTag);
		this._addTagOptions(mOptions);
		this._oRm.write(">");

		this._aPath.push(sTag);
		return this;
	};

	DomBuilder.prototype.endTag = function(vTag) {
		const sClosedTag = this._end();

		if (vTag) {
			if (!Array.isArray(vTag)) {
				vTag = [vTag];
			}
			if (vTag.indexOf(sClosedTag) === -1) {
				Log.error(
					"[DomBuilder] Tried to end \"" + vTag.join("\" or \"") + "\" but ended \"" + sClosedTag + "\""
				);
			}

		}

		return this;
	};

	DomBuilder.prototype.end = function() {
		this._end();
		return this;
	};

	/**
	 * Add a string or a control to the currently active cell/tag
	 *
	 * @param {string|string[]|sap.ui.core.Control|sap.ui.core.Control[]} vContent - The content of the cell
	 * @returns {DomBuilder} this-reference for method chaining
	 */
	DomBuilder.prototype.addContent = function(vContent) {
		if (!vContent) {
			// Allow empty cells
			return this;
		}

		if (Array.isArray(vContent)) {
			for (let i = 0; i < vContent.length; i++) {
				this.addContent(vContent[i]);
			}
		} else {
			if (vContent instanceof Control) {
				this._oRm.renderControl(vContent);
			} else if (typeof vContent === "string") {
				this._oRm.writeEscaped(vContent);
			} else if (vContent && vContent.type === "icon") {
				this._oRm.writeIcon(vContent.uri, vContent.classes, vContent.attributes);
			} else {
				Log.error("[DomBuilder] addContent only allows adding Controls or strings");
			}
		}
		return this;
	};

	//////////////////////////////////////////////////// Private Methods ///////////////////////////////////////////////////

	DomBuilder.prototype._addTagOptions = function(mOptions) {
		if (!mOptions) {
			return;
		}

		if (mOptions.control) {
			this._oRm.writeControlData(mOptions.control);
		} else if (mOptions.id) {
			this._oRm.writeAttributeEscaped(mOptions.id);
		}

		if (mOptions.classes) {
			if (Array.isArray(mOptions.classes)) {
				for (let i = 0; i < mOptions.classes.length; ++i) {
					this._oRm.addClass(mOptions.classes[i]);
				}
			} else {
				this._oRm.addClass(mOptions.classes);
			}
			this._oRm.writeClasses();
		}

		if (mOptions.styles) {
			const aKeys = Object.keys(mOptions.styles);
			for (let i = 0; i < aKeys.length; ++i) {
				this._oRm.addStyle(aKeys[i], mOptions.styles[aKeys[i]]);
			}
			this._oRm.writeStyles();
		}

		if (mOptions.attributes) {
			const aKeys = Object.keys(mOptions.attributes);
			for (let i = 0; i < aKeys.length; ++i) {
				this._oRm.writeAttributeEscaped(aKeys[i], mOptions.attributes[aKeys[i]]);
			}
		}

	};

	DomBuilder.prototype._end = function() {
		const sTag = this._aPath.pop();
		this._oRm.write("</" + sTag + ">");
		return sTag;
	};


	return DomBuilder;

});