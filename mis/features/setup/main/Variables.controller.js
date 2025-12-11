sap.ui.define([
	"mis/common/constants/constants",
	"mis/common/controller/BaseAdminController",
	"mis/common/controls/reportvariables/ReportVariable",
	"mis/common/models/ErrorHandler",
	"mis/common/models/ODataHelper",
	"mis/common/models/TextObjectUtil",
	"mis/common/routing/MISRouter",
	"mis/common/table/TableUtil",
	"mis/common/textObject/formatter",
	"mis/common/util/MessageUtil",
	"mis/common/util/WorkerQueue",
	"mis/common/valuehelps/ValueHelps",
	"mis/features/indicatorVariant/IndicatorVariantLogic",
	"mis/features/indicatorVariant/PeriodIndicatorVariantSaveDialog",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/MessageToast",
	"sap/m/ProgressIndicator",
	"sap/m/Text",
	"sap/m/Token",
	"sap/m/Tokenizer",
	"sap/ui/core/Item",
	"sap/ui/core/TextAlign",
	"sap/ui/core/message/Message",
	"sap/ui/core/MessageType",
	"sap/ui/model/Filter",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Context",
	"sap/ui/model/FilterOperator",
	"sap/base/Log",
	"mis/common/util/MISDevice"
], function(
	constants, BaseAdminController, ReportVariable, ErrorHandler, ODataHelper, TextObjectUtil, MISRouter, TableUtil,
	formatter, MessageUtil, WorkerQueue, ValueHelps,
	IndicatorVariantLogic, PeriodIndicatorVariantSaveDialog,
	Button, Dialog, MessageToast, ProgressIndicator, Text, Token, Tokenizer,
	Item, TextAlign, Message, MessageType,
	Filter, JSONModel, Context, FilterOperator, Log, MISDevice
) {
	"use strict";

	/**
	 * @param {array} aPromises an array of Promises to resolve
	 * @returns {Promise} Returns a promise that resolves when all given promises are settled
	 */
	let fnPromiseEvery = function(aPromises) {
		let mResults = {
			successes: [],
			errors: []
		};

		return Promise.all(aPromises.map(function(pPromise) {
			return pPromise.then(function(vResult) {
				mResults.successes.push(vResult);
			}, function(vResult) {
				mResults.errors.push(vResult);
			});
		})).then(function() {
			return mResults;
		});
	};

	let VariablesController = BaseAdminController.extend("mis.features.setup.main.Variables", {
		_formatter: formatter,


		onInit: function() {
			this.sDataPath = "/QueryVariablesSet";

			BaseAdminController.prototype.onInit.apply(this);

			// Store model instance for variable values on controller instance so we can manipulate the values from
			// the outside for mass edit feature
			this._oVariableModel = ReportVariable.getVariablesModel();

			this.setModel(this._oVariableModel, "variable");
			this.setModel(this._oVariableModel, "allVariables");
			this.getView().setBindingContext(new Context(this._oVariableModel, "/"), "allVariables");
			this._oViewModel.setProperty("/exploreEditable", false);

			this._oTable = this.byId("variablesTable");
			this._oTable.attachPressSave(this.onSavePressed.bind(this)); // We cannot use the default save method
			this._oTable.attachPressCancel(this._resetLocalModel.bind(this));
			this._oTable.attachRowSelectionChange(this.onSelectionChange.bind(this));



			this._oMassEditButton = new Button({
				text: "Mass Edit",
				press: this.onMassEditPressed.bind(this),
				visible: false,
				enabled: false
			});
			this._oClearButton = new Button({
				text: "Clear",
				press: this.onClearPressed.bind(this),
				visible: false,
				enabled: false
			});

			this._oTable.getToolbar().insertContent(this._oMassEditButton, 3);
			this._oTable.getToolbar().insertContent(this._oClearButton, 4);

			this.getRouter().attachEvent(MISRouter.EVENT_NAMES.NAVIGATED_TO_SETUP_VARIABLES, this.onNavigatedTo, this);

			MISDevice.showNotOptimizedErrorOnMobile();
		},

		getDefaultBindingInfo: function() {
			return {
				path: this.sDataPath,
				parameters: {
					expand: "QueryValues,QueryDefaultValues"
				}
			};
		},

		onNavigatedTo: function() {
			BaseAdminController.prototype.onNavigatedTo.apply(this, arguments);
			this._updatePeriod();
		},

		_checkFilterProvided: function(mRequiredProperties) {
			let aMessages = [];
			Object.keys(mRequiredProperties).forEach(function(sFieldName) {
				if (!this.oFilterBar.isFilteredBy(sFieldName)) {
					// TODO: i18n --> this.getModel("i18n").getResourceBundle().getText("appSelectOrgUnitMessageToast");
					aMessages.push("Please enter a value in the field " + mRequiredProperties[sFieldName] +
						".");
				}
			}.bind(this));
			if (aMessages.length > 0) {
				MessageToast.show(aMessages.join(" - "), {
					width: "30%",
					duration: 5000
				});
				return false;
			} else {
				return true;
			}
		},

		onSearch: function(oEvent) {
			let mRequiredProperties = {
				// "OrgID": "Organizational Unit",
				"ReportID": "Report ID",
				"MISSolutionID": "MIS Solution ID",
				"PeriodID": "PeriodID",
				"VariableID": "Variable"
			};

			if (!this._checkFilterProvided(mRequiredProperties)) {
				return;
			}

			//switch back to display mode when starting search
			this._oTable.setEditMode(false, true);

			let aFilters = this.createFilters();
			// aFilters.push(new Filter("IsPeriodVariable", "EQ", false));
			let mBindingInfo = jQuery.extend({}, this.getDefaultBindingInfo(), {
				filters: aFilters
			});
			this._oTable.bindRows(mBindingInfo, true);

			let oBinding = this._oTable.getRowBinding();
			if (oBinding) {
				oBinding.attachEventOnce("change", function() {
					setTimeout(this._resetLocalModel.bind(this), 0);
				}.bind(this));
			}

			//depending on the selected period enable or disable the editing of variables
			//there is a new boolean IsInIndicatorRange on the period.
			let oSelectedItem = this.oFilterBar.getItemControl("Period").getSelectedItem();
			if (oSelectedItem) {
				let oPeriod = oSelectedItem.getBindingContext("periodsModel").getObject();
				this._oTable.setEnableEdit(oPeriod.IsInIndicatorRange);
			} else {
				//when in doubt just enable, backend will prevent the worst
				this._oTable.setEnableEdit(true);
			}

			this._oTable.setNoData("No Data");
		},

		onSolutionChanged: function(oEvent) {
			this._sMISSolutionID = oEvent.getSource().getSelectedItem().getKey();
			this._resetSelectedOrgUnit();
			this._updatePeriod();
		},

		_updatePeriod: function() {
			this._aPeriodSelections = [];
			this._oPeriodSelect = this.oFilterBar.getItemControl("Period");
			this._oPeriodSelect.bindItems({
				path: "periodsModel>/aPeriods" + this._sMISSolutionID,
				template: new Item({
					key: "{periodsModel>PeriodID}",
					text: "{periodsModel>PeriodName}"
				})
			});
		},

		onSelectionChange: function(oEvent) {
			let bHasSelection = oEvent.getSource().getSelectedIndices().length !== 0;
			this._oMassEditButton.setEnabled(bHasSelection);
			this._oClearButton.setEnabled(bHasSelection);
		},


		onEditModeChanged: function(oEvent) {
			let bEditMode = this._oTable.getEditMode();
			this._oClearButton.setVisible(!!
				bEditMode); // Using !! to avoid setting undefined or null which would mean "default value"
			this._oMassEditButton.setVisible(!!
				bEditMode); // Using !! to avoid setting undefined or null which would mean "default value"
			this._oTable.setSelectionMode(bEditMode ? "Multi" : "None");
			if (oEvent.getParameter("bEditMode")) {
				this._oViewModel.setProperty("/exploreEditable", true);

			} else {
				this._oViewModel.setProperty("/exploreEditable", false);
			}
		},

		onMassEditOk: function(oEvent) {
			this._oTable.getSelectedIndices().forEach(function(iIndex) {
				let oContext = this._oTable.getContextByIndex(iIndex);
				let mRowData = oContext.getObject();

				if (mRowData.IsPeriodVariable || mRowData.DisableModification) {
					// No editing of PVs
					return;
				}

				let vVariableValue = jQuery.extend(true, [], this._oVariableModel.getProperty(
					"/variable/QueryValues"));

				let sVariableKey = ReportVariable.calculateVariableKey(mRowData);


				let mVariable = this._oVariableModel.getProperty("/variables/" + sVariableKey);
				if (!mVariable || !mVariable.__metadata) {
					let mData = ODataHelper.odata2json(oContext.getModel(), [], oContext.getProperty(""));
					this._oVariableModel.setProperty("/variables/" + sVariableKey, mData);
				}
				if (!this._oVariableModel.getProperty("/variableCopies/" + sVariableKey)) {
					this._oVariableModel.setProperty(
						"/variableCopies/" + sVariableKey,
						this._oVariableModel.getProperty("/variables/" + sVariableKey)
					);
				}

				// Make sure the QueryValues have the correct Object_Guid and not the generic one
				mVariable = this._oVariableModel.getProperty("/variableCopies/" + sVariableKey);

				vVariableValue.map(function(mQueryValue) {
					/* eslint-disable camelcase */
					mQueryValue.Object_Guid = mVariable.Object_Guid;
					/* eslint-enable camelcase */
					mQueryValue.TemplateType = mVariable.TemplateType;
				});

				this._oVariableModel.setProperty("/variableCopies/" + sVariableKey + "/__changed", true);
				this._oVariableModel.setProperty("/variableCopies/" + sVariableKey + "/QueryValues",
					vVariableValue);

				//set the DefaultType in case it changed
				let sVariableDefaultTypeProperty = this._oVariableModel.getProperty("/variable").DefaultType;
				this._oVariableModel.setProperty("/variableCopies/" + sVariableKey + "/DefaultType",
					sVariableDefaultTypeProperty);

			}.bind(this));

			this._createCurrentVariableTemplate(); // Clear value
			this._oTable.clearSelection();

			oEvent.getSource().getParent().close();
		},

		onMassEditCancel: function(oEvent) {
			oEvent.getSource().getParent().close();
		},

		_variableValuesDiffer: function(sKey) {
			let mNewValue = this._oVariableModel.getProperty("/variableCopies/" + sKey);
			if (mNewValue.__changed) {
				return true;
			}


			let mOriginal = this._oVariableModel.getProperty("/variables/" + sKey);

			let a1 = mOriginal.QueryValues;
			let a2 = mNewValue.QueryValues;

			// If Original is empty
			let bNoValue1 = !Array.isArray(a1) || a1.length === 0 || (a1[0].Low === "" && a1[0].High === "");
			let bNoValue2 = !Array.isArray(a2) || a2.length === 0 || (a2[0].Low === "" && a2[0].High === "");

			if (bNoValue1 && bNoValue2) {
				return false;
			}

			if (a1.length !== a2.length) {
				return true;
			}

			for (let i = 0; i < a1.length; ++i) {
				if (a1[i].Low !== a2[i].Low) {
					return true;
				}
				if (a1[i].High !== a2[i].High) {
					return true;
				}
			}

			// {}

			return false;
			// return JSON.stringify(a1) === JSON.stringify(a2);
		},


		_confirmSelection: function() {
			let oTable = this._oTable;

			let oConfirmSelectionText = new Text({
				width: "100%",
				textAlign: TextAlign.Center,
				text: "All changes will be saved. The line selection does not have any impact.\n" +
					"Would you like to continue?"
			});
			oConfirmSelectionText.addStyleClass("misVerticalSpacer");

			return MessageUtil.confirm(
				"Report Variables - Mass Edit",
				oConfirmSelectionText
			).then(oTable.clearSelection.bind(oTable));
		},

		onSavePressed: function(oEvent) {
			oEvent.preventDefault(); // prevent the standard QuickEditTable submitChanges save
			let aChangeStack = [];
			let mCopies = this._oVariableModel.getProperty("/variableCopies");

			for (let sKey in mCopies) {
				if (!Object.prototype.hasOwnProperty.call(mCopies, sKey)) {
					continue;
				}

				if (mCopies[sKey] === null) {
					// Value was reset after successful change.
					// Re-read from "old" value
					mCopies[sKey] = this._oVariableModel.getProperty("/variables/" + sKey);
					this._oVariableModel.setProperty("/variableCopies/" + sKey, mCopies[sKey]);
				}


				if (!this._variableValuesDiffer(sKey)) {
					continue;
				}

				let mCopy = jQuery.extend(true, {}, mCopies[sKey]);
				delete mCopy.__metadata;
				delete mCopy.__changed;
				for (let i = 0; i < mCopy.QueryValues.length; i++) {
					delete mCopy.QueryValues[i].__metadata;
				}

				// mCopy.ForceUpdate = false;

				aChangeStack.push({
					variable: mCopy,
					path: sKey
				});
			}

			if (aChangeStack.length === 0) {
				this._oTable.setEditMode(false);
			} else {
				let bRowsSelected = this._oTable.getSelectedIndices().length > 0;
				let pSelectionConfirm = bRowsSelected ? this._confirmSelection() : Promise.resolve();

				pSelectionConfirm.then(function() {
					PeriodIndicatorVariantSaveDialog.confirmSave(
						this.getView(),
						/* bDisableSaveAndPublish */
						false,
						/* bDisableSaveAndDepublish */
						false,
						/* bHideTargetChoice */
						true
					).then(function(mChoice) {
						this._startMassUpdate(aChangeStack, mChoice.action);
					}.bind(this), function() {
						this._oTable.setBusy(false);
					}.bind(this));
				}.bind(this), function() {
					this._oTable.setBusy(false);
				}.bind(this));
			}
		},


		_startMassUpdate: function(aChangeStack, sPublishHeader) {
			let oODataModel = this.getModel();
			let oVariableModel = this._oVariableModel;

			let aErrors = [];
			let mHeaders;

			let iNumChanges = aChangeStack.length;

			// Put variables on the same indicator into the same batch aRequestErrors
			let mChangeStackGroups = {};
			aChangeStack.forEach(function(mChange) {
				let mVar = mChange.variable;
				let sGroup = mVar.MISSolutionID + "|" + mVar.PeriodID + "|" + mVar.Object_Guid;

				if (!mChangeStackGroups[sGroup]) {
					mChangeStackGroups[sGroup] = [];
				}

				mChangeStackGroups[sGroup].push(mChange);
			});

			// Can be replaced with Object.values when IE11 is not supported any more
			let aChangeStackGroups = Object.keys(mChangeStackGroups).map(function(sGroup) {
				return mChangeStackGroups[sGroup];
			});



			let oProgress = new ProgressIndicator({ // TOO: Move to define
				state: "None",
				height: "2.5rem",
				showValue: false,
				percentValue: 0,
				displayValue: ""
			});

			// TODO: Move Text to I18N
			let oDialogText = new Text({
				width: "100%",
				textAlign: TextAlign.Center,
				text: "Variable Mass Edit is working on the changes. Keep this window open.\n" +
					"If you close the window, the Variables will not be updated completely."
			});
			oDialogText.addStyleClass("misVerticalSpacer");

			let oProgressText = new Text({
				width: "100%",
				textAlign: TextAlign.Center,
				text: "0 / " + iNumChanges
			});
			oProgressText.addStyleClass("misVerticalSpacer");


			let oProgressDialog = new Dialog({
				contentWidth: "550px",
				title: "Report Variables - Mass Edit",
				type: "Message",
				state: "None",
				content: [oDialogText, oProgressText, oProgress],
				afterClose: function() {
					oProgressDialog.destroy();
				}
			});
			oProgressDialog.addStyleClass("misAnimatedProgress");

			let oBeginButton = new Button({
				text: "Close",
				enabled: false,
				press: function() {
					oProgressDialog.close();
				}
			});
			oProgressDialog.setBeginButton(oBeginButton);




			let iFinishedItems = 0;
			let fnWorkStep = function(aWorkItemGroup) {
				let pWorker = fnPromiseEvery(aWorkItemGroup.map(function(oWorkItem) {
					let mVar = oWorkItem.variable;
					return new Promise(function(fnResolve, fnReject) {
						oODataModel.create("/QueryVariablesSet", mVar, {
							groupId: "variables",
							changeSetId: "variables-" + mVar.MISSolutionID + "|" + mVar
								.PeriodID + "|" + mVar.Object_Guid,
							success: function(mResponse) {

								// TODO: Remove after back-end bug is fixed.
								if (mResponse.QueryValues === null) {
									mResponse.QueryValues = [];
								}
								if (mResponse.QueryDefaultValues === null) {
									mResponse.QueryDefaultValues = [];
								}

								fnResolve({
									variable: mResponse,
									path: oWorkItem.path
								});
							},
							error: function(oResponse) {
								let aRequestErrors;
								try {
									aRequestErrors = JSON.parse(oResponse
											.responseText).error.innererror
										.errordetails;

								} catch (ex) {
									Log.error(
										"[VariableMassEdit] Invalid Server Response"
									);
									aRequestErrors = [ex];
								}

								if (oResponse.statusCode === 412) {
									oVariableModel.setProperty("/variableCopies/" +
										oWorkItem.path + "/ForceUpdate", true);
									aRequestErrors[0].message +=
										" Save again to overwrite.";
								}

								ErrorHandler.removeMessagesForPath(
									"/QueryVariablesSet");

								fnReject({
									variable: mVar,
									errors: aRequestErrors,
									path: oWorkItem.path
								});
							}
						});
					});
				}));

				oODataModel.submitChanges({
					groupId: "variables"
				});


				pWorker
					.then(function(mResults) {
						mResults.errors.forEach(function(mErrorData) {
							aErrors.push(mErrorData);
							return false;
						});

						mResults.successes.forEach(function(vData) {
							if (vData) {
								if (vData.variable.QueryValues && vData.variable.QueryValues.results) {
									vData.variable.QueryValues = vData.variable.QueryValues.results;
								}
								if (vData.variable.QueryDefaultValues && vData.variable
									.QueryDefaultValues.results) {
									vData.variable.QueryDefaultValues = vData.variable
										.QueryDefaultValues.results;
								}

								// Reset new value on success. On Error vData is false
								oVariableModel.setProperty("/variables/" + vData.path, vData.variable);
								oVariableModel.setProperty("/variableCopies/" + vData.path, vData
									.variable);
							}
						});

						iFinishedItems += aWorkItemGroup.length;
						let fProgress = (iFinishedItems / iNumChanges) * 100;
						oProgress.setPercentValue(fProgress);
						oProgressText.setText(iFinishedItems + " / " + iNumChanges);
					});

				return pWorker;
			};


			let fnDone = function() {
				if (aErrors.length > 0) {
					sap.ui.getCore().getMessageManager().addMessages(aErrors.map(function(mError, i) {
						let sMessage =
							"Error changing \"" + mError.variable.SubjectConcatenated + "\": \"" +
							mError.errors.map(function(oError) {
								return oError.message;
							}).join(", ") + "\"";

						let sTarget = "/variableCopies/" + mError.path;
						let sDate = Date.now();

						// Hack: IsPeriodVariable is bound to the input field so messages are propagated see mis/common/controls/reportvariables/ReportVariable
						sTarget += "/VariableUID";

						// TODO: Move Text to I18N
						return new Message({
							type: MessageType.Error,
							code: "/NEWMIS/CLIENT/006",
							id: "variableMassChange-" + sDate + "-" + i,
							processor: oVariableModel,
							target: sTarget,
							message: sMessage,
							description: sMessage
						});
					}));

					oProgressDialog.addStyleClass("misProgressFinishedWithErrors");

					oProgressText.addStyleClass("misError");
					oProgressText.setText((iNumChanges - aErrors.length) + " / " + iNumChanges +
						" changes saved. Errors are highlighted in the table.");

					oDialogText.setText("\n\n");

				} else {
					oDialogText.setText("\nYour changes have been saved.");
					this._oTable.setEditMode(false);
				}

				mHeaders = oODataModel.getHeaders();
				delete mHeaders["x-publish"];
				oODataModel.setHeaders(mHeaders);

				oODataModel.setRefreshAfterChange(true);
				this._oTable.setBusy(false);

				oBeginButton.setEnabled(true);

				oProgressDialog.addStyleClass("misProgressFinished");
			}.bind(this);




			if (iNumChanges > 0) {
				oProgressDialog.open();

				ErrorHandler.removeMessagesForModel(this._oVariableModel);

				oODataModel.setRefreshAfterChange(false);
				mHeaders = oODataModel.getHeaders();
				mHeaders["x-publish"] = sPublishHeader;
				oODataModel.setHeaders(mHeaders);

				new WorkerQueue()
					.setPromiseFactory(fnWorkStep)
					.addWorkItems(aChangeStackGroups)
					.onFinished(fnDone)
					.start();

			} else {
				this._oTable.setEditMode(false);
				this._oTable.setBusy(false);
			}

		},

		_resetLocalModel: function() {
			ErrorHandler.removeMessagesForModel(this._oVariableModel);

			let oODataModel = this.getModel();
			let mVariables = this._oVariableModel.getProperty("/variables");

			let mNewVariables = {};
			for (let sKey in mVariables) {
				if (!mVariables.hasOwnProperty(sKey)) {
					continue;
				}

				let sId = mVariables[sKey].__metadata.id;
				let sPath = sId.substr(sId.indexOf("/QueryVariablesSet("));

				mNewVariables[sKey] = jQuery.extend(true, {}, ODataHelper.odata2json(oODataModel, [], oODataModel
					.getProperty(sPath)));

			}

			this._oVariableModel.setProperty("/variables", mNewVariables);
			this._oVariableModel.setProperty("/variableCopies", jQuery.extend(true, {}, mNewVariables));
		},

		_createCurrentVariableTemplate: function() {

			//always base the template on currently selected rows
			//because we can have scenarios with different variable types
			let iFirstSelectedRowIndex = this._oTable.getSelectedIndices()[0]; //
			let oContext = this._oTable.getContextByIndex(iFirstSelectedRowIndex);

			//we also need the expanded queryValues to extract their default values
			let mRowData = ODataHelper.odata2json(oContext.getModel(), [], oContext.getProperty(""));

			this._variableTemplate = jQuery.extend(
				true, {}, mRowData
			);

			let mVariableTemplate = {
				DataType: this._variableTemplate.DataType,
				DependsOnVariable: this._variableTemplate.DependsOnVariable,
				EntryType: this._variableTemplate.EntryType,
				QueryRefUID: this._variableTemplate.QueryRefUID,
				SelectionType: this._variableTemplate.SelectionType,
				VarType: this._variableTemplate.VarType,
				VariableID: this._variableTemplate.VariableID,
				VariableUID: this._variableTemplate.VariableUID,
				ValueHelpSupported: this._variableTemplate.ValueHelpSupported,

				ManualVariable: this._variableTemplate.ManualVariable,
				IsDefaultVariable: this._variableTemplate.IsDefaultVariable,
				DefaultType: this._variableTemplate.DefaultType,

				// This should not be here, but we need it for Valuehelps
				ReportID: this._variableTemplate.ReportID,
				ReportTechnologyID: this._variableTemplate.ReportTechnologyID,

				QueryValues: [],
				QueryDefaultValues: Array.isArray(this._variableTemplate.QueryDefaultValues) ?
					this._variableTemplate.QueryDefaultValues.slice(0) : []
			};

			this._oVariableModel.setProperty("/variable", mVariableTemplate);
		},

		_formatterMassEditDialogSystemDefaultSelectSelected: function(bManualVariable, sDefaultType) {
			if (bManualVariable === true) {
				return "2"; //just to display "manual" in the disabled dropdown
			}

			return sDefaultType;
		},

		_formatterMassEditDialogSystemDefaultSelectVisible: function(bManualVariable, bIsSystemDefaultAvailable) {
			return true;
		},

		_formatterMassEditDialogSystemDefaultSelectEnabled: function(bManualVariable, bIsSystemDefaultAvailable) {
			return !bManualVariable && bIsSystemDefaultAvailable;
		},

		_massEditDialogOnDefaultTypeChanged: function(oEvent) {
			let oSource = oEvent.getSource();
			let oContext = oSource.getBindingContext("variable");
			let oModel = oContext.getModel();

			let sSelectedKey = oSource.getSelectedKey();
			oModel.setProperty("DefaultType", sSelectedKey, oContext);

			//only continue if systemDefault is selected
			if (oSource.getSelectedKey() !== "1") {
				return;
			}

			let mVariable = this._oVariableModel.getProperty("/variable");

			//only continue if we have a sing queryvalue
			if (mVariable.QueryValues && mVariable.QueryValues.length === 1) {
				//assumption: for variables with systemDefault there will always be exactly one element which holds the default values

				this._oVariableModel.setProperty("/variable/QueryValues/0/Low", mVariable.DEFAULTSLow);
				this._oVariableModel.setProperty("/variable/QueryValues/0/High", mVariable.DEFAULTSHigh);
				this._oVariableModel.setProperty("/variable/QueryValues/0/Sign", mVariable.DEFAULTSSign);
				this._oVariableModel.setProperty("/variable/QueryValues/0/Opt", mVariable.DEFAULTSOpt);
				this._oVariableModel.setProperty("/variable/QueryValues/0/HierarchyId", mVariable.DEFAULTSHierarchyId);
			}
		},

		_massEditDialogLoaded: function() {
			//the template changes depending on selection of rows
			this._createCurrentVariableTemplate();
			this._pMassEditDialog = null;

			this.getView().setBusy(true);
			this._pMassEditDialog = new Promise(function(fnResolve, fnReject) {
				jQuery.ajax({
					url: sap.ui.require.toUrl("mis/features/setup/main/VariablesMassEditDialog.fragment.xml"),
					dataType: "text",
					success: function(sData) {
						let oDialog = sap.ui.xmlfragment({
							id: this.getView().getId(),
							fragmentContent: sData
						}, this);

						//TODO check for default value AND configure the select control

						// this._createCurrentVariableTemplate();
						oDialog.setModel(this._oVariableModel, "variable");
						oDialog.setBindingContext(new Context(this._oVariableModel, "/variable"),
							"variable");
						oDialog.addStyleClass(MISDevice
							.getContentDensityClass()); // TODO: Clean Up

						this.getView().addDependent(oDialog);
						this.getView().setBusy(false);

						fnResolve(oDialog);
					}.bind(this),
					error: fnReject
				});
			}.bind(this));

			return this._pMassEditDialog;
		},

		/**
		 * @return {boolean} true if the selected variables contain manual and query variables.
		 						mass edit is not able to handle mixed variables.
		 */
		_selectionContainsDSManualQueryVarMix: function() {
			let bContainsManualVariables = false;
			let bContainsQueryVariables = false;

			this._oTable.getSelectedIndices().forEach(function(iIndex) {
				let mRowData = this._oTable.getContextByIndex(iIndex).getObject();

				if (mRowData.ManualVariable === true) {
					bContainsManualVariables = true;
				}

				//TODO what??? why is manualVariable checked here? this will never trigger because
				//TODO manualVariable cannot be true and false at the same time
				if (mRowData.ManualVariable === false) {
					bContainsQueryVariables = true;
				}
			}.bind(this));

			return bContainsManualVariables && bContainsQueryVariables;
		},

		onMassEditPressed: function(oEvent) {
			if (this._selectionContainsDSManualQueryVarMix()) {
				this.showErrorMessage(this.getModel("i18n").getResourceBundle().getText(
					"generalVariablesMassEditMixedErrorText"));
				return;
			}

			this._massEditDialogLoaded().then(function(oDialog) {
				oDialog.open();
			});
		},

		onClearPressed: function(oEvent) {
			// Dont have to use bind on everything
			let oTable = this._oTable;


			let mCopies = this._oVariableModel.getProperty("/variableCopies");
			oTable.getSelectedIndices().map(function(iIndex) {
				return oTable.getContextByIndex(iIndex).getObject();
			}).forEach(function(mVariableOriginal) {
				let sKey = ReportVariable.calculateVariableKey(mVariableOriginal);
				mCopies[sKey].QueryValues = [];
			});

			this._oVariableModel.setProperty("/variableCopies", mCopies);
			this._oTable.clearSelection();
		},


		onShowReportTemplate: function(oEvent) {
			let mVariable = oEvent.getSource().getBindingContext().getObject();
			this.getOwnerComponent().getTextObjectDialogHelper().showReportTemplate(mVariable.ReportTemplateID);
			oEvent.preventDefault();
		},

		onShowReportDefinition: function(oEvent) {
			let mVariable = oEvent.getSource().getBindingContext().getObject();
			this.getOwnerComponent().getTextObjectDialogHelper().showReportDefinition(mVariable.ReportDefinitionID);
			oEvent.preventDefault();
		},

		onShowVariableLocation: function(oEvent) {
			let mVariable = oEvent.getSource().getBindingContext().getObject();
			let oDialogHelper = this.getOwnerComponent().getTextObjectDialogHelper();
			if (mVariable.PeriodID === constants.PERIODS.FUTURE_ID) {
				// TODO: Solution should not be hardcoded
				oDialogHelper.showIndicatorVariantDetail(constants.MIS_SOLUTIONS.A2A, mVariable.Object_Guid, mVariable
					.PeriodID);
			} else {
				oDialogHelper.showPeriodIndicatorVariantDetail(constants.MIS_SOLUTIONS.A2A, mVariable.Object_Guid,
					mVariable.PeriodID);
			}
			oEvent.preventDefault();
		},


		_needsOriginAreaFilter: function() {
			return false;
		},


		_mTemplateTypes: {
			"1": "IND",
			"2": "DD",
			"3": "T&F",
			"0": "None",
			undefined: "N/A"
		},
		_formatterTemplateType: function(vType) {
			return this._mTemplateTypes[vType];
		},


		_formatterVariableTooltip: function(mVariable) {
			let sTooltip = "";
			if (mVariable) {
				sTooltip = mVariable.VariableID;
				if (mVariable.IsPeriodVariable) {
					sTooltip += " cannot be edited because it is a Period Variable";
				}
			}
			return sTooltip;
		},

		/////////////// HERE BE DRAGONS




		onValueHelpReportDefinitionID: function(oEvent) {
			let oInput = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oValueHelps = new ValueHelps(oModel);
			let oVHModel = this.getModel("vh");
			oValueHelps.openReportDefinitionValueHelp(oVHModel,
				function onOkPressed(oReportDefinition) {
					if (!oReportDefinition) {
						return;
					}
					oInput.removeAllTokens();
					oInput.addToken(new Token({
						key: oReportDefinition.ID,
						text: oReportDefinition.Subject
					}));
				}
			);
		},

		onReportDefinitionFilterChange: function(oEvent) {
			let oInput = oEvent.getSource();
			let sType = oEvent.getParameters().type;
			if (sType === Tokenizer.TokenChangeType.Removed) {
				oInput.data("filterValue", undefined);
			}
			if (sType === Tokenizer.TokenChangeType.Added) {
				let oToken = oEvent.getParameters().token;
				oInput.data("filterValue", oToken.getKey());
			}
		},

		onValueHelpReportTemplateID: function(oEvent) {
			let oInput = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oValueHelps = new ValueHelps(oModel);
			let oVHModel = this.getModel("vh");
			oValueHelps.openReportTemplateValueHelp(oVHModel,
				function onOkPressed(oReportTemplate) {
					if (!oReportTemplate) {
						return;
					}
					oInput.removeAllTokens();
					oInput.addToken(new Token({
						key: oReportTemplate.ID,
						text: oReportTemplate.Subject
					}));
				}
			);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Helper Methods
		// /////////////////////////////////////////////////////////////////////////////

		_formatterMISSolutionID: function(sSolutionID) {
			let sDescription = constants.MIS_SOLUTIONS_DESCRIPTIONS[sSolutionID];
			if (sDescription) {
				return sDescription;
			}
			return sSolutionID;
		},

		/// //////////////////////////////////////
		/// Formatters for Indicator Report Type
		/// //////////////////////////////////////
		_formatterReportType: function(sInput) {
			let sDescription = constants.REPORT_TYPES_DESCRIPTIONS[sInput];
			if (sDescription) {
				return sDescription;
			}
			return sInput;
		},

		_formatterDSQueryVariableID: function(sReportTechnologyID, bManualVariable, sVariableID) {
			if (sReportTechnologyID === constants.REPORT_TECHNOLOGY_ID.DS && bManualVariable === false) {
				return sVariableID;
			}

			return "";
		},

		_formatterUrlForReportTemplate: function(sID) {
			return this.getRouter().urlForReportTemplate(sID);
		},

		_formatterUrlForReportDefinition: function(sID) {
			return this.getRouter().urlForReportDefinition(sID);
		},

		_formatterUrlForIndicators: function(sID, sMISSolutionID, sPeriodID) {
			if (sPeriodID === constants.PERIODS.FUTURE_ID) {
				return this.getRouter().urlForIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			} else {
				return this.getRouter().urlForPeriodIndicatorVariantDetail(sID, sMISSolutionID, sPeriodID);
			}
		},

		onOrgUnitVHPressed: function(oEvent) {
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		}

	});

	return VariablesController;
});