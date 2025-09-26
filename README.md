DS-GenAI — Full Project (React + Vite + Tailwind + Node)
This project accepts a problem statement or code, calls a GenAI model (Gemini or OpenAI) to produce a step-by-step animation plan (the IR), and plays it in the frontend using React + Vite + Tailwind.

Quick Start
Download the project files and open two separate terminal windows, one for the frontend and one for the server.

Server (Backend API + LLM Proxy)
The server acts as a proxy to the GenAI models to keep your API keys secure.

cd ds-genai/server
npm install

# The .env file has been pre-filled.
# You can edit it to switch to OpenAI if you prefer.
node index.js

The server will start on http://localhost:4000 by default.

Frontend (React App)
The frontend provides the user interface for inputting problems/code and viewing the animation.

cd ds-genai/frontend
npm install
npm run dev

Open your browser and navigate to http://localhost:5173.

How to Use
Open the application in your browser.

Choose whether you are providing a "Problem" (natural language) or "Code".

Enter your problem description or paste your code (Java, Python, C++) into the editor.

Click "Run".

The application will call the backend, which in turn calls the GenAI model to get a JSON trace.

The frontend will then animate the trace in the visualizer panel.