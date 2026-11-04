import React from 'react';

export default function OverdueFilters({ 
    bookType, 
    setBookType, 
    searchQuery, 
    setSearchQuery,
    userType,
    setUserType,
    kelas,
    setKelas,
    jurusan,
    setJurusan,
}) {
  return (
    <div className="bg-white dark:bg-gray-800 text-black dark:text-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-wrap gap-4 items-end text-gray-800">
      
      <div className="flex flex-col gap-1 w-full sm:w-fit md:w-fit">
          <label className="text-xs font-semibold">Users Tipe</label>
          <select value={userType} onChange={(e) => setUserType(e.target.value)} className="border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="all">Semua</option>
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="student">Murid</option>
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="teacher">Guru</option>
          </select>
      </div>
      <div className="flex flex-col gap-1 w-full sm:w-fit md:w-fit">
          <label className="text-xs font-semibold">Kelas</label>
          <select value={kelas} onChange={(e) => setKelas(e.target.value)} className="border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2">
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="all">Semua</option>
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="X">X</option>
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="XI">XI</option>
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="XII">XII</option>
          </select>
      </div>
      <div className="flex flex-col gap-1 w-full sm:w-fit md:w-fit">
          <label className="text-xs font-semibold">Jurusan</label>
          <select value={jurusan} onChange={(e) => setJurusan(e.target.value)} className="border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2">
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="all">Semua</option>
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="RPL">RPL</option>
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="TBSM">TBSM</option>
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="TKJ">TKJ</option>
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="DKV">DKV</option>
              <option className='bg-white dark:bg-gray-800 text-black dark:text-white' value="TOI">TOI</option>
          </select>
      </div>
      <div className="flex flex-col gap-1 w-full sm:w-48">
        <label className="text-xs font-semibold">Tipe Koleksi Buku</label>
        <select 
          value={bookType} 
          onChange={(e) => setBookType(e.target.value)} 
          className="select w-full text-sm focus:outline-none"
        >
          <option value="all" className="">Semua Tipe Buku</option>
          <option value="academic" className="font-medium">Buku Akademik</option>
          <option value="nonacademic" className="font-medium">Buku Non-Akademik</option>
        </select>
      </div>

      {/* PENCARIAN */}
      <div className="flex flex-col gap-1 flex-1 min-w-[200px]">
        <label className="text-xs font-semibold">Cari Pelanggar</label>
        <input 
          type="text" 
          placeholder="Cari nama siswa atau judul buku terlambat..." 
          value={searchQuery} 
          onChange={(e) => setSearchQuery(e.target.value)} 
          className="input input-bordered w-full text-sm focus:outline-none" 
        />
      </div>

    </div>
  );
}
