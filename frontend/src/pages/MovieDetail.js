import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { omdbApi, userApi } from '../api';
import { useAuth } from '../context/AuthContext';
import './MovieDetail.css';

const MovieDetail = () => {
  const { id } = useParams(); // imdbID e.g. tt1375666
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favorited, setFavorited] = useState(false);
  const [watchlistStatus, setWatchlistStatus] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    fetchMovie();
  }, [id]);

  const fetchMovie = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await omdbApi.getById(id);
      setMovie(res.data);

      if (isLoggedIn) {
        try {
          const favRes = await userApi.getFavorites();
          setFavorited(favRes.data.some(m => (m.imdb_id || m.id) === id));
        } catch {}
        try {
          const wlRes = await userApi.getWatchlist();
          const entry = wlRes.data.find(m => (m.imdb_id || m.id) === id);
          if (entry) setWatchlistStatus(entry.status);
        } catch {}
      }
    } catch {
      setError('Movie not found or API error.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleFavorite = async () => {
    if (!isLoggedIn) return navigate('/login');
    try {
      const res = await userApi.toggleFavorite(id);
      setFavorited(res.data.favorited);
      showToast(res.data.favorited ? '♥ Added to favorites' : 'Removed from favorites');
    } catch {}
  };

  const handleWatchlist = async (status) => {
    if (!isLoggedIn) return navigate('/login');
    try {
      if (watchlistStatus === status) {
        await userApi.removeWatchlist(id);
        setWatchlistStatus('');
        showToast('Removed from watchlist');
      } else {
        await userApi.updateWatchlist(id, status);
        setWatchlistStatus(status);
        showToast('Watchlist updated!');
      }
    } catch {}
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!userRating) return;
    setSubmitting(true);
    try {
      await userApi.addReview(id, userRating, reviewText);
      showToast('Review saved!');
    } catch {}
    setSubmitting(false);
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
      <div className="spinner" />
    </div>
  );

  if (error) return (
    <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎬</div>
      <h2 style={{ marginBottom: 8, color: 'var(--text-muted)' }}>{error}</h2>
      <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Go Back</button>
    </div>
  );

  if (!movie) return null;

  const poster = imgError || !movie.poster ? `https://placehold.co/300x450/1a1a24/e63946?text=${encodeURIComponent(movie.title?.[0] || '?')}` : movie.poster;

  // IMDb rating color
  const ratingColor = movie.imdbRating >= 8 ? '#4caf50' : movie.imdbRating >= 6 ? '#ffd60a' : '#e63946';

  return (
    <div className="detail-page">
      {toast && <div className="toast">{toast}</div>}

      <div className="detail-hero">
        <div
          className="detail-backdrop"
          style={movie.poster ? { backgroundImage: `url(${movie.poster})` } : {}}
        />
        <div className="detail-hero-inner container">
          <div className="detail-poster">
            <img src={poster} alt={movie.title} onError={() => setImgError(true)} />
          </div>

          <div className="detail-info">
            <div className="detail-badges">
              {movie.genre?.split(', ').map(g => <span key={g} className="badge">{g}</span>)}
              {movie.rated && movie.rated !== 'N/A' && <span className="badge">{movie.rated}</span>}
            </div>

            <h1 className="detail-title">{movie.title}</h1>

            <div className="detail-meta">
              {movie.year && <span>📅 {movie.year}</span>}
              {movie.runtime && movie.runtime !== 'N/A' && <span>⏱ {movie.runtime}</span>}
              {movie.country && movie.country !== 'N/A' && <span>🌍 {movie.country}</span>}
              {movie.language && movie.language !== 'N/A' && <span>🗣 {movie.language}</span>}
            </div>

            {/* Ratings row */}
            <div className="ratings-row">
              {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                <div className="rating-box imdb-box">
                  <div className="rating-source">IMDb</div>
                  <div className="rating-value" style={{ color: ratingColor }}>
                    ★ {movie.imdbRating}
                  </div>
                  {movie.imdbVotes && movie.imdbVotes !== 'N/A' && (
                    <div className="rating-votes">{movie.imdbVotes} votes</div>
                  )}
                </div>
              )}
              {movie.metascore && movie.metascore !== 'N/A' && (
                <div className="rating-box">
                  <div className="rating-source">Metascore</div>
                  <div className="rating-value">{movie.metascore}</div>
                </div>
              )}
              {movie.ratings?.filter(r => r.Source === 'Rotten Tomatoes').map(r => (
                <div key={r.Source} className="rating-box">
                  <div className="rating-source">Rotten Tomatoes</div>
                  <div className="rating-value">{r.Value}</div>
                </div>
              ))}
            </div>

            {movie.director && movie.director !== 'N/A' && (
              <p className="detail-field">
                <span className="label">Director</span>
                {movie.director}
              </p>
            )}
            {movie.writer && movie.writer !== 'N/A' && (
              <p className="detail-field">
                <span className="label">Writer</span>
                {movie.writer}
              </p>
            )}
            {movie.actors && movie.actors !== 'N/A' && (
              <p className="detail-field">
                <span className="label">Cast</span>
                {movie.actors}
              </p>
            )}
            {movie.awards && movie.awards !== 'N/A' && (
              <p className="detail-field awards">
                🏆 {movie.awards}
              </p>
            )}
            {movie.plot && movie.plot !== 'N/A' && (
              <p className="detail-desc">{movie.plot}</p>
            )}

            {/* Box Office */}
            {movie.boxOffice && movie.boxOffice !== 'N/A' && (
              <p className="detail-field">
                <span className="label">Box Office</span>
                {movie.boxOffice}
              </p>
            )}

            <div className="detail-actions">
              <button
                className={`btn ${favorited ? 'btn-primary' : 'btn-ghost'}`}
                onClick={handleFavorite}
              >{favorited ? '♥ Favorited' : '♡ Favorite'}</button>

              <div className="watchlist-btns">
                {[
                  { key: 'want_to_watch', label: '+ Watchlist' },
                  { key: 'watching',      label: '▶ Watching' },
                  { key: 'watched',       label: '✓ Watched' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    className={`btn btn-ghost ${watchlistStatus === key ? 'active-btn' : ''}`}
                    onClick={() => handleWatchlist(key)}
                  >{label}</button>
                ))}
              </div>

              <a
                href={`https://www.imdb.com/title/${movie.imdbID}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost imdb-link"
              >
                <img src="https://upload.wikimedia.org/wikipedia/commons/6/69/IMDB_Logo_2016.svg" alt="IMDb" style={{ height: 18 }} />
                View on IMDb
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="container detail-body">
        {/* Rate this movie */}
        {isLoggedIn && (
          <div className="review-form-section">
            <h2>RATE THIS MOVIE</h2>
            <form onSubmit={handleReview} className="review-form">
              <div className="star-rating">
                {[...Array(10)].map((_, i) => (
                  <button
                    key={i + 1}
                    type="button"
                    className={`star-btn ${i + 1 <= userRating ? 'filled' : ''}`}
                    onClick={() => setUserRating(i + 1)}
                  >★</button>
                ))}
                {userRating > 0 && <span className="rating-label">{userRating}/10</span>}
              </div>
              <textarea
                rows={3}
                placeholder="Share your thoughts (optional)..."
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={!userRating || submitting}>
                {submitting ? 'Saving...' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}

        {!isLoggedIn && (
          <div className="login-prompt">
            <p>Want to rate this movie and save it to your lists?</p>
            <Link to="/login" className="btn btn-primary">Login</Link>
            <Link to="/register" className="btn btn-ghost">Register</Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetail;
