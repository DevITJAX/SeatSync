import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reservationsAPI } from '../api/api';
import { Loader2, Ticket, Calendar, MapPin, X, Clock, Film, Popcorn } from 'lucide-react';

export default function Reservations() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            const data = await reservationsAPI.getMine();
            setReservations(data.reservations || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (id) => {
        if (!confirm('Are you sure you want to cancel this reservation?')) return;
        setCancelling(id);
        try {
            await reservationsAPI.cancel(id);
            fetchReservations();
        } catch (err) {
            alert(err.message);
        } finally {
            setCancelling(null);
        }
    };

    const isUpcoming = (showtime) => new Date(showtime?.start_time) > new Date();
    const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    const formatTime = (d) => new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
            <div className="animate-fade-in-up mb-8">
                <h1 className="mb-2 flex items-center gap-3 text-3xl font-bold text-white">
                    <Ticket className="h-7 w-7 text-primary" />
                    My Reservations
                </h1>
                <p className="text-gray-400">{reservations.length} booking{reservations.length !== 1 ? 's' : ''}</p>
            </div>

            {reservations.length === 0 ? (
                <div className="animate-fade-in-up glass flex flex-col items-center justify-center rounded-2xl py-20 text-gray-500">
                    <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-surface-light">
                        <Ticket className="h-10 w-10 opacity-30" />
                    </div>
                    <p className="text-lg font-medium">No reservations yet</p>
                    <p className="mb-6 text-sm">Browse movies and book your first show!</p>
                    <button
                        onClick={() => navigate('/')}
                        className="rounded-xl bg-gradient-to-r from-primary to-primary-dark px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:brightness-110 cursor-pointer border-none"
                    >
                        Browse Movies
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {reservations.map((res, i) => {
                        const upcoming = isUpcoming(res.showtime);
                        const cancelled = res.status === 'cancelled';

                        return (
                            <div
                                key={res.id}
                                className={`stagger-item ticket-notch overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-0.5
                                  ${cancelled
                                        ? 'glass opacity-60'
                                        : upcoming
                                            ? 'glass glow-primary'
                                            : 'glass'
                                    }`}
                                style={{ '--stagger': i }}
                            >
                                {/* Accent top border for upcoming */}
                                {upcoming && !cancelled && (
                                    <div className="h-0.5 bg-gradient-to-r from-primary via-accent to-primary" />
                                )}

                                <div className="p-5">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15">
                                                    <Film className="h-4 w-4 text-primary" />
                                                </div>
                                                <h3 className="text-lg font-bold text-white">
                                                    {res.showtime?.movie?.title || 'Movie'}
                                                </h3>
                                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold
                                                    ${cancelled
                                                        ? 'bg-danger/10 text-danger'
                                                        : upcoming
                                                            ? 'bg-success/10 text-success'
                                                            : 'bg-white/5 text-gray-400'
                                                    }`}
                                                >
                                                    {cancelled ? 'Cancelled' : upcoming ? 'Upcoming' : 'Past'}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                                                <span className="flex items-center gap-1.5">
                                                    <Calendar className="h-3.5 w-3.5" />
                                                    {formatDate(res.showtime?.start_time)}
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {formatTime(res.showtime?.start_time)}
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <MapPin className="h-3.5 w-3.5" />
                                                    {res.showtime?.theater_name}
                                                </span>
                                            </div>

                                            <div className="mt-3 flex items-center gap-2">
                                                <span className="text-xs text-gray-500">Seats:</span>
                                                <div className="flex flex-wrap gap-1">
                                                    {res.seats?.map((s) => (
                                                        <span key={s.id} className="rounded-md bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary-light">
                                                            {s.seat_row}{s.seat_number}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <div className="text-xl font-bold text-white">${res.total_price?.toFixed(2)}</div>
                                                <div className="text-xs text-gray-500">{res.seats?.length} seat{res.seats?.length !== 1 ? 's' : ''}</div>
                                            </div>

                                            {!cancelled && upcoming && (
                                                <button
                                                    onClick={() => handleCancel(res.id)}
                                                    disabled={cancelling === res.id}
                                                    className="rounded-xl bg-danger/10 px-4 py-2.5 text-sm font-medium text-danger transition-all duration-300
                                                     hover:bg-danger hover:text-white hover:shadow-lg hover:shadow-danger/20 cursor-pointer border-none disabled:opacity-50"
                                                >
                                                    {cancelling === res.id ? (
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                    ) : (
                                                        <span className="flex items-center gap-1.5"><X className="h-4 w-4" /> Cancel</span>
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
