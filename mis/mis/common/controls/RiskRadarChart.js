sap.ui.define([
	"sap/ui/thirdparty/jquery",
	"sap/ui/thirdparty/d3",
	"mis/common/controls/ChartBase",
	"mis/common/controls/RiskRadarChartItem",
	"mis/common/controls/RiskRadarChartCategories",
	"mis/common/controls/RiskChartUtil"
], function(jQuery, d3, ChartBase, RiskRadarChartItem, RiskRadarChartCategories, RiskChartUtil) {
	"use strict";

	let RiskRadarChart = ChartBase.extend("mis.common.controls.RiskRadarChart", {
		metadata: {
			properties: {
				title: {
					type: "string",
					defaultValue: "Chart Title"
				},
				scaleID: {
					type: "string",
					defaultValue: "1"
				},
				sectors: {
					type: "string",
					defaultValue: ""
				},
				sectorName1: {
					type: "string",
					defaultValue: ""
				},
				sectorName2: {
					type: "string",
					defaultValue: ""
				},
				sectorName3: {
					type: "string",
					defaultValue: ""
				},
				sectorName4: {
					type: "string",
					defaultValue: ""
				}
			},
			aggregations: {
				bubbles: {
					type: "mis.common.controls.RiskRadarChartItem",
					multiple: true
				},
				categories: {
					type: "mis.common.controls.RiskRadarChartCategories",
					multiple: true
				},
				buttons: {
					type: "mis.common.controls.RiskRadarChartButtons",
					multiple: true
				},
				chart: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			},
			events: {
				press: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misRiskIssueRadar");
				oRm.writeClasses();
				oRm.addStyle("user-select", "none");
				oRm.writeStyles();
				oRm.write(">");
				oRm.write("</div>");
			}
		},
		//////////////////////////////////////////////// Private Methods ///////////////////////////////////////////////


		/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

		init: function() {
			this._sResizeHandle = null;

			this._oChart = null;
			this._toggleBubblePopupBound = this.toggleBubblePopup.bind(this);
		},

		onclick: function() {
			this.firePress({});
		},

		/* eslint-disable max-statements */
		onAfterRendering: function() {
			this.getDomRef().addEventListener("dblclick", this.toggleFullscreen.bind(this));

			let bShowOnChart = true;
			let oBubbles = this.getBubbles();
			let oCategories = this.getCategories();
			this.oLegendCats = [];
			this.oIssueData = {
				name: "Issue",
				children: []
			};
			for (let i = 0; i < oBubbles.length; i++) {
				let xNullPos = 280;
				let yNullPos = 310;
				let oBubble = {};
				bShowOnChart = oBubbles[i].getProperty("ShowOnChart");
				if (bShowOnChart === "false") {
					continue;
				}
				oBubble.name = oBubbles[i].getProperty("Subject");
				oBubble.trendID = oBubbles[i].getProperty("TrendID");
				oBubble.riskID = oBubbles[i].getProperty("RiskID");
				oBubble.description = oBubbles[i].getProperty("Description");
				oBubble.orgID = oBubbles[i].getProperty("OrgID");
				oBubble.sharedOrgID = oBubbles[i].getProperty("SharedOrgID");
				oBubble.orgName = oBubbles[i].getProperty("OrgName");
				let iRelatedActions = oBubbles[i].getProperty("RelatedActions");
				oBubble.relatedActions = iRelatedActions ? iRelatedActions.toString() : "";
				let bSave = this.getModel("viewModel").getProperty("/bShowSaveButton");
				oBubble.canMove = !bSave ? false : oBubbles[i].getProperty("CanMove");
				oBubble.ShowTooltips = oBubbles[i].getProperty("ShowTooltip");
				let iDescription = oBubbles[i].getProperty("Description") ? oBubbles[i].getProperty("Description")
					.length : 0;

				if (iDescription < 2) {
					oBubble.descLength = 0;
				} else {
					oBubble.descLength = Math.floor(iDescription / 35);

				}
				oBubble.category = oBubbles[i].getProperty("Perspective");
				oBubble.color1 = oBubbles[i].getProperty("RiskColor1") ? oBubbles[i].getProperty("RiskColor1") : "";
				oBubble.color2 = oBubbles[i].getProperty("RiskColor2") ? oBubbles[i].getProperty("RiskColor2") : "";
				if (oBubble.color2.length < 1) {
					oBubble.color2 = oBubble.color1;
				}
				if (oBubbles[i].getProperty("ImportanceID")) {
					let iValues = (oBubbles[i].getProperty("ImportanceID").length !== 1) ? 10 : parseInt(oBubbles[i]
							.getProperty("ImportanceID"), 10) *
						10;
					oBubble.value = iValues.toString();
				}
				oBubble.Importance = oBubbles[i].getProperty("Importance");

				let iPosX = parseInt(oBubbles[i].getProperty("xx"), 10);
				oBubble.xx = (iPosX === 0) ? xNullPos + (i / 10) : iPosX;
				let iPosY = parseInt(oBubbles[i].getProperty("xy"), 10);
				oBubble.xy = (iPosY === 0) ? yNullPos + (i / 10) : iPosY;
				oBubble._ui5Object = oBubbles[i];

				oBubble.riskObject = oBubbles[i].getBindingContext().getProperty(
					""
				);

				let oContext = oBubbles[i].getBindingContext();
				let aRelatedActions = oContext.getProperty("RelatedActions");
				let oModel = oContext.getModel();
				if (aRelatedActions) {
					//protection needed because on an empty a2a export this failed					
					oBubble.relatedActionList = aRelatedActions.map(function(sLinkPath) {
						const oActionLink = oModel.getProperty("/" + sLinkPath).ObjLinkToAction;
						const oActionData = oActionLink ? oModel.getProperty("/" + oActionLink.__ref) : undefined;
						return oActionData;
					});
				}

				oBubble.riskowner = oContext.getProperty("RiskOwner/FullName");
				const aRiskManagersList = oContext.getProperty("RiskManagers");
				let sRiskManagersList = "";
				if (aRiskManagersList) {
					let iLength = aRiskManagersList.length;
					aRiskManagersList.map(function(sLinkPath, index) {
						sRiskManagersList = sRiskManagersList.concat(oModel.getProperty("/" + sLinkPath).FullName);
						if (index < iLength - 1) {
							sRiskManagersList = sRiskManagersList + ",";
						}
					});
				}
				oBubble.riskmanagers = sRiskManagersList;

				oBubble.MISSolutionID = oContext.getProperty("MISSolutionID");

				oBubble.status = oContext.getProperty("Status");

				this.oIssueData.children.push(oBubble);
			}

			this.aColors = [];
			this.aCategories = [];
			for (let j = 0; j < oCategories.length; j++) {
				this.aCategories.push(oCategories[j].getProperty("RiskIssueCategory"));
				this.aColors.push(oCategories[j].getProperty("Color"));

			}

			/* ********************get the button values from the Dialog *********************************************** */
			/* sSaveBut = true: do NOT show the popup when mouseover                                                     */
			/* sSaveBut = false: do NOT allow the user to move the bubbles                                               */

			let sSaveButton = true;
			let sEditButton = true;
			try {
				sSaveButton = this.getParent().getParent().getController()._oDialog.getModel("viewModel").getProperty(
					"/bShowSaveButton");
				sEditButton = this.getParent().getParent().getController()._oDialog.getModel("viewModel").getProperty(
					"/bShowEditButton");
			} catch (err) {
				sSaveButton = true;
				sEditButton = true;
			}

			RiskChartUtil.drawChart(
				/* viewBox: */
				"125 0 450 390",
				this.getWidth(),
				this.getHeight(),
				this.oIssueData,
				this.aCategories,
				this.aColors,
				sSaveButton,
				sEditButton,
				this.getDomRef(),
				this.getId() + "-chart",
				this._toggleBubblePopupBound,
				this.getScaleID(),
				this.getSectors(),
				this.getSectorName1(),
				this.getSectorName2(),
				this.getSectorName3(),
				this.getSectorName4()
			);

			this._oChart = this.getDomRef("chart");
		}
		/* eslint-enable max-statements */
	});

	RiskRadarChart.prototype.setScaleID = function(sValue) {
		this.setProperty("scaleID", sValue, true);
		this.rerender();
	};

	RiskRadarChart.prototype.setSectors = function(sValue) {
		this.setProperty("sectors", sValue, true);
		this.rerender();
	};

	RiskRadarChart.prototype.setSectorName1 = function(sValue) {
		this.setProperty("sectorName1", sValue, true);
		this.rerender();
	};

	RiskRadarChart.prototype.setSectorName2 = function(sValue) {
		this.setProperty("sectorName2", sValue, true);
		this.rerender();
	};

	RiskRadarChart.prototype.setSectorName3 = function(sValue) {
		this.setProperty("sectorName3", sValue, true);
		this.rerender();
	};

	RiskRadarChart.prototype.setSectorName4 = function(sValue) {
		this.setProperty("sectorName4", sValue, true);
		this.rerender();
	};

	return RiskRadarChart;
});