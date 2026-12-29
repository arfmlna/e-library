import { Dialog, DialogBackdrop, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogPanel, DialogTitle } from '@/components/animate-ui/primitives/headless/dialog'
import { pb } from '@/utils/pocketbase'
import { X } from 'lucide-react'
import { useState } from 'react'
import Swal from 'sweetalert2'

export default function DialogUpdate({
    title, 
    role=null,
    pageState,
    refreshData,
    openToggle, 
    setOpenToggle, 
    setOpenDetail,
    avatar, 
    setAvatar,
    handlePreviewAvatar,
    handlePasswordChange,
    permittedRole
}){
    const [showPass, setShowPass] = useState(false)

    const theme = localStorage.getItem('theme')
    const avatarUrl = pb.files.getURL(openToggle.data, openToggle.data.avatar)

    const handleUpdate = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const rawData = Object.fromEntries(formData.entries());

        const payload = Object.fromEntries(
            Object.entries(rawData).filter(([_, value]) => {
                if (value === null || value === undefined) return false;
                if (typeof value === "string" && value.trim() === "") return false;
                if (Array.isArray(value) && value.length === 0) return false;
                if (value instanceof File && value.size === 0) return false;
                return true;
            })
        );

        if (payload.password) {
            payload.passwordConfirm = payload.password;
        }

        if (payload.role && (pageState === 'petugas' || pageState === 'users')) {
            payload.role = pageState;
        }

        Swal.fire({
            title: 'Mohon Tunggu',
            text: 'Sedang memperbaharui data...',
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading()
        });

        try {
            await pb.collection('users').update(openToggle?.data?.id, payload);

            await Swal.fire({
                icon: 'success',
                title: 'Berhasil!',
                text: 'Data telah update ditambahkan.',
                timer: 1500,
                showConfirmButton: false
            });

            e.target.reset();
            setAvatar("")
            refreshData()
            setOpenToggle((prev) => ({...prev, status: false}))
            setOpenDetail((prev) => ({ ...prev, status: false }))
        } catch (error) {
            if (import.meta.env.DEV) {
                console.error(error?.originalError || error);
            }
            Swal.fire({
                icon: 'error',
                title: 'Gagal Memperbaharui',
                text: error?.data?.message || error?.message || 'Terjadi kesalahan pada server'
            });
        }
    };

    const handleSetOpenToggle = () => {
        setOpenToggle(() => ({ status:false, data: [] }))
    }
    
    return (
        <Dialog data-theme={theme} open={openToggle?.status} onClose={handleSetOpenToggle}>
            <DialogBackdrop className="fixed inset-0 z-50 bg-black/40" />
            <DialogPanel data-theme={theme} className="fixed left-1/2 top-1/2 z-50 w-[95vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 p-6 shadow-2xl transition-all sm:w-full sm:p-8">
                <div className="w-full h-full bg-base-100 text-base-content">
                <button 
                    type="button"
                    onClick={handleSetOpenToggle} 
                    className="absolute right-4 top-4 rounded-full p-1.5 btn btn-circle btn-neutral btn-xs"
                >
                    <X size={18} />
                </button>

                <DialogHeader className="mb-5">
                    <DialogTitle className="text-xl font-bold tracking-wide uppercase text-center text-base-content">
                    UPDATED {title}
                    </DialogTitle>
                </DialogHeader>

                <div className="overflow-y-auto max-h-[65vh] pr-1">
                    <form onSubmit={handleUpdate} method="post" className="flex flex-col gap-4">
                    
                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-1.5 animate-fadeIn">
                            <label htmlFor="email" className="text-sm font-medium text-base-content/80">
                            Email<span className="text-error ml-0.5">*</span>
                            </label>
                            <input 
                            type="email" 
                            name="email" 
                            id="email" 
                            placeholder="Insert Email..." 
                            required 
                            autoComplete='email'
                            defaultValue={openToggle?.data?.email}
                            className="w-full h-10 px-3 rounded-sm text-sm border-2 border-black dark:border-white placeholder:text-black dark:placeholder:text-white focus:outline-none focus:border-[3px]"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="name" className="text-sm font-medium text-base-content/80">
                            Name<span className="text-error ml-0.5">*</span>
                            </label>
                            <input 
                            type="text" 
                            name="name" 
                            id="name" 
                            placeholder="Insert Name..." 
                            required 
                            autoComplete='username'
                            defaultValue={openToggle?.data?.name}
                            className="w-full h-10 px-3 rounded-sm text-sm border-2 border-black dark:border-white placeholder:text-black dark:placeholder:text-white focus:outline-none focus:border-[3px]"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-1.5">
                        <label htmlFor="role" className="text-sm font-medium text-base-content/80">
                            Role<span className="text-error ml-0.5">*</span>
                        </label>
                        <select 
                            name="role" 
                            id="role" 
                            defaultValue={openToggle?.data?.role}
                            className="select border-2 select-bordered border-black dark:border-white w-full h-10 px-3 text-sm outline-none"
                        >
                            { permittedRole.map((item, i) => <option key={i} value={item.value} className="bg-base-100 text-base-content">{item.name}</option> ) }
                        </select>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="avatar" className="text-sm font-medium text-base-content/80">
                            Avatar
                            </label>
                            <input 
                            type="file" 
                            name="avatar" 
                            id="avatar" 
                            onChange={handlePreviewAvatar}
                            className="file-input file-input-neutral w-full shadow-none border-2 border-black dark:border-white file:bg-black dark:file:bg-white  file:text-white dark:file:text-black h-10 cursor-pointer outline-none" 
                            />
                            <div className="mt-2 overflow-hidden rounded-lg border border-base-300 shadow-inner bg-base-200">
                            {avatar ? (
                                <img className="w-full max-h-40 object-cover aspect-video" src={avatar} alt="avatar preview" />
                            ) : openToggle?.data?.avatar && (
                                <img className="w-full max-h-40 object-cover aspect-video" src={avatarUrl} alt="avatar current" />
                            )}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <button 
                        type="button"
                        className={`btn btn-sm ${showPass ? 'btn-active' : 'btn-outline'} w-full justify-start gap-2`}
                        onClick={() => setShowPass(!showPass)}
                        >
                        <span>{showPass ? 'Cancel' : 'Set Password'}</span>
                        </button>
                        {showPass && (
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="password" className="text-sm font-medium text-base-content/80">
                            Password<span className="text-error ml-0.5">*</span>
                            </label>
                            <input 
                            type="password" 
                            name="password" 
                            id="password" 
                            placeholder="Insert Password..." 
                            required 
                            autoComplete='new-password'
                            onChange={handlePasswordChange}
                            className="w-full h-10 px-3 rounded-sm text-sm border-2 border-black dark:border-white placeholder:text-black dark:placeholder:text-white focus:outline-none focus:border-[3px]"
                            />
                        </div>
                        )}
                    </div>

                    <button 
                        type="submit" 
                        className="btn btn-neutral w-full h-10 mt-2 inline-flex items-center justify-center rounded-lg text-sm font-medium shadow"
                    >
                        Save Changes
                    </button>
                    </form>
                </div>

                </div>
            </DialogPanel>
        </Dialog>
    )
}
