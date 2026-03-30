import React, { useState, useEffect, useCallback } from 'react';
import { omdbApi } from '../api';
import MovieCard from '../components/MovieCard';
import './Home.css';

const QUICK_SEARCHES = ['Action', 'Thriller', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Animation', 'Romance'];

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [mode, setMode] = useState('popular'); // 'popular' | 'search'
  const [error, setError] = useState('');

  const fetchPopular = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await omdbApi.getPopular();
      setMovies(res.data);
      setTotal(res.data.length);
      setTotalPages(1);
    } catch (e) {
      setError('Failed to load movies. Check your OMDB API key.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSearch = useCallback(async (q, pg) => {
    setLoading(true);
    setError('');
    try {
      const res = await omdbApi.search(q, pg);
      if (res.data.results?.length === 0) {
        setError(`No results found for "${q}"`);
        setMovies([]);
      } else {
        setMovies(res.data.results || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (mode === 'popular') fetchPopular();
  }, [mode, fetchPopular]);

  useEffect(() => {
    if (mode === 'search' && activeSearch) fetchSearch(activeSearch, page);
  }, [mode, activeSearch, page, fetchSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    setActiveSearch(search.trim());
    setMode('search');
    setPage(1);
  };

  const handleQuickSearch = (q) => {
    setSearch(q);
    setActiveSearch(q);
    setMode('search');
    setPage(1);
  };

  const handleBack = () => {
    setMode('popular');
    setSearch('');
    setActiveSearch('');
    setPage(1);
    setError('');
  };

  return (
    <div className="home-page">
      {/* Hero */}
      <div className="hero">
        <div className="container">
          <p className="hero-sub">Powered by IMDb Data</p>
          <h1 className="hero-title">DISCOVER<br /><span className="accent">ANY MOVIE</span></h1>
          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search by title, actor, director..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
          <div className="quick-searches">
            {QUICK_SEARCHES.map(q => (
              <button key={q} className="quick-chip" onClick={() => handleQuickSearch(q)}>{q}</button>
            ))}
          </div>
        </div>
        <div className="hero-bg" />
      </div>

      <div className="container main-content">
        <div className="filters-bar">
          <div className="filters-left">
            {mode === 'search' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <button className="btn btn-ghost" onClick={handleBack}>← Back</button>
                <h2 className="section-title">
                  Results for "<span className="accent">{activeSearch}</span>"
                </h2>
                {total > 0 && <span className="result-count">{total} found</span>}
              </div>
            ) : (
              <h2 className="section-title">🔥 POPULAR MOVIES</h2>
            )}
          </div>
        </div>

        {error && (
          <div className="error-banner">
            <span>⚠️ {error}</span>
            {error.includes('API key') && (
              <a href="https://www.omdbapi.com/apikey.aspx" target="_blank" rel="noreferrer" className="btn btn-primary" style={{ marginLeft: 16, padding: '6px 14px', fontSize: '0.82rem' }}>
                Get Free Key
              </a>
            )}
          </div>
        )}

        {loading ? (
          <div className="loading-grid">
            {[...Array(12)].map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : movies.length === 0 && !error ? (
          <div className="empty-state">
            <div className="empty-icon">🎬</div>
            <h3>No movies found</h3>
            <p>Try a different search term.</p>
          </div>
        ) : (
          <div className="movie-grid">
            {movies.map(movie => (
              <MovieCard key={movie.imdbID} movie={movie} />
            ))}
          </div>
        )}

        {/* Pagination (search mode) */}
        {mode === 'search' && !loading && totalPages > 1 && (
          <div className="pagination">
            <button className="btn btn-ghost" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <span className="page-info">Page {page} of {totalPages}</span>
            <button className="btn btn-ghost" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
