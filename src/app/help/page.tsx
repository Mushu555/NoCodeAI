import Layout from '@/components/Layout';

export default function HelpPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Help & Documentation</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Getting Started</h2>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400">
              <li>• Upload your dataset</li>
              <li>• Preprocess your data</li>
              <li>• Train your model</li>
              <li>• Evaluate performance</li>
              <li>• Deploy your model</li>
            </ul>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Supported Formats</h2>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400">
              <li>• CSV files</li>
              <li>• Excel spreadsheets</li>
              <li>• JSON data</li>
            </ul>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Algorithms</h2>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400">
              <li>• Linear Regression</li>
              <li>• Logistic Regression</li>
              <li>• Random Forest</li>
              <li>• XGBoost</li>
              <li>• Support Vector Machines</li>
            </ul>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Contact Support</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Need help? Contact our support team.</p>
            <a href="mailto:support@nocodeaistudio.com" className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all inline-block">
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </Layout>
  );
}