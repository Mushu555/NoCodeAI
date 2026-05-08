"use client";

import { useRouter } from 'next/navigation';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const stats = [
  { title: 'Total Projects', value: 5, icon: '📁' },
  { title: 'Models Trained', value: 12, icon: '🤖' },
  { title: 'Datasets Uploaded', value: 8, icon: '📊' },
  { title: 'Best Accuracy %', value: 95.2, icon: '🎯' },
];

const performanceData = [
  { month: 'Jan', accuracy: 85 },
  { month: 'Feb', accuracy: 88 },
  { month: 'Mar', accuracy: 92 },
  { month: 'Apr', accuracy: 90 },
  { month: 'May', accuracy: 95 },
];

const datasetData = [
  { name: 'CSV', count: 5 },
  { name: 'Excel', count: 2 },
  { name: 'JSON', count: 1 },
];

const recentActivity = [
  'Trained Random Forest model on Iris dataset',
  'Uploaded new customer data CSV',
  'Evaluated Logistic Regression model',
  'Preprocessed data for churn prediction',
];

export default function Dashboard() {
  const router = useRouter();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome to LowCodeAI</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Build, train, and deploy ML models without coding.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              </div>
              <span className="text-3xl">{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Model Performance Trends</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis domain={[80, 100]} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [`${v}%`, 'Accuracy']} />
                <Line type="monotone" dataKey="accuracy" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Dataset Usage</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={datasetData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Quick Start</h2>
          <div className="space-y-3">
            <button type="button" onClick={() => router.push('/dataset-upload')} className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-white py-3 px-4 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">Upload Dataset</button>
            <button type="button" onClick={() => router.push('/model-training')} className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-white py-3 px-4 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">Create Model</button>
            <button type="button" onClick={() => router.push('/automl')} className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-white py-3 px-4 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">Run AutoML</button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Recent Activity</h2>
          <ul className="space-y-2">
            {recentActivity.map((activity, index) => (
              <li key={index} className="text-gray-600 dark:text-gray-400">• {activity}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}