sap.ui.define([
	"./library",
	"sap/ui/core/dnd/DragDropInfo",
	"sap/ui/core/dnd/DropInfo",
	"sap/ui/core/dnd/DropEffect",
	"sap/ui/core/dnd/DropPosition",
	"sap/ui/core/dnd/DropLayout"
], function(
	library, DragDropInfo, DropInfo, DropEffect, DropPosition, DropLayout
) {
	"use strict";

	/////////////////////////////////////////////// Hidden Functions ///////////////////////////////////////////////

	const mClassArgumentMethods = {
		attachEvent: true,
		detachEvent: true
	};

	const fnCallWithArguments = function(fnMethod, aArguments) {
		return function() {
			return fnMethod.apply(this, aArguments.concat(Array.prototype.slice.call(arguments)));
		};
	};

	///////////////////////////////////////////////// Mixin Definition /////////////////////////////////////////////////

	function MixinDragAndDrop(oClass) {
		for (let sMethodName in MixinDragAndDrop.mixinMethods) {
			if (!MixinDragAndDrop.mixinMethods.hasOwnProperty(sMethodName)) {
				continue;
			}

			if (sMethodName in mClassArgumentMethods) {
				oClass.prototype[sMethodName] = fnCallWithArguments(MixinDragAndDrop.mixinMethods[sMethodName], [oClass.prototype[
					sMethodName]]);
			} else {
				oClass.prototype[sMethodName] = MixinDragAndDrop.mixinMethods[sMethodName];
			}

		}
	}

	MixinDragAndDrop.mixinMethods = {

		////////////////////////////////////////// Drag and Drop //////////////////////////////////////////

		attachEvent: function(fnOriginalMethod, sEventName) {
			if (sEventName === "reorder") {
				this._enableDragDropReorder();
			}
			return fnOriginalMethod.apply(this, Array.prototype.slice.call(arguments, 1));
		},

		detachEvent: function(fnOriginalMethod, sEventName) {
			const vReturn = fnOriginalMethod.apply(this, Array.prototype.slice.call(arguments, 1));
			if (sEventName === "reorder" && !this.hasListeners("reorder")) {
				this._disableDragDropReorder();
			}
			return vReturn;
		},

		_enableDragDropReorder: function() {
			const oDragDropInfo = new DragDropInfo({
				sourceAggregation: "items",
				targetAggregation: "items",
				dropPosition: DropPosition.Between,
				drop: this._onReorderDrop.bind(this)
			});
			const oDropInfo = new DropInfo({
				dropEffect: DropEffect.Move,
				dropLayout: DropLayout.Vertical,
				dropPosition: DropPosition.Between,
				targetAggregation: "items",
				dragOver: this._onReorderDragover.bind(this)
			});

			this.addAggregation("dragDropConfig", oDragDropInfo);
			this.addAggregation("dragDropConfig", oDropInfo);

			this.addStyleClass("misDragDropEnabled");
		},

		_disableDragDropReorder: function() {
			this.destroyAggregation("dragDropConfig");
			this.removeStyleClass("misDragDropEnabled");
		},

		_onReorderDragover: function(oEvent) {
			this.fireEvent("reorderDrag", oEvent.getParameters());
		},

		_onReorderDrop: function(oEvent) {
			const aItems = this.getAggregation("items");

			const sDropPosition = oEvent.getParameter("dropPosition");
			const bDropAfter = sDropPosition === "After"; // We only have "after" and "before", there is no "on"

			const oDraggedControl = oEvent.getParameter("draggedControl");
			const iDraggedPosition = aItems.indexOf(oDraggedControl);

			const oDroppedControl = oEvent.getParameter("droppedControl");
			let iDroppedPosition = aItems.indexOf(oDroppedControl);

			if (
				// No matter if I put the item before or after itself, it will not change position
				iDroppedPosition === iDraggedPosition ||
				// When I put the item after the one before it, it will not change position
				(iDroppedPosition === iDraggedPosition - 1 && bDropAfter) ||
				// When I put the item before the one after it, it will not change position
				(iDroppedPosition === iDraggedPosition + 1 && !bDropAfter)
			) {
				return;
			}

			iDroppedPosition += bDropAfter ? 1 : 0;

			// If I drop the item before its original position, I can simply insert it at the index.
			// If I drop the item after its original position, all items between those positions will be shifted by -1 before adding the item
			if (iDroppedPosition > iDraggedPosition) {
				iDroppedPosition -= 1;
			}

			// Do not drop "after" the last Element
			if (iDroppedPosition > aItems.length - 1) {
				iDroppedPosition = aItems.length - 1;
			}

			this.removeItem(oDraggedControl);
			this.insertItem(oDraggedControl, iDroppedPosition);

			this.fireEvent("reorder", {
				draggedControl: oDraggedControl,
				droppedControl: oDroppedControl,
				draggedPosition: iDraggedPosition,
				droppedPosition: iDroppedPosition
			});
		}

	};

	return MixinDragAndDrop;

});