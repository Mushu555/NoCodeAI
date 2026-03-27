import Layout from '@/components/Layout';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const metrics = [
  { name: 'Accuracy', value: 95.2 },
  { name: 'Precision', value: 93.1 },
  { name: 'Recall', value: 94.5 },
  { name: 'F1 Score', value: 93.8 },
];

const rocData = [
  { fpr: 0, tpr: 0 },
  { fpr: 0.1, tpr: 0.8 },
  { fpr: 0.2, tpr: 0.9 },
  { fpr: 0.3, tpr: 0.95 },
  { fpr: 0.4, tpr: 0.97 },
  { fpr: 0.5, tpr: 0.98 },
  { fpr: 0.6, tpr: 0.99 },
  { fpr: 0.7, tpr: 0.995 },
  { fpr: 0.8, tpr: 0.998 },
  { fpr: 0.9, tpr: 0.999 },
  { fpr: 1, tpr: 1 },
];

const confusionData = [
  { name: 'True Positive', value: 85 },
  { name: 'False Positive', value: 5 },
  { name: 'False Negative', value: 3 },
  { name: 'True Negative', value: 92 },
];

export default function ModelEvaluationPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Model Evaluation</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric) => (
            <div key={metric.name} className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{metric.name}</h3>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{metric.value}%</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">ROC Curve</h2>
            <div className="bg-gray-100 dark:bg-gray-700 h-64 flex items-center justify-center rounded-lg">
              <p className="text-gray-500 dark:text-gray-400">ROC Curve Chart</p>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Confusion Matrix</h2>
            <div className="bg-gray-100 dark:bg-gray-700 h-64 flex items-center justify-center rounded-lg">
              <p className="text-gray-500 dark:text-gray-400">Confusion Matrix Chart</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}