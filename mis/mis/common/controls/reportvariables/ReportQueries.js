sap.ui.define([
	"../library", "sap/m/Table", "sap/m/Column", "sap/m/Label", "sap/m/ColumnListItem", "sap/m/Input",
	"sap/m/Text", "sap/ui/model/json/JSONModel", "sap/ui/core/Icon", "sap/ui/core/message/Message",
	"sap/ui/model/Filter", "sap/ui/model/FilterOperator", "mis/common/constants/constants",
], function(
	library, Table, Column, Label, ColumnListItem, Input,
	Text, JSONModel, Icon, Message, Filter, FilterOperator, constants
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	let iCacheAge = /* minutes: */ 3 * /* seconds: */ 60 * 1000;
	let mQueryCache = {};

	function readQuery(oModel, sQueryID, sReportTechnologyID, sSyntax) {
		if (!mQueryCache[sQueryID] || mQueryCache[sQueryID].time < Date.now()) {
			let fnGetProperty = function(sPath) {
				return oModel.getProperty("/" + sPath);
			};
			if (sSyntax !== "") {
				sReportTechnologyID = constants.REPORT_TECHNOLOGY_ID.SCA;
			}

			mQueryCache[sQueryID] = {
				time: Date.now() + iCacheAge,
				queryRead: new Promise((fnResolve, fnReject) => {
					oModel.read("/QueryVHSet(QueryID='" + sQueryID + "',ReportTechID='" + sReportTechnologyID + "',Syntax='" + sSyntax + "')", {
						success: fnResolve,
						error: fnReject,
						filters: [new Filter("ReportTechID", FilterOperator.EQ, sReportTechnologyID)],
						urlParameters: {
							"$expand": "QueryVariables,QueryVariables/QueryValues,QueryVariables/QueryDefaultValues"
						}
					});
				}).then(function(mData) {
					if (mData.QueryVariables.results) {
						mData.QueryVariables = mData.QueryVariables.results;
					}

					if (mData.QueryVariables.__list) {
						mData.QueryVariables = mData.QueryVariables.__list.map(fnGetProperty);
					}

					mData.QueryVariables.forEach(function(_, i) {
						if (mData.QueryVariables[i].QueryValues.results) {
							mData.QueryVariables[i].QueryValues = mData.QueryVariables[i].QueryValues.results;
						}

						if (mData.QueryVariables[i].QueryValues.__list) {
							mData.QueryVariables[i].QueryValues = mData.QueryVariables[i].QueryValues.__list
								.map(fnGetProperty);
						}

						if (mData.QueryVariables[i].QueryDefaultValues.results) {
							mData.QueryVariables[i].QueryDefaultValues = mData.QueryVariables[i]
								.QueryDefaultValues.results;
						}

						if (mData.QueryVariables[i].QueryDefaultValues.__list) {
							mData.QueryVariables[i].QueryDefaultValues = mData.QueryVariables[i]
								.QueryDefaultValues.__list.map(fnGetProperty);
						}
					});

					return mData;
				}, function(oResponse) {
					let oError;
					try {
						oError = JSON.parse(oResponse.responseText);

						if (oError.error && oError.error.innererror && oError.error.innererror.errordetails) {
							oError = oError.error.innererror.errordetails[0];
						} else if (oError.error && oError.error.code === "0050569259751EE4BA9710043F8A5115") {
							oError = oError.error;
							oError.message = "A query with the ID " + sQueryID + " does not exist or is not active.";
							oError.severity = "error";
							oError.target = "QueryID";
						}
					} catch (ex) {
						oError = {
							code: "/NEWMIS/CLIENT/003",
							message: "Unknown error fetching query " + sQueryID,
							severity: "error",
							target: "QueryID"
						};
					}

					throw oError;
				})
			};
		}

		mQueryCache[sQueryID].queryRead.catch(function() {

		});

		return mQueryCache[sQueryID].queryRead;
	}

	/**
	 * Helper function to chain a Promise as a then-callback via bind.
	 * To chain promiseB after promiseA use promiseA.then(chain.bind(promiseB))
	 *
	 * @returns {object} The context of the method upon invocation
	 */
	function chain() {
		return this;
	}

	function moveMessages(sFromPath, sToPath, oToModel) {
		let aOldMessages = [];
		let aNewMessages = [];

		sap.ui.getCore().getMessageManager().getMessageModel().getProperty("/").forEach(function(oMessage) {
			let sTarget = oMessage.getTarget();
			if (!sTarget) {
				return;
			}


			if (sTarget.indexOf(sFromPath) === 0) {
				oMessage.setPersistent(false);
				aOldMessages.push(oMessage);

				if (sToPath) {
					let sNewTarget = sToPath + oMessage.getTarget().substr(sFromPath.length);

					aNewMessages.push(new Message({
						type: sap.ui.core.MessageType.Error,
						code: oMessage.getCode(),
						id: oMessage.getId() + "-local",
						processor: oToModel,
						target: sNewTarget,
						message: oMessage.getMessage(),
						description: oMessage.getDescription()
					}));
				}
			}
		});
		sap.ui.getCore().getMessageManager().removeMessages(aOldMessages);
		sap.ui.getCore().getMessageManager().addMessages(aNewMessages);
	}

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	let ReportQueries = Table.extend("mis.common.controls.reportvariables.ReportQueries", {

		metadata: {
			properties: {
				queriesPath: {
					type: "string",
					defaultValue: null
				},
				editable: {
					type: "boolean",
					defaultValue: true
				}
			},
			events: {
				queryValidated: {},
				queryIDValueHelp: {},
				change: {}
			}
		},

		renderer: "sap.m.TableRenderer"
	});


	/////////////////////////////////////////////// Control Lifecycle //////////////////////////////////////////////

	ReportQueries.prototype.init = function() {
		this._queriesModel = new JSONModel();
		this._queriesModel.setData([]);
		// this._localQueries = [];

		//state model to propagate the editable property to the single rows
		this._stateModel = new JSONModel({
			editable: this.getEditable()
		});
		this.setModel(this._stateModel, "state");

		this.attachEvent("modelContextChange", this.reloadQueries.bind(this));


		this.setModel(this._queriesModel, "queries");

		this.addColumn(new Column({
			width: "30%",
			header: new Label({
				text: "Name"
			})
		}));
		this.addColumn(new Column({
			header: new Label({
				text: "Description"
			})
		}));
		this.addColumn(new Column({
			header: new Label({
				text: "Model ID"
			}),
			visible: {
				parts: [{
						path: "viewModel>/bNewMode"
					},
					{
						path: "Syntax"
					},
					{
						path: "ReportTechnologyID"
					}
				],
				formatter: function(sValue1, sValue2, sValue3) {
					if (sValue1 && sValue2 === '1' && sValue3 === constants.REPORT_TECHNOLOGY_ID.SCA) {
						return false;
					} else if (sValue3 === constants.REPORT_TECHNOLOGY_ID.SCA && sValue2 !== '1') {
						return true;
					} else {
						return false;
					}
				}
			}
		}));
		this.addColumn(new Column({
			width: "1rem"
		}));

		function isTrue(vValue) {
			return vValue === true;
		}

		this._itemTemplate = new ColumnListItem({
			cells: [new Input({
					busyIndicatorDelay: 0,
					value: {
						path: "queries>QueryID"
					},
					enabled: {
						path: "state>/editable",
						formatter: isTrue
					},
					showValueHelp: {
						path: "state>/editable",
						formatter: isTrue
					},
					change: this._onQueryChange.bind(this),
					valueHelpRequest: this.fireQueryIDValueHelp.bind(this)
				}), new Text({
					text: {
						path: "queries>QueryTxt"
					}
				}),
				new Input({
					value: {
						path: "queries>ModelID"
					},
					enabled: {
						path: "state>/editable",
						formatter: isTrue
					}
				}), new Icon({
					src: "sap-icon://sys-cancel",
					visible: {
						path: "state>/editable",
						formatter: isTrue
					},
					press: this._onRemovePressed.bind(this)
				})
			]
		});

		// this._itemTemplate = new ColumnListItem({
		// 	cells: [new Input({
		// 		busyIndicatorDelay: 0,
		// 		value: {
		// 			path: "queries>QueryID"
		// 		},
		// 		enabled: {
		// 			path: "queries>isLocal",
		// 			formatter: isTrue
		// 		},
		// 		showValueHelp: {
		// 			path: "queries>isLocal",
		// 			formatter: isTrue
		// 		},
		// 		change: this._onQueryChange.bind(this),
		// 		valueHelpRequest: this.fireQueryIDValueHelp.bind(this)
		// 	}), new Text({
		// 		text: {
		// 			path: "queries>QueryTxt"
		// 		}
		// 	}), new Icon({
		// 		src: "sap-icon://sys-cancel",
		// 		visible: {
		// 			path: "queries>isLocal",
		// 			formatter: isTrue
		// 		},
		// 		press: this._onRemovePressed.bind(this)
		// 	})]
		// });

		this.bindItems({
			path: "queries>/",
			template: this._itemTemplate
		});
	};

	ReportQueries.prototype.exit = function() {
		this._itemTemplate.destroy();
		this._queriesModel.destroy();
	};

	////////////////////////////////////////// Property Getter and Setter //////////////////////////////////////////

	ReportQueries.prototype.setEditable = function(bEditable) {
		let vReturn = this.setProperty("editable", bEditable, true);
		this._stateModel.setProperty("/editable", bEditable);
		return vReturn;
	};

	ReportQueries.prototype.setQueriesPath = function(sPath) {
		this.reloadQueries();
		return this.setProperty("queriesPath", sPath, true);
	};

	///////////////////////////////////////// Aggregation Getter and Setter ////////////////////////////////////////

	//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

	ReportQueries.prototype.newQueryRow = function() {
		let aQueries = this._queriesModel.getData();
		aQueries.push({
			QueryID: "",
			QueryTxt: "",
			ModelID: ""
			// isLocal: true
		});
		this._queriesModel.setData(aQueries);
		this.reloadQueries();
		this.focusLastEntry();

	};

	ReportQueries.prototype.getLastContext = function() {
		let aItems = this.getItems();
		return aItems.length === 0 ? null : aItems[aItems.length - 1].getBindingContext("queries");
	};

	ReportQueries.prototype.focusLastEntry = function() {
		this.attachEventOnce("change", function() {
			setTimeout(function() {
				let aItems = this.getItems();
				if (aItems.length > 0) {
					jQuery.sap.focus(aItems[aItems.length - 1].getCells()[0]);
				}
			}.bind(this), 0);
		}.bind(this));
	};

	ReportQueries.prototype.retrieveQueries = function() {
		let oModel = this.getModel();

		// Make sure the queries are unique
		let mQueries = {};
		let aUniqueQueries = this._queriesModel.getData().filter(function(mQuery) {
			if (mQuery.QueryID) {
				if (!mQueries[mQuery.QueryID]) {
					mQueries[mQuery.QueryID] = true;
					return true;
				} else {
					return false;
				}
			} else {
				return false; // Do not delete empty query fields or queries with errors
			}
		});

		return new Promise(function(fnResolve, fnReject) {
			let aQueryData = [];
			let pChain = Promise.resolve();

			aUniqueQueries.forEach(function(mQuery) {
				pChain = pChain.then(chain.bind(readQuery(oModel, mQuery.QueryID, mQuery.ReportTechnologyID, mQuery.Syntax))).then(function(mData) {
					aQueryData.push(mData);
				}, function(oError) {
					// Ignore Errors
					setTimeout(function() {
						aUniqueQueries.forEach(function(mQuery) {
							moveMessages("/QueryVHSet('" + mQuery.QueryID + "')");
						});
					}, 0);

				});
			});

			pChain.then(function() {
				fnResolve(aQueryData);
			});
		});
	};


	ReportQueries.prototype.getQueries = function() {
		let oModel = this.getModel();

		let aQueries = this._queriesModel.getProperty("/");

		if (aQueries.__list) {
			aQueries = aQueries.__list.map(function(sPath) {
				return oModel.getProperty("/" + sPath);
			});
		}

		return aQueries.map(function(oQuery) {
			let mData = jQuery.extend({}, oQuery);

			delete mData.isLocal;
			return mData;
		});
	};

	ReportQueries.prototype.reset = function() {
		this._queriesModel.setData([]);
		this.reloadQueries();
	};


	///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

	ReportQueries.prototype._onRemovePressed = function(oEvent) {
		let oSource = oEvent.getSource();
		let oContext = oSource.getBindingContext("queries");
		let oModel = oContext.getModel();

		let sPath = oContext.getPath();
		// Remove Messages for this input field
		moveMessages(sPath);
		// Move all following field messages one entry up
		let iContext = parseInt(sPath.replace("/", ""), 10);
		let iNumContexts = oModel.getData().length;
		for (let i = iContext; i < iNumContexts; i++) {
			moveMessages("/" + i, "/" + (i - 1), oModel);
		}

		let mData = oContext.getObject();

		//compare the instance instead of the ID because the ID is not unique in the table
		let aQueries = this._queriesModel.getData();
		aQueries = aQueries.filter(function(mQuery) {
			return mData !== mQuery;
		});
		this._queriesModel.setData(aQueries);

		this.reloadQueries();
	};

	ReportQueries.prototype._onQueryChange = function(oEvent) {
		let oSource = oEvent.getSource();
		let oContext = oSource.getBindingContext("queries");
		moveMessages(oContext.getPath()); // Remove Messages for this input field

		let sQueryID = oEvent.getParameter("value");
		let sReportTechnologyID = this.getBindingContext().getObject().ReportTechnologyID;
		let sSyntax = this.getBindingContext().getObject().Syntax;
		if (!sQueryID || sQueryID.length === 0) {
			return;
		}

		sQueryID = sQueryID.replace(/[^a-z0-9\-_]/gi, "");
		oSource.setValue(sQueryID);

		oSource.setBusy(true);

		let oModel = this.getModel();

		readQuery(oModel, sQueryID, sReportTechnologyID, sSyntax).then(function(mQuery) {
			oContext.getModel().setProperty("QueryID", mQuery.QueryID, oContext);
			oContext.getModel().setProperty("QueryTxt", mQuery.Query, oContext);
			oContext.getModel().setProperty("ModelID", mQuery.ModelID, oContext);

			this.fireChange();

		}.bind(this), function(oError) {
			// Error reading Entity, create Messages

			let oMessage = new Message({
				type: sap.ui.core.MessageType.Error,
				code: "/NEWMIS/CLIENT/004",
				id: "localQuery-" + Date.now(),
				processor: oContext.getModel(),
				target: oContext.getPath() + "/QueryID",
				message: oError.message,
				description: oError.description ? oError.description : oError.message
			});

			sap.ui.getCore().getMessageManager().addMessages([oMessage]);

			setTimeout(function() {
				moveMessages("/QueryVHSet('" + sQueryID + "')");
			}, 0);

		}).then(function() {

			// Finally
			oSource.setBusy(false);
		});
	};

	/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////

	ReportQueries.prototype.fireQueryIDValueHelp = function(oEvent) {
		let oSource = oEvent.getSource();
		this.fireEvent("queryIDValueHelp", {
			context: oSource.getBindingContext("queries"),
			input: oSource
		});
	};


	ReportQueries.prototype.fireChange = function(mOptions) {
		clearTimeout(this._changeTimeout);
		this._changeTimeout = setTimeout(this.fireEvent.bind(this, "change", mOptions || {}), 0);
	};

	ReportQueries.prototype.reloadQueries = function() {
		clearTimeout(this._reloadQueriesTimeout);
		this._reloadQueriesTimeout = setTimeout(this._reloadQueries.bind(this), 0);
	};

	ReportQueries.prototype._reloadQueries = function() {
		// let sQueriesPath = this.getQueriesPath();
		// if (!sQueriesPath) {
		// 	return;
		// }
		// 
		// let aServerQueries = [];
		// 
		// let oContext = this.getBindingContext();
		// if (oContext) {
		// 	// If there is no default binding context, we are creating a new Report Template
		// 	let oModel = oContext.getModel();
		// 	let mQueries = oModel.getProperty("Queries", this.getBindingContext());
		// 
		// 	if (mQueries) {
		// 		aServerQueries = mQueries.map(function(sPath, i, aList) {
		// 			return oModel.getProperty("/" + sPath);
		// 		});
		// 	}
		// }
		// 
		// 
		// let aQueries = [].concat(aServerQueries);
		// 
		// this._queriesModel.setData(aQueries);

		this.fireChange();
	};

	ReportQueries.prototype.loadQueriesFromContext = function() {
		let sQueriesPath = this.getQueriesPath();
		if (!sQueriesPath) {
			return;
		}

		let aServerQueries = [];

		let oContext = this.getBindingContext();
		if (oContext) {
			// If there is no default binding context, we are creating a new Report Template
			let oModel = oContext.getModel();
			let mQueries = oModel.getProperty("Queries", this.getBindingContext());
			let sSyntax = oModel.getProperty("Syntax", this.getBindingContext());

			if (mQueries) {
				aServerQueries = mQueries.map(function(sPath, i, aList) {
					return oModel.getProperty("/" + sPath);
				});
			}
		}
		if (aServerQueries[0]) {
			aServerQueries[0].ReportTechnologyID = oContext.getObject().ReportTechnologyID;
			for (var i in aServerQueries) {
				aServerQueries[i].Syntax = oContext.getObject().Syntax;
			}
		}
		let aQueries = [].concat(aServerQueries);


		this._queriesModel.setData(aQueries);

		this.fireChange();
	};

	return ReportQueries;

});