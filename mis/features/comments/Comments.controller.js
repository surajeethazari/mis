sap.ui.define([
	"mis/common/controller/PopoverController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Sorter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/PlacementType",
	"mis/common/models/TextObjectUtil",
	"mis/common/constants/constants"
], function(PopoverController, JSONModel, Sorter, Filter, FilterOperator, PlacementType, TextObjectUtil, constants) {
	"use strict";

	/*
		Controller for the Comments.
		Can be used on different text objects because there is no dependency here to a specific
		text object.
		The binding path is given to the controller via the loadComments method.
	 */
	let Comments = PopoverController.extend("mis.features.comments.Comments", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Members
		// /////////////////////////////////////////////////////////////////////////////

		_oViewModel: null,

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		onInit: function() {
			PopoverController.prototype.onInit.apply(this, arguments);
			this._oViewModel = new JSONModel({
				bEditAllowed: true,
				bFilterable: false,
				aPeriods: [],
				bShowCopy: true
			});
			this.setModel(this._oViewModel, "viewModel");
			this._oTextObjectUtil = new TextObjectUtil();
		},

		onExit: function() {
			if (PopoverController.prototype.onExit) {
				PopoverController.prototype.onExit.apply(this, arguments);
			}
		},

		getPopoverPlacement: function() {
			return PlacementType.Left;
		},

		loadComments: function(sPath, sMISSolutionID) {
			let oPeriodsModel = this.getModel("periodsModel");
			let aPeriods = oPeriodsModel.getProperty("/aPeriods" + sMISSolutionID).slice(0); //Copy current periods
			aPeriods.unshift(this._createSpecialAllPeriod());

			this._oViewModel.setProperty("/aPeriods", aPeriods);
			let oContext = this.getView().getBindingContext();
			this._bindCommentsList(sPath);
			this._oViewModel.setProperty("/bEditAllowed", this.getEditAllowed());
			let bAuthComment = oContext.getProperty("ChangeProperties/AuthCommentEdit");
			this._oViewModel.setProperty("/bAuthComment", bAuthComment);
		},

		_createSpecialAllPeriod: function() {
			return {
				PeriodID: Comments.PERIODS_ALL_ID,
				PeriodName: "All"
			};
		},

		_bindCommentsList: function(sPath) {
			let oCommentsList = this.byId("commentsList");
			oCommentsList.unbindAggregation("items");
			let oTemplate = sap.ui.xmlfragment("mis.features.comments.CommentListItem", this);
			let oSorter = new Sorter("ChangedAt", true);
			oCommentsList.bindAggregation("items", {
				path: sPath,
				sorter: oSorter,
				template: oTemplate
			});
			oCommentsList.getBinding("items").refresh();
		},

		onCommentFilterChange: function(oEvent) {
			let oList = this.byId("commentsList");
			let oParams = oEvent.getParameters();
			let oSelectedItem = oParams.selectedItem;
			let oSelectedPeriod = oSelectedItem.getBindingContext("viewModel").getObject();

			let aFilter = [];
			if (oSelectedPeriod.PeriodID !== Comments.PERIODS_ALL_ID) {
				aFilter.push(new Filter("PeriodID", FilterOperator.EQ, oSelectedPeriod.PeriodID));
			}
			oList.getBinding("items").filter(aFilter);
		},

		onAddPress: function(oEvent) {
			this.fireEvent("addComment");
		},

		onTitlePress: function(oEvent) {
			oEvent.preventDefault();
			let oLink = oEvent.getSource();
			let oComment = oLink.getBindingContext().getObject();
			this.fireEvent("commentSelected", {
				oComment: oComment
			});
		},

		_formatCommentsSummary: function(sComment) {
			let iMaxLength = 200;
			if (sComment && sComment.length > iMaxLength) {
				return sComment.substring(0, iMaxLength) + "…";
			}
			return sComment;
		},

		onCopyCommentPress: function(oEvent) {
			var oBtn = oEvent.getSource();
			var sIcon = oBtn.getIcon();
			var sPath = this.getView().getBindingContext().getPath();
			const solutionKeywords = {
				"A2ASet": constants.MIS_SOLUTIONS.A2A,
				"PRSet": constants.MIS_SOLUTIONS.PR,
				"WRSet": constants.MIS_SOLUTIONS.WR
			};
			if (sIcon !== "") {
				oBtn.setIcon("");
				oBtn.setText("Copy To Next Period");
				oBtn.attachBrowserEvent('blur', function(e) {
					var oBtn = sap.ui.getCore().byId(e.currentTarget.id);
					oBtn.setIcon("sap-icon://copy");
					oBtn.setText("");
				}.bind(this));
			} else {
				this._oTextObjectUtil.onCopyComment(oBtn.getBindingContext(), sPath, this.getView(), solutionKeywords[sPath.split("(")[0]]);
			}
		},

		formatCopyVisibility: function(sChangeProperties) {
			var bCanEditScoreCard = sChangeProperties.CanEditScoreCard;
			var sBindingPath = this.byId("commentsList").getBindingContext().getPath();
			var sCurrentPeriod = this.getModel().getProperty(sBindingPath + "/PeriodID");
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
		},

		formatLinkWidth: function(sChangeProperties) {
			var bCanEditScoreCard = sChangeProperties.CanEditScoreCard;
			var sBindingPath = this.byId("commentsList").getBindingContext().getPath();
			var sCurrentPeriod = this.getModel().getProperty(sBindingPath + "/PeriodID");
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
		}

	});

	Comments.createController = function(sDensityStyleClass, oCallerView, fnOnAfterCountChange, fnAfterPopoverClose) {
		let oController = PopoverController.createController(
			"mis.features.comments.Comments",
			sDensityStyleClass,
			oCallerView,
			fnOnAfterCountChange,
			fnAfterPopoverClose);

		return oController;
	};

	Comments.PERIODS_ALL_ID = "ALL";

	return Comments;

});