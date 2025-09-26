import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StackVisualizer({ stack = [] }) {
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
