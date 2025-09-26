import React from 'react';

function NodeBox({ x, y, node }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect rx="6" width="80" height="40" fill="#6366f1" />
      <text x="40" y="24" fill="#fff" fontSize="14" textAnchor="middle">{node.value}</text>
    </g>
  );
}

export default function LinkedListVisualizer({ nodes = [], pointers = {} }) {
  // compute positions left to right
  const spacing = 120;
  return (
    <div className="mt-4 bg-white p-3 rounded shadow">
      <div className="font-medium mb-2">Linked List</div>
      <svg width="100%" height="120">
        {nodes.map((node, idx) => {
          const x = 20 + idx * spacing;
          const y = 20;
          return (
            <g key={node.id}>
              <NodeBox x={x} y={y} node={node} />
              {idx < nodes.length - 1 && (
                <path d={`M${x + 80} ${y + 20} L ${x + spacing - 10} ${y + 20}`} stroke="#111827" strokeWidth="2" markerEnd="url(#arrow)" fill="none" />
              )}
            </g>
          );
        })}
        <defs>
          <marker id="arrow" markerWidth="10" markerHeight="10" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill="#111827" />
          </marker>
        </defs>
      </svg>
    </div>
  );
}
