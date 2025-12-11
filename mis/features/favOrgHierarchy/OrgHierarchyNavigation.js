sap.ui.define([
	"sap/ui/core/Control", "sap/m/SearchField", "mis/common/controls/OrgHierarchy"
], function(
	Control, SearchField, OrgHierarchy
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const OrgHierarchyNavigation = Control.extend("mis.common.controls.navigation.OrgHierarchyNavigation", {

		metadata: {
			properties: {
				solutionID: {
					type: "string",
					defaultValue: null
				},
				orgUnitID: {
					type: "string",
					defaultValue: null
				}
			},
			aggregations: {
				searchField: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				},
				orgHierarchy: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			},
			events: {
				select: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				const sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misOrgHierarchyNavigation");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.writeStyles();
				oRm.write(">");

				oRm.renderControl(oControl.getAggregation("searchField"));
				oRm.renderControl(oControl.getAggregation("orgHierarchy"));

				oRm.write("</div>");
			}
		}

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	OrgHierarchyNavigation.prototype.init = function() {
		this._oSearchField = new SearchField({
			liveChange: this.onSearchChange.bind(this)
		});
		this._oSearchField.addStyleClass("misSearchField");
		this.setAggregation("searchField", this._oSearchField);

		this._oOrgHierarchy = new OrgHierarchy({
			orgUnitSelected: this.onOrgUnitSelect.bind(this),
			showSeparators: "None",
			collapseParent: false
		});
		this.setAggregation("orgHierarchy", this._oOrgHierarchy);
	};

	OrgHierarchyNavigation.prototype.onAfterRendering = function() {
		// Quickhack: Focus search when it is shown. This is not the correct event but correlates enough...
		setTimeout(this._oSearchField.focus.bind(this._oSearchField), 200);
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	OrgHierarchyNavigation.prototype.setSolutionID = function(sSolutionID) {
		const sOldValue = this.getProperty("solutionID");
		this.setProperty("solutionID", sSolutionID);
		if (sOldValue !== sSolutionID) {
			this.setOrgUnitID(null);
			this._loadData();
		}
		return this;
	};

	OrgHierarchyNavigation.prototype.setOrgUnitID = function(sOrgUnitID) {
		const sOldValue = this.getProperty("orgUnitID");
		this.setProperty("orgUnitID", sOrgUnitID);
		if (sOldValue !== sOrgUnitID) {
			this._loadData();
		}
		return this;
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////


	OrgHierarchyNavigation.prototype.onOrgUnitSelect = function(oEvent) {
		this.fireEvent("select", {
			orgUnit: oEvent.getParameter("selectedOrgUnit").OrgID
		});
		this._oOrgHierarchy.setSearchQuery("");
	};


	OrgHierarchyNavigation.prototype.onSearchChange = function(oEvent) {
		this._oOrgHierarchy.setSearchQuery(oEvent.getParameter("newValue"));
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	OrgHierarchyNavigation.prototype._loadData = function() {
		clearTimeout(this._iRefreshOrgHierarchyTimeout);
		this._iRefreshOrgHierarchyTimeout = setTimeout(() => {
			const sSolutionID = this.getSolutionID();
			if (sSolutionID) {
				this._oOrgHierarchy.setSelection(sSolutionID, this.getOrgUnitID(), false);
			}
		});
	};

	return OrgHierarchyNavigation;

});