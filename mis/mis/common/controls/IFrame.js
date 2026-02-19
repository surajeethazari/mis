sap.ui.define(["sap/ui/thirdparty/jquery", "sap/ui/core/Control", "mis/common/controls/helper/URLFormSubmit"],
	function(jQuery, Control, URLFormSubmit) {
		"use strict";

		let IFrame = Control.extend("mis.common.controls.IFrame", {
			metadata: {
				library: "mis.common.controls",
				properties: {
					"src": {
						type: "string",
						defaultValue: ""
					},
					"usePOST": {
						type: "boolean",
						defaultValue: false
					}
				}
			},
			renderer: function(oRm, oControl) {
				//let sName = oControl.getId() + "--name";
				oControl._setIFrameName(oControl.getId() + "--name");

				oRm.write("<iframe");
				oRm.writeAttribute("name", oControl.getId() + "--name");
				oRm.writeAttribute("allow", "local-network-access");
				oRm.addStyle("border-width", 0);
				oRm.writeStyles();
				oRm.addClass("misIFrame");
				oRm.writeClasses();
				oRm.writeControlData(oControl);
				oRm.write("\">");
				oRm.write("</iframe>");
			}
		});

		IFrame.prototype.init = function() {

		};

		IFrame.prototype._setIFrameName = function(sName) {
			this._sFrameName = sName;
		};

		IFrame.prototype._getIFrameName = function() {
			return this._sFrameName;
		};

		IFrame.prototype.onAfterRendering = function() {
			let oDomRef = this.getDomRef();

			if (this.getUsePOST() === true) {
				URLFormSubmit.post(this._getIFrameName(), this.getSrc());
			} else {
				oDomRef.src = this.getSrc();
			}

			oDomRef.width = "100%";
			oDomRef.height = "100%";
		};

		return IFrame;
	}, true);