import React from 'react';

export default function GraphVisualizer({ graph = { nodes: [], edges: [] } }) {
  const { nodes = [], edges = [] } = graph;
  const n = nodes.length;
  const cx = 300; const cy = 160; const r = Math.min(120, 40 * n);
  const angleStep = (2 * Math.PI) / Math.max(1, n);
  const pos = {};
  nodes.forEach((node, i) => {
    const a = i * angleStep - Math.PI / 2;
    pos[node.id] = { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });

  return (
    <div className="mt-4 bg-white p-3 rounded shadow">
      <div className="font-medium mb-2">Graph</div>
      <svg width="100%" height={320}>
        {edges.map((e, i) => (
          <line
            key={i}
            x1={pos[e.from].x}
            y1={pos[e.from].y}
            x2={pos[e.to].x}
            y2={pos[e.to].y}
            stroke="#111827"
            strokeWidth={2}
            markerEnd={e.directed ? 'url(#arrow)' : ''}
          />
        ))}
        <defs>
          <marker id="arrow" markerWidth="10" markerHeight="10" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill="#111827" />
          </marker>
        </defs>
        {nodes.map((node) => (
          <g key={node.id}>
            <circle cx={pos[node.id].x} cy={pos[node.id].y} r={22} fill="#06b6d4" />
            <text x={pos[node.id].x} y={pos[node.id].y + 6} textAnchor="middle" fill="#fff">{node.label ?? node.id}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
