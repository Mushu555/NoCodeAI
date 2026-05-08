"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import apiFetch from '@/lib/apiFetch';

export default function ModelTrainingPage() {
  const router = useRouter();
  const [activeProject, setActiveProject] = useState<{ id: string; name: string } | null>(null);
  const [datasets, setDatasets]     = useState<any[]>([]);
  const [datasetId, setDatasetId]   = useState<string | null>(null);
  const [columns, setColumns]       = useState<string[]>([]);
  const [targetColumn, setTargetColumn] = useState('');
  const [algorithm, setAlgorithm]   = useState('random_forest');
  const [epochs, setEpochs]         = useState(10);
  const [jobId, setJobId]           = useState<string | null>(null);
  const [logs, setLogs]             = useState<string[]>([]);
  const [status, setStatus]         = useState<string | null>(null);
  const [trainedModelId, setTrainedModelId] = useState<string | null>(null);

  useEffect(() => {
    const ap = localStorage.getItem('activeProject');
    const parsed = ap ? JSON.parse(ap) : null;
    setActiveProject(parsed);
    const url = parsed ? `/projects/${parsed.id}/datasets` : '/datasets';
    apiFetch(url).then((r) => r.json()).then((d) => setDatasets(Array.isArray(d) ? d : [])).catch(() => setDatasets([]));
  }, []);

  // When dataset changes, fetch its columns
  useEffect(() => {
    if (!datasetId) { setColumns([]); setTargetColumn(''); return; }
    apiFetch(`/datasets/${datasetId}/columns`)
      .then((r) => r.json())
      .then((d) => {
        setColumns(d.columns || []);
        // default to last column as target
        if (d.columns?.length) setTargetColumn(d.columns[d.columns.length - 1]);
      })
      .catch(() => setColumns([]));
  }, [datasetId]);

  useEffect(() => {
    if (!jobId) return;
    let mounted = true;
    const poll = async () => {
      try {
        const s = await (await apiFetch(`/train/${jobId}/status`)).json();
        const l = await (await apiFetch(`/train/${jobId}/logs`)).json();
        if (!mounted) return;
        setStatus(s.status);
        setLogs(l.logs || []);
        if (s.model_id) setTrainedModelId(s.model_id);
        if (s.status !== 'completed' && s.status !== 'failed') setTimeout(poll, 1000);
      } catch { if (!mounted) return; }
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
    if (targetColumn) fd.append('target_column', targetColumn);
    if (activeProject) fd.append('project_id', activeProject.id);
    const res = await apiFetch('/train', { method: 'POST', body: fd });
    const data = await res.json();
    setJobId(data.job_id);
    setLogs([]);
    setStatus('queued');
    setTrainedModelId(null);
  }

  const progress =
    status === 'completed' ? 100
    : status === 'failed' ? 100
    : status === 'running' && logs.length > 0 ? Math.min(90, Math.round((logs.length / (epochs + 4)) * 100))
    : status === 'queued' ? 5
    : 0;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Model Training</h1>
          {activeProject && (
            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg px-4 py-2">
              <span className="text-sm text-blue-700 dark:text-blue-300 font-medium">Project: {activeProject.name}</span>
              <button onClick={() => { localStorage.removeItem('activeProject'); setActiveProject(null); router.refresh(); }} className="text-blue-400 hover:text-blue-600 dark:hover:text-blue-200 text-xs ml-1">✕</button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Training Configuration</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dataset</label>
                <select value={datasetId ?? ''} onChange={(e) => setDatasetId(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white">
                  <option value="">Select dataset</option>
                  {(Array.isArray(datasets) ? datasets : []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>

              {columns.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Column <span className="text-xs text-gray-400">(what to predict)</span></label>
                  <select value={targetColumn} onChange={(e) => setTargetColumn(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white">
                    {columns.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Algorithm</label>
                <select value={algorithm} onChange={(e) => setAlgorithm(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white">
                  <option value="random_forest">Random Forest</option>
                  <option value="logistic_regression">Logistic Regression</option>
                  <option value="linear_regression">Linear Regression</option>
                  <option value="gradient_boosting">Gradient Boosting</option>
                  <option value="decision_tree">Decision Tree</option>
                  <option value="svm">SVM</option>
                  <option value="xgboost">XGBoost</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Estimators <span className="text-xs text-gray-400">({epochs * 5} trees / iterations)</span>
                </label>
                <input type="number" min={1} max={100} value={epochs} onChange={(e) => setEpochs(Number(e.target.value))} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white" />
              </div>

              <button onClick={startTraining} disabled={status === 'running' || status === 'queued'} className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-white py-3 px-4 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all disabled:opacity-60">
                {status === 'running' || status === 'queued' ? 'Training…' : 'Start Training'}
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Training Progress</h2>
            <div className="space-y-3">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${status === 'failed' ? 'bg-red-500' : 'bg-gradient-to-r from-blue-500 to-purple-600'}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Status: <span className={status === 'completed' ? 'text-green-600 dark:text-green-400 font-semibold' : status === 'failed' ? 'text-red-500 font-semibold' : ''}>{status ?? 'idle'}</span>
              </p>
            </div>

            {/* Real metrics display */}
            {trainedModelId && status === 'completed' && (() => {
              const lastMetricLog = logs.find(l => l.startsWith('Metrics:'));
              return lastMetricLog ? (
                <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <p className="text-sm font-semibold text-green-700 dark:text-green-400 mb-1">Training Complete</p>
                  <p className="text-xs text-green-600 dark:text-green-500 font-mono">{lastMetricLog}</p>
                </div>
              ) : null;
            })()}

            <div className="mt-4">
              <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">Training Logs</h3>
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg h-48 overflow-y-auto text-sm font-mono">
                {logs.length === 0
                  ? <div className="text-gray-500">No logs yet</div>
                  : logs.map((l, i) => (
                    <div key={i} className={l.startsWith('ERROR') ? 'text-red-500' : l.startsWith('Metrics') ? 'text-green-600 dark:text-green-400 font-semibold' : ''}>{l}</div>
                  ))
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
