import Poster from '@/components/book/Poster';
import React from 'react';


export default function GenreTable({ genres, loading }) {
    const genreList = genres?.genre || [];
    const books = genres?.book || [];

    if (loading) {
        return (
            <div className="rounded-xl p-10 text-center shadow-sm">
                Menganalisis minat kategori buku...
            </div>
        );
    }

    if (!genreList.length) {
        return (
            <div className="rounded-xl p-10 text-center shadow-sm">
                Belum ada riwayat peminjaman buku untuk dianalisis.
            </div>
        );
    }

    const totalAllLoans = genreList.reduce(
        (sum, item) => sum + item.totalBorrowed, 0
    );

    return (
        <div className="rounded-xl border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-300 dark:bg-gray-800 text-xs uppercase font-semibold border-b">
                            <th className="p-4 w-24 text-center">Peringkat</th>
                            <th className="p-4 w-1/4">Nama Kategori / Genre</th>
                            <th className="p-4">Visualisasi Tren Minat Baca</th>
                            <th className="p-4 text-center w-40">Total Dipinjam</th>
                        </tr>
                    </thead>

                    <tbody className="text-sm">
                        {genreList.map((row, index) => {
                            const rank = index + 1;
                            const percentage = totalAllLoans > 0
                                ? Math.round((row.totalBorrowed / totalAllLoans) * 100)
                                : 0;

                            const categoryBooks = books.filter((book) => {
                                const categories = book.expand?.category;
                                const categoryList = Array.isArray(categories)
                                    ? categories
                                    : categories ? [categories] : [];

                                return categoryList.some(
                                    (cat) => cat.name?.trim() === row.name
                                );
                            });

                            return (
                                <tr
                                    key={row.name}
                                    className="hover:bg-gray-300 dark:hover:bg-gray-700 transition"
                                >
                                    <td className="p-4 text-center font-bold">
                                        <span className={`inline-block px-2.5 py-1 rounded-full text-xs ${
                                            rank === 1 ? "bg-purple-100 text-purple-800 border border-purple-200" :
                                            rank === 2 ? "bg-indigo-100 text-indigo-800" :
                                            rank === 3 ? "bg-blue-100 text-blue-800" :
                                            "bg-gray-100 text-gray-600"
                                        }`}>
                                            #{rank}
                                        </span>
                                    </td>

                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            {categoryBooks[0] && (
                                                <div className="mask mask-squircle w-11 h-14 bg-base-300 shadow-sm">
                                                    <Poster
                                                        data={categoryBooks[0]}
                                                        width={50}
                                                        height={50}
                                                    />
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-semibold capitalize">
                                                    {row.name}
                                                </p>
                                                <p className="text-xs text-base-content/60">
                                                    {categoryBooks.length} buku tersedia
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <progress
                                                className={`progress w-full ${
                                                    rank === 1 ? "progress-secondary" : "progress-primary"
                                                }`}
                                                value={percentage}
                                                max="100"
                                            />
                                            <span className="w-10 text-right text-xs font-bold">
                                                {percentage}%
                                            </span>
                                        </div>
                                    </td>

                                    <td className="p-4 text-center font-bold">
                                        {row.totalBorrowed}{" "}
                                        <span className="text-xs font-normal">kali</span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

