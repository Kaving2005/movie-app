import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import './AddMovie.css';

const GENRES = ['Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Fantasy', 'Horror', 'Musical', 'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'Western'];
const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Japanese', 'Korean', 'Hindi', 'Mandarin', 'Italian', 'Portuguese', 'Arabic', 'Russian'];

const AddMovie = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', genre: '', release_year: '',
    director: '', cast_members: '', rating: '', poster_url: '',
    trailer_url: '', duration_minutes: '', language: 'English', country: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title is required.');
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/movies', form);
      navigate(`/movies/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add movie.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-movie-page container">
      <div className="add-movie-header">
        <button className="btn btn-ghost back-btn" onClick={() => navigate(-1)}>← Back</button>
        <div>
          <h1 className="page-title">ADD MOVIE</h1>
          <p className="page-sub">Contribute to the database</p>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="movie-form">
        <div className="form-grid">
          {/* Left column */}
          <div className="form-col">
            <div className="form-section">
              <h3>BASIC INFO</h3>

              <div className="form-group">
                <label>Title <span className="required">*</span></label>
                <input name="title" value={form.title} onChange={handleChange} placeholder="Movie title" required />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Genre</label>
                  <select name="genre" value={form.genre} onChange={handleChange}>
                    <option value="">Select genre</option>
                    {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Release Year</label>
                  <input name="release_year" type="number" value={form.release_year} onChange={handleChange} placeholder="2024" min="1888" max="2030" />
                </div>
              </div>

              <div className="form-group">
                <label>Director</label>
                <input name="director" value={form.director} onChange={handleChange} placeholder="Director's name" />
              </div>

              <div className="form-group">
                <label>Cast Members</label>
                <input name="cast_members" value={form.cast_members} onChange={handleChange} placeholder="Actor 1, Actor 2, Actor 3..." />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Movie synopsis..."
                  rows={5}
                />
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="form-col">
            <div className="form-section">
              <h3>DETAILS</h3>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Rating (0–10)</label>
                  <input name="rating" type="number" value={form.rating} onChange={handleChange} placeholder="8.5" min="0" max="10" step="0.1" />
                </div>
                <div className="form-group">
                  <label>Duration (min)</label>
                  <input name="duration_minutes" type="number" value={form.duration_minutes} onChange={handleChange} placeholder="120" min="1" />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Language</label>
                  <select name="language" value={form.language} onChange={handleChange}>
                    {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input name="country" value={form.country} onChange={handleChange} placeholder="USA" />
                </div>
              </div>

              <div className="form-group">
                <label>Poster URL</label>
                <input name="poster_url" value={form.poster_url} onChange={handleChange} placeholder="https://..." />
              </div>

              <div className="form-group">
                <label>Trailer URL</label>
                <input name="trailer_url" value={form.trailer_url} onChange={handleChange} placeholder="https://youtube.com/..." />
              </div>

              {/* Poster Preview */}
              {form.poster_url && (
                <div className="poster-preview">
                  <label>Preview</label>
                  <img src={form.poster_url} alt="Poster preview" onError={e => e.target.style.display = 'none'} />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Adding...' : '+ Add Movie'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMovie;
