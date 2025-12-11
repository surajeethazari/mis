sap.ui.define([
	"sap/ui/base/Object",
	"mis/common/valuehelps/ValueHelps",
	"mis/common/util/MISDevice"
], function(UI5Object, ValueHelps, MISDevice) {
	"use strict";

	return UI5Object.extend("mis.common.table.TableUtil", {

		/*
		 * show the related risk popover and when the popover calls the "afterCountChange" callback
		 * trigger an odata request to update the action with all its expands to show the right counter in the table
		 * without having to refresh the whole table
		 */
		onShowRelatedRisks: function(
			sMISSolutionID, oODataModel, oPopovers,
			oAnkerControlForPopover, sPath, sExpands,
			bEditAllowed, bAuthEdit, fnOnAddPressed, fnRefresh
		) {
			oPopovers.showRelatedRisks({
				MISSolutionID: sMISSolutionID,
				control: oAnkerControlForPopover,
				// Paths:
				risksPath: sPath + "/RelatedRisks",
				riskIssuesPath: sPath + "/RelatedRiskIssues",
				chartsPath: sPath + "/Charts",
				taskRisksPath: sPath + "/RelatedRiskTrm",
				// Flags:
				editAllowed: bEditAllowed,
				authEdit: bAuthEdit,
				showCharts: false, // chart linking or not, not from tables
				showTaskRisks: true, // TRM linking or not
				// Callbacks:
				onAddPressed: fnOnAddPressed,
				onAfterCountChange: fnRefresh ? fnRefresh : function onAfterCountChange() {
					oODataModel.read(sPath, {
						urlParameters: {
							"$expand": sExpands
						},
						success: () => {
							if (oAnkerControlForPopover) {
								setTimeout(() => {
									oAnkerControlForPopover.getBinding("text").refresh(true);
								}, 0);
							}
						}
					});
				},
				onAfterPopoverClose: undefined
			});
		},

		onShowRelatedStrategicObjectives: function(oODataModel, oPopovers, oAnkerControlForPopover, sPath, sExpands,
			bEditAllowed, bAuthEdit,
			fnOnAddPressed) {
			oPopovers.showRelatedStrategicObectives(oAnkerControlForPopover, sPath + "/RelatedStrategicObjectives",
				bEditAllowed, bAuthEdit,
				fnOnAddPressed,
				function onSelected() {
					//Not needed
				},
				function onAfterCountChange() {
					oODataModel.read(sPath, {
						urlParameters: {
							"$expand": sExpands
						}
					});
				}
			);
		},

		/*
		 * show the external links popover and when the popover calls the "afterCountChange" callback
		 * trigger an odata request to update the action with all its expands to show the right counter in the table
		 * without having to refresh the whole table
		 */
		showExternalLinks: function(oODataModel, oPopovers, oAnkerControlForPopover, sPath, sExpands, bEditAllowed,
			bAuthEdit) {
			oPopovers.showExternalLinks(oAnkerControlForPopover, sPath + "/Links", bEditAllowed, bAuthEdit,
				function onAfterCountChange() {
					oODataModel.read(sPath, {
						urlParameters: {
							"$expand": sExpands
						}
					});
				}
			);
		},

		/*
		 * show the attachments popover and when the popover calls the "afterCountChange" callback
		 * trigger an odata request to update the action with all its expands to show the right counter in the table
		 * without having to refresh the whole table
		 */
		showAttachmentsPopover: function(oODataModel, oSettingsModel, oPopovers, oAnkerControlForPopover, sServiceUrl,
			sPath, sExpands,
			bEditAllowed, bAuthEdit) {
			let sAttachmentsPath = sPath + "/Attachments";
			let sUploadUrl = sServiceUrl + sAttachmentsPath;
			let iMaxFilesizeMB = oSettingsModel.getProperty("/MaxFilesizeMB");

			oPopovers.showAttachments(oAnkerControlForPopover, sAttachmentsPath, bEditAllowed, bAuthEdit, sUploadUrl,
				iMaxFilesizeMB,
				function onAfterCountChange() {
					oODataModel.read(sPath, {
						urlParameters: {
							"$expand": sExpands
						}
					});
				}
			);
		},

		showResponsibleValueHelp: function(oODataModel, oInput) {
			let oValueHelps = new ValueHelps(oODataModel);
			oValueHelps.openUserValueHelp(MISDevice.getContentDensityClass(),
				function(oUser) {
					if (!oUser) {
						return;
					}

					if (oInput instanceof sap.m.MultiInput) {
						oInput.addToken(new sap.m.Token({
							key: oUser.UserID,
							text: oUser.FirstName + " " + oUser.LastName
						}));
					} else {
						//oInput.setValue(oUser.FirstName + " " + oUser.LastName);
						oInput.setValue(oUser.UserID);
						oInput.data("filterValue", oUser.UserID);
					}
				}
			);
		},

		showMultiResponsibleValueHelp: function(oODataModel, oInput) {
			let oValueHelps = new ValueHelps(oODataModel);
			oValueHelps.openUserValueHelpMulti(MISDevice.getContentDensityClass(),
				function(aTokens) {
					if (!aTokens) {
						return;
					}
					let aNewTokens = [];
					let mUser = null;

					for (let i = 0; i < aTokens.length; i++) {
						mUser = aTokens[i].data("row");
						if (mUser === null) {
							aNewTokens.push(new sap.m.Token({
								key: aTokens[i].getProperty("key"),
								text: aTokens[i].getProperty("text")
							}));
						} else {
							aNewTokens.push(new sap.m.Token({
								key: mUser.UserID,
								text: mUser.FirstName + " " + mUser.LastName
							}));
						}
					}
					// oSource.data("filterValue", aTokens);
					oInput.setTokens(aNewTokens);
				},
				/* fnCancel: */
				undefined,
				oInput.getTokens()
			);
		}



	});

});