import { lazy } from 'react'

const Dashboard = lazy(() => import('@/pages/dashboard/Dashboard.jsx')) 
const Downloads = lazy(() => import('@/pages/download/Downloads.jsx')) 
const Books = lazy(() => import('@/pages/books/Books.jsx')) 
const BooksId = lazy(() => import('@/pages/books/BooksId.jsx')) 
const Profile = lazy(() => import('@/pages/profile/Profile.jsx')) 
const DownloadsId = lazy(() => import('@/pages/download/DownloadsId.jsx'))
const NotFound = lazy(() => import('@/NotFound'))
const BooksControl = lazy(() => import('@/pages/ebooks/book/BooksControl'))
const Reader = lazy(() => import('@/components/bookReader/Reader'))
const GenreReport = lazy(() => import('@/pages/genrereport/GenreReport'))
const TopBooksReport = lazy(() => import('@/pages/topbooksreport/TopBooksReport'))
const TopMembersReport = lazy(() => import('@/pages/topmembersreport/TopMembersReport'))
const AuthActivityLogs = lazy(() => import('@/pages/authactivity/AuthActivityLogs'))
const UsersSettings = lazy(() => import('@/pages/settings/UsersSettings'))
const EditProfileExtra = lazy(() => import('@/pages/profile/EditProfileExtra'))
const TopDigitalBook = lazy(() => import('@/pages/discovery/TopDigitalBook'))
const ChangePassword = lazy(() => import('@/pages/settings/ChangePassword'))
const ArticleDetail = lazy(() => import('@/pages/informationboard/ArticleDetail'))
const InformationBoard = lazy(() => import('@/pages/informationboard/InformationBoard'))
const AllBooks = lazy(() => import('@/pages/books/AllBooks'))
const AcademicBooks = lazy(() => import('@/pages/books/AcademicBooks'))
const NonAcademicBooks = lazy(() => import('@/pages/books/NonAcademicBooks'))
const Categories = lazy(() => import('@/pages/category/Categories'))
const CategoryId = lazy(() => import('@/pages/category/CategoryId'))
const Verification = lazy(() => import('@/pages/signs/Verification'))
const UserBorrowHistory = lazy(() => import('@/pages/pengajuan/UserBorrowHistory'))
const ReaderDownload = lazy(() => import('@/components/bookReader/ReaderDownload'))
const ReadsHistory = lazy(() => import('@/pages/readshistory/ReadHistory'))

export const pathElementForTeachers = [
    { path: '*', element: NotFound },
    { path: '/profile', element: Profile },
    { path: '/edit-profile', element: EditProfileExtra },
    { path: '/auth-logs', element: AuthActivityLogs },
    { path: '/setting', element: UsersSettings },
    { path: '/change-password', element: ChangePassword },
    
    { path: '/downloads', element: Downloads },
    { path: '/downloads/:downloadId', element: DownloadsId },
    { path: '/books', element: Books },
    { path: '/books/:bookId', element: BooksId },
    { path: '/category/', element: Categories },
    { path: '/category/:categoryName', element: CategoryId },
    { path: '/academic-books', element: AcademicBooks },
    { path: '/nonacademic-books', element: NonAcademicBooks },
    { path: '/all-books', element: AllBooks },
    { path: '/info-board', element: InformationBoard },
    { path: '/detail-article/:id', element: ArticleDetail },
    { path: '/verification', element: Verification },
    { path: '/flipbook/offline/:downloadId', element: DownloadsId },
    { path: '/flipbook/online/:bookId', element: BooksId },
    { path: '/reader/offline/:id', element: ReaderDownload  },
    { path: '/reader/online/:id', element: Reader },
    { path: '/request-history-borrow-book', element: UserBorrowHistory },
    { path: '/read-history-ebook', element: ReadsHistory },

    { path: '/dashboard', element: Dashboard },
    { path: '/e-books', element: BooksControl },
    { path: '/top-book', element: TopBooksReport },
    { path: '/top-member', element: TopMembersReport },
    { path: '/genre-report', element: GenreReport },
    { path: '/top-digital-book', element: TopDigitalBook },
]