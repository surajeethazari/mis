sap.ui.define(["sap/ui/thirdparty/jquery", "sap/ui/core/Renderer", "sap/ui/core/library", "sap/m/LinkRenderer", "sap/ui/util/defaultLinkTypes"],
	function(jQuery, Renderer, coreLibrary, LinkRenderer, defaultLinkTypes) {
		"use strict";
		var TextDirection = coreLibrary.TextDirection;
		let BreakableLinkRenderer = Renderer.extend(LinkRenderer);

		BreakableLinkRenderer.renderText = function(oRm, oControl) {
			let sText = oControl.getText();
			if (sText) {
				let aLines = sText.split("\n");
				aLines.forEach(function(sLine, i) {
					if (i !== 0) {
						oRm.write("<br />");
					}
					oRm.writeEscaped(sLine);
				});
			}
		};

		/* This issue is happing due to pathch upgrade from 1.71.33 to 1.71.56
		So reverting to 1.71.33 implimention
		for oss 452312 (Comments opened from object via Explore).
		BCP incident 1570020625 */
		BreakableLinkRenderer.render = function(oRm, oControl) {
			var sTextDir = oControl.getTextDirection(),
				sTextAlign = Renderer.getTextAlign(oControl.getTextAlign(), sTextDir),
				bShouldHaveOwnLabelledBy = oControl._determineSelfReferencePresence(),
				sHref = oControl.getHref(),
				sRel = defaultLinkTypes(oControl.getRel(), oControl.getTarget()),
				oAccAttributes = {
					role: sHref ? "" : "button",
					labelledby: bShouldHaveOwnLabelledBy ? {
						value: oControl.getId(),
						append: true
					} : undefined
				},
				bIsValid = sHref && oControl._isHrefValid(sHref),
				bEnabled = oControl.getEnabled();

			// Link is rendered as a "<a>" element
			oRm.openStart("a", oControl);

			oRm.class("sapMLnk");
			if (oControl.getSubtle()) {
				oRm.class("sapMLnkSubtle");

				//Add aria-describedby for the SUBTLE announcement
				if (oAccAttributes.describedby) {
					oAccAttributes.describedby += " " + oControl._sAriaLinkSubtleId;
				} else {
					oAccAttributes.describedby = oControl._sAriaLinkSubtleId;
				}
			}

			if (oControl.getEmphasized()) {
				oRm.class("sapMLnkEmphasized");

				//Add aria-describedby for the EMPHASIZED announcement
				if (oAccAttributes.describedby) {
					oAccAttributes.describedby += " " + oControl._sAriaLinkEmphasizedId;
				} else {
					oAccAttributes.describedby = oControl._sAriaLinkEmphasizedId;
				}
			}

			if (!bEnabled) {
				oRm.class("sapMLnkDsbl");
				oRm.attr("disabled", "true");
				// no need for aria-disabled if a "disabled" attribute is in the DOM
				oAccAttributes.disabled = null;
			} else {
				oRm.attr("tabindex", oControl._getTabindex());
			}

			if (oControl.getWrapping()) {
				oRm.class("sapMLnkWrapping");
			}

			if (oControl.getTooltip_AsString()) {
				oRm.attr("title", oControl.getTooltip_AsString());
			}

			/* set href only if link is enabled - BCP incident 1570020625 */
			if (bIsValid && bEnabled) {
				oRm.attr("href", sHref);
			}

			if (oControl.getTarget()) {
				oRm.attr("target", oControl.getTarget());
			}

			if (sRel) {
				oRm.attr("rel", sRel);
			}

			if (oControl.getWidth()) {
				oRm.style("width", oControl.getWidth());
			} else {
				oRm.class("sapMLnkMaxWidth");
			}

			if (sTextAlign) {
				oRm.style("text-align", sTextAlign);
			}

			// check if textDirection property is not set to default "Inherit" and add "dir" attribute
			if (sTextDir !== TextDirection.Inherit) {
				oRm.attr("dir", sTextDir.toLowerCase());
			}

			oRm.accessibilityState(oControl, oAccAttributes);
			// opening <a> tag
			oRm.openEnd();

			if (this.writeText) {
				this.writeText(oRm, oControl);
			} else {
				this.renderText(oRm, oControl);
			}

			oRm.close("a");
		};

		return BreakableLinkRenderer;
	},
	/* bExport= */
	true
);