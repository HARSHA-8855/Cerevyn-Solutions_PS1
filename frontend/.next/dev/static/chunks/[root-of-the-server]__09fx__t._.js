(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[turbopack]/browser/dev/hmr-client/hmr-client.ts [client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/// <reference path="../../../shared/runtime/runtime-types.d.ts" />
/// <reference path="../../../shared/runtime/dev-globals.d.ts" />
/// <reference path="../../../shared/runtime/dev-protocol.d.ts" />
/// <reference path="../../../shared/runtime/dev-extensions.ts" />
__turbopack_context__.s([
    "connect",
    ()=>connect,
    "setHooks",
    ()=>setHooks,
    "subscribeToUpdate",
    ()=>subscribeToUpdate
]);
function connect({ addMessageListener, sendMessage, onUpdateError = console.error }) {
    addMessageListener((msg)=>{
        switch(msg.type){
            case 'turbopack-connected':
                handleSocketConnected(sendMessage);
                break;
            default:
                try {
                    if (Array.isArray(msg.data)) {
                        for(let i = 0; i < msg.data.length; i++){
                            handleSocketMessage(msg.data[i]);
                        }
                    } else {
                        handleSocketMessage(msg.data);
                    }
                    applyAggregatedUpdates();
                } catch (e) {
                    console.warn('[Fast Refresh] performing full reload\n\n' + "Fast Refresh will perform a full reload when you edit a file that's imported by modules outside of the React rendering tree.\n" + 'You might have a file which exports a React component but also exports a value that is imported by a non-React component file.\n' + 'Consider migrating the non-React component export to a separate file and importing it into both files.\n\n' + 'It is also possible the parent component of the component you edited is a class component, which disables Fast Refresh.\n' + 'Fast Refresh requires at least one parent function component in your React tree.');
                    onUpdateError(e);
                    location.reload();
                }
                break;
        }
    });
    const queued = globalThis.TURBOPACK_CHUNK_UPDATE_LISTENERS;
    if (queued != null && !Array.isArray(queued)) {
        throw new Error('A separate HMR handler was already registered');
    }
    globalThis.TURBOPACK_CHUNK_UPDATE_LISTENERS = {
        push: ([chunkPath, callback])=>{
            subscribeToChunkUpdate(chunkPath, sendMessage, callback);
        }
    };
    if (Array.isArray(queued)) {
        for (const [chunkPath, callback] of queued){
            subscribeToChunkUpdate(chunkPath, sendMessage, callback);
        }
    }
}
const updateCallbackSets = new Map();
function sendJSON(sendMessage, message) {
    sendMessage(JSON.stringify(message));
}
function resourceKey(resource) {
    return JSON.stringify({
        path: resource.path,
        headers: resource.headers || null
    });
}
function subscribeToUpdates(sendMessage, resource) {
    sendJSON(sendMessage, {
        type: 'turbopack-subscribe',
        ...resource
    });
    return ()=>{
        sendJSON(sendMessage, {
            type: 'turbopack-unsubscribe',
            ...resource
        });
    };
}
function handleSocketConnected(sendMessage) {
    for (const key of updateCallbackSets.keys()){
        subscribeToUpdates(sendMessage, JSON.parse(key));
    }
}
// we aggregate all pending updates until the issues are resolved
const chunkListsWithPendingUpdates = new Map();
function aggregateUpdates(msg) {
    const key = resourceKey(msg.resource);
    let aggregated = chunkListsWithPendingUpdates.get(key);
    if (aggregated) {
        aggregated.instruction = mergeChunkListUpdates(aggregated.instruction, msg.instruction);
    } else {
        chunkListsWithPendingUpdates.set(key, msg);
    }
}
function applyAggregatedUpdates() {
    if (chunkListsWithPendingUpdates.size === 0) return;
    hooks.beforeRefresh();
    for (const msg of chunkListsWithPendingUpdates.values()){
        triggerUpdate(msg);
    }
    chunkListsWithPendingUpdates.clear();
    finalizeUpdate();
}
function mergeChunkListUpdates(updateA, updateB) {
    let chunks;
    if (updateA.chunks != null) {
        if (updateB.chunks == null) {
            chunks = updateA.chunks;
        } else {
            chunks = mergeChunkListChunks(updateA.chunks, updateB.chunks);
        }
    } else if (updateB.chunks != null) {
        chunks = updateB.chunks;
    }
    let merged;
    if (updateA.merged != null) {
        if (updateB.merged == null) {
            merged = updateA.merged;
        } else {
            // Since `merged` is an array of updates, we need to merge them all into
            // one, consistent update.
            // Since there can only be `EcmascriptMergeUpdates` in the array, there is
            // no need to key on the `type` field.
            let update = updateA.merged[0];
            for(let i = 1; i < updateA.merged.length; i++){
                update = mergeChunkListEcmascriptMergedUpdates(update, updateA.merged[i]);
            }
            for(let i = 0; i < updateB.merged.length; i++){
                update = mergeChunkListEcmascriptMergedUpdates(update, updateB.merged[i]);
            }
            merged = [
                update
            ];
        }
    } else if (updateB.merged != null) {
        merged = updateB.merged;
    }
    return {
        type: 'ChunkListUpdate',
        chunks,
        merged
    };
}
function mergeChunkListChunks(chunksA, chunksB) {
    const chunks = {};
    for (const [chunkPath, chunkUpdateA] of Object.entries(chunksA)){
        const chunkUpdateB = chunksB[chunkPath];
        if (chunkUpdateB != null) {
            const mergedUpdate = mergeChunkUpdates(chunkUpdateA, chunkUpdateB);
            if (mergedUpdate != null) {
                chunks[chunkPath] = mergedUpdate;
            }
        } else {
            chunks[chunkPath] = chunkUpdateA;
        }
    }
    for (const [chunkPath, chunkUpdateB] of Object.entries(chunksB)){
        if (chunks[chunkPath] == null) {
            chunks[chunkPath] = chunkUpdateB;
        }
    }
    return chunks;
}
function mergeChunkUpdates(updateA, updateB) {
    if (updateA.type === 'added' && updateB.type === 'deleted' || updateA.type === 'deleted' && updateB.type === 'added') {
        return undefined;
    }
    if (updateA.type === 'partial') {
        invariant(updateA.instruction, 'Partial updates are unsupported');
    }
    if (updateB.type === 'partial') {
        invariant(updateB.instruction, 'Partial updates are unsupported');
    }
    return undefined;
}
function mergeChunkListEcmascriptMergedUpdates(mergedA, mergedB) {
    const entries = mergeEcmascriptChunkEntries(mergedA.entries, mergedB.entries);
    const chunks = mergeEcmascriptChunksUpdates(mergedA.chunks, mergedB.chunks);
    return {
        type: 'EcmascriptMergedUpdate',
        entries,
        chunks
    };
}
function mergeEcmascriptChunkEntries(entriesA, entriesB) {
    return {
        ...entriesA,
        ...entriesB
    };
}
function mergeEcmascriptChunksUpdates(chunksA, chunksB) {
    if (chunksA == null) {
        return chunksB;
    }
    if (chunksB == null) {
        return chunksA;
    }
    const chunks = {};
    for (const [chunkPath, chunkUpdateA] of Object.entries(chunksA)){
        const chunkUpdateB = chunksB[chunkPath];
        if (chunkUpdateB != null) {
            const mergedUpdate = mergeEcmascriptChunkUpdates(chunkUpdateA, chunkUpdateB);
            if (mergedUpdate != null) {
                chunks[chunkPath] = mergedUpdate;
            }
        } else {
            chunks[chunkPath] = chunkUpdateA;
        }
    }
    for (const [chunkPath, chunkUpdateB] of Object.entries(chunksB)){
        if (chunks[chunkPath] == null) {
            chunks[chunkPath] = chunkUpdateB;
        }
    }
    if (Object.keys(chunks).length === 0) {
        return undefined;
    }
    return chunks;
}
function mergeEcmascriptChunkUpdates(updateA, updateB) {
    if (updateA.type === 'added' && updateB.type === 'deleted') {
        // These two completely cancel each other out.
        return undefined;
    }
    if (updateA.type === 'deleted' && updateB.type === 'added') {
        const added = [];
        const deleted = [];
        const deletedModules = new Set(updateA.modules ?? []);
        const addedModules = new Set(updateB.modules ?? []);
        for (const moduleId of addedModules){
            if (!deletedModules.has(moduleId)) {
                added.push(moduleId);
            }
        }
        for (const moduleId of deletedModules){
            if (!addedModules.has(moduleId)) {
                deleted.push(moduleId);
            }
        }
        if (added.length === 0 && deleted.length === 0) {
            return undefined;
        }
        return {
            type: 'partial',
            added,
            deleted
        };
    }
    if (updateA.type === 'partial' && updateB.type === 'partial') {
        const added = new Set([
            ...updateA.added ?? [],
            ...updateB.added ?? []
        ]);
        const deleted = new Set([
            ...updateA.deleted ?? [],
            ...updateB.deleted ?? []
        ]);
        if (updateB.added != null) {
            for (const moduleId of updateB.added){
                deleted.delete(moduleId);
            }
        }
        if (updateB.deleted != null) {
            for (const moduleId of updateB.deleted){
                added.delete(moduleId);
            }
        }
        return {
            type: 'partial',
            added: [
                ...added
            ],
            deleted: [
                ...deleted
            ]
        };
    }
    if (updateA.type === 'added' && updateB.type === 'partial') {
        const modules = new Set([
            ...updateA.modules ?? [],
            ...updateB.added ?? []
        ]);
        for (const moduleId of updateB.deleted ?? []){
            modules.delete(moduleId);
        }
        return {
            type: 'added',
            modules: [
                ...modules
            ]
        };
    }
    if (updateA.type === 'partial' && updateB.type === 'deleted') {
        // We could eagerly return `updateB` here, but this would potentially be
        // incorrect if `updateA` has added modules.
        const modules = new Set(updateB.modules ?? []);
        if (updateA.added != null) {
            for (const moduleId of updateA.added){
                modules.delete(moduleId);
            }
        }
        return {
            type: 'deleted',
            modules: [
                ...modules
            ]
        };
    }
    // Any other update combination is invalid.
    return undefined;
}
function invariant(_, message) {
    throw new Error(`Invariant: ${message}`);
}
const CRITICAL = [
    'bug',
    'error',
    'fatal'
];
function compareByList(list, a, b) {
    const aI = list.indexOf(a) + 1 || list.length;
    const bI = list.indexOf(b) + 1 || list.length;
    return aI - bI;
}
const chunksWithIssues = new Map();
function emitIssues() {
    const issues = [];
    const deduplicationSet = new Set();
    for (const [_, chunkIssues] of chunksWithIssues){
        for (const chunkIssue of chunkIssues){
            if (deduplicationSet.has(chunkIssue.formatted)) continue;
            issues.push(chunkIssue);
            deduplicationSet.add(chunkIssue.formatted);
        }
    }
    sortIssues(issues);
    hooks.issues(issues);
}
function handleIssues(msg) {
    const key = resourceKey(msg.resource);
    let hasCriticalIssues = false;
    for (const issue of msg.issues){
        if (CRITICAL.includes(issue.severity)) {
            hasCriticalIssues = true;
        }
    }
    if (msg.issues.length > 0) {
        chunksWithIssues.set(key, msg.issues);
    } else if (chunksWithIssues.has(key)) {
        chunksWithIssues.delete(key);
    }
    emitIssues();
    return hasCriticalIssues;
}
const SEVERITY_ORDER = [
    'bug',
    'fatal',
    'error',
    'warning',
    'info',
    'log'
];
const CATEGORY_ORDER = [
    'parse',
    'resolve',
    'code generation',
    'rendering',
    'typescript',
    'other'
];
function sortIssues(issues) {
    issues.sort((a, b)=>{
        const first = compareByList(SEVERITY_ORDER, a.severity, b.severity);
        if (first !== 0) return first;
        return compareByList(CATEGORY_ORDER, a.category, b.category);
    });
}
const hooks = {
    beforeRefresh: ()=>{},
    refresh: ()=>{},
    buildOk: ()=>{},
    issues: (_issues)=>{}
};
function setHooks(newHooks) {
    Object.assign(hooks, newHooks);
}
function handleSocketMessage(msg) {
    sortIssues(msg.issues);
    handleIssues(msg);
    switch(msg.type){
        case 'issues':
            break;
        case 'partial':
            // aggregate updates
            aggregateUpdates(msg);
            break;
        default:
            // run single update
            const runHooks = chunkListsWithPendingUpdates.size === 0;
            if (runHooks) hooks.beforeRefresh();
            triggerUpdate(msg);
            if (runHooks) finalizeUpdate();
            break;
    }
}
function finalizeUpdate() {
    hooks.refresh();
    hooks.buildOk();
    // This is used by the Next.js integration test suite to notify it when HMR
    // updates have been completed.
    // TODO: Only run this in test environments (gate by `process.env.__NEXT_TEST_MODE`)
    if (globalThis.__NEXT_HMR_CB) {
        globalThis.__NEXT_HMR_CB();
        globalThis.__NEXT_HMR_CB = null;
    }
}
function subscribeToChunkUpdate(chunkListPath, sendMessage, callback) {
    return subscribeToUpdate({
        path: chunkListPath
    }, sendMessage, callback);
}
function subscribeToUpdate(resource, sendMessage, callback) {
    const key = resourceKey(resource);
    let callbackSet;
    const existingCallbackSet = updateCallbackSets.get(key);
    if (!existingCallbackSet) {
        callbackSet = {
            callbacks: new Set([
                callback
            ]),
            unsubscribe: subscribeToUpdates(sendMessage, resource)
        };
        updateCallbackSets.set(key, callbackSet);
    } else {
        existingCallbackSet.callbacks.add(callback);
        callbackSet = existingCallbackSet;
    }
    return ()=>{
        callbackSet.callbacks.delete(callback);
        if (callbackSet.callbacks.size === 0) {
            callbackSet.unsubscribe();
            updateCallbackSets.delete(key);
        }
    };
}
function triggerUpdate(msg) {
    const key = resourceKey(msg.resource);
    const callbackSet = updateCallbackSets.get(key);
    if (!callbackSet) {
        return;
    }
    for (const callback of callbackSet.callbacks){
        callback(msg);
    }
    if (msg.type === 'notFound') {
        // This indicates that the resource which we subscribed to either does not exist or
        // has been deleted. In either case, we should clear all update callbacks, so if a
        // new subscription is created for the same resource, it will send a new "subscribe"
        // message to the server.
        // No need to send an "unsubscribe" message to the server, it will have already
        // dropped the update stream before sending the "notFound" message.
        updateCallbackSets.delete(key);
    }
}
}),
"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/lib/api.js [client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "API_BASE",
    ()=>API_BASE,
    "api",
    ()=>api,
    "clearAuthToken",
    ()=>clearAuthToken,
    "getAuthToken",
    ()=>getAuthToken,
    "login",
    ()=>login,
    "logout",
    ()=>logout,
    "refreshSession",
    ()=>refreshSession,
    "setAuthToken",
    ()=>setAuthToken
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/next/dist/build/polyfills/process.js [client] (ecmascript)");
const API_BASE = __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_API_BASE || "http://localhost:4000/api/v1";
const TOKEN_KEY = "workflow_ops_token";
const REFRESH_TOKEN_KEY = "workflow_ops_refresh_token";
function getAuthToken() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return window.localStorage.getItem(TOKEN_KEY) || "";
}
function setAuthToken(token) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    window.localStorage.setItem(TOKEN_KEY, token);
}
function clearAuthToken() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}
function getRefreshToken() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return window.localStorage.getItem(REFRESH_TOKEN_KEY) || "";
}
function setRefreshToken(token) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    window.localStorage.setItem(REFRESH_TOKEN_KEY, token);
}
async function rawRequest(path, options = {}) {
    const token = getAuthToken();
    const baseHeaders = {
        "Content-Type": "application/json"
    };
    if (token) baseHeaders.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, {
        headers: {
            ...baseHeaders,
            ...options.headers || {}
        },
        ...options
    });
    const text = await res.text();
    const payload = text ? safeParseJson(text) : {};
    return {
        ok: res.ok,
        status: res.status,
        payload
    };
}
async function api(path, options = {}) {
    const first = await rawRequest(path, options);
    if (first.ok) return first.payload;
    // Attempt silent refresh once on auth failures.
    if (first.status === 401 && !path.startsWith("/auth/")) {
        const refreshed = await refreshSession();
        if (refreshed) {
            const second = await rawRequest(path, options);
            if (second.ok) return second.payload;
            throw new Error(second.payload?.message || `Request failed (${second.status})`);
        }
    }
    throw new Error(first.payload?.message || `Request failed (${first.status})`);
}
function safeParseJson(text) {
    try {
        return JSON.parse(text);
    } catch  {
        return {
            raw: text
        };
    }
}
;
async function login(email, password) {
    const payload = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({
            email,
            password
        })
    });
    if (payload?.accessToken) setAuthToken(payload.accessToken);
    if (payload?.refreshToken) setRefreshToken(payload.refreshToken);
    return payload;
}
async function refreshSession() {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return false;
    const response = await rawRequest("/auth/refresh", {
        method: "POST",
        body: JSON.stringify({
            refreshToken
        })
    });
    if (!response.ok) {
        clearAuthToken();
        return false;
    }
    if (response.payload?.accessToken) setAuthToken(response.payload.accessToken);
    if (response.payload?.refreshToken) setRefreshToken(response.payload.refreshToken);
    return true;
}
async function logout() {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
        await rawRequest("/auth/logout", {
            method: "POST",
            body: JSON.stringify({
                refreshToken
            })
        });
    }
    clearAuthToken();
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/MetricCards.js [client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MetricCards",
    ()=>MetricCards
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/react/jsx-dev-runtime.js [client] (ecmascript)");
;
function MetricCards({ leads = [], workflows = [], executions = [] }) {
    const successCount = executions.filter((x)=>x.status === "completed").length;
    const failedCount = executions.filter((x)=>x.status === "failed").length;
    const successRate = executions.length > 0 ? Math.round(successCount / executions.length * 100) : 0;
    const cards = [
        {
            label: "Total Leads",
            value: leads.length
        },
        {
            label: "Active Workflows",
            value: workflows.filter((w)=>w.isActive).length
        },
        {
            label: "Executions",
            value: executions.length
        },
        {
            label: "Success Rate",
            value: `${successRate}%`,
            sub: `${failedCount} failed`
        }
    ];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "metric-grid",
        children: cards.map((card)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                className: "metric-card",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "metric-label",
                        children: card.label
                    }, void 0, false, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/MetricCards.js",
                        lineNumber: 17,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "metric-value",
                        children: card.value
                    }, void 0, false, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/MetricCards.js",
                        lineNumber: 18,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "metric-sub",
                        children: card.sub || " "
                    }, void 0, false, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/MetricCards.js",
                        lineNumber: 19,
                        columnNumber: 11
                    }, this)
                ]
            }, card.label, true, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/MetricCards.js",
                lineNumber: 16,
                columnNumber: 9
            }, this))
    }, void 0, false, {
        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/MetricCards.js",
        lineNumber: 14,
        columnNumber: 5
    }, this);
}
_c = MetricCards;
var _c;
__turbopack_context__.k.register(_c, "MetricCards");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js [client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LeadsTable",
    ()=>LeadsTable
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/react/jsx-dev-runtime.js [client] (ecmascript)");
;
function LeadsTable({ leads = [] }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    children: "Leads"
                }, void 0, false, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                    lineNumber: 5,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                lineNumber: 4,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "table-wrap",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Name"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                        lineNumber: 11,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Phone"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                        lineNumber: 12,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Status"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                        lineNumber: 13,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Interest"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                        lineNumber: 14,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Updated"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                        lineNumber: 15,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                lineNumber: 10,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                            lineNumber: 9,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            children: leads.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                    colSpan: 5,
                                    className: "empty-row",
                                    children: "No leads available"
                                }, void 0, false, {
                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                    lineNumber: 21,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                lineNumber: 20,
                                columnNumber: 15
                            }, this) : leads.map((lead)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: lead.name
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                            lineNumber: 28,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: lead.phone
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                            lineNumber: 29,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `badge ${lead.status?.toLowerCase() || "neutral"}`,
                                                children: lead.status
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                                lineNumber: 31,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                            lineNumber: 30,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: lead.interestLevel
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                            lineNumber: 33,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: new Date(lead.updatedAt).toLocaleString()
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                            lineNumber: 34,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, lead.id, true, {
                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                                    lineNumber: 27,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                            lineNumber: 18,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                    lineNumber: 8,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
                lineNumber: 7,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js",
        lineNumber: 3,
        columnNumber: 5
    }, this);
}
_c = LeadsTable;
var _c;
__turbopack_context__.k.register(_c, "LeadsTable");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js [client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "WorkflowsTable",
    ()=>WorkflowsTable
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/react/jsx-dev-runtime.js [client] (ecmascript)");
;
function WorkflowsTable({ workflows = [], onPublish, onCreateVersion }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    children: "Workflows"
                }, void 0, false, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                    lineNumber: 5,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                lineNumber: 4,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "table-wrap",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Name"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                        lineNumber: 11,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Trigger"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                        lineNumber: 12,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Version"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                        lineNumber: 13,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Status"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                        lineNumber: 14,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Governance"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                        lineNumber: 15,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Updated"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                        lineNumber: 16,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                lineNumber: 10,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                            lineNumber: 9,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            children: workflows.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                    colSpan: 6,
                                    className: "empty-row",
                                    children: "No workflows configured"
                                }, void 0, false, {
                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                    lineNumber: 22,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                lineNumber: 21,
                                columnNumber: 15
                            }, this) : workflows.map((workflow)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: workflow.name
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                            lineNumber: 29,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: workflow.triggerEvent
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                            lineNumber: 30,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: [
                                                "v",
                                                workflow.version
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                            lineNumber: 31,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `badge ${workflow.isActive ? "active" : "inactive"}`,
                                                children: workflow.isActive ? "Active" : "Inactive"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                                lineNumber: 33,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                            lineNumber: 32,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "actions-inline",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        className: "link-btn",
                                                        onClick: ()=>onPublish && onPublish(workflow.id),
                                                        disabled: workflow.isActive,
                                                        children: "Publish"
                                                    }, void 0, false, {
                                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                                        lineNumber: 39,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        className: "link-btn",
                                                        onClick: ()=>onCreateVersion && onCreateVersion(workflow.id),
                                                        children: "New Version"
                                                    }, void 0, false, {
                                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                                        lineNumber: 47,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                                lineNumber: 38,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                            lineNumber: 37,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: new Date(workflow.updatedAt).toLocaleString()
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                            lineNumber: 56,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, workflow.id, true, {
                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                                    lineNumber: 28,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                            lineNumber: 19,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                    lineNumber: 8,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
                lineNumber: 7,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js",
        lineNumber: 3,
        columnNumber: 5
    }, this);
}
_c = WorkflowsTable;
var _c;
__turbopack_context__.k.register(_c, "WorkflowsTable");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js [client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ExecutionLogsPanel",
    ()=>ExecutionLogsPanel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/react/jsx-dev-runtime.js [client] (ecmascript)");
;
function statusClassName(status) {
    if (status === "completed" || status === "success") return "success";
    if (status === "failed") return "failed";
    if (status === "retrying") return "retrying";
    if (status === "running") return "running";
    return "neutral";
}
function ExecutionLogsPanel({ executions = [] }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    children: "Execution Logs"
                }, void 0, false, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                    lineNumber: 13,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                lineNumber: 12,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "timeline",
                children: executions.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "empty-row",
                    children: "No execution logs yet"
                }, void 0, false, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                    lineNumber: 18,
                    columnNumber: 11
                }, this) : executions.map((execution)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("details", {
                        className: "execution-item",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("summary", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "summary-title",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `badge ${statusClassName(execution.status)}`,
                                                children: execution.status
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                lineNumber: 24,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                children: execution.workflow?.name || execution.workflowId
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                lineNumber: 25,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                        lineNumber: 23,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "summary-meta",
                                        children: [
                                            new Date(execution.startedAt).toLocaleString(),
                                            " · ",
                                            execution.actions?.length || 0,
                                            " actions"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                        lineNumber: 27,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                lineNumber: 22,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "execution-body",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                children: "Lead:"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                lineNumber: 33,
                                                columnNumber: 19
                                            }, this),
                                            " ",
                                            execution.lead?.name || execution.leadId
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                        lineNumber: 32,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                children: "Decision:"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                lineNumber: 36,
                                                columnNumber: 19
                                            }, this),
                                            " score ",
                                            execution.decisionScore ?? "-",
                                            " / segment",
                                            " ",
                                            execution.decisionSegment ?? "-"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                        lineNumber: 35,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "subtable-wrap",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                children: "Step"
                                                            }, void 0, false, {
                                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                lineNumber: 43,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                children: "Type"
                                                            }, void 0, false, {
                                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                lineNumber: 44,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                children: "Status"
                                                            }, void 0, false, {
                                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                lineNumber: 45,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                children: "Attempt"
                                                            }, void 0, false, {
                                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                lineNumber: 46,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                children: "Provider Ref"
                                                            }, void 0, false, {
                                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                lineNumber: 47,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                        lineNumber: 42,
                                                        columnNumber: 23
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                    lineNumber: 41,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                                    children: (execution.actions || []).map((action)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: action.stepId
                                                                }, void 0, false, {
                                                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                    lineNumber: 53,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: action.actionType
                                                                }, void 0, false, {
                                                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                    lineNumber: 54,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: `badge ${statusClassName(action.status)}`,
                                                                        children: action.status
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                        lineNumber: 56,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                    lineNumber: 55,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: [
                                                                        action.attempt,
                                                                        "/",
                                                                        action.maxAttempts
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                    lineNumber: 58,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: action.providerRef || "-"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                                    lineNumber: 61,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, action.id, true, {
                                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                            lineNumber: 52,
                                                            columnNumber: 25
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                                    lineNumber: 50,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                            lineNumber: 40,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                        lineNumber: 39,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                                lineNumber: 31,
                                columnNumber: 15
                            }, this)
                        ]
                    }, execution.id, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                        lineNumber: 21,
                        columnNumber: 13
                    }, this))
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
                lineNumber: 16,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js",
        lineNumber: 11,
        columnNumber: 5
    }, this);
}
_c = ExecutionLogsPanel;
var _c;
__turbopack_context__.k.register(_c, "ExecutionLogsPanel");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js [client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "WorkflowEventsPanel",
    ()=>WorkflowEventsPanel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/react/jsx-dev-runtime.js [client] (ecmascript)");
;
function WorkflowEventsPanel({ events = [], onRequeue }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    children: "Workflow Events (Queue / Dead-letter)"
                }, void 0, false, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                    lineNumber: 5,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                lineNumber: 4,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "table-wrap",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Event"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                        lineNumber: 11,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Lead"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                        lineNumber: 12,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Status"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                        lineNumber: 13,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Attempts"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                        lineNumber: 14,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Created"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                        lineNumber: 15,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Action"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                        lineNumber: 16,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                lineNumber: 10,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                            lineNumber: 9,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            children: events.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                    className: "empty-row",
                                    colSpan: 6,
                                    children: "No workflow events"
                                }, void 0, false, {
                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                    lineNumber: 22,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                lineNumber: 21,
                                columnNumber: 15
                            }, this) : events.map((event)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: event.eventType
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                            lineNumber: 29,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: event.lead?.name || event.leadId
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                            lineNumber: 30,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `badge ${event.status}`,
                                                children: event.status
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                                lineNumber: 32,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                            lineNumber: 31,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: [
                                                event.attempts,
                                                "/",
                                                event.maxAttempts
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                            lineNumber: 34,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: new Date(event.createdAt).toLocaleString()
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                            lineNumber: 37,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: event.status === "dead_letter" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: "link-btn",
                                                onClick: ()=>onRequeue?.(event.id),
                                                children: "Requeue"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                                lineNumber: 40,
                                                columnNumber: 23
                                            }, this) : "-"
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                            lineNumber: 38,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, event.id, true, {
                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                                    lineNumber: 28,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                            lineNumber: 19,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                    lineNumber: 8,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
                lineNumber: 7,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js",
        lineNumber: 3,
        columnNumber: 5
    }, this);
}
_c = WorkflowEventsPanel;
var _c;
__turbopack_context__.k.register(_c, "WorkflowEventsPanel");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js [client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ExecutionChart",
    ()=>ExecutionChart
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/react/jsx-dev-runtime.js [client] (ecmascript)");
;
function ExecutionChart({ executions = [] }) {
    const counts = executions.reduce((acc, item)=>{
        acc[item.status] = (acc[item.status] || 0) + 1;
        return acc;
    }, {
        completed: 0,
        failed: 0,
        running: 0,
        retrying: 0
    });
    const maxValue = Math.max(1, ...Object.values(counts));
    const bars = [
        {
            label: "Completed",
            value: counts.completed || 0,
            tone: "success"
        },
        {
            label: "Failed",
            value: counts.failed || 0,
            tone: "failed"
        },
        {
            label: "Running",
            value: counts.running || 0,
            tone: "running"
        },
        {
            label: "Retrying",
            value: counts.retrying || 0,
            tone: "retrying"
        }
    ];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    children: "Execution Status Distribution"
                }, void 0, false, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js",
                    lineNumber: 21,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js",
                lineNumber: 20,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "chart-wrap",
                children: bars.map((bar)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "chart-row",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "chart-label",
                                children: bar.label
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js",
                                lineNumber: 26,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "chart-track",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: `chart-bar ${bar.tone}`,
                                    style: {
                                        width: `${bar.value / maxValue * 100}%`
                                    }
                                }, void 0, false, {
                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js",
                                    lineNumber: 28,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js",
                                lineNumber: 27,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "chart-value",
                                children: bar.value
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js",
                                lineNumber: 33,
                                columnNumber: 13
                            }, this)
                        ]
                    }, bar.label, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js",
                        lineNumber: 25,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js",
                lineNumber: 23,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js",
        lineNumber: 19,
        columnNumber: 5
    }, this);
}
_c = ExecutionChart;
var _c;
__turbopack_context__.k.register(_c, "ExecutionChart");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js [client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "RoleManagementPanel",
    ()=>RoleManagementPanel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/react/jsx-dev-runtime.js [client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/react/index.js [client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
;
function RoleManagementPanel({ users = [], currentUserRole, onUpdateRole }) {
    _s();
    const [busyEmail, setBusyEmail] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("");
    async function handleChange(email, role) {
        try {
            setBusyEmail(email);
            await onUpdateRole?.(email, role);
        } finally{
            setBusyEmail("");
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    children: "Role Management"
                }, void 0, false, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                    lineNumber: 18,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                lineNumber: 17,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "table-wrap",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Email"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                        lineNumber: 24,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Current Role"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                        lineNumber: 25,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Change Role"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                        lineNumber: 26,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                lineNumber: 23,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                            lineNumber: 22,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            children: users.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                    colSpan: 3,
                                    className: "empty-row",
                                    children: "No users available"
                                }, void 0, false, {
                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                    lineNumber: 32,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                lineNumber: 31,
                                columnNumber: 15
                            }, this) : users.map((user)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: user.email
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                            lineNumber: 39,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `badge ${user.role}`,
                                                children: user.role
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                                lineNumber: 41,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                            lineNumber: 40,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: currentUserRole === "admin" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                defaultValue: user.role,
                                                disabled: busyEmail === user.email,
                                                onChange: (e)=>handleChange(user.email, e.target.value),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: "admin",
                                                        children: "admin"
                                                    }, void 0, false, {
                                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                                        lineNumber: 50,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: "operator",
                                                        children: "operator"
                                                    }, void 0, false, {
                                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                                        lineNumber: 51,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: "viewer",
                                                        children: "viewer"
                                                    }, void 0, false, {
                                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                                        lineNumber: 52,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                                lineNumber: 45,
                                                columnNumber: 23
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "muted-text",
                                                children: "Admin only"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                                lineNumber: 55,
                                                columnNumber: 23
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                            lineNumber: 43,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, user.email, true, {
                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                                    lineNumber: 38,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                            lineNumber: 29,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                    lineNumber: 21,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
                lineNumber: 20,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js",
        lineNumber: 16,
        columnNumber: 5
    }, this);
}
_s(RoleManagementPanel, "XaByzxH5uiY7sCNOWSQi6fym43U=");
_c = RoleManagementPanel;
var _c;
__turbopack_context__.k.register(_c, "RoleManagementPanel");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js [client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Home
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/react/jsx-dev-runtime.js [client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/node_modules/react/index.js [client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/lib/api.js [client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$MetricCards$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/MetricCards.js [client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$LeadsTable$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/LeadsTable.js [client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$WorkflowsTable$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowsTable.js [client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$ExecutionLogsPanel$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionLogsPanel.js [client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$WorkflowEventsPanel$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/WorkflowEventsPanel.js [client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$ExecutionChart$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/ExecutionChart.js [client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$RoleManagementPanel$2e$js__$5b$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/components/dashboard/RoleManagementPanel.js [client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
;
;
;
;
;
;
;
;
;
function Home() {
    _s();
    const [leads, setLeads] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [workflows, setWorkflows] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [executions, setExecutions] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [events, setEvents] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [users, setUsers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [token, setToken] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [currentUser, setCurrentUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [authEmail, setAuthEmail] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("admin@example.com");
    const [authPassword, setAuthPassword] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("ChangeMe123!");
    const [leadSearch, setLeadSearch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [leadStatus, setLeadStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [leadPage, setLeadPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])(1);
    const [workflowSearch, setWorkflowSearch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [workflowActive, setWorkflowActive] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [workflowPage, setWorkflowPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])(1);
    const [executionStatus, setExecutionStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [executionSegment, setExecutionSegment] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [executionPage, setExecutionPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useState"])(1);
    async function loadDashboardData() {
        setLoading(true);
        setError("");
        try {
            const leadQuery = new URLSearchParams({
                page: String(leadPage),
                pageSize: "20"
            });
            if (leadSearch.trim()) leadQuery.set("search", leadSearch.trim());
            if (leadStatus) leadQuery.set("status", leadStatus);
            const workflowQuery = new URLSearchParams({
                page: String(workflowPage),
                pageSize: "20"
            });
            if (workflowSearch.trim()) workflowQuery.set("search", workflowSearch.trim());
            if (workflowActive) workflowQuery.set("active", workflowActive);
            const executionQuery = new URLSearchParams({
                page: String(executionPage),
                limit: "30"
            });
            if (executionStatus) executionQuery.set("status", executionStatus);
            if (executionSegment) executionQuery.set("segment", executionSegment);
            const mePromise = (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["api"])("/auth/me", {
                method: "GET"
            });
            const [leadData, workflowData, executionData, eventData, meData] = await Promise.all([
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["api"])(`/leads?${leadQuery.toString()}`, {
                    method: "GET"
                }),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["api"])(`/workflows?${workflowQuery.toString()}`, {
                    method: "GET"
                }),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["api"])(`/workflows/executions?${executionQuery.toString()}`, {
                    method: "GET"
                }),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["api"])("/workflows/events?limit=50", {
                    method: "GET"
                }),
                mePromise
            ]);
            setLeads(leadData.leads || []);
            setWorkflows(workflowData.workflows || []);
            setExecutions(executionData.executions || []);
            setEvents(eventData.events || []);
            setCurrentUser(meData.user || null);
            if (meData.user?.role === "admin") {
                const userData = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["api"])("/auth/users", {
                    method: "GET"
                });
                setUsers(userData.users || []);
            } else {
                setUsers([]);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load dashboard data");
        } finally{
            setLoading(false);
        }
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Home.useEffect": ()=>{
            setToken((0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["getAuthToken"])());
        }
    }["Home.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$index$2e$js__$5b$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Home.useEffect": ()=>{
            if (!token) return;
            loadDashboardData();
        }
    }["Home.useEffect"], [
        token,
        leadPage,
        workflowPage,
        executionPage
    ]);
    async function handleLogin(e) {
        e.preventDefault();
        try {
            setError("");
            const session = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["login"])(authEmail, authPassword);
            setToken(session.accessToken);
            setCurrentUser(session.user || null);
            await loadDashboardData();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed");
        }
    }
    async function handleLogout() {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["logout"])();
        setToken("");
        setLeads([]);
        setWorkflows([]);
        setExecutions([]);
        setEvents([]);
        setUsers([]);
        setCurrentUser(null);
    }
    async function handlePublish(workflowId) {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["api"])(`/workflows/${workflowId}/publish`, {
            method: "POST"
        });
        await loadDashboardData();
    }
    async function handleCreateVersion(workflowId) {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["api"])(`/workflows/${workflowId}/version`, {
            method: "POST"
        });
        await loadDashboardData();
    }
    async function handleRequeue(eventId) {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["api"])(`/workflows/events/${eventId}/requeue`, {
            method: "POST"
        });
        await loadDashboardData();
    }
    async function handleUpdateRole(email, role) {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["api"])(`/auth/users/${encodeURIComponent(email)}/role`, {
            method: "PATCH",
            body: JSON.stringify({
                role
            })
        });
        await loadDashboardData();
    }
    if (!token) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "page-shell",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "panel auth-panel",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "panel-head",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            children: "Sign in"
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                            lineNumber: 150,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 149,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                        className: "auth-form",
                        onSubmit: handleLogin,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                children: [
                                    "Email",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        value: authEmail,
                                        onChange: (e)=>setAuthEmail(e.target.value)
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 155,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 153,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                children: [
                                    "Password",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "password",
                                        value: authPassword,
                                        onChange: (e)=>setAuthPassword(e.target.value)
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 159,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 157,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "submit",
                                className: "link-btn primary-btn",
                                children: "Login"
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 165,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 152,
                        columnNumber: 11
                    }, this),
                    error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "error-text",
                        children: error
                    }, void 0, false, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 169,
                        columnNumber: 20
                    }, this) : null
                ]
            }, void 0, true, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 148,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
            lineNumber: 147,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "page-shell",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "topbar",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                className: "title",
                                children: "Workflow Ops Dashboard"
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 179,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "subtitle",
                                children: "Operational view for leads, workflows, and execution traces"
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 180,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 178,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "actions-inline",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "badge active",
                                onClick: loadDashboardData,
                                type: "button",
                                children: "Refresh Data"
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 183,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "badge inactive",
                                onClick: handleLogout,
                                type: "button",
                                children: "Logout"
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 186,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 182,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 177,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$MetricCards$2e$js__$5b$client$5d$__$28$ecmascript$29$__["MetricCards"], {
                leads: leads,
                workflows: workflows,
                executions: executions
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 192,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$ExecutionChart$2e$js__$5b$client$5d$__$28$ecmascript$29$__["ExecutionChart"], {
                executions: executions
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 193,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "panel filters-panel",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "panel-head",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            children: "Filters"
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                            lineNumber: 197,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 196,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "filters-grid",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "filter-group",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        children: "Leads"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 201,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        placeholder: "Search name/phone",
                                        value: leadSearch,
                                        onChange: (e)=>setLeadSearch(e.target.value)
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 202,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: leadStatus,
                                        onChange: (e)=>setLeadStatus(e.target.value),
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "",
                                                children: "All statuses"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 208,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "New",
                                                children: "New"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 209,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "Contacted",
                                                children: "Contacted"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 210,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "Qualified",
                                                children: "Qualified"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 211,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 207,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "link-btn",
                                        type: "button",
                                        onClick: ()=>{
                                            setLeadPage(1);
                                            loadDashboardData();
                                        },
                                        children: "Apply Lead Filters"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 213,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 200,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "filter-group",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        children: "Workflows"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 226,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        placeholder: "Search workflow",
                                        value: workflowSearch,
                                        onChange: (e)=>setWorkflowSearch(e.target.value)
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 227,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: workflowActive,
                                        onChange: (e)=>setWorkflowActive(e.target.value),
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "",
                                                children: "All"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 233,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "true",
                                                children: "Active"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 234,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "false",
                                                children: "Inactive"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 235,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 232,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "link-btn",
                                        type: "button",
                                        onClick: ()=>{
                                            setWorkflowPage(1);
                                            loadDashboardData();
                                        },
                                        children: "Apply Workflow Filters"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 237,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 225,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "filter-group",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        children: "Executions"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 250,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: executionStatus,
                                        onChange: (e)=>setExecutionStatus(e.target.value),
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "",
                                                children: "All statuses"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 252,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "running",
                                                children: "Running"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 253,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "completed",
                                                children: "Completed"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 254,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "failed",
                                                children: "Failed"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 255,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 251,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: executionSegment,
                                        onChange: (e)=>setExecutionSegment(e.target.value),
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "",
                                                children: "All segments"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 258,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "hot",
                                                children: "Hot"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 259,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "warm",
                                                children: "Warm"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 260,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "cold",
                                                children: "Cold"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 261,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 257,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "link-btn",
                                        type: "button",
                                        onClick: ()=>{
                                            setExecutionPage(1);
                                            loadDashboardData();
                                        },
                                        children: "Apply Execution Filters"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 263,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 249,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 199,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 195,
                columnNumber: 7
            }, this),
            error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "panel",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "panel-head",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            children: "Connection Error"
                        }, void 0, false, {
                            fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                            lineNumber: 280,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 279,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "empty-row",
                        children: [
                            error,
                            ". Check backend at ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                children: __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$lib$2f$api$2e$js__$5b$client$5d$__$28$ecmascript$29$__["API_BASE"]
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 283,
                                columnNumber: 39
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 282,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 278,
                columnNumber: 9
            }, this) : null,
            loading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "panel",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "empty-row",
                    children: "Loading dashboard…"
                }, void 0, false, {
                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                    lineNumber: 290,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 289,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: "layout-grid",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        className: "left-stack",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$LeadsTable$2e$js__$5b$client$5d$__$28$ecmascript$29$__["LeadsTable"], {
                                leads: leads
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 295,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "pagination-row",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "link-btn",
                                        onClick: ()=>setLeadPage((p)=>Math.max(1, p - 1)),
                                        children: "Prev Leads"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 297,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            "Page ",
                                            leadPage
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 300,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "link-btn",
                                        onClick: ()=>setLeadPage((p)=>p + 1),
                                        children: "Next Leads"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 301,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 296,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$WorkflowsTable$2e$js__$5b$client$5d$__$28$ecmascript$29$__["WorkflowsTable"], {
                                workflows: workflows,
                                onPublish: handlePublish,
                                onCreateVersion: handleCreateVersion
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 305,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "pagination-row",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "link-btn",
                                        onClick: ()=>setWorkflowPage((p)=>Math.max(1, p - 1)),
                                        children: "Prev Workflows"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 311,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            "Page ",
                                            workflowPage
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 317,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "link-btn",
                                        onClick: ()=>setWorkflowPage((p)=>p + 1),
                                        children: "Next Workflows"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 318,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 310,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$WorkflowEventsPanel$2e$js__$5b$client$5d$__$28$ecmascript$29$__["WorkflowEventsPanel"], {
                                events: events,
                                onRequeue: handleRequeue
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 322,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$RoleManagementPanel$2e$js__$5b$client$5d$__$28$ecmascript$29$__["RoleManagementPanel"], {
                                users: users,
                                currentUserRole: currentUser?.role,
                                onUpdateRole: handleUpdateRole
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 323,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 294,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        className: "left-stack",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$frontend$2f$components$2f$dashboard$2f$ExecutionLogsPanel$2e$js__$5b$client$5d$__$28$ecmascript$29$__["ExecutionLogsPanel"], {
                                executions: executions
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 330,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "pagination-row",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "link-btn",
                                        onClick: ()=>setExecutionPage((p)=>Math.max(1, p - 1)),
                                        children: "Prev Executions"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 332,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            "Page ",
                                            executionPage
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 338,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$OneDrive$2f$Documents$2f$Desktop$2f$problem__statement__1$2f$node_modules$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "link-btn",
                                        onClick: ()=>setExecutionPage((p)=>p + 1),
                                        children: "Next Executions"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 339,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 331,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 329,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 293,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
        lineNumber: 176,
        columnNumber: 5
    }, this);
}
_s(Home, "ledWhSHiJVgn9xR7S5itQT1wLIk=");
_c = Home;
var _c;
__turbopack_context__.k.register(_c, "Home");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[next]/entry/page-loader.ts { PAGE => \"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js [client] (ecmascript)\" } [client] (ecmascript)", ((__turbopack_context__, module, exports) => {

const PAGE_PATH = "/";
(window.__NEXT_P = window.__NEXT_P || []).push([
    PAGE_PATH,
    ()=>{
        return __turbopack_context__.r("[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js [client] (ecmascript)");
    }
]);
// @ts-expect-error module.hot exists
if ("TURBOPACK compile-time truthy", 1) {
    // @ts-expect-error module.hot exists
    module.hot.dispose(function() {
        window.__NEXT_P.push([
            PAGE_PATH
        ]);
    });
}
}),
"[hmr-entry]/hmr-entry.js { ENTRY => \"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index\" }", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.r("[next]/entry/page-loader.ts { PAGE => \"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js [client] (ecmascript)\" } [client] (ecmascript)");
}),
]);

//# sourceMappingURL=%5Broot-of-the-server%5D__09fx__t._.js.map