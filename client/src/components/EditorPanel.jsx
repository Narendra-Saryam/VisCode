import React from 'react';
import Editor from '@monaco-editor/react';

export default function EditorPanel({ value, onChange, language }) {
  return (
    <div className="border border-gray-300 rounded-lg shadow-sm overflow-hidden flex-grow">
      <Editor
        height="450px"
        language={language}
        theme="vs-light"
        value={value}
        onChange={(v) => onChange(v || '')}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true
        }}
      />
    </div>
  );
}

