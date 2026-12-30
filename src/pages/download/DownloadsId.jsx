import { getOfflineBookById } from '@/constants/globals'
import { pb } from '@/utils/pocketbase'
import { useQuery } from '@tanstack/react-query'
import React, { lazy, Suspense } from 'react'
import { useParams } from 'react-router-dom'

const BookFlip = lazy(() => import('@/components/bookFlip/BookFlip'))
const Loading = lazy(() => import('@/components/ui/Loading'))
const Error = lazy(() => import('@/components/ui/Error'))
const NotFound = lazy(() => import('@/components/ui/NotFound'))

export default function DownloadsId() {
    const { downloadId } = useParams()
    const userId = pb.authStore.record.id
    
    const { data: offlineBook, isLoading, refetch, error } = useQuery({
        queryKey: ['offlineBook', downloadId, userId],
        queryFn: async () => {
            const res = await getOfflineBookById(downloadId, userId)
            return res
        },
        enabled: !!downloadId && !!userId,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
        staleTime: Infinity,
        retry: false,
    })

    const pdfUrl = offlineBook?.pdfUrl


    return (
        <div className='w-full h-full flex flex-col'>
            <Suspense fallback={
                <div className='min-h-screen w-full flex justify-center items-center'>
                    <p className='text-center font-bold text-4xl'>Loading...</p>
                </div>
            }>
                <div className="min-h-screen">
                    { isLoading ? (
                            <div className="max-w-2xl mx-auto flex items-center h-screen">
                                <Loading />
                            </div>
                        ) : error ? (
                        <div className="max-w-2xl mx-auto flex items-center h-screen">
                            <Error refetch={refetch} variant='card' />
                        </div>
                    ) : 
                        !pdfUrl ? (
                            <div className="max-w-2xl mx-auto flex items-center h-screen">
                                <NotFound />
                            </div>
                        ) : (
                            <BookFlip path={pdfUrl} pb={pb} userId={userId} bookId={downloadId} />
                        )
                    }
                </div>
            </Suspense>
        </div>
    )
}
