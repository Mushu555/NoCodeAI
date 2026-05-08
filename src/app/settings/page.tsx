"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import apiFetch from '@/lib/apiFetch';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<any>({ max_concurrent_jobs: 2, allow_public_datasets: false });
  const [name, setName] = useState('John Doe');
  const [email, setEmail] = useState('john@example.com');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch('/settings').then((r) => r.json()).then(setSettings).catch(() => {});
  }, []);

  async function save() {
    const fd = new FormData();
    fd.append('max_concurrent_jobs', String(settings.max_concurrent_jobs));
    fd.append('allow_public_datasets', String(settings.allow_public_datasets));
    const res = await apiFetch('/settings', { method: 'POST', body: fd });
    const data = await res.json();
    setSettings(data);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">User Profile</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white" />
              </div>
              <div className="flex items-center gap-3">
                <button onClick={save} className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">Save Changes</button>
                {saved && <span className="text-green-600 dark:text-green-400 text-sm font-medium">Saved!</span>}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Theme Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Theme</label>
                <select
                  value={theme ?? 'system'}
                  onChange={(e) => setTheme(e.target.value)}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white"
                >
                  <option value="system">System</option>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Storage Management</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Used: 2.5 GB / 10 GB</p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full" style={{ width: '25%' }}></div>
                </div>
              </div>
              <button className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">Clear Cache</button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">API Integrations</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-gray-300">Enable API Access</span>
                <input type="checkbox" checked={!!settings.allow_public_datasets} onChange={(e) => setSettings((s: any) => ({ ...s, allow_public_datasets: e.target.checked }))} className="rounded" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-gray-300">Webhook Notifications</span>
                <input type="checkbox" className="rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
