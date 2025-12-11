sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"mis/common/controls/utils/RequestUtil",
	"sap/base/Log",
	"mis/common/util/MISDevice"
], function(JSONModel, RequestUtil, Log, MISDevice) {
	"use strict";

	const PeriodIndicatorVariantSaveDialog = {
		// Constants:

		ACTION_SAVE_ONLY: "save",
		ACTION_PUBLISH: "publish",
		ACTION_DEPUBLISH: "depublish",

		TARGET_CURRENT: "current",
		TARGET_UPCOMING: "upcoming",

		// Static methods:
		confirmSave: function(oParent, bDisableSaveAndPublish, bDisableSaveAndDepublish, bHideTargetChoice) {
			return new Promise(function(fnResolve, fnReject) {
				const mReturnValue = {
					action: PeriodIndicatorVariantSaveDialog.ACTION_SAVE_ONLY,
					target: PeriodIndicatorVariantSaveDialog.TARGET_CURRENT
				};

				const oModel = new JSONModel({
					bEnableSaveAndPublish: !bDisableSaveAndPublish,
					bEnableSaveAndDepublish: !bDisableSaveAndDepublish,
					bShowtargetChoice: !bHideTargetChoice
				});
				RequestUtil.loadXMLFragment("mis.features.indicatorVariant.PeriodIndicatorVariantSaveDialog", {
					onSelectionChanged: function(oEvent) {
						const sValue = oEvent.getSource().data("value");
						switch (sValue) {
							case PeriodIndicatorVariantSaveDialog.ACTION_SAVE_ONLY:
							case PeriodIndicatorVariantSaveDialog.ACTION_PUBLISH:
							case PeriodIndicatorVariantSaveDialog.ACTION_DEPUBLISH:
								mReturnValue.action = sValue;
								break;

							case PeriodIndicatorVariantSaveDialog.TARGET_CURRENT:
							case PeriodIndicatorVariantSaveDialog.TARGET_UPCOMING:
								mReturnValue.target = sValue;
								break;

							default:
								Log.error(
									"[PeriodIndicatorVariantSaveDialog] Invalid option chosen");
						}
					},
					onOk: function(oEvent) {
						oEvent.getSource().getParent().close();
						fnResolve(mReturnValue);
					},
					onCancel: function(oEvent) {
						oEvent.getSource().getParent().close();
						fnReject();
					}
				}).then(function(oDialog) {
					oParent.addDependent(oDialog);
					oDialog.addStyleClass(MISDevice.getContentDensityClass());
					oDialog.setModel(oModel, "viewModel");
					oDialog.open();
					oDialog.attachAfterClose(function() {
						oModel.destroy();
						oDialog.destroy();
					});
				});
			});
		}
	};

	return PeriodIndicatorVariantSaveDialog;
});