export function buildInterpretPrompt(userText, exampleInput = null) {
  return `You are a deterministic assistant that converts a natural language description of a programming problem into:
  1) a strict JSON animation trace for data structure visualization, and
  2) a concise, working reference code solution, and
  3) detailed problem metadata for UI display.

Description:
${userText}

INSTRUCTIONS:
1) Output only valid JSON following this schema: {"meta":{...}, "steps":[{id, action, desc, snapshot, duration_ms}]}. Do not output any extra commentary.
2) The snapshot must include the full visible state of all data structures used. Use these fields where appropriate: array|arr, stack, queue, map, linkedList, tree, graph, pointers.
3) Use actions from this set: compare, swap, put, get, push, pop, enqueue, dequeue, insert_node, delete_node, edge_add, edge_remove, highlight, return, custom.
4) Durations should be between 400 and 1200 ms.
5) Add to meta the following fields:
   - structure: string (primary data structure)
   - language: string (e.g. "java"|"python"|"cpp")
   - solutionCode: string (minimal, correct, idiomatic implementation; no markdown fences)
   - dataStructuresUsed: string[] (subset of ["Array","Stack","Queue","Graph","Tree","Linked List","Map"])
   - loops: { total: number, breakdown: [{ type: "for"|"while"|"do-while", count: number }] }
   - variablesTrace: { [varName: string]: [{ stepId: number, value: any }] } (track important variable value changes step-by-step using step ids)
   - functions: { total: number, names: string[] }

Now produce the JSON trace for the description above:`;
}

export function buildTracePrompt(code, language = 'java', exampleInput = null) {
  return `You are a deterministic assistant that converts source code (language: ${language}) into a strict JSON animation trace with detailed metadata.

CODE:
${code}

INSTRUCTIONS:
- Output only valid JSON following the schema: {"meta":..., "steps":[{id, action, desc, snapshot, duration_ms}]}.
- snapshot must include all DS state: arrays (arr), map, stack, queue, linkedList, tree, graph when used.
- Use id fields in linkedList and tree nodes to preserve identity between steps.
- Keep descriptions short and step durations between 400 and 1200 ms.
- If the code depends on input variables, prefer to use an exampleInput passed by the caller (if available).
- Populate meta with:
   - structure: string (primary data structure)
   - language: string
   - dataStructuresUsed: string[] (subset of ["Array","Stack","Queue","Graph","Tree","Linked List","Map"])
   - loops: { total: number, breakdown: [{ type: "for"|"while"|"do-while", count: number }] }
   - variablesTrace: { [varName: string]: [{ stepId: number, value: any }] }
   - functions: { total: number, names: string[] }

Example for Two Sum in Java (brief):
{
  "meta": {
    "structure":"array",
    "initial":{"arr":[2,7,11,15],"target":9},
    "language":"java",
    "dataStructuresUsed":["Array","Map"],
    "loops": {"total":1, "breakdown":[{"type":"for","count":1}]},
    "variablesTrace": {"i":[{"stepId":1,"value":0},{"stepId":3,"value":1}], "num":[{"stepId":1,"value":2},{"stepId":3,"value":7}]},
    "functions": {"total":1, "names":["twoSum"]}
  },
  "steps":[
    {"id":1,"action":"highlight","desc":"i=0 num=2","snapshot":{"arr":[2,7,11,15],"map":{},"pointers":{"i":0}},"duration_ms":700},
    {"id":2,"action":"put","desc":"map.put(2,0)","snapshot":{"arr":[2,7,11,15],"map":{"2":0}},"duration_ms":700},
    {"id":3,"action":"highlight","desc":"i=1 num=7 moreNeeded=2","snapshot":{"arr":[2,7,11,15],"map":{"2":0},"pointers":{"i":1}},"duration_ms":700},
    {"id":4,"action":"return","desc":"found complement -> return [0,1]","snapshot":{"arr":[2,7,11,15],"map":{"2":0},"pointers":{"i":1}},"duration_ms":900}
  ]
}

Now output the JSON trace.`;
}

