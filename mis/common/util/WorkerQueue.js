sap.ui.define(["sap/base/Log"], function(Log) {
	"use strict";

	/////////////////////////////////////////////////// Hidden Constants ///////////////////////////////////////////////////

	let DEFAULT_POOL_SIZE = 6; // Max parallel connections default on Chrome and Firefox is 6. IE >= 10 is 8.


	/////////////////////////////////////////////////// Class Definition ///////////////////////////////////////////////////

	/**
	 * WorkerQueue is used to start a number of parallel workers until all work is done. The work is added using
	 * addWorkItems() with an Array of items to be worked on. For each worker one workitem if given to the worker
	 * factory method set using setPromiseFactory().
	 */
	function WorkerQueue() {
		this._workerPoolSize = DEFAULT_POOL_SIZE;
		this._promiseFactory = null;
		this._workItems = [];
		this._workerPool = [];
		this._finishedCallback = null;
	}


	//////////////////////////////////////////////////// Public Methods ////////////////////////////////////////////////////

	/**
	 * Sets the limit of parallel workers started. This means that this many promises are created using the set
	 * promiseFactory after calling start and the number of unsettled promises is kept at this level until no more work
	 * items are available.
	 *
	 * @param {int} iSize - Number of parallel worker promises
	 * @returns {WorkerQueue} WorkerQueue instance (this) to allow method chaining
	 * @public
	 */
	WorkerQueue.prototype.setWorkerPoolSize = function(iSize) {
		this._workerPoolSize = (iSize > 0) ? iSize : DEFAULT_POOL_SIZE;
		return this;
	};

	/**
	 * Returns the limit of parallel workers started.
	 *
	 * @returns {int} The number of workitems to be active in parallel
	 * @public
	 */
	WorkerQueue.prototype.getWorkerPoolSize = function() {
		return this._workerPoolSize;
	};

	/**
	 * Function that returns a worker promise. The function will be called with the work item as argument. As soon as the
	 * returned promise resolves or rejects, the function is called with the next work item in the queue to create a new
	 * promise until all work items have been processed.
	 * The process continues of whether the promise resolves or rejects. Make sure all created promises settle eventually.
	 *
	 * @param {function} fnPromiseFactory - Factory function that returns a promise that resolves/rejects when it is done
	 * @returns {WorkerQueue} WorkerQueue instance (this) to allow method chaining
	 * @public
	 */
	WorkerQueue.prototype.setPromiseFactory = function(fnPromiseFactory) {
		this._promiseFactory = typeof(fnPromiseFactory) === "function" ? fnPromiseFactory : null;
		return this;
	};

	/**
	 * Sets a function to be called when all work is done.
	 *
	 * @param {function} fnCallback - Called when the work item queue is empty and all worker promises have settled
	 * @returns {WorkerQueue} WorkerQueue instance (this) to allow method chaining
	 * @public
	 */
	WorkerQueue.prototype.onFinished = function(fnCallback) {
		this._finishedCallback = typeof(fnCallback) === "function" ? fnCallback : null;
		return this;
	};

	/**
	 * The elements of the array will be given to the promiseFactory method one by one when a new worker is created.
	 *
	 * @param {any[]} aItems - An array containing whatever values should be worked on.
	 * @returns {WorkerQueue} WorkerQueue instance (this) to allow method chaining
	 * @public
	 */
	WorkerQueue.prototype.addWorkItems = function(aItems) {
		this._workItems.push.apply(this._workItems, aItems);
		return this;
	};

	/**
	 * The elements of the array will be added to the queue and given to to the
	 * promiseFactory method one by one when a new worker is created.
	 *
	 * @param {any} vItem - Whatever value should be worked on.
	 * @returns {WorkerQueue} WorkerQueue instance (this) to allow method chaining
	 * @public
	 */
	WorkerQueue.prototype.addWorkItem = function(vItem) {
		this._workItems.push(vItem);
		return this;
	};

	/**
	 * Starts the work by creating the number of worker promises set as WorkerPoolSize and creates a new one as soon as
	 * a previously created one settles until no more work items are available.
	 *
	 * @param {any[]} aItems - An array containing whatever should be worked on.
	 * @returns {WorkerQueue} WorkerQueue instance (this) to allow method chaining
	 * @public
	 */
	WorkerQueue.prototype.start = function() {
		if (typeof this._promiseFactory !== "function") {
			Log.error("[WorkerQueue] Cannot begin work without promise factory.");
		} else {
			this._next();
		}
		return this;
	};


	//////////////////////////////////////////////////// Private Methods ///////////////////////////////////////////////////

	WorkerQueue.prototype._next = function() {
		while (this._workItems.length > 0 && this._workerPool.length < this._workerPoolSize) {
			let pWorker = this._promiseFactory(this._workItems.pop());
			this._workerPool.push(pWorker);
			let fnDone = this._onDone.bind(this, pWorker);
			pWorker.then(fnDone, fnDone);
		}

		if (this._workItems.length === 0 && this._workerPool.length === 0) {
			this._onFinished();
		}
	};

	WorkerQueue.prototype._onDone = function(pWorker) {
		let iPos = this._workerPool.indexOf(pWorker);
		this._workerPool.splice(iPos, 1);
		this._next();
	};

	WorkerQueue.prototype._onFinished = function() {
		if (typeof(this._finishedCallback) === "function") {
			// Finished callback has to be delayed so that all already added then-functions on the worker promises
			// resolve first.
			Promise.resolve().then(this._finishedCallback);
		}
	};

	return WorkerQueue;

});