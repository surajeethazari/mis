sap.ui.define([
	"sap/ui/model/json/JSONModel"
], function(JSONModel) {
	"use strict";

	return JSONModel.extend("mis.test.unit.helper.FakeODataModel", {

		constructor: function() {
			this.detachEvent = function() {};
			this.createKey = sinon.stub().returns("/dummy");
			this.remove = sinon.spy();
			this.update = sinon.spy();
			this.createEntry = sinon.spy();
			this.resetChanges = sinon.spy();
			this.deleteCreatedEntry = sinon.spy();
			this.setRefreshAfterChange = sinon.spy();
			this.read = sinon.spy();
			this.hasPendingChanges = sinon.spy();
			this.getSecurityToken = sinon.stub().returns("CSRFTOKEN");
		}

	});

});