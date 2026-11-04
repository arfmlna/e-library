import { Dialog, DialogBackdrop, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogPanel, DialogTitle } from '@/components/animate-ui/primitives/headless/dialog'
import { X } from 'lucide-react'

export default function DialogUpdate({
    title, 
    openToggle, 
    setOpenToggle, 
    handleUpdate, 
}){
    const theme = localStorage.getItem('theme')

    const handleSetOpenToggle = () => {
        setOpenToggle()
    }
    
    return (
        <Dialog open={openToggle?.status} onClose={handleSetOpenToggle}>
            <DialogBackdrop className="fixed inset-0 z-50 bg-black/40" />
            <DialogPanel data-theme={theme} className="fixed left-1/2 top-1/2 z-50 w-[95vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 p-6 shadow-2xl sm:w-full sm:p-8">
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
                <div className="overflow-hidden pr-1">
                    <form onSubmit={(e) => handleUpdate(e, openToggle?.data?.id)} method="post" className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="supplier" className="text-sm font-medium text-base-content/80">
                        Name<span className="text-error ml-0.5">*</span>
                        </label>
                        <input 
                        type="text" 
                        name="supplier" 
                        id="supplier" 
                        placeholder="Insert Supplier..." 
                        required 
                        defaultValue={openToggle?.data?.supplier}
                        className="w-full h-10 px-3 rounded-sm text-sm border-2 border-black dark:border-white placeholder:text-black dark:placeholder:text-white focus:outline-none focus:border-[3px]"
                        />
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
