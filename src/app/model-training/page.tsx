"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export default function ModelTrainingPage() {
  const [datasets, setDatasets] = useState<any[]>([]);
  const [datasetId, setDatasetId] = useState<string | null>(null);
  const [algorithm, setAlgorithm] = useState('random_forest');
  const [epochs, setEpochs] = useState(10);
  const [jobId, setJobId] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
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
        const l = await (await fetch(`${API_BASE}/train/${jobId}/logs`)).json();
        if (!mounted) return;
        setStatus(s.status);
        setLogs(l.logs || []);
        if (s.status !== 'completed') setTimeout(poll, 1000);
      } catch (err) {
        if (!mounted) return;
      }
    };
    poll();
    return () => { mounted = false; };
  }, [jobId]);

  async function startTraining() {
    if (!datasetId) return alert('Select a dataset');
    const fd = new FormData();
    fd.append('dataset_id', datasetId);
    fd.append('algorithm', algorithm);
    fd.append('epochs', String(epochs));
    const res = await fetch(`${API_BASE}/train`, { method: 'POST', body: fd });
    const data = await res.json();
    setJobId(data.job_id);
    setLogs([]);
    setStatus('queued');
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Model Training</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Training Configuration</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dataset</label>
                <select value={datasetId ?? ''} onChange={(e) => setDatasetId(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                  <option value="">Select dataset</option>
                  {datasets.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Algorithm</label>
                <select value={algorithm} onChange={(e) => setAlgorithm(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                  <option value="linear_regression">Linear Regression</option>
                  <option value="logistic_regression">Logistic Regression</option>
                  <option value="random_forest">Random Forest</option>
                  <option value="xgboost">XGBoost</option>
                  <option value="svm">SVM</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Epochs</label>
                <input type="number" value={epochs} onChange={(e) => setEpochs(Number(e.target.value))} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700" />
              </div>
              <button onClick={startTraining} className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-white py-3 px-4 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">Start Training</button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Training Progress</h2>
            <div className="space-y-4">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full" style={{ width: status === 'completed' ? '100%' : '30%' }}></div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Status: {status ?? 'idle'}</p>
            </div>
            <div className="mt-4">
              <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">Training Logs</h3>
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg h-48 overflow-y-auto text-sm font-mono">
                {logs.length === 0 ? <div className="text-gray-500">No logs yet</div> : logs.map((l, i) => <div key={i}>{l}</div>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}