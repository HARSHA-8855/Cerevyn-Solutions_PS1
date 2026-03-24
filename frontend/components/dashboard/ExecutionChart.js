export function ExecutionChart({ executions = [] }) {
  const counts = executions.reduce(
    (acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    },
    { completed: 0, failed: 0, running: 0, retrying: 0 },
  );

  const maxValue = Math.max(1, ...Object.values(counts));
  const bars = [
    { label: "Completed", value: counts.completed || 0, tone: "success" },
    { label: "Failed", value: counts.failed || 0, tone: "failed" },
    { label: "Running", value: counts.running || 0, tone: "running" },
    { label: "Retrying", value: counts.retrying || 0, tone: "retrying" },
  ];

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Execution Status Distribution</h2>
      </div>
      <div className="chart-wrap">
        {bars.map((bar) => (
          <div key={bar.label} className="chart-row">
            <span className="chart-label">{bar.label}</span>
            <div className="chart-track">
              <div
                className={`chart-bar ${bar.tone}`}
                style={{ width: `${(bar.value / maxValue) * 100}%` }}
              />
            </div>
            <span className="chart-value">{bar.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

