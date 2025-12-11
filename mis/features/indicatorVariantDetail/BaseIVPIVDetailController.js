sap.ui.define([
	"mis/common/controller/TextObjectDetailController",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast",
	"sap/ui/core/format/DateFormat",
	"mis/common/routing/MISRouter",
	"mis/common/models/ErrorHandler",
	"mis/common/constants/constants",
	"mis/common/controls/helper/URLFormSubmit",
	"mis/features/indicatorVariantDetail/OutcomeAndTrends.controller",
	"mis/common/util/MISDevice",
	"sap/m/Dialog",
	"sap/base/Log",
	"sap/m/Text",
	"sap/m/Button"
], function(TextObjectDetailController, JSONModel, MessageToast, DateFormat, MISRouter, ErrorHandler, constants,
	URLFormSubmit, OutcomeAndTrendsController, MISDevice, Dialog, Log, Text, Button) {
	"use strict";

	/*

	 */
	return TextObjectDetailController.extend("mis.features.indicatorVariantDetail.BaseIVPIVDetailController", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * create viewModel and attach MISRouter events.
		 */
		onInit: function() {
			if (TextObjectDetailController.prototype.onInit) {
				TextObjectDetailController.prototype.onInit.apply(this, arguments);
			}

			//triggers the display of the outcome and trend indicator in the textObjectHeader
			this._oViewModel.setProperty("/bOutcomeTrendVisible", true);

			this._oViewModel.setProperty("/bShowSecurityClassification", false);


			//default selected tab
			this._oViewModel.setProperty("/sSelectedReportTabKey", "kpi");

			this.getView().byId("indicatorFooterTrigger").attachBrowserEvent("mouseenter", this.onShowFooter.bind(
				this));
		},

		/**
		 * unhook the MISRouter events
		 */
		onExit: function() {
			if (TextObjectDetailController.prototype.onExit) {
				TextObjectDetailController.prototype.onExit.apply(this, arguments);
			}
		},

		//add the setup button to the front of the overflow toolbar
		_addSetupButton: function(oHeaderButtonToolbar) {
			// Hide Setup button in tablet mode
			if (!MISDevice.isMobile()) {
				let oSetupButton = sap.ui.xmlfragment("mis.features.indicatorVariantDetail.AdditionalSetupHeaderButton",
					this);
				oHeaderButtonToolbar.insertContent(oSetupButton);
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Event handlers
		// /////////////////////////////////////////////////////////////////////////////

		_onNavigatedToTextObject: function() {
			if (TextObjectDetailController.prototype._onNavigatedToTextObject) {
				TextObjectDetailController.prototype._onNavigatedToTextObject.apply(this, arguments);
			}

			this._nHistoryLengthOnEntry = window.history.length;
		},

		onBack: function() {
			this.byId("idIFrameKPI").setSrc("");
			this.byId("idIFrameDrilldown").setSrc("");
			this.byId("idIFrameTargetForecast").setSrc("");
			let nCurrentHistoryLength = window.history.length;
			let nStepsBack = this._nHistoryLengthOnEntry - nCurrentHistoryLength - 1;
			window.history.go(nStepsBack);
		},

		_changePublishState: function(bPublish) {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oIndicator = this.getView().getBindingContext().getObject();
			let sFunctionName = bPublish ? "/Publish" : "/Depublish";

			this._setViewBusy(true);
			this.getModel().callFunction(sFunctionName, {
				method: "POST",
				urlParameters: {
					"PIV_IDs": oIndicator.ID,
					MISSolutionID: oIndicator.MISSolutionID
				},
				success: function(oData) {
					this._setViewBusy(false);
					let sSuccessMessageKey = bPublish ? "successMessageIndicatorPublishedTriggered" :
						"successMessageIndicatorDepublishedTriggered";
					MessageToast.show(oBundle.getText(sSuccessMessageKey));
					this.refreshTextObject(true);
				}.bind(this),
				error: function(oError) {
					this._setViewBusy(false);
					let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
					this.showErrorMessage(oErrorDetails.sMessage);
					this.refreshTextObject(true);
				}.bind(this)
			});
		},

		onPublishPressed: function() {
			this._showPublishDialog().then(function() {
				let oIndicator = this.getView().getBindingContext().getObject();
				if (oIndicator.PublishingStatusID === "1") { //published
					//ask before republish
					let oBundle = this.getModel("i18n").getResourceBundle();
					this.showYesNoMessagebox(oBundle.getText("appConfirmRePublishTitle"), oBundle.getText(
						"appConfirmRePublish"), function() {
						this._changePublishState(true);
					}.bind(this));
				} else {
					//not published yet so just publish
					this._changePublishState(true);
				}
			}.bind(this));
		},

		_showPublishDialog: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			let oCallingObject = this.getView().getBindingContext().getObject();
			// Show Dialog if the period is current an the Indicator is not published in the previous period.
			const bPublishedBefore = !(
				oCallingObject.PeriodID === "CURRENT" &&
				oCallingObject.LastPublishedIndicator &&
				oCallingObject.LastPublishedIndicator.PeriodID &&
				oCallingObject.LastPublishedIndicator.PeriodID !== "REPORT"
			);

			if (bPublishedBefore) {
				return Promise.resolve();
			}
			return new Promise(function(resolve, reject) {
				let oDialog = null;
				let oOKButton = new Button({
					text: oBundle.getText("appOKButtonText"),
					press: function() {
						oDialog.close();
						resolve();
					}
				});
				oDialog = new Dialog({
					title: oBundle.getText("indicatorDialogPublishNotPublishedBeforeTitle"),
					type: sap.m.DialogType.Message,
					content: [
						new Text({
							text: oBundle.getText("indicatorDialogPublishNotPublishedBefore")
						}),

					],
					beginButton: oOKButton,
					afterClose: function() {
						oDialog.destroy();
					}
				});
				oDialog.addStyleClass(MISDevice.getContentDensityClass());

				oDialog.open();
			});
		},

		onDepublishPressed: function() {
			let oBundle = this.getModel("i18n").getResourceBundle();
			this.showYesNoMessagebox(oBundle.getText("appConfirmDepublishTitle"), oBundle.getText(
					"appConfirmDepublish"),
				function() {
					this._changePublishState(false);
				}.bind(this));
		},

		onSetOutcomeAndTrendPressed: function() {
			let sServiceUrl = this.getOwnerComponent().getServicePathFromManifest();
			let oController = OutcomeAndTrendsController.createDialog(sServiceUrl, constants.PIV_DIALOG
				.OUTCOME_AND_TREND, this.getModel(),
				this.getView(),
				this.getView().getBindingContext().getObject(),
				function(bCanceled) {
					if (bCanceled === false) {
						this.refreshTextObject(true);
					}
				}.bind(this));
			oController.showInDialog();
		},

		onPublishManuallyPressed: function() {
			let sServiceUrl = this.getOwnerComponent().getServicePathFromManifest();
			let oController = OutcomeAndTrendsController.createDialog(sServiceUrl, constants.PIV_DIALOG
				.MANUAL_PUBLISHING, this.getModel(),
				this.getView(),
				this.getView().getBindingContext().getObject(),
				function(bCanceled) {
					if (bCanceled === false) {
						this.refreshTextObject(true);
					}
				}.bind(this));
			oController.showInDialog();
		},

		//triggered from the button bar on the right side of the detail page
		onShowReportDefinition: function() {
			let oObject = this.getView().getBindingContext().getObject();
			this.getOwnerComponent().getTextObjectDialogHelper().showReportDefinition(oObject.ReportDefinitionID);
		},

		onShowFooter: function() {
			let oFooter = this.getView().byId("indicatorFooter");
			oFooter.setMinimized(false);
		},

		onHideFooter: function() {
			let oFooter = this.getView().byId("indicatorFooter");
			oFooter.setMinimized(true);
		},

		//Temporary fix for drilldown to open in new window
		onIndicatorTabSelect: function(oEvent) {
			let sURL = this._getCurrentReportURL();
			if (this.getModel("viewModel").getProperty("/sSelectedReportTabKey") === "kpi") {
				return;
			}
			if (sURL) {
				if (this._getUsePOST()) {
					URLFormSubmit.post("_blank", sURL);
				} else {
					sap.m.URLHelper.redirect(sURL, true);
				}
			} else {
				Log.error("Missing URL");
			}
			oEvent.getSource().setSelectedKey("kpi");
		},

		onOpenReportInNewTab: function() {
			this._oViewModel.setProperty("/ExpandFullScreen", true);
			let sURL = this._getCurrentReportURL();
			if (sURL) {
				if (this._getUsePOST()) {
					URLFormSubmit.post("_blank", sURL);
				} else {
					sap.m.URLHelper.redirect(sURL, true);
				}
			} else {
				Log.error("Missing URL");
			}
			this._oViewModel.setProperty("/ExpandFullScreen", false);
		},

		onPressIndicatorLastPublished: function(oEvent) {
			const mIndicator = oEvent.getSource().getBindingContext().getProperty("LastPublishedIndicator");
			if (this._isRunningInDialog()) {
				this.shownInDialog(mIndicator.MISSolution, mIndicator.ID, mIndicator.PeriodID, this._fnCloseDialog);
			} else {
				this.getRouter().navToPeriodIndicatorVariantDetail(mIndicator.MISSolution, mIndicator.ID, true, mIndicator.PeriodID);
			}
			oEvent.preventDefault();
		},



		_getIFrameForTabID: function(sTabID) {
			let mTabURLPropertyMapping = {
				"kpi": "idIFrameKPI",
				"drilldown": "idIFrameDrilldown",
				"targetAndForecast": "idIFrameTargetForecast"
			};

			let sIFrameID = mTabURLPropertyMapping[sTabID];

			let oIFrame = this.getView().byId(sIFrameID);
			return oIFrame;
		},

		_getCurrentReportURL: function() {
			let sCurrentTab = this._oViewModel.getProperty("/sSelectedReportTabKey");
			let oIFrame = this._getIFrameForTabID(sCurrentTab);
			return oIFrame.getSrc();
		},

		_getUsePOST: function() {
			let sCurrentTab = this._oViewModel.getProperty("/sSelectedReportTabKey");
			let oIFrame = this._getIFrameForTabID(sCurrentTab);
			return oIFrame.getUsePOST();
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Overrides from TextObjectDetailController and BaseController
		// /////////////////////////////////////////////////////////////////////////////

		/*
		 * the navigation that happens after the user changed the period selector in display mode
		 */
		triggerPeriodChangeNavigation: function(oRouter, sSelectedPeriod) {
			let oPromise;
			let oModel = this.getModel();
			let bIsMonitoringReport = this._isMonitoringReport();

			if (sSelectedPeriod === constants.PERIODS.FUTURE_ID) {
				//user wants to see the future, assumption: he wants to see the IV
				//assumption here the textObject is a PIV because PIV would already be in the FUTURE
				let oIV = this._getIV();
				if (oIV.PeriodID !== constants.PERIODS.FUTURE_ID) {
					this._setViewBusy(true);
					oPromise = this._fetchPivID(oModel, this._sMISSolutionID, oIV.ID, constants.PERIODS.FUTURE_ID);
					oPromise.then(function(oRes) {
						this._setViewBusy(false);
						this.getRouter().navToPeriodIndicatorVariantDetail(oIV.MISSolutionID, oRes.sPivID, true,
							oRes.sPeriodID);
						this.getModel("periodsModel").setProperty("/sSelectedPeriod", oRes.sPeriodID);
					}.bind(this), function() {
						this._showIVPIVNotFoundErrorMessage(bIsMonitoringReport, sSelectedPeriod);
						//reset the selected period to the old one
						this.getModel("periodsModel").setProperty("/sSelectedPeriod", this._sPeriodID);
						this._setViewBusy(false);
					}.bind(this));
				} else {
					this.getRouter().navToIndicatorVariantDetail(oIV.MISSolutionID, oIV.ID, true, constants.PERIODS
						.FUTURE_ID);
				}
			} else {
				let sIVID = this._getIVID();
				if (sIVID === null) {
					//there is no IV id but we have a new period for the existing PIV -> use existing PIV id and new period
					//happnes when the user opens a deeplink to a PIV in CURRENT but this is no longer the valid period
					this.getRouter().navToPeriodIndicatorVariantDetail(this._sMISSolutionID, this._sTextObjectID, true,
						sSelectedPeriod);
					return;
				}

				this._setViewBusy(true);
				oPromise = this._fetchPivID(oModel, this._sMISSolutionID, sIVID, sSelectedPeriod);
				oPromise.then(function(oRes) {
					this._setViewBusy(false);
					this.getRouter().navToPeriodIndicatorVariantDetail(this._sMISSolutionID, oRes.sPivID, true,
						sSelectedPeriod);
				}.bind(this), function() {
					//no pivID found
					this._showIVPIVNotFoundErrorMessage(bIsMonitoringReport, sSelectedPeriod);
					//reset the selected period to the old one
					this.getModel("periodsModel").setProperty("/sSelectedPeriod", this._sPeriodID);
					this._setViewBusy(false);
				}.bind(this));

			}
		},

		_showIVPIVNotFoundErrorMessage: function(bIsMonitoringReport, sPeriodID) {
			let oSelectedPeriod = this.getModel("periodsModel").getProperty("/aPeriods").filter(function(oPeriod) {
				return oPeriod.PeriodID === sPeriodID;
			});

			if (bIsMonitoringReport) {
				this.showErrorMessage(this.getModel("i18n").getResourceBundle().getText(
					"errorMessageIndicatorVariantDetailMonitoringReportDoesNotExist", [
						oSelectedPeriod[0].PeriodName
					]));
			} else {
				this.showErrorMessage(this.getModel("i18n").getResourceBundle().getText(
					"errorMessageIndicatorVariantDetailIndicatorDoesNotExist", [
						oSelectedPeriod[0].PeriodName
					]));
			}
		},

		_isMonitoringReport: function() {
			if (!this.getView().getBindingContext()) {
				return false;
			}

			let oObject = this.getView().getBindingContext().getObject();
			if (!oObject) {
				return false;
			}

			return oObject.ReportType === "2";
		},

		_getIVID: function() {
			//INFO get overwritten in
		},

		_getIV: function() {

		},

		_fetchPivID: function(oModel, sMISSolutionID, ID, sSelectedPeriod) {
			return new Promise(function(fullfill, reject) {

				oModel.callFunction("/GetPIVfromIV", {
					method: "GET",
					urlParameters: {
						IndicatorVariantID: ID,
						PeriodID: sSelectedPeriod,
						MISSolutionID: sMISSolutionID
						// ObjectType: "IV"
					},
					success: function(oData) {
						if (oData && oData.GetPIVfromIV && oData.GetPIVfromIV
							.IndicatorPeriodVariantID) {
							fullfill({
								sPivID: oData.GetPIVfromIV.IndicatorPeriodVariantID,
								sPeriodID: oData.GetPIVfromIV.PeriodID
							});
						} else {
							reject();
						}
					},
					error: function(oError) {
						reject();
					}
				});

			});
		},



		/**
		 * @param  {object} oODataModel the odata model
		 * @param  {object} oTextObject the text object from the binding change event handler
		 */
		onViewBoundToTextObject: function(oODataModel, oTextObject) {
			if (TextObjectDetailController.prototype.onViewBoundToTextObject) {
				TextObjectDetailController.prototype.onViewBoundToTextObject.apply(this, arguments);
			}
			this._updateTextObjectTypeName();

			this._oViewModel.setProperty("/bShowIndicatorPublishedVersionLink", (oTextObject.IndVarID && oTextObject
				.LastPublishedIndicator.PeriodID !==
				oTextObject.PeriodID));
			let openDDTab = this.getModel("periodsModel").getProperty("/sOpenDrilldown");
			let openTFTab = this.getModel("periodsModel").getProperty("/sOpenTargetForecast");
			if (oTextObject.DisplayDrilldown && (oTextObject.DrilldownInitialTab || openDDTab)) {
				this._oViewModel.setProperty("/sSelectedReportTabKey", "drilldown");
				this.getModel("periodsModel").setProperty("/sOpenDrilldown", false);
			} else if (oTextObject.DisplayTargetForecast && (oTextObject.TargetForecastInitialTab || openTFTab)) {
				this._oViewModel.setProperty("/sSelectedReportTabKey", "targetAndForecast");
				this.getModel("periodsModel").setProperty("/sOpenTargetForecast", false);
			} else {
				this._oViewModel.setProperty("/sSelectedReportTabKey", "kpi");
			}
		},

		_updateTextObjectTypeName: function() {
			this._oViewModel.setProperty("/sTextObjectTypeName", this.getTextObjectTypeName());
		},

		/**
		 * @param {string} sSharedOrgID the shared org unit id
		 * @return {string}  the full path to the indicator variant
		 */
		createKeyForTextObject: function(sSharedOrgID) {
			let oKey = {
				"SharedOrgID": sSharedOrgID ? sSharedOrgID : constants.GENERAL.NO_SHARED_ORGID,
				"MISSolutionID": this._sMISSolutionID,
				"ID": this._sTextObjectID,
				"PeriodID": this._sPeriodID
			};
			return this.getModel().createKey(this.getTextObjectCreatePath(), oKey);
		},

		getSubjectPrefix: function() {
			let oContext = this.getView().getBindingContext();
			return oContext.getProperty("ReportDefinition");
		},

		/*
		 * the name that is displayed in the read only part at the end of the
		 * breadcrumbs control and in the confirmation dialog.
		 */
		getTextObjectTypeName: function() {
			return "Indicator"; //For the user it should not be a difference in the name between IV and PIV
		},

		/*
		 * The path of the relation of this text object, so it can be linked
		 * directly when creating another object.
		 */
		getRelationNavigation: function() {
			return "RelatedIndicators";
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Feature Supports
		// /////////////////////////////////////////////////////////////////////////////

		supportsPerspectives: function() {
			return false;
		},

		supportsStrategicPillar: function() {
			return false;
		},

		supportsSubjectPrefix: function() {
			return true;
		},

		supportsBreadcrumbs: function() {
			return true;
		},

		supportsSharingToOtherOrgUnit: function() {
			return true;
		},

		supportsAttachments: function() {
			return true;
		},

		supportsExternalLinks: function() {
			return true; //TODO activate when available in backend
		},

		supportsRelatedActions: function() {
			// only supported on A2A and PR
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A || this._sMISSolutionID === constants
				.MIS_SOLUTIONS.PR;
		},

		supportsRelatedRisks: function() {
			// only supported on A2A and PR
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A || this._sMISSolutionID === constants
				.MIS_SOLUTIONS.PR;
		},

		supportsRelatedIndicators: function() {
			return true;
		},

		supportsRelatedStrategicObjectives: function() {
			//only supported on A2A
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
		},

		supportsReportDefinition: function() {
			return true;
		},

		supportsRelatedActivities: function() {
			return this._sMISSolutionID === constants.MIS_SOLUTIONS.A2A;
		},

		supportsRelatedMeetings: function() {
			return false;
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// button visibility flags override
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * override to hide the period selector in WR detail page
		 * @param  {boolean} bRunningInDialog indicates if the view/controller is in a dialog or not
		 */
		_switchToDisplayMode: function(bRunningInDialog) {
			if (TextObjectDetailController.prototype._switchToDisplayMode) {
				TextObjectDetailController.prototype._switchToDisplayMode.apply(this, arguments);
			}

			// No editing on detail page
			this._oViewModel.setProperty("/bEditVisible", false);

			// No deleting on detail page
			this._oViewModel.setProperty("/bDeleteVisible", false);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////
		lastPublishedFormatter: function(sPublishingStatusID, oLastPublishedAt, sLastPublishedFirstName,
			sLastPublishedLastName) {
			if (sPublishingStatusID !== "1") {
				return this.getModel("i18n").getResourceBundle().getText("generalNotPublished");
			}
			let sResult = sLastPublishedFirstName + " " + sLastPublishedLastName;

			let oDateTimeFormat = DateFormat.getDateTimeInstance({
				style: "short"
			});
			let sFormattedDate = oDateTimeFormat.format(oLastPublishedAt);
			if (sFormattedDate !== "") {
				sResult = sFormattedDate + " · " + sResult;
			}

			return sResult;
		},

		getPIVUrl: function(sID, sPeriodID) {
			return this.getRouter().urlForPeriodIndicatorVariantDetail(sID, this._sMISSolutionID, sPeriodID);
		},

		//depending on the sGeneratingMethod select either the ExternalReferenceURL or the URL that was genereated
		//in the backend for WAD or DS reports.
		urlSelectorFormatter: function(sGeneratingMethod, sResultUrl, sFullScreenURL, bExpandFullScreen, sExternalReferenceURL) {
			if (sGeneratingMethod === "3") { // ExternalReferenceURL
				return sExternalReferenceURL;
			}
			if (bExpandFullScreen) {
				return sFullScreenURL;
			}
			return sResultUrl;
		}

	});
});