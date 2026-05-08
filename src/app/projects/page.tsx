"use client";

import Layout from '@/components/Layout';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import apiFetch from '@/lib/apiFetch';

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    apiFetch('/projects').then((r) => r.json()).then((d) => setProjects(Array.isArray(d) ? d : [])).catch(() => setProjects([]));
  }, []);

  async function createProject() {
    if (!name) return alert('Enter project name');
    const fd = new FormData();
    fd.append('name', name);
    fd.append('description', description);
    const res = await apiFetch('/projects', { method: 'POST', body: fd });
    const p = await res.json();
    setProjects((s) => [p, ...s]);
    setName(''); setDescription('');
  }

  async function deleteProject(id: string) {
    if (!confirm('Delete project?')) return;
    await apiFetch(`/projects/${id}`, { method: 'DELETE' });
    setProjects((s) => s.filter((x) => x.id !== id));
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Projects</h1>
          <div className="flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" className="p-2 border rounded bg-white dark:bg-gray-700" />
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="p-2 border rounded bg-white dark:bg-gray-700" />
            <button onClick={createProject} className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-lg">Create New Project</button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg card-shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Last Updated</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                    No projects yet. Create your first project above.
                  </td>
                </tr>
              ) : projects.map((project) => (
                <tr key={project.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{project.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      project.status === 'Completed' ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100'
                    }`}>
                      {project.status ?? 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{project.updated ?? '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onClick={() => { localStorage.setItem('activeProject', JSON.stringify({ id: project.id, name: project.name })); router.push('/data-preprocessing'); }} className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-4">Open</button>
                    <button onClick={() => deleteProject(project.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}