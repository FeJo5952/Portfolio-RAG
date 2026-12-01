export function AmbientEdges() {
  return <div className="ambient-edges" aria-hidden="true">
    <div className="signal-rail signal-rail-left">{Array.from({ length: 15 }, (_, i) => <span key={i} />)}</div>
    <div className="signal-rail signal-rail-right">{Array.from({ length: 15 }, (_, i) => <span key={i} />)}</div>
  </div>;
}
