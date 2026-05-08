"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import apiFetch from '@/lib/apiFetch';

export default function ModelEvaluationPage() {
  const [models, setModels] = useState<any[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<any | null>(null);

  useEffect(() => {
    apiFetch('/models').then((r) => r.json()).then((d) => setModels(Array.isArray(d) ? d : [])).catch(() => setModels([]));
  }, []);

  async function evaluate() {
    if (!selected) return alert('Select a model');
    const res = await apiFetch(`/models/${selected}/evaluate`);
    const data = await res.json();
    setMetrics(data.metrics || null);
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Model Evaluation</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <div className="flex items-center gap-4">
            <select value={selected ?? ''} onChange={(e) => setSelected(e.target.value)} className="p-2 border rounded bg-white dark:bg-gray-700">
              <option value="">Select model</option>
              {(Array.isArray(models) ? models : []).map((m) => <option key={m.id} value={m.id}>{m.algorithm} ({m.id.slice(0,6)})</option>)}
            </select>
            <button onClick={evaluate} className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded">Evaluate</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics ? (
            Object.entries(metrics).map(([k, v]: any) => (
              <div key={k} className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{k}</h3>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{String(v)}</p>
              </div>
            ))
          ) : (
            <div className="col-span-full text-gray-500">No evaluation selected</div>
          )}
        </div>
      </div>
    </Layout>
  );
}