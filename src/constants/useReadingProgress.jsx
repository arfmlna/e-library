
import { useCallback, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    getLocalProgress,
    saveLocalProgress,
} from "./readingProgressDB";

export function useReadingProgress({
    pb,
    userId,
    bookId,
    currentPage,
    totalPages,
    enabled = true,
    readyToSave = false,
    isNavigatingRef
}) {
    const latestProgress = useRef(null);
    const dirty = useRef(false);
    const syncing = useRef(false);

    const { data: initialPage = 1, isLoading, isFetching } = useQuery({
        queryKey: ["reading-progress", userId, bookId],

        enabled: !!userId && !!bookId,

        queryFn: async () => {
            try {
                const remote = await pb.collection("reading_progress")
                    .getFirstListItem(
                        `user = "${userId}" && book = "${bookId}"`
                    );

                const latest = {
                    bookId,
                    currentPage: remote.current_page,
                    totalPages: remote.total_pages,
                    updatedAt: remote.updated,
                    recordId: remote.id,
                };

                latestProgress.current = latest;
                dirty.current = false;

                await saveLocalProgress(userId, latest);

                return latest.currentPage || 1;
            } catch (error) {
                if (error.status !== 404 && !navigator.onLine) {
                    const local = await getLocalProgress(userId, bookId);

                    latestProgress.current = local;
                    dirty.current = !!local;

                    return local?.currentPage || 1;
                }

                if (error.status === 404) {
                    const local = await getLocalProgress(userId, bookId);

                    if (local) {
                        latestProgress.current = local;
                        dirty.current = true;
                        return local.currentPage || 1;
                    }

                    return 1;
                }

                throw error;
            }
        },

        staleTime: 0,
        refetchOnMount: 'always',
    });

    // Simpan perubahan halaman ke IndexedDB
    useEffect(() => {
         if (!enabled || !readyToSave || !userId || !bookId || isLoading || isNavigatingRef.current) return;

        const data = {
            bookId,
            currentPage,
            totalPages,
            updatedAt: new Date().toISOString(),
            recordId: latestProgress.current?.recordId || null,
        };

        latestProgress.current = data;
        dirty.current = true;

        saveLocalProgress(userId, data).catch((error) => {
            if (import.meta.env.DEV) {
                console.error("Gagal menyimpan progres lokal:", error);
            }
        });
    }, [enabled, readyToSave, userId, bookId, currentPage, totalPages, isLoading]);

    // Sinkronisasi ke PocketBase
    const syncProgress = useCallback(async () => {
        if (!dirty.current || syncing.current || !latestProgress.current) return;

        syncing.current = true;
        const data = { ...latestProgress.current };

        try {
            const payload = {
                user: userId,
                book: bookId,
                current_page: data.currentPage,
                total_pages: data.totalPages,
            };

            let record;

            if (data.recordId) {
                record = await pb.collection("reading_progress")
                    .update(data.recordId, payload);
            } else {
                try {
                    record = await pb.collection("reading_progress")
                        .create(payload);
                } catch (error) {
                    if (error.status !== 400) throw error;

                    record = await pb.collection("reading_progress")
                        .getFirstListItem(
                            `user = "${userId}" && book = "${bookId}"`
                        );

                    record = await pb.collection("reading_progress")
                        .update(record.id, payload);
                }
            }

            latestProgress.current.recordId = record.id;

            await saveLocalProgress(userId, {
                ...data,
                recordId: record.id,
                updatedAt: record.updated,
            });

            if (latestProgress.current.updatedAt === data.updatedAt) {
                dirty.current = false;
            }
        } catch (error) {
            if (import.meta.env.DEV) {
                console.error("Gagal sinkronisasi progres:", error);
            }
        } finally {
            syncing.current = false;
        }
    }, [pb, userId, bookId]);

    // Sinkronisasi berkala dan ketika halaman ditinggalkan
    useEffect(() => {
        if (!userId || !bookId || isLoading) return;

        const interval = setInterval(syncProgress, 30000);

        const handleVisibility = () => {
            if (document.visibilityState === "hidden") syncProgress();
        };

        const handlePageHide = () => syncProgress();

        document.addEventListener("visibilitychange", handleVisibility);
        window.addEventListener("pagehide", handlePageHide);

        return () => {
            clearInterval(interval);
            document.removeEventListener("visibilitychange", handleVisibility);
            window.removeEventListener("pagehide", handlePageHide);
            syncProgress();
        };
    }, [userId, bookId, isLoading, syncProgress]);

    return {
        initialPage,
        isLoading,
        isFetching,
        syncProgress,
    };
}
