import Layout from '@/components/Layout';

export default function ModelTrainingPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Model Training</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Training Configuration</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Column</label>
                <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                  <option>Select target column</option>
                  <option>Species</option>
                  <option>Price</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Algorithm</label>
                <select className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
                  <option>Linear Regression</option>
                  <option>Logistic Regression</option>
                  <option>Random Forest</option>
                  <option>XGBoost</option>
                  <option>SVM</option>
                </select>
              </div>
              <button className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-white py-3 px-4 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">
                Start Training
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Training Progress</h2>
            <div className="space-y-4">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full" style={{ width: '75%' }}></div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Training in progress... 75% complete</p>
            </div>
            <div className="mt-4">
              <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">Training Logs</h3>
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg h-32 overflow-y-auto text-sm font-mono">
                [INFO] Starting training...<br />
                [INFO] Loading dataset...<br />
                [INFO] Training model...<br />
                [INFO] Epoch 1/10 completed<br />
                [INFO] Accuracy: 85%<br />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}