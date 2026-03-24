module.exports = [
"[externals]/react/jsx-dev-runtime [external] (react/jsx-dev-runtime, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("react/jsx-dev-runtime", () => require("react/jsx-dev-runtime"));

module.exports = mod;
}),
"[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js [ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Home
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/react/jsx-dev-runtime [external] (react/jsx-dev-runtime, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/react [external] (react, cjs)");
;
;
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";
async function api(path, options) {
    const res = await fetch(`${API_BASE}${path}`, {
        headers: {
            "Content-Type": "application/json"
        },
        ...options
    });
    const text = await res.text();
    try {
        return JSON.parse(text);
    } catch  {
        return {
            raw: text
        };
    }
}
function Home() {
    const [leads, setLeads] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])([]);
    const [selectedLeadId, setSelectedLeadId] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])("");
    const [selectedLead, setSelectedLead] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])(null);
    const [runs, setRuns] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])([]);
    const [form, setForm] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])({
        name: "",
        phone: "",
        status: "New",
        interestLevel: 5
    });
    const [newStatus, setNewStatus] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])("Qualified");
    const [lastResponse, setLastResponse] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])(null);
    const selectedLeadName = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useMemo"])(()=>{
        const l = leads.find((x)=>x.id === selectedLeadId);
        return l ? `${l.name} (${l.status})` : "";
    }, [
        leads,
        selectedLeadId
    ]);
    async function refreshLeads() {
        const data = await api("/leads", {
            method: "GET"
        });
        setLeads(data.leads || []);
    }
    async function loadLead(id) {
        if (!id) {
            setSelectedLeadId("");
            setSelectedLead(null);
            setRuns([]);
            return;
        }
        const data = await api(`/leads/${id}`, {
            method: "GET"
        });
        setSelectedLeadId(id);
        setSelectedLead(data.lead || null);
        setRuns(data.runs || []);
    }
    async function createLead(e) {
        e.preventDefault();
        const payload = {
            ...form,
            interestLevel: Number(form.interestLevel)
        };
        const data = await api("/leads", {
            method: "POST",
            body: JSON.stringify(payload)
        });
        setLastResponse(data);
        await refreshLeads();
        if (data?.lead?.id) {
            await loadLead(data.lead.id);
        }
    }
    async function updateStatus() {
        if (!selectedLeadId) return;
        const data = await api(`/leads/${selectedLeadId}/status`, {
            method: "POST",
            body: JSON.stringify({
                status: newStatus
            })
        });
        setLastResponse(data);
        await refreshLeads();
        await loadLead(selectedLeadId);
    }
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useEffect"])(()=>{
        refreshLeads().catch(()=>{});
    }, []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
        style: {
            fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
            padding: 24,
            maxWidth: 1100,
            margin: "0 auto"
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("h1", {
                style: {
                    marginBottom: 6
                },
                children: "Intelligent Workflow Automation"
            }, void 0, false, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 85,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                style: {
                    color: "#555",
                    marginBottom: 18
                },
                children: [
                    "Backend: ",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("code", {
                        children: API_BASE
                    }, void 0, false, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 87,
                        columnNumber: 18
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 86,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                style: {
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("section", {
                        style: {
                            border: "1px solid #ddd",
                            borderRadius: 12,
                            padding: 16
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("h2", {
                                style: {
                                    marginTop: 0
                                },
                                children: "Create Lead"
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 92,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("form", {
                                onSubmit: createLead,
                                style: {
                                    display: "grid",
                                    gap: 10
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("label", {
                                        children: [
                                            "Name",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("input", {
                                                value: form.name,
                                                onChange: (e)=>setForm((s)=>({
                                                            ...s,
                                                            name: e.target.value
                                                        })),
                                                style: {
                                                    width: "100%",
                                                    padding: 8
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 96,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 94,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("label", {
                                        children: [
                                            "Phone",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("input", {
                                                value: form.phone,
                                                onChange: (e)=>setForm((s)=>({
                                                            ...s,
                                                            phone: e.target.value
                                                        })),
                                                style: {
                                                    width: "100%",
                                                    padding: 8
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 100,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 98,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("label", {
                                        children: [
                                            "Status",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("input", {
                                                value: form.status,
                                                onChange: (e)=>setForm((s)=>({
                                                            ...s,
                                                            status: e.target.value
                                                        })),
                                                style: {
                                                    width: "100%",
                                                    padding: 8
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 104,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 102,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("label", {
                                        children: [
                                            "Interest Level (0-10)",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("input", {
                                                type: "number",
                                                min: "0",
                                                max: "10",
                                                value: form.interestLevel,
                                                onChange: (e)=>setForm((s)=>({
                                                            ...s,
                                                            interestLevel: e.target.value
                                                        })),
                                                style: {
                                                    width: "100%",
                                                    padding: 8
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 108,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 106,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("button", {
                                        type: "submit",
                                        style: {
                                            padding: "10px 12px",
                                            borderRadius: 10,
                                            border: "1px solid #222",
                                            background: "#111",
                                            color: "white"
                                        },
                                        children: "Create & Trigger Workflow"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 117,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 93,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 91,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("section", {
                        style: {
                            border: "1px solid #ddd",
                            borderRadius: 12,
                            padding: 16
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("h2", {
                                style: {
                                    marginTop: 0
                                },
                                children: "Leads"
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 124,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                style: {
                                    display: "flex",
                                    gap: 8,
                                    alignItems: "center",
                                    marginBottom: 12
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("select", {
                                        value: selectedLeadId,
                                        onChange: (e)=>loadLead(e.target.value),
                                        style: {
                                            flex: 1,
                                            padding: 8
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("option", {
                                                value: "",
                                                children: "Select a lead…"
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 127,
                                                columnNumber: 15
                                            }, this),
                                            leads.map((l)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("option", {
                                                    value: l.id,
                                                    children: [
                                                        l.name,
                                                        " — ",
                                                        l.status,
                                                        " (interest ",
                                                        l.interestLevel,
                                                        ")"
                                                    ]
                                                }, l.id, true, {
                                                    fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                    lineNumber: 129,
                                                    columnNumber: 17
                                                }, this))
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 126,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("button", {
                                        onClick: refreshLeads,
                                        style: {
                                            padding: "8px 10px",
                                            borderRadius: 10,
                                            border: "1px solid #ccc",
                                            background: "#f7f7f7"
                                        },
                                        children: "Refresh"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 134,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 125,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                style: {
                                    marginBottom: 10,
                                    color: "#444"
                                },
                                children: [
                                    "Selected: ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("strong", {
                                        children: selectedLeadName || "—"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 140,
                                        columnNumber: 23
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 139,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                style: {
                                    display: "flex",
                                    gap: 8
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("input", {
                                        value: newStatus,
                                        onChange: (e)=>setNewStatus(e.target.value),
                                        style: {
                                            flex: 1,
                                            padding: 8
                                        },
                                        placeholder: "New status (e.g. Qualified)"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 144,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("button", {
                                        onClick: updateStatus,
                                        disabled: !selectedLeadId,
                                        style: {
                                            padding: "8px 10px",
                                            borderRadius: 10,
                                            border: "1px solid #222",
                                            background: selectedLeadId ? "#111" : "#999",
                                            color: "white"
                                        },
                                        children: "Update Status & Trigger"
                                    }, void 0, false, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 145,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 143,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 123,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 90,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                style: {
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                    marginTop: 16
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("section", {
                        style: {
                            border: "1px solid #ddd",
                            borderRadius: 12,
                            padding: 16
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("h2", {
                                style: {
                                    marginTop: 0
                                },
                                children: "Workflow Runs"
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 154,
                                columnNumber: 11
                            }, this),
                            !selectedLeadId ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                style: {
                                    color: "#666"
                                },
                                children: "Select a lead to view runs."
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 156,
                                columnNumber: 13
                            }, this) : runs.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                style: {
                                    color: "#666"
                                },
                                children: "No runs yet for this lead."
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 158,
                                columnNumber: 13
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                style: {
                                    display: "grid",
                                    gap: 10
                                },
                                children: runs.map((r)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("details", {
                                        style: {
                                            border: "1px solid #eee",
                                            borderRadius: 10,
                                            padding: 10,
                                            background: "#fafafa"
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("summary", {
                                                style: {
                                                    cursor: "pointer"
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("strong", {
                                                        children: r.status
                                                    }, void 0, false, {
                                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                        lineNumber: 164,
                                                        columnNumber: 21
                                                    }, this),
                                                    " — ",
                                                    r.id.slice(0, 8),
                                                    "… — steps: ",
                                                    r.completedStepIds?.length ?? 0
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 163,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("pre", {
                                                style: {
                                                    whiteSpace: "pre-wrap",
                                                    fontSize: 12
                                                },
                                                children: JSON.stringify(r, null, 2)
                                            }, void 0, false, {
                                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                                lineNumber: 166,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, r.id, true, {
                                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                        lineNumber: 162,
                                        columnNumber: 17
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 160,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 153,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("section", {
                        style: {
                            border: "1px solid #ddd",
                            borderRadius: 12,
                            padding: 16
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("h2", {
                                style: {
                                    marginTop: 0
                                },
                                children: "Last API Response"
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 174,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("pre", {
                                style: {
                                    whiteSpace: "pre-wrap",
                                    fontSize: 12,
                                    minHeight: 220
                                },
                                children: lastResponse ? JSON.stringify(lastResponse, null, 2) : "No actions yet."
                            }, void 0, false, {
                                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                                lineNumber: 175,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                        lineNumber: 173,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
                lineNumber: 152,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/OneDrive/Documents/Desktop/problem statement 1/frontend/pages/index.js",
        lineNumber: 84,
        columnNumber: 5
    }, this);
}
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0rasmwk._.js.map