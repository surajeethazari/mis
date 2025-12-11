sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/BindingMode",
	"mis/common/routing/MISRouter",
	"sap/base/strings/hash",
	"mis/common/constants/constants"
], function(JSONModel, BindingMode, MISRouter, hash, constants) {
	"use strict";

	return JSONModel.extend("mis.common.models.PeriodsModel", {

		_oRouter: null,
		_iMaxSize: 100,

		setRouter: function(oRouter) {
			let that = this;
			this._oRouter = oRouter;

			oRouter.attachEvent(MISRouter.EVENT_NAMES.PERIOD_AVAILABLE, function(oEvent) {
				let oParameters = oEvent.getParameters();
				that._changeDisplayedPeriods(oParameters.solutionID, oParameters.periodID);
			}, this);
		},

		/**
		 * depending on the missolution displayed select the fitting periods and
		 * set them as binding target for the period selector control
		 * @param  {string}		sMISSolutionID id of the mis solution that is used to show the periods for
		 * @param  {string}		sSelectedPeriodID id of the period that should be selected in the periodSelector
		 */
		_changeDisplayedPeriods: function(sMISSolutionID, sSelectedPeriodID) {
			this.setProperty("/aPeriods", this.getProperty("/aPeriods" + sMISSolutionID));

			//TODO check if the selected period is available or not. do this here?
			if (sSelectedPeriodID) {
				if (isFinite(sSelectedPeriodID) && sMISSolutionID !== constants.MIS_SOLUTIONS
					.WR) { // TODO: Implement for WR as well using ISO8601 week definition
					let aPeriods = this.getProperty("/aPeriods");
					let dSelectedDate = new Date(sSelectedPeriodID.substr(0, 4), sSelectedPeriodID.substr(4, 2));
					if (dSelectedDate > aPeriods[0].StartDate) {
						sSelectedPeriodID = "FUTURE";
					} else if (dSelectedDate > aPeriods[1].StartDate) {
						sSelectedPeriodID = "CURRENT";
					} else if (dSelectedDate > aPeriods[2].StartDate) {
						sSelectedPeriodID = "REPORT";
					}
				}
				if (sSelectedPeriodID !== this.getProperty("/sSelectedPeriod")) {
					this.setProperty("/sSelectedPeriod", sSelectedPeriodID);
				}
			}
		},

		setPeriodsForMISSolution: function(sMISSolutionID, aPeriods, sObjectType) {
			if (aPeriods && aPeriods.length > this._iMaxSize) {
				this.setSizeLimit(aPeriods.length);
				this._iMaxSize = aPeriods.length;
			}
			let sPeriodPostFix = sObjectType ? sObjectType : sMISSolutionID;
			this.setProperty("/aPeriods" + sPeriodPostFix, aPeriods);

			// Create maps to bind against period IDs example: "{periodsModel>/A2A/REPORT/PeriodName}"
			const mPeriods = {};
			aPeriods.forEach(function(mPeriod) {
				mPeriods[mPeriod.PeriodID] = mPeriod;
			});
			this.setProperty("/" + sMISSolutionID, mPeriods);
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				// Assurance historical report period binding 'only current'
				this.setProperty("/aPeriodsAHC", aPeriods.filter(item => item.PeriodID === constants.PERIODS.CURRENT_ID));
				// A2A Dashboard period binding 'current & future'
				this.setProperty("/aPeriodsCV", aPeriods.filter(item => (item.PeriodID === constants.PERIODS.CURRENT_ID || item.PeriodID === constants.PERIODS
					.FUTURE_ID)));
				this.setProperty("/aPeriodsALR", aPeriods.filter(item => (item.PeriodID === constants.PERIODS.CURRENT_ID || item.PeriodID === constants.PERIODS
					.FUTURE_ID)));
				// Live Risk Report period binding 'current & future'
				this.setProperty("/aPeriodsLRR", aPeriods.filter(item => (item.PeriodID === constants.PERIODS.CURRENT_ID || item.PeriodID === constants.PERIODS
					.FUTURE_ID)));
			}
		},

		getPeriodName: function(sMISSolutionID, sPeriodID) {
			let aPeriods = this.getProperty("/aPeriods" + sMISSolutionID);
			aPeriods = aPeriods.filter(function(oPeriod) {
				return oPeriod.PeriodID === sPeriodID;
			});
			if (aPeriods.length === 1) {
				return aPeriods[0].PeriodName;
			} else {
				return "";
			}
		},


		getAllPeriodsInIndicatorRange: function(sMISSolutionID) {
			let aPeriods = this.getProperty("/aPeriods" + sMISSolutionID);

			aPeriods = aPeriods.filter(function(oPeriod) {
				return oPeriod.IsInIndicatorRange === true && oPeriod.PeriodID !== constants.PERIODS
					.CURRENT_ID && oPeriod.PeriodID !==
					constants.PERIODS.FUTURE_ID;
			});

			return aPeriods;
		},

		getReportPeriod: function(sMISSolutionID) {
			let aPeriods = this.getProperty("/aPeriods" + sMISSolutionID);

			aPeriods = aPeriods.filter(function(oPeriod) {
				return oPeriod.PeriodID === constants.PERIODS.REPORT_ID;
			});

			return aPeriods[0];
		},

		getCurrentPeriod: function(sMISSolutionID) {
			let aPeriods = this.getProperty("/aPeriods" + sMISSolutionID);

			aPeriods = aPeriods.filter(function(oPeriod) {
				return oPeriod.PeriodID === constants.PERIODS.CURRENT_ID;
			});

			return aPeriods[0];
		},

		getFuturePeriod: function(sMISSolutionID) {
			let aPeriods = this.getProperty("/aPeriods" + sMISSolutionID);

			aPeriods = aPeriods.filter(function(oPeriod) {
				return oPeriod.PeriodID === constants.PERIODS.FUTURE_ID;
			});

			return aPeriods[0];
		},

		bindList: function(sPath, oContext, aSorters, aFilters, mParameters) {

			if (mParameters && mParameters.additionalElement) {
				// let sStoredPath = this._cacheData(sPath, aFilters, mParameters && mParameters.additionalElement);
				let mData = this.getProperty(sPath);
				let aResults = mData ? mData.slice(0) : [];

				// Calculate the actual path based on the additional element
				sPath += "|a-" + hash(JSON.stringify(mParameters.additionalElement));

				aResults.unshift(mParameters.additionalElement);
				this.setProperty(sPath, aResults);
				return JSONModel.prototype.bindList.apply(this, [sPath, oContext, aSorters, aFilters, mParameters]);
			}

			return JSONModel.prototype.bindList.apply(this, arguments);
		}

	});

});