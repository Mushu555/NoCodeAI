"use client";

import Layout from '@/components/Layout';
import { Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import apiFetch, { API_BASE } from '@/lib/apiFetch';

export default function DeployModelPage() {
  const router = useRouter();
  const [activeProject, setActiveProject] = useState<{ id: string; name: string } | null>(null);
  const [models, setModels]     = useState<any[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [deployInfo, setDeployInfo] = useState<any | null>(null);

  // prediction test
  const [featureInputs, setFeatureInputs] = useState<Record<string, string>>({});
  const [predResult, setPredResult]       = useState<any | null>(null);
  const [predLoading, setPredLoading]     = useState(false);

  useEffect(() => {
    const ap = localStorage.getItem('activeProject');
    const parsed = ap ? JSON.parse(ap) : null;
    setActiveProject(parsed);
    const url = parsed ? `/projects/${parsed.id}/models` : '/models';
    apiFetch(url).then((r) => r.json()).then((d) => setModels(Array.isArray(d) ? d : [])).catch(() => setModels([]));
  }, []);

  async function deploy() {
    if (!selected) return alert('Select a model');
    const res = await apiFetch(`/models/${selected}/deploy`, { method: 'POST' });
    const data = await res.json();
    setEndpoint(data.endpoint || null);
    setDeployInfo(data);
    // init feature inputs
    const inputs: Record<string, string> = {};
    (data.feature_names || []).slice(0, 10).forEach((f: string) => { inputs[f] = ''; });
    setFeatureInputs(inputs);
    setPredResult(null);
  }

  async function testPrediction() {
    if (!endpoint) return;
    setPredLoading(true);
    setPredResult(null);
    try {
      const body: Record<string, number | string> = {};
      Object.entries(featureInputs).forEach(([k, v]) => {
        body[k] = isNaN(Number(v)) ? v : Number(v);
      });
      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setPredResult(data);
    } catch (e: any) {
      setPredResult({ error: e.message });
    }
    setPredLoading(false);
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Deploy Model</h1>
          {activeProject && (
            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg px-4 py-2">
              <span className="text-sm text-blue-700 dark:text-blue-300 font-medium">Project: {activeProject.name}</span>
              <button onClick={() => { localStorage.removeItem('activeProject'); setActiveProject(null); router.refresh(); }} className="text-blue-400 hover:text-blue-600 dark:hover:text-blue-200 text-xs ml-1">✕</button>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Model Deployment</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Model</label>
              <select value={selected ?? ''} onChange={(e) => setSelected(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white">
                <option value="">Select model</option>
                {(Array.isArray(models) ? models : []).map((m) => <option key={m.id} value={m.id}>{m.algorithm} — {m.target_column ? `target: ${m.target_column}` : ''} ({m.id.slice(0, 6)})</option>)}
              </select>
              {activeProject && models.length === 0 && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">No trained models in this project yet.</p>
              )}
            </div>
            <button onClick={deploy} className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">Deploy as API</button>
          </div>
        </div>

        {/* API endpoint */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">API Endpoint</h2>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={endpoint ? `${API_BASE}${endpoint}` : 'No endpoint deployed yet'}
              readOnly
              className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white font-mono text-sm"
            />
            <button
              onClick={() => endpoint && navigator.clipboard.writeText(`${API_BASE}${endpoint}`)}
              title="Copy to clipboard"
              className="p-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              <Copy size={20} />
            </button>
          </div>
          {deployInfo && (
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-2 py-1 rounded text-xs">{deployInfo.algorithm}</span>
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded text-xs capitalize">{deployInfo.task_type}</span>
              {deployInfo.target_column && <span className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded text-xs">Predicts: {deployInfo.target_column}</span>}
            </div>
          )}
        </div>

        {/* Live prediction test */}
        {endpoint && deployInfo && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Test Prediction</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Enter feature values to test the deployed model live.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
              {Object.keys(featureInputs).map((feat) => (
                <div key={feat}>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 truncate">{feat}</label>
                  <input
                    type="text"
                    value={featureInputs[feat]}
                    onChange={(e) => setFeatureInputs((prev) => ({ ...prev, [feat]: e.target.value }))}
                    placeholder="0"
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white text-sm"
                  />
                </div>
              ))}
            </div>

            {(deployInfo.feature_names || []).length > 10 && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mb-3">Showing first 10 of {deployInfo.feature_names.length} features. Unset features default to 0.</p>
            )}

            <button onClick={testPrediction} disabled={predLoading} className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-6 py-2.5 rounded-lg hover:from-purple-600 hover:to-indigo-600 transition-all disabled:opacity-60">
              {predLoading ? 'Predicting…' : 'Run Prediction'}
            </button>

            {predResult && (
              <div className={`mt-4 p-4 rounded-lg border ${predResult.error ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'}`}>
                {predResult.error ? (
                  <p className="text-sm text-red-600 dark:text-red-400">Error: {predResult.error}</p>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-green-700 dark:text-green-400 mb-1">Prediction Result</p>
                    <p className="text-2xl font-bold text-green-800 dark:text-green-300">{String(predResult.prediction?.[0] ?? '—')}</p>
                    {predResult.probabilities && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Probabilities: {predResult.probabilities[0]?.map((p: number) => p.toFixed(3)).join(', ')}
                      </p>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
