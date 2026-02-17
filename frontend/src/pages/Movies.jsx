import { useState, useEffect } from 'react';
import { moviesAPI } from '../api/api';
import MovieCard from '../components/MovieCard';
import { Search, Film, Loader2, Sparkles } from 'lucide-react';

const GENRES = ['All', 'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation', 'Documentary'];

export default function Movies() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [genre, setGenre] = useState('All');
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchMovies();
    }, [genre]);

    const fetchMovies = async () => {
        setLoading(true);
        try {
            const data = await moviesAPI.getAll(genre === 'All' ? '' : genre);
            setMovies(data.movies || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filteredMovies = movies.filter((m) =>
        m.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="relative">
            {/* ─── Hero Section ─────────────────────── */}
            <div className="relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-primary/5 via-bg to-bg">
                {/* Floating gradient orbs */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="animate-float-slow absolute -left-32 -top-32 h-80 w-80 rounded-full bg-primary/10 blur-[100px]" />
                    <div className="animate-float-slow absolute -right-20 top-10 h-60 w-60 rounded-full bg-accent/8 blur-[80px]" style={{ animationDelay: '4s' }} />
                    <div className="animate-float-slow absolute bottom-0 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-primary/5 blur-[80px]" style={{ animationDelay: '8s' }} />
                    {/* Particle dots */}
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="animate-float absolute h-1 w-1 rounded-full bg-primary-light/30"
                            style={{
                                left: `${15 + i * 15}%`,
                                top: `${20 + (i % 3) * 25}%`,
                                animationDelay: `${i * 1.2}s`,
                                animationDuration: `${5 + i}s`,
                            }}
                        />
                    ))}
                </div>

                <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 sm:pt-20 sm:pb-16">
                    <div className="animate-fade-in-up text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary-light">
                            <Sparkles className="h-3.5 w-3.5" />
                            Your cinema, your seats
                        </div>
                        <h1 className="text-5xl font-black text-white sm:text-6xl lg:text-7xl">
                            Now{' '}
                            <span className="animate-gradient-shift bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                                Showing
                            </span>
                        </h1>
                        <p className="mx-auto mt-4 max-w-xl text-lg text-gray-400">
                            Browse the latest movies and book your perfect seats instantly
                        </p>
                    </div>
                </div>
            </div>

            {/* ─── Content ─────────────────────────── */}
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
                {/* Filters */}
                <div className="animate-fade-in-up mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" style={{ animationDelay: '0.2s' }}>
                    <div className="relative flex flex-wrap gap-2">
                        {GENRES.map((g) => (
                            <button
                                key={g}
                                onClick={() => setGenre(g)}
                                className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-300 cursor-pointer border-none
                  ${genre === g
                                        ? 'bg-primary text-white shadow-lg shadow-primary/25'
                                        : 'bg-surface-light text-gray-400 hover:bg-surface-lighter hover:text-white'
                                    }`}
                            >
                                {g}
                            </button>
                        ))}
                    </div>

                    <div className="group relative min-w-[250px]">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 transition-colors group-focus-within:text-primary" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search movies..."
                            className="w-full rounded-xl border border-white/10 bg-surface-light py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 transition-all duration-300 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:shadow-lg focus:shadow-primary/5"
                        />
                    </div>
                </div>

                {/* Grid */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="flex flex-col items-center gap-3">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <span className="text-sm text-gray-500">Loading movies...</span>
                        </div>
                    </div>
                ) : filteredMovies.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-surface-light">
                            <Film className="h-10 w-10 opacity-30" />
                        </div>
                        <p className="text-lg font-medium">No movies found</p>
                        <p className="text-sm">Try adjusting your filters or check back later</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-6">
                        {filteredMovies.map((movie, i) => (
                            <MovieCard key={movie.id} movie={movie} index={i} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
