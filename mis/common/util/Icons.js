sap.ui.define(["sap/ui/core/IconPool"], function(IconPool) {
	"use strict";

	/////////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////////

	let mIconGroups = {
		"letters": [{
			name: "A",
			chars: "A"
		}, {
			name: "P",
			chars: "P"
		}, {
			name: "W",
			chars: "W"
		}],

		"words": [{
			name: "live",
			chars: "Live"
		}, {
			name: "shared",
			chars: "Shared"
		}, {
			name: "notshared",
			chars: "Not Shared"
		}, {
			name: "notpublished",
			chars: "Not Published"
		}, {
			name: "self",
			chars: "Self"
		}, {
			name: "related",
			chars: "Related"
		}, {
			name: "A2A",
			chars: "AtA"
		}, {
			name: "PR",
			chars: "PR"
		}, {
			name: "NEW",
			chars: "New"
		}, {
			name: "SOON",
			chars: "Soon"
		}, {
			name: "TODAY",
			chars: "Today"
		}, {
			name: "OVERDUE",
			chars: "Overdue"
		}, {
			name: "CHANGED",
			chars: "Changed"
		}, {
			name: "OUTDATED",
			chars: "Outdated"
		}, {
			name: "DELIMITED",
			chars: "Delimited"
		}, {
			name: "Published",
			chars: "Published"
		}, {
			name: "onperspective",
			chars: "On Perspective"
		}, {
			name: "Wait",
			chars: "Wait"
		}, {
			name: "linkable-false",
			chars: "Not Linkable"
		}, {
			name: "WITHOUTACTION",
			chars: "No Related Actions"
		}, {
			name: "NONOTIFICATION",
			chars: "No Notification"
		}, {
			name: "onstrategicpillar",
			chars: "On Strategic Pillar"
		}]
	};


	/////////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////////

	function Icons() {
		if (!Icons._instance) {
			this._initialize();
			Icons._instance = this;
		}
		return Icons._instance;
	}

	///////////////////////////////////////////////// Public Static Methods /////////////////////////////////////////////////

	Icons._instance = null;

	Icons.initializeIcons = function() {
		if (!Icons._instance) {
			Icons._instance = new Icons(); // Will be initialized if not called before
		}
	};


	//////////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////////

	Icons.prototype.isRegistered = function(sName, sGroup) {
		return !!this._registeredIcons[sGroup + "/" + sName];
	};

	Icons.prototype.addTextIcon = function(sName, sGroup, sText) {
		let aCodes = sText.split("").map(function(sChar) {
			// let sCode = sChar.codePointAt(0).toString(16);
			let sCode = sChar.charCodeAt(0).toString(16);
			while (sCode.length < 4) {
				sCode = "0" + sCode;
			}
			return sCode;
		});
		IconPool.addIcon(sName, sGroup, {
			fontFamily: "Arial", // Should be "'Lucida Sans', Arial, Helvetica, sans-serif" but the framework escapes it to one font name
			content: aCodes.length === 1 ? aCodes[0] : aCodes
		});
		this._registeredIcons[sGroup + "/" + sName] = true;
	};

	Icons.prototype.addTextIconGroup = function(sGroup, aIcons) {
		aIcons.forEach(function(mIcon) {
			this.addTextIcon(mIcon.name, sGroup, mIcon.chars);
		}.bind(this));
	};


	//////////////////////////////////////////////////// Private Methods ///////////////////////////////////////////////////

	Icons.prototype._initialize = function() {
		this._registeredIcons = {};
		for (let sGroup in mIconGroups) {
			if (mIconGroups.hasOwnProperty(sGroup)) {
				this.addTextIconGroup(sGroup, mIconGroups[sGroup]);
			}
		}
	};

	return Icons;

});