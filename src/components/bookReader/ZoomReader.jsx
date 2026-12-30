import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import React, { useLayoutEffect, useRef } from 'react'

export default function ZoomReader({
    zoom,
    setZoom,
    scrollContainerRef,
    pageStep
}) {
    const zoomAnchorRef = useRef(null);

    const handleZoom = (newZoom) => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const pages = [...container.querySelectorAll('[data-page-number]')];

        const page = pages.find(el => {
            const rect = el.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();

            return rect.bottom > containerRect.top &&
                rect.top < containerRect.bottom;
        });

        if (page) {
            const rect = page.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();

            zoomAnchorRef.current = {
                page: Number(page.dataset.pageNumber),
                offset: (containerRect.top - rect.top) / pageStep
            };
        }

        setZoom(newZoom);
    };
    
    useLayoutEffect(() => {
        const anchor = zoomAnchorRef.current;
        const container = scrollContainerRef.current;

        if (!anchor || !container) return;

        container.scrollTop = (
            anchor.page - 1 + anchor.offset
        ) * pageStep;

        zoomAnchorRef.current = null;
    }, [pageStep]);
    return (
        <div className="fixed top-3 z-10 w-fit flex justify-center items-center gap-2 bg-white/80 backdrop-blur-md p-1 rounded-xl border-2 border-black shadow-lg pointer-events-auto">
            <button
                onClick={() => handleZoom(
                    prev => Math.max(0.2, +(prev - 0.1).toFixed(1))
                )}
                className="p-1.5 rounded-lg border-2 border-black text-black hover:bg-gray-400 transition-all"
                title="Zoom Out"
                disabled={zoom <= 0.2}
            >
                <ZoomOut size={16} />
            </button>

            <span className="text-xs font-mono text-black min-w-[45px] text-center">
                {Math.round(zoom * 100)}%
            </span>

            <button
                 onClick={() => handleZoom(
                    prev => Math.min(2, +(prev + 0.1).toFixed(1))
                )}
                className="p-1.5 rounded-lg border-2 border-black text-black hover:bg-gray-400 transition-all"
                title="Zoom In"
                disabled={zoom >= 2}
            >
                <ZoomIn size={16} />
            </button>

            <div className="w-[1px] h-4 bg-zinc-700 mx-1" />

            <button
                onClick={() => setZoom(1)}
                className="p-1.5 rounded-lg border-2 border-black text-black hover:bg-gray-400 transition-all"
                title="Reset Zoom"
            >
                <RotateCcw size={16} />
            </button>
        </div>
    )
}