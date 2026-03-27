import Layout from '@/components/Layout';
import { Download } from 'lucide-react';

export default function ReportsPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Training Summary</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Detailed report of model training process</p>
            <button className="flex items-center space-x-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">
              <Download size={16} />
              <span>Download PDF</span>
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Model Comparison</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Compare performance across different models</p>
            <button className="flex items-center space-x-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">
              <Download size={16} />
              <span>Download PDF</span>
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Dataset Analysis</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Comprehensive dataset statistics and insights</p>
            <button className="flex items-center space-x-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all">
              <Download size={16} />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}