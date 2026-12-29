
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search, Users, X } from "lucide-react";

import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/animate-ui/primitives/headless/dialog";

export default function Views({ pb, book, onClose, theme }) {
  const [search, setSearch] = useState("");

  const { data: readers = [], isLoading, isError } = useQuery({
    queryKey: ["reading-history", book?.id],
    queryFn: () =>
      pb.collection("history_reads").getFullList({
        filter: `book = "${book.id}"`,
        sort: "-created",
        expand: "user",
      }),
    enabled: !!book?.id,
  });

  const filteredReaders = readers.filter(({ expand }) => {
    const user = expand?.user;
    const keyword = search.toLowerCase();

    return [user?.name, user?.username, user?.email]
      .some((value) => value?.toLowerCase().includes(keyword));
  });

  return (
    <Dialog open={!!book} onClose={onClose}>
        <DialogBackdrop className="fixed inset-0 z-50 bg-black/50" />
        <DialogPanel
        data-theme={theme}
        className="fixed left-1/2 top-1/2 z-50 w-[95vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 shadow-2xl sm:w-full overflow-hidden p-5"
        >
        <DialogHeader>
            <div className="flex items-center justify-between">
            <div>
                <DialogTitle className="text-lg font-bold">
                    Riwayat Pembaca
                </DialogTitle>
                <DialogDescription className="line-clamp-1">
                {book?.title}
                </DialogDescription>
            </div>
            <DialogClose className="btn btn-sm btn-circle btn-ghost">
                <X size={18} />
            </DialogClose>
            </div>
        </DialogHeader>

        <div className="stats mt-3 w-full shadow">
            <div className="stat py-3">
            <div className="stat-figure text-primary">
                <Users size={22} />
            </div>
            <div className="stat-title">Total Pembaca</div>
            <div className="stat-value text-2xl">{readers.length}</div>
            </div>
        </div>

        <label className="input input-bordered mt-3 flex w-full items-center gap-2">
            <Search size={18} />
            <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pembaca..."
            />
        </label>

        <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
            {isLoading ? (
            <div className="flex justify-center p-8">
                <span className="loading loading-spinner" />
            </div>
            ) : isError ? (
            <p className="py-8 text-center text-error">
                Gagal memuat data pembaca.
            </p>
            ) : filteredReaders.length ? (
            filteredReaders.map((item) => {
                const user = item.expand?.user;

                return (
                <div key={item.id} className="rounded-lg border p-3 mb-3">
                    <p className="font-semibold">
                    {user?.name || user?.username || "-"}
                    </p>
                    <p className="text-sm text-base-content/60">
                    {user?.role || "-"}
                    </p>
                    <p className="mt-1 text-xs text-base-content/50">
                    Dibaca: {new Date(item.created).toLocaleDateString("id-ID")}
                    </p>
                </div>
                );
            })
            ) : (
            <p className="py-8 text-center text-sm text-base-content/60">
                Tidak ada data pembaca.
            </p>
            )}
        </div>

        <DialogFooter>
            <button className="btn btn-sm" onClick={onClose}>
            Tutup
            </button>
        </DialogFooter>
        </DialogPanel>
    </Dialog>
  );
}
