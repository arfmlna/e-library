import React from 'react';
import { BookOpen, CornerUpLeft } from 'lucide-react';

export default function TabsHeader({ activeTab, setActiveTab }) {
  return (
    <div className="px-6 pt-6 border-b border-slate-300 dark:border-gray-700">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 border-2 rounded-lg">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Sistem Perpus Mandiri</h1>
          <p className="text-xs text-slate-500 dark:text-gray-400">Manajemen Sirkulasi Buku Digital</p>
        </div>
      </div>
      
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('borrow')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-t-lg transition-all ${
            activeTab === 'borrow' 
              ? 'bg-black dark:bg-white text-white dark:text-black border-t border-x border-neutral-800 dark:border-neutral-300' 
              : 'text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Peminjaman Buku
        </button>
        <button
          onClick={() => setActiveTab('return')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-t-lg transition-all ${
            activeTab === 'return' 
              ? 'bg-black dark:bg-white text-white dark:text-black border-t border-x border-neutral-800 dark:border-neutral-300' 
              : 'text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900'
          }`}
        >
          <CornerUpLeft className="w-4 h-4" /> Pengembalian Buku
        </button>
      </div>
    </div>
  );
}
