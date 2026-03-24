export function WorkflowsTable({ workflows = [], onPublish, onCreateVersion }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Workflows</h2>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Trigger</th>
              <th>Version</th>
              <th>Status</th>
              <th>Governance</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {workflows.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-row">
                  No workflows configured
                </td>
              </tr>
            ) : (
              workflows.map((workflow) => (
                <tr key={workflow.id}>
                  <td>{workflow.name}</td>
                  <td>{workflow.triggerEvent}</td>
                  <td>v{workflow.version}</td>
                  <td>
                    <span className={`badge ${workflow.isActive ? "active" : "inactive"}`}>
                      {workflow.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="actions-inline">
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onPublish && onPublish(workflow.id)}
                        disabled={workflow.isActive}
                      >
                        Publish
                      </button>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onCreateVersion && onCreateVersion(workflow.id)}
                      >
                        New Version
                      </button>
                    </div>
                  </td>
                  <td>{new Date(workflow.updatedAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
