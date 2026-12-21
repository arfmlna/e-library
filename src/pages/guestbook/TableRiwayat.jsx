import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { pb } from '@/utils/pocketbase';
import { useDebounce } from 'use-debounce';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';

const PopupGuest = ({ selectedTamu, setSelectedTamu }) => {
  const theme = localStorage.getItem('theme')
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return await pb.collection('guestbook').delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tamu'] });
      Swal.fire({
        title: 'Terhapus!',
        text: 'Catatan tamu berhasil dihapus.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
      setSelectedTamu(null)
    },
    onError: (error) => {
      console.error('Gagal menghapus data:', error?.response || error);
      Swal.fire({
        title: 'Gagal!',
        text: 'Terjadi kesalahan saat menghapus data.',
        icon: 'error',
      });
    },
  });

  const handleDelete = (tamu) => {
    const namaTamu = tamu.expand?.user?.name || tamu.name || 'tamu ini';

    Swal.fire({
      title: 'Hapus Catatan Tamu?',
      text: `Data kunjungan atas nama "${namaTamu}" akan dihapus permanen.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626', // Merah (red-600)
      cancelButtonColor: '#525252',  // Abu-abu netral
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal',
    }).then((result) => {
      if (result.isConfirmed) {
        deleteMutation.mutate(tamu.id);
      }
    });
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      onClick={() => setSelectedTamu(null)} // Tutup popup saat area luar (backdrop) diklik
    >
      <div 
        data-theme={theme}
        className="w-full max-w-md border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl p-5 space-y-4"
        onClick={(e) => e.stopPropagation()} // Mencegah popup tertutup saat isi kotak diklik
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
          <div>
            <h3 className="text-base font-semibold text-black dark:text-white">
              Detail Keterangan Tamu
            </h3>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
              {selectedTamu.expand?.user?.name || selectedTamu.name || '-'} |{' '}
              <span className="capitalize">{selectedTamu.role}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedTamu(null)}
            className="text-neutral-400 hover:text-black dark:hover:text-white text-sm font-medium px-2 py-1 rounded-md"
          >
            ✕
          </button>
        </div>

        {/* Isi Detail */}
        <div className="space-y-3 text-sm">
          <div>
            <span className="block text-xs font-medium text-neutral-400 uppercase">
              Instansi
            </span>
            <p className="text-neutral-800 dark:text-neutral-200 mt-0.5">
              {selectedTamu.instansi || '-'}
            </p>
          </div>

          <div>
            <span className="block text-xs font-medium text-neutral-400 uppercase">
              Kelas
            </span>
            <p className="text-neutral-800 dark:text-neutral-200 mt-0.5">
              { selectedTamu.kelas || selectedTamu.jurusan ? `${selectedTamu.kelas} - ${selectedTamu.jurusan}` : '-'}
            </p>
          </div>

          <div>
            <span className="block text-xs font-medium text-neutral-400 uppercase">
              Keperluan
            </span>
            <p className="text-neutral-800 dark:text-neutral-200 mt-0.5 capitalize">
              {selectedTamu.keperluan || '-'}
            </p>
          </div>

          <div>
            <span className="block text-xs font-medium text-neutral-400 uppercase">
              Keterangan Lengkap
            </span>
            <div className="mt-1 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto capitalize">
              {selectedTamu.keterangan || 'Tidak ada keterangan tambahan.'}
            </div>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="flex justify-end pt-2 gap-4">
          { pb.authStore.record.role === 'edmin' && (
            <button
              type="button"
              onClick={() => handleDelete(selectedTamu)}
              disabled={deleteMutation.isPending}
              className="text-xs font-medium px-2.5 py-1.5 rounded-md border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors disabled:opacity-50"
            >
              Hapus
            </button>
          ) }
          <button
            type="button"
            onClick={() => setSelectedTamu(null)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-black text-white dark:bg-white dark:text-black hover:opacity-90 transition-opacity"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}

export default function TabelRiwayat() {
  const getTodayDate = () => new Date().toLocaleDateString('en-CA');

  const [selectedTamu, setSelectedTamu] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterTanggal, setFilterTanggal] = useState(getTodayDate);

  const [debouncedSearch] = useDebounce(searchQuery, 400);

  const { data: daftarTamu = [], isLoading, isFetching, error } = useQuery({
    queryKey: ['tamu', debouncedSearch, filterRole, filterTanggal],
    queryFn: async () => {
      const filters = [];

      if (filterRole) {
        filters.push(`role = "${filterRole}"`);
      }

       if (filterTanggal) {
        const startUTC = new Date(`${filterTanggal}T00:00:00`).toISOString().replace('T', ' ');
        const endUTC = new Date(`${filterTanggal}T23:59:59.999`).toISOString().replace('T', ' ');
        filters.push(`(created >= "${startUTC}" && created <= "${endUTC}")`);
      }

      const cleanSearch = String(debouncedSearch || '').trim();

      if (cleanSearch) {
        const q = cleanSearch.replace(/"/g, '\\"');
        filters.push(`(name ~ "${q}" || user.name ~ "${q}" || user.id ~ "${q}" || nomorIdentitas ~ "${q}" || role ~ "${q}" || instansi ~ "${q}" || kelas ~ "${q}" || jurusan ~ "${q}" || keperluan ~ "${q}" || keterangan ~ "${q}")`);
      }

      const finalFilter = filters.join(' && ');

      const guestbook = await pb.collection('guestbook').getFullList({ 
        sort: '-created',
        expand: 'user',
        filter: finalFilter,
        fields: 'id,created,expand.user,name,nomorIdentitas,role,instansi,keperluan,keterangan,kelas,jurusan'
      });
      return guestbook
    },
    placeholderData: (previousData) => previousData,
  });

  if (error) {
    console.error('PocketBase Filter Error:', error?.response || error);
  }

  const handleResetFilter = () => {
    setSearchQuery('');
    setFilterRole('');
    setFilterTanggal(getTodayDate);
  };

  const isFiltered = searchQuery !== '' || filterRole !== '' || filterTanggal !== '';

  const handleExportExcel = () => {
    if (!daftarTamu || daftarTamu.length === 0) {
      alert('Tidak ada data untuk diexport.');
      return;
    }

    // 1. Rapikan struktur data dan nama header kolom Excel
    const dataFormatted = daftarTamu.map((tamu, index) => ({
      'No': index + 1,
      'Waktu Kunjungan': tamu.created 
        ? new Date(tamu.created).toLocaleString('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
          }) 
        : '-',
      'Nama Lengkap': tamu.expand?.user?.name || tamu.name || '-',
      'No. Identitas / ID': tamu.expand?.user?.id || tamu.nomorIdentitas || '-',
      'Peran': tamu.role ? tamu.role.toUpperCase() : '-',
      'Instansi': tamu.instansi || '-',
      'Kelas': tamu.role?.toLowerCase() === 'student' ? (tamu.kelas || '-') : '-',
      'Jurusan': tamu.role?.toLowerCase() === 'student' ? (tamu.jurusan || '-') : '-',
      'Keperluan': tamu.keperluan || '-',
      'Keterangan': tamu.keterangan || '-',
    }));

    // 2. Buat worksheet dan workbook
    const worksheet = XLSX.utils.json_to_sheet(dataFormatted);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Catatan Tamu');

    // 3. Atur lebar kolom agar teks tidak terpotong saat dibuka di Excel
    worksheet['!cols'] = [
      { wch: 5 },  // No
      { wch: 20 }, // Waktu Kunjungan
      { wch: 25 }, // Nama Lengkap
      { wch: 18 }, // No. Identitas
      { wch: 12 }, // Peran
      { wch: 22 }, // Instansi
      { wch: 12 }, // Kelas
      { wch: 20 }, // Jurusan
      { wch: 25 }, // Keperluan
      { wch: 35 }, // Keterangan
    ];

    // 4. Buat nama file otomatis (menyertakan tanggal filter jika sedang difilter)
    const tanggalFile = filterTanggal || new Date().toLocaleDateString('en-CA');
    const namaFile = `Buku_Tamu_${tanggalFile}.xlsx`;

    // 5. Download file Excel
    XLSX.writeFile(workbook, namaFile);
  };

  return (
    <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 bg-transparent">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Riwayat Kunjungan Terbaru</h2>
        <span className="badge badge-neutral rounded-md font-mono text-xs">{daftarTamu?.length || 0} Hadir</span>
      </div>
      {selectedTamu && (
        <PopupGuest selectedTamu={selectedTamu} setSelectedTamu={setSelectedTamu} />
      )}
      <div className="flex flex-col sm:flex-row gap-3 mb-4 items-stretch sm:items-center justify-between">
        {/* Input Pencarian Semua Kolom */}
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Cari nama, no identitas, instansi, kelas, jurusan, keperluan, keterangan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input input-bordered w-full bg-transparent text-sm focus:outline-neutral-400 border-neutral-300 dark:border-neutral-700 text-black dark:text-white pr-14"
          />
          
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {isFetching && (
              <span className="loading loading-spinner loading-xs text-neutral-400"></span>
            )}
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-neutral-400 hover:text-black dark:hover:text-white"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Filter Peran (Role) */}
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="select select-bordered bg-transparent text-sm focus:outline-neutral-400 border-neutral-300 dark:border-neutral-700 text-black dark:text-white sm:w-40"
        >
          <option value="" className="dark:bg-neutral-900">Semua Peran</option>
          <option value="student" className="dark:bg-neutral-900">Student</option>
          <option value="teacher" className="dark:bg-neutral-900">Teacher</option>
          <option value="guest" className="dark:bg-neutral-900">Guest</option>
        </select>

        {/* Filter Tanggal */}
        <input
          type="date"
          value={filterTanggal}
          onChange={(e) => setFilterTanggal(e.target.value)}
          onFocus={(e) => e.target.showPicker()}
          className="input input-bordered bg-transparent text-sm focus:outline-neutral-400 border-neutral-300 dark:border-neutral-700 text-black dark:text-white sm:w-44"
        />

        <button
          type="button"
          onClick={handleExportExcel}
          disabled={isLoading || daftarTamu.length === 0}
          className="btn btn-sm border-none text-xs px-4 h-10 rounded-lg disabled:opacity-50"
        >
          Export Excel
        </button>

        {/* Tombol Reset */}
        {isFiltered && (
          <button
            type="button"
            onClick={handleResetFilter}
            className="btn btn-ghost btn-sm text-xs text-neutral-500 hover:text-black dark:hover:text-white"
          >
            Reset
          </button>
        )}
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
                <th className="bg-transparent font-semibold">Kelas</th>
                <th className="bg-transparent font-semibold">Instansi</th>
                <th className="bg-transparent font-semibold pr-0">Keperluan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-neutral-400">
                    Memuat data tamu...
                  </td>
                </tr>
              ) : daftarTamu.length > 0 ? (
              daftarTamu?.map((tamu, i) => (
                <tr key={tamu.id || i} className="border-none hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
                onClick={() => setSelectedTamu(tamu)}>
                  <td className="px-2 py-3 text-xs font-mono text-neutral-500">
                    {new Date(tamu.created).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                  </td>
                  <td className="py-3">
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-sm text-black dark:text-white leading-tight capitalize">
                        {tamu.expand?.user?.name || tamu.name || '-'}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
                          {tamu.expand?.user?.id || tamu.nomorIdentitas || tamu.nomor_induk || '-'}
                        </span>
                        <span className="text-neutral-300 dark:text-neutral-700">•</span>
                        <span className="capitalize text-[11px] bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 border border-neutral-200/80 dark:border-neutral-700/80 px-2 py-0.5 rounded font-medium">
                          {tamu.role || '-'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="pr-0 py-3 text-neutral-600 dark:text-neutral-400 max-w-xs truncate">
                    { tamu.kelas || tamu.jurusan ? (
                      `${tamu.kelas} ${tamu.jurusan}`
                    ) : 'N/A' }
                  </td>
                  <td className="pr-0 py-3 text-neutral-600 dark:text-neutral-400 max-w-xs truncate">
                    {tamu.instansi}
                  </td>
                  <td className="pr-0 py-3 text-neutral-600 dark:text-neutral-400 max-w-xs truncate">
                    <span className='capitalize text-[11px] bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 border border-neutral-200/80 dark:border-neutral-700/80 px-2 py-0.5 rounded font-medium'>
                      {tamu.keperluan}
                    </span>
                  </td>
                </tr>
              ))) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
                    Data tamu tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
