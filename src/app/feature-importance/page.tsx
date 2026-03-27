import Layout from '@/components/Layout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const featureData = [
  { feature: 'Feature A', importance: 0.85 },
  { feature: 'Feature B', importance: 0.72 },
  { feature: 'Feature C', importance: 0.68 },
  { feature: 'Feature D', importance: 0.54 },
  { feature: 'Feature E', importance: 0.43 },
  { feature: 'Feature F', importance: 0.32 },
  { feature: 'Feature G', importance: 0.28 },
  { feature: 'Feature H', importance: 0.15 },
];

export default function FeatureImportancePage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Feature Importance</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Feature Importance Chart</h2>
            <div className="flex space-x-2">
              <button className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded text-sm">Sort by Importance</button>
              <button className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded text-sm">Filter</button>
            </div>
          </div>
          <div className="bg-gray-100 dark:bg-gray-700 h-64 flex items-center justify-center rounded-lg">
            <p className="text-gray-500 dark:text-gray-400">Feature Importance Chart</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}