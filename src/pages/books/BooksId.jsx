import React, { lazy, Suspense } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { pb } from '../../utils/pocketbase'
import { useQuery } from '@tanstack/react-query';

const BookFlip = lazy(() => import('../../components/bookFlip/BookFlip')) 
const Loading = lazy(() => import('@/components/ui/Loading'))
const Error = lazy(() => import('@/components/ui/Error'))
const NotFound = lazy(() => import('@/components/ui/NotFound'))

export default function BooksId() {
    const { bookId } = useParams()
    const location = useLocation()
    
    const bookData = location.state?.bookData;
    const userId = pb.authStore.record.id
    const bookState = pb.files.getURL(bookData, bookData.pdfFile)

    const { data: getBook, isLoading, error, refetch: refreshData } = useQuery({
        queryKey: ['book', bookId],
        queryFn: async () => {
            const data = pb.collection('books').getOne(`${bookId}`)
            const pdfUrl = pb.files.getURL(data, data?.pdfFile)
            return {
                ...data,
                pdfUrl: pdfUrl
            }
        },
    });

    const book = bookState ? bookState : getBook?.pdfUrl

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
                        <Error refetch={refreshData} variant='card' />
                    </div>
                ) : 
                    !book ? (
                        <div className="max-w-2xl mx-auto flex items-center h-screen">
                            <NotFound />
                        </div>
                    ) : (
                        <BookFlip path={book} pb={pb} userId={userId} bookId={bookId} />
                    ) }
                </div>
            </Suspense>
        </div>
    )
}
