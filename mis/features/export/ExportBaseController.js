sap.ui.define([
		"sap/ui/core/mvc/Controller",
		"mis/common/constants/constants",
		"mis/common/table/TableLinkUtil",
		"sap/ui/model/Filter",
		"sap/ui/model/FilterOperator",
		"sap/ui/model/json/JSONModel"
	],
	function(
		Controller, constants, TableLinkUtil, Filter, FilterOperator, JSONModel) {
		"use strict";

		let mChartType = {
			"risk": "P",
			"ssu": "M",
			"bi": "B",
			"trm": "T",
			"issue": "R",
			"rrm": "O"
		};

		return Controller.extend("mis.features.export.ExportBaseController", {

			_pWhenReady: null,

			onInit: function() {
				this.getView().setBusyIndicatorDelay(0);
				this.getView().setBusy(true);

				this._oViewModel = new JSONModel();
				this._oViewModel.setProperty("/dateNow", new Date());
				this.getView().setModel(this._oViewModel, "viewModel");

				if (!this.diagramAggregation) {
					throw new Error("Property diagramAggregation must be set on export-controller");
				}

				this._oTable = this.byId("table");
				this._oTableTemplate = this._oTable.getRows()[0];
				this._oTable.removeRow(this._oTableTemplate);

				this._oActionTable = this.byId("actiontable");
				if (this._oActionTable) {
					this._oActionTableTemplate = this._oActionTable.getRows()[0];
					this._oActionTable.removeRow(this._oActionTableTemplate);
				}

				this._oAssuranceTable = this.byId("assurancetable");
				if (this._oAssuranceTable) {
					this._oAssuTableTemplate = this._oAssuranceTable.getRows()[0];
					this._oAssuranceTable.removeRow(this._oAssuTableTemplate);
				}

				this._oDiagram = this.byId("diagram");
				let oAggregationinfo = this._oDiagram.getMetadata().getAggregation(this.diagramAggregation);
				this._oDiagramTemplate = this._oDiagram[oAggregationinfo._sGetter]()[0];
				this._oDiagram[oAggregationinfo._sRemoveMutator](this._oDiagramTemplate);
			},

			/* eslint-disable max-statements */
			bindExport: function(mOptions) {
				let mUrlParams = URI.parseQuery(location.search);

				let sMode = mUrlParams["mis-mode"] ? mUrlParams["mis-mode"] : "risk";
				let sSolutionId = mUrlParams["mis-solution"];
				let sPeriodID = mUrlParams["mis-period"];
				let sOrgId = mUrlParams["mis-orgid"];
				sOrgId = sOrgId.replace(/[^0-9]/g, "");
				let sOrigin = mUrlParams["mis-origin"];
				let sShare = mUrlParams["mis-share"];
				let bMonetary = mUrlParams["mis-monetary"] !== undefined ? mUrlParams["mis-monetary"] : undefined;

				if (sSolutionId !== constants.MIS_SOLUTIONS.A2A) {
					sShare = constants.RISK_SHARE.TOTAL_SHARE_ID;
				}

				this._sOrgId = sOrgId;
				this._sOrigin = sOrigin;

				this._oViewModel.setProperty("/bMonetary", bMonetary);
				this._oViewModel.setProperty("/sMISSolutionID", sSolutionId);
				this._oViewModel.setProperty("/sPeriodId", sPeriodID);
				this._oViewModel.setProperty("/sOrgId", sOrgId);
				this._oViewModel.setProperty("/sOrigin", sOrigin);
				this._oViewModel.setProperty("/sShare", sShare);


				this.getView().addStyleClass("mode" + sMode);
				this.getView().addStyleClass("origin" + sOrigin);
				this.getView().addStyleClass("solution" + sSolutionId);

				this._bindChartOptions(sSolutionId, sOrgId, mChartType[sMode], sPeriodID);
				let aFilters = [];
				if (bMonetary !== undefined && !sOrigin.toLowerCase().includes(constants.RISK.RISK_ACTION)) {
					if (sOrigin.toLowerCase().includes(constants.ASSURANCE.ASSURANCE_VALUE)) {
						aFilters = [
							new Filter("OrgID", FilterOperator.EQ, sOrgId),
							new Filter("MISSolutionID", FilterOperator.EQ, sSolutionId),
							new Filter("PeriodID", FilterOperator.EQ, sPeriodID),
							new Filter("RiskCategoryMonetary", FilterOperator.EQ, bMonetary),
							new Filter("OriginArea", FilterOperator.EQ, "RACVT")
						];
					} else {
						aFilters = [
							new Filter("OrgID", FilterOperator.EQ, sOrgId),
							new Filter("MISSolutionID", FilterOperator.EQ, sSolutionId),
							new Filter("PeriodID", FilterOperator.EQ, sPeriodID),
							new Filter("RiskCategoryMonetary", FilterOperator.EQ, bMonetary)
						];
					}
				} else {
					if (sOrigin.toLowerCase().includes(constants.ASSURANCE.ASSURANCE_VALUE)) {
						aFilters = [
							new Filter("OrgID", FilterOperator.EQ, sOrgId),
							new Filter("MISSolutionID", FilterOperator.EQ, sSolutionId),
							new Filter("PeriodID", FilterOperator.EQ, sPeriodID),
							new Filter("OriginArea", FilterOperator.EQ, "RACVT")
						];
					} else {
						aFilters = [
							new Filter("OrgID", FilterOperator.EQ, sOrgId),
							new Filter("MISSolutionID", FilterOperator.EQ, sSolutionId),
							new Filter("PeriodID", FilterOperator.EQ, sPeriodID)
						];
					}
				}

				let mBindingInfo = {
					length: 99999999, // big number :)
					filters: aFilters
				};

				// Rules for filtering and actions according to defect D-26159:
				let bFilterRisks = true;
				let bShowActions = true;
				let bShowAssurance = true;
				if (sOrigin === "Risks" || sOrigin === "RiskIssues" || sOrigin === "TaskRiskManagement" || sOrigin === "RiskResponse") {
					bFilterRisks = true;
					bShowActions = false;
					bShowAssurance = false;
				} else if (sOrigin === "RiskActions" || sOrigin === "RiskIssueActions") {
					bFilterRisks = false;
					bShowActions = true;
					bShowAssurance = false;
				} else if (sOrigin === "RiskAssurance" || sOrigin === "RiskIssueAssurance") {
					bFilterRisks = false;
					bShowActions = false;
					bShowAssurance = true;
				}
				if (sMode === "risk") {
					this._oDiagram.getLegendItems().forEach(oItem => {
						if ((oItem.getProperty("icon") === "white" || oItem.getProperty("icon") ===
								"marker") && bMonetary === "false") {
							oItem.destroy();
						} else if ((oItem.getProperty("icon") === "blue" || oItem.getProperty("icon") === "purple" || oItem.getProperty("icon") ===
								"marker2" || oItem.getProperty("icon") === "marker1") &&
							bMonetary === "true")
							oItem.destroy();
					});
				}

				this._oViewModel.setProperty("/bShowActions", bShowActions);
				this._oViewModel.setProperty("/bShowAssurance", bShowAssurance);

				let aChartFilters = mOptions.chartFilters ? aFilters.concat(mOptions.chartFilters) : aFilters;
				if (sOrigin.toLowerCase().includes(constants.RISK.RISK_ACTION) && bMonetary !== undefined) {
					aChartFilters = aChartFilters.concat(new Filter("RiskCategoryMonetary", FilterOperator.EQ, bMonetary));
				}
				let mBindingOptions = jQuery.extend({}, mBindingInfo, {
					path: mOptions.path,
					template: this._oDiagramTemplate,
					filters: aChartFilters,
					parameters: {
						"expand": mOptions.expand || ""
					}
				});
				if (bFilterRisks) {
					TableLinkUtil.bindControlFromUrl(this._oDiagram, this.diagramAggregation, mBindingOptions);
				} else {
					this._oDiagram.bindAggregation(this.diagramAggregation, mBindingOptions);
				}

				let aTableFilters = mOptions.tableFilters ? aFilters.concat(mOptions.tableFilters) : aFilters;
				mBindingOptions = jQuery.extend({}, mBindingInfo, {
					path: mOptions.path,
					template: this._oTableTemplate,
					filters: aTableFilters,
					parameters: {
						"expand": mOptions.expand || ""
					}
				});
				if (bFilterRisks) {
					TableLinkUtil.bindControlFromUrl(this._oTable, "rows", mBindingOptions);
				} else {
					this._oTable.bindAggregation("rows", mBindingOptions);
				}

				if (bShowActions) {
					let aActionFilters = mOptions.actionFilters ? aFilters.concat(mOptions.actionFilters) : aFilters;
					if (bMonetary !== undefined) {
						aActionFilters = aActionFilters.concat(new Filter("RiskFilter/RiskCategoryMonetary", FilterOperator.EQ, bMonetary));
					}
					this._oActionTable.bindAggregation("rows", jQuery.extend({}, mBindingInfo, {
						path: mOptions.actionPath,
						template: this._oActionTableTemplate,
						filters: aActionFilters,
						parameters: {
							"expand": mOptions.actionExpand || ""
						}
					}));

				}

				if (bShowAssurance) {
					let aAssuFilters = mOptions.assuranceFilter ? aFilters.concat(mOptions.assuranceFilter) : aFilters;
					this._oAssuranceTable.bindAggregation("rows", jQuery.extend({}, mBindingInfo, {
						path: mOptions.path,
						template: this._oAssuTableTemplate,
						filters: aAssuFilters,
						parameters: {
							"expand": mOptions.assuranceExpand || ""
						}
					}));
					this._whenAssuReady(bShowAssurance).then(this.getView().setBusy.bind(this.getView(), false, undefined));
				}
				this._whenReady(bShowActions).then(this.getView().setBusy.bind(this.getView(), false, undefined));

			},
			/* eslint-enable max-statements */

			_bindChartOptions: function(sSolutionId, sOrgId, sChartType, sPeriodID) {
				let sChartOptionMap = "";
				if (sChartType === "P") {
					sChartOptionMap = this._oViewModel.getProperty("/bMonetary") === "true" ? "2" : this._oViewModel.getProperty("/bMonetary") === "false" ?
						"3" :
						"1";
				}
				let sChartOptionsPath = "/ChartOptionSet(" +
					"MISSolutionID='" + sSolutionId + "'," +
					"OrgID='" + sOrgId + "'," +
					"PeriodID='" + sPeriodID + "'," +
					"ChartType='" + sChartType + "',ChartOptionMap='" + sChartOptionMap + "')";

				this._oDiagram.bindElement(sChartOptionsPath);
				let oMapOptions = this.byId("mapOptions");
				if (oMapOptions) {
					oMapOptions.bindElement(sChartOptionsPath);
				}
			},

			_whenReady: function(bShowActions) {
				if (!this._pWhenReady) {
					this._pWhenReady = new Promise(function(fnResolve, fnReject) {
						let mReady = {
							"diagram": false,
							"table": false,
							"actiontable": !bShowActions
						};
						let fnGotData = function(sType) {
							mReady[sType] = true;

							if (mReady.diagram && mReady.table && mReady.actiontable) {
								fnResolve();
							}
						};

						this.getView().attachEvent("modelContextChange", function() {
							if (this.getView().getModel() && this._oTable.getBinding("rows")) {
								this._oDiagram.getBinding(this.diagramAggregation).attachDataReceived(
									fnGotData.bind(null, "diagram"));
								this._oTable.getBinding("rows").attachDataReceived(fnGotData.bind(null,
									"table"));
								if (bShowActions) {
									this._oActionTable.getBinding("rows").attachDataReceived(fnGotData.bind(
										null, "actiontable"));
								}
							}
						}.bind(this));
					}.bind(this));
				}
				return this._pWhenReady;
			},

			_whenAssuReady: function(bShowActions) {
				if (!this._pWhenReady) {
					this._pWhenReady = new Promise(function(fnResolve, fnReject) {
						let mReady = {
							"diagram": false,
							"table": false,
							"assurancetable": !bShowActions
						};
						let fnGotData = function(sType) {
							mReady[sType] = true;

							if (mReady.diagram && mReady.table && mReady.assurancetable) {
								fnResolve();
							}
						};

						this.getView().attachEvent("modelContextChange", function() {
							if (this.getView().getModel() && this._oTable.getBinding("rows")) {
								this._oDiagram.getBinding(this.diagramAggregation).attachDataReceived(
									fnGotData.bind(null, "diagram"));
								this._oTable.getBinding("rows").attachDataReceived(fnGotData.bind(null,
									"table"));
								if (bShowActions) {
									this._oAssuranceTable.getBinding("rows").attachDataReceived(fnGotData.bind(
										null, "assurancetable"));
								}
							}
						}.bind(this));
					}.bind(this));
				}
				return this._pWhenReady;
			},

			// /////////////////////////////////////////////////////////////////////////////
			// /// formatter
			// /////////////////////////////////////////////////////////////////////////////
			formatterUpsideX: function(oMatrixChart) {
				if (oMatrixChart !== undefined || oMatrixChart !== null) {
					let iUpsideX = this.oView.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideX");
					return iUpsideX;
				} else {
					return "";
				}
			},

			formatterUpsideY: function(oMatrixChart) {
				if (oMatrixChart !== undefined || oMatrixChart !== null) {
					let iUpsideY = this.oView.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/UpsideY");
					return iUpsideY;
				} else {
					return "";
				}
			},

			formatterDownsideX: function(oMatrixChart) {
				if (oMatrixChart !== undefined || oMatrixChart !== null) {
					let iDownsideX = this.oView.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/DownsideX");
					return iDownsideX;
				} else {
					return "";
				}
			},

			formatterDownsideY: function(oMatrixChart) {
				if (oMatrixChart !== undefined || oMatrixChart !== null) {
					let iDownsideY = this.oView.getModel().getProperty("/" + oMatrixChart + "/RiskMapOffset" + "/DownsideY");
					return iDownsideY;
				} else {
					return "";
				}
			},

			_formatterShared: function(sCurrentOrgId, sOriginalOrgId, sOriginalOrgName) {
				if (!sOriginalOrgId || sOriginalOrgId.length <= 0 || !sCurrentOrgId || sCurrentOrgId.length <= 0) {
					return "";
				}

				if (sCurrentOrgId !== sOriginalOrgId) {
					return "[" + sOriginalOrgName + "] ";
				}

				return "";
			},

			_formatterSharedMiddle: function(sCurrentOrgId, sOriginalOrgId, sOriginalOrgName, sFront, sEnd) {
				let bShared = false;
				if (!sOriginalOrgId || sOriginalOrgId.length <= 0 || !sCurrentOrgId || sCurrentOrgId.length <= 0) {
					bShared = false;
				} else if (sCurrentOrgId !== sOriginalOrgId || sOriginalOrgId !== this._sOrgId) {
					bShared = true;
				}

				let sString = bShared ?
					sFront + "\xa0[" + sOriginalOrgName + "]\xa0" + sEnd :
					sFront + "\xa0" + sEnd;
				return sString;
			},

			_formatterRelatedActionTitles: function(aLinkedObjects) {
				if (!aLinkedObjects || aLinkedObjects.length === 0) {
					return "";
				}

				let oModel = this.getView().getModel();

				return aLinkedObjects.map(function(sLinkedObject) {
					let mAction = oModel.getProperty("/" + sLinkedObject + "/ObjLinkToAction");

					let sSharedIndicator = mAction.Shared ? this._formatterShared(mAction.OrgID, mAction
						.SharedOrgID, mAction.OrgName) : "";
					return sSharedIndicator + mAction.Subject;
				}.bind(this)).join("\n");
			},

			_formatterPerson: function(vPerson) {
				return vPerson ? vPerson.FirstName + " " + vPerson.LastName : "";
			},

			_formatterCompletion: function(sCompletion) {
				return sCompletion ? parseInt(sCompletion, 10) / 100 : "";
			},

			setEffectivenessIconColor: function(sEffectivenessID) {
				let color = "";
				switch (sEffectivenessID) {
					case "1":
						color = "#4BB87C";
						break;
					case "2":
						color = "#F6DD63";
						break;
					case "3":
						color = "#F79646";
						break;
					case "4":
						color = "#FF1C00";
						break;
				}

				return color || "#fff";
			}


		});
	}, true);