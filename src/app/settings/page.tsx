"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>({ max_concurrent_jobs: 2, allow_public_datasets: false });

  useEffect(() => {
    fetch(`${API_BASE}/settings`).then((r) => r.json()).then(setSettings).catch(() => {});
  }, []);

  async function save() {
    const fd = new FormData();
    fd.append('max_concurrent_jobs', String(settings.max_concurrent_jobs));
    fd.append('allow_public_datasets', String(settings.allow_public_datasets));
    const res = await fetch(`${API_BASE}/settings`, { method: 'POST', body: fd });
    const data = await res.json();
    setSettings(data);
    alert('Settings saved');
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
                <input type="text" defaultValue="John Doe" className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input type="email" defaultValue="john@example.com" className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700" />
              </div>
              <button onClick={save} className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg">Save Changes</button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Theme Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Theme</label>
                <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                  <option>System</option>
                  <option>Light</option>
                  <option>Dark</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Storage Management</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Used: 2.5 GB / 10 GB</p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full" style={{ width: '25%' }}></div>
                </div>
              </div>
              <button className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg">Clear Cache</button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">API Integrations</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-gray-300">Enable API Access</span>
                <input type="checkbox" checked={!!settings.allow_public_datasets} onChange={(e) => setSettings(s => ({...s, allow_public_datasets: e.target.checked}))} className="rounded" />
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