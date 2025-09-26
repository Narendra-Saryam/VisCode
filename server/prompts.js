export function buildInterpretPrompt(userText, exampleInput = null) {
  return `You are a deterministic assistant that converts a natural language description of a programming problem into a strict JSON animation trace for data structure visualization.

Description:
${userText}

INSTRUCTIONS:
1) Output only valid JSON following this schema: {"meta":{...}, "steps":[{id, action, desc, snapshot, duration_ms}]}. Do not output any extra commentary.
2) The snapshot must include the full visible state of all data structures used. Use these fields where appropriate: array|arr, stack, queue, map, linkedList, tree, graph, pointers.
3) Use actions from this set: compare, swap, put, get, push, pop, enqueue, dequeue, insert_node, delete_node, edge_add, edge_remove, highlight, return, custom.
4) Durations should be between 400 and 1200 ms.
5) Provide an example trace for clarity.



Now produce the JSON trace for the description above:
`;
}

export function buildTracePrompt(code, language = 'java', exampleInput = null) {
  return `You are a deterministic assistant that converts source code (language: ${language}) into a strict JSON animation trace.

CODE:
${code}

INSTRUCTIONS:
- Output only valid JSON following the schema: {"meta":..., "steps":[{id, action, desc, snapshot, duration_ms}]}.
- snapshot must include all DS state: arrays (arr), map, stack, queue, linkedList, tree, graph when used.
- Use id fields in linkedList and tree nodes to preserve identity between steps.
- Keep descriptions short and step durations between 400 and 1200 ms.
- If the code depends on input variables, prefer to use an exampleInput passed by the caller (if available).

Example for Two Sum in Java (brief):
{
  "meta": {"structure":"array","initial":{"arr":[2,7,11,15],"target":9},"language":"java"},
  "steps":[
    {"id":1,"action":"highlight","desc":"i=0 num=2","snapshot":{"arr":[2,7,11,15],"map":{},"pointers":{"i":0}},"duration_ms":700},
    {"id":2,"action":"put","desc":"map.put(2,0)","snapshot":{"arr":[2,7,11,15],"map":{"2":0}},"duration_ms":700},
    {"id":3,"action":"highlight","desc":"i=1 num=7 moreNeeded=2","snapshot":{"arr":[2,7,11,15],"map":{"2":0},"pointers":{"i":1}},"duration_ms":700},
    {"id":4,"action":"return","desc":"found complement -> return [0,1]","snapshot":{"arr":[2,7,11,15],"map":{"2":0},"pointers":{"i":1}},"duration_ms":900}
  ]
}

Now output the JSON trace.`;
}

