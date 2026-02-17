import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { moviesAPI, showtimesAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, MapPin, DollarSign, Loader2, Star, ArrowLeft, Ticket } from 'lucide-react';

export default function MovieDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [movie, setMovie] = useState(null);
    const [showtimes, setShowtimes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateFilter, setDateFilter] = useState('');

    useEffect(() => {
        fetchMovie();
    }, [id]);

    useEffect(() => {
        fetchShowtimes();
    }, [id, dateFilter]);

    const fetchMovie = async () => {
        try {
            const data = await moviesAPI.getById(id);
            setMovie(data.movie);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchShowtimes = async () => {
        try {
            const data = await showtimesAPI.getByMovie(id, dateFilter);
            setShowtimes(data.showtimes || []);
        } catch (err) {
            console.error(err);
        }
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const formatTime = (d) => new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!movie) {
        return (
            <div className="py-32 text-center text-gray-500">Movie not found</div>
        );
    }

    return (
        <div className="relative">
            {/* Cinematic Backdrop */}
            <div className="absolute inset-x-0 top-0 h-[400px] overflow-hidden">
                {movie.poster_url ? (
                    <>
                        <img
                            src={movie.poster_url}
                            alt=""
                            className="h-full w-full object-cover opacity-15 blur-2xl scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-bg/50 via-bg/80 to-bg" />
                    </>
                ) : (
                    <div className="h-full bg-gradient-to-b from-primary/5 to-bg" />
                )}
                {/* Gradient accent line */}
                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
            </div>

            <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <button
                    onClick={() => navigate(-1)}
                    className="animate-fade-in mb-6 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white cursor-pointer bg-transparent border-none"
                >
                    <ArrowLeft className="h-4 w-4" /> Back
                </button>

                {/* Movie Header */}
                <div className="animate-fade-in-up flex flex-col gap-8 md:flex-row">
                    <div className="w-full shrink-0 overflow-hidden rounded-2xl shadow-2xl shadow-black/50 md:w-72">
                        {movie.poster_url ? (
                            <img src={movie.poster_url} alt={movie.title} className="h-full w-full rounded-2xl object-cover" />
                        ) : (
                            <div className="flex aspect-[2/3] items-center justify-center rounded-2xl bg-surface-light">
                                <Star className="h-16 w-16 text-surface-lighter" />
                            </div>
                        )}
                    </div>

                    <div className="flex-1" style={{ animationDelay: '0.15s' }}>
                        <span className="mb-3 inline-block rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-primary-light backdrop-blur-sm">
                            {movie.genre}
                        </span>
                        <h1 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl">{movie.title}</h1>
                        <p className="mt-4 text-lg leading-relaxed text-gray-400">{movie.description}</p>
                    </div>
                </div>

                {/* Showtimes */}
                <div className="mt-14 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
                            <Ticket className="h-6 w-6 text-primary" />
                            Showtimes
                        </h2>
                        <div className="group relative">
                            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 transition group-focus-within:text-primary" />
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="rounded-xl border border-white/10 bg-surface-light py-2 pl-10 pr-4 text-sm text-white transition focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                            />
                        </div>
                    </div>

                    {showtimes.length === 0 ? (
                        <div className="glass rounded-2xl p-12 text-center text-gray-500">
                            <Clock className="mx-auto mb-3 h-10 w-10 opacity-30" />
                            <p>No showtimes available{dateFilter ? ' for this date' : ''}</p>
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {showtimes.map((st, i) => (
                                <div
                                    key={st.id}
                                    className="stagger-item group glass rounded-2xl p-5 transition-all duration-300 hover:glow-primary hover:-translate-y-1"
                                    style={{ '--stagger': i }}
                                >
                                    <div className="mb-3 flex items-center gap-2 text-sm text-gray-400">
                                        <Calendar className="h-4 w-4" />
                                        {formatDate(st.start_time)}
                                    </div>
                                    <div className="mb-1 flex items-center gap-2 text-xl font-bold text-white">
                                        <Clock className="h-5 w-5 text-primary" />
                                        {formatTime(st.start_time)} — {formatTime(st.end_time)}
                                    </div>
                                    <div className="mb-3 flex items-center gap-4 text-sm text-gray-400">
                                        <span className="flex items-center gap-1">
                                            <MapPin className="h-3.5 w-3.5" /> {st.theater_name}
                                        </span>
                                        <span className="flex items-center gap-1 font-semibold text-accent">
                                            <DollarSign className="h-3.5 w-3.5" /> ${st.price?.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-500 mb-4">{st.total_seats} seats</div>

                                    <button
                                        onClick={() => {
                                            if (!isAuthenticated) {
                                                navigate('/login');
                                            } else {
                                                navigate(`/book/${st.id}`);
                                            }
                                        }}
                                        className="w-full rounded-xl bg-gradient-to-r from-primary to-primary-dark py-2.5 text-sm font-semibold text-white
                                         transition-all duration-300 hover:shadow-lg hover:shadow-primary/25 hover:brightness-110
                                         cursor-pointer border-none"
                                    >
                                        Book Seats
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
