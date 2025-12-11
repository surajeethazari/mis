sap.ui.define(["./library", "sap/ui/core/Control"], function(library, Control) {
	"use strict";



	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	var TrmImpactTable = Control.extend("mis.common.controls.TrmImpactTable", {

		metadata: {
			properties: {
				risk: {
					type: "object"
				},
				titleProbability: {
					type: "string"
				},
				titleImpact: {
					type: "string"
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let bShowUpside = false;
				let bShowDownside = false;
				let bShow = false;


				var mRisk = oControl.getRisk();
				if (mRisk) {
					bShowUpside = (mRisk.UpsideImpact !== "" && mRisk.UpsideImpact !== "0") || (mRisk.UpsideProbability !== "" && mRisk.UpsideProbability >= 0);
					bShowDownside = (mRisk.DownsideImpact !== "" && mRisk.DownsideImpact !== "0") || (mRisk.DownsideProbability !== "" && mRisk
						.DownsideProbability >= 0);
					bShow = bShowUpside || bShowDownside;
				}

				if (!bShow) {
					oRm.write("<span");
					oRm.writeControlData(oControl);
					oRm.addStyle("display", "none");
					oRm.writeStyles();
					oRm.write("></span>");
				} else {
					const bShowColumnImpact = (mRisk.UpsideImpact !== "" && mRisk.UpsideImpact !== "0") || (mRisk.DownsideImpact !== "" && mRisk
						.DownsideImpact !== "0");
					const bShowColumnProbability = (mRisk.UpsideProbabilityProbability !== "" && mRisk.UpsideProbability >= 0) || (mRisk.DownsideProbability !==
						"" && mRisk
						.DownsideProbability >= 0);


					oRm.write("<table class=\"misRiskImpactTable\"");
					oRm.writeControlData(oControl);
					oRm.write(">");

					this.renderHeader(oRm, oControl, bShowColumnImpact, bShowColumnProbability);

					// Render body
					oRm.write("<tbody>");

					if (bShowUpside) {
						this.renderRow(oRm,
							/* Icon:             */
							"\ue04b",
							/* Impact:   */
							mRisk.UpsideImpact,
							/* Probability       */
							Math.round(mRisk.UpsideProbability),
							"Upside"
						);
					}

					if (bShowDownside) {
						this.renderRow(oRm,
							/* Icon:             */
							"\ue04e",
							/* Impact:   */
							Math.round(mRisk.DownsideImpact),
							/* Probability       */
							Math.round(mRisk.DownsideProbability),
							"Downside"
						);
					}

					oRm.write("</tbody>");
					oRm.write("</table>");
				}

			},

			renderHeader: function(oRm, oControl, bShowColumnImpact, bShowColumnProbability) {
				oRm.write("<thead>");
				oRm.write("<tr>");

				oRm.write("<th>");
				oRm.write("</th>");

				oRm.write("<th>");

				oRm.write("</th>");

				oRm.write("<th>");
				if (bShowColumnImpact) {
					oRm.writeEscaped(oControl.getTitleImpact());
				}
				oRm.write("</th>");

				oRm.write("<th>");
				if (bShowColumnProbability) {
					oRm.writeEscaped(oControl.getTitleProbability());
				}
				oRm.write("</th>");

				oRm.write("</tr>");
				oRm.write("</thead>");
			},

			renderRow: function(oRm, sIcon, fImpact, fProbability, fSide) {
				oRm.write("<tr>");

				oRm.write("<td class=\"misIcon\">");
				oRm.writeEscaped(sIcon);
				oRm.write("</td>");


				oRm.write("<td>");

				oRm.write("</td>");

				oRm.write("<td>");
				if (fImpact >= 0) {
					if (fSide === "Upside") {
						oRm.writeEscaped(this.formatterTRMImpact(fImpact));
					} else {
						oRm.writeEscaped(this.formatterTRMDownImpact(fImpact));
					}
				}
				oRm.write("</td>");

				oRm.write("<td>");
				if (fProbability > 0) {
					oRm.writeEscaped(fProbability);
					oRm.write(" %");
				}
				oRm.write("</td>");

				oRm.write("</tr>");
			},

			formatterTRMImpact: function(sValue) {
				if (sValue && sValue != "") {
					return ["", "Low", "Medium", "High"][parseInt(sValue)];
				}
			},

			formatterTRMDownImpact: function(sValue) {
				if (sValue) {
					return ["", "Very Low", "Low", "Medium", "High", "Very High"][parseInt(sValue)];
				}
			},
		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	TrmImpactTable.prototype.init = function() {
		this.bindProperty("titleImpact", {
			path: "riskAnalysisTableNonMonetaryImpact",
			model: "i18n"
		});
		this.bindProperty("titleProbability", {
			path: "generalProbability",
			model: "i18n"
		});
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return TrmImpactTable;

});