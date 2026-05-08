"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export default function DataPreprocessingPage() {
  const [datasets, setDatasets] = useState<any[]>([]);
  const [datasetId, setDatasetId] = useState<string | null>(null);
  const [steps, setSteps] = useState({ dropRows: true, fillMean: false, removeDuplicates: true });
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/datasets`).then((r) => r.json()).then(setDatasets).catch(() => setDatasets([]));
  }, []);

  async function applyPreprocessing() {
    if (!datasetId) return alert('Select a dataset');
    const fd = new FormData();
    fd.append('dataset_id', datasetId);
    fd.append('steps', JSON.stringify(steps));
    const res = await fetch(`${API_BASE}/preprocess`, { method: 'POST', body: fd });
    const data = await res.json();
    setJobId(data.job_id);
    setStatus('queued');
    // poll
    const poll = async () => {
      const s = await (await fetch(`${API_BASE}/train/${data.job_id}/status`)).json();
      setStatus(s.status);
      if (s.status !== 'completed') setTimeout(poll, 1000);
    };
    poll();
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Data Preprocessing</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Preprocessing Steps</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dataset</label>
              <select value={datasetId ?? ''} onChange={(e) => setDatasetId(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                <option value="">Select dataset</option>
                {datasets.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Handle Missing Values</span>
                <input type="checkbox" checked={steps.dropRows} onChange={(e) => setSteps(s => ({...s, dropRows: e.target.checked}))} className="rounded" />
              </div>
              <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                <option>Drop rows</option>
                <option>Fill with mean</option>
                <option>Fill with median</option>
                <option>Fill with mode</option>
              </select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Remove Duplicates</span>
                <input type="checkbox" checked={steps.removeDuplicates} onChange={(e) => setSteps(s => ({...s, removeDuplicates: e.target.checked}))} className="rounded" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Normalize/Standardize</span>
                <input type="checkbox" className="rounded" />
              </div>
              <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                <option>Standard Scaler</option>
                <option>Min-Max Scaler</option>
                <option>Robust Scaler</option>
              </select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Encode Categorical Data</span>
                <input type="checkbox" defaultChecked className="rounded" />
              </div>
              <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                <option>One-Hot Encoding</option>
                <option>Label Encoding</option>
                <option>Ordinal Encoding</option>
              </select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Feature Selection</span>
                <input type="checkbox" className="rounded" />
              </div>
              <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                <option>Correlation</option>
                <option>Mutual Information</option>
                <option>Chi-Square</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <button onClick={applyPreprocessing} className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">Apply Preprocessing</button>
            {jobId && <span className="ml-4">Job: {jobId} — Status: {status}</span>}
          </div>
        </div>
      </div>
    </Layout>
  );
}