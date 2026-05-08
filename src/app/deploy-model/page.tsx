"use client";

import Layout from '@/components/Layout';
import { Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export default function DeployModelPage() {
  const [models, setModels] = useState<any[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [endpoint, setEndpoint] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/models`).then((r) => r.json()).then(setModels).catch(() => setModels([]));
  }, []);

  async function deploy() {
    if (!selected) return alert('Select a model');
    const res = await fetch(`${API_BASE}/models/${selected}/deploy`, { method: 'POST' });
    const data = await res.json();
    setEndpoint(data.endpoint || null);
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Deploy Model</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Model Deployment</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Model</label>
              <select value={selected ?? ''} onChange={(e) => setSelected(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                <option value="">Select model</option>
                {models.map((m) => <option key={m.id} value={m.id}>{m.algorithm} ({m.id.slice(0,6)})</option>)}
              </select>
            </div>
            <button onClick={deploy} className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">Deploy as API</button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">API Endpoint</h2>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={endpoint ?? 'No endpoint deployed'}
              readOnly
              className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700"
            />
            <button className="p-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600">
              <Copy size={20} />
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}