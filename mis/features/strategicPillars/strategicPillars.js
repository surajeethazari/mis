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

	let StrategicPillars = Control.extend("mis.features.strategicPillars.StrategicPillars", {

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

			writeFooter: function(oRm, oControl) {}
		}
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	StrategicPillars.prototype.init = function() {
		this.setVisible(false); // Only made visible if data if also active
		this._bVisible = true;

		this._formatter = formatter;
		this.setModel(oEmptyModel, "strategicPillarsOverview");
		this.setModel(oEmptyModel, "overviewRoot"); // Same model, root bindingContext for child elements
		this.setModel(new JSONModel({
			bShowCallouts: false,
			bShowReorderButtons: false,
			bExportMode: false,
			bRefreshable: false
		}), "display");
		this._loadMainTemplate();

	};

	StrategicPillars.prototype.onAfterRendering = function() {
		if (this.getModel("periodsModel")) {
			this.getModel("periodsModel")._changeDisplayedPeriods("SP", this.getModel("periodsModel").getProperty("/sSelectedPeriod"));
		}
	};

	StrategicPillars.prototype.applySettings = function() {
		Control.prototype.applySettings.apply(this, arguments);
		this._loadMainTemplate()
			.then(this._whenActive.bind(this))
			.then(this._whenModelReady.bind(this))
			.then(this._bindLists.bind(this))
			.then(this._watchModelChanges.bind(this));
	};

	StrategicPillars.prototype._watchModelChanges = function() {
		if (this._bWatchingModelChanges) {
			return;
		}
		this._bWatchingModelChanges = true;
		this.attachEvent("modelContextChange", this._bindLists.bind(this));
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	StrategicPillars.prototype.getModelName = function() {
		let sModelName = this.getProperty("modelName");
		return sModelName ? sModelName : undefined;
	};

	StrategicPillars.prototype.setExportMode = function(bExportMode) {
		this.getModel("display").setProperty("/bExportMode", bExportMode);
		return this.setProperty("exportMode", bExportMode, true);
	};

	StrategicPillars.prototype.setActive = function(bActive) {
		this.setProperty("active", bActive, true);
		if (bActive && this._fnActivated) {
			this._fnActivated();
		}
		return this.setProperty("visible", this._bVisible && this.getActive());
	};

	StrategicPillars.prototype.setVisible = function(bVisible) {
		this._bVisible = bVisible;
		return this.setProperty("visible", bVisible && this.getActive());
	};

	StrategicPillars.prototype.setShowCallouts = function(bShowCallouts) {
		this.setProperty("showCallouts", bShowCallouts, true);
		this.getModel("display").setProperty("/bShowCallouts", this.getShowCallouts());
		return this;
	};

	StrategicPillars.prototype.setRefreshable = function(bRefreshable) {
		this._loadMainTemplate().then(function() {
			this.getModel("display").setProperty("/bRefreshable", !!bRefreshable);
			this.getModel("display").setProperty("/bShowReorderButtons", false);
		}.bind(this));
		return this.setProperty("refreshable", bRefreshable, true);
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	StrategicPillars.prototype.setParent = function(oParentObject) {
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

	StrategicPillars.prototype.setRouter = function(oRouter) {
		this.oRouter = oRouter;
	};

	StrategicPillars.prototype.getRouter = function() {
		return this.oRouter;
	};

	StrategicPillars.prototype.refresh = function() {
		this._refreshOverview();
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	StrategicPillars.prototype.onBeforeCalloutOpen = function(oEvent) {
		if (!this.getDomRef()) {
			oEvent.preventDefault();
		}
	};

	StrategicPillars.prototype.onPressRefresh = function(oEvent) {
		this._refreshOverview();
	};

	StrategicPillars.prototype.onShowCommentPress = function(oEvent) {
		var oControl = oEvent.getSource();
		this._oViewModel = this.getModel("viewModel");
		this.sCmtBindingPath = oControl.getBindingContext().getPath();
		var sCommentPath = this.sCmtBindingPath + "/Comments";
		let aFilter = [new Filter({
			path: "ObjectType",
			operator: FilterOperator.EQ,
			value1: "SP"
		})];
		if (!this._commentPopover) {
			this._commentPopover = Fragment.load({
				id: this.getId() + "--comment",
				name: "mis.features.strategicPillars.templates.CommentsPopover",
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
				filters: aFilter,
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

	StrategicPillars.prototype.onAddPress = function(oEvent) {
		var sPath = this.getBindingContext().getPath();
		var sCreateCommentPath = sPath + "/Comments";
		var oBindingObj = this.getBindingContext().getObject();
		var sViewId = this.getId().split("--")[0];
		var oView = sap.ui.getCore().byId(sViewId);
		this.bStrategicPillarOverview = true;
		let fnOnAfterCloseDialog = function() {
			let aRefreshCommands = [this._oTextObjectUtil.getCountCommand("CommentsStrategicPillars")];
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
			true,
			true
		);
	};

	StrategicPillars.prototype._createSpecialAllPeriod = function() {
		return {
			PeriodID: "ALL",
			PeriodName: "All"
		};
	};

	StrategicPillars.prototype.onPressHtmlExport = function(oEvent) {
		this._oViewModel = this.getModel("viewModel");

		let oContext = this.getBindingContext("strategicPillarsOverview");
		this._sOrgUnitID = oContext ? oContext.getProperty("OrgID") : undefined;

		let sPeriodID = oContext.getProperty("PeriodID");
		this._oViewModel.setProperty("/sOrgUnit", this._sOrgUnitID);
		this._oViewModel.setProperty("/sPeriodID", sPeriodID);


		let sExpands = "Breadcrumbs,SingleFavorite,AccessCount," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/StrategicObjectives," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/StrategicObjectives," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/StrategicObjectives," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/StrategicObjectives," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/RisksRiskIssues," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/RisksRiskIssues," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/RisksRiskIssues," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/RisksRiskIssues," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/RisksRiskIssues/RelatedActions," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/RisksRiskIssues/RelatedActions," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/RisksRiskIssues/RelatedActions," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/RisksRiskIssues/RelatedActions," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/RisksRiskIssues/RelatedActions/ObjLinkToAction," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Actions," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Actions," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Actions," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Actions," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Actions/PersonResponsibles," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Actions/PersonResponsibles," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Actions/PersonResponsibles," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Actions/PersonResponsibles," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Activities," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Activities," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Activities," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Activities," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Activities/RelatedFindings," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Activities/RelatedFindings," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Activities/RelatedFindings," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Activities/RelatedFindings," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Activities/RelatedFindings/ObjLinkToFinding," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Activities/RelatedFindings/ObjLinkToFinding," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Activities/RelatedFindings/ObjLinkToFinding," +
			"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Activities/RelatedFindings/ObjLinkToFinding";

		if (sPeriodID !== constants.PERIODS.FUTURE_ID) {
			sExpands += "," + "PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/PeriodIndicators," +
				"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/PeriodIndicators," +
				"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/PeriodIndicators," +
				"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/PeriodIndicators";
		} else {
			sExpands += "," + "PrincipleObjectives/StrategicPillarObject/StrategicPillarsAS/Indicators," +
				"PrincipleObjectives/StrategicPillarObject/StrategicPillarsHV/Indicators," +
				"PrincipleObjectives/StrategicPillarObject/StrategicPillarsLC/Indicators," +
				"PrincipleObjectives/StrategicPillarObject/StrategicPillarsFC/Indicators";
		}

		let mExportData = {
			date: Date.now(), // SO we can clean up if needed
			solutionID: constants.MIS_SOLUTIONS.A2A,
			periodID: sPeriodID,
			orgUnitID: this._sOrgUnitID,
			mode: constants.ROUTING_ROUTE_NAMES.STRATEGIC_PILLAR,
			selectedTab: "Overview",
			selectedSubTab: constants.ROUTING_ROUTE_NAMES.STRATEGIC_PILLAR,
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

	StrategicPillars.prototype._formatCommentsSummary = function(sComment) {
		let iMaxLength = 200;
		if (sComment && sComment.length > iMaxLength) {
			return sComment.substring(0, iMaxLength) + "…";
		}
		return sComment;
	};

	StrategicPillars.prototype.onTitlePress = function(oEvent) {
		let oLink = oEvent.getSource();
		let oComment = oLink.getBindingContext().getObject();
		var sViewId = this.getId().split("--")[0];
		var oView = sap.ui.getCore().byId(sViewId);
		var oBindingObj = this.getBindingContext().getObject();
		var sPath = this.getBindingContext().getPath();
		let fnOnAfterCloseDialog = function() {
			let aRefreshCommands = [this._oTextObjectUtil.getCountCommand("CommentsStrategicPillars")];
			this._oTextObjectUtil.executeRefreshCommands(
				this.getModel(), this._oViewModel, aRefreshCommands, sPath
			);
		}.bind(this);
		let oPromise = oView.getController().getOwnerComponent().getTextObjectDialogHelper().showComment(
			"A2A", oBindingObj.OrgID, oComment.ID, oComment.PeriodID, null, true
		);
		oPromise.then( /* onAfterCloseDialog: */ fnOnAfterCloseDialog);
	};

	StrategicPillars.prototype._createScoreCardKey = function(sOrgUnitID, sPeriodID) {
		return this.getModel().createKey("/A2ASet", {
			OrgID: sOrgUnitID,
			PeriodID: sPeriodID
		});
	};

	StrategicPillars.prototype.onCopyCommentPress = function(oEvent) {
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

	StrategicPillars.prototype.formatCopyVisibility = function(sChangeProperties) {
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

	StrategicPillars.prototype.formatLinkWidth = function(sChangeProperties) {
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


	StrategicPillars.prototype.onQuickAdd = function(oEvent) {
		const oODataModel = this.getModel("strategicPillarsOverview");
		const oContext = oEvent.getSource().getBindingContext("strategicPillarsOverview");
		const sOrgID = oContext.getProperty("OrgID");
		const sPeriodID = oContext.getProperty("PeriodID");
		let sType = oEvent.getParameter("item").data("type");


		const oDialog = new QuickAddDialog({
			selectedTab: "strategicPillars"
		});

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
							StrategicPillarsPosition: 1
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
					this._refreshLists();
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

	StrategicPillars.prototype._refreshLists = function(sType) {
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
		"PeriodIndicator": "IndicatorPeriodVariantSet",
		"Activity": "ActivitySet"
	};

	const mTemplateType2Name = {
		"StrategicObjective": "Strategic Objectives",
		"RiskRiskIssue": "Risks / Risk Issues / TRM Risks",
		"Action": "Actions",
		"Indicator": "Indicators",
		"PeriodIndicator": "Indicators",
		"Activity": "Assurance Activities"
	};

	/////////////////////////////////////// Reordering Dialog Event Handlers ///////////////////////////////////////

	StrategicPillars.prototype.openReorderDialog = function(sTemplateType, sStrategicPillarId, oEvent) {
		const oSource = oEvent.getSource();
		const oContext = oSource.getBindingContext("strategicPillarsOverview");
		const oModel = this.getModel("strategicPillarsOverview");
		const sPeriodID = oContext.getProperty("PeriodID");

		const pLoadTable = RequestUtil.loadXMLFragment("mis.features.strategicPillars.templates.reorderTable.ReorderTable",
			this);
		const pLoadTemplate = RequestUtil.loadXMLFragment(
			"mis.features.strategicPillars.templates.reorderTable." + sTemplateType + "ListItem",
			this
		);

		const pReadList = this._readReorderList(
			sTemplateType,
			sPeriodID,
			oContext.getProperty("OrgID"),
			oContext.getProperty("MISSolution"),
			sStrategicPillarId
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
				sorter: [new Sorter("StrategicPillarsPosition", false), new Sorter("Subject", false)],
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

			const sTitle = mTemplateType2Name[sTemplateType] + " for " + this._getoReorderTableTitle(sStrategicPillarId);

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
						StrategicPillarsPosition: mItem.StrategicPillarsPosition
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

	StrategicPillars.prototype._refreshOverview = function(oEvent) {
		this._loadMainTemplate().then(function() {
			this._oPrincipalObjectivesList.getBinding("items").refresh(true);
			this._refreshLists();

			this.setRefreshable(false);
		}.bind(this));

	};

	StrategicPillars.prototype._refreshReorderButtonState = function(oEvent) {
		const oModel = this.getModel("display");
		const bShowReorder = oModel.getProperty("/bShowReorderButtons");

		if (bShowReorder) {
			// If reordering Buttons are currently shown, the dialog might have removed everything from
			// the list an thus a refresh/reevaluation of the expression bindings must be forced
			oModel.setProperty("/bShowReorderButtons", false);
			setTimeout(oModel.setProperty.bind(oModel, "/bShowReorderButtons", true), 0);
		}
	};

	StrategicPillars.prototype.onReorderDialogOverviewToggled = function(oEvent) {
		const oSource = oEvent.getSource();
		const oModel = oSource.getModel("positions");
		const oTable = oSource.getParent().getParent().getParent();

		// First set item position
		const iOverviewPosition = oEvent.getParameter("state") ? 2 : 9999;
		oModel.setProperty("StrategicPillarsPosition", iOverviewPosition, oSource.getBindingContext("positions"));

		// Then reorder everything
		this._reorderDialogTableItems(oTable);
	};

	StrategicPillars.prototype.onReorderDialogDragDrop = function(oEvent) {
		const oTable = oEvent.getSource();
		this._reorderDialogTableItems(oTable);
	};

	StrategicPillars.prototype.onReorderDialogItemMove = function(bUp, oEvent) {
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

	StrategicPillars.prototype._reorderDialogTableItems = function(oTable) {
		clearTimeout(this._reorderTimeout);
		this._reorderTimeout = setTimeout(function() {
			const oModel = oTable.getModel("positions");

			let iPosition = 1;
			const aItems = oTable.getItems();
			aItems.forEach(function(oItem, iCount) {
				const oContext = oItem.getBindingContext("positions");
				if (oContext.getProperty("StrategicPillarsPosition") !== 9999) {
					oModel.setProperty(
						"StrategicPillarsPosition",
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


	StrategicPillars.prototype._readReorderList = function(sTemplateType, sPeriodID, sOrgID, sMISSolutionID, sStrategicPillarID) {
		const oModel = this.getModel("strategicPillarsOverview");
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
					path: "StrategicPillarID",
					operator: FilterOperator.EQ,
					value1: sStrategicPillarID
				}),
				new Filter({
					path: "StrategicPillarsPosition",
					operator: FilterOperator.LT,
					value1: 9998
				})
			];

			const sListReadPath = "/" + mTemplateType2EntitySet[sTemplateType];

			oModel.read(sListReadPath, {
				filters: aReadFilters,
				sorters: [new Sorter("StrategicPillarsPosition"), new Sorter("Subject", false)],
				success: function(mData) {
					fnResolve(mData.results);
				},
				error: fnReject
			});
		});
	};

	StrategicPillars.prototype._getoReorderTableTitle = function(sStrategicPillarID) {
		let sStrategicPillar = '';
		let oi18nModelResourceBundle = this.getModel("i18n").getResourceBundle();
		switch (sStrategicPillarID) {
			case "1":
				sStrategicPillar = oi18nModelResourceBundle.getText("generalStrategicPillar1AlwaysSafe");
				break;
			case "2":
				sStrategicPillar = oi18nModelResourceBundle.getText("generalStrategicPillar2HighValue");
				break;
			case "3":
				sStrategicPillar = oi18nModelResourceBundle.getText("generalStrategicPillar3LowCarbon");
				break;
			default:
				sStrategicPillar = oi18nModelResourceBundle.getText("generalStrategicPillar4Core");
				break;
		}
		return sStrategicPillar;
	};


	///////////////////////////////////////// Reordering Dialog Formatters /////////////////////////////////////////

	StrategicPillars.prototype._formatterShowOrHideIcon = function(sODataType, iOverviewPosition) {
		let iMaxItems = 9997;

		const sType = sODataType.substring(sODataType.lastIndexOf(".") + 1);

		if (mType2MaxDisplayProperty[sType]) {
			iMaxItems = this.getProperty(mType2MaxDisplayProperty[sType]);
		}

		return iOverviewPosition > iMaxItems + 1 ? "hide" : "show";
	};

	StrategicPillars.prototype._formatterShowOrHideColor = function(sODataType, iOverviewPosition) {
		let iMaxItems = 10;

		const sType = sODataType.substring(sODataType.lastIndexOf(".") + 1);

		if (mType2MaxDisplayProperty[sType]) {
			iMaxItems = this.getProperty(mType2MaxDisplayProperty[sType]);
		}

		return iOverviewPosition > iMaxItems + 1 ? "#FF033D" : "black";
	};


	StrategicPillars.prototype._formatterShowOrHideTooltip = function(sODataType, iOverviewPosition) {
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

	StrategicPillars.prototype._formatterFirstFilled = function() {
		for (let i = 0; i < arguments.length; ++i) {
			if (arguments[i]) {
				return arguments[i];
			}
		}
		return "";
	};

	StrategicPillars.prototype._formatterShowReorderButton = function(bShow, aList1, aList2) {
		return !!bShow && (
			(aList1 && aList1.length > 0) ||
			(aList2 && aList2.length > 0)
		);
	};

	StrategicPillars.prototype._formatterMultiplePeople = function(aPerson) {
		return this._formatter.multiplePeople(this.getModel(), aPerson);
	};


	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	StrategicPillars.prototype._loadMainTemplate = function() {
		if (!this._pMainTemplateLoaded) {
			this._pMainTemplateLoaded = RequestUtil.loadXMLFragment(
				"mis.features.strategicPillars.templates.Main", this, this.getId() + "--main"
			).then(function(oTemplate) {
				this.setAggregation("_mainTemplate", oTemplate);

				this._collectTemplates();
			}.bind(this));
		}
		return this._pMainTemplateLoaded;
	};


	StrategicPillars.prototype._whenModelReady = function() {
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


	StrategicPillars.prototype._whenActive = function() {
		if (this.getActive()) {
			return Promise.resolve();
		} else {
			return new Promise(function(fnResolve, fnReject) {
				this._fnActivated = fnResolve;
			}.bind(this));
		}
	};

	StrategicPillars.prototype.isInFuture = function() {
		let sPeriodID = this.getPeriodID();
		if (!sPeriodID) {
			let oContext = this.getBindingContext(this.getModelName());
			sPeriodID = oContext ? oContext.getProperty("PeriodID") : null;
		}
		return sPeriodID === constants.PERIODS.FUTURE_ID;
	};

	StrategicPillars.prototype._collectTemplates = function() {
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

		this._oStrategicPillarsList = oCore.byId(sIdPrefix + "strategicPillarsList");
		if (!this._oStrategicPillarsListTemplate) {
			this._oStrategicPillarsListTemplate = this._oStrategicPillarsList.getItems()[0];
			this._oStrategicPillarsList.removeItem(this._oStrategicPillarsListTemplate);
		}

		// Strategic Pillars - Always Safe Lists for different Object
		this._oStrategicPillarsASSOList = oCore.byId(sIdPrefix + "strategicPillarsASSOList");
		if (!this._oStrategicPillarsASSOListTemplate) {
			this._oStrategicPillarsASSOListTemplate = this._oStrategicPillarsASSOList.getItems()[0];
			this._oStrategicPillarsASSOList.removeItem(this._oStrategicPillarsASSOListTemplate);
		}

		this._oStrategicPillarsASRiskList = oCore.byId(sIdPrefix + "strategicPillarsASRiskList");
		if (!this._oStrategicPillarsASRiskListTemplate) {
			this._oStrategicPillarsASRiskListTemplate = this._oStrategicPillarsASRiskList.getItems()[0];
			this._oStrategicPillarsASRiskList.removeItem(this._oStrategicPillarsASRiskListTemplate);
		}

		this._oStrategicPillarsASActionList = oCore.byId(sIdPrefix + "strategicPillarsASActionsList");
		if (!this._oStrategicPillarsASActionListTemplate) {
			this._oStrategicPillarsASActionListTemplate = this._oStrategicPillarsASActionList.getItems()[0];
			this._oStrategicPillarsASActionList.removeItem(this._oStrategicPillarsASActionListTemplate);
		}

		this._oStrategicPillarsASActivitiesList = oCore.byId(sIdPrefix + "strategicPillarsASAssuranceList");
		if (!this._oStrategicPillarsASActivitiesListTemplate) {
			this._oStrategicPillarsASActivitiesListTemplate = this._oStrategicPillarsASActivitiesList.getItems()[0];
			this._oStrategicPillarsASActivitiesList.removeItem(this._oStrategicPillarsASActivitiesListTemplate);
		}

		this._oStrategicPillarsASIndicatorsList = oCore.byId(sIdPrefix + "strategicPillarsASIndicatorsList");
		if (!this._oStrategicPillarsASIndicatorsListTemplate) {
			this._oStrategicPillarsASIndicatorsListTemplate = this._oStrategicPillarsASIndicatorsList.getItems()[0];
			this._oStrategicPillarsASIndicatorsList.removeItem(this._oStrategicPillarsASIndicatorsListTemplate);
		}

		// Strategic Pillars - High Value Lists for different Object
		this._oStrategicPillarsHVSOList = oCore.byId(sIdPrefix + "strategicPillarsHVSOList");
		if (!this._oStrategicPillarsHVSOListTemplate) {
			this._oStrategicPillarsHVSOListTemplate = this._oStrategicPillarsHVSOList.getItems()[0];
			this._oStrategicPillarsHVSOList.removeItem(this._oStrategicPillarsHVSOListTemplate);
		}

		this._oStrategicPillarsHVRiskList = oCore.byId(sIdPrefix + "strategicPillarsHVRiskList");
		if (!this._oStrategicPillarsHVRiskListTemplate) {
			this._oStrategicPillarsHVRiskListTemplate = this._oStrategicPillarsHVRiskList.getItems()[0];
			this._oStrategicPillarsHVRiskList.removeItem(this._oStrategicPillarsHVRiskListTemplate);
		}

		this._oStrategicPillarsHVActionList = oCore.byId(sIdPrefix + "strategicPillarsHVActionsList");
		if (!this._oStrategicPillarsHVActionListTemplate) {
			this._oStrategicPillarsHVActionListTemplate = this._oStrategicPillarsHVActionList.getItems()[0];
			this._oStrategicPillarsHVActionList.removeItem(this._oStrategicPillarsHVActionListTemplate);
		}

		this._oStrategicPillarsHVActivitiesList = oCore.byId(sIdPrefix + "strategicPillarsHVAssuranceList");
		if (!this._oStrategicPillarsHVActivitiesListTemplate) {
			this._oStrategicPillarsHVActivitiesListTemplate = this._oStrategicPillarsHVActivitiesList.getItems()[0];
			this._oStrategicPillarsHVActivitiesList.removeItem(this._oStrategicPillarsHVActivitiesListTemplate);
		}

		this._oStrategicPillarsHVIndicatorsList = oCore.byId(sIdPrefix + "strategicPillarsHVIndicatorsList");
		if (!this._oStrategicPillarsHVIndicatorsListTemplate) {
			this._oStrategicPillarsHVIndicatorsListTemplate = this._oStrategicPillarsHVIndicatorsList.getItems()[0];
			this._oStrategicPillarsHVIndicatorsList.removeItem(this._oStrategicPillarsHVIndicatorsListTemplate);
		}

		// Strategic Pillars - Low Carbon Lists for different Object
		this._oStrategicPillarsLCSOList = oCore.byId(sIdPrefix + "strategicPillarsLCSOList");
		if (!this._oStrategicPillarsLCSOListTemplate) {
			this._oStrategicPillarsLCSOListTemplate = this._oStrategicPillarsLCSOList.getItems()[0];
			this._oStrategicPillarsLCSOList.removeItem(this._oStrategicPillarsLCSOListTemplate);
		}

		this._oStrategicPillarsLCRiskList = oCore.byId(sIdPrefix + "strategicPillarsLCRiskList");
		if (!this._oStrategicPillarsLCRiskListTemplate) {
			this._oStrategicPillarsLCRiskListTemplate = this._oStrategicPillarsLCRiskList.getItems()[0];
			this._oStrategicPillarsLCRiskList.removeItem(this._oStrategicPillarsLCRiskListTemplate);
		}

		this._oStrategicPillarsLCActionList = oCore.byId(sIdPrefix + "strategicPillarsLCActionsList");
		if (!this._oStrategicPillarsLCActionListTemplate) {
			this._oStrategicPillarsLCActionListTemplate = this._oStrategicPillarsLCActionList.getItems()[0];
			this._oStrategicPillarsLCActionList.removeItem(this._oStrategicPillarsLCActionListTemplate);
		}

		this._oStrategicPillarsLCActivitiesList = oCore.byId(sIdPrefix + "strategicPillarsLCAssuranceList");
		if (!this._oStrategicPillarsLCActivitiesListTemplate) {
			this._oStrategicPillarsLCActivitiesListTemplate = this._oStrategicPillarsLCActivitiesList.getItems()[0];
			this._oStrategicPillarsLCActivitiesList.removeItem(this._oStrategicPillarsLCActivitiesListTemplate);
		}

		this._oStrategicPillarsLCIndicatorsList = oCore.byId(sIdPrefix + "strategicPillarsLCIndicatorsList");
		if (!this._oStrategicPillarsLCIndicatorsListTemplate) {
			this._oStrategicPillarsLCIndicatorsListTemplate = this._oStrategicPillarsLCIndicatorsList.getItems()[0];
			this._oStrategicPillarsLCIndicatorsList.removeItem(this._oStrategicPillarsLCIndicatorsListTemplate);
		}

		// Strategic Pillars - Fundamental Core Lists for different Object
		this._oStrategicPillarsFCSOList = oCore.byId(sIdPrefix + "strategicPillarsFCSOList");
		if (!this._oStrategicPillarsFCSOListTemplate) {
			this._oStrategicPillarsFCSOListTemplate = this._oStrategicPillarsFCSOList.getItems()[0];
			this._oStrategicPillarsFCSOList.removeItem(this._oStrategicPillarsFCSOListTemplate);
		}

		this._oStrategicPillarsFCRiskList = oCore.byId(sIdPrefix + "strategicPillarsFCRiskList");
		if (!this._oStrategicPillarsFCRiskListTemplate) {
			this._oStrategicPillarsFCRiskListTemplate = this._oStrategicPillarsFCRiskList.getItems()[0];
			this._oStrategicPillarsFCRiskList.removeItem(this._oStrategicPillarsFCRiskListTemplate);
		}

		this._oStrategicPillarsFCActionList = oCore.byId(sIdPrefix + "strategicPillarsFCActionsList");
		if (!this._oStrategicPillarsFCActionListTemplate) {
			this._oStrategicPillarsFCActionListTemplate = this._oStrategicPillarsFCActionList.getItems()[0];
			this._oStrategicPillarsFCActionList.removeItem(this._oStrategicPillarsFCActionListTemplate);
		}

		this._oStrategicPillarsFCActivitiesList = oCore.byId(sIdPrefix + "strategicPillarsFCAssuranceList");
		if (!this._oStrategicPillarsFCActivitiesListTemplate) {
			this._oStrategicPillarsFCActivitiesListTemplate = this._oStrategicPillarsFCActivitiesList.getItems()[0];
			this._oStrategicPillarsFCActivitiesList.removeItem(this._oStrategicPillarsFCActivitiesListTemplate);
		}

		this._oStrategicPillarsFCIndicatorsList = oCore.byId(sIdPrefix + "strategicPillarsFCIndicatorsList");
		if (!this._oStrategicPillarsFCIndicatorsListTemplate) {
			this._oStrategicPillarsFCIndicatorsListTemplate = this._oStrategicPillarsFCIndicatorsList.getItems()[0];
			this._oStrategicPillarsFCIndicatorsList.removeItem(this._oStrategicPillarsFCIndicatorsListTemplate);
		}
	};

	StrategicPillars.prototype._bindLists = function() {
		clearTimeout(this._bindListsTimeout);
		this._bindListsTimeout = setTimeout(this._bindListsNow.bind(this));
	};

	StrategicPillars.prototype._bindListsNow = function() {
		this._oPrincipalObjectivesList.bindAggregation("items", {
			path: "strategicPillarsOverview>PrincipleObjectives",
			template: this._oPrincipalObjectivesListTemplate,
			templateShareable: true
		});

		this._oStrategicPillarsList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarObject",
			template: this._oStrategicPillarsListTemplate,
			templateShareable: true
		});

		//Strategic Pillar - Always Safe lists binding for different objects
		this._oStrategicPillarsASSOList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsAS/StrategicObjectives",
			//factory: this._changePath(),
			//path: this._getStrategicPillarListPath(this._oStrategicPillarsASList, "AS"),
			template: this._oStrategicPillarsASSOListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxStrategicObjectives")
		});

		this._oStrategicPillarsASActionList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsAS/Actions",
			template: this._oStrategicPillarsASActionListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxActions")
		});

		this._oStrategicPillarsASRiskList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsAS/RisksRiskIssues",
			template: this._oStrategicPillarsASRiskListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxRiskRiskIssues"),
			parameters: {
				expand: "RelatedActions,RelatedActions/ObjLinkToAction"
			}
		});

		this._oStrategicPillarsASActivitiesList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsAS/Activities",
			template: this._oStrategicPillarsASActivitiesListTemplate,
			templateShareable: true
		});

		this._oStrategicPillarsASIndicatorsList.bindAggregation("items", {
			path: this.isInFuture() ? "strategicPillarsOverview>StrategicPillarsAS/Indicators" : "strategicPillarsOverview>StrategicPillarsAS/PeriodIndicators",
			template: this._oStrategicPillarsASIndicatorsListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxIndicators")
		});

		//Strategic Pillar - High Value lists binding for different objects
		this._oStrategicPillarsHVSOList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsHV/StrategicObjectives",
			template: this._oStrategicPillarsHVSOListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxStrategicObjectives")
		});

		this._oStrategicPillarsHVActionList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsHV/Actions",
			template: this._oStrategicPillarsHVActionListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxActions")
		});

		this._oStrategicPillarsHVRiskList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsHV/RisksRiskIssues",
			template: this._oStrategicPillarsHVRiskListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxRiskRiskIssues"),
			parameters: {
				expand: "RelatedActions,RelatedActions/ObjLinkToAction"
			}
		});

		this._oStrategicPillarsHVActivitiesList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsHV/Activities",
			template: this._oStrategicPillarsHVActivitiesListTemplate,
			templateShareable: true
		});

		this._oStrategicPillarsHVIndicatorsList.bindAggregation("items", {
			path: this.isInFuture() ? "strategicPillarsOverview>StrategicPillarsHV/Indicators" : "strategicPillarsOverview>StrategicPillarsHV/PeriodIndicators",
			template: this._oStrategicPillarsHVIndicatorsListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxIndicators")
		});

		//Strategic Pillar - Low Carbon lists binding for different objects
		this._oStrategicPillarsLCSOList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsLC/StrategicObjectives",
			template: this._oStrategicPillarsLCSOListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxStrategicObjectives")
		});

		this._oStrategicPillarsLCActionList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsLC/Actions",
			template: this._oStrategicPillarsLCActionListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxActions")
		});

		this._oStrategicPillarsLCRiskList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsLC/RisksRiskIssues",
			template: this._oStrategicPillarsLCRiskListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxRiskRiskIssues"),
			parameters: {
				expand: "RelatedActions,RelatedActions/ObjLinkToAction"
			}
		});

		this._oStrategicPillarsLCActivitiesList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsLC/Activities",
			template: this._oStrategicPillarsLCActivitiesListTemplate,
			templateShareable: true
		});

		this._oStrategicPillarsLCIndicatorsList.bindAggregation("items", {
			path: this.isInFuture() ? "strategicPillarsOverview>StrategicPillarsLC/Indicators" : "strategicPillarsOverview>StrategicPillarsLC/PeriodIndicators",
			template: this._oStrategicPillarsLCIndicatorsListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxIndicators")
		});

		//Strategic Pillar - Fundamental core lists binding for different objects
		this._oStrategicPillarsFCSOList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsFC/StrategicObjectives",
			template: this._oStrategicPillarsFCSOListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxStrategicObjectives")
		});

		this._oStrategicPillarsFCActionList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsFC/Actions",
			template: this._oStrategicPillarsFCActionListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxActions")
		});

		this._oStrategicPillarsFCRiskList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsFC/RisksRiskIssues",
			template: this._oStrategicPillarsFCRiskListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxRiskRiskIssues"),
			parameters: {
				expand: "RelatedActions,RelatedActions/ObjLinkToAction"
			}
		});

		this._oStrategicPillarsFCActivitiesList.bindAggregation("items", {
			path: "strategicPillarsOverview>StrategicPillarsFC/Activities",
			template: this._oStrategicPillarsFCActivitiesListTemplate,
			templateShareable: true
		});

		this._oStrategicPillarsFCIndicatorsList.bindAggregation("items", {
			path: this.isInFuture() ? "strategicPillarsOverview>StrategicPillarsFC/Indicators" : "strategicPillarsOverview>StrategicPillarsFC/PeriodIndicators",
			template: this._oStrategicPillarsFCIndicatorsListTemplate,
			templateShareable: true,
			length: this.getModel("overviewSettings").getProperty("/solutions/A2A/maxIndicators")
		});

		let sModelName = this.getModelName();
		let oModel = this.getModel(sModelName);
		let oContext = this.getBindingContext(sModelName);
		this.setBindingContext(oContext, "strategicPillarsOverview");
		this.setModel(oModel, "strategicPillarsOverview");
		this.setBindingContext(oContext, "overviewRoot"); // Same model, root bindingContext for child elements
		this.setModel(oModel, "overviewRoot"); // Same model, root bindingContext for child elements
	};

	////////////////////////////////////////////////// Formatters //////////////////////////////////////////////////


	StrategicPillars.prototype._formatterRiskTrendIDToIcon = function(sTrendID) {
		if (!sTrendID) {
			return null;
		}
		return this._formatter.riskTrendIDToIcon(sTrendID);
	};

	StrategicPillars.prototype._formatRiskTrendIDToIconColor = function(sTrendID) {
		if (!sTrendID) {
			return null;
		}
		return this._formatter.riskTrendIDToIconColor(sTrendID);
	};

	StrategicPillars.prototype._formatterUrlForStrategicObjective = function(sID, sPeriodID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForStrategicObjective(sID, constants.MIS_SOLUTIONS.A2A, sPeriodID) : "";
	};

	StrategicPillars.prototype._formatterUrlForRiskRiskIssue = function(sID, sType) {
		if (sType === constants.TEXT_OBJECT_TYPES.RISK) {
			return this._formatterUrlForRisk(sID);
		} else if (sType === constants.TEXT_OBJECT_TYPES.RISKISSUE) {
			return this._formatterUrlForRiskIssue(sID);
		} else if (sType === constants.TEXT_OBJECT_TYPES.TRMRISK) {
			return this._formatterUrlForRiskTrm(sID);
		}
		return "";
	};

	StrategicPillars.prototype._formatterUrlForAction = function(sID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForAction(sID) : "";
	};

	StrategicPillars.prototype._formatterUrlForRisk = function(sID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForRisk(sID) : "";
	};

	StrategicPillars.prototype._formatterUrlForRiskIssue = function(sID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForRiskIssue(sID) : "";
	};

	StrategicPillars.prototype._formatterUrlForRiskTrm = function(sID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForRiskTrm(sID) : "";
	};

	StrategicPillars.prototype._formatterPIVOutComeTrendVisible = function(mObject) {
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

	StrategicPillars.prototype._formatterSharedTextObjectIndicator = function(sOrgUnitID, sOrgName, sSharedOrgID) {
		//INFO sharedOrgID is only used so that we have one element in the binding that always changes
		let oContext = this.getBindingContext("strategicPillarsOverview");
		this._sOrgUnitID = oContext ? oContext.getProperty("OrgID") : undefined;
		return formatter.sharedText(this._sOrgUnitID, sOrgUnitID, sOrgName);
	};

	StrategicPillars.prototype._formatterIndicatorCalloutChartVisible = function() {
		let iSum = 0;
		for (let i = 0; i < arguments.length; i++) {
			iSum += arguments[i] ? 1 : 0;
		}
		return iSum > 1;
	};

	StrategicPillars.prototype._formatterUrlForIndicator = function(sID) {
		let oRouter = this.getRouter();

		if (!oRouter) {
			return "";
		} else if (this.isInFuture()) {
			return oRouter.urlForIndicatorDetail(sID);
		} else {
			return oRouter.urlForPeriodIndicatorDetail(sID);
		}
	};

	StrategicPillars.prototype._formatterUrlForIndicatorLastPublishedPeriod = function(sID, sPeriodID) {
		let oRouter = this.getRouter();

		if (!oRouter) {
			return "";
		} else {
			return oRouter.urlForLastPublishedPeriodIndicatorDetail(sID, sPeriodID);
		}
	};

	StrategicPillars.prototype._formatterIcon = function(sIcon) {
		return sIcon || null;
	};

	StrategicPillars.prototype._formatterAdminButtonVisibility = function(oChangeProperties) {
		return oChangeProperties && (
			!!oChangeProperties.AuthEditStratObj ||
			!!oChangeProperties.AuthEditRisks ||
			!!oChangeProperties.AuthEditTrmRisks ||
			!!oChangeProperties.AuthEditRiskIssues ||
			!!oChangeProperties.AuthEditIndicators ||
			!!oChangeProperties.AuthEditActions);
	};

	StrategicPillars.prototype._formatterUrlForAssuranceActivities = function(sID, sPeriodID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForActivity(sID) : "";
	};

	StrategicPillars.prototype._formatterUrlForFinding = function(sID) {
		let oRouter = this.getRouter();
		return oRouter ? oRouter.urlForFinding(sID) : "";
	};

	StrategicPillars.prototype._headerTextOverviewFormat = function(sPrincipalObj, sAmbitionstmt) {
		return sPrincipalObj + ":   " + sAmbitionstmt;
	};

	return StrategicPillars;

});