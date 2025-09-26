import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Individual Visualizer Components ---
// All components are defined in this single file to resolve the module resolution error.

// From: ArrayVisualizer.jsx
function ArrayVisualizer({ arr = [], pointers = {} }) {
  return (
    <div className="p-4 bg-white rounded shadow mt-4">
      <div className="flex space-x-3 items-end h-48">
        {arr.map((v, i) => {
          const isActive = pointers?.highlight?.includes?.(i) || pointers?.i === i || pointers?.j === i;
          return (
            <div key={i} className="flex flex-col items-center">
              <motion.div
                animate={{ height: Math.max(20, v * 12) }}
                transition={{ duration: 0.35 }}
                className={`${isActive ? 'bg-red-500' : 'bg-blue-500'} w-12 rounded`}
                style={{ display: 'block' }}
              />
              <div className="text-sm mt-2">{v}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// From: MapVisualizer.jsx
function MapVisualizer({ map = {} }) {
  const keys = Object.keys(map || {});
  return (
    <div className="mt-4 bg-white p-3 rounded shadow">
      <div className="font-medium mb-2">Map / HashMap</div>
      <div className="grid grid-cols-3 gap-2">
        {keys.length === 0 && <div className="col-span-3 text-gray-500">(empty)</div>}
        {keys.map((k) => (
          <div key={k} className="p-2 border rounded flex flex-col">
            <div className="text-sm font-semibold">{k}</div>
            <div className="text-xs text-gray-600">{map[k]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// From: StackVisualizer.jsx
function StackVisualizer({ stack = [] }) {
  // stack is [bottom,...,top]
  return (
    <div className="mt-4 bg-white p-3 rounded shadow">
      <div className="font-medium mb-2">Stack</div>
      <div className="flex flex-col items-center h-64 justify-end">
        <div className="w-40 flex flex-col-reverse items-center">
          <AnimatePresence>
            {stack.map((v, idx) => (
              <motion.div
                key={`${v}-${idx}`}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="w-full text-center p-2 border rounded bg-indigo-500 text-white mb-2"
              >
                {v}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// From: QueueVisualizer.jsx
function QueueVisualizer({ queue = [] }) {
  // queue is [front,...,rear]
  return (
    <div className="mt-4 bg-white p-3 rounded shadow">
      <div className="font-medium mb-2">Queue</div>
      <div className="flex items-center space-x-3 overflow-x-auto p-2">
        <AnimatePresence initial={false}>
          {queue.map((v, idx) => (
            <motion.div
              key={`${v}-${idx}`}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="min-w-[64px] p-3 border rounded bg-emerald-500 text-white text-center"
            >
              {v}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

// From: LinkedListVisualizer.jsx
function NodeBox({ x, y, node }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect rx="6" width="80" height="40" fill="#6366f1" />
      <text x="40" y="24" fill="#fff" fontSize="14" textAnchor="middle">{node.value}</text>
    </g>
  );
}

function LinkedListVisualizer({ nodes = [], pointers = {} }) {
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

// From: TreeVisualizer.jsx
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

function TreeVisualizer({ tree = null }) {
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

// From: GraphVisualizer.jsx
function GraphVisualizer({ graph = { nodes: [], edges: [] } }) {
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

// --- Main Visualizer Component ---
// This component now uses the locally defined visualizers above.
export default function Visualizer({ snapshot }) {
  if (!snapshot) return <div className="mt-4 p-6 bg-white rounded shadow">No snapshot yet</div>;

  // Normalize keys
  if (snapshot.arr || snapshot.array) {
    return <ArrayVisualizer arr={snapshot.arr || snapshot.array} pointers={snapshot.pointers} />;
  }
  if (snapshot.stack) {
    return <StackVisualizer stack={snapshot.stack} />;
  }
  if (snapshot.queue) {
    return <QueueVisualizer queue={snapshot.queue} />;
  }
  if (snapshot.map) {
    return <MapVisualizer map={snapshot.map} />;
  }
  if (snapshot.linkedList) {
    return <LinkedListVisualizer nodes={snapshot.linkedList} pointers={snapshot.pointers} />;
  }
  if (snapshot.tree) {
    return <TreeVisualizer tree={snapshot.tree} />;
  }
  if (snapshot.graph) {
    return <GraphVisualizer graph={snapshot.graph} />;
  }

  // fallback: render entire snapshot
  return (
    <div className="mt-4 p-4 bg-white rounded shadow">
      <div className="font-medium mb-2">Snapshot</div>
      <pre className="text-xs">{JSON.stringify(snapshot, null, 2)}</pre>
    </div>
  );
}

