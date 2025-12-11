sap.ui.define([
		"mis/common/controller/BaseController",
		"mis/common/constants/constants",
		"sap/ui/model/json/JSONModel"
	],
	function(
		BaseController, constants, JSONModel
	) {
		"use strict";

		function readOData(oModel, sPath, mOptions) {
			return new Promise(function(fnResolve, fnReject) {
				oModel.read(sPath, jQuery.extend({}, mOptions, {
					success: function(mData) {
						fnResolve(mData);
						if (mOptions && mOptions.success) {
							mOptions.success(mData);
						}
					},
					error: function(oError) {
						fnReject(oError);
						if (mOptions && mOptions.error) {
							mOptions.error(oError);
						}
					}
				}));
			});
		}

		let HistoricRiskDialogController = BaseController.extend("mis.features.risk.HistoricRiskDialogController", {
			_oDialog: null,
			_oRouter: null,
			_oRiskContext: null,

			constructor: function() {
				this._oOptionsModel = new JSONModel();
				this._oViewModel = new JSONModel();
				this._oViewModel.setProperty("/bShowOkButton", false);
				this._oViewModel.setProperty("/bShowOptionsButton", false);
				this._oViewModel.setProperty("/bShowVersions", true);
				this._oViewModel.setProperty("/bShowVersionsButtonVisible", true);
			},

			//////////////////////////////////// Public Methods ////////////////////////////////////

			setType: function(sType) {
				this._bSSUorBI = (sType === "ssu" || sType === 'bi') ? true : false;
				this._oViewModel.setProperty("/bShowOptionsButton", false);
			},

			setPeriods: function(aPeriods) {
				let mPeriods = {};
				aPeriods.forEach(function(mPeriod) {
					mPeriods[mPeriod.PeriodID] = mPeriod;
				});
				this._mPeriods = mPeriods;
				this._aAllPeriods = aPeriods;
			},

			setDialog: function(oDialog) {
				oDialog.setBusyIndicatorDelay(0);
				oDialog.setBusy(true);

				// Evil hack. Dialog sets the contrast classes for some reason
				oDialog._getToolbar().addDelegate({
					onAfterRendering: function() {
						oDialog.$("footer").removeClass("sapContrast sapContrastPlus");
					}
				});

				this._oDialog = oDialog;
				this._oDialog.setModel(this._oViewModel, "viewModel");


				let oRangeSlider = this.findById("timeSlider");
				oRangeSlider.setMin(0);
				oRangeSlider.setMax(1);
				oRangeSlider.setValue(0);
				oRangeSlider.setValue2(1);
			},

			setRouter: function(oRouter) {
				this._oRouter = oRouter;
			},

			setRiskContext: function(oContext) {
				this._oRiskContext = oContext;

				readOData(oContext.getModel(), oContext.getPath() + "/Versions").then(this._versionsReceived.bind(this));
				let sChartOptionMap = this._bSSUorBI ? "" : "1";
				let sMISSolutionID = oContext.getProperty("MISSolutionID");
				let sOrgUnitID = oContext.getProperty("OrgID");
				let sPeriodID = oContext.getProperty("PeriodID");
				let sPath = "/ChartOptionSet(" +
					"MISSolutionID='" + sMISSolutionID + "'," +
					"OrgID='" + sOrgUnitID + "'," +
					"PeriodID='" + sPeriodID + "'," +
					"ChartType='" + constants.CHART_OPTIONS.PLOT + "',ChartOptionMap='" + sChartOptionMap +
					"')";

				const bSolutionPR = sMISSolutionID === constants.MIS_SOLUTIONS.PR;
				this._oViewModel.setProperty("/sCurrentSolution", sMISSolutionID);

				this._oViewModel.setProperty("/bRiskShareTotal", bSolutionPR);
				if (bSolutionPR) {
					// In the PR case there is no selector, so we set this one by hand
					this._oViewModel.setProperty("/sSelectedRiskShare", "Total");
				}

				readOData(oContext.getModel(), sPath).then(function(mData) {
					this._oViewModel.setProperty("/MonetaryDimension", mData.MonetaryDimension);
					this._oViewModel.setProperty("/ProbabilityAxisScale", mData.ProbabilityAxisScale);
					this._oViewModel.setProperty("/BubbleSize", mData.BubbleSize);
					this._oViewModel.setProperty("/ShowMonYAxis", mData.ShowMonYAxis);
					this._oViewModel.setProperty("/ShowImpYAxis", mData.ShowImpYAxis);
					this._oViewModel.setProperty("/ShowSepUpDown", mData.ShowSepUpDown);
				}.bind(this));

			},

			setFragmentId: function(sId) {
				this._sBaseId = sId;
			},

			findById: function(sId) {
				return sap.ui.getCore().byId(this._sBaseId + "--" + sId);
			},

			/////////////////////////////////// Private Methods ////////////////////////////////////

			onClosePressed: function() {
				this._oDialog.close();
			},

			onOkPressed: function() {
				this._oViewModel.setProperty("/bShowOkButton", false);
				this._oViewModel.setProperty("/bShowOptionsButton", false);
				this._oViewModel.setProperty("/bShowVersions", true);
				this._oViewModel.setProperty("/bShowVersionsButtonVisible", true);

				let navCon = this.findById("riskMapChartContainer");
				navCon.to(this.findById("riskDialogChart"), "slide");

				/* eslint-disable sap-timeout-usage */
				// Timeout to make sure the animation on the chart will be visible
				setTimeout(function() {
					this._oViewModel.setProperty("/MonetaryDimension", this._oOptionsModel.getProperty(
						"/MonetaryDimension"));
					this._oViewModel.setProperty("/ProbabilityAxisScale", this._oOptionsModel.getProperty(
						"/ProbabilityAxisScale"));
					this._oViewModel.setProperty("/ShowImpYAxis", this._oOptionsModel.getProperty("/ShowImpYAxis"));
					this._oViewModel.setProperty("/ShowMonYAxis", this._oOptionsModel.getProperty("/ShowMonYAxis"));
					this._oViewModel.setProperty("/ShowSepUpDown", this._oOptionsModel.getProperty(
						"/ShowSepUpDown"));
					this._oViewModel.setProperty("/BubbleSize", this._oOptionsModel.getProperty("/BubbleSize"));
				}.bind(this), 250);
				/* eslint-enable sap-timeout-usage */
			},

			onOptionsPressed: function() {
				let oChart = this.findById("riskMapChart");

				this._oViewModel.setProperty("/bShowOkButton", true);
				this._oViewModel.setProperty("/bShowOptionsButton", false);
				this._oViewModel.setProperty("/bShowVersionsButtonVisible", false);

				this._oDialog.setModel(this._oOptionsModel, "optionModel");
				let navCon = this.findById("riskMapChartContainer");
				navCon.to(this.findById("riskDialogOptions"), "slide");

				this._oOptionsModel.setProperty("/MonetaryDimension", oChart.getMonetaryDimension());
				this._oOptionsModel.setProperty("/ProbabilityAxisScale", oChart.getProbabilityAxisScale());
				this._oOptionsModel.setProperty("/ShowImpYAxis", oChart.getShowYAxis2());
				this._oOptionsModel.setProperty("/ShowMonYAxis", oChart.getShowYAxis());
				this._oOptionsModel.setProperty("/ShowSepUpDown", oChart.getShowUpsideDownsideLink());
				this._oOptionsModel.setProperty("/BubbleSize", oChart.getBubbleSize());

			},

			onSwitchModePressed: function() {
				let oRiskMap = this.findById("riskMapChart");
				if (oRiskMap) {
					oRiskMap.setDisableAnimations(true);
					setTimeout(oRiskMap.setDisableAnimations.bind(oRiskMap, false), 500);
				}

				let bShowVersions = !this._oViewModel.getProperty("/bShowVersions");
				this._oViewModel.setProperty("/bShowVersions", bShowVersions);

				if (bShowVersions) {
					this._oViewModel.setProperty("/versions", this._oViewModel.getProperty("/versionsCopy"));
				} else {
					let aAllVersions = this._oViewModel.getProperty("/allVersions");
					this._oViewModel.setProperty("/versionsCopy", this._oViewModel.getProperty("/versions"));
					this._oViewModel.setProperty("/versions", [aAllVersions[aAllVersions.length - 1]]);
				}

			},

			_versionsReceived: function(mData) {
				this._oDialog.setBusy(false);

				// Workaround for the fact that TextObject data has no version number
				let iSelectedPeriod = parseInt(this._oRiskContext.getProperty("PeriodID"), 10);

				let aVersions = mData.results;
				let mContextVersion = this._oRiskContext.getProperty("");
				aVersions.push(mContextVersion); // Add current version to version list

				// Versions contain one version per period, except in CURRENT
				// Only keep latest version in CURRENT
				let iLast = aVersions.length - (mContextVersion.PeriodID === constants.PERIODS.CURRENT_ID ? 1 : 2);
				let bLastPeriodReached = false;
				aVersions = aVersions.filter(function(oVersion, i) {
					bLastPeriodReached = bLastPeriodReached || parseInt(oVersion.PeriodID, 10) > iSelectedPeriod;
					let bInclude = !bLastPeriodReached && (oVersion.PeriodID !== constants.PERIODS.CURRENT_ID ||
						i === iLast);
					return bInclude;
				});
				/* eslint-disable no-undef */

				// Step 1: Create a mapping from periodID to its order index
				const periodMap = new Map(this._aAllPeriods.map((item, index) => [item.PeriodID, index]));
				// Step 2: Sort the data array based on the order specified in orderMap
				aVersions = aVersions.sort((a, b) => periodMap.get(a.PeriodID) - periodMap.get(b.PeriodID));

				// Inflate filtered versions so we have one version per period
				iLast = aVersions.length - 1;
				let aVersionsPeriods = aVersions.map(function(mVersion) {
					return mVersion.PeriodID;
				});
				let aModifiedVersionPeriod = Array.from(new Set(aVersionsPeriods));
				/* eslint-enable no-undef */
				let mVersionsByPeriod = {};
				aVersions.forEach(function(mVersion) {
					mVersionsByPeriod[mVersion.PeriodID] = mVersion;
				});
				let iVersionStep = 0;
				aVersions = this._aAllPeriods.filter(mPeriod => aModifiedVersionPeriod.includes(mPeriod.PeriodID)).reverse().map(function(mPeriod) {
					let mVersion;
					let iPos = aVersionsPeriods.indexOf(mPeriod.PeriodID);
					if (iPos > -1) {
						// Version for Period found - use this version
						iVersionStep = iPos;
						mVersion = mVersionsByPeriod[mPeriod.PeriodID];
					} else {
						mVersion = mVersionsByPeriod[aVersionsPeriods[iVersionStep]];
					}
					mVersion = jQuery.extend({}, mVersion);
					mVersion.mPeriod = mPeriod;
					mVersion.PeriodName = mPeriod.PeriodName;

					return mVersion;
				});


				// Mark every version except the last one as "historic" so the text and the opacity are different on the chart
				iLast = aVersions.length - 1;
				aVersions = aVersions.map(function(mVersion, i) {
					mVersion.isHistoric = i !== iLast;
					return mVersion;
				});

				this._oViewModel.setProperty("/allVersions", aVersions.slice(0));

				this._initRangeSlider(aVersions);
			},

			_initRangeSlider: function(aVersions) {
				let i;
				let oRangeSlider = this.findById("timeSlider");


				// Default selection: Last 6 Months
				let iDefaultWindowSizeinMs = 1000 * 60 * 60 * 24 * 28 * 6;
				let mLastVersionPeriod = aVersions[aVersions.length - 1];
				let oCurrentStartDate = this._mPeriods[mLastVersionPeriod.PeriodID].StartDate;
				let mDefaultStartPeriod = this._mPeriods[mLastVersionPeriod.PeriodID];
				for (i = 0; i < this._aAllPeriods.length; ++i) {
					mDefaultStartPeriod = this._aAllPeriods[i];
					if ((oCurrentStartDate - this._aAllPeriods[i].StartDate) > iDefaultWindowSizeinMs) {
						break;
					}
				}

				let iLastSelectedVersion = aVersions.length - 1;
				let iFirstSelectedversion = 0;
				for (i = aVersions.length - 1; i >= 0; --i) {
					if (this._mPeriods[aVersions[i].PeriodID].StartDate < mDefaultStartPeriod.StartDate) {
						iFirstSelectedversion = i + 1;
						break;
					}
				}


				if (iLastSelectedVersion === 0) {
					// Special case: There is only one relevant version or none.
					oRangeSlider.setEnabled(false);
					oRangeSlider.setMin(0);
					oRangeSlider.setMax(1);
					oRangeSlider.setValue(0);
					oRangeSlider.setValue2(1);

					this._setVersions(0, 1);

					oRangeSlider.setBeginLabel(aVersions[0].mPeriod.PeriodName);
					oRangeSlider.setEndLabel(aVersions[0].mPeriod.PeriodName);
				} else {
					oRangeSlider.setEnabled(true);
					oRangeSlider.setMin(0);
					oRangeSlider.setMax(iLastSelectedVersion);
					oRangeSlider.setValue(iFirstSelectedversion);
					oRangeSlider.setValue2(iLastSelectedVersion);

					this._setVersions(iFirstSelectedversion, iLastSelectedVersion);

					oRangeSlider.setBeginLabel(aVersions[0].mPeriod.PeriodName);
					oRangeSlider.setEndLabel(aVersions[aVersions.length - 1].mPeriod.PeriodName);
					oRangeSlider.setHandle1Tooltip(aVersions[iFirstSelectedversion].mPeriod.PeriodName);
					oRangeSlider.setHandle2Tooltip(aVersions[iLastSelectedVersion].mPeriod.PeriodName);
				}

				if (!this._bSliderEventsAttached) {
					this._bSliderEventsAttached = true;
					oRangeSlider.attachLiveChange(function(oEvent) {
						let aRange = oEvent.getParameter("range");
						aRange = aRange[0] <= aRange[1] ? aRange : [aRange[1], aRange[
							0]]; // The control does not order the values

						this._setVersions(aRange[0], aRange[1]);

					}.bind(this));
				}
			},

			_setVersions: function(iFrom, iTo) {
				let aVersions = this._oViewModel.getProperty("/allVersions");
				let aSubVersions = aVersions.slice(iFrom, iTo + 1);

				let oModel = this._oViewModel;
				let oRangeSlider = this.findById("timeSlider");

				let sLowerTooltip = aSubVersions[0].mPeriod.PeriodName;
				let sHigherTooltip = aSubVersions[aSubVersions.length - 1].mPeriod.PeriodName;

				if (oRangeSlider.getValue() <= oRangeSlider.getValue2()) {
					oRangeSlider.setHandle1Tooltip(sLowerTooltip);
					oRangeSlider.setHandle2Tooltip(sHigherTooltip);
				} else {
					oRangeSlider.setHandle1Tooltip(sHigherTooltip);
					oRangeSlider.setHandle2Tooltip(sLowerTooltip);
				}

				// Double timeout to disable flickering and improve performance when dragging the slider
				/* eslint-disable sap-timeout-usage */
				clearTimeout(this._changeVersionsTimeout);
				this._changeVersionsTimeout = setTimeout(function() {
					oModel.setProperty("/versions", []);
					setTimeout(function() {
						oModel.setProperty("/versions", aSubVersions);
					}, 0);
				}, 250);
				/* eslint-enable sap-timeout-usage */

			},

			////////////////////////////////////// Formatter ///////////////////////////////////////

			_formatterUrlForAction: function(sID) {
				return this._oRouter.urlForAction(sID);
			},

			_formatterUrlForRisk: function(sID) {
				return this._oRouter.urlForRisk(sID);
			},

			_formatterUrlForRiskIssue: function(sID) {
				return this._oRouter.urlForRiskIssue(sID);
			},

			_formatterIsPositive: function() {
				for (let i = 0; i < arguments.length; ++i) {
					if (arguments[i] < 0) {
						return false;
					}
				}
				return true;
			}
		});

		return HistoricRiskDialogController;
	});