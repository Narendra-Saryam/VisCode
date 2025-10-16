import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { buildInterpretPrompt, buildTracePrompt } from './prompts.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const PORT = process.env.PORT || 4000;

// Generic LLM caller that supports OpenAI-style chat and Google Generative Language (Gemini)
async function callLLM(promptText) {
  const provider = (process.env.LLM_PROVIDER || 'gemini').toLowerCase();

  if (provider === 'openai') {
    const url = 'https://api.openai.com/v1/chat/completions';
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set');
    }
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'user', content: promptText }],
        max_tokens: 8192,
        temperature: 0
      })
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`OpenAI API request failed (${res.status}): ${errText.slice(0, 500)}`);
    }
    const j = await res.json();
    return j?.choices?.[0]?.message?.content ?? JSON.stringify(j);
  }

  // Default: Gemini (Google Generative Language API)
  if (provider === 'gemini') {
    // Ensure model does not duplicate the "models/" path segment
    const rawModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    // Strip leading 'models/' and unsupported version suffixes like '-001' or '-002'
    const sanitizedModel = rawModel
      .replace(/^models\//, '')
      .replace(/-(001|002)$/i, '');
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not set');
    }
    const baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
    const makeUrl = (modelName) => `${baseUrl}/${modelName}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const body = {
        contents: [{
            parts: [{ text: promptText }]
        }],
        generationConfig: {
            temperature: 0,
            maxOutputTokens: 8192
        }
    };

    const res = await fetch(makeUrl(sanitizedModel), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    
    if (!res.ok) {
      const errorBody = await res.text().catch(() => '');
      console.error("Gemini API Error:", errorBody);
      // If model not found, retry once with a safe public default
      if (res.status === 404 && sanitizedModel !== 'gemini-1.5-flash') {
        const retry = await fetch(makeUrl('gemini-1.5-flash'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        if (!retry.ok) {
          const retryBody = await retry.text().catch(() => '');
          throw new Error(`Gemini API request failed (${retry.status}): ${retryBody.slice(0, 500)}`);
        }
        const j = await retry.json();
        const candidate = j?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!candidate) {
          console.error("Invalid response structure from Gemini:", JSON.stringify(j, null, 2));
          return JSON.stringify(j);
        }
        return candidate;
      }
      throw new Error(`Gemini API request failed (${res.status}): ${errorBody.slice(0, 500)}`);
    }

    const j = await res.json();
    // Do not force a token-limit error here; let provider limits apply naturally
    // Check for valid response structure
    const candidate = j?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidate) {
      // Check if we have a role-only response
      if (j?.candidates?.[0]?.content?.role) {
        throw new Error('Received incomplete response from Gemini API. Please try again.');
      }
      console.error("Invalid response structure from Gemini:", JSON.stringify(j, null, 2));
      throw new Error('Invalid or unexpected response structure from Gemini API');
    }
    return candidate;
  }

  throw new Error('Unsupported LLM_PROVIDER set in .env');
}

// Basic JSON extraction helper: if model prints extra text try to extract first JSON block
function extractJSON(text) {
  try {
    // Look for ```json ... ``` markdown and extract content
    const match = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      return JSON.parse(match[1]);
    }

    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      const jtext = text.slice(start, end + 1);
      return JSON.parse(jtext);
    }
    return JSON.parse(text);
  } catch (err) {
    console.error("LLM Response Text (Failed to parse JSON):", text);
    throw new Error('Failed to parse JSON from LLM response: ' + err.message);
  }
}

app.post('/api/interpret', async (req, res) => {
  try {
    const { input, exampleInput } = req.body;
    if (!input) return res.status(400).json({ error: 'input is required' });
    
    // No explicit input length cap here

    const prompt = buildInterpretPrompt(input, exampleInput);
    const raw = await callLLM(prompt);
    const json = extractJSON(raw);
    return res.json({ success: true, ir: json });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/trace', async (req, res) => {
  try {
    const { code, language, exampleInput } = req.body;
    if (!code) return res.status(400).json({ error: 'code is required' });
    
    // No explicit code length cap here

    const prompt = buildTracePrompt(code, language || 'java', exampleInput);
    const raw = await callLLM(prompt);
    const json = extractJSON(raw);
    return res.json({ success: true, ir: json });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`DS-GenAI server running on http://localhost:${PORT}`);
});

