sap.ui.define([
	"../library", "mis/common/util/MISDevice", "mis/common/models/ErrorHandler", "sap/m/MessageBox"
], function(
	library, MISDevice, ErrorHandler, MessageBox
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	class ValidationHelper {

		static getInstance() {
			return ValidationHelper._instance;
		}

		static initialize(oODataModel, oI18NModel) {
			ValidationHelper._instance = new ValidationHelper(oODataModel, oI18NModel);
		}

		constructor(oODataModel, oI18NModel) {
			this._oModel = oODataModel;
			this._oI18NModel = oI18NModel;
			this._oI18NBundle = oI18NModel.getResourceBundle();
		}

		////////////////////////////////////////////// Getter and Setter //////////////////////////////////////////////

		//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

		// Specialized Methods that contain knownledge about the object being checked
		async activityHasDutySegregation(mData, oContext, oI18NBundle) {
			let bValid = true;

			const sOwnerID = mData.Owner;
			const sResponsibleID = mData.PersonResp;
			const aContributorIDs = mData.Contributors.map(mUser => mUser.UserID);

			// Current solution: Only check for segregation of duty when the fields are filled
			if (!sOwnerID) {
				return true;
			}

			if (sResponsibleID && sResponsibleID === sOwnerID) {
				bValid = false;
				ErrorHandler.createErrorForContext(oContext, "Owner", oI18NBundle.getText("assuranceOwnerResponsibleDifferent"));
				ErrorHandler.createErrorForContext(oContext, "PersonResp", oI18NBundle.getText("assuranceResponsibleOwnerDifferent"));
			}

			aContributorIDs.forEach(sContributorID => {
				if (sContributorID === sOwnerID) {
					bValid = false;
					ErrorHandler.createErrorForContext(oContext, "Contributors", oI18NBundle.getText("assuranceOwnerNotContributor"));
				}
			});

			return bValid;
		}



		// Universally usable methods

		async isFilled(mData, sPropertyname, oContext, sErrorMessage) {
			let bValid = true;

			if (!mData[sPropertyname]) {
				bValid = false;
				ErrorHandler.createErrorForContext(oContext, sPropertyname, sErrorMessage);
			}

			return bValid;
		}

		createMessages(aErrorInfos) {
			aErrorInfos.forEach(mErrorInfo => {
				ErrorHandler.createErrorForControl(mErrorInfo.field, mErrorInfo.property, mErrorInfo.message);
			});
		}

		///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

		/////////////////////////////////////////////// Private Methods //////////////////////////////////////////////


	}

	ValidationHelper._instance = null;


	return ValidationHelper;

});