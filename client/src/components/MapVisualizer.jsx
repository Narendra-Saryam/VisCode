import React from 'react';

export default function MapVisualizer({ map = {} }) {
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
