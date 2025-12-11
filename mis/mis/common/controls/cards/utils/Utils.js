/* eslint-disable complexity */
sap.ui.define(["../library"], function(library) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	/**
	 * @class
	 * @name mis.common.controls.cards.utils.Utils
	 * @public
	 */
	let Utils = {
		//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

		/**
		 * Searches for the nearest View in the Control-Tree above the given object. If the object is a view then
		 * it will be returned directly.
		 *
		 * @param {sap.ui.core.Control} oObject The control from which to start the search
		 * @returns {sap.ui.core.mvc.View} The next view in the Control-Tree
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#findView
		 */
		findView: function(oObject) {
			let oParent = oObject;

			while (!(oParent instanceof sap.ui.core.mvc.View) && oParent.getParent) {
				oParent = oParent.getParent();
			}

			return oParent;
		},

		/**
		 * Returns a renderer with the given classname (namespace) that renders a div with the given HTML class name, a
		 * height of 100% and a width of 100%
		 *
		 * @param {string} sClassName The name of the renderer class including namespace (like sap.ui.xxx.YyyRenderer)
		 * @param {string} sHTMLClass Space separated list of HTML classes for the rendered div
		 * @returns {object} A SAPUI5-Renderer that creates a sigle div
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#divRenderer
		 */
		divRenderer: function(sClassName, sHTMLClass) {
			return Utils.extend({}, sClassName, {
				render: function(oRm, oControl) {
					let sTooltip = oControl.getTooltip_AsString();
					oRm.write("<div");
					oRm.writeControlData(oControl);
					if (sTooltip) {
						oRm.write(" title=\"");
						oRm.writeEscaped(sTooltip);
						oRm.write("\"");
					}
					oRm.addClass(sHTMLClass);
					oRm.writeClasses();
					oRm.addStyle("height", "100%");
					oRm.addStyle("width", "100%");
					oRm.writeStyles();
					oRm.write(">");

					oRm.write("</div>");
				}
			});
		},

		/**
		 * Creates a mutator (setter) method for a UI5 Element (so also Control) for the given property that, in
		 * addition to setting the property value on the control instance without invalidation, also changes the
		 * Element's DOM by setting the textContent of the dom node described by the given selector string.
		 *
		 * @param {string} sPropertyName The name of the Element property
		 * @param {string} sDomSelector The selector for the DOM node that should be changed
		 * @returns {function} The mutator/setter method for the given property
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#ui5DomTextSetter
		 */
		ui5DomTextSetter: function(sPropertyName, sDomSelector) {
			return function(sValue) {
				let oDom = this.getDomRef();
				if (oDom) {
					let oPropertyDom = oDom.querySelector(sDomSelector);
					if (oPropertyDom) {
						oPropertyDom.textContent = sValue;
					}
				}
				return this.setProperty(sPropertyName, sValue, true);
			};
		},

		/**
		 * Returns a method that delegates to the private member this the given name by calling the given method on it.
		 *
		 * @param {string} sPrivateMemberName The name of the private member on the class instance where the method shall be called
		 * @param {string} sMethodName The name of the method on the private member that shall be called
		 * @returns {any} Whatever the called method returns
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#ui5Delegator
		 */
		ui5Delegator: function(sPrivateMemberName, sMethodName) {
			return function() {
				return this[sPrivateMemberName][sMethodName].apply(this[sPrivateMemberName], arguments);
			};
		},

		/////////////////////////////////////////////////// DOM Utils //////////////////////////////////////////////////

		/**
		 * Removes all child nodes from the given Node
		 *
		 * @param {Node} oNode The html node to be cleared
		 * @returns {oNode} The original empty node
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#clearDom
		 */
		clearDom: function(oNode) {
			while (oNode.childNodes.length > 0) {
				oNode.removeChild(oNode.childNodes[0]);
			}
			return oNode;
		},

		/**
		 * Creates a simple div containing text
		 *
		 * @param {string} [sText] The text content
		 * @returns {HTMLElement} The newly created div element
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#createDiv
		 */
		createDiv: function(sText) {
			let oDiv = document.createElement("div");

			if (sText) {
				oDiv.appendChild(document.createTextNode(sText));
			}

			return oDiv;
		},

		/**
		 * Creates a DOM element of the given type (tag name) from the given attribute object. If an
		 * attribute property is a string it is set on the element, if it is an object, a new sub element
		 * is created with the property-name as type. If an attribute property is an array of objects,
		 * several sub elements of the same type are created.
		 * This leads to the disadvantage that no element with several sub-elements of the same type that
		 * do not follow each other can not be created by this function.
		 *
		 *
		 * @param {string} sType Element type
		 * @param {map} mAttributes Map of attributes and child elements
		 * @param {string} sNamespace The namespace in which the element is created
		 * @returns {HTMLElement} The newly created html element
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#createElement
		 */
		createElement: function(sType, mAttributes, sNamespace) {
			let oElement;

			if (sNamespace === undefined) {
				if (sType.toLowerCase() === "svg") {
					sNamespace = "http://www.w3.org/2000/svg";
				} else {
					sNamespace = null;
				}
			}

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
					for (let i = 0; i < mAttributes[sName].length; ++i) {
						oElement.classList.add(mAttributes[sName][i]);
					}
				} else if (sName === "textContent") {
					// Text node
					oElement.appendChild(document.createTextNode(mAttributes[sName]));
				} else if (Array.isArray(mAttributes[sName])) {
					// Mutiple sub elements of same type
					for (let i = 0; i < mAttributes[sName].length; ++i) {
						if (mAttributes[sName][i] instanceof Element) {
							oElement.appendChild(mAttributes[sName][i]);
						} else {
							oElement.appendChild(Utils.createElement(sName, mAttributes[sName][i], sNamespace));
						}
					}
				} else if (mAttributes[sName] instanceof Element) {
					oElement.appendChild(mAttributes[sName]);
				} else if (typeof mAttributes[sName] === "function") {
					// Event callback
					oElement.addEventListener(sName, mAttributes[sName]);
				} else if (typeof mAttributes[sName] === "object") {
					// Sub element
					oElement.appendChild(Utils.createElement(sName, mAttributes[sName], sNamespace));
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
		},


		////////////////////////////////////////////////// OData Utils /////////////////////////////////////////////////

		/**
		 * Returns a promise that resolves when the binding exists and received data.
		 *
		 * @param {sap.ui.base.ManagedObject} oManagedObject The ManagedObject on which to wait for the binding
		 * @param {string} [sAggregationName] The name of the aggregation. If not given the ElementBinding is used
		 * @returns {Promise} A promise that resolved when the bidning is available and received data
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#bindingGotData
		 */
		bindingGotData: function(oManagedObject, sAggregationName) {
			return new Promise(function(fnResolve, fnReject) {
				let oBinding = sAggregationName ? oManagedObject.getBinding(sAggregationName) : oManagedObject
					.getElementBinding();
				let fnContextChange = function(fnGotData) {
					oBinding = sAggregationName ? oManagedObject.getBinding(sAggregationName) : oManagedObject
						.getElementBinding();
					if (oBinding) {
						this.getView().detachEvent("modelContextChange", fnContextChange);
						oBinding.attachDataReceived(fnGotData);
					}
				};

				if (oBinding) {
					oBinding.attachDataReceived(fnResolve);
				} else {
					this.getView().attachEvent("modelContextChange", fnContextChange.bind(null, fnResolve));
				}
			});
		},

		/**
		 * Promisified version of sap.ui.model.odata.v2.ODataModel.read()
		 *
		 * @param {sap.ui.model.odata.v2.ODataModel} oModel The ODataModel to use for the read operation
		 * @param {string} sPath The path to be read by the model
		 * @param {map} [mOptions] Optional options for the OData read call
		 * @returns {Promise} A promise that resolves with the received data or rejects with the error from the model
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#readOData
		 */
		readOData: function(oModel, sPath, mOptions) {
			return new Promise(function(fnResolve, fnReject) {
				oModel.read(sPath, Utils.extend(mOptions, {
					success: function(mData) {
						fnResolve(mData);
						if (mOptions && mOptions.success) {
							mOptions.success(mData);
						}
					},
					error: function(oError) {
						fnReject(oError);
						if (mOptions && mOptions.error) {
							mOptions.error(oError);
						}
					}
				}));
			});
		},


		/**
		 * Updates or creates an entry in a set using the sap.ui.model.odata.v2.ODataModel
		 *
		 * @param {sap.ui.model.odata.v2.ODataModel} oModel The ODataModel to use
		 * @param {string} sSetPath The path of the set in which the entry is or should be created
		 * @param {string} sId The full ID of the entry as it appears in the OData path between brackets
		 * @param {map} mData The OData payload
		 * @returns {Promise} A promise that resolves with the received data or rejects with the error from the model
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#updateOrCreateOdata
		 */
		updateOrCreateOdata: function(oModel, sSetPath, sId, mData) {
			return new Promise(function(fnResolve, fnReject) {
				oModel.update(sSetPath + "('" + sId + "')", mData, {
					success: fnResolve(),
					error: function() {
						oModel.create(sSetPath, mData, {
							success: fnResolve(),
							error: fnReject()
						});
					}
				});
			});
		},


		///////////////////////////////////////////////// Object Utils /////////////////////////////////////////////////

		/**
		 * indexOf replacement for array like objects like NodeList or HTMLCollection
		 *
		 * @param {any} oNeedle The object to search for
		 * @param {object} oHaystack The array-like object to search in
		 * @returns {int} The position of the needle in the haystack or -1 if not found.
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#indexOf
		 */
		indexOf: function(oNeedle, oHaystack) {
			for (let i = 0; i < oHaystack.length; ++i) {
				if (oNeedle === oHaystack[i]) {
					return i;
				}
			}
			return -1;
		},

		/**
		 * Creates a new object with the properties from the given object copied into it (shallow copy). If a name is
		 * given jQuery.sap.getObject is used to create the new object in the namespace. If a seconds object is given,
		 * its content will be copied (shalllow) to the new object potentially overwriting existing ones.
		 *
		 * @param {object} oObject The object to be copied into a new one
		 * @param {string} [sGlobalName] The name (including namespace) of the new object. This argument can be left out.
		 * @param {object} [oExtension] An optional object to extend (and overwrite) the properties of the first one
		 * @param {boolean} [bDeep] Whether to recursively copy objects. Warning: It will break with circular references
		 * @returns {object} The resulting new object
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#extend
		 */
		extend: function(oObject, sGlobalName, oExtension, bDeep) {
			if (oExtension === undefined && typeof sGlobalName !== "string") {
				oExtension = sGlobalName;
				sGlobalName = undefined;
			}

			let oNewObject = sGlobalName ? jQuery.sap.getObject(sGlobalName, 0) : {};
			// TODO: Do we need to clear the object in case it already existed unter the global name?

			if (oObject) {
				// Shallow copy
				Object.keys(oObject).forEach(function(sKey) {
					if (bDeep && oObject[sKey] && typeof oObject[sKey] === "object") {
						oNewObject[sKey] = Utils.extend(oObject[sKey], undefined, undefined, true);
					} else {
						oNewObject[sKey] = oObject[sKey];
					}
				});
			}

			if (oExtension) {
				// Shallow extend
				Object.keys(oExtension).forEach(function(sKey) {
					if (bDeep && oExtension[sKey] && typeof oExtension[sKey] === "object") {
						oNewObject[sKey] = Utils.extend(oExtension[sKey], undefined, undefined, true);
					} else {
						oNewObject[sKey] = oExtension[sKey];
					}
				});
			}

			return oNewObject;
		},


		/**
		 * Short form of Utils.extend(oObject, sGlobalName, oExtension, true)
		 *
		 * @param {object} oObject The object to be copied into a new one
		 * @param {string} [sGlobalName] The name (including namespace) of the new object. This argument can be left out.
		 * @param {object} [oExtension] An optional object to extend (and overwrite) the properties of the first one
		 * @returns {object} The resulting new object
		 * @public
		 * @function
		 * @name mis.common.controls.cards.utils.Utils#extendDeep
		 */
		extendDeep: function(oObject, sGlobalName, oExtension) {
			return Utils.extend(oObject, sGlobalName, oExtension, true);
		}

		///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

		/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	};

	return Utils;

});