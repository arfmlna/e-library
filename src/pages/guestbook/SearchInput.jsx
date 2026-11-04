import { pb } from '@/utils/pocketbase';
import { useQuery } from '@tanstack/react-query';
import React, { useState, useEffect } from 'react';

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

export default function SearchInput({ 
  peran, 
  onSelectData, 
  valueNama, 
  valueNomor, 
  valueInstansi,
  onReset 
}) {
  const [keyword, setKeyword] = useState('');
  const [isOpen, setIsOpen] = useState(true);

  const debouncedKeyword = useDebounce(keyword, 400);
  const isSearchValid = debouncedKeyword.trim().length >= 2

  const { 
    data: results = [], 
    isLoading, 
    isFetching 
  } = useQuery({
    queryKey: ['users', 'search', debouncedKeyword, peran], 
    queryFn: async () => {
      const filters = [];

      if (debouncedKeyword.trim()) filters.push(`(id ~ "${debouncedKeyword}" || name ~ "${debouncedKeyword}")`)
      if (peran) { filters.push(`verification_via_users.users_type = "${peran}"`)}

      const finalFilterString = filters.join(' && ');
      const records = await pb.collection('users').getList(1, 10, {
        filter: finalFilterString,
        expand: 'verification_via_users'
      });
      return records.items;
    },
    enabled: isSearchValid, 
    placeholderData: (previousData) => previousData, 
  });

  const isDataLoading = isLoading || isFetching;

  if (peran === 'guest') {
    return (
      <div className="space-y-4">
        <div>
          <label className="label text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase">Nama Lengkap</label>
          <input 
            type="text" 
            required
            placeholder="Masukkan nama lengkap Anda" 
            className="input input-bordered w-full bg-transparent text-sm focus:outline-neutral-400 border-neutral-300 dark:border-neutral-700 text-black dark:text-white"
            value={valueNama}
            onChange={(e) => onSelectData({ nama: e.target.value, nomor_induk: valueNomor, instansi: valueInstansi })}
          />
        </div>
        <div>
          <label className="label text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase">No Identitas</label>
          <input 
            name="no_identitas" 
            id="no_identitas" 
            required 
            placeholder='masukan nomor identitas'
            className='input input-bordered w-full bg-transparent text-sm focus:outline-neutral-400 border-neutral-300 dark:border-neutral-700 text-black dark:text-white' 
            value={valueNomor}
            onChange={(e) => onSelectData({ nama: valueNama, nomor_induk: e.target.value, instansi: valueInstansi })}
          />
        </div>
        <div>
          <label className="label text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase">Instansi</label>
          <input 
            name="Instansi" 
            id="Instansi" 
            required 
            placeholder='masukan asal instansi'
            className='input input-bordered w-full bg-transparent text-sm focus:outline-neutral-400 border-neutral-300 dark:border-neutral-700 text-black dark:text-white' 
            value={valueInstansi}
            onChange={(e) => onSelectData({ nama: valueNama, nomor_induk: valueNomor, instansi: e.target.value })}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <label className="label text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase">Cari Nama Anda</label>
        <div className="relative flex items-center">
          <input 
            type="text" 
            placeholder="Ketik nama untuk mencari..." 
            className="input input-bordered w-full bg-transparent text-sm focus:outline-neutral-400 border-neutral-300 dark:border-neutral-700 text-black dark:text-white pr-10"
            value={valueNama || keyword}
            onChange={(e) => {
              setKeyword(e.target.value)
            }}
          />
          {isDataLoading && (
            <span className="loading loading-spinner loading-xs absolute right-3 text-neutral-400"></span>
          )}
          {valueNama && (
            <button 
              type="button" 
              onClick={() => { 
                setKeyword(''); 
                onReset(); 
              }}
              className="absolute right-3 text-xs text-neutral-400 hover:text-black dark:hover:text-white underline"
            >
              Reset
            </button>
          )}
        </div>

        {/* Dropdown Hasil Pencarian Banyak List */}
        {isOpen && results.length > 0 && !valueNama && (
          <div className="absolute z-10 w-full bg-white dark:bg-black text-black dark:text-white border border-neutral-200 dark:border-neutral-800 rounded-lg shadow-lg max-h-48 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-900">
            {results.map((item) => {
              const verification = item.expand?.['verification_via_users']?.[0] || {};
              return(
                <button
                  key={item.id}
                  type="button"
                  className="w-full text-left p-3 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors flex justify-between items-center"
                  onClick={() => {
                    onSelectData({ 
                      nama: item.name, 
                      nomor_induk: item.id, 
                      instansi: 'SMKN 4 Tasikmalaya',
                      kelas: item.expand.verification_via_users.class,
                      jurusan: item.expand.verification_via_users.jurusan, 
                    });
                    setIsOpen(false);
                  }}
                >
                  <span className="font-medium">{item.name}</span>
                  <span className="text-xs text-neutral-400 font-mono">{item.id}</span>
                </button>
            )})}
          </div>
        )}

        {/* Info jika tidak ditemukan */}
        {isOpen && keyword.trim().length >= 2 && results.length === 0 && !isDataLoading && !valueNama && (
          <div className="absolute z-10 w-full bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 rounded-lg p-3 shadow-lg">
            <span className="text-xs text-neutral-500 dark:text-neutral-400 block p-1">
              Tidak ada data {peran === 'student' ? 'siswa' : 'guru'} yang cocok dengan "{keyword}"
            </span>
          </div>
        )}
      </div>

      {/* Input Nomor Induk Terkunci (Read-Only) */}
      {valueNama && (
        <div>
          <label className="label text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase">
            {peran === 'student' ? 'NISN / Nomor Induk' : 'NIP / Nomor Pegawai'}
          </label>
          <input 
            type="text" 
            readOnly
            className="input input-bordered w-full bg-neutral-100 dark:bg-neutral-900 text-sm border-neutral-300 dark:border-neutral-700 text-neutral-500 dark:text-neutral-400 cursor-not-allowed"
            value={valueNomor}
          />
        </div>
      )}
    </div>
  );
}
