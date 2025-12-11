sap.ui.define([
	"../library",
	"sap/ui/core/Element",
	"sap/m/Table",
	"sap/m/Column",
	"sap/m/Label",
	"sap/ui/core/Icon",
	"sap/ui/model/Context",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/FilterOperator",
	"mis/common/controls/reportvariables/ReportVariableRow",
	"mis/common/models/ODataHelper",
	"mis/common/constants/constants",
	"sap/base/Log",
	"mis/common/models/ErrorHandler"
], function(
	library, Element, Table, Column, Label, Icon, Context, JSONModel, FilterOperator, ReportVariableRow,
	ODataHelper, constants, Log, ErrorHandler
) {
	"use strict";


	/////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////


	/////////////////////////////////////////////// "Private" Classes //////////////////////////////////////////////


	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////


	function assert(bCondition, sMessage) {
		if (!bCondition) {
			Log.error("[ASSERT] " + sMessage);
		}
	}

	function assertVariable(mVariable) {
		// Just a collection of things I think are true about variables

		let iVarType = parseInt(mVariable.VarType, 10);
		assert(iVarType >= 1 && iVarType <= 5, "VarType between 1 and 5. Is: " + iVarType);

		let iEntryType = parseInt(mVariable.EntryType, 10);
		assert(iEntryType >= 0 && iEntryType <= 2, "EntryType between 0 and 2. Is: " + iEntryType);

		let sSelectionType = mVariable.SelectionType;
		assert(["I", "M", "P", "S"].indexOf(sSelectionType) > -1, "SelectionType one of I M P S. Is: " + sSelectionType);

		let sDataType = mVariable.DataType;
		let aKnownDataTypes = [
			"DEC", "INT4", "CURR", "CUKY", "QUAN", "UNIT", "FLTP", "NUMC", "CHAR", "LCHR", "STRING", "DATS", "ACCP", "TIMS"
		];
		assert(
			aKnownDataTypes.indexOf(sDataType) > -1,
			"DataType is a known type (\"" + aKnownDataTypes.join("\", \"") + "\"). Is: " + sDataType
		);

		assert(iVarType !== 4 || sSelectionType === "P", "Invalid SlectionType for Formula Type. Type is: " + sSelectionType);
		assert(iVarType !== 3 || sSelectionType === "P", "Invalid SlectionType for Text Type. Type is: " + sSelectionType);

		// Unsinn?
		// assert(iVarType !== 5 || sSelectionType === "S", "Only Single Value for Hierarchy Type. Type is: " + sSelectionType);

		let aQueryValues = mVariable.QueryValues;
		assert(sSelectionType !== "P" || aQueryValues.length <= 1, "At most one QueryValue for SelectionType P. Are: " +
			aQueryValues.length);
		assert(sSelectionType !== "I" || aQueryValues.length <= 1, "At most one QueryValue for SelectionType I. Are: " +
			aQueryValues.length);

	}


	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let ReportVariables = Table.extend("mis.common.controls.reportvariables.ReportVariables", {
		metadata: {
			properties: {
				variablePath: {
					type: "string",
					defaultValue: null
				},
				reportTechnologyId: {
					type: "string",
					defaultValue: null
				},
				reportId: {
					type: "string",
					defaultValue: null
				},
				alwaysAllowModification: {
					type: "boolean",
					defaultValue: false
				},
				allowModificationFlagChange: {
					type: "boolean",
					defaultValue: true
				},
				allowManualVariableChange: {
					type: "boolean",
					defaultValue: true
				},
				showPeriodVariableColumn: {
					type: "boolean",
					defaultValue: false
				},
				allowPeriodVariableChange: {
					type: "boolean",
					defaultValue: true
				},
				editable: {
					type: "boolean",
					defaultValue: true
				},
				columnValueName: {
					type: "string",
					defaultValue: "Default Value"
				},
				columnValueTooltip: {
					type: "string",
					defaultValue: "Default Value"
				},
				reportTemplateMode: {
					type: "boolean",
					defaultValue: false
				},
				showHiddenVarColumn: {
					type: "boolean",
					defaultValue: false
				}
			},
			aggregations: {
				dialog: {
					type: "sap.ui.core.Control",
					multiple: false
				}
			},
			events: {
				busyStateChange: {}, // the busy state of the control changed,
				dataReceived: {}
			}
		},

		renderer: "sap.m.TableRenderer"
	});

	/////////////////////////////////////////////// Static Functions ///////////////////////////////////////////////

	/**
	 * @static Cache spans all ReportVariables instances
	 */
	ReportVariables._queryVariableCache = {};
	ReportVariables.readOdata = function(oODataModel, sVariablePath) {
		let iTime = Date.now() - 2000; // Only read after some time has passed - gets rid of duplicate requests
		if (!ReportVariables._queryVariableCache[sVariablePath] || ReportVariables._queryVariableCache[sVariablePath].time <
			iTime) {
			ReportVariables._queryVariableCache[sVariablePath] = {
				time: Date.now(),
				promise: new Promise(function(fnResolve, fnReject) {
					oODataModel.read(sVariablePath, {
						urlParameters: {
							"$expand": "QueryValues,QueryDefaultValues"
						},
						success: fnResolve,
						error: fnReject
					});
				})
			};
		}

		return ReportVariables._queryVariableCache[sVariablePath].promise;
	};


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ReportVariables.prototype.init = function() {
		Table.prototype.init.apply(this, arguments);

		this._pv = null;
		this._newPv = undefined;

		this._queryVariables = [];
		this._localVariables = [];

		this._originalQueryVariables = [];
		this._bVariablesChanged = false;

		this.setBusyIndicatorDelay(300);

		this.addStyleClass("misReportVariables");

		// Bind this method once so we can remove it from event handlers again
		this.onPeriodVariableSelectedBound = this.onPeriodVariableSelected.bind(this);

		this._rowTemplate = new ReportVariableRow();
		this._rowTemplate.attachRemove(this.onRowRemoved.bind(this));

		this._model = new JSONModel();
		this._model.setSizeLimit(9999);

		this.resetData();

		// We need to set this model twice so we can keep two binding contexts, one for the specific Variable and one
		// for all Variables, so the related variables can be reached by the valueHelp controls
		this.setModel(this._model, "allVariables");
		this.setModel(this._model, "variable");


		this._stateModel = new JSONModel({
			editable: this.getEditable(),
			allowPeriodVariableChange: this.getAllowPeriodVariableChange(),
			allowManualVariableChange: this.getAllowManualVariableChange(),
			reportTechnologyId: this.getReportTechnologyId()
		});
		this.setModel(this._stateModel, "state");


		this._createColumns();

	};


	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////


	ReportVariables.prototype.setVariablePath = function(sVariablePath) {
		this.setProperty("variablePath", sVariablePath);
		this._refreshBinding();
	};

	ReportVariables.prototype.setReportTechnologyId = function(sId) {
		let vReturn = this.setProperty("reportTechnologyId", sId, true);
		this._stateModel.setProperty("/reportTechnologyId", sId);
		this._refreshBinding();
		return vReturn;
	};

	ReportVariables.prototype.setReportId = function(sId) {
		let vReturn = this.setProperty("reportId", sId, true);
		this._refreshBinding();
		return vReturn;
	};

	ReportVariables.prototype.setVisible = function(bVisible) {
		let vReturn = Table.prototype.setVisible.apply(this, arguments);
		this._refreshBinding();
		return vReturn;
	};

	ReportVariables.prototype.setShowPeriodVariableColumn = function(bShowPeriodVariableColumn) {
		let vReturn = this.setProperty("showPeriodVariableColumn", bShowPeriodVariableColumn, true);

		// Reset IsPeriodVariable
		if (!this.getProperty("showPeriodVariableColumn") && this.getAllowPeriodVariableChange()) {
			let mData = this._model.getData();
			if (mData && Array.isArray(mData.QueryVariables)) {
				for (let i = 0; i < mData.QueryVariables.length; ++i) {
					mData.QueryVariables[i].IsPeriodVariable = false;
				}
				this._newPv = null;
				this._model.setData(mData);
			}
		}

		this._rebindItems();
		return vReturn;
	};

	ReportVariables.prototype.setEditable = function(bEditable) {
		let vReturn = this.setProperty("editable", bEditable, true);
		this._stateModel.setProperty("/editable", bEditable);
		this._rebindItems();
		return vReturn;
	};


	ReportVariables.prototype.setAllowModificationFlagChange = function(bAllowModificationFlagChange) {
		let vReturn = this.setProperty("allowModificationFlagChange", bAllowModificationFlagChange, true);
		this._rebindItems();
		return vReturn;
	};


	ReportVariables.prototype.setAllowPeriodVariableChange = function(bAllowPeriodVariableChange) {
		let vReturn = this.setProperty("allowPeriodVariableChange", bAllowPeriodVariableChange, true);
		this._stateModel.setProperty("/allowPeriodVariableChange", bAllowPeriodVariableChange);
		this._rebindItems();
		return vReturn;
	};

	ReportVariables.prototype.setAllowManualVariableChange = function(bAllowManualVariableChange) {
		let vReturn = this.setProperty("allowPeriodVariableChange", bAllowManualVariableChange, true);
		this._stateModel.setProperty("/allowManualVariableChange", bAllowManualVariableChange);
		return vReturn;
	};


	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////



	ReportVariables.prototype.addItem = function(oItem) {
		oItem.attachPeriodVariableSelected(this.onPeriodVariableSelectedBound);
		return Table.prototype.addItem.apply(this, arguments);
	};

	ReportVariables.prototype.insertItem = function(oItem) {
		oItem.attachPeriodVariableSelected(this.onPeriodVariableSelectedBound);
		return Table.prototype.insertItem.apply(this, arguments);
	};

	ReportVariables.prototype.removeItem = function(oItem) {
		oItem.detachPeriodVariableSelected(this.onPeriodVariableSelectedBound);
		return Table.prototype.removeItem.apply(this, arguments);
	};

	ReportVariables.prototype.removeAllItems = function() {
		this.getItems().forEach(function(oItem) {
			oItem.detachPeriodVariableSelected(this.onPeriodVariableSelectedBound);
		}.bind(this));
		return Table.prototype.removeAllItems.apply(this, arguments);
	};

	ReportVariables.prototype.destroyItems = function() {
		// No need to remove event listeners, detroy should take care of that
		return Table.prototype.destroyItems.apply(this, arguments);
	};

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	ReportVariables.prototype.newVariable = function() {
		this._localVariables.push({
			_localID: this._localVariables.length,
			_localVariable: true,
			_queryVariable: false,
			VariableID: "",
			ManualVariable: true,
			SelectionType: "P",
			VarType: "3",
			DataType: "STRING",
			QueryValues: [],
			QueryDefaultValues: []
		});
		this._updateManualVariables();
		this.focusLastEntry();
	};

	ReportVariables.prototype.focusLastEntry = function() {
		this.attachEventOnce("change", function() {
			setTimeout(function() {
				let aItems = this.getItems();
				if (aItems.length > 0) {
					aItems[aItems.length - 1].getCells()[2].focus();
				}
			}.bind(this), 0);
		}.bind(this));
	};

	ReportVariables.prototype.synchronizeWith = function(oOtherInstance) {
		this.setModel(oOtherInstance.getModel("allVariables"), "allVariables");
		this.setModel(oOtherInstance.getModel("variable"), "variable");
	};

	ReportVariables.prototype.getData = function() {
		let mVariables = jQuery.extend(true, {}, this.getModel("allVariables").getData());

		//TODO should we check here if a variable is hidden that no other fields of this let is filled?

		mVariables.QueryVariables.forEach(function(mVariable) {
			if (mVariable.IsPeriodVariable) {
				mVariable.QueryValues = [];
			}
			if (mVariable._localVariable) {
				mVariable.QueryValues.forEach(function(mValue) {
					mValue.VariableID = mVariable.VariableID;
				});
			}
		});

		return ODataHelper.removeProperties(
			["__metadata", "__changed", "_localVariable", "_localID", "_queryVariable", "_fromService"],
			mVariables
		);
	};

	ReportVariables.prototype.haveVariablesChanged = function() {
		return this._bVariablesChanged;
	};

	/*
		used to enforce the refresh of the data inside of the control.
		used when switching a screen from edit mode (textObjectDetail) into display mode after changes were made in edit mode.
	 */
	ReportVariables.prototype.refreshBinding = function() {
		this._refreshBinding();
	};

	/**
	 * Resets the data stored in the internal model, except DS query and DS manual variable information
	 *
	 * @public
	 * @returns {void}
	 */
	ReportVariables.prototype.resetData = function() {
		this._model.setData({
			QueryVariables: [],
			ReportID: null,
			ReportTechnologyID: null,
			_containsManual: false
		});
		this._updateManualVariables();
	};


	/**
	 * Resets the local data for DS queries and variables. There should only be manual data in create mode as editing
	 * of variables and queries is not allowed after creation
	 *
	 * @public
	 * @returns {void}
	 */
	ReportVariables.prototype.resetLocalData = function() {
		this._queryVariables = [];
		this._localVariables = [];
		this._updateManualVariables();
	};

	/**
	 * Resets the control to its original internal state. This can be used when for example the ReportTechnology is
	 * changed or after sending data to the back-end
	 *
	 * @public
	 * @returns {void}
	 */
	ReportVariables.prototype.reset = function() {
		this._queryVariables = [];
		this._localVariables = [];
		this.resetData();
	};



	ReportVariables.prototype.hasPeriodVariableChanged = function() {
		return this._newPv !== undefined && this._pv !== this._newPv;
	};



	ReportVariables.prototype._updateManualVariables = function() {
		let aCurrentVariables = this._model.getProperty("/QueryVariables");

		// Remove all variables that
		//  - Do not come from the back-end
		let aKnownServiceIds = aCurrentVariables.filter(function(mVar) {
			if (this.getReportTemplateMode() === true && this.getEditable() === true) {
				//on report templates only local variables are protected, the other can be changed by the user (e.g. remove a query)
				return mVar._fromService && mVar.ManualVariable;
			} else {
				return mVar._fromService;
			}
		}.bind(this)).map(function(mVar) {
			return mVar.VariableID;
		});

		//  - Are not part of the currently available queries (in this._queryVariables)
		let aKnownQueryIds = this._queryVariables.map(function(mVar) {
			return mVar.VariableID;
		});
		//  - Are not part of the local variables (in this._localVariables)
		let aKnownLocalIds = this._localVariables.map(function(mVar) {
			return mVar._localID;
		});

		//service variables, query variables and local variables are protected
		aCurrentVariables = aCurrentVariables.filter(function(mVar) {
			let bFromService = aKnownServiceIds.indexOf(mVar.VariableID) !== -1;
			let bFromQuery = aKnownQueryIds.indexOf(mVar.VariableID) !== -1;
			let bLocal = aKnownLocalIds.indexOf(mVar._localID) !== -1;
			return bFromService || bFromQuery || bLocal;
		});


		// Add variables that do not already exist
		//  - From queries
		let aCurrentIds = aCurrentVariables.filter(function(mVar) {
			return mVar._localID === undefined;
		}).map(function(mVar) {
			return mVar.VariableID;
		});
		aCurrentVariables = aCurrentVariables.concat(this._queryVariables.filter(function(mVar) {
			// Filter out all that are already in aCurrentVariables
			return aCurrentIds.indexOf(mVar.VariableID) === -1;
		}));
		//  - From local variables
		let aCurrentLocalIds = aCurrentVariables.filter(function(mVar) {
			return mVar._localID !== undefined;
		}).map(function(mVar) {
			return mVar._localID;
		});
		aCurrentVariables = aCurrentVariables.concat(this._localVariables.filter(function(mVar) {
			// Filter out all that are already in aCurrentVariables
			return aCurrentLocalIds.indexOf(mVar._localID) === -1;
		}));


		// Check if local variables are available and set "/_containsManual" to show remove-column
		let bManualVariables = false;
		for (let i = 0; i < aCurrentVariables.length; ++i) {
			if (aCurrentVariables[i].ManualVariable) {
				bManualVariables = true;
				break;
			}
		}
		this._model.setProperty("/_containsManual", bManualVariables);


		this._bVariablesChanged = JSON.stringify(this._originalQueryVariables) != JSON.stringify(aCurrentVariables);


		// Write melted variables back to model
		this._model.setProperty("/QueryVariables", aCurrentVariables);


		// Fire change event to notify the controller
		this.fireChange();
	};


	ReportVariables.prototype.setQueries = function(aQueries) {

		this._queryVariables = [];
		aQueries.forEach(function(mQuery) {
			let aQueryVariables = mQuery.QueryVariables.slice(0);
			aQueryVariables.forEach(function(mVariable) {
				mVariable._queryVariable = true;
			});

			this._queryVariables = this._queryVariables.concat(aQueryVariables);
		}.bind(this));

		this._updateManualVariables();
	};



	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	ReportVariables.prototype.onRowRemoved = function(oEvent) {
		let oContext = oEvent.getParameter("context");
		let oModel = oContext.getModel();
		let sVariableUID = oContext.getProperty("VariableUID");
		let sLocalID = oContext.getProperty("_localID");


		let fnFilter = function(mVariable) {
			if (sLocalID !== undefined) {
				return mVariable._localID !== sLocalID;
			} else {
				return mVariable.VariableUID !== sVariableUID;
			}
		};

		this._localVariables = this._localVariables.filter(fnFilter);

		oModel.setProperty(
			"/QueryVariables",
			oModel.getProperty("/QueryVariables").filter(fnFilter)
		);
	};

	ReportVariables.prototype.onPeriodVariableSelected = function(oEvent) {
		let sPath = oEvent.getSource().getBindingContext("variable").getPath();

		let mData = this._model.getData();
		if (mData && Array.isArray(mData.QueryVariables)) {
			for (let i = 0; i < mData.QueryVariables.length; ++i) {
				let bPV = sPath === "/QueryVariables/" + i;

				mData.QueryVariables[i].IsPeriodVariable = bPV;
				if (bPV) {
					this._newPv = mData.QueryVariables[i].VariableUID;
				}
			}
			this._model.setData(mData);
		}
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	ReportVariables.prototype.fireChange = function() {
		setTimeout(this.fireEvent.bind(this, "change", {}), 0);
	};

	ReportVariables.prototype._createColumns = function() {
		this.destroyColumns();


		this.addColumn(new Column({
			visible: this.getShowPeriodVariableColumn(),
			width: "3rem",
			vAlign: "Middle",
			hAlign: "Center",
			header: new Label({
				text: "PV",
				tooltip: "Period Variable"
			})
		}));

		this.addColumn(new Column({
			vAlign: "Middle",
			hAlign: "Begin",
			header: new Label({
				text: "Variable Name"
			})
		}));

		this.addColumn(new Column({
			visible: {
				path: "state>/reportTechnologyId",
				formatter: function(sId) {
					return sId === constants.REPORT_TECHNOLOGY_ID.DS || sId === constants.REPORT_TECHNOLOGY_ID.SCA;
				}
			},
			vAlign: "Middle",
			hAlign: "Begin",
			header: new Label({
				text: {
					path: "state>/reportTechnologyId",
					formatter: function(sId) {
						if (sId === constants.REPORT_TECHNOLOGY_ID.DS) {
							return this.getModel("i18n").getResourceBundle().getText("generalDesignStudio") + " Variable Name";
						} else if (sId === constants.REPORT_TECHNOLOGY_ID.SCA) {
							return this.getModel("i18n").getResourceBundle().getText("generalSCADesignStudio");
						}
					}
				}
			})
		}));

		this.addColumn(new Column({
			visible: this.getShowHiddenVarColumn(),
			width: "3rem",
			vAlign: "Middle",
			hAlign: "Center",
			header: new Icon({
				src: "sap-icon://hide",
				tooltip: "Hide Variable on Indicators"
			})
		}));

		this.addColumn(new Column({
			width: "3rem",
			vAlign: "Middle",
			hAlign: "Center",
			header: new Icon({
				src: "sap-icon://locked",
				tooltip: "Disable Modification of Variable"
			})
		}));

		this.addColumn(new Column({
			vAlign: "Middle",
			width: "40%",
			header: new Label({
				text: this.getColumnValueName(),
				tooltip: this.getColumnValueTooltip()
			})
		}));

		this.addColumn(new Column({
			vAlign: "Middle",
			width: "2rem",
			visible: {
				parts: ["allVariables>/_containsManual", "state>/editable", "state>/allowManualVariableChange"],
				formatter: function(bManual, bEditable, bAllowManualVariableChange) {
					return !!(bManual && bEditable && bAllowManualVariableChange);
				}
			}
		}));

	};

	ReportVariables.prototype._refreshBinding = function() {
		let sVariablePath = this.getVariablePath();
		let sReportId = this.getReportId();
		let sReportTechnologyId = this.getReportTechnologyId();
		this._pv = null;
		this._newPv = undefined;

		if (sVariablePath && sReportId && sReportTechnologyId && this.getVisible() === true) {
			this._bindVariables(sVariablePath);
		} else {
			this.resetData();
			this._unbindVariables();
		}
	};

	ReportVariables.prototype._unbindVariables = function() {
		this.unbindAggregation("variables");
	};

	ReportVariables.prototype._rebindItems = function() {

		this.setBindingContext(new Context(this.getModel("allVariables"), "/"), "allVariables");

		let aFilters = [];
		if (this.getShowHiddenVarColumn() === false) {
			aFilters.push(new sap.ui.model.Filter("IsHidden", sap.ui.model.FilterOperator.NE, true));
		}

		this._createColumns();
		this.bindItems({
			path: "variable>/QueryVariables",
			filters: aFilters, //TODO can we do it like this? or should we filter out the hidden variables in another way?
			template: this._rowTemplate,
			templateShareable: true
		});
	};

	ReportVariables.prototype._bindVariables = function(sVariablePath) {
		// Only Bind once for several requests that are the same
		let oODataModel = this.getModel();
		this.setBusy(true);
		this.fireEvent("busyStateChange", {
			bBusy: true
		});
		ReportVariables.readOdata(oODataModel, sVariablePath).then(function(mData) {
			let aVariableData = ODataHelper.odataResponse2json([], mData);

			//TODO should we filter the hidden variables here?
			//TODO and readd them later in the getData method?

			aVariableData.forEach(assertVariable);

			aVariableData = aVariableData.slice(0);

			aVariableData.forEach(function(mVariable) {
				mVariable._fromService = true;
			});

			for (let i = 0; i < aVariableData.length; ++i) {
				if (aVariableData[i].IsPeriodVariable) {
					this._pv = aVariableData[i].VariableUID;
					break;
				}
			}


			this.fireEvent("dataReceived", {
				data: aVariableData
			});


			this._originalQueryVariables = aVariableData;
			this._model.setData({
				QueryVariables: aVariableData,
				ReportID: this.getReportId(),
				ReportTechnologyID: this.getReportTechnologyId()
			});

			this._updateManualVariables();

			this._rebindItems();
		}.bind(this)).catch(function(oError) {
			//give the errorhandler a chance to do something with the errors
			if (this.getBindingContext()) {
				ErrorHandler.redirectMessages(this.getModel(), oError, this.getBindingContext().getPath());
			}
			Log.error(oError.message + "\n" + oError.stack);
		}.bind(this)).then(function() {
			// Finally
			this.setBusy(false);
			this.fireEvent("busyStateChange", {
				bBusy: false
			});
		}.bind(this));
	};


	ReportVariables.prototype.exit = function() {
		this._rowTemplate.destroy();
	};

	return ReportVariables;

});