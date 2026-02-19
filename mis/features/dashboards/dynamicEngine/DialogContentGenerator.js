sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"mis/features/dashboards/dynamicEngine/constants/DashboardConstants"
], function(JSONModel, DashboardConstants) {
	"use strict";

	// This file get the dialog content while small chart opens within a dialog, based on dashboard Types.

	let DialogContentGenerator = {

		getContent: function(mParameters) {
			let oContent, oInnerControl, oList;
			switch (mParameters.sDashboardType) {
				case DashboardConstants.DASHBOARD_KEYS.RISK_LIVE:
					oList = new sap.m.List();
					oList.bindItems("legendItems>/results", new sap.m.StandardListItem({
						type: "Active",
						title: "{legendItems>OrgShort}",
						tooltip: "{legendItems>OrgFullPath}",
						press: function(oEvent) {
							let oBindingContext = oEvent.getSource().getBindingContext("legendItems");
							sap.m.URLHelper.redirect("#/A2A/" + oBindingContext.getProperty("OrgID") +
								"/CURRENT?tab=Risks&subTab=RiskLiveReports", true);
						}.bind(this)
					}));
					oList.setModel(new JSONModel(mParameters.bMissingLegenData ? mParameters.aMissingLegendData : mParameters.aLegendData),
						"legendItems");
					if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
						oInnerControl = mParameters.oControl.clone();
						oInnerControl.setHeight("100%");
						oInnerControl.setWidth("100%");
						oContent = new sap.m.HBox({
							items: [
								new sap.m.HBox({
									width: "90%",
									items: [
										oInnerControl
									]
								}),
								new sap.m.VBox({
									width: "7%",
									alignItems: "Center",
									justifyContent: "Center",
									items: [
										new sap.m.VBox({
											alignItems: "End",
											justifyContent: "End",
											height: "4%",
											items: [
												new sap.m.Label({
													text: "Go to Org Unit",
													design: "Bold"
												})
											]
										}),
										new sap.m.VBox({
											height: "70%",
											items: [
												new sap.m.ScrollContainer({
													vertical: true,
													height: "100%",
													content: [
														oList
													]
												})
											]
										})

									]
								}).addStyleClass("misAssuraceLReportDialoglegendContainer"),
								new sap.m.VBox({
									width: "3%"
								})
							]
						}).addStyleClass("misLiveReportDialogWrapper");
					} else {
						oContent = new sap.m.VBox({
							height: "100%",
							justifyContent: "Center",
							alignItems: "Center",
							items: [
								new sap.m.Title({
									text: "No Data"
								})
							]
						});
					}
					return oContent;

				case DashboardConstants.DASHBOARD_KEYS.ASSURANCE_HISTORICAL:
					if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
						oInnerControl = mParameters.oControl.clone();
						oInnerControl.setHeight("100%");
						oInnerControl.setWidth("100%");
						oContent = new sap.m.HBox({
							items: [
								new sap.m.HBox({
									width: "100%",
									items: [
										oInnerControl
									]
								})
							]
						}).addStyleClass("misLiveReportDialogWrapper");
					} else {
						oContent = new sap.m.VBox({
							height: "100%",
							justifyContent: "Center",
							alignItems: "Center",
							items: [
								new sap.m.Title({
									text: "No Data"
								})
							]
						});
					}

					return oContent;

				case DashboardConstants.DASHBOARD_KEYS.ASSURANCE_LIVE:
					oList = new sap.m.List();
					if (mParameters.sType === "AssuranceActivityTotalCount" || mParameters.sType === "AssuranceFindingTotalCount" || mParameters.sType ===
						"AssuranceActionTotalCount") {
						oList.bindItems("legendItems>/results/0/OrgUnit/results", new sap.m.StandardListItem({
							type: "Active",
							title: "{legendItems>OrgNameShort}",
							tooltip: "{legendItems>OrgFullPath}",
							press: function(oEvent) {
								let oBindingContext = oEvent.getSource().getBindingContext("legendItems");
								sap.m.URLHelper.redirect("#/A2A/" + oBindingContext.getProperty("OrgID") +
									"/CURRENT?tab=Assurance&subTab=LiveReports",
									true);
							}.bind(this)
						}));
					} else {
						oList.bindItems("legendItems>/results", new sap.m.StandardListItem({
							type: "Active",
							title: "{legendItems>OrgShort}",
							tooltip: "{legendItems>OrgFullPath}",
							press: function(oEvent) {
								let oBindingContext = oEvent.getSource().getBindingContext("legendItems");
								sap.m.URLHelper.redirect("#/A2A/" + oBindingContext.getProperty("OrgID") +
									"/CURRENT?tab=Assurance&subTab=LiveReports",
									true);
							}.bind(this)
						}));
					}
					oList.setModel(new JSONModel(mParameters.aData), "legendItems");
					if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
						oInnerControl = mParameters.oControl.clone();
						oInnerControl.setHeight("100%");
						oInnerControl.setWidth("100%");
						oContent = new sap.m.HBox({
							items: [
								new sap.m.HBox({
									width: "90%",
									items: [
										oInnerControl
									]
								}),
								new sap.m.VBox({
									width: "7%",
									alignItems: "Center",
									justifyContent: "Center",
									items: [
										new sap.m.VBox({
											alignItems: "End",
											justifyContent: "End",
											height: "4%",
											items: [
												new sap.m.Label({
													text: "Go to Org Unit",
													design: "Bold"
												})
											]
										}),
										new sap.m.VBox({
											height: "70%",
											items: [
												new sap.m.ScrollContainer({
													vertical: true,
													height: "100%",
													content: [
														oList
													]
												})
											]
										})

									]
								}).addStyleClass("misAssuraceLReportDialoglegendContainer"),
								new sap.m.VBox({
									width: "3%"
								})
							]
						}).addStyleClass("misLiveReportDialogWrapper");
					} else {
						oContent = new sap.m.VBox({
							height: "100%",
							justifyContent: "Center",
							alignItems: "Center",
							items: [
								new sap.m.Title({
									text: "No Data"
								})
							]
						});
					}
					return oContent;

				case DashboardConstants.DASHBOARD_KEYS.ACTION_LIVE:
					oList = new sap.m.List();
					oList.bindItems("legendItems>/results", new sap.m.StandardListItem({
						type: "Active",
						title: "{legendItems>OrgShort}",
						tooltip: "{legendItems>OrgFullPath}",
						press: function(oEvent) {
							let oBindingContext = oEvent.getSource().getBindingContext("legendItems");
							sap.m.URLHelper.redirect("#/A2A/" + oBindingContext.getProperty("OrgID") +
								"/CURRENT?tab=Actions&subTab=ActionLiveReports",
								true);
						}.bind(this)
					}));
					oList.setModel(new JSONModel(mParameters.aData), "legendItems");
					if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
						oInnerControl = mParameters.oControl.clone();;
						oInnerControl.setHeight("100%");
						oInnerControl.setWidth("100%");
						oContent = new sap.m.HBox({
							items: [
								new sap.m.HBox({
									width: "90%",
									items: [
										oInnerControl
									]
								}),
								new sap.m.VBox({
									width: "7%",
									alignItems: "Center",
									justifyContent: "Center",
									items: [
										new sap.m.VBox({
											alignItems: "End",
											justifyContent: "End",
											height: "4%",
											items: [
												new sap.m.Label({
													text: "Go to Org Unit",
													design: "Bold"
												})
											]
										}),
										new sap.m.VBox({
											height: "70%",
											items: [
												new sap.m.ScrollContainer({
													vertical: true,
													height: "100%",
													content: [
														oList
													]
												})
											]
										})

									]
								}).addStyleClass("misAssuraceLReportDialoglegendContainer"),
								new sap.m.VBox({
									width: "3%"
								})
							]
						}).addStyleClass("misLiveReportDialogWrapper");
					} else {
						oContent = new sap.m.VBox({
							height: "100%",
							justifyContent: "Center",
							alignItems: "Center",
							items: [
								new sap.m.Title({
									text: "No Data"
								})
							]
						});
					}

					return oContent;

				case DashboardConstants.DASHBOARD_KEYS.A2A_FULL:
				case DashboardConstants.DASHBOARD_KEYS.A2A_ATTENTION:
					if (mParameters.aData && mParameters.aData.results && mParameters.aData.results.length > 0) {
						oInnerControl = mParameters.oControl.clone();
						oInnerControl.setHeight("100%");
						oInnerControl.setWidth("100%");
						oContent = new sap.m.HBox({
							items: [
								new sap.m.HBox({
									width: "100%",
									items: [
										oInnerControl
									]
								})
							]
						}).addStyleClass("misLiveReportDialogWrapper");
					} else {
						oContent = new sap.m.VBox({
							height: "100%",
							justifyContent: "Center",
							alignItems: "Center",
							items: [
								new sap.m.Title({
									text: "No Data"
								})
							]
						});
					}

					return oContent;

				default:
					break;
			}
		}
	};

	return DialogContentGenerator;
});