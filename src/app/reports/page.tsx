"use client";

import Layout from '@/components/Layout';
import { Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import apiFetch from '@/lib/apiFetch';

export default function ReportsPage() {
  const [datasets, setDatasets] = useState<any[]>([]);
  const [models, setModels]     = useState<any[]>([]);
  const [datasetId, setDatasetId] = useState<string | null>(null);
  const [modelId, setModelId]     = useState<string | null>(null);
  const [report, setReport]       = useState<any | null>(null);
  const [loading, setLoading]     = useState(false);

  useEffect(() => {
    apiFetch('/datasets').then((r) => r.json()).then((d) => setDatasets(Array.isArray(d) ? d : [])).catch(() => setDatasets([]));
    apiFetch('/models').then((r) => r.json()).then((d) => setModels(Array.isArray(d) ? d : [])).catch(() => setModels([]));
  }, []);

  async function generate() {
    if (!datasetId) return alert('Select a dataset');
    setLoading(true);
    const fd = new FormData();
    fd.append('dataset_id', datasetId);
    if (modelId) fd.append('model_id', modelId);
    const res = await apiFetch('/reports/generate', { method: 'POST', body: fd });
    const data = await res.json();
    setReport(data);
    setLoading(false);
  }

  const ds  = report?.dataset;
  const mdl = report?.model;

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <div className="flex flex-wrap gap-3 items-center">
            <select value={datasetId ?? ''} onChange={(e) => setDatasetId(e.target.value)} className="p-2 border rounded bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600">
              <option value="">Select dataset</option>
              {(Array.isArray(datasets) ? datasets : []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={modelId ?? ''} onChange={(e) => setModelId(e.target.value)} className="p-2 border rounded bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600">
              <option value="">Optional: select model</option>
              {(Array.isArray(models) ? models : []).map((m) => <option key={m.id} value={m.id}>{m.algorithm} ({m.id.slice(0, 6)})</option>)}
            </select>
            <button onClick={generate} disabled={loading} className="flex items-center space-x-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg disabled:opacity-60">
              <Download size={16} />
              <span>{loading ? 'Generating…' : 'Generate Report'}</span>
            </button>
          </div>
        </div>

        {report && (
          <>
            {/* Dataset stats */}
            {ds && !ds.error && (
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
                <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Dataset Overview</h2>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {[
                    { label: 'Rows',      value: ds.rows },
                    { label: 'Columns',   value: ds.columns },
                    { label: 'Missing',   value: ds.total_missing },
                    { label: 'Duplicates', value: ds.duplicate_rows },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg text-center">
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">{label}</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                    </div>
                  ))}
                </div>

                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Column Types</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-700">
                        <th className="px-4 py-2 text-left text-gray-500 dark:text-gray-400">Column</th>
                        <th className="px-4 py-2 text-left text-gray-500 dark:text-gray-400">Type</th>
                        <th className="px-4 py-2 text-left text-gray-500 dark:text-gray-400">Missing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                      {ds.column_names?.map((col: string) => (
                        <tr key={col}>
                          <td className="px-4 py-2 font-mono text-gray-900 dark:text-white">{col}</td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{ds.dtypes?.[col]}</td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{ds.missing_values?.[col]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {ds.numeric_stats && Object.keys(ds.numeric_stats).length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Numeric Summary (describe)</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-gray-50 dark:bg-gray-700">
                            <th className="px-3 py-2 text-left text-gray-500 dark:text-gray-400">Stat</th>
                            {Object.keys(ds.numeric_stats).map((col) => (
                              <th key={col} className="px-3 py-2 text-left text-gray-500 dark:text-gray-400">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                          {['count', 'mean', 'std', 'min', '25%', '50%', '75%', 'max'].map((stat) => (
                            <tr key={stat}>
                              <td className="px-3 py-1.5 font-mono text-gray-700 dark:text-gray-300 font-semibold">{stat}</td>
                              {Object.values(ds.numeric_stats).map((colStats: any, i) => (
                                <td key={i} className="px-3 py-1.5 text-gray-600 dark:text-gray-400">
                                  {colStats?.[stat] != null ? Number(colStats[stat]).toFixed(3) : '—'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Model stats */}
            {mdl && (
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
                <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Model Performance</h2>
                <div className="mb-4 flex flex-wrap gap-2">
                  <span className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-3 py-1 rounded-full text-sm">{mdl.algorithm}</span>
                  <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm capitalize">{mdl.task_type}</span>
                  <span className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-3 py-1 rounded-full text-sm">Target: {mdl.target_column}</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  {Object.entries(mdl.metrics || {}).map(([k, v]) => (
                    <div key={k} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg text-center">
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">{k.replace('_', ' ')}</p>
                      <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{typeof v === 'number' ? v.toFixed(4) : String(v)}</p>
                    </div>
                  ))}
                </div>
                {Object.keys(mdl.feature_importance || {}).length > 0 && (
                  <>
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Feature Importance</h3>
                    <div className="space-y-2">
                      {Object.entries(mdl.feature_importance).sort(([,a],[,b]) => (b as number) - (a as number)).slice(0, 10).map(([feat, imp]) => (
                        <div key={feat} className="flex items-center gap-3">
                          <span className="text-xs text-gray-600 dark:text-gray-400 w-40 truncate flex-shrink-0">{feat}</span>
                          <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                            <div className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" style={{ width: `${(imp as number) * 100}%` }} />
                          </div>
                          <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 w-12 text-right">{((imp as number) * 100).toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            <p className="text-xs text-gray-400">Generated: {report.generated_at}</p>
          </>
        )}
      </div>
    </Layout>
  );
}
