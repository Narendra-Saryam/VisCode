import React from 'react';

function computePositions(root) {
  // flatten tree using BFS levels and assign x positions evenly
  const nodes = [];
  if (!root) return { nodes: [], edges: [] };
  const q = [{ node: root, depth: 0 }];
  let maxDepth = 0;
  while (q.length) {
    const { node, depth } = q.shift();
    nodes.push({ id: node.id, value: node.value, depth, nodeRef: node });
    maxDepth = Math.max(maxDepth, depth);
    if (node.left) q.push({ node: node.left, depth: depth + 1 });
    if (node.right) q.push({ node: node.right, depth: depth + 1 });
  }
  // group by depth
  const groups = {};
  nodes.forEach(n => { groups[n.depth] = groups[n.depth] || []; groups[n.depth].push(n); });
  const positions = {};
  Object.keys(groups).forEach(d => {
    const arr = groups[d];
    const count = arr.length;
    arr.forEach((n, i) => {
      const x = 50 + i * 140;
      const y = 40 + d * 120;
      positions[n.id] = { x, y };
    });
  });
  // edges
  const edges = [];
  function walk(node) {
    if (!node) return;
    if (node.left) edges.push({ from: node.id, to: node.left.id });
    if (node.right) edges.push({ from: node.id, to: node.right.id });
    walk(node.left); walk(node.right);
  }
  walk(root);
  return { positions, edges };
}

export default function TreeVisualizer({ tree = null }) {
  if (!tree) return <div className="mt-4 p-4 bg-white rounded shadow">(empty tree)</div>;
  // If nested object, convert to nodes with ids
  // We'll assume tree nodes already have unique ids
  const { positions, edges } = computePositions(tree);

  // flatten nodes by extracting all nodes
  const flattened = [];
  (function collect(node) {
    if (!node) return;
    flattened.push(node);
    collect(node.left); collect(node.right);
  })(tree);

  return (
    <div className="mt-4 bg-white p-3 rounded shadow">
      <div className="font-medium mb-2">Tree</div>
      <svg width="100%" height={Math.max(300, Object.keys(positions).length * 60)}>
        {edges.map((e, i) => (
          <line
            key={i}
            x1={positions[e.from].x + 40}
            y1={positions[e.from].y + 20}
            x2={positions[e.to].x + 40}
            y2={positions[e.to].y + 20}
            stroke="#374151"
            strokeWidth={2}
          />
        ))}
        {flattened.map((n) => (
          <g key={n.id}>
            <rect x={positions[n.id].x} y={positions[n.id].y} width={80} height={40} rx={8} fill="#f97316" />
            <text x={positions[n.id].x + 40} y={positions[n.id].y + 26} textAnchor="middle" fill="#fff">{n.value}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
