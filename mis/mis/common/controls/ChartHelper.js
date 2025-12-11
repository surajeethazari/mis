sap.ui.define(["./library", "sap/ui/thirdparty/d3", "sap/ui/base/Object", "sap/base/Log"], function(library, d3, BaseObject, Log) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/* eslint-disable no-unused-vars */
	let fnRound4 = function(fValue) {
		return parseFloat((fValue).toFixed(4), 10);
	};
	/* eslint-enable no-unused-vars */


	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let ChartHelper = BaseObject.extend("mis/common/controls/ChartHelper", {});

	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////


	/**
	 * Creates ISOLine-Paths for the Risk Chart. The paths will be drawn in the order of the line-property-array,
	 * make sure overlapping paths are drawn in the right order.
	 * 
	 * @param {map} mOptions - Map containing the options for the isoline.
	 * @param {Number} mOptions.minX - Minimal value on the X-scale of the chart (value, not SVG coordinate)
	 * @param {Number} mOptions.maxX - Maximum value on the X-scale of the chart (value, not SVG coordinate)
	 * @param {Number} mOptions.minY - Minimal value on the Y-scale of the chart (value, not SVG coordinate)
	 * @param {Number} mOptions.maxY - Maximum value on the Y-scale of the chart (value, not SVG coordinate)
	 * @param {map[]} mOptions.lines - Array of line info maps. Must have two properties: "value", the value of the line, and "color", the fill-color for the ISOLine path
	 * @param {d3.scale} mOptions.scaleX - The D3 scale-function of the X-scale.
	 * @param {d3.scale} mOptions.scaleY - The D3 scale-function of the Y-scale.
	 * @param {xxx} mOptions.steps - Number of steps to use in the path. More Steps equal higher precision. When an interpolation is used, fewer steps equal higher smoothing.
	 * @param {string} [mOptions.interpolation] - Interpolation used for drawing the line. Standard splines can be achieved by using "basis". 
	 * 				   Possible D3 interpolate values: 'linear','step-before','step-after','basis','basis-open','basis-closed','bundle','cardinal','cardinal-open','cardinal-closed','monotone'
	 * @param {int} [mOptions.transitionDuration] - Duration of the transition when changing line values
	 * @param {xxx} [mOptions.domainX] - Domain of the X-Scale. When given the steps are proportional to this domain. Otherwise the steps will be calculated for a linear scale.
	 * @returns {void}
	 * @public
	 */
	ChartHelper.addIsoLines = function(mOptions) {
		let fMinX = mOptions.scaleX(mOptions.minX);
		let fMaxX = mOptions.scaleX(mOptions.maxX);
		// let fMinY = mOptions.scaleY(mOptions.minY);

		let fnIsoScaleY = ChartHelper._fnIsoLineY.bind(null, mOptions);


		// Close path to fill the whole chart

		let oLines = mOptions.d3Selection.selectAll(".isoLine").data(mOptions.lines);
		oLines.exit().remove();
		oLines.enter()
			.append("path")
			.classed("isoLine", true)
			.attr("stroke", "none");
		if (mOptions.transitionDuration > 0) {
			oLines = oLines
				.transition()
				.duration(mOptions.transitionDuration);
		}
		oLines
			.attr("fill", function(mLine) {
				return mLine.color;
			})
			.attr("d", function(mLine) {
				let aDomainValues;
				if (mOptions.domainX) {
					let iSteps = Math.ceil(mOptions.steps / mOptions.domainX.length);
					aDomainValues = ChartHelper.interpolateArray(mOptions.domainX, iSteps);
				} else {
					aDomainValues = ChartHelper._createXValues(mOptions);
				}
				let fMaxY = mOptions.scaleY(mLine.value >= 0 ? mOptions.maxY : mOptions.minY);

				let sPathCompletion =
					"L" + fMaxX + "," + fnIsoScaleY(mLine.value, mLine.value) + "L" + fMaxX + "," + fMaxY + "L" + fMinX +
					"," + fMaxY;

				let fnLineY = d3.svg.line().x(mOptions.scaleX).y(fnIsoScaleY.bind(null, mLine.value));
				if (mOptions.interpolation) {
					fnLineY = fnLineY.interpolate(mOptions.interpolation);
				}

				return fnLineY(aDomainValues) + sPathCompletion;
			});
	};

	ChartHelper.map2Array = function(mMap) {
		let aArray = [];

		let aKeys = Object.keys(mMap);
		for (let i = 0; i < aKeys.length; ++i) {
			let iKey = parseInt(aKeys[i], 10);
			/* eslint-disable eqeqeq */
			if (iKey != aKeys[i]) {
				Log.error(
					"[ChartHelper.map2Array] Cannot convert map key \"" + aKeys[i] + "\" to integer. Skipping."
				);
				continue;
			}
			/* eslint-enable eqeqeq */

			aArray[aKeys[i]] = mMap[aKeys[i]];
		}

		return aArray;
	};


	ChartHelper.domainRange = function(aDomainValues, iRangeMin, iRangeMax) {
		let iRangeRange = iRangeMax - iRangeMin;
		let iStep = iRangeRange / (aDomainValues.length - 1);

		let aRangeValues = [];
		for (let i = 0; i < aDomainValues.length; i++) {
			aRangeValues.push(iRangeMin + (i * iStep));
		}

		return aRangeValues;
	};

	ChartHelper.createArray = function(iLength, vValue) {
		let aArray = [];
		for (let i = 0; i < iLength; ++i) {
			aArray.push(vValue);
		}
		return aArray;
	};


	ChartHelper.interpolateArray = function(aArray, iSteps) {
		// [0, 1, 5, 10, 15, 25, 40, 60, 100],
		let aInterPolated = [];
		let fTwo;

		for (let i = 1; i < aArray.length; ++i) {
			let fOne = aArray[i - 1];
			fTwo = aArray[i];
			let fStep = (fTwo - fOne) / iSteps;

			for (let n = 0; n < iSteps; ++n) {
				aInterPolated.push(fOne + (n * fStep));
			}

		}
		aInterPolated.push(fTwo);

		return aInterPolated;
	};

	// OSS 221195
	ChartHelper.roundToTwo = function(num) {
		return +(Math.round(num + "e+2") + "e-2");
	};

	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	ChartHelper._fnIsoLineY = function(mOptions, fLineValue, fValue) {
		let fMaxY = mOptions.maxY;
		let fMinY = mOptions.minY;
		if (fMinY > fMaxY) {
			fMaxY = mOptions.minY;
			fMinY = mOptions.maxY;
		}

		let fIsoValue = (fLineValue / fValue) / (mOptions.maxX - mOptions.minX);

		if (fIsoValue > fMaxY) {
			fIsoValue = fMaxY;
		} else if (fIsoValue < fMinY) {
			fIsoValue = fMinY;
		}

		return mOptions.scaleY(fIsoValue);
	};


	ChartHelper._createXValues = function(mOptions) {
		let fMinValue = mOptions.minX;
		let fMaxValue = mOptions.maxX;
		let iSteps = mOptions.steps;

		let fStep = (fMaxValue - fMinValue) / (iSteps - 1);

		let aValues = [];
		for (let i = 0; i < iSteps; ++i) {
			aValues.push(fMinValue + (i * fStep).toFixed(4));
		}
		return aValues;
	};


	return ChartHelper;

});