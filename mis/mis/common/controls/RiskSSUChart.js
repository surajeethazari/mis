sap.ui.define([
	"sap/ui/thirdparty/jquery",
	"sap/ui/thirdparty/d3",
	"mis/common/controls/ChartBase",
	"mis/common/controls/RiskMapChartItem",
	"mis/common/controls/RiskMapChartOption",
	"mis/common/controls/RiskSSUChartUtil",
	"mis/common/controls/RiskSSUChartButtons",
	"mis/common/models/ODataHelper",
	"mis/common/constants/constants"
], function(jQuery, d3, ChartBase, RiskMapChartItem, RiskMapChartOption, RiskSSUChartUtil, RiskSSUChartButtons, ODataHelper, constants) {
	"use strict";

	let RiskSSUChart = ChartBase.extend("mis.common.controls.RiskSSUChart", {
		metadata: {
			properties: {
				title: {
					type: "string",
					defaultValue: "Chart Title"
				},
				exportMode: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				SSUitems: {
					type: "mis.common.controls.RiskMapChartItem",
					multiple: true
				},
				SSUChart: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				},
				SSUMode: {
					type: "mis.common.controls.RiskSSUMode",
					multiple: true
				},
				buttons: {
					type: "mis.common.controls.RiskSSUChartButtons",
					multiple: true
				},
			},
			events: {
				press: {},
				riskMoved: {} // Fires when a risk is moved in editMode
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misRiskSSUMatrix");
				oRm.writeClasses();
				oRm.addStyle("user-select", "none");
				oRm.addStyle("width", oControl.getWidth());
				oRm.addStyle("height", oControl.getHeight());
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
			let bShowOnChart = true;

			this.bSSUMode = false; //SSUMode true = Fullscreen
			this.bShowPopups = true;

			this.getDomRef().addEventListener("dblclick", this.toggleFullscreen.bind(this));

			let aMode = this.getSSUMode();
			if (aMode.length > 0) {
				this.bSSUMode = aMode[0].getFullDisplay();
				this.bShowPopups = aMode[0].getShowPopups();
			}

			let oItems = this.getAggregation("SSUitems") || [];
			this.oLegendCats = [];
			this.oMapData = {
				name: "Risks",
				children: []
			};
			for (let i = 0; i < oItems.length; i++) {
				let oItem = {};
				bShowOnChart = oItems[i].getProperty("ShowOnSSUChart");
				if (oItems[i].getProperty("RiskCategoryMonetary")) {
					bShowOnChart = false;
				}
				if (!bShowOnChart) {
					continue;
				}

				oItem.RiskColor = "#FFFFFF";

				oItem.Subject = oItems[i].getProperty("Subject");
				let iRelatedActions = oItems[i].getProperty("RelatedActions");
				try {
					oItem.relatedActions = iRelatedActions.toString();
				} catch (err) {
					oItem.relatedActions = "";
				}

				oItem.BackgroundKnowledge = oItems[i].getProperty("BackgroundKnowledge");
				oItem.BackgroundKnowledgeID = oItems[i].getProperty("BackgroundKnowledgeID");
				oItem.DownsideProbability = parseFloat(oItems[i].getProperty("DownsideProbability"));
				oItem.RiskShape = "circle";

				let iDownsideMonImpact = oItems[i].getProperty("DownsideImpact").toString();

				oItem.ID = oItems[i].getID();
				oItem.trendID = oItems[i].getProperty("TrendID");
				oItem.RiskID = oItems[i].getProperty("RiskID");
				oItem.RiskType = "impactSSU";
				oItem.NonMonImpact = iDownsideMonImpact;

				let oContext = oItems[i].getBindingContext();
				let oModel = oContext.getModel();
				let aRelatedActions = oContext.getProperty("RelatedActions") || [];
				oItem.relatedActionList = aRelatedActions.map(function(sLinkPath) {
					const oActionLink = oModel.getProperty("/" + sLinkPath).ObjLinkToAction;
					const oActionData = oActionLink ? oModel.getProperty("/" + oActionLink.__ref) : undefined;
					if (oActionData && oActionData.Published === true && oActionData.MISSolutionID === constants.MIS_SOLUTIONS.PR) {
						oActionData.ID = ""; // Workaround: Do not link to üublished actions in PR
					}
					return oActionData;
				});

				oItem.riskowner = oContext.getProperty("RiskOwner/FullName");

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
				oItem.riskmanagers = sRiskManagersList;

				oItem.description = oItems[i].getProperty("Description");

				oItem.MISSolutionID = oContext.getProperty("MISSolutionID");

				oItem.status = oContext.getProperty("StatusText");

				oItem.referenceValue = oContext.getProperty("ReferenceValue");

				oItem.Opacity = oItems[i].getOpacity();

				oItem.OrgID = oContext.getProperty("OrgID");
				oItem.SharedOrgID = oContext.getProperty("SharedOrgID");
				oItem.OrgName = oContext.getProperty("OrgName");
				let fOffsetUpX = parseFloat(oItems[i].getOffsetUpX());
				let fOffsetUpY = parseFloat(oItems[i].getOffsetUpY());
				let bOffset = fOffsetUpX !== 0 || fOffsetUpY !== 0;

				//filter out items with invalid/incomplete data
				if (parseFloat(oItem.NonMonImpact) < 0 || oItem.DownsideProbability < 0) {
					continue;
				}
				/*this.getModel("viewModel").setProperty("/offsetActive", bOffset);
				this.setModel(this.getModel("viewModel"), "viewModel");*/
				oItem.OffsetUpX = parseFloat(oItems[i].getOffsetUpX());
				oItem.OffsetUpY = parseFloat(oItems[i].getOffsetUpY());
				//oItem.OffsetActive = bOffset;
				oItem.riskObject = oItems[i].getBindingContext().getProperty(
					""
				); // TODO: This is a quickfix: What if the item is not bound to Risk directly? Whyt if the model is named?
				oItem.activeOffset = bOffset;

				oItem._ui5Object = oItems[i];

				this.oMapData.children.push(oItem);
			}

			// let sBox = "-50 0 800 480";
			let sBox = this.bSSUMode ? "-8 25 705 400" : "-8 25 705 375";
			// let iWidth = this.getWidth();
			// let iHeight = this.getHeight();
			let iWidth = "100%";
			let iHeight = "100%";

			let sSaveButton = true;
			let sEditButton = true;
			try {
				sSaveButton = this.getModel("viewModel").getProperty(
					"/bEditMode");
				sEditButton = !this.getModel("viewModel").getProperty(
					"/bEditMode");
			} catch (err) {
				sSaveButton = true;
				sEditButton = true;
			}

			// ********************** END OF IE AND CHART MODE SPECIALS *********************************************
			RiskSSUChartUtil.drawChart(
				/* viewBox: */
				sBox,
				this.getDomRef(),
				this.getId() + "-SSUChart",
				this.oMapData,
				this.bSSUMode,
				this.bShowPopups,
				sSaveButton,
				sEditButton,
				iHeight,
				iWidth,
				this._toggleBubblePopupBound
			);
			this._oChart = this.getDomRef("SSUChart");
		}
		/* eslint-enable max-statements */
		//		}
	});

	return RiskSSUChart;
});