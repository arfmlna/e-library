import { 
    Asterisk,
    Binary,
    Book, BookDown, BookHeart, BookType, BookUp, 
    BookUser, 
    Calendars, 
    ChartBarStacked, ChartColumnStacked, ChartNoAxesCombined, CircleSmall, Clipboard, ClipboardClock, Compass, Flame, GitPullRequest, Glasses, GraduationCap, HandHeart, History, Home, HomeIcon, 
    Info, Landmark, LibraryBig, ListStart, Logs, MonitorDown, Newspaper, NotepadTextDashed, RedoDot, RefreshCcwDot, 
    Settings,  
    SquareLibrary, 
    TableOfContents, 
    Telescope, 
    User, 
    UserCog, 
    UserPen,
    Users,
    UsersRound} from 'lucide-react'

export const navLinkList = [
    // dashboard
    {
        name: "Home",
        path: "/dashboard",
        icon: <Home className='pr-1' />,
        roles: ["edmin", "petugas", "teacher"]
    },
    // landing page
    {
        name: "Home",
        path: "/home/#home",
        icon: <HomeIcon className='pr-1' />,
        roles: ["users", "guest"]
    },
    // information board
    {
        name: "About We",
        path: "/home/#about",
        icon: <Info className='pr-1' />,
        roles: ["guest"]
    },
    {
        name: "Feature",
        path: "/home/#feature",
        icon: <Info className='pr-1' />,
        roles: ["guest"]
    },
    {
        name: "Discovery",
        path: "/discovery",
        icon: <Compass className='pr-1' />,
        roles: ["users"],
        sublink: [
            { name: "Discovery", path: "/discovery", icon: <Telescope className='pr-1' />, roles: ["users"] },
            { name: "Trending Digital Book", path: "/top-digital-book", icon: <Binary className='pr-1' />, roles: ["users"] },
            { name: "Top Borrowed Books", path: "/top-borrow-book", icon: <HandHeart className='pr-1' />, roles: ["users"] },
            { name: "Top Readers", path: "/top-users-list", icon: <Glasses className='pr-1' />, roles: ["users"] },
        ]
    },
    {
        name: "Information Board",
        path: "/info-board",
        icon: <Info className='pr-1' />,
        roles: ["users", "guest", "teacher"]
    },
    // view books
    {
        name: "Collections",
        path: "/collections",
        icon: <BookType className='pr-1' />,
        roles: ["users", "teacher"],
        sublink: [
            { name: "All", path: "/all-books", icon: <Landmark className='pr-1 stroke-3' />, roles: ["users", "teacher"] },
            { name: "E-Books", path: "/books", icon: <NotepadTextDashed className='pr-1' />, roles: ["users", "teacher"] },
            { name: "Academic", path: "/academic-books", icon: <GraduationCap className='pr-1 stroke-3' />, roles: ["users", "teacher"] },
            { name: "Non Academic", path: "/nonacademic-books", icon: <BookHeart className='pr-1 stroke-3' />, roles: ["users", "teacher"] },
        ]
    },
    // view category of books
    {
        name: "Category",
        path: "/category",
        icon: <ChartBarStacked className='pr-1' />,
        roles: ["users", "teacher"]
    },
    {
        name: "Borrowing",
        path: "/request-history-borrow-book",
        icon: <ClipboardClock className='text-2xl pr-1' />,
        roles: ["users", "teacher"]
    },
    {
        name: "History E-Book",
        path: "/read-history-ebook",
        icon: <History className='text-2xl pr-1' />,
        roles: ["users", "teacher"]
    },
    // view downloaded books
    {
        name: "Offline Mode",
        path: "/downloads",
        icon: <MonitorDown className='pr-1' />,
        roles: ["users", "teacher"]
    },
    // manage users
    {
        name: "Manage",
        path: "/manage",
        icon: <Users className='pr-1' />,
        roles: ["edmin", "petugas"],
        sublink: [
            { name: "Semua", path: "/list-all", icon: <BookUser className='pr-1' />, roles: ["edmin"] },
            { name: "Petugas", path: "/list-petugas", icon: <UserCog className='pr-1' />, roles: ["edmin"] },
            { name: "Guru", path: "/list-guru", icon: <UserCog className='pr-1' />, roles: ["edmin", "petugas"] },
            { name: "Siswa", path: "/list-siswa", icon: <User className='pr-1' />, roles: ["edmin", "petugas"] },
        ]
    },
    // upload book
    {
        name: "Book Setting",
        path: "/manage-books",
        icon: <LibraryBig className='pr-1' />,
        roles: ["edmin", "petugas", "teacher"],
        sublink: [
        { name: "Books", path: "/e-books", icon: <Book className='pr-1' />, roles: ["edmin", "petugas", "teacher"] },
        { name: "Kategori", path: "/kategori", icon: <ChartColumnStacked className='pr-1' />, roles: ["edmin"] },
        { name: "Supplier", path: "/supplier", icon: <ChartColumnStacked className='pr-1' />, roles: ["edmin"] },
        ]
    },
    // sirkulasi e-library
    {
        name: "Sirkulasi",
        path: "/manage",
        icon: <RefreshCcwDot className='pr-1' />,
        roles: ["edmin", "petugas"],
        sublink: [
            { name: "Pengajuan Buku", path: "/request-book", icon: <GitPullRequest className='pr-1' />, roles: ["edmin", "petugas"] },
            { name: "Pengajuan Akun", path: "/user-verification", icon: <GitPullRequest className='pr-1' />, roles: ["edmin", "petugas"] },
        ]
    },
    {
        name: "Guest Book",
        path: "/guestbook",
        icon: <UsersRound className='text-2xl pr-1' />,
        roles: ["petugas", "edmin"]
    },
    { 
        name: "Library Sistem", 
        path: "/lib-system", 
        icon: <SquareLibrary className='text-2xl pr-1'/>, 
        roles: ["edmin", "petugas"] },
    {
        name: "Daily Report",
        path: "/daily-report",
        icon: <Asterisk className='pr-1' />,
        roles: ["edmin", "petugas"],
        sublink: [
            { name: "Loan Report", path: "/loan-report", icon: <Clipboard className='text-2xl pr-1'/>, roles: ["edmin", "petugas"] },
            { name: "Overdue Report", path: "/overdue-report", icon: <RedoDot className='text-2xl pr-1'/>, roles: ["edmin", "petugas"] },
        ]
    },
    {
        name: "Analysis Report",
        path: "/analysis-report",
        icon: <ChartNoAxesCombined className='pr-1' />,
        roles: ["edmin", "petugas", "teacher"],
        sublink: [
            { name: "Book Borrowed", path: "/top-book", icon: <ListStart className='text-2xl pr-1'/>, roles: ["edmin", "petugas", "teacher"] },
            { name: "Book Digital", path: "/top-digital-book", icon: <BookType className='text-2xl pr-1'/>, roles: ["edmin", "petugas", "teacher"] },
            { name: "Member", path: "/top-member", icon: <Flame className='text-2xl pr-1'/>, roles: ["edmin", "petugas", "teacher"] },
            { name: "Genre Report", path: "/genre-report", icon: <CircleSmall className='text-2xl pr-1'/>, roles: ["edmin", "petugas", "teacher"] },
        ]
    },
    {
        name: "Manage Content",
        path: "/manage-content",
        icon: <TableOfContents className='pr-1' />,
        roles: ["edmin", "petugas"],
        sublink: [
            { name: "Library Agendas", path: "/lib-agendas", icon: <Calendars className='text-2xl pr-1'/>, roles: ["edmin", "petugas"] },
            { name: "Article Controls", path: "/article-controls", icon: <Newspaper className='text-2xl pr-1'/>, roles: ["edmin", "petugas"] },
        ]
    },
    // profile account
    {
        name: "Profile",
        path: "/profile",
        icon: <UserPen className='text-2xl pr-1' />,
        roles: ["edmin", "petugas", "users", "teacher"]
    },
    {
        name: "Auth Logs Activity",
        path: "/auth-logs",
        icon: <Logs className='text-2xl pr-1' />,
        roles: ["edmin", "petugas", "users", "teacher"]
    },
    {
        name: "Settings",
        path: "/setting",
        icon: <Settings className='text-2xl pr-1' />,
        roles: ["edmin", "petugas", "users", "teacher"]
    },
];