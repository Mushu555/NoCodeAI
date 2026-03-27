import Layout from '@/components/Layout';

export default function DataPreprocessingPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Data Preprocessing</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Preprocessing Steps</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Handle Missing Values</span>
                <input type="checkbox" defaultChecked className="rounded" />
              </div>
              <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                <option>Drop rows</option>
                <option>Fill with mean</option>
                <option>Fill with median</option>
                <option>Fill with mode</option>
              </select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Remove Duplicates</span>
                <input type="checkbox" defaultChecked className="rounded" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Normalize/Standardize</span>
                <input type="checkbox" className="rounded" />
              </div>
              <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                <option>Standard Scaler</option>
                <option>Min-Max Scaler</option>
                <option>Robust Scaler</option>
              </select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Encode Categorical Data</span>
                <input type="checkbox" defaultChecked className="rounded" />
              </div>
              <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                <option>One-Hot Encoding</option>
                <option>Label Encoding</option>
                <option>Ordinal Encoding</option>
              </select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Feature Selection</span>
                <input type="checkbox" className="rounded" />
              </div>
              <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                <option>Correlation</option>
                <option>Mutual Information</option>
                <option>Chi-Square</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <button className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">
              Apply Preprocessing
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}