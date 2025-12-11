sap.ui.define(["sap/ui/thirdparty/jquery", "sap/ui/core/Element"],
	function(jQuery, Element) {
		"use strict";

		return Element.extend("mis.common.controls.OrgHierarchyItem", {

			metadata: {
				properties: {
					"name": "string",
					"orgId": "string",
					"parentOrgId": "string"
				},
				aggregations: {},
				events: {}
			}

		});

	}
);