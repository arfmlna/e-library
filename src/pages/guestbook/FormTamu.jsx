import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import SearchInput from './SearchInput';
import { pb } from '@/utils/pocketbase';
import Swal from 'sweetalert2';

export default function FormTamu() {
  const queryClient = useQueryClient();
  const [cardID, setCardID] = useState('')
  const [peran, setPeran] = useState('student');
  const [namaSelected, setNamaSelected] = useState('');
  const [nomorSelected, setNomorSelected] = useState('');
  const [instansi, setInstansi] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [keperluan, setKeperluan] = useState('');
  const [kelas, setKelas] = useState('')
  const [jurusan, setJurusan] = useState('')

  const mutation = useMutation({
    mutationFn: async (dataBaru) => {
      return await pb.collection('guestbook').create(dataBaru);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tamu'] });
      Swal.fire({
        title: 'Menambahkan!',
        text: 'Catatan tamu berhasil ditambahkan.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
      handleResetForm();
    },
    onError: (error) => {
      console.error('Gagal menyimpan data ke PocketBase:', error?.originalError || error);
      Swal.fire({
        title: 'Gagal!',
        text: 'Terjadi kesalahan saat menambahkan data.',
        icon: 'error',
      });
    },
  });
  
  const handleResetForm = () => {
    setNamaSelected('');
    setNomorSelected('');
    setCardID('')
    setInstansi('')
    setKeterangan('')
    setKeperluan('');
    setKelas('')
    setJurusan('')
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const normalizedPeran = peran?.toLowerCase();
    const isStudent = normalizedPeran === 'student';
    const isTeacher = normalizedPeran === 'teacher';
    const isInternal = isStudent || isTeacher;

    const payload = {
      user: isInternal ? nomorSelected : '',
      nomorIdentitas: isInternal ? nomorSelected : cardID,
      name: namaSelected,
      role: peran,
      instansi,
      keterangan,
      keperluan,
      ...(isStudent && {
        kelas,
        jurusan
      })
    };

    console.log(payload)
    mutation.mutate(payload);

    // handleResetForm()
  };

  return (
    <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 bg-transparent">
      <h2 className="text-lg font-semibold mb-4">Isi Data Kunjungan</h2> 
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase">Kategori</label>
          <select 
            className="select select-bordered w-full bg-transparent text-sm focus:outline-neutral-400 border-neutral-300 dark:border-neutral-700 text-black dark:text-white"
            value={peran}
            onChange={(e) => {
              setPeran(e.target.value);
              handleResetForm();
            }}
          >
            <option value="student" className="bg-white dark:bg-neutral-900">Siswa</option>
            <option value="teacher" className="bg-white dark:bg-neutral-900">Guru / Staff</option>
            <option value="guest" className="bg-white dark:bg-neutral-900">Tamu Umum</option>
          </select>
        </div>

        <SearchInput 
          peran={peran}
          valueNama={namaSelected}
          valueNomor={nomorSelected}
          valueInstansi={instansi}
          valueCardID={cardID}
          onSelectData={(data) => {
            setCardID(data.cardID)
            setNamaSelected(data.nama);
            setNomorSelected(data.nomor_induk);
            setInstansi(data.instansi);
            setKelas(data.kelas)
            setJurusan(data.jurusan)
          }}
          onReset={handleResetForm}
        />
        
        <div>
          <label className="label text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase">Keperluan</label>
          <select 
            name="keperluan" 
            id="keperluan" 
            required 
            className='select w-full'
            value={keperluan}
            onChange={(e) => setKeperluan(e.target.value)}
          >
            <option value="" disabled>pilih keperluan</option>
            <option value="peminjaman">Peminjaman</option>
            <option value="Pengembalian">Pengembalian</option>
            <option value="membaca">Membaca</option>
            <option value="other">Other</option>
          </select>
        </div>
        
        <div>
          <label className="label text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase">Keterangan</label>
          <textarea 
            required
            placeholder="Contoh: Membaca buku referensi / Pinjam novel" 
            className="textarea textarea-bordered w-full bg-transparent text-sm h-24 focus:outline-neutral-400 border-neutral-300 dark:border-neutral-700 text-black dark:text-white"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
          />
        </div>

        <button 
          type="submit" 
          disabled={mutation.isPending}
          className="w-full btn btn-neutral hover:scale-[1.01] active:scale-[0.99] font-medium text-sm rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed normal-case"
        >
          {mutation.isPending ? 'Menyimpan...' : 'Check-in Kunjungan'}
        </button>
      </form>
    </div>
  );
}
