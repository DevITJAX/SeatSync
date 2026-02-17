const API_BASE = '/api';

async function request(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
        ...options,
    };

    const response = await fetch(`${API_BASE}${endpoint}`, config);

    if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        throw new Error('Unauthorized');
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
    }

    return data;
}

// Auth
export const authAPI = {
    signup: (body) => request('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
};

// Movies
export const moviesAPI = {
    getAll: (genre) => request(`/movies${genre ? `?genre=${genre}` : ''}`),
    getById: (id) => request(`/movies/${id}`),
    create: (body) => request('/movies', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/movies/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id) => request(`/movies/${id}`, { method: 'DELETE' }),
};

// Showtimes
export const showtimesAPI = {
    getByMovie: (movieId, date) => request(`/movies/${movieId}/showtimes${date ? `?date=${date}` : ''}`),
    create: (movieId, body) => request(`/movies/${movieId}/showtimes`, { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/showtimes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id) => request(`/showtimes/${id}`, { method: 'DELETE' }),
};

// Seats
export const seatsAPI = {
    getByShowtime: (showtimeId) => request(`/showtimes/${showtimeId}/seats`),
};

// Reservations
export const reservationsAPI = {
    create: (body) => request('/reservations', { method: 'POST', body: JSON.stringify(body) }),
    getMine: () => request('/reservations'),
    cancel: (id) => request(`/reservations/${id}`, { method: 'DELETE' }),
    getAll: () => request('/admin/reservations'),
    getReports: () => request('/admin/reports'),
};

// Users
export const usersAPI = {
    getAll: () => request('/users'),
    updateRole: (id, body) => request(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify(body) }),
};
