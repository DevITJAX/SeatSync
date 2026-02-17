import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { seatsAPI, reservationsAPI } from '../api/api';
import SeatMap from '../components/SeatMap';
import { Loader2, CheckCircle, ArrowLeft, Ticket, Sparkles } from 'lucide-react';

// Random confetti colors
const CONFETTI_COLORS = ['#7c3aed', '#a78bfa', '#f59e0b', '#fbbf24', '#10b981', '#ef4444', '#ec4899'];

function ConfettiDots() {
    const dots = useMemo(() =>
        Array.from({ length: 20 }, (_, i) => ({
            id: i,
            left: `${Math.random() * 100}%`,
            delay: `${Math.random() * 0.8}s`,
            duration: `${0.8 + Math.random() * 0.6}s`,
            color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            size: 4 + Math.random() * 4,
        }))
        , []);

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {dots.map((dot) => (
                <div
                    key={dot.id}
                    className="confetti-dot"
                    style={{
                        left: dot.left,
                        top: '40%',
                        animationDelay: dot.delay,
                        animationDuration: dot.duration,
                        backgroundColor: dot.color,
                        width: dot.size,
                        height: dot.size,
                    }}
                />
            ))}
        </div>
    );
}

export default function BookSeats() {
    const { showtimeId } = useParams();
    const navigate = useNavigate();
    const [seats, setSeats] = useState([]);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [success, setSuccess] = useState(null);
    const [error, setError] = useState('');
    const [seatInfo, setSeatInfo] = useState({ total: 0, available: 0, reserved: 0 });

    useEffect(() => {
        fetchSeats();
    }, [showtimeId]);

    const fetchSeats = async () => {
        try {
            const data = await seatsAPI.getByShowtime(showtimeId);
            setSeats(data.seats || []);
            setSeatInfo({ total: data.total, available: data.available, reserved: data.reserved });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSeatClick = (seatId) => {
        setSelectedSeats((prev) =>
            prev.includes(seatId) ? prev.filter((id) => id !== seatId) : [...prev, seatId]
        );
    };

    const handleBook = async () => {
        if (selectedSeats.length === 0) return;
        setBooking(true);
        setError('');
        try {
            const data = await reservationsAPI.create({
                showtime_id: showtimeId,
                seat_ids: selectedSeats,
            });
            setSuccess(data.reservation);
        } catch (err) {
            setError(err.message);
        } finally {
            setBooking(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    // Success screen with confetti
    if (success) {
        return (
            <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
                <div className="relative w-full max-w-md text-center">
                    <ConfettiDots />

                    <div className="relative animate-scale-in">
                        {/* Expanding ring */}
                        <div className="absolute inset-0 mx-auto h-24 w-24 rounded-full bg-success/20" style={{ animation: 'ringExpand 1s ease-out forwards' }} />

                        <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-success/20 glow-success">
                            <CheckCircle className="h-12 w-12 text-success" style={{ animation: 'tickPop 0.5s ease-out 0.2s both' }} />
                        </div>
                    </div>

                    <h1 className="animate-fade-in-up text-3xl font-bold text-white" style={{ animationDelay: '0.3s' }}>Booking Confirmed!</h1>
                    <p className="animate-fade-in-up mt-3 text-gray-400" style={{ animationDelay: '0.4s' }}>
                        {success.seats?.length} seat{success.seats?.length > 1 ? 's' : ''} reserved for ${success.total_price?.toFixed(2)}
                    </p>

                    <div className="animate-fade-in-up mt-6 glass rounded-2xl p-5" style={{ animationDelay: '0.5s' }}>
                        <div className="text-sm text-gray-400 mb-3">Your seats</div>
                        <div className="flex flex-wrap justify-center gap-2">
                            {success.seats?.map((s, i) => (
                                <span
                                    key={s.id}
                                    className="stagger-item rounded-lg bg-primary/20 px-3 py-1.5 text-sm font-bold text-primary-light"
                                    style={{ '--stagger': i }}
                                >
                                    {s.seat_row}{s.seat_number}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="animate-fade-in-up mt-8 flex gap-3 justify-center" style={{ animationDelay: '0.6s' }}>
                        <button
                            onClick={() => navigate('/reservations')}
                            className="rounded-xl bg-gradient-to-r from-primary to-primary-dark px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:shadow-primary/30 hover:brightness-110 cursor-pointer border-none"
                        >
                            <Ticket className="mr-2 inline h-4 w-4" />
                            View My Bookings
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="rounded-xl bg-surface-light px-6 py-3 text-sm font-semibold text-gray-300 transition hover:bg-surface-lighter cursor-pointer border-none"
                        >
                            Browse Movies
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
            <button
                onClick={() => navigate(-1)}
                className="animate-fade-in mb-6 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white cursor-pointer bg-transparent border-none"
            >
                <ArrowLeft className="h-4 w-4" /> Back to Showtimes
            </button>

            <div className="animate-fade-in-up">
                <h1 className="mb-2 text-3xl font-bold text-white flex items-center gap-3">
                    <Sparkles className="h-7 w-7 text-primary" />
                    Select Your Seats
                </h1>
                <p className="mb-8 text-gray-400">
                    {seatInfo.available} of {seatInfo.total} seats available
                </p>
            </div>

            {error && (
                <div className="animate-scale-in mb-6 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger border border-danger/20">
                    {error}
                </div>
            )}

            <div className="animate-fade-in-up glass rounded-2xl p-6 sm:p-8" style={{ animationDelay: '0.15s' }}>
                <SeatMap seats={seats} selectedSeats={selectedSeats} onSeatClick={handleSeatClick} />
            </div>

            {/* Booking Footer */}
            <div className="animate-fade-in-up mt-6 glass rounded-2xl p-5 flex items-center justify-between" style={{ animationDelay: '0.25s' }}>
                <div>
                    <div className="text-sm text-gray-400">
                        {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''} selected
                    </div>
                    {selectedSeats.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                            {selectedSeats.map((id) => {
                                const seat = seats.find((s) => s.id === id);
                                return seat ? (
                                    <span key={id} className="rounded-md bg-primary/20 px-2 py-0.5 text-xs font-semibold text-primary-light">
                                        {seat.seat_row}{seat.seat_number}
                                    </span>
                                ) : null;
                            })}
                        </div>
                    )}
                </div>
                <button
                    onClick={handleBook}
                    disabled={selectedSeats.length === 0 || booking}
                    className={`rounded-xl px-8 py-3 text-sm font-semibold text-white transition-all duration-300
                     cursor-pointer border-none
                     ${selectedSeats.length > 0
                            ? 'bg-gradient-to-r from-primary to-primary-dark shadow-lg shadow-primary/25 hover:shadow-primary/35 hover:brightness-110'
                            : 'bg-surface-lighter text-gray-500 opacity-50 cursor-not-allowed'
                        }`}
                >
                    {booking ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Book Now'}
                </button>
            </div>
        </div>
    );
}
