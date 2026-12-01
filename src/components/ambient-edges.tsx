export function AmbientEdges() {
  return <div className="ambient-edges" aria-hidden="true">
    <div className="edge-signal edge-signal-left">{Array.from({ length: 18 }, (_, i) => <span key={i} />)}</div>
    <div className="edge-signal edge-signal-right">{Array.from({ length: 18 }, (_, i) => <span key={i} />)}</div>
  </div>;
}
