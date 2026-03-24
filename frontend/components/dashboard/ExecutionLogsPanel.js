function statusClassName(status) {
  if (status === "completed" || status === "success") return "success";
  if (status === "failed") return "failed";
  if (status === "retrying") return "retrying";
  if (status === "running") return "running";
  return "neutral";
}

export function ExecutionLogsPanel({ executions = [] }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Execution Logs</h2>
      </div>

      <div className="timeline">
        {executions.length === 0 ? (
          <div className="empty-row">No execution logs yet</div>
        ) : (
          executions.map((execution) => (
            <details key={execution.id} className="execution-item">
              <summary>
                <div className="summary-title">
                  <span className={`badge ${statusClassName(execution.status)}`}>{execution.status}</span>
                  <strong>{execution.workflow?.name || execution.workflowId}</strong>
                </div>
                <span className="summary-meta">
                  {new Date(execution.startedAt).toLocaleString()} · {execution.actions?.length || 0} actions
                </span>
              </summary>
              <div className="execution-body">
                <p>
                  <strong>Lead:</strong> {execution.lead?.name || execution.leadId}
                </p>
                <p>
                  <strong>Decision:</strong> score {execution.decisionScore ?? "-"} / segment{" "}
                  {execution.decisionSegment ?? "-"}
                </p>
                <div className="subtable-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Step</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Attempt</th>
                        <th>Provider Ref</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(execution.actions || []).map((action) => (
                        <tr key={action.id}>
                          <td>{action.stepId}</td>
                          <td>{action.actionType}</td>
                          <td>
                            <span className={`badge ${statusClassName(action.status)}`}>{action.status}</span>
                          </td>
                          <td>
                            {action.attempt}/{action.maxAttempts}
                          </td>
                          <td>{action.providerRef || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </details>
          ))
        )}
      </div>
    </section>
  );
}

