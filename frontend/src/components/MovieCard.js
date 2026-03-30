import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { userApi } from '../api';
import { useAuth } from '../context/AuthContext';
import './MovieCard.css';

const MovieCard = ({ movie, onFavoriteToggle }) => {
  const { isLoggedIn } = useAuth();
  const [favorited, setFavorited] = useState(movie.isFavorited || false);
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Support both OMDB format and DB format
  const id = movie.imdbID || movie.id;
  const title = movie.title || movie.Title;
  const year = movie.year || movie.Year || movie.release_year;
  const genre = movie.genre || movie.Genre;
  const poster = movie.poster || movie.poster_url;
  const rating = movie.imdbRating || movie.rating;

  const fallback = `https://placehold.co/200x300/1a1a24/e63946?text=${encodeURIComponent(title?.[0] || '?')}`;

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn || loading) return;
    setLoading(true);
    try {
      const res = await userApi.toggleFavorite(id);
      setFavorited(res.data.favorited);
      if (onFavoriteToggle) onFavoriteToggle(id, res.data.favorited);
    } catch {}
    setLoading(false);
  };

  return (
    <Link to={`/movies/${id}`} className="movie-card">
      <div className="card-poster">
        <img
          src={imgError || !poster || poster === 'N/A' ? fallback : poster}
          alt={title}
          onError={() => setImgError(true)}
          loading="lazy"
        />
        <div className="card-overlay">
          {rating && rating !== 'N/A' && (
            <div className="card-rating">
              <span className="star">★</span>
              <span>{rating}</span>
            </div>
          )}
          {isLoggedIn && (
            <button
              className={`fav-btn ${favorited ? 'active' : ''}`}
              onClick={handleFavorite}
              disabled={loading}
            >{favorited ? '♥' : '♡'}</button>
          )}
        </div>
        {movie.type && movie.type !== 'movie' && (
          <div className="card-type-badge">{movie.type}</div>
        )}
      </div>
      <div className="card-info">
        <h3 className="card-title">{title}</h3>
        <div className="card-meta">
          {year && <span className="card-year">{year}</span>}
          {genre && <span className="badge">{genre.split(',')[0].trim()}</span>}
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
