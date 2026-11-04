import React from 'react';
import FormTamu from './FormTamu';
import TabelRiwayat from './TableRiwayat';

export default function GuestBook() {

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 min-h-screen">
      
      {/* Header */}
      <div className="mb-8 border-b border-neutral-200 dark:border-neutral-800 pb-4">
        <h1 className="text-2xl font-bold tracking-tight">Kunjungan Perpustakaan</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">Silakan cari nama Anda atau isi data tamu umum.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <FormTamu />
        </div>
        <div className="lg:col-span-2">
          {/* <TabelRiwayat /> */}
        </div>
      </div>
      
    </div>
  );
}
