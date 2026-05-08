"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';
import apiFetch from '@/lib/apiFetch';

export default function AutoMLPage() {
  const [datasets, setDatasets]       = useState<any[]>([]);
  const [datasetId, setDatasetId]     = useState<string | null>(null);
  const [columns, setColumns]         = useState<string[]>([]);
  const [targetColumn, setTargetColumn] = useState('');
  const [jobId, setJobId]             = useState<string | null>(null);
  const [status, setStatus]           = useState<string | null>(null);
  const [logs, setLogs]               = useState<string[]>([]);
  const [bestModel, setBestModel]     = useState<any | null>(null);

  useEffect(() => {
    apiFetch('/datasets').then((r) => r.json()).then((d) => setDatasets(Array.isArray(d) ? d : [])).catch(() => setDatasets([]));
  }, []);

  useEffect(() => {
    if (!datasetId) { setColumns([]); setTargetColumn(''); return; }
    apiFetch(`/datasets/${datasetId}/columns`)
      .then((r) => r.json())
      .then((d) => {
        setColumns(d.columns || []);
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
        if (s.status === 'completed' && s.model_id) {
          const models = await (await apiFetch('/models')).json();
          if (!mounted) return;
          const m = models.find((x: any) => x.id === s.model_id);
          if (m) setBestModel(m);
        } else if (s.status !== 'failed') {
          setTimeout(poll, 1000);
        }
      } catch { if (!mounted) return; }
    };
    poll();
    return () => { mounted = false; };
  }, [jobId]);

  async function runAutoML() {
    if (!datasetId) return alert('Select a dataset');
    setBestModel(null);
    setLogs([]);
    const fd = new FormData();
    fd.append('dataset_id', datasetId);
    fd.append('algorithm', 'automl');
    fd.append('epochs', '5');
    if (targetColumn) fd.append('target_column', targetColumn);
    const res = await apiFetch('/train', { method: 'POST', body: fd });
    const data = await res.json();
    setJobId(data.job_id);
    setStatus('queued');
  }

  const isRunning = status === 'running' || status === 'queued';
  const bestName  = bestModel ? bestModel.algorithm?.replace('automl:', '') : '—';
  const accuracy  = bestModel ? Object.entries(bestModel.metrics || {}).find(([k]) => k === 'accuracy' || k === 'r2_score') : null;
  const scoreLabel = accuracy ? `${(Number(accuracy[1]) * 100).toFixed(1)}%` : '—';
  const allScores: Record<string, number> = bestModel?.metrics?.all_scores ?? {};

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AutoML</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">One-Click AutoML</h2>
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Dataset</label>
              <select value={datasetId ?? ''} onChange={(e) => setDatasetId(e.target.value)} className="p-2 border rounded bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600">
                <option value="">Select dataset</option>
                {(Array.isArray(datasets) ? datasets : []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            {columns.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Target Column</label>
                <select value={targetColumn} onChange={(e) => setTargetColumn(e.target.value)} className="p-2 border rounded bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600">
                  {columns.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            )}
            <button onClick={runAutoML} disabled={isRunning} className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-2.5 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all disabled:opacity-60">
              {isRunning ? 'Running…' : 'Run AutoML'}
            </button>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Status: <span className={status === 'completed' ? 'text-green-600 dark:text-green-400 font-semibold' : status === 'failed' ? 'text-red-500 font-semibold' : ''}>{status ?? 'idle'}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Best Model</h3>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{bestName}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Best Score</h3>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{scoreLabel}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Task Type</h3>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 capitalize">{bestModel?.task_type ?? '—'}</p>
          </div>
        </div>

        {/* AutoML comparison table */}
        {Object.keys(allScores).length > 0 && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Algorithm Comparison (CV Score)</h2>
            <div className="space-y-3">
              {Object.entries(allScores).sort(([,a],[,b]) => b - a).map(([name, score]) => (
                <div key={name} className="flex items-center gap-3">
                  <span className="w-36 text-sm text-gray-700 dark:text-gray-300 flex-shrink-0">{name}</span>
                  <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all ${name === bestName ? 'bg-gradient-to-r from-cyan-400 to-blue-500' : 'bg-blue-300 dark:bg-blue-700'}`}
                      style={{ width: `${Math.max(0, Math.min(100, score * 100))}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 w-14 text-right">{(score * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Log console */}
        {logs.length > 0 && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">AutoML Logs</h2>
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg h-40 overflow-y-auto text-sm font-mono">
              {logs.map((l, i) => (
                <div key={i} className={l.startsWith('ERROR') ? 'text-red-500' : l.startsWith('Best') ? 'text-green-600 dark:text-green-400 font-semibold' : ''}>{l}</div>
              ))}
            </div>
          </div>
        )}

        {/* Model details */}
        {bestModel && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Model Metrics</h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(bestModel.metrics || {}).filter(([k]) => k !== 'all_scores').map(([k, v]) => (
                <span key={k} className="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm font-medium">
                  {k}: {typeof v === 'number' ? v.toFixed(4) : String(v)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
