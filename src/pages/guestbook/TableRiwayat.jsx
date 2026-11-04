import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { pb } from '@/utils/pocketbase';

export default function TabelRiwayat() {
  const { data: daftarTamu, isLoading } = useQuery({
    queryKey: ['tamu'],
    queryFn: async () => {
      return await pb.collection('catatan_tamu').getFullList({ sort: '-created' });
    }
  });

  return (
    <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 bg-transparent">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Riwayat Kunjungan Terbaru</h2>
        <span className="badge badge-neutral rounded-md font-mono text-xs">{daftarTamu?.length || 0} Hadir</span>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <span className="loading loading-spinner loading-md text-neutral-400"></span>
        </div>
      ) : daftarTamu?.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-lg">
          <span className="text-xs text-neutral-500 dark:text-neutral-400 block p-1">
            Belum ada kunjungan hari ini.
          </span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                <th className="bg-transparent font-semibold pl-0">Waktu</th>
                <th className="bg-transparent font-semibold">Nama & Nomor</th>
                <th className="bg-transparent font-semibold">Kategori</th>
                <th className="bg-transparent font-semibold pr-0">Keperluan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900">
              {daftarTamu?.map((tamu) => (
                <tr key={tamu.id} className="border-none hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors">
                  <td className="pl-0 py-3 text-xs font-mono text-neutral-500">
                    {new Date(tamu.created).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                  </td>
                  <td className="py-3">
                    <div className="font-medium text-black dark:text-white">{tamu.nama}</div>
                    <div className="text-xs text-neutral-400">{tamu.nomor_induk || '-'}</div>
                  </td>
                  <td className="py-3">
                    <span className="capitalize text-xs bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 px-2.5 py-1 rounded-md font-medium">
                      {tamu.peran}
                    </span>
                  </td>
                  <td className="pr-0 py-3 text-neutral-600 dark:text-neutral-400 max-w-xs truncate">
                    {tamu.keperluan}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
