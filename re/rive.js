(function webpackUniversalModuleDefinition(root, factory) {
	if(typeof exports === 'object' && typeof module === 'object')
		module.exports = factory();
	else if(typeof define === 'function' && define.amd)
		define([], factory);
	else if(typeof exports === 'object')
		exports["rive"] = factory();
	else
		root["rive"] = factory();
})(this, () => {
return /******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ([
/* 0 */,
/* 1 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Animation: () => (/* reexport safe */ _Animation__WEBPACK_IMPORTED_MODULE_0__.Animation)
/* harmony export */ });
/* harmony import */ var _Animation__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2);



/***/ }),
/* 2 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Animation: () => (/* binding */ Animation)
/* harmony export */ });
/**
 * Represents an animation that can be played on an Artboard.
 * Wraps animations and instances from the runtime and keeps track of playback state.
 *
 * The `Animation` class manages the state and behavior of a single animation instance,
 * including its current time, loop count, and ability to scrub to a specific time.
 *
 * The class provides methods to advance the animation, apply its interpolated keyframe
 * values to the Artboard, and clean up the underlying animation instance when the
 * animation is no longer needed.
 */
var Animation = /** @class */ (function () {
    /**
     * Constructs a new animation
     * @constructor
     * @param {any} animation: runtime animation object
     * @param {any} instance: runtime animation instance object
     */
    function Animation(animation, artboard, runtime, playing) {
        this.animation = animation;
        this.artboard = artboard;
        this.playing = playing;
        this.loopCount = 0;
        /**
         * The time to which the animation should move to on the next render.
         * If not null, the animation will scrub to this time instead of advancing by the given time.
         */
        this.scrubTo = null;
        this.instance = new runtime.LinearAnimationInstance(animation, artboard);
    }
    Object.defineProperty(Animation.prototype, "name", {
        /**
         * Returns the animation's name
         */
        get: function () {
            return this.animation.name;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Animation.prototype, "time", {
        /**
         * Returns the animation's name
         */
        get: function () {
            return this.instance.time;
        },
        /**
         * Sets the animation's current time
         */
        set: function (value) {
            this.instance.time = value;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Animation.prototype, "loopValue", {
        /**
         * Returns the animation's loop type
         */
        get: function () {
            return this.animation.loopValue;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Animation.prototype, "needsScrub", {
        /**
         * Indicates whether the animation needs to be scrubbed.
         * @returns `true` if the animation needs to be scrubbed, `false` otherwise.
         */
        get: function () {
            return this.scrubTo !== null;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Advances the animation by the give time. If the animation needs scrubbing,
     * time is ignored and the stored scrub value is used.
     * @param time the time to advance the animation by if no scrubbing required
     */
    Animation.prototype.advance = function (time) {
        if (this.scrubTo === null) {
            this.instance.advance(time);
        }
        else {
            this.instance.time = 0;
            this.instance.advance(this.scrubTo);
            this.scrubTo = null;
        }
    };
    /**
     * Apply interpolated keyframe values to the artboard. This should be called after calling
     * .advance() on an animation instance so that new values are applied to properties.
     *
     * Note: This does not advance the artboard, which updates all objects on the artboard
     * @param mix - Mix value for the animation from 0 to 1
     */
    Animation.prototype.apply = function (mix) {
        this.instance.apply(mix);
    };
    /**
     * Deletes the backing Wasm animation instance; once this is called, this
     * animation is no more.
     */
    Animation.prototype.cleanup = function () {
        this.instance.delete();
    };
    return Animation;
}());



/***/ }),
/* 3 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   RuntimeLoader: () => (/* binding */ RuntimeLoader),
/* harmony export */   cloudOptions: () => (/* binding */ cloudOptions)
/* harmony export */ });
/* harmony import */ var _rive_advanced_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(4);
/* harmony import */ var _rive_threads_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5);
/* harmony import */ var _rive_threads_mjs__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_rive_threads_mjs__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var package_json__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(6);
var __assign = (undefined && undefined.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (undefined && undefined.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};



// A module with a shared memory, an atomic load and a SIMD constant.
var threadsProbe = new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01, 0x09, 0x02, 0x60, 0x00,
    0x01, 0x7f, 0x60, 0x00, 0x01, 0x7b, 0x03, 0x03, 0x02, 0x00, 0x01, 0x05, 0x04,
    0x01, 0x03, 0x01, 0x01, 0x0a, 0x1f, 0x02, 0x08, 0x00, 0x41, 0x00, 0xfe, 0x10,
    0x02, 0x00, 0x0b, 0x14, 0x00, 0xfd, 0x0c, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x0b,
]);
// Words for the refusals the loader warns about when it decides; the
// package's and host's choices stay silent.
var pageRefusalWords = {
    notIsolated: "the page is not cross origin isolated",
    isolationUnsupported: "the page is not cross origin isolated",
    noSharedMemory: "the page cannot share memory with workers",
    noWasmThreads: "the browser cannot run wasm threads with SIMD",
};
// A page that is not isolated gets no shared memory, and the threaded build
// never loads.
function pageThreadsRefusal() {
    if (globalThis.crossOriginIsolated !== true) {
        return globalThis.crossOriginIsolated === undefined
            ? "isolationUnsupported"
            : "notIsolated";
    }
    try {
        new MessageChannel().port1.postMessage(new SharedArrayBuffer(1));
    }
    catch (_a) {
        return "noSharedMemory";
    }
    if (typeof WebAssembly !== "object" || !WebAssembly.validate(threadsProbe)) {
        return "noWasmThreads";
    }
    return null;
}
/**
 * @internal A copy of `options`, as plain strings, which is what the runtime
 * is given.
 */
var cloudOptions = function (options) { return (__assign({ url: String(options.url), namespace: String(options.namespace) }, (options.signInUrl ? { signInUrl: String(options.signInUrl) } : {}))); };
// Whole bytes that fit in a uint32; 0 keeps the runtime's default.
var responseBytesOption = function (value) {
    return typeof value === "number" && value > 0
        ? Math.min(Math.max(Math.floor(value), 1), 0xffffffff)
        : 0;
};
var hostPattern = /^(\*\.)?[a-z0-9-]+(\.[a-z0-9-]+)*$/;
// Warns about allowedHosts entries that never match, or match a whole
// top-level domain.
var checkAllowedHosts = function (hosts) {
    for (var _i = 0, hosts_1 = hosts; _i < hosts_1.length; _i++) {
        var entry = hosts_1[_i];
        var given = String(entry).trim().toLowerCase();
        if (given === "*") {
            continue;
        }
        // A trailing dot names the same host, but "*." is not "*".
        var host = given.replace(/\.$/, "");
        if (!hostPattern.test(host)) {
            console.warn("[Rive] allowedHosts entry \"".concat(entry, "\" never matches. Use a host name ") +
                "(\"api.example.com\"), \"*.example.com\" or \"*\".");
        }
        else if (host.startsWith("*.") && !host.includes(".", 2)) {
            console.warn("[Rive] allowedHosts entry \"".concat(entry, "\" allows every host under a ") +
                "top-level domain.");
        }
    }
};
// Warns about a proxy on this page's own origin, where the iframe's sandbox
// keeps nothing apart from the page.
var checkProxyUrl = function (proxyUrl) {
    var origin;
    try {
        origin = new URL(proxyUrl, document.baseURI).origin;
    }
    catch (_a) {
        return;
    }
    if (origin === location.origin) {
        console.warn("[Rive] proxyUrl \"".concat(proxyUrl, "\" is on this page's origin, so the proxy ") +
            "is not isolated from it. Host it on a separate domain.");
    }
};
// Runtime singleton; use getInstance to provide a callback that returns the
// Rive runtime
var RuntimeLoader = /** @class */ (function () {
    // Class is never instantiated
    function RuntimeLoader() {
    }
    // Rejects all pending awaitInstance() promises and resets loading state so
    // the next call to getInstance() / awaitInstance() can retry with a new URL.
    RuntimeLoader.notifyError = function (error) {
        var _a;
        RuntimeLoader.isLoading = false;
        // The retry decides again, so the answer follows the settings until then.
        if (!RuntimeLoader.triedThreads) {
            RuntimeLoader.threadsOutcome = undefined;
        }
        while (RuntimeLoader.errorCallbackQueue.length > 0) {
            (_a = RuntimeLoader.errorCallbackQueue.shift()) === null || _a === void 0 ? void 0 : _a(error);
        }
        RuntimeLoader.callBackQueue = [];
    };
    RuntimeLoader.setSystemLanguages = function (languages) {
        RuntimeLoader.systemLanguages = languages;
        RuntimeLoader.applySystemLanguages();
    };
    RuntimeLoader.applySystemLanguages = function () {
        var _a, _b;
        var rive = RuntimeLoader.runtime;
        if (!rive) {
            // Applied once it loads.
            return;
        }
        var languages = (_a = RuntimeLoader.systemLanguages) !== null && _a !== void 0 ? _a : (typeof navigator !== "undefined" && navigator.languages
            ? navigator.languages
            : []);
        (_b = rive.setSystemLanguages) === null || _b === void 0 ? void 0 : _b.call(rive, __spreadArray([], languages, true));
    };
    RuntimeLoader.loaded = function (rive) {
        var _a, _b;
        if (RuntimeLoader.enablePerfMarks) {
            performance.mark('rive:wasm-init:end');
            performance.measure('rive:wasm-init', 'rive:wasm-init:start', 'rive:wasm-init:end');
        }
        RuntimeLoader.runtime = rive;
        RuntimeLoader.applyParallelParts();
        RuntimeLoader.applySystemLanguages();
        if (!RuntimeLoader.listeningForLanguageChange &&
            typeof window !== "undefined" &&
            typeof window.addEventListener === "function") {
            RuntimeLoader.listeningForLanguageChange = true;
            window.addEventListener("languagechange", function () {
                if (RuntimeLoader.systemLanguages === null) {
                    RuntimeLoader.applySystemLanguages();
                }
            });
        }
        RuntimeLoader.errorCallbackQueue = [];
        // Before any callback can import a file, so its images reach the worker.
        if (RuntimeLoader.replayWorker) {
            (_a = rive.enableReplayWorker) === null || _a === void 0 ? void 0 : _a.call(rive);
        }
        RuntimeLoader.applyScriptFetch();
        RuntimeLoader.applyCloud();
        // Fire all the callbacks
        while (RuntimeLoader.callBackQueue.length > 0) {
            (_b = RuntimeLoader.callBackQueue.shift()) === null || _b === void 0 ? void 0 : _b(RuntimeLoader.runtime);
        }
    };
    // @rive-app/webgpu can't run without a WebGPU adapter, so it says so before
    // downloading its wasm or starting threads.
    RuntimeLoader.loadRuntime = function () {
        if (false) {}
        RuntimeLoader.loadRuntimeBuild();
    };
    RuntimeLoader.findWebGPUAdapter = function () {
        var gpu = typeof navigator !== "undefined"
            ? navigator.gpu
            : undefined;
        if (!gpu) {
            return Promise.resolve(false);
        }
        return gpu.requestAdapter().then(function (adapter) { return !!adapter; }, function () { return false; });
    };
    // Loads the runtime, threaded once per page where it can be, and otherwise
    // without threads.
    RuntimeLoader.loadRuntimeBuild = function () {
        if (RuntimeLoader.triedThreads) {
            RuntimeLoader.loadUnthreaded();
            return;
        }
        var refusal = RuntimeLoader.decideThreads();
        RuntimeLoader.threadsOutcome = refusal;
        var words = refusal && pageRefusalWords[refusal];
        // A package's or host's choice stays silent, and a retry decides again.
        if (refusal !== null && !words) {
            RuntimeLoader.loadUnthreaded();
            return;
        }
        RuntimeLoader.triedThreads = true;
        if (words) {
            console.warn("Rive is running without threads: ".concat(words, "."));
            RuntimeLoader.loadUnthreaded();
            return;
        }
        var threadsUrl = RuntimeLoader.wasmThreadsURL;
        if (RuntimeLoader.enablePerfMarks)
            performance.mark('rive:wasm-init:start');
        // Not a catch, which would also take a throw from a callback.
        _rive_threads_mjs__WEBPACK_IMPORTED_MODULE_1___default()({ locateFile: function () { return threadsUrl; } }).then(RuntimeLoader.loaded, function (error) {
            var _a;
            RuntimeLoader.threadsOutcome = "loadFailed";
            console.warn("Rive is running without threads: the threaded build failed to load (".concat((_a = error === null || error === void 0 ? void 0 : error.message) !== null && _a !== void 0 ? _a : error, ")."));
            RuntimeLoader.loadUnthreaded();
        });
    };
    // Shared by the loader and threadsRefusal, so the two never disagree.
    RuntimeLoader.decideThreads = function () {
        // Other packages bundle an empty module here, which webpack's interop
        // hands over as an object rather than undefined.
        if (typeof (_rive_threads_mjs__WEBPACK_IMPORTED_MODULE_1___default()) !== "function") {
            return "noThreadedBuild";
        }
        if (RuntimeLoader.wasmThreadsURL === null) {
            return "threadsOff";
        }
        // A host's own binary is a build without threads.
        if (RuntimeLoader.wasmBinary !== null) {
            return "wasmBinary";
        }
        return pageThreadsRefusal();
    };
    RuntimeLoader.loadUnthreaded = function () {
        // Capture the URL at call time so the catch closure always refers to the
        // URL this particular attempt used, even if wasmURL is mutated for a retry.
        var attemptedUrl = RuntimeLoader.wasmURL;
        var wasmBinary = RuntimeLoader.wasmBinary;
        if (RuntimeLoader.enablePerfMarks)
            performance.mark('rive:wasm-init:start');
        _rive_advanced_mjs__WEBPACK_IMPORTED_MODULE_0__["default"](__assign({ 
            // Loads Wasm bundle
            locateFile: function () { return attemptedUrl; } }, (wasmBinary ? { wasmBinary: wasmBinary } : {})))
            .then(RuntimeLoader.loaded)
            .catch(function (error) {
            // Capture specific error details
            var errorDetails = {
                message: (error === null || error === void 0 ? void 0 : error.message) || "Unknown error",
                type: (error === null || error === void 0 ? void 0 : error.name) || "Error",
                // Some browsers may provide additional WebAssembly-specific details
                wasmError: typeof WebAssembly !== "undefined" &&
                    (error instanceof WebAssembly.CompileError ||
                        error instanceof WebAssembly.RuntimeError),
                originalError: error,
            };
            // Log detailed error for debugging
            console.debug("Rive WASM load error details:", errorDetails);
            // In case the primary URL fails, or the wasm was not supported, try the
            // fallback URL (a rive_fallback.wasm compiled for older architectures).
            // The fallback can be customised or disabled via setWasmFallbackUrl().
            // TODO: (Gordon): preemptively test browser support and load the correct wasm file. Then use the fallback only if the primary fails.
            var fallbackUrl = RuntimeLoader.wasmFallbackURL;
            var alreadyOnFallback = fallbackUrl !== null &&
                attemptedUrl.toLowerCase() === fallbackUrl.toLowerCase();
            if (fallbackUrl !== null && !alreadyOnFallback) {
                console.warn("Failed to load WASM from ".concat(attemptedUrl, " (").concat(errorDetails.message, "), trying fallback URL: ").concat(fallbackUrl));
                // Clear wasmBinary so the retry actually fetches via locateFile
                // instead of re-using the same (failing) in-memory binary.
                RuntimeLoader.wasmBinary = null;
                RuntimeLoader.setWasmUrl(fallbackUrl);
                RuntimeLoader.loadUnthreaded();
            }
            else {
                // When alreadyOnFallback is true, wasmURL has already been overwritten
                // with the fallback URL, so we can no longer recover the original
                // primary URL here. The primary URL was logged in the earlier warning.
                var triedUrls = alreadyOnFallback
                    ? "the configured WASM URL or its fallback (".concat(fallbackUrl, ")")
                    : attemptedUrl;
                var errorMessage = [
                    "Could not load Rive WASM file from ".concat(triedUrls, "."),
                    "Possible reasons:",
                    "- Network connection is down",
                    "- WebAssembly is not supported in this environment",
                    "- The WASM file is corrupted or incompatible",
                    "\nError details:",
                    "- Type: ".concat(errorDetails.type),
                    "- Message: ".concat(errorDetails.message),
                    "- WebAssembly-specific error: ".concat(errorDetails.wasmError),
                    "\nTo resolve, you may need to:",
                    "1. Check your network connection",
                    "2. Set a new WASM source via RuntimeLoader.setWasmUrl()",
                    "3. Call RuntimeLoader.awaitInstance() again",
                ].join("\n");
                console.error(errorMessage);
                RuntimeLoader.notifyError(new Error(errorMessage));
            }
        });
    };
    // Provides a runtime instance via a callback
    RuntimeLoader.getInstance = function (callback, onError) {
        // If it's not loading, start loading runtime
        if (!RuntimeLoader.isLoading) {
            RuntimeLoader.isLoading = true;
            RuntimeLoader.loadRuntime();
        }
        if (!RuntimeLoader.runtime) {
            RuntimeLoader.callBackQueue.push(callback);
            if (onError) {
                RuntimeLoader.errorCallbackQueue.push(onError);
            }
        }
        else {
            callback(RuntimeLoader.runtime);
        }
    };
    // Provides a runtime instance via a promise; rejects if WASM fails to load.
    RuntimeLoader.awaitInstance = function () {
        return new Promise(function (resolve, reject) {
            return RuntimeLoader.getInstance(resolve, reject);
        });
    };
    /**
     * @internal Resolves once the replay worker's device caps reach the page,
     * so scripts init against them. Null when there is nothing left to wait
     * for, which keeps every later instance's load synchronous.
     */
    RuntimeLoader.awaitReplayCaps = function () {
        var _a, _b;
        if (RuntimeLoader.replayCapsArrived) {
            return null;
        }
        var pending = (_b = (_a = RuntimeLoader.runtime) === null || _a === void 0 ? void 0 : _a.awaitReplayCaps) === null || _b === void 0 ? void 0 : _b.call(_a);
        if (!pending) {
            return null;
        }
        // A worker that never answers must not hold every load back; its caps
        // then bind when the surface does, as before.
        var timeout = new Promise(function (resolve) {
            return setTimeout(resolve, RuntimeLoader.replayCapsTimeoutMs);
        });
        return Promise.race([pending, timeout]).then(function () {
            RuntimeLoader.replayCapsArrived = true;
        });
    };
    // Manually sets the wasm url
    RuntimeLoader.setWasmUrl = function (url) {
        RuntimeLoader.wasmURL = url;
    };
    // Gets the current wasm url
    RuntimeLoader.getWasmUrl = function () {
        return RuntimeLoader.wasmURL;
    };
    /**
     * Sets the URL used as a fallback when the primary WASM URL fails to load.
     * Pass `null` to disable the fallback entirely.
     *
     * Defaults to pulling from the jsdelivr CDN.
     */
    RuntimeLoader.setWasmFallbackUrl = function (url) {
        RuntimeLoader.wasmFallbackURL = url;
    };
    // Gets the current fallback wasm url (null means fallback is disabled)
    RuntimeLoader.getWasmFallbackUrl = function () {
        return RuntimeLoader.wasmFallbackURL;
    };
    /**
     * Sets the URL of the threaded build's wasm, which
     * `@rive-app/webgl2-threads` and `@rive-app/webgpu` load on a cross origin
     * isolated page. Pass
     * `null` to always load the build without threads. Other packages have no
     * threaded build and ignore it.
     *
     * Defaults to pulling from the unpkg CDN.
     */
    RuntimeLoader.setWasmThreadsUrl = function (url) {
        RuntimeLoader.wasmThreadsURL = url;
    };
    // Gets the threaded build's wasm url (null means threads are off)
    RuntimeLoader.getWasmThreadsUrl = function () {
        return RuntimeLoader.wasmThreadsURL;
    };
    /**
     * @experimental Why this page doesn't run the threaded build, or null when
     * it does. Before load, what the loader would do with the current settings;
     * after, what it did. Never loads or logs.
     */
    RuntimeLoader.threadsRefusal = function () {
        return RuntimeLoader.threadsOutcome === undefined
            ? RuntimeLoader.decideThreads()
            : RuntimeLoader.threadsOutcome;
    };
    /**
     * Sets how many parts a script's parallel call gets on a page that runs
     * the threaded build, the page's thread and one worker thread for each
     * other part. 1 turns parallel calls off, and null leaves the runtime's
     * default of one part per core, up to 8. Set it before the first file
     * loads.
     */
    RuntimeLoader.setParallelParts = function (parts) {
        RuntimeLoader.parallelParts = parts;
        RuntimeLoader.applyParallelParts();
    };
    // Gets the parts set with setParallelParts (null means the default)
    RuntimeLoader.getParallelParts = function () {
        return RuntimeLoader.parallelParts;
    };
    RuntimeLoader.applyParallelParts = function () {
        var _a;
        var scripting = (_a = RuntimeLoader.runtime) === null || _a === void 0 ? void 0 : _a.riveScripting;
        if (scripting) {
            scripting.parallelParts = RuntimeLoader.parallelParts;
        }
    };
    /**
     * @experimental When the threaded build loads, instances with
     * `enableGPUCanvas` hand their canvas to one worker that replays every
     * instance's frames while the page records the next ones. Pass `false`
     * before the runtime loads to keep replay on the page's thread, or `true`
     * to use the worker; a single instance can opt out with
     * `useReplayWorker: false`. Pages where the browser cannot draw on a
     * transferred canvas stay on the page's thread regardless.
     *
     * True by default on `@rive-app/webgl2-threads`, false on
     * `@rive-app/webgpu`.
     */
    RuntimeLoader.setReplayWorker = function (enabled) {
        RuntimeLoader.replayWorker = enabled;
    };
    // Gets whether a threaded runtime may replay on a worker
    RuntimeLoader.getReplayWorker = function () {
        return RuntimeLoader.replayWorker;
    };
    /**
     * @experimental Lets scripts in Rive files call `fetch()`. Pass `true` or
     * options to enable it for every file on the page, `false` to disable it.
     * Only `@rive-app/webgl2`, `@rive-app/webgl2-threads`, and
     * `@rive-app/webgpu` have it; elsewhere this warns once and does nothing.
     *
     * Enabling it lets any script in any file this page loads send what it
     * can read to the hosts it may reach. Limit them with `allowedHosts`.
     * Scripts can't fetch this page's own host unless `allowedHosts` names it.
     *
     * Each call replaces the previous options, and any option left out goes
     * back to its default (an omitted `allowedHosts` allows every host). To
     * change one option, spread the current ones:
     *
     * ```ts
     * RuntimeLoader.setScriptFetch({
     *   ...RuntimeLoader.getScriptFetch(),
     *   maxResponseBytes: 32 * 1024 * 1024,
     * });
     * ```
     *
     * Disabled by default.
     */
    RuntimeLoader.setScriptFetch = function (options) {
        if (options === true) {
            RuntimeLoader.scriptFetch = {};
        }
        else if (options && typeof options === "object") {
            var hosts = options.allowedHosts;
            // Anything else, such as a single host as a string, allows no host
            // rather than falling back to every host.
            if (hosts != null && !Array.isArray(hosts)) {
                console.warn("[Rive] allowedHosts must be an array of host names. Scripts may " +
                    "fetch from no host.");
                hosts = [];
            }
            if (hosts) {
                checkAllowedHosts(hosts);
            }
            if (options.proxyUrl) {
                checkProxyUrl(options.proxyUrl);
            }
            RuntimeLoader.scriptFetch = __assign(__assign({}, options), { allowedHosts: hosts === null || hosts === void 0 ? void 0 : hosts.slice() });
        }
        else {
            RuntimeLoader.scriptFetch = null;
        }
        RuntimeLoader.applyScriptFetch();
    };
    // Gets the script fetch options (null means disabled)
    RuntimeLoader.getScriptFetch = function () {
        var _a;
        var options = RuntimeLoader.scriptFetch;
        return options
            ? __assign(__assign({}, options), { allowedHosts: (_a = options.allowedHosts) === null || _a === void 0 ? void 0 : _a.slice() }) : null;
    };
    RuntimeLoader.applyScriptFetch = function () {
        var _a;
        var runtime = RuntimeLoader.runtime;
        if (!runtime) {
            return;
        }
        var options = RuntimeLoader.scriptFetch;
        if (!runtime.configureScriptFetch) {
            if (options && !RuntimeLoader.warnedNoScriptFetch) {
                RuntimeLoader.warnedNoScriptFetch = true;
                console.warn("[Rive] Script fetch is only available in @rive-app/webgl2, " +
                    "@rive-app/webgl2-threads, and @rive-app/webgpu. " +
                    "Scripts' fetch() stays disabled.");
            }
            return;
        }
        runtime.configureScriptFetch(options && {
            proxyUrl: options.proxyUrl || null,
            allowedHosts: (_a = options.allowedHosts) !== null && _a !== void 0 ? _a : null,
            maxResponseBytes: responseBytesOption(options.maxResponseBytes),
        });
    };
    /**
     * @experimental Lets scripts in Rive files use `rive/cloud`, which talks to
     * a Rive Cloud namespace as this browser's player, or turns it off with
     * `null`. Scripts get no other network access from this: that is
     * {@link RuntimeLoader.setScriptFetch}. Only scripts on the page's main
     * thread can reach Cloud, and only in `@rive-app/webgl2`,
     * `@rive-app/webgl2-threads`, or `@rive-app/webgpu`; elsewhere this warns
     * once and does nothing.
     *
     * The player is a device key made on first use and kept in this origin's
     * IndexedDB, so clearing the site's data makes a new player. The page's
     * origin must be on the namespace's `web.origins` list.
     *
     * Off by default.
     */
    RuntimeLoader.setCloud = function (options) {
        // The runtime checks both, as every host's does, and says why it refuses.
        RuntimeLoader.cloud = options ? cloudOptions(options) : null;
        RuntimeLoader.applyCloud();
    };
    /**
     * @internal Adds the endpoint a file's `cloud` option names, for that file
     * to own: the id to import it with, or 0 for the page's. Warns when the
     * runtime refuses it or has no Rive Cloud.
     */
    RuntimeLoader.addFileCloud = function (runtime, cloud) {
        if (!cloud) {
            return 0;
        }
        if (!runtime.addScriptCloud) {
            RuntimeLoader.warnNoCloud();
            return 0;
        }
        var added = runtime.addScriptCloud(cloudOptions(cloud));
        if (added.refused) {
            console.warn("[Rive] cloud: ".concat(added.refused, ". This file's rive/cloud calls fail."));
        }
        return added.id;
    };
    // Gets the Cloud options (null means off)
    RuntimeLoader.getCloud = function () {
        return RuntimeLoader.cloud && __assign({}, RuntimeLoader.cloud);
    };
    RuntimeLoader.warnNoCloud = function () {
        if (!RuntimeLoader.warnedNoCloud) {
            RuntimeLoader.warnedNoCloud = true;
            console.warn("[Rive] Rive Cloud is only available in @rive-app/webgl2, " +
                "@rive-app/webgl2-threads, and @rive-app/webgpu. " +
                "Scripts' rive/cloud calls fail.");
        }
    };
    RuntimeLoader.applyCloud = function () {
        var runtime = RuntimeLoader.runtime;
        if (!runtime) {
            return;
        }
        if (!runtime.configureScriptCloud) {
            if (RuntimeLoader.cloud) {
                RuntimeLoader.warnNoCloud();
            }
            return;
        }
        var refused = runtime.configureScriptCloud(RuntimeLoader.cloud);
        if (refused) {
            console.warn("[Rive] setCloud: ".concat(refused, ". Scripts' rive/cloud calls fail."));
        }
    };
    // Manually sets the wasm binary or clears it with null
    RuntimeLoader.setWasmBinary = function (value) {
        if ((value instanceof ArrayBuffer) || value === null) {
            RuntimeLoader.wasmBinary = value;
            return;
        }
        console.error("setWasmBinary expects an ArrayBuffer or null");
    };
    // Gets the current wasm build as ArrayBuffer or null
    RuntimeLoader.getWasmBinary = function () {
        return RuntimeLoader.wasmBinary;
    };
    var _a;
    // Flag to indicate that loading has started/completed
    RuntimeLoader.isLoading = false;
    // List of callbacks for the runtime that come in while loading
    RuntimeLoader.callBackQueue = [];
    // Path to the Wasm file; default path works for testing only;
    // if embedded wasm is used then this is never used.
    RuntimeLoader.wasmURL = "https://unpkg.com/".concat(package_json__WEBPACK_IMPORTED_MODULE_2__.name, "@").concat(package_json__WEBPACK_IMPORTED_MODULE_2__.version, "/rive.wasm");
    // Fallback WASM URL tried when the primary URL fails. Set to null to disable
    // the fallback entirely. Defaults to pulling from the jsdelivr CDN, in the
    // packages that ship one.
    RuntimeLoader.wasmFallbackURL = ((_a = package_json__WEBPACK_IMPORTED_MODULE_2__.files) === null || _a === void 0 ? void 0 : _a.includes("rive_fallback.wasm"))
        ? "https://cdn.jsdelivr.net/npm/".concat(package_json__WEBPACK_IMPORTED_MODULE_2__.name, "@").concat(package_json__WEBPACK_IMPORTED_MODULE_2__.version, "/rive_fallback.wasm")
        : null;
    RuntimeLoader.wasmBinary = null;
    // The threaded build's wasm, tried first on a page that can run it. Null
    // in packages without one, or to stay on the build without threads.
    RuntimeLoader.wasmThreadsURL = typeof (_rive_threads_mjs__WEBPACK_IMPORTED_MODULE_1___default()) === "function"
        ? "https://unpkg.com/".concat(package_json__WEBPACK_IMPORTED_MODULE_2__.name, "@").concat(package_json__WEBPACK_IMPORTED_MODULE_2__.version, "/rive_threads.wasm")
        : null;
    RuntimeLoader.triedThreads = false;
    // The parts a script's parallel call gets on the threaded build, or null
    // for the runtime's default.
    RuntimeLoader.parallelParts = null;
    // Whether a threaded runtime replays deferred frames on a worker.
    // @rive-app/webgpu replays on the page unless the page turns it on.
    RuntimeLoader.replayWorker = !( true && false);
    RuntimeLoader.replayCapsArrived = false;
    RuntimeLoader.replayCapsTimeoutMs = 2000;
    // Script fetch options, or null while disabled.
    RuntimeLoader.scriptFetch = null;
    RuntimeLoader.warnedNoScriptFetch = false;
    // Where scripts' rive/cloud calls go, or null while they are off.
    RuntimeLoader.cloud = null;
    RuntimeLoader.warnedNoCloud = false;
    // Error callbacks enqueued from .getInstance()
    RuntimeLoader.errorCallbackQueue = [];
    /**
     * When true, performance.mark / performance.measure entries are emitted for
     * WASM initialization.
     */
    RuntimeLoader.enablePerfMarks = false;
    // The languages text without one of its own shapes and falls back with,
    // most preferred first. Null follows navigator.languages, including when
    // the browser's change. See RiveFont.setSystemLanguages.
    RuntimeLoader.systemLanguages = null;
    RuntimeLoader.listeningForLanguageChange = false;
    return RuntimeLoader;
}());



/***/ }),
/* 4 */
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
var Rive=(()=>{var _scriptName=globalThis.document?.currentScript?.src;return async function(moduleArg={}){var moduleRtn;var H=moduleArg,ma=!!globalThis.window,sa=!!globalThis.WorkerGlobalScope;
function Aa(){let e=null,k=null;const m=(E,I,F)=>{const L=E?-1:1;let P=0,S=0,U=new Map;const T=na=>{const pa=U;S=P=0;U=new Map;pa.forEach(wa=>{try{wa(na)}catch(Z){console.error(Z)}});this.Bb();e&&e.Cc(E)};return{add:na=>{P||=I(T);const pa=++S;U.set(pa,na);return L*pa},remove:na=>{U.delete(L*na);P&&0==U.size&&(F(P),P=0)}}},w=m(!1,E=>requestAnimationFrame(E),E=>cancelAnimationFrame(E)),B=m(!0,E=>null.request(E),E=>null.cancel(E));this.requestAnimationFrame=function(E){return w.add(E)};this.cancelAnimationFrame=
function(E){(0>E?B:w).remove(E)};this.xc=function(E){k&&(document.body.remove(k),k=null);E||(k=document.createElement("div"),k.style.backgroundColor="black",k.style.position="fixed",k.style.right=0,k.style.top=0,k.style.color="white",k.style.padding="4px",k.innerHTML="RIVE FPS",E=function(I){k.innerHTML="RIVE FPS "+I.toFixed(1)},document.body.appendChild(k));e=new function(){let I=[0,0],F=0;this.Cc=function(L){const P=performance.now();F?(++I[L?1:0],L=P-F,1E3<L&&(E(1E3*Math.max(I[0],I[1])/L),F=0)):
(F=P,I=[0,0])}}};this.Bb=function(){}}function Fa(){console.assert(!0);const e=new Map;let k=-Infinity;this.push=function(m){m=m+255>>8;e.has(m)&&clearTimeout(e.get(m));e.set(m,setTimeout(function(){e.delete(m);0==e.length?k=-Infinity:m==k&&(k=Math.max(...e.keys()),console.assert(k<m))},1E3));k=Math.max(m,k);return k<<8}}function Ga(e){return function(){e();const k=H.riveScripting;if(k)for(const m of k.frameBoundary())console.warn(m)}}const Ja=new Map;
H.finishImageDecode=function(e,k){const m=Ja.get(e);m&&(Ja.delete(e),m(!!k))};const Na=H.onRuntimeInitialized;
H.onRuntimeInitialized=function(){function e(){H.onAssetChange&&H.onAssetChange()}Na&&Na();H.startFileScripts=function(F){const L=H.riveScripting;return F&&L&&F.startScripts?L.prepare().then(function(){F.startScripts();return F}):Promise.resolve(F)};let k=H.decodeAudio;H.decodeAudio=function(F,L,P=null){F=k(F,P??null);L(F)};let m=H.decodeFont;H.decodeFont=function(F,L,P=null){F=m(F,P??null);L(F)};const w=H.FileAsset.prototype.decode;H.FileAsset.prototype.decode=function(F,L){F=w.call(this,F,L??null);
e();return F};[["ImageAsset","setRenderImage"],["FontAsset","setFont"],["AudioAsset","setAudioSource"]].forEach(function([F,L]){if(H[F]){F=H[F].prototype;var P=F[L];F[L]=function(S){P.call(this,S);e()}}});let B=H.setFallbackFontCb;H.setFallbackFontCallback="function"===typeof B?function(F){B(F);e()}:function(){console.warn("Module.setFallbackFontCallback called, but text support is not enabled in this build.")};"function"!==typeof H.setSystemLanguages&&(H.setSystemLanguages=function(){});const E=
H.FileAssetLoader;H.ptrToAsset=F=>{let L=H.ptrToFileAsset(F);return L.isImage?H.ptrToImageAsset(F):L.isFont?H.ptrToFontAsset(F):L.isAudio?H.ptrToAudioAsset(F):L};H.CustomFileAssetLoader=E.extend("CustomFileAssetLoader",{__construct:function({loadContents:F}){this.__parent.__construct.call(this);this.bc=F},loadContents:function(F,L){F=H.ptrToAsset(F);return this.bc(F,L)}});H.CDNFileAssetLoader=E.extend("CDNFileAssetLoader",{__construct:function(F){this.__parent.__construct.call(this);this.dc=F??null},
loadContents:function(F){let L=H.ptrToAsset(F);F=L.cdnUuid;if(""===F)return!1;const P=this.dc??null;(function(S,U){var T=new XMLHttpRequest;T.responseType="arraybuffer";T.onreadystatechange=function(){4==T.readyState&&200==T.status&&U(T)};T.open("GET",S,!0);T.send(null)})(L.cdnBaseUrl+"/"+F,S=>{L.decode(new Uint8Array(S.response),P)});return!0}});H.FallbackFileAssetLoader=E.extend("FallbackFileAssetLoader",{__construct:function(){this.__parent.__construct.call(this);this.xb=[]},addLoader:function(F){this.xb.push(F)},
loadContents:function(F,L){for(let P of this.xb)if(P.loadContents(F,L))return!0;return!1}});let I=H.computeAlignment;H.computeAlignment=function(F,L,P,S,U=1){return I.call(this,F,L,P,S,U)}};
(function(){function e(r,a,f=null){const c=r.nc,p=r.ta,q=r.sa,u=r.Fa??{i:!1};let l=null;const b=()=>{const y=a().buffer;if(null===l||l.buffer!==y)l=new Uint8Array(y);return l},d=(y,x)=>{if(0>x||(y>>>0)+x>b().length)throw new RangeError("module range out of bounds");y=4096<x?r.cb(x):r.Oa(x);if(0===y)throw Error(`could not stage ${x} bytes for the host`);return y},g=(y,x)=>{const t=d(y,x);y>>>=0;r.Z().set(l.subarray(y,y+x),t);u.i&&(u.Da+=x);return t},h=(y,x)=>{0!==y&&4096<x&&r.fa(y)},n=(y,x,t)=>{0!==
t&&(b().set(r.Z().subarray(y,y+t),x>>>0),u.i&&(u.Ba+=t))},D=(y,x)=>{const t=B(a().buffer,y),z=p();let v=0;try{v=g(y,t),x(v,t)}finally{h(v,t),q(z)}},G=y=>x=>D(x,(t,z)=>c.kf(y,t,z));return{env:{seed:()=>Date.now()*Math.random(),emscripten_get_now:()=>performance.now(),emscripten_date_now:()=>Date.now(),trace:(y,x,t,z,v,C,K)=>D(y,(Q,W)=>c.vl(Q,W,x,t,z,v,C,K)),"console.caller":()=>{},"console.log":G(0),"console.debug":G(0),"console.info":G(0),"console.warn":G(0),"console.error":G(0),"console.time":G(1),
"console.timeLog":G(2),"console.timeEnd":G(3)},rive_rt_v1:(null===f||"rive_rt_v1"===f)&&{log:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t),c.kk(y,v,t)}finally{h(v,t),q(z)}},mark_needs_update:c.lk,budget_exceeded:c.ek,error:(y,x)=>{const t=p();let z=0;try{z=g(y,x),c.ik(z,x)}finally{h(z,x),q(t)}},now:()=>performance.now(),date_now:()=>Date.now(),random:()=>crypto.getRandomValues(new Uint32Array(1))[0],features:()=>31,debug_enter:c.fk,debug_line:c.hk,debug_leave:c.gk,utc_offset:c.mk,is_dst:c.jk,zone_name:(y,
x,t)=>{const z=p();let v=0;try{v=g(x,t);const C=c.nk(y,v,t);n(v,x,t);return C}finally{h(v,t),q(z)}},arg:(y,x,t,z)=>{const v=p();let C=0,K=0;try{C=g(y,x);K=g(t,z);const Q=c.dk(C,x,K,z);n(K,t,z);return Q}finally{h(K,z),h(C,x),q(v)}},release_pages:()=>{}},rive_data_v1:(null===f||"rive_data_v1"===f)&&{view_model:c.og,root_view_model:c.ig,global_view_model:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Nf(y,v,t)}finally{h(v,t),q(z)}},global_view_model_names:(y,x,t)=>{const z=p();let v=0;try{v=g(x,
t);const C=c.Of(y,v,t);n(v,x,t);return C}finally{h(v,t),q(z)}},context:c.Af,context_parent:c.Df,context_view_model:c.Ff,context_release:c.Ef,context_equal:c.Bf,context_identity:c.Cf,has_view_model:(y,x)=>{const t=p();let z=0;try{return z=g(y,x),c.Pf(z,x)}finally{h(z,x),q(t)}},new_view_model:(y,x,t,z)=>{const v=p();let C=0,K=0;try{return C=g(y,x),K=g(t,z),c.cg(C,x,K,z)}finally{h(K,z),h(C,x),q(v)}},vmi_release:c.Eg,vmi_number:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Cg(y,v,t)}finally{h(v,
t),q(z)}},vmi_boolean:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.tg(y,v,t)}finally{h(v,t),q(z)}},vmi_string:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Fg(y,v,t)}finally{h(v,t),q(z)}},vmi_trigger:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Hg(y,v,t)}finally{h(v,t),q(z)}},vmi_color:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.ug(y,v,t)}finally{h(v,t),q(z)}},vmi_view_model:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Ig(y,v,t)}finally{h(v,t),q(z)}},vmi_property:(y,
x,t,z,v)=>{const C=p();let K=0,Q=0;try{K=g(x,t);Q=g(z,4*v);const W=c.Dg(y,K,t,Q,v);n(Q,z,4*v);return W}finally{h(Q,4*v),h(K,t),q(C)}},vmi_instance:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Ag(y,v,t)}finally{h(v,t),q(z)}},vmi_symbol_index:c.Gg,vmi_equal:c.wg,vmi_identity:c.yg,view_model_get:c.pg,vmi_list:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Bg(y,v,t)}finally{h(v,t),q(z)}},vmi_enum:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.vg(y,v,t)}finally{h(v,t),q(z)}},vmi_image:(y,
x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.zg(y,v,t)}finally{h(v,t),q(z)}},vmi_font:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.xg(y,v,t)}finally{h(v,t),q(z)}},vmi_blob:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.sg(y,v,t)}finally{h(v,t),q(z)}},vmi_artboard:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.rg(y,v,t)}finally{h(v,t),q(z)}},image_get:c.Qf,image_set:c.Rf,font_get:c.Kf,font_set:c.Mf,font_release:c.Lf,blob_present:c.sf,blob_get:(y,x,t)=>{const z=p();let v=0;try{v=
g(x,t);const C=c.qf(y,v,t);n(v,x,t);return C}finally{h(v,t),q(z)}},blob_read:(y,x,t,z)=>{const v=p();let C=0;try{C=d(t,z);const K=c.tf(y,x,C,z);n(C,t,K>>>0<=z?K>>>0:0);return K}finally{h(C,z),q(v)}},blob_name:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t);const C=c.rf(y,v,t);n(v,x,t);return C}finally{h(v,t),q(z)}},blob_set:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t),c.vf(y,v,t)}finally{h(v,t),q(z)}},blob_clear:c.pf,blob_seen:c.uf,blob_changed:c.nf,artboard_get:c.lf,artboard_set:c.mf,enum_get:(y,x,t)=>
{const z=p();let v=0;try{v=g(x,t);const C=c.Hf(y,v,t);n(v,x,t);return C}finally{h(v,t),q(z)}},enum_set:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t),c.If(y,v,t)}finally{h(v,t),q(z)}},enum_values:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t);const C=c.Jf(y,v,t);n(v,x,t);return C}finally{h(v,t),q(z)}},prop_release:c.hg,prop_equal:c.fg,prop_identity:c.gg,trigger_fire:c.mg,list_length:c.Vf,list_push:c.Xf,list_pop:c.Wf,list_shift:c.ag,list_clear:c.Sf,list_swap:c.bg,list_insert:c.Uf,list_remove:c.Yf,list_remove_at:c.$f,
list_remove_all_of:c.Zf,list_get:c.Tf,view_model_set:c.qg,color_get:c.yf,color_set:c.zf,number_get:c.dg,number_set:c.eg,boolean_get:c.wf,boolean_set:c.xf,string_get:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t);const C=c.kg(y,v,t);n(v,x,t);return C}finally{h(v,t),q(z)}},string_changed:c.jg,string_set:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t),c.lg(y,v,t)}finally{h(v,t),q(z)}},watch:c.Jg,unwatch:c.ng,convert_result:(y,x,t,z,v,C)=>{const K=p();let Q=0;try{Q=g(v,C),c.Gf(y,x,t,z,Q,C)}finally{h(Q,C),q(K)}}},
rive_artboard_v1:(null===f||"rive_artboard_v1"===f)&&{release:c.de,advance:c.gd,update:c.je,draw:c.qd,instance:c.Dd,data:c.pd,width:c.ke,height:c.Ad,set_width:c.he,set_height:c.ge,frame_origin:c.xd,set_frame_origin:c.fe,bounds:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t),c.nd(y,v,t),n(v,x,4*t)}finally{h(v,4*t),q(z)}},pointer_event:c.be,scroll_event:c.ee,gamepad_event:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.yd(y,v,t)}finally{h(v,t),q(z)}},keyboard_event:c.Ed,text_event:(y,x,t)=>{const z=
p();let v=0;try{return v=g(x,t),c.ie(y,v,t)}finally{h(v,t),q(z)}},lane:c.Fd,global_view_model:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.zd(y,v,t)}finally{h(v,t),q(z)}},animation:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.hd(y,v,t)}finally{h(v,t),q(z)}},animation_release:c.ld,animation_duration:c.kd,animation_advance:c.jd,animation_set_time:c.md,add_to_path:c.fd,node:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Gd(y,v,t)}finally{h(v,t),q(z)}},node_release:c.Td,node_transform:(y,
x,t)=>{const z=p();let v=0;try{v=g(x,4*t),c.Zd(y,v,t),n(v,x,4*t)}finally{h(v,4*t),q(z)}},node_set:c.Vd,node_world_transform:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t),c.ae(y,v,t),n(v,x,4*t)}finally{h(v,4*t),q(z)}},node_set_world_transform:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t),c.Wd(y,v,t)}finally{h(v,4*t),q(z)}},node_decompose:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t),c.Kd(y,v,t)}finally{h(v,4*t),q(z)}},node_path_verbs:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t);const C=c.Rd(y,v,t);n(v,
x,t);return C}finally{h(v,t),q(z)}},node_path_points:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.Qd(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),q(z)}},node_paint:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.Od(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),q(z)}},node_children:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.Jd(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),q(z)}},node_parent:c.Pd,property_key:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.ce(y,v,t)}finally{h(v,
t),q(z)}},draw_visit:c.sd,draw_modulated:c.rd,drawable_draw:c.td,drawable_value:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,4*z);const K=c.wd(y,x,C,z);n(C,t,4*z);return K}finally{h(C,4*z),q(v)}},drawable_string:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,z);const K=c.vd(y,x,C,z);n(C,t,z);return K}finally{h(C,z),q(v)}},drawable_properties:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t);const C=c.ud(y,v,t);n(v,x,t);return C}finally{h(v,t),q(z)}},node_ref:c.Sd,node_live:c.Md,host_artboard:c.Bd,host_node:c.Cd,
node_name:(y,x,t)=>{const z=p();let v=0;try{v=d(x,t);const C=c.Nd(y,v,t);n(v,x,C>>>0<=t?C>>>0:0);return C}finally{h(v,t),q(z)}},node_find:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Ld(y,v,t)}finally{h(v,t),q(z)}},node_artboard_metrics:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t),c.Hd(y,v,t),n(v,x,4*t)}finally{h(v,4*t),q(z)}},node_bounds:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,4*z),c.Id(y,x,C,z),n(C,t,4*z)}finally{h(C,4*z),q(v)}},context_property_key:(y,x,t)=>{const z=p();let v=0;try{return v=
g(x,t),c.od(y,v,t)}finally{h(v,t),q(z)}},node_script:c.Ud,node_value:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,4*z);const K=c.$d(y,x,C,z);n(C,t,4*z);return K}finally{h(C,4*z),q(v)}},node_string:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,z);const K=c.Yd(y,x,C,z);n(C,t,z);return K}finally{h(C,z),q(v)}},node_shape_paint:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,4*z);const K=c.Xd(y,x,C,z);n(C,t,4*z);return K}finally{h(C,4*z),q(v)}}},rive_audio_v1:(null===f||"rive_audio_v1"===f)&&{source:(y,x,t)=>{const z=
p();let v=0;try{return v=g(x,t),c.Fe(y,v,t)}finally{h(v,t),q(z)}},source_release:c.Ie,source_duration:c.He,source_sample_rate:c.Je,source_channels:c.Ge,source_to_blob:c.Ke,stream:c.Le,stream_ring:c.Pe,stream_seeks:c.Se,stream_channels:c.Me,stream_sample_rate:c.Qe,stream_seek_frame:c.Re,stream_set_loop:c.Te,stream_ended:c.Ne,stream_release:c.Oe,play:c.le,play_at_time:c.ne,play_in_time:c.pe,play_at_frame:c.me,play_in_frame:c.oe,time:c.Ue,time_frame:c.Ve,sample_rate:c.se,processor_sample_rate:c.re,processor_channels:c.qe,
sound_release:c.we,sound_play:c.ve,sound_pause:c.ue,sound_resume:c.xe,sound_stop:c.Be,sound_seek:c.ye,sound_seek_frame:c.ze,sound_completed:c.te,sound_time:c.Ce,sound_time_frame:c.De,sound_volume:c.Ee,sound_set_volume:c.Ae},rive_path_v1:(null===f||"rive_path_v1"===f)&&{"new":c.Pj,update:(y,x,t,z,v,C)=>{const K=p();let Q=0,W=0;try{Q=g(x,t),W=g(z,4*v),c.Sj(y,Q,t,W,v,C)}finally{h(W,4*v),h(Q,t),q(K)}},release:c.Rj,add:c.Nj,verbs:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t);const C=c.Tj(y,v,t);n(v,x,t);
return C}finally{h(v,t),q(z)}},points:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.Qj(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),q(z)}},effect_result:(y,x,t,z)=>{const v=p();let C=0,K=0;try{C=g(y,x),K=g(t,4*z),c.Oj(C,x,K,z)}finally{h(K,4*z),h(C,x),q(v)}}},rive_measure_v1:(null===f||"rive_measure_v1"===f)&&{path_new:(y,x,t,z)=>{const v=p();let C=0,K=0;try{return C=g(y,x),K=g(t,4*z),c.lj(C,x,K,z)}finally{h(K,4*z),h(C,x),q(v)}},contours_new:(y,x,t,z)=>{const v=p();let C=0,K=0;try{return C=
g(y,x),K=g(t,4*z),c.gj(C,x,K,z)}finally{h(K,4*z),h(C,x),q(v)}},contour_next:c.fj,length:c.kj,is_closed:c.jj,pos_tan:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,4*z),c.mj(y,x,C,z),n(C,t,4*z)}finally{h(C,4*z),q(v)}},warp:(y,x,t,z,v)=>{const C=p();let K=0;try{K=g(z,4*v),c.oj(y,x,t,K,v),n(K,z,4*v)}finally{h(K,4*v),q(C)}},extract:c.hj,extract_read:(y,x,t,z,v)=>{const C=p();let K=0,Q=0;try{K=g(x,t);Q=g(z,4*v);const W=c.ij(y,K,t,Q,v);n(K,x,t);n(Q,z,4*v);return W}finally{h(Q,4*v),h(K,t),q(C)}},release:c.nj},
rive_paint_v1:(null===f||"rive_paint_v1"===f)&&{"new":c.Fj,release:c.Gj,style:c.Jj,color:c.Cj,thickness:c.Kj,join:c.Ej,cap:c.Bj,blend_mode:c.Aj,feather:c.Dj,shader:c.Hj,shader_transform:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t),c.Ij(y,v,t)}finally{h(v,4*t),q(z)}}},rive_canvas_v1:(null===f||"rive_canvas_v1"===f)&&{"new":c.ff,release:c.gf,width:c.jf,height:c.df,resize:c.hf,image:c.ef,begin_frame:c.bf,end_frame:c.cf},rive_gpu_v1:(null===f||"rive_gpu_v1"===f)&&{features:(y,x)=>{const t=p();let z=0;
try{z=g(y,4*x);const v=c.Zh(z,x);n(z,y,4*x);return v}finally{h(z,4*x),q(t)}},canvas_new:c.Rh,canvas_release:c.Sh,canvas_color_view:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.Ph(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),q(z)}},canvas_image:c.Qh,canvas_resize:(y,x,t,z,v)=>{const C=p();let K=0;try{K=g(z,4*v);const Q=c.Th(y,x,t,K,v);n(K,z,4*v);return Q}finally{h(K,4*v),q(C)}},target_view:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.Bi(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),
q(z)}},pass_begin:(y,x,t,z)=>{const v=p();let C=0,K=0;try{return C=g(y,x),K=g(t,z),c.ai(C,x,K,z)}finally{h(K,z),h(C,x),q(v)}},pass_set_pipeline:c.ki,pass_set_vertex_buffer:c.ni,pass_set_index_buffer:c.ii,pass_set_bind_group:(y,x,t,z,v)=>{const C=p();let K=0;try{K=g(z,v),c.gi(y,x,t,K,v)}finally{h(K,v),q(C)}},pass_set_viewport:c.oi,pass_set_scissor:c.li,pass_set_stencil_reference:c.mi,pass_set_blend_color:c.hi,pass_draw:c.bi,pass_draw_indexed:c.ci,pass_finish:c.ei,pass_release:c.fi,image_view:c.$h,
buffer_new:(y,x,t,z,v)=>{const C=p();let K=0;try{return K=g(z,v),c.Jh(y,x,t,K,v)}finally{h(K,v),q(C)}},buffer_update:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,z),c.Nh(y,x,C,z)}finally{h(C,z),q(v)}},buffer_update_blob:c.Oh,buffer_new_blob:c.Kh,buffer_release:c.Mh,texture_new:(y,x)=>{const t=p();let z=0;try{return z=g(y,x),c.Ei(z,x)}finally{h(z,x),q(t)}},texture_upload:(y,x,t,z,v)=>{const C=p();let K=0,Q=0;try{K=g(x,t),Q=g(z,v),c.Gi(y,K,t,Q,v)}finally{h(Q,v),h(K,t),q(C)}},texture_release:c.Fi,sampler_new:(y,
x)=>{const t=p();let z=0;try{return z=g(y,x),c.si(z,x)}finally{h(z,x),q(t)}},sampler_release:c.ti,texture_view_new:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Hi(y,v,t)}finally{h(v,t),q(z)}},texture_view_release:c.Ii,shader_target:c.Ai,shader_asset_bytes:(y,x,t,z,v)=>{const C=p();let K=0,Q=0;try{K=g(x,t);Q=g(z,v);const W=c.ui(y,K,t,Q,v);n(Q,z,v);return W}finally{h(Q,v),h(K,t),q(C)}},shader_asset_id:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.vi(y,v,t)}finally{h(v,t),q(z)}},shader_asset_version:(y,
x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.wi(y,v,t)}finally{h(v,t),q(z)}},shader_module_from_asset:(y,x,t,z)=>{const v=p();let C=0;try{return C=g(x,t),c.xi(y,C,t,z)}finally{h(C,t),q(v)}},shader_module_from_rstb:(y,x,t,z)=>{const v=p();let C=0;try{return C=g(y,x),c.yi(C,x,t,z)}finally{h(C,x),q(v)}},shader_module_release:c.zi,bind_group_layout_new:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Dh(y,v,t)}finally{h(v,t),q(z)}},bind_group_layout_release:c.Eh,bind_group_layout_from_shader:(y,
x,t,z)=>{const v=p();let C=0;try{return C=g(t,4*z),c.Bh(y,x,C,z)}finally{h(C,4*z),q(v)}},bind_group_layout_from_shaders:(y,x,t,z,v)=>{const C=p();let K=0;try{return K=g(z,4*v),c.Ch(y,x,t,K,v)}finally{h(K,4*v),q(C)}},bind_group_layout_from_entries:(y,x,t,z,v,C,K)=>{const Q=p();let W=0,ka=0;try{return W=g(x,t),ka=g(v,C),c.Ah(y,W,t,z,ka,C,K)}finally{h(ka,C),h(W,t),q(Q)}},bind_group_new:(y,x,t,z,v,C,K)=>{const Q=p();let W=0,ka=0,za=0;try{return W=g(x,t),ka=g(z,v),za=g(C,K),c.Fh(y,W,t,ka,v,za,K)}finally{h(za,
K),h(ka,v),h(W,t),q(Q)}},bind_group_release:c.Hh,pipeline_new:(y,x,t,z)=>{const v=p();let C=0,K=0;try{return C=g(y,x),K=g(t,z),c.pi(C,x,K,z)}finally{h(K,z),h(C,x),q(v)}},pipeline_release:c.ri,bind_group_layout_from_compute_entry:(y,x,t,z)=>{const v=p();let C=0;try{return C=g(x,t),c.zh(y,C,t,z)}finally{h(C,t),q(v)}},bind_group_new_v2:(y,x,t,z)=>{const v=p();let C=0,K=0;try{return C=g(y,x),K=g(t,z),c.Gh(C,x,K,z)}finally{h(K,z),h(C,x),q(v)}},compute_pipeline_new:(y,x,t,z,v,C,K)=>{const Q=p();let W=0,
ka=0,za=0;try{return W=g(x,t),ka=g(z,4*v),za=g(C,K),c.Yh(y,W,t,ka,v,za,K)}finally{h(za,K),h(ka,4*v),h(W,t),q(Q)}},compute_pass_begin:(y,x)=>{const t=p();let z=0;try{return z=g(y,x),c.Uh(z,x)}finally{h(z,x),q(t)}},compute_pass_set_pipeline:c.Xh,compute_pass_dispatch:c.Vh,pass_draw_indirect:c.di,compute_pass_dispatch_indirect:c.Wh,texture_copy:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,z),c.Ci(y,x,C,z)}finally{h(C,z),q(v)}},texture_copy_to_buffer:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,z),c.Di(y,x,
C,z)}finally{h(C,z),q(v)}},buffer_copy:c.Ih,buffer_read:c.Lh},rive_mat4_v1:(null===f||"rive_mat4_v1"===f)&&{multiply:(y,x,t,z,v,C)=>{const K=p();let Q=0,W=0,ka=0;try{Q=g(y,x),W=g(t,z),ka=g(v,C),c.ej(Q,x,W,z,ka,C),n(Q,y,x)}finally{h(ka,C),h(W,z),h(Q,x),q(K)}},invert:(y,x,t,z)=>{const v=p();let C=0,K=0;try{C=g(y,x);K=g(t,z);const Q=c.dj(C,x,K,z);n(C,y,x);return Q}finally{h(K,z),h(C,x),q(v)}}},rive_buffer_v1:(null===f||"rive_buffer_v1"===f)&&{"new":c.Ze,update:(y,x,t)=>{const z=p();let v=0;try{v=g(x,
t),c.af(y,v,t)}finally{h(v,t),q(z)}},release:c.$e},rive_mesh_instances_v1:(null===f||"rive_mesh_instances_v1"===f)&&{"new":c.pj,resize:c.rj,update:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,z),c.sj(y,x,C,z)}finally{h(C,z),q(v)}},release:c.qj},rive_blob_v1:(null===f||"rive_blob_v1"===f)&&{asset_bytes:(y,x,t,z,v)=>{const C=p();let K=0,Q=0;try{K=g(x,t);Q=g(z,v);const W=c.We(y,K,t,Q,v);n(Q,z,v);return W}finally{h(Q,v),h(K,t),q(C)}},asset_read:(y,x,t,z,v,C)=>{const K=p();let Q=0,W=0;try{Q=g(x,t);W=d(v,
C);const ka=c.Xe(y,Q,t,z,W,C);n(W,v,ka>>>0<=C?ka>>>0:0);return ka}finally{h(W,C),h(Q,t),q(K)}},asset_version:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Ye(y,v,t)}finally{h(v,t),q(z)}}},rive_image_v1:(null===f||"rive_image_v1"===f)&&{from_asset:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.Li(y,v,t)}finally{h(v,t),q(z)}},width:c.Qi,height:c.Ni,release:c.Pi,decode:(y,x,t)=>{const z=p();let v=0;try{return v=g(y,x),c.Ji(v,x,t)}finally{h(v,x),q(z)}},decode_cancel:c.Ki,load:(y,x)=>{const t=
p();let z=0;try{return z=g(y,x),c.Oi(z,x)}finally{h(z,x),q(t)}},from_pixels:(y,x,t,z)=>{const v=p();let C=0;try{return C=g(t,z),c.Mi(y,x,C,z)}finally{h(C,z),q(v)}}},rive_font_v1:(null===f||"rive_font_v1"===f)&&{from_asset:(y,x,t)=>{const z=p();let v=0;try{return v=g(x,t),c.qh(y,v,t)}finally{h(v,t),q(z)}},decode:(y,x)=>{const t=p();let z=0;try{return z=g(y,x),c.oh(z,x)}finally{h(z,x),q(t)}},release:c.wh,metrics:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t),c.vh(y,v,t),n(v,x,4*t)}finally{h(v,4*t),q(z)}},
weight:c.xh,is_italic:c.uh,axis_count:c.mh,axis:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,4*z),c.lh(y,x,C,z),n(C,t,4*z)}finally{h(C,4*z),q(v)}},axis_value:c.nh,features:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.ph(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),q(z)}},has_glyph:c.th,with_options:(y,x,t,z,v)=>{const C=p();let K=0,Q=0;try{return K=g(x,4*t),Q=g(z,4*v),c.yh(y,K,t,Q,v)}finally{h(Q,4*v),h(K,4*t),q(C)}},glyph_verbs:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,z);const K=c.sh(y,x,C,
z);n(C,t,z);return K}finally{h(C,z),q(v)}},glyph_points:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,4*z);const K=c.rh(y,x,C,z);n(C,t,4*z);return K}finally{h(C,4*z),q(v)}}},rive_text_v1:(null===f||"rive_text_v1"===f)&&{"new":c.ql,release:c.rl,append:(y,x,t,z,v,C,K,Q,W)=>{const ka=p();let za=0;try{za=g(x,t),c.fl(y,za,t,z,v,C,K,Q,W)}finally{h(za,t),q(ka)}},set_marks:c.ul,clear:c.il,layout:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t),c.nl(y,v,t)}finally{h(v,t),q(z)}},draw:c.jl,draw_lines:c.kl,bounds:(y,x,
t)=>{const z=p();let v=0;try{v=g(x,4*t),c.gl(y,v,t),n(v,x,4*t)}finally{h(v,4*t),q(z)}},length:c.ol,lines:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.pl(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),q(z)}},runs:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.sl(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),q(z)}},glyphs:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.ll(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),q(z)}},hit_test:c.ml,caret:(y,x,t,z)=>{const v=p();let C=0;try{C=
g(t,4*z);const K=c.hl(y,x,C,z);n(C,t,4*z);return K}finally{h(C,4*z),q(v)}},selection_rects:(y,x,t,z,v)=>{const C=p();let K=0;try{K=g(z,4*v);const Q=c.tl(y,x,t,K,v);n(K,z,4*v);return Q}finally{h(K,4*v),q(C)}}},rive_shader_v1:(null===f||"rive_shader_v1"===f)&&{linear:c.pk,radial:c.qk,release:c.rk},rive_test_v1:(null===f||"rive_test_v1"===f)&&{blob:(y,x,t,z)=>{const v=p();let C=0,K=0;try{C=g(y,x);K=g(t,z);const Q=c.el(C,x,K,z);n(K,t,z);return Q}finally{h(K,z),h(C,x),q(v)}}},rive_transition_v1:(null===
f||"rive_transition_v1"===f)&&{child_draw:c.xl,child_width:c.zl,child_height:c.yl,child_artboard:c.wl},rive_renderer_v1:(null===f||"rive_renderer_v1"===f)&&{save:c.bk,restore:c.ak,transform:c.ck,draw_path:c.Yj,clip_path:c.Uj,modulate_opacity:c.$j,modulate_color:c.Zj,draw_image:c.Vj,draw_image_mesh:c.Wj,draw_image_mesh_instanced:c.Xj},rive_net_v1:(null===f||"rive_net_v1"===f)&&{fetch:(y,x,t)=>{const z=p();let v=0;try{return v=g(y,x),c.yj(v,x,t)}finally{h(v,x),q(z)}},fetch_cancel:c.zj,body_read:c.vj,
body_take:(y,x,t)=>{const z=p();let v=0;try{v=d(x,t);const C=c.wj(y,v,t);n(v,x,C>>>0<=t?C>>>0:0);return C}finally{h(v,t),q(z)}},body_blob:c.tj,body_unwait:c.xj,body_cancel:c.uj},rive_socket_v1:(null===f||"rive_socket_v1"===f)&&{open:(y,x)=>{const t=p();let z=0;try{return z=g(y,x),c.al(z,x)}finally{h(z,x),q(t)}},state:c.cl,close_code:c.Yk,buffered:c.Wk,send:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t),c.bl(y,v,t)}finally{h(v,t),q(z)}},next_length:c.$k,take:(y,x,t)=>{const z=p();let v=0;try{v=d(x,t);
const C=c.dl(y,v,t);n(v,x,C>>>0<=t?C>>>0:0);return C}finally{h(v,t),q(z)}},close:c.Xk,hold:c.Zk},rive_file_v1:(null===f||"rive_file_v1"===f)&&{decode:(y,x,t,z)=>{const v=p();let C=0,K=0;try{C=g(y,x);K=g(t,4*z);const Q=c.Ug(C,x,K,z);n(K,t,4*z);return Q}finally{h(K,4*z),h(C,x),q(v)}},decode_blob:(y,x,t)=>{const z=p();let v=0;try{v=g(x,4*t);const C=c.Wg(y,v,t);n(v,x,4*t);return C}finally{h(v,4*t),q(z)}},release:c.kh,artboard_count:c.Mg,artboard_name:(y,x,t,z)=>{const v=p();let C=0;try{C=g(t,z);const K=
c.Ng(y,x,C,z);n(C,t,z);return K}finally{h(C,z),q(v)}},bindable:(y,x,t,z)=>{const v=p();let C=0;try{return C=g(x,t),c.Og(y,C,t,z)}finally{h(C,t),q(v)}},bindable_release:c.Tg,bindable_name:(y,x,t)=>{const z=p();let v=0;try{v=g(x,t);const C=c.Sg(y,v,t);n(v,x,t);return C}finally{h(v,t),q(z)}},bindable_data:c.Pg,host_bindable:(y,x,t,z)=>{const v=p();let C=0;try{return C=g(x,t),c.Yg(y,C,t,z)}finally{h(C,t),q(v)}},bindable_equal:c.Qg,bindable_identity:c.Rg,artboard:(y,x,t,z)=>{const v=p();let C=0;try{return C=
g(x,t),c.Lg(y,C,t,z)}finally{h(C,t),q(v)}},decode_apart:(y,x,t,z,v,C)=>{const K=p();let Q=0,W=0;try{Q=g(y,x);W=g(v,4*C);const ka=c.Vg(Q,x,t,z,W,C);n(W,v,4*C);return ka}finally{h(W,4*C),h(Q,x),q(K)}},decode_blob_apart:(y,x,t,z,v)=>{const C=p();let K=0;try{K=g(z,4*v);const Q=c.Xg(y,x,t,K,v);n(K,z,4*v);return Q}finally{h(K,4*v),q(C)}},loaded:c.jh,isolation:c.Zg,lane:c.$g,lane_isolation:c.dh,lane_stoppable:c.ih,lane_busy_ms:c.ah,lane_frames:c.bh,lane_stop_after_ms:c.hh,lane_set_stop_after_ms:c.gh,lane_patience_ms:c.eh,
lane_set_patience_ms:c.fh},rive_lanes_v1:(null===f||"rive_lanes_v1"===f)&&{start:(y,x,t,z,v,C)=>{const K=p();let Q=0,W=0;try{return Q=g(t,z),W=g(v,4*C),c.Yi(y,x,Q,z,W,C)}finally{h(W,4*C),h(Q,z),q(K)}},state:c.Zi,failed:(y,x,t)=>{const z=p();let v=0;try{v=d(x,t);const C=c.Vi(y,v,t);n(v,x,C>>>0<=t?C>>>0:0);return C}finally{h(v,t),q(z)}},stop:c.$i,release:c.Wi,result:c.Xi,watch:c.cj,wait:c.aj,cancel_wait:c.Ui,wait_within:c.bj},rive_jobs_v1:(null===f||"rive_jobs_v1"===f)&&{threads:c.Ti,join:c.Ri,join_any:(y,
x,t)=>{const z=p();let v=0;try{return v=g(y,4*x),c.Si(v,x,t)}finally{h(v,4*x),q(z)}}},rive_parallel_v1:(null===f||"rive_parallel_v1"===f)&&{size:c.Mj,run:c.Lj,waiting:()=>{}},rive_shared_v1:(null===f||"rive_shared_v1"===f)&&{region_create:c.Ak,region_size:c.Ek,region_lock:c.Bk,region_unlock:c.Fk,region_read:(y,x,t,z)=>{const v=p();let C=0;try{C=d(t,z);const K=c.Dk(y,x,C,z);n(C,t,0!==K?z:0);return K}finally{h(C,z),q(v)}},region_write:(y,x,t,z)=>{const v=p();let C=0;try{return C=g(t,z),c.Gk(y,x,C,z)}finally{h(C,
z),q(v)}},region_poisoned:c.Ck,atomic_load:c.uk,atomic_store:c.vk,atomic_add:c.sk,atomic_cas:c.tk,ring_create:c.Jk,ring_write:(y,x,t,z,v)=>{const C=p();let K=0,Q=0;try{return K=g(x,t),Q=g(z,4*v),c.Ok(y,K,t,Q,v)}finally{h(Q,4*v),h(K,t),q(C)}},ring_read:(y,x,t)=>{const z=p();let v=0;try{v=d(x,t);const C=c.Lk(y,v,t);y=C-1;n(v,x,y>>>0<=t?y>>>0:0);return C}finally{h(v,t),q(z)}},ring_drop:c.Kk,ring_used:c.Nk,ring_signal:c.Mk,snapshot_create:c.Sk,snapshot_publish:(y,x,t,z,v)=>{const C=p();let K=0,Q=0;try{return K=
g(x,t),Q=g(z,4*v),c.Tk(y,K,t,Q,v)}finally{h(Q,4*v),h(K,t),q(C)}},snapshot_read:(y,x,t)=>{const z=p();let v=0;try{v=d(x,t);const C=c.Uk(y,v,t);y=C-1;n(v,x,y>>>0<=t?y>>>0:0);return C}finally{h(v,t),q(z)}},snapshot_seq:c.Vk,read_done:c.zk,signal_create:c.Pk,signal_notify:c.Qk,signal_seq:c.Rk,blob_create:(y,x)=>{const t=p();let z=0;try{return z=g(y,x),c.wk(z,x)}finally{h(z,x),q(t)}},blob_size:c.yk,blob_read:(y,x,t,z)=>{const v=p();let C=0;try{C=d(t,z);const K=c.xk(y,x,C,z);n(C,t,K>>>0<=z?K>>>0:0);return K}finally{h(C,
z),q(v)}},retain:c.Ik,release:c.Hk},rive_editor_v1:(null===f||"rive_editor_v1"===f)&&{input_bytes:(y,x,t,z,v,C,K)=>{const Q=p();let W=0,ka=0,za=0;try{W=g(y,x);ka=g(t,z);za=d(C,K);const gb=c.Kg(W,x,ka,z,v,za,K);n(za,C,gb>>>0<=K?gb>>>0:0);return gb}finally{h(za,K),h(ka,z),h(W,x),q(Q)}}}}}function k(r,a,f=null){const c=a.Fa??{i:!1},p=()=>{const l=Error(a.j);a.j=null;throw l;},q=()=>{throw Error("librive faulted in a nested script call");},u=()=>{throw Error("script VM was released");};return{kk:(null===
f||"rive_rt_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(0)),lk:(null===f||"rive_rt_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(1)),ek:(null===f||"rive_rt_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(2)),ik:(null===f||"rive_rt_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=
g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(3)),fk:(null===f||"rive_rt_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(4)),hk:(null===f||"rive_rt_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(5)),gk:(null===f||"rive_rt_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{l(a.g)}catch(d){var b=d;a.h=!0;throw b;}a.h&&q();null!==a.j&&p()})(r(6)),mk:(null===
f||"rive_rt_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(7)),jk:(null===f||"rive_rt_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(8)),nk:(null===f||"rive_rt_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(9)),dk:(null===f||"rive_rt_v1"===f)&&
(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(10)),og:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(11)),ig:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(12)),Nf:(null===f||"rive_data_v1"===f)&&(l=>(b,
d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(13)),Of:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(14)),Af:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(15)),Df:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===
a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(16)),Ff:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(17)),Ef:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(18)),Bf:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,
b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(19)),Cf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(20)),Pf:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(21)),cg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,
h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(22)),Eg:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(23)),Cg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(24)),tg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=
n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(25)),Fg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(26)),Hg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(27)),ug:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=
n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(28)),Ig:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(29)),Dg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(30)),Ag:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=
n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(31)),Gg:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(32)),wg:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(33)),yg:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&
q();null!==a.j&&p();return d})(r(34)),pg:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(35)),Bg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(36)),vg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();
null!==a.j&&p();return h})(r(37)),zg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(38)),xg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(39)),sg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&
q();null!==a.j&&p();return h})(r(40)),rg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(41)),Qf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(42)),Rf:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&
p()})(r(43)),Kf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(44)),Mf:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(45)),Lf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(46)),sf:(null===f||"rive_data_v1"===f)&&(l=>
b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(47)),qf:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(48)),tf:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(49)),rf:(null===f||"rive_data_v1"===f)&&(l=>
(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(50)),vf:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(51)),pf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(52)),uf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,
b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(53)),nf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(54)),lf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(55)),mf:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&
q();null!==a.j&&p()})(r(56)),Hf:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(57)),If:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(58)),Jf:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();
return h})(r(59)),hg:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(60)),fg:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(61)),gg:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(62)),mg:(null===f||
"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(63)),Vf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(64)),Xf:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(65)),Wf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;
let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(66)),ag:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(67)),Sf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(68)),bg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=
h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(69)),Uf:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(70)),Yf:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(71)),$f:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(72)),Zf:(null===
f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(73)),Tf:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(74)),qg:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(75)),yf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&
u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(76)),zf:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(77)),dg:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(78)),eg:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=
g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(79)),wf:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(80)),xf:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(81)),kg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&
p();return h})(r(82)),jg:(null===f||"rive_data_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(83)),lg:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(84)),Jg:(null===f||"rive_data_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(85)),ng:(null===f||"rive_data_v1"===
f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(86)),Gf:(null===f||"rive_data_v1"===f)&&(l=>(b,d,g,h,n,D)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(87)),de:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(88)),gd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;
try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(89)),je:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(90)),qd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(91)),Dd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=
h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(92)),pd:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(93)),ke:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(94)),Ad:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,
b;}a.h&&q();null!==a.j&&p();return d})(r(95)),he:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(96)),ge:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(97)),xd:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(98)),
fe:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(99)),nd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(100)),be:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(101)),ee:(null===
f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h,n,D,G,y,x)=>{0===a.g&&u();c.i&&c.l++;let t;try{t=l(a.g,b,d,g,h,n,D,G,y,x)}catch(z){throw b=z,a.h=!0,b;}a.h&&q();null!==a.j&&p();return t})(r(102)),yd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(103)),Ed:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;
}a.h&&q();null!==a.j&&p();return D})(r(104)),ie:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(105)),Fd:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(106)),zd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=
n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(107)),hd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(108)),ld:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(109)),kd:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&
q();null!==a.j&&p();return d})(r(110)),jd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(111)),md:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(112)),fd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h,n,D,G,y)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D,G,y)}catch(x){throw b=x,
a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(113)),Gd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(114)),Td:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(115)),Zd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==
a.j&&p()})(r(116)),Vd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(117)),ae:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(118)),Wd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(119)),Kd:(null===
f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(120)),Rd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(121)),Qd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(122)),Od:(null===
f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(123)),Jd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(124)),Pd:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(125)),
ce:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(126)),sd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(127)),rd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(128)),td:(null===f||
"rive_artboard_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(129)),wd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(130)),vd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(131)),ud:(null===
f||"rive_artboard_v1"===f)&&(l=>void 0===l?m("rive_artboard_v1","drawable_properties"):(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(132)),Sd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(133)),Md:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=
g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(134)),Bd:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(135)),Cd:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(136)),Nd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=
n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(137)),Ld:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(138)),Hd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(139)),Id:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=
n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(140)),od:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(141)),Ud:(null===f||"rive_artboard_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(142)),$d:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=
D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(143)),Yd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(144)),Xd:(null===f||"rive_artboard_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(145)),Fe:(null===f||"rive_audio_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,
b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(146)),Ie:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(147)),He:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(148)),Je:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,
b;}a.h&&q();null!==a.j&&p();return d})(r(149)),Ge:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(150)),Ke:(null===f||"rive_audio_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(151)),Le:(null===f||"rive_audio_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=
G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(152)),Pe:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(153)),Se:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(154)),Me:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&
q();null!==a.j&&p();return d})(r(155)),Qe:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(156)),Re:(null===f||"rive_audio_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(157)),Te:(null===f||"rive_audio_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==
a.j&&p()})(r(158)),Ne:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(159)),Oe:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(160)),le:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(161)),ne:(null===f||
"rive_audio_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(162)),pe:(null===f||"rive_audio_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(163)),me:(null===f||"rive_audio_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(164)),oe:(null===
f||"rive_audio_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(165)),Ue:(null===f||"rive_audio_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(166)),Ve:(null===f||"rive_audio_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(167)),se:(null===f||"rive_audio_v1"===
f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(168)),re:(null===f||"rive_audio_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(169)),qe:(null===f||"rive_audio_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(170)),we:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();
c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(171)),ve:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(172)),ue:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(173)),xe:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==
a.j&&p()})(r(174)),Be:(null===f||"rive_audio_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(175)),ye:(null===f||"rive_audio_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(176)),ze:(null===f||"rive_audio_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(177)),
te:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(178)),Ce:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(179)),De:(null===f||"rive_audio_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(180)),Ee:(null===f||"rive_audio_v1"===
f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(181)),Ae:(null===f||"rive_audio_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(182)),Pj:(null===f||"rive_path_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(183)),Sj:(null===f||"rive_path_v1"===f)&&(l=>(b,d,g,h,n,D)=>{0===a.g&&
u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(184)),Rj:(null===f||"rive_path_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(185)),Nj:(null===f||"rive_path_v1"===f)&&(l=>(b,d,g,h,n,D,G,y)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D,G,y)}catch(x){throw b=x,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(186)),Tj:(null===f||"rive_path_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=
l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(187)),Qj:(null===f||"rive_path_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(188)),Oj:(null===f||"rive_path_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(189)),lj:(null===f||"rive_measure_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=
l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(190)),gj:(null===f||"rive_measure_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(191)),fj:(null===f||"rive_measure_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(192)),kj:(null===f||"rive_measure_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;
try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(193)),jj:(null===f||"rive_measure_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(194)),mj:(null===f||"rive_measure_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(195)),oj:(null===f||"rive_measure_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,
b,d,g,h,n)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(196)),hj:(null===f||"rive_measure_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(197)),ij:(null===f||"rive_measure_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(198)),nj:(null===f||"rive_measure_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;
try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(199)),Fj:(null===f||"rive_paint_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(200)),Gj:(null===f||"rive_paint_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(201)),Jj:(null===f||"rive_paint_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&
q();null!==a.j&&p()})(r(202)),Cj:(null===f||"rive_paint_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(203)),Kj:(null===f||"rive_paint_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(204)),Ej:(null===f||"rive_paint_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(205)),Bj:(null===f||"rive_paint_v1"===
f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(206)),Aj:(null===f||"rive_paint_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(207)),Dj:(null===f||"rive_paint_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(208)),Hj:(null===f||"rive_paint_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,
b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(209)),Ij:(null===f||"rive_paint_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(210)),ff:(null===f||"rive_canvas_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(211)),gf:(null===f||"rive_canvas_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,
b;}a.h&&q();null!==a.j&&p()})(r(212)),jf:(null===f||"rive_canvas_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(213)),df:(null===f||"rive_canvas_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(214)),hf:(null===f||"rive_canvas_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();
null!==a.j&&p();return h})(r(215)),ef:(null===f||"rive_canvas_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(216)),bf:(null===f||"rive_canvas_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(217)),cf:(null===f||"rive_canvas_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(218)),
Zh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(219)),Rh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(220)),Sh:(null===f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(221)),Ph:(null===f||"rive_gpu_v1"===
f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(222)),Qh:(null===f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(223)),Th:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(224)),Bi:(null===f||"rive_gpu_v1"===
f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(225)),ai:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(226)),ki:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(227)),ni:(null===f||"rive_gpu_v1"===f)&&(l=>
(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(228)),ii:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(229)),gi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(230)),oi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n,D,G)=>{0===a.g&&
u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D,G)}catch(y){throw b=y,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(231)),li:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(232)),mi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(233)),hi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,
d,g,h,n)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(234)),bi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(235)),ci:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n,D)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(236)),ei:(null===f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=
!0,b;}a.h&&q();null!==a.j&&p()})(r(237)),fi:(null===f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(238)),$h:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(239)),Jh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==
a.j&&p();return D})(r(240)),Nh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(241)),Oh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(242)),Kh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&
p();return D})(r(243)),Mh:(null===f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(244)),Ei:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(245)),Gi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(246)),Fi:(null===
f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(247)),si:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(248)),ti:(null===f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(249)),Hi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();
c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(250)),Ii:(null===f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(251)),Ai:(null===f||"rive_gpu_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(252)),ui:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,
b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(253)),vi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(254)),wi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(255)),xi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;
try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(256)),yi:(null===f||"rive_gpu_v1"===f)&&(l=>void 0===l?m("rive_gpu_v1","shader_module_from_rstb"):(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(257)),zi:(null===f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(258)),Dh:(null===f||"rive_gpu_v1"===f)&&(l=>
(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(259)),Eh:(null===f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(260)),Bh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(261)),Ch:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===
a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(262)),Ah:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n,D,G)=>{0===a.g&&u();c.i&&c.l++;let y;try{y=l(a.g,b,d,g,h,n,D,G)}catch(x){throw b=x,a.h=!0,b;}a.h&&q();null!==a.j&&p();return y})(r(263)),Fh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n,D,G)=>{0===a.g&&u();c.i&&c.l++;let y;try{y=l(a.g,b,d,g,h,n,D,G)}catch(x){throw b=x,a.h=!0,b;}a.h&&q();null!==a.j&&p();return y})(r(264)),Hh:(null===
f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(265)),pi:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(266)),ri:(null===f||"rive_gpu_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(267)),zh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===
a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(268)),Gh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(269)),Yh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n,D,G)=>{0===a.g&&u();c.i&&c.l++;let y;try{y=l(a.g,b,d,g,h,n,D,G)}catch(x){throw b=x,a.h=!0,b;}a.h&&q();null!==a.j&&p();return y})(r(270)),Uh:(null===f||"rive_gpu_v1"===
f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(271)),Xh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(272)),Vh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(273)),di:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&
u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(274)),Wh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(275)),Ci:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(276)),Di:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=
n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(277)),Ih:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(278)),Lh:(null===f||"rive_gpu_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(279)),ej:(null===f||"rive_mat4_v1"===f)&&(l=>(b,d,g,h,n,D)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D)}catch(G){throw b=G,a.h=
!0,b;}a.h&&q();null!==a.j&&p()})(r(280)),dj:(null===f||"rive_mat4_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(281)),Ze:(null===f||"rive_buffer_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(282)),af:(null===f||"rive_buffer_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=
!0,b;}a.h&&q();null!==a.j&&p()})(r(283)),$e:(null===f||"rive_buffer_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(284)),pj:(null===f||"rive_mesh_instances_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(285)),rj:(null===f||"rive_mesh_instances_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&
p()})(r(286)),sj:(null===f||"rive_mesh_instances_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(287)),qj:(null===f||"rive_mesh_instances_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(288)),We:(null===f||"rive_blob_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(289)),
Xe:(null===f||"rive_blob_v1"===f)&&(l=>(b,d,g,h,n,D)=>{0===a.g&&u();c.i&&c.l++;let G;try{G=l(a.g,b,d,g,h,n,D)}catch(y){throw b=y,a.h=!0,b;}a.h&&q();null!==a.j&&p();return G})(r(290)),Ye:(null===f||"rive_blob_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(291)),Li:(null===f||"rive_image_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&
p();return h})(r(292)),Qi:(null===f||"rive_image_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(293)),Ni:(null===f||"rive_image_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(294)),Pi:(null===f||"rive_image_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(295)),Ji:(null===
f||"rive_image_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(296)),Ki:(null===f||"rive_image_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(297)),Oi:(null===f||"rive_image_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(298)),Mi:(null===f||"rive_image_v1"===
f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(299)),qh:(null===f||"rive_font_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(300)),oh:(null===f||"rive_font_v1"===f)&&(l=>void 0===l?m("rive_font_v1","decode"):(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();
return g})(r(301)),wh:(null===f||"rive_font_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(302)),vh:(null===f||"rive_font_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(303)),xh:(null===f||"rive_font_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(304)),uh:(null===f||"rive_font_v1"===
f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(305)),mh:(null===f||"rive_font_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(306)),lh:(null===f||"rive_font_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(307)),nh:(null===f||"rive_font_v1"===f)&&(l=>(b,d)=>{0===a.g&&
u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(308)),ph:(null===f||"rive_font_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(309)),th:(null===f||"rive_font_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(310)),yh:(null===f||"rive_font_v1"===f)&&(l=>(b,d,g,h,n)=>
{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(311)),sh:(null===f||"rive_font_v1"===f)&&(l=>void 0===l?m("rive_font_v1","glyph_verbs"):(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(312)),rh:(null===f||"rive_font_v1"===f)&&(l=>void 0===l?m("rive_font_v1","glyph_points"):(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=
D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(313)),ql:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","new"):()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(314)),rl:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","release"):b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(315)),fl:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","append"):
(b,d,g,h,n,D,G,y,x)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D,G,y,x)}catch(t){throw b=t,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(316)),ul:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","set_marks"):(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(317)),il:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","clear"):b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&
p()})(r(318)),nl:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","layout"):(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(319)),jl:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","draw"):(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(320)),kl:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","draw_lines"):(b,d,g,h,n)=>{0===a.g&&u();
c.i&&c.l++;try{l(a.g,b,d,g,h,n)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(321)),gl:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","bounds"):(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(322)),ol:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","length"):b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(323)),pl:(null===f||
"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","lines"):(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(324)),sl:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","runs"):(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(325)),ll:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","glyphs"):(b,d,g)=>{0===a.g&&u();
c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(326)),ml:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","hit_test"):(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(327)),hl:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","caret"):(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==
a.j&&p();return n})(r(328)),tl:(null===f||"rive_text_v1"===f)&&(l=>void 0===l?m("rive_text_v1","selection_rects"):(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(329)),pk:(null===f||"rive_shader_v1"===f)&&(l=>(b,d,g,h,n,D,G)=>{0===a.g&&u();c.i&&c.l++;let y;try{y=l(a.g,b,d,g,h,n,D,G)}catch(x){throw b=x,a.h=!0,b;}a.h&&q();null!==a.j&&p();return y})(r(330)),qk:(null===f||"rive_shader_v1"===f)&&(l=>(b,d,g,h,n,D)=>{0===
a.g&&u();c.i&&c.l++;let G;try{G=l(a.g,b,d,g,h,n,D)}catch(y){throw b=y,a.h=!0,b;}a.h&&q();null!==a.j&&p();return G})(r(331)),rk:(null===f||"rive_shader_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(332)),el:(null===f||"rive_test_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(333)),xl:(null===f||"rive_transition_v1"===f)&&(l=>(b,d)=>{0===
a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(334)),zl:(null===f||"rive_transition_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(335)),yl:(null===f||"rive_transition_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(336)),wl:(null===f||"rive_transition_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;
let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(337)),bk:(null===f||"rive_renderer_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(338)),ak:(null===f||"rive_renderer_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(339)),ck:(null===f||"rive_renderer_v1"===f)&&(l=>(b,d,g,h,n,D,G)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D,G)}catch(y){throw b=
y,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(340)),Yj:(null===f||"rive_renderer_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(341)),Uj:(null===f||"rive_renderer_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(342)),$j:(null===f||"rive_renderer_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(343)),
Zj:(null===f||"rive_renderer_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(344)),Vj:(null===f||"rive_renderer_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(345)),Wj:(null===f||"rive_renderer_v1"===f)&&(l=>(b,d,g,h,n,D,G,y)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D,G,y)}catch(x){throw b=x,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(346)),
Xj:(null===f||"rive_renderer_v1"===f)&&(l=>(b,d,g,h,n,D,G)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D,G)}catch(y){throw b=y,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(347)),yj:(null===f||"rive_net_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(348)),zj:(null===f||"rive_net_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(349)),vj:(null===f||
"rive_net_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(350)),wj:(null===f||"rive_net_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(351)),tj:(null===f||"rive_net_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(352)),xj:(null===f||"rive_net_v1"===
f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(353)),uj:(null===f||"rive_net_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(354)),al:(null===f||"rive_socket_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(355)),cl:(null===f||"rive_socket_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=
l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(356)),Yk:(null===f||"rive_socket_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(357)),Wk:(null===f||"rive_socket_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(358)),bl:(null===f||"rive_socket_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=
h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(359)),$k:(null===f||"rive_socket_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(360)),dl:(null===f||"rive_socket_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(361)),Xk:(null===f||"rive_socket_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&
q();null!==a.j&&p()})(r(362)),Zk:(null===f||"rive_socket_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(363)),Ug:(null===f||"rive_file_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(364)),Wg:(null===f||"rive_file_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();
return h})(r(365)),kh:(null===f||"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(366)),Mg:(null===f||"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(367)),Ng:(null===f||"rive_file_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(368)),Og:(null===
f||"rive_file_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(369)),Tg:(null===f||"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(370)),Sg:(null===f||"rive_file_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(371)),Pg:(null===f||"rive_file_v1"===
f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(372)),Yg:(null===f||"rive_file_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(373)),Qg:(null===f||"rive_file_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(374)),Rg:(null===f||"rive_file_v1"===
f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(375)),Lg:(null===f||"rive_file_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(376)),Vg:(null===f||"rive_file_v1"===f)&&(l=>(b,d,g,h,n,D)=>{0===a.g&&u();c.i&&c.l++;let G;try{G=l(a.g,b,d,g,h,n,D)}catch(y){throw b=y,a.h=!0,b;}a.h&&q();null!==a.j&&p();return G})(r(377)),Xg:(null===f||
"rive_file_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(378)),jh:(null===f||"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(379)),Zg:(null===f||"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(380)),$g:(null===f||
"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(381)),dh:(null===f||"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(382)),ih:(null===f||"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(383)),ah:(null===f||"rive_file_v1"===f)&&
(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(384)),bh:(null===f||"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(385)),hh:(null===f||"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(386)),gh:(null===f||"rive_file_v1"===f)&&(l=>(b,d)=>{0===a.g&&
u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(387)),eh:(null===f||"rive_file_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(388)),fh:(null===f||"rive_file_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(389)),Yi:(null===f||"rive_lanes_v1"===f)&&(l=>(b,d,g,h,n,D)=>{0===a.g&&u();c.i&&c.l++;let G;try{G=l(a.g,
b,d,g,h,n,D)}catch(y){throw b=y,a.h=!0,b;}a.h&&q();null!==a.j&&p();return G})(r(390)),Zi:(null===f||"rive_lanes_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(391)),Vi:(null===f||"rive_lanes_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(392)),$i:(null===f||"rive_lanes_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=
d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(393)),Wi:(null===f||"rive_lanes_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(394)),Xi:(null===f||"rive_lanes_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(395)),cj:(null===f||"rive_lanes_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&
p();return d})(r(396)),aj:(null===f||"rive_lanes_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(397)),Ui:(null===f||"rive_lanes_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(398)),bj:(null===f||"rive_lanes_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(399)),
Ti:(null===f||"rive_jobs_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(400)),Ri:(null===f||"rive_jobs_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(401)),Si:(null===f||"rive_jobs_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(402)),Mj:(null===
f||"rive_parallel_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(403)),Lj:(null===f||"rive_parallel_v1"===f)&&(l=>void 0===l?m("rive_parallel_v1","run"):b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(404)),Ak:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(405)),
Ek:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(406)),Bk:(null===f||"rive_shared_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(407)),Fk:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(408)),Dk:(null===f||"rive_shared_v1"===
f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(409)),Gk:(null===f||"rive_shared_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(410)),Ck:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(411)),uk:(null===f||"rive_shared_v1"===
f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(412)),vk:(null===f||"rive_shared_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(413)),sk:(null===f||"rive_shared_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(414)),tk:(null===f||"rive_shared_v1"===
f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(415)),Jk:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(416)),Ok:(null===f||"rive_shared_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(417)),Lk:(null===f||
"rive_shared_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(418)),Kk:(null===f||"rive_shared_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(419)),Nk:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(420)),Mk:(null===
f||"rive_shared_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(421)),Sk:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(422)),Tk:(null===f||"rive_shared_v1"===f)&&(l=>(b,d,g,h,n)=>{0===a.g&&u();c.i&&c.l++;let D;try{D=l(a.g,b,d,g,h,n)}catch(G){throw b=G,a.h=!0,b;}a.h&&q();null!==a.j&&p();return D})(r(423)),
Uk:(null===f||"rive_shared_v1"===f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;let h;try{h=l(a.g,b,d,g)}catch(n){throw b=n,a.h=!0,b;}a.h&&q();null!==a.j&&p();return h})(r(424)),Vk:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(425)),zk:(null===f||"rive_shared_v1"===f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{l(a.g)}catch(d){var b=d;a.h=!0;throw b;}a.h&&q();null!==a.j&&p()})(r(426)),Pk:(null===f||"rive_shared_v1"===
f)&&(l=>()=>{0===a.g&&u();c.i&&c.l++;try{var b=l(a.g)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p();return b})(r(427)),Qk:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(428)),Rk:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(429)),wk:(null===f||"rive_shared_v1"===f)&&(l=>(b,d)=>{0===a.g&&u();c.i&&
c.l++;let g;try{g=l(a.g,b,d)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p();return g})(r(430)),yk:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(431)),xk:(null===f||"rive_shared_v1"===f)&&(l=>(b,d,g,h)=>{0===a.g&&u();c.i&&c.l++;let n;try{n=l(a.g,b,d,g,h)}catch(D){throw b=D,a.h=!0,b;}a.h&&q();null!==a.j&&p();return n})(r(432)),Ik:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&
c.l++;let d;try{d=l(a.g,b)}catch(g){throw b=g,a.h=!0,b;}a.h&&q();null!==a.j&&p();return d})(r(433)),Hk:(null===f||"rive_shared_v1"===f)&&(l=>b=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b)}catch(d){throw b=d,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(434)),Kg:(null===f||"rive_editor_v1"===f)&&(l=>void 0===l?m("rive_editor_v1","input_bytes"):(b,d,g,h,n,D,G)=>{0===a.g&&u();c.i&&c.l++;let y;try{y=l(a.g,b,d,g,h,n,D,G)}catch(x){throw b=x,a.h=!0,b;}a.h&&q();null!==a.j&&p();return y})(r(435)),kf:(null===f||"env"===
f)&&(l=>(b,d,g)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g)}catch(h){throw b=h,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(436)),vl:(null===f||"env"===f)&&(l=>(b,d,g,h,n,D,G,y)=>{0===a.g&&u();c.i&&c.l++;try{l(a.g,b,d,g,h,n,D,G,y)}catch(x){throw b=x,a.h=!0,b;}a.h&&q();null!==a.j&&p()})(r(437))}}function m(r,a){return()=>{throw Error("failed to call unlinked import function "+r+"."+a);}}function w(r,a,f){if(a+f>r.byteLength)throw Error("out of bounds memory access");}function B(r,a){a>>>=0;if(4>a)return 0;
w(r,a,0);const f=(new DataView(r)).getUint32(a-4,!0);w(r,a,f);return f}function E(r,a,f){a>>>=0;f>>>=0;w(r,a,f);if("undefined"!==typeof TextDecoder)return(new TextDecoder("utf-16le",{ignoreBOM:!0})).decode(new Uint8Array(r,a,f));r=0===a%2?new Uint16Array(r,a,f>>1):new Uint16Array(r.slice(a,a+f-f%2));a="";for(f=0;f<r.length;f+=4096)a+=String.fromCharCode.apply(null,r.subarray(f,f+4096));return a}function I(r,a,f){let c=Lb.get(f);void 0===c&&(c=new Map,Lb.set(f,c));f=c.get(a);if(void 0===f){for(let p=
0;32>p&&void 0===f;p++){const q=a+16+4*p>>>2;0===Atomics.compareExchange(r,q,0,1)&&(f={ja:q,jb:2+p})}f??={ja:-1,jb:34+Atomics.add(r,a+144>>>2,1)};c.set(a,f)}return f}function F(r,a,f,c,p=null,q=()=>{},u=0){a>>>=0;const l=f%4294967296,b=Math.floor(f/4294967296);let d=null,g=null,h=null,n=null,D=null,G=null;const y=()=>{const M=r();M!==d&&(d=M,g=new Uint8Array(d),h=new Int32Array(d),n=new Uint32Array(d))};y();const x=I(h,a,u);null!==p&&Atomics.store(p,2,x.jb);const t=(M,aa)=>{const X=c().buffer;X!==
D&&(D=X,G=new Uint8Array(X));return M+aa<=G.length?G:null},z=(M,aa,X,ha,ta)=>{for(let oa=0;oa<ta;oa++)M[aa+oa]=X[ha+oa]},v=M=>{for(null!==p&&Atomics.store(p,3,M);0!==Atomics.compareExchange(h,M>>>2,0,x.jb);)if(null!==p&&0!==Atomics.load(p,5))throw Atomics.store(p,3,0),W(),Error("processor output ended");},C=M=>{Atomics.store(h,M>>>2,0);null!==p&&Atomics.store(p,3,0)};let K=0;const Q=(M,aa)=>{y();M>>>=0;if(0===(M&2147483648))return 0;var X=(M&2147483647)>>>12,ha=Atomics.load(n,a+148+4*(X>>>10)>>>2);
if(0===ha)return 0;X=ha+24*(X&1023);ha=X>>>2;if(0<=x.ja){if(Atomics.store(n,x.ja,X),ha=Atomics.load(n,ha),0===(ha&4096)||0!==((ha^M)&4095))return Atomics.store(n,x.ja,1),0}else for(;;){const ta=Atomics.load(n,ha);if(0===(ta&4096)||0!==((ta^M)&4095))return 0;if(Atomics.compareExchange(n,ha,ta,ta+8192)===ta)break}K=X;M=Atomics.load(n,X+4>>>2);return n[M>>>2]!==aa||n[X+16>>>2]!==l||n[X+20>>>2]!==b?(W(),0):M},W=()=>{0!==K&&(0<=x.ja?Atomics.store(n,x.ja,1):Atomics.sub(n,K+0>>>2,8192),K=0)},ka=M=>{M=Q(M,
3);if(0!==M){4294967295===Atomics.add(n,M+24>>>2,1)&&Atomics.add(n,M+28>>>2,1);v(M+4);try{const aa=n[M+16>>>2],X=n[M+32>>>2]>>>2;for(let ha=0;ha<aa;ha++){const ta=n[X+ha]+0>>>2;Atomics.add(h,ta,1);Atomics.notify(h,ta)}}finally{C(M+4),W()}}},za=(M,aa,X,ha,ta)=>{const oa=Math.min(ta,n[M+8>>>2]-aa);z(g,M+32+aa,X,ha,oa);z(g,M+32,X,ha+oa,ta-oa)},gb=(M,aa,X,ha,ta)=>{var oa=n[M+8>>>2];aa%=oa;oa=Math.min(ta,oa-aa);z(X,ha,g,M+32+aa,oa);z(X,ha+oa,g,M+32,ta-oa)},xb=new Uint8Array(4),yb=new Uint32Array(xb.buffer),
kb=()=>{q("a processor cannot pass shared objects through rings or snapshots, as the audio thread may not hold or give them back; pass them in Audio.start's argument");return 0},kc=(M,aa,X,ha)=>{M=Q(M,1);if(0===M)return 0;let ta=0,oa=0;v(M+4);try{const Oa=n[M+20>>>2];if(0===Oa)return 0;const La=n[M+16>>>2];gb(M,La,xb,0,4);oa=yb[0];if(0!==(oa&2147483648))return kb();if(null===aa){if(oa<=ha)return 0}else{if(0===X||oa>ha)return oa+1;gb(M,La+4,aa,X,oa)}n[M+16>>>2]=(La+4+oa)%n[M+8>>>2];n[M+20>>>2]=Oa-
4-oa;ta=n[M+28>>>2]}finally{C(M+4),W()}ka(ta);return oa+1},sb=(M,aa,X)=>{M=Q(M,0);if(0===M)return-1;try{aa>>>=0;var ha=0!==(aa&3)||aa+4>n[M+8>>>2]?-1:M+32+aa>>>2;return 0>ha?-1:X(ha)>>>0}finally{W()}};return{region_create:()=>0,region_size:M=>{M=Q(M,0);if(0===M)return 0;M=n[M+8>>>2];W();return M},region_lock:()=>0,region_unlock:()=>{},region_read:()=>0,region_write:()=>0,region_poisoned:M=>{M=Q(M,0);if(0===M)return 0;M=0!==n[M+16>>>2]?1:0;W();return M},atomic_load:(M,aa)=>sb(M,aa,X=>Atomics.load(h,
X)),atomic_store:(M,aa,X)=>sb(M,aa,ha=>{Atomics.store(h,ha,X|0);return 0}),atomic_add:(M,aa,X)=>sb(M,aa,ha=>Atomics.add(h,ha,X|0)),atomic_cas:(M,aa,X,ha)=>sb(M,aa,ta=>Atomics.compareExchange(h,ta,X|0,ha|0)),ring_create:()=>0,ring_write:(M,aa,X,ha,ta)=>{aa>>>=0;X>>>=0;ha=t(aa,X);M=null!==ha?Q(M,1):0;if(0===M)return 0;if(0!==ta)return W(),kb();ta=0;v(M+4);try{const oa=n[M+8>>>2];if(4+X>oa)return 2;const Oa=n[M+20>>>2];if(Oa+4+X>oa)return 0;const La=n[M+16>>>2];yb[0]=X;za(M,(La+Oa)%oa,xb,0,4);za(M,(La+
Oa+4)%oa,ha,aa,X);n[M+20>>>2]=Oa+4+X;ta=n[M+24>>>2]}finally{C(M+4),W()}ka(ta);return 1},ring_read:(M,aa,X)=>{aa>>>=0;X>>>=0;const ha=t(aa,X);return null!==ha?kc(M,ha,aa,X):0},ring_drop:(M,aa)=>kc(M,null,0,aa>>>0),ring_used:M=>{M=Q(M,1);if(0===M)return 0;v(M+4);const aa=n[M+20>>>2];C(M+4);W();return aa},ring_signal:(M,aa)=>{M=Q(M,1);if(0===M)return 0;aa=n[M+(0!==aa?28:24)>>>2];W();return aa},snapshot_create:()=>0,snapshot_publish:(M,aa,X,ha,ta)=>{aa>>>=0;X>>>=0;ha=t(aa,X);M=null!==ha?Q(M,2):0;if(0===
M)return 0;try{const Oa=n[M+8>>>2];if(0!==ta)return kb();if(X>Oa)return 0;v(M+4);try{ta=M+16>>>2;var oa=Atomics.load(n,ta);const La=M+40>>>2;if(0!==((0!==oa?Atomics.load(n,La+oa-1):0)&2147483648))return kb();oa%=2;const hb=(M+32>>>2)+oa,lb=Atomics.load(n,hb)|1;Atomics.store(n,hb,lb);Atomics.load(n,hb);z(g,M+48+oa*Oa,ha,aa,X);Atomics.store(n,La+oa,X);Atomics.store(n,hb,lb+1);Atomics.store(n,ta,oa+1);4294967295===Atomics.add(n,M+24>>>2,1)&&Atomics.add(n,M+28>>>2,1)}finally{C(M+4)}return 1}finally{W()}},
snapshot_read:(M,aa,X)=>{aa>>>=0;X>>>=0;const ha=t(aa,X);M=null!==ha?Q(M,2):0;if(0===M)return 0;try{for(;;){const oa=Atomics.load(n,M+16>>>2);if(0===oa)return 0;var ta=oa-1;const Oa=(M+32>>>2)+ta,La=Atomics.load(n,Oa);if(0!==(La&1))continue;const hb=Atomics.load(n,(M+40>>>2)+ta),lb=n[M+8>>>2];ta=M+48+ta*lb;const lc=0!==(hb&2147483648),Mb=Math.min(hb,lb);!lc&&0!==aa&&Mb<=X&&z(ha,aa,g,ta,Mb);if(Atomics.compareExchange(n,Oa,La,La)===La)return lc?kb():Mb+1}}finally{W()}},snapshot_seq:M=>{M=Q(M,2);if(0===
M)return 0;M=4294967296*Atomics.load(n,M+28>>>2)+Atomics.load(n,M+24>>>2);W();return M},signal_create:()=>0,signal_notify:M=>ka(M),signal_seq:M=>{M=Q(M,3);if(0===M)return 0;M=4294967296*Atomics.load(n,M+28>>>2)+Atomics.load(n,M+24>>>2);W();return M},blob_create:()=>0,blob_size:M=>{M=Q(M,4);if(0===M)return 0;M=n[M+8>>>2];W();return M},blob_read:(M,aa,X,ha)=>{aa>>>=0;X>>>=0;ha>>>=0;const ta=t(X,ha);M=null!==ta?Q(M,4):0;if(0===M)return 0;const oa=n[M+8>>>2];ha=aa<oa?Math.min(ha,oa-aa):0;z(ta,X,g,M+16+
aa,ha);W();return ha},retain:()=>0,release:()=>{}}}function L(r,a,f){const c=Atomics.load(f,2);2>c||(r=new Int32Array(r()),f=Atomics.load(f,3),0!==f&&Atomics.compareExchange(r,f>>>2,c,0),34>c&&Atomics.store(r,((a>>>0)+16>>>2)+c-2,0))}function P(r){return String(r?.message??r)}function S(r,a,f=new Map){const c=u=>{const l=r().buffer;return E(l,u,B(l,u))},p={};for(var q of zb)p[q]=u=>a(c(u));q=u=>l=>{l=c(l);const b=f.get(l);void 0===b?a(`Timer '${l}' does not exist`):(u&&f.delete(l),a(`${l}: ${(Ya()-
b).toFixed(3)}ms`))};p["console.caller"]=()=>{};p["console.time"]=u=>f.set(c(u),Ya());p["console.timeLog"]=q(!1);p["console.timeEnd"]=q(!0);return p}function U(r){let a=null,f=null;const c=q=>f??P(q),p={env:S(()=>a,r.log,r.Qa),rive_shared_v1:r.hb(()=>a),rive_rt_v1:{now:r.now??Ya},rive_lane_v1:{error:(q,u)=>{f=E(a.buffer,q,u);r.Uc?.(f)},fuel_check:r.Xa??Ic}};void 0!==r.eb&&(p[r.eb]=r.Cb(()=>a));try{const q=(new WebAssembly.Instance(r.module,p)).exports;a=q.memory;return{exports:q,memory:a,Wa:c}}catch(q){return{error:f??
P(q)}}}function T(r,a,f=!1){try{const c=r.exports;c[f?"__riveLaneReset":"__riveLiftedStart"]?.();const p=a.input,q=c.__rive_lane_alloc(p.length)>>>0;(new Uint8Array(r.memory.buffer,q,p.length)).set(p);const u=c[a.prefix+a.Va](q,p.length,...(a.ec??[]));a.fa&&c.__rive_lane_free(q);return{result:u}}catch(c){return{error:r.Wa(c)}}}function na(r){const a=U(r);r=void 0===a.error?T(a,r):a;return void 0===r.error?{...a,result:r.result}:r}function pa(r,a,f,c,p,q){let u=null;const l=G=>{u??=G};var b=Ya()+1E3,
d="processor init overran its budget";const g=na({module:r,hb:G=>p(G,l),log:q,Xa:()=>{if(Ya()>b)throw d;},prefix:Nb.processor,Va:a,input:f,ec:[c.sampleRate,c.Rc,c.channels],fa:!0});if(void 0!==g.error||null!==u)return{error:g.error??u};b=Infinity;d="processor overran its block budget";const h=g.exports,n=g.memory;let D=null;return{qa:{ed(G,y,x,t=0){0<t&&(b=Ya()+t);try{const z=h.__rive_processor_process(G,y)>>>0;if(null!==u)return u;const v=G*c.channels;if(null===D||D.buffer!==n.buffer||D.byteOffset!==
z||D.length!==v)D=new Float32Array(n.buffer,z,v);x(D);h.__riveFrameMinor?.();return null}catch(z){return g.Wa(z)}finally{b=Infinity}}}}}function wa(r,a){a=performance.now()+a;for(let f=1;;f++){if(r())return!0;if(0===(f&63)&&performance.now()>=a)return!1}}function Z(){const r=new MessageChannel;return new Promise(a=>{r.port1.onmessage=()=>{r.port1.close();a()};r.port2.postMessage(0)})}function ca(r,a,f,c){const p={},q={rive_rt_v1:{now:()=>{if(null!==f.view&&0!==Atomics.load(f.view,f.stop))throw Error("stopped by another part");
return performance.now()+c},budget_exceeded:u=>{f.Aa=u;throw Error("execution exceeded timeout");},error:(u,l)=>{f.ca=[u,l]},debug_enter:()=>{},debug_line:()=>0,debug_leave:()=>{}},rive_parallel_v1:{waiting:()=>{}}};for(const u of WebAssembly.Module.imports(r)){let l,b;r=(l=p)[b=u.module]??(l[b]={});"memory"===u.kind?r[u.name]=a:"function"===u.kind&&(r[u.name]=q[u.module]?.[u.name]??(()=>{throw Error(`parallel code called the host through ${u.module}.${u.name}`);}))}return p}function ea(){function r(u,
l,b){-1===Atomics.compareExchange(p,48,-1,u)&&(u=l.state,null!==u.ca?(p[49]=2,p[50]=u.ca[0],p[51]=u.ca[1]):0<=u.Aa?(p[49]=3,p[52]=u.Aa):(p[49]=1,b=(new TextEncoder).encode(String(b?.message??b)).subarray(0,512),(new Uint8Array(p.buffer,4544,b.length)).set(b),p[53]=b.length),Atomics.store(l.view,l.state.stop,1))}function a(u){var l=128+16*q;if(Atomics.compareExchange(p,l+1,u,0)!==u)return!1;u=p[l+2];l=p[32];const b=c.get(p[33]);if(void 0===b)return!0;var d=b.memory.buffer;b.buffer!==d&&(b.buffer=d,
b.view=new Int32Array(d));d=b.view;var g=p[34]>>>0;const h=b.state;h.ca=null;h.Aa=-1;h.view=d;h.stop=g+640>>>2;var n=b.exports;0!==b.Ob&&(n.__riveCallSpill.value=b.Ob+65520);try{n.__riveLoadGlobals(p[35])}catch(x){return r(u,b,x),!0}const D=d[g+12>>>2],G=d[g>>>2],y=d[g+4>>>2];g=d[g+8>>>2]>>>2;n=n.__riveParallelCall;for(let x=u;x<D&&0===Atomics.load(d,h.stop);x+=l)try{n(G,d[g+x],y)}catch(t){r(u,b,t);break}return!0}async function f(){if(String(q)!==globalThis.process?.env?.RIVE_PARALLEL_DEAF_THREAD){var u=
Atomics.load(p,0),l=()=>Atomics.load(p,0)!==u,b=globalThis.navigator?.userAgent??"";b="function"===typeof Atomics.waitAsync&&!(b.includes("AppleWebKit/")&&!b.includes("Chrome/"))&&void 0===globalThis.process?.env?.RIVE_PARALLEL_TIMED_WAITS;Atomics.store(p,54,b?1:2);for(var d=performance.now();;)if(wa(l,.05))u=Atomics.load(p,0),Atomics.store(p,16*q+131,u),a(u)&&Atomics.store(p,128+16*q,u);else{Atomics.add(p,16,1);if(b){const g=Atomics.waitAsync(p,0,u);g.async&&await g.value}else 2<=performance.now()-
d?(await Z(),d=performance.now()):Atomics.wait(p,0,u,2);Atomics.sub(p,16,1)}}}const c=new Map;let p=null,q=-1;return{message(u){var l=u?.riveParallelTeam;if(void 0!==l)return p=new Int32Array(l.words),q=l.index,f(),!0;l=u?.riveParallelVm;if(void 0!==l){u=new Int32Array(l.ready);const d={ca:null,Aa:-1,view:null,stop:0};try{var b=new WebAssembly.Module(l.bytes);const g=l.memory,h=(new WebAssembly.Instance(b,ca(b,g,d,performance.timeOrigin-l.origin))).exports,n=void 0===h.__riveSpillFloor?0:l.spill;
0!==n&&(h.__riveSpillFloor.value=n);c.set(l.key,{exports:h,memory:g,state:d,Ob:n,buffer:null,view:null});Atomics.store(u,q,1)}catch(g){Atomics.store(u,q,2)}Atomics.notify(u,q);return!0}b=u?.riveParallelDrop;return void 0!==b?(c.delete(b),!0):!1}}}function ja(r){function a(b){for(q??={R:new Int32Array(new SharedArrayBuffer(5056)),ka:[],bb:[]};q.ka.length+1<Math.min(b,64);){const d=q.ka.length,g=r.start();if(null===g)break;g.postMessage({riveParallelTeam:{words:q.R.buffer,index:d}});q.ka.push(g)}return q}
function f(b){const d=q.bb[b];if(void 0===d)return!0;if(Atomics.load(q.R,16*b+131)===d)return!1;q.bb[b]=void 0;return!0}function c(b,d,g){const h=q.R,n=128+16*d;Atomics.load(h,n+1)===b.Ga&&(0===Atomics.load(b.view,b.stop)&&1E3<=g-b.ic&&b.na(Error("a thread of the page's team did not start its part of a parallel call within 1000 ms")),0!==Atomics.load(b.view,b.stop)?Atomics.compareExchange(h,n+1,b.Ga,0)===b.Ga&&(q.bb[d]=Atomics.load(h,n+3),b.Qb.add(d)):1<=g-b.Wb&&(b.Wb=g,Atomics.notify(h,0)))}function p(b,
d){const g=q.R;for(const h of b.zb){const n=128+16*h;for(let D=1;Atomics.load(g,n)!==b.Ga;D++)if(0===(D&1023)){if(b.Qb.has(h))break;if(0===Atomics.load(b.view,b.stop)&&void 0!==d)try{d()}catch(G){b.na(G)}c(b,h,performance.now())}}}let q=null,u=1,l=null;return{Bl:function(b,d,g){const h=b.instance.exports;if(1>=g||!r.oc()||void 0===h.__riveParallelCall||void 0===h.__riveSaveGlobals||void 0===h.__riveRawAlloc)return null;({ka:g}=a(g));if(0===g.length)return null;const n=y=>{try{return h.__riveRawAlloc(y)>>>
0}catch{return 0}},D=n(Math.max(h.__riveGlobalBytes.value,4));if(0===D)return null;const G={key:u++,vb:D,ready:new Int32Array(new SharedArrayBuffer(4*g.length)),gb:!1};g.forEach((y,x)=>{const t=n(65520);0===t?Atomics.store(G.ready,x,2):y.postMessage({riveParallelVm:{key:G.key,bytes:d,memory:b.memory,spill:t,ready:G.ready.buffer,origin:performance.timeOrigin}})});return G},ready:async function(b){const d=performance.now()+1E4;for(;b.ready.some(g=>0===g)&&performance.now()<d;)await new Promise(g=>setTimeout(g,
1))},release:function(b){for(const d of q?.ka??[])d.postMessage({riveParallelDrop:b.key})},Al:function(b,d,g,h){if(d?.gb)throw Error("parallel calls cannot nest");if(0!==(g&3))throw Error("parallel call control block is not aligned");var n=b.memory.buffer;b.Vb?.buffer!==n&&(b.Vb=new Int32Array(n));const D=b.Vb;n=D[g+12>>>2];const G=[];for(var y=0;y<(d?.ready.length??0)&&G.length+1<n;y++)1===Atomics.load(d.ready,y)&&f(y)&&G.push(y);y=G.length+1;0!==D[g+16>>>2]&&(n=y,D[g+12>>>2]=n);D[g+16>>>2]=y>=n?
1:0;for(var x of[128,256,384,512,516,640,20])Atomics.store(D,g+x>>>2,0);const t=b.instance.exports;b=t.__riveParallelCall;x=D[g+0>>>2];const z=D[g+4>>>2],v=D[g+8>>>2]>>>2;if(1===y){for(d=0;d<n;d++)b(x,D[v+d],z);return 1}const C=q.R;d.gb=!0;try{t.__riveSaveGlobals(d.vb);C[32]=y;C[33]=d.key;C[34]=g;C[35]=d.vb;Atomics.store(C,48,-1);const Q=Atomics.load(C,0)+1|0||1;G.forEach((ka,za)=>{ka=128+16*ka;C[ka+2]=za+1;Atomics.store(C,ka+1,Q)});Atomics.store(C,0,Q);0!==Atomics.load(C,16)&&Atomics.notify(C,0);
let W=null;var K=performance.now();l={zb:G,Ga:Q,view:D,stop:g+640>>>2,ic:K,Wb:K,Qb:new Set,na(ka){W??=ka;-1===Atomics.compareExchange(C,48,-1,0)&&Atomics.store(D,g+640>>>2,1)}};for(K=0;K<n&&0===Atomics.load(D,g+640>>>2);K+=y)try{b(x,D[v+K],z)}catch(ka){l.na(ka);break}p(l,t.__riveFuelCheck);if(0<Atomics.load(C,48)){const ka=C[49];if(2===ka)h.ca(C[50],C[51]);else if(3===ka&&(h.kc(C[52]),null!==W))throw W;const za=new Uint8Array(C[53]);za.set(new Uint8Array(C.buffer,4544,za.length));throw Error(1===
ka?(new TextDecoder).decode(za):"parallel part trapped");}if(null!==W)throw W;return y}finally{d.gb=!1,l=null}},waiting:function(){const b=l;if(null!==b){var d=performance.now();for(const g of b.zb)c(b,g,d)}},message:ea().message,Yc(b){b=Math.trunc(b??NaN);return Number.isFinite(b)?Math.min(Math.max(b,1),64):Math.min(globalThis.navigator?.hardwareConcurrency??1,8)},state(){const b=null===q?0:Atomics.load(q.R,54);return{team:q?.ka.length??0,waits:1===b?"async":2===b?"timed":"none"}}}}function ua(r){r=
[0,...r,11];return new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,r.length+2,1,r.length,...r])}function Ha(r){let a=0,f=8;const c=()=>{const [d,g]=la(r,f);f=g;return d},p=()=>{const d=r[f++];123===d&&(a=Math.max(a,1));return 99!==d&&100!==d},q=()=>{var d=r[f++];if(253===d)d=c(),a=Math.max(a,256<=d&&275>=d?2:1),11>=d||92===d||93===d?(c()&64&&c(),c()):12===d||13===d?f+=16:21<=d&&34>=d?f+=1:84<=d&&91>=d&&(c()&64&&c(),c(),f+=1);else if(252===d){d=c();if(d>=Ob.length)return!1;for(let g=
0;g<Ob[d];g++)c()}else if(254===d)3===c()?f+=1:(c()&64&&c(),c());else if(40<=d&&62>=d)c()&64&&c(),c();else if(2<=d&&4>=d)123===r[f]&&(a=Math.max(a,1)),c();else if(14===d)for(d=c();0<=d&&f<r.length;d--)c();else if(28===d)for(d=c();0<d&&f<r.length;d--){if(!p())return!1}else if(17===d||19===d)c(),c();else if(67===d||68===d)f+=67===d?4:8;else if(32<=d&&38>=d||Ab.includes(d))c();else if(!(1>=d||5===d||11===d||15===d||26===d||27===d||209===d||69<=d&&196>=d))return!1;return!0};for(;f<r.length;){var u=r[f];
const [d,g]=la(r,f+1);f=g;if(1===u)for(u=c();0<u&&f<r.length;u--){if(96!==r[f++])return-1;for(var l=0;2>l;l++)for(var b=c();0<b&&f<r.length;b--)if(!p())return-1}else if(10===u)for(u=c();0<u&&f<r.length;u--){l=Math.min(c()+f,r.length);for(b=c();0<b&&f<l;b--)if(c(),!p())return-1;for(;f<l;)if(!q())return-1}f=g+d}return a}function la(r,a){let f=0,c=0,p;do p=r[a++],f|=(p&127)<<c,c+=7;while(p&128);return[f>>>0,a]}function Ia(r){const a=[];do{const f=r&127;r>>>=7;a.push(r?f|128:f)}while(r);return a}function Ca(r){const a=
[];for(let f=8;f<r.length;){const [c,p]=la(r,f+1);a.push({id:r[f],at:f,body:p,end:p+c});f=p+c}return a}function ya(r){const a=[];for(const f of Ca(r)){if(0!==f.id)continue;const [c,p]=la(r,f.body);Bb.some(q=>q.length===c&&q.every((u,l)=>r[p+l]===u))&&a.push(r.subarray(p+c,f.end))}return a}function Va(r){var a=Ca(r);const f=a.find(u=>8===u.id);var c=a.filter(u=>u!==f);if(void 0===f||!c.some(u=>7===u.id))return r;const p=la(r,f.body)[0];a=[r.subarray(0,8)];for(var q of c){c=r.subarray(q.body,q.end);
if(7===q.id){const [u,l]=la(r,q.body);c=Array.from("__riveLiftedStart",b=>b.charCodeAt(0));c=Uint8Array.from([...Ia(u+1),...r.subarray(l,q.end),...Ia(c.length),...c,0,...Ia(p)])}a.push(Uint8Array.from([q.id,...Ia(c.length)]),c)}r=new Uint8Array(a.reduce((u,l)=>u+l.length,0));q=0;for(const u of a)r.set(u,q),q+=u.length;return r}function Cb(r){var a=Ca(r),f=a.find(G=>5===G.id);const c=a.find(G=>2===G.id);if(void 0===f||void 0===c)return{N:r,memory:null};let [p,q]=la(r,f.body);var u=r[q++];if(1!==p||
0===(u&2))return{N:r,memory:null};const [l,b]=la(r,q);var d=u&1?la(r,b)[0]:65536,g="function"===typeof SharedArrayBuffer&&!1!==globalThis.crossOriginIsolated,h=d;u=null;if(g)for(h=Math.min(d,32768);;)try{u=new WebAssembly.Memory({initial:l,maximum:h,shared:g});break}catch(G){if(!(G instanceof RangeError)||h<=l)throw G;h=Math.max(l,h>>>1)}else u=new WebAssembly.Memory({initial:l,maximum:h});d=G=>[...Ia(G.length),...Array.from(G,y=>y.charCodeAt(0))];h=[...d(ib[0]),...d(ib[1]),2,g?3:1,...Ia(l),...Ia(h)];
const [n,D]=la(r,c.body);g=[r.subarray(0,8)];for(const G of a)G!==f&&(a=r.subarray(G.body,G.end),G===c&&(a=Uint8Array.from([...Ia(n+1),...r.subarray(D,G.end),...h])),g.push(Uint8Array.from([G.id,...Ia(a.length)]),a));r=new Uint8Array(g.reduce((G,y)=>G+y.length,0));f=0;for(const G of g)r.set(G,f),f+=G.length;return{N:r,memory:u}}function Pb(r){var a=Ca(r);const f=a.find(b=>11===b.id);if(void 0===f)return r;let [c,p]=la(r,f.body);const q=[Uint8Array.from(Ia(c))];for(var u=0;u<c;u++){var l=void 0;[l,
p]=la(r,p);2===l&&(p=la(r,p)[1]);if(1!==l)for(l=r[p++];11!==l;l=r[p++])p=la(r,p)[1];const [b,d]=la(r,p);q.push(Uint8Array.from([1,...Ia(b)]),r.subarray(d,d+b));p=d+b}u=[r.subarray(0,8)];for(const b of a)a=b===f?Qb(q):r.subarray(b.body,b.end),u.push(Uint8Array.from([b.id,...Ia(a.length)]),a);return Qb(u)}function Qb(r){const a=new Uint8Array(r.reduce((c,p)=>c+p.length,0));let f=0;for(const c of r)a.set(c,f),f+=c.length;return a}function Jc(r,a,f,c){switch(c){case 0:return r();case 1:return r(a[f]);
case 2:return r(a[f],a[f+1]);case 3:return r(a[f],a[f+1],a[f+2]);case 4:return r(a[f],a[f+1],a[f+2],a[f+3]);case 5:return r(a[f],a[f+1],a[f+2],a[f+3],a[f+4]);case 6:return r(a[f],a[f+1],a[f+2],a[f+3],a[f+4],a[f+5]);case 7:return r(a[f],a[f+1],a[f+2],a[f+3],a[f+4],a[f+5],a[f+6]);case 8:return r(a[f],a[f+1],a[f+2],a[f+3],a[f+4],a[f+5],a[f+6],a[f+7]);default:return r(...a.subarray(f,f+c))}}const zb="console.caller console.log console.debug console.info console.warn console.error".split(" "),Rb=[["rive_rt_v1",
"now",["job","worker"],null],["rive_lanes_v1","wait_within",[],"blocks on a signal, which only the main lane may; a worker awaits Signal.next or Port.receive instead"],["rive_shared_v1","region_lock",["job","worker"],"locks a shared region, which the audio thread may not wait on; share through atomics, rings and snapshots instead"],["rive_shared_v1","read_done",[],null],["rive_shared_v1",null,["job","worker","processor"],null],["rive_lane_v1",null,["job","worker","processor"],null],["rive_job_v1",
null,["job"],null],["rive_worker_v1",null,["worker"],null],["env","console.caller",["job","worker","processor"],null],["env","console.log",["job","worker","processor"],null],["env","console.debug",["job","worker","processor"],null],["env","console.info",["job","worker","processor"],null],["env","console.warn",["job","worker","processor"],null],["env","console.error",["job","worker","processor"],null],["env","console.time",["job","worker"],null],["env","console.timeLog",["job","worker"],null],["env",
"console.timeEnd",["job","worker"],null]],Db=[["rive.jobs","job"],["rive.workers","worker"],["rive.audio","processor"]],Nb={job:"__rive_job_",worker:"__rive_worker_",processor:"__rive_processor_"},mc={starting:0,running:1,done:2,failed:3,stopped:4},Lb=new Map,Ya=void 0!==globalThis.performance?()=>globalThis.performance.now():Date.now,Ic=()=>{},Sb=[253,12,...Array(16).fill(0)],nc=ua([...Sb]),oc=ua([...Sb,...Sb,253,128,2]),Ob=[0,0,0,0,0,0,0,0,2,1,2,1,2,1,2,1,1,1],Ab=[12,13,16,18,63,64,65,66,208,210],
Bb=Db.map(([r])=>Array.from(r,a=>a.charCodeAt(0))),ib=["rive_parallel_v1","memory"];(function(r){function a(A,J=null){return{nc:k(qa.Kc,A,J),Z:qa.Z,ta:qa.ta,Oa:qa.Oa,sa:qa.sa,cb:qa.cb,fa:qa.fa,Fa:Ka}}function f(A){Tb??={Nb:Kc(nc),Ib:Kc(oc)};A=[A,...ya(A)];if(Tb.Nb&&Tb.Ib||A.every(J=>Kc(J)))return null;A=Math.max(...A.map(Ha));return!Tb.Nb&&0<A?"this browser lacks WebAssembly SIMD, so this file's scripts are off; bake with wasmSimd: off to support it":Tb.Ib||2!==A?null:"this browser lacks WebAssembly relaxed SIMD, so this file's scripts are off; bake with wasmSimd: on to support it"}
function c(A){const {N:J,memory:O}=Cb(A.N);A.Ma=O;return J}function p(A,J){null!==J&&null!==A.instance&&(A.ga=mb.Bl(A,J,A.Eb()))}function q(A,J){const O=e(a(A.I),()=>{if(null===A.memory)throw Error("script passed memory to the host while its module was still starting");return A.memory});if(null!==A.Ma){let R;const V=O[R=ib[0]]??(O[R]={});V[ib[1]]=A.Ma;const ba=V.size,da=Lc(A);V.size=()=>da&&1<ba()?mb.Yc(Da.parallelParts):1;const fa=O.rive_rt_v1,ia=fa.budget_exceeded;fa.budget_exceeded=xa=>{A.qb=!0;
return ia(xa)};const va={ca:(xa,Ma)=>fa.error(xa,Ma),kc:xa=>A.qb?void 0:ia(xa)};V.run=xa=>{A.qb=!1;return mb.Al(A,A.ga,xa>>>0,va)};V.waiting=mb.waiting;A.Eb=V.size}for(const R of WebAssembly.Module.imports(J))if("function"===R.kind){let V,ba,da,fa;(da=(V=O)[ba=R.module]??(V[ba]={}))[fa=R.name]??(da[fa]=m(R.module,R.name))}return O}function u(A,J){const O=qa.ta();for(const {name:R}of WebAssembly.Module.exports(J)){if(!R.startsWith("__rive"))continue;J=3*R.length+1;const V=qa.Oa(J);qa.Xb(R,V,J);qa.exports._rive_web_vm_module_export(A.I.g,
V)}qa.sa(O);A=qa.exports._rive_web_vm_start_refusal(A.I.g);if(0!==A)throw Error(qa.wa(A));}function l(A,J){A.memory=J.exports.memory;A.N=null;A.mc=Object.keys(J.exports).filter(ia=>ia.startsWith("__riveCall")).map(ia=>J.exports[ia]).filter(ia=>{if(!(ia instanceof WebAssembly.Global))return!1;try{return ia.value=ia.value,!0}catch{return!1}});A.lc=[];const O=qa.exports._rive_web_vm_start_fuel(A.I.g),R=J.exports.__riveFuelArm,V=J.exports.__riveFuelEnd,ba=0<O&&void 0!==R&&void 0!==V,da=qa.exports._rive_web_vm_booting;
da(A.I.g);const fa=qa.ta();A.instance=J;try{ba&&R(O),J.exports.__riveLiftedStart?.(),ba&&V()}catch(ia){throw A.instance=null,qa.sa(fa),A.I.j=null,ia;}finally{da(0)}}async function b(A){try{const R=Va(c(A)),V=await WebAssembly.compile(R),ba=Lc(A)&&null!==Ub?Pb(R):null;if(0!==A.I.g){u(A,V);var J=D(V);xd(V);var O=await WebAssembly.instantiate(V,q(A,V));await J;0!==A.I.g&&(l(A,O),p(A,ba),null!==A.ga&&await mb.ready(A.ga))}}catch(R){A.error=P(R)}}function d(A,J){if(A.length!==J.length)return!1;for(let O=
0;O<A.length;O++)if(A[O]!==J[O])return!1;return!0}function g(A,J,O){A={N:A,module:J,error:O,oa:new Set,Za:null};Eb.push(A);8<Eb.length&&Eb.shift();return A}function h(A,J){if(!yd(A)){g(A,J,null);for(const O of zd())O.postMessage({riveLane:{bytes:A,module:J}})}}function n(A,J){for(const V of WebAssembly.Module.imports(A)){a:{A=J;var O=V.module,R=V.name;for(const [ba,da,fa,ia]of Rb)if(O===ba&&(null===da||R===da)){A=fa.includes(A)?null:ia??"";break a}A=""}if(null!==A)throw Error("lane module imports "+
V.module+"."+V.name+", which it cannot reach");}}function D(A,J=!1){const O=[];for(const [R,V]of Db)for(const ba of WebAssembly.Module.customSections(A,R)){const da=Va(new Uint8Array(ba));if(yd(da))continue;const fa=ia=>{n(ia,V);h(da,ia)};if(J)try{fa(new WebAssembly.Module(da))}catch(ia){}else O.push(WebAssembly.compile(da).then(fa).catch(()=>{}))}return Promise.all(O)}function G(A,J,O){let R=Eb.find(V=>V.oa.has(A));if(void 0===R){const V=J();R=Eb.find(ba=>d(ba.N,V));if(void 0===R){R=g(V,null,null);
try{const ba=new WebAssembly.Module(V);n(ba,O);R.module=ba}catch(ba){R.error=P(ba)}}R.oa.add(A);8<R.oa.size&&R.oa.delete(R.oa.values().next().value)}return R}function y(A=!1,J=0){return(O,R)=>A?F(()=>qa.Z().buffer,qa.exports._rive_shared_table(),J,O,null,R):e(a({g:1,j:null,h:!1,Fa:Ka},"rive_shared_v1"),O,"rive_shared_v1").rive_shared_v1}function x(A){A=qa.Qc(A);if(null!==A)throw A;}function t(A){const J=A.Za;A.Za=null;if(null!==J)return J.Qa.clear(),J;const O={qa:0,rb:null,Kb:0,Qa:new Map,reset:!1};
return Object.assign(O,U({module:A.module,eb:"rive_job_v1",Cb:()=>({cancelled:()=>O.rb(),reuse_pages:()=>O.Kb}),hb:y(),log:R=>qa.ab(O.qa,R),Qa:O.Qa,now:Mc,Xa:()=>x(O.qa)}))}function z(){var A=Da.audioWorkletUrl;if("string"===typeof A)return A;A=r.riveAudioWorkletSource;if(pc()||"string"!==typeof A)return null;Ad??=URL.createObjectURL(new Blob([A],{type:"text/javascript"}));return Ad}function v(){return pc()||!0===globalThis.crossOriginIsolated?"undefined"!==typeof SharedArrayBuffer&&(qa?.memory()??
ra.memory)?.buffer instanceof SharedArrayBuffer?void 0!==r.riveScenePage?ta():C():"real time audio needs librive built with threads":"real time audio needs cross origin isolation"}function C(){if(null===z())return"real time audio needs riveScripting.audioWorkletUrl";if("undefined"===typeof AudioContext)return"real time audio needs Web Audio";const A=Da.audioContext;return"closed"===A?.state?"real time audio cannot start on a closed AudioContext":Nc.get(A)?.ia?"real time audio stalled the host's AudioContext; hand riveScripting a new one":
null}function K(){let A=[],J=null;return{aa(O){null!==J?J(O):A.push(O)},open(O){J=O;for(const R of A)J(R);A=[]},na(O){for(const R of A)Vb({id:R.id,kind:"failed",text:O});A=[]}}}function Q(A){for(const J of[...ra.$.keys()])Vb({id:J,kind:"failed",text:A})}function W(A,J,O,R,V,ba=V){let da=!1,fa=-1,ia=0;const va=setInterval(()=>{if("closed"===A.state)clearInterval(va),ba("script audio context closed");else{var xa=Atomics.load(J,0),Ma=(0<ra.$.size||null!==ra.U||0<ia)&&"running"===A.state;ia=xa===fa&&
Ma?ia+1:0;fa=xa;xa=da?0!==Atomics.load(J,1)?30:R:O;ia>=xa&&(clearInterval(va),V(da?"processor stalled the audio thread":"script audio worklet never answered"))}},50);return{ready(){da=!0;ia=0},stop:()=>clearInterval(va)}}function ka(A,J){return{context:A,aa:J.aa,ra:new Set,bd:J,M:null,ia:null}}function za(A,J,O=!0){A.bd.na(J);ra.output===A&&(ra.output=null);O&&void 0===Da.audioContext&&A.context.close?.()}function gb(A){let J=Nc.get(A);void 0===J&&(J={R:new Int32Array(new SharedArrayBuffer(24)),ia:!1},
Nc.set(A,J),A.addEventListener("statechange",()=>{"closed"!==A.state||J.ia||Oc(J.R)}));return J}function xb(){const A=globalThis.navigator?.audioSession;"auto"===A?.type&&(A.type="playback")}function yb(A,J=()=>A.resume()){if(!Pc.has(A)){Pc.add(A);var O=["pointerdown","pointerup","keydown","touchend"],R=()=>J(),V=setTimeout(()=>console.warn("script audio waits for a click, tap or key press on the page"),1E3),ba=()=>{if("running"===A.state||"closed"===A.state){Pc.delete(A);clearTimeout(V);A.removeEventListener("statechange",
ba);for(const da of O)globalThis.removeEventListener(da,R,{capture:!0})}};for(const da of O)globalThis.addEventListener(da,R,{capture:!0});A.addEventListener("statechange",ba);ba()}}function kb(){xb();const A=new AudioContext;yb(A);return A}function kc(A,J){let O=!0,R=!1;const V=()=>{O&&"running"===A.state&&(R=!0,A.suspend())};A.addEventListener("statechange",V);V();return()=>{O=!1;A.removeEventListener("statechange",V);xb();const ba=globalThis.navigator?.userActivation;var da=globalThis.document?.permissionsPolicy??
globalThis.document?.featurePolicy;da=(globalThis.top??globalThis)!==globalThis&&!1!==da?.allowsFeature?.("autoplay");(R||da||!1!==ba?.hasBeenActive)&&A.resume();"running"!==A.state&&yb(A);J()}}function sb(A){A.port.onmessage=null;A.port.postMessage({kind:"end"});A.disconnect()}function M(A=!1){const J=Da.audioContext??(A?new AudioContext:kb()),O=K(),R=ka(J,O),V=gb(J);let ba=null,da=null;const fa=va=>{ra.output===R&&(da?.stop(),Q(va),za(R,va,!1))};R.ia=va=>{da?.stop();null!==ba&&sb(ba);Q(va);za(R,
va,!1)};const ia=()=>{da=W(J,V.R,Infinity,20,va=>lb(J,va),fa);null!==ba&&da.ready()};J.addEventListener("statechange",()=>{"closed"===J.state&&fa("script audio context closed")});J.audioWorklet.addModule(z()).then(()=>{ba=new AudioWorkletNode(J,"rive-processors",Qc(Rc(V.R),Sc));ba.port.onmessage=va=>Vb(va.data);ba.connect(J.destination);da?.ready();O.open(va=>ba.port.postMessage(va))}).catch(va=>{da?.stop();za(R,Wb(va))});A?R.M=kc(J,ia):ia();return R}function aa(){const A=Tc;Tc=Math.min(1E4,2*A);
return A}function X(A){A.port.postMessage({kind:"end"});A.port.close();Wa===A&&(Wa=null)}function ha(){null!==Wa&&(0===Atomics.load(Wa.state,0)||0!==Atomics.load(Wa.state,3))&&Date.now()-Wa.pb>Wa.ob&&X(Wa);if(null===Wa){const A=new Int32Array(new SharedArrayBuffer(256)),J=new Int32Array(new SharedArrayBuffer(24)),O=new MessageChannel;Wa={state:A,Jc:J,port:O.port1,pb:0,ob:1E4};r.riveScenePage.post({riveAudio:{...Rc(J),state:A.buffer,port:O.port2}},[O.port2]);Atomics.wait(A,0,0,2E3);Wa.pb=Date.now();
0!==Atomics.load(A,3)&&(Wa.ob=aa())}return Wa}function ta(){if(Date.now()<Uc.Tb)return Uc.text;const {state:A}=ha();if(0===Atomics.load(A,0))return"real time audio got no answer from its page";const J=Atomics.load(A,3);return 0===J?null:(new TextDecoder).decode((new Uint8Array(A.buffer,16,J)).slice())}function oa(){const A=ha(),J=A.state,O=A.Jc,R=A.port,V={get state(){return Bd[Atomics.load(J,2)]},get sampleRate(){return Atomics.load(J,1)}},ba=K(),da=ka(V,ba);let fa=null,ia=!1,va=4;const xa=()=>{"closed"===
V.state?Oc(O):0<va--&&setTimeout(xa,1500)},Ma=(Ba,Sa=0)=>{fa.stop();X(A);xa();ia||(Uc={text:Ba,Tb:Date.now()+aa()});Q(Ba);za(da,Ba,!1);La(Sa)};fa=W(V,O,Infinity,20,Ba=>Ma(Ba,3E3),Ma);R.onmessage=Ba=>{const Sa=Ba.data.kind;"ready"===Sa?(ia=!0,Tc=1E3,fa.ready(),ba.open(Ea=>R.postMessage(Ea))):"unavailable"===Sa?Ma(Ba.data.text):Vb(Ba.data)};null!==ra.U&&Oa(da);return da}function Oa(A){const J=ra.U;if(null===J)A.aa({kind:"ring",at:0});else{var O=J.rate/A.context.sampleRate,R=new Int32Array(ra.memory.buffer,
ra.U.at,3);Atomics.store(R,0,Atomics.load(R,1));Atomics.store(R,2,Math.ceil(1024*Math.max(1,O)));Atomics.notify(R,0);A.aa({...J,step:O})}}function La(A){clearTimeout(Cd);if(null===ra.output&&null!==ra.U){var J=new Int32Array(ra.memory.buffer,ra.U.at,3);Atomics.store(J,2,0);Atomics.notify(J,0);Cd=setTimeout(hb,A)}}function hb(){null===ra.output&&null!==ra.U&&(null===v()?qc():La(1050))}function lb(A,J){gb(A).ia=!0;for(const O of Vc.get(A)??[])O(J);ra.output?.context===A&&ra.output.ia?.(J)}function lc(A,
J,O,R){const V=0===Atomics.load(O,0)&&0===Atomics.load(O,1);0!==Atomics.load(O,4)||V?J&&A.close():"running"===A.state&&(J?Dd.add(R):lb(A,"processor stalled the audio thread"))}function Mb(){const A=Da.audioWorkletUrl;let J=Da.audioContext;void 0===J&&(globalThis.nrdp.audio.output.open(),J=new AudioContext);J.forceStart?.();const O=K(),R=ka(J,O),V=new Int32Array(new SharedArrayBuffer(24));let ba=null,da=!1,fa=!1;const ia=Ba=>{if(!fa){fa=!0;va.stop();ba?.terminate();if(da){for(const Sa=Ya()+200;Ya()<
Sa;);Oc(V);Q(Ba)}za(R,Ba)}},va=W(J,V,40,2,ia),xa=Ba=>(...Sa)=>{try{Ba(...Sa)}catch(Ea){ia(Wb(Ea))}},Ma=xa(()=>{(new AudioWorkletNode(J,"rive-processors",Qc(Rc(V),Sc))).connect(J.destination);da=!0;va.ready();O.open(Ba=>ba.send(Ba))});fetch(A).then(Ba=>{if(!Ba.ok)throw Error(A+" answered HTTP "+Ba.status);return Ba.text()}).then(Ba=>{if(!fa){var Sa=J.audioWorklet;Sa.active=!0;Sa.init(xa(()=>{fa||(ba=globalThis.nrdp.thread.start({url:A,source:Ba,audio:J}),ba.addEventListener("raw-message",Ea=>"ready"===
Ea.kind?Ma():Vb(Ea)))}))}}).catch(Ba=>ia(Wb(Ba)));return R}function qc(){ra.output?.M&&void 0!==Da.audioContext&&(ra.output.context.close(),ra.output=null);let A;(A=ra).output??(A.output=void 0!==r.riveScenePage?oa():pc()?Mb():M());return ra.output}function xd(A){try{null===ra.output&&!1!==Da.audioEarly&&void 0===Da.audioContext&&!pc()&&Db.some(([J,O])=>"processor"===O&&0<WebAssembly.Module.customSections(A,J).length)&&!0===globalThis.matchMedia?.("(hover: hover) and (pointer: fine)").matches&&0===
globalThis.navigator?.maxTouchPoints&&"disallowed"!==globalThis.navigator?.getAutoplayPolicy?.("audiocontext")&&null===v()&&(ra.output=M(!0))}catch{}}function Ed(A){const J=new Set([...ra.$.values()].map(O=>O.Ab));for(const O of A.ra){if(8>=A.ra.size)break;J.has(O)||(A.ra.delete(O),A.aa({kind:"forget",moduleId:O}))}}function Fd(A,J,O){const R=J.qc;A.ra.add(J.Ab);A.aa({...J.start,bytes:O?R.N:null})}function Vb(A){const J=ra.$.get(A.id);void 0!==J&&("resend"===A.kind?null!==ra.output&&Fd(ra.output,
J,!0):qa.ad(J.Vc,Oe[A.kind],A.text??""))}let qa=null,Mc=Ya;const Ta=new Map,Ka={i:!1,l:0,Da:0,Ba:0,Ca:0,Ea:0},Kc=r.riveScriptingValidate??(A=>WebAssembly.validate(A)),Pe=!0===r.riveScriptingLaneTwin;let Tb=null;const Lc=A=>"function"===typeof SharedArrayBuffer&&A.Ma?.buffer instanceof SharedArrayBuffer,Eb=[];let zd=()=>[],Ub=null;const mb=ja({oc:()=>null!==Ub,start(){const A=qa.exports._rive_web_parallel_team_thread();return 0===A?null:Ub(A)??null}}),yd=A=>Eb.some(J=>d(J.N,A)),Gd=A=>{mb.message(A)||
(A=A?.riveLane,void 0!==A&&h(A.bytes,A.module))},Hd=globalThis.process?.Ll?.("worker_threads");!1===Hd?.Ml?Hd.Ql.i("message",Gd):void 0!==globalThis.WorkerGlobalScope&&globalThis.addEventListener("message",A=>Gd(A.data));const rc=new Map;let Qe=1;const Wc=new Map;let Re=1;const ra={output:null,$:new Map,next:1,U:null,memory:null},pc=()=>void 0!==globalThis.nrdp?.audio?.output;let Ad=null;const Sc=Math.random().toString(36).slice(2),Rc=A=>({memory:qa?.memory()??ra.memory,table:qa?.exports._rive_shared_table()??
0,counter:A.buffer}),Qc=(A,J)=>({numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{memory:A.memory,table:A.table,counter:A.counter,heap:J}}),Oc=A=>L(()=>(qa?.memory()??ra.memory).buffer,qa?.exports._rive_shared_table()??0,A),Wb=A=>"script audio has no worklet: "+P(A),Nc=new WeakMap,Pc=new WeakSet,Bd=["suspended","running","closed"];let Wa=null,Tc=1E3,Uc={text:"",Tb:0},Cd=0;const Vc=new WeakMap,Dd=new Set,Oe={running:mc.running,failed:mc.failed,log:4294967295},Da={hc(A){if(null===
qa){qa=A;var J=performance.timeOrigin-qa.Wc||0;Mc=()=>performance.now()+J}},Jl(A,J){zd=A;Ub=J},register(A,J){J=J.slice();Ta.set(A,{I:{g:A,j:null,h:!1,Fa:Ka},N:J,instance:null,memory:null,Ma:null,Eb:null,ga:null,ba:null,error:f(J),names:new Map})},release(A){const J=Ta.get(A);J&&(J.I.g=0,Ta.delete(A),null!==J.ga&&mb.release(J.ga))},Pl(){return mb.state()},$c(){const A=[];for(const J of Ta.values())if(null===J.instance&&null===J.error){let O;(O=J).ba??(O.ba=b(J));A.push(J.ba)}return Promise.all(A)},
start(A){A=Ta.get(A);if(!A)return"script module was never registered";if(null===A.instance&&null===A.error){if(null!==A.ba)return"script module is still being prepared";try{const J=Va(c(A)),O=new WebAssembly.Module(J);u(A,O);D(O,!0);xd(O);l(A,new WebAssembly.Instance(O,q(A,O)));p(A,Lc(A)&&null!==Ub?Pb(J):null)}catch(J){A.error=P(J)}}return A.error},ba(A){A=Ta.get(A);return null===A?.instance&&null===A.error&&null!==A.ba?1:0},Ic(A,J){return"function"===typeof Ta.get(A)?.instance?.exports[qa.wa(J)]?
1:0},call(A,J,O,R,V,ba,da){A=Ta.get(A);if(!A||null===A.instance)return 1;let fa=A.names.get(J);void 0===fa&&(fa=A.instance.exports[qa.wa(J)]??null,A.names.set(J,fa));if("function"!==typeof fa)return 1;J=A.mc;const ia=A.lc,va=ia.length;for(let xa=0;xa<J.length;xa++)ia.push(J[xa].value);try{const xa=Jc(fa,qa.wb(),R>>3,O);qa.wb()[V>>3]="number"===typeof xa?xa:0;return 0}catch(xa){return A.I.j=null,qa.Xb(P(xa),ba,da),A.I.h?3:2}finally{for(O=0;O<J.length;O++)J[O].value=ia[va+O];ia.length=va}},cd(A,J){if(A=
Ta.get(A))A.I.j=qa.wa(J)},read(A,J,O,R){A=Ta.get(A)?.memory;if(!A||J+R>A.buffer.byteLength)return 0;qa.Z().set(new Uint8Array(A.buffer,J,R),O);Ka.i&&(Ka.Ca+=R);return 1},write(A,J,O,R){A=Ta.get(A)?.memory;if(!A||J+R>A.buffer.byteLength)return 0;(new Uint8Array(A.buffer,J,R)).set(qa.Z().subarray(O,O+R));Ka.i&&(Ka.Ea+=R);return 1},Hl(A,J){A=Ta.get(A)?.memory;if(!A||J>=A.buffer.byteLength)return-1;A=(new Uint8Array(A.buffer)).indexOf(0,J);return 0>A?-1:A-J},Xc(A){return(A=Ta.get(A)?.memory)?A.buffer.byteLength/
65536:0},Bc(){const A=[];for(const J of Ta.keys()){const O=qa.exports._rive_web_vm_frame_boundary(J);0!==O&&A.push(qa.wa(O))}return A},sc(A){Ka.i=!!A;Ka.l=0;Ka.Da=0;Ka.Ba=0;Ka.Ca=0;Ka.Ea=0},Lc(){return{hostCalls:Ka.l,bytesStaged:Ka.Da,bytesCopiedOut:Ka.Ba,bytesRead:Ka.Ca,bytesWritten:Ka.Ea}},runJob:function(A,J,O,R,V,ba,da){J=G(J,O,"job");if(null!==J.error)return{ok:!1,error:J.error};O=t(J);if(void 0!==O.error)return{ok:!1,error:O.error};O.qa=A;O.rb=ba;O.Kb=da;A=T(O,{prefix:Nb.job,Va:R,input:V},O.reset);
if(void 0!==A.error)return{ok:!1,error:A.error};try{const fa=O.memory.buffer,ia=new Uint32Array(fa,A.result>>>0,2),va=0===ia[1]?new Uint8Array(0):new Uint8Array(fa,ia[0],ia[1]);void 0!==O.exports.__riveLaneReset&&fa.byteLength<=65536*da&&!ba()&&(O.reset=!0,J.Za=O);return{ok:!0,output:va}}catch(fa){return{ok:!1,error:O.Wa(fa)}}},workerStart:function(A,J,O,R,V,ba){J=G(J,O,"worker");if(null!==J.error)return{ok:!1,error:J.error};R=na({module:J.module,eb:"rive_worker_v1",Cb:da=>({finished:(fa,ia,va)=>
ba.finished(fa,new Uint8Array(da().buffer,ia>>>0,va>>>0)),wait:ba.wait,stopping:ba.Gl}),Uc:da=>qa.Pc(A,da),hb:y(),log:da=>qa.ab(A,da),now:Mc,Xa:()=>x(A),prefix:Nb.worker,Va:R,input:V,fa:!0});if(void 0!==R.error)return{ok:!1,error:R.error};V=Qe++;rc.set(V,{wake:R.exports.__rive_worker_wake,pc:R.exports.__riveFrameMinor});return{ok:!0,id:V}},workerWake:function(A,J,O){try{return rc.get(A).wake(J,O),null}catch(R){return P(R)}},workerCollect:function(A){try{return rc.get(A)?.pc?.(),null}catch(J){return P(J)}},
workerEnd:function(A){rc.delete(A)},processorStart:function(A,J,O,R,V,ba,da){J=G(J,O,"processor");if(null!==J.error)return{ok:!1,error:J.error};R=pa(J.module,R,V,ba,y(Pe,da),fa=>qa.ab(A,fa));if(void 0!==R.error)return{ok:!1,error:R.error};V=Re++;Wc.set(V,R.qa);return{ok:!0,id:V}},processorRender:function(A,J,O,R){return Wc.get(A).ed(J,O,R)},processorEnd:function(A){Wc.delete(A)}};Da.audioRefusal=v;Da.audioSampleRate=()=>{const A=qc();!0===globalThis.navigator?.userActivation?.isActive?(A.M?.(),A.M=
null):A.M&&yb(A.context,()=>{if(A.M){A.M?.();A.M=null;var J=void 0}else J=A.context.resume();return J});return A.context.sampleRate};Da.audioStart=function(A,J,O,R,V,ba,da,fa){const ia=G(J,O,"processor");if(null!==ia.error)return{ok:!1,error:ia.error};O=qc();O.M?.();O.M=null;const va=ra.next++;A={Vc:A,Ab:J,qc:ia,start:{kind:"start",id:va,moduleId:J,entry:R,input:V,format:{sampleRate:ba.sampleRate,maxFrames:ba.Rc,channels:ba.channels},hardBlocks:da,sharedOwner:fa}};ra.$.set(va,A);Fd(O,A,!O.ra.has(J));
Ed(O);return{ok:!0,id:va}};Da.audioStop=function(A){ra.$.delete(A);null!==ra.output&&(ra.output.aa({kind:"stop",id:A}),Ed(ra.output))};Da.audioForChild=function(A,J){const O=new Int32Array(A.state),R=new Int32Array(A.counter),V=A.port,ba=Ea=>{null!==Ea&&(Ea=(new TextEncoder).encode(Ea).subarray(0,240),(new Uint8Array(O.buffer,16)).set(Ea),Atomics.store(O,3,Ea.length));Atomics.store(O,0,1);Atomics.notify(O,0)},da=Da.audioContext;let fa=null;try{const Ea=Dd.has(J)?"real time audio is off for a file that stalled its audio thread":
C();if(null!==Ea)return ba(Ea),()=>{};fa=da??kb()}catch(Ea){return ba(Wb(Ea)),()=>{}}const ia=()=>Atomics.store(O,2,Bd.indexOf(fa.state));Atomics.store(O,1,fa.sampleRate);ia();fa.addEventListener("statechange",ia);ba(null);const va=Ea=>V.postMessage({kind:"unavailable",text:Ea});let xa=Vc.get(fa);void 0===xa&&(xa=new Set,Vc.set(fa,xa));xa.add(va);let Ma=null,Ba=!1;const Sa=()=>{Ba||(Ba=!0,Atomics.store(R,5,1),xa.delete(va),ia(),void 0!==da&&fa.removeEventListener("statechange",ia),V.close(),null!==
Ma&&(sb(Ma),Ma=null),setTimeout(lc,1500,fa,void 0===da,R,J))};V.onmessage=Ea=>{"end"===Ea.data.kind?Sa():Ma?.port.postMessage(Ea.data)};fa.audioWorklet.addModule(z()).then(()=>{Ba||(Ma=new AudioWorkletNode(fa,"rive-processors",Qc(A,`${Sc}:${J}`)),Ma.port.onmessage=Ea=>V.postMessage(Ea.data),Ma.connect(fa.destination),V.postMessage({kind:"ready"}))}).catch(Ea=>{Ba||va(Wb(Ea))});return Sa};Da.audioEngineRate=A=>{if(void 0===r.riveScenePage)return 0;ra.memory=A;return null===v()?qc().context.sampleRate:
-1};Da.audioEngineRing=(A,J,O)=>{ra.U=0===A?null:{kind:"ring",at:A>>>0,frames:J,rate:O};null!==ra.output&&Oa(ra.output);La(0)};Da.audioState=()=>({context:ra.output?.context.state??"none",processors:ra.$.size});Da.prepare=Da.$c;Da.frameBoundary=Da.Bc;Da.countHostCalls=Da.sc;Da.hostCallCounts=Da.Lc;return r.riveScripting=Da})(H)})();
(function(){function e(h){const n=Pa(h),D=Qa(n+1);D&&Ra(h,D,n+1);return[D,n]}function k(h){for(let n=0;n<h.length;n++)Ua(h[n])}function m(h,n,D){n=e(n);D=e(D);const G=n[0]&&D[0];H._riveScriptFetchFail(h,G?n[0]:0,G?n[1]:0,G?D[0]:0,G?D[1]:0);k([n[0],D[0]])}function w(h){if(h&&h.resume){const n=h.resume;h.resume=null;n()}}function B(h){const n=d.get(h);if(!n)return!1;clearTimeout(n.ib);d.delete(h);w(n);return!0}function E(h,n,D){B(h)&&m(h,n,D)}function I(h,n){E(h,"tooLarge","the response does not fit in memory");
Z(h,n);return!1}function F(h,n,D,G,y,x){if(d.get(h)!==n||n.Jb)return!1;n.Jb=!0;G=[String(G),String(y)];for(y=0;y<x.length;y++)G.push(String(x[y][0]),String(x[y][1]));x=e(G.join("\x00"));if(!x[0])return I(h,n);D=H._riveScriptFetchRespond(h,D|0,x[0],x[1]);Ua(x[0]);!D&&B(h)&&Z(h,n);2===D&&clearTimeout(n.ib);return d.get(h)===n}async function L(h,n,D){for(let y=0;y<D.byteLength;y+=1048576){if(d.get(h)!==n)return!1;var G=D.subarray(y,y+1048576);const x=Qa(G.byteLength);if(!x)return I(h,n);(new Uint8Array(Xa.buffer)).set(G,
x);G=H._riveScriptFetchReceive(h,x,G.byteLength);Ua(x);G||d.get(h)!==n||await new Promise(function(t){n.resume=t})}return d.get(h)===n}function P(h){B(h)&&H._riveScriptFetchFinish(h)}function S(h){return"."===h.charAt(h.length-1)?h.slice(0,-1):h}function U(h){let n;try{n=S((new URL(h)).hostname)}catch(D){return"the URL is not valid"}return n!==S(location.hostname)||Bb&&Bb.some(function(D){return S(D)===n})?null:"scripts cannot fetch this page's own host unless allowedHosts names it"}function T(h){const n=
h.method;let D='{"method":'+JSON.stringify(n),G=null,y=null;const x=h.headers;for(let t=0;t<x.length;t++){const z=x[t][0].toLowerCase(),v=x[t][1];null===G&&"authorization"===z&&0===v.lastIndexOf("Bearer ",0)?G=v.slice(7):null===y&&"idempotency-key"===z&&(y=v)}null!==G&&(D+=',"token":'+JSON.stringify(G));null!==y&&(D+=',"idempotencyKey":'+JSON.stringify(y));if((h="PUT"===n||"POST"===n?h.body:null)&&h.byteLength){let t;try{t=(new TextDecoder("utf-8",{fatal:!0})).decode(h),JSON.parse(t)}catch(z){throw{code:"policy",
message:"a rive-cloud: body is JSON"};}D+=',"body":'+t}return{method:"POST",headers:[["content-type","text/plain;charset=UTF-8"]],body:D+"}"}}async function na(h,n,D){try{const G=D.cloud?T(D):D,y=await fetch(D.url,{method:G.method,headers:G.headers,body:G.body,mode:"cors",credentials:"omit",cache:"no-store",redirect:"manual",referrerPolicy:"no-referrer",signal:n.controller.signal});if("opaqueredirect"===y.type)throw{code:"policy",message:"the server answered with a redirect, which scripts on the web cannot follow; fetch the URL it redirects to instead"};
const x=[];y.headers.forEach(function(t,z){x.push([z,t])});if(F(h,n,y.status,y.statusText,D.cloud?"":y.url||"",x)){if(y.body){const t=y.body.getReader();for(;;){const z=await t.read();if(z.done)break;if(!await L(h,n,z.value)){t.cancel().catch(function(){});return}}}else{const t=new Uint8Array(await y.arrayBuffer());if(!await L(h,n,t))return}P(h)}}catch(G){G&&"string"===typeof G.code?E(h,G.code,G.message):E(h,"network","the request failed (DNS, TLS, connection, CSP or a missing CORS header on the server)")}}
function pa(h,n){u&&d.get(h)===n&&(n.Mb=!0,u.postMessage({type:"read",id:h}))}function wa(h){for(let n=0;n<b.length;n++)if(b[n][0].id===h){b.splice(n,1);return}u&&u.postMessage({type:"abort",id:h})}function Z(h,n){n.controller?n.controller.abort():wa(h)}function ca(h){const n=new Set(b.map(function(D){return D[0].id}));d.forEach(function(D,G){D.controller||n.has(G)||E(G,"network",h)})}function ea(h){clearTimeout(l);p&&p.remove();q&&q.close();u=q=p=null;b=[];d.forEach(function(n,D){n.controller||E(D,
"network",h)})}function ja(h){if((h=h.data)&&"object"===typeof h){var n=h.type;if("ready"===n)for(clearTimeout(l),u=q,h=b,b=[],n=0;n<h.length;n++){var D=h[n][0],G=d.get(D.id);G&&(D.timeoutMs=Math.max(1,Math.ceil(G.uc-performance.now())),u.postMessage(D,h[n][1]))}else if("response"===n){G=h.id;const y=d.get(G);!y||y.controller||y.Jb||(Ha(h)?(n=h.body,y.Pb=void 0===n,n&&n.byteLength>y.yb?E(G,"tooLarge","the response body is larger than "+y.yb+" bytes"):(D=U(h.url))?(E(G,"policy",D),wa(G)):F(G,y,h.status,
"string"===typeof h.statusText?h.statusText:"",h.url,h.headers)&&(y.Pb?pa(G,y):ua(G,y,n,P))):(E(G,"network","the script fetch proxy sent a malformed response"),wa(G)))}else if("body"===n||"end"===n){const y=h.id,x=d.get(y);x&&x.Pb&&x.Mb&&(x.Mb=!1,"end"===n?P(y):"[object ArrayBuffer]"!==Object.prototype.toString.call(h.body)?(E(y,"network","the script fetch proxy sent a malformed response"),wa(y)):ua(y,x,h.body,function(){pa(y,x)}))}else"error"===n&&(n=d.get(h.id),0===h.id?ea(String(h.message)):n&&
!n.controller&&E(h.id,String(h.code),String(h.message)))}}function ua(h,n,D,G){L(h,n,new Uint8Array(D||0)).then(function(y){y&&G(h)},function(){E(h,"network","the response's body could not be read")})}function Ha(h){var n=h.status,D=h.url,G=h.statusText;const y=h.headers;h=h.body;if(!Number.isInteger(n)||100>n||999<n||"string"!==typeof D||!D||-1!==D.indexOf("\x00")||"string"===typeof G&&-1!==G.indexOf("\x00")||!Array.isArray(y)||null!=h&&"[object ArrayBuffer]"!==Object.prototype.toString.call(h))return!1;
n=0;for(D=0;D<y.length;D++){G=y[D];if(!Array.isArray(G)||"string"!==typeof G[0]||"string"!==typeof G[1]||-1!==G[0].indexOf("\x00")||-1!==G[1].indexOf("\x00"))return!1;n+=Pa(G[0])+Pa(G[1])+2;if(262144<n)return!1}return!0}function la(h){clearTimeout(l);l=setTimeout(function(){ea("the script fetch proxy at "+h+" did not answer")},1E4)}function Ia(){const h=new URL(Ab,document.baseURI),n=h.origin;p=document.createElement("iframe");p.src=h.href;p.setAttribute("sandbox","allow-scripts allow-same-origin");
p.setAttribute("referrerpolicy","no-referrer");p.setAttribute("aria-hidden","true");p.tabIndex=-1;p.style.display="none";p.addEventListener("load",function(){q&&(q.close(),ca("the script fetch proxy reloaded"));const D=new MessageChannel;q=D.port1;q.onmessage=ja;u=null;la(n);p.contentWindow.postMessage({rive:"script-fetch-proxy",type:"connect",version:1},n,[D.port2])});la(n);(document.body||document.documentElement).appendChild(p)}function Ca(h,n){if(u)u.postMessage(h,n);else if(b.push([h,n]),!p)try{Ia()}catch(D){ea("the script fetch proxy could not be loaded: "+
D)}}function ya(){H._riveScriptFetchSetGeneral(ib?1:0);H._riveScriptFetchSetEnabled(ib||r||a?1:0)}function Va(h){return new Promise(function(n,D){h.onsuccess=function(){n(h.result)};h.onerror=function(){D(h.error)}})}function Cb(){const h=indexedDB.open("rive-cloud",1);h.onupgradeneeded=function(){h.result.createObjectStore("keys")};return Va(h)}async function Pb(h){const n=h.transaction,D=new Promise(function(G,y){n.oncomplete=G;n.onabort=function(){y(n.error)}});D.catch(function(){});await Va(h);
await D}async function Qb(){const h=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},!1,["sign"]),n=await crypto.subtle.exportKey("jwk",h.publicKey);return{privateKey:h.privateKey,jwk:JSON.stringify({kty:"EC",crv:"P-256",x:n.x,y:n.y})}}async function Jc(){const h=await Cb();try{const n=function(z){return h.transaction("keys",z).objectStore("keys")},D=n("readonly"),G=Va(D.getAllKeys()),y=await Va(D.getAll()),x=new Map;(await G).forEach(function(z,v){x.set(z,y[v])});if(x.has("device"))return x;
const t=await Qb();try{await Pb(n("readwrite").add(t,"device")),x.set("device",t)}catch(z){const v=await Va(n("readonly").get("device"));if(!v)throw z;x.set("device",v)}return x}finally{h.close()}}function zb(h){let n="";for(let D=0;D<h.length;D++)n+=String.fromCharCode(h[D]);return btoa(n).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function Rb(){if(!f){const h=Jc();f=h;h.catch(function(){f===h&&(f=null)})}return f}async function Db(h,n){await c;const D=await Rb();return D.get("device "+
(h+" "+n))||D.get("device")}async function Nb(h,n){h="device "+(h+" "+n);n=await Qb();(await Rb()).set(h,n);const D=await Cb();try{await Pb(D.transaction("keys","readwrite").objectStore("keys").put(n,h))}finally{D.close()}}async function mc(h,n,D){h=await Db(h,n);D=await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},h.privateKey,(new TextEncoder).encode(D));return[h.jwk,zb(new Uint8Array(D))]}function Lb(h,n,D){const G=e(n||"");D=e(D||"");H._riveScriptCloudSigned(h,n&&G[0]&&D[0]?1:0,G[0],G[1],
D[0],D[1]);k([G[0],D[0]])}async function Ya(h){h=await crypto.subtle.digest("SHA-256",(new TextEncoder).encode(h));return zb(new Uint8Array(h))}function Ic(h){h=JSON.parse(h);return Ya(JSON.stringify({crv:h.crv,kty:h.kty,x:h.x,y:h.y}))}async function Sb(h,n,D,G){if("rive"!==D)throw Error("a page signs in only with rive, not "+D);D=await Db(h,n);const y=zb(crypto.getRandomValues(new Uint8Array(32))),x=zb(crypto.getRandomValues(new Uint8Array(24))),t=location.origin+location.pathname,z=new URL(G||"https://api.rive.app/oauth2/v1/auth"),
v={response_type:"code",client_id:"rive-cloud",redirect_uri:t,scope:"cloud:profile",state:x,code_challenge:await Ya(y),code_challenge_method:"S256",namespace:n,device:await Ic(D.jwk)};Object.keys(v).forEach(function(C){z.searchParams.set(C,v[C])});window.sessionStorage.setItem("rive-cloud-sign-in",JSON.stringify({state:x,code_verifier:y,redirect_uri:t,ns:n,engine_url:h}));location.assign(z.href)}function nc(h){return h&&h.signInUrl?String(h.signInUrl):""}function oc(h,n,D){if(h)try{var G=window.localStorage.getItem("rive-cloud-home "+
(h+" "+n))||""}catch(x){G=""}else G="";if(g&&g.url===h&&g.Tc===n){var y=g.json;g=null}else y="";return[h,n,G,y,nc(D)]}function Ob(h,n){h=h.map(e);try{return n.apply(null,h.map(function(D){return D[0]}))}finally{k(h.map(function(D){return D[0]}))}}let Ab=null,Bb=null,ib=!1,r=null,a=!1,f=null,c=Promise.resolve(),p=null,q=null,u=null,l=0,b=[];const d=new Map;H.scriptFetch={start:function(h,n,D,G,y,x,t,z){z&&Rb();const v=z?null:U(n);if(v)m(h,"policy",v);else{var C={uc:performance.now()+x,yb:t,ib:0,controller:Ab&&
!z?null:new AbortController};d.set(h,C);C.ib=setTimeout(function(){E(h,"timeout","no response before the timeout");Z(h,C)},x);n={type:"fetch",id:h,url:n,method:D,headers:G,body:y,timeoutMs:x,maxBodyBytes:t,cloud:z,stream:!0};C.controller?na(h,C,n):Ca(n,y?[y]:[])}},abort:function(h){const n=d.get(h);B(h)&&Z(h,n)},resume:function(h){w(d.get(h))}};H.configureScriptFetch=function(h){var n=h&&h.proxyUrl||null;n!==Ab&&(ea("the script fetch proxy changed"),Ab=n);Bb=(n=h&&h.allowedHosts)?n.map(function(D){return String(D).trim().toLowerCase()}).filter(function(D){return-1===
D.indexOf("\x00")}):null;ib=!!h;h&&(n=e((Bb||["*"]).join("\x00")),n[0]?(H._riveScriptFetchSetLimits(h.maxResponseBytes>>>0,n[0],n[1]),k([n[0]])):ib=!1);ya()};let g=function(){if("undefined"===typeof document)return null;let h,n;try{h=new URLSearchParams(location.search);var D=h.get("state");if(!D||!h.has("code")&&!h.has("error"))return null;n=JSON.parse(window.sessionStorage.getItem("rive-cloud-sign-in")||"null");if(!n||n.state!==D)return null;window.sessionStorage.removeItem("rive-cloud-sign-in")}catch(x){return null}D=
h.get("code");const G=h.get("error");"code state error error_description error_uri iss".split(" ").forEach(function(x){h.delete(x)});const y=h.toString();try{history.replaceState(history.state,"",location.pathname+(y?"?"+y:"")+location.hash)}catch(x){}return{url:n.engine_url,Tc:n.ns,json:JSON.stringify(D?{provider:"rive",code:D,code_verifier:n.code_verifier,redirect_uri:n.redirect_uri}:{provider:"rive",error:G||"access_denied"})}}();H.scriptCloud={signIn:function(h,n,D,G,y){Sb(n,D,G,y).catch(function(x){x=
e(String(x&&x.message||x));H._riveScriptCloudSignInFailed(h,x[0],x[1]);k([x[0]])})},forgetDevice:function(h,n){c=c.then(function(){return Nb(h,n)}).catch(function(D){console.warn("Rive Cloud: the new device key could not be kept: "+D)})},homeChanged:function(h,n,D){try{window.localStorage.setItem("rive-cloud-home "+(h+" "+n),D)}catch(G){}},sign:function(h,n,D,G){mc(n,D,G).then(function(y){Lb(h,y[0],y[1])},function(y){console.warn("Rive Cloud: the device key could not sign: "+y);Lb(h,null,null)})}};
H.addScriptCloud=function(h){h=Ob(oc(String(h.url),String(h.namespace),h),H._riveScriptCloudAdd);const n=H._riveScriptCloudRefusal();a=!0;ya();return{id:h>>>0,refused:n?n?Za($a,n):"":null}};H.configureScriptCloud=function(h){const n=h?String(h.url):"",D=h?String(h.namespace):"",G=h?n+" "+D+" "+nc(h):null;if(G===r)return null;r=(h=Ob(oc(n,D,h),H._riveScriptCloudSet))?null:G;ya();return h?h?Za($a,h):"":null}})();
(function(){function e(m,w,B){k.get(m)===w&&(k.delete(m),H._riveScriptSocketClosed(m,B))}const k=new Map;H.scriptSocket={open:function(m,w,B){let E;try{E=new WebSocket(w)}catch(I){return!1}E.binaryType="arraybuffer";k.set(m,E);E.onopen=function(){k.get(m)===E&&H._riveScriptSocketOpened(m)};E.onmessage=function(I){if(k.get(m)===E){var F=E;I=I.data;if("string"===typeof I)F.close(1E3),e(m,F,1003);else{var L=I.byteLength>B?0:Qa(I.byteLength||1);L?((new Uint8Array(Xa.buffer)).set(new Uint8Array(I),L),
H._riveScriptSocketMessage(m,L,I.byteLength),Ua(L)):(F.close(1E3),e(m,F,1009))}}};E.onclose=function(I){e(m,E,I.code)};return!0},send:function(m,w){(m=k.get(m))&&m.readyState===WebSocket.OPEN&&m.send(w)},buffered:function(m){return(m=k.get(m))?m.bufferedAmount:0},close:function(m,w){const B=k.get(m);B&&(k.delete(m),B.close(w))}}})();
function ab(e,k){return{alpha:!0,depth:e||k,stencil:e||k,antialias:e&&!k,premultipliedAlpha:!0,preserveDrawingBuffer:0,powerPreference:"high-performance",failIfMajorPerformanceCaveat:0,enableExtensionsByDefault:!1,explicitSwapControl:0,renderViaOffscreenBackBuffer:0}}function bb(e){const k=e.getExtension("WEBGL_debug_renderer_info");return k&&String(e.getParameter(k.UNMASKED_RENDERER_WEBGL)).includes("Mali")?!1:!!e.getExtension("WEBGL_shader_pixel_local_storage")}const cb=H.onRuntimeInitialized;
H.onRuntimeInitialized=function(){function e(Z){this.G=Z;this.$b=Z.getContext("2d");this.mb=w;this.S=[];this.la=0;this.clear=function(){console.assert(0==this.la);this.S=[];B.delete(this)};this.save=function(){++this.la;this.S.push(w.save.bind(w))};this.restore=function(){0<this.la&&(this.S.push(w.restore.bind(w)),--this.la)};this.transform=function(ca){this.S.push(w.transform.bind(w,ca))};this.align=function(ca,ea,ja,ua,Ha=1){this.S.push(w.align.bind(w,ca,ea,ja,ua,Ha))};this.flush=function(){console.assert(0==
this.la);B.add(this);w.ac||m()};this.bindContext=function(){const ca=this.mb;ca&&ca.W&&db(ca.W)};this["delete"]=function(){}}function k(Z,ca=!1,ea=!1){var ja=ab(ca,ea);ca=Z.getContext("webgl2",ja);if(!ca)return null;ja=eb(ca,ja);db(ja);const ua=I(Z.width,Z.height);ua.W=ja;ua.G=Z;ua.Ta=Z.width;ua.Sa=Z.height;ua.lb=ca;ua.jc=function(){this.W&&db(this.W)};var Ha=ua.delete;ua.delete=function(){this.jc();Ha.call(this);var la=this.W;fb===jb[la]&&(fb=null);"object"==typeof JSEvents&&JSEvents.Rl(jb[la].F.canvas);
jb[la]?.F.canvas&&(jb[la].F.canvas.Yb=void 0);this.W=this.G=this.Ta=this.Sa=this.lb=jb[la]=null};ea&&ua.setInkbleed(!0);return ua}function m(){if(w){var Z=w.cc,ca=0,ea=0,ja=0,ua=Array(B.size),Ha=0;for(var la of B)la.ea=Math.min(la.G.width,Z),la.da=Math.min(la.G.height,Z),la.Ra=la.da*la.ea,ca=Math.max(ca,la.ea),ea=Math.max(ea,la.da),ja+=la.Ra,ua[Ha++]=la;B.clear();if(!(0>=ja)){ca=1<<(0>=ca?0:32-Math.clz32(ca-1));for(ea=1<<(0>=ea?0:32-Math.clz32(ea-1));ea*ca<ja;)ca<=ea?ca*=2:ea*=2;ca=Math.min(ca,Z);
ea=Math.min(ea,Z);ua.sort((Va,Cb)=>Cb.Ra-Va.Ra);w.nb||(w.nb=new H.DynamicRectanizer(Z),w.Zb=new H.Mat2D);ja=w.nb;Ha=w.Zb;for(var Ia=0;Ia<ua.length;){ja.reset(ca,ea);for(la=Ia;la<ua.length;++la){var Ca=ua[la],ya=ja.addRect(Ca.ea,Ca.da);if(0>ya){console.assert(la>Ia);break}Ca.ya=ya&65535;Ca.za=ya>>16}Ca=P.push(ja.drawWidth());ya=S.push(ja.drawHeight());console.assert(Ca>=ja.drawWidth());console.assert(ya>=ja.drawHeight());console.assert(Ca<=Z);console.assert(ya<=Z);w.G.width!=Ca&&(w.G.width=Ca);w.G.height!=
ya&&(w.G.height=ya);w.clear();for(Ca=Ia;Ca<la;++Ca){ya=ua[Ca];w.saveClipRect(ya.ya,ya.za,ya.ya+ya.ea,ya.za+ya.da);Ha.xx=ya.ea/ya.G.width;Ha.yy=ya.da/ya.G.height;Ha.xy=Ha.yx=0;Ha.tx=ya.ya;Ha.ty=ya.za;w.transform(Ha);for(const Va of ya.S)Va();w.restoreClipRect();ya.S=[]}for(w.flush();Ia<la;++Ia)Ca=ua[Ia],ya=Ca.$b,ya.globalCompositeOperation="copy",ya.drawImage(w.G,Ca.ya,Ca.za,Ca.ea,Ca.da,0,0,Ca.G.width,Ca.G.height);Ia=la}}}}cb&&cb();let w=null;const B=new Set;let E=null;const I=H.makeRenderer;H.makeRenderer=
function(Z,ca,ea){ea=!(!ea||!ea.inkbleed);if(null===E){var ja=document.createElement("canvas");ja.width=1;ja.height=1;ja=ja.getContext("webgl2",ab(!0,!1));if(!ja)throw"Unable to create WebGL context, your environment may not support WebGL. Try out @rive-app/canvas as an alternative.";a:if(bb(ja))var ua=!1;else{if(ua=ja.getExtension("WEBGL_debug_renderer_info")){const Ha=ja.getParameter(ua.UNMASKED_RENDERER_WEBGL);if(ja.getParameter(ua.UNMASKED_VENDOR_WEBGL).includes("Google")&&Ha.includes("ANGLE Metal Renderer")){ua=
!1;break a}}ua=!0}(ja=ja.getExtension("WEBGL_lose_context"))&&ja.loseContext();E=ua}if(ca){if(!w){ca=document.createElement("canvas");ca.width=1;ca.height=1;ca=k(ca,E);if(!ca)throw"Unable to create WebGL context, your environment may not support WebGL. Try out @rive-app/canvas as an alternative.";ea=ca.lb;ca.ac=bb(ea);ca.cc=Math.min(ea.getParameter(ea.MAX_RENDERBUFFER_SIZE),ea.getParameter(ea.MAX_TEXTURE_SIZE));w=ca}return new e(Z)}return k(Z,E,ea)};const F=H.Artboard.prototype["delete"];H.Artboard.prototype["delete"]=
function(){this.fc=!0;F.call(this)};const L=H.Artboard.prototype.draw;H.Artboard.prototype.draw=function(Z){Z.S?Z.S.push(()=>{this.fc||L.call(this,Z.mb)}):L.call(this,Z)};const P=new Fa,S=new Fa,U=new Aa;H.requestAnimationFrame=U.requestAnimationFrame.bind(U);H.cancelAnimationFrame=U.cancelAnimationFrame.bind(U);H.enableFPSCounter=U.xc.bind(U);const T=Ga(m);U.Bb=T;H.resolveAnimationFrame=T;let na=H.load;H.load=function(Z,ca,ea=!0,ja=null,ua=!1,Ha=0){const la=new H.FallbackFileAssetLoader;void 0!==
ca&&la.addLoader(ca);ea&&(ca=new H.CDNFileAssetLoader(ja),la.addLoader(ca));return H.startFileScripts(na(Z,la,ja??null,!!ua,Ha>>>0))};const pa=H.WebGL2Renderer.prototype.clear;H.WebGL2Renderer.prototype.clear=function(){db(this.W);const Z=this.G;if(this.Ta!=Z.width||this.Sa!=Z.height)this.resize(Z.width,Z.height),this.Ta=Z.width,this.Sa=Z.height;pa.call(this)};H.decodeImage=function(Z,ca,ea=null,ja=null){Z=H.decodeWebGL2Image(Z,ea??null);ja&&(ea=Z.imageID(),Ja.set(ea,ja));ca(Z)};let wa=H.Renderer.prototype.align;
H.Renderer.prototype.align=function(Z,ca,ea,ja,ua=1){wa.call(this,Z,ca,ea,ja,ua)}};var nb="./this.program";sa&&(_scriptName=self.location.href);var ob="",pb,qb;
if(ma||sa){try{ob=(new URL(".",_scriptName)).href}catch{}sa&&(qb=e=>{var k=new XMLHttpRequest;k.open("GET",e,!1);k.responseType="arraybuffer";k.send(null);return new Uint8Array(k.response)});pb=async e=>{if(rb(e))return new Promise((m,w)=>{var B=new XMLHttpRequest;B.open("GET",e,!0);B.responseType="arraybuffer";B.onload=()=>{200==B.status||0==B.status&&B.response?m(B.response):w(B.status)};B.onerror=w;B.send(null)});var k=await fetch(e,{credentials:"same-origin"});if(k.ok)return k.arrayBuffer();throw Error(k.status+
" : "+k.url);}}var tb=console.log.bind(console),ub=console.error.bind(console),vb,wb=!1,rb=e=>e.startsWith("file://"),Fb,Gb,Hb,$a,Ib,Jb,N,Kb,Xb,Yb,Zb=!1;function $b(){var e=Xa.buffer;H.HEAP8=Hb=new Int8Array(e);Ib=new Int16Array(e);H.HEAPU8=$a=new Uint8Array(e);H.HEAPU16=Jb=new Uint16Array(e);H.HEAP32=N=new Int32Array(e);H.HEAPU32=Kb=new Uint32Array(e);H.HEAPF32=Xb=new Float32Array(e);Yb=new Float64Array(e)}
function ac(e){H.onAbort?.(e);e="Aborted("+e+")";ub(e);wb=!0;e=new WebAssembly.RuntimeError(e+". Build with -sASSERTIONS for more info.");Gb?.(e);throw e;}var bc;async function cc(e){if(!vb)try{var k=await pb(e);return new Uint8Array(k)}catch{}if(e==bc&&vb)e=new Uint8Array(vb);else if(qb)e=qb(e);else throw"both async and sync fetching of the wasm failed";return e}
async function dc(e,k){try{var m=await cc(e);return await WebAssembly.instantiate(m,k)}catch(w){ub(`failed to asynchronously prepare wasm: ${w}`),ac(w)}}async function ec(e){var k=bc;if(!vb&&!rb(k))try{var m=fetch(k,{credentials:"same-origin"});return await WebAssembly.instantiateStreaming(m,e)}catch(w){ub(`wasm streaming compile failed: ${w}`),ub("falling back to ArrayBuffer instantiation")}return dc(k,e)}
var fc,gc,hc=e=>{for(;0<e.length;)e.shift()(H)},ic=[],jc=[],sc=()=>{var e=H.preRun.shift();jc.push(e)},uc=e=>tc(e),wc=()=>vc(),xc=globalThis.TextDecoder&&new TextDecoder,yc=(e,k,m,w)=>{m=k+m;if(w)return m;for(;e[k]&&!(k>=m);)++k;return k},Za=(e,k=0,m,w)=>{m=yc(e,k,m,w);if(16<m-k&&e.buffer&&xc)return xc.decode(e.subarray(k,m));for(w="";k<m;){var B=e[k++];if(B&128){var E=e[k++]&63;if(192==(B&224))w+=String.fromCharCode((B&31)<<6|E);else{var I=e[k++]&63;B=224==(B&240)?(B&15)<<12|E<<6|I:(B&7)<<18|E<<
12|I<<6|e[k++]&63;65536>B?w+=String.fromCharCode(B):(B-=65536,w+=String.fromCharCode(55296|B>>10,56320|B&1023))}}else w+=String.fromCharCode(B)}return w},zc=(e,k,m)=>e?Za($a,e,k,m):"",Ac=(e,k)=>Object.defineProperty(k,"name",{value:e}),Bc=[],Cc=[0,1,,1,null,1,!0,1,!1,1],Dc=class extends Error{constructor(e){super(e);this.name="BindingError"}},Ec=e=>{if(!e)throw new Dc(`Cannot use deleted val. handle = ${e}`);return Cc[e]},Fc=e=>{switch(e){case void 0:return 2;case null:return 4;case !0:return 6;case !1:return 8;
default:const k=Bc.pop()||Cc.length;Cc[k]=e;Cc[k+1]=1;return k}};class Gc extends Error{}
var Hc=e=>{for(var k="";;){var m=$a[e++];if(!m)return k;k+=String.fromCharCode(m)}},Xc={},Yc=(e,k)=>{if(void 0===k)throw new Dc("ptr should not be undefined");for(;e.C;)k=e.va(k),e=e.C;return k},Zc={},ad=e=>{e=$c(e);var k=Hc(e);Ua(e);return k},bd=(e,k)=>{var m=Zc[e];if(void 0===m)throw e=`${k} has unknown type ${ad(e)}`,new Dc(e);return m},cd=()=>{},dd=!1,ed=e=>{if(!globalThis.FinalizationRegistry)return ed=k=>k,e;dd=new FinalizationRegistry(k=>{k=k.m;--k.count.value;0===k.count.value&&(k.D?k.K.P(k.D):
k.v.o.P(k.u))});ed=k=>{var m=k.m;m.D&&dd.register(k,{m},k);return k};cd=k=>{dd.unregister(k)};return ed(e)},fd={},gd=e=>{for(;e.length;){var k=e.pop();e.pop()(k)}};function hd(e){return this.s(Kb[e>>2])}
var jd={},kd={},ld=class extends Error{constructor(e){super(e);this.name="InternalError"}},nd=(e,k,m)=>{function w(F){F=m(F);if(F.length!==e.length)throw new ld("Mismatched type converter count");for(var L=0;L<e.length;++L)md(e[L],F[L])}e.forEach(F=>kd[F]=k);var B=Array(k.length),E=[],I=0;for(let [F,L]of k.entries())Zc.hasOwnProperty(L)?B[F]=Zc[L]:(E.push(L),jd.hasOwnProperty(L)||(jd[L]=[]),jd[L].push(()=>{B[F]=Zc[L];++I;I===E.length&&w(B)}));0===E.length&&w(B)};
function od(e,k,m={}){var w=k.name;if(!e)throw new Dc(`type "${w}" must have a positive integer typeid pointer`);if(Zc.hasOwnProperty(e)){if(m.Mc)return;throw new Dc(`Cannot register type '${w}' twice`);}Zc[e]=k;delete kd[e];jd.hasOwnProperty(e)&&(k=jd[e],delete jd[e],k.forEach(B=>B()))}function md(e,k,m={}){return od(e,k,m)}var pd=e=>{throw new Dc(e.m.v.o.name+" instance already deleted");},qd=[];function rd(){}
var sd={},td=(e,k,m)=>{if(void 0===e[k].A){var w=e[k];e[k]=function(...B){if(!e[k].A.hasOwnProperty(B.length))throw new Dc(`Function '${m}' called with an invalid number of arguments (${B.length}) - expects one of (${e[k].A})!`);return e[k].A[B.length].apply(this,B)};e[k].A=[];e[k].A[w.T]=w}},ud=(e,k,m)=>{if(H.hasOwnProperty(e)){if(void 0===m||void 0!==H[e].A&&void 0!==H[e].A[m])throw new Dc(`Cannot register public name '${e}' twice`);td(H,e,e);if(H[e].A.hasOwnProperty(m))throw new Dc(`Cannot register multiple overloads of a function with the same number of arguments (${m})!`);
H[e].A[m]=k}else H[e]=k,H[e].T=m},vd=e=>{e=e.replace(/[^a-zA-Z0-9_]/g,"$");var k=e.charCodeAt(0);return 48<=k&&57>=k?`_${e}`:e};function wd(e,k,m,w,B,E,I,F){this.name=e;this.constructor=k;this.O=m;this.P=w;this.C=B;this.Dc=E;this.va=I;this.vc=F;this.Fb=[]}
var Id=(e,k,m)=>{for(;k!==m;){if(!k.va)throw new Dc(`Expected null or instance of ${m.name}, got an instance of ${k.name}`);e=k.va(e);k=k.C}return e},Jd=e=>{if(null===e)return"null";var k=typeof e;return"object"===k||"array"===k||"function"===k?e.toString():""+e};
function Kd(e,k){if(null===k){if(this.Ya)throw new Dc(`null is not a valid ${this.name}`);return 0}if(!k.m)throw new Dc(`Cannot pass "${Jd(k)}" as a ${this.name}`);if(!k.m.u)throw new Dc(`Cannot pass deleted object as a pointer of type ${this.name}`);return Id(k.m.u,k.m.v.o,this.o)}
function Ld(e,k){if(null===k){if(this.Ya)throw new Dc(`null is not a valid ${this.name}`);if(this.Ia){var m=this.fb();null!==e&&e.push(this.P,m);return m}return 0}if(!k||!k.m)throw new Dc(`Cannot pass "${Jd(k)}" as a ${this.name}`);if(!k.m.u)throw new Dc(`Cannot pass deleted object as a pointer of type ${this.name}`);if(!this.Ha&&k.m.v.Ha)throw new Dc(`Cannot convert argument of type ${k.m.K?k.m.K.name:k.m.v.name} to parameter type ${this.name}`);m=Id(k.m.u,k.m.v.o,this.o);if(this.Ia){if(void 0===
k.m.D)throw new Dc("Passing raw pointer to smart pointer is illegal");switch(this.Fl){case 0:if(k.m.K===this)m=k.m.D;else throw new Dc(`Cannot convert argument of type ${k.m.K?k.m.K.name:k.m.v.name} to parameter type ${this.name}`);break;case 1:m=k.m.D;break;case 2:if(k.m.K===this)m=k.m.D;else{var w=k.clone();m=this.dd(m,Fc(()=>w["delete"]()));null!==e&&e.push(this.P,m)}break;default:throw new Dc("Unsupported sharing policy");}}return m}
function Md(e,k){if(null===k){if(this.Ya)throw new Dc(`null is not a valid ${this.name}`);return 0}if(!k.m)throw new Dc(`Cannot pass "${Jd(k)}" as a ${this.name}`);if(!k.m.u)throw new Dc(`Cannot pass deleted object as a pointer of type ${this.name}`);if(k.m.v.Ha)throw new Dc(`Cannot convert argument of type ${k.m.v.name} to parameter type ${this.name}`);return Id(k.m.u,k.m.v.o,this.o)}
var Nd=(e,k,m)=>{if(k===m)return e;if(void 0===m.C)return null;e=Nd(e,k,m.C);return null===e?null:m.vc(e)},Od=(e,k)=>{k=Yc(e,k);return Xc[k]},Pd=(e,k)=>{if(!k.v||!k.u)throw new ld("makeClassHandle requires ptr and ptrType");if(!!k.K!==!!k.D)throw new ld("Both smartPtrType and smartPtr must be specified");k.count={value:1};return ed(Object.create(e,{m:{value:k,writable:!0}}))};
function Qd(e,k,m,w,B,E,I,F,L,P,S){this.name=e;this.o=k;this.Ya=m;this.Ha=w;this.Ia=B;this.Zc=E;this.Fl=I;this.Hb=F;this.fb=L;this.dd=P;this.P=S;B||void 0!==k.C?this.B=Ld:(this.B=w?Kd:Md,this.H=null)}
var Rd=(e,k,m)=>{if(!H.hasOwnProperty(e))throw new ld("Replacing nonexistent public symbol");void 0!==H[e].A&&void 0!==m?H[e].A[m]=k:(H[e]=k,H[e].T=m)},Sd={},Ud=(e,k,m=[])=>{e.includes("j")?(e=e.replace(/p/g,"i"),k=(0,Sd[e])(k,...m)):k=Td.get(k)(...m);return k},Vd=(e,k)=>(...m)=>Ud(e,k,m),Wd=(e,k)=>{e=Hc(e);var m=e.includes("j")?Vd(e,k):Td.get(k);if("function"!=typeof m)throw new Dc(`unknown function pointer with signature ${e}: ${k}`);return m};class Xd extends Error{}
var Yd=(e,k)=>{function m(E){B[E]||Zc[E]||(kd[E]?kd[E].forEach(m):(w.push(E),B[E]=!0))}var w=[],B={};k.forEach(m);throw new Xd(`${e}: `+w.map(ad).join([", "]));};function Zd(e){for(var k=1;k<e.length;++k)if(null!==e[k]&&void 0===e[k].H)return!0;return!1}
function $d(e,k,m,w,B){var E=k.length;if(2>E)throw new Dc("argTypes array size mismatch! Must at least get return value and 'this' types!");var I=null!==k[1]&&null!==m,F=Zd(k),L=!k[0].Oc,P=E-2,S=Array(P),U=[],T=[];return Ac(e,function(...na){T.length=0;U.length=I?2:1;U[0]=B;if(I){var pa=k[1].B(T,this);U[1]=pa}for(var wa=0;wa<P;++wa)S[wa]=k[wa+2].B(T,na[wa]),U.push(S[wa]);na=w(...U);if(F)gd(T);else for(wa=I?1:2;wa<k.length;wa++){var Z=1===wa?pa:S[wa-2];null!==k[wa].H&&k[wa].H(Z)}pa=L?k[0].s(na):void 0;
return pa})}
var ae=(e,k)=>{for(var m=[],w=0;w<e;w++)m.push(Kb[k+4*w>>2]);return m},be=e=>{e=e.trim();const k=e.indexOf("(");return-1===k?e:e.slice(0,k)},ce=(e,k,m)=>{if(!(e instanceof Object))throw new Dc(`${m} with invalid "this": ${e}`);if(!(e instanceof k.o.constructor))throw new Dc(`${m} incompatible with "this" of type ${e.constructor.name}`);if(!e.m.u)throw new Dc(`cannot call emscripten binding method ${m} on deleted object`);return Id(e.m.u,e.m.v.o,k.o)},de=e=>{9<e&&0===--Cc[e+1]&&(Cc[e]=void 0,Bc.push(e))},
ee={name:"emscripten::val",s:e=>{var k=Ec(e);de(e);return k},B:(e,k)=>Fc(k),J:hd,H:null},fe=(e,k,m)=>{switch(k){case 1:return m?function(w){return this.s(Hb[w])}:function(w){return this.s($a[w])};case 2:return m?function(w){return this.s(Ib[w>>1])}:function(w){return this.s(Jb[w>>1])};case 4:return m?function(w){return this.s(N[w>>2])}:function(w){return this.s(Kb[w>>2])};default:throw new TypeError(`invalid integer width (${k}): ${e}`);}},ge=(e,k)=>{switch(k){case 4:return function(m){return this.s(Xb[m>>
2])};case 8:return function(m){return this.s(Yb[m>>3])};default:throw new TypeError(`invalid float width (${k}): ${e}`);}},he=(e,k,m)=>{switch(k){case 1:return m?w=>Hb[w]:w=>$a[w];case 2:return m?w=>Ib[w>>1]:w=>Jb[w>>1];case 4:return m?w=>N[w>>2]:w=>Kb[w>>2];default:throw new TypeError(`invalid integer width (${k}): ${e}`);}},Ra=(e,k,m)=>{var w=$a;if(!(0<m))return 0;var B=k;m=k+m-1;for(var E=0;E<e.length;++E){var I=e.codePointAt(E);if(127>=I){if(k>=m)break;w[k++]=I}else if(2047>=I){if(k+1>=m)break;
w[k++]=192|I>>6;w[k++]=128|I&63}else if(65535>=I){if(k+2>=m)break;w[k++]=224|I>>12;w[k++]=128|I>>6&63;w[k++]=128|I&63}else{if(k+3>=m)break;w[k++]=240|I>>18;w[k++]=128|I>>12&63;w[k++]=128|I>>6&63;w[k++]=128|I&63;E++}}w[k]=0;return k-B},Pa=e=>{for(var k=0,m=0;m<e.length;++m){var w=e.charCodeAt(m);127>=w?k++:2047>=w?k+=2:55296<=w&&57343>=w?(k+=4,++m):k+=3}return k},ie=globalThis.TextDecoder?new TextDecoder("utf-16le"):void 0,je=(e,k,m)=>{e>>=1;k=yc(Jb,e,k/2,m);if(16<k-e&&ie)return ie.decode(Jb.subarray(e,
k));for(m="";e<k;++e)m+=String.fromCharCode(Jb[e]);return m},ke=(e,k,m)=>{m??=2147483647;if(2>m)return 0;m-=2;var w=k;m=m<2*e.length?m/2:e.length;for(var B=0;B<m;++B)Ib[k>>1]=e.charCodeAt(B),k+=2;Ib[k>>1]=0;return k-w},le=e=>2*e.length,me=(e,k,m)=>{var w="";e>>=2;for(var B=0;!(B>=k/4);B++){var E=Kb[e+B];if(!E&&!m)break;w+=String.fromCodePoint(E)}return w},ne=(e,k,m)=>{m??=2147483647;if(4>m)return 0;var w=k;m=w+m-4;for(var B=0;B<e.length;++B){var E=e.codePointAt(B);65535<E&&B++;N[k>>2]=E;k+=4;if(k+
4>m)break}N[k>>2]=0;return k-w},oe=e=>{for(var k=0,m=0;m<e.length;++m)65535<e.codePointAt(m)&&m++,k+=4;return k},pe=[],qe=e=>{var k=pe.length;pe.push(e);return k},re=(e,k)=>{for(var m=Array(e),w=0;w<e;++w)m[w]=bd(Kb[k+4*w>>2],`parameter ${w}`);return m},se={},te=e=>{var k=se[e];return void 0===k?Hc(e):k},ue=[0,31,60,91,121,152,182,213,244,274,305,335],ve=[0,31,59,90,120,151,181,212,243,273,304,334],we=[],xe=e=>{e.Kl=e.getExtension("WEBGL_draw_instanced_base_vertex_base_instance")},ye=e=>{e.Ol=e.getExtension("WEBGL_multi_draw_instanced_base_vertex_base_instance")},
Y,ze=e=>{var k="EXT_color_buffer_float EXT_conservative_depth EXT_disjoint_timer_query_webgl2 EXT_texture_norm16 NV_shader_noperspective_interpolation WEBGL_clip_cull_distance EXT_clip_control EXT_color_buffer_half_float EXT_depth_clamp EXT_float_blend EXT_polygon_offset_clamp EXT_texture_compression_bptc EXT_texture_compression_rgtc EXT_texture_filter_anisotropic KHR_parallel_shader_compile OES_texture_float_linear WEBGL_blend_func_extended WEBGL_compressed_texture_astc WEBGL_compressed_texture_etc WEBGL_compressed_texture_etc1 WEBGL_compressed_texture_s3tc WEBGL_compressed_texture_s3tc_srgb WEBGL_debug_renderer_info WEBGL_debug_shaders WEBGL_lose_context WEBGL_multi_draw WEBGL_polygon_mode".split(" ");
return(e.getSupportedExtensions()||[]).filter(m=>k.includes(m))},Ae=1,Be=[],Ce=[],De=[],Ee=[],Fe=[],Ge=[],He=[],jb=[],Ie=[],Je=[],Ke={},Le={},Me=4,Ne=0,Se=e=>{for(var k=Ae++,m=e.length;m<k;m++)e[m]=null;return k},Ue=(e,k,m,w)=>{for(var B=0;B<e;B++){var E=Y[m](),I=E&&Se(w);E?(E.name=I,w[I]=E):Te||=1282;N[k+4*B>>2]=I}},eb=(e,k)=>{var m=Se(jb),w={handle:m,attributes:k,version:k.Nl,F:e};e.canvas&&(e.canvas.Yb=w);jb[m]=w;if("undefined"==typeof k.wc||k.wc)if((e=w)||(e=fb),!e.Nc){e.Nc=!0;k=e.F;k.Sc=k.getExtension("WEBGL_multi_draw");
k.zc=k.getExtension("EXT_polygon_offset_clamp");k.yc=k.getExtension("EXT_clip_control");k.Il=k.getExtension("WEBGL_polygon_mode");xe(k);ye(k);2<=e.version&&(k.tb=k.getExtension("EXT_disjoint_timer_query_webgl2"));if(2>e.version||!k.tb)k.tb=k.getExtension("EXT_disjoint_timer_query");for(var B of ze(k))B.includes("lose_context")||B.includes("debug")||k.getExtension(B)}return m},db=e=>{fb=jb[e];H.ctx=Y=fb?.F;return!(e&&!Y)},Te,fb,Ve={},Xe=()=>{if(!We){var e={USER:"web_user",LOGNAME:"web_user",PATH:"/",
PWD:"/",HOME:"/home/web_user",LANG:(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",_:nb||"./this.program"},k;for(k in Ve)void 0===Ve[k]?delete e[k]:e[k]=Ve[k];var m=[];for(k in e)m.push(`${k}=${e[k]}`);We=m}return We},We,Ye=[null,[],[]],Ze=[],$e=()=>{var e=ze(Y);return e=e.concat(e.map(k=>"GL_"+k))},af=(e,k,m)=>{if(k){var w=void 0;switch(e){case 36346:w=1;break;case 36344:0!=m&&1!=m&&(Te||=1280);return;case 34814:case 36345:w=0;break;case 34466:var B=Y.getParameter(34467);w=B?B.length:
0;break;case 33309:if(2>fb.version){Te||=1282;return}w=$e().length;break;case 33307:case 33308:if(2>fb.version){Te||=1280;return}w=33307==e?3:0}if(void 0===w)switch(B=Y.getParameter(e),typeof B){case "number":w=B;break;case "boolean":w=B?1:0;break;case "string":Te||=1280;return;case "object":if(null===B)switch(e){case 34964:case 35725:case 34965:case 36006:case 36007:case 32873:case 34229:case 36662:case 36663:case 35053:case 35055:case 36010:case 35097:case 35869:case 32874:case 36389:case 35983:case 35368:case 34068:w=
0;break;default:Te||=1280;return}else{if(B instanceof Float32Array||B instanceof Uint32Array||B instanceof Int32Array||B instanceof Array){for(e=0;e<B.length;++e)switch(m){case 0:N[k+4*e>>2]=B[e];break;case 2:Xb[k+4*e>>2]=B[e];break;case 4:Hb[k+e]=B[e]?1:0}return}try{w=B.name|0}catch(E){Te||=1280;ub(`GL_INVALID_ENUM in glGet${m}v: Unknown object returned from WebGL getParameter(${e})! (error: ${E})`);return}}break;default:Te||=1280;ub(`GL_INVALID_ENUM in glGet${m}v: Native code calling glGet${m}v(${e}) and it returns ${B} of type ${typeof B}!`);
return}switch(m){case 1:m=w;Kb[k>>2]=m;Kb[k+4>>2]=(m-Kb[k>>2])/4294967296;break;case 0:N[k>>2]=w;break;case 2:Xb[k>>2]=w;break;case 4:Hb[k]=w?1:0}}else Te||=1281},bf=e=>{var k=Pa(e)+1,m=Qa(k);m&&Ra(e,m,k);return m},cf=e=>"]"==e.slice(-1)&&e.lastIndexOf("["),df=e=>{var k=e.ua,m=e.Sb,w;if(!k){e.ua=k={};e.Rb={};var B=Y.getProgramParameter(e,35718);for(w=0;w<B;++w){var E=Y.getActiveUniform(e,w);var I=E.name;E=E.size;var F=cf(I);F=0<F?I.slice(0,F):I;var L=e.kb;e.kb+=E;m[F]=[E,L];for(I=0;I<E;++I)k[L]=I,
e.Rb[L++]=F}}},ef=e=>{var k=Y.tc;if(k){var m=k.ua[e];"number"==typeof m&&(k.ua[e]=m=Y.getUniformLocation(k,k.Rb[e]+(0<m?`[${m}]`:"")));return m}Te||=1282},ff=e=>{e-=5120;return 0==e?Hb:1==e?$a:2==e?Ib:4==e?N:6==e?Xb:5==e||28922==e||28520==e||30779==e||30782==e?Kb:Jb},gf=(e,k,m,w,B)=>{e=ff(e);k=w*((Ne||m)*({5:3,6:4,8:2,29502:3,29504:4,26917:2,26918:2,29846:3,29847:4}[k-6402]||1)*e.BYTES_PER_ELEMENT+Me-1&-Me);return e.subarray(B>>>31-Math.clz32(e.BYTES_PER_ELEMENT),B+k>>>31-Math.clz32(e.BYTES_PER_ELEMENT))},
jf=e=>hf(e);
(()=>{let e=rd.prototype;Object.assign(e,{isAliasOf:function(m){if(!(this instanceof rd&&m instanceof rd))return!1;var w=this.m.v.o,B=this.m.u;m.m=m.m;var E=m.m.v.o;for(m=m.m.u;w.C;)B=w.va(B),w=w.C;for(;E.C;)m=E.va(m),E=E.C;return w===E&&B===m},clone:function(){this.m.u||pd(this);if(this.m.ha)return this.m.count.value+=1,this;var m=ed,w=Object,B=w.create,E=Object.getPrototypeOf(this),I=this.m;m=m(B.call(w,E,{m:{value:{count:I.count,ma:I.ma,ha:I.ha,u:I.u,v:I.v,D:I.D,K:I.K}}}));m.m.count.value+=1;m.m.ma=
!1;return m},["delete"](){this.m.u||pd(this);if(this.m.ma&&!this.m.ha)throw new Dc("Object already scheduled for deletion");cd(this);var m=this.m;--m.count.value;0===m.count.value&&(m.D?m.K.P(m.D):m.v.o.P(m.u));this.m.ha||(this.m.D=void 0,this.m.u=void 0)},isDeleted:function(){return!this.m.u},deleteLater:function(){this.m.u||pd(this);if(this.m.ma&&!this.m.ha)throw new Dc("Object already scheduled for deletion");qd.push(this);this.m.ma=!0;return this}});const k=Symbol.dispose;k&&(e[k]=e["delete"])})();
Object.assign(Qd.prototype,{Ec(e){this.Hb&&(e=this.Hb(e));return e},sb(e){this.P?.(e)},J:hd,s:function(e){function k(){return this.Ia?Pd(this.o.O,{v:this.Zc,u:m,K:this,D:e}):Pd(this.o.O,{v:this,u:e})}var m=this.Ec(e);if(!m)return this.sb(e),null;var w=Od(this.o,m);if(void 0!==w){if(0===w.m.count.value)return w.m.u=m,w.m.D=e,w.clone();w=w.clone();this.sb(e);return w}w=this.o.Dc(m);w=sd[w];if(!w)return k.call(this);w=this.Ha?w.rc:w.pointerType;var B=Nd(m,this.o,w.o);return null===B?k.call(this):this.Ia?
Pd(w.o.O,{v:w,u:B,K:this,D:e}):Pd(w.o.O,{v:w,u:B})}});for(let e=0;32>e;++e)Ze.push(Array(e));H.print&&(tb=H.print);H.printErr&&(ub=H.printErr);H.wasmBinary&&(vb=H.wasmBinary);H.thisProgram&&(nb=H.thisProgram);if(H.preInit)for("function"==typeof H.preInit&&(H.preInit=[H.preInit]);0<H.preInit.length;)H.preInit.shift()();
var nf={441032:()=>{H.onAssetChange&&H.onAssetChange()},441090:(e,k,m,w,B)=>{if("undefined"===typeof window||void 0===(window.AudioContext||window.webkitAudioContext))return 0;if("undefined"===typeof window.miniaudio){window.miniaudio={referenceCount:0};window.miniaudio.device_type={};window.miniaudio.device_type.playback=e;window.miniaudio.device_type.capture=k;window.miniaudio.device_type.duplex=m;window.miniaudio.device_state={};window.miniaudio.device_state.stopped=w;window.miniaudio.device_state.started=
B;let E=window.miniaudio;E.devices=[];E.track_device=function(I){for(var F=0;F<E.devices.length;++F)if(null==E.devices[F])return E.devices[F]=I,F;E.devices.push(I);return E.devices.length-1};E.untrack_device_by_index=function(I){for(E.devices[I]=null;0<E.devices.length;)if(null==E.devices[E.devices.length-1])E.devices.pop();else break};E.untrack_device=function(I){for(var F=0;F<E.devices.length;++F)if(E.devices[F]==I)return E.untrack_device_by_index(F)};E.get_device_by_index=function(I){return E.devices[I]};
E.unlock_event_types=["touchend","click"];E.unlock=function(){for(var I=0;I<E.devices.length;++I){var F=E.devices[I];null!=F&&null!=F.L&&F.state===E.device_state.started&&F.L.resume().then(()=>{kf(F.Db)},L=>{console.error("Failed to resume audiocontext",L)})}E.unlock_event_types.map(function(L){document.removeEventListener(L,E.unlock,!0)})};E.unlock_event_types.map(function(I){document.addEventListener(I,E.unlock,!0)})}window.miniaudio.referenceCount+=1;return 1},443268:()=>{"undefined"!==typeof window.miniaudio&&
(window.miniaudio.unlock_event_types.map(function(e){document.removeEventListener(e,window.miniaudio.unlock,!0)}),--window.miniaudio.referenceCount,0===window.miniaudio.referenceCount&&delete window.miniaudio)},443572:()=>void 0!==navigator.mediaDevices&&void 0!==navigator.mediaDevices.getUserMedia,443676:()=>{try{var e=new (window.AudioContext||window.webkitAudioContext),k=e.sampleRate;e.close();return k}catch(m){return 0}},443847:(e,k,m,w,B,E)=>{if("undefined"===typeof window.miniaudio)return-1;
var I={},F={};e==window.miniaudio.device_type.playback&&0!=m&&(F.sampleRate=m);I.L=new (window.AudioContext||window.webkitAudioContext)(F);I.L.suspend();I.state=window.miniaudio.device_state.stopped;m=0;e!=window.miniaudio.device_type.playback&&(m=k);I.V=I.L.createScriptProcessor(w,m,k);I.V.onaudioprocess=function(L){if(null==I.pa||0==I.pa.length||I.pa.buffer!==Xb.buffer)I.pa=new Float32Array(Xb.buffer,Number(B),w*k);if(e==window.miniaudio.device_type.capture||e==window.miniaudio.device_type.duplex){for(var P=
0;P<k;P+=1)for(var S=L.inputBuffer.getChannelData(P),U=I.pa,T=0;T<w;T+=1)U[T*k+P]=S[T];lf(E,w,B)}if(e==window.miniaudio.device_type.playback||e==window.miniaudio.device_type.duplex)for(mf(E,w,B),P=0;P<L.outputBuffer.numberOfChannels;++P)for(S=L.outputBuffer.getChannelData(P),U=I.pa,T=0;T<w;T+=1)S[T]=U[T*k+P];else for(P=0;P<L.outputBuffer.numberOfChannels;++P)L.outputBuffer.getChannelData(P).fill(0)};e!=window.miniaudio.device_type.capture&&e!=window.miniaudio.device_type.duplex||navigator.mediaDevices.getUserMedia({audio:!0,
video:!1}).then(function(L){I.Pa=I.L.createMediaStreamSource(L);I.Pa.connect(I.V);I.V.connect(I.L.destination)}).catch(function(L){console.log("Failed to get user media: "+L)});e==window.miniaudio.device_type.playback&&I.V.connect(I.L.destination);I.Db=E;return window.miniaudio.track_device(I)},446791:e=>window.miniaudio.get_device_by_index(e).L.sampleRate,446864:e=>{e=window.miniaudio.get_device_by_index(e);void 0!==e.V&&(e.V.onaudioprocess=function(){},e.V.disconnect(),e.V=void 0);void 0!==e.Pa&&
(e.Pa.disconnect(),e.Pa=void 0);e.L.close();e.L=void 0;e.Db=void 0},447264:e=>{window.miniaudio.untrack_device_by_index(e)},447314:e=>{e=window.miniaudio.get_device_by_index(e);e.L.resume();e.state=window.miniaudio.device_state.started},447453:e=>{e=window.miniaudio.get_device_by_index(e);e.L.suspend();e.state=window.miniaudio.device_state.stopped}},Ua,Qa,$c,of,pf,qf,rf,sf,tf,uf,vf,wf,xf,yf,kf,lf,mf,zf,Af,tc,hf,vc,Xa,Td,Cf={__syscall_fcntl64:function(){return 0},__syscall_ioctl:function(){return 0},
__syscall_openat:function(){},_abort_js:()=>ac(""),_embind_create_inheriting_constructor:(e,k,m)=>{e=Hc(e);k=bd(k,"wrapper");m=Ec(m);var w=k.o,B=w.O,E=w.C.O,I=w.C.constructor;e=Ac(e,function(...F){for(var L of w.C.Fb)if(this[L]===E[L])throw new Gc(`Pure virtual function ${L} must be implemented in JavaScript`);Object.defineProperty(this,"__parent",{value:B});this.__construct(...F)});B.__construct=function(...F){if(this===B)throw new Dc("Pass correct 'this' to __construct");F=I.implement(this,...F);
cd(F);var L=F.m;F.notifyOnDestruction();L.ha=!0;Object.defineProperties(this,{m:{value:L}});ed(this);F=L.u;F=Yc(w,F);if(Xc.hasOwnProperty(F))throw new Dc(`Tried to register registered instance: ${F}`);Xc[F]=this};B.__destruct=function(){if(this===B)throw new Dc("Pass correct 'this' to __destruct");cd(this);var F=this.m.u;F=Yc(w,F);if(Xc.hasOwnProperty(F))delete Xc[F];else throw new Dc(`Tried to unregister unregistered instance: ${F}`);};e.prototype=Object.create(B);Object.assign(e.prototype,m);return Fc(e)},
_embind_finalize_value_object:e=>{var k=fd[e];delete fd[e];var m=k.fb,w=k.P,B=k.ub,E=B.map(I=>I.Hc).concat(B.map(I=>I.Dl));nd([e],E,I=>{var F={},L,P;for([L,P]of B.entries()){const S=I[L],U=P.Fc,T=P.Gc,na=I[L+B.length],pa=P.Cl,wa=P.El;F[P.Ac]={read:Z=>S.s(U(T,Z)),write:(Z,ca)=>{var ea=[];pa(wa,Z,na.B(ea,ca));gd(ea)},optional:S.optional}}return[{name:k.name,s:S=>{var U={},T;for(T in F)U[T]=F[T].read(S);w(S);return U},B:(S,U)=>{for(var T in F)if(!(T in U||F[T].optional))throw new TypeError(`Missing field: "${T}"`);
var na=m();for(T in F)F[T].write(na,U[T]);null!==S&&S.push(w,na);return na},J:hd,H:w}]})},_embind_register_bigint:()=>{},_embind_register_bool:(e,k,m,w)=>{k=Hc(k);md(e,{name:k,s:function(B){return!!B},B:function(B,E){return E?m:w},J:function(B){return this.s($a[B])},H:null})},_embind_register_class:(e,k,m,w,B,E,I,F,L,P,S,U,T)=>{S=Hc(S);E=Wd(B,E);F&&=Wd(I,F);P&&=Wd(L,P);T=Wd(U,T);var na=vd(S);ud(na,function(){Yd(`Cannot construct ${S} due to unbound types`,[w])});nd([e,k,m],w?[w]:[],pa=>{pa=pa[0];
if(w){var wa=pa.o;var Z=wa.O}else Z=rd.prototype;pa=Ac(S,function(...ua){if(Object.getPrototypeOf(this)!==ca)throw new Dc(`Use 'new' to construct ${S}`);if(void 0===ea.X)throw new Dc(`${S} has no accessible constructor`);var Ha=ea.X[ua.length];if(void 0===Ha)throw new Dc(`Tried to invoke ctor of ${S} with invalid number of parameters (${ua.length}) - expected (${Object.keys(ea.X).toString()}) parameters instead!`);return Ha.apply(this,ua)});var ca=Object.create(Z,{constructor:{value:pa}});pa.prototype=
ca;var ea=new wd(S,pa,ca,T,wa,E,F,P);if(ea.C){var ja;(ja=ea.C).xa??(ja.xa=[]);ea.C.xa.push(ea)}wa=new Qd(S,ea,!0,!1,!1);ja=new Qd(S+"*",ea,!1,!1,!1);Z=new Qd(S+" const*",ea,!1,!0,!1);sd[e]={pointerType:ja,rc:Z};Rd(na,pa);return[wa,ja,Z]})},_embind_register_class_class_function:(e,k,m,w,B,E,I)=>{var F=ae(m,w);k=Hc(k);k=be(k);E=Wd(B,E);nd([],[e],L=>{function P(){Yd(`Cannot call ${S} due to unbound types`,F)}L=L[0];var S=`${L.name}.${k}`;k.startsWith("@@")&&(k=Symbol[k.substring(2)]);var U=L.o.constructor;
void 0===U[k]?(P.T=m-1,U[k]=P):(td(U,k,S),U[k].A[m-1]=P);nd([],F,T=>{T=$d(S,[T[0],null].concat(T.slice(1)),null,E,I);void 0===U[k].A?(T.T=m-1,U[k]=T):U[k].A[m-1]=T;if(L.o.xa)for(const na of L.o.xa)na.constructor.hasOwnProperty(k)||(na.constructor[k]=T);return[]});return[]})},_embind_register_class_class_property:(e,k,m,w,B,E,I,F)=>{k=Hc(k);E=Wd(B,E);nd([],[e],L=>{L=L[0];var P=`${L.name}.${k}`,S={get(){Yd(`Cannot access ${P} due to unbound types`,[m])},enumerable:!0,configurable:!0};S.set=F?()=>{Yd(`Cannot access ${P} due to unbound types`,
[m])}:()=>{throw new Dc(`${P} is a read-only property`);};Object.defineProperty(L.o.constructor,k,S);nd([],[m],U=>{U=U[0];var T={get(){return U.s(E(w))},enumerable:!0};F&&(F=Wd(I,F),T.set=na=>{var pa=[];F(w,U.B(pa,na));gd(pa)});Object.defineProperty(L.o.constructor,k,T);return[]});return[]})},_embind_register_class_constructor:(e,k,m,w,B,E)=>{var I=ae(k,m);B=Wd(w,B);nd([],[e],F=>{F=F[0];var L=`constructor ${F.name}`;void 0===F.o.X&&(F.o.X=[]);if(void 0!==F.o.X[k-1])throw new Dc(`Cannot register multiple constructors with identical number of parameters (${k-
1}) for class '${F.name}'! Overload resolution is currently only performed using the parameter count, not actual type info!`);F.o.X[k-1]=()=>{Yd(`Cannot construct ${F.name} due to unbound types`,I)};nd([],I,P=>{P.splice(1,0,null);F.o.X[k-1]=$d(L,P,null,B,E);return[]});return[]})},_embind_register_class_function:(e,k,m,w,B,E,I,F)=>{var L=ae(m,w);k=Hc(k);k=be(k);E=Wd(B,E);nd([],[e],P=>{function S(){Yd(`Cannot call ${U} due to unbound types`,L)}P=P[0];var U=`${P.name}.${k}`;k.startsWith("@@")&&(k=Symbol[k.substring(2)]);
F&&P.o.Fb.push(k);var T=P.o.O,na=T[k];void 0===na||void 0===na.A&&na.className!==P.name&&na.T===m-2?(S.T=m-2,S.className=P.name,T[k]=S):(td(T,k,U),T[k].A[m-2]=S);nd([],L,pa=>{pa=$d(U,pa,P,E,I);void 0===T[k].A?(pa.T=m-2,T[k]=pa):T[k].A[m-2]=pa;return[]});return[]})},_embind_register_class_property:(e,k,m,w,B,E,I,F,L,P)=>{k=Hc(k);B=Wd(w,B);nd([],[e],S=>{S=S[0];var U=`${S.name}.${k}`,T={get(){Yd(`Cannot access ${U} due to unbound types`,[m,I])},enumerable:!0,configurable:!0};T.set=L?()=>Yd(`Cannot access ${U} due to unbound types`,
[m,I]):()=>{throw new Dc(U+" is a read-only property");};Object.defineProperty(S.o.O,k,T);nd([],L?[m,I]:[m],na=>{var pa=na[0],wa={get(){var ca=ce(this,S,U+" getter");return pa.s(B(E,ca))},enumerable:!0};if(L){L=Wd(F,L);var Z=na[1];wa.set=function(ca){var ea=ce(this,S,U+" setter"),ja=[];L(P,ea,Z.B(ja,ca));gd(ja)}}Object.defineProperty(S.o.O,k,wa);return[]});return[]})},_embind_register_emval:e=>md(e,ee),_embind_register_enum:(e,k,m,w,B)=>{k=Hc(k);B=0===B?"object":1===B?"number":"string";switch(B){case "object":function I(){}I.values=
{};md(e,{name:k,constructor:I,valueType:B,s:function(F){return this.constructor.values[F]},B:(F,L)=>L.value,J:fe(k,m,w),H:null});ud(k,I);break;case "number":var E={};md(e,{name:k,$a:E,valueType:B,s:F=>F,B:(F,L)=>L,J:fe(k,m,w),H:null});ud(k,E);delete H[k].T;break;case "string":E={},md(e,{name:k,Ub:{},Lb:{},$a:E,valueType:B,s:function(F){return this.Lb[F]},B:function(F,L){return this.Ub[L]},J:fe(k,m,w),H:null}),ud(k,E),delete H[k].T}},_embind_register_enum_value:(e,k,m)=>{var w=bd(e,"enum");k=Hc(k);
switch(w.valueType){case "object":e=w.constructor;w=Object.create(w.constructor.prototype,{value:{value:m},constructor:{value:Ac(`${w.name}_${k}`,function(){})}});e.values[m]=w;e[k]=w;break;case "number":w.$a[k]=m;break;case "string":w.Ub[k]=m,w.Lb[m]=k,w.$a[k]=k}},_embind_register_float:(e,k,m)=>{k=Hc(k);md(e,{name:k,s:w=>w,B:(w,B)=>B,J:ge(k,m),H:null})},_embind_register_function:(e,k,m,w,B,E)=>{var I=ae(k,m);e=Hc(e);e=be(e);B=Wd(w,B);ud(e,function(){Yd(`Cannot call ${e} due to unbound types`,I)},
k-1);nd([],I,F=>{Rd(e,$d(e,[F[0],null].concat(F.slice(1)),null,B,E),k-1);return[]})},_embind_register_integer:(e,k,m,w,B)=>{k=Hc(k);let E=F=>F;if(0===w){var I=32-8*m;E=F=>F<<I>>>I;B=E(B)}md(e,{name:k,s:E,B:(F,L)=>L,J:he(k,m,0!==w),H:null})},_embind_register_memory_view:(e,k,m)=>{function w(E){return new B(Hb.buffer,Kb[E+4>>2],Kb[E>>2])}var B=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array][k];m=Hc(m);md(e,{name:m,s:w,J:w},{Mc:!0})},_embind_register_std_string:(e,
k)=>{k=Hc(k);md(e,{name:k,s(m){var w=zc(m+4,Kb[m>>2],!0);Ua(m);return w},B(m,w){w instanceof ArrayBuffer&&(w=new Uint8Array(w));var B="string"==typeof w;if(!(B||ArrayBuffer.isView(w)&&1==w.BYTES_PER_ELEMENT))throw new Dc("Cannot pass non-string to std::string");var E=B?Pa(w):w.length;var I=Qa(4+E+1),F=I+4;Kb[I>>2]=E;B?Ra(w,F,E+1):$a.set(w,F);null!==m&&m.push(Ua,I);return I},J:hd,H(m){Ua(m)}})},_embind_register_std_wstring:(e,k,m)=>{m=Hc(m);if(2===k){var w=je;var B=ke;var E=le}else w=me,B=ne,E=oe;
md(e,{name:m,s:I=>{var F=w(I+4,Kb[I>>2]*k,!0);Ua(I);return F},B:(I,F)=>{if("string"!=typeof F)throw new Dc(`Cannot pass non-string to C++ string type ${m}`);var L=E(F),P=Qa(4+L+k);Kb[P>>2]=L/k;B(F,P+4,L+k);null!==I&&I.push(Ua,P);return P},J:hd,H(I){Ua(I)}})},_embind_register_value_object:(e,k,m,w,B,E)=>{fd[e]={name:Hc(k),fb:Wd(m,w),P:Wd(B,E),ub:[]}},_embind_register_value_object_field:(e,k,m,w,B,E,I,F,L,P)=>{fd[e].ub.push({Ac:Hc(k),Hc:m,Fc:Wd(w,B),Gc:E,Dl:I,Cl:Wd(F,L),El:P})},_embind_register_void:(e,
k)=>{k=Hc(k);md(e,{Oc:!0,name:k,s:()=>{},B:()=>{}})},_emscripten_throw_longjmp:()=>{throw Infinity;},_emval_create_invoker:(e,k,m)=>{var [w,...B]=re(e,k),E=w.B.bind(w),I=B.map(L=>L.J.bind(L));e--;var F=Array(e);k=`methodCaller<(${B.map(L=>L.name)}) => ${w.name}>`;return qe(Ac(k,(L,P,S,U)=>{for(var T=0,na=0;na<e;++na)F[na]=I[na](U+T),T+=8;switch(m){case 0:var pa=Ec(L).apply(null,F);break;case 2:pa=Reflect.construct(Ec(L),F);break;case 3:pa=F[0];break;case 1:pa=Ec(L)[te(P)](...F)}L=[];pa=E(L,pa);L.length&&
(Kb[S>>2]=Fc(L));return pa}))},_emval_decref:de,_emval_get_property:(e,k)=>{e=Ec(e);k=Ec(k);return Fc(e[k])},_emval_incref:e=>{9<e&&(Cc[e+1]+=1)},_emval_invoke:(e,k,m,w,B)=>pe[e](k,m,w,B),_emval_new_array:()=>Fc([]),_emval_new_cstring:e=>Fc(te(e)),_emval_new_object:()=>Fc({}),_emval_run_destructors:e=>{var k=Ec(e);gd(k);de(e)},_emval_set_property:(e,k,m)=>{e=Ec(e);k=Ec(k);m=Ec(m);e[k]=m},_gmtime_js:function(e,k,m){e=new Date(1E3*(k+2097152>>>0<4194305-!!e?(e>>>0)+4294967296*k:NaN));N[m>>2]=e.getUTCSeconds();
N[m+4>>2]=e.getUTCMinutes();N[m+8>>2]=e.getUTCHours();N[m+12>>2]=e.getUTCDate();N[m+16>>2]=e.getUTCMonth();N[m+20>>2]=e.getUTCFullYear()-1900;N[m+24>>2]=e.getUTCDay();N[m+28>>2]=(e.getTime()-Date.UTC(e.getUTCFullYear(),0,1,0,0,0,0))/864E5|0},_localtime_js:function(e,k,m){e=new Date(1E3*(k+2097152>>>0<4194305-!!e?(e>>>0)+4294967296*k:NaN));N[m>>2]=e.getSeconds();N[m+4>>2]=e.getMinutes();N[m+8>>2]=e.getHours();N[m+12>>2]=e.getDate();N[m+16>>2]=e.getMonth();N[m+20>>2]=e.getFullYear()-1900;N[m+24>>2]=
e.getDay();k=e.getFullYear();N[m+28>>2]=(0!==k%4||0===k%100&&0!==k%400?ve:ue)[e.getMonth()]+e.getDate()-1|0;N[m+36>>2]=-(60*e.getTimezoneOffset());k=(new Date(e.getFullYear(),6,1)).getTimezoneOffset();var w=(new Date(e.getFullYear(),0,1)).getTimezoneOffset();N[m+32>>2]=(k!=w&&e.getTimezoneOffset()==Math.min(w,k))|0},_timegm_js:function(e){var k=new Date(Date.UTC(N[e+20>>2]+1900,N[e+16>>2],N[e+12>>2],N[e+8>>2],N[e+4>>2],N[e>>2],0));N[e+24>>2]=k.getUTCDay();N[e+28>>2]=(k.getTime()-Date.UTC(k.getUTCFullYear(),
0,1,0,0,0,0))/864E5|0;e=k.getTime()/1E3;Af((fc=e,1<=+Math.abs(fc)?0<fc?+Math.floor(fc/4294967296)>>>0:~~+Math.ceil((fc-+(~~fc>>>0))/4294967296)>>>0:0));return e>>>0},_tzset_js:(e,k,m,w)=>{var B=(new Date).getFullYear(),E=(new Date(B,0,1)).getTimezoneOffset();B=(new Date(B,6,1)).getTimezoneOffset();Kb[e>>2]=60*Math.max(E,B);N[k>>2]=Number(E!=B);k=I=>{var F=Math.abs(I);return`UTC${0<=I?"-":"+"}${String(Math.floor(F/60)).padStart(2,"0")}${String(F%60).padStart(2,"0")}`};e=k(E);k=k(B);B<E?(Ra(e,m,17),
Ra(k,w,17)):(Ra(e,w,17),Ra(k,m,17))},beginPixelLocalStorageWEBGL:function(e,k,m){(e=jb[e].F.Na)&&e.beginPixelLocalStorageWEBGL(new Uint32Array(Xa.buffer,4*m,k))},clock_time_get:function(e,k,m,w){if(!(0<=e&&3>=e))return 28;e=0===e?Date.now():performance.now();e=Math.round(1E6*e);gc=[e>>>0,(fc=e,1<=+Math.abs(fc)?0<fc?+Math.floor(fc/4294967296)>>>0:~~+Math.ceil((fc-+(~~fc>>>0))/4294967296)>>>0:0)];N[w>>2]=gc[0];N[w+4>>2]=gc[1];return 0},decode_image:function(e,k,m,w,B){var E=H.images;E||(E=new Map,H.images=
E);m=new Uint8Array(Xa.buffer,m,w);w=new Uint8Array(w);w.set(m);w=new Blob([w],{type:"image/png"});if(B)B=H.imageBlobs,B||(B=new Map,H.imageBlobs=B),B.set(k,w),H.riveReplayWorkerDecodeImage(e,k,w);else{var I=new Image;E.set(k,I);I.src=URL.createObjectURL(w);I.onload=function(){H._setWebImage(e,I.width,I.height)};I.onerror=function(){H._riveWebImageUndecodable(e)}}},delete_image:function(e){var k=H.images,m=k&&k.get(e);m&&(m.close&&m.close(),k.delete(e));(k=H.imageBlobs)&&k.delete(e)},emscripten_asm_const_int:(e,
k,m)=>{we.length=0;for(var w;w=$a[k++];){var B=105!=w;B&=112!=w;m+=B&&m%8?4:0;we.push(112==w?Kb[m>>2]:105==w?N[m>>2]:Yb[m>>3]);m+=B?8:4}return nf[e](...we)},emscripten_date_now:()=>Date.now(),emscripten_get_now:()=>performance.now(),emscripten_is_main_browser_thread:()=>!sa,emscripten_resize_heap:e=>{var k=$a.length;e>>>=0;if(2147483648<e)return!1;for(var m=1;4>=m;m*=2){var w=k*(1+.2/m);w=Math.min(w,e+100663296);a:{w=(Math.min(2147483648,65536*Math.ceil(Math.max(e,w)/65536))-Xa.buffer.byteLength+
65535)/65536|0;try{Xa.grow(w);$b();var B=1;break a}catch(E){}B=void 0}if(B)return!0}return!1},emscripten_webgl_enable_extension:(e,k)=>{e=jb[e];k=k?Za($a,k):"";k.startsWith("GL_")&&(k=k.slice(3));"WEBGL_draw_instanced_base_vertex_base_instance"==k&&xe(Y);"WEBGL_multi_draw_instanced_base_vertex_base_instance"==k&&ye(Y);"WEBGL_multi_draw"==k&&(Y.Sc=Y.getExtension("WEBGL_multi_draw"));"EXT_polygon_offset_clamp"==k&&(Y.zc=Y.getExtension("EXT_polygon_offset_clamp"));"EXT_clip_control"==k&&(Y.yc=Y.getExtension("EXT_clip_control"));
"WEBGL_polygon_mode"==k&&(Y.Il=Y.getExtension("WEBGL_polygon_mode"));return!!e.F.getExtension(k)},emscripten_webgl_get_current_context:()=>fb?fb.handle:0,emscripten_webgl_make_context_current:e=>db(e)?0:-5,enable_WEBGL_provoking_vertex:function(e){e=jb[e].F;e.Gb=e.getExtension("WEBGL_provoking_vertex");return!!e.Gb},enable_WEBGL_shader_pixel_local_storage_coherent:function(e){e=jb[e].F;const k=e.getExtension("WEBGL_shader_pixel_local_storage");if(k&&k.isCoherent()){if(5==k.framebufferTexturePixelLocalStorageWEBGL.length)return e.Na=
k,!0;console.warn("WEBGL_shader_pixel_local_storage is advertised, but a deprecated version has been detected. Disabling.")}return!1},endPixelLocalStorageWEBGL:function(e,k,m){(e=jb[e].F.Na)&&e.endPixelLocalStorageWEBGL(new Uint32Array(Xa.buffer,4*m,k))},environ_get:(e,k)=>{var m=0,w=0,B;for(B of Xe()){var E=k+m;Kb[e+w>>2]=E;m+=Ra(B,E,Infinity)+1;w+=4}return 0},environ_sizes_get:(e,k)=>{var m=Xe();Kb[e>>2]=m.length;e=0;for(var w of m)e+=Pa(w)+1;Kb[k>>2]=e;return 0},fd_close:()=>52,fd_read:()=>52,
fd_seek:function(){return 70},fd_write:(e,k,m,w)=>{for(var B=0,E=0;E<m;E++){var I=Kb[k>>2],F=Kb[k+4>>2];k+=8;for(var L=0;L<F;L++){var P=e,S=$a[I+L],U=Ye[P];0===S||10===S?((1===P?tb:ub)(Za(U)),U.length=0):U.push(S)}B+=F}Kb[w>>2]=B;return 0},finish_image_decode:function(e,k){H.finishImageDecode(e,k)},framebufferPixelLocalClearValuefvWEBGL:function(e,k,m,w,B,E){(e=jb[e].F.Na)&&e.framebufferPixelLocalClearValuefvWEBGL(k,[m,w,B,E])},framebufferTexturePixelLocalStorageWEBGL:function(e,k,m,w,B,E){(e=jb[e].F.Na)&&
e.framebufferTexturePixelLocalStorageWEBGL(k,Fe[m],w,B,E)},glActiveTexture:e=>Y.activeTexture(e),glAttachShader:(e,k)=>{Y.attachShader(Ce[e],Ge[k])},glBindAttribLocation:(e,k,m)=>{Y.bindAttribLocation(Ce[e],k,m?Za($a,m):"")},glBindBuffer:(e,k)=>{35051==e?Y.Ua=k:35052==e&&(Y.Y=k);Y.bindBuffer(e,Be[k])},glBindBufferRange:(e,k,m,w,B)=>{Y.bindBufferRange(e,k,Be[m],w,B)},glBindFramebuffer:(e,k)=>{Y.bindFramebuffer(e,De[k])},glBindRenderbuffer:(e,k)=>{Y.bindRenderbuffer(e,Ee[k])},glBindSampler:(e,k)=>{Y.bindSampler(e,
Ie[k])},glBindTexture:(e,k)=>{Y.bindTexture(e,Fe[k])},glBindVertexArray:e=>{Y.bindVertexArray(He[e])},glBlendColor:(e,k,m,w)=>Y.blendColor(e,k,m,w),glBlendEquation:e=>Y.blendEquation(e),glBlendEquationSeparate:(e,k)=>Y.blendEquationSeparate(e,k),glBlendFunc:(e,k)=>Y.blendFunc(e,k),glBlendFuncSeparate:(e,k,m,w)=>Y.blendFuncSeparate(e,k,m,w),glBlitFramebuffer:(e,k,m,w,B,E,I,F,L,P)=>Y.blitFramebuffer(e,k,m,w,B,E,I,F,L,P),glBufferData:(e,k,m,w)=>{m&&k?Y.bufferData(e,$a,w,m,k):Y.bufferData(e,k,w)},glBufferSubData:(e,
k,m,w)=>{m&&Y.bufferSubData(e,k,$a,w,m)},glCheckFramebufferStatus:e=>Y.checkFramebufferStatus(e),glClear:e=>Y.clear(e),glClearBufferfi:(e,k,m,w)=>Y.clearBufferfi(e,k,m,w),glClearBufferfv:(e,k,m)=>{Y.clearBufferfv(e,k,Xb,m>>2)},glClearBufferiv:(e,k,m)=>{Y.clearBufferiv(e,k,N,m>>2)},glClearBufferuiv:(e,k,m)=>{Y.clearBufferuiv(e,k,Kb,m>>2)},glClearColor:(e,k,m,w)=>Y.clearColor(e,k,m,w),glClearDepthf:e=>Y.clearDepth(e),glClearStencil:e=>Y.clearStencil(e),glClientWaitSync:(e,k,m,w)=>Y.clientWaitSync(Je[e],
k,(m>>>0)+4294967296*w),glColorMask:(e,k,m,w)=>{Y.colorMask(!!e,!!k,!!m,!!w)},glCompileShader:e=>{Y.compileShader(Ge[e])},glCompressedTexSubImage2D:(e,k,m,w,B,E,I,F,L)=>{Y.Y||!F?Y.compressedTexSubImage2D(e,k,m,w,B,E,I,F,L):Y.compressedTexSubImage2D(e,k,m,w,B,E,I,$a,L,F)},glCompressedTexSubImage3D:(e,k,m,w,B,E,I,F,L,P,S)=>{Y.Y?Y.compressedTexSubImage3D(e,k,m,w,B,E,I,F,L,P,S):Y.compressedTexSubImage3D(e,k,m,w,B,E,I,F,L,$a,S,P)},glCreateProgram:()=>{var e=Se(Ce),k=Y.createProgram();k.name=e;k.La=k.Ja=
k.Ka=0;k.kb=1;Ce[e]=k;return e},glCreateShader:e=>{var k=Se(Ge);Ge[k]=Y.createShader(e);return k},glCullFace:e=>Y.cullFace(e),glDeleteBuffers:(e,k)=>{for(var m=0;m<e;m++){var w=N[k+4*m>>2],B=Be[w];B&&(Y.deleteBuffer(B),B.name=0,Be[w]=null,w==Y.Ua&&(Y.Ua=0),w==Y.Y&&(Y.Y=0))}},glDeleteFramebuffers:(e,k)=>{for(var m=0;m<e;++m){var w=N[k+4*m>>2],B=De[w];B&&(Y.deleteFramebuffer(B),B.name=0,De[w]=null)}},glDeleteProgram:e=>{if(e){var k=Ce[e];k?(Y.deleteProgram(k),k.name=0,Ce[e]=null):Te||=1281}},glDeleteRenderbuffers:(e,
k)=>{for(var m=0;m<e;m++){var w=N[k+4*m>>2],B=Ee[w];B&&(Y.deleteRenderbuffer(B),B.name=0,Ee[w]=null)}},glDeleteSamplers:(e,k)=>{for(var m=0;m<e;m++){var w=N[k+4*m>>2],B=Ie[w];B&&(Y.deleteSampler(B),B.name=0,Ie[w]=null)}},glDeleteShader:e=>{if(e){var k=Ge[e];k?(Y.deleteShader(k),Ge[e]=null):Te||=1281}},glDeleteSync:e=>{if(e){var k=Je[e];k?(Y.deleteSync(k),k.name=0,Je[e]=null):Te||=1281}},glDeleteTextures:(e,k)=>{for(var m=0;m<e;m++){var w=N[k+4*m>>2],B=Fe[w];B&&(Y.deleteTexture(B),B.name=0,Fe[w]=null)}},
glDeleteVertexArrays:(e,k)=>{for(var m=0;m<e;m++){var w=N[k+4*m>>2];Y.deleteVertexArray(He[w]);He[w]=null}},glDepthFunc:e=>Y.depthFunc(e),glDepthMask:e=>{Y.depthMask(!!e)},glDepthRangef:(e,k)=>Y.depthRange(e,k),glDisable:e=>Y.disable(e),glDisableVertexAttribArray:e=>{Y.disableVertexAttribArray(e)},glDrawArrays:(e,k,m)=>{Y.drawArrays(e,k,m)},glDrawArraysInstanced:(e,k,m,w)=>{Y.drawArraysInstanced(e,k,m,w)},glDrawBuffers:(e,k)=>{for(var m=Ze[e],w=0;w<e;w++)m[w]=N[k+4*w>>2];Y.drawBuffers(m)},glDrawElements:(e,
k,m,w)=>{Y.drawElements(e,k,m,w)},glDrawElementsInstanced:(e,k,m,w,B)=>{Y.drawElementsInstanced(e,k,m,w,B)},glEnable:e=>Y.enable(e),glEnableVertexAttribArray:e=>{Y.enableVertexAttribArray(e)},glFenceSync:(e,k)=>(e=Y.fenceSync(e,k))?(k=Se(Je),e.name=k,Je[k]=e,k):0,glFlush:()=>Y.flush(),glFramebufferRenderbuffer:(e,k,m,w)=>{Y.framebufferRenderbuffer(e,k,m,Ee[w])},glFramebufferTexture2D:(e,k,m,w,B)=>{Y.framebufferTexture2D(e,k,m,Fe[w],B)},glFramebufferTextureLayer:(e,k,m,w,B)=>{Y.framebufferTextureLayer(e,
k,Fe[m],w,B)},glFrontFace:e=>Y.frontFace(e),glGenBuffers:(e,k)=>{Ue(e,k,"createBuffer",Be)},glGenFramebuffers:(e,k)=>{Ue(e,k,"createFramebuffer",De)},glGenRenderbuffers:(e,k)=>{Ue(e,k,"createRenderbuffer",Ee)},glGenSamplers:(e,k)=>{Ue(e,k,"createSampler",Ie)},glGenTextures:(e,k)=>{Ue(e,k,"createTexture",Fe)},glGenVertexArrays:(e,k)=>{Ue(e,k,"createVertexArray",He)},glGenerateMipmap:e=>Y.generateMipmap(e),glGetActiveUniform:(e,k,m,w,B,E,I)=>{e=Ce[e];if(k=Y.getActiveUniform(e,k))m=I&&Ra(k.name,I,m),
w&&(N[w>>2]=m),B&&(N[B>>2]=k.size),E&&(N[E>>2]=k.type)},glGetBufferSubData:(e,k,m,w)=>{w?m&&Y.getBufferSubData(e,k,$a,w,m):Te||=1281},glGetFloatv:(e,k)=>af(e,k,2),glGetFramebufferAttachmentParameteriv:(e,k,m,w)=>{e=Y.getFramebufferAttachmentParameter(e,k,m);if(e instanceof WebGLRenderbuffer||e instanceof WebGLTexture)e=e.name|0;N[w>>2]=e},glGetIntegerv:(e,k)=>af(e,k,0),glGetProgramInfoLog:(e,k,m,w)=>{e=Y.getProgramInfoLog(Ce[e]);null===e&&(e="(unknown error)");k=0<k&&w?Ra(e,w,k):0;m&&(N[m>>2]=k)},
glGetProgramiv:(e,k,m)=>{if(m)if(e>=Ae)Te||=1281;else if(e=Ce[e],35716==k)e=Y.getProgramInfoLog(e),null===e&&(e="(unknown error)"),N[m>>2]=e.length+1;else if(35719==k){if(!e.La){var w=Y.getProgramParameter(e,35718);for(k=0;k<w;++k)e.La=Math.max(e.La,Y.getActiveUniform(e,k).name.length+1)}N[m>>2]=e.La}else if(35722==k){if(!e.Ja)for(w=Y.getProgramParameter(e,35721),k=0;k<w;++k)e.Ja=Math.max(e.Ja,Y.getActiveAttrib(e,k).name.length+1);N[m>>2]=e.Ja}else if(35381==k){if(!e.Ka)for(w=Y.getProgramParameter(e,
35382),k=0;k<w;++k)e.Ka=Math.max(e.Ka,Y.getActiveUniformBlockName(e,k).length+1);N[m>>2]=e.Ka}else N[m>>2]=Y.getProgramParameter(e,k);else Te||=1281},glGetShaderInfoLog:(e,k,m,w)=>{e=Y.getShaderInfoLog(Ge[e]);null===e&&(e="(unknown error)");k=0<k&&w?Ra(e,w,k):0;m&&(N[m>>2]=k)},glGetShaderiv:(e,k,m)=>{m?35716==k?(e=Y.getShaderInfoLog(Ge[e]),null===e&&(e="(unknown error)"),N[m>>2]=e?e.length+1:0):35720==k?(e=Y.getShaderSource(Ge[e]),N[m>>2]=e?e.length+1:0):N[m>>2]=Y.getShaderParameter(Ge[e],k):Te||=
1281},glGetString:e=>{var k=Ke[e];if(!k){switch(e){case 7939:k=bf($e().join(" "));break;case 7936:case 7937:case 37445:case 37446:(k=Y.getParameter(e))||(Te||=1280);k=k?bf(k):0;break;case 7938:k=bf(`OpenGL ES 3.0 (${Y.getParameter(7938)})`);break;case 35724:k=Y.getParameter(35724);var m=k.match(/^WebGL GLSL ES ([0-9]\.[0-9][0-9]?)(?:$| .*)/);null!==m&&(3==m[1].length&&(m[1]+="0"),k=`OpenGL ES GLSL ES ${m[1]} (${k})`);k=bf(k);break;default:Te||=1280}Ke[e]=k}return k},glGetStringi:(e,k)=>{if(2>fb.version)return Te||=
1282,0;var m=Le[e];if(m)return 0>k||k>=m.length?(Te||=1281,0):m[k];switch(e){case 7939:return m=$e().map(bf),m=Le[e]=m,0>k||k>=m.length?(Te||=1281,0):m[k];default:return Te||=1280,0}},glGetUniformBlockIndex:(e,k)=>Y.getUniformBlockIndex(Ce[e],k?Za($a,k):""),glGetUniformLocation:(e,k)=>{k=k?Za($a,k):"";if(e=Ce[e]){df(e);var m=e.ua,w=0,B=k,E=cf(k);0<E&&(w=parseInt(k.slice(E+1))>>>0,B=k.slice(0,E));if((B=e.Sb[B])&&w<B[0]&&(w+=B[1],m[w]=m[w]||Y.getUniformLocation(e,k)))return w}else Te||=1281;return-1},
glGetUniformiv:(e,k,m)=>{if(m)if(e=Ce[e],df(e),k=Y.getUniform(e,ef(k)),"number"==typeof k||"boolean"==typeof k)N[m>>2]=k;else for(e=0;e<k.length;e++)N[m+4*e>>2]=k[e];else Te||=1281},glInvalidateFramebuffer:(e,k,m)=>{for(var w=Ze[k],B=0;B<k;B++)w[B]=N[m+4*B>>2];Y.invalidateFramebuffer(e,w)},glIsEnabled:e=>Y.isEnabled(e),glLinkProgram:e=>{e=Ce[e];Y.linkProgram(e);e.ua=0;e.Sb={}},glPixelStorei:(e,k)=>{3317==e?Me=k:3314==e&&(Ne=k);Y.pixelStorei(e,k)},glPolygonOffset:(e,k)=>Y.polygonOffset(e,k),glReadBuffer:e=>
Y.readBuffer(e),glReadPixels:(e,k,m,w,B,E,I)=>{if(Y.Ua)Y.readPixels(e,k,m,w,B,E,I);else{var F=ff(E);I>>>=31-Math.clz32(F.BYTES_PER_ELEMENT);Y.readPixels(e,k,m,w,B,E,F,I)}},glRenderbufferStorage:(e,k,m,w)=>Y.renderbufferStorage(e,k,m,w),glRenderbufferStorageMultisample:(e,k,m,w,B)=>Y.renderbufferStorageMultisample(e,k,m,w,B),glSamplerParameterf:(e,k,m)=>{Y.samplerParameterf(Ie[e],k,m)},glSamplerParameteri:(e,k,m)=>{Y.samplerParameteri(Ie[e],k,m)},glScissor:(e,k,m,w)=>Y.scissor(e,k,m,w),glShaderSource:(e,
k,m,w)=>{for(var B="",E=0;E<k;++E)B+=zc(Kb[m+4*E>>2],w?Kb[w+4*E>>2]:void 0);Y.shaderSource(Ge[e],B)},glStencilFunc:(e,k,m)=>Y.stencilFunc(e,k,m),glStencilFuncSeparate:(e,k,m,w)=>Y.stencilFuncSeparate(e,k,m,w),glStencilMask:e=>Y.stencilMask(e),glStencilMaskSeparate:(e,k)=>Y.stencilMaskSeparate(e,k),glStencilOp:(e,k,m)=>Y.stencilOp(e,k,m),glStencilOpSeparate:(e,k,m,w)=>Y.stencilOpSeparate(e,k,m,w),glTexImage2D:(e,k,m,w,B,E,I,F,L)=>{if(Y.Y)Y.texImage2D(e,k,m,w,B,E,I,F,L);else if(L){var P=ff(F);L>>>=
31-Math.clz32(P.BYTES_PER_ELEMENT);Y.texImage2D(e,k,m,w,B,E,I,F,P,L)}else P=L?gf(F,I,w,B,L):null,Y.texImage2D(e,k,m,w,B,E,I,F,P)},glTexParameteri:(e,k,m)=>Y.texParameteri(e,k,m),glTexStorage2D:(e,k,m,w,B)=>Y.texStorage2D(e,k,m,w,B),glTexStorage3D:(e,k,m,w,B,E)=>Y.texStorage3D(e,k,m,w,B,E),glTexSubImage2D:(e,k,m,w,B,E,I,F,L)=>{if(Y.Y)Y.texSubImage2D(e,k,m,w,B,E,I,F,L);else if(L){var P=ff(F);Y.texSubImage2D(e,k,m,w,B,E,I,F,P,L>>>31-Math.clz32(P.BYTES_PER_ELEMENT))}else L=L?gf(F,I,B,E,L):null,Y.texSubImage2D(e,
k,m,w,B,E,I,F,L)},glTexSubImage3D:(e,k,m,w,B,E,I,F,L,P,S)=>{if(Y.Y)Y.texSubImage3D(e,k,m,w,B,E,I,F,L,P,S);else if(S){var U=ff(P);Y.texSubImage3D(e,k,m,w,B,E,I,F,L,P,U,S>>>31-Math.clz32(U.BYTES_PER_ELEMENT))}else Y.texSubImage3D(e,k,m,w,B,E,I,F,L,P,null)},glUniform1i:(e,k)=>{Y.uniform1i(ef(e),k)},glUniformBlockBinding:(e,k,m)=>{e=Ce[e];Y.uniformBlockBinding(e,k,m)},glUseProgram:e=>{e=Ce[e];Y.useProgram(e);Y.tc=e},glVertexAttribDivisor:(e,k)=>{Y.vertexAttribDivisor(e,k)},glVertexAttribIPointer:(e,k,
m,w,B)=>{Y.vertexAttribIPointer(e,k,m,w,B)},glVertexAttribPointer:(e,k,m,w,B,E)=>{Y.vertexAttribPointer(e,k,m,!!w,B,E)},glViewport:(e,k,m,w)=>Y.viewport(e,k,m,w),invoke_vii:Bf,isWindowsBrowser:function(){return-1<navigator.platform.indexOf("Win")},provokingVertexWEBGL:function(e,k){(e=jb[e].F.Gb)&&e.provokingVertexWEBGL(k)},riveWebAttachRunner:function(e){const k=H.riveScripting;if(!k)return 0;const m=(w,B)=>{w=bf(w);B(w);Ua(w)};k.hc({exports:H,Kc:w=>{w=Kb[(vf()>>2)+w];return 0===w?void 0:Td.get(w)},
Z:()=>$a,wb:()=>Yb,ta:wc,Oa:jf,sa:uc,cb:Qa,fa:Ua,wa:w=>w?Za($a,w):"",Xb:(w,B,E)=>Ra(w,B,E),memory:()=>Xa,ad:(w,B,E)=>m(E,I=>H._rive_web_processor_event(w,B,I)),ab:(w,B)=>m(B,E=>tf(w,E)),Pc:(w,B)=>m(B,E=>sf(w,E)),Qc:w=>{w=uf(w);return 0===w?null:w?Za($a,w):""},Wc:e});return 1},riveWebAudioRefusal:function(){const e=H.riveScripting.audioRefusal();return null===e?0:bf(e)},riveWebCall:function(e,k,m,w,B,E,I){return H.riveScripting.call(e,k,m,w,B,E,I)},riveWebHasExport:function(e,k){return H.riveScripting.Ic(e,
k)},riveWebJobRun:function(e,k,m,w,B,E,I,F,L,P){e=H.riveScripting.runJob(e,k,()=>$a.slice(m,m+w),B,$a.slice(E,E+I),()=>Atomics.load(N,F>>2),L);if(!e.ok)return bf(e.error);P=rf(P,e.output.length);$a.set(e.output,P);return 0},riveWebMemoryPages:function(e){return H.riveScripting.Xc(e)},riveWebPreparing:function(e){return H.riveScripting.ba(e)},riveWebRaise:function(e,k){H.riveScripting.cd(e,k)},riveWebReadMemory:function(e,k,m,w){return H.riveScripting.read(e,k>>>0,m,w>>>0)},riveWebRegister:function(e,
k,m){H.riveScripting.register(e,$a.subarray(k,k+m))},riveWebRelease:function(e){H.riveScripting?.release(e)},riveWebStart:function(e){e=H.riveScripting.start(e);return null===e?0:bf(e)},riveWebStringLength:function(e,k){return H.riveScripting.Hl(e,k>>>0)},riveWebTimeOrigin:function(){return performance.timeOrigin},riveWebWorkerCollect:function(e){e=H.riveScripting.workerCollect(e);return null===e?0:bf(e)},riveWebWorkerEnd:function(e){H.riveScripting.workerEnd(e)},riveWebWorkerStart:function(e,k,m,
w,B,E,I,F,L,P){let S=!1;k=H.riveScripting.workerStart(k,m,()=>$a.slice(w,w+B),E,$a.slice(I,I+F),{wait:(U,T,na)=>wf(e,U,T,na),finished:(U,T)=>{if(!S){S=!0;if(U){const na=rf(L,T.length);$a.set(T,na)}xf(e,U)}},Gl:()=>yf(e)});if(!k.ok)return bf(k.error);Kb[P>>2]=k.id;return 0},riveWebWorkerWake:function(e,k,m){e=H.riveScripting.workerWake(e,k,m);return null===e?0:bf(e)},riveWebWriteMemory:function(e,k,m,w){return H.riveScripting.write(e,k>>>0,m,w>>>0)},rive_script_cloud_forget_device:function(e,k){var m=
H.scriptCloud;m&&"undefined"!==typeof document&&m.forgetDevice(e?Za($a,e):"",k?Za($a,k):"")},rive_script_cloud_home:function(e,k,m){var w=H.scriptCloud;w&&w.homeChanged(e?Za($a,e):"",k?Za($a,k):"",m?Za($a,m):"")},rive_script_cloud_sign:function(e,k,m,w){var B=H.scriptCloud;if(!B)return 0;B.sign(e,k?Za($a,k):"",m?Za($a,m):"",w?Za($a,w):"");return 1},rive_script_cloud_sign_in:function(e,k,m,w,B){var E=H.scriptCloud;if(!E||"undefined"===typeof document)return 0;E.signIn(e,k?Za($a,k):"",m?Za($a,m):"",
w?Za($a,w):"",B?Za($a,B):"");return 1},rive_script_fetch_abort:function(e){var k=H.scriptFetch;k&&k.abort(e)},rive_script_fetch_resume:function(e){var k=H.scriptFetch;k&&k.resume(e)},rive_script_fetch_start:function(e,k,m,w,B,E,I,F,L,P){var S=H.scriptFetch;if(!S||"function"!==typeof fetch)return 0;var U=new Uint32Array(Xa.buffer,w,2*B);w=[];for(var T=0;T<B;T++)w.push([zc(U[2*T]),zc(U[2*T+1])]);B=0===I?null:(new Uint8Array(Xa.buffer,E,I)).slice().buffer;S.start(e,k?Za($a,k):"",m?Za($a,m):"",w,B,F,
L>>>0,0!==P);return 1},rive_script_socket_buffered:function(e){return H.scriptSocket.buffered(e)>>>0},rive_script_socket_close:function(e,k){H.scriptSocket.close(e,k)},rive_script_socket_open:function(e,k,m){var w=H.scriptSocket;return w&&w.open(e,k?Za($a,k):"",m)?1:0},rive_script_socket_send:function(e,k,m){H.scriptSocket.send(e,(new Uint8Array(Xa.buffer,k,m)).slice())},upload_image:function(e,k){var m=H.images;m&&(k=m.get(k))&&(e=jb[e].F,e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,
0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,k),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1))},wasm_start_image_decode:function(e,k,m){k=new Uint8Array(Xa.buffer,k,m);var w=new Uint8Array(m);w.set(k);Promise.resolve().then(function(){return createImageBitmap(new Blob([w]))}).then(function(B){var E=(new OffscreenCanvas(B.width,B.height)).getContext("2d");E.drawImage(B,0,0);E=E.getImageData(0,0,B.width,B.height);var I=E.data.length,F=of(I);F?((new Uint8Array(Xa.buffer,F,I)).set(E.data),pf(e,B.width,B.height,
F,I)):qf(e)}).catch(function(){qf(e)})}};function Bf(e,k,m){var w=vc();try{Td.get(e)(k,m)}catch(B){tc(w);if(B!==B+0)throw B;zf(1,0)}}var Df;
Df=await (async function(){function e(m){m=Df=m.exports;Ua=m.free;Qa=m.malloc;H._setWebImage=m.setWebImage;H._riveWebImageUndecodable=m.riveWebImageUndecodable;H._riveScriptFetchRespond=m.riveScriptFetchRespond;H._riveScriptFetchReceive=m.riveScriptFetchReceive;H._riveScriptFetchFinish=m.riveScriptFetchFinish;H._riveScriptFetchFail=m.riveScriptFetchFail;H._riveScriptFetchSetLimits=m.riveScriptFetchSetLimits;H._riveScriptCloudSignInFailed=m.riveScriptCloudSignInFailed;H._riveScriptCloudSet=
m.riveScriptCloudSet;H._riveScriptCloudAdd=m.riveScriptCloudAdd;H._riveScriptCloudRefusal=m.riveScriptCloudRefusal;H._riveScriptCloudSigned=m.riveScriptCloudSigned;H._riveScriptFetchSetGeneral=m.riveScriptFetchSetGeneral;H._riveScriptFetchSetEnabled=m.riveScriptFetchSetEnabled;H._riveScriptSocketOpened=m.riveScriptSocketOpened;H._riveScriptSocketMessage=m.riveScriptSocketMessage;H._riveScriptSocketClosed=m.riveScriptSocketClosed;$c=m.__getTypeName;of=H._wasm_image_decode_alloc=m.wasm_image_decode_alloc;
pf=H._wasm_image_decode_complete=m.wasm_image_decode_complete;qf=H._wasm_image_decode_error=m.wasm_image_decode_error;H._rive_web_vm_module_export=m.rive_web_vm_module_export;H._rive_web_vm_frame_boundary=m.rive_web_vm_frame_boundary;rf=H._rive_web_job_output=m.rive_web_job_output;sf=H._rive_web_lane_fail=m.rive_web_lane_fail;tf=H._rive_web_lane_log=m.rive_web_lane_log;uf=H._rive_web_lane_fuel=m.rive_web_lane_fuel;H._rive_web_vm_booting=m.rive_web_vm_booting;H._rive_web_vm_start_fuel=m.rive_web_vm_start_fuel;
H._rive_web_vm_start_refusal=m.rive_web_vm_start_refusal;vf=H._rive_web_calls=m.rive_web_calls;wf=H._rive_web_worker_wait=m.rive_web_worker_wait;xf=H._rive_web_worker_finished=m.rive_web_worker_finished;yf=H._rive_web_worker_stopping=m.rive_web_worker_stopping;kf=H._ma_device__on_notification_unlocked=m.ma_device__on_notification_unlocked;H._ma_malloc_emscripten=m.ma_malloc_emscripten;H._ma_free_emscripten=m.ma_free_emscripten;lf=H._ma_device_process_pcm_frames_capture__webaudio=m.ma_device_process_pcm_frames_capture__webaudio;
mf=H._ma_device_process_pcm_frames_playback__webaudio=m.ma_device_process_pcm_frames_playback__webaudio;zf=m.setThrew;Af=m._emscripten_tempret_set;tc=m._emscripten_stack_restore;hf=m._emscripten_stack_alloc;vc=m.emscripten_stack_get_current;Sd.vij=m.dynCall_vij;Sd.iij=m.dynCall_iij;Sd.ji=m.dynCall_ji;Sd.iijii=m.dynCall_iijii;Sd.iiiji=m.dynCall_iiiji;Sd.iiji=m.dynCall_iiji;Sd.jii=m.dynCall_jii;Sd.vijj=m.dynCall_vijj;Sd.jiji=m.dynCall_jiji;Xa=m.memory;Td=m.__indirect_function_table;$b();return Df}var k=
{env:Cf,wasi_snapshot_preview1:Cf};if(H.instantiateWasm)return new Promise(m=>{H.instantiateWasm(k,(w,B)=>{m(e(w,B))})});bc??=H.locateFile?H.locateFile("webgl2_advanced.wasm",ob):ob+"webgl2_advanced.wasm";return e((await ec(k)).instance)}());
(function(){function e(){H.calledRun=!0;if(!wb){Zb=!0;Df.__wasm_call_ctors();Fb?.(H);H.onRuntimeInitialized?.();if(H.postRun)for("function"==typeof H.postRun&&(H.postRun=[H.postRun]);H.postRun.length;){var k=H.postRun.shift();ic.push(k)}hc(ic)}}if(H.preRun)for("function"==typeof H.preRun&&(H.preRun=[H.preRun]);H.preRun.length;)sc();hc(jc);H.setStatus?(H.setStatus("Running..."),setTimeout(()=>{setTimeout(()=>H.setStatus(""),1);e()},1)):e()})();Zb?moduleRtn=H:moduleRtn=new Promise((e,k)=>{Fb=e;Gb=k});
;return moduleRtn}})();
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Rive);


/***/ }),
/* 5 */
/***/ (() => {

/* (ignored) */

/***/ }),
/* 6 */
/***/ ((module) => {

"use strict";
module.exports = /*#__PURE__*/JSON.parse('{"name":"@rive-app/webgl2","version":"2.60.0","description":"Rive web runtime with the WebGL2 renderer. Rive is an agent-native 2D and 3D engine for games, apps, and interactive UI.","main":"rive.js","homepage":"https://rive.app","repository":{"type":"git","url":"https://github.com/rive-app/rive-wasm/tree/master/js"},"keywords":["rive","animation","interactive","ui","game-engine","graphics"],"author":"Rive","contributors":["Luigi Rosso <luigi@rive.app> (https://rive.app)","Maxwell Talbot <max@rive.app> (https://rive.app)","Arthur Vivian <arthur@rive.app> (https://rive.app)","Umberto Sonnino <umberto@rive.app> (https://rive.app)","Matthew Sullivan <matt.j.sullivan@gmail.com> (mailto:matt.j.sullivan@gmail.com)","Chris Dalton <chris@rive.app> (https://rive.app)"],"license":"MIT","files":["rive.js","rive.wasm","rive_fallback.wasm","rive.js.map","rive.d.ts","rive_advanced.mjs.d.ts","runtimeLoader.d.ts","utils","semantics"],"typings":"rive.d.ts","dependencies":{},"browser":{"fs":false,"path":false}}');

/***/ }),
/* 7 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AccessibilityOverlay: () => (/* reexport safe */ _accessibilityOverlay__WEBPACK_IMPORTED_MODULE_1__.AccessibilityOverlay),
/* harmony export */   CHECK_STATE_MASK: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.CHECK_STATE_MASK),
/* harmony export */   CHECK_STATE_OFFSET: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.CHECK_STATE_OFFSET),
/* harmony export */   SemanticActionType: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.SemanticActionType),
/* harmony export */   SemanticCheckState: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.SemanticCheckState),
/* harmony export */   SemanticMode: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.SemanticMode),
/* harmony export */   SemanticRole: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole),
/* harmony export */   SemanticState: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState),
/* harmony export */   SemanticTrait: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait),
/* harmony export */   SemanticTreeModel: () => (/* reexport safe */ _semanticTreeModel__WEBPACK_IMPORTED_MODULE_0__.SemanticTreeModel),
/* harmony export */   checkStateOf: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.checkStateOf),
/* harmony export */   hasState: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.hasState),
/* harmony export */   hasTrait: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.hasTrait),
/* harmony export */   roleName: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.roleName),
/* harmony export */   stateNames: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.stateNames),
/* harmony export */   traitNames: () => (/* reexport safe */ _types__WEBPACK_IMPORTED_MODULE_2__.traitNames)
/* harmony export */ });
/* harmony import */ var _semanticTreeModel__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8);
/* harmony import */ var _accessibilityOverlay__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(10);
/* harmony import */ var _types__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(9);





/***/ }),
/* 8 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SemanticTreeModel: () => (/* binding */ SemanticTreeModel)
/* harmony export */ });
/* harmony import */ var _types__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9);
var __spreadArray = (undefined && undefined.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};

/**
 * Maintains an in-memory semantic tree built from incremental
 * {@link SemanticsDiff} updates received each frame from the WASM runtime.
 *
 * Processing order within {@link applyDiff} follows the contract defined in
 * `semantic_snapshot.hpp`: removed → added → moved → childrenUpdated →
 * updatedSemantic → updatedGeometry.
 */
var SemanticTreeModel = /** @class */ (function () {
    function SemanticTreeModel() {
        this._nodesById = new Map();
        this._roots = [];
        this._semanticVersion = 0;
        this._geometryVersion = 0;
        this._geometryChangedIds = new Set();
        this._semanticChangedIds = new Set();
        this._debug = false;
    }
    Object.defineProperty(SemanticTreeModel.prototype, "nodeCount", {
        get: function () {
            return this._nodesById.size;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SemanticTreeModel.prototype, "semanticVersion", {
        /** Bumped when semantic content or tree structure changes. */
        get: function () {
            return this._semanticVersion;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SemanticTreeModel.prototype, "geometryVersion", {
        /** Bumped when node bounds change without a semantic/structural change. */
        get: function () {
            return this._geometryVersion;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SemanticTreeModel.prototype, "geometryChangedIds", {
        /** Node IDs whose bounds changed in the most recent {@link applyDiff}. */
        get: function () {
            return this._geometryChangedIds;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SemanticTreeModel.prototype, "semanticChangedIds", {
        /**
         * Node IDs whose semantic fields (role/label/value/hint/flags/headingLevel)
         * changed in the most recent {@link applyDiff}. Structural changes (moves,
         * child reorders, removals) bump {@link semanticVersion} but don't mark
         * nodes here — element attributes don't depend on tree position.
         */
        get: function () {
            return this._semanticChangedIds;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SemanticTreeModel.prototype, "roots", {
        /** Root node IDs in sibling order. */
        get: function () {
            return this._roots;
        },
        enumerable: false,
        configurable: true
    });
    /** Look up a node by its ID, or undefined if not in the tree. */
    SemanticTreeModel.prototype.nodeById = function (id) {
        return this._nodesById.get(id);
    };
    /** The node with SemanticState.Focused, or undefined. */
    SemanticTreeModel.prototype.focusedNode = function () {
        // Manual iteration: runs every frame and must stop at the first hit (the
        // TS target forbids for-of over Map iterators).
        var it = this._nodesById.values();
        for (var r = it.next(); !r.done; r = it.next()) {
            if ((0,_types__WEBPACK_IMPORTED_MODULE_0__.hasState)(r.value.stateFlags, _types__WEBPACK_IMPORTED_MODULE_0__.SemanticState.Focused))
                return r.value;
        }
        return;
    };
    /** Current index of a node among its siblings (or roots), or -1 if absent. */
    SemanticTreeModel.prototype.siblingIndexOf = function (id) {
        var node = this._nodesById.get(id);
        if (!node)
            return -1;
        if (node.parentId < 0)
            return this._roots.indexOf(id);
        var parent = this._nodesById.get(node.parentId);
        return parent ? parent.children.indexOf(id) : -1;
    };
    /** Detach a node from its current parent (or from roots). */
    SemanticTreeModel.prototype.detach = function (id) {
        var node = this._nodesById.get(id);
        if (!node)
            return;
        if (node.parentId < 0) {
            var idx = this._roots.indexOf(id);
            if (idx !== -1)
                this._roots.splice(idx, 1);
        }
        else {
            var parent_1 = this._nodesById.get(node.parentId);
            if (parent_1) {
                var idx = parent_1.children.indexOf(id);
                if (idx !== -1)
                    parent_1.children.splice(idx, 1);
            }
        }
    };
    /** Attach a node under a parent at a given sibling index (or as root). */
    SemanticTreeModel.prototype.attach = function (id, parentId, siblingIndex) {
        var node = this._nodesById.get(id);
        if (!node)
            return;
        if (parentId < 0) {
            node.parentId = -1;
            var idx = clamp(siblingIndex, 0, this._roots.length);
            this._roots.splice(idx, 0, id);
        }
        else {
            var parent_2 = this._nodesById.get(parentId);
            if (!parent_2) {
                node.parentId = -1;
                this._roots.push(id);
            }
            else {
                node.parentId = parentId;
                var idx = clamp(siblingIndex, 0, parent_2.children.length);
                parent_2.children.splice(idx, 0, id);
            }
        }
    };
    /** Recursively remove a node and all descendants. */
    SemanticTreeModel.prototype.removeSubtree = function (id) {
        var node = this._nodesById.get(id);
        if (!node)
            return;
        // Copy children array — we're mutating during traversal
        var kids = __spreadArray([], node.children, true);
        for (var _i = 0, kids_1 = kids; _i < kids_1.length; _i++) {
            var child = kids_1[_i];
            this.removeSubtree(child);
        }
        this.detach(id);
        this._nodesById.delete(id);
    };
    /**
     * Apply an incremental diff to the tree. Bumps version counters and notifies
     * listeners only when the tree actually changed.
     *
     * No-op diffs (field values identical to current model) do not bump
     * versions — the native side guards against emitting these, but applyDiff
     * defends its subscribers regardless.
     */
    SemanticTreeModel.prototype.applyDiff = function (diff) {
        var _a, _b;
        var _this = this;
        this._geometryChangedIds.clear();
        this._semanticChangedIds.clear();
        var semanticChanged = false;
        var geometryChanged = false;
        var markSemantic = function () {
            semanticChanged = true;
        };
        var markSemanticNode = function (id) {
            semanticChanged = true;
            _this._semanticChangedIds.add(id);
        };
        var markGeometry = function (id) {
            geometryChanged = true;
            _this._geometryChangedIds.add(id);
        };
        // 1. removed
        for (var _i = 0, _c = diff.removed; _i < _c.length; _i++) {
            var id = _c[_i];
            if (this._nodesById.has(id)) {
                this.removeSubtree(id);
                markSemantic();
            }
        }
        // 2. added
        for (var _d = 0, _e = diff.added; _d < _e.length; _d++) {
            var n = _e[_d];
            var existing = this._nodesById.get(n.id);
            if (existing) {
                if (semanticFieldsDiffer(existing, n)) {
                    applySemantic(existing, n);
                    markSemanticNode(n.id);
                }
                if (geometryFieldsDiffer(existing, n)) {
                    applyGeometry(existing, n);
                    markGeometry(n.id);
                }
            }
            else {
                this._nodesById.set(n.id, nodeFromDiff(n));
                markSemanticNode(n.id);
                markGeometry(n.id);
            }
            this.detach(n.id);
            this.attach(n.id, n.parentId, n.siblingIndex);
        }
        // 3. moved
        // The runtime emits a node as "moved" when its parentId OR siblingIndex
        // changes, so a reorder-only move (same parent, new index) is still a
        // structural/semantic change. Compare the actual position before and after
        // re-attaching so that geometry-only or no-op moves don't bump the semantic
        // version (which would defeat the semantic/geometry version split).
        for (var _f = 0, _g = diff.moved; _f < _g.length; _f++) {
            var n = _g[_f];
            var existing = this._nodesById.get(n.id);
            if (!existing)
                continue;
            var parentChanged = existing.parentId !== n.parentId;
            var oldIndex = this.siblingIndexOf(n.id);
            var geomChanged = geometryFieldsDiffer(existing, n);
            if (geomChanged) {
                applyGeometry(existing, n);
                markGeometry(n.id);
            }
            this.detach(n.id);
            this.attach(n.id, n.parentId, n.siblingIndex);
            if (parentChanged || this.siblingIndexOf(n.id) !== oldIndex) {
                markSemantic();
            }
        }
        // 4. childrenUpdated
        for (var _h = 0, _j = diff.childrenUpdated; _h < _j.length; _h++) {
            var update = _j[_h];
            if (update.parentId < 0) {
                var next = update.childIds.filter(function (id) { return _this._nodesById.has(id); });
                if (!arraysEqual(this._roots, next)) {
                    this._roots.length = 0;
                    (_a = this._roots).push.apply(_a, next);
                    for (var _k = 0, _l = this._roots; _k < _l.length; _k++) {
                        var id = _l[_k];
                        var node = this._nodesById.get(id);
                        if (node)
                            node.parentId = -1;
                    }
                    markSemantic();
                }
            }
            else {
                var parent_3 = this._nodesById.get(update.parentId);
                if (!parent_3)
                    continue;
                var next = update.childIds.filter(function (id) { return _this._nodesById.has(id); });
                if (!arraysEqual(parent_3.children, next)) {
                    parent_3.children.length = 0;
                    (_b = parent_3.children).push.apply(_b, next);
                    for (var _m = 0, _o = parent_3.children; _m < _o.length; _m++) {
                        var id = _o[_m];
                        var node = this._nodesById.get(id);
                        if (node)
                            node.parentId = update.parentId;
                    }
                    markSemantic();
                }
            }
        }
        // 5. updatedSemantic — semantic fields updated
        for (var _p = 0, _q = diff.updatedSemantic; _p < _q.length; _p++) {
            var n = _q[_p];
            var existing = this._nodesById.get(n.id);
            if (!existing)
                continue;
            if (!semanticFieldsDiffer(existing, n))
                continue;
            applySemantic(existing, n);
            markSemanticNode(n.id);
        }
        // 6. updatedGeometry — bounds of a semantic node updated
        for (var _r = 0, _s = diff.updatedGeometry; _r < _s.length; _r++) {
            var n = _s[_r];
            var existing = this._nodesById.get(n.id);
            if (!existing)
                continue;
            if (!geometryFieldsDiffer(existing, n))
                continue;
            applyGeometry(existing, n);
            markGeometry(n.id);
        }
        if (!semanticChanged && !geometryChanged)
            return;
        if (semanticChanged)
            this._semanticVersion++;
        if (geometryChanged)
            this._geometryVersion++;
        if (this._debug) {
            this.logDiff(diff, semanticChanged, geometryChanged);
        }
    };
    Object.defineProperty(SemanticTreeModel.prototype, "debug", {
        /** Enable/disable debug logging of diffs to the console. */
        set: function (enabled) {
            this._debug = enabled;
        },
        enumerable: false,
        configurable: true
    });
    SemanticTreeModel.prototype.logDiff = function (diff, semanticChanged, geometryChanged) {
        var lines = [
            "[rive:semantics] semantic v".concat(this._semanticVersion) +
                (geometryChanged ? " geometry v".concat(this._geometryVersion) : "") +
                (semanticChanged ? "" : " (geometry-only)"),
        ];
        for (var _i = 0, _a = diff.removed; _i < _a.length; _i++) {
            var id = _a[_i];
            lines.push("  - removed #".concat(id));
        }
        for (var _b = 0, _c = diff.added; _b < _c.length; _b++) {
            var n = _c[_b];
            lines.push("  + added #".concat(n.id, " ").concat((0,_types__WEBPACK_IMPORTED_MODULE_0__.roleName)(n.role)) +
                (n.label ? " \"".concat(n.label, "\"") : "") +
                " bounds:(".concat(n.minX.toFixed(1), ",").concat(n.minY.toFixed(1), ")-(").concat(n.maxX.toFixed(1), ",").concat(n.maxY.toFixed(1), ")") +
                " states=[".concat((0,_types__WEBPACK_IMPORTED_MODULE_0__.stateNames)(n.stateFlags), "]") +
                " traits=[".concat((0,_types__WEBPACK_IMPORTED_MODULE_0__.traitNames)(n.traitFlags), "]"));
        }
        for (var _d = 0, _e = diff.moved; _d < _e.length; _d++) {
            var n = _e[_d];
            lines.push("  ~ moved #".concat(n.id, " \u2192 parent=").concat(n.parentId, " idx=").concat(n.siblingIndex) +
                " bounds:(".concat(n.minX.toFixed(1), ",").concat(n.minY.toFixed(1), ")-(").concat(n.maxX.toFixed(1), ",").concat(n.maxY.toFixed(1), ")"));
        }
        for (var _f = 0, _g = diff.childrenUpdated; _f < _g.length; _f++) {
            var u = _g[_f];
            lines.push("  \u2195 children of ".concat(u.parentId < 0 ? "root" : "#" + u.parentId, ": [").concat(u.childIds.join(", "), "]"));
        }
        for (var _h = 0, _j = diff.updatedSemantic; _h < _j.length; _h++) {
            var n = _j[_h];
            lines.push("  \u270E semantic #".concat(n.id, " ").concat((0,_types__WEBPACK_IMPORTED_MODULE_0__.roleName)(n.role)) +
                (n.label ? " \"".concat(n.label, "\"") : "") +
                " states=[".concat((0,_types__WEBPACK_IMPORTED_MODULE_0__.stateNames)(n.stateFlags), "]") +
                " traits=[".concat((0,_types__WEBPACK_IMPORTED_MODULE_0__.traitNames)(n.traitFlags), "]"));
        }
        for (var _k = 0, _l = diff.updatedGeometry; _k < _l.length; _k++) {
            var n = _l[_k];
            lines.push("  \u229E geometry #".concat(n.id, " (").concat(n.minX.toFixed(1), ",").concat(n.minY.toFixed(1), ")-(").concat(n.maxX.toFixed(1), ",").concat(n.maxY.toFixed(1), ")"));
        }
        console.log(lines.join("\n"));
    };
    /**
     * Returns every node in depth-first order, paired with its depth level.
     * Useful for debug logging / rendering a flat list.
     */
    SemanticTreeModel.prototype.flattened = function () {
        var _this = this;
        var out = [];
        var walk = function (id, depth) {
            var node = _this._nodesById.get(id);
            if (!node)
                return;
            out.push({ depth: depth, node: node });
            for (var _i = 0, _a = node.children; _i < _a.length; _i++) {
                var child = _a[_i];
                walk(child, depth + 1);
            }
        };
        for (var _i = 0, _a = this._roots; _i < _a.length; _i++) {
            var root = _a[_i];
            walk(root, 0);
        }
        return out;
    };
    return SemanticTreeModel;
}());

function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
}
function arraysEqual(a, b) {
    if (a.length !== b.length)
        return false;
    for (var i = 0; i < a.length; i++) {
        if (a[i] !== b[i])
            return false;
    }
    return true;
}
function nodeFromDiff(n) {
    return {
        id: n.id,
        parentId: -1,
        role: n.role,
        label: n.label,
        value: n.value,
        hint: n.hint,
        stateFlags: n.stateFlags,
        traitFlags: n.traitFlags,
        headingLevel: n.headingLevel,
        minX: n.minX,
        minY: n.minY,
        maxX: n.maxX,
        maxY: n.maxY,
        children: [],
    };
}
/** Compare role/label/value/hint/stateFlags/traitFlags/headingLevel. */
function semanticFieldsDiffer(a, b) {
    return (a.role !== b.role ||
        a.label !== b.label ||
        a.value !== b.value ||
        a.hint !== b.hint ||
        a.stateFlags !== b.stateFlags ||
        a.traitFlags !== b.traitFlags ||
        a.headingLevel !== b.headingLevel);
}
/** Compare only bounds (minX/minY/maxX/maxY). */
function geometryFieldsDiffer(a, b) {
    return (a.minX !== b.minX ||
        a.minY !== b.minY ||
        a.maxX !== b.maxX ||
        a.maxY !== b.maxY);
}
function applySemantic(target, src) {
    target.role = src.role;
    target.label = src.label;
    target.value = src.value;
    target.hint = src.hint;
    target.stateFlags = src.stateFlags;
    target.traitFlags = src.traitFlags;
    target.headingLevel = src.headingLevel;
}
function applyGeometry(target, src) {
    target.minX = src.minX;
    target.minY = src.minY;
    target.maxX = src.maxX;
    target.maxY = src.maxY;
}


/***/ }),
/* 9 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CHECK_STATE_MASK: () => (/* binding */ CHECK_STATE_MASK),
/* harmony export */   CHECK_STATE_OFFSET: () => (/* binding */ CHECK_STATE_OFFSET),
/* harmony export */   SemanticActionType: () => (/* binding */ SemanticActionType),
/* harmony export */   SemanticCheckState: () => (/* binding */ SemanticCheckState),
/* harmony export */   SemanticMode: () => (/* binding */ SemanticMode),
/* harmony export */   SemanticRole: () => (/* binding */ SemanticRole),
/* harmony export */   SemanticState: () => (/* binding */ SemanticState),
/* harmony export */   SemanticTrait: () => (/* binding */ SemanticTrait),
/* harmony export */   checkStateOf: () => (/* binding */ checkStateOf),
/* harmony export */   hasState: () => (/* binding */ hasState),
/* harmony export */   hasTrait: () => (/* binding */ hasTrait),
/* harmony export */   roleName: () => (/* binding */ roleName),
/* harmony export */   stateNames: () => (/* binding */ stateNames),
/* harmony export */   traitNames: () => (/* binding */ traitNames)
/* harmony export */ });
// ---------------------------------------------------------------------------
// SemanticRole — mirrors rive::SemanticRole
// ---------------------------------------------------------------------------
var SemanticRole = {
    none: 0,
    button: 1,
    link: 2,
    checkbox: 3,
    switchControl: 4,
    slider: 5,
    textField: 6,
    text: 7,
    image: 8,
    group: 9,
    list: 10,
    listItem: 11,
    tab: 12,
    tabList: 13,
    dialog: 14,
    alertDialog: 15,
    radioGroup: 16,
    radioButton: 17,
};
// ---------------------------------------------------------------------------
// SemanticState — mirrors rive::SemanticState bitmask
//
// Bits 0-7 are trait-gated (only meaningful when the corresponding
// SemanticTrait is set). Bits 8-13 are non-trait states.
//
// Check state is the exception: it is a two-bit *field* at bits 2-3 rather
// than a flag, because a checkbox is tri-state. It is not a member of this
// table — read it with checkStateOf().
// ---------------------------------------------------------------------------
var SemanticState = {
    None: 0,
    // Trait-gated
    Expanded: 1 << 0, // requires Expandable
    Selected: 1 << 1, // requires Selectable
    // Bits 2-3 are the check state field, not independent flags -- see SemanticCheckState.
    Toggled: 1 << 4, // requires Toggleable
    Required: 1 << 5, // requires Requirable
    Disabled: 1 << 6, // requires Enablable
    Focused: 1 << 7, // requires Focusable
    // Non-trait
    Hidden: 1 << 8,
    LiveRegion: 1 << 9,
    ReadOnly: 1 << 10,
    Modal: 1 << 11,
    Obscured: 1 << 12,
    Multiline: 1 << 13,
};
function hasState(flags, state) {
    return (flags & state) !== 0;
}
// SemanticCheckState — mirrors rive::SemanticCheckState
//
// The tri-state of a checkable node. Occupies two bits of stateFlags at
// CHECK_STATE_OFFSET, so it is read as a value rather than tested as a flag.
// Only meaningful when the Checkable trait is set.
var SemanticCheckState = {
    Unchecked: 0,
    Checked: 1,
    Mixed: 2,
};
/** Bit offset of the check field within stateFlags. */
var CHECK_STATE_OFFSET = 2;
/** Mask of the check field within stateFlags. */
var CHECK_STATE_MASK = 3 << CHECK_STATE_OFFSET;
/**
 * Decodes the check field out of `flags`. The field is two bits. Returns 0, 1, or 2
 * per the mapping in SemanticCheckState.
 */
function checkStateOf(flags) {
    var value = (flags & CHECK_STATE_MASK) >> CHECK_STATE_OFFSET;
    return value >= SemanticCheckState.Mixed
        ? SemanticCheckState.Mixed
        : value;
}
/**
 * Controls when the instance builds semantic trees and accessibility overlays.
 *
 * - `disabled`: no semantics work.
 * - `enabled`: semantics and overlay are active immediately after load.
 */
var SemanticMode = {
    Disabled: "disabled",
    Enabled: "enabled",
};
// ---------------------------------------------------------------------------
// SemanticTrait — mirrors rive::SemanticTrait bitmask
//
// Traits declare what *capabilities* a node has. A state flag is only
// meaningful when its corresponding trait is set.
// ---------------------------------------------------------------------------
var SemanticTrait = {
    None: 0,
    Expandable: 1 << 0,
    Selectable: 1 << 1,
    Checkable: 1 << 2,
    Toggleable: 1 << 3,
    Requirable: 1 << 4,
    Enablable: 1 << 5,
    Focusable: 1 << 6,
};
function hasTrait(flags, trait) {
    return (flags & trait) !== 0;
}
// ---------------------------------------------------------------------------
// SemanticActionType — mirrors rive::SemanticActionType
// ---------------------------------------------------------------------------
var SemanticActionType = {
    tap: 0,
    increase: 1,
    decrease: 2,
};
// ---------------------------------------------------------------------------
// Helpers — readable names for bitmask flags
// ---------------------------------------------------------------------------
var _roleNames = {};
for (var _i = 0, _a = Object.entries(SemanticRole); _i < _a.length; _i++) {
    var _b = _a[_i], name_1 = _b[0], val = _b[1];
    _roleNames[val] = name_1;
}
var _stateEntries = Object.entries(SemanticState).filter(function (_a) {
    var v = _a[1];
    return v !== 0;
});
var _traitEntries = Object.entries(SemanticTrait).filter(function (_a) {
    var v = _a[1];
    return v !== 0;
});
function roleName(role) {
    var _a;
    return (_a = _roleNames[role]) !== null && _a !== void 0 ? _a : "unknown(".concat(role, ")");
}
function stateNames(flags) {
    if (flags === 0)
        return "none";
    var active = [];
    for (var _i = 0, _stateEntries_1 = _stateEntries; _i < _stateEntries_1.length; _i++) {
        var _a = _stateEntries_1[_i], name_2 = _a[0], bit = _a[1];
        if (flags & bit)
            active.push(name_2);
    }
    switch (checkStateOf(flags)) {
        case SemanticCheckState.Checked:
            active.push("Checked");
            break;
        case SemanticCheckState.Mixed:
            active.push("Mixed");
            break;
    }
    return active.join(", ") || "none";
}
function traitNames(flags) {
    if (flags === 0)
        return "none";
    var active = [];
    for (var _i = 0, _traitEntries_1 = _traitEntries; _i < _traitEntries_1.length; _i++) {
        var _a = _traitEntries_1[_i], name_3 = _a[0], bit = _a[1];
        if (flags & bit)
            active.push(name_3);
    }
    return active.join(", ") || "none";
}


/***/ }),
/* 10 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AccessibilityOverlay: () => (/* binding */ AccessibilityOverlay)
/* harmony export */ });
/* harmony import */ var _claimedKeyEvents__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(11);
/* harmony import */ var _utils_canvasOffset__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(12);
/* harmony import */ var _types__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(9);



var warnedUnpositionedWrapper = false;
/**
 * Warns once per page when no positioned element sits at or inside the canvas's
 * nearest scroll container: the overlay then can't scroll with the canvas. Reads only.
 */
function warnIfWrapperUnpositioned(canvas) {
    if (warnedUnpositionedWrapper)
        return;
    // Null when detached (or display:none / fixed); nothing to judge yet.
    var offsetParent = canvas.offsetParent;
    if (!offsetParent)
        return;
    var scrolls = function (v) { return v === "auto" || v === "scroll" || v === "overlay"; };
    var scroller = null;
    var el = canvas.parentElement;
    // Bounds pathological nesting.
    var MAX_ANCESTOR_WALK = 32;
    for (var i = 0; el && el !== document.documentElement && i < MAX_ANCESTOR_WALK; i++, el = el.parentElement) {
        var style = getComputedStyle(el);
        if (scrolls(style.overflowX) || scrolls(style.overflowY)) {
            scroller = el;
            break;
        }
    }
    // Only the viewport scrolls: any offsetParent scrolls with the page.
    if (!scroller || scroller.contains(offsetParent))
        return;
    warnedUnpositionedWrapper = true;
    console.warn('[Rive] Semantics: give the element wrapping the <canvas> "position: relative" (or another positioned value) so the semantic overlay scrolls with the canvas. Without it, screen readers may scroll to stale positions when the canvas is inside a scrolling container.');
}
/**
 * Creates and manages an invisible DOM tree overlaying a Rive canvas. This is for
 * screen readers to discover and interact with the Rive content.
 *
 * Each semantic node in the {@link SemanticTreeModel} gets a corresponding
 * DOM element with appropriate ARIA role, states, and action handlers so
 * assistive technologies (i.e. screen readers) can discover
 * and interact with the Rive content.
 *
 * Each node receives a prefixed ID (`id=rive-{instanceId}-sem-{nodeId}`) to avoid host-page ID collisions.
 * The nodeID is Rive's semantic node ID from core runtime.
 * Each node is styled with `pointer-events: none`. Interactive nodes can receive
 * programmatic focus and keydown events without entering the browser Tab order.
 */
var AccessibilityOverlay = /** @class */ (function () {
    function AccessibilityOverlay(options) {
        var _this = this;
        var _a, _b;
        this.elements = new Map();
        /** Visually-hidden description spans keyed by node ID, referenced by aria-describedby. */
        this.descElements = new Map();
        this.lastSemanticVersion = -1;
        this.lastGeometryVersion = -1;
        /** Text elements whose fit-scale needs recomputing, batched per update (see flushTextGeometry). */
        this.pendingTextGeometry = [];
        /** Last measured box-size|text key per text element, to skip redundant re-measures. */
        this.textGeometryKeys = new WeakMap();
        /** Node data last passed to applyAttributes per element; see {@link setEditingHostNode}. */
        this.appliedNodes = new WeakMap();
        this.lastCanvasPositioning = {
            width: -1, height: -1, offsetTop: -1, offsetLeft: -1,
        };
        /**
         * Set when a ResizeObserver/window-resize signals the canvas geometry may have
         * changed, cleared once the transform is re-synced. Lets {@link needsUpdate}
         * report geometry changes without a per-frame `getBoundingClientRect()` reflow.
         * Starts true so the first update computes the transform.
         */
        this._geometryDirty = true;
        /** True while reconciling the DOM (reserved for future focus-sync guards). */
        this.isUpdating = false;
        /** Node whose element the editing host stands in for, or null. */
        this.editingHostNodeId = null;
        /** Semantic version last folded into the editing host's decoration. */
        this.editingHostSemanticVersion = -1;
        /**
         * Single child div of the overlay container that carries the artboard→CSS
         * transform. All semantic node elements are children of this div and express
         * their positions in raw artboard-space coordinates. The CSS transform on
         * this container maps artboard units to CSS pixels in one GPU pass — no
         * per-node matrix multiplication required.
         */
        this.transformContainer = null;
        this._artboardBounds = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
        this.repositionTimer = null;
        this.canvasResizeObserver = null;
        this.parentResizeObserver = null;
        /**
         * Detects canvas *position* drift. See {@link observePosition}.
         */
        this.positionObserver = null;
        this._onWindowResize = function () { return _this.scheduleReposition(); };
        this.instanceId = options.instanceId;
        this.fireAction = options.fireAction;
        this.requestFocus = options.requestFocus;
        this.clearFocus = options.clearFocus;
        this.canvas = options.canvas;
        this.semanticsOptions = options.semanticsOptions;
        this.allowFocusInterrupt = (_a = options.allowFocusInterrupt) !== null && _a !== void 0 ? _a : false;
        this.isEditingHostFocused = (_b = options.isEditingHostFocused) !== null && _b !== void 0 ? _b : (function () { return false; });
        this.container = this.createContainer(options.canvas);
        this.attachPositionObservers();
        warnIfWrapperUnpositioned(options.canvas);
    }
    /**
     * Hide the stood-in node's element (no duplicate textbox for AT); re-derive the previous
     * one's aria-hidden.
     */
    AccessibilityOverlay.prototype.setEditingHostNode = function (nodeId) {
        if (this.editingHostNodeId === nodeId)
            return;
        var previous = this.editingHostNodeId;
        this.editingHostNodeId = nodeId;
        if (previous !== null) {
            var previousEl = this.elements.get(previous);
            // Re-derive rather than un-hide: the node may have become Hidden mid-session.
            if (previousEl) {
                var previousNode = this.appliedNodes.get(previousEl);
                if (previousNode && this.isAriaHidden(previousNode)) {
                    setAttr(previousEl, "aria-hidden", "true");
                }
                else {
                    removeAttr(previousEl, "aria-hidden");
                }
            }
        }
        if (nodeId !== null) {
            var el = this.elements.get(nodeId);
            if (el)
                setAttr(el, "aria-hidden", "true");
        }
    };
    /**
     * Describe the focused text field on the host and hide its element; no-op unless
     * semantics changed.
     * @param force - apply even if semantics are unchanged (session start).
     */
    AccessibilityOverlay.prototype.syncEditingHost = function (tree, host, force) {
        var _a;
        if (!force && tree.semanticVersion === this.editingHostSemanticVersion)
            return;
        this.editingHostSemanticVersion = tree.semanticVersion;
        var node = tree.focusedNode();
        if (node === undefined || node.role !== _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.textField) {
            // Nothing to describe; drop the stale description rather than misname the host.
            if (this.editingHostNodeId !== null) {
                host.resetDecoration();
                this.setEditingHostNode(null);
            }
            return;
        }
        // Every key is passed on every call, nulls included, so nothing survives from
        // the previously described field.
        host.setSecure((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(node.stateFlags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Obscured));
        host.decorate({
            "aria-label": node.label || null,
            "aria-readonly": (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(node.stateFlags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.ReadOnly) ? "true" : null,
            "aria-multiline": (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(node.stateFlags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Multiline) ? "true" : null,
            // Trait-gated to match applyAttributes.
            "aria-required": (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(node.traitFlags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Requirable) &&
                (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(node.stateFlags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Required)
                ? "true"
                : null,
            // The hint span applyAttributes maintains (update() runs earlier in the frame).
            "aria-describedby": (node.hint && ((_a = this.descElements.get(node.id)) === null || _a === void 0 ? void 0 : _a.id)) || null,
        });
        this.setEditingHostNode(node.id);
    };
    /** True while the editing host stands in for a node's element. */
    AccessibilityOverlay.prototype.hasEditingHost = function () {
        return this.editingHostNodeId !== null;
    };
    /**
     * Undo the stand-in; if the host still has DOM focus, move it to the focused node's
     * element so AT announces it.
     */
    AccessibilityOverlay.prototype.releaseEditingHost = function (tree, host) {
        var _a;
        host === null || host === void 0 ? void 0 : host.resetDecoration();
        this.setEditingHostNode(null);
        this.editingHostSemanticVersion = -1;
        if (!(host === null || host === void 0 ? void 0 : host.hasDomFocus()))
            return;
        var focusedNodeId = (_a = tree === null || tree === void 0 ? void 0 : tree.focusedNode()) === null || _a === void 0 ? void 0 : _a.id;
        if (focusedNodeId !== undefined)
            this.focusNodeElement(focusedNodeId);
    };
    /** Move DOM focus onto a node's element. No-op for a node with no element. */
    AccessibilityOverlay.prototype.focusNodeElement = function (nodeId) {
        var el = this.elements.get(nodeId);
        if (!el)
            return;
        this.focusElementInPlace(el);
    };
    // The overlay is positioned outside the canvas's scroll chain, so a plain focus()
    // would scroll the root instead; scroll the canvas into view through its real ancestors.
    AccessibilityOverlay.prototype.focusElementInPlace = function (el) {
        var _a, _b;
        this.syncContainerBeforeFocus();
        el.focus({ preventScroll: true });
        (_b = (_a = this.canvas).scrollIntoView) === null || _b === void 0 ? void 0 : _b.call(_a, {
            block: "nearest",
            inline: "nearest",
            behavior: "instant",
        });
        // The scroll moved the canvas; re-align now rather than after the observer throttle.
        this.syncContainerGeometry();
        this.observePosition();
    };
    AccessibilityOverlay.prototype.getSemanticOverlayContainer = function () {
        return this.container;
    };
    // ---- Container lifecycle ----
    // Keep the a11y tree overlay matched to the canvas's position and size:
    // 1. The canvas resized           — ResizeObserver
    // 2. The canvas's parent resized   — ResizeObserver
    // 3. The window resized            — resize event
    // 4. The canvas moved/drifted      — IntersectionObserver (see observePosition)
    AccessibilityOverlay.prototype.attachPositionObservers = function () {
        var _this = this;
        this.canvasResizeObserver = new ResizeObserver(function () { return _this.scheduleReposition(); });
        this.canvasResizeObserver.observe(this.canvas);
        var parent = this.canvas.parentElement;
        if (parent) {
            this.parentResizeObserver = new ResizeObserver(function () { return _this.scheduleReposition(); });
            this.parentResizeObserver.observe(parent);
        }
        window.addEventListener("resize", this._onWindowResize);
        this.observePosition();
    };
    /**
     * Arms an IntersectionObserver whose root box is bounded to the canvas, so it
     * fires when the canvas moves relative to the viewport — position drift that
     * no ResizeObserver reports. Lets us re-sync the overlay container on a move
     * instead of recalculating the canvas bounding box every frame.
     */
    AccessibilityOverlay.prototype.observePosition = function () {
        var _this = this;
        var _a;
        if (typeof IntersectionObserver === "undefined")
            return;
        (_a = this.positionObserver) === null || _a === void 0 ? void 0 : _a.disconnect();
        this.positionObserver = null;
        var rect = this.canvas.getBoundingClientRect();
        // Can't frame a zero-area element; it will re-arm on the next reposition.
        if (!rect.width || !rect.height)
            return;
        // Shrink the viewport root box down to exactly the canvas: a negative inset
        // from each viewport edge to the matching canvas edge, in CSS shorthand
        // order (top, right, bottom, left). Rounded so sub-pixel jitter doesn't trip
        // the 1.0 threshold.
        var insetToPx = function (v) { return "".concat(-Math.round(v), "px"); };
        var rootMargin = [
            rect.top, // top:    viewport top → canvas top
            window.innerWidth - rect.right, // right:  viewport right → canvas right
            window.innerHeight - rect.bottom, // bottom: viewport bottom → canvas bottom
            rect.left, // left:   viewport left → canvas left
        ]
            .map(insetToPx)
            .join(" ");
        // The observer emits an initial notification for the current (contained)
        // state; ignore that and only react to a subsequent move.
        var armed = false;
        this.positionObserver = new IntersectionObserver(function () {
            if (!armed) {
                armed = true;
                return;
            }
            _this.scheduleReposition();
        }, { threshold: 1.0, rootMargin: rootMargin });
        this.positionObserver.observe(this.canvas);
    };
    AccessibilityOverlay.prototype.scheduleReposition = function () {
        var _this = this;
        // A resize/move may have changed canvas size/scale/position; force a
        // transform recompute on the next frame's update.
        this._geometryDirty = true;
        if (this.repositionTimer !== null)
            return;
        this.repositionTimer = setTimeout(function () {
            _this.repositionTimer = null;
            _this.syncContainerGeometry();
            // Re-arm the position observer at the canvas's new location.
            _this.observePosition();
        }, 500); // Throttle to avoid rapid style recalculations
    };
    /** Returns true when the container's size changed (node transforms need recomputing). */
    AccessibilityOverlay.prototype.syncContainerGeometry = function () {
        var rect = this.canvas.getBoundingClientRect();
        var _a = (0,_utils_canvasOffset__WEBPACK_IMPORTED_MODULE_1__.canvasOffset)(this.canvas), top = _a.top, left = _a.left;
        var sizeChanged = rect.width !== this.lastCanvasPositioning.width ||
            rect.height !== this.lastCanvasPositioning.height;
        if (!sizeChanged &&
            top === this.lastCanvasPositioning.offsetTop &&
            left === this.lastCanvasPositioning.offsetLeft)
            return false;
        this.container.style.top = top + "px";
        this.container.style.left = left + "px";
        this.container.style.width = rect.width + "px";
        this.container.style.height = rect.height + "px";
        this.container.tabIndex = -1;
        this.lastCanvasPositioning.width = rect.width;
        this.lastCanvasPositioning.height = rect.height;
        this.lastCanvasPositioning.offsetTop = top;
        this.lastCanvasPositioning.offsetLeft = left;
        return sizeChanged;
    };
    /**
     * Re-align the container right before focusing one of its elements. The position
     * observer re-syncs after scrolling on a throttle; focusing an element while the
     * container is stale would make the browser scroll the page to where it sits.
     */
    AccessibilityOverlay.prototype.syncContainerBeforeFocus = function () {
        if (this.syncContainerGeometry())
            this._geometryDirty = true;
    };
    AccessibilityOverlay.prototype.createContainer = function (canvas) {
        var _a, _b;
        var container = document.createElement("div");
        container.id = "rive-a11y-".concat(this.instanceId);
        container.setAttribute("role", "region");
        container.setAttribute("aria-label", (_b = (_a = this.semanticsOptions) === null || _a === void 0 ? void 0 : _a.riveCanvasLabel) !== null && _b !== void 0 ? _b : "Rive animation");
        // Size to the canvas's CSS layout box, not the parent container.
        var rect = canvas.getBoundingClientRect();
        var _c = (0,_utils_canvasOffset__WEBPACK_IMPORTED_MODULE_1__.canvasOffset)(this.canvas), top = _c.top, left = _c.left;
        container.style.cssText = [
            "position:absolute",
            "top:".concat(top, "px"),
            "left:".concat(left, "px"),
            "line-height:normal",
            "font-size:16px",
            "width:".concat(rect.width, "px"),
            "height:".concat(rect.height, "px"),
            "overflow:hidden",
            "pointer-events:none",
            // Visually hidden but still in the accessibility tree.
            // `display:none` and `visibility:hidden` would hide from AT.
            "opacity:0",
        ].join(";");
        canvas.insertAdjacentElement("afterend", container);
        return container;
    };
    /**
     * Returns what changed since the last update, or null if nothing changed.
     *
     * Callers use this to avoid recomputing the (relatively expensive)
     * artboard→canvas transform on frames where only node bounds changed in the
     * tree: the transform only needs recomputing when `layoutChanged` is true.
     */
    AccessibilityOverlay.prototype.needsUpdate = function (tree) {
        var semanticChanged = tree.semanticVersion !== this.lastSemanticVersion;
        var nodeGeometryChanged = tree.geometryVersion !== this.lastGeometryVersion;
        var layoutChanged = this._geometryDirty || !this.transformContainer;
        if (!semanticChanged && !nodeGeometryChanged && !layoutChanged)
            return null;
        return { semanticChanged: semanticChanged, nodeGeometryChanged: nodeGeometryChanged, layoutChanged: layoutChanged };
    };
    /**
     * Update the overlay DOM to reflect the current state of the semantic tree.
     * Call once per frame after `applyDiff` when {@link needsUpdate} reports a
     * change, when layout/transform inputs are dirty, or when a fresh
     * `forwardMat` is supplied (even if the tree versions are unchanged).
     *
     * @param tree           The in-memory semantic tree model
     * @param forwardMat     Artboard→canvas-pixel transform from `computeAlignment`,
     *                       or null to reuse the existing CSS transform on the
     *                       transform container
     * @param dpr            Device pixel ratio used for the canvas backing store
     * @param artboardBounds The artboard's own bounding rectangle
     */
    AccessibilityOverlay.prototype.update = function (tree, forwardMat, dpr, artboardBounds, change) {
        var overlayChange = change !== null && change !== void 0 ? change : this.needsUpdate(tree);
        if (!overlayChange && forwardMat) {
            overlayChange = {
                semanticChanged: false,
                nodeGeometryChanged: false,
                layoutChanged: true,
            };
        }
        if (!overlayChange)
            return;
        this.performUpdate(tree, forwardMat, dpr, artboardBounds, overlayChange);
    };
    AccessibilityOverlay.prototype.performUpdate = function (tree, forwardMat, dpr, artboardBounds, change) {
        var _a;
        var semanticChanged = change.semanticChanged, nodeGeometryChanged = change.nodeGeometryChanged;
        // Per-node change sets only describe the most recent applyDiff. If more
        // than one semantic version elapsed since our last update (first build,
        // or a diff we never consumed), fall back to re-applying attributes on
        // every node rather than trusting an incomplete set.
        var reapplyAllAttributes = tree.semanticVersion - this.lastSemanticVersion > 1;
        this.lastSemanticVersion = tree.semanticVersion;
        this.lastGeometryVersion = tree.geometryVersion;
        this.isUpdating = true;
        this._artboardBounds = artboardBounds;
        // Container box + artboard transform only run when a fresh forwardMat was
        // supplied (layout/transform dirty). Node-only bounds updates reuse the
        // existing CSS transform and go through updateGeometryForChangedNodes.
        // Skipping syncContainerGeometry here on semantic-only frames avoids a
        // getBoundingClientRect() reflow on every animation frame. The throttled
        // scheduleReposition() path still keeps the container aligned when the page
        // layout shifts.
        if (forwardMat) {
            this.syncContainerGeometry();
            this.syncTransformContainer(forwardMat, dpr, artboardBounds);
            // Transform is now in sync with the latest layout.
            this._geometryDirty = false;
        }
        if (semanticChanged) {
            var rootEl = (_a = this.transformContainer) !== null && _a !== void 0 ? _a : this.container;
            var activeIds_1 = new Set();
            this.rebuildChildren(rootEl, tree.roots, tree, 0, // parentLeft in artboard space (transform container origin)
            0, // parentTop  in artboard space
            activeIds_1, reapplyAllAttributes);
            var staleIds_2 = [];
            this.elements.forEach(function (_el, id) {
                if (!activeIds_1.has(id))
                    staleIds_2.push(id);
            });
            for (var _i = 0, staleIds_1 = staleIds_2; _i < staleIds_1.length; _i++) {
                var id = staleIds_1[_i];
                var el = this.elements.get(id);
                if (el && el.parentNode)
                    el.parentNode.removeChild(el);
                this.elements.delete(id);
                var desc = this.descElements.get(id);
                if (desc && desc.parentNode)
                    desc.parentNode.removeChild(desc);
                this.descElements.delete(id);
            }
        }
        else if (nodeGeometryChanged) {
            this.updateGeometryForChangedNodes(tree);
        }
        // Text scaling needs layout reads; batch them into one pass after all
        // position/attribute writes so each frame forces at most one reflow.
        this.flushTextGeometry();
        this.isUpdating = false;
    };
    /** Remove the overlay from the DOM entirely. */
    AccessibilityOverlay.prototype.destroy = function () {
        var _a, _b, _c;
        if (this.repositionTimer !== null) {
            clearTimeout(this.repositionTimer);
            this.repositionTimer = null;
        }
        window.removeEventListener("resize", this._onWindowResize);
        (_a = this.canvasResizeObserver) === null || _a === void 0 ? void 0 : _a.disconnect();
        (_b = this.parentResizeObserver) === null || _b === void 0 ? void 0 : _b.disconnect();
        (_c = this.positionObserver) === null || _c === void 0 ? void 0 : _c.disconnect();
        if (this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
        this.elements.clear();
        this.descElements.clear();
        this.pendingTextGeometry.length = 0;
    };
    // ---- Tree → DOM reconciliation ----
    /**
     * Reconcile a parent DOM element's children with an ordered list of
     * semantic node IDs. Creates, updates, and reorders elements as needed.
     *
     * Node positions are expressed in artboard-space coordinates. The CSS
     * transform on the transform container maps artboard units to CSS pixels,
     * so no per-node matrix multiplication is required here.
     *
     * @param parentArtboardLeft  Absolute artboard minX of the parent node (0 for roots)
     * @param parentArtboardTop   Absolute artboard minY of the parent node (0 for roots)
     */
    AccessibilityOverlay.prototype.rebuildChildren = function (parentEl, childIds, tree, parentArtboardLeft, parentArtboardTop, activeIds, applyAllAttributes) {
        for (var i = 0; i < childIds.length; i++) {
            var nodeId = childIds[i];
            var nodeData = tree.nodeById(nodeId);
            if (!nodeData)
                continue;
            activeIds.add(nodeId);
            var el = this.elements.get(nodeId);
            var isNew = !el;
            if (!el) {
                el = this.createElement(nodeData);
                this.elements.set(nodeId, el);
            }
            // Attributes are only applied to new elements and nodes whose semantic
            // fields changed in the latest diff. Skipping redundant setAttribute
            // calls eliminates WebKit AX notifications that knock VoiceOver off its
            // current element.
            if (isNew || applyAllAttributes || tree.semanticChangedIds.has(nodeId)) {
                this.applyAttributes(el, nodeData);
            }
            this.applyPosition(el, nodeData, parentArtboardLeft, parentArtboardTop);
            // Only touch the DOM tree if the element isn't already in the correct
            // position. Moving a focused element can blur it and knock AT off the
            // current node.
            var currentChild = parentEl.children[i];
            if (currentChild !== el) {
                if (currentChild) {
                    parentEl.insertBefore(el, currentChild);
                }
                else {
                    parentEl.appendChild(el);
                }
            }
            // Reflect the runtime Focused state into DOM focus. Runs after insertion
            // so the element is attached, and skips elements that already hold focus.
            // The cheap trait/state flag checks gate the (per-node) DOM queries below,
            // so the activeElement/closest/contains walks only run for a node that is
            // actually focusable + focused — not for every node on every frame.
            if ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(nodeData.traitFlags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Focusable) &&
                (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(nodeData.stateFlags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Focused)) {
                var active = document.activeElement;
                // While focus is inside one of our modal dialogs, don't pull it back
                // out to a background node.
                var focusedModal = active === null || active === void 0 ? void 0 : active.closest('[aria-modal="true"]');
                var trappedByModal = !!focusedModal &&
                    this.container.contains(focusedModal) &&
                    !focusedModal.contains(el);
                // Not while the proxy has focus (would steal the caret, drop the keyboard) nor onto
                // its aria-hidden stand-in.
                if (nodeId !== this.editingHostNodeId &&
                    active !== el &&
                    !trappedByModal &&
                    !this.isEditingHostFocused() &&
                    this.canMoveFocus()) {
                    // No scrollIntoView: this runs on semantic diffs and must not drag the page.
                    this.syncContainerBeforeFocus();
                    el.focus({ preventScroll: true });
                }
            }
            // Recurse into children with this node's absolute artboard position.
            if (nodeData.children.length > 0) {
                this.rebuildChildren(el, nodeData.children, tree, nodeData.minX, nodeData.minY, activeIds, applyAllAttributes);
            }
            // Focus a modal/alert dialog when it first appears (after children are
            // built so the focus target can be resolved from the subtree).
            if (isNew)
                this.autoFocusDialogOnAppear(el, nodeData, tree);
        }
    };
    /**
     * Reposition only the subtrees whose bounds changed in the latest diff.
     * Descendants are included because node CSS positions are parent-relative.
     */
    AccessibilityOverlay.prototype.updateGeometryForChangedNodes = function (tree) {
        var _a, _b;
        for (var _i = 0, _c = Array.from(tree.geometryChangedIds); _i < _c.length; _i++) {
            var nodeId = _c[_i];
            var nodeData = tree.nodeById(nodeId);
            if (!nodeData)
                continue;
            var parentLeft = 0;
            var parentTop = 0;
            var parentEl = (_a = this.transformContainer) !== null && _a !== void 0 ? _a : this.container;
            if (nodeData.parentId >= 0) {
                var parent_1 = tree.nodeById(nodeData.parentId);
                if (parent_1) {
                    parentLeft = parent_1.minX;
                    parentTop = parent_1.minY;
                    parentEl = (_b = this.elements.get(nodeData.parentId)) !== null && _b !== void 0 ? _b : parentEl;
                }
            }
            this.updateNodeGeometrySubtree(tree, nodeId, parentLeft, parentTop, parentEl);
        }
    };
    AccessibilityOverlay.prototype.updateNodeGeometrySubtree = function (tree, nodeId, parentArtboardLeft, parentArtboardTop, _parentEl) {
        var nodeData = tree.nodeById(nodeId);
        if (!nodeData)
            return;
        var el = this.elements.get(nodeId);
        if (!el)
            return;
        this.applyPosition(el, nodeData, parentArtboardLeft, parentArtboardTop);
        for (var _i = 0, _a = nodeData.children; _i < _a.length; _i++) {
            var childId = _a[_i];
            this.updateNodeGeometrySubtree(tree, childId, nodeData.minX, nodeData.minY, el);
        }
    };
    /**
     * Whether the overlay may move focus now. Following focus already inside this
     * instance is always allowed; pulling it in from the host page is gated behind
     * allowFocusInterrupt (from the Rive class).
     */
    AccessibilityOverlay.prototype.canMoveFocus = function () {
        var active = document.activeElement;
        var focusAlreadyInScope = active === this.canvas || this.container.contains(active);
        return focusAlreadyInScope || this.allowFocusInterrupt;
    };
    /**
     * Move focus into a newly appeared modal/alert dialog so screen readers
     * announce and read its content (web ATs don't auto-enter a freshly mounted
     * dialog). Skips when focus can't move (see canMoveFocus) or a descendant
     * already holds it. The dialog's aria-modal keeps focus trapped inside.
     */
    AccessibilityOverlay.prototype.autoFocusDialogOnAppear = function (el, node, tree) {
        var _a;
        if (!isModalDialogRole(node.role, node.stateFlags))
            return;
        if (!this.canMoveFocus())
            return;
        // A descendant already holds focus — don't override it.
        var active = document.activeElement;
        if (active && active !== el && el.contains(active))
            return;
        var target = (_a = this.routeDefaultFocusTarget(node, tree)) !== null && _a !== void 0 ? _a : el;
        if (!target.hasAttribute("tabindex"))
            target.setAttribute("tabindex", "-1");
        if (document.activeElement !== target)
            target.focus({ preventScroll: true });
    };
    /**
     * Resolve the element assistive technologies (AT) should focus on appearance. Walks the subtree
     * depth-first and returns the first focusable node's host element, else the
     * inner <span> of the first labeled leaf. Container and unlabeled nodes are
     * descended into but never focused. Returns null if nothing qualifies.
     */
    AccessibilityOverlay.prototype.routeDefaultFocusTarget = function (node, tree) {
        var _a;
        for (var _i = 0, _b = node.children; _i < _b.length; _i++) {
            var childId = _b[_i];
            var child = tree.nodeById(childId);
            if (!child)
                continue;
            var childEl = this.elements.get(childId);
            // Focusable node → its host element (even if it has children).
            if (childEl && isFocusableNode(child))
                return childEl;
            // Container or unlabeled node → descend without focusing it.
            if (child.children.length > 0 || !child.label) {
                var nested = this.routeDefaultFocusTarget(child, tree);
                if (nested)
                    return nested;
                continue;
            }
            // Labeled leaf → its inner label span.
            if (childEl) {
                return (_a = childEl.querySelector(":scope > span")) !== null && _a !== void 0 ? _a : childEl;
            }
        }
        return null;
    };
    Object.defineProperty(AccessibilityOverlay.prototype, "nodeIdPrefix", {
        // ---- Element creation ----
        /** Shared `id` prefix for all semantic node elements of this instance. */
        get: function () {
            return "rive-".concat(this.instanceId, "-sem-");
        },
        enumerable: false,
        configurable: true
    });
    /** Recover the semantic node ID from an overlay element, or null. */
    AccessibilityOverlay.prototype.nodeIdFromElement = function (el) {
        if (!el.id.startsWith(this.nodeIdPrefix))
            return null;
        var raw = el.id.slice(this.nodeIdPrefix.length);
        // Guard the empty string explicitly: Number("") is 0, not NaN.
        if (!raw)
            return null;
        var id = Number(raw);
        return Number.isNaN(id) ? null : id;
    };
    AccessibilityOverlay.prototype.createElement = function (node) {
        var tag = tagForRole(node.role);
        var el = document.createElement(tag);
        el.id = "".concat(this.nodeIdPrefix).concat(node.id);
        el.style.cssText = BASE_NODE_STYLE;
        if (node.role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.text) {
            // The positioned outer div is the AX element
            // VoiceOver uses for its highlight box; an inner <span> carries the text
            // without position:absolute (which would strip the span from VoiceOver's
            // bounds calculation).
            var textSpan = document.createElement("span");
            textSpan.style.cssText = SPAN_EXP;
            el.appendChild(textSpan);
        }
        this.attachActionHandlers(el, node);
        return el;
    };
    // ---- Action handlers ----
    /**
     * Wire arrow-key roving focus for a group member (tab, radio). Arrow keys
     * move focus to the next/previous member (wrapping), optionally Home/End jump
     * to first/last, and the newly focused member receives a tap action.
     */
    AccessibilityOverlay.prototype.attachRovingNav = function (el, opts) {
        var _this = this;
        el.addEventListener("keydown", function (e) {
            var target = null;
            if (e.key === "ArrowRight" || e.key === "ArrowDown")
                target = "next";
            else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
                target = "prev";
            else if (opts.includeHomeEnd && e.key === "Home")
                target = "first";
            else if (opts.includeHomeEnd && e.key === "End")
                target = "last";
            if (!target)
                return;
            (0,_claimedKeyEvents__WEBPACK_IMPORTED_MODULE_0__.claimKeyEvent)(e);
            var members = opts.members();
            var idx = members.indexOf(el);
            if (idx < 0)
                return;
            var n = members.length;
            var next = target === "next" ? members[(idx + 1) % n]
                : target === "prev" ? members[(idx - 1 + n) % n]
                    : target === "first" ? members[0]
                        : members[n - 1];
            if (next && next !== el) {
                _this.focusElementInPlace(next);
                var nextId = _this.nodeIdFromElement(next);
                if (nextId !== null)
                    _this.fireAction(nextId, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticActionType.tap);
            }
        });
    };
    AccessibilityOverlay.prototype.attachActionHandlers = function (el, node) {
        var _this = this;
        var role = node.role;
        var nodeId = node.id;
        if (isClickableRole(role)) {
            el.addEventListener("click", function () {
                _this.fireAction(nodeId, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticActionType.tap);
            });
            // Links activate on Enter only (Space scrolls the page per browser
            // convention). All other clickable roles accept both Enter and Space.
            var activationKeys_1 = role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.link ? ["Enter"] : ["Enter", " "];
            el.addEventListener("keydown", function (e) {
                if (activationKeys_1.includes(e.key)) {
                    (0,_claimedKeyEvents__WEBPACK_IMPORTED_MODULE_0__.claimKeyEvent)(e);
                    _this.fireAction(nodeId, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticActionType.tap);
                }
            });
        }
        if (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.slider) {
            el.addEventListener("keydown", function (e) {
                if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                    (0,_claimedKeyEvents__WEBPACK_IMPORTED_MODULE_0__.claimKeyEvent)(e);
                    _this.fireAction(nodeId, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticActionType.increase);
                }
                else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                    (0,_claimedKeyEvents__WEBPACK_IMPORTED_MODULE_0__.claimKeyEvent)(e);
                    _this.fireAction(nodeId, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticActionType.decrease);
                }
            });
        }
        if (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.tab) {
            this.attachRovingNav(el, {
                includeHomeEnd: true,
                members: function () {
                    var parent = el.parentElement;
                    if (!parent)
                        return [];
                    return Array.from(parent.children).filter(function (c) {
                        return c instanceof HTMLElement && c.getAttribute("role") === "tab";
                    });
                },
            });
        }
        if (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.radioButton) {
            this.attachRovingNav(el, {
                includeHomeEnd: false,
                members: function () {
                    var _a;
                    var group = (_a = el.closest('[role="radiogroup"]')) !== null && _a !== void 0 ? _a : el.parentElement;
                    if (!group)
                        return [];
                    return Array.from(group.querySelectorAll('[role="radio"]'));
                },
            });
        }
        // Focus handler for nodes with the Focusable trait. When AT focuses an
        // element, notify the C++ runtime so it can update internal focus state
        // (visual focus rings, etc.). Gated on Focusable trait
        if ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(node.traitFlags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Focusable)) {
            el.addEventListener("focus", function () {
                _this.requestFocus(nodeId);
            });
        }
    };
    // ---- Attribute application ----
    AccessibilityOverlay.prototype.isAriaHidden = function (node) {
        var role = node.role;
        var flags = node.stateFlags;
        // Hide from AT when explicitly hidden, or when an image has no accessible
        // name — a nameless role="img" is a WCAG 1.1.1 violation; treat it as
        // decorative instead.
        var isDecorativeImage = role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.image && !node.label;
        // The <input> proxy is the accessible element for the node it stands in for.
        var isEditingHostStandIn = node.id === this.editingHostNodeId;
        return ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Hidden) ||
            // Obscured text fields stay reachable (value withheld, like a native password input).
            ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Obscured) && role !== _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.textField) ||
            isDecorativeImage ||
            isEditingHostStandIn);
    };
    AccessibilityOverlay.prototype.applyAttributes = function (el, node) {
        var _a, _b, _c;
        this.appliedNodes.set(el, node);
        var role = node.role;
        var flags = node.stateFlags;
        var traits = node.traitFlags;
        // Role
        var ariaRole = ariaRoleForSemantic(role);
        if (ariaRole) {
            setAttr(el, "role", ariaRole);
        }
        else {
            removeAttr(el, "role");
        }
        // Links: a bare <a> with no href has no link semantics, so set the role
        // explicitly (ariaRoleForSemantic returns null for link → native <a>).
        if (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.link) {
            setAttr(el, "role", "link");
        }
        // Tabindex — keep the screen-reader overlay out of the browser's sequential
        // Tab order. Interactive/focusable nodes remain programmatically focusable
        // so AT/runtime focus sync can still target them when needed. List items are
        // included because Mobile Safari won't iterate them otherwise.
        if (isInteractiveRole(role) ||
            (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(traits, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Focusable) ||
            role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.listItem) {
            setAttr(el, "tabindex", "-1");
        }
        else {
            removeAttr(el, "tabindex");
        }
        // Label / value / hint
        if (node.label) {
            setAttr(el, "aria-label", node.label);
        }
        else {
            removeAttr(el, "aria-label");
        }
        if (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.slider) {
            if (node.value) {
                // aria-valuenow must be numeric; keep the display string (e.g. "75%")
                // in aria-valuetext only.
                var numericValue = parseFloat(node.value);
                if (Number.isFinite(numericValue)) {
                    setAttr(el, "aria-valuenow", String(numericValue));
                }
                else {
                    removeAttr(el, "aria-valuenow");
                }
                setAttr(el, "aria-valuetext", node.value);
            }
            else {
                removeAttr(el, "aria-valuenow");
                removeAttr(el, "aria-valuetext");
            }
            // TODO: aria-valuemin / aria-valuemax are required by ARIA.
            // Defaulting to horizontal; vertical sliders need orientation data from C++.
            setAttr(el, "aria-orientation", "horizontal");
            setBoolAttr(el, "aria-readonly", (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.ReadOnly));
        }
        else {
            removeAttr(el, "aria-valuenow");
            removeAttr(el, "aria-valuetext");
            removeAttr(el, "aria-orientation");
            removeAttr(el, "aria-readonly");
        }
        if (node.hint) {
            var descId = "rive-".concat(this.instanceId, "-desc-").concat(node.id);
            var descEl = this.descElements.get(node.id);
            if (!descEl) {
                descEl = document.createElement("span");
                descEl.id = descId;
                descEl.style.cssText = DESC_SPAN_STYLE;
                this.container.appendChild(descEl);
                this.descElements.set(node.id, descEl);
            }
            if (descEl.textContent !== node.hint)
                descEl.textContent = node.hint;
            setAttr(el, "aria-describedby", descId);
        }
        else {
            removeAttr(el, "aria-describedby");
            var staleDesc = this.descElements.get(node.id);
            if (staleDesc) {
                if (staleDesc.parentNode)
                    staleDesc.parentNode.removeChild(staleDesc);
                this.descElements.delete(node.id);
            }
        }
        // Text nodes: use textContent rather than aria-label so screen readers
        // announce the text in virtual/browse mode (aria-label on a bare <span>
        // with no widget role is ignored by some AT in document browse mode).
        if (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.text) {
            var textSpan = (_a = el.querySelector(":scope > span")) !== null && _a !== void 0 ? _a : el;
            var text = (_b = node.label) !== null && _b !== void 0 ? _b : "";
            if (textSpan.textContent !== text)
                textSpan.textContent = text;
            removeAttr(el, "aria-label");
            if (node.headingLevel > 0) {
                setAttr(el, "role", "heading");
                setAttr(el, "aria-level", String(node.headingLevel));
            }
            else {
                // The generic role branch above already cleared role="heading";
                // aria-level must go with it when a heading reverts to plain text.
                removeAttr(el, "aria-level");
            }
        }
        // ---- Trait-gated states ----
        // Only set the ARIA property when the trait is present. When the trait
        // is absent, remove the attribute so AT sees "not applicable" rather
        // than "false".
        if ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(traits, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Expandable) && ARIA_EXPANDED_ROLES.has(role)) {
            setBoolAttr(el, "aria-expanded", (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Expanded));
        }
        else {
            removeAttr(el, "aria-expanded");
        }
        // aria-selected is required on ALL tabs per ARIA spec regardless of trait;
        // for other roles it is trait-gated and guarded to ARIA_SELECTED_ROLES.
        if (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.tab) {
            setBoolAttr(el, "aria-selected", (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Selected));
        }
        else if ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(traits, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Selectable) && ARIA_SELECTED_ROLES.has(role)) {
            setBoolAttr(el, "aria-selected", (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Selected));
        }
        else {
            removeAttr(el, "aria-selected");
        }
        if ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(traits, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Checkable) && ARIA_CHECKED_ROLES.has(role)) {
            // Check state is a tri-state field, but not every checkable role
            // accepts all three values — see ARIA_MIXED_ROLES.
            var checkState = (0,_types__WEBPACK_IMPORTED_MODULE_2__.checkStateOf)(flags);
            if (checkState === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticCheckState.Mixed &&
                ARIA_MIXED_ROLES.has(role)) {
                setAttr(el, "aria-checked", "mixed");
            }
            else {
                setBoolAttr(el, "aria-checked", checkState === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticCheckState.Checked);
            }
        }
        else {
            removeAttr(el, "aria-checked");
        }
        if ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(traits, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Toggleable)) {
            if (ARIA_PRESSED_ROLES.has(role)) {
                setBoolAttr(el, "aria-pressed", (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Toggled));
            }
            else {
                removeAttr(el, "aria-pressed");
            }
            // switch uses aria-checked (not aria-pressed) for its on/off state.
            if (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.switchControl) {
                setBoolAttr(el, "aria-checked", (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Toggled));
            }
        }
        else {
            removeAttr(el, "aria-pressed");
        }
        if ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(traits, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Requirable) && ARIA_REQUIRED_ROLES.has(role)) {
            setBoolAttr(el, "aria-required", (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Required));
        }
        else {
            removeAttr(el, "aria-required");
        }
        if ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(traits, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Enablable)) {
            setBoolAttr(el, "aria-disabled", (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Disabled));
        }
        else {
            removeAttr(el, "aria-disabled");
        }
        // ---- Non-trait states ----
        if (this.isAriaHidden(node)) {
            setAttr(el, "aria-hidden", "true");
        }
        else {
            removeAttr(el, "aria-hidden");
        }
        if ((0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.LiveRegion)) {
            setAttr(el, "aria-live", "polite");
        }
        else {
            removeAttr(el, "aria-live");
        }
        // textField-specific
        // TODO: Details here may change once we implement text inputs
        if (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.textField) {
            setBoolAttr(el, "aria-readonly", (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.ReadOnly));
            setBoolAttr(el, "aria-multiline", (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Multiline));
            // Surface the current field value as DOM text so screen readers can
            // announce it. Only safe when the node has no semantic children —
            // setting textContent would remove any child elements from the DOM.
            if (node.children.length === 0) {
                var value = (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Obscured) ? "" : ((_c = node.value) !== null && _c !== void 0 ? _c : "");
                if (el.textContent !== value)
                    el.textContent = value;
            }
            else {
                // A value rendered earlier (before the node had children) must not linger,
                // least of all once the field turns Obscured.
                for (var _i = 0, _d = Array.from(el.childNodes); _i < _d.length; _i++) {
                    var child = _d[_i];
                    if (child.nodeType === Node.TEXT_NODE)
                        child.remove();
                }
            }
        }
        else {
            removeAttr(el, "aria-multiline");
        }
        // alertDialog is always modal per WAI-ARIA; a plain dialog only when the Modal state flag is set.
        if (isModalDialogRole(role, flags)) {
            setAttr(el, "aria-modal", "true");
        }
        else {
            removeAttr(el, "aria-modal");
        }
    };
    // ---- Positioning ----
    /**
     * Positions an element in artboard-space coordinates relative to its parent.
     *
     * Node bounds stay in raw artboard units — the CSS `transform: matrix(...)`
     * on the transform container maps artboard units to CSS pixels in one GPU
     * pass. No per-node forwardMat multiplication or DPR division needed here.
     *
     * Round to whole artboard units before comparing to avoid triggering AX
     * layout notifications from sub-unit floating-point animation jitter.
     */
    AccessibilityOverlay.prototype.applyPosition = function (el, node, parentArtboardLeft, parentArtboardTop) {
        // Clamp each node's rect to the artboard viewport before computing CSS.
        // Without this, nodes whose artboard bounds exceed the artboard (e.g. a
        // scroll list container whose height is the full content, not the viewport)
        // produce CSS heights that overflow the transform container. WebKit then
        // unions all descendant AX rects and extends the container's AX origin
        // above the canvas regardless of overflow:hidden on ancestors.
        var ab = this._artboardBounds;
        var clampedMinX = Math.max(node.minX, ab.minX);
        var clampedMinY = Math.max(node.minY, ab.minY);
        var clampedMaxX = Math.min(node.maxX, ab.maxX);
        var clampedMaxY = Math.min(node.maxY, ab.maxY);
        var elLeft = clampedMinX - parentArtboardLeft;
        var elTop = clampedMinY - parentArtboardTop;
        var elWidth = Math.max(0, clampedMaxX - clampedMinX);
        var elHeight = Math.max(0, clampedMaxY - clampedMinY);
        var tx = Math.round(elLeft);
        var ty = Math.round(elTop);
        var pxWidth = Math.round(elWidth) + "px";
        var pxHeight = Math.round(elHeight) + "px";
        // Use left/top layout properties for positioning. VoiceOver reliably
        // handles layout position + a single ancestor CSS transform (the transform
        // container). Chaining CSS transforms across multiple stacking contexts
        // (transform container → node identity → item translate) caused VoiceOver
        // to compute the correct SIZE but wrong POSITION. Artboard clamping above
        // guarantees tx/ty are always ≥ 0, so the negative-top overflow problem
        // that originally prompted the switch to CSS transforms no longer applies.
        var pxLeft = tx + "px";
        var pxTop = ty + "px";
        if (el.style.left !== pxLeft)
            el.style.left = pxLeft;
        if (el.style.top !== pxTop)
            el.style.top = pxTop;
        if (el.style.width !== pxWidth)
            el.style.width = pxWidth;
        if (el.style.height !== pxHeight)
            el.style.height = pxHeight;
        // Clear any CSS transform from a previous render pass.
        if (el.style.transform)
            el.style.transform = "";
        if (node.role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.text) {
            this.pendingTextGeometry.push(el);
        }
    };
    /**
     * Scale each queued text span to fit its layout box, batched so a frame
     * pays at most one synchronous layout: all measurement-reset writes first,
     * then all rect reads, then all transform writes. Interleaving
     * write→read→write per node would force a reflow per text node instead.
     *
     * Nodes whose box size and text are unchanged since the last pass are
     * skipped entirely (their existing transform is still correct — the scale
     * is a ratio of two rects, so ancestor transform changes cancel out).
     */
    AccessibilityOverlay.prototype.flushTextGeometry = function () {
        var _a;
        if (this.pendingTextGeometry.length === 0)
            return;
        // Phase 1 — writes: reset spans to their natural size for measurement.
        // The previous pass's scale must be cleared, or the rect reads below
        // would measure the scaled span and compound the correction.
        var toMeasure = [];
        for (var _i = 0, _b = this.pendingTextGeometry; _i < _b.length; _i++) {
            var host = _b[_i];
            var span = (_a = host.querySelector(":scope > span")) !== null && _a !== void 0 ? _a : host;
            var key = "".concat(host.style.width, "|").concat(host.style.height, "|").concat(span.textContent);
            if (this.textGeometryKeys.get(host) === key)
                continue;
            span.style.width = "auto";
            span.style.height = "auto";
            span.style.transformOrigin = "0 0";
            span.style.transform = "";
            toMeasure.push({ host: host, span: span, key: key });
        }
        this.pendingTextGeometry.length = 0;
        // Phase 2 — reads: one layout pass covers every rect measurement.
        var transforms = toMeasure.map(function (_a) {
            var host = _a.host, span = _a.span;
            var parentRect = host.getBoundingClientRect();
            var natural = span.getBoundingClientRect();
            if (natural.width > 0 && natural.height > 0) {
                var scaleX = parentRect.width / natural.width;
                var scaleY = parentRect.height / natural.height;
                return "scale(".concat(scaleX, ", ").concat(scaleY, ")");
            }
            return "none";
        });
        // Phase 3 — writes: apply all transforms.
        for (var i = 0; i < toMeasure.length; i++) {
            var _c = toMeasure[i], host = _c.host, span = _c.span, key = _c.key;
            span.style.transform = transforms[i];
            this.textGeometryKeys.set(host, key);
        }
    };
    // ---- Transform container ----
    /**
     * Creates (on first call) and updates the artboard-space transform container.
     *
     * The container is sized to the artboard dimensions and carries a CSS
     * `transform: matrix(...)` that maps artboard coordinates to the canvas's CSS box
     * (forwardMat in backing-store pixels, scaled by CSS size / backing-store size). All semantic
     * node elements are children of this container and use raw artboard
     * coordinates as their CSS `left/top/width/height`, so the CSS compositor
     * applies the artboard→screen mapping in one pass.
     */
    AccessibilityOverlay.prototype.syncTransformContainer = function (forwardMat, dpr, artboardBounds) {
        if (!this.transformContainer) {
            var tc = document.createElement("div");
            tc.style.cssText = [
                "position:absolute",
                "top:0",
                "left:0",
                // overflow:visible — artboard viewport clamping is done per-node in
                // applyPosition
                "overflow:visible",
                "pointer-events:none",
                "transform-origin:0 0",
            ].join(";");
            this.container.appendChild(tc);
            this.transformContainer = tc;
        }
        var w = artboardBounds.maxX - artboardBounds.minX;
        var h = artboardBounds.maxY - artboardBounds.minY;
        this.transformContainer.style.width = Math.round(w) + "px";
        this.transformContainer.style.height = Math.round(h) + "px";
        // Backing-store pixels → CSS pixels. Measured rather than 1/dpr: a canvas can be
        // stretched by CSS, or have a stale backing store after a resize, and the drawn
        // content follows the CSS box either way. Equal to 1/dpr when they match.
        var cssWidth = this.lastCanvasPositioning.width;
        var cssHeight = this.lastCanvasPositioning.height;
        var fallback = 1 / (dpr || 1);
        var sx = this.canvas.width > 0 && cssWidth > 0 ? cssWidth / this.canvas.width : fallback;
        var sy = this.canvas.height > 0 && cssHeight > 0 ? cssHeight / this.canvas.height : fallback;
        var a = forwardMat.xx * sx;
        var b = forwardMat.xy * sy;
        var c = forwardMat.yx * sx;
        var d = forwardMat.yy * sy;
        var tx = forwardMat.tx * sx;
        var ty = forwardMat.ty * sy;
        this.transformContainer.style.transform =
            "matrix(".concat(a, ",").concat(b, ",").concat(c, ",").concat(d, ",").concat(tx, ",").concat(ty, ")");
    };
    return AccessibilityOverlay;
}());

// ---------------------------------------------------------------------------
// Static helpers (module-private)
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// ARIA attribute eligibility — role sets
//
// Each set lists the Rive roles for which a given ARIA attribute is valid per
// WAI-ARIA 1.2 ("Used in roles" + "Inherits into roles"). The trait-gated
// blocks in applyAttributes check these before setting an attribute so that
// C++ nodes with unexpected trait combinations never produce invalid markup.
//
// To add a new role: append it to the relevant set(s) here — no other changes
// needed in applyAttributes.
// ---------------------------------------------------------------------------
/** aria-expanded: button, link, checkbox, switch (inherits button), tab. */
var ARIA_EXPANDED_ROLES = new Set([
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.button,
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.link,
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.checkbox,
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.switchControl,
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.tab,
]);
/**
 * aria-selected: tab is the only role in our current set that natively
 * supports it. Tab is also handled by an explicit unconditional branch in
 * applyAttributes (ARIA requires it there regardless of Selectable trait), but
 * the set still lists it so the constraint is visible in one place.
 */
var ARIA_SELECTED_ROLES = new Set([
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.tab,
]);
/** aria-checked: checkbox, radio, switch. */
var ARIA_CHECKED_ROLES = new Set([
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.checkbox,
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.radioButton,
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.switchControl,
]);
/**
 * aria-checked="mixed": checkbox only. ARIA defines checkbox as three-valued
 * (true/false/mixed) but radio and switch as two-valued (true/false), so an
 * indeterminate check state degrades to false for those roles rather than
 * emitting a value they do not support.
 */
var ARIA_MIXED_ROLES = new Set([
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.checkbox,
]);
/**
 * aria-pressed: button only. switch is a button subclass in ARIA but uses
 * aria-checked (not aria-pressed) for its on/off state — it is intentionally
 * excluded here and handled separately in the Toggleable block.
 */
var ARIA_PRESSED_ROLES = new Set([
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.button,
]);
/** aria-required: checkbox, textbox, radiogroup. */
var ARIA_REQUIRED_ROLES = new Set([
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.checkbox,
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.textField,
    _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.radioGroup,
]);
// ---------------------------------------------------------------------------
/** Style for visually-hidden description spans used with aria-describedby. */
var DESC_SPAN_STYLE = [
    "position:absolute",
    "width:1px",
    "height:1px",
    "overflow:hidden",
    "pointer-events:none",
    "left:-9999px",
].join(";");
var BASE_NODE_STYLE = [
    "position:absolute",
    "pointer-events:none",
    "box-sizing:border-box",
    "overflow:visible",
    "margin:0",
    "padding:0",
    "transform-origin: 0px 0px 0px",
    "border:none",
    "background:transparent",
    "color:transparent",
    // "list-style:none",
].join(";");
var SPAN_EXP = [
    "display:inline-block",
    "white-space:nowrap",
    "pointer-events:none",
].join(";");
/**
 * Attribute writers that skip same-value mutations. Even a no-op setAttribute
 * fires a mutation record, and whether AX layers dedupe those is
 * browser-specific — skipping the write is the only browser-proof guard.
 */
function setAttr(el, attr, value) {
    if (el.getAttribute(attr) !== value)
        el.setAttribute(attr, value);
}
function removeAttr(el, attr) {
    if (el.hasAttribute(attr))
        el.removeAttribute(attr);
}
function setBoolAttr(el, attr, value) {
    setAttr(el, attr, value ? "true" : "false");
}
/** Roles that receive click/Enter/Space action handlers. */
function isClickableRole(role) {
    switch (role) {
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.button:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.link:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.checkbox:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.switchControl:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.tab:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.radioButton:
            return true;
        default:
            return false;
    }
}
/** Roles that receive tabindex="-1" for programmatic/AT focus (not Tab order). */
function isInteractiveRole(role) {
    switch (role) {
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.button:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.link:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.checkbox:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.switchControl:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.slider:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.tab:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.radioButton:
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.textField:
            return true;
        default:
            return false;
    }
}
/**
 * A modal/alert dialog: alertDialog is always modal per WAI-ARIA, a plain
 * dialog only when the Modal state flag is set.
 */
function isModalDialogRole(role, flags) {
    return (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.alertDialog ||
        (role === _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.dialog && (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasState)(flags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticState.Modal)));
}
/** Whether a node can receive focus: an interactive role or the Focusable trait. */
function isFocusableNode(node) {
    return (isInteractiveRole(node.role) ||
        (0,_types__WEBPACK_IMPORTED_MODULE_2__.hasTrait)(node.traitFlags, _types__WEBPACK_IMPORTED_MODULE_2__.SemanticTrait.Focusable));
}
/**
 * Choose an HTML tag for a given role. Prefer native semantic elements
 * where they exist — screen readers treat them more reliably than
 * generic elements with ARIA role overrides.
 */
function tagForRole(role) {
    switch (role) {
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.link:
            return "a";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.text:
            // The outer div is the positioned AX element VoiceOver measures for its
            // highlight box. The text itself lives in a child <span> (see createElement).
            return "div";
        default:
            return "div";
    }
}
/**
 * Maps a Rive SemanticRole to an ARIA `role` attribute value.
 * Returns null for roles that don't need an explicit role attribute here
 * (e.g. text nodes use an outer div + inner span with textContent; heading
 * role is applied separately when headingLevel > 0).
 */
function ariaRoleForSemantic(role) {
    switch (role) {
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.none:
            // TODO: Role "none" removes the node from the accessibility tree. For now, setting to Group, but maybe we want to switch to "none"
            // or "presentation".
            return "group";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.button:
            return "button";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.link:
            return null; // native <a>
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.checkbox:
            return "checkbox";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.switchControl:
            return "switch";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.slider:
            return "slider";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.textField:
            return "textbox";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.image:
            return "img";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.group:
            return "group";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.list:
            return "list";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.listItem:
            return "listitem";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.tab:
            return "tab";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.tabList:
            return "tablist";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.dialog:
            return "dialog";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.alertDialog:
            return "alertdialog";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.radioGroup:
            return "radiogroup";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.radioButton:
            return "radio";
        case _types__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.text:
            // Text nodes use <span>; heading role is applied separately
            // when headingLevel > 0.
            return null;
        default:
            return null;
    }
}


/***/ }),
/* 11 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   claimKeyEvent: () => (/* binding */ claimKeyEvent),
/* harmony export */   isKeyEventClaimed: () => (/* binding */ isKeyEventClaimed)
/* harmony export */ });
var claimed = new WeakSet();
/**
 * Marks a key event as handled by a semantic overlay widget (and prevents its
 * default), so the Rive keyboard handler leaves it alone. A plain
 * `defaultPrevented` check can't tell these apart from host-page handlers.
 */
function claimKeyEvent(event) {
    event.preventDefault();
    claimed.add(event);
}
function isKeyEventClaimed(event) {
    return claimed.has(event);
}


/***/ }),
/* 12 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   canvasOffset: () => (/* binding */ canvasOffset)
/* harmony export */ });
/**
 * Canvas offset within its offsetParent, minus the scroll of ancestors in between (they
 * move the canvas, not absolutely positioned siblings).
 */
function canvasOffset(canvas) {
    var top = canvas.offsetTop;
    var left = canvas.offsetLeft;
    var offsetParent = canvas.offsetParent;
    if (!offsetParent)
        return { top: top, left: left };
    for (var el = canvas.parentElement; el && el !== offsetParent; el = el.parentElement) {
        top -= el.scrollTop;
        left -= el.scrollLeft;
    }
    return { top: top, left: left };
}


/***/ }),
/* 13 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AudioAssetWrapper: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.AudioAssetWrapper),
/* harmony export */   AudioWrapper: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.AudioWrapper),
/* harmony export */   BLANK_URL: () => (/* reexport safe */ _sanitizeUrl__WEBPACK_IMPORTED_MODULE_3__.BLANK_URL),
/* harmony export */   CustomFileAssetLoaderWrapper: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.CustomFileAssetLoaderWrapper),
/* harmony export */   FileAssetWrapper: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.FileAssetWrapper),
/* harmony export */   FileFinalizer: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.FileFinalizer),
/* harmony export */   FocusSessionState: () => (/* reexport safe */ _registerKeyboardInteractions__WEBPACK_IMPORTED_MODULE_1__.FocusSessionState),
/* harmony export */   FontAssetWrapper: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.FontAssetWrapper),
/* harmony export */   FontWrapper: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.FontWrapper),
/* harmony export */   GamepadInteractions: () => (/* reexport safe */ _gamepadInteractions__WEBPACK_IMPORTED_MODULE_2__.GamepadInteractions),
/* harmony export */   ImageAssetWrapper: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.ImageAssetWrapper),
/* harmony export */   ImageWrapper: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.ImageWrapper),
/* harmony export */   KeyboardInteractions: () => (/* reexport safe */ _registerKeyboardInteractions__WEBPACK_IMPORTED_MODULE_1__.KeyboardInteractions),
/* harmony export */   RiveFont: () => (/* reexport safe */ _riveFont__WEBPACK_IMPORTED_MODULE_5__.RiveFont),
/* harmony export */   createFinalization: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.createFinalization),
/* harmony export */   finalizationRegistry: () => (/* reexport safe */ _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__.finalizationRegistry),
/* harmony export */   registerTouchInteractions: () => (/* reexport safe */ _registerTouchInteractions__WEBPACK_IMPORTED_MODULE_0__.registerTouchInteractions),
/* harmony export */   sanitizeUrl: () => (/* reexport safe */ _sanitizeUrl__WEBPACK_IMPORTED_MODULE_3__.sanitizeUrl)
/* harmony export */ });
/* harmony import */ var _registerTouchInteractions__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(14);
/* harmony import */ var _registerKeyboardInteractions__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(16);
/* harmony import */ var _gamepadInteractions__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(19);
/* harmony import */ var _sanitizeUrl__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(21);
/* harmony import */ var _finalizationRegistry__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(22);
/* harmony import */ var _riveFont__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(23);








/***/ }),
/* 14 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   registerTouchInteractions: () => (/* binding */ registerTouchInteractions)
/* harmony export */ });
/* harmony import */ var _wheelMomentum__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(15);
var _this = undefined;

// A detented wheel reports lines; the runtime wants pixels.
var PIXELS_PER_LINE = 16;
// ScrollPhase.update and ScrollPhase.momentum. The DOM reports no gesture
// phase, so the runtime closes the gesture once it goes quiet.
var SCROLL_PHASE_UPDATE = 1;
var SCROLL_PHASE_MOMENTUM = 3;
/**
 * Pointer state per canvas. It outlives a single registration, because Rive
 * re-registers the listeners (on play and pause) while a finger can still be
 * down, or between a right press and its context menu event.
 */
var touchStateByCanvas = new WeakMap();
/**
 * Extracts ClientCoordinates from a TouchList, respecting multi-touch vs.
 * single-touch mode. In single-touch mode, only the touch matching
 * primaryTouchId is returned (or the first touch when primaryTouchId is null).
 */
var getTouchCoordinates = function (changedTouches, enableMultiTouch, primaryTouchId) {
    var _a;
    var coordinates = [];
    if (enableMultiTouch) {
        for (var i = 0; i < changedTouches.length; i++) {
            var touch = changedTouches[i];
            coordinates.push({
                clientX: touch.clientX,
                clientY: touch.clientY,
                identifier: touch.identifier,
            });
        }
    }
    else {
        // In "single-touch mode", only track the primary finger identified at touchstart.
        // Search changedTouches for the touch matching the recorded primary touch identifier, or (on initial touchstart)
        // take the first available touch identifier.
        var primaryTouch = primaryTouchId !== null
            ? (_a = Array.from(changedTouches).find(function (t) { return t.identifier === primaryTouchId; })) !== null && _a !== void 0 ? _a : null
            : changedTouches[0];
        if (primaryTouch) {
            coordinates.push({
                clientX: primaryTouch.clientX,
                clientY: primaryTouch.clientY,
                identifier: primaryTouch.identifier,
            });
        }
    }
    return coordinates;
};
/** Rive's PointerButton values, which differ from the DOM's MouseEvent.button. */
var RivePointerButton = {
    primary: 0,
    secondary: 1,
    middle: 2,
};
/**
 * The runtime's PointerButton for each DOM MouseEvent.button (left 0,
 * middle 1, right 2), which numbers middle and right the other way round.
 */
var DOM_TO_POINTER_BUTTON = [
    RivePointerButton.primary, // DOM 0: left
    RivePointerButton.middle, // DOM 1: middle
    RivePointerButton.secondary, // DOM 2: right
];
/**
 * The pointer button a press or release is for, as the runtime numbers them.
 * Touch is always primary. Null for buttons a listener can't be bound to, such
 * as back and forward.
 */
var pointerButtonOf = function (event) {
    var _a;
    return event instanceof MouseEvent
        ? ((_a = DOM_TO_POINTER_BUTTON[event.button]) !== null && _a !== void 0 ? _a : null)
        : RivePointerButton.primary;
};
/**
 * Returns the clientX and clientY properties from touch or mouse events. Also
 * calls preventDefault() on the event if it is a touchstart or touchmove to prevent
 * scrolling the page on mobile devices
 * @param event - Either a TouchEvent or a MouseEvent
 * @param isTouchScrollEnabled - Whether touch scrolling is enabled
 * @param enableMultiTouch - Whether to process multiple simultaneous touches
 * @param primaryTouchId - When working with single touches, only process the touch
 *   with this identifier. Pass null to accept any touch (used during touchstart to
 *   capture the first finger down).
 * @returns - Coordinates of the clientX and clientY properties from the touch/mouse event
 */
var getClientCoordinates = function (event, isTouchScrollEnabled, enableMultiTouch, primaryTouchId) {
    var _a;
    var touchEvent = event;
    if ((_a = touchEvent.changedTouches) === null || _a === void 0 ? void 0 : _a.length) {
        // This flag, if false, prevents touch events on the canvas default behavior
        // which may prevent scrolling if a drag motion on the canvas is performed
        if (!isTouchScrollEnabled && ["touchstart", "touchmove"].includes(event.type)) {
            event.preventDefault();
        }
        return getTouchCoordinates(touchEvent.changedTouches, enableMultiTouch, primaryTouchId);
    }
    return [
        {
            clientX: event.clientX,
            clientY: event.clientY,
            identifier: 0,
        },
    ];
};
/**
 * Registers mouse move/up/down and wheel callback handlers on the canvas to send meaningful
 * coordinates to the state machine pointer move/up/down/scroll functions based on cursor
 * interaction
 */
var registerTouchInteractions = function (_a) {
    var _b;
    var canvas = _a.canvas, artboard = _a.artboard, _c = _a.stateMachines, stateMachines = _c === void 0 ? [] : _c, renderer = _a.renderer, rive = _a.rive, fit = _a.fit, alignment = _a.alignment, _d = _a.isTouchScrollEnabled, isTouchScrollEnabled = _d === void 0 ? false : _d, _e = _a.dispatchPointerExit, dispatchPointerExit = _e === void 0 ? true : _e, _f = _a.enableMultiTouch, enableMultiTouch = _f === void 0 ? false : _f, _g = _a.layoutScaleFactor, layoutScaleFactor = _g === void 0 ? 1.0 : _g, advanceAndDrain = _a.advanceAndDrain, wake = _a.wake, summonKeyboard = _a.summonKeyboard, isTextProxyFocused = _a.isTextProxyFocused;
    if (!canvas ||
        !stateMachines.length ||
        !renderer ||
        !rive ||
        !artboard ||
        typeof window === "undefined") {
        return null;
    }
    // A gesture latched before the previous listeners came down (a pause, say)
    // never reached its idle timeout, and would take the next wheel wherever
    // it lands. These instances are live here; at teardown they may not be.
    for (var _i = 0, stateMachines_1 = stateMachines; _i < stateMachines_1.length; _i++) {
        var stateMachine = stateMachines_1[_i];
        stateMachine.cancelScroll();
    }
    /**
     * After a touchend event, some browsers may fire synthetic mouse events
     * (mouseover, mousedown, mousemove, mouseup) if the touch interaction did not cause
     * any default action (such as scrolling).
     *
     * This is done to simulate the behavior of a mouse for applications that do not support
     * touch events.
     *
     * We're keeping track of the previous event to not send the synthetic mouse events if the
     * touch event was a click (touchstart -> touchend).
     *
     * Emulated events only occur when `isTouchScrollEnabled` is true; when false,
     * touchstart is default-prevented, which suppresses them.
     * Emulated mousedown is prevented while the proxy is focused, or it would blur it and
     * drop the keyboard.
     **/
    var _prevEventType = null;
    var _syntheticEventsActive = false;
    /**
     * primaryTouchId: when enableMultiTouch is false ("single-touch mode"),
     * we track the identifier of the first finger that touched down. All
     * subsequent touch events are filtered to this identifier so that a second
     * finger moving cannot displace the tracked pointer position. Reset to null
     * when the primary finger lifts (or touchcancel is called).
     *
     * touches: a cancel may report no position, or none at all for some
     * touches, so it ends them where they were last seen.
     */
    var _touchState = (_b = touchStateByCanvas.get(canvas)) !== null && _b !== void 0 ? _b : {
        touches: new Map(),
        primaryTouchId: null,
        secondaryPressTaken: false,
    };
    touchStateByCanvas.set(canvas, _touchState);
    var _activeTouches = _touchState.touches;
    /**
     * A finger can lift while no listeners are registered (after stop(), say),
     * so its touchend never arrives. A touchstart or touchmove lists every
     * finger still down in `touches`; forget the rest.
     */
    var forgetLiftedTouches = function (_a) {
        var _b;
        var touches = _a.touches, changedTouches = _a.changedTouches;
        if (!touches) {
            return;
        }
        var down = new Set();
        for (var i = 0; i < touches.length; i++) {
            down.add(touches[i].identifier);
        }
        for (var i = 0; i < ((_b = changedTouches === null || changedTouches === void 0 ? void 0 : changedTouches.length) !== null && _b !== void 0 ? _b : 0); i++) {
            down.add(changedTouches[i].identifier);
        }
        _activeTouches.forEach(function (_, identifier) {
            if (!down.has(identifier)) {
                _activeTouches.delete(identifier);
            }
        });
        if (_touchState.primaryTouchId !== null &&
            !down.has(_touchState.primaryTouchId)) {
            _touchState.primaryTouchId = null;
        }
    };
    /**
     * Maps client-space points into Artboard space through the fit and alignment
     * of the canvas.
     */
    var mapToArtboard = function (boundingRect, points) {
        var forwardMatrix = rive.computeAlignment(fit, alignment, {
            minX: 0,
            minY: 0,
            maxX: boundingRect.width,
            maxY: boundingRect.height,
        }, artboard.bounds, layoutScaleFactor);
        var invertedMatrix = new rive.Mat2D();
        forwardMatrix.invert(invertedMatrix);
        var mapped = points.map(function (_a) {
            var clientX = _a.clientX, clientY = _a.clientY;
            var canvasX = clientX - boundingRect.left;
            var canvasY = clientY - boundingRect.top;
            var canvasCoordinatesVector = new rive.Vec2D(canvasX, canvasY);
            var transformedVector = rive.mapXY(invertedMatrix, canvasCoordinatesVector);
            var point = { x: transformedVector.x(), y: transformedVector.y() };
            transformedVector.delete();
            canvasCoordinatesVector.delete();
            return point;
        });
        invertedMatrix.delete();
        forwardMatrix.delete();
        return mapped;
    };
    var processEventCallback = function (event) {
        var _a, _b;
        // Exit early out of all synthetic mouse events
        // https://stackoverflow.com/questions/9656990/how-to-prevent-simulated-mouse-events-in-mobile-browsers
        // https://stackoverflow.com/questions/25572070/javascript-touchend-versus-click-dilemma
        if (_syntheticEventsActive && event instanceof MouseEvent) {
            if (event.type === "mousedown" && (isTextProxyFocused === null || isTextProxyFocused === void 0 ? void 0 : isTextProxyFocused())) {
                event.preventDefault();
            }
            // Synthetic event finished
            if (event.type == "mouseup") {
                _syntheticEventsActive = false;
            }
            return;
        }
        // Test if it's a "touch click". This could cause the browser to send
        // synthetic mouse events.
        _syntheticEventsActive =
            isTouchScrollEnabled &&
                event.type === "touchend" &&
                _prevEventType === "touchstart";
        _prevEventType = event.type;
        var boundingRect = event.currentTarget.getBoundingClientRect();
        if (event.type === "touchstart" || event.type === "touchmove") {
            forgetLiftedTouches(event);
        }
        // On touchstart in single-touch mode, record the first new finger as the primary
        // touch if we aren't already tracking one.
        if (!enableMultiTouch && event.type === "touchstart" && _touchState.primaryTouchId === null) {
            var firstTouch = (_a = event.changedTouches) === null || _a === void 0 ? void 0 : _a[0];
            if (firstTouch) {
                _touchState.primaryTouchId = firstTouch.identifier;
            }
        }
        var coordinateSets = getClientCoordinates(event, isTouchScrollEnabled, enableMultiTouch, enableMultiTouch ? null : _touchState.primaryTouchId);
        var positionedSets = coordinateSets.filter(function (coordinateSet) { return coordinateSet.clientX || coordinateSet.clientY; });
        mapToArtboard(boundingRect, positionedSets).forEach(function (point, i) {
            positionedSets[i].transformedX = point.x;
            positionedSets[i].transformedY = point.y;
        });
        // Only a touchstart the scene saw starts tracking a touch, so a finger
        // that single-touch mode ignored can never be ended by a cancel. Any
        // finger that lifts stops being tracked, whether or not the scene saw it.
        if (event.type === "touchend") {
            var lifted = (_b = event.changedTouches) !== null && _b !== void 0 ? _b : [];
            for (var i = 0; i < lifted.length; i++) {
                _activeTouches.delete(lifted[i].identifier);
            }
        }
        else if (event.type === "touchstart" || event.type === "touchmove") {
            coordinateSets.forEach(function (_a) {
                var clientX = _a.clientX, clientY = _a.clientY, identifier = _a.identifier;
                var tracked = _activeTouches.has(identifier);
                if (event.type === "touchstart" && !tracked) {
                    _activeTouches.set(identifier, { clientX: clientX, clientY: clientY });
                }
                else if (tracked && (clientX || clientY)) {
                    _activeTouches.set(identifier, { clientX: clientX, clientY: clientY });
                }
            });
        }
        var button = pointerButtonOf(event);
        switch (event.type) {
            /**
             * There's a 2px buffer for a hitRadius when translating the pointer coordinates
             * down to the state machine. In cases where the hitbox is about that much away
             * from the Artboard border, we don't have exact precision on determining pointer
             * exit. We're therefore adding to the translated coordinates on mouseout of a canvas
             * to ensure that we report the mouse has truly exited the hitarea.
             * https://github.com/rive-app/rive-cpp/blob/master/src/animation/state_machine_instance.cpp#L336
             *
             */
            case "mouseout":
                var _loop_1 = function (stateMachine) {
                    if (dispatchPointerExit) {
                        coordinateSets.forEach(function (coordinateSet) {
                            stateMachine.pointerExit(coordinateSet.transformedX, coordinateSet.transformedY, coordinateSet.identifier);
                        });
                    }
                    else {
                        coordinateSets.forEach(function (coordinateSet) {
                            stateMachine.pointerMove(coordinateSet.transformedX, coordinateSet.transformedY, coordinateSet.identifier);
                        });
                    }
                };
                for (var _i = 0, stateMachines_2 = stateMachines; _i < stateMachines_2.length; _i++) {
                    var stateMachine = stateMachines_2[_i];
                    _loop_1(stateMachine);
                }
                wake === null || wake === void 0 ? void 0 : wake();
                break;
            // Pointer moving/hovering on the canvas
            case "touchmove":
            case "mouseover":
            case "mousemove": {
                var _loop_2 = function (stateMachine) {
                    coordinateSets.forEach(function (coordinateSet) {
                        stateMachine.pointerMove(coordinateSet.transformedX, coordinateSet.transformedY, coordinateSet.identifier);
                    });
                };
                for (var _c = 0, stateMachines_3 = stateMachines; _c < stateMachines_3.length; _c++) {
                    var stateMachine = stateMachines_3[_c];
                    _loop_2(stateMachine);
                }
                wake === null || wake === void 0 ? void 0 : wake();
                break;
            }
            // Pointer click initiated but not released yet on the canvas
            case "touchstart":
            case "mousedown": {
                if (button === null) {
                    break;
                }
                _touchState.secondaryPressTaken = false;
                var _loop_3 = function (stateMachine) {
                    coordinateSets.forEach(function (_a) {
                        var transformedX = _a.transformedX, transformedY = _a.transformedY, identifier = _a.identifier;
                        // Another button's press goes only where something listens for
                        // it. Elsewhere it belongs to the browser, whose context menu
                        // can keep the release, and would hold the pointer down.
                        if (button !== RivePointerButton.primary &&
                            !stateMachine.listensToButtonAt(transformedX, transformedY, button)) {
                            return;
                        }
                        stateMachine.pointerDown(transformedX, transformedY, identifier, button);
                        _touchState.secondaryPressTaken || (_touchState.secondaryPressTaken = button === RivePointerButton.secondary);
                    });
                };
                for (var _d = 0, stateMachines_4 = stateMachines; _d < stateMachines_4.length; _d++) {
                    var stateMachine = stateMachines_4[_d];
                    _loop_3(stateMachine);
                }
                // Advance the state machine immediately so pointer down(s) takes effect synchronously
                advanceAndDrain(0, { pointerDown: true });
                break;
            }
            // Pointer click released on the canvas
            case "touchend": {
                var _loop_4 = function (stateMachine) {
                    coordinateSets.forEach(function (coordinateSet) {
                        stateMachine.pointerUp(coordinateSet.transformedX, coordinateSet.transformedY, coordinateSet.identifier);
                        stateMachine.pointerExit(coordinateSet.transformedX, coordinateSet.transformedY, coordinateSet.identifier);
                    });
                };
                for (var _e = 0, stateMachines_5 = stateMachines; _e < stateMachines_5.length; _e++) {
                    var stateMachine = stateMachines_5[_e];
                    _loop_4(stateMachine);
                }
                // Advance the state machine immediately so pointer up(s) takes effect synchronously
                advanceAndDrain(0);
                // Still inside the touch gesture — summon the keyboard if the tap focused a
                // text input
                summonKeyboard === null || summonKeyboard === void 0 ? void 0 : summonKeyboard();
                // Release the primary touch lock once that finger lifts so the next
                // touchstart can claim a new primary finger.
                if (!enableMultiTouch &&
                    coordinateSets.some(function (c) { return c.identifier === _touchState.primaryTouchId; })) {
                    _touchState.primaryTouchId = null;
                }
                break;
            }
            case "mouseup": {
                if (button === null) {
                    break;
                }
                var _loop_5 = function (stateMachine) {
                    coordinateSets.forEach(function (coordinateSet) {
                        stateMachine.pointerUp(coordinateSet.transformedX, coordinateSet.transformedY, coordinateSet.identifier, button);
                    });
                };
                for (var _f = 0, stateMachines_6 = stateMachines; _f < stateMachines_6.length; _f++) {
                    var stateMachine = stateMachines_6[_f];
                    _loop_5(stateMachine);
                }
                // Advance the state machine immediately so pointer up(s) takes effect synchronously
                advanceAndDrain(0);
                summonKeyboard === null || summonKeyboard === void 0 ? void 0 : summonKeyboard();
                break;
            }
            default:
        }
    };
    /**
     * The browser cancels a touch when the system takes the gesture: a home
     * indicator or edge swipe, an app switch, an alert. Each cancelled touch
     * gets pointerUp then pointerExit, like a lifted finger, so anything
     * waiting for the release doesn't stay pressed. It skips the tap-only side
     * effects (keyboard, emulated mouse events). A page scroll does not cancel
     * the touch in iOS Safari or Android Chrome (it ends with a touchend), so
     * this holds with touch scrolling enabled too.
     */
    var touchCancelCallback = function (event) {
        var _a, _b;
        var cancelled = new Set();
        var changedTouches = (_a = event.changedTouches) !== null && _a !== void 0 ? _a : [];
        for (var i = 0; i < changedTouches.length; i++) {
            var _c = changedTouches[i], identifier = _c.identifier, clientX = _c.clientX, clientY = _c.clientY;
            // Touches the scene never saw (a secondary finger in single-touch
            // mode, or one that already ended) are not tracked.
            if (!_activeTouches.has(identifier)) {
                continue;
            }
            cancelled.add(identifier);
            if (clientX || clientY) {
                _activeTouches.set(identifier, { clientX: clientX, clientY: clientY });
            }
        }
        // A cancel can name only some of the touches, or none. `touches` lists
        // every finger still down, so end any tracked touch missing from it.
        var down = new Set();
        var touches = (_b = event.touches) !== null && _b !== void 0 ? _b : [];
        for (var i = 0; i < touches.length; i++) {
            down.add(touches[i].identifier);
        }
        _activeTouches.forEach(function (_, identifier) {
            if (!down.has(identifier)) {
                cancelled.add(identifier);
            }
        });
        if (_touchState.primaryTouchId === null ||
            cancelled.has(_touchState.primaryTouchId)) {
            _touchState.primaryTouchId = null;
        }
        if (!cancelled.size) {
            return;
        }
        var identifiers = Array.from(cancelled);
        var points = mapToArtboard(event.currentTarget.getBoundingClientRect(), identifiers.map(function (identifier) { return _activeTouches.get(identifier); }));
        identifiers.forEach(function (identifier) { return _activeTouches.delete(identifier); });
        var _loop_6 = function (stateMachine) {
            identifiers.forEach(function (identifier, i) {
                var _a = points[i], x = _a.x, y = _a.y;
                stateMachine.pointerUp(x, y, identifier);
                stateMachine.pointerExit(x, y, identifier);
            });
        };
        for (var _i = 0, stateMachines_7 = stateMachines; _i < stateMachines_7.length; _i++) {
            var stateMachine = stateMachines_7[_i];
            _loop_6(stateMachine);
        }
        // Advance immediately so the release takes effect synchronously
        advanceAndDrain(0);
    };
    /**
     * Keeps the browser's context menu from opening where the content listens
     * to the secondary button, so a right click there goes to Rive alone.
     * Elsewhere the menu opens as usual.
     */
    var contextMenuCallback = function (event) {
        // The press may have moved or hidden its listener before this event, so
        // a right press Rive took keeps the menu closed even with nothing there now.
        if (_touchState.secondaryPressTaken) {
            _touchState.secondaryPressTaken = false;
            event.preventDefault();
            return;
        }
        var point = mapToArtboard(event.currentTarget.getBoundingClientRect(), [event])[0];
        if (stateMachines.some(function (stateMachine) {
            return stateMachine.listensToButtonAt(point.x, point.y, RivePointerButton.secondary);
        })) {
            event.preventDefault();
        }
    };
    /**
     * Forwards wheel and trackpad scrolling to the state machines. The page keeps
     * the wheel unless a scroll view actually moves, so it still scrolls when
     * Rive has nothing to scroll or a view sits at its edge.
     */
    var wheelMomentum = new _wheelMomentum__WEBPACK_IMPORTED_MODULE_0__.WheelMomentumDetector();
    var wheelCallback = function (event) {
        // Pinch zoom arrives as a ctrl+wheel and belongs to the page. A wheel that
        // can't be cancelled is part of a sequence the page is already scrolling;
        // taking it too would move both.
        if (event.ctrlKey || !event.cancelable) {
            wheelMomentum.reset();
            return;
        }
        // Read before the deltas: Firefox reports pixels once a delta has been
        // read first.
        var deltaMode = event.deltaMode;
        var deltaX = event.deltaX;
        var deltaY = event.deltaY;
        // Shift+wheel scrolls sideways. Most browsers already report it on the x
        // axis; a vertical-only view would decline it on y.
        if (event.shiftKey && !deltaX) {
            deltaX = deltaY;
            deltaY = 0;
        }
        var boundingRect = event.currentTarget.getBoundingClientRect();
        // A page is the canvas's visible size, the nearest the host can get to the
        // scroll view's own.
        var toPixelsX = deltaMode === WheelEvent.DOM_DELTA_LINE
            ? PIXELS_PER_LINE
            : deltaMode === WheelEvent.DOM_DELTA_PAGE
                ? boundingRect.width
                : 1;
        var toPixelsY = deltaMode === WheelEvent.DOM_DELTA_LINE
            ? PIXELS_PER_LINE
            : deltaMode === WheelEvent.DOM_DELTA_PAGE
                ? boundingRect.height
                : 1;
        // The DOM reports how far to scroll; the runtime wants how far content
        // travels.
        var scrollX = -deltaX * toPixelsX;
        var scrollY = -deltaY * toPixelsY;
        if (!scrollX && !scrollY) {
            return;
        }
        // Mapping both ends of the delta keeps only the scale of the fit.
        var _a = mapToArtboard(boundingRect, [
            { clientX: event.clientX, clientY: event.clientY },
            { clientX: event.clientX + scrollX, clientY: event.clientY + scrollY },
        ]), position = _a[0], moved = _a[1];
        // The DOM never says whether a pixel delta came from a trackpad, so it
        // counts as precise either way, as it does in the browser's own scrolling.
        var precise = deltaMode === WheelEvent.DOM_DELTA_PIXEL;
        var timeStamp = event.timeStamp / 1000;
        // Momentum bounces at the end of a scroll view; the fingers stretch it.
        var phase = SCROLL_PHASE_UPDATE;
        if (!precise) {
            wheelMomentum.reset();
        }
        else if (wheelMomentum.isMomentum(event, deltaX, deltaY)) {
            phase = SCROLL_PHASE_MOMENTUM;
        }
        // A latched state machine owns the rest of its gesture, even past its edge.
        var latched = stateMachines.filter(function (sm) { return sm.hasScrollLatch(); });
        var ordered = latched.concat(stateMachines.filter(function (sm) { return latched.indexOf(sm) === -1; }));
        var consumed = ordered.some(function (stateMachine) {
            return stateMachine.pointerScroll(position.x, position.y, moved.x - position.x, moved.y - position.y, phase, precise, timeStamp, 0) !== 0;
        });
        if (!consumed) {
            return;
        }
        event.preventDefault();
        // Advance now so the scroll lands on the next frame drawn.
        advanceAndDrain(0);
    };
    var callback = processEventCallback.bind(_this);
    canvas.addEventListener("mouseover", callback);
    canvas.addEventListener("mouseout", callback);
    canvas.addEventListener("mousemove", callback);
    canvas.addEventListener("mousedown", callback);
    canvas.addEventListener("mouseup", callback);
    canvas.addEventListener("touchmove", callback, {
        passive: isTouchScrollEnabled,
    });
    canvas.addEventListener("touchstart", callback, {
        passive: isTouchScrollEnabled,
    });
    canvas.addEventListener("touchend", callback);
    canvas.addEventListener("touchcancel", touchCancelCallback);
    canvas.addEventListener("contextmenu", contextMenuCallback);
    // Not passive, or preventDefault could not keep the page from scrolling.
    canvas.addEventListener("wheel", wheelCallback, { passive: false });
    return function () {
        canvas.removeEventListener("mouseover", callback);
        canvas.removeEventListener("mouseout", callback);
        canvas.removeEventListener("mousemove", callback);
        canvas.removeEventListener("mousedown", callback);
        canvas.removeEventListener("mouseup", callback);
        canvas.removeEventListener("touchmove", callback);
        canvas.removeEventListener("touchstart", callback);
        canvas.removeEventListener("touchend", callback);
        canvas.removeEventListener("touchcancel", touchCancelCallback);
        canvas.removeEventListener("contextmenu", contextMenuCallback);
        canvas.removeEventListener("wheel", wheelCallback);
    };
};


/***/ }),
/* 15 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   WheelMomentumDetector: () => (/* binding */ WheelMomentumDetector)
/* harmony export */ });
// The runtime closes a scroll gesture after this long without events.
var GESTURE_GAP_MS = 100;
// Falls, and how far below the peak, before a stream counts as momentum.
var FALLING_EVENTS = 3;
var FALL_FROM_PEAK = 0.15;
// Rises in a row that mean fingers. One alone is two merged events.
var RISING_EVENTS = 2;
// Pixel deltas arrive rounded.
var JITTER = 1;
// Assumed slowest share momentum loses a second; a delta held longer is fingers.
var SLOWEST_DECAY = 0.6;
var HOLD_MARGIN = 1.5;
var SHORTEST_HOLD_MS = 50;
/** Tells the platform's momentum from the fingers in pixel wheel events. */
var WheelMomentumDetector = /** @class */ (function () {
    function WheelMomentumDetector() {
        this.lastTime = -Infinity;
        this.lastX = 0;
        this.lastY = 0;
        // The lowest delta since the last rise, and the peak it fell from.
        this.base = 0;
        this.peak = 0;
        this.falls = 0;
        this.rises = 0;
        this.heldSince = 0;
        this.momentum = false;
    }
    WheelMomentumDetector.prototype.reset = function () {
        this.lastTime = -Infinity;
        this.momentum = false;
    };
    WheelMomentumDetector.prototype.isMomentum = function (event, deltaX, deltaY) {
        // Browsers with WheelEvent.momentum know; the rest leave it to the deltas.
        if ("momentum" in event) {
            return event.momentum === true;
        }
        // Each axis rounds on its own, so the larger one is the size.
        var size = Math.max(Math.abs(deltaX), Math.abs(deltaY));
        var time = event.timeStamp;
        var newGesture = time - this.lastTime > GESTURE_GAP_MS ||
            deltaX * this.lastX + deltaY * this.lastY < 0;
        this.lastTime = time;
        this.lastX = deltaX;
        this.lastY = deltaY;
        if (newGesture) {
            this.restart(size, time);
            return false;
        }
        if (size > this.base + JITTER) {
            if (++this.rises >= RISING_EVENTS) {
                this.restart(size, time);
            }
            return this.momentum;
        }
        this.rises = 0;
        var longestHold = (HOLD_MARGIN * 1000) / (SLOWEST_DECAY * size);
        if (size < this.base) {
            this.falls++;
            this.base = size;
            this.heldSince = time;
        }
        else if (time - this.heldSince >
            Math.max(SHORTEST_HOLD_MS, longestHold)) {
            this.restart(size, time);
        }
        if (this.falls >= FALLING_EVENTS &&
            size <= this.peak - Math.max(2 * JITTER, FALL_FROM_PEAK * this.peak)) {
            this.momentum = true;
        }
        return this.momentum;
    };
    WheelMomentumDetector.prototype.restart = function (size, time) {
        this.base = this.peak = size;
        this.falls = this.rises = 0;
        this.heldSince = time;
        this.momentum = false;
    };
    return WheelMomentumDetector;
}());



/***/ }),
/* 16 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   FocusSessionState: () => (/* binding */ FocusSessionState),
/* harmony export */   KeyboardInteractions: () => (/* binding */ KeyboardInteractions)
/* harmony export */ });
/* harmony import */ var _keyMap__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(17);
/* harmony import */ var _semantics_claimedKeyEvents__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(11);
/* harmony import */ var _textInputProxy__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(18);



/**
 * Defaults suppressed while typing (scroll/navigate/submit). Tab is traversal's; proxy
 * Space returns earlier as a printable.
 */
var EDITING_NAV_CODES = new Set([
    "Space",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Backspace",
    "Delete",
    "Home",
    "End",
    "Enter",
    "NumpadEnter",
]);
/** A keystroke that types a character (not a Ctrl/Cmd shortcut). */
function isPrintable(event) {
    return event.key.length === 1 && !event.ctrlKey && !event.metaKey;
}
function isArrowKey(key) {
    return (key === _keyMap__WEBPACK_IMPORTED_MODULE_0__.Key.left || key === _keyMap__WEBPACK_IMPORTED_MODULE_0__.Key.right || key === _keyMap__WEBPACK_IMPORTED_MODULE_0__.Key.up || key === _keyMap__WEBPACK_IMPORTED_MODULE_0__.Key.down);
}
/**
 * Alt/Ctrl/Meta arrows are browser/OS shortcuts (Alt+Left = back, Cmd+Arrow, etc.).
 * Shift is allowed: it is the spatial-navigation chord in Vivaldi/Opera.
 */
function hasShortcutModifier(event) {
    return event.altKey || event.ctrlKey || event.metaKey;
}
/**
 * Tracks the relationship between DOM focus inside this Rive focus domain (canvas or semantic overlay)
 * and Rive's internal focus for the current focus session.
 *
 * NotFocused   — DOM focus left the domain, Rive released focus internally, or Tab walked
 *                off the end of the tree. Keyboard input isn't ours, so Tab is ignored and
 *                reaches the next page element.
 * EntryPending — DOM focus is inside the domain but Rive holds no node yet, so the next Tab
 *                enters the focus tree. Set by pointer focus on the canvas, by assistive technology (AT) focus landing
 *                in the overlay, and by keyboard focus whose entry attempt found no eligible node.
 * RiveFocused  — a Rive node holds focus. Tab/Shift+Tab route to the Rive focus manager and stay
 *                inside the domain until either Rive reports focus ended (pollFocusState) or
 *                Tab walks off the edge of the tree (focusNext()/focusPrevious() returns false and
 *                Rive no longer holds focus).
 *
 * Keyboard focus on the canvas enters the tree immediately: onCanvasFocus infers direction from
 * where focus came from and goes straight to RiveFocused when a node accepts.
 */
var FocusSessionState;
(function (FocusSessionState) {
    FocusSessionState["NotFocused"] = "notFocused";
    FocusSessionState["EntryPending"] = "entryPending";
    FocusSessionState["RiveFocused"] = "riveFocused";
})(FocusSessionState || (FocusSessionState = {}));
/**
 * Manages keyboard and DOM focus interactions for Rive's focus domain (<canvas>, semantic
 * overlay, text input proxy). Owns the proxy and the text input session state.
 * Because keyboard events can apply on either part of the domain, we need to track what events we should
 * handle/intercept, and when to release focus back to the page outside of the domain.
 *
 * Tracks the canvas focus session state (focusSessionState) and routes
 * Tab/Shift+Tab to the Rive state machine's focus manager. Exposes shared
 * state as properties so the Rive render loop can read them directly.
 */
var KeyboardInteractions = /** @class */ (function () {
    function KeyboardInteractions(_a) {
        var canvas = _a.canvas, stateMachine = _a.stateMachine, hasFocusNodes = _a.hasFocusNodes, getOverlayElement = _a.getOverlayElement, onInput = _a.onInput;
        var _this = this;
        var _b, _c;
        this.focusSessionState = FocusSessionState.NotFocused;
        /** Whether the canvas currently has browser DOM focus. */
        this.canvasHasFocus = false;
        /** After Tab exits the last Rive node, ignore keydowns until focus re-enters the focus domain. */
        this.focusDomainReleased = false;
        /** Overlay element currently wired with focusin/keydown listeners, if any. */
        this.currentOverlayElement = null;
        /** Codes whose keydown an overlay widget took, so their keyup is skipped too. */
        this.claimedKeyCodes = new Set();
        this.textInputSessionActive = false;
        /**
         * The proxy is always empty: copy Rive's selection; always preventDefault.
         */
        this.onCopy = function (event) {
            var _a;
            event.preventDefault();
            var selected = _this.mainSm.selectedText();
            if (selected)
                (_a = event.clipboardData) === null || _a === void 0 ? void 0 : _a.setData("text/plain", selected);
        };
        /**
         * Handles the canvas gaining browser focus. The behavior differs based on how focus was gained -
         *
         * Pointer-driven focus: the canvas now has focus but Rive holds nothing yet, so we move to EntryPending — this lets the
         * next Tab enter the focus tree even when the focus is pointer-driven
         *
         * Keyboard-driven focus: we enter the Rive focus tree immediately once canvas gains focus.
         * The direction is inferred from where focus came from: an element before the canvas in DOM order
         * means a forward Tab (focusNext), one after means a Shift+Tab (focusPrevious). :focus-visible
         * gates this so a click doesn't yank Rive focus to the first node on the focus event itself.
         */
        this.onCanvasFocus = function (event) {
            _this.onInput();
            _this.syncOverlayListener();
            _this.canvasHasFocus = true;
            _this.focusDomainReleased = false;
            if (_this.isInFocusDomain(event.relatedTarget) ||
                !_this.hasFocusNodes ||
                _this.mainSm.focusState().hasFocus) {
                return;
            }
            _this.focusSessionState = FocusSessionState.EntryPending;
            // Pointer focus waits for the user's next Tab (handled in onKeyDown). Keyboard focus enters now.
            if (!_this.isKeyboardDrivenFocus())
                return;
            var forward = _this.cameFromBeforeCanvas(event.relatedTarget);
            if (forward ? _this.mainSm.focusNext() : _this.mainSm.focusPrevious()) {
                _this.focusSessionState = FocusSessionState.RiveFocused;
            }
        };
        /**
         * Marks internal state that the canvas has lost DOM focus. Do not actually clear
         * Rive focus though if:
         * 1. DOM focus is still within Rive domain (i.e., semantic overlay)
         * 2. Document just lost focus (i.e. tab switching)
         *
         * When we're not in either of those buckets, it's safe to call `clearFocus()` on the SMI.
         */
        this.onCanvasBlur = function (event) {
            _this.onInput();
            // Must stay before the state reset because beginTextInputSession sets the session state and
            // then focuses the proxy, which synchronously blurs the canvas.
            if (_this.inputProxy.owns(event.relatedTarget))
                return;
            _this.focusSessionState = FocusSessionState.NotFocused;
            _this.canvasHasFocus = false;
            if (_this.blurStaysWithRive(event.relatedTarget))
                return;
            _this.mainSm.clearFocus();
        };
        /**
         * Assistive technology (AT) focus landing inside the overlay is DOM focus inside the Rive focus domain, so open a
         * session even when no Rive node holds focus yet. shouldRiveHandleKeyEvent treats NotFocused
         * as authoritative, so without this the overlay's Tab keydowns reach onKeyDown and get dropped
         * at that gate — the browser would move focus out of Rive instead of to the next focus node.
         */
        this.onOverlayFocusIn = function (event) {
            if (!_this.isInOverlay(event.target))
                return;
            _this.onInput();
            _this.focusDomainReleased = false;
            if (!_this.hasFocusNodes)
                return;
            if (_this.focusSessionState !== FocusSessionState.NotFocused)
                return;
            _this.focusSessionState = _this.mainSm.focusState().hasFocus
                ? FocusSessionState.RiveFocused
                : FocusSessionState.EntryPending;
        };
        /** Overlay listeners attach lazily, so the first focusin only ever lands here. */
        this.onFocusDomainHostFocusIn = function (event) {
            _this.syncOverlayListener();
            _this.onOverlayFocusIn(event);
            // Focus entering the proxy re-enters the focus domain, so clear any earlier Tab-out
            // release, or onKeyDown would drop the session's keystrokes.
            if (_this.inputProxy.owns(event.target)) {
                _this.focusDomainReleased = false;
            }
        };
        /**
         * Handles keydown events in the Rive focus domain. We route certain keys to different functions, with the following
         * fallback behavior:
         * 1. Tab/Shift+Tab - check if keyInput() takes this key, if not, call focusNext/Previous traversal if there are focus nodes
         * 2. Check - if a semantic overlay element's key handler claimed the event, don't intercept the key event further
         * 3. Send key to `keyInput()` on Rive state machine if applicable.
         * 4. If the keyInput returned false, and the key is directional arrow keys, call directional focus methods on state machine
         * 5. Printables: in a session the proxy's input event supplies text; otherwise textInput().
         *    A printable fires both keyInput and textInput even if a listener claims it.
         * @param event KeyboardEvent
         * @returns void
         */
        this.onKeyDown = function (event) {
            _this.onInput();
            _this.syncOverlayListener();
            // Keys that are part of an IME composition belong to the IME (candidate
            // navigation, commit). Safari reports the first one as keyCode 229 with
            // isComposing still false.
            if (event.isComposing || event.keyCode === 229)
                return;
            // After Tab exits the last Rive node, ignore keys until focus re-enters the focus domain.
            if (_this.focusDomainReleased)
                return;
            if (!_this.shouldRiveHandleKeyEvent(event))
                return;
            if (event.key === "Tab" && _this.hasFocusNodes) {
                // Tab listeners are matched per phase (down/repeat/up), as in the editor, so
                // each event is offered on its own; one that isn't claimed traverses.
                if (_this.mainSm.focusState().hasFocus &&
                    _this.mainSm.keyInput(_keyMap__WEBPACK_IMPORTED_MODULE_0__.Key.tab, (0,_keyMap__WEBPACK_IMPORTED_MODULE_0__.modifiersFromEvent)(event), true, event.repeat)) {
                    event.preventDefault();
                    return;
                }
                var forward = !event.shiftKey;
                var focusMoved = forward ? _this.mainSm.focusNext() : _this.mainSm.focusPrevious();
                var focusState = _this.mainSm.focusState();
                // focusMoved is false both at a Stop edge (focus stays put) and after walking off
                // the tree (focus cleared), so hasFocus discerns Stop edge from Rive releasing focus
                if (focusMoved || focusState.hasFocus) {
                    // A Rive node holds focus — keep trapping Tab inside Rive.
                    _this.focusSessionState = FocusSessionState.RiveFocused;
                    event.preventDefault();
                }
                else {
                    // No more traversable nodes — release Tab to the page.
                    if (document.activeElement !== _this.canvas &&
                        _this.isInFocusDomain(document.activeElement)) {
                        // The browser's default Tab starts from the focused element; from an overlay element,
                        // the nearest stop backward is the canvas itself. Start it from the
                        // canvas instead, so a Shift+Tab goes to the proper element before Rive.
                        _this.canvas.focus({ preventScroll: true });
                    }
                    _this.focusSessionState = FocusSessionState.NotFocused;
                    _this.focusDomainReleased = true;
                    _this.canvasHasFocus = false;
                }
                _this.syncOverlayListener();
                return;
            }
            // A semantic overlay widget (roving radio/tab group, slider, Enter/Space activation)
            // already acted on this key at its target, so don't act on it twice.
            if ((0,_semantics_claimedKeyEvents__WEBPACK_IMPORTED_MODULE_1__.isKeyEventClaimed)(event)) {
                _this.claimedKeyCodes.add(event.code);
                return;
            }
            // A new unclaimed press: drop any claim whose keyup never arrived.
            _this.claimedKeyCodes.delete(event.code);
            var fromProxy = _this.textInputSessionActive && _this.inputProxy.owns(event.target);
            var expectsKeyboardInput = _this.mainSm.focusState().expectsKeyboardInput;
            // The focused node gets first refusal (a TextInput's caret, or a keyboard listener
            // on that key). Keys with no Rive equivalent map to null and aren't dispatched.
            var key = (0,_keyMap__WEBPACK_IMPORTED_MODULE_0__.keyboardEventToRiveKey)(event);
            var consumed = key !== null &&
                _this.mainSm.keyInput(key, (0,_keyMap__WEBPACK_IMPORTED_MODULE_0__.modifiersFromEvent)(event), true, event.repeat);
            // An arrow key with no consumed key input moves focus spatially. While a Rive node holds focus,
            // arrows never scroll the page
            if (!consumed && key !== null && isArrowKey(key) && !hasShortcutModifier(event)) {
                consumed =
                    _this.focusInDirection(key) || _this.mainSm.focusState().hasFocus;
            }
            if (isPrintable(event)) {
                // During a session the printable must reach the proxy: its input event is the
                // (IME- and dead-key-correct) text source, and C++ inserts nothing from keyInput.
                if (fromProxy)
                    return;
                // Session live but focus elsewhere in Rive: refocus the proxy so the default inserts there.
                if (_this.textInputSessionActive && _this.isInFocusDomain(event.target)) {
                    _this.inputProxy.focus();
                    return;
                }
                if (!_this.textInputSessionActive && expectsKeyboardInput) {
                    _this.mainSm.textInput(event.key);
                }
            }
            // Rive consumed it, or an unmodified editing key while typing (would scroll/submit).
            var typing = fromProxy || expectsKeyboardInput;
            if (consumed ||
                (typing && !hasShortcutModifier(event) && EDITING_NAV_CODES.has(event.code))) {
                event.preventDefault();
            }
        };
        this.onKeyUp = function (event) {
            _this.onInput();
            if (event.isComposing || event.keyCode === 229)
                return;
            if (_this.claimedKeyCodes.delete(event.code))
                return;
            if (_this.focusSessionState === FocusSessionState.NotFocused)
                return;
            var key = (0,_keyMap__WEBPACK_IMPORTED_MODULE_0__.keyboardEventToRiveKey)(event);
            if (key === null)
                return;
            _this.mainSm.keyInput(key, (0,_keyMap__WEBPACK_IMPORTED_MODULE_0__.modifiersFromEvent)(event), false, false);
        };
        this.canvas = canvas;
        this.onInput = onInput !== null && onInput !== void 0 ? onInput : (function () { });
        this.mainSm = stateMachine;
        this.hasFocusNodes = hasFocusNodes;
        this.getOverlayElement = getOverlayElement;
        this.focusDomainHost = (_b = canvas.parentElement) !== null && _b !== void 0 ? _b : document;
        canvas.addEventListener("focus", this.onCanvasFocus);
        canvas.addEventListener("blur", this.onCanvasBlur);
        canvas.addEventListener("keydown", this.onKeyDown);
        canvas.addEventListener("keyup", this.onKeyUp);
        this.focusDomainHost.addEventListener("focusin", this.onFocusDomainHostFocusIn);
        this.syncOverlayListener();
        this.inputProxy = new _textInputProxy__WEBPACK_IMPORTED_MODULE_2__.TextInputProxy({
            container: (_c = canvas.parentElement) !== null && _c !== void 0 ? _c : document.body,
            canvas: canvas,
            textInput: function (text) {
                _this.onInput();
                return _this.mainSm.textInput(text);
            },
            // Proxy keystrokes go through the same handlers as the canvas.
            onKeyDown: this.onKeyDown,
            onKeyUp: this.onKeyUp,
            onCopy: this.onCopy,
            onBlur: function (relatedTarget) { return _this.handleProxyBlur(relatedTarget); },
        });
    }
    KeyboardInteractions.prototype.isTextInputSessionActive = function () {
        return this.textInputSessionActive;
    };
    /** Session active and the proxy holds DOM focus. */
    KeyboardInteractions.prototype.isEditingHostFocused = function () {
        return this.textInputSessionActive && this.inputProxy.hasDomFocus();
    };
    /** @param focusProxy move DOM focus to the proxy; false leaves it where it is. */
    KeyboardInteractions.prototype.beginTextInputSession = function (focusProxy) {
        this.textInputSessionActive = true;
        this.focusSessionState = FocusSessionState.RiveFocused;
        if (focusProxy)
            this.inputProxy.focus();
    };
    /** @param fromBlur focus is already leaving; don't park it on the canvas. */
    KeyboardInteractions.prototype.endTextInputSession = function (fromBlur) {
        if (fromBlur === void 0) { fromBlur = false; }
        if (!this.textInputSessionActive)
            return;
        this.textInputSessionActive = false;
        this.inputProxy.endSession();
        if (fromBlur || !this.inputProxy.hasDomFocus())
            return;
        // Nothing took DOM focus from the proxy (e.g. semantics is off). Park it on the
        // canvas so keys keep reaching Rive; onCanvasFocus ignores focus from the input proxy.
        this.canvas.focus({ preventScroll: true });
    };
    /** Must run synchronously in the pointer gesture or mobile keyboards won't open. */
    KeyboardInteractions.prototype.summonForPointer = function () {
        if (this.textInputSessionActive)
            this.inputProxy.focus();
        else
            this.beginTextInputSession(true);
    };
    Object.defineProperty(KeyboardInteractions.prototype, "editingHost", {
        /** The text-input proxy, for the semantics layer to decorate while editing. */
        get: function () {
            return this.inputProxy;
        },
        enumerable: false,
        configurable: true
    });
    KeyboardInteractions.prototype.handleProxyBlur = function (relatedTarget) {
        this.onInput();
        // Teardown already in progress (endTextInputSession blurred the proxy).
        if (!this.textInputSessionActive)
            return;
        // Still in Rive or the document blurred: keep the session (pollFocusState tears down).
        if (this.blurStaysWithRive(relatedTarget))
            return;
        // Blurred out of Rive entirely: release C++ focus and end the session.
        this.mainSm.clearFocus();
        this.endTextInputSession(true);
        this.focusSessionState = FocusSessionState.NotFocused;
    };
    /**
     * Set the FocusSessionState. Useful for invoking a Rive "blur" without actually blurring from the <canvas>. This
     * helps put the DOM focus state on the canvas rather than the <body>, so the user doesn't lose the spot in page navigation
     *
     * @param state FocusSessionState enum
     */
    KeyboardInteractions.prototype.setFocusSessionState = function (state) {
        this.focusSessionState = state;
    };
    /**
     * Called by pollFocusState on the Rive instance when it observes hasFocus=true. Rive acquired
     * focus internally (e.g. via a listener action or state transition) without a DOM focus event,
     * so mark the session RiveFocused. This cannot resurrect a session that a DOM blur ended,
     * because onCanvasBlur clears Rive's focus alongside it.
     */
    KeyboardInteractions.prototype.notifyRiveFocused = function () {
        this.focusSessionState = FocusSessionState.RiveFocused;
    };
    /** Blur into the focus domain, or the whole document losing focus (tab/window switch). */
    KeyboardInteractions.prototype.blurStaysWithRive = function (relatedTarget) {
        return (this.isInFocusDomain(relatedTarget) ||
            (relatedTarget === null && !document.hasFocus()));
    };
    /** Arrow keys map to directional focus; anything else is not a focus move. */
    KeyboardInteractions.prototype.focusInDirection = function (key) {
        switch (key) {
            case _keyMap__WEBPACK_IMPORTED_MODULE_0__.Key.left:
                return this.mainSm.focusLeft();
            case _keyMap__WEBPACK_IMPORTED_MODULE_0__.Key.right:
                return this.mainSm.focusRight();
            case _keyMap__WEBPACK_IMPORTED_MODULE_0__.Key.up:
                return this.mainSm.focusUp();
            case _keyMap__WEBPACK_IMPORTED_MODULE_0__.Key.down:
                return this.mainSm.focusDown();
            default:
                return false;
        }
    };
    /**
     * Determine if Rive should handle keyboard input. If session state is `NotFocused` - no.
     * DOM focus stays parked on the canvas after Rive releases focus internally, and that Tab
     * has to reach the page rather than re-enter the tree.
     *
     * Otherwise, the event still has to belong to Rive:
     * 1. If the current DOM focus is in Rive domain (canvas or semantic overlay)
     * 2. If the target for the key input is for the semantic overlay, or the canvas
     */
    KeyboardInteractions.prototype.shouldRiveHandleKeyEvent = function (event) {
        if (this.focusSessionState === FocusSessionState.NotFocused)
            return false;
        var inFocusDomain = this.isInFocusDomain(document.activeElement) ||
            this.isInOverlay(event.target);
        var eventOnCanvas = event.target === this.canvas;
        return inFocusDomain || this.canvasHasFocus || eventOnCanvas;
    };
    /** DOM that counts as inside Rive for focus: canvas, overlay subtree, text-input proxy. */
    KeyboardInteractions.prototype.isInFocusDomain = function (target) {
        if (target === this.canvas)
            return true;
        if (this.inputProxy.owns(target))
            return true;
        return this.isInOverlay(target);
    };
    /** Overlay only (excludes the canvas) — the accessibility overlay subtree. */
    KeyboardInteractions.prototype.isInOverlay = function (target) {
        var _a, _b, _c;
        if (!(target instanceof Node))
            return false;
        return (_c = (_b = (_a = this.getOverlayElement) === null || _a === void 0 ? void 0 : _a.call(this)) === null || _b === void 0 ? void 0 : _b.contains(target)) !== null && _c !== void 0 ? _c : false;
    };
    KeyboardInteractions.prototype.syncOverlayListener = function () {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        var nextOverlayElement = (_b = (_a = this.getOverlayElement) === null || _a === void 0 ? void 0 : _a.call(this)) !== null && _b !== void 0 ? _b : null;
        if (nextOverlayElement === this.currentOverlayElement)
            return;
        (_c = this.currentOverlayElement) === null || _c === void 0 ? void 0 : _c.removeEventListener("focusin", this.onOverlayFocusIn);
        (_d = this.currentOverlayElement) === null || _d === void 0 ? void 0 : _d.removeEventListener("keydown", this.onKeyDown);
        (_e = this.currentOverlayElement) === null || _e === void 0 ? void 0 : _e.removeEventListener("keyup", this.onKeyUp);
        this.currentOverlayElement = nextOverlayElement;
        (_f = this.currentOverlayElement) === null || _f === void 0 ? void 0 : _f.addEventListener("focusin", this.onOverlayFocusIn);
        // Bubble phase, so a semantic widget's own key handler runs first and can claim
        // the key via claimKeyEvent (see onKeyDown).
        (_g = this.currentOverlayElement) === null || _g === void 0 ? void 0 : _g.addEventListener("keydown", this.onKeyDown);
        (_h = this.currentOverlayElement) === null || _h === void 0 ? void 0 : _h.addEventListener("keyup", this.onKeyUp);
    };
    /**
     * Whether the canvas currently matches :focus-visible — the browser's heuristic for keyboard-
     * (vs pointer-) driven focus. For older browser versions that don't support this selector, return false
     * so that we don't incorrectly assume pointer vs keyboard focus. Next tab would enter the focus tree in those edge cases.
     */
    KeyboardInteractions.prototype.isKeyboardDrivenFocus = function () {
        try {
            return this.canvas.matches(":focus-visible");
        }
        catch (_a) {
            return false;
        }
    };
    KeyboardInteractions.prototype.cameFromBeforeCanvas = function (from) {
        if (!from)
            return true;
        var position = this.canvas.compareDocumentPosition(from);
        if (position & Node.DOCUMENT_POSITION_PRECEDING)
            return true;
        if (position & Node.DOCUMENT_POSITION_FOLLOWING)
            return false;
        return true;
    };
    KeyboardInteractions.prototype.cleanup = function () {
        var _a, _b, _c;
        this.canvas.removeEventListener("focus", this.onCanvasFocus);
        this.canvas.removeEventListener("blur", this.onCanvasBlur);
        this.canvas.removeEventListener("keydown", this.onKeyDown);
        this.canvas.removeEventListener("keyup", this.onKeyUp);
        this.claimedKeyCodes.clear();
        this.focusDomainHost.removeEventListener("focusin", this.onFocusDomainHostFocusIn);
        (_a = this.currentOverlayElement) === null || _a === void 0 ? void 0 : _a.removeEventListener("focusin", this.onOverlayFocusIn);
        (_b = this.currentOverlayElement) === null || _b === void 0 ? void 0 : _b.removeEventListener("keydown", this.onKeyDown);
        (_c = this.currentOverlayElement) === null || _c === void 0 ? void 0 : _c.removeEventListener("keyup", this.onKeyUp);
        // Removing a focused element drops focus to <body> with no blur; park on the canvas.
        if (this.inputProxy.hasDomFocus()) {
            this.canvas.focus({ preventScroll: true });
        }
        this.inputProxy.cleanup();
        this.textInputSessionActive = false;
    };
    return KeyboardInteractions;
}());



/***/ }),
/* 17 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Key: () => (/* binding */ Key),
/* harmony export */   KeyModifiers: () => (/* binding */ KeyModifiers),
/* harmony export */   keyboardEventToRiveKey: () => (/* binding */ keyboardEventToRiveKey),
/* harmony export */   modifiersFromEvent: () => (/* binding */ modifiersFromEvent)
/* harmony export */ });
/*
 * Maps DOM keyboard events to the GLFW-style key codes and modifier bitmask
 * that StateMachineInstance.keyInput() expects. Values mirror `enum class Key`
 * and `enum class KeyModifiers` in rive-runtime focusable.hpp;
 * they are stable GLFW codes, so they live here as constants instead of an
 * embind enum.
 */
var __spreadArray = (undefined && undefined.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var Key = {
    space: 32,
    apostrophe: 39, // '
    comma: 44, // ,
    minus: 45, // -
    period: 46, // .
    slash: 47, // /
    key0: 48,
    key1: 49,
    key2: 50,
    key3: 51,
    key4: 52,
    key5: 53,
    key6: 54,
    key7: 55,
    key8: 56,
    key9: 57,
    semicolon: 59, // ;
    equal: 61, // =
    a: 65,
    b: 66,
    c: 67,
    d: 68,
    e: 69,
    f: 70,
    g: 71,
    h: 72,
    i: 73,
    j: 74,
    k: 75,
    l: 76,
    m: 77,
    n: 78,
    o: 79,
    p: 80,
    q: 81,
    r: 82,
    s: 83,
    t: 84,
    u: 85,
    v: 86,
    w: 87,
    x: 88,
    y: 89,
    z: 90,
    leftBracket: 91, // [
    backslash: 92, // \
    rightBracket: 93, // ]
    graveAccent: 96, // `
    world1: 161, // non-US #1
    world2: 162, // non-US #2
    escape: 256,
    enter: 257,
    tab: 258,
    backspace: 259,
    insert: 260,
    deleteKey: 261,
    right: 262,
    left: 263,
    down: 264,
    up: 265,
    pageUp: 266,
    pageDown: 267,
    home: 268,
    end: 269,
    capsLock: 280,
    scrollLock: 281,
    numLock: 282,
    printScreen: 283,
    pause: 284,
    f1: 290,
    f2: 291,
    f3: 292,
    f4: 293,
    f5: 294,
    f6: 295,
    f7: 296,
    f8: 297,
    f9: 298,
    f10: 299,
    f11: 300,
    f12: 301,
    f13: 302,
    f14: 303,
    f15: 304,
    f16: 305,
    f17: 306,
    f18: 307,
    f19: 308,
    f20: 309,
    f21: 310,
    f22: 311,
    f23: 312,
    f24: 313,
    f25: 314,
    kp0: 320,
    kp1: 321,
    kp2: 322,
    kp3: 323,
    kp4: 324,
    kp5: 325,
    kp6: 326,
    kp7: 327,
    kp8: 328,
    kp9: 329,
    kpDecimal: 330,
    kpDivide: 331,
    kpMultiply: 332,
    kpSubtract: 333,
    kpAdd: 334,
    kpEnter: 335,
    kpEqual: 336,
    leftShift: 340,
    leftControl: 341,
    leftAlt: 342,
    leftSuper: 343,
    rightShift: 344,
    rightControl: 345,
    rightAlt: 346,
    rightSuper: 347,
    menu: 348,
};
var KeyModifiers = {
    none: 0,
    shift: 1 << 0,
    ctrl: 1 << 1,
    alt: 1 << 2,
    meta: 1 << 3,
};
// Physical key (KeyboardEvent.code) to Rive key, by US-QWERTY position.
var CODE_TO_KEY = {
    // Modifiers are keys too (the editor sends them), and are also in the bitmask.
    ShiftLeft: Key.leftShift,
    ShiftRight: Key.rightShift,
    ControlLeft: Key.leftControl,
    ControlRight: Key.rightControl,
    AltLeft: Key.leftAlt,
    AltRight: Key.rightAlt,
    MetaLeft: Key.leftSuper,
    MetaRight: Key.rightSuper,
    KeyA: Key.a,
    KeyB: Key.b,
    KeyC: Key.c,
    KeyD: Key.d,
    KeyE: Key.e,
    KeyF: Key.f,
    KeyG: Key.g,
    KeyH: Key.h,
    KeyI: Key.i,
    KeyJ: Key.j,
    KeyK: Key.k,
    KeyL: Key.l,
    KeyM: Key.m,
    KeyN: Key.n,
    KeyO: Key.o,
    KeyP: Key.p,
    KeyQ: Key.q,
    KeyR: Key.r,
    KeyS: Key.s,
    KeyT: Key.t,
    KeyU: Key.u,
    KeyV: Key.v,
    KeyW: Key.w,
    KeyX: Key.x,
    KeyY: Key.y,
    KeyZ: Key.z,
    Digit0: Key.key0,
    Digit1: Key.key1,
    Digit2: Key.key2,
    Digit3: Key.key3,
    Digit4: Key.key4,
    Digit5: Key.key5,
    Digit6: Key.key6,
    Digit7: Key.key7,
    Digit8: Key.key8,
    Digit9: Key.key9,
    Numpad0: Key.kp0,
    Numpad1: Key.kp1,
    Numpad2: Key.kp2,
    Numpad3: Key.kp3,
    Numpad4: Key.kp4,
    Numpad5: Key.kp5,
    Numpad6: Key.kp6,
    Numpad7: Key.kp7,
    Numpad8: Key.kp8,
    Numpad9: Key.kp9,
    NumpadDecimal: Key.kpDecimal,
    NumpadDivide: Key.kpDivide,
    NumpadMultiply: Key.kpMultiply,
    NumpadSubtract: Key.kpSubtract,
    NumpadAdd: Key.kpAdd,
    NumpadEnter: Key.kpEnter,
    NumpadEqual: Key.kpEqual,
    Minus: Key.minus,
    Equal: Key.equal,
    BracketLeft: Key.leftBracket,
    BracketRight: Key.rightBracket,
    Backslash: Key.backslash,
    Semicolon: Key.semicolon,
    Quote: Key.apostrophe,
    Backquote: Key.graveAccent,
    Comma: Key.comma,
    Period: Key.period,
    Slash: Key.slash,
    IntlBackslash: Key.world1,
    IntlRo: Key.world2,
    Space: Key.space,
    Enter: Key.enter,
    Tab: Key.tab,
    Backspace: Key.backspace,
    Insert: Key.insert,
    Delete: Key.deleteKey,
    Escape: Key.escape,
    ArrowRight: Key.right,
    ArrowLeft: Key.left,
    ArrowDown: Key.down,
    ArrowUp: Key.up,
    PageUp: Key.pageUp,
    PageDown: Key.pageDown,
    Home: Key.home,
    End: Key.end,
    CapsLock: Key.capsLock,
    ScrollLock: Key.scrollLock,
    NumLock: Key.numLock,
    PrintScreen: Key.printScreen,
    Pause: Key.pause,
    ContextMenu: Key.menu,
    F1: Key.f1,
    F2: Key.f2,
    F3: Key.f3,
    F4: Key.f4,
    F5: Key.f5,
    F6: Key.f6,
    F7: Key.f7,
    F8: Key.f8,
    F9: Key.f9,
    F10: Key.f10,
    F11: Key.f11,
    F12: Key.f12,
    F13: Key.f13,
    F14: Key.f14,
    F15: Key.f15,
    F16: Key.f16,
    F17: Key.f17,
    F18: Key.f18,
    F19: Key.f19,
    F20: Key.f20,
    F21: Key.f21,
    F22: Key.f22,
    F23: Key.f23,
    F24: Key.f24,
    F25: Key.f25,
};
// Unshifted characters (event.key, lowercased) that name a Rive key.
var CHAR_TO_KEY = (function () {
    var map = {
        " ": Key.space,
        "'": Key.apostrophe,
        ",": Key.comma,
        "-": Key.minus,
        ".": Key.period,
        "/": Key.slash,
        ";": Key.semicolon,
        "=": Key.equal,
        "[": Key.leftBracket,
        "\\": Key.backslash,
        "]": Key.rightBracket,
        "`": Key.graveAccent,
    };
    for (var c = 0; c < 26; c++)
        map[String.fromCharCode(97 + c)] = Key.a + c;
    for (var d = 0; d <= 9; d++)
        map[String(d)] = Key.key0 + d;
    return map;
})();
// Non-printable event.key values; each shares its name with its code.
var NAMED_KEYS = new Set(__spreadArray([
    "Enter",
    "Tab",
    "Backspace",
    "Insert",
    "Delete",
    "Escape",
    "ArrowRight",
    "ArrowLeft",
    "ArrowDown",
    "ArrowUp",
    "PageUp",
    "PageDown",
    "Home",
    "End",
    "CapsLock",
    "ScrollLock",
    "NumLock",
    "PrintScreen",
    "Pause",
    "ContextMenu"
], Array.from({ length: 25 }, function (_, i) { return "F".concat(i + 1); }), true));
/**
 * Maps a KeyboardEvent to a Rive key, or null if Rive has no equivalent.
 *
 * Resolves the logical key: what the user's layout labels the key, ignoring
 * Shift, so a listener on "A" fires on AZERTY's A too. `event.key` is preferred;
 * `event.code` is the fallback when `key` isn't a plain unshifted character
 * (shifted symbols, Option/AltGr output, non-Latin letters, dead keys).
 * Digit-row and numpad keys skip the character lookup so AZERTY's digit row
 * still reports digits and numpad digits stay distinct from the digit row.
 */
function keyboardEventToRiveKey(event) {
    var _a, _b;
    var code = event.code, key = event.key;
    if (NAMED_KEYS.has(key)) {
        // NumpadEnter reports key "Enter"; keep it distinct.
        return code === "NumpadEnter" ? Key.kpEnter : (_a = CODE_TO_KEY[key]) !== null && _a !== void 0 ? _a : null;
    }
    if (!code.startsWith("Digit") && !code.startsWith("Numpad") && key) {
        var fromChar = CHAR_TO_KEY[key.toLowerCase()];
        if (fromChar !== undefined)
            return fromChar;
    }
    return (_b = CODE_TO_KEY[code]) !== null && _b !== void 0 ? _b : null;
}
function modifiersFromEvent(event) {
    var modifiers = KeyModifiers.none;
    if (event.shiftKey)
        modifiers |= KeyModifiers.shift;
    if (event.ctrlKey)
        modifiers |= KeyModifiers.ctrl;
    if (event.altKey)
        modifiers |= KeyModifiers.alt;
    if (event.metaKey)
        modifiers |= KeyModifiers.meta;
    return modifiers;
}


/***/ }),
/* 18 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   TextInputProxy: () => (/* binding */ TextInputProxy)
/* harmony export */ });
/* harmony import */ var _canvasOffset__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(12);

// 16px: the smallest font size at which iOS Safari doesn't zoom on focus
var FONT_SIZE_PX = 16;
/** Capture-critical attributes decorate() must not touch. */
var PROTECTED_ATTRS = new Set([
    "type",
    "value",
    "style",
    "tabindex",
    "autocapitalize",
    "autocomplete",
    "autocorrect",
    "spellcheck",
]);
/**
 * Invisible per-instance <input> capturing IME/dead-key/paste text; focusable inside a
 * gesture to raise mobile keyboards. Always empty: C++ owns value and caret. Decorated
 * for AT only while it holds DOM focus.
 */
var TextInputProxy = /** @class */ (function () {
    function TextInputProxy(params) {
        var _this = this;
        // True between compositionstart/compositionend; we never commit mid-composition.
        this.composing = false;
        // Names set by decorate(), removed by resetDecoration().
        this.decoratedKeys = new Set();
        // Last written left/top, to skip no-op style writes.
        this.lastLeft = NaN;
        this.lastTop = NaN;
        /** Re-sync before input: the canvas may have scrolled since the session began. */
        this.reposition = function () { return _this.positionOverCanvas(); };
        this.onCompositionStart = function () {
            _this.composing = true;
        };
        this.onCompositionEnd = function () {
            _this.composing = false;
            // The composed text is now committed in element.value; forward it here. A
            // trailing `input` event (order varies by browser) then sees an empty field.
            _this.commit();
        };
        this.onInput = function () {
            if (_this.composing)
                return;
            _this.commit();
        };
        // An <input type=text> strips line breaks from its value, so forward the clipboard
        // text directly. Core's single-line fields strip them themselves.
        this.onPaste = function (event) {
            var _a;
            var text = (_a = event.clipboardData) === null || _a === void 0 ? void 0 : _a.getData("text/plain");
            if (!text)
                return;
            event.preventDefault();
            _this.params.textInput(text.replace(/\r\n?/g, "\n"));
        };
        this.onBlur = function (event) {
            _this.params.onBlur(event.relatedTarget);
        };
        this.params = params;
        this.element = this.createElement();
        this.positionOverCanvas();
        // Order vs. the overlay is unspecified; fine, Tab release starts from the canvas.
        this.params.container.appendChild(this.element);
    }
    // Registered first so it runs before the key handler inserts or moves the caret.
    TextInputProxy.prototype.listeners = function () {
        return [
            ["keydown", this.reposition],
            ["beforeinput", this.reposition],
            ["keydown", this.params.onKeyDown],
            ["keyup", this.params.onKeyUp],
            ["input", this.onInput],
            ["compositionstart", this.onCompositionStart],
            ["compositionend", this.onCompositionEnd],
            ["paste", this.onPaste],
            ["copy", this.params.onCopy],
            ["blur", this.onBlur],
        ];
    };
    TextInputProxy.prototype.createElement = function () {
        var el = document.createElement("input");
        el.type = "text";
        // Focusable but never in native tab order (Rive drives traversal synthetically),
        // and invisible without display:none (which would forbid focus).
        el.tabIndex = -1;
        el.setAttribute("aria-hidden", "true");
        // Always empty, so autocapitalize/autocorrect would misfire.
        el.setAttribute("autocapitalize", "off");
        el.setAttribute("autocomplete", "off");
        el.setAttribute("autocorrect", "off");
        el.spellcheck = false;
        // Over the canvas (not display:none) so iOS doesn't scroll-jump on keyboard open.
        // font-size must stay 16px or iOS Safari zooms on focus.
        el.style.cssText =
            "position:absolute;width:1px;height:1px;padding:0;margin:0;border:0;" +
                "outline:none;opacity:0;background:transparent;color:transparent;" +
                "caret-color:transparent;overflow:hidden;resize:none;z-index:0;" +
                // Focused programmatically only; must not swallow clicks
                "pointer-events:none;" +
                "font-size:".concat(FONT_SIZE_PX, "px;line-height:1;");
        for (var _i = 0, _a = this.listeners(); _i < _a.length; _i++) {
            var _b = _a[_i], type = _b[0], listener = _b[1];
            el.addEventListener(type, listener);
        }
        return el;
    };
    TextInputProxy.prototype.positionOverCanvas = function () {
        // Track the canvas (browsers scroll to the caret); clamp on-screen, one caret line box
        // (FONT_SIZE_PX) from the far edges, or the root scrolls to reveal it.
        var _a = (0,_canvasOffset__WEBPACK_IMPORTED_MODULE_0__.canvasOffset)(this.params.canvas), top = _a.top, left = _a.left;
        if (window.innerHeight > 0) {
            var r = this.params.canvas.getBoundingClientRect();
            top += clamp(r.top, 0, window.innerHeight - FONT_SIZE_PX) - r.top;
            left += clamp(r.left, 0, window.innerWidth - FONT_SIZE_PX) - r.left;
        }
        if (left !== this.lastLeft) {
            this.element.style.left = "".concat(left, "px");
            this.lastLeft = left;
        }
        if (top !== this.lastTop) {
            this.element.style.top = "".concat(top, "px");
            this.lastTop = top;
        }
    };
    /**
     * Forward the field's text to Rive and clear it.
     *
     * TODO: iOS won't autorepeat Backspace in an empty field (needs a text mirror).
     * */
    TextInputProxy.prototype.commit = function () {
        var text = this.element.value;
        if (!text)
            return;
        this.element.value = "";
        this.params.textInput(text);
    };
    /** Clear any transient value and decoration. Does not blur the element. */
    TextInputProxy.prototype.endSession = function () {
        this.element.value = "";
        // Browsers fire compositionend on blur, but a stuck flag would drop every
        // keystroke of the next session.
        this.composing = false;
        // Also covers blur-out, which bypasses the overlay.
        this.resetDecoration();
    };
    /** Must be called synchronously inside a gesture on iOS to raise the keyboard. */
    TextInputProxy.prototype.focus = function () {
        // Reposition first: iOS scrolls the focused input into view when the keyboard opens.
        this.positionOverCanvas();
        this.element.focus({ preventScroll: true });
    };
    TextInputProxy.prototype.hasDomFocus = function () {
        return document.activeElement === this.element;
    };
    TextInputProxy.prototype.owns = function (target) {
        return target === this.element;
    };
    /** See EditingHost.decorate. */
    TextInputProxy.prototype.decorate = function (attrs) {
        // aria-hidden outranks every attribute set below, so it must come off before this
        // element can stand in as the accessible element for the focused node.
        this.element.removeAttribute("aria-hidden");
        for (var _i = 0, _a = Object.entries(attrs); _i < _a.length; _i++) {
            var _b = _a[_i], name_1 = _b[0], value = _b[1];
            // Never override capture attrs.
            if (PROTECTED_ATTRS.has(name_1.toLowerCase()))
                continue;
            if (value === null) {
                this.element.removeAttribute(name_1);
                this.decoratedKeys.delete(name_1);
            }
            else {
                // Skip no-op writes: setting an attribute to the value it already has still
                // emits a mutation, and assistive tech is focused on this element mid-edit.
                if (this.element.getAttribute(name_1) !== value) {
                    this.element.setAttribute(name_1, value);
                }
                this.decoratedKeys.add(name_1);
            }
        }
    };
    /**
     * type=password for obscured fields so AT doesn't echo keys.
     * TODO: source "type" from Core, not semantics.
     */
    TextInputProxy.prototype.setSecure = function (secure) {
        var type = secure ? "password" : "text";
        if (this.element.type !== type)
            this.element.type = type;
    };
    /** Drop all decoration and return to the AT-invisible baseline. */
    TextInputProxy.prototype.resetDecoration = function () {
        var _this = this;
        this.setSecure(false);
        this.decoratedKeys.forEach(function (name) { return _this.element.removeAttribute(name); });
        this.decoratedKeys.clear();
        this.element.setAttribute("aria-hidden", "true");
    };
    TextInputProxy.prototype.cleanup = function () {
        for (var _i = 0, _a = this.listeners(); _i < _a.length; _i++) {
            var _b = _a[_i], type = _b[0], listener = _b[1];
            this.element.removeEventListener(type, listener);
        }
        this.element.remove();
    };
    return TextInputProxy;
}());

function clamp(v, min, max) {
    return Math.min(Math.max(v, min), Math.max(min, max));
}


/***/ }),
/* 19 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   GamepadInteractions: () => (/* binding */ GamepadInteractions)
/* harmony export */ });
/* harmony import */ var _gamepadBatchEncoder__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(20);

// Standard mapping: 17 buttons, 4 stick axes, plus triggers mirrored onto axes 4/5.
var STANDARD_BUTTON_COUNT = 17;
var STANDARD_STICK_AXIS_COUNT = 4;
var LEFT_TRIGGER_BUTTON = 6;
var RIGHT_TRIGGER_BUTTON = 7;
// Consecutive rejected batches before giving up on a state machine.
var MAX_SUBMIT_FAILURES = 3;
function zeros(n) {
    var out = [];
    for (var i = 0; i < n; i++) {
        out.push(0);
    }
    return out;
}
function restState(pad) {
    return {
        deviceId: pad.deviceId,
        mapping: pad.mapping,
        buttons: zeros(pad.buttons.length),
        axes: zeros(pad.axes.length),
    };
}
function readNavigatorGamepads() {
    if (typeof navigator === "undefined" || !navigator.getGamepads) {
        return [];
    }
    try {
        return Array.prototype.slice.call(navigator.getGamepads());
    }
    catch (_a) {
        // Permissions-Policy or insecure-origin SecurityError.
        return [];
    }
}
function readButtons(pad, count) {
    var buttons = [];
    for (var i = 0; i < count; i++) {
        buttons.push(pad.buttons[i] ? pad.buttons[i].value : 0);
    }
    return buttons;
}
function toPadState(deviceId, pad) {
    var _a;
    if (pad.mapping !== "standard") {
        // Unknown layout: sent as reported, up to the core's caps.
        return {
            deviceId: deviceId,
            mapping: _gamepadBatchEncoder__WEBPACK_IMPORTED_MODULE_0__.GamepadMappingKind.Unknown,
            buttons: readButtons(pad, Math.min(pad.buttons.length, _gamepadBatchEncoder__WEBPACK_IMPORTED_MODULE_0__.GAMEPAD_MAX_BUTTONS)),
            axes: pad.axes.slice(0, _gamepadBatchEncoder__WEBPACK_IMPORTED_MODULE_0__.GAMEPAD_MAX_AXES),
        };
    }
    var buttons = readButtons(pad, STANDARD_BUTTON_COUNT);
    var axes = [];
    for (var i = 0; i < STANDARD_STICK_AXIS_COUNT; i++) {
        axes.push((_a = pad.axes[i]) !== null && _a !== void 0 ? _a : 0);
    }
    axes.push(buttons[LEFT_TRIGGER_BUTTON], buttons[RIGHT_TRIGGER_BUTTON]);
    return { deviceId: deviceId, mapping: _gamepadBatchEncoder__WEBPACK_IMPORTED_MODULE_0__.GamepadMappingKind.Standard, buttons: buttons, axes: axes };
}
/**
 * Page-wide gamepad reader shared by every Rive instance: one `getGamepads()` per frame,
 * device ids allocated once (monotonic from 1, never reused), and a single window listener.
 */
var GamepadSource = /** @class */ (function () {
    function GamepadSource() {
        var _this = this;
        // One per subscribed instance; the window listener lives while any remain.
        this.connectListeners = new Set();
        this.hasPads = false;
        this.nextDeviceId = 1;
        this.slots = {};
        this.cachedTime = NaN;
        this.cached = [];
        this.onConnected = function () {
            _this.hasPads = true;
            _this.connectListeners.forEach(function (listener) { return listener(); });
        };
    }
    GamepadSource.prototype.subscribe = function (onConnected) {
        this.connectListeners.add(onConnected);
        if (this.connectListeners.size > 1 || typeof window === "undefined") {
            return;
        }
        window.addEventListener("gamepadconnected", this.onConnected);
        // The event doesn't re-fire for pads exposed before we started listening.
        this.hasPads = readNavigatorGamepads().some(function (pad) { return !!pad; });
    };
    GamepadSource.prototype.unsubscribe = function (onConnected) {
        this.connectListeners.delete(onConnected);
        if (this.connectListeners.size > 0 || typeof window === "undefined") {
            return;
        }
        window.removeEventListener("gamepadconnected", this.onConnected);
        this.hasPads = false;
        this.cachedTime = NaN;
        this.cached = [];
    };
    Object.defineProperty(GamepadSource.prototype, "hasConnectedPads", {
        /** A pad was connected at the last read, or has connected since. */
        get: function () {
            return this.hasPads;
        },
        enumerable: false,
        configurable: true
    });
    /** Current pads; cached per rAF timestamp so instances share one read. */
    GamepadSource.prototype.read = function (time) {
        if (!this.hasPads) {
            return [];
        }
        if (time === this.cachedTime) {
            return this.cached;
        }
        var pads = [];
        // Rebuilt each read so emptied slots drop out.
        var slots = {};
        var gamepads = readNavigatorGamepads();
        for (var i = 0; i < gamepads.length; i++) {
            var pad = gamepads[i];
            if (!pad || !pad.connected) {
                continue;
            }
            var prev = this.slots[pad.index];
            var slot = prev && prev.id === pad.id
                ? prev
                : { deviceId: this.nextDeviceId++, id: pad.id };
            slots[pad.index] = slot;
            pads.push(toPadState(slot.deviceId, pad));
        }
        this.slots = slots;
        this.hasPads = pads.length > 0;
        this.cachedTime = time;
        this.cached = pads;
        return pads;
    };
    return GamepadSource;
}());
var gamepadSource = new GamepadSource();
/**
 * Per-Rive-instance gamepad bridge driving a single state machine. Tracks what that state
 * machine has been sent and submits only the difference, so after a pause it catches up
 * without duplicate connected events.
 */
var GamepadInteractions = /** @class */ (function () {
    function GamepadInteractions(params) {
        this.params = params;
        this.encoder = new _gamepadBatchEncoder__WEBPACK_IMPORTED_MODULE_0__.GamepadBatchEncoder();
        // deviceId -> values last sent to `stateMachine`.
        this.lastSentPads = new Map();
        this.submitFailures = 0;
        gamepadSource.subscribe(params.onPadConnected);
    }
    Object.defineProperty(GamepadInteractions.prototype, "isPolling", {
        /** Whether pads need reading each frame: one is connected, or one still has to be disconnected. */
        get: function () {
            return (this.submitFailures < MAX_SUBMIT_FAILURES &&
                (gamepadSource.hasConnectedPads || this.lastSentPads.size > 0));
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Poll, diff and submit one batch. Call once per frame before advancing.
     * @returns true when a batch was sent to the state machine
     */
    GamepadInteractions.prototype.handleGamepadInputs = function (time, stateMachine) {
        if (!stateMachine) {
            return false;
        }
        if (stateMachine !== this.stateMachine) {
            // A new state machine knows no devices yet; resend connected records.
            this.stateMachine = stateMachine;
            this.lastSentPads.clear();
            this.submitFailures = 0;
        }
        if (!this.isPolling) {
            return false;
        }
        var pads = gamepadSource.read(time);
        if (this.params.requireFocus && !this.params.isFocusWithin()) {
            // Keep devices connected but release everything they hold.
            pads = pads.map(restState);
        }
        this.encoder.begin();
        this.encodeDiff(pads);
        if (this.encoder.isEmpty) {
            return false;
        }
        if (stateMachine.submitGamepadsFromBuffer(this.encoder.end())) {
            this.submitFailures = 0;
            return true;
        }
        // The core stops at the first bad record, so resend connected records next
        // frame rather than updates for devices it may never have seen.
        this.lastSentPads.clear();
        if (++this.submitFailures >= MAX_SUBMIT_FAILURES) {
            console.error("[Rive] Gamepad input was rejected by the state machine " +
                "".concat(MAX_SUBMIT_FAILURES, " times in a row; gamepad input is disabled for it."));
        }
        return false;
    };
    GamepadInteractions.prototype.dispose = function () {
        this.stateMachine = undefined;
        this.lastSentPads.clear();
        gamepadSource.unsubscribe(this.params.onPadConnected);
    };
    /** Writes records that bring `lastSentPads` up to `pads`, updating it as it goes. */
    GamepadInteractions.prototype.encodeDiff = function (pads) {
        var _this = this;
        var present = {};
        for (var i = 0; i < pads.length; i++) {
            var pad = pads[i];
            present[pad.deviceId] = true;
            var prev = this.lastSentPads.get(pad.deviceId);
            if (!prev) {
                // Connect at rest so inputs already held fire as updates.
                prev = restState(pad);
                this.encoder.connected(pad.deviceId, pad.mapping, prev.buttons, prev.axes);
                this.lastSentPads.set(pad.deviceId, prev);
            }
            this.encodeChanges(pad.deviceId, _gamepadBatchEncoder__WEBPACK_IMPORTED_MODULE_0__.GamepadChangeKind.Button, prev.buttons, pad.buttons);
            this.encodeChanges(pad.deviceId, _gamepadBatchEncoder__WEBPACK_IMPORTED_MODULE_0__.GamepadChangeKind.Axis, prev.axes, pad.axes);
        }
        this.lastSentPads.forEach(function (_, deviceId) {
            if (!present[deviceId]) {
                _this.encoder.disconnected(deviceId);
                _this.lastSentPads.delete(deviceId);
            }
        });
    };
    GamepadInteractions.prototype.encodeChanges = function (deviceId, kind, prev, next) {
        for (var i = 0; i < next.length; i++) {
            var value = next[i];
            if (value !== prev[i]) {
                this.encoder.update(deviceId, kind, i, value);
                prev[i] = value;
            }
        }
    };
    return GamepadInteractions;
}());



/***/ }),
/* 20 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   GAMEPAD_BATCH_VERSION: () => (/* binding */ GAMEPAD_BATCH_VERSION),
/* harmony export */   GAMEPAD_MAX_AXES: () => (/* binding */ GAMEPAD_MAX_AXES),
/* harmony export */   GAMEPAD_MAX_BUTTONS: () => (/* binding */ GAMEPAD_MAX_BUTTONS),
/* harmony export */   GamepadBatchEncoder: () => (/* binding */ GamepadBatchEncoder),
/* harmony export */   GamepadChangeKind: () => (/* binding */ GamepadChangeKind),
/* harmony export */   GamepadMappingKind: () => (/* binding */ GamepadMappingKind),
/* harmony export */   GamepadRecordType: () => (/* binding */ GamepadRecordType)
/* harmony export */ });
/** Must match `rive::kGamepadBatchWireVersion` (runtime/include/rive/input/gamepad_batch.hpp). */
var GAMEPAD_BATCH_VERSION = 2;
var GAMEPAD_MAX_BUTTONS = 32;
var GAMEPAD_MAX_AXES = 16;
// Byte sizes of the wire fields/records.
var VERSION_SIZE = 4; // u32
var VALUE_SIZE = 4; // f32 button/axis value
// type(1) + deviceId(4) + mapping(1) + nButtons(1) + nAxes(1) + padding(1); values follow
var CONNECTED_HEADER_SIZE = 9;
// type(1) + deviceId(4) + nChanges(1) + kind(1) + index(1) + value(4)
// Always 12B because we send one change per event, but we could revisit to send larger updates.
var UPDATE_RECORD_SIZE = 12;
// type(1) + deviceId(4)
var DISCONNECTED_RECORD_SIZE = 5;
/** C++ `rive::GamepadRecordType`. */
var GamepadRecordType;
(function (GamepadRecordType) {
    GamepadRecordType[GamepadRecordType["Connected"] = 0] = "Connected";
    GamepadRecordType[GamepadRecordType["Update"] = 1] = "Update";
    GamepadRecordType[GamepadRecordType["Disconnected"] = 2] = "Disconnected";
})(GamepadRecordType || (GamepadRecordType = {}));
/** C++ `rive::GamepadInputChangeKind`. */
var GamepadChangeKind;
(function (GamepadChangeKind) {
    GamepadChangeKind[GamepadChangeKind["Button"] = 0] = "Button";
    GamepadChangeKind[GamepadChangeKind["Axis"] = 1] = "Axis";
})(GamepadChangeKind || (GamepadChangeKind = {}));
/** C++ `rive::GamepadMappingKind`. */
var GamepadMappingKind;
(function (GamepadMappingKind) {
    GamepadMappingKind[GamepadMappingKind["Standard"] = 0] = "Standard";
    GamepadMappingKind[GamepadMappingKind["Unknown"] = 1] = "Unknown";
})(GamepadMappingKind || (GamepadMappingKind = {}));
/**
 * Builds buffer to send to the state machine for gamepad input connection/updates/disconnect.
 *
 * Each `update` record carries a single change: the core
 * applies and dispatches records in order, so N single-change records in one batch behave like
 * N separate submits.
 *
 * `end()` returns a view into a reused scratch buffer, valid until the next `begin()`.
 */
var GamepadBatchEncoder = /** @class */ (function () {
    function GamepadBatchEncoder(initialCapacity) {
        if (initialCapacity === void 0) { initialCapacity = 256; }
        this.offset = 0;
        this.buffer = new ArrayBuffer(initialCapacity);
        this.view = new DataView(this.buffer);
        this.bytes = new Uint8Array(this.buffer);
    }
    GamepadBatchEncoder.prototype.begin = function () {
        this.offset = 0;
        this.ensure(VERSION_SIZE);
        this.writeU32(GAMEPAD_BATCH_VERSION);
    };
    Object.defineProperty(GamepadBatchEncoder.prototype, "isEmpty", {
        /** True when no records were written since `begin()`. */
        get: function () {
            return this.offset <= VERSION_SIZE;
        },
        enumerable: false,
        configurable: true
    });
    /** Set up buffer size/initialized values for a connected device */
    GamepadBatchEncoder.prototype.connected = function (deviceId, mapping, buttonValues, axes) {
        var nButtons = Math.min(buttonValues.length, GAMEPAD_MAX_BUTTONS);
        var nAxes = Math.min(axes.length, GAMEPAD_MAX_AXES);
        this.ensure(CONNECTED_HEADER_SIZE + (nButtons + nAxes) * VALUE_SIZE);
        this.writeU8(GamepadRecordType.Connected);
        this.writeI32(deviceId);
        this.writeU8(mapping);
        this.writeU8(nButtons);
        this.writeU8(nAxes);
        this.writeU8(0); // padding
        for (var i = 0; i < nButtons; i++) {
            this.writeF32(buttonValues[i]);
        }
        for (var i = 0; i < nAxes; i++) {
            this.writeF32(axes[i]);
        }
    };
    /**  */
    GamepadBatchEncoder.prototype.update = function (deviceId, kind, index, value) {
        this.ensure(UPDATE_RECORD_SIZE);
        this.writeU8(GamepadRecordType.Update);
        this.writeI32(deviceId);
        this.writeU8(1); // one change per record
        this.writeU8(kind);
        this.writeU8(index);
        this.writeF32(value);
    };
    GamepadBatchEncoder.prototype.disconnected = function (deviceId) {
        this.ensure(DISCONNECTED_RECORD_SIZE);
        this.writeU8(GamepadRecordType.Disconnected);
        this.writeI32(deviceId);
    };
    GamepadBatchEncoder.prototype.end = function () {
        return this.bytes.subarray(0, this.offset);
    };
    /** ---------------- Helper/private methods ---------------- */
    // The below write* methods write a value to the buffer and increment the offset position in our central buffer
    GamepadBatchEncoder.prototype.writeU8 = function (value) {
        this.view.setUint8(this.offset, value);
        this.offset += 1;
    };
    GamepadBatchEncoder.prototype.writeU32 = function (value) {
        this.view.setUint32(this.offset, value, true);
        this.offset += 4;
    };
    GamepadBatchEncoder.prototype.writeI32 = function (value) {
        this.view.setInt32(this.offset, value, true);
        this.offset += 4;
    };
    GamepadBatchEncoder.prototype.writeF32 = function (value) {
        this.view.setFloat32(this.offset, value, true);
        this.offset += 4;
    };
    // Increase the byte buffer size if necessary
    GamepadBatchEncoder.prototype.ensure = function (additional) {
        var required = this.offset + additional;
        if (required <= this.buffer.byteLength) {
            return;
        }
        var capacity = this.buffer.byteLength * 2;
        while (capacity < required) {
            capacity *= 2;
        }
        var grown = new ArrayBuffer(capacity);
        var grownBytes = new Uint8Array(grown);
        grownBytes.set(this.bytes.subarray(0, this.offset));
        this.buffer = grown;
        this.view = new DataView(grown);
        this.bytes = grownBytes;
    };
    return GamepadBatchEncoder;
}());



/***/ }),
/* 21 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BLANK_URL: () => (/* binding */ BLANK_URL),
/* harmony export */   sanitizeUrl: () => (/* binding */ sanitizeUrl)
/* harmony export */ });
// Reference: https://github.com/braintree/sanitize-url/tree/main
var invalidProtocolRegex = /^([^\w]*)(javascript|data|vbscript)/im;
var htmlEntitiesRegex = /&#(\w+)(^\w|;)?/g;
var htmlCtrlEntityRegex = /&(newline|tab);/gi;
var ctrlCharactersRegex = /[\u0000-\u001F\u007F-\u009F\u2000-\u200D\uFEFF]/gim;
var urlSchemeRegex = /^.+(:|&colon;)/gim;
var relativeFirstCharacters = [".", "/"];
var BLANK_URL = "about:blank";
function isRelativeUrlWithoutProtocol(url) {
    return relativeFirstCharacters.indexOf(url[0]) > -1;
}
// adapted from https://stackoverflow.com/a/29824550/2601552
function decodeHtmlCharacters(str) {
    var removedNullByte = str.replace(ctrlCharactersRegex, "");
    return removedNullByte.replace(htmlEntitiesRegex, function (match, dec) {
        return String.fromCharCode(dec);
    });
}
function sanitizeUrl(url) {
    if (!url) {
        return BLANK_URL;
    }
    var sanitizedUrl = decodeHtmlCharacters(url)
        .replace(htmlCtrlEntityRegex, "")
        .replace(ctrlCharactersRegex, "")
        .trim();
    if (!sanitizedUrl) {
        return BLANK_URL;
    }
    if (isRelativeUrlWithoutProtocol(sanitizedUrl)) {
        return sanitizedUrl;
    }
    var urlSchemeParseResults = sanitizedUrl.match(urlSchemeRegex);
    if (!urlSchemeParseResults) {
        return sanitizedUrl;
    }
    var urlScheme = urlSchemeParseResults[0];
    if (invalidProtocolRegex.test(urlScheme)) {
        return BLANK_URL;
    }
    return sanitizedUrl;
}


/***/ }),
/* 22 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AudioAssetWrapper: () => (/* binding */ AudioAssetWrapper),
/* harmony export */   AudioWrapper: () => (/* binding */ AudioWrapper),
/* harmony export */   CustomFileAssetLoaderWrapper: () => (/* binding */ CustomFileAssetLoaderWrapper),
/* harmony export */   FileAssetWrapper: () => (/* binding */ FileAssetWrapper),
/* harmony export */   FileFinalizer: () => (/* binding */ FileFinalizer),
/* harmony export */   FontAssetWrapper: () => (/* binding */ FontAssetWrapper),
/* harmony export */   FontWrapper: () => (/* binding */ FontWrapper),
/* harmony export */   ImageAssetWrapper: () => (/* binding */ ImageAssetWrapper),
/* harmony export */   ImageWrapper: () => (/* binding */ ImageWrapper),
/* harmony export */   createFinalization: () => (/* binding */ createFinalization),
/* harmony export */   finalizationRegistry: () => (/* binding */ finalizationRegistry)
/* harmony export */ });
var __extends = (undefined && undefined.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var FileFinalizer = /** @class */ (function () {
    function FileFinalizer(file, session) {
        if (session === void 0) { session = null; }
        this.selfUnref = false;
        this._file = file;
        this._session = session;
    }
    FileFinalizer.prototype.unref = function () {
        if (this._file) {
            this._file.unref();
        }
        // After the file, never before: the file's resources belong to the session.
        if (this._session) {
            this._session.delete();
            this._session = null;
        }
    };
    // Disarms the GC path for a file cleanup() already released.
    FileFinalizer.prototype.release = function () {
        this._file = null;
        this._session = null;
    };
    return FileFinalizer;
}());
var ObjectFinalizer = /** @class */ (function () {
    function ObjectFinalizer(finalizableObject) {
        this._finalizableObject = finalizableObject;
    }
    ObjectFinalizer.prototype.unref = function () {
        this._finalizableObject.unref();
    };
    return ObjectFinalizer;
}());
var AssetWrapper = /** @class */ (function () {
    function AssetWrapper() {
        this.selfUnref = false;
    }
    AssetWrapper.prototype.unref = function () { };
    return AssetWrapper;
}());
var ImageWrapper = /** @class */ (function (_super) {
    __extends(ImageWrapper, _super);
    function ImageWrapper(image, decoded) {
        if (decoded === void 0) { decoded = Promise.resolve(); }
        var _this = _super.call(this) || this;
        _this._nativeImage = image;
        _this.decoded = decoded;
        return _this;
    }
    Object.defineProperty(ImageWrapper.prototype, "nativeImage", {
        get: function () {
            return this._nativeImage;
        },
        enumerable: false,
        configurable: true
    });
    ImageWrapper.prototype.unref = function () {
        if (this.selfUnref) {
            this._nativeImage.unref();
        }
    };
    return ImageWrapper;
}(AssetWrapper));
var AudioWrapper = /** @class */ (function (_super) {
    __extends(AudioWrapper, _super);
    function AudioWrapper(audio) {
        var _this = _super.call(this) || this;
        _this._nativeAudio = audio;
        return _this;
    }
    Object.defineProperty(AudioWrapper.prototype, "nativeAudio", {
        get: function () {
            return this._nativeAudio;
        },
        enumerable: false,
        configurable: true
    });
    AudioWrapper.prototype.unref = function () {
        if (this.selfUnref) {
            this._nativeAudio.unref();
        }
    };
    return AudioWrapper;
}(AssetWrapper));
var FontWrapper = /** @class */ (function (_super) {
    __extends(FontWrapper, _super);
    function FontWrapper(font) {
        var _this = _super.call(this) || this;
        _this._nativeFont = font;
        return _this;
    }
    Object.defineProperty(FontWrapper.prototype, "nativeFont", {
        get: function () {
            return this._nativeFont;
        },
        enumerable: false,
        configurable: true
    });
    FontWrapper.prototype.unref = function () {
        if (this.selfUnref) {
            this._nativeFont.unref();
        }
    };
    return FontWrapper;
}(AssetWrapper));
var CustomFileAssetLoaderWrapper = /** @class */ (function () {
    function CustomFileAssetLoaderWrapper(runtime, loaderCallback, session) {
        if (session === void 0) { session = null; }
        this._assetLoaderCallback = loaderCallback;
        this._session = session;
        this.assetLoader = new runtime.CustomFileAssetLoader({
            loadContents: this.loadContents.bind(this),
        });
    }
    CustomFileAssetLoaderWrapper.prototype.loadContents = function (asset, bytes) {
        var assetWrapper;
        if (asset.isImage) {
            assetWrapper = new ImageAssetWrapper(asset, this._session);
        }
        else if (asset.isAudio) {
            assetWrapper = new AudioAssetWrapper(asset, this._session);
        }
        else if (asset.isFont) {
            assetWrapper = new FontAssetWrapper(asset, this._session);
        }
        else {
            return false;
        }
        return this._assetLoaderCallback(assetWrapper, bytes);
    };
    return CustomFileAssetLoaderWrapper;
}());
/**
 * Rive class representing a FileAsset with relevant metadata fields to describe
 * an asset associated wtih the Rive File
 */
var FileAssetWrapper = /** @class */ (function () {
    function FileAssetWrapper(nativeAsset, session) {
        if (session === void 0) { session = null; }
        this._nativeFileAsset = nativeAsset;
        this._session = session;
    }
    FileAssetWrapper.prototype.decode = function (bytes) {
        // The session travels with the asset so a deferred file's assets are
        // session-typed without the caller needing to know the file's rendering mode.
        this._nativeFileAsset.decode(bytes, this._session);
    };
    Object.defineProperty(FileAssetWrapper.prototype, "name", {
        get: function () {
            return this._nativeFileAsset.name;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FileAssetWrapper.prototype, "fileExtension", {
        get: function () {
            return this._nativeFileAsset.fileExtension;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FileAssetWrapper.prototype, "uniqueFilename", {
        get: function () {
            return this._nativeFileAsset.uniqueFilename;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FileAssetWrapper.prototype, "isAudio", {
        get: function () {
            return this._nativeFileAsset.isAudio;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FileAssetWrapper.prototype, "isImage", {
        get: function () {
            return this._nativeFileAsset.isImage;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FileAssetWrapper.prototype, "isFont", {
        get: function () {
            return this._nativeFileAsset.isFont;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FileAssetWrapper.prototype, "cdnUuid", {
        get: function () {
            return this._nativeFileAsset.cdnUuid;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FileAssetWrapper.prototype, "nativeFileAsset", {
        get: function () {
            return this._nativeFileAsset;
        },
        enumerable: false,
        configurable: true
    });
    return FileAssetWrapper;
}());
/**
 * Rive class extending the FileAsset that exposes a `setRenderImage()` API with a
 * decoded Image (via the `decodeImage()` API) to set a new Image on the Rive FileAsset
 */
var ImageAssetWrapper = /** @class */ (function (_super) {
    __extends(ImageAssetWrapper, _super);
    function ImageAssetWrapper() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    ImageAssetWrapper.prototype.setRenderImage = function (image) {
        this._nativeFileAsset.setRenderImage(image.nativeImage);
    };
    return ImageAssetWrapper;
}(FileAssetWrapper));
/**
 * Rive class extending the FileAsset that exposes a `setAudioSource()` API with a
 * decoded Audio (via the `decodeAudio()` API) to set a new Audio on the Rive FileAsset
 */
var AudioAssetWrapper = /** @class */ (function (_super) {
    __extends(AudioAssetWrapper, _super);
    function AudioAssetWrapper() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    AudioAssetWrapper.prototype.setAudioSource = function (audio) {
        this._nativeFileAsset.setAudioSource(audio.nativeAudio);
    };
    return AudioAssetWrapper;
}(FileAssetWrapper));
/**
 * Rive class extending the FileAsset that exposes a `setFont()` API with a
 * decoded Font (via the `decodeFont()` API) to set a new Font on the Rive FileAsset
 */
var FontAssetWrapper = /** @class */ (function (_super) {
    __extends(FontAssetWrapper, _super);
    function FontAssetWrapper() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    FontAssetWrapper.prototype.setFont = function (font) {
        this._nativeFileAsset.setFont(font.nativeFont);
    };
    return FontAssetWrapper;
}(FileAssetWrapper));
var FakeFinalizationRegistry = /** @class */ (function () {
    function FakeFinalizationRegistry(_) {
    }
    FakeFinalizationRegistry.prototype.register = function (object) {
        object.selfUnref = true;
    };
    FakeFinalizationRegistry.prototype.unregister = function (_) { };
    return FakeFinalizationRegistry;
}());
var MyFinalizationRegistry = typeof FinalizationRegistry !== "undefined"
    ? FinalizationRegistry
    : FakeFinalizationRegistry;
var finalizationRegistry = new MyFinalizationRegistry(function (ob) {
    ob === null || ob === void 0 ? void 0 : ob.unref();
});
var createFinalization = function (target, finalizable) {
    var finalizer = new ObjectFinalizer(finalizable);
    finalizationRegistry.register(target, finalizer);
};



/***/ }),
/* 23 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   RiveFont: () => (/* binding */ RiveFont)
/* harmony export */ });
/* harmony import */ var _runtimeLoader__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(3);
/* harmony import */ var _fallbackFontFetch__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(24);


// Class to manage fallback fonts for Rive.
var RiveFont = /** @class */ (function () {
    // Class is never instantiated
    function RiveFont() {
    }
    /**
     * Set a callback to dynamically set a list of fallback fonts based on the missing glyph and/or style of the default font.
     * Set null to clear the callback.
     * @param fontCallback Callback to set a list of fallback fonts.
     */
    RiveFont.setFallbackFontCallback = function (fontCallback) {
        RiveFont._fallbackFontCallback = fontCallback !== null && fontCallback !== void 0 ? fontCallback : null;
        RiveFont._wireFallbackProc();
    };
    /**
     * @experimental Fetch a font for text that no font in the file, and no font
     * from the fallback font callback, can draw, as iOS and Android do with the
     * system's fonts. Pass `true` for the defaults, `false` or `null` to stop.
     *
     * The fonts are Noto's, picked by the missing character and, for Chinese,
     * Japanese and Korean, by the text's language or else the system languages
     * (see {@link RiveFont.setSystemLanguages}). Only the slice of a font
     * holding that character is fetched, at the weight nearest the text's.
     * Until it arrives the text draws without those characters; a font stays
     * loaded once fetched.
     *
     * Requests go to jsDelivr unless `url` names another host, so they need a
     * network and a content security policy that allows `connect-src` there.
     *
     * Off by default.
     */
    RiveFont.setFallbackFontFetch = function (options) {
        // Setting the callback again has every text reshape with the fonts that
        // arrived.
        RiveFont._fallbackFontFetch = options
            ? new _fallbackFontFetch__WEBPACK_IMPORTED_MODULE_1__.FallbackFontFetch(options === true ? {} : options, RiveFont._wireFallbackProc)
            : null;
        RiveFont._wireFallbackProc();
    };
    /**
     * Set the preferred languages (BCP 47 tags, most preferred first) that text
     * without a `language` of its own shapes and falls back with, like
     * `navigator.languages` is for a page. Pass nothing to follow
     * `navigator.languages`, which is also what happens until this is called,
     * including when the browser's languages change.
     * @param languages The languages to use, or nothing for the browser's.
     */
    RiveFont.setSystemLanguages = function (languages) {
        _runtimeLoader__WEBPACK_IMPORTED_MODULE_0__.RuntimeLoader.setSystemLanguages(languages !== null && languages !== void 0 ? languages : null);
    };
    // Get the pointer value to the Embind Font object from FontWrapper
    RiveFont._fontToPtr = function (fontWrapper) {
        var _a;
        if (fontWrapper == null)
            return null;
        var embindFont = fontWrapper.nativeFont;
        // Zero is a font that did not decode, which is no font to fall back to.
        return ((_a = embindFont === null || embindFont === void 0 ? void 0 : embindFont.ptr) === null || _a === void 0 ? void 0 : _a.call(embindFont)) || null;
    };
    RiveFont._getFallbackPtr = function (fonts, index) {
        if (index < 0 || index >= fonts.length)
            return null;
        return RiveFont._fontToPtr(fonts[index]);
    };
    // What the user's callback gives for this request, if anything.
    RiveFont._callbackFontPtr = function (missingGlyph, fallbackFontIndex, weight, languages) {
        var _a;
        var fontsReturned = (_a = RiveFont._fallbackFontCallback) === null || _a === void 0 ? void 0 : _a.call(RiveFont, missingGlyph, weight, languages);
        if (Array.isArray(fontsReturned)) {
            return RiveFont._getFallbackPtr(fontsReturned, fallbackFontIndex);
        }
        // A single font is given to Rive the first time only; asked again, there
        // are no more fallbacks of the user's to try.
        return fallbackFontIndex === 0 ? RiveFont._fontToPtr(fontsReturned) : null;
    };
    // Gives Rive its fallback font callback once WASM is ready: the user's
    // callback first, then a fetched font for what it has nothing for.
    RiveFont._wireFallbackProc = function () {
        _runtimeLoader__WEBPACK_IMPORTED_MODULE_0__.RuntimeLoader.getInstance(function (rive) {
            var fetched = RiveFont._fallbackFontFetch;
            if (!RiveFont._fallbackFontCallback && !fetched) {
                rive.setFallbackFontCallback(null);
                return;
            }
            rive.setFallbackFontCallback((function (missingGlyph, fallbackFontIndex, weight, languages, cluster) {
                var _a, _b, _c;
                return (_c = (_a = RiveFont._callbackFontPtr(missingGlyph, fallbackFontIndex, weight, languages !== null && languages !== void 0 ? languages : [])) !== null && _a !== void 0 ? _a : (_b = fetched === null || fetched === void 0 ? void 0 : fetched.font(missingGlyph, weight, languages !== null && languages !== void 0 ? languages : [], cluster !== null && cluster !== void 0 ? cluster : [])) === null || _b === void 0 ? void 0 : _b.ptr()) !== null && _c !== void 0 ? _c : null;
            }));
        });
    };
    RiveFont._fallbackFontCallback = null;
    RiveFont._fallbackFontFetch = null;
    return RiveFont;
}());



/***/ }),
/* 24 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   FallbackFontFetch: () => (/* binding */ FallbackFontFetch)
/* harmony export */ });
/* harmony import */ var _runtimeLoader__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(3);

var defaultUrl = "https://cdn.jsdelivr.net/npm/@rive-app/{family}@1";
// "e01-e5b,25cc" as flat [first, last] pairs.
function parseRanges(text) {
    var ranges = [];
    for (var _i = 0, _a = text.split(","); _i < _a.length; _i++) {
        var range = _a[_i];
        var _b = range.split("-"), first_1 = _b[0], _c = _b[1], last = _c === void 0 ? first_1 : _c;
        ranges.push(parseInt(first_1, 16), parseInt(last, 16));
    }
    return ranges;
}
// { name: "e01-e5b,25cc" }, as fonts.json and index.json list codepoints.
function parseNamed(named) {
    return Object.keys(named).map(function (name) { return [name, parseRanges(named[name])]; });
}
function inRanges(ranges, codepoint) {
    for (var i = 0; i < ranges.length; i += 2) {
        if (codepoint >= ranges[i] && codepoint <= ranges[i + 1]) {
            return true;
        }
    }
    return false;
}
// `name`, then the rest of `families`.
function first(name, families) {
    return [name].concat(families.filter(function (other) { return other !== name; }));
}
function hasSubtags(tag, subtags) {
    return (tag[0] === subtags[0] && subtags.every(function (subtag) { return tag.includes(subtag); }));
}
// One Han codepoint is drawn differently by each family, so the first
// language that names one decides, as it does on iOS and Android.
function hanOrder(index, languages) {
    for (var _i = 0, languages_1 = languages; _i < languages_1.length; _i++) {
        var language = languages_1[_i];
        var tag = language.toLowerCase().split(/[-_]/);
        for (var _a = 0, _b = index.hanLanguages; _a < _b.length; _a++) {
            var _c = _b[_a], subtags = _c[0], family = _c[1];
            if (hasSubtags(tag, subtags)) {
                return first(family, index.han);
            }
        }
    }
    return index.han;
}
function candidates(index, missing, languages, cluster) {
    var block = index.blocks.find(function (_a) {
        var ranges = _a[1];
        return inRanges(ranges, missing);
    });
    var families = !block
        ? []
        : block[0] === "han"
            ? hanOrder(index, languages)
            : block[0].split(" ");
    var text = families.filter(function (name) { return name !== index.emojiFamily; });
    if (cluster.includes(0xfe0e)) {
        // Asked to draw as text, so in colour only where no text font has it.
        return text.length < families.length
            ? text.concat(index.emojiFamily)
            : text;
    }
    return cluster.some(function (codepoint) { return inRanges(index.emoji, codepoint); })
        ? first(index.emojiFamily, families)
        : families;
}
// The subset with `missing` that has the most of its cluster: an emoji
// sequence only joins up in a font that has every part of it.
function subsetOf(family, missing, cluster) {
    var key = "".concat(missing, " ").concat(cluster);
    var index = family.found.get(key);
    if (index === undefined) {
        index = -1;
        var most_1 = -1;
        family.subsets.forEach(function (_a, at) {
            var ranges = _a[1];
            var count = inRanges(ranges, missing)
                ? cluster.filter(function (codepoint) { return inRanges(ranges, codepoint); }).length
                : -1;
            if (count > most_1) {
                most_1 = count;
                index = at;
            }
        });
        family.found.set(key, index);
    }
    return index;
}
// Promise chains below, as an async function or an array spread adds its ES5
// helpers to this file, a third of its size.
function fetchOk(url) {
    // The font host has no need to learn which page drew the text.
    return fetch(url, { referrerPolicy: "no-referrer" }).then(function (response) {
        if (!response.ok) {
            throw new Error("".concat(url, " answered ").concat(response.status));
        }
        return response;
    });
}
function fetchJson(url) {
    return fetchOk(url).then(function (response) { return response.json(); });
}
function fetchIndex(url) {
    return fetchJson(url).then(function (json) { return ({
        blocks: parseNamed(json.blocks),
        han: [].concat(json.han || []),
        hanLanguages: Object.keys(json.hanLanguages).map(function (tag) { return [tag.split("-"), json.hanLanguages[tag]]; }),
        emojiFamily: json.emojiFamily,
        emoji: parseRanges(json.emoji),
    }); });
}
function fetchFamily(url) {
    return fetchJson(url).then(function (_a) {
        var weights = _a.weights, subsets = _a.subsets;
        if (!Array.isArray(weights) || !weights.length) {
            throw new Error("".concat(url, " lists no weights"));
        }
        return { weights: weights, subsets: parseNamed(subsets), found: new Map() };
    });
}
function fetchFont(url) {
    return fetchOk(url)
        .then(function (response) { return response.arrayBuffer(); })
        .then(function (bytes) {
        return new Promise(function (resolve) {
            return _runtimeLoader__WEBPACK_IMPORTED_MODULE_0__.RuntimeLoader.getInstance(function (rive) {
                return rive.decodeFont(new Uint8Array(bytes), resolve, null);
            });
        });
    })
        .then(function (font) {
        if (!font.ptr()) {
            throw new Error("".concat(url, " is not a font"));
        }
        return font;
    });
}
/**
 * @internal Finds a font for text nothing else can draw: the Noto families
 * the index lists for the missing codepoint, then the one slice of a family
 * with that codepoint, each fetched on first use.
 */
var FallbackFontFetch = /** @class */ (function () {
    function FallbackFontFetch(options, 
    // Called when a fetch settles, as another font may now be given.
    changed) {
        this.options = options;
        this.changed = changed;
    }
    // Null while a fetch is on its way, and when no family has `missing`.
    FallbackFontFetch.prototype.font = function (missing, weight, languages, cluster) {
        var index = this.load("".concat(this.url("index"), "/index.json"), fetchIndex);
        if (typeof index === "string") {
            return null;
        }
        for (var _i = 0, _a = candidates(index, missing, languages, cluster); _i < _a.length; _i++) {
            var name_1 = _a[_i];
            var url = this.url(name_1);
            var family = this.load("".concat(url, "/fonts.json"), fetchFamily);
            if (family === "loading") {
                return null;
            }
            if (family === "failed") {
                continue;
            }
            var subset = subsetOf(family, missing, cluster);
            if (subset < 0) {
                continue;
            }
            var nearest = family.weights.reduce(function (best, other) {
                return Math.abs(other - weight) < Math.abs(best - weight) ? other : best;
            });
            var font = this.load("".concat(url, "/").concat(family.subsets[subset][0], "-").concat(nearest, ".ttf"), fetchFont);
            if (font !== "failed") {
                return font === "loading" ? null : font;
            }
        }
        return null;
    };
    FallbackFontFetch.prototype.url = function (name) {
        var _a;
        return ((_a = this.options.url) !== null && _a !== void 0 ? _a : defaultUrl).replace(/\{family\}/g, "noto-".concat(name));
    };
    FallbackFontFetch.prototype.load = function (url, request) {
        var _this = this;
        var fetched = FallbackFontFetch.fetched;
        var entry = fetched.get(url);
        if (entry === undefined) {
            entry = "loading";
            fetched.set(url, entry);
            // Called in an executor, so a fetch that throws fails like any other.
            new Promise(function (resolve) { return resolve(request(url)); })
                .catch(function (error) {
                if (!FallbackFontFetch.warned) {
                    FallbackFontFetch.warned = true;
                    console.warn("[Rive] A fallback font could not be fetched, so some text " +
                        "may not draw.", error);
                }
                return "failed";
            })
                .then(function (loaded) {
                fetched.set(url, loaded);
                _this.changed();
            });
        }
        return entry;
    };
    FallbackFontFetch.warned = false;
    // By URL and for the life of the page, so turning this on again fetches
    // nothing twice.
    FallbackFontFetch.fetched = new Map();
    return FallbackFontFetch;
}());



/***/ })
/******/ 	]);
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be in strict mode.
(() => {
"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Alignment: () => (/* binding */ Alignment),
/* harmony export */   DataEnum: () => (/* binding */ DataEnum),
/* harmony export */   DataType: () => (/* binding */ DataType),
/* harmony export */   DeprecationKeys: () => (/* binding */ DeprecationKeys),
/* harmony export */   DrawOptimizationOptions: () => (/* binding */ DrawOptimizationOptions),
/* harmony export */   EventType: () => (/* binding */ EventType),
/* harmony export */   Fit: () => (/* binding */ Fit),
/* harmony export */   Layout: () => (/* binding */ Layout),
/* harmony export */   LoopType: () => (/* binding */ LoopType),
/* harmony export */   Rive: () => (/* binding */ Rive),
/* harmony export */   RiveEventType: () => (/* binding */ RiveEventType),
/* harmony export */   RiveFile: () => (/* binding */ RiveFile),
/* harmony export */   RiveFont: () => (/* reexport safe */ _utils__WEBPACK_IMPORTED_MODULE_3__.RiveFont),
/* harmony export */   RuntimeLoader: () => (/* reexport safe */ _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.RuntimeLoader),
/* harmony export */   SemanticMode: () => (/* reexport safe */ _semantics__WEBPACK_IMPORTED_MODULE_2__.SemanticMode),
/* harmony export */   StateMachineInput: () => (/* binding */ StateMachineInput),
/* harmony export */   StateMachineInputType: () => (/* binding */ StateMachineInputType),
/* harmony export */   Testing: () => (/* binding */ Testing),
/* harmony export */   ViewModel: () => (/* binding */ ViewModel),
/* harmony export */   ViewModelInstance: () => (/* binding */ ViewModelInstance),
/* harmony export */   ViewModelInstanceArtboard: () => (/* binding */ ViewModelInstanceArtboard),
/* harmony export */   ViewModelInstanceAssetFont: () => (/* binding */ ViewModelInstanceAssetFont),
/* harmony export */   ViewModelInstanceAssetImage: () => (/* binding */ ViewModelInstanceAssetImage),
/* harmony export */   ViewModelInstanceBoolean: () => (/* binding */ ViewModelInstanceBoolean),
/* harmony export */   ViewModelInstanceColor: () => (/* binding */ ViewModelInstanceColor),
/* harmony export */   ViewModelInstanceEnum: () => (/* binding */ ViewModelInstanceEnum),
/* harmony export */   ViewModelInstanceList: () => (/* binding */ ViewModelInstanceList),
/* harmony export */   ViewModelInstanceNumber: () => (/* binding */ ViewModelInstanceNumber),
/* harmony export */   ViewModelInstanceString: () => (/* binding */ ViewModelInstanceString),
/* harmony export */   ViewModelInstanceTrigger: () => (/* binding */ ViewModelInstanceTrigger),
/* harmony export */   ViewModelInstanceValue: () => (/* binding */ ViewModelInstanceValue),
/* harmony export */   decodeAudio: () => (/* binding */ decodeAudio),
/* harmony export */   decodeFont: () => (/* binding */ decodeFont),
/* harmony export */   decodeImage: () => (/* binding */ decodeImage)
/* harmony export */ });
/* harmony import */ var _animation__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(1);
/* harmony import */ var _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3);
/* harmony import */ var _semantics__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(7);
/* harmony import */ var _utils__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(13);
var __extends = (undefined && undefined.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __assign = (undefined && undefined.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (undefined && undefined.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (undefined && undefined.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __spreadArray = (undefined && undefined.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};




var RiveError = /** @class */ (function (_super) {
    __extends(RiveError, _super);
    function RiveError() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.isHandledError = true;
        return _this;
    }
    return RiveError;
}(Error));


// #regions helpers
var resolveErrorMessage = function (error) {
    return error && error.isHandledError
        ? error.message
        : "Problem loading file; may be corrupt!";
};
// #region layout
// Fit options for the canvas
var Fit;
(function (Fit) {
    Fit["Cover"] = "cover";
    Fit["Contain"] = "contain";
    Fit["Fill"] = "fill";
    Fit["FitWidth"] = "fitWidth";
    Fit["FitHeight"] = "fitHeight";
    Fit["None"] = "none";
    Fit["ScaleDown"] = "scaleDown";
    Fit["Layout"] = "layout";
})(Fit || (Fit = {}));
// Alignment options for the canvas
var Alignment;
(function (Alignment) {
    Alignment["Center"] = "center";
    Alignment["TopLeft"] = "topLeft";
    Alignment["TopCenter"] = "topCenter";
    Alignment["TopRight"] = "topRight";
    Alignment["CenterLeft"] = "centerLeft";
    Alignment["CenterRight"] = "centerRight";
    Alignment["BottomLeft"] = "bottomLeft";
    Alignment["BottomCenter"] = "bottomCenter";
    Alignment["BottomRight"] = "bottomRight";
})(Alignment || (Alignment = {}));
// Drawing optimization options
var DrawOptimizationOptions;
(function (DrawOptimizationOptions) {
    DrawOptimizationOptions["AlwaysDraw"] = "alwaysDraw";
    DrawOptimizationOptions["DrawOnChanged"] = "drawOnChanged";
})(DrawOptimizationOptions || (DrawOptimizationOptions = {}));
// Alignment options for Rive animations in a HTML canvas
var Layout = /** @class */ (function () {
    function Layout(params) {
        var _a, _b, _c, _d, _e, _f, _g;
        this.fit = (_a = params === null || params === void 0 ? void 0 : params.fit) !== null && _a !== void 0 ? _a : Fit.Contain;
        this.alignment = (_b = params === null || params === void 0 ? void 0 : params.alignment) !== null && _b !== void 0 ? _b : Alignment.Center;
        this.layoutScaleFactor = (_c = params === null || params === void 0 ? void 0 : params.layoutScaleFactor) !== null && _c !== void 0 ? _c : 1;
        this.minX = (_d = params === null || params === void 0 ? void 0 : params.minX) !== null && _d !== void 0 ? _d : 0;
        this.minY = (_e = params === null || params === void 0 ? void 0 : params.minY) !== null && _e !== void 0 ? _e : 0;
        this.maxX = (_f = params === null || params === void 0 ? void 0 : params.maxX) !== null && _f !== void 0 ? _f : 0;
        this.maxY = (_g = params === null || params === void 0 ? void 0 : params.maxY) !== null && _g !== void 0 ? _g : 0;
    }
    // Alternative constructor to build a Layout from an interface/object
    Layout.new = function (_a) {
        var fit = _a.fit, alignment = _a.alignment, minX = _a.minX, minY = _a.minY, maxX = _a.maxX, maxY = _a.maxY;
        warnOnce(DeprecationKeys.legacyConstructors, "This function is deprecated: please use `new Layout({})` instead");
        return new Layout({ fit: fit, alignment: alignment, minX: minX, minY: minY, maxX: maxX, maxY: maxY });
    };
    /**
     * Makes a copy of the layout, replacing any specified parameters
     */
    Layout.prototype.copyWith = function (_a) {
        var fit = _a.fit, alignment = _a.alignment, layoutScaleFactor = _a.layoutScaleFactor, minX = _a.minX, minY = _a.minY, maxX = _a.maxX, maxY = _a.maxY;
        return new Layout({
            fit: fit !== null && fit !== void 0 ? fit : this.fit,
            alignment: alignment !== null && alignment !== void 0 ? alignment : this.alignment,
            layoutScaleFactor: layoutScaleFactor !== null && layoutScaleFactor !== void 0 ? layoutScaleFactor : this.layoutScaleFactor,
            minX: minX !== null && minX !== void 0 ? minX : this.minX,
            minY: minY !== null && minY !== void 0 ? minY : this.minY,
            maxX: maxX !== null && maxX !== void 0 ? maxX : this.maxX,
            maxY: maxY !== null && maxY !== void 0 ? maxY : this.maxY,
        });
    };
    // Returns fit for the Wasm runtime format
    Layout.prototype.runtimeFit = function (rive) {
        if (this.cachedRuntimeFit)
            return this.cachedRuntimeFit;
        var fit;
        if (this.fit === Fit.Cover)
            fit = rive.Fit.cover;
        else if (this.fit === Fit.Contain)
            fit = rive.Fit.contain;
        else if (this.fit === Fit.Fill)
            fit = rive.Fit.fill;
        else if (this.fit === Fit.FitWidth)
            fit = rive.Fit.fitWidth;
        else if (this.fit === Fit.FitHeight)
            fit = rive.Fit.fitHeight;
        else if (this.fit === Fit.ScaleDown)
            fit = rive.Fit.scaleDown;
        else if (this.fit === Fit.Layout)
            fit = rive.Fit.layout;
        else
            fit = rive.Fit.none;
        this.cachedRuntimeFit = fit;
        return fit;
    };
    // Returns alignment for the Wasm runtime format
    Layout.prototype.runtimeAlignment = function (rive) {
        if (this.cachedRuntimeAlignment)
            return this.cachedRuntimeAlignment;
        var alignment;
        if (this.alignment === Alignment.TopLeft)
            alignment = rive.Alignment.topLeft;
        else if (this.alignment === Alignment.TopCenter)
            alignment = rive.Alignment.topCenter;
        else if (this.alignment === Alignment.TopRight)
            alignment = rive.Alignment.topRight;
        else if (this.alignment === Alignment.CenterLeft)
            alignment = rive.Alignment.centerLeft;
        else if (this.alignment === Alignment.CenterRight)
            alignment = rive.Alignment.centerRight;
        else if (this.alignment === Alignment.BottomLeft)
            alignment = rive.Alignment.bottomLeft;
        else if (this.alignment === Alignment.BottomCenter)
            alignment = rive.Alignment.bottomCenter;
        else if (this.alignment === Alignment.BottomRight)
            alignment = rive.Alignment.bottomRight;
        else
            alignment = rive.Alignment.center;
        this.cachedRuntimeAlignment = alignment;
        return alignment;
    };
    return Layout;
}());

// #endregion
// #region runtime

// #endregion
// #region state machines
/**
 * @deprecated State machine inputs are deprecated and will be removed in a
 * future major version: please use data binding properties instead. See
 * {@link https://rive.app/docs/editor/data-binding/migration-guide#state-machine-inputs}
 * for how to migrate.
 */
var StateMachineInputType;
(function (StateMachineInputType) {
    StateMachineInputType[StateMachineInputType["Number"] = 56] = "Number";
    StateMachineInputType[StateMachineInputType["Trigger"] = 58] = "Trigger";
    StateMachineInputType[StateMachineInputType["Boolean"] = 59] = "Boolean";
})(StateMachineInputType || (StateMachineInputType = {}));
/**
 * An input for a state machine
 * @deprecated State machine inputs are deprecated and will be removed in a
 * future major version: please use data binding properties instead. See
 * {@link https://rive.app/docs/editor/data-binding/migration-guide#state-machine-inputs}
 * for how to migrate.
 */
var StateMachineInput = /** @class */ (function () {
    function StateMachineInput(type, runtimeInput, onChange) {
        this.type = type;
        this.runtimeInput = runtimeInput;
        this.onChange = onChange;
    }
    Object.defineProperty(StateMachineInput.prototype, "name", {
        /**
         * Returns the name of the input
         */
        get: function () {
            return this.runtimeInput.name;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(StateMachineInput.prototype, "value", {
        /**
         * Returns the current value of the input
         */
        get: function () {
            return this.runtimeInput.value;
        },
        /**
         * Sets the value of the input
         */
        set: function (value) {
            var _a;
            this.runtimeInput.value = value;
            (_a = this.onChange) === null || _a === void 0 ? void 0 : _a.call(this);
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Fires a trigger; does nothing on Number or Boolean input types
     */
    StateMachineInput.prototype.fire = function () {
        var _a;
        if (this.type === StateMachineInputType.Trigger) {
            this.runtimeInput.fire();
            (_a = this.onChange) === null || _a === void 0 ? void 0 : _a.call(this);
        }
    };
    /**
     * Deletes the input
     */
    StateMachineInput.prototype.delete = function () {
        this.runtimeInput = null;
    };
    return StateMachineInput;
}());

/**
 * @deprecated Subscribing to Rive Events at runtime is deprecated and will be removed in a future major
 * version: please use data binding instead. See
 * {@link https://rive.app/docs/runtimes/web/rive-events} for how to migrate.
 */
var RiveEventType;
(function (RiveEventType) {
    RiveEventType[RiveEventType["General"] = 128] = "General";
    RiveEventType[RiveEventType["OpenUrl"] = 131] = "OpenUrl";
})(RiveEventType || (RiveEventType = {}));
var BaseArtboard = /** @class */ (function () {
    function BaseArtboard(_isBindableArtboard) {
        this.isBindableArtboard = false;
        this.isBindableArtboard = _isBindableArtboard;
    }
    return BaseArtboard;
}());
var Artboard = /** @class */ (function (_super) {
    __extends(Artboard, _super);
    function Artboard(artboard, _file) {
        var _this = _super.call(this, false) || this;
        _this.nativeArtboard = artboard;
        _this.file = _file;
        return _this;
    }
    return Artboard;
}(BaseArtboard));
var BindableArtboard = /** @class */ (function (_super) {
    __extends(BindableArtboard, _super);
    function BindableArtboard(artboard) {
        var _this = _super.call(this, true) || this;
        _this.selfUnref = false;
        _this.nativeArtboard = artboard;
        return _this;
    }
    Object.defineProperty(BindableArtboard.prototype, "viewModel", {
        set: function (value) {
            this.nativeViewModel = value.nativeInstance;
        },
        enumerable: false,
        configurable: true
    });
    BindableArtboard.prototype.destroy = function () {
        var _a;
        if (this.selfUnref) {
            this.nativeArtboard.unref();
            (_a = this.nativeViewModel) === null || _a === void 0 ? void 0 : _a.unref();
        }
    };
    return BindableArtboard;
}(BaseArtboard));
var StateMachine = /** @class */ (function () {
    /**
     * @constructor
     * @param stateMachine runtime state machine object
     * @param instance runtime state machine instance object
     */
    function StateMachine(stateMachine, runtime, playing, artboard, onInputChange) {
        this.stateMachine = stateMachine;
        this.playing = playing;
        this.artboard = artboard;
        this.onInputChange = onInputChange;
        /**
         * Caches the inputs from the runtime
         */
        this.inputs = [];
        this.instance = new runtime.StateMachineInstance(stateMachine, artboard);
        this.initInputs(runtime);
    }
    Object.defineProperty(StateMachine.prototype, "hasFocusNodes", {
        /**
         * Whether this state machine has focus nodes
         */
        get: function () {
            return this.instance.hasFocusNodes();
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(StateMachine.prototype, "name", {
        get: function () {
            return this.stateMachine.name;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(StateMachine.prototype, "statesChanged", {
        /**
         * Returns a list of state names that have changed on this frame
         */
        get: function () {
            var names = [];
            for (var i = 0; i < this.instance.stateChangedCount(); i++) {
                names.push(this.instance.stateChangedNameByIndex(i));
            }
            return names;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Advances the state machine instance by a given time.
     * @param time - the time to advance the animation by in seconds
     */
    StateMachine.prototype.advance = function (time) {
        this.instance.advance(time);
    };
    /**
     * Advances the state machine instance by a given time and apply changes to artboard.
     * @param time - the time to advance the animation by in seconds
     * @returns false once the state machine has nothing left to animate
     */
    StateMachine.prototype.advanceAndApply = function (time) {
        return this.instance.advanceAndApply(time);
    };
    /**
     * Enables semantic tree tracking for this state machine instance.
     */
    StateMachine.prototype.enableSemantics = function () {
        this.instance.enableSemantics();
    };
    /**
     * Returns the incremental semantic diff since the last call, or null
     * if semantics is not enabled or nothing changed.
     */
    StateMachine.prototype.drainSemanticsDiff = function () {
        return this.instance.drainSemanticsDiff();
    };
    /**
     * Fire a semantic action (tap, increase, decrease) on a node.
     * @param nodeId - The semantic node ID to target
     * @param actionType - 0 = tap, 1 = increase, 2 = decrease
     */
    StateMachine.prototype.fireSemanticAction = function (nodeId, actionType) {
        var _a;
        (_a = this.onInputChange) === null || _a === void 0 ? void 0 : _a.call(this);
        this.instance.fireSemanticAction(nodeId, actionType);
    };
    /**
     * When tools that enable accessible experiences traverse elements with focus,
     * we should call this method to focus the semantic node. It will also trigger
     * focus on any Focus listeners for this node
     * @param nodeId ID of the Semantic Node to focus
     * @returns boolean - True if focus was set, false otherwise
     */
    StateMachine.prototype.focusSemanticNode = function (nodeId) {
        var _a;
        (_a = this.onInputChange) === null || _a === void 0 ? void 0 : _a.call(this);
        return this.instance.focusSemanticNode(nodeId);
    };
    /**
     * Returns the number of events reported from the last advance call
     * @returns Number of events reported
     */
    StateMachine.prototype.reportedEventCount = function () {
        return this.instance.reportedEventCount();
    };
    /**
     * Returns a RiveEvent object emitted from the last advance call at the given index
     * of a list of potentially multiple events. If an event at the index is not found,
     * undefined is returned.
     * @param i index of the event reported in a list of potentially multiple events
     * @returns RiveEvent or extended RiveEvent object returned, or undefined
     */
    StateMachine.prototype.reportedEventAt = function (i) {
        return this.instance.reportedEventAt(i);
    };
    /**
     * Fetches references to the state machine's inputs and caches them
     * @param runtime an instance of the runtime; needed for the SMIInput types
     */
    StateMachine.prototype.initInputs = function (runtime) {
        // Fetch the inputs from the runtime if we don't have them
        for (var i = 0; i < this.instance.inputCount(); i++) {
            var input = this.instance.input(i);
            this.inputs.push(this.mapRuntimeInput(input, runtime));
        }
    };
    /**
     * Maps a runtime input to it's appropriate type
     * @param input
     */
    StateMachine.prototype.mapRuntimeInput = function (input, runtime) {
        if (input.type === runtime.SMIInput.bool) {
            return new StateMachineInput(StateMachineInputType.Boolean, input.asBool(), this.onInputChange);
        }
        else if (input.type === runtime.SMIInput.number) {
            return new StateMachineInput(StateMachineInputType.Number, input.asNumber(), this.onInputChange);
        }
        else if (input.type === runtime.SMIInput.trigger) {
            return new StateMachineInput(StateMachineInputType.Trigger, input.asTrigger(), this.onInputChange);
        }
    };
    /**
     * Deletes the backing Wasm state machine instance; once this is called, this
     * state machine is no more.
     */
    StateMachine.prototype.cleanup = function () {
        this.inputs.forEach(function (input) {
            input.delete();
        });
        this.inputs.length = 0;
        this.instance.delete();
    };
    StateMachine.prototype.bindViewModelInstance = function (viewModelInstance) {
        if (viewModelInstance.runtimeInstance != null) {
            this.instance.bindViewModelInstance(viewModelInstance.runtimeInstance);
        }
    };
    /**
     * Get metadata about the state of focus if applicable for this state machine.
     * @returns FocusState - { hasFocus: boolean, expectsKeyboardInput: boolean, expectsTextInput: boolean }
     */
    StateMachine.prototype.focusState = function () {
        return this.instance.focusState();
    };
    /**
     * Clear focus from the Rive focus node tree.
     */
    StateMachine.prototype.clearFocus = function () {
        var _a;
        (_a = this.onInputChange) === null || _a === void 0 ? void 0 : _a.call(this);
        this.instance.clearFocus();
    };
    return StateMachine;
}());
// #endregion
// #region animator
/**
 * Manages animation
 */
var Animator = /** @class */ (function () {
    /**
     * Constructs a new animator
     * @constructor
     * @param runtime Rive runtime; needed to instance animations & state machines
     * @param artboard the artboard that holds all animations and state machines
     * @param animations optional list of animations
     * @param stateMachines optional list of state machines
     */
    function Animator(runtime, artboard, eventManager, animations, stateMachines) {
        if (animations === void 0) { animations = []; }
        if (stateMachines === void 0) { stateMachines = []; }
        this.runtime = runtime;
        this.artboard = artboard;
        this.eventManager = eventManager;
        this.animations = animations;
        this.stateMachines = stateMachines;
    }
    /**
     * Adds animations and state machines by their names. If names are shared
     * between animations & state machines, then the first one found will be
     * created. Best not to use the same names for these in your Rive file.
     * @param animatable the name(s) of animations and state machines to add
     * @returns a list of names of the playing animations and state machines
     */
    Animator.prototype.add = function (animatables, playing, fireEvent, semanticsActive) {
        if (fireEvent === void 0) { fireEvent = true; }
        if (semanticsActive === void 0) { semanticsActive = false; }
        animatables = mapToStringArray(animatables);
        // If animatables is empty, play or pause everything
        if (animatables.length === 0) {
            this.animations.forEach(function (a) { return (a.playing = playing); });
            this.stateMachines.forEach(function (m) { return (m.playing = playing); });
        }
        else {
            // Play/pause already instanced items, or create new instances
            var instancedAnimationNames = this.animations.map(function (a) { return a.name; });
            var instancedMachineNames = this.stateMachines.map(function (m) { return m.name; });
            for (var i = 0; i < animatables.length; i++) {
                var aIndex = instancedAnimationNames.indexOf(animatables[i]);
                var mIndex = instancedMachineNames.indexOf(animatables[i]);
                if (aIndex >= 0 || mIndex >= 0) {
                    if (aIndex >= 0) {
                        // Animation is instanced, play/pause it
                        this.animations[aIndex].playing = playing;
                    }
                    else {
                        // State machine is instanced, play/pause it
                        this.stateMachines[mIndex].playing = playing;
                    }
                }
                else {
                    // Try to create a new animation instance
                    var anim = this.artboard.animationByName(animatables[i]);
                    if (anim) {
                        var newAnimation = new _animation__WEBPACK_IMPORTED_MODULE_0__.Animation(anim, this.artboard, this.runtime, playing);
                        // Display the first frame of the specified animation
                        newAnimation.advance(0);
                        newAnimation.apply(1.0);
                        this.animations.push(newAnimation);
                    }
                    else {
                        // Try to create a new state machine instance
                        var sm = this.artboard.stateMachineByName(animatables[i]);
                        if (sm) {
                            var newStateMachine = new StateMachine(sm, this.runtime, playing, this.artboard, this.onInputChange);
                            if (semanticsActive) {
                                newStateMachine.enableSemantics();
                            }
                            this.stateMachines.push(newStateMachine);
                        }
                    }
                }
            }
        }
        // Fire play/paused events for animations
        if (fireEvent) {
            if (playing) {
                this.eventManager.fire({
                    type: EventType.Play,
                    data: this.playing,
                });
            }
            else {
                this.eventManager.fire({
                    type: EventType.Pause,
                    data: this.paused,
                });
            }
        }
        return playing ? this.playing : this.paused;
    };
    /**
     * Adds linear animations by their names.
     * @param animatables the name(s) of animations to add
     * @param playing whether animations should play on instantiation
     */
    Animator.prototype.initLinearAnimations = function (animatables, playing, isFallingBackFromStateMachines) {
        if (isFallingBackFromStateMachines === void 0) { isFallingBackFromStateMachines = false; }
        // Play/pause already instanced items, or create new instances
        // This validation is kept to maintain compatibility with current behavior.
        // But given that it this is called during artboard initialization
        // it should probably be safe to remove.
        var instancedAnimationNames = this.animations.map(function (a) { return a.name; });
        for (var i = 0; i < animatables.length; i++) {
            var aIndex = instancedAnimationNames.indexOf(animatables[i]);
            if (aIndex >= 0) {
                this.animations[aIndex].playing = playing;
            }
            else {
                // Try to create a new animation instance
                var anim = this.artboard.animationByName(animatables[i]);
                if (anim) {
                    var newAnimation = new _animation__WEBPACK_IMPORTED_MODULE_0__.Animation(anim, this.artboard, this.runtime, playing);
                    // Display the first frame of the specified animation
                    newAnimation.advance(0);
                    newAnimation.apply(1.0);
                    this.animations.push(newAnimation);
                }
                else if (isFallingBackFromStateMachines) { // Throw LoadError if we cannot load the state machine name at all
                    var smInitializationMessage = "State Machine with name ".concat(animatables[i], " not found");
                    throw new RiveError(smInitializationMessage);
                }
                else {
                    console.error("Animation with name ".concat(animatables[i], " not found."));
                }
            }
        }
    };
    /**
     * Adds state machines by their names.
     * @param animatables the name(s) of state machines to add
     * @param playing whether state machines should play on instantiation
     */
    Animator.prototype.initStateMachines = function (animatables, playing, semanticsActive) {
        // Play/pause already instanced items, or create new instances
        // This validation is kept to maintain compatibility with current behavior.
        // But given that it this is called during artboard initialization
        // it should probably be safe to remove.
        var instancedStateMachineNames = this.stateMachines.map(function (a) { return a.name; });
        for (var i = 0; i < animatables.length; i++) {
            var aIndex = instancedStateMachineNames.indexOf(animatables[i]);
            if (aIndex >= 0) {
                this.stateMachines[aIndex].playing = playing;
            }
            else {
                // Try to create a new state machine instance
                var sm = this.artboard.stateMachineByName(animatables[i]);
                if (sm) {
                    var newStateMachine = new StateMachine(sm, this.runtime, playing, this.artboard, this.onInputChange);
                    if (semanticsActive) {
                        newStateMachine.enableSemantics();
                    }
                    this.stateMachines.push(newStateMachine);
                }
                else {
                    console.warn("State Machine with name ".concat(animatables[i], " not found. Falling back to find an animation with the same name."));
                    // TODO: Remove this fallback in next major release as it complicates initialization.
                    // In order to maintain compatibility with current behavior, if a state machine is not found
                    // we look for an animation with the same name
                    this.initLinearAnimations([animatables[i]], playing, true);
                }
            }
        }
    };
    /**
     * Play the named animations/state machines
     * @param animatables the names of the animations/machines to play; plays all if empty
     * @returns a list of the playing items
     */
    Animator.prototype.play = function (animatables) {
        return this.add(animatables, true);
    };
    /**
     * Advance state machines if they are paused after initialization
     */
    Animator.prototype.advanceIfPaused = function () {
        this.stateMachines.forEach(function (sm) {
            if (!sm.playing) {
                sm.advanceAndApply(0);
            }
        });
    };
    /**
     * Pauses named animations and state machines, or everything if nothing is
     * specified
     * @param animatables names of the animations and state machines to pause
     * @returns a list of names of the animations and state machines paused
     */
    Animator.prototype.pause = function (animatables) {
        return this.add(animatables, false);
    };
    /**
     * Set time of named animations
     * @param animations names of the animations to scrub
     * @param value time scrub value, a floating point number to which the playhead is jumped
     * @returns a list of names of the animations that were scrubbed
     */
    Animator.prototype.scrub = function (animatables, value) {
        var forScrubbing = this.animations.filter(function (a) {
            return animatables.includes(a.name);
        });
        forScrubbing.forEach(function (a) { return (a.scrubTo = value); });
        return forScrubbing.map(function (a) { return a.name; });
    };
    Object.defineProperty(Animator.prototype, "playing", {
        /**
         * Returns a list of names of all animations and state machines currently
         * playing
         */
        get: function () {
            return this.animations
                .filter(function (a) { return a.playing; })
                .map(function (a) { return a.name; })
                .concat(this.stateMachines.filter(function (m) { return m.playing; }).map(function (m) { return m.name; }));
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Animator.prototype, "paused", {
        /**
         * Returns a list of names of all animations and state machines currently
         * paused
         */
        get: function () {
            return this.animations
                .filter(function (a) { return !a.playing; })
                .map(function (a) { return a.name; })
                .concat(this.stateMachines.filter(function (m) { return !m.playing; }).map(function (m) { return m.name; }));
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Stops and removes all named animations and state machines
     * @param animatables animations and state machines to remove
     * @returns a list of names of removed items
     */
    Animator.prototype.stop = function (animatables) {
        var _this = this;
        animatables = mapToStringArray(animatables);
        // If nothing's specified, wipe them out, all of them
        var removedNames = [];
        // Stop everything
        if (animatables.length === 0) {
            removedNames = this.animations
                .map(function (a) { return a.name; })
                .concat(this.stateMachines.map(function (m) { return m.name; }));
            // Clean up before emptying the arrays
            this.animations.forEach(function (a) { return a.cleanup(); });
            this.stateMachines.forEach(function (m) { return m.cleanup(); });
            // Empty out the arrays
            this.animations.splice(0, this.animations.length);
            this.stateMachines.splice(0, this.stateMachines.length);
        }
        else {
            // Remove only the named animations/state machines
            var animationsToRemove = this.animations.filter(function (a) {
                return animatables.includes(a.name);
            });
            animationsToRemove.forEach(function (a) {
                a.cleanup();
                _this.animations.splice(_this.animations.indexOf(a), 1);
            });
            var machinesToRemove = this.stateMachines.filter(function (m) {
                return animatables.includes(m.name);
            });
            machinesToRemove.forEach(function (m) {
                m.cleanup();
                _this.stateMachines.splice(_this.stateMachines.indexOf(m), 1);
            });
            removedNames = animationsToRemove
                .map(function (a) { return a.name; })
                .concat(machinesToRemove.map(function (m) { return m.name; }));
        }
        this.eventManager.fire({
            type: EventType.Stop,
            data: removedNames,
        });
        // Return the list of animations removed
        return removedNames;
    };
    Object.defineProperty(Animator.prototype, "isPlaying", {
        /**
         * Returns true if at least one animation is active
         */
        get: function () {
            return (this.animations.reduce(function (acc, curr) { return acc || curr.playing; }, false) ||
                this.stateMachines.reduce(function (acc, curr) { return acc || curr.playing; }, false));
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Animator.prototype, "isPaused", {
        /**
         * Returns true if all animations are paused and there's at least one animation
         */
        get: function () {
            return (!this.isPlaying &&
                (this.animations.length > 0 || this.stateMachines.length > 0));
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Animator.prototype, "isStopped", {
        /**
         * Returns true if there are no playing or paused animations/state machines
         */
        get: function () {
            return this.animations.length === 0 && this.stateMachines.length === 0;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * If there are no animations or state machines, add the first one found
     * @returns the name of the animation or state machine instanced
     */
    Animator.prototype.atLeastOne = function (playing, fireEvent, semanticsActive) {
        if (fireEvent === void 0) { fireEvent = true; }
        if (semanticsActive === void 0) { semanticsActive = false; }
        var instancedName;
        if (this.animations.length === 0 && this.stateMachines.length === 0) {
            if (this.artboard.animationCount() > 0) {
                // Warn only when the v3 default would actually change what plays
                if (this.artboard.stateMachineCount() > 0) {
                    warnOnce(DeprecationKeys.defaultStateMachine, "No `stateMachine` was specified, so the artboard's first linear animation is playing by default. " +
                        "In the next major version, the artboard's state machine will be played by default instead when one exists. " +
                        "Pass the `stateMachine` parameter to adopt that behavior now.");
                }
                // Add the first animation
                this.add([(instancedName = this.artboard.animationByIndex(0).name)], playing, fireEvent);
            }
            else if (this.artboard.stateMachineCount() > 0) {
                // Add the first state machine
                this.add([(instancedName = this.artboard.stateMachineByIndex(0).name)], playing, fireEvent, semanticsActive);
            }
        }
        return instancedName;
    };
    /**
     * Checks if any animations have looped and if so, fire the appropriate event
     */
    Animator.prototype.handleLooping = function () {
        for (var _i = 0, _a = this.animations.filter(function (a) { return a.playing; }); _i < _a.length; _i++) {
            var animation = _a[_i];
            // Emit if the animation looped
            if (animation.loopValue === 0 && animation.loopCount) {
                animation.loopCount = 0;
                // This is a one-shot; if it has ended, delete the instance
                this.stop(animation.name);
            }
            else if (animation.loopValue === 1 && animation.loopCount) {
                this.eventManager.fire({
                    type: EventType.Loop,
                    data: { animation: animation.name, type: LoopType.Loop },
                });
                animation.loopCount = 0;
            }
            // Wasm indicates a loop at each time the animation
            // changes direction, so a full loop/lap occurs every
            // two loop counts
            else if (animation.loopValue === 2 && animation.loopCount > 1) {
                this.eventManager.fire({
                    type: EventType.Loop,
                    data: { animation: animation.name, type: LoopType.PingPong },
                });
                animation.loopCount = 0;
            }
        }
    };
    /**
     * Checks if states have changed in state machines and fires a statechange
     * event
     */
    Animator.prototype.handleStateChanges = function () {
        var statesChanged = [];
        for (var _i = 0, _a = this.stateMachines.filter(function (sm) { return sm.playing; }); _i < _a.length; _i++) {
            var stateMachine = _a[_i];
            statesChanged.push.apply(statesChanged, stateMachine.statesChanged);
        }
        if (statesChanged.length > 0) {
            this.eventManager.fire({
                type: EventType.StateChange,
                data: statesChanged,
            });
        }
    };
    Animator.prototype.handleAdvancing = function (time) {
        this.eventManager.fire({
            type: EventType.Advance,
            data: time,
        });
    };
    return Animator;
}());
// #endregion
// #region events
/**
 * Supported event types triggered in Rive
 */
var EventType;
(function (EventType) {
    EventType["Load"] = "load";
    EventType["LoadError"] = "loaderror";
    EventType["Play"] = "play";
    EventType["Pause"] = "pause";
    EventType["Stop"] = "stop";
    /**
     * @deprecated Loop events are deprecated and will be removed in a future
     * major version: they are only reported for linear animation playback, which
     * is deprecated. Use a state machine to control playback and data binding to
     * react to changes instead. See
     * {@link https://rive.app/docs/editor/data-binding/migration-guide} for how
     * to migrate.
     */
    EventType["Loop"] = "loop";
    EventType["Draw"] = "draw";
    EventType["Advance"] = "advance";
    /**
     * @deprecated Subscribing to state change events at runtime is deprecated
     * and will be removed in a future major version: use data binding (view model
     * property observers) or state machine actions to react to changes from your
     * graphic instead. See
     * {@link https://rive.app/docs/editor/state-machine/states#actions} for more details.
     */
    EventType["StateChange"] = "statechange";
    /**
     * @deprecated Subscribing to Rive Events at runtime is deprecated and will be removed in a future
     * major version: please use data binding instead. See
     * {@link https://rive.app/docs/runtimes/web/rive-events} for how to migrate.
     */
    EventType["RiveEvent"] = "riveevent";
    EventType["AudioStatusChange"] = "audiostatuschange";
})(EventType || (EventType = {}));
var riveEventsDeprecationWarning = "Subscribing to Rive Events at runtime is deprecated and will be removed in a future major version: " +
    "please use data binding instead. See " +
    "https://rive.app/docs/runtimes/web/rive-events for how to migrate.";
var stateMachineInputsDeprecationWarning = "State machine inputs are deprecated and will be removed in a future major version: " +
    "please use data binding properties instead. See " +
    "https://rive.app/docs/editor/data-binding/migration-guide#state-machine-inputs for how to migrate.";
var textRunsDeprecationWarning = "Text run APIs are deprecated and will be removed in a future major version: " +
    "please use data binding instead. See " +
    "https://rive.app/docs/editor/data-binding/migration-guide#updating-text-runs-at-runtime for how to migrate.";
var loopEventsDeprecationWarning = "Loop events are deprecated and will be removed in a future major version: " +
    "they are only reported for linear animation playback, which is deprecated. " +
    "Use a state machine to control playback and data binding to react to changes instead. See " +
    "https://rive.app/docs/editor/data-binding/migration-guide for how to migrate.";
var stateChangeEventsDeprecationWarning = "Subscribing to state change events at runtime is deprecated and will be removed in a future major version: " +
    "use data binding (view model property observers) or state machine actions to react to " +
    "changes from your graphic instead. See " +
    "https://rive.app/docs/editor/state-machine/states#actions for how to migrate.";
/**
 * The deprecations this runtime warns about. Each warning prints its own id, so
 * the value can be copied straight out of the console into
 * {@link Rive.suppressDeprecationWarnings}.
 */
var DeprecationKeys = {
    animationNames: "animation-names",
    animationsParam: "animations-param",
    defaultStateMachine: "default-state-machine",
    legacyConstructors: "legacy-constructors",
    legacyUnsubscribe: "legacy-unsubscribe",
    loopEvents: "loop-events",
    namesArray: "names-array",
    riveEvents: "rive-events",
    scrub: "scrub",
    stateChangeEvents: "state-change-events",
    stateMachineInputs: "state-machine-inputs",
    stateMachinesParam: "state-machines-param",
    textRuns: "text-runs",
};
// Derived from `DeprecationKeys`
var deprecationIds = new Set(Object.keys(DeprecationKeys).map(function (name) { return DeprecationKeys[name]; }));
// Deprecations that a consumer has opted out of. Kept at module scope so
// `warnOnce` can read it without referencing the `Rive` class
var suppressedDeprecations = new Set();
/** @internal Backing store for `Rive.suppressDeprecationWarnings`. */
var setSuppressedDeprecations = function (ids) {
    suppressedDeprecations.clear();
    if (!Array.isArray(ids)) {
        console.warn("[Rive] `suppressDeprecationWarnings` expects an array of deprecation ids, " +
            "received ".concat(typeof ids, ". Nothing was suppressed."));
        return;
    }
    for (var _i = 0, ids_1 = ids; _i < ids_1.length; _i++) {
        var id = ids_1[_i];
        if (deprecationIds.has(id)) {
            suppressedDeprecations.add(id);
        }
    }
};
// Deprecation warnings already emitted; each is logged at most once per page
// session to avoid flooding the console when many instances are created.
var emittedWarnings = new Set();
/**
 * Logs a deprecation warning at most once per page session, unless its id has
 * been passed to `Rive.suppressDeprecationWarnings`.
 */
var warnOnce = function (id, message) {
    if (suppressedDeprecations.has(id)) {
        return;
    }
    var key = "".concat(id, ":").concat(message);
    if (emittedWarnings.has(key)) {
        return;
    }
    emittedWarnings.add(key);
    console.warn("[Rive: ".concat(id, "] ").concat(message, "\n") +
        "To suppress this warning, set Rive.suppressDeprecationWarnings = [\"".concat(id, "\"]"));
};
/**
 * Warns that a playback-control method received an array of names; the next
 * major version restricts these parameters to a single string, since playing
 * multiple animations or state machines at once will not be supported.
 */
var warnIfNamesArray = function (names, methodName) {
    if (Array.isArray(names)) {
        warnOnce(DeprecationKeys.namesArray, "Passing an array of names to `".concat(methodName, "()` is deprecated: in the next major version this parameter will be a single string, and playing multiple animations or state machines at once will not be supported."));
    }
};
/**
 * Warns that a playback-control method received linear animation names;
 * name-based control remains supported for state machines only, so
 * user-specified linear animation names are going away in a future major
 * version.
 */
var warnDeprecatedAnimationNames = function (methodName) {
    warnOnce(DeprecationKeys.animationNames, "Passing linear animation names to `".concat(methodName, "()` is deprecated and will be removed in a future major version: ") +
        "Pass a single state machine name to control playback instead.");
};
/**
 * Looping types: one-shot, loop, and ping-pong
 * @deprecated Loop events are deprecated and will be removed in a future major
 * version: they are only reported for linear animation playback, which is
 * deprecated. Use a state machine to control playback and data binding to
 * react to changes instead.
 */
var LoopType;
(function (LoopType) {
    LoopType["OneShot"] = "oneshot";
    LoopType["Loop"] = "loop";
    LoopType["PingPong"] = "pingpong";
})(LoopType || (LoopType = {}));
// Manages Rive events and listeners
var EventManager = /** @class */ (function () {
    function EventManager(listeners) {
        if (listeners === void 0) { listeners = []; }
        this.listeners = listeners;
    }
    // Gets listeners of specified type
    EventManager.prototype.getListeners = function (type) {
        return this.listeners.filter(function (e) { return e.type === type; });
    };
    // Adds a listener
    EventManager.prototype.add = function (listener) {
        if (!this.listeners.includes(listener)) {
            this.listeners.push(listener);
        }
    };
    /**
     * Removes a listener
     * @param listener the listener with the callback to be removed
     */
    EventManager.prototype.remove = function (listener) {
        // We can't simply look for the listener as it'll be a different instance to
        // one originally subscribed. Find all the listeners of the right type and
        // then check their callbacks which should match.
        for (var i = 0; i < this.listeners.length; i++) {
            var currentListener = this.listeners[i];
            if (currentListener.type === listener.type) {
                if (currentListener.callback === listener.callback) {
                    this.listeners.splice(i, 1);
                    break;
                }
            }
        }
    };
    /**
     * Clears all listeners of specified type, or every listener if no type is
     * specified
     * @param type the type of listeners to clear, or all listeners if not
     * specified
     */
    EventManager.prototype.removeAll = function (type) {
        var _this = this;
        if (!type) {
            this.listeners.splice(0, this.listeners.length);
        }
        else {
            this.listeners
                .filter(function (l) { return l.type === type; })
                .forEach(function (l) { return _this.remove(l); });
        }
    };
    // Fires an event
    EventManager.prototype.fire = function (event) {
        var eventListeners = this.getListeners(event.type);
        eventListeners.forEach(function (listener) { return listener.callback(event); });
    };
    return EventManager;
}());
// Manages a queue of tasks
var TaskQueueManager = /** @class */ (function () {
    function TaskQueueManager(eventManager) {
        this.eventManager = eventManager;
        this.queue = [];
    }
    // Adds a task top the queue
    TaskQueueManager.prototype.add = function (task) {
        this.queue.push(task);
    };
    // Processes all tasks in the queue
    TaskQueueManager.prototype.process = function () {
        while (this.queue.length > 0) {
            var task = this.queue.shift();
            if (task === null || task === void 0 ? void 0 : task.action) {
                task.action();
            }
            if (task === null || task === void 0 ? void 0 : task.event) {
                this.eventManager.fire(task.event);
            }
        }
    };
    return TaskQueueManager;
}());
// #endregion
// #region Audio
var SystemAudioStatus;
(function (SystemAudioStatus) {
    SystemAudioStatus[SystemAudioStatus["AVAILABLE"] = 0] = "AVAILABLE";
    SystemAudioStatus[SystemAudioStatus["UNAVAILABLE"] = 1] = "UNAVAILABLE";
})(SystemAudioStatus || (SystemAudioStatus = {}));
// Class to handle audio context availability and status changes
var AudioManager = /** @class */ (function (_super) {
    __extends(AudioManager, _super);
    function AudioManager() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this._started = false;
        _this._enabled = false;
        _this._status = SystemAudioStatus.UNAVAILABLE;
        return _this;
    }
    AudioManager.prototype.delay = function (time) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (resolve) { return setTimeout(resolve, time); })];
            });
        });
    };
    AudioManager.prototype.timeout = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (_, reject) { return setTimeout(reject, 50); })];
            });
        });
    };
    // Alerts animations on status changes and removes the listeners to avoid alerting twice.
    AudioManager.prototype.reportToListeners = function () {
        this.fire({ type: EventType.AudioStatusChange });
        this.removeAll();
    };
    /**
     * The audio context has been resolved.
     * Alert any listeners that we can now play audio.
     * Rive will now play audio at the configured volume.
     */
    AudioManager.prototype.enableAudio = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                if (!this._enabled) {
                    this._enabled = true;
                    this._status = SystemAudioStatus.AVAILABLE;
                    this.reportToListeners();
                }
                return [2 /*return*/];
            });
        });
    };
    /**
     * Check if we are able to play audio.
     *
     * We currently check the audio context, when resume() returns before a timeout we know that the
     * audio context is running and we can enable audio.
     */
    AudioManager.prototype.testAudio = function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!(this._status === SystemAudioStatus.UNAVAILABLE &&
                            this._audioContext !== null)) return [3 /*break*/, 4];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, Promise.race([this._audioContext.resume(), this.timeout()])];
                    case 2:
                        _b.sent();
                        this.enableAudio();
                        return [3 /*break*/, 4];
                    case 3:
                        _a = _b.sent();
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Establish audio for use with rive.
     * We both test if we can use audio intermittently and listen for user interaction.
     * The aim is to enable audio playback as soon as the browser allows this.
     */
    AudioManager.prototype._establishAudio = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!!this._started) return [3 /*break*/, 5];
                        this._started = true;
                        if (!(typeof window == "undefined")) return [3 /*break*/, 1];
                        this.enableAudio();
                        return [3 /*break*/, 5];
                    case 1:
                        this._audioContext = new AudioContext();
                        this.listenForUserAction();
                        _a.label = 2;
                    case 2:
                        if (!(this._status === SystemAudioStatus.UNAVAILABLE)) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.testAudio()];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, this.delay(1000)];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    AudioManager.prototype.listenForUserAction = function () {
        var _this = this;
        // NOTE: AudioContexts are ready immediately if requested in a ui callback
        // we *could* re request one in this listener.
        var _clickListener = function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // note this has "better" results than calling `await this.testAudio()`
                // as we force audio to be enabled in the current thread, rather than chancing
                // the thread to be passed over for some other async context
                this.enableAudio();
                return [2 /*return*/];
            });
        }); };
        // NOTE: we should test this on mobile/pads
        document.addEventListener("pointerdown", _clickListener, {
            once: true,
        });
    };
    /**
     * Establish the audio context for rive, this lets rive know that we can play audio.
     */
    AudioManager.prototype.establishAudio = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                this._establishAudio();
                return [2 /*return*/];
            });
        });
    };
    Object.defineProperty(AudioManager.prototype, "systemVolume", {
        get: function () {
            if (this._status === SystemAudioStatus.UNAVAILABLE) {
                // We do an immediate test to avoid depending on the delay of the running test
                this.testAudio();
                return 0;
            }
            return 1;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(AudioManager.prototype, "status", {
        get: function () {
            return this._status;
        },
        enumerable: false,
        configurable: true
    });
    return AudioManager;
}(EventManager));
var audioManager = new AudioManager();
var FakeResizeObserver = /** @class */ (function () {
    function FakeResizeObserver() {
    }
    FakeResizeObserver.prototype.observe = function () { };
    FakeResizeObserver.prototype.unobserve = function () { };
    FakeResizeObserver.prototype.disconnect = function () { };
    return FakeResizeObserver;
}());
var MyResizeObserver = globalThis.ResizeObserver || FakeResizeObserver;
/**
 * This class takes care of any observers that will be attached to an animation.
 * It should be treated as a singleton because observers are much more performant
 * when used for observing multiple elements by a single instance.
 */
var ObjectObservers = /** @class */ (function () {
    function ObjectObservers() {
        var _this = this;
        this._elementsMap = new Map();
        /**
         * Resize observers trigger both when the element changes its size and also when the
         * element is added or removed from the document.
         */
        this._onObservedEntry = function (entry) {
            var observed = _this._elementsMap.get(entry.target);
            // An entry queued before remove() can still arrive after it.
            if (observed) {
                observed.onResize(entry.target.clientWidth == 0 || entry.target.clientHeight == 0);
            }
            else {
                _this._resizeObserver.unobserve(entry.target);
            }
        };
        this._onObserved = function (entries) {
            entries.forEach(_this._onObservedEntry);
        };
        this._resizeObserver = new MyResizeObserver(this._onObserved);
    }
    // Adds an observable element
    ObjectObservers.prototype.add = function (element, onResize) {
        var observed = {
            onResize: onResize,
            element: element,
        };
        this._elementsMap.set(element, observed);
        this._resizeObserver.observe(element);
        return observed;
    };
    // Removes an observable element
    ObjectObservers.prototype.remove = function (observed) {
        this._resizeObserver.unobserve(observed.element);
        this._elementsMap.delete(observed.element);
    };
    return ObjectObservers;
}());
var observers = new ObjectObservers();
// #endregion
// #region Rive
var nextRiveInstanceId = 0;
// Instances whose requestAnimationFrame stopped because they settled.
var settledInstances = new Set();
// Live instances created with enableSettling.
var settlingEnabledInstanceCount = 0;
// Bumped by every asset change. The change has no owning instance to wake, so
// draw() compares this to its frame-start value and doesn't settle if it moved.
var assetGeneration = 0;
/**
 * Resolves which animation/state machine names playback should start with.
 * The `stateMachine` parameter takes priority; the deprecated plural
 * `animations`/`stateMachines` parameters apply only when it
 * is not provided.
 */
var resolveStartingPlayback = function (_a) {
    var stateMachine = _a.stateMachine, animations = _a.animations, stateMachines = _a.stateMachines;
    if (animations !== undefined) {
        warnOnce(DeprecationKeys.animationsParam, "The `animations` parameter is deprecated and will be removed in a future major version: please use the `stateMachine` parameter to play a state machine instead.");
    }
    if (stateMachines !== undefined) {
        warnOnce(DeprecationKeys.stateMachinesParam, "The `stateMachines` parameter is deprecated: please use `stateMachine` with a single state machine name instead.");
    }
    if (stateMachine) {
        return {
            startingAnimationNames: [],
            startingStateMachineNames: [stateMachine],
        };
    }
    return {
        startingAnimationNames: mapToStringArray(animations),
        startingStateMachineNames: mapToStringArray(stateMachines),
    };
};
var RiveFile = /** @class */ (function () {
    function RiveFile(params) {
        // Allow the runtime to automatically load assets hosted in Rive's runtime.
        this.enableRiveAssetCDN = true;
        // Decode parts of the file on first use instead of at import.
        this.deferDecoding = false;
        // When true, emits performance.mark/measure entries during RiveFile load.
        this.enablePerfMarks = false;
        this.referenceCount = 0;
        this.destroyed = false;
        this.selfUnref = false;
        this.bindableArtboards = [];
        // Deferred rendering was requested; the session may still be null if this
        // build has no deferred support.
        this.deferred = false;
        // The session this file imported through, null when immediate. Owned here:
        // it has to outlive the file, so it is deleted after the file is released.
        this.session = null;
        // Attaching is once per session: a detached session can never replay again,
        // so a claimed file re-imports for the next instance implicitly. Mirrors the native
        // latch (WebGL2DeferredSession::everBound, C2DDeferredSession::claim).
        this._sessionClaimed = false;
        // Releasing this file has to be deterministic once a session owns its
        // resources, so the finalizer is disarmed rather than left to GC.
        this.fileFinalizer = null;
        this.boundElsewhereWarned = false;
        this.src = params.src;
        this.buffer = params.buffer;
        this.deferred = !!params.enableGPUCanvas;
        if (params.assetLoader)
            this.assetLoader = params.assetLoader;
        this.enableRiveAssetCDN =
            typeof params.enableRiveAssetCDN == "boolean"
                ? params.enableRiveAssetCDN
                : true;
        this.deferDecoding = !!params.deferDecoding;
        this.cloud = params.cloud && (0,_runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.cloudOptions)(params.cloud);
        this.enablePerfMarks = !!params.enablePerfMarks;
        if (this.enablePerfMarks)
            _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.RuntimeLoader.enablePerfMarks = true;
        // New event management system
        this.eventManager = new EventManager();
        if (params.onLoad)
            this.on(EventType.Load, params.onLoad);
        if (params.onLoadError)
            this.on(EventType.LoadError, params.onLoadError);
    }
    RiveFile.prototype.releaseFile = function () {
        var _a, _b;
        // Release here rather than leaving it to the finalization registry. The
        // native file frees GL-backed resources when its last reference goes, and
        // callers reach this with the renderer's context current; a finalizer runs
        // with none, so those deletes would silently do nothing.
        (_a = this.fileFinalizer) === null || _a === void 0 ? void 0 : _a.release();
        (_b = this.file) === null || _b === void 0 ? void 0 : _b.unref();
        this.fileFinalizer = null;
        this.file = null;
    };
    RiveFile.prototype.releaseSession = function () {
        var _a;
        // Known limitation: cleanup() on a file an instance is still drawing
        // deletes the session under it. A RiveFile's creator holds no reference of
        // its own, so their cleanup() can take the count to zero.
        (_a = this.session) === null || _a === void 0 ? void 0 : _a.delete();
        this.session = null;
    };
    RiveFile.prototype.releaseBindableArtboards = function () {
        this.bindableArtboards.forEach(function (bindableArtboard) {
            return bindableArtboard.destroy();
        });
    };
    RiveFile.prototype.initData = function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, error_1, loader, loaderWrapper, _b, error_2, fileFinalizer;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!(this.src && !this.buffer)) return [3 /*break*/, 4];
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 3, , 4]);
                        _a = this;
                        return [4 /*yield*/, loadRiveFile(this.src)];
                    case 2:
                        _a.buffer = _d.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _d.sent();
                        if (error_1 instanceof Error) {
                            throw error_1;
                        }
                        throw new RiveError(RiveFile.fileLoadErrorMessage);
                    case 4:
                        if (this.destroyed) {
                            return [2 /*return*/];
                        }
                        if (this.deferred && this.session === null) {
                            this.session = RiveFile.makeDeferredSession(this.runtime);
                        }
                        if (this.assetLoader) {
                            loaderWrapper = new _utils__WEBPACK_IMPORTED_MODULE_3__.CustomFileAssetLoaderWrapper(this.runtime, this.assetLoader, this.session);
                            loader = loaderWrapper.assetLoader;
                        }
                        // Load the Rive file
                        if (this.enablePerfMarks)
                            performance.mark('rive:file-load:start');
                        _d.label = 5;
                    case 5:
                        _d.trys.push([5, 7, , 8]);
                        _b = this;
                        return [4 /*yield*/, this.runtime.load(new Uint8Array(this.buffer), loader, this.enableRiveAssetCDN, this.session, this.deferDecoding, _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.RuntimeLoader.addFileCloud(this.runtime, (_c = this.cloud) !== null && _c !== void 0 ? _c : null))];
                    case 6:
                        _b.file = _d.sent();
                        return [3 /*break*/, 8];
                    case 7:
                        error_2 = _d.sent();
                        // The finalizer that would reclaim the session is only registered once
                        // the import succeeds, so a failed load has to release it here.
                        this.releaseSession();
                        throw error_2;
                    case 8:
                        if (this.enablePerfMarks) {
                            performance.mark('rive:file-load:end');
                            performance.measure('rive:file-load', 'rive:file-load:start', 'rive:file-load:end');
                        }
                        if (this.destroyed) {
                            this.releaseFile();
                            this.releaseSession();
                            return [2 /*return*/];
                        }
                        if (this.file === null) {
                            // A malformed file resolves to null rather than rejecting. Release the
                            // session now: a finalizer for a file that does not exist would keep it
                            // alive until GC, or for as long as the caller holds the failed RiveFile.
                            this.releaseSession();
                            this.fireLoadError(RiveFile.fileLoadErrorMessage);
                            return [2 /*return*/];
                        }
                        fileFinalizer = new _utils__WEBPACK_IMPORTED_MODULE_3__.FileFinalizer(this.file, this.session);
                        this.fileFinalizer = fileFinalizer;
                        _utils__WEBPACK_IMPORTED_MODULE_3__.finalizationRegistry.register(this, fileFinalizer);
                        this.eventManager.fire({
                            type: EventType.Load,
                            data: this,
                        });
                        return [2 /*return*/];
                }
            });
        });
    };
    RiveFile.prototype.loadRiveFileBytes = function () {
        return __awaiter(this, void 0, void 0, function () {
            var bufferPromise;
            return __generator(this, function (_a) {
                if (this.enablePerfMarks)
                    performance.mark('rive:fetch-riv:start');
                bufferPromise = this.src
                    ? loadRiveFile(this.src)
                    : Promise.resolve(this.buffer);
                if (this.enablePerfMarks && this.src) {
                    bufferPromise.then(function () {
                        performance.mark('rive:fetch-riv:end');
                        performance.measure('rive:fetch-riv', 'rive:fetch-riv:start', 'rive:fetch-riv:end');
                    });
                }
                return [2 /*return*/, bufferPromise];
            });
        });
    };
    RiveFile.prototype.loadRuntime = function () {
        return __awaiter(this, void 0, void 0, function () {
            var runtimePromise;
            return __generator(this, function (_a) {
                if (this.enablePerfMarks)
                    performance.mark('rive:await-wasm:start');
                runtimePromise = _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.RuntimeLoader.awaitInstance();
                if (this.enablePerfMarks) {
                    runtimePromise.then(function () {
                        performance.mark('rive:await-wasm:end');
                        performance.measure('rive:await-wasm', 'rive:await-wasm:start', 'rive:await-wasm:end');
                    });
                }
                return [2 /*return*/, runtimePromise];
            });
        });
    };
    RiveFile.prototype.init = function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, bufferResolved, runtimeResolved, error_3;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // If no source file url specified, it's a bust
                        if (!this.src && !this.buffer) {
                            this.fireLoadError(RiveFile.missingErrorMessage);
                            return [2 /*return*/];
                        }
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, Promise.all([this.loadRiveFileBytes(), this.loadRuntime()])];
                    case 2:
                        _a = _b.sent(), bufferResolved = _a[0], runtimeResolved = _a[1];
                        if (this.destroyed) {
                            return [2 /*return*/];
                        }
                        // .riv file buffer and WASM runtime instance
                        this.buffer = bufferResolved;
                        this.runtime = runtimeResolved;
                        if (this.enablePerfMarks)
                            performance.mark('rive:init-data:start');
                        return [4 /*yield*/, this.initData()];
                    case 3:
                        _b.sent();
                        if (this.enablePerfMarks) {
                            performance.mark('rive:init-data:end');
                            performance.measure('rive:init-data', 'rive:init-data:start', 'rive:init-data:end');
                        }
                        return [3 /*break*/, 5];
                    case 4:
                        error_3 = _b.sent();
                        this.fireLoadError(error_3 instanceof Error ? error_3.message : RiveFile.fileLoadErrorMessage);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    RiveFile.prototype.fireLoadError = function (message) {
        this.eventManager.fire({
            type: EventType.LoadError,
            data: message,
        });
        throw new RiveError(message);
    };
    /**
     * Subscribe to Rive-generated events
     * @param type the type of event to subscribe to
     * @param callback callback to fire when the event occurs
     */
    RiveFile.prototype.on = function (type, callback) {
        this.eventManager.add({
            type: type,
            callback: callback,
        });
    };
    /**
     * Unsubscribes from a Rive-generated event
     * @param type the type of event to unsubscribe from
     * @param callback the callback to unsubscribe
     */
    RiveFile.prototype.off = function (type, callback) {
        this.eventManager.remove({
            type: type,
            callback: callback,
        });
    };
    RiveFile.prototype.cleanup = function () {
        this.referenceCount -= 1;
        if (this.referenceCount <= 0) {
            this.removeAllRiveEventListeners();
            this.releaseFile();
            this.releaseBindableArtboards();
            // Everything imported through the session is gone; the session can go.
            this.releaseSession();
            this.destroyed = true;
        }
    };
    // Deferred is only compiled into some runtime builds, so feature detect it
    // and degrade to an immediate import rather than failing the load.
    RiveFile.makeDeferredSession = function (runtime) {
        var _a, _b;
        var session = (_b = (_a = runtime.makeDeferredSession) === null || _a === void 0 ? void 0 : _a.call(runtime)) !== null && _b !== void 0 ? _b : null;
        if (session === null && !RiveFile.deferredUnsupportedWarned) {
            RiveFile.deferredUnsupportedWarned = true;
            console.warn("Rive: `enableGPUCanvas: true` was ignored because this runtime build has no GPU Canvas support; importing in immediate mode. Use a @rive-app/webgl2 or @rive-app/canvas build with deferred rendering compiled in.");
        }
        return session;
    };
    Object.defineProperty(RiveFile.prototype, "deferredSession", {
        /**
         * @internal The deferred session this file imported through, or null if it
         * was imported in immediate mode.
         */
        get: function () {
            return this.session;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(RiveFile.prototype, "deferredRequested", {
        /**
         * @internal Whether deferred was asked for, even when this build could not
         * honor it and imported immediate.
         */
        get: function () {
            return this.deferred;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(RiveFile.prototype, "sessionClaimed", {
        /**
         * @internal Whether this file's session has ever been attached to a renderer.
         * Attaching is once per session, so a claimed file re-imports for the next
         * instance even after the renderer it was bound to is gone.
         */
        get: function () {
            return this._sessionClaimed;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * @internal Marks this file's session as spent. There is no matching release:
     * a session that has been attached can never replay for another renderer.
     */
    RiveFile.prototype.claimSession = function () {
        this._sessionClaimed = true;
    };
    /**
     * @internal One warning per file however many instances collide on it.
     */
    RiveFile.prototype.warnBoundElsewhereOnce = function () {
        if (this.boundElsewhereWarned) {
            return;
        }
        this.boundElsewhereWarned = true;
        console.warn("Rive: this deferred RiveFile is already bound to another Rive instance's canvas, and a deferred session cannot span canvases. Re-importing the file for this instance (an extra parse of the retained buffer, no extra network request).");
    };
    /**
     * @internal Re-imports this file from its retained buffer into a mode of its
     * own. The copy is owned by whoever asked for it and never joins this file's
     * reference count.
     */
    RiveFile.prototype.reimport = function (deferred) {
        return __awaiter(this, void 0, void 0, function () {
            var copy;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        copy = new RiveFile({
                            buffer: this.buffer,
                            assetLoader: this.assetLoader,
                            enableRiveAssetCDN: this.enableRiveAssetCDN,
                            deferDecoding: this.deferDecoding,
                            cloud: this.cloud,
                            enablePerfMarks: this.enablePerfMarks,
                            enableGPUCanvas: deferred,
                        });
                        return [4 /*yield*/, copy.init()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/, copy];
                }
            });
        });
    };
    /**
     * Unsubscribes all Rive listeners from an event type, or everything if no type is
     * given
     * @param type the type of event to unsubscribe from, or all types if
     * undefined
     */
    RiveFile.prototype.removeAllRiveEventListeners = function (type) {
        this.eventManager.removeAll(type);
    };
    RiveFile.prototype.getInstance = function () {
        if (this.file !== null) {
            this.referenceCount += 1;
            return this.file;
        }
    };
    RiveFile.prototype.destroyIfUnused = function () {
        if (this.referenceCount <= 0) {
            this.cleanup();
        }
    };
    RiveFile.prototype.createBindableArtboard = function (nativeBindableArtboard) {
        if (nativeBindableArtboard != null) {
            var bindableArtboard = new BindableArtboard(nativeBindableArtboard);
            (0,_utils__WEBPACK_IMPORTED_MODULE_3__.createFinalization)(bindableArtboard, bindableArtboard.nativeArtboard);
            this.bindableArtboards.push(bindableArtboard);
            return bindableArtboard;
        }
        return null;
    };
    /**
     * @deprecated This function is deprecated. For better stability and memory management
     * use `getBindableArtboard()` instead.
     * @param {string} name - The name of the artboard.
     * @returns {Artboard} The artboard to bind to.
     */
    RiveFile.prototype.getArtboard = function (name) {
        var nativeArtboard = this.file.artboardByName(name);
        if (nativeArtboard != null) {
            return new Artboard(nativeArtboard, this);
        }
    };
    RiveFile.prototype.getBindableArtboard = function (name) {
        var nativeArtboard = this.file.bindableArtboardByName(name);
        return this.createBindableArtboard(nativeArtboard);
    };
    RiveFile.prototype.getDefaultBindableArtboard = function () {
        var nativeArtboard = this.file.bindableArtboardDefault();
        return this.createBindableArtboard(nativeArtboard);
    };
    RiveFile.prototype.internalBindableArtboardFromArtboard = function (artboard) {
        var nativeBindableArtboard = this.file.internalBindableArtboardFromArtboard(artboard);
        return this.createBindableArtboard(nativeBindableArtboard);
    };
    RiveFile.prototype.viewModelByName = function (name) {
        var viewModel = this.file.viewModelByName(name);
        if (viewModel !== null) {
            return new ViewModel(viewModel);
        }
        return null;
    };
    /**
     * @returns the names of the file's global view models, in file order.
     */
    RiveFile.prototype.globalViewModelNames = function () {
        return this.file.globalViewModelNames();
    };
    // Error message for missing source or buffer
    RiveFile.missingErrorMessage = "Rive source file or data buffer required";
    // Error message for file load error
    RiveFile.fileLoadErrorMessage = "The file failed to load";
    // Deferred support is per build, so the warning is per page, not per file.
    RiveFile.deferredUnsupportedWarned = false;
    return RiveFile;
}());

var Rive = /** @class */ (function () {
    function Rive(params) {
        var _this = this;
        var _a, _b, _c, _d, _e, _f;
        // Tracks if a Rive file is loaded
        this.loaded = false;
        // Tracks if a Rive file is destroyed
        this.destroyed = false;
        // Reference of an object that handles any observers for the animation
        this._observed = null;
        /**
         * Tracks if a Rive file is loaded; we need this in addition to loaded as some
         * commands (e.g. contents) can be called as soon as the file is loaded.
         * However, playback commands need to be queued and run in order once initial
         * animations and autoplay has been sorted out. This applies to play, pause,
         * and start.
         */
        this.readyForPlaying = false;
        // Deferred rendering was requested for this instance. The file it renders
        // has the final say, since a file's mode is fixed at import.
        this.deferredRenderer = false;
        // Whether a deferred instance may hand its canvas to the replay worker.
        this.useReplayWorker = true;
        // Decides the context attributes on every init(); cleared if the renderer can't inkbleed.
        this._inkbleedCapable = false;
        this._inkbleed = false;
        // Whether this instance imported the file in `riveFile` (true) or the caller
        // supplied it (false). Only a file we imported may be released without a
        // matching getInstance(): a caller's file is theirs however this init ends.
        this.ownsRiveFile = false;
        // Runtime artboard
        this.artboard = null;
        // place to clear up pointer/touch event listeners
        this.eventCleanup = null;
        // Manages keyboard and DOM-focus interactions for the canvas.
        this._keyboardInteractions = null;
        // Polls game controllers and forwards input to the first playing state machine.
        this._gamepadInteractions = null;
        this.shouldDisableRiveListeners = false;
        this.shouldDisableGamepad = false;
        this._gamepadOptions = {
            requireFocus: false,
        };
        this.automaticallyHandleEvents = false;
        this.dispatchPointerExit = true;
        // Allow all pointers to be passed to the runtime
        this.enableMultiTouch = false;
        // Allow the runtime to automatically load assets hosted in Rive's runtime.
        this.enableRiveAssetCDN = true;
        // Forwarded to the file this instance imports itself.
        this.deferDecoding = false;
        this.semanticsMode = _semantics__WEBPACK_IMPORTED_MODULE_2__.SemanticMode.Disabled;
        this.semanticsOptions = {
            riveCanvasLabel: "Rive animation",
        };
        /** True when this instance may drain semantics and render the overlay. */
        this._semanticsActive = false;
        // Keep a local value of the set volume to update it asynchronously
        this._volume = 1;
        // Keep a local value of the set width to update it asynchronously
        this._artboardWidth = undefined;
        // Keep a local value of the set height to update it asynchronously
        this._artboardHeight = undefined;
        // Keep a local value of the device pixel ratio used in rendering and canvas/artboard resizing
        this._devicePixelRatioUsed = 1;
        // The canvas size the renderer shrank the canvas to, and by how much.
        this._sizeLimitedCanvas = null;
        // Whether the canvas element's size is 0
        this._hasZeroSize = false;
        // Whether a draw operation needs to be forced
        this._needsRedraw = false;
        // Canvas width and height. Values are lazily updated so they might
        // not be in sync with current canvas size.
        this._currentCanvasWidth = 0;
        this._currentCanvasHeight = 0;
        // Audio event listener
        this._audioEventListener = null;
        // draw method bound to the class
        this._boundDraw = null;
        // Page visibility handler — prevents state machine advancing / rAF from being invoked with large time delta
        // when the browser tab is switched back to after being hidden.
        this._pageVisibilityHandler = null;
        // True only when the page visibility handler itself cancelled an active frame.
        // Set by stopRendering(), cleared by startRendering(). Prevents the
        // visibilitychange handler from restarting a rendering loop the caller intentionally stopped.
        this._explicitlyStoppedRendering = false;
        this._enableSettling = false;
        // Bumped by every wake. draw() compares it to its frame-start value and
        // doesn't settle if a wake happened mid-frame (e.g. from a callback), since
        // that change wasn't advanced.
        this._wakeGeneration = 0;
        // Registered on bound view model instances so their writes restart this instance's loop.
        this._wakeFromViewModel = function () { return _this.wake(); };
        this._viewModelInstance = null;
        // User-provided global view model instances, keyed by their global view
        // model's name. Globals not present here are still driven by the default
        // instances the runtime seeds; the getter only surfaces instances the user
        // has explicitly set.
        this._globalViewModelInstances = new Map();
        this._dataEnums = null;
        this._tabIndex = null;
        this._prevHasFocus = false;
        this._prevWantsTextInputSession = false;
        // Pointer-down defers the proxy focus: mousedown's default would refocus the canvas and
        // touchstart isn't user activation; pointer-up focuses it.
        this._inPointerDownDrain = false;
        this._focusOptions = {
            allowFocusInterrupt: false,
        };
        // Tracks the semantic tree for the given graphic
        this._semanticTree = null;
        this._accessibilityOverlay = null;
        /**
         * True when an input to the accessibility overlay's artboard→canvas transform
         * (layout fit/alignment/bounds, devicePixelRatio, or layout scale) has changed
         * and the matrix must be recomputed on the next overlay update. Avoids calling
         * computeAlignment every frame when only the semantic tree changed.
         */
        this._overlayTransformDirty = true;
        // Module-level counter for unique instance IDs for semantic overlay containers
        this._instanceId = "".concat(nextRiveInstanceId++);
        this.drawOptimization = DrawOptimizationOptions.DrawOnChanged;
        // When true, emits performance.mark/measure entries for load and render.
        this.enablePerfMarks = false;
        // Durations to generate a frame for the last second. Used for performance profiling.
        this.durations = [];
        this.frameTimes = [];
        this.frameCount = 0;
        this.isTouchScrollEnabled = false;
        this.onCanvasResize = function (hasZeroSize) {
            var toggledDisplay = _this._hasZeroSize !== hasZeroSize;
            _this._hasZeroSize = hasZeroSize;
            if (!hasZeroSize) {
                if (toggledDisplay) {
                    _this.resizeDrawingSurfaceToCanvas();
                }
            }
            else if (!_this._layout.maxX || !_this._layout.maxY) {
                _this.resizeToCanvas();
            }
        };
        this.isEditingHostFocused = function () { var _a, _b; return (_b = (_a = _this._keyboardInteractions) === null || _a === void 0 ? void 0 : _a.isEditingHostFocused()) !== null && _b !== void 0 ? _b : false; };
        this.isFocusWithinCanvas = function () {
            var _a, _b, _c;
            if (typeof document === "undefined") {
                return false;
            }
            // Inside a shadow root, document.activeElement is the shadow host.
            var root = _this.canvas instanceof HTMLCanvasElement ? _this.canvas.getRootNode() : null;
            var active = (_a = (typeof ShadowRoot !== "undefined" && root instanceof ShadowRoot
                ? root.activeElement
                : null)) !== null && _a !== void 0 ? _a : document.activeElement;
            if (!active) {
                return false;
            }
            // Canvas, overlay and the text input proxy.
            if (_this._keyboardInteractions) {
                return _this._keyboardInteractions.isInFocusDomain(active);
            }
            if (active === _this.canvas) {
                return true;
            }
            var overlay = (_c = (_b = _this._accessibilityOverlay) === null || _b === void 0 ? void 0 : _b.getSemanticOverlayContainer()) !== null && _c !== void 0 ? _c : null;
            return !!overlay && overlay.contains(active);
        };
        // rAF time of the last frame; 0 makes the next frame start the clock.
        this.lastRenderTime = 0;
        // Tracks the current animation frame request
        this.frameRequestId = null;
        /**
         * Used be draw to track when a second of active rendering time has passed.
         * Used for debugging purposes
         */
        this.renderSecondTimer = 0;
        this._boundDraw = this.draw.bind(this);
        if (typeof document !== 'undefined') {
            this._pageVisibilityHandler = this._onPageVisibilityChange.bind(this);
            document.addEventListener('visibilitychange', this._pageVisibilityHandler);
        }
        this.canvas = params.canvas;
        if (params.canvas.constructor === HTMLCanvasElement) {
            this._observed = observers.add(this.canvas, this.onCanvasResize);
        }
        this._currentCanvasWidth = this.canvas.width;
        this._currentCanvasHeight = this.canvas.height;
        this.src = params.src;
        this.buffer = params.buffer;
        this.riveFile = params.riveFile;
        this.layout = (_a = params.layout) !== null && _a !== void 0 ? _a : new Layout();
        this.shouldDisableRiveListeners = !!params.shouldDisableRiveListeners;
        this.shouldDisableGamepad = !!params.shouldDisableGamepad;
        this._gamepadOptions = (_b = params.gamepadOptions) !== null && _b !== void 0 ? _b : this._gamepadOptions;
        this.isTouchScrollEnabled = !!params.isTouchScrollEnabled;
        if (params.automaticallyHandleEvents) {
            warnOnce(DeprecationKeys.riveEvents, "The `automaticallyHandleEvents` parameter is deprecated. " +
                riveEventsDeprecationWarning);
        }
        this.automaticallyHandleEvents = !!params.automaticallyHandleEvents;
        this.dispatchPointerExit =
            params.dispatchPointerExit === false
                ? params.dispatchPointerExit
                : this.dispatchPointerExit;
        this.enableMultiTouch = !!params.enableMultiTouch;
        this.drawOptimization = (_c = params.drawingOptions) !== null && _c !== void 0 ? _c : this.drawOptimization;
        this._enableSettling = !!params.enableSettling;
        if (this._enableSettling) {
            settlingEnabledInstanceCount++;
        }
        this.enableRiveAssetCDN =
            params.enableRiveAssetCDN === undefined
                ? true
                : params.enableRiveAssetCDN;
        this.deferDecoding = !!params.deferDecoding;
        this.cloud = params.cloud && (0,_runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.cloudOptions)(params.cloud);
        this.enablePerfMarks = !!params.enablePerfMarks;
        if (this.enablePerfMarks)
            _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.RuntimeLoader.enablePerfMarks = true;
        this._focusOptions = (_d = params.focusOptions) !== null && _d !== void 0 ? _d : this._focusOptions;
        this._tabIndex = (_e = params.tabIndex) !== null && _e !== void 0 ? _e : null;
        this.deferredRenderer = !!params.enableGPUCanvas;
        this.useReplayWorker = (_f = params.useReplayWorker) !== null && _f !== void 0 ? _f : true;
        this._inkbleedCapable = !!params.enableInkbleed;
        this._inkbleed = this._inkbleedCapable;
        // New event management system
        this.eventManager = new EventManager();
        if (params.onLoad)
            this.on(EventType.Load, params.onLoad);
        if (params.onLoadError)
            this.on(EventType.LoadError, params.onLoadError);
        if (params.onPlay)
            this.on(EventType.Play, params.onPlay);
        if (params.onPause)
            this.on(EventType.Pause, params.onPause);
        if (params.onStop)
            this.on(EventType.Stop, params.onStop);
        if (params.onLoop)
            this.on(EventType.Loop, params.onLoop);
        if (params.onStateChange)
            this.on(EventType.StateChange, params.onStateChange);
        if (params.onAdvance)
            this.on(EventType.Advance, params.onAdvance);
        /**
         * @deprecated Use camelCase'd versions instead.
         */
        if (params.onload && !params.onLoad)
            this.on(EventType.Load, params.onload);
        if (params.onloaderror && !params.onLoadError)
            this.on(EventType.LoadError, params.onloaderror);
        if (params.onplay && !params.onPlay)
            this.on(EventType.Play, params.onplay);
        if (params.onpause && !params.onPause)
            this.on(EventType.Pause, params.onpause);
        if (params.onstop && !params.onStop)
            this.on(EventType.Stop, params.onstop);
        if (params.onloop && !params.onLoop)
            this.on(EventType.Loop, params.onloop);
        if (params.onstatechange && !params.onStateChange)
            this.on(EventType.StateChange, params.onstatechange);
        /**
         * Asset loading
         */
        if (params.assetLoader)
            this.assetLoader = params.assetLoader;
        // Hook up the task queue
        this.taskQueue = new TaskQueueManager(this.eventManager);
        this.init({
            src: this.src,
            buffer: this.buffer,
            riveFile: this.riveFile,
            autoplay: params.autoplay,
            autoBind: params.autoBind,
            stateMachine: params.stateMachine,
            animations: params.animations,
            stateMachines: params.stateMachines,
            artboard: params.artboard,
            useOffscreenRenderer: params.useOffscreenRenderer,
            tabIndex: params.tabIndex,
            semanticsMode: params.semanticsMode,
            semanticsOptions: params.semanticsOptions,
            enableGPUCanvas: this.deferredRenderer,
        });
    }
    Object.defineProperty(Rive, "suppressDeprecationWarnings", {
        /**
         * Deprecation warnings to silence, by {@link DeprecationId}. Each warning
         * prints the id needed to silence it, so you can copy it out of the console.
         *
         * ```ts
         * Rive.suppressDeprecationWarnings = ["rive-events", "text-runs"];
         * ```
         *
         * Assigning replaces the whole list.
         * There is no option to silence everything
         */
        get: function () {
            return Object.freeze(Array.from(suppressedDeprecations));
        },
        set: function (ids) {
            setSuppressedDeprecations(ids);
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "canvasPixelRatio", {
        // Canvas pixels per CSS pixel: the device pixel ratio, times the renderer's
        // shrink while the canvas keeps the size it was shrunk to.
        get: function () {
            var _a, _b;
            var limited = this._sizeLimitedCanvas;
            var scale = limited &&
                limited.width === ((_a = this.canvas) === null || _a === void 0 ? void 0 : _a.width) &&
                limited.height === ((_b = this.canvas) === null || _b === void 0 ? void 0 : _b.height)
                ? limited.scale
                : 1;
            return this._devicePixelRatioUsed * scale;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "viewModelCount", {
        get: function () {
            return this.file.viewModelCount();
        },
        enumerable: false,
        configurable: true
    });
    // Alternative constructor to build a Rive instance from an interface/object
    Rive.new = function (params) {
        warnOnce(DeprecationKeys.legacyConstructors, "This function is deprecated: please use `new Rive({})` instead");
        return new Rive(params);
    };
    /**
     * @experimental Turns on semantics and the accessibility overlay for this
     * instance. Idempotent; safe to call before or after load. Use this to drive
     * a consumer-controlled accessibility toggle when constructed with the
     * default {@link SemanticMode.Disabled}.
     */
    Rive.prototype.enableSemantics = function () {
        this.wake();
        this.semanticsMode = _semantics__WEBPACK_IMPORTED_MODULE_2__.SemanticMode.Enabled;
        this.activateSemantics();
    };
    Rive.prototype.activateSemantics = function () {
        if (this._semanticsActive || this.semanticsMode === _semantics__WEBPACK_IMPORTED_MODULE_2__.SemanticMode.Disabled) {
            return;
        }
        this._semanticsActive = true;
        this.syncSemanticsOnStateMachines();
    };
    Rive.prototype.syncSemanticsOnStateMachines = function () {
        if (!this._semanticsActive || !this.animator) {
            return;
        }
        for (var _i = 0, _a = this.animator.stateMachines; _i < _a.length; _i++) {
            var stateMachine = _a[_i];
            stateMachine.enableSemantics();
        }
    };
    /**
     * Tears down the semantic tree and accessibility overlay. The overlay captures the
     * active state machine in its action closures, so it must not outlive the
     * instances it points at (reset/load delete them)
     */
    Rive.prototype.cleanupSemantics = function () {
        this._semanticTree = null;
        if (this._accessibilityOverlay) {
            this._accessibilityOverlay.destroy();
            this._accessibilityOverlay = null;
        }
    };
    // Event handler for when audio context becomes available
    Rive.prototype.onSystemAudioChanged = function () {
        this.volume = this._volume;
    };
    // Initializes the Rive object either from constructor or load()
    Rive.prototype.init = function (_a) {
        var _this = this;
        var _b, _c, _d, _e, _f;
        var src = _a.src, buffer = _a.buffer, riveFile = _a.riveFile, stateMachine = _a.stateMachine, animations = _a.animations, stateMachines = _a.stateMachines, artboard = _a.artboard, _g = _a.autoplay, autoplay = _g === void 0 ? false : _g, _h = _a.useOffscreenRenderer, useOffscreenRenderer = _h === void 0 ? false : _h, _j = _a.autoBind, autoBind = _j === void 0 ? false : _j, tabIndex = _a.tabIndex, semanticsMode = _a.semanticsMode, semanticsOptions = _a.semanticsOptions, enableGPUCanvas = _a.enableGPUCanvas;
        if (this.destroyed) {
            return;
        }
        // Validated before any state changes, so a call with no source leaves a
        // running instance untouched.
        if (!src && !buffer && !riveFile) {
            throw new RiveError(Rive.missingErrorMessage);
        }
        // Reload releases the outgoing file in the same order cleanup() uses:
        // artboard, then the renderer's session, then the file. The artboard goes
        // first because it holds an rcp<File> and its resources came from the
        // session about to be released. stop() has already deleted the animation
        // and state machine instances; reload deliberately skips cleanupInstances(),
        // which would also drop the event listeners load() keeps in place.
        if (this.artboard) {
            // Free GPU-backed resources with their own context current. No-op on
            // the canvas2d build.
            (_c = (_b = this.renderer) === null || _b === void 0 ? void 0 : _b.bindContext) === null || _c === void 0 ? void 0 : _c.call(_b);
            (_d = this.animator) === null || _d === void 0 ? void 0 : _d.stop();
            this.artboard.delete();
            this.artboard = null;
        }
        // Detach before the session is deleted: the handle dies with it.
        if (this.renderer) {
            (_f = (_e = this.renderer).detachSession) === null || _f === void 0 ? void 0 : _f.call(_e);
        }
        this.releaseCurrentRiveFile(/* isTeardown */ false);
        this.src = src;
        this.buffer = buffer;
        this.riveFile = riveFile;
        // initData flips this if it ends up importing the file itself.
        this.ownsRiveFile = false;
        // Sticky across reloads so a constructor-set flag survives; an explicit
        // `false` still turns it off.
        this.deferredRenderer = enableGPUCanvas !== null && enableGPUCanvas !== void 0 ? enableGPUCanvas : this.deferredRenderer;
        this._tabIndex = tabIndex !== null && tabIndex !== void 0 ? tabIndex : null;
        this.semanticsMode = semanticsMode !== null && semanticsMode !== void 0 ? semanticsMode : _semantics__WEBPACK_IMPORTED_MODULE_2__.SemanticMode.Disabled;
        this.semanticsOptions = semanticsOptions !== null && semanticsOptions !== void 0 ? semanticsOptions : this.semanticsOptions;
        // Names of the animations and state machines that should be initialized
        var _k = resolveStartingPlayback({
            stateMachine: stateMachine,
            animations: animations,
            stateMachines: stateMachines,
        }), startingAnimationNames = _k.startingAnimationNames, startingStateMachineNames = _k.startingStateMachineNames;
        // Ensure loaded is marked as false if loading new file
        this.loaded = false;
        this.readyForPlaying = false;
        this.lastRenderTime = 0;
        // Ensure the runtime is loaded. On WebGPU, also wait for a device, which
        // is replaced asynchronously after the last one was lost; a failure
        // surfaces when the renderer is made.
        _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.RuntimeLoader.awaitInstance()
            .then(function (runtime) {
            return runtime.initWebGPU
                ? runtime.initWebGPU().then(function () { return runtime; }, function () { return runtime; })
                : runtime;
        })
            .then(function (runtime) {
            var _a, _b;
            if (_this.destroyed) {
                return;
            }
            _this.runtime = runtime;
            runtime.onAssetChange = Rive.wakeSettledInstances;
            _this.removeRiveListeners();
            // load() reinitializes without cleanupInstances(); drop any stale overlay
            // bound to the previous file's state machines (no-op on first construct).
            _this.cleanupSemantics();
            _this.deleteRiveRenderer();
            // Read before making the renderer: a WebGPU canvas with no size comes
            // back from it 1x1.
            var unsized = !(_this.canvas.width || _this.canvas.height);
            // Get the canvas where you want to render the animation and create a renderer
            if (_this.enablePerfMarks)
                performance.mark('rive:make-renderer:start');
            try {
                // Always immediate at creation; a deferred file attaches its session
                // to this renderer once the file has loaded.
                _this.renderer = _this.runtime.makeRenderer(_this.canvas, useOffscreenRenderer, {
                    inkbleed: _this._inkbleedCapable,
                    // An immediate file would only re-import for the worker.
                    replayWorker: _this.deferredRenderer &&
                        ((_b = (_a = _this.riveFile) === null || _a === void 0 ? void 0 : _a.deferredRequested) !== null && _b !== void 0 ? _b : true) &&
                        _this.useReplayWorker,
                    onCanvasSizeLimited: function (width, height) {
                        return _this.followRendererResize(width, height);
                    },
                    // Draws notice a restored context, so one has to be scheduled.
                    onContextRestored: function () {
                        _this.removeFromSettledInstances();
                        if (!_this._explicitlyStoppedRendering) {
                            _this.scheduleRendering();
                        }
                    },
                });
                if (!_this.renderer) {
                    throw new Error("Renderer is null, cannot render Rive on the canvas.");
                }
            }
            catch (e) {
                console.error(e);
                throw new RiveError(_this.runtime.initWebGPU
                    ? "Unable to create the renderer, your environment may not support WebGPU. Try the @rive-app/webgl2 runtime as an alternative."
                    : "Unable to create the renderer, your environment may not support WebGL. Try the @rive-app/canvas runtime as an alternative.");
            }
            if (_this._inkbleedCapable) {
                _this.applyInkbleed();
            }
            if (_this.enablePerfMarks) {
                performance.mark('rive:make-renderer:end');
                performance.measure('rive:make-renderer', 'rive:make-renderer:start', 'rive:make-renderer:end');
            }
            // Initial size adjustment based on devicePixelRatio if no width/height are
            // specified explicitly
            if (unsized) {
                _this.resizeDrawingSurfaceToCanvas();
            }
            // Load Rive data from a source uri or a data buffer
            _this.initData(artboard, startingAnimationNames, startingStateMachineNames, autoplay, autoBind)
                .then(function (hasInitialized) {
                if (hasInitialized) {
                    return _this.setupRiveListeners();
                }
            })
                .catch(function (e) {
                // initData already catches RiveErrors for load issues like artboard/state machine initialization
                // failures, so just console error and catch here so we don't double-fire the LoadError event
                console.error(e);
            });
        })
            .catch(function (e) {
            _this.eventManager.fire({ type: EventType.LoadError, data: e.message });
        });
    };
    /**
     * Setup Rive Listeners on the canvas
     * @param riveListenerOptions - Enables TouchEvent events on the canvas. Set to true to allow
     * touch scrolling on the canvas element on touch-enabled devices
     * i.e. { isTouchScrollEnabled: true }
     */
    Rive.prototype.setupRiveListeners = function (riveListenerOptions) {
        var _this = this;
        if (this.eventCleanup) {
            this.eventCleanup();
        }
        this.cleanupKeyboardInteractions();
        if (!this.shouldDisableRiveListeners) {
            var playingStateMachines = this.animator.stateMachines.filter(function (sm) { return sm.playing; });
            var activeStateMachines = playingStateMachines
                .filter(function (sm) { return _this.runtime.hasListeners(sm.instance); })
                .map(function (sm) { return sm.instance; });
            var touchScrollEnabledOption = this.isTouchScrollEnabled;
            var dispatchPointerExit = this.dispatchPointerExit;
            var enableMultiTouch = this.enableMultiTouch;
            if (riveListenerOptions &&
                "isTouchScrollEnabled" in riveListenerOptions) {
                touchScrollEnabledOption = riveListenerOptions.isTouchScrollEnabled;
            }
            this.eventCleanup = (0,_utils__WEBPACK_IMPORTED_MODULE_3__.registerTouchInteractions)({
                canvas: this.canvas,
                artboard: this.artboard,
                stateMachines: activeStateMachines,
                renderer: this.renderer,
                rive: this.runtime,
                fit: this._layout.runtimeFit(this.runtime),
                alignment: this._layout.runtimeAlignment(this.runtime),
                isTouchScrollEnabled: touchScrollEnabledOption,
                dispatchPointerExit: dispatchPointerExit,
                enableMultiTouch: enableMultiTouch,
                layoutScaleFactor: this._layout.layoutScaleFactor,
                advanceAndDrain: this.advanceAndDrainForPointer.bind(this),
                wake: this.wake.bind(this),
                summonKeyboard: this.summonKeyboardForGesture.bind(this),
                isTextProxyFocused: this.isEditingHostFocused,
            });
            this.ensureKeyboardInteractions();
            this.ensureGamepadInteractions();
        }
    };
    Object.defineProperty(Rive.prototype, "focusStateMachine", {
        // Assumes a single state machine drives focus.
        get: function () {
            return this.animator.stateMachines.find(function (sm) { return sm.playing && sm.hasFocusNodes; });
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Wire keyboard interactions when a playing state machine has focus nodes.
     * Called at listener setup and lazily each frame so late-bound bindable artboards work.
     */
    Rive.prototype.ensureKeyboardInteractions = function () {
        var _this = this;
        if (this._keyboardInteractions ||
            this.shouldDisableRiveListeners ||
            typeof window === "undefined" ||
            !(this.canvas instanceof HTMLCanvasElement)) {
            return;
        }
        var smWithFocusNodes = this.focusStateMachine;
        if (!smWithFocusNodes) {
            return;
        }
        var currentCanvasTabIndex = this.canvas.tabIndex;
        if (currentCanvasTabIndex === -1 || isNaN(currentCanvasTabIndex)) {
            this.canvas.tabIndex = (this._tabIndex !== null ? this._tabIndex : 0);
        }
        this._keyboardInteractions = new _utils__WEBPACK_IMPORTED_MODULE_3__.KeyboardInteractions({
            canvas: this.canvas,
            stateMachine: smWithFocusNodes.instance,
            hasFocusNodes: true,
            getOverlayElement: function () { var _a, _b; return (_b = (_a = _this._accessibilityOverlay) === null || _a === void 0 ? void 0 : _a.getSemanticOverlayContainer()) !== null && _b !== void 0 ? _b : null; },
            onInput: function () { return _this.wake(); },
        });
    };
    /** Runs inside touchend/mouseup so focusing the proxy raises the mobile keyboard. */
    Rive.prototype.summonKeyboardForGesture = function () {
        if (!this._keyboardInteractions)
            return;
        var activeSm = this.focusStateMachine;
        if (!activeSm)
            return;
        if (this.wantsTextInputSession(activeSm.focusState().expectsTextInput)) {
            this._keyboardInteractions.summonForPointer();
        }
    };
    /** expectsTextInput (not key listeners alone), and with semantics on a textField. */
    Rive.prototype.wantsTextInputSession = function (expectsTextInput) {
        var _a;
        if (!expectsTextInput)
            return false;
        var node = (_a = this._semanticTree) === null || _a === void 0 ? void 0 : _a.focusedNode();
        return node === undefined || node.role === _semantics__WEBPACK_IMPORTED_MODULE_2__.SemanticRole.textField;
    };
    Rive.prototype.advanceAndDrainForPointer = function (elapsedTime, options) {
        this.wake();
        if (!(options === null || options === void 0 ? void 0 : options.pointerDown)) {
            this.advanceAndReportChanges(elapsedTime);
            return;
        }
        this._inPointerDownDrain = true;
        try {
            this.advanceAndReportChanges(elapsedTime);
        }
        finally {
            this._inPointerDownDrain = false;
        }
    };
    Rive.prototype.cleanupKeyboardInteractions = function () {
        var _a;
        if (this._keyboardInteractions) {
            this._keyboardInteractions.cleanup();
            this._keyboardInteractions = null;
        }
        this._prevWantsTextInputSession = false;
        (_a = this._accessibilityOverlay) === null || _a === void 0 ? void 0 : _a.releaseEditingHost(null, null);
    };
    // Survives play/pause/stop so the state machine only receives missed changes on resume.
    Rive.prototype.ensureGamepadInteractions = function () {
        var _this = this;
        if (this._gamepadInteractions ||
            this.shouldDisableGamepad ||
            this.shouldDisableRiveListeners) {
            return;
        }
        this._gamepadInteractions = new _utils__WEBPACK_IMPORTED_MODULE_3__.GamepadInteractions({
            requireFocus: !!this._gamepadOptions.requireFocus,
            isFocusWithin: this.isFocusWithinCanvas,
            onPadConnected: function () { return _this.wake(); },
        });
    };
    Rive.prototype.cleanupGamepadInteractions = function () {
        var _a;
        (_a = this._gamepadInteractions) === null || _a === void 0 ? void 0 : _a.dispose();
        this._gamepadInteractions = null;
    };
    /**
     * Remove Rive Listeners setup on the canvas
     */
    Rive.prototype.removeRiveListeners = function () {
        if (this.eventCleanup) {
            this.eventCleanup();
            this.eventCleanup = null;
        }
        this.cleanupKeyboardInteractions();
    };
    /**
     * If the instance has audio and the system audio is not ready
     * we hook the instance to the audio manager
     */
    Rive.prototype.initializeAudio = function () {
        var _this = this;
        var _a;
        // Initialize audio if needed
        if (audioManager.status == SystemAudioStatus.UNAVAILABLE) {
            if (this.file.hasAudio ||
                (((_a = this.artboard) === null || _a === void 0 ? void 0 : _a.hasAudio) && this._audioEventListener === null)) {
                this._audioEventListener = {
                    type: EventType.AudioStatusChange,
                    callback: function () { return _this.onSystemAudioChanged(); },
                };
                audioManager.add(this._audioEventListener);
                audioManager.establishAudio();
            }
        }
    };
    Rive.prototype.initArtboardSize = function () {
        if (!this.artboard)
            return;
        // Use preset values if they are not undefined
        this._artboardWidth = this.artboard.width =
            this._artboardWidth || this.artboard.width;
        this._artboardHeight = this.artboard.height =
            this._artboardHeight || this.artboard.height;
    };
    // Initializes runtime with Rive data and preps for playing.
    // Returns true for successful initialization.
    Rive.prototype.initData = function (artboardName, animationNames, stateMachineNames, autoplay, autoBind) {
        return __awaiter(this, void 0, void 0, function () {
            var riveFile, error_4, msg;
            var _a, _b, _c, _d, _e, _f;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        _g.trys.push([0, 8, , 9]);
                        // A caller-supplied riveFile is theirs to release; one we import here is
                        // ours, which matters if a deferred fallback replaces it below.
                        this.ownsRiveFile = this.riveFile == null;
                        if (!this.ownsRiveFile) return [3 /*break*/, 2];
                        riveFile = new RiveFile({
                            src: this.src,
                            buffer: this.buffer,
                            enableRiveAssetCDN: this.enableRiveAssetCDN,
                            deferDecoding: this.deferDecoding,
                            cloud: this.cloud,
                            assetLoader: this.assetLoader,
                            enablePerfMarks: this.enablePerfMarks,
                            // The instance owns this file, so its flag is the file's flag.
                            enableGPUCanvas: this.deferredRenderer,
                        });
                        this.riveFile = riveFile;
                        return [4 /*yield*/, riveFile.init()];
                    case 1:
                        _g.sent();
                        if (this.destroyed) {
                            // In the very unlikely scenario where the rive file created by this Rive is shared by
                            // another rive file, we only want to destroy it if this file is the only owner.
                            riveFile.destroyIfUnused();
                            return [2 /*return*/, false];
                        }
                        _g.label = 2;
                    case 2:
                        if (!(this.riveFile.deferredSession !== null ||
                            this.deferredRenderer ||
                            ((_b = (_a = this.renderer) === null || _a === void 0 ? void 0 : _a.replaysOnWorker) === null || _b === void 0 ? void 0 : _b.call(_a)) === true)) return [3 /*break*/, 7];
                        if (!(((_d = (_c = this.renderer) === null || _c === void 0 ? void 0 : _c.replaysOnWorker) === null || _d === void 0 ? void 0 : _d.call(_c)) === true)) return [3 /*break*/, 4];
                        return [4 /*yield*/, _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.RuntimeLoader.awaitReplayCaps()];
                    case 3:
                        _g.sent();
                        _g.label = 4;
                    case 4:
                        if (!!this.destroyed) return [3 /*break*/, 6];
                        return [4 /*yield*/, this.resolveDeferredRendering()];
                    case 5:
                        _g.sent();
                        _g.label = 6;
                    case 6:
                        if (this.destroyed) {
                            // cleanup() ran during a re-import. Taking a reference now would
                            // resurrect a file this instance is never going to draw. Only ours
                            // to release — a caller-supplied file stays theirs.
                            if (this.ownsRiveFile) {
                                (_e = this.riveFile) === null || _e === void 0 ? void 0 : _e.destroyIfUnused();
                            }
                            return [2 /*return*/, false];
                        }
                        _g.label = 7;
                    case 7:
                        this.file = this.riveFile.getInstance();
                        // Initialize and draw frame
                        this.initArtboard(artboardName, animationNames, stateMachineNames, autoplay, autoBind);
                        // Initialize the artboard size
                        this.initArtboardSize();
                        // Check for audio
                        this.initializeAudio();
                        if (this.semanticsMode === _semantics__WEBPACK_IMPORTED_MODULE_2__.SemanticMode.Enabled) {
                            this.activateSemantics();
                        }
                        else if (this._semanticsActive) {
                            this.syncSemanticsOnStateMachines();
                        }
                        // Everything's set up, emit a load event
                        try {
                            this.loaded = true;
                            this.eventManager.fire({
                                type: EventType.Load,
                                data: (_f = this.src) !== null && _f !== void 0 ? _f : "buffer",
                            });
                        }
                        catch (e) {
                            // If any synchronous errors surface from the user-supplied onLoad callback,
                            // this will console.error the error but will not invoke LoadError (onLoadError).
                            // Notably, this will not interfere with Rive rendering
                            console.error(e);
                        }
                        // Only initialize paused state machines after the load event has been fired
                        // to allow users to initialize inputs and view models before the first advance
                        this.animator.advanceIfPaused();
                        // Flag ready for playback commands and clear the task queue; this order
                        // is important or it may infinitely recurse
                        this.readyForPlaying = true;
                        this.taskQueue.process();
                        this.drawFrame();
                        return [2 /*return*/, true];
                    case 8:
                        error_4 = _g.sent();
                        msg = resolveErrorMessage(error_4);
                        this.eventManager.fire({ type: EventType.LoadError, data: msg });
                        return [2 /*return*/, Promise.reject(msg)];
                    case 9: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Settles which rendering mode this Rive instance runs in. The file dictates: its rendering mode
     * is fixed at import, and an immediate renderer silently drops a deferred
     * file's resources. Every mismatch warns and degrades to something that
     * renders, so users shouldn't have a blank canvas. A fallback self-reimport replaces `this.riveFile`;
     * only a file this instance imported is released when that happens.
     */
    Rive.prototype.resolveDeferredRendering = function () {
        return __awaiter(this, void 0, void 0, function () {
            var file, ownsFile, renderer, session, deferredOnly, attached_1, attachSession, immediate, _a, copy, attached, fallback;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        file = this.riveFile;
                        ownsFile = this.ownsRiveFile;
                        renderer = this.renderer;
                        session = file.deferredSession;
                        deferredOnly = ((_b = renderer === null || renderer === void 0 ? void 0 : renderer.replaysOnWorker) === null || _b === void 0 ? void 0 : _b.call(renderer)) === true;
                        if (!(session === null)) return [3 /*break*/, 3];
                        if (!deferredOnly) return [3 /*break*/, 2];
                        console.warn("Rive: this canvas draws on the replay worker, which only replays GPU Canvas files. Re-importing the file with `enableGPUCanvas: true` for this instance.");
                        return [4 /*yield*/, this.attachDeferredCopy(file, renderer)];
                    case 1:
                        attached_1 = (_d.sent()).attached;
                        if (attached_1 && ownsFile) {
                            file.destroyIfUnused();
                        }
                        return [2 /*return*/];
                    case 2:
                        // No second warning when the file asked for deferred and the build
                        // could not honor it; the unsupported-build warning already fired, and
                        // telling the user to set a flag they set would mislead.
                        if (this.deferredRenderer && !file.deferredRequested) {
                            console.warn("Rive: `enableGPUCanvas: true` was ignored because this RiveFile was imported without it. The mode is fixed at import: construct the RiveFile with `enableGPUCanvas: true` to opt in.");
                        }
                        return [2 /*return*/];
                    case 3:
                        if (!this.deferredRenderer) {
                            console.warn("Rive: this RiveFile was imported with `enableGPUCanvas: true`, so this instance renders deferred even though `enableGPUCanvas` is false on the instance. An immediate renderer would drop the file's deferred resources and draw nothing.");
                        }
                        attachSession = renderer === null || renderer === void 0 ? void 0 : renderer.attachSession;
                        if (!(typeof attachSession !== "function")) return [3 /*break*/, 5];
                        // Offscreen renderers share one context across canvases, which a session
                        // cannot record for. An immediate copy of the file still renders.
                        console.warn("Rive: this renderer cannot replay a deferred session (`useOffscreenRenderer` is not supported with deferred rendering). Re-importing the file in immediate mode for this instance.");
                        return [4 /*yield*/, file.reimport(false)];
                    case 4:
                        immediate = _d.sent();
                        if (this.destroyed) {
                            // cleanup() ran while we were importing; nothing will use this copy.
                            immediate.destroyIfUnused();
                            return [2 /*return*/];
                        }
                        this.riveFile = immediate;
                        this.ownsRiveFile = true;
                        if (ownsFile) {
                            // Nothing else can reach the deferred import we just walked away from.
                            file.destroyIfUnused();
                        }
                        return [2 /*return*/];
                    case 5:
                        // Never re-offered once claimed, even if that renderer is gone: the
                        // resources the session's stream refers to died with it.
                        if (!file.sessionClaimed && attachSession.call(renderer, session)) {
                            file.claimSession();
                            return [2 /*return*/];
                        }
                        // Bound to another instance. Re-import from the retained buffer into a
                        // session of our own.
                        file.warnBoundElsewhereOnce();
                        return [4 /*yield*/, this.attachDeferredCopy(file, renderer)];
                    case 6:
                        _a = _d.sent(), copy = _a.copy, attached = _a.attached;
                        if (attached || this.destroyed) {
                            return [2 /*return*/];
                        }
                        if (deferredOnly) {
                            console.warn("Rive: could not attach the re-imported file's deferred session to this canvas, which draws on the replay worker and has no immediate fallback.");
                            return [2 /*return*/];
                        }
                        // The copy's session could not take this canvas either (this renderer
                        // already holds one). An immediate re-import still renders; a deferred file
                        // on an immediate renderer would drop its resources and draw nothing.
                        console.warn("Rive: could not attach the re-imported file's deferred session to this canvas; falling back to immediate rendering for this instance.");
                        // If a leftover session is why the attach failed, it would keep routing
                        // the immediate file's draws into its recorder, which drops them.
                        (_c = renderer.detachSession) === null || _c === void 0 ? void 0 : _c.call(renderer);
                        return [4 /*yield*/, file.reimport(false)];
                    case 7:
                        fallback = _d.sent();
                        // The deferred copy was only ever ours, so it always goes.
                        copy.destroyIfUnused();
                        if (this.destroyed) {
                            fallback.destroyIfUnused();
                            return [2 /*return*/];
                        }
                        this.riveFile = fallback;
                        this.ownsRiveFile = true;
                        if (ownsFile) {
                            file.destroyIfUnused();
                        }
                        return [2 /*return*/];
                }
            });
        });
    };
    // Reloads what this instance was playing. State the reload does not carry,
    // such as a view model instance bound by hand, starts over.
    Rive.prototype.reloadForRestoredContext = function () {
        // A copy re-imported for this instance kept no source to reload from.
        var riveFile = this.ownsRiveFile ? undefined : this.riveFile;
        if (!this.src && !this.buffer && !riveFile) {
            this.stopRendering();
            if (!Rive.replayContextLostWarned) {
                Rive.replayContextLostWarned = true;
                console.warn("Rive: the replay worker's WebGL context was restored, but this instance has no `src` or `buffer` to reload from, so its canvas stays blank.");
            }
            return;
        }
        this.load({
            src: this.src,
            buffer: this.buffer,
            riveFile: riveFile,
            artboard: this.activeArtboard,
            animations: this.playingAnimationNames.concat(this.pausedAnimationNames),
            stateMachines: this.playingStateMachineNames.concat(this.pausedStateMachineNames),
            autoplay: this.isPlaying,
            autoBind: this._viewModelInstance !== null,
            enableGPUCanvas: this.deferredRenderer,
        });
    };
    /**
     * Re-imports `file` deferred and attaches the copy's session to `renderer`.
     * The copy becomes this instance's file either way, unless the instance was
     * destroyed while it imported.
     */
    Rive.prototype.attachDeferredCopy = function (file, renderer) {
        return __awaiter(this, void 0, void 0, function () {
            var copy, copySession, attached;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, file.reimport(true)];
                    case 1:
                        copy = _b.sent();
                        if (this.destroyed) {
                            // The renderer was deleted while we imported; attaching to it would hand
                            // embind a deleted object.
                            copy.destroyIfUnused();
                            return [2 /*return*/, { copy: copy, attached: false }];
                        }
                        this.riveFile = copy;
                        this.ownsRiveFile = true;
                        copySession = copy.deferredSession;
                        attached = copySession !== null && ((_a = renderer.attachSession) === null || _a === void 0 ? void 0 : _a.call(renderer, copySession)) === true;
                        if (attached) {
                            copy.claimSession();
                        }
                        return [2 /*return*/, { copy: copy, attached: attached }];
                }
            });
        });
    };
    // Initialize for playback
    Rive.prototype.initArtboard = function (artboardName, animationNames, stateMachineNames, autoplay, autoBind) {
        var _this = this;
        if (!this.file) {
            return;
        }
        // Fetch the artboard
        var rootArtboard = artboardName
            ? this.file.artboardByName(artboardName)
            : this.file.defaultArtboard();
        // Check we have a working artboard
        if (!rootArtboard) {
            throw new RiveError("Invalid artboard name or no default artboard");
        }
        this.artboard = rootArtboard;
        rootArtboard.volume = this._volume * audioManager.systemVolume;
        this.reportDisplayScale();
        // A new artboard has to be drawn, so a settled loop restarts.
        this.wake();
        // Initialize the animator
        this.animator = new Animator(this.runtime, this.artboard, this.eventManager);
        this.animator.onInputChange = function () { return _this.wake(); };
        // Initialize the animations; as loaded hasn't happened yet, we need to
        // suppress firing the play/pause events until the load event has fired. To
        // do this we tell the animator to suppress firing events, and add event
        // firing to the task queue.
        var instanceNames;
        if (animationNames.length > 0 || stateMachineNames.length > 0) {
            instanceNames = animationNames.concat(stateMachineNames);
            this.animator.initLinearAnimations(animationNames, autoplay);
            this.animator.initStateMachines(stateMachineNames, autoplay, this._semanticsActive);
        }
        else {
            instanceNames = [this.animator.atLeastOne(autoplay, false, this._semanticsActive)];
        }
        // Queue up firing the playback events
        this.taskQueue.add({
            event: {
                type: autoplay ? EventType.Play : EventType.Pause,
                data: instanceNames,
            },
        });
        if (autoBind) {
            // Set the main view model instance (if the artboard has one)...
            var viewModel = this.file.defaultArtboardViewModel(rootArtboard);
            if (viewModel !== null) {
                var runtimeInstance = viewModel.defaultInstance();
                if (runtimeInstance !== null) {
                    var viewModelInstance = new ViewModelInstance(runtimeInstance, null);
                    (0,_utils__WEBPACK_IMPORTED_MODULE_3__.createFinalization)(viewModelInstance, viewModelInstance.runtimeInstance);
                    this.setViewModelInstance(viewModelInstance);
                }
            }
            // ...and a default instance for each global view model (no longer
            // auto-created by the runtime), then apply everything in one rebind.
            for (var _i = 0, _a = this.file.globalViewModelNames(); _i < _a.length; _i++) {
                var name_1 = _a[_i];
                var globalViewModel = this.file.viewModelByName(name_1);
                if (globalViewModel !== null) {
                    var instance = new ViewModel(globalViewModel).defaultInstance();
                    if (instance !== null) {
                        this.setGlobalViewModelInstance(name_1, instance);
                    }
                }
            }
            this.bind();
        }
    };
    // Draws the current artboard frame
    Rive.prototype.drawFrame = function () {
        var _a, _b;
        // A settled instance resumes its loop from this frame, and a frame that
        // called this from a callback doesn't settle.
        this.removeFromSettledInstances();
        this._wakeGeneration++;
        if ((_a = document === null || document === void 0 ? void 0 : document.timeline) === null || _a === void 0 ? void 0 : _a.currentTime) {
            if (this.loaded && this.artboard && !this.frameRequestId) {
                this.draw(null);
                (_b = this.runtime) === null || _b === void 0 ? void 0 : _b.resolveAnimationFrame();
            }
        }
        else {
            this.scheduleRendering();
        }
    };
    // The renderer shrank the canvas from width x height because it can't draw
    // it at that size (WebGPU, past the device's texture limit). Bounds taken
    // from the canvas follow, so the artboard is laid out for the size drawn.
    Rive.prototype.followRendererResize = function (width, height) {
        // Measured against the size asked for, so repeated shrinks don't compound,
        // and along the longer side, where the fit's rounding matters least.
        this._sizeLimitedCanvas = {
            width: this.canvas.width,
            height: this.canvas.height,
            scale: Math.max(this.canvas.width, this.canvas.height) /
                Math.max(width, height),
        };
        this._overlayTransformDirty = true;
        this.reportDisplayScale();
        if (!this._layout) {
            return;
        }
        var _a = this._layout, minX = _a.minX, minY = _a.minY, maxX = _a.maxX, maxY = _a.maxY;
        if (minX === 0 && minY === 0 && maxX === width && maxY === height) {
            this.resizeToCanvas();
            this._currentCanvasWidth = this.canvas.width;
            this._currentCanvasHeight = this.canvas.height;
        }
    };
    Rive.prototype._canvasSizeChanged = function () {
        var changed = false;
        if (this.canvas) {
            if (this.canvas.width !== this._currentCanvasWidth) {
                this._currentCanvasWidth = this.canvas.width;
                changed = true;
            }
            if (this.canvas.height !== this._currentCanvasHeight) {
                this._currentCanvasHeight = this.canvas.height;
                changed = true;
            }
        }
        return changed;
    };
    // Content the artboard's change flag cannot see: ore and GPU canvas commands
    // scripts record straight into the session. Must be read before the renderer
    // clears — clearing marks the stream, so a later read is true every frame.
    Rive.prototype._deferredWorkPending = function () {
        var _a, _b, _c;
        return (_c = (_b = (_a = this.riveFile) === null || _a === void 0 ? void 0 : _a.deferredSession) === null || _b === void 0 ? void 0 : _b.recordedThisFrame()) !== null && _c !== void 0 ? _c : false;
    };
    /** Rive can move focus on its own, so reconcile the text session and DOM focus each frame. */
    Rive.prototype.pollFocusState = function () {
        this.ensureKeyboardInteractions();
        var ki = this._keyboardInteractions;
        var activeSm = ki ? this.focusStateMachine : undefined;
        if (!ki || !activeSm || !(this.canvas instanceof HTMLCanvasElement)) {
            this._prevHasFocus = false;
            this._prevWantsTextInputSession = false;
            return;
        }
        var _a = activeSm.focusState(), hasFocus = _a.hasFocus, expectsTextInput = _a.expectsTextInput;
        this.syncTextInputSession(ki, this.wantsTextInputSession(expectsTextInput));
        this.syncRiveFocus(ki, this.canvas, hasFocus);
    };
    /** Begin/end the text session on wantsSession edges; decorate the proxy while it has DOM focus. */
    Rive.prototype.syncTextInputSession = function (ki, wantsSession) {
        var host = ki.editingHost;
        var overlay = this._accessibilityOverlay;
        if (wantsSession) {
            var began = !this._prevWantsTextInputSession;
            if (began) {
                // In-domain or opted-in only; during pointer-down, pointer-up focuses instead.
                var focusProxy = !this._inPointerDownDrain &&
                    (ki.isInFocusDomain(document.activeElement) ||
                        !!this._focusOptions.allowFocusInterrupt);
                ki.beginTextInputSession(focusProxy);
            }
            // The <input> proxy stands in for the semantic DOM field only while it holds DOM focus.
            if (overlay && this._semanticTree) {
                if (host.hasDomFocus()) {
                    overlay.syncEditingHost(this._semanticTree, host, began || !overlay.hasEditingHost());
                }
                else if (overlay.hasEditingHost()) {
                    overlay.releaseEditingHost(this._semanticTree, host);
                }
            }
        }
        else if (this._prevWantsTextInputSession) {
            // Overlay hand-off first, ahead of endTextInputSession's park-on-canvas fallback.
            overlay === null || overlay === void 0 ? void 0 : overlay.releaseEditingHost(this._semanticTree, host);
            ki.endTextInputSession();
        }
        this._prevWantsTextInputSession = wantsSession;
    };
    /** Mirror Rive's hasFocus into the keyboard session state and, on opt-in, canvas focus. */
    Rive.prototype.syncRiveFocus = function (ki, canvas, hasFocus) {
        if (hasFocus) {
            ki.notifyRiveFocused();
            // Pull focus from outside Rive only with allowFocusInterrupt.
            if (!this._prevHasFocus) {
                if (!ki.isInFocusDomain(document.activeElement) &&
                    this._focusOptions.allowFocusInterrupt) {
                    canvas.focus();
                }
                this._prevHasFocus = true;
            }
        }
        else {
            this._prevHasFocus = false;
            // Rive released focus internally (e.g. a state change): drop the Tab trap so the next
            // Tab leaves the canvas.
            if (ki.focusSessionState === _utils__WEBPACK_IMPORTED_MODULE_3__.FocusSessionState.RiveFocused) {
                ki.setFocusSessionState(_utils__WEBPACK_IMPORTED_MODULE_3__.FocusSessionState.NotFocused);
            }
        }
    };
    /**
     * Handles important sequence of reporting Rive events, advancing the state machine or animation, and invoking various callbacks
     * due to state changes, view model property changes, etc.
     *
     * @param elapsedTime time to advance the state machine by
     * @param frameTime the rAF timestamp; omitted by pointer drains, which skip gamepad polling.
     * @returns false when only state machines are playing and none has anything left to animate
     */
    Rive.prototype.advanceAndReportChanges = function (elapsedTime, frameTime) {
        var _a, _b, _c, _d;
        // - Advance non-paused animations by the elapsed number of seconds
        // - Advance any animations that require scrubbing
        // - Advance to the first frame even when autoplay is false
        var activeAnimations = this.animator.animations
            .filter(function (a) { return a.playing || a.needsScrub; })
            // The scrubbed animations must be applied first to prevent weird artifacts
            // if the playing animations conflict with the scrubbed animating attribuates.
            .sort(function (first) { return (first.needsScrub ? -1 : 1); });
        for (var _i = 0, activeAnimations_1 = activeAnimations; _i < activeAnimations_1.length; _i++) {
            var animation = activeAnimations_1[_i];
            animation.advance(elapsedTime);
            if (animation.instance.didLoop) {
                animation.loopCount += 1;
            }
            animation.apply(1.0);
        }
        // - Advance non-paused state machines by the elapsed number of seconds
        // - Advance to the first frame even when autoplay is false
        var activeStateMachines = this.animator.stateMachines.filter(function (a) { return a.playing; });
        var needsAdvance = activeAnimations.length > 0 || activeStateMachines.length === 0;
        // Gamepad input lands before this frame's advance.
        // Also, frameTime is not passed for other places this function is called (i.e. after pointer events)
        if (frameTime !== undefined) {
            (_a = this._gamepadInteractions) === null || _a === void 0 ? void 0 : _a.handleGamepadInputs(frameTime, (_b = this.gamepadStateMachine) === null || _b === void 0 ? void 0 : _b.instance);
        }
        // Instrument the first 3 frames so the Performance timeline shows precise
        // per-call latency for advance, draw, and flush without polluting the trace.
        var _perfFrame = this.enablePerfMarks && this.frameCount < 3 ? this.frameCount : -1;
        for (var _e = 0, activeStateMachines_1 = activeStateMachines; _e < activeStateMachines_1.length; _e++) {
            var stateMachine = activeStateMachines_1[_e];
            // Check for events before the current frame's state machine advance
            var numEventsReported = stateMachine.reportedEventCount();
            if (numEventsReported) {
                for (var i = 0; i < numEventsReported; i++) {
                    var event_1 = stateMachine.reportedEventAt(i);
                    if (event_1) {
                        if (event_1.type === RiveEventType.OpenUrl) {
                            this.eventManager.fire({
                                type: EventType.RiveEvent,
                                data: event_1,
                            });
                            // Handle the event side effect if explicitly enabled
                            if (this.automaticallyHandleEvents) {
                                var newAnchorTag = document.createElement("a");
                                var _f = event_1, url = _f.url, target = _f.target;
                                var sanitizedUrl = (0,_utils__WEBPACK_IMPORTED_MODULE_3__.sanitizeUrl)(url);
                                url && newAnchorTag.setAttribute("href", sanitizedUrl);
                                target && newAnchorTag.setAttribute("target", target);
                                if (sanitizedUrl && sanitizedUrl !== _utils__WEBPACK_IMPORTED_MODULE_3__.BLANK_URL) {
                                    newAnchorTag.click();
                                }
                            }
                        }
                        else {
                            this.eventManager.fire({
                                type: EventType.RiveEvent,
                                data: event_1,
                            });
                        }
                    }
                }
            }
            if (_perfFrame >= 0)
                performance.mark("rive:sm-advance:start:f".concat(_perfFrame));
            if (stateMachine.advanceAndApply(elapsedTime) !== false) {
                needsAdvance = true;
            }
            if (_perfFrame >= 0) {
                performance.mark("rive:sm-advance:end:f".concat(_perfFrame));
                performance.measure("rive:sm-advance:f".concat(_perfFrame), "rive:sm-advance:start:f".concat(_perfFrame), "rive:sm-advance:end:f".concat(_perfFrame));
            }
            if (this._semanticsActive) {
                var diff = stateMachine.drainSemanticsDiff();
                if (diff) {
                    if (!this._semanticTree) {
                        this._semanticTree = new _semantics__WEBPACK_IMPORTED_MODULE_2__.SemanticTreeModel();
                    }
                    this._semanticTree.applyDiff(diff);
                }
            }
        }
        // Update the accessibility overlay after all state machines have
        // been advanced and their diffs applied to the tree model.
        if (this._semanticsActive &&
            this._semanticTree &&
            activeStateMachines.length > 0 &&
            this.canvas instanceof HTMLCanvasElement) {
            if (!this._accessibilityOverlay) {
                var mainSm_1 = activeStateMachines[0];
                this._accessibilityOverlay = new _semantics__WEBPACK_IMPORTED_MODULE_2__.AccessibilityOverlay({
                    canvas: this.canvas,
                    instanceId: this._instanceId,
                    semanticsOptions: this.semanticsOptions,
                    allowFocusInterrupt: this._focusOptions.allowFocusInterrupt,
                    isEditingHostFocused: this.isEditingHostFocused,
                    fireAction: function (nodeId, actionType) {
                        mainSm_1.fireSemanticAction(nodeId, actionType);
                    },
                    requestFocus: function (nodeId) {
                        return mainSm_1.focusSemanticNode(nodeId);
                    },
                    clearFocus: function () {
                        return mainSm_1.clearFocus();
                    },
                });
            }
            var overlayChange = (_c = this._accessibilityOverlay) === null || _c === void 0 ? void 0 : _c.needsUpdate(this._semanticTree);
            if (overlayChange || this._overlayTransformDirty) {
                // Only recompute the artboard→canvas transform when something that
                // affects it changed (canvas geometry or a layout/dpr input). When only
                // the semantic tree changed we pass null and reuse the existing CSS
                // transform on the overlay container.
                var forwardMat = null;
                if ((overlayChange === null || overlayChange === void 0 ? void 0 : overlayChange.layoutChanged) || this._overlayTransformDirty) {
                    var fit_1 = this._layout.runtimeFit(this.runtime);
                    var alignment = this._layout.runtimeAlignment(this.runtime);
                    forwardMat = this.runtime.computeAlignment(fit_1, alignment, {
                        minX: this._layout.minX,
                        minY: this._layout.minY,
                        maxX: this._layout.maxX,
                        maxY: this._layout.maxY,
                    }, this.artboard.bounds, this.canvasPixelRatio * this._layout.layoutScaleFactor);
                    this._overlayTransformDirty = false;
                }
                this._accessibilityOverlay.update(this._semanticTree, forwardMat, this.canvasPixelRatio, this.artboard.bounds, overlayChange);
                forwardMat === null || forwardMat === void 0 ? void 0 : forwardMat.delete();
            }
        }
        // For linear animations that have been applied to the artboard, advance it
        // by the elapsed time.
        if (this.animator.stateMachines.length == 0) {
            this.artboard.advance(elapsedTime);
        }
        // Check for any animations that looped
        this.animator.handleLooping();
        // Check for any state machines that had a state change
        this.animator.handleStateChanges();
        // Report advanced time
        this.animator.handleAdvancing(elapsedTime);
        // Poll focus state to see whether or not to blur or pull up a virtual keyboard for any change to a text input node.
        this.pollFocusState();
        // Reattaches after reset(), which doesn't rerun setupRiveListeners. Runs after the
        // advance so a new state machine has its initial focus before input arrives.
        this.ensureGamepadInteractions();
        // Handle callbacks for main view model property changes
        (_d = this._viewModelInstance) === null || _d === void 0 ? void 0 : _d.handleCallbacks();
        // Handle callbacks for global view model property changes
        this._globalViewModelInstances.forEach(function (instance) {
            if (instance) {
                instance.handleCallbacks();
            }
        });
        return needsAdvance;
    };
    /**
     * Draw rendering loop; renders animation frames at the correct time interval.
     * @param time the rAF timestamp, or null to draw now without advancing
     */
    Rive.prototype.draw = function (time, onSecond) {
        var _a, _b, _c, _d, _e, _f;
        // Clear the frameRequestId, as we're now rendering a fresh frame
        this.frameRequestId = null;
        // load() tears the artboard down and re-inits asynchronously; a frame
        // queued before that lands here with nothing to draw.
        if (!this.artboard) {
            return;
        }
        // While settled, a timed frame only polls gamepads; pad input or an
        // out-of-frame draw wakes.
        if (this.isInSettledInstances) {
            var padInput = time !== null &&
                !!((_a = this._gamepadInteractions) === null || _a === void 0 ? void 0 : _a.handleGamepadInputs(time, (_b = this.gamepadStateMachine) === null || _b === void 0 ? void 0 : _b.instance));
            if (time !== null && !padInput) {
                if (this.needsNextFrame) {
                    this.scheduleRendering();
                }
                return;
            }
            this.removeFromSettledInstances();
        }
        // The replay worker's context came back empty, so everything it held has
        // to be recorded again through a fresh renderer and session.
        if (((_d = (_c = this.renderer) === null || _c === void 0 ? void 0 : _c.contextRestored) === null || _d === void 0 ? void 0 : _d.call(_c)) === true) {
            this.reloadForRestoredContext();
            return;
        }
        // The replay worker has yet to take the canvas or is still on earlier
        // frames. Waiting keeps its queue bounded, and the frame that follows
        // advances by the whole wait, so playback keeps time.
        if (((_f = (_e = this.renderer) === null || _e === void 0 ? void 0 : _e.acceptsFrame) === null || _f === void 0 ? void 0 : _f.call(_e)) === false) {
            this.scheduleRendering();
            return;
        }
        var before = performance.now();
        // Instrument the first 3 frames so the Performance timeline shows precise
        // per-call latency for advance, draw, and flush without polluting the trace.
        var _perfFrame = this.enablePerfMarks && this.frameCount < 3 ? this.frameCount : -1;
        var batch = Rive.batchStart;
        if (time !== null && batch.time !== time) {
            batch.time = time;
            batch.now = before;
        }
        // A frame queued during a long task is stamped inside it: start at now.
        if (!this.lastRenderTime && time !== null) {
            this.lastRenderTime = Math.max(time, batch.now);
        }
        else if (time !== null && time < this.lastRenderTime) {
            // The now-seed can lead the next stamp by a vsync; restart, don't freeze.
            this.lastRenderTime = time;
        }
        // Out-of-frame draws keep the clock: timeline time is frozen per task.
        var frameTime = time === null ? this.lastRenderTime : Math.max(time, this.lastRenderTime);
        // Handle the onSecond callback
        this.renderSecondTimer += frameTime - this.lastRenderTime;
        if (this.renderSecondTimer > 5000) {
            this.renderSecondTimer = 0;
            onSecond === null || onSecond === void 0 ? void 0 : onSecond();
        }
        // Calculate the elapsed time between frames in seconds
        var elapsedTime = (frameTime - this.lastRenderTime) / 1000;
        this.lastRenderTime = frameTime;
        var wakeGenerationAtFrameStart = this._wakeGeneration;
        var assetGenerationAtFrameStart = assetGeneration;
        var needsAdvance = this.advanceAndReportChanges(elapsedTime, time);
        var renderer = this.renderer;
        // Don't draw on a 0-size canvas; redraw once it has area. The observer
        // flags zero size late, so also check the surface itself.
        var hasSurface = this.canvas.width > 0 && this.canvas.height > 0;
        // A 0-second advance always reports work, so only a timed frame can settle.
        // A frame that can't draw, or that saw a wake during its callbacks, keeps going.
        // Deferred work must be read before the renderer clears below.
        var settles = this._enableSettling &&
            time !== null &&
            elapsedTime > 0 &&
            hasSurface &&
            !needsAdvance &&
            this._wakeGeneration === wakeGenerationAtFrameStart &&
            assetGeneration === assetGenerationAtFrameStart &&
            !this._deferredWorkPending();
        if (!hasSurface) {
            this._needsRedraw = true;
        }
        if (!this._hasZeroSize && hasSurface) {
            // If there was no dirt on this frame, do not clear and draw. The deferred
            // term has to be read here, before `clear()` below: clearing opens the
            // session's recording window and marks its stream, so a read taken after
            // it reports every frame as dirty and nothing is ever skipped.
            if (this.drawOptimization == DrawOptimizationOptions.AlwaysDraw ||
                this.artboard.didChange() ||
                this._deferredWorkPending() ||
                this._needsRedraw ||
                this._canvasSizeChanged() ||
                this._needsFrames()) {
                // Canvas must be wiped to prevent artifacts
                renderer.clear();
                renderer.save();
                // Update the renderer alignment if necessary
                if (_perfFrame >= 0)
                    performance.mark("rive:align-renderer:start:f".concat(_perfFrame));
                this.alignRenderer();
                if (_perfFrame >= 0) {
                    performance.mark("rive:align-renderer:end:f".concat(_perfFrame));
                    performance.measure("rive:align-renderer:f".concat(_perfFrame), "rive:align-renderer:start:f".concat(_perfFrame), "rive:align-renderer:end:f".concat(_perfFrame));
                }
                if (_perfFrame >= 0)
                    performance.mark("rive:artboard-draw:start:f".concat(_perfFrame));
                this.artboard.draw(renderer);
                if (_perfFrame >= 0) {
                    performance.mark("rive:artboard-draw:end:f".concat(_perfFrame));
                    performance.measure("rive:artboard-draw:f".concat(_perfFrame), "rive:artboard-draw:start:f".concat(_perfFrame), "rive:artboard-draw:end:f".concat(_perfFrame));
                }
                renderer.restore();
                if (_perfFrame >= 0)
                    performance.mark("rive:renderer-flush:start:f".concat(_perfFrame));
                renderer.flush();
                if (_perfFrame >= 0) {
                    performance.mark("rive:renderer-flush:end:f".concat(_perfFrame));
                    performance.measure("rive:renderer-flush:f".concat(_perfFrame), "rive:renderer-flush:start:f".concat(_perfFrame), "rive:renderer-flush:end:f".concat(_perfFrame));
                }
                this._needsRedraw = false;
            }
        }
        // Add duration to create frame to durations array
        this.frameCount++;
        var after = performance.now();
        this.frameTimes.push(after);
        this.durations.push(after - before);
        while (this.frameTimes[0] <= after - 1000) {
            this.frameTimes.shift();
            this.durations.shift();
        }
        // Frames keep coming, paused or not, until replay is done with builds.
        var needsFrames = this._needsFrames();
        // Calling requestAnimationFrame will rerun draw() at the correct rate:
        // https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Basic_animations
        if (this.animator.isPlaying) {
            if (settles && !needsFrames) {
                this.addToSettledInstances();
                // A wake restarts from elapsedTime 0 instead of the time spent settled.
                this.lastRenderTime = 0;
            }
            if (this.needsNextFrame) {
                // Request a new rendering frame
                this.scheduleRendering();
            }
        }
        else if (this.animator.isPaused) {
            // Reset the end time so on playback it starts at the correct frame
            this.lastRenderTime = 0;
        }
        else if (this.animator.isStopped) {
            // Reset animation instances, artboard and time
            // TODO: implement this properly when we have instancing
            // this.initArtboard();
            // this.drawFrame();
            this.lastRenderTime = 0;
        }
        // With no surface nothing replays, so the resize that restores it redraws.
        var canReplay = hasSurface && !this._hasZeroSize;
        if (needsFrames && canReplay && !this._explicitlyStoppedRendering) {
            this.scheduleRendering();
        }
    };
    /**
     * Align the renderer
     */
    Rive.prototype.alignRenderer = function () {
        var _a = this, renderer = _a.renderer, runtime = _a.runtime, _layout = _a._layout, artboard = _a.artboard;
        // Align things up safe in the knowledge we can restore if changed
        renderer.align(_layout.runtimeFit(runtime), _layout.runtimeAlignment(runtime), {
            minX: _layout.minX,
            minY: _layout.minY,
            maxX: _layout.maxX,
            maxY: _layout.maxY,
        }, artboard.bounds, this.canvasPixelRatio * _layout.layoutScaleFactor);
    };
    Object.defineProperty(Rive.prototype, "fps", {
        get: function () {
            return this.durations.length;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "frameTime", {
        get: function () {
            if (this.durations.length === 0) {
                return 0;
            }
            return (this.durations.reduce(function (a, b) { return a + b; }, 0) / this.durations.length).toFixed(4);
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Cleans up all Wasm-generated objects that need to be manually destroyed:
     * artboard instances, animation instances, state machine instances,
     * renderer instance, file and runtime.
     *
     * Once this is called, you will need to initialise a new instance of the
     * Rive class
     */
    Rive.prototype.cleanup = function () {
        var _this = this;
        var _a, _b, _c, _d;
        if (this._enableSettling && !this.destroyed) {
            settlingEnabledInstanceCount--;
        }
        this.destroyed = true;
        this.removeFromSettledInstances();
        // Stop the renderer if it hasn't already been stopped.
        this.stopRendering();
        // Make the GL context backing this renderer current before any WASM teardown
        // that frees GPU resources. Binding here covers the artboard/file deletes;
        // deleteRiveRenderer() re-binds for the renderer's own delete. No-op on the
        // canvas2d build
        (_b = (_a = this.renderer) === null || _a === void 0 ? void 0 : _a.bindContext) === null || _b === void 0 ? void 0 : _b.call(_a);
        // Clean up any artboard, animation or state machine instances.
        this.cleanupInstances();
        // Remove from observer
        if (this._observed !== null) {
            observers.remove(this._observed);
        }
        this.removeRiveListeners();
        // The file and its session go before the renderer: the session's replay
        // state lives in the renderer's context. But the renderer must let go of
        // the session first — its detach handle dies with session.delete(), and a
        // later detach would pass embind a deleted object.
        if (this.renderer) {
            (_d = (_c = this.renderer).detachSession) === null || _d === void 0 ? void 0 : _d.call(_c);
        }
        this.releaseCurrentRiveFile(/* isTeardown */ true);
        this.riveFile = null;
        this.deleteRiveRenderer();
        if (this._audioEventListener !== null) {
            audioManager.remove(this._audioEventListener);
            this._audioEventListener = null;
        }
        if (this._pageVisibilityHandler) {
            document.removeEventListener('visibilitychange', this._pageVisibilityHandler);
            this._pageVisibilityHandler = null;
        }
        this.releaseViewModelInstance(this._viewModelInstance);
        this._viewModelInstance = null;
        this._globalViewModelInstances.forEach(function (instance) {
            return _this.releaseViewModelInstance(instance);
        });
        this._globalViewModelInstances.clear();
        this._dataEnums = null;
    };
    /**
     * Drops this instance's hold on `this.riveFile`. A reference taken through
     * getInstance() is given back; a file we imported but never referenced is
     * released outright so its session goes with it. A caller-supplied file we
     * never referenced is left alone.
     *
     * `isTeardown` distinguishes cleanup() from a reload. Teardown always hands
     * the reference back, as it always has. A reload must not do that for a
     * caller-supplied file: a RiveFile carries no reference for its creator, so
     * releasing here would take the last one and destroy a file the caller still
     * holds.
     */
    Rive.prototype.releaseCurrentRiveFile = function (isTeardown) {
        var _a, _b;
        if (this.file) {
            if (isTeardown || this.ownsRiveFile) {
                (_a = this.riveFile) === null || _a === void 0 ? void 0 : _a.cleanup();
            }
            this.file = null;
        }
        else if (this.ownsRiveFile) {
            (_b = this.riveFile) === null || _b === void 0 ? void 0 : _b.destroyIfUnused();
        }
    };
    /**
     * Cleans up the Renderer object. Only call this API if you no longer
     * need to render Rive content in your session.
     */
    Rive.prototype.deleteRiveRenderer = function () {
        var _a, _b;
        if (this.renderer) {
            // A session outliving this renderer has to stop pointing at it, and its
            // replay state has to drop while this context is still alive. No-op when
            // nothing was ever attached.
            (_b = (_a = this.renderer).detachSession) === null || _b === void 0 ? void 0 : _b.call(_a);
            this.renderer.delete();
        }
        this.renderer = null;
    };
    Object.defineProperty(Rive.prototype, "deferredRendererActive", {
        /**
         * @experimental This API is early and may encounter breaking behavior change without a major version bump
         *
         * Whether this instance is rendering through a deferred session. False whenever
         * a fallback ran, whatever was requested.
         */
        get: function () {
            var _a, _b, _c;
            return (_c = (_b = (_a = this.renderer) === null || _a === void 0 ? void 0 : _a.deferredActive) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : false;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "pendingShaderBuilds", {
        /**
         * @experimental This API is early and may encounter breaking behavior change without a major version bump
         *
         * Pipelines this content made that are still building on WebGL; 0 where
         * builds don't run in the background or the context failed or was lost.
         * Else above 0 until a frame needing them draws, a lane's held frame aside.
         */
        get: function () {
            var _a, _b, _c;
            return (_c = (_b = (_a = this.renderer) === null || _a === void 0 ? void 0 : _a.pendingShaderBuilds) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : 0;
        },
        enumerable: false,
        configurable: true
    });
    // Builds, a held frame's redraw, or GL cleanup still need frames.
    Rive.prototype._needsFrames = function () {
        var _a, _b, _c;
        return (_c = (_b = (_a = this.renderer) === null || _a === void 0 ? void 0 : _a.needsFrames) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : false;
    };
    /**
     * Cleans up any Wasm-generated objects that need to be manually destroyed:
     * artboard instances, animation instances, state machine instances.
     *
     * Once this is called, things will need to be reinitialized or bad things
     * might happen.
     */
    Rive.prototype.cleanupInstances = function () {
        var _a;
        if (this.eventCleanup !== null) {
            this.eventCleanup();
        }
        this.cleanupKeyboardInteractions();
        this.cleanupGamepadInteractions();
        // Tear down semantics before deleting state machines — the overlay's action
        // closures point at instances that stop() is about to free.
        this.cleanupSemantics();
        // Delete all animation and state machine instances synchronously via the
        // animator
        (_a = this.animator) === null || _a === void 0 ? void 0 : _a.stop();
        if (this.artboard) {
            this.artboard.delete();
            this.artboard = null;
        }
    };
    /**
     * Tries to query the setup Artboard for a text run node with the given name.
     *
     * @param textRunName - Name of the text run node associated with a text object
     * @returns - TextValueRun node or undefined if the text run cannot be queried
     */
    Rive.prototype.retrieveTextRun = function (textRunName) {
        var _a;
        if (!textRunName) {
            console.warn("No text run name provided");
            return;
        }
        if (!this.artboard) {
            console.warn("Tried to access text run, but the Artboard is null");
            return;
        }
        var textRun = this.artboard.textRun(textRunName);
        if (!textRun) {
            console.warn("Could not access a text run with name '".concat(textRunName, "' in the '").concat((_a = this.artboard) === null || _a === void 0 ? void 0 : _a.name, "' Artboard. Note that you must rename a text run node in the Rive editor to make it queryable at runtime."));
            return;
        }
        return textRun;
    };
    /**
     * Returns a string from a given text run node name, or undefined if the text run
     * cannot be queried.
     *
     * @deprecated Text run APIs are deprecated: use data binding instead. See
     * {@link https://rive.app/docs/editor/data-binding/migration-guide#updating-text-runs-at-runtime}
     * for how to migrate.
     * @param textRunName - Name of the text run node associated with a text object
     * @returns - String value of the text run node or undefined
     */
    Rive.prototype.getTextRunValue = function (textRunName) {
        warnOnce(DeprecationKeys.textRuns, textRunsDeprecationWarning);
        var textRun = this.retrieveTextRun(textRunName);
        return textRun ? textRun.text : undefined;
    };
    /**
     * Sets a text value for a given text run node name if possible
     *
     * @deprecated Text run APIs are deprecated: use data binding instead. See
     * {@link https://rive.app/docs/editor/data-binding/migration-guide#updating-text-runs-at-runtime}
     * for how to migrate.
     * @param textRunName - Name of the text run node associated with a text object
     * @param textRunValue - String value to set on the text run node
     */
    Rive.prototype.setTextRunValue = function (textRunName, textRunValue) {
        this.wake();
        warnOnce(DeprecationKeys.textRuns, textRunsDeprecationWarning);
        var textRun = this.retrieveTextRun(textRunName);
        if (textRun) {
            textRun.text = textRunValue;
        }
    };
    /**
     * Warns when playback-control names match linear animations in the
     * Animator's instanced context; state machine playback remain supported.
     *
     * Remove for v3 release
     */
    Rive.prototype.warnIfLinearAnimationNames = function (names, methodName) {
        if (this.animator &&
            this.animator.animations.some(function (a) { return names.includes(a.name); })) {
            warnDeprecatedAnimationNames(methodName);
        }
    };
    /**
     * Plays specified animations or state machines; if none specified, it
     * unpauses everything.
     * @param animationNames Animation or state machine name(s) to play.
     *
     * Deprecated usage: passing linear animation names (control playback with a
     * state machine instead) and passing an array of names (this parameter
     * becomes a single string in the next major version).
     */
    Rive.prototype.play = function (animationNames, autoplay) {
        var _this = this;
        warnIfNamesArray(animationNames, "play");
        var names = mapToStringArray(animationNames);
        // If the file's not loaded, queue up the play
        if (!this.readyForPlaying) {
            this.taskQueue.add({
                action: function () { return _this.play(animationNames, autoplay); },
            });
            return;
        }
        this.animator.play(names);
        this.warnIfLinearAnimationNames(names, "play");
        this.syncSemanticsOnStateMachines();
        if (this.eventCleanup) {
            this.eventCleanup();
        }
        this.cleanupKeyboardInteractions();
        this.setupRiveListeners();
        this.startRendering();
    };
    /**
     * Pauses specified animations or state machines; if none specified, pauses
     * all.
     * @param animationNames Animation or state machine name(s) to pause.
     *
     * Deprecated usage: passing linear animation names (control playback with a
     * state machine instead) and passing an array of names (this parameter
     * becomes a single string in the next major version).
     */
    Rive.prototype.pause = function (animationNames) {
        var _this = this;
        warnIfNamesArray(animationNames, "pause");
        var names = mapToStringArray(animationNames);
        // If the file's not loaded, early out, nothing to pause
        if (!this.readyForPlaying) {
            this.taskQueue.add({
                action: function () { return _this.pause(animationNames); },
            });
            return;
        }
        if (this.eventCleanup) {
            this.eventCleanup();
        }
        this.cleanupKeyboardInteractions();
        this.animator.pause(names);
        this.removeFromSettledInstancesIfNotPlaying();
        this.warnIfLinearAnimationNames(names, "pause");
    };
    /**
     * Scrubs specified animations to the given time; if none specified, scrubs
     * all of them.
     * @deprecated `scrub()` will be removed in a future major version: use a
     * state machine to control playback instead
     */
    Rive.prototype.scrub = function (animationNames, value) {
        var _this = this;
        warnOnce(DeprecationKeys.scrub, "`scrub()` is deprecated and will be removed in a future major version: " +
            "use a state machine to control playback instead.");
        var names = mapToStringArray(animationNames);
        // If the file's not loaded, early out, nothing to pause
        if (!this.readyForPlaying) {
            this.taskQueue.add({
                action: function () { return _this.scrub(animationNames, value); },
            });
            return;
        }
        // Scrub the animation time; we draw a single frame here so that if
        // nothing's currently playing, the scrubbed animation is still rendered/
        this.animator.scrub(names, value || 0);
        this.drawFrame();
    };
    /**
     * Stops specified animations or state machines; if none specified, stops
     * them all.
     * @param animationNames Animation or state machine name(s) to stop.
     *
     * Deprecated usage: passing linear animation names (control playback with a
     * state machine instead) and passing an array of names (this parameter
     * becomes a single string in the next major version).
     */
    Rive.prototype.stop = function (animationNames) {
        var _this = this;
        warnIfNamesArray(animationNames, "stop");
        var names = mapToStringArray(animationNames);
        // If the file's not loaded, early out, nothing to pause
        if (!this.readyForPlaying) {
            this.taskQueue.add({
                action: function () { return _this.stop(animationNames); },
            });
            return;
        }
        this.warnIfLinearAnimationNames(names, "stop");
        // If there is no artboard, this.animator will be undefined
        if (this.animator) {
            this.animator.stop(names);
        }
        if (this.eventCleanup) {
            this.eventCleanup();
        }
        this.cleanupKeyboardInteractions();
        this.cleanupSemantics();
        this.removeFromSettledInstancesIfNotPlaying();
    };
    /**
     * Resets the animation
     * @param artboard the name of the artboard, or default if none given
     * @param stateMachine the name of the state machine for playback
     * @param autoplay whether to autoplay when reset, defaults to false
     *
     */
    Rive.prototype.reset = function (params) {
        var _a, _b;
        // Get the current artboard, animations, state machines, and playback states
        var artBoardName = params === null || params === void 0 ? void 0 : params.artboard;
        var _c = resolveStartingPlayback({
            stateMachine: params === null || params === void 0 ? void 0 : params.stateMachine,
            animations: params === null || params === void 0 ? void 0 : params.animations,
            stateMachines: params === null || params === void 0 ? void 0 : params.stateMachines,
        }), animationNames = _c.startingAnimationNames, stateMachineNames = _c.startingStateMachineNames;
        var autoplay = (_a = params === null || params === void 0 ? void 0 : params.autoplay) !== null && _a !== void 0 ? _a : false;
        var autoBind = (_b = params === null || params === void 0 ? void 0 : params.autoBind) !== null && _b !== void 0 ? _b : false;
        // Stop everything and clean up
        this.cleanupInstances();
        // Reinitialize an artboard instance with the state
        this.initArtboard(artBoardName, animationNames, stateMachineNames, autoplay, autoBind);
        // Only drain the task queue once playback commands can execute; tasks
        // queued before then re-add themselves in a loop.
        if (this.readyForPlaying) {
            this.taskQueue.process();
        }
    };
    // Loads a new Rive file, keeping listeners in place
    Rive.prototype.load = function (params) {
        // Before stop(), so a call with no source leaves playback running.
        if (!params.src && !params.buffer && !params.riveFile) {
            throw new RiveError(Rive.missingErrorMessage);
        }
        // Stop all animations
        this.stop();
        // Reinitialize
        this.init(params);
    };
    Object.defineProperty(Rive.prototype, "layout", {
        /**
         * Returns the current layout. Note that layout should be treated as
         * immutable. If you want to change the layout, create a new one use the
         * layout setter
         */
        get: function () {
            return this._layout;
        },
        // Sets a new layout
        set: function (layout) {
            this.wake();
            this._layout = layout;
            this.reportDisplayScale();
            // Fit/alignment/bounds feed the overlay transform.
            this._overlayTransformDirty = true;
            // If the maxX or maxY are 0, then set them to the canvas width and height
            if (!layout.maxX || !layout.maxY) {
                this.resizeToCanvas();
            }
            if (this.loaded && !this.animator.isPlaying) {
                this.drawFrame();
            }
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Sets the layout bounds to the current canvas size; this is typically called
     * when the canvas is resized
     */
    Rive.prototype.resizeToCanvas = function () {
        this.wake();
        this._layout = this.layout.copyWith({
            minX: 0,
            minY: 0,
            maxX: this.canvas.width,
            maxY: this.canvas.height,
        });
        // Layout bounds feed the overlay transform.
        this._overlayTransformDirty = true;
    };
    /**
     * Accounts for devicePixelRatio as a multiplier to render the size of the canvas drawing surface.
     * Uses the size of the backing canvas to set new width/height attributes. Need to re-render
     * and resize the layout to match the new drawing surface afterwards.
     * Useful function for consumers to include in a window resize listener.
     *
     * This method will set the {@link devicePixelRatioUsed} property.
     *
     * Optionally, you can provide a {@link customDevicePixelRatio} to provide a
     * custom value.
     */
    Rive.prototype.resizeDrawingSurfaceToCanvas = function (customDevicePixelRatio) {
        if (this.canvas instanceof HTMLCanvasElement && !!window) {
            var _a = this.canvas.getBoundingClientRect(), width = _a.width, height = _a.height;
            var dpr = customDevicePixelRatio || window.devicePixelRatio || 1;
            this.canvas.width = dpr * width;
            this.canvas.height = dpr * height;
            // After sizing, so the scale it reports reads the canvas's new size.
            this.devicePixelRatioUsed = dpr;
            this._needsRedraw = true;
            this.resizeToCanvas();
            if (this.layout.fit === Fit.Layout && this.artboard) {
                var scaleFactor = this._layout.layoutScaleFactor;
                this.artboard.width = width / scaleFactor;
                this.artboard.height = height / scaleFactor;
            }
            this.drawFrame();
        }
    };
    Object.defineProperty(Rive.prototype, "source", {
        // Returns the animation source, which may be undefined
        get: function () {
            return this.src;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "activeArtboard", {
        /**
         * Returns the name of the active artboard
         */
        get: function () {
            return this.artboard ? this.artboard.name : "";
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "semanticTree", {
        /**
         * Returns the semantic tree model when semantics are enabled, or null.
         * The overlay and external consumers use this to inspect the
         * current state of the semantic tree.
         */
        get: function () {
            return this._semanticTree;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "accessibilityOverlay", {
        /**
         * Returns the accessibility overlay when semantics are enabled, or null.
         * External consumers can use this to inspect the
         * current state of the accessibility overlay for this instance.
         */
        get: function () {
            return this._accessibilityOverlay;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "animationNames", {
        // Returns a list of animation names on the chosen artboard
        get: function () {
            // If the file's not loaded, we got nothing to return
            if (!this.loaded || !this.artboard) {
                return [];
            }
            var animationNames = [];
            for (var i = 0; i < this.artboard.animationCount(); i++) {
                animationNames.push(this.artboard.animationByIndex(i).name);
            }
            return animationNames;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "stateMachineNames", {
        /**
         * Returns a list of state machine names from the current artboard
         */
        get: function () {
            // If the file's not loaded, we got nothing to return
            if (!this.loaded || !this.artboard) {
                return [];
            }
            var stateMachineNames = [];
            for (var i = 0; i < this.artboard.stateMachineCount(); i++) {
                stateMachineNames.push(this.artboard.stateMachineByIndex(i).name);
            }
            return stateMachineNames;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Returns the inputs for the specified instanced state machine, or an empty
     * list if the name is invalid or the state machine is not instanced. Returns
     * undefined if the file is not loaded yet.
     *
     * @deprecated State machine inputs are deprecated: use data binding
     * properties instead. See
     * {@link https://rive.app/docs/editor/data-binding/migration-guide#state-machine-inputs}
     * for how to migrate.
     * @param name the state machine name
     * @returns the inputs for the named state machine or undefined
     */
    Rive.prototype.stateMachineInputs = function (name) {
        warnOnce(DeprecationKeys.stateMachineInputs, stateMachineInputsDeprecationWarning);
        // If the file's not loaded, early out, nothing to pause
        if (!this.loaded) {
            return;
        }
        var stateMachine = this.animator.stateMachines.find(function (m) { return m.name === name; });
        return stateMachine === null || stateMachine === void 0 ? void 0 : stateMachine.inputs;
    };
    // Returns the input with the provided name at the given path
    Rive.prototype.retrieveInputAtPath = function (name, path) {
        if (!name) {
            console.warn("No input name provided for path '".concat(path, "'"));
            return;
        }
        if (!this.artboard) {
            console.warn("Tried to access input: '".concat(name, "', at path: '").concat(path, "', but the Artboard is null"));
            return;
        }
        var input = this.artboard.inputByPath(name, path);
        if (!input) {
            console.warn("Could not access an input with name: '".concat(name, "', at path:'").concat(path, "'"));
            return;
        }
        return input;
    };
    /**
     * Set the boolean input with the provided name at the given path with value
     * @deprecated State machine inputs are deprecated: use data binding
     * properties instead. See
     * {@link https://rive.app/docs/editor/data-binding/migration-guide#state-machine-inputs}
     * for how to migrate.
     * @param input the state machine input name
     * @param value the value to set the input to
     * @param path the path the input is located at an artboard level
     */
    Rive.prototype.setBooleanStateAtPath = function (inputName, value, path) {
        this.wake();
        warnOnce(DeprecationKeys.stateMachineInputs, stateMachineInputsDeprecationWarning);
        var input = this.retrieveInputAtPath(inputName, path);
        if (!input)
            return;
        if (input.type === StateMachineInputType.Boolean) {
            input.asBool().value = value;
        }
        else {
            console.warn("Input with name: '".concat(inputName, "', at path:'").concat(path, "' is not a boolean"));
        }
    };
    /**
     * Set the number input with the provided name at the given path with value
     * @deprecated State machine inputs are deprecated: use data binding
     * properties instead. See
     * {@link https://rive.app/docs/editor/data-binding/migration-guide#state-machine-inputs}
     * for how to migrate.
     * @param input the state machine input name
     * @param value the value to set the input to
     * @param path the path the input is located at an artboard level
     */
    Rive.prototype.setNumberStateAtPath = function (inputName, value, path) {
        this.wake();
        warnOnce(DeprecationKeys.stateMachineInputs, stateMachineInputsDeprecationWarning);
        var input = this.retrieveInputAtPath(inputName, path);
        if (!input)
            return;
        if (input.type === StateMachineInputType.Number) {
            input.asNumber().value = value;
        }
        else {
            console.warn("Input with name: '".concat(inputName, "', at path:'").concat(path, "' is not a number"));
        }
    };
    /**
     * Fire the trigger with the provided name at the given path
     * @deprecated State machine inputs are deprecated: use data binding
     * properties instead. See
     * {@link https://rive.app/docs/editor/data-binding/migration-guide#state-machine-inputs}
     * for how to migrate.
     * @param input the state machine input name
     * @param path the path the input is located at an artboard level
     */
    Rive.prototype.fireStateAtPath = function (inputName, path) {
        this.wake();
        warnOnce(DeprecationKeys.stateMachineInputs, stateMachineInputsDeprecationWarning);
        var input = this.retrieveInputAtPath(inputName, path);
        if (!input)
            return;
        if (input.type === StateMachineInputType.Trigger) {
            input.asTrigger().fire();
        }
        else {
            console.warn("Input with name: '".concat(inputName, "', at path:'").concat(path, "' is not a trigger"));
        }
    };
    // Returns the TextValueRun object for the provided name at the given path
    Rive.prototype.retrieveTextAtPath = function (name, path) {
        if (!name) {
            console.warn("No text name provided for path '".concat(path, "'"));
            return;
        }
        if (!path) {
            console.warn("No path provided for text '".concat(name, "'"));
            return;
        }
        if (!this.artboard) {
            console.warn("Tried to access text: '".concat(name, "', at path: '").concat(path, "', but the Artboard is null"));
            return;
        }
        var text = this.artboard.textByPath(name, path);
        if (!text) {
            console.warn("Could not access text with name: '".concat(name, "', at path:'").concat(path, "'"));
            return;
        }
        return text;
    };
    /**
     * Retrieves the text value for a specified text run at a given path
     * @param textName The name of the text run
     * @param path The path to the text run within the artboard
     * @returns The text value of the text run, or undefined if not found
     *
     * @example
     * // Get the text value for a text run named "title" at one nested artboard deep
     * const titleText = riveInstance.getTextRunValueAtPath("title", "artboard1");
     *
     * @example
     * // Get the text value for a text run named "subtitle" within a nested group two artboards deep
     * const subtitleText = riveInstance.getTextRunValueAtPath("subtitle", "group/nestedGroup");
     *
     * @remarks
     * If the text run cannot be found at the specified path, a warning will be logged to the console.
     *
     * @deprecated Text run APIs are deprecated: use data binding instead. See
     * {@link https://rive.app/docs/editor/data-binding/migration-guide#updating-text-runs-at-runtime}
     * for how to migrate.
     */
    Rive.prototype.getTextRunValueAtPath = function (textName, path) {
        warnOnce(DeprecationKeys.textRuns, textRunsDeprecationWarning);
        var run = this.retrieveTextAtPath(textName, path);
        if (!run) {
            console.warn("Could not get text with name: '".concat(textName, "', at path:'").concat(path, "'"));
            return;
        }
        return run.text;
    };
    /**
     * Sets the text value for a specified text run at a given path
     * @param textName The name of the text run
     * @param value The new text value to set
     * @param path The path to the text run within the artboard
     * @returns void
     *
     * @example
     * // Set the text value for a text run named "title" at one nested artboard deep
     * riveInstance.setTextRunValueAtPath("title", "New Title", "artboard1");
     *
     * @example
     * // Set the text value for a text run named "subtitle" within a nested group two artboards deep
     * riveInstance.setTextRunValueAtPath("subtitle", "New Subtitle", "group/nestedGroup");
     *
     * @remarks
     * If the text run cannot be found at the specified path, a warning will be logged to the console.
     *
     * @deprecated Text run APIs are deprecated: use data binding instead. See
     * {@link https://rive.app/docs/editor/data-binding/migration-guide#updating-text-runs-at-runtime}
     * for how to migrate.
     */
    Rive.prototype.setTextRunValueAtPath = function (textName, value, path) {
        this.wake();
        warnOnce(DeprecationKeys.textRuns, textRunsDeprecationWarning);
        var run = this.retrieveTextAtPath(textName, path);
        if (!run) {
            console.warn("Could not set text with name: '".concat(textName, "', at path:'").concat(path, "'"));
            return;
        }
        run.text = value;
    };
    Object.defineProperty(Rive.prototype, "playingStateMachineNames", {
        // Returns a list of playing machine names
        get: function () {
            // If the file's not loaded, we got nothing to return
            if (!this.loaded) {
                return [];
            }
            return this.animator.stateMachines
                .filter(function (m) { return m.playing; })
                .map(function (m) { return m.name; });
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "playingAnimationNames", {
        // Returns a list of playing animation names
        get: function () {
            // If the file's not loaded, we got nothing to return
            if (!this.loaded) {
                return [];
            }
            return this.animator.animations.filter(function (a) { return a.playing; }).map(function (a) { return a.name; });
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "pausedAnimationNames", {
        // Returns a list of paused animation names
        get: function () {
            // If the file's not loaded, we got nothing to return
            if (!this.loaded) {
                return [];
            }
            return this.animator.animations
                .filter(function (a) { return !a.playing; })
                .map(function (a) { return a.name; });
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "pausedStateMachineNames", {
        /**
         *  Returns a list of paused machine names
         * @returns a list of state machine names that are paused
         */
        get: function () {
            // If the file's not loaded, we got nothing to return
            if (!this.loaded) {
                return [];
            }
            return this.animator.stateMachines
                .filter(function (m) { return !m.playing; })
                .map(function (m) { return m.name; });
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "isPlaying", {
        /**
         * @returns true if any animation is playing
         */
        get: function () {
            return this.animator.isPlaying;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "isPaused", {
        /**
         * @returns true if all instanced animations are paused
         */
        get: function () {
            return this.animator.isPaused;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "isStopped", {
        /**
         * @returns true if no animations are playing or paused
         */
        get: function () {
            var _a, _b;
            return (_b = (_a = this.animator) === null || _a === void 0 ? void 0 : _a.isStopped) !== null && _b !== void 0 ? _b : true;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "bounds", {
        /**
         * @returns the bounds of the current artboard, or undefined if the artboard
         * isn't loaded yet.
         */
        get: function () {
            return this.artboard ? this.artboard.bounds : undefined;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Subscribe to Rive-generated events
     *
     * Note: subscribing to {@link EventType.RiveEvent},
     * {@link EventType.StateChange}, or {@link EventType.Loop} is deprecated;
     * use data binding instead. See
     * {@link https://rive.app/docs/runtimes/web/rive-events} (Rive Events) and
     * {@link https://rive.app/docs/editor/data-binding/migration-guide} for how
     * to migrate Rive graphics to a data binding workflow instead.
     * @param type the type of event to subscribe to
     * @param callback callback to fire when the event occurs
     */
    Rive.prototype.on = function (type, callback) {
        if (type === EventType.RiveEvent) {
            warnOnce(DeprecationKeys.riveEvents, riveEventsDeprecationWarning);
        }
        else if (type === EventType.StateChange) {
            warnOnce(DeprecationKeys.stateChangeEvents, stateChangeEventsDeprecationWarning);
        }
        else if (type === EventType.Loop) {
            warnOnce(DeprecationKeys.loopEvents, loopEventsDeprecationWarning);
        }
        this.eventManager.add({
            type: type,
            callback: callback,
        });
    };
    /**
     * Unsubscribes from a Rive-generated event
     * @param type the type of event to unsubscribe from
     * @param callback the callback to unsubscribe
     */
    Rive.prototype.off = function (type, callback) {
        this.eventManager.remove({
            type: type,
            callback: callback,
        });
    };
    /**
     * Unsubscribes from a Rive-generated event
     * @deprecated
     * @param callback the callback to unsubscribe from
     */
    Rive.prototype.unsubscribe = function (type, callback) {
        warnOnce(DeprecationKeys.legacyUnsubscribe, "This function is deprecated: please use `off()` instead.");
        this.off(type, callback);
    };
    /**
     * Unsubscribes all Rive listeners from an event type, or everything if no type is
     * given
     * @param type the type of event to unsubscribe from, or all types if
     * undefined
     */
    Rive.prototype.removeAllRiveEventListeners = function (type) {
        this.eventManager.removeAll(type);
    };
    /**
     * Unsubscribes all listeners from an event type, or everything if no type is
     * given
     * @deprecated
     * @param type the type of event to unsubscribe from, or all types if
     * undefined
     */
    Rive.prototype.unsubscribeAll = function (type) {
        warnOnce(DeprecationKeys.legacyUnsubscribe, "This function is deprecated: please use `removeAllRiveEventListeners()` instead.");
        this.removeAllRiveEventListeners(type);
    };
    /**
     * Stops the rendering loop; this is different from pausing in that it doesn't
     * change the state of any animation. It stops rendering from occurring. This
     * is designed for situations such as when Rive isn't visible.
     *
     * The only way to start rendering again is to call `startRendering`.
     * Animations that are marked as playing will start from the position that
     * they would have been at if rendering had not been stopped.
     */
    Rive.prototype.stopRendering = function () {
        this._explicitlyStoppedRendering = true;
        if (this.loaded && this.frameRequestId) {
            if (this.runtime.cancelAnimationFrame) {
                this.runtime.cancelAnimationFrame(this.frameRequestId);
            }
            else {
                cancelAnimationFrame(this.frameRequestId);
            }
            this.frameRequestId = null;
        }
    };
    /**
     * Starts the rendering loop if it has been previously stopped. If the
     * renderer is already active, then this will have zero effect.
     */
    Rive.prototype.startRendering = function () {
        this._explicitlyStoppedRendering = false;
        this.drawFrame();
    };
    Object.defineProperty(Rive.prototype, "isSettled", {
        /**
         * True while `enableSettling` has stopped the render loop because every
         * playing state machine has nothing left to animate. Not set by `pause()`
         * or `stopRendering()`.
         */
        get: function () {
            var _a;
            return this.isInSettledInstances && !!((_a = this.animator) === null || _a === void 0 ? void 0 : _a.isPlaying);
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "isInSettledInstances", {
        get: function () {
            return settledInstances.has(this);
        },
        enumerable: false,
        configurable: true
    });
    Rive.prototype.addToSettledInstances = function () {
        settledInstances.add(this);
    };
    Rive.prototype.removeFromSettledInstances = function () {
        settledInstances.delete(this);
    };
    // A paused or stopped loop isn't settled: wakes leave it alone until play()
    // starts rendering again, as they do when settling is off.
    Rive.prototype.removeFromSettledInstancesIfNotPlaying = function () {
        var _a;
        if (!((_a = this.animator) === null || _a === void 0 ? void 0 : _a.isPlaying)) {
            this.removeFromSettledInstances();
        }
    };
    Object.defineProperty(Rive.prototype, "needsNextFrame", {
        /** Whether the loop needs another frame: always, unless settled with no gamepad to poll. */
        get: function () {
            var _a, _b;
            return (!this.isInSettledInstances ||
                (!!((_a = this.animator) === null || _a === void 0 ? void 0 : _a.isPlaying) && !!((_b = this._gamepadInteractions) === null || _b === void 0 ? void 0 : _b.isPolling)));
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "gamepadStateMachine", {
        /** The state machine that receives gamepad input. */
        get: function () {
            return this.animator.stateMachines.find(function (sm) { return sm.playing; });
        },
        enumerable: false,
        configurable: true
    });
    /** Records a change, and restarts the loop if it stopped because it settled. */
    Rive.prototype.wake = function () {
        this._wakeGeneration++;
        if (!this.isInSettledInstances) {
            return;
        }
        this.removeFromSettledInstances();
        if (!this._explicitlyStoppedRendering) {
            this.scheduleRendering();
        }
    };
    Rive.prototype.scheduleRendering = function () {
        var _a, _b;
        if (this.loaded && this.artboard && !this.frameRequestId) {
            if (this.runtime.requestAnimationFrame) {
                this.frameRequestId = this.runtime.requestAnimationFrame(this._boundDraw, ((_b = (_a = this.renderer) === null || _a === void 0 ? void 0 : _a.replaysOnWorker) === null || _b === void 0 ? void 0 : _b.call(_a)) === true);
            }
            else {
                this.frameRequestId = requestAnimationFrame(this._boundDraw);
            }
        }
    };
    /**
     * Called when document.visibilitychange fires (tab change, window minimize, etc.).
     * Cancels the rAF loop on hide and resets the time reference so that no accumulated time is
     * applied to state machines when the tab becomes visible again. This prevents state machine
     * advances with large time deltas when rAF starts up again.
     */
    Rive.prototype._onPageVisibilityChange = function () {
        var _a, _b;
        if (document.hidden) {
            if (this.frameRequestId !== null) {
                if ((_a = this.runtime) === null || _a === void 0 ? void 0 : _a.cancelAnimationFrame) {
                    this.runtime.cancelAnimationFrame(this.frameRequestId);
                }
                else {
                    cancelAnimationFrame(this.frameRequestId);
                }
                this.frameRequestId = null;
            }
            // Reset so the first resumed frame starts with elapsedTime === 0.
            this.lastRenderTime = 0;
        }
        else if (!this._explicitlyStoppedRendering &&
            ((((_b = this.animator) === null || _b === void 0 ? void 0 : _b.isPlaying) && this.needsNextFrame) || this._needsFrames())) {
            this.scheduleRendering();
        }
    };
    /**
     * Enables frames-per-second (FPS) reporting for the runtime
     * If no callback is provided, Rive will append a fixed-position div at the top-right corner of
     * the page with the FPS reading
     * @param fpsCallback - Callback from the runtime during the RAF loop that supplies the FPS value
     */
    Rive.prototype.enableFPSCounter = function (fpsCallback) {
        this.runtime.enableFPSCounter(fpsCallback);
    };
    /**
     * Disables frames-per-second (FPS) reporting for the runtime
     */
    Rive.prototype.disableFPSCounter = function () {
        this.runtime.disableFPSCounter();
    };
    Object.defineProperty(Rive.prototype, "contents", {
        /**
         * Returns the contents of a Rive file: the artboards, animations, and state machines
         */
        get: function () {
            if (!this.loaded) {
                return undefined;
            }
            var riveContents = {
                artboards: [],
            };
            for (var i = 0; i < this.file.artboardCount(); i++) {
                var artboard = this.file.artboardByIndex(i);
                var artboardContents = {
                    name: artboard.name,
                    animations: [],
                    stateMachines: [],
                };
                for (var j = 0; j < artboard.animationCount(); j++) {
                    var animation = artboard.animationByIndex(j);
                    artboardContents.animations.push(animation.name);
                }
                for (var k = 0; k < artboard.stateMachineCount(); k++) {
                    var stateMachine = artboard.stateMachineByIndex(k);
                    var name_2 = stateMachine.name;
                    var instance = new this.runtime.StateMachineInstance(stateMachine, artboard);
                    var inputContents = [];
                    for (var l = 0; l < instance.inputCount(); l++) {
                        var input = instance.input(l);
                        inputContents.push({ name: input.name, type: input.type });
                    }
                    artboardContents.stateMachines.push({
                        name: name_2,
                        inputs: inputContents,
                    });
                }
                riveContents.artboards.push(artboardContents);
            }
            return riveContents;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "volume", {
        /**
         * Getter / Setter for the volume of the artboard
         */
        get: function () {
            if (this.artboard && this.artboard.volume !== this._volume) {
                this._volume = this.artboard.volume;
            }
            return this._volume;
        },
        set: function (value) {
            this._volume = value;
            if (this.artboard) {
                this.artboard.volume = value * audioManager.systemVolume;
            }
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "artboardWidth", {
        /**
         * The width of the artboard.
         *
         * This will return 0 if the artboard is not loaded yet and a custom
         * width has not been set.
         *
         * Do not set this value manually when using {@link resizeDrawingSurfaceToCanvas}
         * with a {@link Layout.fit} of {@link Fit.Layout}, as the artboard width is
         * automatically set.
         */
        get: function () {
            var _a;
            if (this.artboard) {
                return this.artboard.width;
            }
            return (_a = this._artboardWidth) !== null && _a !== void 0 ? _a : 0;
        },
        set: function (value) {
            this.wake();
            this._artboardWidth = value;
            if (this.artboard) {
                this.artboard.width = value;
            }
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "artboardHeight", {
        /**
         * The height of the artboard.
         *
         * This will return 0 if the artboard is not loaded yet and a custom
         * height has not been set.
         *
         * Do not set this value manually when using {@link resizeDrawingSurfaceToCanvas}
         * with a {@link Layout.fit} of {@link Fit.Layout}, as the artboard height is
         * automatically set.
         */
        get: function () {
            var _a;
            if (this.artboard) {
                return this.artboard.height;
            }
            return (_a = this._artboardHeight) !== null && _a !== void 0 ? _a : 0;
        },
        set: function (value) {
            this.wake();
            this._artboardHeight = value;
            if (this.artboard) {
                this.artboard.height = value;
            }
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Reset the artboard size to its original values.
     */
    Rive.prototype.resetArtboardSize = function () {
        this.wake();
        if (this.artboard) {
            this.artboard.resetArtboardSize();
            this._artboardWidth = this.artboard.width;
            this._artboardHeight = this.artboard.height;
        }
        else {
            // If the artboard isn't loaded, we need to reset the custom width and height
            this._artboardWidth = undefined;
            this._artboardHeight = undefined;
        }
    };
    Object.defineProperty(Rive.prototype, "devicePixelRatioUsed", {
        /**
         * The device pixel ratio used in rendering and canvas/artboard resizing.
         *
         * This value will be overidden by the device pixel ratio used in
         * {@link resizeDrawingSurfaceToCanvas}. If you use that method, do not set this value.
         */
        get: function () {
            return this._devicePixelRatioUsed;
        },
        set: function (value) {
            this.wake();
            if (value !== this._devicePixelRatioUsed) {
                this._overlayTransformDirty = true;
            }
            this._devicePixelRatioUsed = value;
            this.reportDisplayScale();
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Rive.prototype, "inkbleed", {
        /**
         * @experimental (WebGL2 and WebGPU) Whether inkbleed antialiasing is in effect. Can only be
         * turned on if `enableInkbleed: true` was passed at construction.
         */
        get: function () {
            return this._inkbleedCapable && this._inkbleed;
        },
        set: function (value) {
            if (!this._inkbleedCapable) {
                if (value && !Rive.inkbleedNotCapableWarned) {
                    Rive.inkbleedNotCapableWarned = true;
                    console.warn("Rive: `inkbleed` can't be enabled on this instance. It needs `enableInkbleed: true` at construction, on @rive-app/webgl2 without `useOffscreenRenderer`.");
                }
                return;
            }
            this._inkbleed = value;
            if (this.renderer) {
                this.applyInkbleed();
            }
            this._needsRedraw = true;
            this.drawFrame();
        },
        enumerable: false,
        configurable: true
    });
    Rive.prototype.applyInkbleed = function () {
        var enabled = this._inkbleed;
        var setInkbleed = this.renderer.setInkbleed;
        var supported = typeof setInkbleed === "function"
            ? setInkbleed.call(this.renderer, enabled)
            : !enabled;
        if (!supported) {
            this._inkbleedCapable = false;
            if (!Rive.inkbleedUnsupportedWarned) {
                Rive.inkbleedUnsupportedWarned = true;
                console.warn("Rive: `inkbleed` is not supported by this renderer (it needs @rive-app/webgl2 without `useOffscreenRenderer`, and a canvas context with depth and stencil). Rendering without it.");
            }
        }
    };
    Rive.prototype.reportDisplayScale = function () {
        if (this.artboard) {
            this.artboard.displayScale =
                this.canvasPixelRatio * this._layout.layoutScaleFactor;
        }
    };
    /**
     * Sets the main view model instance and applies it (rebinds). Equivalent to
     * `setViewModelInstance(vmi)` followed by `bind()`.
     */
    Rive.prototype.bindViewModelInstance = function (viewModelInstance) {
        this.wake();
        if (!viewModelInstance) {
            return;
        }
        this.setViewModelInstance(viewModelInstance);
        this.bind();
    };
    /**
     * Sets the main view model instance in the data context WITHOUT rebinding.
     * Call {@link bind} to apply. Use this with {@link setGlobalViewModelInstance}
     * to batch multiple changes into a single rebind.
     */
    Rive.prototype.setViewModelInstance = function (viewModelInstance) {
        this.wake();
        var runtimeInstance = viewModelInstance === null || viewModelInstance === void 0 ? void 0 : viewModelInstance.runtimeInstance;
        if (!this.artboard ||
            this.destroyed ||
            !viewModelInstance ||
            !runtimeInstance) {
            return;
        }
        this.holdViewModelInstance(viewModelInstance, this._viewModelInstance);
        this._viewModelInstance = viewModelInstance;
        if (this.animator.stateMachines.length > 0) {
            this.animator.stateMachines.forEach(function (stateMachine) {
                return stateMachine.instance.setViewModelInstance(runtimeInstance);
            });
        }
        else {
            this.artboard.setViewModelInstance(runtimeInstance);
        }
    };
    /** Takes a reference to `next` in place of `previous`; with settling on, writes to `next` wake this instance. */
    Rive.prototype.holdViewModelInstance = function (next, previous) {
        next.internalIncrementReferenceCount();
        this.releaseViewModelInstance(previous);
        if (this._enableSettling) {
            next.internalAddWakeCallback(this._wakeFromViewModel);
        }
    };
    Rive.prototype.releaseViewModelInstance = function (instance) {
        instance === null || instance === void 0 ? void 0 : instance.internalRemoveWakeCallback(this._wakeFromViewModel);
        instance === null || instance === void 0 ? void 0 : instance.cleanup();
    };
    /**
     * Applies any pending `set*` view model instance changes by rebinding the
     * data binds once.
     * Implicitly creates and binds any view models that have not been set.
     */
    Rive.prototype.bind = function () {
        this.wake();
        if (!this.artboard || this.destroyed) {
            return;
        }
        if (this.animator.stateMachines.length > 0) {
            this.animator.stateMachines.forEach(function (stateMachine) {
                return stateMachine.instance.bind();
            });
        }
        else {
            this.artboard.bind();
        }
    };
    Object.defineProperty(Rive.prototype, "viewModelInstance", {
        get: function () {
            return this._viewModelInstance;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Sets (or replaces) the global view model instance for the given global view
     * model name in the data context WITHOUT rebinding. The main instance and any
     * other globals keep their order. Call {@link bind} to apply — batch several
     * `set*` calls then a single `bind()` to avoid rebinding per set.
     * @param name - the name of the global view model
     * @param viewModelInstance - the instance to set for that global
     * @returns whether the instance was set (false if `name` does not match a
     * global view model in the file)
     */
    Rive.prototype.setGlobalViewModelInstance = function (name, viewModelInstance) {
        this.wake();
        var runtimeInstance = viewModelInstance === null || viewModelInstance === void 0 ? void 0 : viewModelInstance.runtimeInstance;
        if (!this.artboard || this.destroyed || !runtimeInstance) {
            return false;
        }
        var bound = false;
        if (this.animator.stateMachines.length > 0) {
            this.animator.stateMachines.forEach(function (stateMachine) {
                if (stateMachine.instance.setGlobalViewModelInstance(name, runtimeInstance)) {
                    bound = true;
                }
            });
        }
        else {
            bound = this.artboard.setGlobalViewModelInstance(name, runtimeInstance);
        }
        if (bound) {
            this.holdViewModelInstance(viewModelInstance, this._globalViewModelInstances.get(name));
            this._globalViewModelInstances.set(name, viewModelInstance);
        }
        return bound;
    };
    /**
     * @param name - the name of the global view model
     * @returns the global view model instance bound under the given name — the
     * instance set via {@link setGlobalViewModelInstance} or one created by
     * auto-bind — or null if none has been set/created for that name (globals are
     * not auto-created; the getter never creates one).
     */
    Rive.prototype.globalViewModelInstance = function (name) {
        var cached = this._globalViewModelInstances.get(name);
        if (cached) {
            return cached;
        }
        if (!this.artboard || this.destroyed) {
            return null;
        }
        // State machines share the artboard's data context; query the first one
        // when present (mirroring how the setter routes), otherwise the artboard.
        // This is a pure read — it returns null unless an instance was set/bound.
        var runtimeInstance = this.animator.stateMachines.length > 0
            ? this.animator.stateMachines[0].instance.globalViewModelInstance(name)
            : this.artboard.globalViewModelInstance(name);
        if (runtimeInstance === null) {
            return null;
        }
        var viewModelInstance = new ViewModelInstance(runtimeInstance, null);
        (0,_utils__WEBPACK_IMPORTED_MODULE_3__.createFinalization)(viewModelInstance, runtimeInstance);
        this.holdViewModelInstance(viewModelInstance, undefined);
        this._globalViewModelInstances.set(name, viewModelInstance);
        return viewModelInstance;
    };
    /**
     * @returns the names of the file's global view models, in file order. Use
     * these with {@link setGlobalViewModelInstance} / {@link globalViewModelInstance}.
     */
    Rive.prototype.globalViewModelNames = function () {
        var _a, _b;
        return (_b = (_a = this.file) === null || _a === void 0 ? void 0 : _a.globalViewModelNames()) !== null && _b !== void 0 ? _b : [];
    };
    Rive.prototype.viewModelByIndex = function (index) {
        var viewModel = this.file.viewModelByIndex(index);
        if (viewModel !== null) {
            return new ViewModel(viewModel);
        }
        return null;
    };
    Rive.prototype.viewModelByName = function (name) {
        var _a;
        return (_a = this.riveFile) === null || _a === void 0 ? void 0 : _a.viewModelByName(name);
    };
    Rive.prototype.enums = function () {
        if (this._dataEnums === null) {
            var dataEnums = this.file.enums();
            this._dataEnums = dataEnums.map(function (dataEnum) {
                return new DataEnum(dataEnum);
            });
        }
        return this._dataEnums;
    };
    Rive.prototype.defaultViewModel = function () {
        if (this.artboard) {
            var viewModel = this.file.defaultArtboardViewModel(this.artboard);
            if (viewModel) {
                return new ViewModel(viewModel);
            }
        }
        return null;
    };
    /**
     * @deprecated This function is deprecated. For better stability and memory management
     * use `getBindableArtboard()` instead.
     * @param {string} name - The name of the artboard.
     * @returns {Artboard} The artboard to bind to.
     */
    Rive.prototype.getArtboard = function (name) {
        var _a, _b;
        return (_b = (_a = this.riveFile) === null || _a === void 0 ? void 0 : _a.getArtboard(name)) !== null && _b !== void 0 ? _b : null;
    };
    Rive.prototype.getBindableArtboard = function (name) {
        var _a, _b;
        return (_b = (_a = this.riveFile) === null || _a === void 0 ? void 0 : _a.getBindableArtboard(name)) !== null && _b !== void 0 ? _b : null;
    };
    Rive.prototype.getDefaultBindableArtboard = function () {
        var _a, _b;
        return (_b = (_a = this.riveFile) === null || _a === void 0 ? void 0 : _a.getDefaultBindableArtboard()) !== null && _b !== void 0 ? _b : null;
    };
    /**
     * Clear focus applicable to active state machines with focus nodes. Useful if users want to
     * reset focus state and behavior within the Rive graphic at any point (i.e. blurring off the canvas)
     */
    Rive.prototype.clearFocus = function () {
        var playingStateMachines = this.animator.stateMachines.filter(function (sm) { return sm.playing && sm.hasFocusNodes; });
        playingStateMachines.forEach(function (sm) { return sm.clearFocus(); });
    };
    Rive.inkbleedUnsupportedWarned = false;
    Rive.replayContextLostWarned = false;
    Rive.inkbleedNotCapableWarned = false;
    // Error message for missing source or buffer
    Rive.missingErrorMessage = "Rive source file or data buffer required";
    // Error message for removed rive file
    Rive.cleanupErrorMessage = "Attempt to use file after calling cleanup.";
    // Asset changes have no owning instance, so they wake every settled one;
    // a frame running now sees assetGeneration move.
    Rive.wakeSettledInstances = function () {
        assetGeneration++;
        // Waking removes the instance from the set.
        Array.from(settledInstances).forEach(function (rive) { return rive.wake(); });
    };
    // performance.now() at the current rAF batch's start; first frames seed from it.
    Rive.batchStart = { time: -1, now: 0 };
    return Rive;
}());

var DataType;
(function (DataType) {
    DataType["none"] = "none";
    DataType["string"] = "string";
    DataType["number"] = "number";
    DataType["boolean"] = "boolean";
    DataType["color"] = "color";
    DataType["list"] = "list";
    DataType["enumType"] = "enumType";
    DataType["trigger"] = "trigger";
    DataType["viewModel"] = "viewModel";
    DataType["integer"] = "integer";
    DataType["listIndex"] = "listIndex";
    DataType["image"] = "image";
    DataType["artboard"] = "artboard";
})(DataType || (DataType = {}));
var ViewModel = /** @class */ (function () {
    function ViewModel(viewModel) {
        this._viewModel = viewModel;
    }
    Object.defineProperty(ViewModel.prototype, "instanceCount", {
        get: function () {
            return this._viewModel.instanceCount;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ViewModel.prototype, "name", {
        get: function () {
            return this._viewModel.name;
        },
        enumerable: false,
        configurable: true
    });
    ViewModel.prototype.instanceByIndex = function (index) {
        var instance = this._viewModel.instanceByIndex(index);
        if (instance !== null) {
            var viewModelInstance = new ViewModelInstance(instance, null);
            (0,_utils__WEBPACK_IMPORTED_MODULE_3__.createFinalization)(viewModelInstance, instance);
            return viewModelInstance;
        }
        return null;
    };
    ViewModel.prototype.instanceByName = function (name) {
        var instance = this._viewModel.instanceByName(name);
        if (instance !== null) {
            var viewModelInstance = new ViewModelInstance(instance, null);
            (0,_utils__WEBPACK_IMPORTED_MODULE_3__.createFinalization)(viewModelInstance, instance);
            return viewModelInstance;
        }
        return null;
    };
    ViewModel.prototype.defaultInstance = function () {
        var runtimeInstance = this._viewModel.defaultInstance();
        if (runtimeInstance !== null) {
            var viewModelInstance = new ViewModelInstance(runtimeInstance, null);
            (0,_utils__WEBPACK_IMPORTED_MODULE_3__.createFinalization)(viewModelInstance, runtimeInstance);
            return viewModelInstance;
        }
        return null;
    };
    ViewModel.prototype.instance = function () {
        var runtimeInstance = this._viewModel.instance();
        if (runtimeInstance !== null) {
            var viewModelInstance = new ViewModelInstance(runtimeInstance, null);
            (0,_utils__WEBPACK_IMPORTED_MODULE_3__.createFinalization)(viewModelInstance, runtimeInstance);
            return viewModelInstance;
        }
        return null;
    };
    Object.defineProperty(ViewModel.prototype, "properties", {
        get: function () {
            return this._viewModel.getProperties();
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ViewModel.prototype, "instanceNames", {
        get: function () {
            return this._viewModel.getInstanceNames();
        },
        enumerable: false,
        configurable: true
    });
    return ViewModel;
}());

var DataEnum = /** @class */ (function () {
    function DataEnum(dataEnum) {
        this._dataEnum = dataEnum;
    }
    Object.defineProperty(DataEnum.prototype, "name", {
        get: function () {
            return this._dataEnum.name;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(DataEnum.prototype, "values", {
        get: function () {
            return this._dataEnum.values;
        },
        enumerable: false,
        configurable: true
    });
    return DataEnum;
}());

var PropertyType;
(function (PropertyType) {
    PropertyType["Number"] = "number";
    PropertyType["String"] = "string";
    PropertyType["Boolean"] = "boolean";
    PropertyType["Color"] = "color";
    PropertyType["Trigger"] = "trigger";
    PropertyType["Enum"] = "enum";
    PropertyType["List"] = "list";
    PropertyType["Image"] = "image";
    PropertyType["Font"] = "font";
    PropertyType["Artboard"] = "artboard";
})(PropertyType || (PropertyType = {}));
var ViewModelInstance = /** @class */ (function () {
    function ViewModelInstance(runtimeInstance, parent) {
        this._parents = [];
        this._children = [];
        this._viewModelInstances = new Map();
        this._propertiesWithCallbacks = [];
        this._referenceCount = 0;
        // One per Rive instance this is bound to as its main or a global instance,
        // with how many of that instance's slots hold this.
        this._wakeCallbacks = null;
        this.selfUnref = false;
        this._runtimeInstance = runtimeInstance;
        if (parent !== null) {
            this._parents.push(parent);
        }
    }
    Object.defineProperty(ViewModelInstance.prototype, "runtimeInstance", {
        get: function () {
            return this._runtimeInstance;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ViewModelInstance.prototype, "nativeInstance", {
        get: function () {
            return this._runtimeInstance;
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstance.prototype.handleCallbacks = function () {
        if (this._propertiesWithCallbacks.length !== 0) {
            this._propertiesWithCallbacks.forEach(function (property) {
                property.handleCallbacks();
            });
            this._propertiesWithCallbacks.forEach(function (property) {
                property.clearChanges();
            });
        }
        this._children.forEach(function (child) { return child.handleCallbacks(); });
    };
    /*
     * method for internal use, it shouldn't be called externally
     */
    ViewModelInstance.prototype.internalAddWakeCallback = function (callback) {
        var _a;
        if (!this._wakeCallbacks) {
            this._wakeCallbacks = new Map();
        }
        this._wakeCallbacks.set(callback, ((_a = this._wakeCallbacks.get(callback)) !== null && _a !== void 0 ? _a : 0) + 1);
    };
    /*
     * method for internal use, it shouldn't be called externally
     */
    ViewModelInstance.prototype.internalRemoveWakeCallback = function (callback) {
        var _a;
        var count = (_a = this._wakeCallbacks) === null || _a === void 0 ? void 0 : _a.get(callback);
        if (count === undefined) {
            return;
        }
        if (count > 1) {
            this._wakeCallbacks.set(callback, count - 1);
        }
        else {
            this._wakeCallbacks.delete(callback);
        }
    };
    /*
     * method for internal use, it shouldn't be called externally.
     * Wakes every Rive instance this is bound to, directly or through any parent.
     */
    ViewModelInstance.prototype.internalWake = function () {
        // Only an instance with settling on has anything to wake, including one
        // mid-frame that hasn't settled yet.
        if (settlingEnabledInstanceCount > 0) {
            this.wakeOwners(new Set());
        }
    };
    ViewModelInstance.prototype.wakeOwners = function (visited) {
        var _a;
        if (visited.has(this)) {
            return;
        }
        visited.add(this);
        (_a = this._wakeCallbacks) === null || _a === void 0 ? void 0 : _a.forEach(function (_count, callback) { return callback(); });
        // Walks the parent chain and wakes all Rive instance owners of that instance
        this._parents.forEach(function (parent) { return parent.wakeOwners(visited); });
    };
    ViewModelInstance.prototype.addParent = function (parent) {
        if (!this._parents.includes(parent)) {
            this._parents.push(parent);
            if (this._propertiesWithCallbacks.length > 0 ||
                this._children.length > 0) {
                parent.addToViewModelCallbacks(this);
            }
        }
    };
    ViewModelInstance.prototype.removeParent = function (parent) {
        var index = this._parents.indexOf(parent);
        if (index !== -1) {
            var parent_1 = this._parents[index];
            parent_1.removeFromViewModelCallbacks(this);
            this._parents.splice(index, 1);
        }
    };
    /*
     * method for internal use, it shouldn't be called externally
     */
    ViewModelInstance.prototype.addToPropertyCallbacks = function (property) {
        var _this = this;
        if (!this._propertiesWithCallbacks.includes(property)) {
            this._propertiesWithCallbacks.push(property);
            if (this._propertiesWithCallbacks.length > 0) {
                this._parents.forEach(function (parent) {
                    parent.addToViewModelCallbacks(_this);
                });
            }
        }
    };
    /*
     * method for internal use, it shouldn't be called externally
     */
    ViewModelInstance.prototype.removeFromPropertyCallbacks = function (property) {
        var _this = this;
        if (this._propertiesWithCallbacks.includes(property)) {
            this._propertiesWithCallbacks = this._propertiesWithCallbacks.filter(function (prop) { return prop !== property; });
            if (this._children.length === 0 &&
                this._propertiesWithCallbacks.length === 0) {
                this._parents.forEach(function (parent) {
                    parent.removeFromViewModelCallbacks(_this);
                });
            }
        }
    };
    /*
     * method for internal use, it shouldn't be called externally
     */
    ViewModelInstance.prototype.addToViewModelCallbacks = function (instance) {
        var _this = this;
        if (!this._children.includes(instance)) {
            this._children.push(instance);
            this._parents.forEach(function (parent) {
                parent.addToViewModelCallbacks(_this);
            });
        }
    };
    /*
     * method for internal use, it shouldn't be called externally
     */
    ViewModelInstance.prototype.removeFromViewModelCallbacks = function (instance) {
        var _this = this;
        if (this._children.includes(instance)) {
            this._children = this._children.filter(function (child) { return child !== instance; });
            if (this._children.length === 0 &&
                this._propertiesWithCallbacks.length === 0) {
                this._parents.forEach(function (parent) {
                    parent.removeFromViewModelCallbacks(_this);
                });
            }
        }
    };
    ViewModelInstance.prototype.clearCallbacks = function () {
        this._propertiesWithCallbacks.forEach(function (property) {
            property.clearCallbacks();
        });
    };
    ViewModelInstance.prototype.propertyFromPath = function (path, type) {
        var pathSegments = path.split("/");
        return this.propertyFromPathSegments(pathSegments, 0, type);
    };
    ViewModelInstance.prototype.viewModelFromPathSegments = function (pathSegments, index) {
        var viewModelInstance = this.internalViewModelInstance(pathSegments[index]);
        if (viewModelInstance !== null) {
            if (index == pathSegments.length - 1) {
                return viewModelInstance;
            }
            else {
                return viewModelInstance.viewModelFromPathSegments(pathSegments, index++);
            }
        }
        return null;
    };
    ViewModelInstance.prototype.propertyFromPathSegments = function (pathSegments, index, type) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v;
        if (index < pathSegments.length - 1) {
            var viewModelInstance = this.internalViewModelInstance(pathSegments[index]);
            if (viewModelInstance !== null) {
                return viewModelInstance.propertyFromPathSegments(pathSegments, index + 1, type);
            }
            else {
                return null;
            }
        }
        var instance = null;
        switch (type) {
            case PropertyType.Number:
                instance = (_b = (_a = this._runtimeInstance) === null || _a === void 0 ? void 0 : _a.number(pathSegments[index])) !== null && _b !== void 0 ? _b : null;
                if (instance !== null) {
                    return new ViewModelInstanceNumber(instance, this);
                }
                break;
            case PropertyType.String:
                instance = (_d = (_c = this._runtimeInstance) === null || _c === void 0 ? void 0 : _c.string(pathSegments[index])) !== null && _d !== void 0 ? _d : null;
                if (instance !== null) {
                    return new ViewModelInstanceString(instance, this);
                }
                break;
            case PropertyType.Boolean:
                instance = (_f = (_e = this._runtimeInstance) === null || _e === void 0 ? void 0 : _e.boolean(pathSegments[index])) !== null && _f !== void 0 ? _f : null;
                if (instance !== null) {
                    return new ViewModelInstanceBoolean(instance, this);
                }
                break;
            case PropertyType.Color:
                instance = (_h = (_g = this._runtimeInstance) === null || _g === void 0 ? void 0 : _g.color(pathSegments[index])) !== null && _h !== void 0 ? _h : null;
                if (instance !== null) {
                    return new ViewModelInstanceColor(instance, this);
                }
                break;
            case PropertyType.Trigger:
                instance = (_k = (_j = this._runtimeInstance) === null || _j === void 0 ? void 0 : _j.trigger(pathSegments[index])) !== null && _k !== void 0 ? _k : null;
                if (instance !== null) {
                    return new ViewModelInstanceTrigger(instance, this);
                }
                break;
            case PropertyType.Enum:
                instance = (_m = (_l = this._runtimeInstance) === null || _l === void 0 ? void 0 : _l.enum(pathSegments[index])) !== null && _m !== void 0 ? _m : null;
                if (instance !== null) {
                    return new ViewModelInstanceEnum(instance, this);
                }
                break;
            case PropertyType.List:
                instance = (_p = (_o = this._runtimeInstance) === null || _o === void 0 ? void 0 : _o.list(pathSegments[index])) !== null && _p !== void 0 ? _p : null;
                if (instance !== null) {
                    return new ViewModelInstanceList(instance, this);
                }
                break;
            case PropertyType.Image:
                instance = (_r = (_q = this._runtimeInstance) === null || _q === void 0 ? void 0 : _q.image(pathSegments[index])) !== null && _r !== void 0 ? _r : null;
                if (instance !== null) {
                    return new ViewModelInstanceAssetImage(instance, this);
                }
                break;
            case PropertyType.Font:
                instance = (_t = (_s = this._runtimeInstance) === null || _s === void 0 ? void 0 : _s.font(pathSegments[index])) !== null && _t !== void 0 ? _t : null;
                if (instance !== null) {
                    return new ViewModelInstanceAssetFont(instance, this);
                }
                break;
            case PropertyType.Artboard:
                instance = (_v = (_u = this._runtimeInstance) === null || _u === void 0 ? void 0 : _u.artboard(pathSegments[index])) !== null && _v !== void 0 ? _v : null;
                if (instance !== null) {
                    return new ViewModelInstanceArtboard(instance, this);
                }
                break;
        }
        return null;
    };
    ViewModelInstance.prototype.internalViewModelInstance = function (name) {
        var _a;
        if (this._viewModelInstances.has(name)) {
            return this._viewModelInstances.get(name);
        }
        var viewModelRuntimeInstance = (_a = this._runtimeInstance) === null || _a === void 0 ? void 0 : _a.viewModel(name);
        if (viewModelRuntimeInstance !== null) {
            var viewModelInstance = new ViewModelInstance(viewModelRuntimeInstance, this);
            (0,_utils__WEBPACK_IMPORTED_MODULE_3__.createFinalization)(viewModelInstance, viewModelRuntimeInstance);
            viewModelInstance.internalIncrementReferenceCount();
            this._viewModelInstances.set(name, viewModelInstance);
            return viewModelInstance;
        }
        return null;
    };
    /**
     * method to access a property instance of type number belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the number property
     */
    ViewModelInstance.prototype.number = function (path) {
        var viewmodelInstanceValue = this.propertyFromPath(path, PropertyType.Number);
        return viewmodelInstanceValue;
    };
    /**
     * method to access a property instance of type string belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the string property
     */
    ViewModelInstance.prototype.string = function (path) {
        var viewmodelInstanceValue = this.propertyFromPath(path, PropertyType.String);
        return viewmodelInstanceValue;
    };
    /**
     * method to access a property instance of type boolean belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the boolean property
     */
    ViewModelInstance.prototype.boolean = function (path) {
        var viewmodelInstanceValue = this.propertyFromPath(path, PropertyType.Boolean);
        return viewmodelInstanceValue;
    };
    /**
     * method to access a property instance of type color belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the ttrigger property
     */
    ViewModelInstance.prototype.color = function (path) {
        var viewmodelInstanceValue = this.propertyFromPath(path, PropertyType.Color);
        return viewmodelInstanceValue;
    };
    /**
     * method to access a property instance of type trigger belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the trigger property
     */
    ViewModelInstance.prototype.trigger = function (path) {
        var viewmodelInstanceValue = this.propertyFromPath(path, PropertyType.Trigger);
        return viewmodelInstanceValue;
    };
    /**
     * method to access a property instance of type enum belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the enum property
     */
    ViewModelInstance.prototype.enum = function (path) {
        var viewmodelInstanceValue = this.propertyFromPath(path, PropertyType.Enum);
        return viewmodelInstanceValue;
    };
    /**
     * method to access a property instance of type list belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the list property
     */
    ViewModelInstance.prototype.list = function (path) {
        var viewmodelInstanceValue = this.propertyFromPath(path, PropertyType.List);
        return viewmodelInstanceValue;
    };
    /**
     * method to access a view model property instance belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the image property
     */
    ViewModelInstance.prototype.image = function (path) {
        var viewmodelInstanceValue = this.propertyFromPath(path, PropertyType.Image);
        return viewmodelInstanceValue;
    };
    /**
     * method to access a view model property instance belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the font property
     */
    ViewModelInstance.prototype.font = function (path) {
        var viewmodelInstanceValue = this.propertyFromPath(path, PropertyType.Font);
        return viewmodelInstanceValue;
    };
    /**
     * method to access an artboard property instance belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the image property
     */
    ViewModelInstance.prototype.artboard = function (path) {
        var viewmodelInstanceValue = this.propertyFromPath(path, PropertyType.Artboard);
        return viewmodelInstanceValue;
    };
    /**
     * method to access a view model property instance belonging
     * to the view model instance or to a nested view model instance
     * @param path - path to the view model property
     */
    ViewModelInstance.prototype.viewModel = function (path) {
        var pathSegments = path.split("/");
        var parentViewModelInstance = pathSegments.length > 1
            ? this.viewModelFromPathSegments(pathSegments.slice(0, pathSegments.length - 1), 0)
            : this;
        if (parentViewModelInstance != null) {
            return parentViewModelInstance.internalViewModelInstance(pathSegments[pathSegments.length - 1]);
        }
        return null;
    };
    ViewModelInstance.prototype.internalReplaceViewModel = function (name, value) {
        var _a;
        if (value.runtimeInstance !== null) {
            var result = ((_a = this._runtimeInstance) === null || _a === void 0 ? void 0 : _a.replaceViewModel(name, value.runtimeInstance)) ||
                false;
            if (result) {
                value.internalIncrementReferenceCount();
                var oldInstance_1 = this.internalViewModelInstance(name);
                if (oldInstance_1 !== null) {
                    oldInstance_1.removeParent(this);
                    if (this._children.includes(oldInstance_1)) {
                        this._children = this._children.filter(function (child) { return child !== oldInstance_1; });
                    }
                    oldInstance_1.cleanup();
                }
                this._viewModelInstances.set(name, value);
                value.addParent(this);
            }
            return result;
        }
        return false;
    };
    /**
     * method to replace a view model property with another view model value
     * @param path - path to the view model property
     * @param value - view model that will replace the original
     */
    ViewModelInstance.prototype.replaceViewModel = function (path, value) {
        var _a;
        this.internalWake();
        var pathSegments = path.split("/");
        var viewModelInstance = pathSegments.length > 1
            ? this.viewModelFromPathSegments(pathSegments.slice(0, pathSegments.length - 1), 0)
            : this;
        return ((_a = viewModelInstance === null || viewModelInstance === void 0 ? void 0 : viewModelInstance.internalReplaceViewModel(pathSegments[pathSegments.length - 1], value)) !== null && _a !== void 0 ? _a : false);
    };
    /*
     * method to add one to the reference counter of the instance.
     * Use if the file owning the reference is destroyed but the instance needs to stay around
     */
    ViewModelInstance.prototype.incrementReferenceCount = function () {
        var _a;
        this._referenceCount++;
        (_a = this._runtimeInstance) === null || _a === void 0 ? void 0 : _a.incrementReferenceCount();
    };
    /*
     * method to subtract one to the reference counter of the instance.
     * Use if incrementReferenceCount has been called
     */
    ViewModelInstance.prototype.decrementReferenceCount = function () {
        var _a;
        this._referenceCount--;
        (_a = this._runtimeInstance) === null || _a === void 0 ? void 0 : _a.decrementReferenceCount();
    };
    Object.defineProperty(ViewModelInstance.prototype, "properties", {
        get: function () {
            var _a;
            return (((_a = this._runtimeInstance) === null || _a === void 0 ? void 0 : _a.getProperties().map(function (prop) { return (__assign({}, prop)); })) || []);
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ViewModelInstance.prototype, "viewModelName", {
        /**
         * Get the name of the ViewModel definition this instance was created from.
         */
        get: function () {
            var _a, _b;
            return (_b = (_a = this._runtimeInstance) === null || _a === void 0 ? void 0 : _a.getViewModelName()) !== null && _b !== void 0 ? _b : "";
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstance.prototype.internalIncrementReferenceCount = function () {
        this._referenceCount++;
    };
    ViewModelInstance.prototype.cleanup = function () {
        var _this = this;
        var _a;
        this._referenceCount--;
        if (this._referenceCount <= 0) {
            if (this.selfUnref) {
                (_a = this._runtimeInstance) === null || _a === void 0 ? void 0 : _a.unref();
            }
            this._runtimeInstance = null;
            this.clearCallbacks();
            this._propertiesWithCallbacks = [];
            this._viewModelInstances.forEach(function (value) {
                value.cleanup();
            });
            this._viewModelInstances.clear();
            var children = __spreadArray([], this._children, true);
            this._children.length = 0;
            var parents = __spreadArray([], this._parents, true);
            this._parents.length = 0;
            children.forEach(function (child) {
                child.removeParent(_this);
            });
            parents.forEach(function (parent) {
                parent.removeFromViewModelCallbacks(_this);
            });
        }
    };
    return ViewModelInstance;
}());

var ViewModelInstanceValue = /** @class */ (function () {
    function ViewModelInstanceValue(instance, parent) {
        this.callbacks = [];
        this._viewModelInstanceValue = instance;
        this._parentViewModel = parent;
    }
    ViewModelInstanceValue.prototype.on = function (callback) {
        // Since we don't clean the changed flag for properties that don't have listeners,
        // we clean it the first time we add a listener to it
        if (this.callbacks.length === 0) {
            this._viewModelInstanceValue.clearChanges();
        }
        if (!this.callbacks.includes(callback)) {
            this.callbacks.push(callback);
            this._parentViewModel.addToPropertyCallbacks(this);
        }
    };
    ViewModelInstanceValue.prototype.off = function (callback) {
        if (!callback) {
            this.callbacks.length = 0;
        }
        else {
            this.callbacks = this.callbacks.filter(function (cb) { return cb !== callback; });
        }
        if (this.callbacks.length === 0) {
            this._parentViewModel.removeFromPropertyCallbacks(this);
        }
    };
    ViewModelInstanceValue.prototype.internalHandleCallback = function (callback) { };
    /** Wakes every Rive instance the owning view model instance is bound to. */
    ViewModelInstanceValue.prototype.wakeOwners = function () {
        this._parentViewModel.internalWake();
    };
    ViewModelInstanceValue.prototype.handleCallbacks = function () {
        var _this = this;
        if (this._viewModelInstanceValue.hasChanged) {
            this.callbacks.forEach(function (callback) {
                _this.internalHandleCallback(callback);
            });
        }
    };
    ViewModelInstanceValue.prototype.clearChanges = function () {
        this._viewModelInstanceValue.clearChanges();
    };
    ViewModelInstanceValue.prototype.clearCallbacks = function () {
        this.callbacks.length = 0;
    };
    Object.defineProperty(ViewModelInstanceValue.prototype, "name", {
        get: function () {
            return this._viewModelInstanceValue.name;
        },
        enumerable: false,
        configurable: true
    });
    return ViewModelInstanceValue;
}());

var ViewModelInstanceString = /** @class */ (function (_super) {
    __extends(ViewModelInstanceString, _super);
    function ViewModelInstanceString(instance, parent) {
        return _super.call(this, instance, parent) || this;
    }
    Object.defineProperty(ViewModelInstanceString.prototype, "value", {
        get: function () {
            return this._viewModelInstanceValue.value;
        },
        set: function (val) {
            this.wakeOwners();
            this._viewModelInstanceValue.value = val;
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstanceString.prototype.internalHandleCallback = function (callback) {
        callback(this.value);
    };
    return ViewModelInstanceString;
}(ViewModelInstanceValue));

var ViewModelInstanceNumber = /** @class */ (function (_super) {
    __extends(ViewModelInstanceNumber, _super);
    function ViewModelInstanceNumber(instance, parent) {
        return _super.call(this, instance, parent) || this;
    }
    Object.defineProperty(ViewModelInstanceNumber.prototype, "value", {
        get: function () {
            return this._viewModelInstanceValue.value;
        },
        set: function (val) {
            this.wakeOwners();
            this._viewModelInstanceValue.value = val;
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstanceNumber.prototype.internalHandleCallback = function (callback) {
        callback(this.value);
    };
    return ViewModelInstanceNumber;
}(ViewModelInstanceValue));

var ViewModelInstanceBoolean = /** @class */ (function (_super) {
    __extends(ViewModelInstanceBoolean, _super);
    function ViewModelInstanceBoolean(instance, parent) {
        return _super.call(this, instance, parent) || this;
    }
    Object.defineProperty(ViewModelInstanceBoolean.prototype, "value", {
        get: function () {
            return this._viewModelInstanceValue.value;
        },
        set: function (val) {
            this.wakeOwners();
            this._viewModelInstanceValue.value = val;
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstanceBoolean.prototype.internalHandleCallback = function (callback) {
        callback(this.value);
    };
    return ViewModelInstanceBoolean;
}(ViewModelInstanceValue));

var ViewModelInstanceTrigger = /** @class */ (function (_super) {
    __extends(ViewModelInstanceTrigger, _super);
    function ViewModelInstanceTrigger(instance, parent) {
        return _super.call(this, instance, parent) || this;
    }
    ViewModelInstanceTrigger.prototype.trigger = function () {
        this.wakeOwners();
        return this._viewModelInstanceValue.trigger();
    };
    ViewModelInstanceTrigger.prototype.internalHandleCallback = function (callback) {
        callback();
    };
    return ViewModelInstanceTrigger;
}(ViewModelInstanceValue));

var ViewModelInstanceEnum = /** @class */ (function (_super) {
    __extends(ViewModelInstanceEnum, _super);
    function ViewModelInstanceEnum(instance, parent) {
        return _super.call(this, instance, parent) || this;
    }
    Object.defineProperty(ViewModelInstanceEnum.prototype, "value", {
        get: function () {
            return this._viewModelInstanceValue.value;
        },
        set: function (val) {
            this.wakeOwners();
            this._viewModelInstanceValue.value = val;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ViewModelInstanceEnum.prototype, "valueIndex", {
        get: function () {
            return this._viewModelInstanceValue
                .valueIndex;
        },
        set: function (val) {
            this.wakeOwners();
            this._viewModelInstanceValue.valueIndex = val;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ViewModelInstanceEnum.prototype, "values", {
        get: function () {
            return this._viewModelInstanceValue.values;
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstanceEnum.prototype.internalHandleCallback = function (callback) {
        callback(this.value);
    };
    return ViewModelInstanceEnum;
}(ViewModelInstanceValue));

var ViewModelInstanceList = /** @class */ (function (_super) {
    __extends(ViewModelInstanceList, _super);
    function ViewModelInstanceList(instance, parent) {
        return _super.call(this, instance, parent) || this;
    }
    Object.defineProperty(ViewModelInstanceList.prototype, "length", {
        get: function () {
            return this._viewModelInstanceValue.size;
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstanceList.prototype.addInstance = function (instance) {
        this.wakeOwners();
        if (instance.runtimeInstance != null) {
            this._viewModelInstanceValue.addInstance(instance.runtimeInstance);
            instance.addParent(this._parentViewModel);
        }
    };
    ViewModelInstanceList.prototype.addInstanceAt = function (instance, index) {
        this.wakeOwners();
        if (instance.runtimeInstance != null) {
            if (this._viewModelInstanceValue.addInstanceAt(instance.runtimeInstance, index)) {
                instance.addParent(this._parentViewModel);
                return true;
            }
        }
        return false;
    };
    ViewModelInstanceList.prototype.removeInstance = function (instance) {
        this.wakeOwners();
        if (instance.runtimeInstance != null) {
            this._viewModelInstanceValue.removeInstance(instance.runtimeInstance);
            instance.removeParent(this._parentViewModel);
        }
    };
    ViewModelInstanceList.prototype.removeInstanceAt = function (index) {
        this.wakeOwners();
        this._viewModelInstanceValue.removeInstanceAt(index);
    };
    ViewModelInstanceList.prototype.instanceAt = function (index) {
        var runtimeInstance = this._viewModelInstanceValue.instanceAt(index);
        if (runtimeInstance != null) {
            var viewModelInstance = new ViewModelInstance(runtimeInstance, this._parentViewModel);
            (0,_utils__WEBPACK_IMPORTED_MODULE_3__.createFinalization)(viewModelInstance, runtimeInstance);
            return viewModelInstance;
        }
        return null;
    };
    ViewModelInstanceList.prototype.swap = function (a, b) {
        this.wakeOwners();
        this._viewModelInstanceValue.swap(a, b);
    };
    ViewModelInstanceList.prototype.internalHandleCallback = function (callback) {
        callback();
    };
    return ViewModelInstanceList;
}(ViewModelInstanceValue));

var ViewModelInstanceColor = /** @class */ (function (_super) {
    __extends(ViewModelInstanceColor, _super);
    function ViewModelInstanceColor(instance, parent) {
        return _super.call(this, instance, parent) || this;
    }
    Object.defineProperty(ViewModelInstanceColor.prototype, "value", {
        get: function () {
            return this._viewModelInstanceValue.value;
        },
        set: function (val) {
            this.wakeOwners();
            this._viewModelInstanceValue.value = val;
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstanceColor.prototype.rgb = function (r, g, b) {
        this.wakeOwners();
        this._viewModelInstanceValue.rgb(r, g, b);
    };
    ViewModelInstanceColor.prototype.rgba = function (r, g, b, a) {
        this.wakeOwners();
        this._viewModelInstanceValue.argb(a, r, g, b);
    };
    ViewModelInstanceColor.prototype.argb = function (a, r, g, b) {
        this.wakeOwners();
        this._viewModelInstanceValue.argb(a, r, g, b);
    };
    // Value 0 to 255
    ViewModelInstanceColor.prototype.alpha = function (a) {
        this.wakeOwners();
        this._viewModelInstanceValue.alpha(a);
    };
    // Value 0 to 1
    ViewModelInstanceColor.prototype.opacity = function (o) {
        this.wakeOwners();
        this._viewModelInstanceValue.alpha(Math.round(Math.max(0, Math.min(1, o)) * 255));
    };
    ViewModelInstanceColor.prototype.internalHandleCallback = function (callback) {
        callback(this.value);
    };
    return ViewModelInstanceColor;
}(ViewModelInstanceValue));

var ViewModelInstanceAssetImage = /** @class */ (function (_super) {
    __extends(ViewModelInstanceAssetImage, _super);
    function ViewModelInstanceAssetImage(instance, root) {
        return _super.call(this, instance, root) || this;
    }
    Object.defineProperty(ViewModelInstanceAssetImage.prototype, "value", {
        set: function (image) {
            var _a;
            this.wakeOwners();
            this._viewModelInstanceValue.value((_a = image === null || image === void 0 ? void 0 : image.nativeImage) !== null && _a !== void 0 ? _a : null);
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstanceAssetImage.prototype.internalHandleCallback = function (callback) {
        callback();
    };
    return ViewModelInstanceAssetImage;
}(ViewModelInstanceValue));

var ViewModelInstanceAssetFont = /** @class */ (function (_super) {
    __extends(ViewModelInstanceAssetFont, _super);
    function ViewModelInstanceAssetFont(instance, root) {
        return _super.call(this, instance, root) || this;
    }
    Object.defineProperty(ViewModelInstanceAssetFont.prototype, "value", {
        set: function (font) {
            var _a;
            this.wakeOwners();
            this._viewModelInstanceValue.value((_a = font === null || font === void 0 ? void 0 : font.nativeFont) !== null && _a !== void 0 ? _a : null);
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstanceAssetFont.prototype.internalHandleCallback = function (callback) {
        callback();
    };
    return ViewModelInstanceAssetFont;
}(ViewModelInstanceValue));

var ViewModelInstanceArtboard = /** @class */ (function (_super) {
    __extends(ViewModelInstanceArtboard, _super);
    function ViewModelInstanceArtboard(instance, root) {
        return _super.call(this, instance, root) || this;
    }
    Object.defineProperty(ViewModelInstanceArtboard.prototype, "value", {
        set: function (artboard) {
            var _a, _b;
            this.wakeOwners();
            var bindableArtboard;
            if (artboard.isBindableArtboard) {
                bindableArtboard = artboard;
            }
            else {
                bindableArtboard = artboard.file.internalBindableArtboardFromArtboard(artboard.nativeArtboard);
            }
            this._viewModelInstanceValue.value((_a = bindableArtboard === null || bindableArtboard === void 0 ? void 0 : bindableArtboard.nativeArtboard) !== null && _a !== void 0 ? _a : null);
            if (bindableArtboard === null || bindableArtboard === void 0 ? void 0 : bindableArtboard.nativeViewModel) {
                this._viewModelInstanceValue.viewModelInstance((_b = bindableArtboard === null || bindableArtboard === void 0 ? void 0 : bindableArtboard.nativeViewModel) !== null && _b !== void 0 ? _b : null);
            }
        },
        enumerable: false,
        configurable: true
    });
    ViewModelInstanceArtboard.prototype.internalHandleCallback = function (callback) {
        callback();
    };
    return ViewModelInstanceArtboard;
}(ViewModelInstanceValue));

// Loads Rive data from a URI via fetch.
var loadRiveFile = function (src) { return __awaiter(void 0, void 0, void 0, function () {
    var req, res, buffer;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                req = new Request(src);
                return [4 /*yield*/, fetch(req)];
            case 1:
                res = _a.sent();
                if (!res.ok) {
                    throw new Error("Failed to fetch the Rive file: HTTP ".concat(res.status));
                }
                return [4 /*yield*/, res.arrayBuffer()];
            case 2:
                buffer = _a.sent();
                return [2 /*return*/, buffer];
        }
    });
}); };
// #endregion
// #region utility functions
/*
 * Utility function to ensure an object is a string array
 */
var mapToStringArray = function (obj) {
    if (typeof obj === "string") {
        return [obj];
    }
    else if (obj instanceof Array) {
        return obj;
    }
    // If obj is undefined, return empty array
    return [];
};
// #endregion
// #region testing utilities
// Exports to only be used for tests
var Testing = {
    EventManager: EventManager,
    TaskQueueManager: TaskQueueManager,
};
// #endregion
// #region asset loaders
/**
 * Decodes bytes into an audio asset.
 *
 * Be sure to call `.unref()` on the audio once it is no longer needed. This
 * allows the engine to clean it up when it is not used by any more animations.
 */
var decodeAudio = function (bytes) { return __awaiter(void 0, void 0, void 0, function () {
    var decodedPromise, audio, audioWrapper;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                decodedPromise = new Promise(function (resolve) {
                    return _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.RuntimeLoader.getInstance(function (rive) {
                        rive.decodeAudio(bytes, resolve, null);
                    });
                });
                return [4 /*yield*/, decodedPromise];
            case 1:
                audio = _a.sent();
                audioWrapper = new _utils__WEBPACK_IMPORTED_MODULE_3__.AudioWrapper(audio);
                _utils__WEBPACK_IMPORTED_MODULE_3__.finalizationRegistry.register(audioWrapper, audio);
                return [2 /*return*/, audioWrapper];
        }
    });
}); };
/**
 * Decodes bytes into an image.
 *
 * Resolves with the image straight away, so it can be handed to an asset at
 * once; it draws once the browser has decoded it. Await `image.decoded` to
 * know when that happens: it resolves once the image is decoded, and rejects with
 * an `Error` when the bytes are not an image the browser can decode.
 *
 * Be sure to call `.unref()` on the image once it is no longer needed. This
 * allows the engine to clean it up when it is not used by any more animations.
 */
var decodeImage = function (bytes) { return __awaiter(void 0, void 0, void 0, function () {
    var byteLength, finish, decoded, image, imageWrapper;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                byteLength = bytes.length;
                finish = function () { };
                decoded = new Promise(function (resolve, reject) {
                    finish = function (ok) {
                        return ok
                            ? resolve()
                            : reject(new Error("[Rive] decodeImage could not decode the image (".concat(byteLength, " bytes)")));
                    };
                });
                // Awaiting `decoded` is optional, so a rejection nobody awaits stays quiet.
                decoded.catch(function () { });
                return [4 /*yield*/, new Promise(function (resolve) {
                        return _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.RuntimeLoader.getInstance(function (rive) {
                            rive.decodeImage(bytes, resolve, null, finish);
                        });
                    })];
            case 1:
                image = _a.sent();
                imageWrapper = new _utils__WEBPACK_IMPORTED_MODULE_3__.ImageWrapper(image, decoded);
                _utils__WEBPACK_IMPORTED_MODULE_3__.finalizationRegistry.register(imageWrapper, image);
                return [2 /*return*/, imageWrapper];
        }
    });
}); };
/**
 * Decodes bytes into a font.
 *
 * Be sure to call `.unref()` on the font once it is no longer needed. This
 * allows the engine to clean it up when it is not used by any more animations.
 */
var decodeFont = function (bytes) { return __awaiter(void 0, void 0, void 0, function () {
    var decodedPromise, font, fontWrapper;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                decodedPromise = new Promise(function (resolve) {
                    return _runtimeLoader__WEBPACK_IMPORTED_MODULE_1__.RuntimeLoader.getInstance(function (rive) {
                        rive.decodeFont(bytes, resolve, null);
                    });
                });
                return [4 /*yield*/, decodedPromise];
            case 1:
                font = _a.sent();
                fontWrapper = new _utils__WEBPACK_IMPORTED_MODULE_3__.FontWrapper(font);
                _utils__WEBPACK_IMPORTED_MODULE_3__.finalizationRegistry.register(fontWrapper, font);
                return [2 /*return*/, fontWrapper];
        }
    });
}); };
// #endregion

})();

/******/ 	return __webpack_exports__;
/******/ })()
;
});
//# sourceMappingURL=rive.js.map