sap.ui.define(["sap/ui/thirdparty/jquery", "./CalloutBase", "./library"],
	function(jQuery, CalloutBase, library) {
		"use strict";

		/**
		 * Constructor for a new Callout. This is a clone of the deprecated commons.Callout
		 *
		 * @param {string} [sId] ID for the new control, generated automatically if no ID is given
		 * @param {object} [mSettings] Initial settings for the new control
		 *
		 * @class
		 * Callout is a small popup with some useful information and links that is shown when a mouse is hovered over a specific view element.
		 * @extends ./CalloutBase
		 **/
		let Callout = CalloutBase.extend("mis.common.controls.Callout", /** @lends mis.common.controls.Callout.prototype */ {
			metadata: {

				aggregations: {

					/**
					 * Determines the content of the Callout
					 */
					content: {
						type: "sap.ui.core.Control",
						multiple: true,
						singularName: "content"
					}
				}
			}
		});

		///**
		// * This file defines behavior for the Callout control
		// */

		return Callout;

	}, /* bExport= */ true);