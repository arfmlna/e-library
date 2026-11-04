import React from "react";

export default function PreviewTable({ data, fileName }) {
    if (!data || data.length === 0) return null;

    return (
        <div className="border-t pt-2 border-base-200">
        <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-bold">
                Pratinjau Dokumen: <span className="font-mono font-normal">{fileName}</span>
            </h3>
            <span className="px-1.5 py-0.5 border-2 text-xs rounded-sm">{data.length} Baris Ditemukan</span>
        </div>

        <div className="overflow-x-auto max-h-96 border border-base-300 rounded-xl shadow-inner">
            <table className="table table-zebra table-sm table-pin-rows">
            <thead>
                <tr className="text-xs">
                    <th className="font-semibold text-black dark:text-white">No</th>
                    <th className="font-semibold text-black dark:text-white">Kode Buku</th>
                    <th className="font-semibold text-black dark:text-white">Judul Buku (Title)</th>
                    <th className="font-semibold text-black dark:text-white">Penulis (Author)</th>
                    <th className="font-semibold text-black dark:text-white">Tipe (BookType)</th>
                    <th className="font-semibold text-black dark:text-white">Stok</th>
                    <th className="font-semibold text-black dark:text-white">Kode Kategory</th>
                    <th className="font-semibold text-black dark:text-white">Kode Supplier</th>
                    <th className="font-semibold text-black dark:text-white">Berkas Poster</th>
                    <th className="font-semibold text-black dark:text-white">Berkas PDF</th>
                </tr>
            </thead>
            <tbody>
                {data.map((row, idx) => (
                <tr key={idx} className="text-xs">
                    <th>{idx + 1}</th>
                    <td className="font-mono font-bold">{row.previewKodeBuku}</td>
                    <td className="font-semibold">{row.Title || "-"}</td>
                    <td className="font-semibold">{row.Author || "-"}</td>
                    <td className="">
                        <span className={`px-1.5 py-0.5 border-be-2 text-xs rounded-sm 
                            ${row.BookType === 'digital' ? 
                                'border-green-600' : 
                                'border-slate-400'}`}>
                            {row.BookType || "digital"}
                        </span>
                    </td>
                    <td className="font-mono font-semibold">{row.BookType === "digital" ? 'N/A' : (row.Stock || 0)}</td>
                    <td className="font-mono font-semibold">{row.KodeKategori || "00"}</td>
                    <td className="font-mono font-semibold">{row.KodeSupplier || "00"}</td>
                    <td>
                    {row.PosterName ? (
                        row.hasPoster ? (
                        <span className="text-success flex items-center gap-1">✓ <span className="text-[10px] text-black dark:text-white font-mono">({row.PosterName})</span></span>
                        ) : (
                        <span className="text-error font-medium">⚠️ File Hilang ({row.PosterName})</span>
                        )
                    ) : (
                        <span className="text-gray-400 italic">Tanpa Poster</span>
                    )}
                    </td>

                    {/* Status File PDF */}
                    <td>
                    {row.BookType === "digital" && row.PdfName ? (
                        row.hasPdf ? (
                            <span className="text-success flex items-center gap-1">✓ <span className="text-[10px] text-black dark:text-white font-mono">({row.PdfName})</span></span>
                        ) : (
                            <span className="text-error font-medium">⚠️ File Hilang ({row.PdfName})</span>
                        )
                    ) : row.BookType !== "digital" ? (
                        <span className="text-gray-400">-</span>
                    ) : (
                        <span className="text-warning italic">PDF Kosong</span>
                    )}
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
        </div>
    );
}
