sap.ui.define(["sap/ui/model/Model", "sap/ui/model/PropertyBinding", "sap/ui/model/ListBinding", "sap/ui/model/ContextBinding"], function(
	Model, PropertyBinding, ListBinding, ContextBinding) {
	"use strict";

	let EmptyPropertyBinding = PropertyBinding.extend("mis.common.models.EmptyPropertyBinding", {
		getValue: function() {
			return null;
		},
		getExternalValue: function() {
			return null;
		}
	});

	let EmptyContextBinding = ContextBinding.extend("mis.common.models.EmptyContextBinding", {
		attachChange: function() {}
	});

	let EmptyListBinding = ListBinding.extend("mis.common.models.EmptyListBinding", {
		attachChange: function() {}
	});

	// Model implementation that does absolutely nothing.
	// Used to stop resolving bindings for a specific model name
	// This might be needed if we want to disable a model and all formatter invocations. As for example an empty JSONModel would call formatters.
	return Model.extend("mis.common.models.EmptyModel", {
		constructor: function() {
			Model.apply(this, arguments);
			this._oPropertyBinding = new EmptyPropertyBinding(this, "/");
			this._oContextBinding = new EmptyContextBinding(this, "/");
			this._oListBinding = new EmptyListBinding(this, "/");
		},

		exit: function() {
			this._oPropertyBinding.destroy();
			this._oContextBinding.destroy();
			this._oListBinding.destroy();

			Model.prototype.exit.apply(this, arguments);
		},

		bindProperty: function() {
			return this._oPropertyBinding;
		},

		bindContext: function() {
			return this._oContextBinding;
		},

		bindList: function() {
			return this._oListBinding;
		}


	});

});