export function LeadsTable({ leads = [] }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Leads</h2>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Interest</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-row">
                  No leads available
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead.id}>
                  <td>{lead.name}</td>
                  <td>{lead.phone}</td>
                  <td>
                    <span className={`badge ${lead.status?.toLowerCase() || "neutral"}`}>{lead.status}</span>
                  </td>
                  <td>{lead.interestLevel}</td>
                  <td>{new Date(lead.updatedAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

