sap.ui.define([
	"sap/ui/base/EventProvider",
	"sap/m/Button"
], function(EventProvider,
	Button
) {
	"use strict";

	/*
		this class handles the dynamically created footer buttons for a sap.m.Wizard
	 */
	return EventProvider.extend("mis.features.indicatorVariant.WizardButtonHelper", {

		// /////////////////////////////////////////////////////////////////////////////
		// /// Initialization
		// /////////////////////////////////////////////////////////////////////////////

		/**
		 * creates an instance of the WizardButtonHelper.
		 * @param  {[type]} iStepCount     number of steps in the wizard (5 -> 5 steps)
		 * @param  {[type]} bUseReviewStep uses a review step or not (false -> no review button)
		 * @param  {object} oTexts the texts to set for the buttons	{sBack: "", sStep: "", sReview: "", sFinish: "", sCancel: ""}
		 */
		constructor: function(iStepCount, bUseReviewStep, oTexts) {
			// call the base constructor
			EventProvider.apply(this);

			this._bUseReviewStep = bUseReviewStep;
			this._iStepCount = iStepCount;
			this._oButtons = this._createButtons(iStepCount, bUseReviewStep, oTexts);
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Fire Events
		// /////////////////////////////////////////////////////////////////////////////

		_fireNextStep: function() {
			this.fireEvent("nextStep");
		},

		_fireSwitchToReview: function() {
			this.fireEvent("switchToReview");
		},

		_fireCancel: function() {
			this.fireEvent("cancel");
		},

		_fireFinish: function() {
			this.fireEvent("finish");
		},

		_fireBack: function() {
			this.fireEvent("back");
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Private Methods
		// /////////////////////////////////////////////////////////////////////////////

		/*
			create the buttons depending on count and review step
		 */
		_createButtons: function(iStepCount, bUseReviewStep, oTexts) {
			let oButtons = {};

			let oBackButton = new Button({
				text: oTexts.sBack,
				press: this._onBackPressed.bind(this)
			});
			oButtons.back = oBackButton;

			for (let i = 0; i < iStepCount - 1; i++) {
				let oStepButton = new Button({
					text: oTexts.sStep + " " + (i + 2),
					press: this._onStepPressed.bind(this)
				});
				let sButtonKey = "step" + (i + 2);
				oButtons[sButtonKey] = oStepButton;
			}

			if (bUseReviewStep === true) {
				let oReviewButton = new Button({
					text: oTexts.sReview,
					press: this._onReviewPressed.bind(this)
				});
				oButtons.review = oReviewButton;
			}

			let oFinishButton = new Button({
				text: oTexts.sFinish,
				press: this._onFinishPressed.bind(this)
			});
			oButtons.finish = oFinishButton;

			let oCancelButton = new Button({
				text: oTexts.sCancel,
				press: this._onCancelPressed.bind(this)
			});
			oButtons.cancel = oCancelButton;


			return oButtons;
		},

		/*
			event handler when the user clicked on the back button
		 */
		_onBackPressed: function() {
			this._fireBack();
		},

		/*
			event handler when the user clicked on the stepX button
		 */
		_onStepPressed: function() {
			this._fireNextStep();
		},

		/*
			event handler when the user clicked on the review button
		 */
		_onReviewPressed: function() {
			this._fireSwitchToReview();
		},

		/*
			event handler when the user clicked on the cancel button
		 */
		_onCancelPressed: function() {
			this._fireCancel();
		},

		/*
			event handler when the user clicked on the finish button
		 */
		_onFinishPressed: function() {
			this._fireFinish();
		},

		/**
		 * set all buttons to invisible to have a clean start to set the visiblity
		 */
		_resetButtonVisibilities: function() {
			for (let i in this._oButtons) {
				if (this._oButtons.hasOwnProperty(i)) {
					this._oButtons[i].setVisible(false);
				}
			}
		},

		// /////////////////////////////////////////////////////////////////////////////
		// /// Public Methods
		// /////////////////////////////////////////////////////////////////////////////

		/*
			get all buttons in an array
		 */
		getButtons: function() {
			let aButons = [];
			for (let i in this._oButtons) {
				if (this._oButtons.hasOwnProperty(i)) {
					aButons.push(this._oButtons[i]);
				}
			}
			return aButons;
		},

		/*
			adjust the visibility of the buttons depending on the current step and if the review step is active
		 */
		adjustButtons: function(iCurrentStep, bReviewStepIsActive, bNextStepVisible) {
			this._resetButtonVisibilities();
			//cancel is always visible
			this._oButtons.cancel.setVisible(true);

			if (iCurrentStep > 1) {
				this._oButtons.back.setVisible(true);
			}

			if (bReviewStepIsActive) {
				//show only "back" and "finish" buttons
				this._oButtons.finish.setVisible(true);
				return;
			}

			if (iCurrentStep === this._iStepCount) {
				//show review button in last step
				this._oButtons.review.setVisible(true);
				return;
			}

			let sStep = "step" + (iCurrentStep + 1);
			this._oButtons[sStep].setVisible(bNextStepVisible);
		}

	});

});