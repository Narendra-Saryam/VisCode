import React from 'react';
import { motion } from 'framer-motion';

export default function ArrayVisualizer({ arr = [], pointers = {} }) {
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
