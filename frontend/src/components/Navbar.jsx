import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Film, LogOut, Ticket, LayoutDashboard, Menu, X } from 'lucide-react';

export default function Navbar() {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <>
            <nav
                className={`sticky top-0 z-50 transition-all duration-300 ${scrolled
                        ? 'glass-strong shadow-lg shadow-black/20'
                        : 'bg-surface/60 backdrop-blur-xl border-b border-white/5'
                    }`}
            >
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white no-underline transition hover:opacity-80">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary-dark shadow-lg shadow-primary/20">
                            <Film className="h-5 w-5 text-white" />
                        </div>
                        <span>Seat<span className="bg-gradient-to-r from-primary-light to-accent bg-clip-text text-transparent">Sync</span></span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden items-center gap-1 md:flex">
                        <Link
                            to="/"
                            className={`relative rounded-lg px-3 py-2 text-sm font-medium no-underline transition hover:bg-white/5 hover:text-white ${isActive('/') ? 'text-white' : 'text-gray-400'
                                }`}
                        >
                            Movies
                            {isActive('/') && (
                                <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-primary" />
                            )}
                        </Link>

                        {isAuthenticated ? (
                            <>
                                <Link
                                    to="/reservations"
                                    className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium no-underline transition hover:bg-white/5 hover:text-white ${isActive('/reservations') ? 'text-white' : 'text-gray-400'
                                        }`}
                                >
                                    <Ticket className="h-4 w-4" />
                                    My Bookings
                                    {isActive('/reservations') && (
                                        <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-primary" />
                                    )}
                                </Link>

                                {isAdmin && (
                                    <Link
                                        to="/admin"
                                        className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium no-underline transition hover:bg-accent/10 ${isActive('/admin') ? 'text-accent' : 'text-accent/70'
                                            }`}
                                    >
                                        <LayoutDashboard className="h-4 w-4" />
                                        Admin
                                    </Link>
                                )}

                                <div className="mx-2 h-6 w-px bg-white/10" />

                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary/30 to-primary/10 text-sm font-semibold text-primary-light ring-1 ring-primary/20">
                                        {user?.name?.charAt(0)?.toUpperCase()}
                                    </div>
                                    <span className="hidden text-sm text-gray-400 lg:block">{user?.name}</span>
                                </div>

                                <button
                                    onClick={handleLogout}
                                    className="ml-1 flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-400 transition hover:bg-danger/10 hover:text-danger cursor-pointer border-none bg-transparent"
                                >
                                    <LogOut className="h-4 w-4" />
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-gray-300 no-underline transition hover:bg-white/5 hover:text-white">
                                    Login
                                </Link>
                                <Link
                                    to="/signup"
                                    className="rounded-lg bg-gradient-to-r from-primary to-primary-dark px-4 py-2 text-sm font-semibold text-white no-underline shadow-lg shadow-primary/20 transition hover:shadow-primary/30 hover:brightness-110"
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Hamburger */}
                    <button
                        onClick={() => setMobileOpen(true)}
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-gray-300 transition hover:bg-white/10 hover:text-white md:hidden cursor-pointer border-none"
                        aria-label="Open menu"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                </div>
            </nav>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-[60] md:hidden">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 overlay-fade-in"
                        onClick={() => setMobileOpen(false)}
                    />
                    {/* Drawer */}
                    <div className="absolute right-0 top-0 h-full w-72 glass-strong mobile-menu-enter">
                        <div className="flex h-16 items-center justify-between px-5">
                            <span className="text-lg font-bold text-white">Menu</span>
                            <button
                                onClick={() => setMobileOpen(false)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-gray-400 transition hover:bg-white/10 hover:text-white cursor-pointer border-none"
                                aria-label="Close menu"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex flex-col gap-1 px-3 pt-2">
                            <Link
                                to="/"
                                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium no-underline transition ${isActive('/') ? 'bg-primary/10 text-primary' : 'text-gray-300 hover:bg-white/5'
                                    }`}
                            >
                                <Film className="h-4 w-4" />
                                Movies
                            </Link>

                            {isAuthenticated ? (
                                <>
                                    <Link
                                        to="/reservations"
                                        className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium no-underline transition ${isActive('/reservations') ? 'bg-primary/10 text-primary' : 'text-gray-300 hover:bg-white/5'
                                            }`}
                                    >
                                        <Ticket className="h-4 w-4" />
                                        My Bookings
                                    </Link>

                                    {isAdmin && (
                                        <Link
                                            to="/admin"
                                            className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium no-underline transition ${isActive('/admin') ? 'bg-accent/10 text-accent' : 'text-accent/70 hover:bg-accent/5'
                                                }`}
                                        >
                                            <LayoutDashboard className="h-4 w-4" />
                                            Admin
                                        </Link>
                                    )}

                                    <div className="my-2 h-px bg-white/10" />

                                    <div className="flex items-center gap-3 px-3 py-2">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary/30 to-primary/10 text-sm font-semibold text-primary-light ring-1 ring-primary/20">
                                            {user?.name?.charAt(0)?.toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-white">{user?.name}</p>
                                            <p className="text-xs text-gray-500">{user?.email}</p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-danger transition hover:bg-danger/10 cursor-pointer border-none bg-transparent w-full text-left"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Sign Out
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="my-2 h-px bg-white/10" />
                                    <Link
                                        to="/login"
                                        className="flex items-center justify-center rounded-lg bg-white/5 px-3 py-3 text-sm font-medium text-white no-underline transition hover:bg-white/10"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        to="/signup"
                                        className="flex items-center justify-center rounded-lg bg-gradient-to-r from-primary to-primary-dark px-3 py-3 text-sm font-semibold text-white no-underline shadow-lg shadow-primary/20 transition hover:brightness-110"
                                    >
                                        Sign Up
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
