"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import apiFetch from '@/lib/apiFetch';

export default function DataPreprocessingPage() {
  const router = useRouter();
  const [activeProject, setActiveProject] = useState<{ id: string; name: string } | null>(null);
  const [datasets, setDatasets] = useState<any[]>([]);
  const [datasetId, setDatasetId] = useState<string | null>(null);
  const [handleMissing, setHandleMissing] = useState(true);
  const [missingMethod, setMissingMethod] = useState('drop');
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [normalize, setNormalize] = useState(false);
  const [normMethod, setNormMethod] = useState('standard');
  const [encodeCategorical, setEncodeCategorical] = useState(true);
  const [encodeMethod, setEncodeMethod] = useState('onehot');
  const [featureSelection, setFeatureSelection] = useState(false);
  const [featureMethod, setFeatureMethod] = useState('correlation');
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const ap = localStorage.getItem('activeProject');
    const parsed = ap ? JSON.parse(ap) : null;
    setActiveProject(parsed);
    const url = parsed ? `/projects/${parsed.id}/datasets` : '/datasets';
    apiFetch(url).then((r) => r.json()).then((d) => setDatasets(Array.isArray(d) ? d : [])).catch(() => setDatasets([]));
  }, []);

  async function applyPreprocessing() {
    if (!datasetId) return alert('Select a dataset');
    const steps = { handleMissing, missingMethod, removeDuplicates, normalize, normMethod, encodeCategorical, encodeMethod, featureSelection, featureMethod };
    const fd = new FormData();
    fd.append('dataset_id', datasetId);
    fd.append('steps', JSON.stringify(steps));
    if (activeProject) fd.append('project_id', activeProject.id);
    const res = await apiFetch(`/preprocess`, { method: 'POST', body: fd });
    const data = await res.json();
    setJobId(data.job_id);
    setStatus('queued');
    const poll = async () => {
      try {
        const s = await (await apiFetch(`/train/${data.job_id}/status`)).json();
        setStatus(s.status);
        if (s.status !== 'completed') setTimeout(poll, 1000);
      } catch {}
    };
    poll();
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Data Preprocessing</h1>
          {activeProject && (
            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg px-4 py-2">
              <span className="text-sm text-blue-700 dark:text-blue-300 font-medium">Project: {activeProject.name}</span>
              <button onClick={() => { localStorage.removeItem('activeProject'); setActiveProject(null); router.refresh(); }} className="text-blue-400 hover:text-blue-600 dark:hover:text-blue-200 text-xs ml-1">✕</button>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Preprocessing Steps</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dataset</label>
              <select value={datasetId ?? ''} onChange={(e) => setDatasetId(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white">
                <option value="">Select dataset</option>
                {(Array.isArray(datasets) ? datasets : []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              {activeProject && datasets.length === 0 && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">No datasets in this project yet. Upload one in AutoML.</p>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Handle Missing Values</span>
                <input type="checkbox" checked={handleMissing} onChange={(e) => setHandleMissing(e.target.checked)} className="rounded" />
              </div>
              <select disabled={!handleMissing} value={missingMethod} onChange={(e) => setMissingMethod(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white disabled:opacity-50">
                <option value="drop">Drop rows</option>
                <option value="mean">Fill with mean</option>
                <option value="median">Fill with median</option>
                <option value="mode">Fill with mode</option>
              </select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Remove Duplicates</span>
                <input type="checkbox" checked={removeDuplicates} onChange={(e) => setRemoveDuplicates(e.target.checked)} className="rounded" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Normalize / Standardize</span>
                <input type="checkbox" checked={normalize} onChange={(e) => setNormalize(e.target.checked)} className="rounded" />
              </div>
              <select disabled={!normalize} value={normMethod} onChange={(e) => setNormMethod(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white disabled:opacity-50">
                <option value="standard">Standard Scaler</option>
                <option value="minmax">Min-Max Scaler</option>
                <option value="robust">Robust Scaler</option>
              </select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Encode Categorical Data</span>
                <input type="checkbox" checked={encodeCategorical} onChange={(e) => setEncodeCategorical(e.target.checked)} className="rounded" />
              </div>
              <select disabled={!encodeCategorical} value={encodeMethod} onChange={(e) => setEncodeMethod(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white disabled:opacity-50">
                <option value="onehot">One-Hot Encoding</option>
                <option value="label">Label Encoding</option>
                <option value="ordinal">Ordinal Encoding</option>
              </select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Feature Selection</span>
                <input type="checkbox" checked={featureSelection} onChange={(e) => setFeatureSelection(e.target.checked)} className="rounded" />
              </div>
              <select disabled={!featureSelection} value={featureMethod} onChange={(e) => setFeatureMethod(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white disabled:opacity-50">
                <option value="correlation">Correlation</option>
                <option value="mutual_info">Mutual Information</option>
                <option value="chi2">Chi-Square</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <button onClick={applyPreprocessing} className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">
              Apply Preprocessing
            </button>
            {jobId && (
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Status: <span className={status === 'completed' ? 'text-green-600 dark:text-green-400 font-semibold' : ''}>{status}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
