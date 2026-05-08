"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft, ChevronRight, Home, Folder, Upload, Wrench, Zap, Bot, BarChart3, Target, Rocket, FileText, Settings, HelpCircle } from 'lucide-react';
import Logo from './Logo';

const menuItems = [
  { name: 'Dashboard', icon: Home, href: '/' },
  { name: 'Projects', icon: Folder, href: '/projects' },
  { name: 'Dataset Upload', icon: Upload, href: '/dataset-upload' },
  { name: 'Data Preprocessing', icon: Wrench, href: '/data-preprocessing' },
  { name: 'Model Training', icon: Zap, href: '/model-training' },
  { name: 'AutoML', icon: Bot, href: '/automl' },
  { name: 'Model Evaluation', icon: BarChart3, href: '/model-evaluation' },
  { name: 'Feature Importance', icon: Target, href: '/feature-importance' },
  { name: 'Deploy Model', icon: Rocket, href: '/deploy-model' },
  { name: 'Reports', icon: FileText, href: '/reports' },
  { name: 'Settings', icon: Settings, href: '/settings' },
  { name: 'Help/Docs', icon: HelpCircle, href: '/help' },
];

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className={`bg-white dark:bg-gray-800 h-full transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'} border-r border-gray-200 dark:border-gray-700`}>
      <div className="p-4 flex items-center justify-between">
        {!collapsed && <Logo />}
        <button onClick={() => setCollapsed(!collapsed)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
      <nav className="mt-8">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-4 py-3 transition-colors ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/30 dark:to-blue-900/30 text-blue-600 dark:text-cyan-400 border-r-2 border-blue-500'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <item.icon size={20} className={`${collapsed ? '' : 'mr-3'} flex-shrink-0`} />
              {!collapsed && <span className="truncate">{item.name}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
