import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function QueueVisualizer({ queue = [] }) {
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
