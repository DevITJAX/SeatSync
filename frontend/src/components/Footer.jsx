import { Link } from 'react-router-dom';
import { Film, Github, Twitter, Heart } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="mt-auto border-t border-white/5 bg-surface/50">
            {/* Gradient divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Brand */}
                    <div className="sm:col-span-2 lg:col-span-1">
                        <Link to="/" className="mb-4 flex items-center gap-2 text-lg font-bold text-white no-underline">
                            <Film className="h-6 w-6 text-primary" />
                            <span>Seat<span className="text-primary">Sync</span></span>
                        </Link>
                        <p className="text-sm leading-relaxed text-gray-500">
                            Your premier destination for hassle-free movie reservations.
                            Pick your seats, grab your tickets.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">Browse</h4>
                        <ul className="space-y-2 list-none p-0">
                            <li><Link to="/" className="text-sm text-gray-500 no-underline transition hover:text-primary">All Movies</Link></li>
                            <li><Link to="/reservations" className="text-sm text-gray-500 no-underline transition hover:text-primary">My Bookings</Link></li>
                        </ul>
                    </div>

                    {/* Account */}
                    <div>
                        <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">Account</h4>
                        <ul className="space-y-2 list-none p-0">
                            <li><Link to="/login" className="text-sm text-gray-500 no-underline transition hover:text-primary">Sign In</Link></li>
                            <li><Link to="/signup" className="text-sm text-gray-500 no-underline transition hover:text-primary">Create Account</Link></li>
                        </ul>
                    </div>

                    {/* Social */}
                    <div>
                        <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">Connect</h4>
                        <div className="flex gap-3">
                            <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-gray-400 transition hover:bg-primary/20 hover:text-primary">
                                <Github className="h-4 w-4" />
                            </a>
                            <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-gray-400 transition hover:bg-primary/20 hover:text-primary">
                                <Twitter className="h-4 w-4" />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom */}
                <div className="mt-10 flex flex-col items-center gap-2 border-t border-white/5 pt-6 sm:flex-row sm:justify-between">
                    <p className="text-xs text-gray-600">© {new Date().getFullYear()} SeatSync. All rights reserved.</p>
                    <p className="flex items-center gap-1 text-xs text-gray-600">
                        Made with <Heart className="h-3 w-3 text-danger" /> for movie lovers
                    </p>
                </div>
            </div>
        </footer>
    );
}
