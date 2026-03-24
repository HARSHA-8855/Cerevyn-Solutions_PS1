export function MetricCards({ leads = [], workflows = [], executions = [] }) {
  const successCount = executions.filter((x) => x.status === "completed").length;
  const failedCount = executions.filter((x) => x.status === "failed").length;
  const successRate = executions.length > 0 ? Math.round((successCount / executions.length) * 100) : 0;

  const cards = [
    { label: "Total Leads", value: leads.length },
    { label: "Active Workflows", value: workflows.filter((w) => w.isActive).length },
    { label: "Executions", value: executions.length },
    { label: "Success Rate", value: `${successRate}%`, sub: `${failedCount} failed` },
  ];

  return (
    <section className="metric-grid">
      {cards.map((card) => (
        <article className="metric-card" key={card.label}>
          <p className="metric-label">{card.label}</p>
          <p className="metric-value">{card.value}</p>
          <p className="metric-sub">{card.sub || " "}</p>
        </article>
      ))}
    </section>
  );
}

