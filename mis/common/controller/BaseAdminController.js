sap.ui.define([
	"mis/common/controller/BaseController",
	"mis/common/valuehelps/ValueHelps",
	"sap/m/MessageToast",
	"sap/m/Token",
	"sap/m/Tokenizer",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"mis/common/table/TableLinkUtil",
	"mis/common/textObject/TextObjectBindingHelper",
	"mis/common/textObject/formatter",
	"mis/common/constants/constants",
	"sap/base/Log",
	"sap/ui/model/type/Date", "sap/ui/model/type/DateTime"
], function(
	BaseController, ValueHelps, MessageToast, Token, Tokenizer, JSONModel, Filter, TableLinkUtil, TextObjectBindingHelper,
	formatter, constants, Log, DateType, DateTimeType
) {
	"use strict";

	return BaseController.extend("mis.common.controller.BaseAdminController", {

		_formatter: formatter,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		constructor: function() {
			// call the base constructor
			BaseController.apply(this, arguments);

		},

		onAfterRendering: function() {
			// do not add any coding here. Just needed in case the extending controller
			// calls onAfterRendering() of the super class. Gets overwritten by the extending controller.
		},

		onInit: function() {
			this._sMISSolutionID = constants.MIS_SOLUTIONS.A2A;

			this.oFilterBar = this.byId("filterBar");

			this.getView().addStyleClass("misAdminView");

			this._oTextObjectBindingHelper = new TextObjectBindingHelper();

			this._oViewModel = new JSONModel({
				sSelectedPeriod: constants.PERIODS.CURRENT_ID
			});

			this.getView().setModel(this._oViewModel, "viewModel");
		},

		onNavigatedTo: function(oEvent) {
			TableLinkUtil.bindFromUrl(this._oTable, this.getDefaultBindingInfo(), this.oFilterBar);
			if (location.hash.indexOf("l=") > -1) {
				this._oTable.setNoData("No Data");
			}
		},

		getDefaultBindingInfo: function() {
			Log.error("getDefaultBindingInfo() must be overwritten in the specific Admin List controller");
			return {};
		},

		onValueHelpOrgUnit: function(oEvent) {
			this._showValueHelpOrgUnit(oEvent.getSource(), this._sMISSolutionID);
		},

		onValueHelpMultipleOrgUnits: function(oEvent) {
			this._showValueHelpMultipleOrgUnits(oEvent.getSource(), this._sMISSolutionID);
		},

		_showValueHelpOrgUnit: function(oInput, sMISSolutionID) {
			let sPreselectedOrgUnit = oInput.data("filterValue");

			new ValueHelps(this._oViewModel).selectOrgUnit(
				this.getView(),
				this.getOwnerComponent().getContentDensityClass(),
				sMISSolutionID,
				sPreselectedOrgUnit,
				constants.PERIODS.CURRENT_ID,
				/* bStartWithFav: */
				true,
				function onOrgUnitSelected(oController, oSelectedOrgUnit) {
					oInput.data("filterValue", oSelectedOrgUnit.OrgID);
					oInput.setValue(oSelectedOrgUnit.OrgName);
					oController.closeDialog();
				}
			);
		},

		_showValueHelpMultipleOrgUnits: function(oMultiInput, sMISSolutionID) {
			let aPreselectedOrgUnits = oMultiInput.getTokens().map(function(oToken) {
				return oToken.getKey();
			});
			let sPeriod = "";
			if (this._oViewModel.getProperty("/bEmptyPeriodSelected")) {
				sPeriod = this._checkDataforSearch(oMultiInput);
			} else {
				sPeriod = this.getModel("viewModel").getProperty("/sPeriodSelected") ? this.getModel("viewModel").getProperty("/sPeriodSelected") : constants
					.PERIODS.CURRENT_ID;
			}

			new ValueHelps(this._oViewModel).selectMultipleOrgUnits(
				this.getView(),
				this.getOwnerComponent().getContentDensityClass(),
				sMISSolutionID,
				aPreselectedOrgUnits,
				sPeriod,
				/* bStartWithFav: */
				true,
				function onOrgUnitsSelected(oController, aSelectedOrgUnits) {
					let aTokens = aSelectedOrgUnits.map(function(oSelectedOrgUnit) {
						return new Token({
							key: oSelectedOrgUnit.OrgID,
							text: oSelectedOrgUnit.OrgName
						});
					});

					oMultiInput.setTokens(aTokens);
					oController.closeDialog();
				},
				/* sAuthFieldToCheckInOrgUnit: */
				false
			);
		},

		_checkDataforSearch: function(oMultiInput) {
			let sValRange = this.oFilterBar.getItemControl("ValRange") ? this.oFilterBar.getItemControl("ValRange").getValue() : "";
			let sStartRange = this.oFilterBar.getItemControl("StartRange") ? this.oFilterBar.getItemControl("StartRange").getValue() : "";
			let sDueDateRange = this.oFilterBar.getItemControl("DueDateTaskRange") ? this.oFilterBar.getItemControl("DueDateTaskRange").getValue() : "";
			let sStartDateRange = this.oFilterBar.getItemControl("StartDateRange") ? this.oFilterBar.getItemControl("StartDateRange").getValue() : "";
			let sActualStartDateRange = this.oFilterBar.getItemControl("ActualStartRange") ? this.oFilterBar.getItemControl("ActualStartRange")
				.getValue() : "";
			let sDate = "",
				sPeriod = "",
				sSelectedPeriod = sValRange || sStartRange || sDueDateRange || sStartDateRange || sActualStartDateRange;

			sDate = sSelectedPeriod.split(" - ")[0];

			if (sDate.indexOf(".") > 0) {
				sDate = sDate.split(".");
				sPeriod = sDate[2].concat(sDate[1]);
			} else {
				sDate = new Date(sDate);
				sPeriod = sDate.getFullYear() * 1e2 + (sDate.getMonth() + 1);
			}
			return sPeriod;
		},

		onValueHelpPersonMulti: function(oEvent) {
			let oSource = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oValueHelps = new ValueHelps(oModel);

			oValueHelps.openUserValueHelpMulti(this.getOwnerComponent().getContentDensityClass(),
				function(aTokens) {
					if (!aTokens) {
						return;
					}

					let aNewTokens = [];
					let mUser = null;

					for (let i = 0; i < aTokens.length; i++) {
						mUser = aTokens[i].data("row");
						aNewTokens.push(new sap.m.Token({
							key: mUser.UserID,
							text: mUser.FirstName + " " + mUser.LastName,
							customData: [{
								key: "row",
								value: mUser
							}]
						}));
					}
					oSource.data("filterValue", aNewTokens);
					oSource.setTokens(aNewTokens);
				},
				/* fnCancel: */
				undefined,
				oSource.getTokens()
			);

		},

		onValueHelpPlant: function(oEvent) {
			let oSource = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oValueHelps = new ValueHelps(oModel);

			oValueHelps.openPlantValueHelpMulti(this.getOwnerComponent().getContentDensityClass(),
				function(aTokens) {
					if (!aTokens) {
						return;
					}

					let aNewTokens = [];
					let mPlant = null;

					for (let i = 0; i < aTokens.length; i++) {
						mPlant = aTokens[i].data("row");
						aNewTokens.push(new sap.m.Token({
							key: mPlant.Plant,
							text: mPlant.Plant,
							customData: [{
								key: "row",
								value: mPlant
							}]
						}));
					}
					oSource.data("filterValue", aNewTokens);
					oSource.setTokens(aNewTokens);
				},
				/* fnCancel: */
				undefined,
				oSource.getTokens()
			);
		},

		onValueHelpPerson: function(oEvent) {
			let oSource = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oValueHelps = new ValueHelps(oModel);
			oValueHelps.openUserValueHelp(this.getOwnerComponent().getContentDensityClass(),
				function(oUser) {
					if (!oUser) {
						return;
					}

					oSource.data("filterValue", oUser.UserID);
					oSource.setValue(oUser.FirstName + " " + oUser.LastName);
				}
			);
		},

		onValueHelpPersonToken: function(oEvent) {
			let oInput = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oValueHelps = new ValueHelps(oModel);
			oValueHelps.openUserValueHelp(this.getOwnerComponent().getContentDensityClass(),
				function(oUser) {
					if (!oUser) {
						return;
					}

					oInput.removeAllTokens();
					oInput.addToken(new Token({
						key: oUser.UserID,
						text: oUser.FirstName + " " + oUser.LastName
					}));
				}
			);
		},

		onUserFilterChange: function(oEvent) {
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

		onSolutionChanged: function(oEvent) {
			let oSource = oEvent.getSource();
			if (oSource.getSelectedItem) {
				this._sMISSolutionID = oEvent.getSource().getSelectedItem().getKey();
			}
			//clear org unit
			this._resetSelectedOrgUnit();
		},

		/*
		 * the user changed the period. if the empty period is selected we have to set the
		 * validityrange to mandatory
		 */
		onPeriodFilterChanged: function(oEvent) {
			let bEmptyPeriodSelected = oEvent.getParameter("selectedItem").getKey() === "";
			let sSelectedPeriod = oEvent.getParameter("selectedItem").getKey();
			this._oViewModel.setProperty("/bEmptyPeriodSelected", bEmptyPeriodSelected);
			this._oViewModel.setProperty("/sPeriodSelected", sSelectedPeriod);

			//clear org unit
			this._resetSelectedOrgUnit();

		},

		onDateRangeChanged: function() {
			let sPeriod = this.oFilterBar.getItemControl("PeriodPlusEmpty").getSelectedKey();
			if (sPeriod === "") {
				this._resetSelectedOrgUnit();
			}
		},

		onCreateLink: function(oEvent) {
			let oActionStatus = oEvent.getParameter("actionStatus");
			let oTable = oEvent.getSource();
			let fnSuccess = oActionStatus.reportSuccess.bind(oActionStatus);
			let fnFailure = function() {
				oActionStatus.reset();
				TableLinkUtil.showLink(oTable);
			};

			TableLinkUtil.copyLink(oTable, fnSuccess, fnFailure);
		},

		createFilters: function() {
			let aFilters = this.oFilterBar.getFilters();
			if (this._needsOriginAreaFilter()) {
				aFilters.unshift(new Filter("OriginArea", sap.ui.model.FilterOperator.EQ,
					"ADMIN")); // Default filter for admin area
			}
			return aFilters;
		},

		fetchAssuranceActionData: function(oTable, oThis) {
			oTable.setBusy(true);
			let oModel = oThis.getModel();
			let oThat = this;
			let oBinding = oTable.getBinding("rows");
			let aFilter = [],
				sPath = "";

			if (oBinding && oBinding.aApplicationFilters.length !== 0) {
				aFilter = oBinding.aApplicationFilters;
				sPath = oBinding.sPath;
			} else {
				aFilter = this.createFilters();
				sPath = oThis.sDataPath;
			}

			let aFilters = JSON.parse(JSON.stringify(aFilter));
			let orgUnit;
			aFilter.forEach(function(oValue) {
				if (oValue.sPath == "OrgID") {
					oValue.sPath = "AffectedOrgID";
					orgUnit = oValue.oValue1;
				}
				if (orgUnit && oValue.sPath == "OrgUnitOnly" && oValue.oValue1 == true) {
					aFilter.push(new Filter("SharedOrgID", sap.ui.model.FilterOperator.EQ,
						orgUnit));
					orgUnit = undefined;

				}
			});

			oModel.read(sPath, {
				filters: aFilter,
				sorters: [new sap.ui.model.Sorter("SharedOrgNameShort"),
					new sap.ui.model.Sorter("SharedOrgName"),
					new sap.ui.model.Sorter("PerspectiveID"),
					new sap.ui.model.Sorter("Subject")
				],
				urlParameters: {
					"$expand": "PersonResponsibles,AccessCount"
				},
				success: function(oData) {
					let oActionModel = oThat._formatProperties(oData);
					oActionModel.setProperty("/aFilters", aFilter);
					oTable.setModel(oActionModel);
					oTable.bindRows("/");
					oTable.setBusy(false);
					oTable.getBinding().aApplicationFilters = aFilters;
				}
			});

		},

		onMultiComboSelectAll: function(oEvent) {
			const aItems = oEvent.getParameter('changedItem').getParent().getItems();
			const sItemLength = aItems.length - 1;
			//let aItem = aItems.splice(1);
			let bSelectAll = oEvent.getParameter('changedItem').getText() == "Select All";
			let bSelected = oEvent.getParameter('selected');
			if (bSelectAll && bSelected) {
				oEvent.getParameter('changedItem').getParent().setSelectedItems(aItems);
			} else if (bSelectAll && !bSelected) {
				oEvent.getParameter('changedItem').getParent().setSelectedItems("");
			} else {
				let aSelectedKeys = oEvent.getSource().getSelectedKeys();
				let bAll = aSelectedKeys.includes("All") || aSelectedKeys.includes("'All'");
				let bSelectAllIncl = aSelectedKeys.includes("NotificationProperties/IsAll|true") || bAll;
				let sLength = aSelectedKeys.length;
				if (bSelectAllIncl) {
					sLength = aSelectedKeys.length - 1;
				}
				let aAllselected = sLength === sItemLength;
				if (aAllselected) {
					oEvent.getSource().setSelectedItems(aItems);
				} else {
					let aSelectedItem = oEvent.getSource().getSelectedItems();
					let aSelectItem = [];
					aSelectedItem.forEach(function(item) {
						if (item.getKey() !== "NotificationProperties/IsAll|true" && item.getKey() !== "All" && item.getKey() !== "'All'") {
							aSelectItem.push(item);
						}
					});
					oEvent.getSource().setSelectedItems(aSelectItem);
				}
			}
		},


		_formatProperties: function(aOriginalRows) {
			var oODataJSONModel = new sap.ui.model.json.JSONModel();
			let aTableDatas = [];
			const oDateTypeShort = new DateType({
				UTC: true,
				style: "short"
			});

			const oDateTimeTypeShort = new DateTimeType({
				UTC: true,
				style: "short"
			});
			for (let i = 0; i < aOriginalRows.results.length; i++) {
				let aTableData = {},
					mAction = aOriginalRows.results[i],
					mFinding = mAction.ExpandedFinding,
					mActivity = mAction.ExpandedFindingActivity;

				let bAuthOnly = mAction.ChangeProperties.AuthOnlyTitleDisplay;

				//MISSOlution ID
				aTableData.MISSolutionID = mAction.MISSolutionID;
				//Period ID
				aTableData.PeriodID = mAction.PeriodID;
				//ACtion ID
				aTableData.ID = mAction.ID;
				//ACTION CELLS

				// Org. Structure
				aTableData.SharedOrgNameShort = mAction.SharedOrgNameShort;
				//Org Name
				aTableData.OrgName = mAction.OrgName;
				// Organizational Unit
				aTableData.OrgNameShared = formatter.formatterOrgName(mAction.SharedOrgName, mAction.OrgName);
				//Org Name
				aTableData.SharedOrgName = mAction.SharedOrgName;
				//Notification Properties
				aTableData.NotificationProperties = mAction.NotificationProperties;
				//ChangeProperties
				aTableData.ChangeProperties = mAction.ChangeProperties;
				// Perspective
				aTableData.Perspective = mAction.Perspective;
				//Perspective Short
				aTableData.PerspectiveShort = mAction.PerspectiveShort;
				//Perspective ID
				aTableData.PerspectiveID = mAction.PerspectiveShortID;
				//Strategic Pillar
				aTableData.StrategicPillar = mAction.StrategicPillar;
				//Strategic Pillar Short
				aTableData.StrategicPillarShort = mAction.StrategicPillarShort;
				//Strategic Pillar ID
				aTableData.StrategicPillarID = mAction.StrategicPillarID;
				// Title
				aTableData.Subject = mAction.Subject;
				// Responsible
				aTableData.PersonResponsible = bAuthOnly ? "" : mAction.PersonResponsibles.results.map(mObject => mObject.FullName).join(", ");
				// Due Date
				aTableData.DueDate = bAuthOnly ? "" : mAction.DueDate;
				// Due Date Display
				aTableData.DueDateDisplay = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.DueDate, "string");
				// Initial Due Date
				aTableData.InitialDueDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.InitialDueDate, "string");
				// Start Date
				aTableData.StartDate = bAuthOnly ? "" : mAction.StartDate;
				// Start Date Display
				aTableData.StartDateDisplay = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.StartDate, "string");
				// End Date
				aTableData.EndDate = bAuthOnly ? "" : oDateTypeShort.formatValue(mAction.EndDate, "string");
				// Completion
				aTableData.CompletionRate = bAuthOnly ? "" : formatter.completionRate(mAction.CompletionRate) + "%";
				// Outcome
				aTableData.Outcome = bAuthOnly ? "" : mAction.Outcome;
				// Outcome Color
				aTableData.OutcomeColor = bAuthOnly ? "" : mAction.OutcomeColor;
				// Outcome Icon
				aTableData.OutcomeIcon = bAuthOnly ? "" : mAction.OutcomeIcon;
				// Priority
				aTableData.Priority = bAuthOnly ? "" : mAction.Priority;
				// Tag
				aTableData.Grouping = bAuthOnly ? "" : mAction.Grouping;
				// Status
				aTableData.Status = bAuthOnly ? "" : mAction.Status;
				// Security Classification
				aTableData.SecurityClassification = bAuthOnly ? "" : mAction.SecurityClassification;
				//SecurityClassificationID
				aTableData.SecurityClassificationID = bAuthOnly ? "" : mAction.SecurityClassificationID;


				//FINDING CELL

				// Finding GUID
				aTableData.findingID = bAuthOnly ? "" : mFinding.ID;
				// Finding Org. Structure
				aTableData.findingOrgNameShort = mFinding.SharedOrgNameShort;
				//Finding Org Unit
				aTableData.findingOrgUnit = mFinding.OrgName;
				// Finding Organizational Unit
				aTableData.findingOrgNameShared = formatter.formatterOrgName(mFinding.SharedOrgName, mFinding.OrgName);
				// Finding Title
				aTableData.findingExportTitle = formatter.formatterSharedTextObject(mFinding) + mFinding.Subject;
				// Finding Responsible
				aTableData.findingPersonResponsible = bAuthOnly ? "" : mFinding.PersonResponsibles;
				// Finding Classification
				aTableData.findingClassification = bAuthOnly ? "" : mFinding.Classification;
				// Finding Status
				aTableData.findingStatus = bAuthOnly ? "" : mFinding.Status;
				// Finding Process Area short
				aTableData.findingProcessAreaShort = bAuthOnly ? "" : mFinding.ProcessAreaShort;
				//Finding process area
				aTableData.findingProcessArea = bAuthOnly ? "" : mFinding.ProcessArea;
				// Finding Function Area short
				aTableData.findingFunctionAreaShort = bAuthOnly ? "" : mFinding.FunctionAreaShort;
				//Finding Function area
				aTableData.findingFunctionArea = bAuthOnly ? "" : mFinding.FunctionArea;
				// Finding Risk Category
				aTableData.findingRisksCategory = bAuthOnly ? "" : mFinding.RiskCategory;
				// Finding Risk Category short
				aTableData.findingRisksCategoryShort = bAuthOnly ? "" : mFinding.RiskCategoryShort;
				// Finding Performance Standard ID
				aTableData.findingPerformanceStandardID = bAuthOnly ? "" : mFinding.PerformanceStandardID;
				// Finding Performance Standard
				aTableData.findingPerformanceStandard = bAuthOnly ? "" : mFinding.PerformanceStandard;
				// Related plant id					
				aTableData.findingPlantID = bAuthOnly ? "" : mFinding.PlantID;
				// Related plant desciprtion					
				aTableData.findingPlantDesc = bAuthOnly ? "" : mFinding.Plant;


				//ACTIVITY CELL
				// Activity Org. Structure
				aTableData.activityOrgName = mActivity.OrgName;
				// Activity Title
				aTableData.activityExportTitle = formatter.formatterSharedTextObject(mActivity) + mActivity.Subject;
				// Activity Type
				aTableData.activityType = bAuthOnly ? "" : mActivity.TypeText;
				//Activity Rating
				aTableData.activityRating = bAuthOnly ? "" : mActivity.Rating;
				aTableData.activityRatingIcon = bAuthOnly ? "" : mActivity.Icon;
				aTableData.activityRatingColor = bAuthOnly ? "" : mActivity.Color;
				// Activity Notification Property
				aTableData.activityNotification = mActivity.NotificationProperties;

				aTableDatas.push(aTableData);
			}

			oODataJSONModel.setData(aTableDatas);
			return oODataJSONModel;
		},

		_needsOriginAreaFilter: function() {
			return true;
		},

		_selectOrgUnit: function(aMISSolutionIDs, sAuthFieldToCheckInOrgUnit) {
			return new Promise(function(fnResolve, fnReject) {
				let onOrgUnitSelected = function(oController, mSelectedOrgUnit, sSelectedSolutionID) {
					if (mSelectedOrgUnit.OrgID) {
						fnResolve(mSelectedOrgUnit);
					} else {
						fnReject();
					}
					oController.closeDialog();
				};

				let bStartWithFavorites = true;
				if (aMISSolutionIDs && aMISSolutionIDs.length > 0) {
					new ValueHelps(this._oViewModel).selectSolutionAndOrgUnit(
						this.getView(),
						this.getOwnerComponent().getContentDensityClass(),
						aMISSolutionIDs,
						undefined, // No preselected solution
						undefined, // No preselected org unit in org hierarchy
						constants.PERIODS.CURRENT_ID,
						bStartWithFavorites,
						onOrgUnitSelected,
						null, // No solution change handler
						sAuthFieldToCheckInOrgUnit
					);
				} else {
					new ValueHelps(this._oViewModel).selectOrgUnit(
						this.getView(),
						this.getOwnerComponent().getContentDensityClass(),
						constants.MIS_SOLUTIONS.A2A,
						undefined, // No preselected org unit in org hierarchy
						constants.PERIODS.CURRENT_ID,
						bStartWithFavorites,
						onOrgUnitSelected,
						sAuthFieldToCheckInOrgUnit
					);
				}
			}.bind(this));
		},

		_resetSelectedOrgUnit: function() {
			let oInput = this.oFilterBar.getItemControl("OrgUnit");
			if (!oInput) {
				//there are a lot of pages that have misSolutions but no OrgUnit aFilters
				//like ReportDefinition or ReportTemplate
				return;
			}
			oInput.setValue(null);

			if (oInput.getMetadata().getName() === "sap.m.MultiInput") {
				oInput.removeAllTokens();
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Input Validation
		// /////////////////////////////////////////////////////////////////////////////

		_missingOrgIDFilter: function() {
			if (!this.oFilterBar.isFilteredBy("OrgID")) {
				let oBundle = this.getModel("i18n").getResourceBundle();
				MessageToast.show(oBundle.getText("appSelectOrgUnitMessageToast"));
				return true;
			}
			return false;
		},

		_missingMandatoryValidityRangeFilter: function() {
			if (this._oViewModel.getProperty("/bEmptyPeriodSelected") &&
				!this.oFilterBar.isFilteredBy("StartDate") &&
				!this.oFilterBar.isFilteredBy("EndDate")) {
				let oBundle = this.getModel("i18n").getResourceBundle();
				MessageToast.show(oBundle.getText("appSelectValidityRangeMessageToast"));
				return true;
			}
			return false;
		},

		_missingMandatoryStartDateRangeFilter: function() {
			if (this._oViewModel.getProperty("/bEmptyPeriodSelected") &&
				!this.oFilterBar.isFilteredBy("StartDate")) {
				let oBundle = this.getModel("i18n").getResourceBundle();
				MessageToast.show(oBundle.getText("appSelectStartDateRangeMessageToast"));
				return true;
			}
			return false;
		},


		_missingMandatoryDueDateRangeFilter: function() {
			if (this._oViewModel.getProperty("/bEmptyPeriodSelected") &&
				!this.oFilterBar.isFilteredBy("DueDate")) {
				let oBundle = this.getModel("i18n").getResourceBundle();
				MessageToast.show(oBundle.getText("appSelectDueDateRangeMessageToast"));
				return true;
			}
			return false;
		},

		_missingMandatoryDueDateTaskRangeFilter: function() {
			if (this._oViewModel.getProperty("/bEmptyPeriodSelected") &&
				!this.oFilterBar.isFilteredBy("DueDateTask")) {
				let oBundle = this.getModel("i18n").getResourceBundle();
				MessageToast.show(oBundle.getText("appSelectDueDateRangeMessageToast"));
				return true;
			}
			return false;
		},

		//refreshing just the row the user clicked on is not enough because
		//the same object can be shared to another org unit and that also exists in the table
		_refreshTextObjectsByID: function(pOnDialogClosed, sTextobjectID) {
			let oModel = this.getModel();
			let sIDOfOpenedTextObject = sTextobjectID;
			let aPathsToRefresh = [];
			let oBinding = this._oTable.getBinding("rows");
			let aContexts = oBinding.getContexts();
			for (let i = 0; i < aContexts.length; i++) {
				if (aContexts[i].getProperty("ID") === sIDOfOpenedTextObject) {
					aPathsToRefresh.push(aContexts[i].getPath());
				}
			}

			if (pOnDialogClosed && !this.getModel("periodsModel").getProperty("/bInactive")) {
				pOnDialogClosed.then(function() {
					for (let n = 0; n < aPathsToRefresh.length; n++) {
						oModel.read(aPathsToRefresh[n], {});
					}
				});
			}
		},



		// /////////////////////////////////////////////////////////////////////////////
		// /// Formatter
		// /////////////////////////////////////////////////////////////////////////////


		_formatterOrgName: function(sSharedOrgName, sOrgName) {
			return sSharedOrgName ? sSharedOrgName : sOrgName;
		},

		_formatterSharedOrg: function(sSharedOrgName, sOrgName) {
			if (sSharedOrgName !== sOrgName) {
				return sOrgName + " ";
			}
			return "";
		},

		_formatterSharedOrgForExcel: function(sSharedOrgName, sOrgName) {
			if (sSharedOrgName !== sOrgName) {
				return "[" + sOrgName + "] ";
			}
			return "";
		},

		_formatterFullPathForOrgID: function(sOrgID) {
			return this.getModel("orgHierarchy").getFullPath(this._sMISSolutionID, sOrgID);
		},

		_formatterUrlForRiskIssue: function(sID) {
			return this.getRouter()._urlForTextObjectInSolution("riskissue", sID, constants.MIS_SOLUTIONS.A2A);
		},

		_formatterUrlForRisk: function(sID) {
			return this.getRouter()._urlForTextObjectInSolution("risk", sID, constants.MIS_SOLUTIONS.A2A);
		},

		_formatterUrlForRiskTrm: function(sID) {
			return this.getRouter()._urlForTextObjectInSolution("taskrisk", sID, constants.MIS_SOLUTIONS.A2A);
		},

		_formatterSecurityClassification: function(sSecurityClassificationID) {
			return this._formatter.securityClassificationToFullText(this.getModel("i18n"), sSecurityClassificationID);
		}

	});

});