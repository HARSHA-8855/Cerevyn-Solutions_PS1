import { useEffect, useState } from "react";
import { API_BASE, api, getAuthToken, login, logout } from "../lib/api";
import { MetricCards } from "../components/dashboard/MetricCards";
import { LeadsTable } from "../components/dashboard/LeadsTable";
import { WorkflowsTable } from "../components/dashboard/WorkflowsTable";
import { ExecutionLogsPanel } from "../components/dashboard/ExecutionLogsPanel";
import { WorkflowEventsPanel } from "../components/dashboard/WorkflowEventsPanel";
import { ExecutionChart } from "../components/dashboard/ExecutionChart";
import { RoleManagementPanel } from "../components/dashboard/RoleManagementPanel";

export default function Home() {
  const [leads, setLeads] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [currentUser, setCurrentUser] = useState(null);

  const [authEmail, setAuthEmail] = useState("admin@example.com");
  const [authPassword, setAuthPassword] = useState("ChangeMe123!");

  const [leadSearch, setLeadSearch] = useState("");
  const [leadStatus, setLeadStatus] = useState("");
  const [leadPage, setLeadPage] = useState(1);

  const [workflowSearch, setWorkflowSearch] = useState("");
  const [workflowActive, setWorkflowActive] = useState("");
  const [workflowPage, setWorkflowPage] = useState(1);

  const [executionStatus, setExecutionStatus] = useState("");
  const [executionSegment, setExecutionSegment] = useState("");
  const [executionPage, setExecutionPage] = useState(1);

  async function loadDashboardData() {
    setLoading(true);
    setError("");
    try {
      const leadQuery = new URLSearchParams({
        page: String(leadPage),
        pageSize: "20",
      });
      if (leadSearch.trim()) leadQuery.set("search", leadSearch.trim());
      if (leadStatus) leadQuery.set("status", leadStatus);

      const workflowQuery = new URLSearchParams({
        page: String(workflowPage),
        pageSize: "20",
      });
      if (workflowSearch.trim()) workflowQuery.set("search", workflowSearch.trim());
      if (workflowActive) workflowQuery.set("active", workflowActive);

      const executionQuery = new URLSearchParams({
        page: String(executionPage),
        limit: "30",
      });
      if (executionStatus) executionQuery.set("status", executionStatus);
      if (executionSegment) executionQuery.set("segment", executionSegment);

      const mePromise = api("/auth/me", { method: "GET" });
      const [leadData, workflowData, executionData, eventData, meData] = await Promise.all([
        api(`/leads?${leadQuery.toString()}`, { method: "GET" }),
        api(`/workflows?${workflowQuery.toString()}`, { method: "GET" }),
        api(`/workflows/executions?${executionQuery.toString()}`, { method: "GET" }),
        api("/workflows/events?limit=50", { method: "GET" }),
        mePromise,
      ]);
      setLeads(leadData.leads || []);
      setWorkflows(workflowData.workflows || []);
      setExecutions(executionData.executions || []);
      setEvents(eventData.events || []);
      setCurrentUser(meData.user || null);

      if (meData.user?.role === "admin") {
        const userData = await api("/auth/users", { method: "GET" });
        setUsers(userData.users || []);
      } else {
        setUsers([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setToken(getAuthToken());
  }, []);

  useEffect(() => {
    if (!token) return;
    loadDashboardData();
  }, [token, leadPage, workflowPage, executionPage]);

  async function handleLogin(e) {
    e.preventDefault();
    try {
      setError("");
      const session = await login(authEmail, authPassword);
      setToken(session.accessToken);
      setCurrentUser(session.user || null);
      await loadDashboardData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  }

  async function handleLogout() {
    await logout();
    setToken("");
    setLeads([]);
    setWorkflows([]);
    setExecutions([]);
    setEvents([]);
    setUsers([]);
    setCurrentUser(null);
  }

  async function handlePublish(workflowId) {
    await api(`/workflows/${workflowId}/publish`, { method: "POST" });
    await loadDashboardData();
  }

  async function handleCreateVersion(workflowId) {
    await api(`/workflows/${workflowId}/version`, { method: "POST" });
    await loadDashboardData();
  }

  async function handleRequeue(eventId) {
    await api(`/workflows/events/${eventId}/requeue`, { method: "POST" });
    await loadDashboardData();
  }

  async function handleUpdateRole(email, role) {
    await api(`/auth/users/${encodeURIComponent(email)}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
    await loadDashboardData();
  }

  if (!token) {
    return (
      <div className="page-shell">
        <section className="panel auth-panel">
          <div className="panel-head">
            <h2>Sign in</h2>
          </div>
          <form className="auth-form" onSubmit={handleLogin}>
            <label>
              Email
              <input value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} />
            </label>
            <label>
              Password
              <input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
              />
            </label>
            <button type="submit" className="link-btn primary-btn">
              Login
            </button>
          </form>
          {error ? <p className="error-text">{error}</p> : null}
        </section>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <header className="topbar">
        <div>
          <h1 className="title">Workflow Ops Dashboard</h1>
          <p className="subtitle">Operational view for leads, workflows, and execution traces</p>
        </div>
        <div className="actions-inline">
          <button className="badge active" onClick={loadDashboardData} type="button">
            Refresh Data
          </button>
          <button className="badge inactive" onClick={handleLogout} type="button">
            Logout
          </button>
        </div>
      </header>

      <MetricCards leads={leads} workflows={workflows} executions={executions} />
      <ExecutionChart executions={executions} />

      <section className="panel filters-panel">
        <div className="panel-head">
          <h2>Filters</h2>
        </div>
        <div className="filters-grid">
          <div className="filter-group">
            <h3>Leads</h3>
            <input
              placeholder="Search name/phone"
              value={leadSearch}
              onChange={(e) => setLeadSearch(e.target.value)}
            />
            <select value={leadStatus} onChange={(e) => setLeadStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Qualified">Qualified</option>
            </select>
            <button
              className="link-btn"
              type="button"
              onClick={() => {
                setLeadPage(1);
                loadDashboardData();
              }}
            >
              Apply Lead Filters
            </button>
          </div>

          <div className="filter-group">
            <h3>Workflows</h3>
            <input
              placeholder="Search workflow"
              value={workflowSearch}
              onChange={(e) => setWorkflowSearch(e.target.value)}
            />
            <select value={workflowActive} onChange={(e) => setWorkflowActive(e.target.value)}>
              <option value="">All</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
            <button
              className="link-btn"
              type="button"
              onClick={() => {
                setWorkflowPage(1);
                loadDashboardData();
              }}
            >
              Apply Workflow Filters
            </button>
          </div>

          <div className="filter-group">
            <h3>Executions</h3>
            <select value={executionStatus} onChange={(e) => setExecutionStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option value="running">Running</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
            <select value={executionSegment} onChange={(e) => setExecutionSegment(e.target.value)}>
              <option value="">All segments</option>
              <option value="hot">Hot</option>
              <option value="warm">Warm</option>
              <option value="cold">Cold</option>
            </select>
            <button
              className="link-btn"
              type="button"
              onClick={() => {
                setExecutionPage(1);
                loadDashboardData();
              }}
            >
              Apply Execution Filters
            </button>
          </div>
        </div>
      </section>

      {error ? (
        <section className="panel">
          <div className="panel-head">
            <h2>Connection Error</h2>
          </div>
          <div className="empty-row">
            {error}. Check backend at <code>{API_BASE}</code>
          </div>
        </section>
      ) : null}

      {loading ? (
        <section className="panel">
          <div className="empty-row">Loading dashboard…</div>
        </section>
      ) : (
        <main className="layout-grid">
          <section className="left-stack">
            <LeadsTable leads={leads} />
            <div className="pagination-row">
              <button className="link-btn" onClick={() => setLeadPage((p) => Math.max(1, p - 1))}>
                Prev Leads
              </button>
              <span>Page {leadPage}</span>
              <button className="link-btn" onClick={() => setLeadPage((p) => p + 1)}>
                Next Leads
              </button>
            </div>
            <WorkflowsTable
              workflows={workflows}
              onPublish={handlePublish}
              onCreateVersion={handleCreateVersion}
            />
            <div className="pagination-row">
              <button
                className="link-btn"
                onClick={() => setWorkflowPage((p) => Math.max(1, p - 1))}
              >
                Prev Workflows
              </button>
              <span>Page {workflowPage}</span>
              <button className="link-btn" onClick={() => setWorkflowPage((p) => p + 1)}>
                Next Workflows
              </button>
            </div>
            <WorkflowEventsPanel events={events} onRequeue={handleRequeue} />
            <RoleManagementPanel
              users={users}
              currentUserRole={currentUser?.role}
              onUpdateRole={handleUpdateRole}
            />
          </section>
          <section className="left-stack">
            <ExecutionLogsPanel executions={executions} />
            <div className="pagination-row">
              <button
                className="link-btn"
                onClick={() => setExecutionPage((p) => Math.max(1, p - 1))}
              >
                Prev Executions
              </button>
              <span>Page {executionPage}</span>
              <button className="link-btn" onClick={() => setExecutionPage((p) => p + 1)}>
                Next Executions
              </button>
            </div>
          </section>
        </main>
      )}
    </div>
  );
}

