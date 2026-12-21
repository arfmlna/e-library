import { lazy, useEffect, useState } from 'react'
import { pb } from '@/utils/pocketbase'
import { FaPeopleGroup } from 'react-icons/fa6'
import { CloudUpload, UserRound, UserRoundPlus, UserRoundX, Users } from 'lucide-react'
import Swal from 'sweetalert2'
import BatchUploadUser from './BatchUploadUser'
import { validateFileSize } from '@/constants/validationFileSize'
import ImagePreviewModal from '../pengajuanaccount/ImagePreviewModal'
import { getSettings } from '@/utils/settings'

const LayoutDashboard = lazy(() => import('@/components/ui/LayoutDashboard'))
const DialogCreate = lazy(() => import('./DialogCreate'))
const DialogDetail = lazy(() => import('./DialogDetail'))
const DialogUpdate = lazy(() => import('./DialogUpdate'))

export default function TemplateControl({ 
    title, 
    subtitle,
    pageState,
    role=false, 
    fullData, 
    refreshData, 
    searchItem, 
    setSearchItem, 
    setPage, 
    searchTerm 
}) {
    const [selectedIds, setSelectedIds] = useState([]);
    const [openToggle, setOpenToggle] = useState(false)
    const [showBatch, setShowBatch] = useState(false)
    const [avatar, setAvatar] = useState("")
    const [showNOID, setShowNOID] = useState({
        status: false,
        data: [],
        verifData: []
    })
    const [openDialogUpdate, setOpenDialogUpdate] = useState({
        status: false,
        data: []
    })
    const [openDetail, setOpenDetail] = useState({
        status: false,
        data: []
    })
    const [settings, setSettings] = useState(null);
    
    useEffect(() => {
        getSettings().then(setSettings);
    }, []);

    useEffect(() => {
        setPage(1)
    }, [searchTerm, setPage])

    const handlePreviewAvatar = (e) => {
        const file = e.target.files[0]
        if (file) {
            const validation = validateFileSize(file, settings?.max_upload_size); 
            if (validation.isValid) {
                const previewURL = URL.createObjectURL(file)
                setAvatar(previewURL)
            } else {
                setAvatar("")
                Swal.fire({
                    icon: 'error',
                    text: validation.error
                }) 
                e.target.value = ''; 
            }
        }
    }

    const handleCheckAll = (e) => {
        if (e.target.checked) {
        const allIds = fullData?.items?.map((item) => item.id);
        setSelectedIds(allIds);
        } else {
        setSelectedIds([]);
        }
    };

    const handleCheckItem = (id) => {
        setSelectedIds((prev) => {
            const currentIds = prev || [];
            return currentIds?.includes(id) ? currentIds?.filter((item) => item !== id) : [...currentIds, id]
        }
        );
    };

    const handleDelete = async () => {
        if (selectedIds.length === 0) {
            return Swal.fire({
                title: 'Tidak ada data terpilih!',
                text: 'Silakan pilih setidaknya satu data yang ingin dihapus.',
                icon: 'info',
                confirmButtonText: 'Mengerti',
                confirmButtonColor: '#3085d6',
            })
        };

        const result = await Swal.fire({
            title: 'Apakah kamu yakin?',
            text: `Kamu akan menghapus ${selectedIds.length} data. Aksi ini tidak dapat dibatalkan!`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, hapus semua!',
            cancelButtonText: 'Batal'
        });
        
        if (result.isConfirmed) {
            Swal.fire({ title: 'Menghapus...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

            const batch = pb.createBatch();
    
            selectedIds.forEach((id) => {
                batch.collection('users').delete(id);
            });
    
            try {
                await batch.send();
                await Swal.fire(
                    'Terhapus!',
                    'Data berhasil dihapus dari server.',
                    'success'
                ).then(() => {
                    setSelectedIds([])
                    refreshData()
                });
            } catch (err) {
                if (import.meta.env.DEV) {
                    console.log(err.originalError)
                }
                Swal.fire(
                    'Gagal!',
                    'Terjadi kesalahan saat menghapus data: ' + err.message,
                    'error'
                );
            }
        }

    }

    const handleToggleClose = () => {
        setAvatar("")
        setOpenToggle(false)
    }

    return (
        <>  
            <DialogCreate 
            title={title} 
            openToggle={openToggle} 
            role={role} 
            refreshData={refreshData}
            setOpenToggle={handleToggleClose} 
            handlePreviewAvatar={handlePreviewAvatar} 
            avatar={avatar} 
            />

            <DialogUpdate 
            title={title} 
            pageState={pageState}
            role={role}
            refreshData={refreshData}
            openToggle={openDialogUpdate} 
            setOpenToggle={setOpenDialogUpdate} 
            setOpenDetail={setOpenDetail}
            handlePreviewAvatar={handlePreviewAvatar} 
            avatar={avatar} 
            setAvatar={setAvatar}
            />

            <DialogDetail 
            open={openDetail?.status} 
            onClose={() => setOpenDetail((prev) => ({ ...prev, status: false }))} 
            detail={openDetail?.data} 
            setOpenEdit={setOpenDialogUpdate}
            role={role}/>

            <BatchUploadUser
            show={showBatch}
            setShow={setShowBatch}
            />

            <LayoutDashboard 
            icon={<Users size={32} />}
            title={title} 
            subtitle={subtitle} 
            searchItem={searchItem}
            setSearchItem={setSearchItem} 
            setSelectedIds={setSelectedIds}
            fullData={fullData} >
                <div className="flex justify-end gap-2 md:gap-5">
                    <button 
                        className='px-2.5 py-1 rounded-sm border-2 border-black text-black dark:border-white dark:text-white' 
                        onClick={() => setOpenToggle(true)}
                    >
                        <UserRoundPlus  />
                    </button>
                    { role === 'edmin' && (
                        <>
                            <button 
                                className='px-2.5 py-1 rounded-sm border-2 border-black text-black dark:border-white dark:text-white' 
                                onClick={() => handleDelete()}
                            >
                                <UserRoundX />
                            </button>
                            <button 
                                className='px-2.5 py-1 rounded-sm border-2 border-black text-black dark:border-white dark:text-white' 
                                onClick={() => setShowBatch(true)}
                            >
                                <CloudUpload />
                            </button>
                        </>
                    ) }
                </div>
                { fullData?.items?.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                    <FaPeopleGroup className='w-16 h-16 opacity-20 mb-4' />
                    <p className="text-xl font-semibold">Petugas "{searchTerm}" tidak ditemukan</p>
                    <p className="text-sm">Coba kata kunci lain atau periksa ejaan Anda.</p>
                    </div>
                ) : (
                    <div className="w-full gap-5 overflow-x-auto pb-20">
                        {/* desktop */}
                        <table className="hidden md:table shadow-md">
                        <thead>
                            <tr>
                                { role === 'edmin' && (
                                    <th className='w-24'>
                                        <label>
                                        <input type="checkbox" className="checkbox" onChange={handleCheckAll} checked={selectedIds?.length === fullData?.items?.length && fullData?.items?.length > 0} />
                                        </label>
                                    </th>
                                )}
                                <th>Name</th>
                                <th>Kode</th>
                                {/* <th>No. Identitas</th> */}
                                {/* <th>Type Users</th> */}
                                { role === 'edmin' && (
                                    <th>Position</th>
                                ) }
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            { fullData?.items?.map((data) => {
                            const avatarUrl = pb.files.getURL(data, data?.avatar)
                            const verifData = data?.expand?.verification_via_users
                            return (
                                <tr key={data.id}>
                                    { role === 'edmin' && (
                                        <th>
                                            <label>
                                            <input type="checkbox" className="checkbox" checked={selectedIds.includes(data.id)} onChange={() => handleCheckItem(data.id)} />
                                            </label>
                                        </th>
                                    )}
                                    <td className='w-48 truncate'>
                                        <div className="flex items-center gap-3">
                                            <div className="avatar outline-2 rounded-2xl">
                                                <div className="mask mask-squircle h-12 w-12">
                                                { data?.avatar ? (
                                                    <img
                                                        src={avatarUrl}
                                                        alt={data?.name} />
                                                    ) : (
                                                    <div className="flex justify-center p-1">
                                                        <UserRound size={40} />
                                                    </div>
                                                ) }
                                                </div>
                                            </div>
                                            <div>
                                                <div className="font-bold">
                                                    {data?.name ? data?.name : 'N/A'}
                                                </div>
                                                <div className="text-sm opacity-50">
                                                    { data?.email ? data?.email : 'Hidden' }
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{data?.id}</td>
                                    {/* <td className='uppercase'>
                                        <button onClick={() => setShowNOID({ status: true, data: data, verifData: verifData })} 
                                        className={`
                                            ${verifData?.no_identity ? 
                                            'text-black dark:text-white' : 
                                            'text-slate-500'}`}>
                                            {verifData?.no_identity || 'N/A'}
                                        </button>
                                    </td> */}
                                    {/* <td className='capitalize'>
                                        <span className={`px-1.5 py-0.5 border-be-2 text-xs rounded-sm 
                                            ${verifData?.users_type === 'student' ? 
                                                'border-blue-500' 
                                            : verifData?.users_type === 'teacher' ?  
                                                'border-green-600'
                                            :   'border-slate-400'}`}>
                                            {verifData?.users_type || 'Unknow'}
                                        </span>
                                    </td> */}
                                    { role === 'edmin' && (
                                        <td className='capitalize'>
                                            <span className={`px-1.5 py-0.5 border-be-2 text-xs rounded-sm 
                                                ${data.role === 'users' ? 
                                                    'border-blue-500' : 
                                                data.role === 'petugas' ?
                                                    'border-yellow-300'
                                                :   'border-red-500'}`}>
                                                {data?.role}
                                            </span>
                                        </td>
                                    ) }
                                    <th className='text-end'>
                                        <button className="btn btn-neutral btn-xs" onClick={() => setOpenDetail((prev) => ({ ...prev, status: true, data: data }))}>details</button>
                                    </th>
                                </tr>
                            )
                            }) }
                        </tbody>
                        </table>
                        
                        {/* mobile */}
                        <table className="table md:hidden shadow-md">
                            <thead>
                                <tr>
                                    { role === 'edmin' && (
                                        <th>
                                            <label>
                                            <input type="checkbox" className="checkbox" onChange={handleCheckAll} checked={selectedIds?.length === fullData?.items?.length && fullData?.items?.length > 0} />
                                            </label>
                                        </th>
                                    )}
                                    <th>Name</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                { fullData?.items?.map((data) => {
                                const avatarUrl = pb.files.getURL(data, data.avatar)
                                return (
                                    <tr key={data.id}>
                                        { role === 'edmin' && (
                                            <th>
                                                <label>
                                                <input type="checkbox" className="checkbox" checked={selectedIds.includes(data.id)} onChange={() => handleCheckItem(data.id)} />
                                                </label>
                                            </th>
                                        )}
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="avatar flex flex-col">
                                                    <div className="mask mask-squircle h-12 w-12">
                                                    { data?.avatar ? (
                                                        <img
                                                            src={avatarUrl}
                                                            alt={data?.name} />
                                                        ) : (
                                                        <div className="bg-[#a9a9a9] flex justify-center p-1">
                                                            <UserRound size={40} />
                                                        </div>
                                                    ) }
                                                    </div>
                                                </div>
                                                <div className='flex flex-col gap-1 w-40'>
                                                    <div className="font-bold truncate">
                                                        {data?.name ? data?.name : 'N/A'}
                                                    </div>
                                                    <div className="text-xs opacity-50 truncate">
                                                        { data?.email ? data?.email : 'Hidden' }
                                                    </div>
                                                    { role == 'edmin' && (
                                                        <div className="text-xs opacity-75">
                                                            { data?.role }
                                                        </div>
                                                    ) }
                                                    <button className="btn btn-neutral btn-xs" onClick={() => setOpenDetail((prev) => ({ ...prev, status: true, data: data }))}>
                                                        detail
                                                    </button>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )
                                }) }
                            </tbody>
                        </table>
                        
                        { showNOID.status && (
                            <ImagePreviewModal
                            isOpen={showNOID.status}
                            onClose={() => setShowNOID({ status: false, data: [] })}
                            userName={showNOID.data.name}
                            fileUrl={pb.files.getURL(showNOID.verifData, showNOID.verifData.proof_identity)}
                            />
                        ) }

                        <div className="flex flex-col items-center gap-2 my-4">
                            <div className="join">
                                <button 
                                className="join-item btn btn-sm"
                                disabled={fullData?.page <= 1}
                                onClick={() => {
                                    setPage(fullData?.page - 1)
                                    refreshData()
                                }}
                                >
                                « Prev
                                </button>
                                
                                <button className="join-item btn btn-sm no-animation">
                                Halaman {fullData?.page} dari {fullData?.totalPages}
                                </button>
                                
                                <button 
                                className="join-item btn btn-sm"
                                disabled={fullData?.page >= fullData?.totalPages}
                                onClick={() => {
                                    setPage(fullData?.page + 1)
                                    refreshData()
                                }}
                                >
                                Next »
                                </button>
                            </div>
                        </div>
                    </div>
                ) }
            </LayoutDashboard>
        </>
    )
}
