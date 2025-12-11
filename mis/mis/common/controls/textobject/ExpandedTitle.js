sap.ui.define(["./library", "./Field", "./utils/Utils", "sap/m/TextArea"], function(library, Field, Utils, TextArea) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const ExpandedTitle = Field.extend("mis.common.controls.textobject.Text", {

		metadata: {
			properties: {
				"expanded": {
					type: "boolean",
					defaultValue: false
				},
				"editMode": {
					type: "boolean",
					defaultValue: false
				},
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<span style='position: relative'");
				oRm.writeControlData(oControl);
				oRm.addClass("misText");
				oRm.writeClasses();
				oRm.write(">");

				oRm.renderControl(oControl.getContentControl());

				oRm.write("</span>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ExpandedTitle.prototype.init = function() {
		Field.prototype.init.apply(this, arguments);
		this.oControl = new TextArea({
			width: "100%",
			rows: 5,
			valueLiveUpdate: true,
			liveChange: oEvent => {
				this.setProperty("value", oEvent.getParameter("value"), true);
			}
		});

		Utils.delegateSetProperty(this, "editMode", this.oControl, "editable");
		this.setDisplay(this.oControl);
		this._initExpandButton();

	};


	ExpandedTitle.prototype.onAfterRendering = function() {
		Field.prototype.onAfterRendering.apply(this, arguments);
		this.oControl.setRows(5);
		this.setProperty("expanded", false, true);
		if (!this.getEditMode()) {
			let oDom = this.getDomRef();
			this._oButtonExpand.textContent = "\ue1b8";
			oDom.insertBefore(this._oButtonExpand, oDom.children[0]);
		}
	};




	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	ExpandedTitle.prototype.setValue = function(sValue) {
		this.getDisplay().setValue(sValue);
		return this.setProperty("value", sValue, true);
	};

	ExpandedTitle.prototype.setExpanded = function(bExpanded) {
		if (bExpanded) {
			this._oButtonExpand.textContent = "\ue1b9"; // Collapse ("sap-icon://drill-up")
			this.oControl.setRows(10);
		} else {
			this._oButtonExpand.textContent = "\ue1b8"; // Expand ("sap-icon://drill-down")
			this.oControl.setRows(5);
		}

		this.setProperty("expanded", bExpanded, true);

		return this;
	};


	ExpandedTitle.prototype.setEditMode = function(iValue) {
		this.setProperty("editMode", iValue, true);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	ExpandedTitle.prototype._onExpandToggle = function(oEvent) {
		oEvent.preventDefault();
		this.setExpanded(!this.getExpanded());
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////
	ExpandedTitle.prototype._initExpandButton = function() {
		this._oButtonExpand = document.createElement("button");
		this._oButtonExpand.classList.add("misActionButton"); // TODO: Move to it's own class
		this._oButtonExpand.style["font-family"] = "SAP-icons";
		this._oButtonExpand.style["position"] = "absolute";
		this._oButtonExpand.style["top"] = "-1.85rem";
		this._oButtonExpand.style["right"] = "0";
		this._oButtonExpand.style["z-index"] = "1";

		this._oButtonExpand.style["width"] = "1.85rem";
		this._oButtonExpand.style["height"] = "1.85rem";
		this._oButtonExpand.style["line-height"] = "1.75rem";
		this._oButtonExpand.style["font-size"] = "1rem";

		this._oButtonExpand.textContent = "\ue1b8"; // Expand ("sap-icon://drill-down")
		// this._oButtonExpand.textContent = "\ue1b9"; // Collapse ("sap-icon://drill-up")
		this._oButtonExpand.addEventListener("click", this._onExpandToggle.bind(this));
		this._oButtonExpand.addEventListener("touchend", this._onExpandToggle.bind(this));
	};




	return ExpandedTitle;

});