sap.ui.define([
	"sap/ui/base/Object"
], function(UI5Object) {
	"use strict";

	/*
		this class handles the flag inside the viewModel of TextObjectDetailController.
	 */
	return UI5Object.extend("mis.common.textObject.TextObjectViewModeFlags", {


		isRunningInDialog: function(oViewModel) {
			return oViewModel.getProperty("/bRunningInDialog");
		},

		/* eslint max-statements: 0 */
		switchToEditMode: function(oViewModel, bRunningInDialog, oTextObjectController) {
			oViewModel.setProperty("/bRunningInDialog", bRunningInDialog);
			oViewModel.setProperty("/bNewMode", false);
			oViewModel.setProperty("/bVersionDisplayed", false);
			oViewModel.setProperty("/bEditable", true);
			oViewModel.setProperty("/bShowRightSideToolbar", false);
			oViewModel.setProperty("/bShowFullUrlLinkButton", oTextObjectController.supportsFullUrlCopy());

			if (bRunningInDialog) {
				oViewModel.setProperty("/bCloseVisible", false);
				oViewModel.setProperty("/bBackVisible", false);
				oViewModel.setProperty("/bCancelEditVisible", true);
				oViewModel.setProperty("/bCancelCreateVisible", false);

				oViewModel.setProperty("/bEditEnabled", false);
				oViewModel.setProperty("/bEditVisible", false);

				oViewModel.setProperty("/bDeleteVisible", true);
				oViewModel.setProperty("/bDeleteEnabled", false);

				oViewModel.setProperty("/bSaveVisible", true);
				oViewModel.setProperty("/bCreateVisible", false);

				oViewModel.setProperty("/bLimitAccessEnabled", true);
				oViewModel.setProperty("/bShareEnabled", false);
				oViewModel.setProperty("/bShareVisible", oTextObjectController.supportsSharingToOtherOrgUnit());

				oViewModel.setProperty("/bCopyEnabled", false);
				oViewModel.setProperty("/bCopyVisible", oTextObjectController.supportsCopy());

				oViewModel.setProperty("/bMoveEnabled", false);

				oViewModel.setProperty("/bVersionVisible", false);

				oViewModel.setProperty("/bPeriodSelectorVisible", false);
				oViewModel.setProperty("/bPeriodSelectorEnabled", false);
			} else {
				oViewModel.setProperty("/bCloseVisible", false);
				oViewModel.setProperty("/bBackVisible", false);
				oViewModel.setProperty("/bCancelEditVisible", true);
				oViewModel.setProperty("/bCancelCreateVisible", false);

				oViewModel.setProperty("/bEditEnabled", false);
				oViewModel.setProperty("/bEditVisible", false);

				oViewModel.setProperty("/bDeleteVisible", true);
				oViewModel.setProperty("/bDeleteEnabled", false);

				oViewModel.setProperty("/bSaveVisible", true);
				oViewModel.setProperty("/bCreateVisible", false);

				oViewModel.setProperty("/bLimitAccessEnabled", true);
				oViewModel.setProperty("/bShareEnabled", false);
				oViewModel.setProperty("/bShareVisible", oTextObjectController.supportsSharingToOtherOrgUnit());

				oViewModel.setProperty("/bCopyEnabled", false);
				oViewModel.setProperty("/bCopyVisible", oTextObjectController.supportsCopy());

				oViewModel.setProperty("/bMoveEnabled", false);

				oViewModel.setProperty("/bVersionVisible", false);

				oViewModel.setProperty("/bPeriodSelectorVisible", true);
				oViewModel.setProperty("/bPeriodSelectorEnabled", false);
			}
		},

		switchToVersionDialogMode: function(oViewModel, oTextObjectController) {
			oViewModel.setProperty("/bRunningInDialog", true);
			oViewModel.setProperty("/bNewMode", false);
			oViewModel.setProperty("/bVersionDisplayed", true);
			oViewModel.setProperty("/bEditable", false);
			oViewModel.setProperty("/bShowRightSideToolbar", false);
			oViewModel.setProperty("/bShowFullUrlLinkButton", false);

			oViewModel.setProperty("/bCloseVisible", true);
			oViewModel.setProperty("/bBackVisible", false);
			oViewModel.setProperty("/bCancelEditVisible", false);
			oViewModel.setProperty("/bCancelCreateVisible", false);

			oViewModel.setProperty("/bEditEnabled", false);
			oViewModel.setProperty("/bEditVisible", false);

			oViewModel.setProperty("/bDeleteVisible", false);
			oViewModel.setProperty("/bDeleteEnabled", false);

			oViewModel.setProperty("/bSaveVisible", false);
			oViewModel.setProperty("/bCreateVisible", false);

			oViewModel.setProperty("/bLimitAccessEnabled", false);
			oViewModel.setProperty("/bShareEnabled", false);
			oViewModel.setProperty("/bShareVisible", oTextObjectController.supportsSharingToOtherOrgUnit());

			oViewModel.setProperty("/bCopyEnabled", false);
			oViewModel.setProperty("/bCopyVisible", oTextObjectController.supportsCopy());

			oViewModel.setProperty("/bMoveEnabled", false);

			oViewModel.setProperty("/bVersionVisible", false);

			oViewModel.setProperty("/bPeriodSelectorVisible", false);
			oViewModel.setProperty("/bPeriodSelectorEnabled", false);
		},

		switchToDisplayMode: function(oViewModel, bRunningInDialog, oTextObjectController) {
			oViewModel.setProperty("/bRunningInDialog", bRunningInDialog);
			oViewModel.setProperty("/bNewMode", false);
			oViewModel.setProperty("/bVersionDisplayed", false);
			oViewModel.setProperty("/bEditable", false);
			oViewModel.setProperty("/bShowRightSideToolbar", true);
			oViewModel.setProperty("/bShowFullUrlLinkButton", oTextObjectController.supportsFullUrlCopy());

			if (bRunningInDialog) {
				oViewModel.setProperty("/bCloseVisible", true);
				oViewModel.setProperty("/bBackVisible", false);
				oViewModel.setProperty("/bCancelEditVisible", false);
				oViewModel.setProperty("/bCancelCreateVisible", false);

				oViewModel.setProperty("/bEditEnabled", true);
				oViewModel.setProperty("/bEditVisible", true);

				oViewModel.setProperty("/bDeleteVisible", true);
				oViewModel.setProperty("/bDeleteEnabled", true);

				oViewModel.setProperty("/bSaveVisible", false);
				oViewModel.setProperty("/bCreateVisible", false);

				oViewModel.setProperty("/bLimitAccessEnabled", true);
				oViewModel.setProperty("/bShareEnabled", true);
				oViewModel.setProperty("/bShareVisible", oTextObjectController.supportsSharingToOtherOrgUnit());

				oViewModel.setProperty("/bCopyEnabled", true);
				oViewModel.setProperty("/bCopyVisible", oTextObjectController.supportsCopy());

				oViewModel.setProperty("/bMoveEnabled", true);

				oViewModel.setProperty("/bVersionVisible", true);

				oViewModel.setProperty("/bPeriodSelectorVisible", false);
				oViewModel.setProperty("/bPeriodSelectorEnabled", false);
			} else {
				oViewModel.setProperty("/bCloseVisible", false);
				oViewModel.setProperty("/bBackVisible", true);
				oViewModel.setProperty("/bCancelEditVisible", false);
				oViewModel.setProperty("/bCancelCreateVisible", false);

				oViewModel.setProperty("/bEditEnabled", true);
				oViewModel.setProperty("/bEditVisible", true);

				oViewModel.setProperty("/bDeleteVisible", true);
				oViewModel.setProperty("/bDeleteEnabled", true);

				oViewModel.setProperty("/bSaveVisible", false);
				oViewModel.setProperty("/bCreateVisible", false);

				oViewModel.setProperty("/bLimitAccessEnabled", true);
				oViewModel.setProperty("/bShareEnabled", true);
				oViewModel.setProperty("/bShareVisible", oTextObjectController.supportsSharingToOtherOrgUnit());

				oViewModel.setProperty("/bCopyEnabled", true);
				oViewModel.setProperty("/bCopyVisible", oTextObjectController.supportsCopy());

				oViewModel.setProperty("/bMoveEnabled", true);

				oViewModel.setProperty("/bVersionVisible", true);

				oViewModel.setProperty("/bPeriodSelectorVisible", true);
				oViewModel.setProperty("/bPeriodSelectorEnabled", true);
			}
		},

		switchToNewMode: function(oViewModel, bRunningInDialog, oTextObjectController) {
			oViewModel.setProperty("/bRunningInDialog", bRunningInDialog);
			oViewModel.setProperty("/bNewMode", true);
			oViewModel.setProperty("/bVersionDisplayed", false);
			oViewModel.setProperty("/bEditable", true);
			oViewModel.setProperty("/bShowRightSideToolbar", false);
			oViewModel.setProperty("/bShowFullUrlLinkButton", false);

			if (bRunningInDialog) {
				oViewModel.setProperty("/bCloseVisible", false);
				oViewModel.setProperty("/bBackVisible", false);
				oViewModel.setProperty("/bCancelEditVisible", false);
				oViewModel.setProperty("/bCancelCreateVisible", true);

				oViewModel.setProperty("/bEditEnabled", false);
				oViewModel.setProperty("/bEditVisible", false);

				oViewModel.setProperty("/bDeleteVisible", false);
				oViewModel.setProperty("/bDeleteEnabled", false);

				oViewModel.setProperty("/bSaveVisible", false);
				oViewModel.setProperty("/bCreateVisible", true);

				oViewModel.setProperty("/bLimitAccessEnabled", false);
				oViewModel.setProperty("/bShareEnabled", false);
				oViewModel.setProperty("/bShareVisible", oTextObjectController.supportsSharingToOtherOrgUnit());

				oViewModel.setProperty("/bCopyEnabled", false);
				oViewModel.setProperty("/bCopyVisible", oTextObjectController.supportsCopy());

				oViewModel.setProperty("/bMoveEnabled", false);

				oViewModel.setProperty("/bVersionVisible", false);

				oViewModel.setProperty("/bPeriodSelectorVisible", false);
				oViewModel.setProperty("/bPeriodSelectorEnabled", false);
			} else {
				oViewModel.setProperty("/bCloseVisible", false);
				oViewModel.setProperty("/bBackVisible", false);
				oViewModel.setProperty("/bCancelEditVisible", false);
				oViewModel.setProperty("/bCancelCreateVisible", true);

				oViewModel.setProperty("/bEditEnabled", false);
				oViewModel.setProperty("/bEditVisible", false);

				oViewModel.setProperty("/bDeleteVisible", false);
				oViewModel.setProperty("/bDeleteEnabled", false);

				oViewModel.setProperty("/bSaveVisible", false);
				oViewModel.setProperty("/bCreateVisible", true);

				oViewModel.setProperty("/bLimitAccessEnabled", false);
				oViewModel.setProperty("/bShareEnabled", false);
				oViewModel.setProperty("/bShareVisible", oTextObjectController.supportsSharingToOtherOrgUnit());

				oViewModel.setProperty("/bCopyEnabled", false);
				oViewModel.setProperty("/bCopyVisible", oTextObjectController.supportsCopy());

				oViewModel.setProperty("/bMoveEnabled", false);

				oViewModel.setProperty("/bVersionVisible", false);

				oViewModel.setProperty("/bPeriodSelectorVisible", true);
				oViewModel.setProperty("/bPeriodSelectorEnabled", false);
			}
		},

		//only the back button or close button are enabled.
		//this is the failsafe mode when the validity range of the text object changed
		switchToReadOnlyMode: function(oViewModel, bRunningInDialog, oTextObjectController) {
			oViewModel.setProperty("/bRunningInDialog", bRunningInDialog);
			oViewModel.setProperty("/bNewMode", false);
			oViewModel.setProperty("/bVersionDisplayed", false);
			oViewModel.setProperty("/bEditable", false);
			oViewModel.setProperty("/bShowRightSideToolbar", false);
			oViewModel.setProperty("/bShowFullUrlLinkButton", oTextObjectController.supportsFullUrlCopy());

			if (bRunningInDialog) {
				oViewModel.setProperty("/bCloseVisible", true);
				oViewModel.setProperty("/bBackVisible", false);
				oViewModel.setProperty("/bCancelEditVisible", false);
				oViewModel.setProperty("/bCancelCreateVisible", false);

				oViewModel.setProperty("/bEditEnabled", false);
				oViewModel.setProperty("/bEditVisible", true);

				oViewModel.setProperty("/bDeleteVisible", false);
				oViewModel.setProperty("/bDeleteEnabled", false);

				oViewModel.setProperty("/bSaveVisible", false);
				oViewModel.setProperty("/bCreateVisible", false);

				oViewModel.setProperty("/bLimitAccessEnabled", false);
				oViewModel.setProperty("/bShareEnabled", false);
				oViewModel.setProperty("/bShareVisible", oTextObjectController.supportsSharingToOtherOrgUnit());

				oViewModel.setProperty("/bCopyEnabled", false);
				oViewModel.setProperty("/bCopyVisible", oTextObjectController.supportsCopy());

				oViewModel.setProperty("/bMoveEnabled", false);

				oViewModel.setProperty("/bVersionVisible", false);

				oViewModel.setProperty("/bPeriodSelectorVisible", false);
				oViewModel.setProperty("/bPeriodSelectorEnabled", false);
			} else {
				oViewModel.setProperty("/bCloseVisible", false);
				oViewModel.setProperty("/bBackVisible", true);
				oViewModel.setProperty("/bCancelEditVisible", false);
				oViewModel.setProperty("/bCancelCreateVisible", false);

				oViewModel.setProperty("/bEditEnabled", false);
				oViewModel.setProperty("/bEditVisible", true);

				oViewModel.setProperty("/bDeleteVisible", false);
				oViewModel.setProperty("/bDeleteEnabled", false);

				oViewModel.setProperty("/bSaveVisible", false);
				oViewModel.setProperty("/bCreateVisible", false);

				oViewModel.setProperty("/bLimitAccessEnabled", false);
				oViewModel.setProperty("/bShareEnabled", false);
				oViewModel.setProperty("/bShareVisible", oTextObjectController.supportsSharingToOtherOrgUnit());

				oViewModel.setProperty("/bCopyEnabled", false);
				oViewModel.setProperty("/bCopyVisible", oTextObjectController.supportsCopy());

				oViewModel.setProperty("/bMoveEnabled", false);

				oViewModel.setProperty("/bVersionVisible", false);

				oViewModel.setProperty("/bPeriodSelectorVisible", false);
				oViewModel.setProperty("/bPeriodSelectorEnabled", false);
			}
		}
	});

});