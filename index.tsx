
import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

function Root() {
  const [apiKey, setApiKey] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("gemini_api_key");
    if (stored) setApiKey(stored);
  }, []);

  if (!apiKey) {
    return <ApiKeyScreen onSave={setApiKey} />;
  }

  return <App apiKey={apiKey} />;
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
function ApiKeyScreen({ onSave }: { onSave: (key: string) => void }) {
  const [value, setValue] = useState("");

  return (
    <div style={{ padding: 24, maxWidth: 500 }}>
      <h2>Enter your Gemini API key</h2>

      <input
        type="password"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        style={{ width: "100%", padding: 8 }}
      />

      <button
        onClick={() => {
          localStorage.setItem("gemini_api_key", value);
          onSave(value);
        }}
        style={{ marginTop: 12 }}
      >
        Save
      </button>

      <p style={{ fontSize: 12, marginTop: 12 }}>
        Your key is stored only in your browser and never sent to our servers.
      </p>
    </div>
  );
}