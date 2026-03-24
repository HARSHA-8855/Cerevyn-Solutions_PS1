export function WorkflowEventsPanel({ events = [], onRequeue }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Workflow Events (Queue / Dead-letter)</h2>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Lead</th>
              <th>Status</th>
              <th>Attempts</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td className="empty-row" colSpan={6}>
                  No workflow events
                </td>
              </tr>
            ) : (
              events.map((event) => (
                <tr key={event.id}>
                  <td>{event.eventType}</td>
                  <td>{event.lead?.name || event.leadId}</td>
                  <td>
                    <span className={`badge ${event.status}`}>{event.status}</span>
                  </td>
                  <td>
                    {event.attempts}/{event.maxAttempts}
                  </td>
                  <td>{new Date(event.createdAt).toLocaleString()}</td>
                  <td>
                    {event.status === "dead_letter" ? (
                      <button type="button" className="link-btn" onClick={() => onRequeue?.(event.id)}>
                        Requeue
                      </button>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

