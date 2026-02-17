import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/api';
import { Film, Mail, Lock, User, Loader2 } from 'lucide-react';

export default function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const data = await authAPI.signup({ name, email, password });
            login(data);
            navigate('/');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 overflow-hidden">
            {/* Floating gradient orbs */}
            <div className="pointer-events-none absolute inset-0">
                <div className="animate-float-slow absolute -right-40 top-1/3 h-80 w-80 rounded-full bg-primary/10 blur-[120px]" />
                <div className="animate-float-slow absolute -left-32 bottom-1/3 h-64 w-64 rounded-full bg-accent/8 blur-[100px]" style={{ animationDelay: '5s' }} />
                <div className="animate-float-slow absolute right-1/3 top-0 h-48 w-48 rounded-full bg-primary/5 blur-[80px]" style={{ animationDelay: '10s' }} />
            </div>

            <div className="relative w-full max-w-md animate-fade-in-up">
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark shadow-xl shadow-primary/20">
                        <Film className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">Create Account</h1>
                    <p className="mt-2 text-gray-400">Join SeatSync and start booking movies</p>
                </div>

                <form onSubmit={handleSubmit} className="glass space-y-5 rounded-2xl p-8 animate-border-shimmer">
                    {error && (
                        <div className="animate-scale-in rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger border border-danger/20">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-300">Full Name</label>
                        <div className="group relative">
                            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 transition-colors group-focus-within:text-primary" />
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-surface-light py-3 pl-10 pr-4 text-white placeholder-gray-500 transition-all duration-300 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:shadow-lg focus:shadow-primary/5"
                                placeholder="John Doe"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-300">Email</label>
                        <div className="group relative">
                            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 transition-colors group-focus-within:text-primary" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-surface-light py-3 pl-10 pr-4 text-white placeholder-gray-500 transition-all duration-300 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:shadow-lg focus:shadow-primary/5"
                                placeholder="you@example.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-300">Password</label>
                        <div className="group relative">
                            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 transition-colors group-focus-within:text-primary" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-surface-light py-3 pl-10 pr-4 text-white placeholder-gray-500 transition-all duration-300 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:shadow-lg focus:shadow-primary/5"
                                placeholder="Min. 6 characters"
                                required
                                minLength={6}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition-all duration-300 hover:shadow-primary/30 hover:brightness-110 disabled:opacity-50 cursor-pointer border-none"
                    >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Account'}
                    </button>

                    <p className="text-center text-sm text-gray-400">
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium text-primary hover:text-primary-light no-underline transition">
                            Sign in
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
