sap.ui.define([
	"../library",
	"sap/ui/comp/valuehelpdialog/ValueHelpDialog",
	"sap/ui/table/Column",
	"sap/ui/comp/filterbar/FilterBar",
	"sap/m/SearchField",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/Text",
	"sap/base/Log",
	"mis/common/util/MISDevice"
], function(
	library, ValueHelpDialog, Column, FilterBar, SearchField, Filter, FilterOperator, Text, Log, MISDevice
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	/////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////

	const ValueHelp = {
		show: function(mOptions) {
			return new Promise(function(fnResolve, fnReject) {
				ValueHelp.open(Object.assign({}, mOptions, {
					ok: fnResolve,
					cancel: fnReject
				}));
			});
		},

		open: function(mOptions) {

			let oValueHelpDialog = new ValueHelpDialog(mOptions.id, {
				title: mOptions.title,

				supportMultiselect: !!mOptions.multiSelect,
				supportRanges: !!mOptions.ranges,
				supportRangesOnly: !!mOptions.rangesOnly,
				key: mOptions.key,
				keys: mOptions.keys,
				descriptionKey: mOptions.descriptionKey,
				tokenDisplayBehaviour: mOptions.tokenDisplayBehaviour,

				basicSearchText: mOptions.basicSearchText || "",
				stretch: sap.ui.Device.system.phone,

				ok: function(oEvent) {
					if (mOptions.ok) {
						let aTokens = oEvent.getParameters().tokens;

						if (mOptions.multiSelect) {
							mOptions.ok(aTokens);
						} else {
							let mData = null;
							if (aTokens && aTokens.length > 0) {
								mData = aTokens[0].data("row");
							}
							mOptions.ok(mData);
						}
					}
					oValueHelpDialog.close();
				},
				cancel: function(oControlEvent) {
					if (mOptions.cancel) {
						mOptions.cancel();
					}
					oValueHelpDialog.close();
				},
				afterClose: function() {
					oValueHelpDialog.destroy();
				}
			});

			oValueHelpDialog.addStyleClass(mOptions.densityClass || MISDevice.getContentDensityClass());
			oValueHelpDialog.setBusyIndicatorDelay(300);

			if (mOptions.models) {
				for (let sName in mOptions.models) {
					if (mOptions.models.hasOwnProperty(sName)) {
						oValueHelpDialog.setModel(mOptions.models[sName], sName === "undefined" ? undefined : sName);
					}
				}
			}

			if (mOptions.currentTokens) {
				oValueHelpDialog.setTokens(mOptions.currentTokens);
			}

			let oTable = oValueHelpDialog.getTable();

			for (let i = 0; i < mOptions.columns.length; ++i) {
				let oColumn = new Column({
					label: mOptions.columns[i].title,
					width: mOptions.columns[i].width,
					template: new Text({
						text: mOptions.columns[i].contentValue
					})
				});
				oTable.addColumn(oColumn);
			}

			oTable.bindAggregation("rows", {
				path: mOptions.path,
				filters: mOptions.filters,
				parameters: mOptions.parameters
			});

			let oRowBinding = oTable.getBinding("rows");
			if (oRowBinding) {
				oTable.setBusy(true);
				oRowBinding.attachDataReceived(oTable.setBusy.bind(oTable, false, undefined));
			}


			// Context map for custom search function
			let oContext = {
				searchField: null,
				table: oTable
			};

			let fnSearch = mOptions.search ? mOptions.search.bind(this, oContext) : null;

			let oFilterBar = new FilterBar({
				advancedMode: true,
				filterBarExpanded: true,
				showGoOnFB: !sap.ui.Device.system.phone,
				filterItems: mOptions.filterItems,
				search: fnSearch || function(oEvent) {
					let sQuery = oContext.searchField.getValue();

					let aFilters = [];
					if (sQuery) {
						mOptions.filterProperties.forEach(function(sProperty) {
							aFilters.push(new Filter(sProperty, FilterOperator.Contains, sQuery
								.toUpperCase()));
						});

						if (aFilters.length > 1) {
							aFilters = [new Filter({
								filters: aFilters,
								and: false
							})];
						}
					}

					if (aFilters.length > 0) {
						oTable.setNoData("No data"); //Workaround to show "No data" if there are no results.
						oTable.getBinding("rows").filter(aFilters);
					} else {
						oTable.getBinding("rows").filter();
					}
					oTable.setBusy(true);
				}
			});

			//remove space between search field and go button
			oFilterBar.addStyleClass("goButtonFilterBarClass");

			oContext.searchField = new SearchField({
				showSearchButton: sap.ui.Device.system.phone,
				placeholder: mOptions.searchFieldPlaceholder || "Search",
				search: oFilterBar.search.bind(oFilterBar)
			});

			oFilterBar.setBasicSearch(oContext.searchField);
			oValueHelpDialog.setFilterBar(oFilterBar);

			if (oValueHelpDialog._oTokenizerPanel) {
				oValueHelpDialog._oTokenizerPanel.setExpanded(true);
			} else {
				Log.error("Value Help Dialog has changed and the Panel could not be expanded");
			}

			oValueHelpDialog.open();
			oValueHelpDialog.update();

			// Update must betriggered when the data is available in the table
			oRowBinding = oTable.getBinding("rows");
			if (oRowBinding) {
				oRowBinding.attachChange(oValueHelpDialog.update.bind(oValueHelpDialog));
			}

		},


		//////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////

		///////////////////////////////////////////////// Event Handler ////////////////////////////////////////////////

		/////////////////////////////////////////////// Private Functions //////////////////////////////////////////////


	};

	return ValueHelp;

});