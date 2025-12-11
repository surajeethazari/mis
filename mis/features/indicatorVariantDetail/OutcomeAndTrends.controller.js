sap.ui.define([
	"mis/common/controller/BaseController",
	"mis/common/textObject/formatter",
	"sap/m/MessageToast",
	"sap/ui/model/Filter",
	"sap/ui/model/Sorter",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Toolbar",
	"sap/m/ToolbarSpacer",
	"sap/m/Title",
	"sap/ui/model/json/JSONModel",
	"mis/common/routing/MISRouter",
	"sap/m/UploadCollectionItem",
	"sap/m/UploadCollectionParameter",
	"sap/m/ObjectAttribute",
	"mis/common/constants/constants",
	"mis/common/models/ErrorHandler",
	"mis/common/util/MISDevice"
], function(BaseController, formatter, MessageToast, Filter, Sorter, Button, Dialog, Toolbar, ToolbarSpacer, Title, JSONModel,
	MISRouter, UploadCollectionItem, UploadCollectionParameter, ObjectAttribute, constants, ErrorHandler, MISDevice) {
	"use strict";

	//TODO cleanup dependencies when not used

	let OutcomeAndTrendsController = BaseController.extend("mis.features.indicatorVariantDetail.OutcomeAndTrends", {
		_formatter: formatter,
		_bCanceled: false,

		onInit: function() {
			BaseController.prototype.onInit.apply(this);
			this._oDialogModel = new JSONModel({
				bShowOutcomeAndTrend: true,
				bShowPublishManual: false,
				bShowUpload: false,
				bShowAAA: true,
				bShowTarget: true,
				bShowForecast: true,
				bActualNull: false,
				bActualYTDNull: false,
				bAVG12MNull: false,
				bTargetNull: false,
				bForecastNull: false,
				sActualX: "",
				sActualYtdX: "",
				sAverage12mX: "",
				sForecastX: "",
				sTargetX: "",
				nActual: 0.00,
				nActualYtd: 0.00,
				nAverage12m: 0.00,
				nForecast: 0.00,
				nTarget: 0.00,
				sHeightHeight: "medium",
				sTrendID: "",
				sOutcomeID: "",
				nLabelSpanL: 4,
				nLabelSpanM: 4,
				nEmptySpanL: 2,
				nEmptySpanM: 2,
				nColumsL: 2,
				nColumsM: 2
			});
		},

		onPublishReport: function(oEvent) {
			/* ******************************************************************************************************
			 * used in Explorer -> Ambtion Statement
			 *	user can select and remove multiple statements with the REMOVE button in the toolbar
			 * user will also be asked if they actually want to remove the items
			 *
			 ****************************************************************************************************** */

		},

		onDepublishReport: function(oEvent) {
			/* ******************************************************************************************************
			 * used in Explorer -> Ambtion Statement
			 *	user can select and remove multiple statements with the REMOVE button in the toolbar
			 * user will also be asked if they actually want to remove the items
			 *
			 ****************************************************************************************************** */

		},
		// /////////////////////////////////////////////////////////////////////////////
		// /// Help
		// /////////////////////////////////////////////////////////////////////////////
		_onOpenDocumentLink: function(oEvent) {
			let oDocumentLink = oEvent.getSource().getBindingContext().getObject();
			let oWindow = window.open(oDocumentLink.Link, "_blank");
			oWindow.focus();
		},


		onOpenManualPublishing: function(oEvent) {
			this._onOpenDocumentLink(oEvent);
		},
		// /////////////////////////////////////////////////////////////////////////////
		// /// File Uploads
		// /////////////////////////////////////////////////////////////////////////////

		onChange: function(oEvent) {
			let oODataModel = this.getView().getModel();
			// Stellen das CSRF Token wenn ein File hinzugefügt ist
			let oUploadCollection = oEvent.getSource();
			let oCustomerHeaderToken = new UploadCollectionParameter({
				name: "x-csrf-token",
				value: oODataModel.getSecurityToken()
			});
			oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
		},

		/**
		 * called from the control before the upload happens.
		 * this is used to store the fileName in the "slug" parameter and use
		 * it in the upload.
		 * @param  {object} oEvent event parameter
		 */
		onBeforeUploadStarts: function(oEvent) {
			let oCustomerHeaderSlug = new UploadCollectionParameter({
				name: "slug",
				value: oEvent.getParameter("fileName")
			});
			oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
		},

		/**
		 * delete a specific attachment
		 * @param  {object} oODataModel   instance of the odata model
		 * @param  {string} sAttachmentID id of the attachment that will be deleted.
		 * @param  {string} sAttachmentSubID sub id of the attachment that will be deleted.
		 * @returns {Promise} when successful
		 */
		_removeAttachment: function(oODataModel, sAttachmentID, sAttachmentSubID) {
			return new Promise(function(fnResolve, fnReject) {
				let oKey = {
					"AttachmentID": sAttachmentID,
					"AttachmentSubID": sAttachmentSubID
				};

				let sKey = oODataModel.createKey("/ReportResultSet", oKey);
				oODataModel.remove(sKey, {
					success: fnResolve,
					error: fnReject
				});
			});
		},


		_bindUploadCollection: function() {
			let sPath = this._oCallerView.getBindingContext().getPath() + "/ReportFiles";
			let sUploadUrl = this._sServiceUrl + sPath;

			let oUploadCollection = this.byId("uploadCollection");
			oUploadCollection.setProperty("mimeType", [
				constants.PUBLISH_MIME_TYPES.JPG,
				constants.PUBLISH_MIME_TYPES.PNG,
				constants.PUBLISH_MIME_TYPES.XPNG,
				constants.PUBLISH_MIME_TYPES.GIF,
				constants.PUBLISH_MIME_TYPES.HTML,
				constants.PUBLISH_MIME_TYPES.CSS,
				constants.PUBLISH_MIME_TYPES.XML
			]);
			let oTemplate = new UploadCollectionItem({
				documentId: "{AttachmentID}",
				fileName: "{Filename}",
				mimeType: "{MimeType}",
				url: "{__metadata/media_src}"
			});
			oTemplate.addAttribute(new ObjectAttribute({
				text: "{path: 'CreatedAt', type: 'sap.ui.model.type.DateTime', formatOptions: {style:'short'}}"
			}));

			oUploadCollection.setUploadUrl(sUploadUrl);

			oUploadCollection.setBindingContext(null); //Stop propagation so the determination of new files is easier
			oUploadCollection.bindAggregation("items", {
				path: sPath,
				template: oTemplate,
				sorter: new Sorter("Filename", false)
			});

			oUploadCollection.addDelegate({
				onAfterRendering: function() {
					// TODO: I dont know why this was done, but it failed and I just moved it.
					sap.ui.getCore().byId(oUploadCollection.getId() + "-numberOfAttachmentsTitle")
						.setTitleStyle("H6");
				}
			});

		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

		_showSuccessMessage: function(sMsg) {
			MessageToast.show(sMsg);
		},

		/* eslint-disable complexity, max-statements */
		_initializeDialog: function(sServiceUrl, sType, oView, oODataModel, oCallerView, oCallingObject,
			fnAfterDialogClose) {
			let oBundle = oCallerView.getModel("i18n").getResourceBundle();
			this._sServiceUrl = sServiceUrl;
			this._oCallingObject = oCallingObject;
			this._oSType = sType;
			let that = this;
			this._oODataModel = oODataModel;

			/* this object holds all the information for the variables in the list view:
			 * 0: should the variable be displayed (has it been selected)
			 * 1: the value of the variable in the local model
			 * 2: should it be set to NULL when calling the function import
			 * 3: the value of the NULL indicator in the oData Model
			 * 4: the value of the variable in the oData Model
			 */
			this._oListVariables = [
				[true, "/nActual", "/bActualNull", oCallingObject.ActualNull,
					oCallingObject.Actual
				],
				[true, "/nActualYtd", "/bActualYTDNull", oCallingObject.ActualYTDNull,
					oCallingObject.ActualYtd
				],
				[true, "/nAverage12m", "/bAVG12MNull", oCallingObject.Average12MNull,
					oCallingObject.Average12m
				],
				[true, "/nForecast", "/bForecastNull", oCallingObject.ForecastNull,
					oCallingObject.Forecast
				],
				[true, "/nTarget", "/bTargetNull", oCallingObject.TargetNull,
					oCallingObject.Target
				]
			];

			let sContentHeight = "40%";
			let sContentWidth = "40%";
			this._oCallerView = oCallerView;
			this._oDialogModel.setProperty("/bEditable", true);
			if (oCallingObject.GeneratingMethod === constants.GENERATING_METHODS
				.AUTOMATIC) { // Generating method is automatic, AAAs not editable
				this._oDialogModel.setProperty("/bEditable", false);
			}
			this._oDialogModel.setProperty("/bShowOutcomeTrend", true);
			if (oCallingObject.OutcomeTrendSetting === constants.OUTCOME_TRENDS_SETTINGS
				.NONE) { // No Outcome and Trends Settings
				this._oDialogModel.setProperty("/bShowOutcomeTrend", false);
			}

			let sTrendID = (oCallingObject.TrendID !== "5") ? oCallingObject.TrendID : "";
			let sOutcomeID = (oCallingObject.OutcomeID !== "5") ? oCallingObject.OutcomeID : "";
			this._oDialogModel.setProperty("/sTrendID", sTrendID);
			this._oDialogModel.setProperty("/sOutcomeID", sOutcomeID);

			this._oDialogModel.setProperty("/sTitle", oBundle.getText(
				"indicatorDialogOutcomeAndTrendTitle")); // set the Popup's Title
			let sButtonSave = oBundle.getText("generalSaveButtonText");
			/* Decide which part(s) of the 3in1 Dialog should be displayed:
			 * Outcome And Trend - is default and will always be visible
			 * List View
			 * Publish
			 */
			/* ************************************* List- and or Publish View ******************************************** */
			if (this._oSType === constants.PIV_DIALOG.MANUAL_PUBLISHING) {
				/* ******************* Dealing with the uploadCollection control ****************************************** */
				this._bindUploadCollection();
				/* ******************************************************************************************************** */

				sButtonSave = oBundle.getText("appPublishButtonText");
				this._oDialogModel.setProperty("/bShowUpload", true);
				this._oDialogModel.setProperty("/sTitle", oBundle.getText(
					"indicatorDialogPublishManuallyTitle")); // set the Popup's Title
				sContentHeight = "80%";
				sContentWidth = "60%";
				this._oDialogModel.setProperty("/bShowPublishManual",
					true); // always show ListView when in Publish Mode
			}

			if (oCallingObject.DisplayListAAA ||
				oCallingObject.DisplayListForecast ||
				oCallingObject.DisplayListTarget) {
				this._oDialogModel.setProperty("/bShowPublishManual", true);
			}

			// If List View is activated
			let i = 0;
			for (i = 0; i < this._oListVariables.length; i++) {
				if (this._oListVariables[i][3] ===
					true) { // this is the value of the null value required by the backend
					this._oDialogModel.setProperty(this._oListVariables[i][1], "");
				} else {
					this._oDialogModel.setProperty(this._oListVariables[i][1], this._oListVariables[i][4]);
				}
			}


			if (this._oDialogModel.getProperty("/bShowPublishManual") === true) {
				// below is the form setting if 2 columns are required
				if (oCallingObject.DisplayListAAA && (oCallingObject.DisplayListForecast || oCallingObject
						.DisplayListTarget)) {
					this._oDialogModel.setProperty("/nLabelSpanL", 4);
					this._oDialogModel.setProperty("/nLabelSpanM", 4);
					this._oDialogModel.setProperty("/nEmptySpanL", 2);
					this._oDialogModel.setProperty("/nEmptySpanM", 2);
					this._oDialogModel.setProperty("/nColumsL", 2);
					this._oDialogModel.setProperty("/nColumsM", 2);
				}
				if (!this._oDialogModel.getProperty("/bShowUpload")) {
					sContentHeight = "60%";
					sContentWidth = "60%";
				}
			}

			// Start the Dialog
			this._oDialog = new Dialog({
				busyIndicatorDelay: 0,
				content: oView,
				verticalScrolling: true,
				contentHeight: sContentHeight,
				contentWidth: sContentWidth,
				showHeader: false,
				draggable: true,
				resizable: true,
				// title: "TODO Title?",
				horizontalScrolling: false,
				afterClose: function() {
					that._oDialog.destroy();
					that._oDialog = null;

					if (fnAfterDialogClose && typeof(fnAfterDialogClose) === "function") {
						fnAfterDialogClose(that._bCanceled);
					}
				},
				customHeader: new Toolbar({
					content: [
						new ToolbarSpacer(),
						new Title({
							text: "{dialogModel>/sTitle}"
						}).addStyleClass("sapUiSmallMarginBegin"),
						new ToolbarSpacer(),
						new Button({
							icon: "sap-icon://sys-help",
							press: this.onOpenManualPublishing.bind(this),
							type: "Transparent"
						}).bindElement("/DocumentLinkSet('MANUAL_PUBLISHING')")
					]
				}),
				buttons: [new Button({
					text: sButtonSave,
					press: function() {
						that._bCanceled = false;
						that._onSavePressed();
					}
				}), new Button({
					text: oBundle.getText("generalCancelButtonText"),
					press: function() {
						that._bCanceled = true;
						that._removeMessages(that._oDialogModel);
						that._oDialog.close();
					}
				})]

			});

			// adds th information if the indicator was published in the Reporting period or not
			if (oCallingObject.PeriodID !== "CURRENT" ||
				oCallingObject.LastPublishedIndicator &&
				oCallingObject.LastPublishedIndicator.PeriodID &&
				oCallingObject.LastPublishedIndicator.PeriodID === "REPORT") {
				this._oDialogModel.setProperty("/bNotPublishedInReport", false);
			} else {
				this._oDialogModel.setProperty("/bNotPublishedInReport", true);

				const sPeriodName = oCallerView.getModel("periodsModel").getPeriodName(oCallingObject.MISSolutionID,
					constants.PERIODS.REPORT_ID);
				this.byId("notpublishedmessage").setText(oBundle.getText(
					"indicatorDialogPublishNotPublishedbeforeMessageStrip", sPeriodName));
			}

			this._oDialog.setModel(this._oDialogModel, "dialogModel");
			this._oDialog.addStyleClass("sapUiNoContentPadding");
			this._oDialog.addStyleClass(MISDevice.getContentDensityClass());
			oCallerView.addDependent(this._oDialog);
		},
		/* eslint-enable complexity, max-statements */

		_onSavePressed: function() {
			// pre-fill Outcome & Trend
			// check if Outcome & Trend input is enabled
			let oItemsBinding = this.getView().byId("uploadCollection").getBinding("items");
			let sOutcomeID = this._oDialogModel.getProperty("/sOutcomeID");
			let sTrendID = this._oDialogModel.getProperty("/sTrendID");
			if (this._oDialogModel.getProperty("/bShowOutcomeTrend") === true) {
				sOutcomeID = this.getView().byId("fiOutcome").getSelectedKey();
				sTrendID = this.getView().byId("fiTrend").getSelectedKey();
			}

			this._oDialog.setBusy(true);
			if (oItemsBinding) {
				oItemsBinding.suspend();
			}

			this._removeMessages(this._oDialogModel);


			this._indicatorDataUpdated(sOutcomeID, sTrendID).then(function() {
				return this._filesDeleted();
			}.bind(this)).then(function() {
				return this._filesUploaded();
			}.bind(this)).then(function() {
				this._showSuccessMessage(this.getModel("i18n").getResourceBundle().getText(
					"successMessageChangesSaved"));
				if (oItemsBinding) {
					oItemsBinding.resume();
				}
				this._oDialog.setBusy(false);
				this._oDialog.close();
			}.bind(this)).catch(function() {
				if (oItemsBinding) {
					oItemsBinding.resume();
				}
				MessageToast.show(this.getModel("i18n").getResourceBundle().getText(
					"errorMessageErrorOccurredMessageToast"));
				this._oDialog.setBusy(false);
			}.bind(this));

		},

		_indicatorDataUpdated: function(sOutcomeID, sTrendID) {
			if (this._oDialogModel.getProperty("/bShowPublishManual") === true) {
				return this._manuallyPublished(sOutcomeID, sTrendID);
			} else if (this._oDialogModel.getProperty("/bShowOutcomeTrend") === true) {
				return this._trendAndOutcomeSet(sOutcomeID, sTrendID);
			}
			return Promise.resolve();
		},

		_trendAndOutcomeSet: function(sOutcomeID, sTrendID) {
			return new Promise(function(fnResolve, fnReject) {
				this._oODataModel.callFunction("/SetTrendOutcome", {
					method: "POST",
					urlParameters: {
						IndicatorVariantID: this._oCallingObject.ID,
						MISSolutionID: this._oCallingObject.MISSolutionID,
						OrgID: this._oCallingObject.OrgID,
						OutcomeID: sOutcomeID,
						PeriodID: this._oCallingObject.PeriodID,
						TrendID: sTrendID
					},
					success: function(oData) {
						fnResolve();
					},
					error: function(oError) {
						let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
						this.showErrorMessage(oErrorDetails.sMessage);
						fnReject();
					}.bind(this)
				});
			}.bind(this));
		},

		// TODO: Move this to generic method in ErrorHandler
		_createMessage: function(oModel, sTarget, sMessage) {
			let oMessage = new sap.ui.core.message.Message({
				code: "/NEWMIS/CLIENT/002",
				message: sMessage,
				description: sMessage,
				target: sTarget,
				type: sap.ui.core.MessageType.Error,
				id: "manualPublish-" + Math.round(10000 * Math.random()),
				processor: oModel
			});

			sap.ui.getCore().getMessageManager().addMessages(oMessage);
		},

		_removeMessages: function(oModel) {
			let oMM = sap.ui.getCore().getMessageManager();
			oMM.removeMessages(oMM.getMessageModel().getProperty("/").filter(function(oMessage) {
				let bFiltered = oMessage.getMessageProcessor() === oModel;
				if (bFiltered) {
					oMessage.setPersistent(false);
				}
				return bFiltered;
			}));
		},

		_manuallyPublished: function(sOutcomeID, sTrendID) {
			return new Promise(function(fnResolve, fnReject) {
				let oModel = this._oDialogModel;

				let bErrors = false;
				this._oListVariables.forEach(function(aVarInfo) {
					// avarInfo: [ value, path, flagPath, ...]

					if (aVarInfo[0]) {
						let vVarValue = String(oModel.getProperty(aVarInfo[1]));

						if (vVarValue.length === 0) {
							//empty string will ce converted to ZERO
							// Set Flag
							oModel.setProperty(aVarInfo[2], true);
							// Default to zero
							oModel.setProperty(aVarInfo[1], 0);
						} else {
							let fVarValue = parseFloat(vVarValue);
							if (!isNaN(fVarValue)) {
								oModel.setProperty(aVarInfo[1], fVarValue);
							} else {
								this._createMessage(
									oModel,
									aVarInfo[1],
									this.getModel("i18n").getResourceBundle().getText(
										"errorMessageInvalidNumber")
								);
								fnReject();
								bErrors = true;
							}
						}
					} else {
						// Default to zero
						oModel.setProperty(aVarInfo[1], 0);
					}
				}.bind(this));

				if (!bErrors) {
					this._oODataModel.callFunction("/PublishManual", {
						method: "POST",
						urlParameters: {
							OutcomeID: sOutcomeID,
							TrendID: sTrendID,
							Actual: oModel.getProperty("/nActual"),
							ActualNull: oModel.getProperty("/bActualNull"),
							ActualYTD: oModel.getProperty("/nActualYtd"),
							ActualYTDNull: oModel.getProperty("/bActualYTDNull"),
							AVG12M: oModel.getProperty("/nAverage12m"),
							AVG12MNull: oModel.getProperty("/bAVG12MNull"),
							Target: oModel.getProperty("/nTarget"),
							TargetNull: oModel.getProperty("/bTargetNull"),
							Forecast: oModel.getProperty("/nForecast"),
							ForecastNull: oModel.getProperty("/bForecastNull"),
							MISSolutionID: this._oCallingObject.MISSolutionID,
							IndicatorVariantID: this._oCallingObject.ID,
							PeriodID: this._oCallingObject.PeriodID
						},
						success: function(oData) {
							fnResolve();
						},
						error: function(oError) {
							let oErrorDetails = ErrorHandler.parseErrorResponse(oError);
							this.showErrorMessage(oErrorDetails.sMessage);
							fnReject();
						}.bind(this)
					});
				}
			}.bind(this));
		},

		_filesDeleted: function() {
			if (!this._oDialogModel.getProperty("/bShowUpload")) {
				return Promise.resolve();
			}

			let oUploadCollection = this.getView().byId("uploadCollection");
			let aFileContextsToDelete = this._getFileContextsForDeletion(oUploadCollection);
			let aPromises = [];

			for (let i = 0; i < aFileContextsToDelete.length; i++) {
				let oFileContextToDelete = aFileContextsToDelete[i];
				aPromises.push(
					this._removeAttachment(
						oUploadCollection.getModel(),
						oFileContextToDelete.getProperty("AttachmentID"),
						oFileContextToDelete.getProperty("AttachmentSubID")
					)
				);
			}

			return Promise.all(aPromises);
		},

		_filesUploaded: function() {
			if (!this._oDialogModel.getProperty("/bShowUpload")) {
				return Promise.resolve();
			}

			return new Promise(function(fnResolve, fnReject) {
				let oUploadCollection = this.getView().byId("uploadCollection");
				let iNumberOfUploads = this._calculateNumberOfUploads(oUploadCollection);
				let iUploaded = 0;

				if (iNumberOfUploads === 0) {
					fnResolve();
				}

				oUploadCollection.attachUploadComplete(function(oEvent) {
					//check if one of the files has not been uploaded correctly
					let oFiles = oEvent.getParameters("files");
					for (let i = 0; i < oFiles.files.length; i++) {
						if (oFiles.files[i].status !== 201) {
							//error during upload
							fnReject();
						}
					}

					iUploaded++;
					if (iUploaded === iNumberOfUploads) {
						fnResolve();
					}

				});

				oUploadCollection.upload();
			}.bind(this));
		},

		_calculateNumberOfUploads: function(oUploadCollection) {
			let iResult = 0;
			let aItems = oUploadCollection.getItems();

			for (let i = 0; i < aItems.length; i++) {
				let oItem = aItems[i];
				if (oItem.getBindingContext() === null) {
					iResult++;
				}
			}

			return iResult;
		},

		_getFileContextsForDeletion: function(oUploadCollection) {
			/* ******************************************************************************************************** */
			/* The uploadCollection control does not provide enough functionality for the removal of files.
			 * Therefore we have to compare the items in the control - these are the ones visible to the user with the ones in the oDataModel
			 * Files which are in the oData Model and NOT in the item list, need to be removed from the oData model.
			 */
			let aItems = oUploadCollection.getItems();
			let aOriginalContexts = oUploadCollection.getBinding("items").getContexts();
			let aFileContextsToDelete = [];

			for (let i = 0; i < aOriginalContexts.length; i++) {
				let oContext = aOriginalContexts[i];

				let bFound = false;
				for (let j = 0; j < aItems.length; j++) {
					let oItem = aItems[j];

					if (oItem.getBindingContext() && oItem.getBindingContext().getPath() === oContext.getPath()) {
						bFound = true;
						break;
					}
				}
				if (!bFound) {
					aFileContextsToDelete.push(oContext);
				}
			}

			return aFileContextsToDelete;
		},

		showInDialog: function() {
			this._oDialog.open();
		}
	});

	OutcomeAndTrendsController.createDialog = function(sServiceUrl, sType, oODataModel, oCallerView, oCallingObject,
		fnAfterDialogClose) {
		let sViewPath = "mis.features.indicatorVariantDetail.OutcomeAndTrends";
		let oView = sap.ui.xmlview(sViewPath);
		let oController = oView.getController();
		oController._initializeDialog(sServiceUrl, sType, oView, oODataModel, oCallerView, oCallingObject, fnAfterDialogClose);

		return oController;
	};

	return OutcomeAndTrendsController;
});