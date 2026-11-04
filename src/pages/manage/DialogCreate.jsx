import { Dialog, DialogBackdrop, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogPanel, DialogTitle } from '@/components/animate-ui/primitives/headless/dialog'
import { pb } from '@/utils/pocketbase'
import { X } from 'lucide-react'
import Swal from 'sweetalert2'

export default function DialogCreate({
    title, 
    role=false, 
    refreshData,
    openToggle, 
    setOpenToggle, 
    avatar, 
    handlePreviewAvatar,
    handlePasswordChange
}){
    const theme = localStorage.getItem('theme')

    const handleAdd = async (e) => {
        e.preventDefault()
        const allInputData = new FormData(e.target)
        const data = Object.fromEntries(allInputData.entries())

        if (role !== 'edmin') {
            data.role = 'users'
        }

        data.emailVisibility = true
        data.status = 'verified'
        data.passwordConfirm = data.password
        
        Swal.fire({
            title: 'Mohon Tunggu',
            text: 'Sedang menyimpan data...',
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading()
        });

        try {
            await pb.collection('users').create(data);

            await Swal.fire({
                icon: 'success',
                title: 'Berhasil!',
                text: 'Data baru telah ditambahkan.',
                timer: 1500,
                showConfirmButton: false
            });

            e.target.reset();
            refreshData()
            setOpenToggle()
        } catch (error) {
            if (import.meta.env.DEV) {
                console.error("Error Detail:", error.data);
            }
            Swal.fire({
                icon: 'error',
                title: 'Gagal Menyimpan',
                text: error.message || 'Terjadi kesalahan pada server'
            });
        }
    }
    return (
        <Dialog open={openToggle} onClose={setOpenToggle}>
            <DialogBackdrop className="fixed inset-0 z-50 bg-black/40" />
            <DialogPanel data-theme={theme} className="fixed left-1/2 top-1/2 z-50 w-[95vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 p-6 shadow-2xl sm:w-full sm:p-8">
                <div className="w-full h-full bg-base-100 text-base-content">
                <button 
                    type="button"
                    onClick={setOpenToggle} 
                    className="absolute right-4 top-4 rounded-full p-0.5 btn btn-circle btn-neutral btn-xs"
                >
                    <X size={18} />
                </button>
                <DialogHeader className="mb-5">
                    <DialogTitle className="text-xl font-bold tracking-wide uppercase text-center text-base-content">
                    CREATE {title}
                    </DialogTitle>
                </DialogHeader>
                <div className="overflow-y-auto max-h-[70vh] pr-1">
                    <form onSubmit={handleAdd} method="post" className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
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
                        className="w-full h-10 px-3 rounded-sm text-sm border-2 border-black dark:border-white placeholder:text-black dark:placeholder:text-white focus:outline-none focus:border-[3px]"
                        />
                    </div>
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
                        className="w-full h-10 px-3 rounded-sm text-sm border-2 border-black dark:border-white placeholder:text-black dark:placeholder:text-white focus:outline-none focus:border-[3px]"
                        />
                    </div>
                    { role === 'edmin' && (
                        <div className="flex flex-col gap-1.5">
                        <label htmlFor="role" className="text-sm font-medium text-base-content/80">
                            Role<span className="text-error ml-0.5">*</span>
                        </label>
                        <select 
                            name="role" 
                            id="role" 
                            defaultValue="users"
                            className="select border-2 select-bordered border-black dark:border-white w-full h-10 px-3 text-sm outline-none"
                        >
                            <option value="petugas" className="">Petugas</option>
                            <option value="users" className="">Siswa</option>
                        </select>
                        </div>
                    )}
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
                        {avatar && (
                        <div className="mt-2 overflow-hidden rounded-lg border-2 border-base-300 shadow-inner">
                            <img className="w-full max-h-40 object-cover aspect-video" src={avatar} alt="avatar preview" />
                        </div>
                        )}
                    </div>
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
                        onChange={handlePasswordChange}
                        autoComplete='new-password'
                        className="w-full h-10 px-3 rounded-sm text-sm border-2 border-black dark:border-white placeholder:text-black dark:placeholder:text-white focus:outline-none focus:border-[3px] "
                        />
                    </div>
                    <button 
                        type="submit" 
                        className="btn btn-neutral w-full h-10 mt-2 inline-flex items-center justify-center rounded-lg text-sm font-medium shadow"
                    >
                        Submit
                    </button>
                    </form>
                </div>
                </div>
            </DialogPanel>
        </Dialog>
    )
}
