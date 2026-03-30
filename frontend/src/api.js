import axios from 'axios';

const apiBaseUrl = (process.env.REACT_APP_API_URL || '/api').replace(/\/+$/, '');

const api = axios.create({ baseURL: apiBaseUrl });

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const omdbApi = {
  search: (q, page = 1) => api.get(`/omdb/search?q=${encodeURIComponent(q)}&page=${page}`),
  getById: (imdbId) => api.get(`/omdb/movie/${imdbId}`),
  getByTitle: (title, year) => api.get(`/omdb/title?t=${encodeURIComponent(title)}${year ? `&y=${year}` : ''}`),
  getPopular: () => api.get('/omdb/popular'),
};

export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (username, email, password) => api.post('/auth/register', { username, email, password }),
  me: () => api.get('/auth/me'),
};

export const userApi = {
  getFavorites: () => api.get('/user/favorites'),
  toggleFavorite: (movie_id) => api.post('/user/favorites', { movie_id }),
  getWatchlist: () => api.get('/user/watchlist'),
  updateWatchlist: (movie_id, status) => api.post('/user/watchlist', { movie_id, status }),
  removeWatchlist: (movieId) => api.delete(`/user/watchlist/${movieId}`),
  addReview: (movie_id, rating, review_text) => api.post('/user/reviews', { movie_id, rating, review_text }),
};

export default api;
