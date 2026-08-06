export default function DonutChart({ data, size = 160, thickness = 22 }) {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  let cumulative = 0;
  const stops = data.map((d) => {
    const start = (cumulative / total) * 360;
    cumulative += d.value;
    const end = (cumulative / total) * 360;
    return `${d.color} ${start}deg ${end}deg`;
  });

  return (
    <div className="donut-wrap">
      <div
        className="donut-ring"
        style={{
          width: size,
          height: size,
          background: `conic-gradient(${stops.join(", ")})`,
          "--thickness": `${thickness}px`,
        }}
      >
        <div className="donut-center">
          <span className="donut-total">{total}</span>
          <span className="donut-total-label">total</span>
        </div>
      </div>
      <div className="donut-legend">
        {data.map((d) => (
          <div className="donut-legend-row" key={d.label}>
            <span className="donut-dot" style={{ background: d.color }} />
            <span className="donut-legend-label">{d.label}</span>
            <span className="donut-legend-value">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}