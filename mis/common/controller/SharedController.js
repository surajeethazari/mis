// Use only when you have generic functions to run from different controller
// Make use of section where you want to have generic codes, before adding to this controller


sap.ui.define([
	"mis/common/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"mis/common/constants/constants",
	"sap/ui/core/IconPool",
	"mis/common/valuehelps/ValueHelps"
], function(BaseController, JSONModel, ModelFilter, ModelFilterOperator, constants, IconPool, ValueHelps) {
	"use strict";

	return BaseController.extend("mis.common.controller.SharedController", {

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
			// do not add any coding here. Just needed in case the extending controller
			// calls onInit() of the super class. Gets overwritten by the extending controller.
		},


		// /////////////////////////////////////////////////////////////////////////////
		// /// Section for My Area Dashboard & A2A Home Tab which are using set of common functions
		// /////////////////////////////////////////////////////////////////////////////

		loadRolesTileData: function() {
			var oTile = this.getView().byId("rolesTile");
			var oModel = this.getModel();
			var sUserID = this._getCurrentUserID();
			oModel.read("/UserRoleSet", {
				filters: [new ModelFilter("UserID", ModelFilterOperator.EQ, sUserID)],
				success: function(oData) {
					oTile.setVisible(true);
					oTile.setModel(new JSONModel(oData.results), "RolesData");
				},
				error: function(oError) {

				}
			});
		},

		loadLinksTile: function() {
			var oView = this.getView();
			var oTile = this.getView().byId("bookmarksTile");
			var oTable = this.getView().byId("idBookmarkTileTable");
			var oModel = this.getModel();
			if (!this.oBookmarkTblTemplate) {
				this.bTempLoaded = true;
				this.oBookmarkTblTemplate = sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyBookmarkColumnListItem", this);
			}
			var that = this;
			oTile.setBusy(true);
			oModel.read("/MyLinkSet", {
				success: function(oData) {
					if (oData.results.length === 0) {
						that._oViewModel.setProperty("/bAddNewBookmarkTextObjectButton", true);
						that._oViewModel.setProperty("/sMyBookmarkListTableActionIcon", 'sap-icon://edit');
						that._oViewModel.setProperty("/bShowDeleteIndOnBookmarkList", false);
					}
					oTile.setModel(new JSONModel(oData.results));
					oTile.setBusy(false);
					if (that.bTempLoaded && that.oBookmarkTblTemplate) {
						oTable.bindAggregation("items", {
							path: "/",
							template: that.oBookmarkTblTemplate
						});
						oTile.setVisible(true);
						that.bTempLoaded = false;
					}
				},
				error: function(oErr) {
					oTile.setBusy(false);
				}
			});
		},

		loadFavoritesTile: function() {
			var oView = this.getView();
			var oTile = this.getView().byId("favoriteTile");
			let oVModel = this._oViewModel;
			var oTable = this.getView().byId("idFavoriteTileTable");
			var oModel = this.getModel();
			if (!this.oFavTblTemplate) {
				this.bFavTempLoaded = true;
				this.oFavTblTemplate = sap.ui.xmlfragment("mis.features.dashboards.Dependencies.MyFavoriteColumnListItem", this);
			}
			var that = this;

			let aFilters = [];
			let oMISSolutionFilter = new ModelFilter({
				filters: [
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.PR),
					new ModelFilter("MISSolutionID", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.WR)
				],
				and: false
			});
			aFilters.push(oMISSolutionFilter);

			let oPeriodFilter = new ModelFilter("PeriodID", ModelFilterOperator.EQ, constants.PERIODS.CURRENT_ID);
			aFilters.push(oPeriodFilter);

			oTile.setBusy(true);
			oModel.read("/FavoriteSet", {
				filters: aFilters,
				success: function(oData) {
					oTile.setModel(new JSONModel(oData.results));
					oVModel.setProperty("/FavoriteOrg", oData.results);
					oTile.setBusy(false);
					if (that.bFavTempLoaded && that.oFavTblTemplate) {
						oTable.bindAggregation("items", {
							path: "/",
							template: that.oFavTblTemplate
						});
						oTile.setVisible(true);
						that.bFavTempLoaded = false;
					}
				},
				error: function(oErr) {
					oTile.setBusy(false);
				}
			});
		},

		loadMyFocusTileData: function() {
			let aFilters = [];
			let oMISSolutionFilter = new ModelFilter({
				filters: [
					new ModelFilter("MISSolutionId", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.A2A),
					new ModelFilter("MISSolutionId", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.PR),
					new ModelFilter("MISSolutionId", ModelFilterOperator.EQ, constants.MIS_SOLUTIONS.WR)
				],
				and: false
			});
			aFilters.push(oMISSolutionFilter);
			aFilters.push(new sap.ui.model.Filter("ObjTyp", sap.ui.model.FilterOperator.EQ, this._oViewModel.getProperty('/sSelectedTextObject')));
			let aSorter = [
				new sap.ui.model.Sorter("MISSolutionId", false),
				new sap.ui.model.Sorter("Orgname", false),
				new sap.ui.model.Sorter("Subject", false)
			];
			this.byId("idMyFocusTileTable").getBinding("items").filter(aFilters).sort(aSorter);
			this._getVisibilityOfEditButton(aFilters);

		},

		onPressAddNewFocusObjects: function() {
			let sExpands, sPath, selectableSolutionIDs = [constants.MIS_SOLUTIONS.A2A],
				sPeriodID = constants.PERIODS.CURRENT_ID;
			this.object_type = this._oViewModel.getProperty("/sSelectedTextObject");
			switch (this._oViewModel.getProperty("/sSelectedTextObject")) {
				case constants.TEXT_OBJECT_TYPES.RISK:
					selectableSolutionIDs = [constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR];
					break;
				case constants.TEXT_OBJECT_TYPES.RISKISSUE:
					break;
				case constants.TEXT_OBJECT_TYPES.TRMRISK:
					break;
				case constants.TEXT_OBJECT_TYPES.ACTION:
					selectableSolutionIDs = [constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR];
					break;
				case constants.TEXT_OBJECT_TYPES.INDICATOR:
					selectableSolutionIDs = [constants.MIS_SOLUTIONS.A2A, constants.MIS_SOLUTIONS.PR, constants.MIS_SOLUTIONS.WR];
					sPeriodID = constants.PERIODS.FUTURE_ID;
					break;
				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					break;
				case constants.TEXT_OBJECT_TYPES.FINDING:
					break;
			}
			let favArray = [];
			this.byId("idMyFocusTileTable").getItems().forEach(function(item) {
				favArray.push(item.getBindingContext().getObject().ObjId);
			});
			this._getValueHelps().createTextObject(
				this.getView(),
				constants.MIS_SOLUTIONS.A2A,
				undefined,
				sPeriodID,
				this.object_type,
				favArray,
				selectableSolutionIDs,
				function onObjectSelected(mSelectedObjects) {
					let aUpdates = [],
						that = this;
					mSelectedObjects[this.object_type].forEach(function(oObject, i) {
						let oPromise = new Promise(function(fnResolve, fnReject) {
							that.getModel().create("/FavoriteTextObjectsSet", {
								MISSolutionId: oObject.MISSolutionID,
								ObjId: oObject.ID,
								ObjTyp: that.object_type,
								IsFavorite: true
							}, {
								success: function() {
									fnResolve();
								},
								error: function() {
									fnReject();
								}
							});
						});
						aUpdates.push(oPromise);
						that.onChangeFocusTileTextObject();
					});
				}.bind(this)
			);
		},

		onChangeFocusTileTextObject: function() {
			this._oViewModel.setProperty("/sMyFocusListTableActionIcon", "sap-icon://edit");
			this._oViewModel.setProperty("/bShowDeleteIndOnFocusList", false);
			this._oViewModel.setProperty("/sMyFocusListIndicatorKey", "delete");
			this._oViewModel.setProperty("/bAddNewFocusTextObjectButton", true);
			this._oViewModel.setProperty("/bMyFocusListItemLink", true);
			this.loadMyFocusTileData();
		},

		_getVisibilityOfEditButton: function(aFilters) {
			this.getModel().read("/FavoriteTextObjectsSet/$count", {
				filters: aFilters,
				success: function(count) {
					if (count === "0") {
						this._oViewModel.setProperty("/bMyFocusEditBtn", false);
						this._oViewModel.setProperty("/bAddNewFocusTextObjectButton", true);
					} else {
						this._oViewModel.setProperty("/bMyFocusEditBtn", true);
					}

				}.bind(this)
			});
		},

		onDeleteFavItemsFromFocusTile: function(oEvent) {
			let oBindingObj = oEvent.getSource().getBindingContext().getObject();
			this.getModel().remove("/FavoriteTextObjectsSet(MISSolutionId='" + oBindingObj.MISSolutionId +
				"',ObjId=guid'" + oBindingObj.ObjId + "',OrgId='" + oBindingObj.OrgId + "')", {
					success: function() {
						this.loadMyFocusTileData();
					}.bind(this)
				});
		},

		onFocusListItemClick: function(oEvent) {
			this.oFocusListClickObj = oEvent.getSource().getBindingContext().getObject();
			this.getOwnerComponent().getTextObjectDialogHelper()._oDialog.attachAfterClose(function() {
				if (this.oFocusListClickObj) {
					switch (this.oFocusListClickObj.ObjTyp) {
						case constants.TEXT_OBJECT_TYPES.FINDING:
						case constants.TEXT_OBJECT_TYPES.ACTIVITY:
						case constants.TEXT_OBJECT_TYPES.RISKISSUE:
						case constants.TEXT_OBJECT_TYPES.ACTION:
						case constants.TEXT_OBJECT_TYPES.RISK:
						case constants.TEXT_OBJECT_TYPES.TRMRISK:
							this.loadMyFocusTileData();
							this.oFocusListClickObj = undefined;
							break;
						default:
							break;
					}
				}
			}.bind(this));
			oEvent.preventDefault();
			let oObject = oEvent.getSource().getBindingContext().getObject();
			switch (this._oViewModel.getProperty("/sSelectedTextObject")) {
				case constants.TEXT_OBJECT_TYPES.RISK:
					this.getOwnerComponent().getTextObjectDialogHelper().showRisk(oObject.MISSolutionId, oObject.ObjId,
						constants.PERIODS.CURRENT_ID);
					break;
				case constants.TEXT_OBJECT_TYPES.RISKISSUE:
					this.getOwnerComponent().getTextObjectDialogHelper().showRiskIssue(oObject.MISSolutionId, oObject.ObjId,
						constants.PERIODS.CURRENT_ID);
					break;
				case constants.TEXT_OBJECT_TYPES.TRMRISK:
					this.getOwnerComponent().getTextObjectDialogHelper().showTaskRisk(oObject.MISSolutionId, oObject.ObjId,
						constants.PERIODS.CURRENT_ID);
					break;
				case constants.TEXT_OBJECT_TYPES.ACTION:
					this.getOwnerComponent().getTextObjectDialogHelper().showAction(oObject.MISSolutionId, oObject.ObjId,
						constants.PERIODS.CURRENT_ID);
					break;
				case constants.TEXT_OBJECT_TYPES.INDICATOR:
					sap.m.URLHelper.redirect(this.getRouter().urlForIndicatorVariantDetail(oObject.ObjId, oObject.MISSolutionId, constants.PERIODS.FUTURE_ID),
						true);
					break;
				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					this.getOwnerComponent().getTextObjectDialogHelper().showActivity(oObject.MISSolutionId, oObject.ObjId,
						constants.PERIODS.CURRENT_ID);
					break;
				case constants.TEXT_OBJECT_TYPES.FINDING:
					this.getOwnerComponent().getTextObjectDialogHelper().showFinding(oObject.MISSolutionId, oObject.ObjId,
						constants.PERIODS.CURRENT_ID);
					break;
			}

		},

		formatterFavIcon: function(oFav) {
			if (oFav) {
				// favorite set
				return "sap-icon://favorite";
			} else {
				// no favorite set
				return "sap-icon://unfavorite";
			}
		},

		formatterFavToCustomData: function(oFav) {
			if (oFav) {
				// favorite set
				return "true";
			} else {
				// no favorite set
				return "false";
			}
		},

		setFocusItemTableTitle: function(solutionID, orgUnit, title) {
			if (solutionID && orgUnit && title) {
				return solutionID.substring(0, 1) + " - " + orgUnit + " - " + title;
			}
		},

		onUnsetFavorite: function(oEvent) {
			let oIcon = oEvent.getSource(),
				object = oIcon.getBindingContext().getObject();
			this.getOwnerComponent().getModel().remove("/FavoriteTextObjectsSet(MISSolutionId='" +
				object.MISSolutionId + "',ObjId=guid'" +
				object.ObjId + "',OrgId='" +
				object.OrgId + "')", {
					success: function(oData) {
						this.loadMyFocusTileData();
					}.bind(this)
				});
		},

		_formatterUrlForTextObjects: function(sMISSolutionID, sObjID) {
			switch (this._oViewModel.getProperty("/sSelectedTextObject")) {
				case constants.TEXT_OBJECT_TYPES.RISK:
					return this.getRouter().urlForRiskInMISSolution(sObjID, sMISSolutionID, constants.PERIODS.CURRENT_ID);
				case constants.TEXT_OBJECT_TYPES.RISKISSUE:
					return this.getRouter().urlForRiskIssueInMISSolution(sObjID, sMISSolutionID, constants.PERIODS.CURRENT_ID);
				case constants.TEXT_OBJECT_TYPES.TRMRISK:
					return this.getRouter().urlForRiskTrmInMISSolution(sObjID, sMISSolutionID, constants.PERIODS.CURRENT_ID);
				case constants.TEXT_OBJECT_TYPES.ACTION:
					return this.getRouter().urlForActionInMISSolution(sObjID, sMISSolutionID, constants.PERIODS.CURRENT_ID);
				case constants.TEXT_OBJECT_TYPES.INDICATOR:
					return this.getRouter().urlForIndicatorVariantDetail(sObjID, sMISSolutionID, constants.PERIODS.FUTURE_ID);
				case constants.TEXT_OBJECT_TYPES.ACTIVITY:
					return this.getRouter().urlForActivityInMISSolution(sObjID, sMISSolutionID, constants.PERIODS.CURRENT_ID);
				case constants.TEXT_OBJECT_TYPES.FINDING:
					return this.getRouter().urlForFindingInMISSolution(sObjID, sMISSolutionID, constants.PERIODS.CURRENT_ID);
			}
		},

		onTogglePressEditFocusTable: function(oEvent) {
			if (oEvent.getSource().getIcon() === "sap-icon://edit") {
				this._oViewModel.setProperty("/sMyFocusListTableActionIcon", "sap-icon://accept");
				this._oViewModel.setProperty("/bShowDeleteIndOnFocusList", true);
				this._oViewModel.setProperty("/sMyFocusListIndicatorKey", "accept");
				this._oViewModel.setProperty("/bAddNewFocusTextObjectButton", false);
				this._oViewModel.setProperty("/bMyFocusListItemLink", false);
			} else {
				this._oViewModel.setProperty("/sMyFocusListTableActionIcon", "sap-icon://edit");
				this._oViewModel.setProperty("/bShowDeleteIndOnFocusList", false);
				this._oViewModel.setProperty("/sMyFocusListIndicatorKey", "delete");
				this._oViewModel.setProperty("/bAddNewFocusTextObjectButton", true);
				this._oViewModel.setProperty("/bMyFocusListItemLink", true);
			}
		},

		onTogglePressEditBookmarkTable: function(oEvent) {
			if (oEvent.getSource().getIcon() === "sap-icon://edit") {
				this._oViewModel.setProperty("/sMyBookmarkListTableActionIcon", "sap-icon://accept");
				this._oViewModel.setProperty("/bShowDeleteIndOnBookmarkList", true);
				this._oViewModel.setProperty("/sMyBookmarkListIndicatorKey", "accept");
				this._oViewModel.setProperty("/bAddNewBookmarkTextObjectButton", false);
				this._oViewModel.setProperty("/bMyBookmarkItemLink", false);
			} else {
				this._oViewModel.setProperty("/sMyBookmarkListTableActionIcon", "sap-icon://edit");
				this._oViewModel.setProperty("/bShowDeleteIndOnBookmarkList", false);
				this._oViewModel.setProperty("/sMyBookmarkListIndicatorKey", "delete");
				this._oViewModel.setProperty("/bAddNewBookmarkTextObjectButton", true);
				this._oViewModel.setProperty("/bMyBookmarkItemLink", true);
			}
		},

		onTogglePressEditFavoritesTable: function(oEvent) {
			if (oEvent.getSource().getIcon() === "sap-icon://edit") {
				this._oViewModel.setProperty("/sMyFavListTableActionIcon", "sap-icon://accept");
				this._oViewModel.setProperty("/bShowDeleteIndOnFavList", true);
				this._oViewModel.setProperty("/sMyFavListIndicatorKey", "accept");
			} else {
				this._oViewModel.setProperty("/sMyFavListTableActionIcon", "sap-icon://edit");
				this._oViewModel.setProperty("/bShowDeleteIndOnFavList", false);
				this._oViewModel.setProperty("/sMyFavListIndicatorKey", "delete");
			}
		},

		onDeleteFavorite: function(oEvent) {
			let oButton = oEvent.getSource();
			let oModel = this.getView().getModel();
			let oBindingObj = oButton.getBindingContext().getObject();
			var sPath = "/FavoriteSet(MISSolutionID='" + oBindingObj.MISSolutionID + "',OrgID='" +
				oBindingObj.OrgID + "',PeriodID='" +
				oBindingObj.PeriodID + "')";
			var iSelIdx = oButton.getBindingContext().getPath().split("/")[1];
			oButton.getModel().getData().splice(parseInt(iSelIdx), 1);
			oButton.getModel().refresh(true);
			var that = this;
			oModel.remove(sPath, {
				success: function() {
					that.loadFavoritesTile();
				}
			});
		},

		handleLinkPress: function(oEvent) {
			var sHref = oEvent.getSource().getHref();
			sap.m.URLHelper.redirect(sHref, true);
		},

		_formatRoleTableItem: function(solutionID, orgUnit, role) {
			return solutionID.substring(0, 1) + " - " + (orgUnit ? orgUnit + ' - ' : '') + role;
		},

		formatFavoriteTitle: function(solutionID, orgUnit) {
			if (solutionID && orgUnit) {
				return solutionID.substring(0, 1) + " - " + orgUnit;
			}
		},

		onCreateNewLink: function(oEvent) {
			if (!this._oNewLinkDialog || this._oNewLinkDialog === null) {
				this._oNewLinkDialog = sap.ui.xmlfragment(this.getView().getId(),
					"mis.features.externalLinks.NewExternalLinkDialog", this);
				this.getView().addDependent(this._oNewLinkDialog);
			}
			this._oNewLinkDialog.open();
		},

		onSaveNewLink: function(oEvent) {
			let sValue = this._oViewModel.getProperty("/Link");
			let sDescription = this._oViewModel.getProperty("/Description");
			const sTab = this._oViewModel.getProperty("/sSelectedTabKey");

			if (!this.isBookmarkLinkValid(sValue)) {
				return;
			}

			let oODataModel = this.getView().getModel();
			this._oNewLinkDialog.setBusy(true);

			if (sValue.indexOf("://") < 0) {
				sValue = "http://" + sValue; // This really should be "https://"
			}

			let oData = {
				"Link": sValue,
				"Description": sDescription
			};
			oODataModel.create("/MyLinkSet", oData, {
				success: function() {
					this._oNewLinkDialog.setBusy(false);
					this._oNewLinkDialog.close();
					//set fields to empty for dialog
					this._oViewModel.setProperty("/Link", "");
					this._oViewModel.setProperty("/Description", "");
					if (sTab === constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD || sTab === constants.ROUTING_ROUTE_NAMES.HOME) {
						this.loadLinksTile();
					}
				}.bind(this),
				error: function(oError) {
					this._oNewLinkDialog.setBusy(false);
				}.bind(this)
			});
		},

		isBookmarkLinkValid: function(sValue) {
			let oLinkInput = this.byId("linkInput");
			if (sValue.trim() === "") {
				oLinkInput.setValueState(sap.ui.core.ValueState.Error);
				oLinkInput.setValueStateText("Enter a URL/Link");
				return false;
			} else {
				oLinkInput.setValueState(sap.ui.core.ValueState.None);
				oLinkInput.setValueStateText("");
			}
			return true;
		},

		_formatterBookmarkLink: function(sDescription, sLink) {
			return sDescription ? sDescription : sLink;
		},

		onCancelNewLink: function(oEvent) {
			this._oNewLinkDialog.close();
		},

		onDeleteLink: function(oEvent) {
			let sTab = this._oViewModel.getProperty("/sSelectedTabKey");
			let oButton = oEvent.getSource();
			let oModel = this.getView().getModel();

			var sPath;
			if (sTab === constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD || sTab === constants.ROUTING_ROUTE_NAMES.HOME) {
				let sGuid = oButton.getModel().getProperty(oButton.getBindingContext().getPath() + "/LinkID");
				sPath = "/MyLinkSet(guid'" + sGuid + "')";

			} else if (sTab === constants.ROUTING_ROUTE_NAMES.MY_AREA_ACTION) {
				sPath = oButton.getBindingContext().getPath();
			}
			oModel.remove(sPath, {
				success: function() {
					if (sTab === constants.ROUTING_ROUTE_NAMES.MY_AREA_DASHBOARD || sTab === constants.ROUTING_ROUTE_NAMES.HOME) {
						oButton.getModel().refresh(true);
						this.loadLinksTile();
					}
				}.bind(this)
			});
		},

		onFavOrgUnitPressed: function(oEvent) {
			let oRouter = this.getRouter();
			var oBindingObj = oEvent.getSource().getBindingContext().getObject();
			let sMISSolutionID = oBindingObj.MISSolutionID;
			let sOrgID = oBindingObj.OrgID;
			let sSolutionID, sUrl;
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				sSolutionID = constants.MIS_SOLUTIONS.A2A;
				sUrl = this.getRouter().urlForA2AOrgUnit(sOrgID, true);
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				sSolutionID = constants.MIS_SOLUTIONS.PR;
				sUrl = this.getRouter().urlForPROrgUnit(sOrgID, true);
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.WR) {
				sSolutionID = constants.MIS_SOLUTIONS.WR;
				sUrl = this.getRouter().urlForWROrgUnit(sOrgID, true);
			}
			sap.m.URLHelper.redirect(sUrl, true);
			oEvent.preventDefault();
		},

		urlForFavourite: function(sMISSolutionID, sOrgID) {
			if (sMISSolutionID === constants.MIS_SOLUTIONS.A2A) {
				return this.getRouter().urlForA2AOrgUnit(sOrgID, true);
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.PR) {
				return this.getRouter().urlForPROrgUnit(sOrgID, true);
			} else if (sMISSolutionID === constants.MIS_SOLUTIONS.WR) {
				return this.getRouter().urlForWROrgUnit(sOrgID, true);
			}
		},

		_getCurrentUserID: function() {
			let oUserContextModel = this.getOwnerComponent().getModel("userContext");
			return oUserContextModel.getProperty("/UserID");
		},

		initialiseSAPFioriIcon: function() {
			var b = [];
			var c = {};
			var t = {
				fontFamily: "SAP-icons-TNT",
				fontURI: sap.ui.require.toUrl("sap/tnt/themes/base/fonts/")
			};
			//Registering to the icon pool
			IconPool.registerFont(t);
			b.push(IconPool.fontLoaded("SAP-icons-TNT"));
			c["SAP-icons-TNT"] = t;
		},

		_getValueHelps: function() {
			if (!this._oValueHelps) {
				this._oValueHelps = new ValueHelps(this.getModel());
			}
			return this._oValueHelps;
		},

	});

});