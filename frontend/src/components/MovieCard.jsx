import { Link } from 'react-router-dom';
import { Clock, Star } from 'lucide-react';

export default function MovieCard({ movie, index = 0 }) {
    return (
        <Link
            to={`/movies/${movie.id}`}
            className="stagger-item group relative block overflow-hidden rounded-2xl border border-white/5 bg-surface no-underline
                 transition-all duration-500 hover:-translate-y-2 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
            style={{ '--stagger': index }}
        >
            {/* Poster */}
            <div className="aspect-[2/3] w-full overflow-hidden bg-surface-lighter">
                {movie.poster_url ? (
                    <img
                        src={movie.poster_url}
                        alt={movie.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-surface-light to-surface-lighter">
                        <Star className="h-12 w-12 text-surface-lighter opacity-60" />
                    </div>
                )}
            </div>

            {/* Hover glow overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

            {/* Info overlay */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 pt-20">
                <span className="mb-2 inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-primary-light backdrop-blur-sm">
                    {movie.genre}
                </span>
                <h3 className="text-lg font-bold text-white line-clamp-1">{movie.title}</h3>
                <p className="mt-1 text-sm text-gray-400 line-clamp-2">{movie.description}</p>
            </div>

            {/* Top-right accent */}
            <div className="absolute right-3 top-3 opacity-0 transition-all duration-300 group-hover:opacity-100">
                <div className="rounded-full bg-primary/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm shadow-lg">
                    View →
                </div>
            </div>
        </Link>
    );
}
