import Layout from '@/components/Layout';
import { Upload } from 'lucide-react';

export default function DatasetUploadPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dataset Upload</h1>

        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg card-shadow">
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-12 text-center">
            <Upload size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Upload your dataset</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Supported formats: CSV, Excel, JSON</p>
            <input type="file" accept=".csv,.xlsx,.xls,.json" className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all cursor-pointer inline-block">
              Choose File
            </label>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Dataset Preview</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Column 1</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Column 2</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Column 3</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                <tr>
                  <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">Data 1</td>
                  <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">Data 2</td>
                  <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">Data 3</td>
                </tr>
                {/* Add more rows */}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}