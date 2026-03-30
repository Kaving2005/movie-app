const express = require('express');
const router = express.Router();
const axios = require('axios');
require('dotenv').config();

const resolveOmdbKey = () => {
  const raw = (process.env.OMDB_API_KEY || '').trim();
  if (!raw) return 'trilogy';

  // Support both a plain API key and a pasted OMDb URL containing `apikey=...`.
  try {
    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      const parsed = new URL(raw);
      return parsed.searchParams.get('apikey') || 'trilogy';
    }
  } catch {
    // Fall back to the raw value if parsing fails.
  }

  return raw;
};

const OMDB_KEY = resolveOmdbKey();
const OMDB_BASE = 'https://www.omdbapi.com';

// Helper: fetch from OMDB
const omdbGet = (params) =>
  axios.get(OMDB_BASE, { params: { apikey: OMDB_KEY, ...params } });

// Normalize OMDB movie object to our app format
const normalize = (m) => ({
  imdbID: m.imdbID,
  title: m.Title,
  year: m.Year,
  rated: m.Rated,
  released: m.Released,
  runtime: m.Runtime,
  genre: m.Genre,
  director: m.Director,
  writer: m.Writer,
  actors: m.Actors,
  plot: m.Plot,
  language: m.Language,
  country: m.Country,
  awards: m.Awards,
  poster: m.Poster !== 'N/A' ? m.Poster : null,
  ratings: m.Ratings || [],
  metascore: m.Metascore,
  imdbRating: m.imdbRating,
  imdbVotes: m.imdbVotes,
  type: m.Type,
  boxOffice: m.BoxOffice,
  production: m.Production,
});

// GET /api/omdb/search?q=batman&page=1
router.get('/search', async (req, res) => {
  try {
    const { q, page = 1, type = 'movie' } = req.query;
    if (!q) return res.status(400).json({ message: 'Query parameter "q" is required.' });

    const response = await omdbGet({ s: q, page, type });
    const data = response.data;

    if (data.Response === 'False') {
      const status = /incorrect imdb id|movie not found/i.test(data.Error || '') ? 404 : 200;
      return res.status(status).json({ results: [], total: 0, message: data.Error });
    }

    // Enrich with full details (poster + rating) — limit to 10
    const enriched = await Promise.all(
      (data.Search || []).map(async (movie) => {
        try {
          const detail = await omdbGet({ i: movie.imdbID, plot: 'short' });
          return normalize(detail.data);
        } catch {
          return {
            imdbID: movie.imdbID,
            title: movie.Title,
            year: movie.Year,
            poster: movie.Poster !== 'N/A' ? movie.Poster : null,
            type: movie.Type,
          };
        }
      })
    );

    res.json({
      results: enriched,
      total: parseInt(data.totalResults) || 0,
      page: parseInt(page),
      totalPages: Math.ceil((parseInt(data.totalResults) || 0) / 10),
    });
  } catch (err) {
    const details = err.response?.data?.Error || err.response?.data || err.message;
    console.error('OMDB search error:', details);
    res.status(500).json({ message: 'Failed to fetch from OMDB', error: details });
  }
});

// GET /api/omdb/movie/:imdbId  — full detail by IMDb ID
router.get('/movie/:imdbId', async (req, res) => {
  try {
    const { imdbId } = req.params;
    const response = await omdbGet({ i: imdbId, plot: 'full' });
    const data = response.data;

    if (data.Response === 'False') {
      return res.status(404).json({ message: data.Error });
    }

    res.json(normalize(data));
  } catch (err) {
    const details = err.response?.data?.Error || err.response?.data || err.message;
    console.error('OMDB detail error:', details);
    res.status(500).json({ message: 'Failed to fetch movie detail', error: details });
  }
});

// GET /api/omdb/title?t=Inception  — search by exact title
router.get('/title', async (req, res) => {
  try {
    const { t, y } = req.query;
    if (!t) return res.status(400).json({ message: 'Title parameter "t" is required.' });

    const response = await omdbGet({ t, y, plot: 'full' });
    const data = response.data;

    if (data.Response === 'False') {
      return res.status(404).json({ message: data.Error });
    }

    res.json(normalize(data));
  } catch (err) {
    const details = err.response?.data?.Error || err.response?.data || err.message;
    res.status(500).json({ message: 'Failed to fetch movie', error: details });
  }
});

// GET /api/omdb/popular  — curated popular movies list
router.get('/popular', async (req, res) => {
  try {
    const popularTitles = [
      'tt0816692', // Interstellar
      'tt1375666', // Inception
      'tt0468569', // The Dark Knight
      'tt0110912', // Pulp Fiction
      'tt0111161', // The Shawshank Redemption
      'tt6751668', // Parasite
      'tt0068646', // The Godfather
      'tt4154796', // Avengers: Endgame
      'tt0245429', // Spirited Away
      'tt0133093', // The Matrix
      'tt0120737', // The Lord of the Rings: The Fellowship of the Ring
      'tt0109830', // Forrest Gump
      'tt0137523', // Fight Club
      'tt0114369', // Se7en
      'tt0167260', // The Lord of the Rings: The Return of the King
      'tt0080684', // The Empire Strikes Back
    ];

    const movies = await Promise.all(
      popularTitles.map(async (id) => {
        try {
          const r = await omdbGet({ i: id, plot: 'short' });
          return r.data.Response !== 'False' ? normalize(r.data) : null;
        } catch { return null; }
      })
    );

    res.json(movies.filter(Boolean));
  } catch (err) {
    const details = err.response?.data?.Error || err.response?.data || err.message;
    res.status(500).json({ message: 'Failed to fetch popular movies', error: details });
  }
});

module.exports = router;
