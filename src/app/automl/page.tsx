"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export default function AutoMLPage() {
  const [datasets, setDatasets] = useState<any[]>([]);
  const [datasetId, setDatasetId] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/datasets`).then((r) => r.json()).then(setDatasets).catch(() => setDatasets([]));
  }, []);

  useEffect(() => {
    if (!jobId) return;
    let mounted = true;
    const poll = async () => {
      try {
        const s = await (await fetch(`${API_BASE}/train/${jobId}/status`)).json();
        if (!mounted) return;
        setStatus(s.status);
        if (s.status !== 'completed') setTimeout(poll, 1000);
      } catch (err) {}
    };
    poll();
    return () => { mounted = false; };
  }, [jobId]);

  async function runAutoML() {
    if (!datasetId) return alert('Select a dataset');
    const fd = new FormData();
    fd.append('dataset_id', datasetId);
    fd.append('algorithm', 'automl');
    fd.append('epochs', '1');
    const res = await fetch(`${API_BASE}/train`, { method: 'POST', body: fd });
    const data = await res.json();
    setJobId(data.job_id);
    setStatus('queued');
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AutoML</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">One-Click AutoML</h2>
          <div className="flex gap-4 items-center">
            <select value={datasetId ?? ''} onChange={(e) => setDatasetId(e.target.value)} className="p-2 border rounded bg-white dark:bg-gray-700">
              <option value="">Select dataset</option>
              {datasets.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <button onClick={runAutoML} className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-lg">Run AutoML</button>
            <div className="text-sm text-gray-600">Status: {status ?? 'idle'}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Best Model</h3>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">XGBoost</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Accuracy Score</h3>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">95.2%</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Training Time</h3>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">2.5 min</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Selected Features</h2>
          <div className="flex flex-wrap gap-2">
            <span className="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm">Feature 1</span>
            <span className="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm">Feature 2</span>
            <span className="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm">Feature 3</span>
          </div>
        </div>
      </div>
    </Layout>
  );
}