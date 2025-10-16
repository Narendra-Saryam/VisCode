import React, { useState, useRef, useEffect } from 'react';
// Monaco Editor is complex to load without a build system, so we'll use a standard textarea instead.
// import Editor from '@monaco-editor/react'; 
import { motion } from 'framer-motion';

// --- Inlined from lib/animator.js ---
function createAnimator(steps, onStep, onComplete) {
  let currentIndex = -1;
  let timerId = null;
  let isPlaying = false;

  function applyStep(index) {
    if (index >= 0 && index < steps.length) {
      const step = steps[index];
      onStep(step, index);
    }
  }

  function scheduleNext() {
    if (!isPlaying) return;
    
    if (currentIndex >= steps.length) {
      isPlaying = false;
      onComplete?.();
      return;
    }
    
    applyStep(currentIndex);
    const step = steps[currentIndex];
    const duration = step.duration_ms || 700;
    
    timerId = setTimeout(() => {
      currentIndex++;
      scheduleNext();
    }, duration);
  }

  const animator = {
    play() {
      if (isPlaying || steps.length === 0) return;
      isPlaying = true;
      if (currentIndex < 0 || currentIndex >= steps.length) {
        currentIndex = 0;
      }
      scheduleNext();
    },
    pause() {
      if (!isPlaying) return;
      isPlaying = false;
      if (timerId) clearTimeout(timerId);
    },
    stop() {
      animator.pause();
      currentIndex = 0;
      if (steps.length > 0) applyStep(0);
    },
    next() {
      if (currentIndex < steps.length - 1) {
        animator.pause();
        currentIndex++;
        applyStep(currentIndex);
      }
    },
    prev() {
      if (currentIndex > 0) {
        animator.pause();
        currentIndex--;
        applyStep(currentIndex);
      }
    }
  };
  
  if (steps.length > 0) {
    currentIndex = 0;
    applyStep(0);
  }

  return animator;
}


// --- Inlined Component: EditorPanel (Using textarea) ---
function EditorPanel({ value, onChange, language }) {
  return (
    <div className="border border-gray-300 rounded-lg shadow-sm overflow-hidden flex-grow bg-white">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-[450px] p-4 font-mono text-sm leading-6 resize-none border-0 focus:ring-0"
        placeholder={language === 'plaintext' ? 'Describe the problem...' : 'Paste your code here...'}
      />
    </div>
  );
}

// --- Inlined Component: Visualizer ---
function ArrayView({ arr, pointers = {} }) {
  const values = arr || [];
  const maxValue = values.length > 0 ? Math.max(...values, 1) : 1;

  return (
    <div>
      <h3 className="text-lg font-semibold mb-3 text-gray-700">Array</h3>
      <div className="flex space-x-2 items-end h-48 bg-gray-50 p-2 rounded-md">
        {values.map((v, i) => (
          <div key={i} className="flex-1 flex flex-col items-center justify-end">
            <motion.div
              layout
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className={`w-full rounded-t-md relative ${pointers.i === i || pointers.j === i ? 'bg-yellow-400' : pointers.highlight?.includes(i) ? 'bg-red-400' : 'bg-blue-500'}`}
              style={{ height: `${Math.max(10, (v / maxValue) * 100)}%` }}
            >
              <span className="absolute -top-5 text-xs font-semibold text-gray-600">{v}</span>
            </motion.div>
            <div className="text-sm mt-2 font-mono text-gray-500">{i}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MapView({ map }) {
  if (!map) return null;
  const keys = Object.keys(map);
  if (keys.length === 0) return null;

  return (
    <div className="mt-4">
        <h3 className="text-lg font-semibold mb-3 text-gray-700">Map</h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {keys.map((k) => (
                <motion.div
                    key={k}
                    layoutId={`map-key-${k}`}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-2 border rounded-lg bg-gray-50 text-center"
                >
                    <div className="text-sm font-semibold text-blue-700">{k}</div>
                    <div className="text-xs text-gray-600">{map[k]}</div>
                </motion.div>
            ))}
        </div>
    </div>
  );
}

function Visualizer({ snapshot, ir }) {
  if (!snapshot) {
    return (
        <div className="flex items-center justify-center h-full text-gray-500">
            {ir ? 'Animation ready. Press play.' : 'Awaiting visualization...'}
        </div>
    );
  }

  const structure = ir?.meta?.structure || (snapshot.arr ? 'array' : 'generic');
  
  if (structure === 'array' || snapshot.arr) {
    return (
      <div>
        <ArrayView arr={snapshot.arr} pointers={snapshot.pointers || { i: snapshot.i, j: snapshot.j }} />
        <MapView map={snapshot.map} />
        {snapshot.result && (
            <div className="mt-4 p-3 bg-green-100 rounded-lg">
                <span className="font-semibold text-green-800">Result: </span>
                <code>{JSON.stringify(snapshot.result)}</code>
            </div>
        )}
      </div>
    );
  }

  return (
    <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2 text-gray-700">Snapshot</h3>
        <pre className="bg-gray-100 p-3 rounded-md text-xs whitespace-pre-wrap">
            {JSON.stringify(snapshot, null, 2)}
        </pre>
    </div>
  );
}

// --- Inlined Component: Controls ---
const ControlButton = ({ onClick, children, className, disabled = false }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 text-sm font-medium text-white rounded-md shadow-sm hover:opacity-90 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors ${className}`}
    disabled={disabled}
  >
    {children}
  </button>
);

function Controls({ animator }) {
  const disabled = !animator;
  return (
    <div className="mt-4 flex items-center space-x-2 bg-white p-3 rounded-lg shadow">
      <ControlButton onClick={() => animator?.play()} className="bg-blue-600" disabled={disabled}>Play</ControlButton>
      <ControlButton onClick={() => animator?.pause()} className="bg-yellow-500" disabled={disabled}>Pause</ControlButton>
      <ControlButton onClick={() => animator?.stop()} className="bg-red-600" disabled={disabled}>Stop</ControlButton>
      <ControlButton onClick={() => animator?.prev()} className="bg-gray-500" disabled={disabled}>Prev</ControlButton>
      <ControlButton onClick={() => animator?.next()} className="bg-gray-500" disabled={disabled}>Next</ControlButton>
    </div>
  );
}

// --- Inlined Component: ExplanationPanel ---
function ExplanationPanel({ steps = [], currentIndex = -1 }) {
  return (
    <div className="mt-4 bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-2 text-gray-700 dark:text-gray-100">Explanation</h3>
      {steps.length === 0 ? (
        <div className="text-sm text-gray-600 dark:text-gray-300">...</div>
      ) : (
        <ol className="list-decimal pl-5 space-y-1">
          {steps.map((s, i) => {
            const isCurrent = i === currentIndex;
            return (
              <li
                key={s.id ?? i}
                className={`text-sm ${isCurrent ? 'bg-yellow-50 dark:bg-yellow-900/30 border-l-4 border-yellow-400 pl-2 rounded-sm' : ''}`}
              >
                <span className="font-semibold">step {i + 1}:</span> {s.desc || '(no description)'}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

// --- Inlined Component: MetadataPanel ---
function MetadataPanel({ meta }) {
  if (!meta) return null;

  const dsUsed = Array.isArray(meta.dataStructuresUsed) && meta.dataStructuresUsed.length > 0
    ? meta.dataStructuresUsed
    : (meta.structure ? [String(meta.structure).replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())] : []);

  const loops = meta.loops || {};
  const loopTotal = typeof loops.total === 'number' ? loops.total : (Array.isArray(loops.breakdown) ? loops.breakdown.reduce((s, b) => s + (b.count || 0), 0) : 0);
  const loopBreakdown = Array.isArray(loops.breakdown) ? loops.breakdown : [];

  const variablesTrace = meta.variablesTrace || {};
  const variableNames = Object.keys(variablesTrace);

  const functions = meta.functions || {};
  const functionNames = Array.isArray(functions.names) ? functions.names : [];
  const functionTotal = typeof functions.total === 'number' ? functions.total : functionNames.length;

  return (
    <div className="mt-4 bg-white dark:bg-gray-800 rounded-lg shadow p-4">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">Problem Details</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Data structure(s) used</div>
          {dsUsed.length > 0 ? (
            <div className="mt-1 flex flex-wrap gap-2">
              {dsUsed.map((ds, idx) => (
                <span key={idx} className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200">{ds}</span>
              ))}
            </div>
          ) : (
            <div className="mt-1 text-xs text-gray-500">Not specified</div>
          )}
        </div>

        <div>
          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Loops</div>
          <div className="mt-1 text-xs text-gray-700 dark:text-gray-300">Total: {loopTotal}</div>
          {loopBreakdown.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-2">
              {loopBreakdown.map((b, idx) => (
                <span key={idx} className="px-2 py-1 text-xs rounded bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200">
                  {(b.type || 'loop')}: x{b.count || 0}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Variables (step-by-step)</div>
          {variableNames.length > 0 ? (
            <div className="mt-2 space-y-2">
              {variableNames.map((name) => (
                <div key={name} className="border border-gray-200 dark:border-gray-700 rounded p-2">
                  <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">{name}</div>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {(variablesTrace[name] || []).map((entry, idx) => (
                      <span key={idx} className="px-2 py-1 text-xs rounded bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200">
                        s{entry.stepId}: {String(entry.value)}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-1 text-xs text-gray-500">No tracked variables</div>
          )}
        </div>

        <div className="md:col-span-2">
          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Functions / Methods</div>
          <div className="mt-1 text-xs text-gray-700 dark:text-gray-300">Total: {functionTotal}</div>
          {functionNames.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-2">
              {functionNames.map((fn) => (
                <span key={fn} className="px-2 py-1 text-xs rounded bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200">{fn}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Main App Component ---

const sampleProblem = `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

Example:
Input: nums = [2,7,11,15], target = 22
Output: [0,1]`;

export default function App() {
  const [mode, setMode] = useState('problem'); // 'problem' or 'code'
  const [editorValue, setEditorValue] = useState(sampleProblem);
  const [ir, setIr] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [desc, setDesc] = useState('Enter a problem or code and click Run.');
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [baseUrl, setBaseUrl] = useState('http://localhost:4000');
  const [dark, setDark] = useState(false);

  const animatorRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    if (dark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [dark]);

  // --- API Functions moved inside component to access state ---
  async function interpretProblem(input, exampleInput = null) {
    const response = await fetch(`${baseUrl}/api/interpret`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input, exampleInput })
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Server did not return valid JSON' }));
      throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
    }
    return response.json();
  }

  async function traceCode({ code, language = 'java', exampleInput = null }) {
    const response = await fetch(`${baseUrl}/api/trace`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, language, exampleInput })
    });
     if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Server did not return valid JSON' }));
      throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
    }
    return response.json();
  }


  const run = async () => {
    setIsLoading(true);
    setError('');
    setIr(null);
    setSnapshot(null);
    setDesc('Generating animation...');
    if (animatorRef.current) animatorRef.current.stop();

    try {
      let response;
      if (mode === 'problem') {
        response = await interpretProblem(editorValue);
      } else {
        const language = editorValue.includes('public class') ? 'java' : 
                         editorValue.includes('def ') ? 'python' : 'cpp';
        response = await traceCode({ code: editorValue, language });
      }

      if (response.success && response.ir) {
        setIr(response.ir);
        startAnim(response.ir);
      } else {
        throw new Error(response.error || 'Failed to get a valid response from the server.');
      }
    } catch (err) {
      console.error(err);
      let message = err.message || 'An unknown error occurred.';
      if (err instanceof TypeError && err.message.toLowerCase().includes('failed to fetch')) {
        message = `Could not connect to the backend server at "${baseUrl}". Please ensure the server is running and the URL is correct & accessible from your browser.`;
      } else if (message.toLowerCase().includes('maximum token limit')) {
        message = 'The server reported the input is too long for processing. Please shorten your problem/code and try again.';
      }
      setError(`Error: ${message}`);
      setDesc(`Failed to generate animation. Please check the error message.`);
    } finally {
      setIsLoading(false);
    }
  };

  function startAnim(irData) {
    if (!irData || !irData.steps || irData.steps.length === 0) {
      setError('The generated plan has no steps to animate.');
      setDesc('The generated plan has no steps to animate.');
      return;
    }
    const animator = createAnimator(
      irData.steps,
      (step, idx) => { 
        setSnapshot(step.snapshot);
        setDesc(step.desc);
        setCurrentStepIndex(idx);
      },
      () => { 
        setDesc('Animation finished.');
      }
    );
    animatorRef.current = animator;
    animator.play();
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col sm:flex-row items-center justify-between mb-6 pb-4 border-b border-gray-700/30">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2 sm:mb-0">DS-GenAI Visualizer</h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDark((d) => !d)}
              className="px-3 py-2 text-sm rounded-md bg-gray-200 dark:bg-gray-800 dark:text-gray-100"
            >{dark ? 'Light' : 'Dark'} Mode</button>
            <div className="flex bg-gray-200 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setMode('problem')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${mode === 'problem' ? 'bg-blue-600 text-white shadow' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-700'}`}
            >Problem Description</button>
            <button
              onClick={() => setMode('code')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${mode === 'code' ? 'bg-blue-600 text-white shadow' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-700'}`}
            >Code Trace</button>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 flex flex-col">
            <EditorPanel value={editorValue} onChange={setEditorValue} language={mode === 'code' ? 'java' : 'plaintext'} />
            <div className="mt-4">
               <label htmlFor="server-url" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Server URL</label>
               <input
                    type="text"
                    id="server-url"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
            </div>
            <div className="mt-4">
              <button onClick={run} disabled={isLoading} className="w-full px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all flex items-center justify-center">
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Generating...
                  </>
                ) : 'Run Animation'}
              </button>
            </div>
            {mode === 'problem' && ir?.meta?.solutionCode && (
              <div className="mt-4 bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Suggested Solution ({ir?.meta?.language || 'code'})</h3>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(ir.meta.solutionCode)}
                    className="px-3 py-1 text-xs rounded bg-gray-200 dark:bg-gray-700"
                  >Copy</button>
                </div>
                <pre className="text-xs overflow-auto"><code>{ir.meta.solutionCode}</code></pre>
              </div>
            )}
            {mode === 'problem' && ir?.meta && (
              <MetadataPanel meta={ir.meta} />
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 min-h-[300px]">
                <Visualizer snapshot={snapshot} ir={ir} />
            </div>
            {error && <div className="mt-4 bg-red-100 dark:bg-red-900/40 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg" role="alert">{error}</div>}
            <ExplanationPanel steps={ir?.steps || []} currentIndex={currentStepIndex} />
            <Controls animator={animatorRef.current} />
          </div>
        </main>
      </div>
    </div>
  );
}

