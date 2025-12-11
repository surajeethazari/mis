/* eslint-disable sap-forbidden-window-property, sap-timeout-usage, sap-no-proprietary-browser-api */
window.addEventListener("DOMContentLoaded", function() {
	"use strict";

	const oStarted = new Date();
	// Remove after 30 seconds automatically. By then it must either be loaded or an error occurred
	const iMaxDisplayTime = 30000; // 30s
	const sInitialLoadingText = "The application is loading...";
	const aLoadingTexts = [
		"getting your data...",
		"preparing Overview...",
		"loading Actions and Risks...",
		"loading Strategic Objectives...",
		"loading Indicators...",
		"loading Organizational Units...",
		"preparing \"My Area\"...",
		"just a moment...",
		"taking care of business..."
	];



	function fnAppendAnything(oElement, vAnything) {
		if (Array.isArray(vAnything)) {
			vAnything.forEach(fnAppendAnything.bind(null, oElement));
		} else if (vAnything instanceof window.HTMLElement) {
			oElement.appendChild(vAnything);
		} else if (typeof vAnything === "string") {
			const oSubElement = window.document.createElement("div");
			oSubElement.textContent = vAnything;
			oElement.appendChild(oSubElement);
		}
	}

	function fnCreateElement(sType, sClass, vChildrenOrText) {
		const oElement = window.document.createElement(sType);
		oElement.className = sClass;
		fnAppendAnything(oElement, vChildrenOrText);
		return oElement;
	}

	function fnShuffle(aValues) {
		var iCurrent = aValues.length,
			vTemp, iRand;
		while (iCurrent !== 0) {
			iRand = Math.floor(Math.random() * iCurrent);
			iCurrent -= 1;
			vTemp = aValues[iCurrent];
			aValues[iCurrent] = aValues[iRand];
			aValues[iRand] = vTemp;
		}
		return aValues;
	}

	function fnGenerateTextAnimationKeyFrames(iNumber) {
		let sAnimation = "";

		const fStep = 100 / iNumber;
		let iCurrent = 0;

		while (iCurrent <= iNumber) {
			sAnimation += Math.floor(iCurrent * fStep) + "% { margin-top: -" + (iCurrent * (22 + 10)) + "px; }";
			iCurrent++;
		}

		return sAnimation;
	}

	const aTexts = [sInitialLoadingText].concat(fnShuffle(aLoadingTexts));

	const oStyle = window.document.createElement("style");
	oStyle.textContent = "" +
		"html, body { " +
		"overflow: hidden;" +
		"} " +
		".misSplashScreenBG { " +
		"position: absolute;" +
		"top: 0;" +
		"bottom: 0;" +
		"left: 0;" +
		"right: 0;" +
		"background-color: white;" +
		"transition: opacity 1s ease;" +
		"z-index: 19998; /* Higher than the UI5 BusyIndicator */" +
		"} " +

		".misSplashScreen { " +
		"position: fixed;" +
		"top: 0;" +
		"bottom: 0;" +
		"left: 0;" +
		"right: 0;" +
		"background-color: transparent;" +
		"display: flex;" +
		"justify-content: center;" +
		"align-items: center;" +
		"transition: opacity 1s ease;" +
		"z-index: 19999; /* Higher than the UI5 BusyIndicator and the Background */ " +
		"} " +

		".misSplashScreenContent { " +
		"width: 100%;" +
		"height: 250px;" +
		"display: flex;" +
		"flex-direction: column;" +
		"justify-content: space-around;" +
		"align-items: center;" +
		"box-sizing: border-box;" +
		"} " +
		".misSplashScreenContent > div {" +
		"font-size: 18px;" +
		"font-family: Verdana;" +
		"margin: 0 24px;" +
		"text-align: center;" +
		"} " +

		".misSplashScreenContentAnimation {" +
		"background-image: url(" + window.document.querySelector("#misSplashscreen").dataset.imgurl + ");" +
		"background-size: contain;" +
		"background-repeat: no-repeat;" +
		"background-position: center;" +
		"width: 150px;" +
		"height: 150px;" +
		"} " +
		".misSplashScreenTextContainer {" +
		"display: block;" +
		"height: 27px;" +
		"padding-top: 3px;" +
		"overflow: hidden;" +
		"}" +
		".misSplashScreenTexts {" +
		"animation-name: misSplashScreenTextAnimation;" +
		"animation-duration: " + (aTexts.length * 3) + "s;" +
		"animation-delay: 2s;" +
		"animation-timing-function: step-end;" +
		"animation-fill-mode: forwards;" +
		"animation-iteration-count: infinite;" +
		"" +
		"}" +
		".misSplashScreenTexts > div {" +
		"margin-bottom: 10px" +
		"}" +

		"@keyframes misSplashScreenTextAnimation {" +
		fnGenerateTextAnimationKeyFrames(aTexts.length) +
		"} " +
		"";

	window.document.head.appendChild(oStyle);


	const oSplashscreenBG = fnCreateElement("div", "misSplashScreenBG");
	const oSplashscreen = fnCreateElement("div", "misSplashScreen");
	const oAnimation = fnCreateElement("div", "misSplashScreenContentAnimation");
	const oTextContainer = fnCreateElement("div", "misSplashScreenTextContainer", fnCreateElement("div", "misSplashScreenTexts",
		aTexts));
	const oContent = fnCreateElement("div", "misSplashScreenContent", [oAnimation, oTextContainer]);


	oSplashscreen.appendChild(oContent);
	window.document.body.appendChild(oSplashscreenBG);
	window.document.body.appendChild(oSplashscreen);


	let bActive = true;

	const fnRemove = function() {
		if (bActive) {
			oSplashscreenBG.style["opacity"] = "0";
			oSplashscreen.style["opacity"] = "0";

			oSplashscreen.addEventListener("transitionend", function() {
				oSplashscreenBG.parentElement.removeChild(oSplashscreenBG);
				oSplashscreen.parentElement.removeChild(oSplashscreen);
				oStyle.parentElement.removeChild(oStyle);
				bActive = false;
			});
		}
	};

	let fnCheck;
	fnCheck = function() {
		if (window.document.querySelector(".sapMDialog.sapMMessageBoxError.sapMDialogOpen")) {
			// Error shown
			fnRemove();
		} else if (
			window.sap && window.mis && window.mis.common && window.mis.common.controls &&
			!window.document.querySelector(".sapUiLocalBusyIndicator") &&
			!window.document.querySelector("#sap-ui-blocklayer-popup") &&
			new Date() - oStarted > 3000
		) {
			// Everything loaded, but no busy indicator
			fnRemove();
		} else if (new Date() - oStarted > iMaxDisplayTime) {
			fnRemove();
		} else {
			window.setTimeout(fnCheck, 500);
		}
	};

	window.setTimeout(function() {
		oSplashscreenBG.addEventListener("click", fnRemove);
	}, 5000);
	window.setTimeout(fnCheck, 500);
});