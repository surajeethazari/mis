sap.ui.define(["mis/common/constants/constants", "sap/base/util/UriParameters"], function(constants, UriParameters) {
	"use strict";

	/* eslint-disable sap-no-localstorage */

	/////////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////////

	/* eslint-disable complexity */
	/**
	 * Creates a DOM element of the given type (tag name) from the given attribute object. If an
	 * attribute property is a string it is set on the element, if it is an object, a new sub element
	 * is created with the property-name as type. If an attribute property is an array of objects,
	 * several sub elements of the same type are created.
	 * This leads to the disadvantage that no element with several sub-elements of the same type that
	 * do not follow each other can not be created by this function.
	 *
	 * @param {string} sType Element type
	 * @param {map} mAttributes Map of attributes and child elements
	 * @param {string} sNamespace The namespace in which the element is created
	 * @returns {HTMLElement} The newly created html element
	 * @public
	 * @function
	 */
	function createElement(sType, mAttributes, sNamespace) {
		let oElement, i;

		sNamespace = (sNamespace === undefined && sType.toLowerCase() === "svg") ? "http://www.w3.org/2000/svg" : sNamespace;
		if (sNamespace) {
			oElement = document.createElementNS(sNamespace, sType);
		} else {
			oElement = document.createElement(sType);
		}

		for (let sName in mAttributes) {
			if ((sName === "style" || sName === "dataset") && typeof mAttributes[sName] === "object") {
				for (let sPropertyName in mAttributes[sName]) {
					if (!mAttributes[sName].hasOwnProperty(sPropertyName)) {
						continue;
					}
					oElement[sName][sPropertyName] = mAttributes[sName][sPropertyName];
				}
			} else if (sName === "classList" && Array.isArray(mAttributes[sName])) {
				for (i = 0; i < mAttributes[sName].length; ++i) {
					oElement.classList.add(mAttributes[sName][i]);
				}
			} else if (sName === "textContent") {
				// Text node
				oElement.appendChild(document.createTextNode(mAttributes[sName]));
			} else if (Array.isArray(mAttributes[sName])) {
				// Mutiple sub elements of same type
				for (i = 0; i < mAttributes[sName].length; ++i) {
					if (mAttributes[sName][i] instanceof Element) {
						oElement.appendChild(mAttributes[sName][i]);
					} else {
						oElement.appendChild(createElement(sName, mAttributes[sName][i], sNamespace));
					}
				}
			} else if (mAttributes[sName] instanceof Element) {
				oElement.appendChild(mAttributes[sName]);
			} else if (typeof mAttributes[sName] === "function") {
				// Event callback
				oElement.addEventListener(sName, mAttributes[sName]);
			} else if (typeof mAttributes[sName] === "object") {
				// Sub element
				oElement.appendChild(createElement(sName, mAttributes[sName], sNamespace));
			} else {
				// Attribute
				if (sName.indexOf("xlink:") === 0) {
					oElement.setAttributeNS("http://www.w3.org/1999/xlink", sName, mAttributes[sName]);
				} else {
					oElement.setAttribute(sName, mAttributes[sName]);
				}
			}
		}
		return oElement;
	}
	/* eslint-enable complexity */

	let e = createElement;

	let rReloadToken = /([\?&]{1})misUpdate=([0-9]*)/;

	/////////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////////

	class MisDebugTools {
		constructor() {
			this._updateCounter = 0;
			var oUriParameters = new UriParameters(window.location.href);
			this._config = {
				pos: {
					top: 5,
					right: 150
				},
				odata: {
					batch: oUriParameters.get("mis-batch") !== "false"
				},
				uiValidation: true
			};
			this._loadConfiguration();

			this._oDataModels = [];
			this._boundMove = this._move.bind(this);

			this._createContent();
		}

		get uiValidation() {
			return this._config.uiValidation;
		}

		register() {
			// Register in "constats"

			// Show
			/* eslint-disable sap-no-proprietary-browser-api */
			document.body.appendChild(this._container);
			/* eslint-enable sap-no-proprietary-browser-api */
		}

		hide() {
			if (this._container.parentNode) {
				this._container.parentNode.removeChild(this._container);
			}
		}

		reloadCSS() {
			this._updateCounter++;

			let oNodes = document.querySelectorAll("link[rel=\"stylesheet\"]");

			for (let i = 0; i < oNodes.length; ++i) {
				let url = oNodes[i].getAttribute("href");

				if (rReloadToken.test(url)) {
					let aMatches = rReloadToken.exec(url);
					url = url.replace(rReloadToken, aMatches[1] + "misUpdate=" + this._updateCounter);
				} else {
					url += (url.indexOf("?") >= 0 ? "&" : "?") + "misUpdate=" + this._updateCounter;
				}

				oNodes[i].setAttribute("href", url);
			}
		}

		changeBatchMode() {
			this._config.odata.batch = !this._config.odata.batch;

			this._chkBatchMode.checked = this._config.odata.batch;
			this._oDataModels.forEach(function(oModel) {
				oModel.setUseBatch(this._config.odata.batch);
			}.bind(this));

			this._storeConfiguration();
		}

		changeTextObjectValidation() {
			this._config.uiValidation = !this._config.uiValidation;
			this._chkUiValidation.checked = this._config.uiValidation;
			constants.RUNTIME.VALIDATE = this._config.uiValidation;
		}

		addODataModel(oModel) {
			this._oDataModels.push(oModel);
			oModel.setUseBatch(this._config.odata.batch);
		}

		/////////////////////////////////////////////////// Private Methods ///////////////////////////////////////////////////

		_createContent() {
			this._btnCssRefresh = this._createButton("↺", "Reload CSS", this.reloadCSS.bind(this));

			this._chkBatchMode = this._createCheckBox(
				this._config.odata.batch, "Batch Mode", this.changeBatchMode.bind(this)
			);
			this._chkUiValidation = this._createCheckBox(
				this._config.uiValidation, "UI Validation", this.changeTextObjectValidation.bind(this), {
					color: "red"
				}
			);



			this._btnMove = this._createButton("↔", "Move Tool Window");
			this._btnMove.addEventListener("mousedown", this._move.bind(this, true));
			this._btnMove.addEventListener("mouseup", this._move.bind(this, false));

			this._container = e("div", {
				style: {
					display: "flex",
					"align-content": "center",
					"justify-content": "space-between",

					position: "absolute",
					// width: "132px",
					height: "24px",
					padding: "2px",
					"z-index": "9999",
					"box-sizing": "border-box",

					border: "1px solid grey",
					"background-color": "white",

					"user-select": "none",

					top: this._config.pos.top + "px",
					right: this._config.pos.right + "px"
				},
				div: [
					this._btnCssRefresh,

					this._chkBatchMode,
					this._chkUiValidation,

					// last:
					this._btnMove
				]
			});
		}

		_move(start) {
			if (start === true) {
				document.addEventListener("mousemove", this._boundMove);
			} else if (start === false) {
				document.removeEventListener("mousemove", this._boundMove);
			} else if (start instanceof MouseEvent) {
				// move
				this._config.pos.top += start.movementY;
				this._config.pos.right -= start.movementX;

				this._container.style.top = this._config.pos.top + "px";
				this._container.style.right = this._config.pos.right + "px";

				this._storeConfiguration();
			}
		}

		_createButton(sIcon, sTooltip, fnOnClick) {
			return e("div", {
				style: {
					width: "16px",
					height: "16px",
					margin: "2px 4px",
					cursor: "pointer"
				},
				textContent: sIcon,
				title: sTooltip,
				click: fnOnClick
			});
		}

		_createCheckBox(bChecked, sTooltip, fnOnClick, mStyle) {
			const mCheckBox = {
				style: Object.assign({
					width: "14px",
					height: "14px",
					margin: "3px 4px",
					cursor: "pointer"
				}, mStyle),
				type: "checkbox",
				title: sTooltip,
				click: fnOnClick
			};

			if (bChecked) {
				mCheckBox.checked = "checked";
			}

			return e("input", mCheckBox);
		}

		_loadConfiguration() {
			let config;
			try {
				config = JSON.parse(window.localStorage.getItem("misdebugtools-config"));
				if (config) {
					this._config = config;
				}
			} catch (ex) {
				this._storeConfiguration();
			}
		}

		_storeConfiguration() {
			window.localStorage.setItem("misdebugtools-config", JSON.stringify(this._config));
		}

	}



	///////////////////////////////////////////////// Public Static Methods /////////////////////////////////////////////////

	//////////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////////


	return MisDebugTools;

});