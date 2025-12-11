sap.ui.define([
	"sap/ui/core/Control", "sap/m/Link", "./FavoritesUtil", "mis/common/routing/MISRouter"
], function(
	Control, Link, FavoritesUtil, MISRouter
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const FavoritesNavigation = Control.extend("mis.common.controls.navigation.FavoritesNavigation", {

		metadata: {
			properties: {
				solutionID: {
					type: "string",
					defaultValue: null
				},
				periodID: {
					type: "string",
					defaultValue: null
				}
			},
			aggregations: {
				favorites: {
					type: "sap.ui.core.Control",
					multiple: true
				}
			},
			events: {
				select: {}
			}
		},

		renderer: {
			render: function(oRm, oControl) {
				const sTooltip = oControl.getTooltip_AsString();

				oRm.write("<div");
				oRm.writeControlData(oControl);
				oRm.addClass("misFavoritesNavigation");
				oRm.writeClasses();
				if (sTooltip) {
					oRm.writeAttributeEscaped("title", sTooltip);
				}
				oRm.writeStyles();
				oRm.write(">");

				oControl.getFavorites().forEach((oFavorite, i) => {
					oRm.write("<div");
					const oContext = oFavorite.getBindingContext();
					if (oContext && oContext.getProperty("IsHome")) {
						oRm.addClass("misIsHome");
					}
					oRm.writeClasses();
					oRm.writeAttributeEscaped("data-context", i);
					oRm.write(">");
					oRm.writeIcon("sap-icon://home", ["misFavoriteHomeIcon"]);
					oRm.renderControl(oFavorite);
					oRm.writeIcon("sap-icon://sys-cancel", ["misFavoriteDeleteIcon"]);
					oRm.write("</div>");
				});

				oRm.write("</div>");
			}
		}

	});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	FavoritesNavigation.prototype.init = function() {
		this._bSuppressInvalidation = false;

		this._oFavUtil = new FavoritesUtil();

		this._oTemplate = new Link({
			text: {
				path: "OrgName"
			},
			press: this.onFavoriteSelect.bind(this)
		});



	};

	FavoritesNavigation.prototype.exit = function() {
		if (this._oTemplate) {
			this._oTemplate.destroy();
		}
	};

	FavoritesNavigation.prototype.invalidate = function() {
		if (!this._bSuppressInvalidation) {
			Control.prototype.invalidate.apply(this, arguments);
		}
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	FavoritesNavigation.prototype.setSolutionID = function(sSolutionID) {
		this.setProperty("solutionID", sSolutionID);
		this._loadData();
		return this;
	};

	FavoritesNavigation.prototype.setPeriodID = function(sPeriodID) {
		this.setProperty("periodID", sPeriodID);
		this._loadData();
		return this;
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////


	FavoritesNavigation.prototype.onFavoriteSelect = function(oEvent) {
		this.fireEvent("select", {
			orgUnit: oEvent.getSource().getBindingContext().getProperty("OrgID")
		});
	};


	FavoritesNavigation.prototype.onclick = async function(oEvent) {
		const iContext = oEvent.target.parentNode.dataset.context;
		if (iContext === undefined) {
			return;
		}

		const oFavorite = this.getFavorites()[iContext];
		const oContext = oFavorite.getBindingContext();
		const mFavorite = oContext.getProperty("");

		this.setBusy(true);
		this._setSuppressInvalidation(true);

		if (oEvent.target.classList.contains("misFavoriteHomeIcon")) {
			// Switch home org unit
			await this._oFavUtil.changeIsHome(
				oContext.getModel(),
				MISRouter.getInstance(),
				mFavorite.MISSolutionID,
				mFavorite.OrgID,
				mFavorite.PeriodID,
				!mFavorite.IsHome
			);

		} else if (oEvent.target.classList.contains("misFavoriteDeleteIcon")) {
			// Remove favorite entry
			await this._oFavUtil.removeFavorite(
				oContext.getModel(),
				MISRouter.getInstance(),
				mFavorite.MISSolutionID,
				mFavorite.OrgID,
				mFavorite.PeriodID
			);
		}

		this._setSuppressInvalidation(false);
		this.setBusy(false);
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	FavoritesNavigation.prototype._loadData = function(oEvent) {
		const sSolutionID = this.getSolutionID();
		const sPeriodID = this.getPeriodID();
		if (sSolutionID && sPeriodID && this._sLastLoad !== sSolutionID + "|" + sPeriodID) {
			this._sLastLoad = sSolutionID + "|" + sPeriodID; // Prevent loading the same data over and over. TODO: Really needed
			this.bindAggregation("favorites", {
				path: "/FavoriteSet",
				template: this._oTemplate,
				filters: [
					new sap.ui.model.Filter("MISSolutionID", sap.ui.model.FilterOperator.EQ, sSolutionID),
					new sap.ui.model.Filter("PeriodID", sap.ui.model.FilterOperator.EQ, sPeriodID)
				],
				templateShareable: true
			});
		}
	};

	FavoritesNavigation.prototype._setSuppressInvalidation = function(bSupressInvalidation) {
		this._bSuppressInvalidation = bSupressInvalidation;
		if (!bSupressInvalidation) {
			this.invalidate();
		}
	};

	return FavoritesNavigation;

});