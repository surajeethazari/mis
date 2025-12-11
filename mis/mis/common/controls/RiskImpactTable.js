sap.ui.define(["./library", "sap/ui/core/Control", "sap/ui/model/odata/type/Double"], function(library, Control, Double) {
	"use strict";

	const oDoubleType = new Double({
		minIntegerDigits: 1,
		minFractionDigits: 0,
		maxFractionDigits: 4
	});


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	var RiskImpactTable = Control.extend("mis.common.controls.RiskImpactTable", {

		metadata: {
			properties: {
				risk: {
					type: "object"
				},
				titleFullShare: {
					type: "string"
				},
				titleEquinorShare: {
					type: "string"
				},
				titleProbability: {
					type: "string"
				},
				titleNonMonetary: {
					type: "string"
				},
				titleReferenceValue: {
					type: "string"
				},
				defaultCurrency: {
					type: "string",
					defaultValue: "USD"
				},
				showReferenceValue: {
					type: "boolean"
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let bShowUpside = false;
				let bShowDownside = false;
				let bShow = false;
				let bShowReferenceValue = false;

				var mRisk = oControl.getRisk();
				if (mRisk) {
					bShowUpside = mRisk.UpsideImpact >= 0 || mRisk.UpsideImpactTotal >= 0 || mRisk.UpsideProbability >=
						0;
					bShowDownside = mRisk.DownsideImpact >= 0 || mRisk.DownsideImpactTotal >= 0 || mRisk
						.DownsideProbability >= 0;
					bShow = bShowUpside || bShowDownside;
				}

				if (oControl.getShowReferenceValue() !== undefined) {
					bShowReferenceValue = oControl.getShowReferenceValue();
				}

				if (!bShow) {
					oRm.write("<span");
					oRm.writeControlData(oControl);
					oRm.addStyle("display", "none");
					oRm.writeStyles();
					oRm.write("></span>");
				} else {
					const sDefaultCurrency = oControl.getDefaultCurrency();

					const bMonetary = mRisk.RiskCategoryMonetary;
					const bShowColumnFullShare = bMonetary && (mRisk.UpsideImpactTotal >= 0 || mRisk
						.DownsideImpactTotal >= 0);
					const bShowColumnEquinorShare = mRisk.UpsideImpact >= 0 || mRisk.DownsideImpact >= 0;
					const bShowColumnProbability = mRisk.UpsideProbability >= 0 || mRisk.DownsideProbability >= 0;


					oRm.write("<table class=\"misRiskImpactTable\"");
					oRm.writeControlData(oControl);
					oRm.write(">");

					this.renderHeader(oRm, oControl, bShowColumnFullShare, bShowColumnEquinorShare, bShowColumnProbability, bShowReferenceValue, bMonetary);

					// Render body
					oRm.write("<tbody>");

					if (bShowUpside) {
						this.renderRow(oRm,
							/* Icon:             */
							"\ue04b",
							/* Impact:           */
							mRisk.UpsideImpactTotal,
							/* Currency:         */
							mRisk.Currency ? mRisk.Currency : sDefaultCurrency,
							/* Equinor Impact:   */
							mRisk.UpsideImpact,
							/* Equinor Currency: */
							bMonetary ? sDefaultCurrency : "",
							/* Probability       */
							mRisk.UpsideProbability,
							bMonetary
						);
					}

					if (bShowReferenceValue) {
						this.renderReferenceValueRow(oRm, oControl,
							/* Risk reference value       */
							mRisk.RiskReferenceValue
						);
					}

					if (bShowDownside) {
						this.renderRow(oRm,
							/* Icon:             */
							"\ue04e",
							/* Impact:           */
							mRisk.DownsideImpactTotal,
							/* Currency:         */
							mRisk.Currency ? mRisk.Currency : sDefaultCurrency,
							/* Equinor Impact:   */
							mRisk.DownsideImpact,
							/* Equinor Currency: */
							bMonetary ? sDefaultCurrency : "",
							/* Probability       */
							mRisk.DownsideProbability,
							bMonetary
						);
					}

					oRm.write("</tbody>");
					oRm.write("</table>");
				}

			},

			renderHeader: function(oRm, oControl, bShowColumnFullShare, bShowColumnEquinorShare, bShowColumnProbability, bShowReferenceValue, bMonetary) {
				oRm.write("<thead>");
				oRm.write("<tr>");

				oRm.write("<th>");
				oRm.write("</th>");

				oRm.write("<th>");
				if (bMonetary && bShowColumnFullShare) {
					oRm.writeEscaped(oControl.getTitleFullShare());
				}
				oRm.write("</th>");

				oRm.write("<th>");
				if (bMonetary && bShowColumnEquinorShare) {
					oRm.writeEscaped(oControl.getTitleEquinorShare());
				} else if (bShowColumnEquinorShare) {
					oRm.writeEscaped(oControl.getTitleNonMonetary() || oControl
						.getTitleEquinorShare()); // Fallback to Equinor share title if nonmonetary title is not set
				}
				oRm.write("</th>");

				oRm.write("<th>");
				if (bShowColumnProbability) {
					oRm.writeEscaped(oControl.getTitleProbability());
				}
				oRm.write("</th>");

				oRm.write("</th>");

				oRm.write("</tr>");
				oRm.write("</thead>");
			},

			renderRow: function(oRm, sIcon, fFullShareImpact, sFullShareCurrency, fImpact, sCurrency, fProbability,
				bMonetary) {
				oRm.write("<tr>");

				oRm.write("<td class=\"misIcon\">");
				oRm.writeEscaped(sIcon);
				oRm.write("</td>");


				oRm.write("<td>");
				if (bMonetary && fFullShareImpact >= 0) {
					oRm.writeEscaped(this.formatNumber(fFullShareImpact));
					oRm.write(" ");
					oRm.writeEscaped(sFullShareCurrency);
				}
				oRm.write("</td>");

				oRm.write("<td>");
				if (fImpact >= 0) {
					oRm.writeEscaped(this.formatNumber(fImpact));
					oRm.write(" ");
					oRm.writeEscaped(sCurrency);
				}
				oRm.write("</td>");

				oRm.write("<td>");
				if (fProbability >= 0) {
					oRm.writeEscaped(this.formatNumber(fProbability));
					oRm.write(" %");
				}
				oRm.write("</td>");

				oRm.write("</tr>");
			},

			renderReferenceValueRow: function(oRm, oControl, fRiskReferenceValue) {
				oRm.write("<tr>");

				oRm.write("<td>");
				oRm.writeEscaped(oControl.getTitleReferenceValue());
				oRm.write("</td>");

				oRm.write("<td>");
				oRm.write("</td>");

				oRm.write("<td>");
				oRm.write("</td>");

				oRm.write("<td>");
				if (fRiskReferenceValue >= 0) {
					oRm.writeEscaped(this.formatNumber(fRiskReferenceValue));
					oRm.write(" %");
				}
				oRm.write("</td>");

				oRm.write("</tr>");
			},

			formatNumber: function(sNumber) {
				return oDoubleType.formatValue(sNumber, "string");
			},

		}

	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	RiskImpactTable.prototype.init = function() {
		this.bindProperty("titleFullShare", {
			path: "rinkImpactTableTotalShareLabel",
			model: "i18n"
		});
		this.bindProperty("titleEquinorShare", {
			path: "rinkImpactTableEquinorShareLabel",
			model: "i18n"
		});
		this.bindProperty("titleProbability", {
			path: "generalProbability",
			model: "i18n"
		});
		this.bindProperty("titleReferenceValue", {
			path: "riskReferenceValueLabelText",
			model: "i18n"
		});
		this.bindProperty("titleNonMonetary", {
			path: "generalImpact",
			model: "i18n"
		});
	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	return RiskImpactTable;

});