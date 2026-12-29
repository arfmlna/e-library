import { Dialog, DialogBackdrop, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogPanel, DialogTitle } from '@/components/animate-ui/primitives/headless/dialog'
import { generateKodeBuku } from '@/utils/generate';
import { pb } from '@/utils/pocketbase';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import Swal from 'sweetalert2';

export default function DialogUpdate({
    title, 
    tb,
    refreshData,
    selectedCategories, 
    setSelectedCategories, 
    handleCheckboxChange, 
    openToggle, 
    setOpenToggle, 
    poster, 
    setPoster,
    handlePreviewPoster, 
    file, 
    handlePreviewFile,
    setOpenDialogUpdate,
    setOpenDetail
}){
    const [bookType, setBookType] = useState('digital')
    const theme = localStorage.getItem('theme')

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: () => pb.collection('category').getFullList({ sort: 'name' })
    });

    const {data: supplier} = useQuery({
        queryKey: ['supplier'],
        queryFn: () => pb.collection('supplier').getFullList({ sort: 'kode' })
    })

    useEffect(() => {
        if (openToggle?.data?.category && openToggle?.data?.bookType) {
            const defaultData = openToggle?.data?.expand?.category?.map(cat => ({
                id: cat.id,
                kode: cat.kode
            }));

            setSelectedCategories(defaultData);
            setBookType(openToggle.data.bookType)
        } else {
            setSelectedCategories([]); 
            setBookType('digital')
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [openToggle]);

    const handleSetOpenToggle = () => {
        setOpenToggle()
    }

    const handleUpdate = async (e, id) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const rawData = Object.fromEntries(formData.entries());

        const oldData = openToggle?.data || {};
        const oldSupplierId = oldData.supplier || "";
        const oldCategories = Array.isArray(oldData.category) 
            ? oldData.category 
            : (oldData.category ? [oldData.category] : []);
        const oldMainCategoryId = oldCategories[0] || "";
        const oldKodeBuku = oldData.kode_buku || "";

        const supplierId = formData.get('supplier') || "";
        const isDigital = rawData.bookType === 'digital';
        
        let newCategories = [];
        let mainCategoryId = "";
        let mainCategoryKode = "";

        if (isDigital) {
            if (selectedCategories.length > 0) {
                newCategories = selectedCategories.map(item => item.id);
                mainCategoryId = selectedCategories[0]?.id || "";
                mainCategoryKode = selectedCategories[0]?.kode || "";
            } else {
                newCategories = oldCategories;
                mainCategoryId = oldMainCategoryId;
            }
        } else {
            const formCatId = formData.get('category') || "";
            newCategories = formCatId ? [formCatId] : [];
            mainCategoryId = formCatId;
            mainCategoryKode = categories?.find(cat => cat.id === formCatId)?.kode || "";
        }

        const isCategoryChanged = mainCategoryId !== oldMainCategoryId;
        const isSupplierChanged = supplierId !== oldSupplierId;
        let kodeBuku = oldKodeBuku;

        if ((isCategoryChanged || isSupplierChanged) && mainCategoryKode) {
            const supplierKode = supplier?.find(sup => sup.id === supplierId)?.kode 
                || oldData.expand?.supplier?.kode 
                || "";
            kodeBuku = await generateKodeBuku(mainCategoryKode, supplierKode);
        }

        const combinedData = {
            ...rawData,
            supplier: supplierId,
            category: newCategories,
            kode_buku: kodeBuku,
        };

        const payload = Object.fromEntries(
            Object.entries(combinedData).filter(([_, value]) => {
                if (value === null || value === undefined) return false;
                if (typeof value === "string" && value.trim() === "") return false;
                if (Array.isArray(value) && value.length === 0) return false;
                // Buang input file jika user tidak memilih file baru (size 0)
                if (value instanceof File && value.size === 0) return false; 
                
                return true;
            })
        );

        Swal.fire({
            title: 'Mohon Tunggu',
            text: 'Sedang memperbaharui data...',
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading()
        });

        try {
            await pb.collection(tb).update(id, payload);
            await Swal.fire({ icon: 'success', title: 'Berhasil!', text: 'Data telah diperbaharui.', timer: 1500, showConfirmButton: false });
            
            e.target.reset();
            if (typeof setPoster === 'function') setPoster("");
            setPoster("")
            refreshData()
            setOpenDialogUpdate((prev) => ({...prev, status: false}))
            setOpenDetail((prev) => ({ ...prev, status: false }))
        } catch (error) {
            if (import.meta.env.DEV) {
                console.error("Error Detail PocketBase:", error?.data);
            }
            Swal.fire({ 
                icon: 'error', 
                title: 'Gagal Memperbaharui', 
                text: error.message || 'Terjadi kesalahan' 
            });
        }
    };
    
    const posterUrl = pb.files.getURL(openToggle.data, openToggle.data.poster)
    const bookUrl = pb.files.getURL(openToggle.data, openToggle.data.pdfFile)
    return (
        <Dialog open={openToggle?.status} onClose={handleSetOpenToggle}>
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
                <div className="overflow-y-auto max-h-[65vh] pr-1"
                style={{
                    scrollbarWidth: 'thin',
                    scrollbarGutter: 'stable'
                }}>
                    <form onSubmit={(e) => handleUpdate(e, openToggle?.data?.id)} method="post" className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-1.5">
                            <label className="label cursor-pointer justify-start gap-2 p-1 rounded transition-colors">
                                <span className="text-sm font-medium text-base-content/80">Book Type</span>
                            </label>
                            <select name="bookType" id="bookType" 
                            className='select border-2 select-bordered border-black dark:border-white w-full h-10 px-3 text-sm outline-none'
                            defaultValue={openToggle?.data?.bookType} onChange={(e) => setBookType(e.target.value)}>
                                <option value="digital">Digital</option>
                                <option value="academic">Academic</option>
                                <option value="nonAcademic">Non Academic</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="title" className="text-sm font-medium text-base-content/80">
                            Title<span className="text-error ml-0.5">*</span>
                            </label>
                            <input 
                            type="text" 
                            name="title" 
                            id="title" 
                            placeholder="Insert Title..." 
                            required 
                            defaultValue={openToggle?.data?.title}
                            className="w-full h-10 px-3 rounded-sm text-sm border-2 border-black dark:border-white placeholder:text-black dark:placeholder:text-white focus:outline-none focus:border-[3px]"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="author" className="text-sm font-medium text-base-content/80">
                            Author
                            </label>
                            <input 
                            type="text" 
                            name="author" 
                            id="author" 
                            placeholder="Insert Author..." 
                            defaultValue={openToggle?.data?.author}
                            className="w-full h-10 px-3 rounded-sm text-sm border-2 border-black dark:border-white placeholder:text-black dark:placeholder:text-white focus:outline-none focus:border-[3px]"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="poster" className="text-sm font-medium text-base-content/80">
                            Poster
                            </label>
                            <input 
                            type="file" 
                            name="poster" 
                            id="poster" 
                            onChange={handlePreviewPoster}
                            className="file-input file-input-neutral w-full shadow-none border-2 border-black dark:border-white file:bg-black dark:file:bg-white  file:text-white dark:file:text-black h-10 cursor-pointer outline-none" 
                            />
                            <div className="mt-2 overflow-hidden rounded-lg border border-base-300 shadow-inner bg-base-200">
                            {poster ? (
                                <img className="w-full max-h-40 object-cover aspect-video" src={poster} alt="poster preview" />
                            ) : openToggle?.data?.poster && (
                                <img className="w-full max-h-40 object-cover aspect-video" src={posterUrl} alt="poster current" />
                            )}
                            </div>
                        </div>
                    </div>
                    { bookType === 'digital' && (
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="pdfFile" className="text-sm font-medium text-base-content/80">
                                Book (PDF)
                                </label>
                                <div className="flex gap-2 items-center">
                                <input 
                                    type="file" 
                                    name="pdfFile" 
                                    id="pdfFile" 
                                    onChange={handlePreviewFile}
                                    className="file-input file-input-neutral w-full shadow-none border-2 border-black dark:border-white file:bg-black dark:file:bg-white  file:text-white dark:file:text-black h-10 cursor-pointer outline-none" 
                                />
                                {file ? (
                                    <a href={file} target="_blank" rel="noreferrer" className="btn h-10 min-h-10 px-3 border border-base-300">
                                    <ExternalLink size={16} />
                                    </a>
                                ) : openToggle?.data?.pdfFile && (
                                    <a href={bookUrl} target="_blank" rel="noreferrer" className="btn h-10 min-h-10 px-3 border border-base-300">
                                    <ExternalLink size={16} />
                                    </a>
                                )}
                                </div>
                            </div>
                        </div>
                    ) }
                    <div className="flex flex-col gap-2">
                        { bookType === 'digital' ? (
                        <div className="flex flex-col gap-1.5">
                            <span className="text-sm font-medium text-base-content/80">Categories</span>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 border-2 border-black dark:border-white rounded-lg">
                            {categories?.map((cat) => (
                                <label key={cat.id} className="label cursor-pointer justify-start gap-2 p-1 hover:bg-base-200 rounded transition-colors">
                                <input 
                                    type="checkbox" 
                                    className="checkbox checkbox-neutral checkbox-sm border-2 border-black dark:border-white"
                                    checked={selectedCategories.some(item => item.id === cat.id)}
                                    onChange={() => handleCheckboxChange(cat)}
                                />
                                <span className="text-sm text-base-content capitalize truncate">{cat.name}</span>
                                </label>
                            ))}
                            </div>
                        </div>
                        ) : (
                        <div className="flex flex-col gap-1.5">
                            <label className="label cursor-pointer justify-start gap-2 p-1 rounded transition-colors">
                                <span className="text-sm font-medium text-base-content/80">category</span>
                            </label>
                            <select 
                            name="category" 
                            id="category" 
                            defaultValue={openToggle?.data?.category?.[0] || ""} 
                            className='select border-2 select-bordered border-black dark:border-white w-full h-10 px-3 text-sm outline-none'
                            >
                                <option value="">choose category</option>
                                {categories?.map((item) => (
                                    <option key={item?.id} value={item?.id}>
                                        {item?.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        ) }
                    </div>
                    { bookType !== 'digital' && (
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="stock" className="label cursor-pointer justify-start gap-2 p-1 rounded transition-colors">
                                stock<span className="text-error ml-0.5">*</span>
                                </label>
                                <input type="number" name="stock" id="stock" required min={1} defaultValue={openToggle?.data?.stock}
                                className="w-full h-10 px-3 rounded-sm text-sm border-2 border-black dark:border-white placeholder:text-black dark:placeholder:text-white focus:outline-none focus:border-[3px]"
                                />
                            </div>
                        </div>
                    )}
                    <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1.5">
                                <label className="label cursor-pointer justify-start gap-2 p-1 rounded transition-colors">
                                    <span className="text-sm font-medium text-base-content/80">Supplier</span>
                                </label>
                                <select 
                                    name="supplier" 
                                    id="supplier" 
                                    defaultValue={openToggle?.data?.supplier || ""} 
                                    className='select border-2 select-bordered border-black dark:border-white w-full h-10 px-3 text-sm outline-none'
                                >
                                    <option value="">choose supplier</option>
                                    { supplier?.map((items) => (
                                        <option 
                                            key={items?.id} 
                                            value={items?.id}
                                        >
                                            {items?.supplier}
                                        </option>
                                    )) }
                                </select>
                            </div>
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
