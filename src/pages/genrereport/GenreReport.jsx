import React, { useState, useEffect } from 'react';
import PocketBase from 'pocketbase';
import GenreTable from './GenreTable';
import { pb } from '@/utils/pocketbase';

export default function GenreReport() {
    const [genres, setGenres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMonth, setSelectedMonth] = useState(
        new Date().toISOString().slice(0, 7)
    );
    
    const fetchGenreStatistics = async (selectedMonth = "") => {
        setLoading(true);

        try {
            let filter = "";

            if (selectedMonth) {
                const [year, month] = selectedMonth.split("-").map(Number);
                const startDate = new Date(year, month - 1, 1);
                const endDate = new Date(year, month, 1);

                filter = `created >= "${startDate.toISOString()}" && created < "${endDate.toISOString()}"`;
            }

            const records = await pb.collection("loan_details").getFullList({
                filter,
                expand: "book_id,book_id.category",
                sort: "-created",
            });

            const genreCountMap = {};
            const bookMap = {};

            records.forEach((current) => {
                const book = current.expand?.book_id;
                if (!book) return;

                bookMap[book.id] = book;

                const categories = book.expand?.category;
                const categoryList = Array.isArray(categories)
                    ? categories
                    : categories ? [categories] : [];

                categoryList.forEach((cat) => {
                    const genreName = cat.name?.trim();
                    if (!genreName) return;

                    if (!genreCountMap[genreName]) {
                        genreCountMap[genreName] = {
                            name: genreName,
                            totalBorrowed: 0,
                        };
                    }

                    genreCountMap[genreName].totalBorrowed += 1;
                });
            });

            const sortedGenres = Object.values(genreCountMap).sort(
                (a, b) => b.totalBorrowed - a.totalBorrowed
            );

            setGenres({
                book: Object.values(bookMap),
                genre: sortedGenres,
            });

        } catch (error) {
            if (import.meta.env.DEV) {
                console.error("Gagal menghitung statistik genre favorit:", error);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGenreStatistics(selectedMonth);
    }, [selectedMonth]);

    return (
        <div className="p-6 min-h-screen">
        {/* HEADER */}
        <div className="mb-6 flex justify-between items-center">
            <div>
                <h1 className="text-2xl font-bold">Laporan Kategori & Genre Favorit</h1>
                <p className="text-sm">Analisis minat baca anggota berdasarkan kategori atau genre buku yang sering dipinjam.</p>
            </div>
        </div>
        <div className="flex justify-between gap-3 mb-3">
            <input
                type="month"
                className="input input-sm input-bordered"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                onFocus={(e) => e.target.showPicker()}
            />
            <button 
            onClick={fetchGenreStatistics}
            className="btn btn-outline btn-sm"
            >
                Refresh Data
            </button>
        </div>

        {/* TABEL DATA STATISTIK */}
        <GenreTable 
        genres={genres}
        loading={loading} />
        </div>
    );
}
