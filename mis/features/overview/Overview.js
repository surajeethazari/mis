sap.ui.define([
	"sap/ui/core/Control", "sap/ui/core/mvc/View", "sap/ui/core/mvc/XMLView",
	"sap/ui/model/json/JSONModel", "sap/ui/model/Sorter",
	"sap/ui/model/Filter", "sap/ui/model/FilterOperator",
	"mis/common/controls/utils/RequestUtil", "mis/common/models/EmptyModel", "mis/common/util/Dialogs",
	"mis/features/textObjectLinking/QuickAddDialog",
	"mis/common/textObject/formatter", "mis/common/constants/constants",
	"mis/common/models/TextObjectUtil",
	"mis/common/popovers/Popovers",
	"mis/Component",
	"sap/ui/core/Fragment"
], function(
	Control, View, XMLView,
	JSONModel, Sorter,
	Filter, FilterOperator,
	RequestUtil, EmptyModel, Dialogs,
	QuickAddDialog,
	formatter, constants, TextObjectUtil, Popovers, Component, Fragment
) {
	"use strict";

	let oEmptyModel = new EmptyModel();


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let Overview = Control.extend("mis.features.overview.Overview", {

		metadata: {
			properties: {
				active: {
					type: "boolean",
					defaultValue: false
				},
				hidden: {
					type: "boolean",
					defaultValue: false
				},
				modelName: {
					type: "string",
					defaultValue: ""
				},
				hiddenDataMessage: {
					type: "string",
					defaultValue: null
				},
				ambitionStatement: {
					type: "string",
					defaultValue: null
				},
				periodID: {
					type: "string",
					defaultValue: null
				},
				showCallouts: {
					type: "boolean",
					defaultValue: false
				},
				maxActions: {
					type: "int",
					defaultValue: 10
				},
				maxStrategicObjectives: {
					type: "int",
					defaultValue: 10
				},
				maxIndicators: {
					type: "int",
					defaultValue: 10
				},
				maxRiskRiskIssues: {
					type: "int",
					defaultValue: 10
				},
				refreshable: {
					type: "boolean",
					defaultValue: false
				},
				exportMode: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				// Internal controls
				_mainTemplate: {
					type: "sap.ui.core.Control",
					multiple: false,
					visibility: "hidden"
				}
			}
		},

		renderer: {

			render: function(oRm, oControl) {
				let sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div tabindex=\"0\"");
				oRm.writeControlData(oControl);
				oRm.addClass("misOverview");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.write(">");

				this.writeMessage(oRm, oControl);
				this.writeAmbitionStatement(oRm, oControl);

				oRm.renderControl(oControl.getAggregation("_mainTemplate"));

				this.writeFooter(oRm, oControl);

				oRm.write("</div>");
			},

			writeMessage: function(oRm, oControl) {
				let sHiddenDataMessage = oControl.getHiddenDataMessage();
				if (sHiddenDataMessage) {
					oRm.write("<div class=\"misHiddenDataMessage\">");
					oRm.writeEscaped(sHiddenDataMessage);
					oRm.write("</div>");
				}
			},

			writeAmbitionStatement: function(oRm, oControl) {
				let sAmbitionStatement = oControl.getAmbitionStatement();
				if (sAmbitionStatement) {
					oRm.write("<div class=\"misAmbitionStatement\">");
					oRm.writeEscaped(sAmbitionStatement);
					oRm.write("</div>");
				}
			},

			writeFooter: function(oRm, oControl) {
				// 	<c:Footer additionalText="{i18n>generalCopyrightText}  - {i18n>misVersion}">
				// 	<core:Item text="{path: 'RestrictionType', formatter: '._restrictionLevelToText'}" />
				// 	<core:Item key="{i18n>generalObjectCounter}: " text="{AccessCount/AccessCounter}" />
				// </c:Footer>
			}
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	Overview.prototype.init = function() {
		this.setVisible(false); // Only made visible if data if also active
		this._bVisible = true;

		this._formatter = formatter;
		this.setModel(oEmptyModel, "overview");
		this.setModel(oEmptyModel, "overviewRoot"); // Same model, root bindingContext for child elements
		this.setModel(new JSONModel({
			bShowCallouts: false,
			bShowReorderButtons: false,
			bExportMode: false,
			bRefreshable: false
		}), "display");
		this._loadMainTemplate();

	};

	Overview.prototype.applySettings = function() {
		Control.prototype.applySettings.apply(this, arguments);
		this._loadMainTemplate()
			.then(this._whenActive.bind(this))
			.then(this._whenModelReady.bind(this))
			.then(this._bindLists.bind(this))
			.then(this._watchModelChanges.bind(this));
	};

	Overview.prototype._watchModelChanges = function() {
		if (this._bWatchingModelChanges) {
			return;
		}
		this._bWatchingModelChanges = true;
		this.attachEvent("modelContextChange", this._bindLists.bind(this));
	};



	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	Overview.prototype.getModelName = function() {
		let sModelName = this.getProperty("modelName");
		return sModelName ? sModelName : undefined;
	};

	Overview.prototype.setExportMode = function(bExportMode) {
		this.getModel("display").setProperty("/bExportMode", bExportMode);
		return this.setProperty("exportMode", bExportMode, true);
	};

	Overview.prototype.setActive = function(bActive) {
		this.setProperty("active", bActive, true);
		if (bActive && this._fnActivated) {
			this._fnActivated();
		}
		return this.setProperty("visible", this._bVisible && this.getActive());
	};

	Overview.prototype.setVisible = function(bVisible) {
		this._bVisible = bVisible;
		return this.setProperty("visible", bVisible && this.getActive());
	};

	Overview.prototype.setShowCallouts = function(bShowCallouts) {
		this.setProperty("showCallouts", bShowCallouts, true);
		this.getModel("display").setProperty("/bShowCallouts", this.getShowCallouts());
		return this;
	};

	Overview.prototype.setRefreshable = function(bRefreshable) {
		this._loadMainTemplate().then(function() {
			this.getModel("display").setProperty("/bRefreshable", !!bRefreshable);
			this.getModel("display").setProperty("/bShowReorderButtons", false);
		}.bind(this));
		return this.setProperty("refreshable", bRefreshable, true);
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	Overview.prototype.setParent = function(oParentObject) {
		Control.prototype.setParent.apply(this, arguments);
		if (!this.oRouter) {
			let oParent = oParentObject;
			while (oParent) {
				if (oParent.getRouter) {
					this.oRouter = oParent.getRouter();
					break;
				} else if (oParent instanceof View && oParent.getController().getRouter) {
					this.oRouter = oParent.getController().getRouter();
					break;
				}

				oParent = oParent.getParent ? oParent.getParent() : null;
			}
		}
	};

	Overview.prototype.setRouter = function(oRouter) {
		this.oRouter = oRouter;
	};

	Overview.prototype.getRouter = function() {
		return this.oRouter;
	};

	Overview.prototype.refresh = function() {
		this._refreshOverview();
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	Overview.prototype.onBeforeCalloutOpen = function(oEvent) {
		if (!this.getDomRef()) {
			oEvent.preventDefault();
		}
	};

	Overview.prototype.onPressRefresh = function(oEvent) {
		this._refreshOverview();
	};


	Overview.prototype.onPressHtmlExport = function(oEvent) {
		this._oViewModel = this.getModel("viewModel");

		let oContext = this.getBindingContext("overview");
		this._sOrgUnitID = oContext ? oContext.getProperty("OrgID") : undefined;

		let sPeriodID = oContext.getProperty("PeriodID");
		this._oViewModel.setProperty("/sOrgUnit", this._sOrgUnitID);
		this._oViewModel.setProperty("/sPeriodID", sPeriodID);


		let sExpands = "Breadcrumbs,SingleFavorite,AccessCount," +
			"PrincipleObjectives/Perspectives/StrategicObjectives," +
			"PrincipleObjectives/Perspectives/RisksRiskIssues," +
			"PrincipleObjectives/Perspectives/RisksRiskIssues/RelatedActions," +
			"PrincipleObjectives/Perspectives/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
			"PrincipleObjectives/Perspectives/Actions,PrincipleObjectives/Perspectives/Actions/PersonResponsible,";
		if (sPeriodID === constants.PERIODS.FUTURE_ID) {
			sExpands += "PrincipleObjectives/Perspectives/Indicators";
		} else {
			sExpands += "PrincipleObjectives/Perspectives/PeriodIndicators";
		}

		let mExportData = {
			date: Date.now(), // SO we can clean up if needed
			solutionID: constants.MIS_SOLUTIONS.A2A,
			periodID: sPeriodID,
			orgUnitID: this._sOrgUnitID,
			mode: constants.ROUTING_ROUTE_NAMES.PERSPECTIVE,
			selectedTab: "Overview",
			selectedSubTab: constants.ROUTING_ROUTE_NAMES.PERSPECTIVE,
			sorter: "",
			expand: sExpands,
			filters: ""
		};
		// TODO: Add support for multiple exports without filling up local storage
		// this.getModel("state").setProperty("/exports/" + sExportID, mExportData);
		this.getModel("state").setProperty("/exports/data", mExportData);

		let sUrl = "solutionExport.html";
		// TODO: Add support for multiple exports without filling up local storage
		// sUrl += "?mis-exportID=" + sExportID;
		window.open(sUrl, "_blank");
	};

	Overview.prototype.onShowCommentPress = function(oEvent) {
		// if (!this._commentPopover) {
		// 	this._commentPopover = RequestUtil.loadXMLFragment(
		// 		"mis.features.overview.templates.CommentsPopover", this, this.getId() + "--main"
		// 	).then(function(oTemplate) {
		// 		debugger;
		// 	}.bind(this));
		// }
		var oControl = oEvent.getSource();
		this._oViewModel = this.getModel("viewModel");
		this.sCmtBindingPath = oControl.getBindingContext().getPath();
		var sCommentPath = this.sCmtBindingPath + "/Comments";
		if (!this._commentPopover) {
			this._commentPopover = Fragment.load({
				id: this.getId() + "--comment",
				name: "mis.features.overview.templates.CommentsPopover",
				controller: this
			}).then(function(oPopover) {
				return oPopover;
			}.bind(this));
		}
		this._commentPopover.then(function(oPopover) {
			let oPeriodsModel = this.getModel("periodsModel");
			let aPeriods = oPeriodsModel.getProperty("/aPeriods" + "A2A").slice(0); //Copy current periods
			aPeriods.unshift(this._createSpecialAllPeriod());

			this._oViewModel.setProperty("/aPeriods", aPeriods);

			var oModel = this.getModel();
			this._oTextObjectUtil = new TextObjectUtil();
			var sCurrentPeriod = oModel.getProperty(this.sCmtBindingPath + "/PeriodID");
			var sPeriodId = this._oViewModel.getProperty("/aPeriods/4/PeriodID");
			var sCount = this._oViewModel.getProperty("/sCommentsCount");
			var oSorter = new Sorter("ChangedAt", true);
			var oTemplate = sap.ui.xmlfragment("mis.features.comments.CommentListItem", this);
			var oCommentsList = oPopover.getContent()[0];
			var bAllowEdit = this.getModel().getProperty(this.sCmtBindingPath + "/ChangeProperties/CanEditComments");
			var bAuthComment = this.getModel().getProperty(this.sCmtBindingPath + "/ChangeProperties/AuthEditComments");
			this._oViewModel.setProperty("/bEditAllowed", bAllowEdit);
			this._oViewModel.setProperty("/bAuthComment", bAuthComment);
			this._oViewModel.setProperty("/bShowCopy", true);
			oPopover.setModel(this._oViewModel, "viewModel");
			oPopover.setModel(this.getModel());
			oCommentsList.bindAggregation("items", {
				path: sCommentPath,
				sorter: oSorter,
				template: oTemplate,
				templateShareable: true
			});
			oCommentsList.setModel(this.getModel("i18n"), "i18n");
			if ((sCurrentPeriod === constants.PERIODS.REPORT_ID || sCurrentPeriod === sPeriodId) && parseInt(sCount) > 0) {
				oPopover.setContentWidth("450px");
			} else {
				oPopover.setContentWidth("375px");
			}
			oPopover.openBy(oControl);
		}.bind(this));

	};
	Overview.prototype.onAddPress = function(oEvent) {
		var sPath = this.getBindingContext().getPath();
		var sCreateCommentPath = sPath + "/Comments";
		var oBindingObj = this.getBindingContext().getObject();
		var sViewId = this.getId().split("--")[0];
		var oView = sap.ui.getCore().byId(sViewId);
		let fnOnAfterCloseDialog = function() {
			let aRefreshCommands = [this._oTextObjectUtil.getCountCommand("Comments")];
			this._oTextObjectUtil.executeRefreshCommands(
				this.getModel(), this._oViewModel, aRefreshCommands, sPath
			);
		}.bind(this);
		oView.getController().getOwnerComponent().getTextObjectDialogHelper().createComment(
			sCreateCommentPath,
			"A2A",
			oBindingObj.OrgID,
			oBindingObj.PeriodID,
			//TODO: Use an event for comment creation instead of dialog close?
			/* onAfterCloseDialog: */
			fnOnAfterCloseDialog,
			true
		);
	};
	Overview.prototype._createSpecialAllPeriod = function() {
		return {
			PeriodID: "ALL",
			PeriodName: "All"
		};
	};
	Overview.prototype._formatCommentsSummary = function(sComment) {
		let iMaxLength = 200;
		if (sComment && sComment.length > iMaxLength) {
			return sComment.substring(0, iMaxLength) + "…";
		}
		return sComment;
	};
	Overview.prototype.onTitlePress = function(oEvent) {
		let oLink = oEvent.getSource();
		let oComment = oLink.getBindingContext().getObject();
		var sViewId = this.getId().split("--")[0];
		var oView = sap.ui.getCore().byId(sViewId);
		var oBindingObj = this.getBindingContext().getObject();
		var sPath = this.getBindingContext().getPath();
		let fnOnAfterCloseDialog = function() {
			let aRefreshCommands = [this._oTextObjectUtil.getCountCommand("Comments")];
			this._oTextObjectUtil.executeRefreshCommands(
				this.getModel(), this._oViewModel, aRefreshCommands, sPath
			);
		}.bind(this);
		let oPromise = oView.getController().getOwnerComponent().getTextObjectDialogHelper().showComment(
			"A2A", oBindingObj.OrgID, oComment.ID, oComment.PeriodID, null, true
		);
		oPromise.then( /* onAfterCloseDialog: */ fnOnAfterCloseDialog);
	};
	Overview.prototype._createScoreCardKey = function(sOrgUnitID, sPeriodID) {
		return this.getModel().createKey("/A2ASet", {
			OrgID: sOrgUnitID,
			PeriodID: sPeriodID
		});
	};

	Overview.prototype.onCopyCommentPress = function(oEvent) {
		var oBtn = oEvent.getSource();
		var sIcon = oBtn.getIcon();
		var sPath = this.getBindingContext().getPath();
		if (sIcon !== "") {
			oBtn.setIcon("");
			oBtn.setText("Copy To Next Period");
			oBtn.attachBrowserEvent('blur', function(e) {
				var oBtn = sap.ui.getCore().byId(e.currentTarget.id);
				oBtn.setIcon("sap-icon://copy");
				oBtn.setText("");
			}.bind(this));
		} else {
			this._oTextObjectUtil.onCopyComment(oBtn.getBindingContext(), sPath, this, "A2A");
		}
	};

	Overview.prototype.formatCopyVisibility = function(sChangeProperties) {
		var bCanEditScoreCard = sChangeProperties.CanEditScoreCard;
		var sCurrentPeriod = this.getModel().getProperty(this.sCmtBindingPath + "/PeriodID");
		var sPeriodId = this._oViewModel.getProperty("/aPeriods/4/PeriodID");
		if (bCanEditScoreCard) {
			if (sCurrentPeriod === constants.PERIODS.REPORT_ID || sCurrentPeriod === sPeriodId) {
				return true;
			} else {
				return false;
			}
		} else {
			return false;
		}
	};

	Overview.prototype.formatLinkWidth = function(sChangeProperties) {
		var bCanEditScoreCard = sChangeProperties.CanEditScoreCard;
		var sCurrentPeriod = this.getModel().getProperty(this.sCmtBindingPath + "/PeriodID");
		var sPeriodId = this._oViewModel.getProperty("/aPeriods/4/PeriodID");
		if (bCanEditScoreCard) {
			if (sCurrentPeriod === constants.PERIODS.REPORT_ID || sCurrentPeriod === sPeriodId) {
				return "250px";
			} else {
				return "100%";
			}
		} else {
			return "100%";
		}
	};
	/////////////////////////////////////// Quick Add Menu and Dialog Feature //////////////////////////////////////


	Overview.prototype.onQuickAdd = function(oEvent) {
		//const oModel = this.getModel("vh");
		const oODataModel = this.getModel("overview");
		//const oI18NModel = this.getModel("i18n");
		const oContext = oEvent.getSource().getBindingContext("overview");
		const sOrgID = oContext.getProperty("OrgID");
		const sPeriodID = oContext.getProperty("PeriodID");
		let sType = oEvent.getParameter("item").data("type");


		const oDialog = new QuickAddDialog();

		// oDialog.setModel(oModel, "vh");
		// oDialog.setModel(oI18NModel, "i18n")		
		if (sType === "R") {
			if (this.getBindingContext().getProperty("ChangeProperties/AuthEditRisks") === false) {
				if (this.getBindingContext().getProperty("ChangeProperties/AuthEditRiskIssues") === false) {
					if (this.getBindingContext().getProperty("ChangeProperties/AuthEditTrmRisks")) {
						sType = constants.TEXT_OBJECT_TYPES.TRMRISK;
					}
				} else {
					sType = constants.TEXT_OBJECT_TYPES.RISKISSUE;
				}
			}
		}
		// let bAccessCount = (this.getBindingContext().getProperty("ChangeProperties/AuthEditRisks") ? 1 : 0) + (this.getBindingContext().getProperty(
		// 	"ChangeProperties/AuthEditRiskIssues") ? 1 : 0) + (this.getBindingContext().getProperty("ChangeProperties/AuthEditTrmRisks") ? 1 : 0);
		this.addDependent(oDialog);
		oDialog.setSolutionID(constants.MIS_SOLUTIONS.A2A);
		oDialog.setOrgID(sOrgID);
		oDialog.setPeriodID(sPeriodID);
		oDialog.setRouter(this.getRouter());
		oDialog.bindProperty("allowRiskIssues", "overviewRoot>ChangeProperties/AuthEditRiskIssues");
		oDialog.bindProperty("allowRisk", "overviewRoot>ChangeProperties/AuthEditRisks");
		oDialog.bindProperty("allowTaskRisks", "overviewRoot>ChangeProperties/AuthEditTrmRisks");
		oDialog.setObjectType(sType);
		if (sType === constants.TEXT_OBJECT_TYPES.TRMRISK || sType === constants.TEXT_OBJECT_TYPES.RISKISSUE || sType === constants.TEXT_OBJECT_TYPES.RISK) {
			oDialog.setMultipleObjects(true);
		} else {
			oDialog.setMultipleObjects(false);
		}

		oDialog.open(function(aSelectedObjectGroups) {
			Object.keys(aSelectedObjectGroups).forEach(function(sObjectType) {
				if (sObjectType === constants.TEXT_OBJECT_TYPES.CHART) {
					// Ignored. Charts cannot be added to overview
					return;
				}

				//collect all updates in array so hat we can refresh the overviewList(s) afterwards
				let aUpdates = [];
				aSelectedObjectGroups[sObjectType].forEach(function(oObject, i) {
					let oPromise = new Promise(function(fnResolve, fnReject) {
						const sPath = oObject._odataPath; // Determined in QuickAddDialog
						oODataModel.update(sPath, {
							OverviewPosition: 1
						}, {
							changeSetId: "overview-quickadd-" +
								i, // Our Backend cannot process multiple updates in one changeset. All hail ABAP. m-(
							eTag: "*",
							success: function() {
								fnResolve();
							},
							error: function() {
								fnReject();
							}
						});
					});
					aUpdates.push(oPromise);
				});

				//Refresh overviewList after update(s)
				Promise.all(aUpdates).then(function() {
					this._refreshLists(sType);
				}.bind(this));
			}.bind(this));
		}.bind(this));
	};

	/////////////////////////////////////// Quick Add Menu Private Methods //////////////////////////////////////

	// Map to find the list ID by type
	const mTypeToListIDMap = {
		"SO": "strategicObjectiveList",
		"R": "riskRiskIssueList",
		"A": "actionList",
		"IV": "indicatorList"
	};

	Overview.prototype._refreshLists = function(sType) {
		/*eslint-disable no-eq-null, eqeqeq*/
		let sListName = sType != null ? (sType === constants.TEXT_OBJECT_TYPES.RISKISSUE || sType === constants.TEXT_OBJECT_TYPES.TRMRISK) ? mTypeToListIDMap[constants
			.TEXT_OBJECT_TYPES.RISK] : mTypeToListIDMap[sType] : "";
		/*eslint-enable no-eq-null, eqeqeq*/

		const oEntryList = this.getDomRef().querySelectorAll(".scorecard-entries");
		Array.prototype.forEach.apply(oEntryList, [function(
			oDom) { // forEach does not work on Nodelists in IE but fails silently... :/
			const sId = oDom.getAttribute("data-sap-ui");
			if (sListName === "" || sId.indexOf(sListName) > -1) {
				sap.ui.getCore().byId(sId).getBinding("items").refresh(true);
			}
		}]);
	};

	//////////////////////////////////////////// Reorder Dialog Feature ////////////////////////////////////////////

	// Map to find the property for the maximum number of displayed items on the overview by EntityType
	const mType2MaxDisplayProperty = {
		"Action": "maxActions",
		"StrategicObjective": "maxStrategicObjectives",
		"IndicatorVariant": "maxIndicators",
		"IndicatorPeriodVariant": "maxIndicators",
		"Risk": "maxRiskRiskIssues",
		"RiskIssue": "maxRiskRiskIssues",
		"RiskRiskIssue": "maxRiskRiskIssues"
	};

	// Map to find the original list from which to load all available items for the Overview
	const mTemplateType2EntitySet = {
		"StrategicObjective": "StrategicObjectiveSet",
		"RiskRiskIssue": "RiskRiskIssueSet",
		"Action": "ActionSet",
		"Indicator": "IndicatorVariantSet",
		"PeriodIndicator": "IndicatorPeriodVariantSet"
	};

	const mTemplateType2Name = {
		"StrategicObjective": "Strategic Objectives",
		"RiskRiskIssue": "Risks / Risk Issues / TRM Risks",
		"Action": "Actions",
		"Indicator": "Indicators",
		"PeriodIndicator": "Indicators"
	};

	/////////////////////////////////////// Reordering Dialog Event Handlers ///////////////////////////////////////

	Overview.prototype.openReorderDialog = function(sTemplateType, oEvent) {
		const oSource = oEvent.getSource();
		const oContext = oSource.getBindingContext("overview");
		const oModel = this.getModel("overview");
		const sPeriodID = oContext.getProperty("PeriodID");

		const pLoadTable = RequestUtil.loadXMLFragment("mis.features.overview.templates.reorderTable.ReorderTable",
			this);
		const pLoadTemplate = RequestUtil.loadXMLFragment(
			"mis.features.overview.templates.reorderTable." + sTemplateType + "ListItem",
			this
		);

		const pReadList = this._readReorderList(
			sTemplateType,
			sPeriodID,
			oContext.getProperty("OrgID"),
			oContext.getProperty("MISSolution"),
			oContext.getProperty("PerspectiveID")
		);

		Promise.all([pLoadTable, pLoadTemplate]).then(function(aControls) {
			const oTable = aControls[0];
			const oTemplate = aControls[1];

			const oPositionModel = new JSONModel({
				"highestOverviewPosition": 0,
				"items": []
			});

			oTable.setModel(oPositionModel, "positions");
			oTable.bindItems({
				path: "positions>/items",
				sorter: [new Sorter("OverviewPosition", false), new Sorter("Subject", false)],
				template: oTemplate,
				templateShareable: true
			});
			oTable.setBusyIndicatorDelay(0);
			oTable.setBusy(true);

			// Add items when list is ready
			pReadList.then(function(aItems) {
				aItems.forEach(function(mItem) {
					// There should be a better way than this...
					mItem._path = mItem.__metadata.uri.substring(
						mItem.__metadata.uri.lastIndexOf("/")
					);
				});

				oPositionModel.setProperty("/items", aItems);
				oPositionModel.setProperty("/highestOverviewPosition", aItems.length);
				oTable.setBusy(false);
			}).then(this._reorderDialogTableItems.bind(this, oTable));

			const sTitle = mTemplateType2Name[sTemplateType] + " for " + oContext.getProperty(
				"Perspective");

			Dialogs.confirm({
				title: sTitle,
				classes: "misOverviewReorderDialog",
				content: [oTable],
				state: "None",
				confirm: {
					text: "{i18n>generalSaveButtonText}"
				},
				reject: {
					text: "{i18n>generalCancelButtonText}"
				},
				models: {
					i18n: this.getModel("i18n"),
					device: this.getModel("device")
				}
			}).then(function() {
				let sGroupId = "ov-reorder";
				let aDeferredGroups = oModel.getDeferredGroups();
				aDeferredGroups.push(sGroupId);
				oModel.setDeferredGroups(aDeferredGroups);

				oPositionModel.getProperty("/items").forEach(function(mItem, i) {
					oModel.update(mItem._path, {
						OverviewPosition: mItem.OverviewPosition
					}, {
						groupId: sGroupId,
						changeSetId: "overview-reorder-" +
							i // Our Backend cannot process multiple updates in one changeset. All hail ABAP. m-(
					});
				});

				oModel.submitChanges({
					groupId: sGroupId,
					success: function() {
						if (sPeriodID === constants.PERIODS.REPORT_ID) {
							sap.m.MessageToast.show(this.getModel("i18n").getResourceBundle()
								.getText(
									"successMessageOverviewSavedMessageToast"));
						}
					}.bind(this)
				});
				oPositionModel.destroy();
			}.bind(this)).catch(function() {
				// Cancel pressed - do nothing
				oPositionModel.destroy();
			}).then(function() {
				// After Close
				this._refreshReorderButtonState();
			}.bind(this));

		}.bind(this));
	};

	Overview.prototype._refreshOverview = function(oEvent) {
		this._loadMainTemplate().then(function() {
			this._oPrincipalObjectivesList.getBinding("items").refresh(true);
			this._refreshLists();

			this.setRefreshable(false);
		}.bind(this));

	};

	Overview.prototype._refreshReorderButtonState = function(oEvent) {
		const oModel = this.getModel("display");
		const bShowReorder = oModel.getProperty("/bShowReorderButtons");

		if (bShowReorder) {
			// If reordering Buttons are currently shown, the dialog might have removed everything from
			// the list an thus a refresh/reevaluation of the expression bindings must be forced
			oModel.setProperty("/bShowReorderButtons", false);
			setTimeout(oModel.setProperty.bind(oModel, "/bShowReorderButtons", true), 0);
		}
	};

	Overview.prototype.onReorderDialogOverviewToggled = function(oEvent) {
		const oSource = oEvent.getSource();
		const oModel = oSource.getModel("positions");
		const oTable = oSource.getParent().getParent().getParent();

		// First set item position
		const iOverviewPosition = oEvent.getParameter("state") ? 2 : 9999;
		oModel.setProperty("OverviewPosition", iOverviewPosition, oSource.getBindingContext("positions"));

		// Then reorder everything
		this._reorderDialogTableItems(oTable);
	};

	Overview.prototype.onReorderDialogDragDrop = function(oEvent) {
		const oTable = oEvent.getSource();
		this._reorderDialogTableItems(oTable);
	};

	Overview.prototype.onReorderDialogItemMove = function(bUp, oEvent) {
		const oItem = oEvent.getSource().getParent().getParent().getParent();
		const oTable = oItem.getParent();

		let iPosition = oTable.indexOfItem(oItem);
		if (bUp) {
			iPosition -= 1;
		} else {
			iPosition += 1;
		}

		oTable.removeItem(oItem);
		oTable.insertItem(oItem, iPosition);

		this._reorderDialogTableItems(oTable);
	};


	/////////////////////////////////////// Reordering Dialog Private Methods //////////////////////////////////////

	Overview.prototype._reorderDialogTableItems = function(oTable) {
		clearTimeout(this._reorderTimeout);
		this._reorderTimeout = setTimeout(function() {
			const oModel = oTable.getModel("positions");

			let iPosition = 1;
			const aItems = oTable.getItems();
			aItems.forEach(function(oItem, iCount) {
				const oContext = oItem.getBindingContext("positions");
				if (oContext.getProperty("OverviewPosition") !== 9999) {
					oModel.setProperty(
						"OverviewPosition",
						++iPosition,
						oContext,
						true // Only works if bAsyncUpdate is true. Not sure why exactly...
					);
				}

				oModel.setProperty("MoveDownAllowed", iCount !== aItems.length - 1, oContext);
				oModel.setProperty("MoveUpAllowed", iCount !== 0, oContext);
			});

			oModel.setProperty("/highestOverviewPosition", iPosition);
		}, 0);
	};


	Overview.prototype._readReorderList = function(sTemplateType, sPeriodID, sOrgID, sMISSolutionID,
		sPerspectiveID) {
		const oModel = this.getModel("overview");
		return new Promise(function(fnResolve, fnReject) {

			if (sTemplateType === "Indicator" && sPeriodID !== constants.PERIODS.FUTURE_ID) {
				sTemplateType = "PeriodIndicator";
			}

			const aReadFilters = [
				new Filter({
					path: "MISSolutionID",
					operator: FilterOperator.EQ,
					value1: sMISSolutionID
				}),
				new Filter({
					path: "PeriodID",
					operator: FilterOperator.EQ,
					value1: sPeriodID
				}),
				new Filter({
					path: "OrgID",
					operator: FilterOperator.EQ,
					value1: sOrgID
				}),
				new Filter({
					path: "PerspectiveID",
					operator: FilterOperator.EQ,
					value1: sPerspectiveID
				}),
				new Filter({
					path: "OverviewPosition",
					operator: FilterOperator.LT,
					value1: 9998
				})
			];

			const sListReadPath = "/" + mTemplateType2EntitySet[sTemplateType];

			oModel.read(sListReadPath, {
				filters: aReadFilters,
				sorters: [new Sorter("OverviewPosition"), new Sorter("Subject", false)],
				success: function(mData) {
					fnResolve(mData.results);
				},
				error: fnReject
			});
		});
	};


	///////////////////////////////////////// Reordering Dialog Formatters /////////////////////////////////////////

	Overview.prototype._formatterShowOrHideIcon = function(sODataType, iOverviewPosition) {
		let iMaxItems = 9997;

		const sType = sODataType.substring(sODataType.lastIndexOf(".") + 1);

		if (mType2MaxDisplayProperty[sType]) {
			iMaxItems = this.getProperty(mType2MaxDisplayProperty[sType]);
		}

		return iOverviewPosition > iMaxItems + 1 ? "hide" : "show";
	};

	Overview.prototype._formatterShowOrHideColor = function(sODataType, iOverviewPosition) {
		let iMaxItems = 10;

		const sType = sODataType.substring(sODataType.lastIndexOf(".") + 1);

		if (mType2MaxDisplayProperty[sType]) {
			iMaxItems = this.getProperty(mType2MaxDisplayProperty[sType]);
		}

		return iOverviewPosition > iMaxItems + 1 ? "#FF033D" : "black";
	};


	Overview.prototype._formatterShowOrHideTooltip = function(sODataType, iOverviewPosition) {
		if (iOverviewPosition === 9999) {
			return "Not on Overview";
		}

		let iMaxItems = 9997;

		const sType = sODataType.substring(sODataType.lastIndexOf(".") + 1);

		if (mType2MaxDisplayProperty[sType]) {
			iMaxItems = this.getProperty(mType2MaxDisplayProperty[sType]);
		}

		return iOverviewPosition > iMaxItems + 1 ? "{i18n>generalNotVisible}" : "{i18n>generalVisible}"; // TODO: i18n
	};

	Overview.prototype._formatterFirstFilled = function() {
		for (let i = 0; i < arguments.length; ++i) {
			if (arguments[i]) {
				return arguments[i];
			}
		}
		return "";
	};

	Overview.prototype._formatterShowReorderButton = function(bShow, aList1, aList2) {
		return !!bShow && (
			(aList1 && aList1.length > 0) ||
			(aList2 && aList2.length > 0)
		);
	};

	Overview.prototype._formatterMultiplePeople = function(aPerson) {
		return this._formatter.multiplePeople(this.getModel(), aPerson);
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	Overview.prototype._loadMainTemplate = function() {
		if (!this._pMainTemplateLoaded) {
			this._pMainTemplateLoaded = RequestUtil.loadXMLFragment(
				"mis.features.overview.templates.Main", this, this.getId() + "--main"
			).then(function(oTemplate) {
				this.setAggregation("_mainTemplate", oTemplate);

				this._collectTemplates();
			}.bind(this));
		}
		return this._pMainTemplateLoaded;
	};


	Overview.prototype._whenModelReady = function() {
		let fnCheckReady = function() {
			let sModelName = this.getModelName();
			let oModel = this.getModel(sModelName);
			let oContext = this.getBindingContext(sModelName);
			if (oModel && oContext && !this._bPropagating) {
				return true;
			} else {
				return false;
			}
		}.bind(this);

		if (fnCheckReady()) {
			return Promise.resolve();
		} else {
			return new Promise(function(fnResolve, fnReject) {
				this.attachEvent("modelContextChange", function() {
					if (fnCheckReady()) {
						fnResolve();
					}
				});
			}.bind(this));
		}
	};


	Overview.prototype._whenActive = function() {
		if (this.getActive()) {
			return Promise.resolve();
		} else {
			return new Promise(function(fnResolve, fnReject) {
				this._fnActivated = fnResolve;
			}.bind(this));
		}
	};

	Overview.prototype.isInFuture = function() {
		let sPeriodID = this.getPeriodID();
		if (!sPeriodID) {
			let oContext = this.getBindingContext(this.getModelName());
			sPeriodID = oContext ? oContext.getProperty("PeriodID") : null;
		}
		return sPeriodID === constants.PERIODS.FUTURE_ID;
	};

	Overview.prototype._collectTemplates = function() {
		if (this._bTemplatesCollected) {
			return;
		}
		this._bTemplatesCollected = true;

		let sIdPrefix = this.getId() + "--main--";
		let oCore = sap.ui.getCore();

		this._oPrincipalObjectivesList = oCore.byId(sIdPrefix + "pricipalObjectivesList");
		if (!this._oPrincipalObjectivesListTemplate) {
			this._oPrincipalObjectivesListTemplate = this._oPrincipalObjectivesList.getItems()[0];
			this._oPrincipalObjectivesList.removeItem(this._oPrincipalObjectivesListTemplate);
		}

		this._oPerspectivesList = oCore.byId(sIdPrefix + "perspectivesList");
		if (!this._oPerspectivesListTemplate) {
			this._oPerspectivesListTemplate = this._oPerspectivesList.getItems()[0];
			this._oPerspectivesList.removeItem(this._oPerspectivesListTemplate);
		}

		this._oStrategicObjectiveList = oCore.byId(sIdPrefix + "strategicObjectiveList");
		if (!this._oStrategicObjectiveListTemplate) {
			this._oStrategicObjectiveListTemplate = this._oStrategicObjectiveList.getItems()[0];
			this._oStrategicObjectiveList.removeItem(this._oStrategicObjectiveListTemplate);
		}

		this._oRiskRiskIssueList = oCore.byId(sIdPrefix + "riskRiskIssueList");
		if (!this._oRiskRiskIssueListTemplate) {
			this._oRiskRiskIssueListTemplate = this._oRiskRiskIssueList.getItems()[0];
			this._oRiskRiskIssueList.removeItem(this._oRiskRiskIssueListTemplate);
		}

		this._oActionList = oCore.byId(sIdPrefix + "actionList");
		if (!this._oActionListTemplate) {
			this._oActionListTemplate = this._oActionList.getItems()[0];
			this._oActionList.removeItem(this._oActionListTemplate);
		}

		this._oIndicatorList = oCore.byId(sIdPrefix + "indicatorList");
		if (!this._oIndicatorListTemplate) {
			this._oIndicatorListTemplate = this._oIndicatorList.getItems()[0];
			this._oIndicatorList.removeItem(this._oIndicatorListTemplate);
		}
	};

	Overview.prototype._bindLists = function() {
		clearTimeout(this._bindListsTimeout);
		this._bindListsTimeout = setTimeout(this._bindListsNow.bind(this));
	};

	Overview.prototype._bindListsNow = function() {
		this._oPrincipalObjectivesList.bindAggregation("items", {
			path: "overview>PrincipleObjectives",
			template: this._oPrincipalObjectivesListTemplate,
			templateShareable: true
		});

		this._oPerspectivesList.bindAggregation("items", {
			path: "overview>Perspectives",
			template: this._oPerspectivesListTemplate,
			templateShareable: true
		});

		this._oStrategicObjectiveList.bindAggregation("items", {
			path: "overview>StrategicObjectives",
			sorter: [new Sorter("OverviewPosition", false)],
			template: this._oStrategicObjectiveListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxStrategicObjectives")
		});

		this._oRiskRiskIssueList.bindAggregation("items", {
			path: "overview>RisksRiskIssues",
			template: this._oRiskRiskIssueListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxRiskRiskIssues"),
			parameters: {

				expand: "RelatedActions,RelatedActions/ObjLinkToAction"
			}
		});

		this._oActionList.bindAggregation("items", {
			path: "overview>Actions",
			template: this._oActionListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxActions")
		});

		this._oIndicatorList.bindAggregation("items", {
			path: this.isInFuture() ? "overview>Indicators" : "overview>PeriodIndicators",
			template: this._oIndicatorListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxIndicators")
		});

		let sModelName = this.getModelName();
		let oModel = this.getModel(sModelName);
		let oContext = this.getBindingContext(sModelName);
		this.setBindingContext(oContext, "overview");
		this.setModel(oModel, "overview");
		this.setBindingContext(oContext, "overviewRoot"); // Same model, root bindingContext for child elements
		this.setModel(oModel, "overviewRoot"); // Same model, root bindingContext for child elements
	};



	////////////////////////////////////////////////// Formatters //////////////////////////////////////////////////


	Overview.prototype._formatterRiskTrendIDToIcon = function(sTrendID) {
		if (!sTrendID) {
			return null;
		}
		return this._formatter.riskTrendIDToIcon(sTrendID);
	};

	Overview.prototype._formatRiskTrendIDToIconColor = function(sTrendID) {
		if (!sTrendID) {
			return null;
		}
		return this._formatter.riskTrendIDToIconColor(sTrendID);
	};

	Overview.prototype._formatterUrlForStrategicObjective = function(sID, sPeriodID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForStrategicObjective(sID, constants.MIS_SOLUTIONS.A2A, sPeriodID) : "";
	};

	Overview.prototype._formatterUrlForRiskRiskIssue = function(sID, sType) {
		if (sType === constants.TEXT_OBJECT_TYPES.RISK) {
			return this._formatterUrlForRisk(sID);
		} else if (sType === constants.TEXT_OBJECT_TYPES.RISKISSUE) {
			return this._formatterUrlForRiskIssue(sID);
		} else if (sType === constants.TEXT_OBJECT_TYPES.TRMRISK) {
			return this._formatterUrlForRiskTrm(sID);
		}
		return "";
	};

	Overview.prototype._formatterUrlForAction = function(sID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForAction(sID) : "";
	};

	Overview.prototype._formatterUrlForRisk = function(sID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForRisk(sID) : "";
	};

	Overview.prototype._formatterUrlForRiskIssue = function(sID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForRiskIssue(sID) : "";
	};

	Overview.prototype._formatterUrlForRiskTrm = function(sID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForRiskTrm(sID) : "";
	};

	Overview.prototype._formatterPIVOutComeTrendVisible = function(mObject) {
		// Only show for PIV
		if (!mObject || !mObject.__metadata || !mObject.__metadata.type || mObject.__metadata.type.indexOf(".IndicatorPeriodVariant") === -1) {
			return false;
		}

		// Do not show empty space in case there are no i<cons
		return (
			mObject.PublishingMode === "1" ||
			mObject.GeneratingMethod === "3" ||
			mObject.PublishingStatusID !== "1" ||
			mObject.TrendIcon !== "" || mObject.OutcomeIcon !== ""
		);
	};

	Overview.prototype._formatterSharedTextObjectIndicator = function(sOrgUnitID, sOrgName, sSharedOrgID) {
		//INFO sharedOrgID is only used so that we have one element in the binding that always changes
		let oContext = this.getBindingContext("overview");
		this._sOrgUnitID = oContext ? oContext.getProperty("OrgID") : undefined;
		return formatter.sharedText(this._sOrgUnitID, sOrgUnitID, sOrgName);
	};

	Overview.prototype._formatterIndicatorCalloutChartVisible = function() {
		let iSum = 0;
		for (let i = 0; i < arguments.length; i++) {
			iSum += arguments[i] ? 1 : 0;
		}
		return iSum > 1;
	};

	Overview.prototype._formatterUrlForIndicator = function(sID) {
		let oRouter = this.getRouter();

		if (!oRouter) {
			return "";
		} else if (this.isInFuture()) {
			return oRouter.urlForIndicatorDetail(sID);
		} else {
			return oRouter.urlForPeriodIndicatorDetail(sID);
		}
	};

	Overview.prototype._formatterUrlForIndicatorLastPublishedPeriod = function(sID, sPeriodID) {
		let oRouter = this.getRouter();

		if (!oRouter) {
			return "";
		} else {
			return oRouter.urlForLastPublishedPeriodIndicatorDetail(sID, sPeriodID);
		}
	};

	Overview.prototype._formatterIcon = function(sIcon) {
		return sIcon || null;
	};

	Overview.prototype._formatterAdminButtonVisibility = function(oChangeProperties) {
		return oChangeProperties && (
			!!oChangeProperties.AuthEditStratObj ||
			!!oChangeProperties.AuthEditRisks ||
			!!oChangeProperties.AuthEditTrmRisks ||
			!!oChangeProperties.AuthEditRiskIssues ||
			!!oChangeProperties.AuthEditIndicators ||
			!!oChangeProperties.AuthEditActions);
	};

	Overview.prototype._headerTextOverviewFormat = function(sPrincipalObj, sAmbitionstmt) {
		return sPrincipalObj + ":   " + sAmbitionstmt;
	};

	return Overview;

});