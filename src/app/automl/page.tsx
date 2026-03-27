import Layout from '@/components/Layout';

export default function AutoMLPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AutoML</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">One-Click AutoML</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Automatically find the best model for your dataset.</p>
          <button className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">
            Run AutoML
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Best Model</h3>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">XGBoost</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Accuracy Score</h3>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">95.2%</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Training Time</h3>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">2.5 min</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Selected Features</h2>
          <div className="flex flex-wrap gap-2">
            <span className="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm">Feature 1</span>
            <span className="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm">Feature 2</span>
            <span className="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm">Feature 3</span>
          </div>
        </div>
      </div>
    </Layout>
  );
}