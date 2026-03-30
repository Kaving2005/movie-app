import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userApi } from '../api';
import './ListPage.css';

const STATUS_LABELS = {
  want_to_watch: { label: 'Want to Watch', icon: '◎', color: '#888899' },
  watching:      { label: 'Watching',       icon: '▶', color: '#ffd60a' },
  watched:       { label: 'Watched',        icon: '✓', color: '#4caf50' },
};

const Watchlist = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    userApi.getWatchlist()
      .then(res => setMovies(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (imdbId) => {
    try {
      await userApi.removeWatchlist(imdbId);
      setMovies(prev => prev.filter(m => m.imdb_id !== imdbId));
    } catch {}
  };

  const handleStatusChange = async (imdbId, status) => {
    try {
      await userApi.updateWatchlist(imdbId, status);
      setMovies(prev => prev.map(m => m.imdb_id === imdbId ? { ...m, status } : m));
    } catch {}
  };

  const filtered = filter === 'all' ? movies : movies.filter(m => m.status === filter);

  return (
    <div className="list-page container">
      <div className="list-header">
        <h1 className="page-title">MY WATCHLIST</h1>
        <p className="list-sub">Track what you're watching</p>
      </div>

      <div className="watchlist-filters">
        {['all', 'want_to_watch', 'watching', 'watched'].map(s => (
          <button
            key={s}
            className={`wl-filter-btn ${filter === s ? 'active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all'
              ? `All (${movies.length})`
              : `${STATUS_LABELS[s].icon} ${STATUS_LABELS[s].label} (${movies.filter(m => m.status === s).length})`
            }
          </button>
        ))}
      </div>

      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">◎</div>
          <h3>{filter === 'all' ? 'Your watchlist is empty' : 'No movies in this category'}</h3>
          <p>Search for movies and add them to your watchlist.</p>
        </div>
      ) : (
        <div className="media-list">
          {filtered.map(movie => {
            const status = STATUS_LABELS[movie.status] || STATUS_LABELS.want_to_watch;
            const fallback = `https://placehold.co/52x78/1a1a24/e63946?text=${encodeURIComponent((movie.title || '?')[0])}`;
            return (
              <div key={movie.imdb_id} className="media-item">
                <Link to={`/movies/${movie.imdb_id}`} className="media-poster">
                  <img
                    src={movie.poster && movie.poster !== 'N/A' ? movie.poster : fallback}
                    alt={movie.title}
                    onError={e => e.target.src = fallback}
                  />
                </Link>
                <div className="media-info">
                  <Link to={`/movies/${movie.imdb_id}`} className="media-title">{movie.title}</Link>
                  <div className="media-meta">
                    {movie.year && <span>{movie.year}</span>}
                    {movie.genre && <span className="badge">{movie.genre.split(',')[0].trim()}</span>}
                    {movie.imdb_rating && movie.imdb_rating !== 'N/A' && (
                      <span className="imdb-rating-pill">★ {movie.imdb_rating}</span>
                    )}
                  </div>
                  <a
                    href={`https://www.imdb.com/title/${movie.imdb_id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="imdb-link-small"
                  >IMDb ↗</a>
                </div>
                <div className="wl-actions">
                  <select
                    value={movie.status}
                    onChange={e => handleStatusChange(movie.imdb_id, e.target.value)}
                    className="status-select"
                    style={{ '--status-color': status.color }}
                  >
                    {Object.entries(STATUS_LABELS).map(([key, val]) => (
                      <option key={key} value={key}>{val.icon} {val.label}</option>
                    ))}
                  </select>
                  <button className="remove-btn" onClick={() => handleRemove(movie.imdb_id)} title="Remove">✕</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Watchlist;
