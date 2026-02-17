import { useMemo } from 'react';
import { Monitor } from 'lucide-react';

export default function SeatMap({ seats, selectedSeats, onSeatClick }) {
    // Group seats by row
    const rows = useMemo(() => {
        const map = {};
        seats.forEach((seat) => {
            if (!map[seat.seat_row]) map[seat.seat_row] = [];
            map[seat.seat_row].push(seat);
        });
        // Sort seats within each row
        Object.values(map).forEach((row) => row.sort((a, b) => a.seat_number - b.seat_number));
        return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
    }, [seats]);

    const isSelected = (seatId) => selectedSeats.includes(seatId);

    return (
        <div className="flex flex-col items-center gap-6">
            {/* Screen */}
            <div className="relative w-full max-w-lg">
                <div className="mx-auto h-2 w-3/4 rounded-t-full bg-gradient-to-r from-transparent via-primary to-transparent animate-screen-glow" />
                <div className="mx-auto h-px w-4/5 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                <div className="flex items-center justify-center gap-2 py-2 text-xs font-medium tracking-widest text-gray-500 uppercase">
                    <Monitor className="h-4 w-4" />
                    Screen
                </div>
            </div>

            {/* Seats Grid with 3D perspective */}
            <div className="perspective-container w-full flex justify-center">
                <div className="flex flex-col gap-2">
                    {rows.map(([rowLabel, rowSeats], rowIndex) => (
                        <div
                            key={rowLabel}
                            className="stagger-item flex items-center gap-2"
                            style={{ '--stagger': rowIndex }}
                        >
                            <span className="w-6 text-center text-xs font-bold text-gray-500">{rowLabel}</span>
                            <div className="flex gap-1.5">
                                {rowSeats.map((seat) => {
                                    const reserved = seat.is_reserved;
                                    const selected = isSelected(seat.id);

                                    return (
                                        <button
                                            key={seat.id}
                                            disabled={reserved}
                                            onClick={() => onSeatClick(seat.id)}
                                            title={`${seat.seat_row}${seat.seat_number}`}
                                            className={`
                                                flex h-8 w-8 items-center justify-center rounded-md text-xs font-semibold
                                                transition-all duration-300 cursor-pointer border-none
                                                ${reserved
                                                    ? 'bg-danger/15 text-danger/30 cursor-not-allowed'
                                                    : selected
                                                        ? 'bg-primary text-white shadow-lg shadow-primary/40 scale-110 animate-pulse-glow'
                                                        : 'bg-success/10 text-success/80 hover:bg-success/25 hover:scale-110 hover:shadow-md hover:shadow-success/10'
                                                }
                                            `}
                                        >
                                            {seat.seat_number}
                                        </button>
                                    );
                                })}
                            </div>
                            <span className="w-6 text-center text-xs font-bold text-gray-500">{rowLabel}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-6 pt-4 text-xs text-gray-400">
                <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded bg-success/10 border border-success/20" />
                    Available
                </div>
                <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded bg-primary shadow-sm shadow-primary/30 animate-pulse-glow" />
                    Selected
                </div>
                <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded bg-danger/15" />
                    Reserved
                </div>
            </div>
        </div>
    );
}
