"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import apiFetch from '@/lib/apiFetch';

export default function FeatureImportancePage() {
  const [models, setModels] = useState<any[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [importance, setImportance] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    apiFetch('/models').then((r) => r.json()).then((d) => setModels(Array.isArray(d) ? d : [])).catch(() => setModels([]));
  }, []);

  async function loadImportance() {
    if (!selected) return alert('Select a model');
    const res = await apiFetch(`/models/${selected}/feature-importance`);
    const data = await res.json();
    setImportance(data.feature_importance || null);
  }

  const chartData = importance ? Object.entries(importance).map(([k, v]) => ({ feature: k, importance: v })) : [];

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Feature Importance</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Feature Importance Chart</h2>
            <div className="flex space-x-2">
              <select value={selected ?? ''} onChange={(e) => setSelected(e.target.value)} className="p-2 rounded bg-white dark:bg-gray-700">
                <option value="">Select model</option>
                {(Array.isArray(models) ? models : []).map((m) => <option key={m.id} value={m.id}>{m.algorithm} ({m.id.slice(0,6)})</option>)}
              </select>
              <button onClick={loadImportance} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded text-sm">Load</button>
            </div>
          </div>
          <div className="bg-gray-100 dark:bg-gray-700 h-64 flex items-center justify-center rounded-lg">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="feature" type="category" />
                  <Tooltip />
                  <Bar dataKey="importance" fill="#3182ce" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">No feature importance loaded</p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}