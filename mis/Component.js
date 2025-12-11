sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/core/message/MessageParser",
	"sap/ui/model/json/JSONModel",
	"sap/ui/dom/includeStylesheet",
	"mis/model/models",
	"mis/common/models/ErrorHandler",
	"mis/common/models/ImageModel",
	"mis/common/models/ReadOnlyModel",
	"mis/common/models/RefreshableReadOnlyModel",
	"mis/common/models/PeriodsModel",
	"mis/common/models/CachedModel",
	"mis/common/models/LocalStorageModel",
	"mis/common/models/OrgHierarchyModel",
	"mis/common/models/MISServiceHelper",
	"mis/common/routing/MISRouter",
	"mis/common/controller/TextObjectDialogHelper",
	"mis/common/util/MISDevice",
	"mis/common/util/Icons",
	"mis/common/controls/textobject/utils/TextObjectHelper",
	"mis/common/controls/textobject/utils/ValidationHelper",
	"mis/common/constants/ConstantValueHelps",
	"mis/common/constants/constants"
], function(
	UIComponent, MessageParser, JSONModel, includeStylesheet, models, ErrorHandler, ImageModel, ReadOnlyModel, RefreshableReadOnlyModel,
	PeriodsModel, CachedModel, LocalStorageModel, OrgHierarchyModel, MISServiceHelper, MISRouter,
	TextObjectDialogHelper, MISDevice, Icons, TextObjectHelper, ValidationHelper, ConstantValueHelps, constants
) {
	"use strict";

	let NoOpMessageParser = MessageParser.extend("mis.NoOpMessageParser", {
		parse: function() {}
	});



	return UIComponent.extend("mis.Component", {

		metadata: {
			manifest: "json"
		},


		/**
		 * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
		 * In this function, the device and settings models are set and the router is initialized.
		 * @public
		 * @override
		 */
		init: function() {

			//OSS 186084/2019
			//Required to sign-in the BI server - because POST command in iframe is not able to load without sign-in
			$.get({
				url: "https://vheqad84ci.sap.equinor.com:44300/sap/opu/odata/NEWMIS/MAIN_SRV/ServerURL?ReportTechnologyID='DS'&$format=json",
				success: function(result) {
					$('<iframe src="' + result.d.ServerURL.ReportTestUrl +
						'" frameborder="0" width="0" height="0" scrolling="no" style="position: absolute;" />'
					).appendTo(
						document.body);
				}
			});
			//End of OSS 186084/2019


			// load custom CSS for current theme
			let sCurrentTheme = sap.ui.getCore().getConfiguration().getTheme();
			let sCustomStylePath = sap.ui.require.toUrl("mis") + "/css/" + sCurrentTheme + "/style.css";
			includeStylesheet(sCustomStylePath);

			// set the org hierarchy model
			this.setModel(new OrgHierarchyModel(this.getModel()), "orgHierarchy");

			// Add icons to IconPool before createContent is called
			Icons.initializeIcons();

			// call the base component's init function
			UIComponent.prototype.init.apply(this, arguments);

			// Set inline-count as default behaviour to save back-end resources
			this.getModel().setDefaultCountMode(sap.ui.model.odata.CountMode.Inline);

			// initialize the error handler with the component
			this._oErrorHandler = new ErrorHandler(this);


			this._initializeModels();

			//set the domain to fix iframe same origin problem with bw reports
			//see note https://me.sap.com/notes/1048797
			let sSecondLevel = location.hostname.split(".").slice(1).join(".");
			if (sSecondLevel.length > 0) {
				try {
					// Breaks when accessed via IP
					document.domain = sSecondLevel;
				} catch (ex) {
					// ignored
				}
			}

			//INFO the router is not initialized here!
			//it is initialized in the app.controller after the initial odata call
			//fetched all the information we need to properly react to incoming route matches
			// --- this.getRouter().initialize(); ---

			// Workaround call
			this.doubleTouchZoomFix();
		},

		_initializeModels: function() {
			// set the device model
			let oDeviceModel = models.createDeviceModel();
			oDeviceModel.setProperty("/misMobile", MISDevice.isMobile());
			oDeviceModel.setProperty("/misNoSupportDragAndDrop", !MISDevice.supportsDragAndDrop());
			this.setModel(oDeviceModel, "device");


			// set the image model
			this.setModel(new ImageModel("mis"), "img");
			// set the settings model
			this.setModel(new ReadOnlyModel(), "settings");
			// set the overview settings model
			this.setModel(new JSONModel(), "overviewSettings");
			// set the user context model
			this.setModel(new ReadOnlyModel(), "userContext");
			// set system messages model
			this.setModel(new ReadOnlyModel(), "systemMessages");
			// set model for general application rules customized on the back-end
			this.setModel(new JSONModel(), "rules");
			// set model for text object options while open from list view popover
			this.setModel(new JSONModel(), "textObjectOptions");
			// set model for assurance report activity types
			this.setModel(new JSONModel(), "assuranceReportActivityTypeModel");
			// set model for function area filters
			this.setModel(new JSONModel(), "functionAreaModel");

			// set message model for error handling
			this.setModel(sap.ui.getCore().getMessageManager().getMessageModel(), "message");
			// The model collecting global application states, currently meeting state
			this._stateModel = new LocalStorageModel("mis-state", {
				meeting: {
					ID: false,
					path: ""
				},
				exports: {
					// sExportID: mExportData
				}
			});
			this.setModel(this._stateModel, "state");

			// set Text Object Rules model (define what boundary values for editing text objects are used)
			let oTextObjectRulesModel = new RefreshableReadOnlyModel();
			this.setModel(oTextObjectRulesModel, "textObjectRules");
			oTextObjectRulesModel.setRefreshFunction(function() {
				return new Promise(function(fnResolve, fnReject) {
					this.getModel().callFunction("/TextobjRules", {
						success: function(oData) {
							fnResolve(oData.TextobjRules);
						},
						error: fnReject
					});
				}.bind(this));
			}.bind(this), (5 * 60 * 1000));

			// set a value help model to avoid reloading static value helps from the back-end every time
			// also contains some default value help data
			let oNoMessageModel = this.getModel("nomessages");
			oNoMessageModel.setMessageParser(new NoOpMessageParser());
			this.setModel(new CachedModel(oNoMessageModel, ConstantValueHelps), "vh");

			// set Text IDs for weekly report model
			let oTextIDsForWRModel = new RefreshableReadOnlyModel();
			this.setModel(oTextIDsForWRModel, "textIDsForWR");
			oTextIDsForWRModel.setRefreshFunction(function() {
				return new Promise(function(fnResolve, fnReject) {
					this.getModel().callFunction("/TextIDsForWR", {
						success: function(oData) {
							fnResolve(oData.results);
						},
						error: fnReject
					});
				}.bind(this));
			}.bind(this), (5 * 60 * 1000));

			//set the model that handles the data to  display and change of periods
			let oPeriodsModel = new PeriodsModel();
			oPeriodsModel.setRouter(this.getRouter());
			this.setModel(oPeriodsModel, "periodsModel");

			// Add deferred group to ODataModel, so we can use them later
			let oODataModel = this.getModel();
			oODataModel.setDeferredGroups(oODataModel.getDeferredGroups().concat(["variables", "relations",
				"publishRisks", "riskMapOffset", "massPostTrigger", "forceMassPostTrigger"
			]));
			let mChangeGroups = oODataModel.getChangeGroups();
			mChangeGroups["*"].single = true;
			mChangeGroups["ShowOnChart"] = {
				groupId: "riskMapOffset",
				changeSetId: "riskMapOffset",
				single: false
			};
			oODataModel.setChangeGroups(mChangeGroups);


			let mHeaders = oODataModel.getHeaders();
			mHeaders["X-Browser-Language"] = sap.ui.getCore().getConfiguration().getFormatLocale();
			oODataModel.setHeaders(mHeaders);

			// Set the model for the ServiceHelper once at application start
			MISServiceHelper.setModel(oODataModel);

			// Initialize Helper instances with MIS models
			TextObjectHelper.initialize(oODataModel, this.getModel("i18n"));
			ValidationHelper.initialize(oODataModel, this.getModel("i18n"));
		},

		/**
		 * @public
		 * @override
		 */
		createContent: function() {
			// call the base component's createContent function
			let oMainView = UIComponent.prototype.createContent.apply(this, arguments);

			this._oTextObjectDialogHelper = new TextObjectDialogHelper(this);
			this._oTextObjectDialogHelper.initializeDialog(oMainView);

			return oMainView;
		},

		/**
		 * The component is destroyed by UI5 automatically.
		 * In this method, the ErrorHandler is destroyed.
		 * @public
		 * @override
		 */
		destroy: function() {
			this._oErrorHandler.destroy();
			// call the base component's destroy function
			UIComponent.prototype.destroy.apply(this, arguments);
		},

		/**
		 * This method can be called to determine whether the sapUiSizeCompact or sapUiSizeCozy
		 * design mode class should be set, which influences the size appearance of some controls.
		 * @public
		 * @return {string} css class, either 'sapUiSizeCompact' or 'sapUiSizeCozy' - or an empty string if no css class should be set
		 */
		getContentDensityClass: function() {
			return MISDevice.getContentDensityClass();
		},

		/**
		 * @return {string}  the relative path for the OData service defined in manifest.json
		 */
		getServicePathFromManifest: function() {
			let oManifest = this.getManifestObject();
			let oSapApp = oManifest.getEntry("sap.app");
			return oSapApp.dataSources.mainService.uri;
		},

		getTextObjectDialogHelper: function() {
			return this._oTextObjectDialogHelper;
		},

		getErrorHandler: function() {
			return this._oErrorHandler;
		},

		////// Global Meeting State

		startMeeting: function(sMISSolutionId, sMeetingId) {
			this._stateModel.setProperty("/meeting/ID", sMeetingId);
			let sPath = "/MeetingSet(MISSolutionID='" + sMISSolutionId + "',ID=guid'" + sMeetingId +
				"',SharedOrgID='00000000',PeriodID='" + constants.PERIODS.CURRENT_ID +
				"')";
			this._stateModel.setProperty("/meeting/path", sPath);
			//used to find out if a meeting was stopped and started a2aNavigationListItem
			//this then triggers a recreation of the meetingsPopover
			this._stateModel.setProperty("/meeting/iStartTimeStamp", Date.now());
		},

		endMeeting: function(sMeetingId) {
			this._stateModel.setProperty("/meeting/ID", false);
			this._stateModel.setProperty("/meeting/path", "");
			this._stateModel.setProperty("/meeting/iStartTimeStamp", undefined);
		},

		isMeetingActive: function() {
			return !!this._stateModel.getProperty("/meeting/ID");
		},

		// Workaround to disable double touch zoom on IPad
		doubleTouchZoomFix: function() {
			let lastTouchEnd = 0;
			document.addEventListener("touchend", function(event) {
				let now = (new Date()).getTime();
				if (now - lastTouchEnd <= 1000) {
					event.preventDefault();
					$(this).click();
				}
				lastTouchEnd = now;
			}, false);
		}

	});

});