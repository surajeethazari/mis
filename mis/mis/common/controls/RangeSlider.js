/*
	This is merely a wrapper for the broken sap.m.Rangeslider. At least in 1.52 the Rangeslider breaks when some of
	its properties are set to a non-default value ("breaks" means it throws exceptions).
*/
sap.ui.define(["./library", "sap/ui/core/Control", "sap/m/RangeSlider"], function(library, Control, MRangeSlider) {
	"use strict";


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let RangeSlider = Control.extend("mis.common.controls.RangeSlider", {

		metadata: {
			properties: {
				visible: { // Overwriting "visible" so the renderer is called when invisible
					type: "boolean",
					defaultValue: true
				},
				beginLabel: {
					type: "string",
					defaultValue: ""
				},
				endLabel: {
					type: "string",
					defaultValue: ""
				},
				handle1Tooltip: {
					type: "string",
					defaultValue: ""
				},
				handle2Tooltip: {
					type: "string",
					defaultValue: ""
				}
			},
			aggregations: {
				"_slider": {
					type: "sap.m.RangeSlider",
					multiple: false,
					visibility: "hidden"
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sTooltip = oControl.getTooltip_AsString();
				let bVisible = oControl.getVisible();

				let sBeginLabel = oControl.getBeginLabel();
				let sEndLabel = oControl.getEndLabel();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misRangeSlider");
				oRm.writeClasses();
				oRm.addStyle("visibility", bVisible ? "visible" : "hidden");
				oRm.writeStyles();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				oRm.write("<div class=\"misRangeSliderLabels\">");
				oRm.write("<span>");
				oRm.writeEscaped(sBeginLabel);
				oRm.write("</span>");
				oRm.write("<span>");
				oRm.writeEscaped(sEndLabel);
				oRm.write("</span>");
				oRm.write("</div>");

				oRm.renderControl(oControl.getAggregation("_slider"));

				oRm.write("</div>");
			}
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RangeSlider.prototype.init = function() {
		this._oSlider = new MRangeSlider({
			showHandleTooltip: false,
			enableTickmarks: true
		});
		this.setAggregation("_slider", this._oSlider);
	};

	RangeSlider.prototype.onAfterRendering = function() {
		this._updateTooltips();
	};


	////////////////////////////////////////////// Delegated Methods //////////////////////////////////////////////

	RangeSlider.prototype.setEnabled = function(vValue) {
		return this._oSlider.setEnabled(vValue);
	};


	RangeSlider.prototype.getMin = function() {
		return this._oSlider.getMin();
	};

	RangeSlider.prototype.setMin = function(vValue) {
		return this._oSlider.setMin(vValue);
	};


	RangeSlider.prototype.getMax = function() {
		return this._oSlider.getMax();
	};

	RangeSlider.prototype.setMax = function(vValue) {
		return this._oSlider.setMax(vValue);
	};


	RangeSlider.prototype.getValue = function() {
		return this._oSlider.getValue();
	};

	RangeSlider.prototype.setValue = function(vValue) {
		return this._oSlider.setValue(vValue);
	};


	RangeSlider.prototype.getValue2 = function() {
		return this._oSlider.getValue2();
	};

	RangeSlider.prototype.setValue2 = function(vValue) {
		return this._oSlider.setValue2(vValue);
	};


	RangeSlider.prototype.setHandle1Tooltip = function(sValue) {
		this._updateTooltips();
		return this.setProperty("handle1Tooltip", sValue, true);
	};

	RangeSlider.prototype.setHandle2Tooltip = function(sValue) {
		this._updateTooltips();
		return this.setProperty("handle2Tooltip", sValue, true);
	};

	RangeSlider.prototype.setRange = function(vValue) {
		this._updateTooltips();
		return this._oSlider.setRange(vValue);
	};

	RangeSlider.prototype.attachLiveChange = function() {
		return this._oSlider.attachLiveChange.apply(this._oSlider, arguments);
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	RangeSlider.prototype._updateTooltips = function() {
		clearTimeout(this._updateTooltipsTimeout);
		this._updateTooltipsTimeout = setTimeout(this._updateTooltipsNow.bind(this), 0);
	};

	RangeSlider.prototype._updateTooltipsNow = function() {
		let oDom = this.getDomRef();
		if (!oDom) {
			return;
		}

		fnSetTooltip(oDom, this._oSlider, this._oSlider.getValue(), this.getHandle1Tooltip(), "misHandle1Tooltip");
		fnSetTooltip(oDom, this._oSlider, this._oSlider.getValue2(), this.getHandle2Tooltip(), "misHandle2Tooltip");



	};

	function fnSetTooltip(oDom, oSlider, iValue, sTooltip, sTooltipClass) {
		let oTooltip = oDom.querySelector(".misHandleTooltip." + sTooltipClass);
		if (sTooltip) {
			if (!oTooltip) {
				oTooltip = document.createElement("div");
				oTooltip.classList.add("misHandleTooltip");
				oTooltip.classList.add(sTooltipClass);
				oDom.querySelector(".misRangeSliderLabels").appendChild(oTooltip);
			}
			oTooltip.textContent = sTooltip;

			let iMin = oSlider.getMin();
			let iMax = oSlider.getMax();
			let fPos = (iValue - iMin) / (iMax - iMin);

			let fLeft = Math.round(fPos * 100);
			let fShift = Math.round(fPos * -100);

			oTooltip.style.left = fLeft + "%";
			oTooltip.style.transform = "translate(" + fShift + "%)";

		} else if (oTooltip && oTooltip.parentNode) {
			oTooltip.parentNode.removeChild(oTooltip);
		}

	}


	return RangeSlider;

});