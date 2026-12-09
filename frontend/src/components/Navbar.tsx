import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { clearToken, getToken, subscribeAuthChange } from '../utils/auth';

export default function Navbar() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const navigate = useNavigate();

    const navItems = [
        { name: 'Home', path: '/' },
        { name: 'All Meeting Rooms', path: '/rooms' },
        { name: 'My reservation', path: '/reservations' },
    ];

    const closeSidebar = () => setIsSidebarOpen(false);

    const handleLogoutClick = () => {
        clearToken();
        closeSidebar();
        navigate('/login');
    };

    useEffect(() => {
        setIsLoggedIn(Boolean(getToken()))
        return subscribeAuthChange(() => {
            setIsLoggedIn(Boolean(getToken()));
        })
    }, [])

    return (
        <>
            {/* แถบเมนูด้านบน (Top Navbar) */}
            <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    {/* ซ้าย -> โลโก้ */}
                    <Link to="/" className="text-xl font-bold text-gray-900 tracking-tight">
                        MeetingRoom
                    </Link>
                    
                    {/* ขวา -> ปุ่มเปิด Sidebar */}
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setIsSidebarOpen(true)}
                            aria-label="Open menu"
                            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none"
                        >
                            {/* ไอคอน Hamburger */}
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                    </div>

                </div>
            </header>

            {/* ฉากหลังมืด (Backdrop) เวลากดเปิด Sidebar */}
            {isSidebarOpen && (
                <div
                    onClick={closeSidebar}
                    className="fixed inset-0 z-40 bg-black/40 transition-opacity"
                />
            )}

            {/* แถบเมนูด้านข้าง (Sidebar Drawer) */}
            <aside
                className={`fixed top-0 right-0 z-50 h-full w-64 bg-white shadow-xl transform transition-transform duration-200 ease-in-out flex flex-col justify-between ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                <div>
                    {/* ส่วนหัวของ Sidebar */}
                    <div className="h-16 px-4 border-b border-gray-200 flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">Menu</span>
                        <button
                            type="button"
                            onClick={closeSidebar}
                            aria-label="Close menu"
                            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                        >
                            {/* ไอคอนกากบาทปิด */}
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* รายการเมนูใน Sidebar */}
                    <nav className="p-4 flex flex-col gap-1">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={closeSidebar}
                                className={({ isActive }) =>
                                    `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                                        ? 'bg-blue-50 text-blue-600'
                                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                                    }`
                                }
                            >
                                {item.name}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* ส่วนล่างของ Sidebar: ปุ่ม Login / Logout */}
                <div className="p-4 border-t border-gray-200">
                    {isLoggedIn ? (
                        <button
                            type="button"
                            onClick={handleLogoutClick}
                            className="w-full py-2.5 px-4 text-sm font-medium text-center text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                        >
                            Logout
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            onClick={closeSidebar}
                            className="block w-full py-2.5 px-4 text-sm font-medium text-center text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Login
                        </Link>
                    )}
                </div>
            </aside>
        </>
    );
}