"use client";

import Layout from '@/components/Layout';
import { Upload } from 'lucide-react';
import { useRef, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export default function DatasetUploadPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [columns, setColumns] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage(null);

    try {
      // upload to backend
      const fd = new FormData();
      fd.append('file', file);
      fd.append('name', file.name);

      const res = await fetch(`${API_BASE}/datasets/upload`, { method: 'POST', body: fd });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      setMessage(`Uploaded: ${data.name}`);

      // attempt a simple CSV preview (if CSV)
      if (file.name.endsWith('.csv') || file.type === 'text/csv') {
        const text = await file.text();
        const lines = text.split(/\r?\n/).filter(Boolean);
        if (lines.length > 0) {
          const header = lines[0].split(',').map((c) => c.trim());
          setColumns(header);
          const previewRows = lines.slice(1, 6).map((l) => l.split(',').map((c) => c.trim()));
          setRows(previewRows);
        }
      } else {
        // non-csv: show filename only
        setColumns(['Filename']);
        setRows([[file.name]]);
      }
    } catch (err: any) {
      setMessage(err?.message || 'Upload error');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dataset Upload</h1>

        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg card-shadow">
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-12 text-center">
            <Upload size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Upload your dataset</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Supported formats: CSV, Excel, JSON</p>
            <input ref={inputRef} onChange={handleFileChange} type="file" accept=".csv,.xlsx,.xls,.json" className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-cyan-500 hover:to-blue-600 transition-all cursor-pointer inline-block">
              {uploading ? 'Uploading...' : 'Choose File'}
            </label>
            {message && <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">{message}</p>}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg card-shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Dataset Preview</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  {columns.length > 0 ? (
                    columns.map((col) => (
                      <th key={col} className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">{col}</th>
                    ))
                  ) : (
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">No preview available</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                {rows.length > 0 ? (
                  rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((cell, j) => (
                        <td key={j} className="px-4 py-2 text-sm text-gray-900 dark:text-white">{cell}</td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">No preview</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}