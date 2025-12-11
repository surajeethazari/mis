sap.ui.define([
	"sap/m/Breadcrumbs",
	"mis/common/constants/constants",
	"./library"
], function(Breadcrumbs, constants, library) {
	"use strict";

	/*
	 * custom control. extends sap.m.Breadcrumbs. adds a ignoreLastLink property that prevents the last link from being
	 * rendered.	
	 *
	 * needed because sometimes we show the last item from the service in the breadcrumb and sometimes not.
	 */
	let CustomBreadcrumbs = Breadcrumbs.extend("mis.common.controls.CustomBreadcrumbs", {
		metadata: {
			library: "mis.common.controls",
			properties: {
				ignoreLastLink: {
					type: "boolean",
					group: "Misc",
					defaultValue: false
				}
			}
		},



		renderer: {} //use default ColumnList renderer
	});

	CustomBreadcrumbs.prototype._getControlsForBreadcrumbTrail = function() {
		if (this._bControlDistributionCached && this._oDistributedControls) {
			return this._oDistributedControls.aControlsForBreadcrumbTrail;
		}

		let aLinks = this.getLinks();
		if (this.getIgnoreLastLink() && aLinks.length > 0) {
			aLinks.pop();
		}

		if (this.getCurrentLocationText()) {
			return aLinks.concat([this._getCurrentLocation()]);
		}
		return aLinks;
	};


	return CustomBreadcrumbs;
});