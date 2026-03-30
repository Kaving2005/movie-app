import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userApi } from '../api';
import './ListPage.css';

const Favorites = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi.getFavorites()
      .then(res => setMovies(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (imdbId) => {
    try {
      await userApi.toggleFavorite(imdbId);
      setMovies(prev => prev.filter(m => m.imdb_id !== imdbId));
    } catch {}
  };

  return (
    <div className="list-page container">
      <div className="list-header">
        <h1 className="page-title">MY FAVORITES</h1>
        <p className="list-sub">Movies you've loved ♥</p>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : movies.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">♡</div>
          <h3>No favorites yet</h3>
          <p>Search for movies and click ♡ to save them here.</p>
        </div>
      ) : (
        <>
          <p className="count-label">{movies.length} {movies.length === 1 ? 'movie' : 'movies'}</p>
          <div className="media-list">
            {movies.map(movie => {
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
                    <div className="media-id">
                      <a href={`https://www.imdb.com/title/${movie.imdb_id}`} target="_blank" rel="noreferrer" className="imdb-link-small">
                        IMDb ↗
                      </a>
                    </div>
                  </div>
                  <button className="remove-btn" onClick={() => handleRemove(movie.imdb_id)} title="Remove">✕</button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default Favorites;
