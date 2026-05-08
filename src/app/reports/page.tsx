"use client";

import Layout from '@/components/Layout';
import { Download } from 'lucide-react';
import { useEffect, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export default function ReportsPage() {
  const [datasets, setDatasets] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [datasetId, setDatasetId] = useState<string | null>(null);
  const [modelId, setModelId] = useState<string | null>(null);
  const [report, setReport] = useState<any | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/datasets`).then((r) => r.json()).then(setDatasets).catch(() => setDatasets([]));
    fetch(`${API_BASE}/models`).then((r) => r.json()).then(setModels).catch(() => setModels([]));
  }, []);

  async function generate() {
    if (!datasetId) return alert('Select a dataset');
    const fd = new FormData();
    fd.append('dataset_id', datasetId);
    if (modelId) fd.append('model_id', modelId);
    const res = await fetch(`${API_BASE}/reports/generate`, { method: 'POST', body: fd });
    const data = await res.json();
    setReport(data);
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <div className="flex gap-3 items-center">
            <select value={datasetId ?? ''} onChange={(e) => setDatasetId(e.target.value)} className="p-2 border rounded bg-white dark:bg-gray-700">
              <option value="">Select dataset</option>
              {datasets.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={modelId ?? ''} onChange={(e) => setModelId(e.target.value)} className="p-2 border rounded bg-white dark:bg-gray-700">
              <option value="">Optional: select model</option>
              {models.map((m) => <option key={m.id} value={m.id}>{m.algorithm} ({m.id.slice(0,6)})</option>)}
            </select>
            <button onClick={generate} className="flex items-center space-x-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg">
              <Download size={16} />
              <span>Generate Report</span>
            </button>
          </div>
        </div>

        {report && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Report Generated</h3>
            <p className="text-gray-600">ID: {report.id}</p>
            <p className="text-gray-600">Status: {report.status}</p>
          </div>
        )}
      </div>
    </Layout>
  );
}