import { useState, useEffect, useRef } from 'react';
import { moviesAPI, showtimesAPI, reservationsAPI, usersAPI } from '../api/api';
import {
    Loader2, Film, Plus, Trash2, Edit, Clock, BarChart3,
    Users, DollarSign, TrendingUp, Calendar, X, Save, Shield
} from 'lucide-react';

export default function AdminDashboard() {
    const [tab, setTab] = useState('movies');

    const tabs = [
        { key: 'movies', label: 'Movies', icon: Film },
        { key: 'reports', label: 'Reports', icon: BarChart3 },
        { key: 'reservations', label: 'Reservations', icon: Clock },
        { key: 'users', label: 'Users', icon: Users },
    ];

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <div className="animate-fade-in-up mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-light shadow-lg shadow-accent/20">
                    <Shield className="h-5 w-5 text-black" />
                </div>
                <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            </div>

            {/* Tab bar with sliding indicator */}
            <div className="animate-fade-in-up mb-8 flex gap-1 rounded-xl bg-surface-light p-1" style={{ animationDelay: '0.1s' }}>
                {tabs.map((t) => (
                    <button
                        key={t.key}
                        onClick={() => setTab(t.key)}
                        className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-300 cursor-pointer border-none flex-1 justify-center
              ${tab === t.key
                                ? 'bg-surface text-white shadow-md'
                                : 'bg-transparent text-gray-400 hover:text-white'
                            }`}
                    >
                        <t.icon className="h-4 w-4" />
                        <span className="hidden sm:inline">{t.label}</span>
                    </button>
                ))}
            </div>

            <div className="animate-fade-in" key={tab}>
                {tab === 'movies' && <MoviesTab />}
                {tab === 'reports' && <ReportsTab />}
                {tab === 'reservations' && <ReservationsTab />}
                {tab === 'users' && <UsersTab />}
            </div>
        </div>
    );
}

/* ─── Movies Tab ──────────────────────────── */
function MoviesTab() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editMovie, setEditMovie] = useState(null);
    const [form, setForm] = useState({ title: '', description: '', genre: '', poster_url: '' });
    const [saving, setSaving] = useState(false);
    const [showShowtimeForm, setShowShowtimeForm] = useState(null);

    useEffect(() => { fetchMovies(); }, []);

    const fetchMovies = async () => {
        try {
            const data = await moviesAPI.getAll();
            setMovies(data.movies || []);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editMovie) {
                await moviesAPI.update(editMovie.id, form);
            } else {
                await moviesAPI.create(form);
            }
            setShowForm(false);
            setEditMovie(null);
            setForm({ title: '', description: '', genre: '', poster_url: '' });
            fetchMovies();
        } catch (err) { alert(err.message); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this movie and all its showtimes?')) return;
        try { await moviesAPI.delete(id); fetchMovies(); }
        catch (err) { alert(err.message); }
    };

    const startEdit = (m) => {
        setEditMovie(m);
        setForm({ title: m.title, description: m.description, genre: m.genre, poster_url: m.poster_url });
        setShowForm(true);
    };

    if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-white">Movies ({movies.length})</h2>
                <button
                    onClick={() => { setShowForm(true); setEditMovie(null); setForm({ title: '', description: '', genre: '', poster_url: '' }); }}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:brightness-110 cursor-pointer border-none"
                >
                    <Plus className="h-4 w-4" /> Add Movie
                </button>
            </div>

            {/* Movie Form Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm overlay-fade-in">
                    <form onSubmit={handleSubmit} className="animate-scale-in w-full max-w-lg glass rounded-2xl p-6 space-y-4 mx-4">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-bold text-white">{editMovie ? 'Edit Movie' : 'New Movie'}</h3>
                            <button type="button" onClick={() => setShowForm(false)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-gray-400 hover:text-white cursor-pointer bg-transparent border-none transition"><X className="h-5 w-5" /></button>
                        </div>
                        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" required
                            className="w-full rounded-xl border border-white/10 bg-surface-light px-4 py-2.5 text-white placeholder-gray-500 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition" />
                        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={3}
                            className="w-full rounded-xl border border-white/10 bg-surface-light px-4 py-2.5 text-white placeholder-gray-500 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition" />
                        <input value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} placeholder="Genre (e.g. Action)" required
                            className="w-full rounded-xl border border-white/10 bg-surface-light px-4 py-2.5 text-white placeholder-gray-500 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition" />
                        <input value={form.poster_url} onChange={(e) => setForm({ ...form, poster_url: e.target.value })} placeholder="Poster URL"
                            className="w-full rounded-xl border border-white/10 bg-surface-light px-4 py-2.5 text-white placeholder-gray-500 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition" />
                        <button type="submit" disabled={saving}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:brightness-110 disabled:opacity-50 cursor-pointer border-none">
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> {editMovie ? 'Update' : 'Create'}</>}
                        </button>
                    </form>
                </div>
            )}

            {/* Showtime Form Modal */}
            {showShowtimeForm && (
                <ShowtimeFormModal movieId={showShowtimeForm} onClose={() => setShowShowtimeForm(null)} />
            )}

            <div className="space-y-3">
                {movies.map((m, i) => (
                    <div
                        key={m.id}
                        className="stagger-item glass flex items-center justify-between rounded-xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:glow-primary"
                        style={{ '--stagger': i }}
                    >
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-surface-lighter">
                                {m.poster_url ? <img src={m.poster_url} className="h-full w-full object-cover" /> : <Film className="m-auto mt-3 h-5 w-5 text-gray-600" />}
                            </div>
                            <div>
                                <h3 className="font-semibold text-white">{m.title}</h3>
                                <span className="text-xs text-primary-light">{m.genre}</span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setShowShowtimeForm(m.id)}
                                className="rounded-lg bg-accent/10 px-3 py-2 text-xs font-medium text-accent transition hover:bg-accent/20 cursor-pointer border-none">
                                <Clock className="inline h-3.5 w-3.5 mr-1" /> Showtime
                            </button>
                            <button onClick={() => startEdit(m)}
                                className="rounded-lg bg-white/5 px-3 py-2 text-xs font-medium text-gray-400 transition hover:bg-white/10 hover:text-white cursor-pointer border-none">
                                <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => handleDelete(m.id)}
                                className="rounded-lg bg-danger/10 px-3 py-2 text-xs font-medium text-danger transition hover:bg-danger/20 cursor-pointer border-none">
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ─── Showtime Form Modal ─────────────────── */
function ShowtimeFormModal({ movieId, onClose }) {
    const [form, setForm] = useState({
        theater_name: '', start_time: '', end_time: '', price: '', rows: 5, seats_per_row: 10,
    });
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await showtimesAPI.create(movieId, {
                ...form,
                start_time: new Date(form.start_time).toISOString(),
                end_time: new Date(form.end_time).toISOString(),
                price: parseFloat(form.price),
                rows: parseInt(form.rows),
                seats_per_row: parseInt(form.seats_per_row),
            });
            onClose();
        } catch (err) { alert(err.message); }
        finally { setSaving(false); }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm overlay-fade-in">
            <form onSubmit={handleSubmit} className="animate-scale-in w-full max-w-lg glass rounded-2xl p-6 space-y-4 mx-4">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-bold text-white">Add Showtime</h3>
                    <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-gray-400 hover:text-white cursor-pointer bg-transparent border-none transition"><X className="h-5 w-5" /></button>
                </div>
                <input value={form.theater_name} onChange={(e) => setForm({ ...form, theater_name: e.target.value })} placeholder="Theater Name (e.g. Screen 1)" required
                    className="w-full rounded-xl border border-white/10 bg-surface-light px-4 py-2.5 text-white placeholder-gray-500 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition" />
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-xs text-gray-400">Start Time</label>
                        <input type="datetime-local" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} required
                            className="w-full rounded-xl border border-white/10 bg-surface-light px-3 py-2 text-sm text-white focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer transition" />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs text-gray-400">End Time</label>
                        <input type="datetime-local" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} required
                            className="w-full rounded-xl border border-white/10 bg-surface-light px-3 py-2 text-sm text-white focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer transition" />
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <label className="mb-1 block text-xs text-gray-400">Price ($)</label>
                        <input type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required
                            className="w-full rounded-xl border border-white/10 bg-surface-light px-3 py-2 text-sm text-white focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition" />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs text-gray-400">Rows</label>
                        <input type="number" min="1" max="26" value={form.rows} onChange={(e) => setForm({ ...form, rows: e.target.value })} required
                            className="w-full rounded-xl border border-white/10 bg-surface-light px-3 py-2 text-sm text-white focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition" />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs text-gray-400">Seats/Row</label>
                        <input type="number" min="1" max="50" value={form.seats_per_row} onChange={(e) => setForm({ ...form, seats_per_row: e.target.value })} required
                            className="w-full rounded-xl border border-white/10 bg-surface-light px-3 py-2 text-sm text-white focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition" />
                    </div>
                </div>
                <button type="submit" disabled={saving}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent-light py-3 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:brightness-110 disabled:opacity-50 cursor-pointer border-none">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4" /> Create Showtime</>}
                </button>
            </form>
        </div>
    );
}

/* ─── Reports Tab ─────────────────────────── */
function ReportsTab() {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const data = await reservationsAPI.getReports();
                setReport(data.report);
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        })();
    }, []);

    if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
    if (!report) return <p className="text-gray-500">Failed to load reports</p>;

    return (
        <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard icon={DollarSign} label="Total Revenue" value={`$${report.total_revenue?.toFixed(2)}`} color="text-success" gradient="from-success/20 to-success/5" index={0} />
                <StatCard icon={Calendar} label="Reservations" value={report.total_reservations} color="text-primary" gradient="from-primary/20 to-primary/5" index={1} />
                <StatCard icon={TrendingUp} label="Capacity" value={`${report.capacity_percentage?.toFixed(1)}%`} color="text-accent" gradient="from-accent/20 to-accent/5" index={2} />
                <StatCard icon={Users} label="Seats Reserved" value={`${report.reserved_seats} / ${report.total_seats}`} color="text-primary-light" gradient="from-primary-light/20 to-primary-light/5" index={3} />
            </div>

            {/* Revenue by Movie */}
            <div className="animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                <h3 className="mb-4 text-lg font-semibold text-white">Revenue by Movie</h3>
                <div className="space-y-3">
                    {report.revenue_by_movie?.map((m, i) => (
                        <div key={m.movie_id} className="stagger-item glass flex items-center justify-between rounded-xl p-4 transition hover:-translate-y-0.5" style={{ '--stagger': i }}>
                            <div>
                                <h4 className="font-semibold text-white">{m.movie_title}</h4>
                                <span className="text-xs text-gray-400">{m.bookings} booking{m.bookings !== 1 ? 's' : ''}</span>
                            </div>
                            <span className="text-lg font-bold text-success">${m.revenue?.toFixed(2)}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Showtime Capacities */}
            <div className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
                <h3 className="mb-4 text-lg font-semibold text-white">Showtime Capacity</h3>
                <div className="space-y-3">
                    {report.showtime_capacities?.map((s, i) => (
                        <div key={s.showtime_id} className="stagger-item glass rounded-xl p-4" style={{ '--stagger': i }}>
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <span className="font-semibold text-white">{s.movie_title}</span>
                                    <span className="ml-2 text-sm text-gray-400">• {s.theater_name}</span>
                                </div>
                                <span className="text-sm font-semibold text-primary">{s.reserved_seats}/{s.total_seats}</span>
                            </div>
                            <div className="h-2.5 overflow-hidden rounded-full bg-surface-lighter">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-1000 ease-out"
                                    style={{
                                        width: `${Math.min(s.percentage, 100)}%`,
                                        '--target-width': `${Math.min(s.percentage, 100)}%`,
                                        animation: 'expandWidth 1s ease-out forwards',
                                        animationDelay: `${0.3 + i * 0.1}s`,
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color, gradient, index = 0 }) {
    return (
        <div
            className={`stagger-item gradient-border glass rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
            style={{ '--stagger': index }}
        >
            <div className="flex items-center gap-3">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} ${color}`}>
                    <Icon className="h-5 w-5" />
                </div>
                <div>
                    <p className="text-xs text-gray-400">{label}</p>
                    <p className="text-xl font-bold text-white">{value}</p>
                </div>
            </div>
        </div>
    );
}

/* ─── Reservations Tab ────────────────────── */
function ReservationsTab() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const data = await reservationsAPI.getAll();
                setReservations(data.reservations || []);
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        })();
    }, []);

    const formatDate = (d) => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

    return (
        <div>
            <h2 className="mb-4 text-xl font-semibold text-white">All Reservations ({reservations.length})</h2>
            <div className="overflow-x-auto glass rounded-2xl">
                <table className="w-full text-sm text-left">
                    <thead className="bg-surface-light/50 text-xs text-gray-400 uppercase">
                        <tr>
                            <th className="px-4 py-3 font-medium">User</th>
                            <th className="px-4 py-3 font-medium">Movie</th>
                            <th className="px-4 py-3 font-medium">Date</th>
                            <th className="px-4 py-3 font-medium">Seats</th>
                            <th className="px-4 py-3 font-medium">Total</th>
                            <th className="px-4 py-3 font-medium">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {reservations.map((r) => (
                            <tr key={r.id} className="transition hover:bg-white/[0.02]">
                                <td className="px-4 py-3 text-white font-medium">{r.user?.name || r.user?.email}</td>
                                <td className="px-4 py-3 text-gray-300">{r.showtime?.movie?.title}</td>
                                <td className="px-4 py-3 text-gray-400">{formatDate(r.showtime?.start_time)}</td>
                                <td className="px-4 py-3">
                                    <div className="flex gap-1">{r.seats?.map((s) => (
                                        <span key={s.id} className="rounded-md bg-primary/15 px-1.5 py-0.5 text-xs font-semibold text-primary-light">{s.seat_row}{s.seat_number}</span>
                                    ))}</div>
                                </td>
                                <td className="px-4 py-3 font-semibold text-white">${r.total_price?.toFixed(2)}</td>
                                <td className="px-4 py-3">
                                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.status === 'confirmed' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                                        {r.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ─── Users Tab ───────────────────────────── */
function UsersTab() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const data = await usersAPI.getAll();
                setUsers(data.users || []);
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        })();
    }, []);

    const toggleRole = async (userId, currentRole) => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        if (!confirm(`Change user role to ${newRole}?`)) return;
        try {
            await usersAPI.updateRole(userId, { role: newRole });
            setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role: newRole } : u));
        } catch (err) { alert(err.message); }
    };

    if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

    return (
        <div>
            <h2 className="mb-4 text-xl font-semibold text-white">All Users ({users.length})</h2>
            <div className="space-y-3">
                {users.map((u, i) => (
                    <div
                        key={u.id}
                        className="stagger-item glass flex items-center justify-between rounded-xl p-4 transition-all duration-300 hover:-translate-y-0.5"
                        style={{ '--stagger': i }}
                    >
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary/30 to-primary/10 text-sm font-bold text-primary-light ring-1 ring-primary/20">
                                {u.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <div>
                                <h4 className="font-semibold text-white">{u.name}</h4>
                                <p className="text-xs text-gray-400">{u.email}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => toggleRole(u.id, u.role)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-300 cursor-pointer border-none
                ${u.role === 'admin'
                                    ? 'bg-gradient-to-r from-accent/20 to-accent/10 text-accent hover:from-accent/30 hover:to-accent/15 shadow-sm'
                                    : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                                }`}
                        >
                            {u.role}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
